"""Arma public/turnos.json con las farmacias de turno de Mendoza, por fecha y zona.

Fuente: los cronogramas mensuales (PDF) del Ministerio de Salud de Mendoza que publica la Cámara de Farmacias.
Uso: python scripts/turnos.py            (necesita: pip install pdfplumber)
     python scripts/turnos.py --confirmar 2026-12:SAN-RAFAEL-66   (PDF con el mes mal escrito, ya verificado a mano)

Suma lo nuevo a lo que ya había en el archivo y en el sitio publicado. Un PDF que no se entiende o que dice otro mes
se saltea con un aviso: es preferible que falte una zona a mostrar una farmacia equivocada.
"""
import calendar, io, json, re, sys, time, unicodedata, urllib.request
from datetime import datetime, timedelta, timezone
from pathlib import Path

import pdfplumber

PAGINA = "https://cafarmen.org.ar/farmacias-de-turno/"
PUBLICADO = "https://saludargentina.com.ar/turnos.json"
SALIDA = Path(__file__).resolve().parent.parent / "public" / "turnos.json"
MESES = ["ENERO", "FEBRERO", "MARZO", "ABRIL", "MAYO", "JUNIO", "JULIO", "AGOSTO", "SEPTIEMBRE", "OCTUBRE", "NOVIEMBRE", "DICIEMBRE"]
# Nombre del PDF (sin el número final) -> zona y departamento
ZONAS = {
    "CAPITAL": ("Capital", "Capital"), "COQUIMBITO": ("Coquimbito", "Maipú"), "COSTA-DE-ARAUJO": ("Costa de Araujo", "Lavalle"),
    "CORRALITOS-Y-PUENTE-DE-HIERRO": ("Corralitos y Puente de Hierro", "Guaymallén"),
    "DORREGO-SAN-JOSE-PEDRO-MOLINA": ("Dorrego, San José y Pedro Molina", "Guaymallén"),
    "EUGENIO-BUSTTOS": ("Eugenio Bustos", "San Carlos"), "EUGENIO-BUSTOS": ("Eugenio Bustos", "San Carlos"),
    "GENERAL-ALVEAR": ("General Alvear", "General Alvear"), "GENERAL-GUTIERREZ-LUZURIAGA": ("General Gutiérrez y Luzuriaga", "Maipú"),
    "GODOY-CRUZ": ("Godoy Cruz", "Godoy Cruz"), "JUNIN": ("Junín", "Junín"), "LA-CONSULTA": ("La Consulta", "San Carlos"),
    "LA-PAZ": ("La Paz", "La Paz"), "LAS-HERAS": ("Las Heras", "Las Heras"), "LAVALLE": ("Lavalle", "Lavalle"),
    "CHACRAS-DE-CORIA-CARRODILLA-LUJAN-DE-CUYO": ("Luján de Cuyo", "Luján de Cuyo"),
    "MAIPU": ("Maipú", "Maipú"), "MALARGUE": ("Malargüe", "Malargüe"), "MEDRANO": ("Medrano", "Rivadavia"), "PALMIRA": ("Palmira", "San Martín"),
    "RIVADAVIA": ("Rivadavia", "Rivadavia"), "RODEO-DEL-MEDIO-Y-FRAY-LUIS-BELTRAN": ("Rodeo del Medio y Fray Luis Beltrán", "Maipú"),
    "SAN-MARTIN": ("San Martín", "San Martín"), "SAN-RAFAEL": ("San Rafael", "San Rafael"), "SANTA-ROSA": ("Santa Rosa", "Santa Rosa"),
    "TUNUYAN": ("Tunuyán", "Tunuyán"), "TUPUNGATO": ("Tupungato", "Tupungato"), "USPALLATA": ("Uspallata", "Las Heras"),
    "VILLA-ATUEL": ("Villa Atuel", "San Rafael"), "VILLA-NUEVA-Y-RODEO-DE-LA-CRUZ": ("Villa Nueva y Rodeo de la Cruz", "Guaymallén"),
    "VISTA-FLORES": ("Vista Flores", "Tunuyán"),
}
SUBZONAS = {"CHACRAS": "Chacras de Coria", "CARRODILLA": "Carrodilla", "LUJANDECUYO": "Luján de Cuyo"}


def aviso(texto):
    print(f"::warning::Turnos: {texto}")


def bajar(url):
    with urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": "turnos-farmacias/1.0"}), timeout=40) as r:
        return r.read()


def plano(s):
    s = unicodedata.normalize("NFD", str(s or "")).encode("ascii", "ignore").decode()
    return re.sub(r"[^A-Z0-9]", "", s.upper())


def nombre(s):
    chicas = {"de", "del", "la", "las", "los", "el", "y"}
    ps = [p if re.fullmatch(r"[IVX]+|PS3", p) else p.lower() if i and p.lower() in chicas else p.capitalize() for i, p in enumerate(s.split())]
    return " ".join(ps)


def horario(h):
    h = plano(h)
    if re.search(r"DIAS?YNOCHE", h):
        return "noche"
    if "HASTA" in h:
        return "24" if "24" in h else "22" if "22" in h else ""
    return ""


def rellenar(fila):
    """Las celdas combinadas vienen como None: valen lo mismo que la de su izquierda."""
    r = []
    for c in fila:
        r.append(r[-1] if c is None and r else (c or ""))
    return r


