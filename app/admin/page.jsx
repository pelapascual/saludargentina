"use client";

import { useEffect, useState } from "react";
import { Download, RefreshCw, Rocket, Trash2 } from "lucide-react";
import { loadAppData, saveAppData, resetAppData, getList, KEYS } from "../../lib/store";
import { DEFAULT_SALUD_DATA } from "../../data/seedData";

export default function AdminPage() {
  const [auth, setAuth] = useState(false);
  const [passInput, setPassInput] = useState("");
  const [data, setData] = useState(DEFAULT_SALUD_DATA);
  const [toast, setToast] = useState("");
  const [githubToken, setGithubToken] = useState("");
  const [deploying, setDeploying] = useState(false);

  const [newEnt, setNewEnt] = useState({
    type: "profesional",
    name: "",
    category: "Clínica Médica",
    province: "Mendoza",
    zone: "Chacras de Coria",
    address: "",
    matricula: "",
    insurances: "OSDE, OSEP, Particular",
    nextSlot: "Mañana 10:00",
    phone: "",
    bio: ""
  });

  const [newPharm, setNewPharm] = useState({
    name: "",
    area: "Luján / Chacras",
    address: "",
    phone: "",
    hours: "Abierta 24 hs (De Turno)"
  });

  const [newProd, setNewProd] = useState({
    name: "",
    category: "",
    price: "",
    tag: "Envío hoy"
  });

  useEffect(() => {
    setData(loadAppData());
    if (sessionStorage.getItem("sa_next_admin") === "1") setAuth(true);
    const savedTok = localStorage.getItem("sa_github_pat") || "";
    setGithubToken(savedTok);
  }, []);

  const notify = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 4200);
  };

  const handleLogin = (e) => {
    e.preventDefault();
    if (passInput === data.config.adminPassword) {
      sessionStorage.setItem("sa_next_admin", "1");
      setAuth(true);
    } else {
      alert("Clave incorrecta. (Por defecto: salud2026)");
    }
  };

  const updateData = (next) => {
    setData(next);
    saveAppData(next);
  };

  const buildSeedFileContent = () => {
    return `export const DEFAULT_SALUD_DATA = ${JSON.stringify(data, null, 2)};\n`;
  };

  const handleDownloadSeed = () => {
    const blob = new Blob([buildSeedFileContent()], { type: "application/javascript;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "seedData.js";
    a.click();
    URL.revokeObjectURL(url);
    notify("Descargado seedData.js (va en /data/seedData.js de tu repo GitHub).");
  };

  const handleOneClickGitHubPublish = async () => {
    const { githubOwner, githubRepo, githubBranch } = data.config;
    if (!githubOwner || !githubRepo || !githubToken) {
      alert("Completá Usuario GitHub, Nombre del Repo y tu Token (PAT) en Configuración GitHub primero.");
      return;
    }
    setDeploying(true);
    try {
      const apiUrl = `https://api.github.com/repos/${githubOwner}/${githubRepo}/contents/data/seedData.js`;
      const headers = {
        Authorization: `Bearer ${githubToken}`,
        Accept: "application/vnd.github+json",
        "Content-Type": "application/json"
      };

      const getRes = await fetch(`${apiUrl}?ref=${githubBranch || "main"}`, { headers });
      let sha = undefined;
      if (getRes.ok) {
        const fileJson = await getRes.json();
        sha = fileJson.sha;
      }

      const contentB64 = btoa(unescape(encodeURIComponent(buildSeedFileContent())));
      const putRes = await fetch(apiUrl, {
        method: "PUT",
        headers,
        body: JSON.stringify({
          message: `Actualizar directorio Salud Argentina (${new Date().toLocaleString("es-AR")})`,
          content: contentB64,
          branch: githubBranch || "main",
          sha
        })
      });

      if (!putRes.ok) {
        const err = await putRes.json();
        throw new Error(err.message || "Error al publicar en GitHub");
      }

      notify("¡Publicado en GitHub! En ~40 segundos GitHub Actions actualiza beta.saludargentina.com.ar.");
    } catch (err) {
      alert("No se pudo publicar: " + err.message);
    } finally {
      setDeploying(false);
    }
  };

  if (!auth) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 bg-slate-100">
        <form
          onSubmit={handleLogin}
          className="bg-white w-full max-w-sm rounded-3xl p-7 shadow-xl border border-slate-200 space-y-4"
        >
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-teal-500 to-emerald-600 text-white font-extrabold flex items-center justify-center text-lg">
            +
          </div>
          <div>
            <h1 className="text-xl font-extrabold text-slate-900">Panel Admin Next.js</h1>
            <p className="text-xs text-slate-500 mt-1">Salud Argentina • Gestión y publicación en 1 clic</p>
          </div>
          <input
            type="password"
            required
            value={passInput}
            onChange={(e) => setPassInput(e.target.value)}
            placeholder="Clave (por defecto: salud2026)"
            className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm"
          />
          <button
            type="submit"
            className="w-full py-3 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-sm transition"
          >
            Entrar al Panel
          </button>
          <a href="/" className="block text-center text-xs text-slate-500 hover:text-teal-600">
            ← Volver al sitio
          </a>
        </form>
      </div>
    );
  }

  const bookings = getList(KEYS.BOOKINGS);
  const orders = getList(KEYS.ORDERS);
  const users = getList(KEYS.USERS);

  return (
    <div className="min-h-screen bg-slate-100">
      <header className="bg-slate-900 text-white sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="w-8 h-8 rounded-lg bg-teal-500 text-slate-950 font-extrabold flex items-center justify-center">
              +
            </span>
            <span className="font-extrabold text-base">Admin Salud Argentina</span>
          </div>
          <div className="flex items-center gap-2.5">
            <button
              onClick={handleOneClickGitHubPublish}
              disabled={deploying}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-60 text-slate-950 font-extrabold text-xs transition shadow-sm"
            >
              <Rocket className="w-3.5 h-3.5" />
              {deploying ? "Publicando..." : "Actualizar Web (GitHub)"}
            </button>
            <button
              onClick={handleDownloadSeed}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold"
            >
              <Download className="w-3.5 h-3.5" /> Descargar seedData.js
            </button>
            <a href="/" target="_blank" className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold">
              Ver web
            </a>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <div className="bg-white p-5 rounded-2xl border border-slate-200">
            <span className="text-xs font-bold text-slate-500">Fichas activas</span>
            <p className="text-3xl font-extrabold text-slate-900 mt-1">{data.entities.length}</p>
          </div>
          <div className="bg-white p-5 rounded-2xl border border-slate-200">
            <span className="text-xs font-bold text-slate-500">Turnos (navegador)</span>
            <p className="text-3xl font-extrabold text-slate-900 mt-1">{bookings.length}</p>
          </div>
          <div className="bg-white p-5 rounded-2xl border border-slate-200">
            <span className="text-xs font-bold text-slate-500">Pedidos Tienda</span>
            <p className="text-3xl font-extrabold text-slate-900 mt-1">{orders.length}</p>
          </div>
          <div className="bg-white p-5 rounded-2xl border border-slate-200">
            <span className="text-xs font-bold text-slate-500">Usuarios registrados</span>
            <p className="text-3xl font-extrabold text-slate-900 mt-1">{users.length}</p>
          </div>
        </div>

        <section className="bg-white rounded-2xl p-6 border border-slate-200 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-extrabold text-slate-900">Configuración General y Publicación 1-Clic (GitHub)</h2>
            <button
              onClick={() => {
                if (confirm("¿Restaurar base de fábrica?")) {
                  updateData(resetAppData());
                  notify("Datos restaurados.");
                }
              }}
              className="inline-flex items-center gap-1 text-xs font-bold text-rose-600 hover:underline"
            >
              <RefreshCw className="w-3.5 h-3.5" /> Restaurar fábrica
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1">WhatsApp Principal</label>
              <input
                type="text"
                value={data.config.whatsappNumber}
                onChange={(e) =>
                  updateData({ ...data, config: { ...data.config, whatsappNumber: e.target.value } })
                }
                placeholder="5492615551234"
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1">Clave Panel Admin</label>
              <input
                type="text"
                value={data.config.adminPassword}
                onChange={(e) =>
                  updateData({ ...data, config: { ...data.config, adminPassword: e.target.value } })
                }
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1">Usuario GitHub</label>
              <input
                type="text"
                value={data.config.githubOwner || ""}
                onChange={(e) =>
                  updateData({ ...data, config: { ...data.config, githubOwner: e.target.value.trim() } })
                }
                placeholder="pelapascual"
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1">Repositorio GitHub</label>
              <input
                type="text"
                value={data.config.githubRepo || ""}
                onChange={(e) =>
                  updateData({ ...data, config: { ...data.config, githubRepo: e.target.value.trim() } })
                }
                placeholder="Saludargentina"
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1">GitHub Token (PAT local)</label>
              <input
                type="password"
                value={githubToken}
                onChange={(e) => {
                  setGithubToken(e.target.value.trim());
                  localStorage.setItem("sa_github_pat", e.target.value.trim());
                }}
                placeholder="ghp_..."
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs"
              />
            </div>
          </div>
          <p className="text-[11px] text-slate-500">
            El Token de GitHub se guarda únicamente en este navegador para que el botón verde <strong>Actualizar Web (GitHub)</strong> actualice el repositorio y dispare la subida automática a tu cPanel sin tocar archivos manualmente.
          </p>
        </section>

        <section className="bg-white rounded-2xl p-6 border border-slate-200">
          <h2 className="text-lg font-extrabold text-slate-900 mb-4">
            Directorio (Profesionales, Centros, Servicios y Negocios)
          </h2>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const item = {
                id: Date.now(),
                type: newEnt.type,
                name: newEnt.name.trim(),
                category: newEnt.category.trim(),
                province: newEnt.province,
                zone: newEnt.zone.trim(),
                address: newEnt.address.trim(),
                matricula: newEnt.matricula.trim(),
                insurances: newEnt.insurances.split(",").map((s) => s.trim()).filter(Boolean),
                rating: "5.0",
                nextSlot: newEnt.nextSlot.trim() || "Consultar",
                phone: newEnt.phone.trim() || data.config.whatsappNumber,
                bio: newEnt.bio.trim() || "Atención con turno previo."
              };
              updateData({ ...data, entities: [item, ...data.entities] });
              setNewEnt({ ...newEnt, name: "", address: "", matricula: "", bio: "" });
              notify("Ficha agregada al directorio.");
            }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-6"
          >
            <select
              value={newEnt.type}
              onChange={(e) => setNewEnt({ ...newEnt, type: e.target.value })}
              className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs"
            >
              <option value="profesional">Profesional</option>
              <option value="centro">Centro Médico / Clínica</option>
              <option value="servicio">Servicio / Comercio de Salud</option>
            </select>
            <input
              type="text"
              required
              value={newEnt.name}
              onChange={(e) => setNewEnt({ ...newEnt, name: e.target.value })}
              placeholder="Nombre o Razón Social"
              className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs"
            />
            <input
              type="text"
              required
              value={newEnt.category}
              onChange={(e) => setNewEnt({ ...newEnt, category: e.target.value })}
              placeholder="Especialidad o Rubro"
              className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs"
            />
            <select
              value={newEnt.province}
              onChange={(e) => setNewEnt({ ...newEnt, province: e.target.value })}
              className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs"
            >
              <option>Mendoza</option>
              <option>San Juan</option>
              <option>San Luis</option>
              <option>Córdoba</option>
              <option>Buenos Aires</option>
              <option>CABA</option>
            </select>
            <input
              type="text"
              required
              value={newEnt.zone}
              onChange={(e) => setNewEnt({ ...newEnt, zone: e.target.value })}
              placeholder="Zona / Ciudad (Ej: Chacras de Coria)"
              className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs"
            />
            <input
              type="text"
              required
              value={newEnt.address}
              onChange={(e) => setNewEnt({ ...newEnt, address: e.target.value })}
              placeholder="Dirección"
              className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs"
            />
            <input
              type="text"
              value={newEnt.matricula}
              onChange={(e) => setNewEnt({ ...newEnt, matricula: e.target.value })}
              placeholder="Matrícula / Habilitación"
              className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs"
            />
            <input
              type="text"
              value={newEnt.insurances}
              onChange={(e) => setNewEnt({ ...newEnt, insurances: e.target.value })}
              placeholder="Obras sociales (coma)"
              className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs"
            />
            <input
              type="text"
              value={newEnt.nextSlot}
              onChange={(e) => setNewEnt({ ...newEnt, nextSlot: e.target.value })}
              placeholder="Próximo turno / Horario"
              className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs"
            />
            <input
              type="text"
              value={newEnt.phone}
              onChange={(e) => setNewEnt({ ...newEnt, phone: e.target.value })}
              placeholder="WhatsApp propio (opcional)"
              className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs"
            />
            <input
              type="text"
              value={newEnt.bio}
              onChange={(e) => setNewEnt({ ...newEnt, bio: e.target.value })}
              placeholder="Descripción breve"
              className="sm:col-span-2 px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs"
            />
            <button
              type="submit"
              className="sm:col-span-2 lg:col-span-4 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs transition"
            >
              + Agregar al Directorio
            </button>
          </form>

          <div className="space-y-2 max-h-72 overflow-y-auto">
            {data.entities.map((d) => (
              <div
                key={d.id}
                className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs"
              >
                <div>
                  <p className="font-bold text-slate-900">
                    {d.name} <span className="text-teal-600">({d.category})</span>
                  </p>
                  <p className="text-slate-500">
                    {d.zone}, {d.province || "Mendoza"} • {d.address}
                  </p>
                </div>
                <button
                  onClick={() => {
                    updateData({ ...data, entities: data.entities.filter((x) => x.id !== d.id) });
                    notify("Ficha eliminada.");
                  }}
                  className="p-1.5 rounded-lg bg-rose-50 text-rose-600 hover:bg-rose-100"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <section className="bg-white rounded-2xl p-6 border border-slate-200">
            <h2 className="text-lg font-extrabold text-slate-900 mb-4">Farmacias de Turno</h2>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                updateData({
                  ...data,
                  pharmacies: [{ id: Date.now(), ...newPharm }, ...data.pharmacies]
                });
                setNewPharm({ ...newPharm, name: "", address: "", phone: "" });
                notify("Farmacia agregada.");
              }}
              className="space-y-2.5 mb-5"
            >
              <div className="grid grid-cols-2 gap-2.5">
                <input
                  type="text"
                  required
                  value={newPharm.name}
                  onChange={(e) => setNewPharm({ ...newPharm, name: e.target.value })}
                  placeholder="Nombre farmacia"
                  className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs"
                />
                <select
                  value={newPharm.area}
                  onChange={(e) => setNewPharm({ ...newPharm, area: e.target.value })}
                  className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs"
                >
                  <option>Luján / Chacras</option>
                  <option>Capital / Godoy Cruz</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <input
                  type="text"
                  required
                  value={newPharm.address}
                  onChange={(e) => setNewPharm({ ...newPharm, address: e.target.value })}
                  placeholder="Dirección"
                  className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs"
                />
                <input
                  type="text"
                  required
                  value={newPharm.phone}
                  onChange={(e) => setNewPharm({ ...newPharm, phone: e.target.value })}
                  placeholder="Teléfono"
                  className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs"
                />
              </div>
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs"
              >
                + Agregar Farmacia
              </button>
            </form>
            <div className="space-y-2 max-h-56 overflow-y-auto">
              {data.pharmacies.map((p) => (
                <div
                  key={p.id}
                  className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs"
                >
                  <div>
                    <p className="font-bold text-slate-900">{p.name}</p>
                    <p className="text-slate-500">{p.address} • {p.phone}</p>
                  </div>
                  <button
                    onClick={() =>
                      updateData({ ...data, pharmacies: data.pharmacies.filter((x) => x.id !== p.id) })
                    }
                    className="p-1.5 rounded-lg bg-rose-50 text-rose-600"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </section>

          <section className="bg-white rounded-2xl p-6 border border-slate-200">
            <h2 className="text-lg font-extrabold text-slate-900 mb-4">Productos Tienda Salud</h2>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                updateData({
                  ...data,
                  products: [
                    { id: Date.now(), ...newProd, price: Number(newProd.price) },
                    ...data.products
                  ]
                });
                setNewProd({ name: "", category: "", price: "", tag: "Envío hoy" });
                notify("Producto agregado.");
              }}
              className="space-y-2.5 mb-5"
            >
              <div className="grid grid-cols-2 gap-2.5">
                <input
                  type="text"
                  required
                  value={newProd.name}
                  onChange={(e) => setNewProd({ ...newProd, name: e.target.value })}
                  placeholder="Nombre producto"
                  className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs"
                />
                <input
                  type="text"
                  required
                  value={newProd.category}
                  onChange={(e) => setNewProd({ ...newProd, category: e.target.value })}
                  placeholder="Categoría"
                  className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs"
                />
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <input
                  type="number"
                  required
                  value={newProd.price}
                  onChange={(e) => setNewProd({ ...newProd, price: e.target.value })}
                  placeholder="Precio ARS"
                  className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs"
                />
                <input
                  type="text"
                  value={newProd.tag}
                  onChange={(e) => setNewProd({ ...newProd, tag: e.target.value })}
                  placeholder="Etiqueta"
                  className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs"
                />
              </div>
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs"
              >
                + Agregar Producto
              </button>
            </form>
            <div className="space-y-2 max-h-56 overflow-y-auto">
              {data.products.map((p) => (
                <div
                  key={p.id}
                  className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs"
                >
                  <div>
                    <p className="font-bold text-slate-900">{p.name}</p>
                    <p className="text-teal-700 font-bold">${Number(p.price).toLocaleString("es-AR")}</p>
                  </div>
                  <button
                    onClick={() =>
                      updateData({ ...data, products: data.products.filter((x) => x.id !== p.id) })
                    }
                    className="p-1.5 rounded-lg bg-rose-50 text-rose-600"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </section>
        </div>
      </main>

      {toast && (
        <div className="fixed bottom-5 right-5 z-50 bg-slate-900 text-white px-5 py-3.5 rounded-2xl shadow-xl text-xs font-bold">
          {toast}
        </div>
      )}
    </div>
  );
}
