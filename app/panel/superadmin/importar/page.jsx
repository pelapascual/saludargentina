"use client";
import Deslizar from "../../../../components/Deslizar";
import AltaRapida from "./AltaRapida";
import CargarDesdeLink from "../../../../components/CargarDesdeLink";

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
  profesionales: { label: "Profesionales", cols: ["nombre", "especialidad", "matricula", "telefono", "whatsapp", "email", "direccion", "zona", "localidad", "provincia", "obras_sociales", "instagram", "etiquetas"], ejemplo: "nombre,especialidad,matricula,telefono,whatsapp,email,direccion,zona,localidad,provincia,obras_sociales,instagram,etiquetas\nDra. Ana Ruiz,Pediatría,MP 1234,261 555 0000,2615550000,ana@mail.com,San Martín 100,Godoy Cruz,Godoy Cruz,Mendoza,OSEP;OSDE,@draanaruiz,\"niños, vacunas\"" },
  lugares: { label: "Clínicas, hospitales, salitas", cols: ["nombre", "tipo", "especialidades", "telefono", "whatsapp", "email", "direccion", "zona", "localidad", "provincia", "guardia", "financiamiento", "web", "instagram", "etiquetas", "refes_id"], ejemplo: "nombre,tipo,especialidades,telefono,whatsapp,email,direccion,zona,localidad,provincia,guardia,web,instagram,etiquetas\nCAPS 12,salita,Clínica médica;Vacunación,261 555 0001,,,Belgrano 50,Maipú,Maipú,Mendoza,no,,,\"vacunas, control de niños\"" },
  negocios: { label: "Negocios (ortopedias, ópticas, etc.)", cols: ["nombre", "rubro", "telefono", "whatsapp", "email", "direccion", "zona", "localidad", "provincia", "web", "instagram", "etiquetas", "plan"], ejemplo: "nombre,rubro,telefono,whatsapp,email,direccion,zona,localidad,provincia,web,instagram,etiquetas,plan\nOrtopedia Andes,Ortopedia,261 555 0002,2615550002,ventas@ortopediaandes.com,Av. San Martín 1200,Ciudad,Mendoza,Mendoza,www.ortopediaandes.com.ar,@ortopediaandes,\"sillas de ruedas, alquiler, plantillas\",Básico" },
};
const norm = (t) => (t || "").toString().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]/g, "");
const lista = (t) => { const l = (t || "").split(/[,;|]/).map((x) => x.trim()).filter(Boolean); return l.length ? l : undefined; };
const key = (k) => norm(k).replace(/s$/, "");