def leer(pdf, archivo, confirmados):
    clave = re.sub(r"-\d+$", "", archivo)
    if clave not in ZONAS:
        raise ValueError("zona desconocida")
    zona, depto = ZONAS[clave]
    with pdfplumber.open(io.BytesIO(pdf)) as doc:
        texto = doc.pages[0].extract_text() or ""
        tablas = doc.pages[0].extract_tables()
    if not tablas:
        raise ValueError("sin tabla")
    tabla = max(tablas, key=len)
    dia = [int(f[0]) if re.fullmatch(r"\d{1,2}", (f[0] or "").strip()) else 0 for f in tabla]
    inicio = dia.index(1)
    cabecera, filas = tabla[:inicio], tabla[inicio:]
    titulo = re.split(r"\n\s*1\s", texto)[0]  # a veces el mes o el horario quedan fuera de la tabla
    m = re.search(rf"({'|'.join(MESES)})\s+(20\d\d)", titulo.upper())
    mes = confirmados.get(archivo) or (f"{m[2]}-{MESES.index(m[1]) + 1:02d}" if m else None)
    if not mes:
        raise ValueError("no dice de qué mes es")
    total = calendar.monthrange(int(mes[:4]), int(mes[5:]))[1]
    if dia[inicio:inicio + total] != list(range(1, total + 1)) or total + 1 in dia:
        raise ValueError(f"los días no coinciden con {mes}")

    ancho = max(len(f) for f in tabla)
    hs, subs = [""] * ancho, [zona] * ancho
    for f in cabecera:
        r = rellenar(f)
        for i, c in enumerate(r):
            hs[i] = horario(c) or hs[i]
            subs[i] = SUBZONAS.get(plano(c), subs[i]) if len({plano(x) for x in f if x}) > 1 else subs[i]
    if not any(hs):
        hs = [horario(titulo)] * ancho
    n = re.search(r"CUMPLIRAN LOS HORARIOS DE\s+(.+)", texto)
    nota = re.sub(r"(\d+)HS\.?\s*", r"\1 hs ", n[1]).strip().lower() if n else ""

    zonas = {}
    for d, f in zip(range(1, total + 1), filas):
        for i, c in enumerate(f[1:], 1):
            for x in re.split(r"[/\n]", c or ""):
                x = re.sub(r"\s+", " ", x).strip(" .,")
                if not x:
                    continue
                z = zonas.setdefault(subs[i], {"zona": subs[i], "departamento": depto, "nota": nota, "pdf": "", "dias": {}})
                lista = z["dias"].setdefault(str(d), [])
                # La misma farmacia puede estar en dos columnas: queda el horario más largo
                ya = next((y for y in lista if y["n"] == nombre(x)), None)
                if not ya:
                    lista.append({"n": nombre(x), "h": hs[i]})
                elif "noche" in (hs[i], ya["h"]):
                    ya["h"] = "noche"
    if not zonas:
        raise ValueError("sin farmacias")
    return mes, list(zonas.values())


def sumar(meses, mes, zonas):
    por_zona = {z["zona"]: z for z in meses.get(mes, [])}
    por_zona.update({z["zona"]: z for z in zonas})
    meses[mes] = sorted(por_zona.values(), key=lambda z: plano(z["zona"]))


def main():
    confirmados = {}
    if "--confirmar" in sys.argv:
        for x in sys.argv[sys.argv.index("--confirmar") + 1:]:
            mes, archivo = x.split(":")
            confirmados[archivo] = mes
    meses = {}
    try:
        for mes, zonas in json.loads(SALIDA.read_text("utf-8"))["meses"].items():
            sumar(meses, mes, zonas)
    except FileNotFoundError:
        pass
    try:  # lo ya publicado: así no se pierde el mes en curso cuando la fuente pasa al siguiente
        for mes, zonas in json.loads(bajar(PUBLICADO))["meses"].items():
            sumar(meses, mes, zonas)
    except Exception as e:
        print(f"Sin turnos publicados todavía ({e})")

    leidos = 0
    try:
        for espera in (0, 10, 30, 60):  # a veces responde sin el listado: se reintenta
            time.sleep(espera)
            html = bajar(PAGINA).decode("utf-8", "replace")
            links = sorted(set(re.findall(r'href="(https?://cafarmen\.org\.ar/[^"]+\.pdf)"', html)))
            if links:
                break
        if not links:
            aviso(f"{PAGINA} respondió sin cronogramas: " + re.sub(r"\s+", " ", re.sub(r"<[^>]+>", " ", html))[:300])
    except Exception as e:
        links = []
        aviso(f"no se pudo leer {PAGINA}: {e}")
    for url in links:
        url = url.replace("http://", "https://")
        archivo = url.rsplit("/", 1)[1][:-4]
        try:
            mes, zonas = leer(bajar(url), archivo, confirmados)
            for z in zonas:
                z["pdf"] = url
            sumar(meses, mes, zonas)
            leidos += 1
        except Exception as e:
            aviso(f"{archivo}: {e}")

    hoy = datetime.now(timezone.utc) - timedelta(hours=3)
    desde = (hoy.replace(day=1) - timedelta(days=1)).strftime("%Y-%m")
    datos = {"fuente": PAGINA, "meses": {m: z for m, z in sorted(meses.items()) if m >= desde}}
    SALIDA.write_text(json.dumps(datos, ensure_ascii=False, separators=(",", ":")) + "\n", "utf-8")
    print(f"{leidos} de {len(links)} cronogramas leídos. " + ", ".join(f"{m}: {len(z)} zonas" for m, z in datos["meses"].items()))
    fichas = json.loads((SALIDA.parent / "farmacias.json").read_text("utf-8"))
    nuevas = sorted({f"{z['zona']}|{f['n']}" for zs in datos["meses"].values() for z in zs for l in z["dias"].values() for f in l} - set(fichas))
    if nuevas:
        print(f"Sin dirección en farmacias.json ({len(nuevas)}): " + ", ".join(nuevas))
    if hoy.strftime("%Y-%m") not in datos["meses"]:
        aviso("no hay turnos del mes en curso")


if __name__ == "__main__":
    main()
