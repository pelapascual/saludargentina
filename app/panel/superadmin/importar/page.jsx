"use client";

import { useEffect, useState } from "react";
import PanelLayout, { Card, Tag } from "../../../../components/PanelLayout";
import { SUPERADMIN_NAV } from "../../../../lib/superadminNav";
import { api, hasAdminToken, syncDirectorio } from "../../../../lib/api";
import { loadAppData, saveAppData } from "../../../../lib/store";
import { DEFAULT_SALUD_DATA } from "../../../../data/seedData";

// Importar desde archivo (CSV o Excel). No hace scraping de otras webs:
// cada sitio tiene sus permisos y términos, así que se carga lo que el equipo exporta o arma.
const TIPOS = {
  especialidades: { label: "Especialidades", cols: ["nombre", "rubro"], ejemplo: "nombre,rubro\nCardiología,Médicos\nOrtodoncia,Odontología" },
  profesionales: { label: "Profesionales", cols: ["nombre", "especialidad", "matricula", "telefono", "direccion", "zona", "obras_sociales"], ejemplo: "nombre,especialidad,matricula,telefono,direccion,zona,obras_sociales\nDra. Ana Ruiz,Pediatría,MP 1234,261 555 0000,San Martín 100,Godoy Cruz,OSEP;OSDE" },
  lugares: { label: "Clínicas, hospitales, salitas", cols: ["nombre", "tipo", "especialidades", "telefono", "direccion", "zona", "guardia"], ejemplo: "nombre,tipo,especialidades,telefono,direccion,zona,guardia\nCAPS 12,salita,Clínica médica;Vacunación,261 555 0001,Belgrano 50,Maipú,no" },
  negocios: { label: "Negocios (ortopedias, ópticas, etc.)", cols: ["nombre", "rubro", "telefono", "direccion", "zona", "web", "plan"], ejemplo: "nombre,rubro,telefono,direccion,zona,web,plan\nOrtopedia Andes,Ortopedia,261 555 0002,Mitre 900,Ciudad,,Básico" }
};
const norm = (t) => (t || "").toString().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]/g, "");
const key = (k) => norm(k).replace(/s$/, "");