export default function Importar() {
  const [modo, setModo] = useState("rapida");
  const [tipo, setTipo] = useState("negocios");
  const [filas, setFilas] = useState(null);
  const [prov, setProv] = useState("");
  const [archivo, setArchivo] = useState("");
  const [hecho, setHecho] = useState("");
  const [cargando, setCargando] = useState(false);
  const [data, setData] = useState(DEFAULT_SALUD_DATA);
  useEffect(() => setData(loadAppData()), []);
  const T = TIPOS[tipo];

  const existentes = new Set([
    ...(data.entities || []).map((e) => norm(e.name) + norm(e.localidad || "")),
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
      const n = o.nombre ? norm(o.nombre) + norm(o.localidad || "") : "";
      const estado = !n ? "sin nombre" : existentes.has(n) ? "ya existe" : vistos.has(n) ? "repetida en el archivo" : "nueva";
      vistos.add(n);
      return { ...o, _estado: estado, _ok: estado === "nueva" };
    }));
    setProv(rows.some((r) => r.provincia) ? "Mendoza" : "");
  };

  const confirmar = async () => {
    if (cargando) return;
    setCargando(true);
    try { await guardar(); } finally { setCargando(false); }
  };
  const guardar = async () => {
    const nuevas = filas.filter((f) => f._ok && (!prov || f.provincia === prov));
    if (hasAdminToken()) {
      try {
        const filasApi = nuevas.map((f) => ({ nombre: f.nombre, rubro: f.rubro, subtipo: tipo === "lugares" ? f.tipo || undefined : undefined,
          category: f.especialidad || f.especialidades || f.rubro || "", matricula: f.matricula, phone: f.telefono, address: f.direccion, zone: f.zona,
          insurances: (f.obras_sociales || "").split(/[;|]/).map((s) => s.trim()).filter(Boolean), web: f.web, plan: f.plan || "Básico",
          provincia: f.provincia, localidad: f.localidad, financiamiento: f.financiamiento, refes_id: f.refes_id,
          whatsapp: f.whatsapp || undefined, email: f.email || undefined, instagram: f.instagram || undefined, tags: lista(f.etiquetas) }));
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
        web: f.web || "", whatsapp: f.whatsapp || "", email: f.email || "", instagram: f.instagram || "", tags: lista(f.etiquetas) || [],
        localidad: f.localidad || "", provincia: f.provincia || "", plan: f.plan || "Básico", importado: true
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
  const visibles = (filas || []).map((f, i) => [f, i]).filter(([f]) => !prov || f.provincia === prov);
  const provincias = [...new Set((filas || []).map((f) => f.provincia).filter(Boolean))].sort();
  const cuenta = (e) => visibles.filter(([f]) => f._estado === e).length;

  return (
    <PanelLayout role="Superadmin" who="Equipo Salud Argentina" nav={SUPERADMIN_NAV} title="Importar">
      <div className="flex flex-wrap gap-2">
        {[["rapida", "Alta rápida (de a uno)"], ["planilla", "Desde planilla (muchos)"]].map(([k, t]) => (
          <button key={k} onClick={() => setModo(k)} className={`h-11 px-5 rounded-xl text-sm font-extrabold ${modo === k ? "bg-celeste text-[#0B1A30]" : "border border-slate-300 dark:border-slate-700"}`}>{t}</button>
        ))}
      </div>
      {modo === "rapida" ? <><CargarDesdeLink /><AltaRapida /></> : <>
      <Card title="1. ¿Qué vas a importar?">
        <div className="flex flex-wrap gap-2">
          {Object.entries(TIPOS).map(([k, t]) => (
            <button key={k} onClick={() => { setTipo(k); setFilas(null); setHecho(""); }}
              className={`px-4 py-2 rounded-xl text-sm font-bold ${tipo === k ? "bg-noche text-white dark:bg-menta dark:text-noche" : "bg-slate-100 dark:bg-slate-800"}`}>{t.label}</button>
          ))}
        </div>
        <p className="text-sm text-slate-500">Columnas: {T.cols.join(", ")}. Varias obras sociales o especialidades van separadas con punto y coma; las etiquetas, con comas (en la planilla, entre comillas). Las columnas que no uses podés dejarlas vacías o borrarlas.</p>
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
          {provincias.length > 0 && (
            <label className="flex items-center gap-2 text-sm font-bold">Provincia
              <select value={prov} onChange={(e) => setProv(e.target.value)} className="h-10 px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent">
                <option value="">Todas ({filas.length})</option>
                {provincias.map((p) => <option key={p} value={p}>{p} ({filas.filter((f) => f.provincia === p).length})</option>)}
              </select>
            </label>
          )}
          <div className="flex flex-wrap gap-2">
            <Tag>{cuenta("nueva")} nuevas</Tag>
            <Tag tone="amber">{cuenta("ya existe") + cuenta("repetida en el archivo")} duplicadas</Tag>
            {cuenta("sin nombre") > 0 && <Tag tone="red">{cuenta("sin nombre")} sin nombre</Tag>}
          </div>
          <Deslizar className="max-h-[420px]">
            <table className="w-full text-sm">
              <thead className="text-left text-slate-500"><tr><th className="py-2">Cargar</th>{T.cols.map((c) => <th key={c} className="capitalize">{c.replace("_", " ")}</th>)}<th>Estado</th></tr></thead>
              <tbody>
                {visibles.slice(0, 300).map(([f, i]) => (
                  <tr key={i} className="border-t border-slate-100 dark:border-slate-800">
                    <td className="py-2"><input type="checkbox" checked={f._ok} disabled={f._estado === "sin nombre"} onChange={() => setFilas(filas.map((x, j) => j === i ? { ...x, _ok: !x._ok } : x))} /></td>
                    {T.cols.map((c) => <td key={c} className="pr-3">{f[c]}</td>)}
                    <td><Tag tone={tone[f._estado]}>{f._estado}</Tag></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Deslizar>
          <div className="flex gap-2">
            <button onClick={confirmar} disabled={cargando} className="h-11 px-5 rounded-xl bg-noche text-white dark:bg-menta dark:text-noche font-bold text-sm disabled:opacity-60">{cargando ? "Cargando... no cierres la página" : `Cargar ${visibles.filter(([f]) => f._ok).length} seleccionadas`}</button>
            <button onClick={() => setFilas(null)} className="h-11 px-4 rounded-xl border border-slate-300 dark:border-slate-700 font-bold text-sm">Cancelar</button>
          </div>
          <p className="text-xs text-slate-500">{visibles.length > 300 && `Se muestran las primeras 300 de ${visibles.length}; se cargan todas las tildadas. `}Los lugares sin coordenadas aparecen en el buscador y en su ficha; en el mapa, cuando se geolocalicen. Los duplicados vienen destildados; podés tildarlos si son otro lugar con el mismo nombre.</p>
        </Card>
      )}
      </>}
    </PanelLayout>
  );
}
