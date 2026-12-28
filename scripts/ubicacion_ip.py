# Arma public/api/ip/: de qué ciudad (Argentina) o país es cada conexión, para las estadísticas de visitas.
# Así la ubicación se resuelve en nuestro servidor, sin mandarle la IP de nadie a otro servicio.
# Fuente: DB-IP City Lite (https://db-ip.com, CC BY 4.0: hay que nombrarla donde se muestran los datos).
# Conviene rehacerlo un par de veces por año, porque las conexiones cambian de lugar:
#   npm pack @ip-location-db/dbip-city-mmdb && tar xzf ip-location-db-*.tgz && pip install maxminddb
#   python scripts/ubicacion_ip.py package
#
# Formato: registros ordenados, sin huecos, para buscar por mitades. ip4.bin: inicio (4 bytes) + lugar (2).
# ip6.bin: primeros 8 bytes del inicio + lugar (2). «lugar» es la posición en lugares.json ([país, provincia, ciudad]); 0 = no se sabe.
import json, re, struct, sys, unicodedata, urllib.request
from multiprocessing import Pool
from pathlib import Path

import maxminddb

SALIDA = Path(__file__).resolve().parent.parent / "public/api/ip"
PROVINCIAS = {"Buenos Aires F.D.": "CABA", "Cordoba": "Córdoba", "Entre Rios": "Entre Ríos", "Neuquen": "Neuquén", "Rio Negro": "Río Negro", "Tucuman": "Tucumán"}


def norm(t):
    t = unicodedata.normalize("NFD", t or "").encode("ascii", "ignore").decode().lower()
    return re.sub(r"[^a-z0-9]+", " ", t).strip()


# La fuente viene sin acentos: los nombres bien escritos salen de Georef (datos.gob.ar)
def acentos():
    res = {}
    for tipo in ("localidades", "departamentos"):
        url = f"https://apis.datos.gob.ar/georef/api/{tipo}?campos=nombre,provincia.nombre&max=5000"
        with urllib.request.urlopen(url, timeout=60) as r:
            for x in json.load(r)[tipo]:
                n = x["nombre"]
                n = n if n != n.upper() else re.sub(r"\b(De|Del|La|Las|Los|El|Y)\b", lambda m: m[0].lower(), n.title())
                res[(norm(x["provincia"]["nombre"]), norm(n))] = n[:1].upper() + n[1:]
    return res


# [(inicio, (país, provincia, ciudad) o None)], sin repetir lugares seguidos
def tramos(archivo):
    v6 = "ipv6" in archivo
    res, sigue, antes = [], 0, None
    def sumar(ini, lugar):
        nonlocal antes
        if res and res[-1][0] == ini: res.pop(); antes = res[-1][1] if res else None
        if not res or lugar != antes: res.append((ini, lugar)); antes = lugar
    for red, d in maxminddb.open_database(archivo):
        ini, fin = int(red.network_address), int(red.broadcast_address) + 1
        if v6: ini, fin = ini >> 64, max(fin >> 64, (ini >> 64) + 1)
        if ini < sigue: continue  # más chico que un /64: vale el primero
        pais = d.get("country_code") or None
        lugar = pais and ((pais, d.get("state1") or "", re.sub(r"\s*\(.*", "", d.get("city") or "")) if pais == "AR" else (pais, "", ""))
        if ini > sigue: sumar(sigue, None)
        sumar(ini, lugar)
        sigue = fin
    if sigue < 1 << (64 if v6 else 32): sumar(sigue, None)
    return res


if __name__ == "__main__":
    de = sys.argv[1]
    with Pool(2) as p:
        r4, r6 = p.map(tramos, [f"{de}/dbip-city-ipv4.mmdb", f"{de}/dbip-city-ipv6.mmdb"])
    bien = acentos()

    def prolijo(l):
        pais, prov, ciudad = l
        if pais != "AR": return [pais, "", ""]
        prov = PROVINCIAS.get(prov, prov)
        if prov == "CABA": return [pais, prov, "Ciudad de Buenos Aires"]
        return [pais, prov, bien.get((norm(prov), norm(ciudad)), ciudad)]

    lugares, pos = [None], {None: 0}
    for _, l in r4 + r6:
        if l not in pos:
            q = prolijo(l)
            if q not in lugares: lugares.append(q)
            pos[l] = lugares.index(q)
    assert len(lugares) < 65536
    SALIDA.mkdir(parents=True, exist_ok=True)
    for nombre, filas, f in (("ip4.bin", r4, ">IH"), ("ip6.bin", r6, ">QH")):
        (SALIDA / nombre).write_bytes(b"".join(struct.pack(f, i, pos[l]) for i, l in filas))
        print(nombre, len(filas), "tramos")
    (SALIDA / "lugares.json").write_text(json.dumps(lugares, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    print(len(lugares), "lugares")