export default function Importar() {
  const [tipo, setTipo] = useState("profesionales");
  const [filas, setFilas] = useState(null);
  const [archivo, setArchivo] = useState("");
  const [hecho, setHecho] = useState("");
  const [data, setData] = useState(DEFAULT_SALUD_DATA);
  useEffect(() => setData(loadAppData()), []);
  const T = TIPOS[tipo];

  const existentes = new Set([
    ...(data.entities || []).map((e) => norm(e.name)),
    ...(data.pharmacies || []).map((e) => norm(e.name)),
    ...(tipo === "especialidades" ? (data.entities || []).map((e) => norm(e.category)) : [])
  ]);

  const leer = async (file) => {
    setHecho(""); setArchivo(file.name);
    const XLSX = await import("xlsx");
    const wb = /\.csv$/i.test(file.name) ? XLSX.read(await file.text(), { type: "string" }) : XLSX.read(await file.arrayBuffer());
    const rows = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { defval: "" });
    const vistos = new Set();
    setFilas(rows.map((r) => {
      const o = {};
      Object.keys(r).forEach((k) => { const c = T.cols.find((c) => key(c) === key(k)); if (c) o[c] = String(r[k]).trim(); });
      const n = norm(o.nombre);
      const estado = !n ? "sin nombre" : existentes.has(n) ? "ya existe" : vistos.has(n) ? "repetida en el archivo" : "nueva";
      vistos.add(n);
      return { ...o, _estado: estado, _ok: estado === "nueva" };
    }));
  };

  const confirmar = async () => {
    const nuevas = filas.filter((f) => f._ok);
    if (hasAdminToken()) {
      try {
        const filasApi = nuevas.map((f) => ({ nombre: f.nombre, rubro: f.rubro, subtipo: tipo === "lugares" ? f.tipo || undefined : undefined,
          category: f.especialidad || f.especialidades || f.rubro || "", matricula: f.matricula, phone: f.telefono, address: f.direccion, zone: f.zona,
          insurances: (f.obras_sociales || "").split(/[;|]/).map((s) => s.trim()).filter(Boolean), web: f.web, plan: f.plan || "Básico" }));
        const r = await api("admin/importar", { method: "POST", admin: true, body: { tipo, filas: filasApi } });
        await syncDirectorio(); setData(loadAppData());
        setHecho(`Se guardaron ${r.cargados} en la base de datos.`); setFilas(null); return;
      } catch (x) { setHecho(`No se pudo guardar en la base (${x.message}). Se guardó solo en este navegador.`); }
    }
    if (tipo !== "especialidades") {
      let id = Math.max(0, ...(data.entities || []).map((e) => e.id)) + 1;
      const ents = nuevas.map((f) => ({
        id: id++, name: f.nombre,
        type: tipo === "profesionales" ? "profesional" : tipo === "negocios" ? "comerciante" : "centro",
        subtipo: tipo === "lugares" ? f.tipo || undefined : undefined,
        category: f.especialidad || f.especialidades || f.rubro || "", matricula: f.matricula || "",
        phone: f.telefono || "", address: f.direccion || "", zone: f.zona || "",
        insurances: (f.obras_sociales || "").split(/[;|]/).map((s) => s.trim()).filter(Boolean),
        web: f.web || "", plan: f.plan || "Básico", importado: true
      }));
      const next = { ...data, entities: [...(data.entities || []), ...ents] };
      saveAppData(next); setData(next);
    } else {
      const next = { ...data, especialidades: [...(data.especialidades || []), ...nuevas.map((f) => ({ nombre: f.nombre, rubro: f.rubro || "" }))] };
      saveAppData(next); setData(next);
    }
    setHecho(`Se cargaron ${nuevas.length} ${T.label.toLowerCase()}. Quedan sin ubicación en el mapa hasta que se geolocalicen.`);
    setFilas(null);
  };

  const plantilla = () => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob(["\ufeff" + T.ejemplo], { type: "text/csv" }));
    a.download = `plantilla-${tipo}.csv`; a.click();
  };

  const tone = { "nueva": "menta", "ya existe": "amber", "repetida en el archivo": "amber", "sin nombre": "red" };
  const cuenta = (e) => (filas || []).filter((f) => f._estado === e).length;

  return (
    <PanelLayout role="Superadmin" who="Equipo Salud Argentina" nav={SUPERADMIN_NAV} title="Importar">
      <Card title="1. ¿Qué vas a importar?">
        <div className="flex flex-wrap gap-2">
          {Object.entries(TIPOS).map(([k, t]) => (
            <button key={k} onClick={() => { setTipo(k); setFilas(null); setHecho(""); }}
              className={`px-4 py-2 rounded-xl text-sm font-bold ${tipo === k ? "bg-noche text-white dark:bg-menta dark:text-noche" : "bg-slate-100 dark:bg-slate-800"}`}>{t.label}</button>
          ))}
        </div>
        <p className="text-sm text-slate-500">Columnas: {T.cols.join(", ")}. Varias obras sociales o especialidades van separadas con punto y coma.</p>
      </Card>

      <Card title="2. Subí el archivo">
        <div className="flex flex-wrap gap-2 items-center">
          <label className="h-11 px-4 rounded-xl bg-noche text-white dark:bg-menta dark:text-noche font-bold text-sm flex items-center cursor-pointer">
            Elegir CSV o Excel
            <input type="file" accept=".csv,.xlsx,.xls" className="hidden" onChange={(e) => e.target.files[0] && leer(e.target.files[0])} />
          </label>
          <button onClick={plantilla} className="h-11 px-4 rounded-xl border border-slate-300 dark:border-slate-700 font-bold text-sm">Bajar plantilla</button>
          {archivo && <span className="text-sm text-slate-500">{archivo}</span>}
        </div>
        <p className="text-xs text-slate-500">No copiamos datos de otras páginas automáticamente: cada sitio tiene sus términos. Cargá listados propios, de colegios o cámaras que te los den, o de los mismos profesionales y negocios.</p>
        {hecho && <p className="text-sm font-bold text-menta-700">{hecho}</p>}
      </Card>

      {filas && (
        <Card title="3. Revisá antes de cargar">
          <div className="flex flex-wrap gap-2">
            <Tag>{cuenta("nueva")} nuevas</Tag>
            <Tag tone="amber">{cuenta("ya existe") + cuenta("repetida en el archivo")} duplicadas</Tag>
            {cuenta("sin nombre") > 0 && <Tag tone="red">{cuenta("sin nombre")} sin nombre</Tag>}
          </div>
          <div className="overflow-x-auto max-h-[420px]">
            <table className="w-full text-sm">
              <thead className="text-left text-slate-500"><tr><th className="py-2">Cargar</th>{T.cols.map((c) => <th key={c} className="capitalize">{c.replace("_", " ")}</th>)}<th>Estado</th></tr></thead>
              <tbody>
                {filas.map((f, i) => (
                  <tr key={i} className="border-t border-slate-100 dark:border-slate-800">
                    <td className="py-2"><input type="checkbox" checked={f._ok} disabled={f._estado === "sin nombre"} onChange={() => setFilas(filas.map((x, j) => j === i ? { ...x, _ok: !x._ok } : x))} /></td>
                    {T.cols.map((c) => <td key={c} className="pr-3">{f[c]}</td>)}
                    <td><Tag tone={tone[f._estado]}>{f._estado}</Tag></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="flex gap-2">
            <button onClick={confirmar} className="h-11 px-5 rounded-xl bg-noche text-white dark:bg-menta dark:text-noche font-bold text-sm">Cargar {filas.filter((f) => f._ok).length} seleccionadas</button>
            <button onClick={() => setFilas(null)} className="h-11 px-4 rounded-xl border border-slate-300 dark:border-slate-700 font-bold text-sm">Cancelar</button>
          </div>
          <p className="text-xs text-slate-500">Los duplicados vienen destildados; podés tildarlos si son otro lugar con el mismo nombre.</p>
        </Card>
      )}
    </PanelLayout>
  );
}
