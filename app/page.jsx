"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Search,
  MapPin,
  ShoppingCart,
  Star,
  Clock,
  Phone,
  X,
  Plus,
  CheckCircle2,
  ArrowRight
} from "lucide-react";
import { loadAppData, getSessionUser, appendList, KEYS } from "../lib/store";
import { DEFAULT_SALUD_DATA } from "../data/seedData";

export default function HomePage() {
  const [data, setData] = useState(DEFAULT_SALUD_DATA);
  const [user, setUser] = useState(null);
  const [query, setQuery] = useState("");
  const [provinceFilter, setProvinceFilter] = useState("todas");
  const [zoneFilter, setZoneFilter] = useState("todas");
  const [typeFilter, setTypeFilter] = useState("todos");
  const [pharmZone, setPharmZone] = useState("todas");

  const [selectedEntity, setSelectedEntity] = useState(null);
  const [bookingEntity, setBookingEntity] = useState(null);
  const [bookingForm, setBookingForm] = useState({
    slot: "Mañana — 09:30 hs",
    insurance: "OSDE",
    patient: "",
    phone: ""
  });

  const [cart, setCart] = useState([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [toast, setToast] = useState("");

  useEffect(() => {
    setData(loadAppData());
    const u = getSessionUser();
    setUser(u);
    if (u) {
      setBookingForm((prev) => ({
        ...prev,
        patient: u.name || "",
        phone: u.phone || "",
        insurance: u.insurance || "OSDE"
      }));
    }
  }, []);

  const notify = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3800);
  };

  const provinces = useMemo(() => {
    const set = new Set(data.entities.map((e) => e.province || "Mendoza"));
    return ["todas", ...Array.from(set)];
  }, [data.entities]);

  const zones = useMemo(() => {
    const filteredByProv =
      provinceFilter === "todas"
        ? data.entities
        : data.entities.filter((e) => (e.province || "Mendoza") === provinceFilter);
    const set = new Set(filteredByProv.map((e) => e.zone));
    return ["todas", ...Array.from(set)];
  }, [data.entities, provinceFilter]);

  const filteredEntities = useMemo(() => {
    const q = query.toLowerCase().trim();
    return data.entities.filter((item) => {
      const matchText =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.zone.toLowerCase().includes(q) ||
        (item.address || "").toLowerCase().includes(q);
      const matchProv = provinceFilter === "todas" || (item.province || "Mendoza") === provinceFilter;
      const matchZone = zoneFilter === "todas" || item.zone === zoneFilter;
      const matchType = typeFilter === "todos" || item.type === typeFilter;
      return matchText && matchProv && matchZone && matchType;
    });
  }, [data.entities, query, provinceFilter, zoneFilter, typeFilter]);

  const filteredPharmacies = useMemo(() => {
    if (pharmZone === "todas") return data.pharmacies;
    return data.pharmacies.filter((p) => p.area === pharmZone);
  }, [data.pharmacies, pharmZone]);

  const handleConfirmBooking = (e) => {
    e.preventDefault();
    if (!bookingEntity) return;
    appendList(KEYS.BOOKINGS, {
      doctor: bookingEntity.name,
      specialty: bookingEntity.category,
      zone: bookingEntity.zone,
      ...bookingForm
    });
    const target = (bookingEntity.phone || data.config.whatsappNumber || "").replace(/\D/g, "");
    const text = encodeURIComponent(
      `Hola! Quiero confirmar un turno en *Salud Argentina*:\n` +
        `• Profesional/Centro: ${bookingEntity.name} (${bookingEntity.category})\n` +
        `• Horario: ${bookingForm.slot}\n` +
        `• Paciente: ${bookingForm.patient}\n` +
        `• Obra Social: ${bookingForm.insurance}\n` +
        `• Teléfono: ${bookingForm.phone}`
    );
    setBookingEntity(null);
    notify(`Turno registrado para ${bookingForm.patient}. Abriendo WhatsApp...`);
    window.open(`https://wa.me/${target}?text=${text}`, "_blank");
  };

  const addToCart = (prod) => {
    setCart((prev) => {
      const found = prev.find((i) => i.id === prod.id);
      if (found) return prev.map((i) => (i.id === prod.id ? { ...i, qty: i.qty + 1 } : i));
      return [...prev, { ...prod, qty: 1 }];
    });
    notify(`Agregaste "${prod.name}" al carrito`);
  };

  const totalCart = cart.reduce((acc, i) => acc + Number(i.price) * i.qty, 0);
  const qtyCart = cart.reduce((acc, i) => acc + i.qty, 0);

  const handleCheckout = () => {
    if (!cart.length) return;
    appendList(KEYS.ORDERS, {
      customer: user ? user.name : "Cliente Web",
      phone: user ? user.phone : "-",
      items: cart.map((i) => `${i.qty}x ${i.name}`).join(", "),
      total: totalCart
    });
    const lines = cart.map((i) => `- ${i.qty}x ${i.name} ($${(i.price * i.qty).toLocaleString("es-AR")})`).join("\n");
    const target = (data.config.whatsappNumber || "").replace(/\D/g, "");
    const text = encodeURIComponent(
      `Hola *Salud Argentina*! Quiero realizar este pedido:\n${lines}\n\n*Total: $${totalCart.toLocaleString("es-AR")}*`
    );
    setCart([]);
    setCartOpen(false);
    notify("Pedido guardado. Abriendo WhatsApp...");
    window.open(`https://wa.me/${target}?text=${text}`, "_blank");
  };

  return (
    <div className="min-h-screen flex flex-col">
      <header className="sticky top-0 z-40 glass border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <a href="#top" className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-teal-500 to-emerald-600 flex items-center justify-center text-white font-extrabold text-lg shadow-sm">
              +
            </div>
            <div>
              <span className="font-extrabold text-lg tracking-tight text-slate-900">
                Salud<span className="text-teal-600">Argentina</span>
              </span>
              <span className="ml-1.5 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-teal-100 text-teal-800">
                Beta
              </span>
            </div>
          </a>

          <nav className="hidden lg:flex items-center gap-6 text-sm font-semibold text-slate-600">
            <a href="#directorio" className="hover:text-teal-600 transition">Directorio</a>
            <a href="#farmacias" className="hover:text-teal-600 transition">Farmacias de Turno</a>
            <a href="#tienda" className="hover:text-teal-600 transition">Tienda Salud</a>
            <a href="/admin/" className="text-xs px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold transition">
              Panel Admin
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            <a
              href="/registro/"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:border-teal-400 text-slate-700 text-xs font-bold transition"
            >
              {user ? `${user.name.split(" ")[0]} • Mi cuenta` : "Ingresar / Registrarme"}
            </a>
            <button
              onClick={() => setCartOpen(true)}
              className="relative p-2.5 rounded-xl bg-slate-100 hover:bg-slate-200/70 text-slate-700 transition"
              title="Ver carrito"
            >
              <ShoppingCart className="w-5 h-5" />
              {qtyCart > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-teal-600 text-white text-[11px] font-bold flex items-center justify-center">
                  {qtyCart}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      <section id="top" className="bg-gradient-to-b from-teal-50/90 via-white to-slate-50 pt-12 pb-16 border-b border-slate-200/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-teal-200 shadow-xs text-xs font-semibold text-teal-800 mb-6">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            Red Nacional de Salud y Servicios • Iniciando en Mendoza
          </div>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-slate-900 tracking-tight max-w-3xl mx-auto leading-tight">
            Tu salud en Mendoza y Argentina,{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-teal-600 to-emerald-600">
              conectada y al instante
            </span>
          </h1>
          <p className="mt-4 text-base sm:text-lg text-slate-600 max-w-2xl mx-auto">
            Buscá especialistas, centros médicos, servicios de salud, farmacias de turno abiertas hoy e insumos médicos con atención directa.
          </p>

          <div className="mt-8 max-w-5xl mx-auto bg-white p-3 rounded-2xl shadow-lg shadow-slate-200/70 border border-slate-200/80 grid grid-cols-1 md:grid-cols-12 gap-2.5">
            <div className="md:col-span-5 relative">
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Especialidad, profesional, centro o servicio..."
                className="w-full pl-10 pr-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 focus:bg-white transition"
              />
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
            </div>

            <div className="md:col-span-2">
              <select
                value={provinceFilter}
                onChange={(e) => {
                  setProvinceFilter(e.target.value);
                  setZoneFilter("todas");
                }}
                className="w-full px-3 py-3 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-teal-500"
              >
                {provinces.map((p) => (
                  <option key={p} value={p}>
                    {p === "todas" ? "Toda Argentina" : p}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-3">
              <select
                value={zoneFilter}
                onChange={(e) => setZoneFilter(e.target.value)}
                className="w-full px-3 py-3 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-teal-500"
              >
                {zones.map((z) => (
                  <option key={z} value={z}>
                    {z === "todas" ? "Todas las zonas" : z}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-2">
              <select
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                className="w-full px-3 py-3 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-teal-500"
              >
                <option value="todos">Todos los rubros</option>
                <option value="profesional">Profesionales</option>
                <option value="centro">Centros / Clínicas</option>
                <option value="servicio">Servicios / Comercios</option>
              </select>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap justify-center gap-2 text-xs font-semibold">
            {["Chacras de Coria", "Luján de Cuyo", "Mendoza Capital", "Godoy Cruz", "Maipú"].map((z) => (
              <button
                key={z}
                onClick={() => {
                  setZoneFilter(z);
                  document.getElementById("directorio")?.scrollIntoView({ behavior: "smooth" });
                }}
                className="px-3.5 py-1.5 rounded-full bg-white border border-slate-200 hover:border-teal-400 text-slate-700 transition"
              >
                📍 {z}
              </button>
            ))}
            <button
              onClick={() => {
                setQuery("");
                setProvinceFilter("todas");
                setZoneFilter("todas");
                setTypeFilter("todos");
              }}
              className="px-3.5 py-1.5 rounded-full bg-teal-50 border border-teal-200 text-teal-700 hover:bg-teal-100 transition"
            >
              Ver todos
            </button>
          </div>
        </div>
      </section>

      <section id="directorio" className="py-14 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-teal-600">Cartilla & Turnos Online</span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
              Profesionales, Centros y Servicios
            </h2>
          </div>
          <p className="text-sm font-medium text-slate-500">
            Mostrando {filteredEntities.length} resultado{filteredEntities.length === 1 ? "" : "s"}
          </p>
        </div>

        {filteredEntities.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-2xl border border-slate-200 text-slate-500">
            No encontramos resultados con esos filtros. Probá limpiar la búsqueda.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredEntities.map((item) => (
              <div
                key={item.id}
                className="bg-white rounded-2xl p-6 border border-slate-200/90 shadow-xs hover:shadow-md transition flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <span className="px-2.5 py-1 rounded-lg bg-teal-50 text-teal-700 text-xs font-bold">
                      {item.category}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-600 bg-amber-50 px-2 py-0.5 rounded-md">
                      <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" /> {item.rating || "4.9"}
                    </span>
                  </div>
                  <h3 className="text-lg font-extrabold text-slate-900 mt-3">{item.name}</h3>
                  <p className="text-[11px] text-slate-400 font-semibold">{item.matricula || ""}</p>
                  <p className="text-xs font-semibold text-slate-600 mt-2 flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-teal-600 shrink-0" />
                    {item.zone} ({item.province || "Mendoza"}) —{" "}
                    <span className="font-normal text-slate-500 truncate">{item.address}</span>
                  </p>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {(item.insurances || []).map((ins) => (
                      <span
                        key={ins}
                        className="text-[11px] px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 font-medium"
                      >
                        {ins}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between gap-2">
                  <div>
                    <span className="block text-[11px] text-slate-400">Disponibilidad</span>
                    <span className="text-xs font-bold text-emerald-600">{item.nextSlot}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setSelectedEntity(item)}
                      className="px-3 py-2 rounded-xl border border-slate-200 hover:border-teal-400 text-slate-700 text-xs font-bold transition"
                    >
                      Ver ficha
                    </button>
                    <button
                      onClick={() => setBookingEntity(item)}
                      className="px-3.5 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold transition"
                    >
                      Turno
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section id="farmacias" className="py-14 bg-white border-y border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
            <div>
              <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-600">
                <span className="w-2 h-2 rounded-full bg-emerald-500" /> Guardia 24 hs • Actualizado Hoy
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">Farmacias de Turno</h2>
            </div>
            <div className="flex flex-wrap gap-2">
              {["todas", "Luján / Chacras", "Capital / Godoy Cruz"].map((z) => (
                <button
                  key={z}
                  onClick={() => setPharmZone(z)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold transition ${
                    pharmZone === z
                      ? "bg-teal-600 text-white"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                  }`}
                >
                  {z === "todas" ? "Todas" : z}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {filteredPharmacies.map((p) => (
              <div
                key={p.id}
                className="p-5 rounded-2xl bg-slate-50 border border-slate-200/80 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 bg-emerald-100 px-2.5 py-0.5 rounded-full">
                      {p.area}
                    </span>
                    <span className="text-xs font-bold text-emerald-600">● Abierta</span>
                  </div>
                  <h3 className="text-base font-extrabold text-slate-900 mt-3">{p.name}</h3>
                  <p className="text-xs text-slate-600 mt-1 flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-teal-600" /> {p.address}
                  </p>
                  <p className="text-xs text-slate-500 mt-1 flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-slate-400" /> {p.hours}
                  </p>
                </div>
                <div className="mt-4 pt-3 border-t border-slate-200/70 flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-700 flex items-center gap-1">
                    <Phone className="w-3.5 h-3.5 text-teal-600" /> {p.phone}
                  </span>
                  <a
                    href={`https://maps.google.com/?q=${encodeURIComponent(p.name + " " + p.address + " Mendoza")}`}
                    target="_blank"
                    rel="noreferrer"
                    className="text-xs font-bold text-teal-600 hover:underline"
                  >
                    Cómo llegar →
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="tienda" className="py-14 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-teal-600">Equipamiento & Bienestar</span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">Tienda Salud Argentina</h2>
          </div>
          <p className="text-sm text-slate-500">Envíos en el día o retiro en puntos adheridos</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {data.products.map((prod) => (
            <div
              key={prod.id}
              className="bg-white rounded-2xl p-5 border border-slate-200/90 flex flex-col justify-between"
            >
              <div>
                <span className="inline-block text-[11px] font-bold px-2.5 py-0.5 rounded-md bg-slate-100 text-slate-600">
                  {prod.category}
                </span>
                <div className="my-4 h-28 rounded-xl bg-gradient-to-br from-teal-50 to-slate-100 flex items-center justify-center text-teal-600 font-extrabold text-2xl">
                  +
                </div>
                <span className="text-[11px] font-semibold text-emerald-600">{prod.tag}</span>
                <h3 className="text-base font-extrabold text-slate-900 mt-0.5">{prod.name}</h3>
              </div>
              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                <span className="text-lg font-extrabold text-slate-900">
                  ${Number(prod.price).toLocaleString("es-AR")}
                </span>
                <button
                  onClick={() => addToCart(prod)}
                  className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-teal-600 text-white text-xs font-bold transition"
                >
                  <Plus className="w-3.5 h-3.5" /> Agregar
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="py-14 bg-slate-900 text-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="max-w-xl">
            <span className="inline-block px-3 py-1 rounded-full bg-teal-500/20 text-teal-300 text-xs font-bold uppercase tracking-wider mb-3">
              Expansión Mendoza & Argentina
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold">
              Sumá tu consultorio, farmacia o negocio de salud
            </h2>
            <p className="mt-3 text-slate-300 text-sm leading-relaxed">
              Creá tu perfil autogestionable, recibí consultas y turnos por WhatsApp y conectá con pacientes de tu ciudad.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <a
              href="/registro/"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 font-extrabold text-sm transition"
            >
              Registrarme ahora <ArrowRight className="w-4 h-4" />
            </a>
            <a
              href="/admin/"
              className="px-5 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-sm transition"
            >
              Panel Admin
            </a>
          </div>
        </div>
      </section>

      <footer className="bg-slate-950 text-slate-400 py-10 border-t border-slate-800 text-sm mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="w-7 h-7 rounded-lg bg-teal-600 text-white font-extrabold flex items-center justify-center">
              +
            </span>
            <span className="font-bold text-white">Salud Argentina</span>
            <span className="text-xs text-slate-500">• Next.js Static + GitHub Deploy</span>
          </div>
          <div className="flex items-center gap-5 text-xs">
            <a href="/registro/" className="hover:text-white transition">Registro / Cuenta</a>
            <a href="/admin/" className="hover:text-white transition">Administración</a>
            <span className="text-slate-600">© 2026 Salud Argentina</span>
          </div>
        </div>
      </footer>

      {selectedEntity && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-100 space-y-4">
            <div className="flex items-start justify-between">
              <div>
                <span className="px-2.5 py-1 rounded-lg bg-teal-50 text-teal-700 text-xs font-bold">
                  {selectedEntity.category}
                </span>
                <h3 className="text-xl font-extrabold text-slate-900 mt-2">{selectedEntity.name}</h3>
                <p className="text-xs text-slate-400 font-semibold">{selectedEntity.matricula}</p>
              </div>
              <button
                onClick={() => setSelectedEntity(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">{selectedEntity.bio}</p>
            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 text-xs space-y-1.5">
              <p className="font-semibold text-slate-800">
                📍 {selectedEntity.zone} ({selectedEntity.province || "Mendoza"}) — {selectedEntity.address}
              </p>
              <p className="text-emerald-700 font-bold">🕒 Próximo turno: {selectedEntity.nextSlot}</p>
              <a
                href={`https://maps.google.com/?q=${encodeURIComponent(selectedEntity.address + " " + (selectedEntity.province || "Mendoza"))}`}
                target="_blank"
                rel="noreferrer"
                className="inline-block text-teal-600 font-bold hover:underline pt-1"
              >
                Ver ubicación en Google Maps →
              </a>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {(selectedEntity.insurances || []).map((i) => (
                <span key={i} className="text-xs px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 font-semibold">
                  {i}
                </span>
              ))}
            </div>
            <button
              onClick={() => {
                const ent = selectedEntity;
                setSelectedEntity(null);
                setBookingEntity(ent);
              }}
              className="w-full py-3 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-sm transition"
            >
              Reservar turno ahora
            </button>
          </div>
        </div>
      )}

      {bookingEntity && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-100">
            <div className="flex items-start justify-between">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-teal-600">Reserva de Turno</span>
                <h3 className="text-xl font-extrabold text-slate-900 mt-0.5">{bookingEntity.name}</h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  {bookingEntity.category} • {bookingEntity.zone}
                </p>
              </div>
              <button
                onClick={() => setBookingEntity(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleConfirmBooking} className="mt-5 space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Día y horario disponible</label>
                <select
                  value={bookingForm.slot}
                  onChange={(e) => setBookingForm({ ...bookingForm, slot: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm"
                >
                  <option>Mañana — 09:30 hs</option>
                  <option>Mañana — 11:00 hs</option>
                  <option>Jueves — 16:30 hs</option>
                  <option>Viernes — 10:15 hs</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Obra Social / Prepaga</label>
                <select
                  value={bookingForm.insurance}
                  onChange={(e) => setBookingForm({ ...bookingForm, insurance: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm"
                >
                  <option>OSDE</option>
                  <option>Swiss Medical</option>
                  <option>OSEP</option>
                  <option>Galeno</option>
                  <option>Particular</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Nombre del paciente</label>
                <input
                  type="text"
                  required
                  value={bookingForm.patient}
                  onChange={(e) => setBookingForm({ ...bookingForm, patient: e.target.value })}
                  placeholder="Tu nombre completo"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Teléfono / WhatsApp</label>
                <input
                  type="tel"
                  required
                  value={bookingForm.phone}
                  onChange={(e) => setBookingForm({ ...bookingForm, phone: e.target.value })}
                  placeholder="261 555 1234"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm"
                />
              </div>
              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-sm transition"
              >
                Confirmar y enviar por WhatsApp
              </button>
            </form>
          </div>
        </div>
      )}

      {cartOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex justify-end">
          <div className="bg-white w-full max-w-md h-full flex flex-col justify-between p-6 shadow-2xl">
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-slate-200">
                <h3 className="text-lg font-extrabold text-slate-900">Tu Carrito Salud</h3>
                <button onClick={() => setCartOpen(false)} className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100">
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="mt-4 space-y-3 max-h-[60vh] overflow-y-auto">
                {cart.length === 0 ? (
                  <p className="text-sm text-slate-500 text-center py-10">Tu carrito está vacío.</p>
                ) : (
                  cart.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-200/80"
                    >
                      <div>
                        <p className="text-sm font-bold text-slate-900">{item.name}</p>
                        <p className="text-xs text-slate-500">
                          {item.qty} x ${Number(item.price).toLocaleString("es-AR")}
                        </p>
                      </div>
                      <button
                        onClick={() => setCart((prev) => prev.filter((i) => i.id !== item.id))}
                        className="text-xs font-bold text-rose-600 hover:underline"
                      >
                        Quitar
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="pt-4 border-t border-slate-200">
              <div className="flex items-center justify-between text-base font-extrabold text-slate-900 mb-4">
                <span>Total estimado</span>
                <span>${totalCart.toLocaleString("es-AR")}</span>
              </div>
              <button
                onClick={handleCheckout}
                className="w-full py-3 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-sm transition"
              >
                Finalizar pedido por WhatsApp
              </button>
            </div>
          </div>
        </div>
      )}

      {toast && (
        <div className="fixed bottom-5 right-5 z-50 bg-slate-900 text-white px-5 py-3.5 rounded-2xl shadow-xl text-sm font-semibold flex items-center gap-2.5">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}
