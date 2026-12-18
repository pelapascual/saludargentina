"use client";

import { useEffect, useState } from "react";
import { Lock, UploadCloud, Plus, Trash2, ArrowLeft, CheckCircle2 } from "lucide-react";
import { loadAppData, saveAppData } from "../../lib/store";
import { DEFAULT_SALUD_DATA } from "../../data/seedData";

export default function AdminPage() {
  const [data, setData] = useState(DEFAULT_SALUD_DATA);
  const [authed, setAuthed] = useState(false);
  const [passInput, setPassInput] = useState("");
  const [tab, setTab] = useState("entities");
  const [token, setToken] = useState("");
  const [publishing, setPublishing] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");

  useEffect(() => {
    const loaded = loadAppData();
    setData(loaded);
    const savedToken = localStorage.getItem("salud_gh_pat") || "";
    setToken(savedToken);
  }, []);

  // La contraseña nunca se guarda en el código: el build recibe solo su hash SHA-256
  // desde el secreto ADMIN_PASSWORD_SHA256 de GitHub Actions.
  const ADMIN_HASH = (process.env.NEXT_PUBLIC_ADMIN_PASSWORD_SHA256 || "").trim().toLowerCase();

  const sha256Hex = async (text) => {
    const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
    return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, "0")).join("");
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!ADMIN_HASH) {
      setStatusMsg("El panel está bloqueado: falta configurar el secreto ADMIN_PASSWORD_SHA256 en GitHub.");
      return;
    }
    if ((await sha256Hex(passInput)) === ADMIN_HASH) {
      setAuthed(true);
      setStatusMsg("");
    } else {
      setStatusMsg("Contraseña incorrecta.");
    }
  };

  const updateAndSave = (nextData) => {
    setData(nextData);
    saveAppData(nextData);
  };

  const handlePublishGitHub = async () => {
    if (!token.trim()) {
      setStatusMsg("Ingresá tu GitHub Token (PAT) en Configuración General antes de publicar.");
      setTab("config");
      return;
    }
    localStorage.setItem("salud_gh_pat", token.trim());
    setPublishing(true);
    setStatusMsg("Publicando cambios en GitHub...");

    const owner = data.config.githubOwner || "pelapascual";
    const repo = data.config.githubRepo || "saludargentina";
    const branch = data.config.githubBranch || "main";
    const path = "data/seedData.js";
    const apiUrl = `https://api.github.com/repos/${owner}/${repo}/contents/${path}`;

    try {
      let sha = undefined;
      const getRes = await fetch(`${apiUrl}?ref=${branch}`, {
        headers: {
          Authorization: `Bearer ${token.trim()}`,
          Accept: "application/vnd.github+json"
        }
      });
      if (getRes.ok) {
        const meta = await getRes.json();
        sha = meta.sha;
      }

      const { adminPassword: _omit, ...publicConfig } = data.config || {};
      const publicData = { ...data, config: publicConfig };
      const fileSource = `export const DEFAULT_SALUD_DATA = ${JSON.stringify(publicData, null, 2)};\n`;
      const encoded = btoa(unescape(encodeURIComponent(fileSource)));

      const putRes = await fetch(apiUrl, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token.trim()}`,
          Accept: "application/vnd.github+json",
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          message: "Actualizar datos desde Panel Admin Salud Argentina",
          content: encoded,
          branch,
          ...(sha ? { sha } : {})
        })
      });

      if (!putRes.ok) {
        const err = await putRes.json();
        throw new Error(err.message || "Error al escribir en GitHub");
      }

      setStatusMsg("¡Publicado! GitHub Actions está actualizando la web en vivo.");
    } catch (err) {
      setStatusMsg(`Error al publicar: ${err.message}`);
    } finally {
      setPublishing(false);
    }
  };

  if (!authed) {
    return (
      <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
        <form onSubmit={handleLogin} className="bg-white rounded-3xl p-8 max-w-md w-full shadow-lg border border-slate-200 space-y-5">
          <div className="w-12 h-12 rounded-2xl bg-teal-600 text-white flex items-center justify-center">
            <Lock className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900">Panel Admin Salud Argentina</h1>
            <p className="text-sm text-slate-600 mt-1">Ingresá tu contraseña de administración.</p>
          </div>
          <input
            type="password"
            value={passInput}
            onChange={(e) => setPassInput(e.target.value)}
            placeholder="Contraseña"
            className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-base"
          />
          {statusMsg && <p className="text-sm font-bold text-rose-600">{statusMsg}</p>}
          <button
            type="submit"
            className="w-full py-3.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-extrabold text-base transition"
          >
            Entrar al panel
          </button>
          <a href="/" className="block text-center text-sm font-bold text-slate-500 hover:text-teal-700">
            ← Volver a la web
          </a>
        </form>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 pb-16">
      <header className="bg-gradient-to-r from-teal-800 to-emerald-600 text-white shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <a href="/" className="p-2 rounded-xl bg-white/15 hover:bg-white/25 transition">
              <ArrowLeft className="w-5 h-5" />
            </a>
            <div>
              <h1 className="text-xl font-extrabold">Panel Admin • Salud Argentina</h1>
              <p className="text-xs text-teal-100">Editá puntos del mapa, directorio, farmacias y publicá con 1 clic</p>
            </div>
          </div>

          <button
            onClick={handlePublishGitHub}
            disabled={publishing}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white text-teal-900 hover:bg-teal-50 font-extrabold text-sm shadow-sm transition disabled:opacity-60"
          >
            <UploadCloud className="w-5 h-5 text-teal-600" />
            {publishing ? "Publicando..." : "Actualizar Web (GitHub)"}
          </button>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        {statusMsg && (
          <div className="mb-6 p-4 rounded-2xl bg-teal-900 text-white text-sm font-semibold flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
            <span>{statusMsg}</span>
          </div>
        )}

        <div className="flex flex-wrap gap-2 mb-6">
          {[
            { id: "entities", label: `Directorio & Mapa (${data.entities.length})` },
            { id: "pharmacies", label: `Farmacias de Turno (${data.pharmacies.length})` },
            { id: "products", label: `Tienda (${data.products.length})` },
            { id: "config", label: "Configuración General" }
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`px-4 py-2.5 rounded-xl text-sm font-bold transition ${
                tab === t.id ? "bg-teal-600 text-white" : "bg-white border border-slate-200 text-slate-700"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {tab === "entities" && (
          <div className="space-y-4">
            <button
              onClick={() =>
                updateAndSave({
                  ...data,
                  entities: [
                    {
                      id: "ent-" + Date.now(),
                      type: "profesional",
                      name: "Nuevo Profesional / Entidad",
                      category: "Clínica Médica",
                      matricula: "MP 0000",
                      province: "Mendoza",
                      zone: "Chacras de Coria",
                      address: "Dirección en Mendoza",
                      lat: -32.9815,
                      lng: -68.8765,
                      phone: data.config.whatsappNumber,
                      rating: "5.0",
                      nextSlot: "Turnos disponibles",
                      insurances: ["OSDE", "Particular"],
                      bio: "Descripción del servicio."
                    },
                    ...data.entities
                  ]
                })
              }
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 text-white text-sm font-bold"
            >
              <Plus className="w-4 h-4" /> Agregar punto al mapa y directorio
            </button>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {data.entities.map((ent, idx) => (
                <div key={ent.id} className="bg-white p-6 rounded-3xl border border-slate-200 space-y-3">
                  <div className="flex items-center justify-between">
                    <select
                      value={ent.type}
                      onChange={(e) => {
                        const next = [...data.entities];
                        next[idx] = { ...ent, type: e.target.value };
                        updateAndSave({ ...data, entities: next });
                      }}
                      className="px-3 py-1.5 rounded-lg bg-slate-100 text-xs font-bold"
                    >
                      <option value="profesional">Profesional / Consultorio</option>
                      <option value="centro">Centro Médico / Clínica</option>
                      <option value="comerciante">Comerciante / Negocio</option>
                    </select>
                    <button
                      onClick={() =>
                        updateAndSave({
                          ...data,
                          entities: data.entities.filter((x) => x.id !== ent.id)
                        })
                      }
                      className="p-2 text-rose-600 hover:bg-rose-50 rounded-lg"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <input
                    type="text"
                    value={ent.name}
                    onChange={(e) => {
                      const next = [...data.entities];
                      next[idx] = { ...ent, name: e.target.value };
                      updateAndSave({ ...data, entities: next });
                    }}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 font-bold text-sm"
                  />

                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={ent.category}
                      placeholder="Especialidad / Rubro"
                      onChange={(e) => {
                        const next = [...data.entities];
                        next[idx] = { ...ent, category: e.target.value };
                        updateAndSave({ ...data, entities: next });
                      }}
                      className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs"
                    />
                    <input
                      type="text"
                      value={ent.zone}
                      placeholder="Zona"
                      onChange={(e) => {
                        const next = [...data.entities];
                        next[idx] = { ...ent, zone: e.target.value };
                        updateAndSave({ ...data, entities: next });
                      }}
                      className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs"
                    />
                  </div>

                  <input
                    type="text"
                    value={ent.address}
                    placeholder="Dirección exacta"
                    onChange={(e) => {
                      const next = [...data.entities];
                      next[idx] = { ...ent, address: e.target.value };
                      updateAndSave({ ...data, entities: next });
                    }}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs"
                  />

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="text-[11px] font-bold text-slate-500">Latitud (Mapa)</label>
                      <input
                        type="number"
                        step="0.0001"
                        value={ent.lat ?? -32.9815}
                        onChange={(e) => {
                          const next = [...data.entities];
                          next[idx] = { ...ent, lat: parseFloat(e.target.value) };
                          updateAndSave({ ...data, entities: next });
                        }}
                        className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-bold text-slate-500">Longitud (Mapa)</label>
                      <input
                        type="number"
                        step="0.0001"
                        value={ent.lng ?? -68.8765}
                        onChange={(e) => {
                          const next = [...data.entities];
                          next[idx] = { ...ent, lng: parseFloat(e.target.value) };
                          updateAndSave({ ...data, entities: next });
                        }}
                        className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === "pharmacies" && (
          <div className="space-y-4">
            <button
              onClick={() =>
                updateAndSave({
                  ...data,
                  pharmacies: [
                    {
                      id: "pharm-" + Date.now(),
                      name: "Nueva Farmacia de Turno",
                      area: "Luján / Chacras",
                      zone: "Chacras de Coria",
                      address: "Dirección de la farmacia",
                      lat: -32.9802,
                      lng: -68.8758,
                      hours: "Abierta 24 hs (De Turno)",
                      phone: "261 496-0000"
                    },
                    ...data.pharmacies
                  ]
                })
              }
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-bold"
            >
              <Plus className="w-4 h-4" /> Agregar Farmacia de Turno
            </button>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {data.pharmacies.map((p, idx) => (
                <div key={p.id} className="bg-white p-6 rounded-3xl border border-slate-200 space-y-3">
                  <div className="flex justify-between">
                    <span className="text-xs font-bold text-emerald-700">Farmacia #{idx + 1}</span>
                    <button
                      onClick={() =>
                        updateAndSave({
                          ...data,
                          pharmacies: data.pharmacies.filter((x) => x.id !== p.id)
                        })
                      }
                      className="text-rose-600"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <input
                    type="text"
                    value={p.name}
                    onChange={(e) => {
                      const next = [...data.pharmacies];
                      next[idx] = { ...p, name: e.target.value };
                      updateAndSave({ ...data, pharmacies: next });
                    }}
                    className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 font-bold text-sm"
                  />
                  <input
                    type="text"
                    value={p.address}
                    onChange={(e) => {
                      const next = [...data.pharmacies];
                      next[idx] = { ...p, address: e.target.value };
                      updateAndSave({ ...data, pharmacies: next });
                    }}
                    className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="number"
                      step="0.0001"
                      value={p.lat ?? -32.9802}
                      onChange={(e) => {
                        const next = [...data.pharmacies];
                        next[idx] = { ...p, lat: parseFloat(e.target.value) };
                        updateAndSave({ ...data, pharmacies: next });
                      }}
                      className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs"
                    />
                    <input
                      type="number"
                      step="0.0001"
                      value={p.lng ?? -68.8758}
                      onChange={(e) => {
                        const next = [...data.pharmacies];
                        next[idx] = { ...p, lng: parseFloat(e.target.value) };
                        updateAndSave({ ...data, pharmacies: next });
                      }}
                      className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === "products" && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {data.products.map((prod, idx) => (
              <div key={prod.id} className="bg-white p-6 rounded-3xl border border-slate-200 space-y-3">
                <input
                  type="text"
                  value={prod.name}
                  onChange={(e) => {
                    const next = [...data.products];
                    next[idx] = { ...prod, name: e.target.value };
                    updateAndSave({ ...data, products: next });
                  }}
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 font-bold text-sm"
                />
                <input
                  type="number"
                  value={prod.price}
                  onChange={(e) => {
                    const next = [...data.products];
                    next[idx] = { ...prod, price: Number(e.target.value) };
                    updateAndSave({ ...data, products: next });
                  }}
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-sm"
                />
              </div>
            ))}
          </div>
        )}

        {tab === "config" && (
          <div className="bg-white p-7 rounded-3xl border border-slate-200 max-w-2xl space-y-4">
            <h2 className="text-xl font-extrabold text-slate-900">Configuración General & GitHub</h2>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1">Usuario GitHub</label>
                <input
                  type="text"
                  value={data.config.githubOwner}
                  onChange={(e) =>
                    updateAndSave({ ...data, config: { ...data.config, githubOwner: e.target.value } })
                  }
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1">Repositorio GitHub</label>
                <input
                  type="text"
                  value={data.config.githubRepo}
                  onChange={(e) =>
                    updateAndSave({ ...data, config: { ...data.config, githubRepo: e.target.value } })
                  }
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-1">GitHub Token (PAT local)</label>
              <input
                type="password"
                value={token}
                onChange={(e) => {
                  setToken(e.target.value);
                  localStorage.setItem("salud_gh_pat", e.target.value);
                }}
                placeholder="ghp_..."
                className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm"
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
