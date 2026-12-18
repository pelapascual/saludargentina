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
  ArrowRight,
  Navigation
} from "lucide-react";
import { loadAppData, getSessionUser, appendList, KEYS } from "../../lib/store";
import { DEFAULT_SALUD_DATA } from "../../data/seedData";
import InteractiveMapSection from "../../components/InteractiveMapSection";
import FloatingPreferences from "../../components/FloatingPreferences";
import HealthSearchBot from "../../components/HealthSearchBot";
import MiniMap from "../../components/MiniMap";

export default function HomePage() {
  const [data, setData] = useState(DEFAULT_SALUD_DATA);
  const [user, setUser] = useState(null);
  const [lang, setLang] = useState("es");
  const [query, setQuery] = useState("");
  const [provinceFilter, setProvinceFilter] = useState("todas");
  const [zoneFilter, setZoneFilter] = useState("todas");
  const [typeFilter, setTypeFilter] = useState("todos");
  const [pharmZone, setPharmZone] = useState("todas");

  const [userCoords, setUserCoords] = useState(null);
  const [locating, setLocating] = useState(false);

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
    try {
      const savedPrefs = JSON.parse(localStorage.getItem(KEYS.PREFS) || "{}");
      if (savedPrefs.lang) setLang(savedPrefs.lang);
    } catch {}
  }, []);

  const notify = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3800);
  };

  const handleGeolocate = () => {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      notify("Tu navegador no permite geolocalización.");
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setUserCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setZoneFilter("todas");
        setLocating(false);
        notify("Ubicación detectada: ordenando puntos cercanos a vos.");
        document.getElementById("mapa")?.scrollIntoView({ behavior: "smooth" });
      },
      () => {
        setUserCoords({ lat: -32.9815, lng: -68.8765 });
        setLocating(false);
        notify("Centrado en Chacras de Coria / Luján de Cuyo.");
      },
      { timeout: 7000 }
    );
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
      const matchType =
        typeFilter === "todos" ||
        item.type === typeFilter ||
        (typeFilter === "profesional" && item.type === "centro") ||
        (typeFilter === "comerciante" && item.type === "servicio");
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
        `• Profesional/Entidad: ${bookingEntity.name} (${bookingEntity.category})\n` +
        `• Horario: ${bookingForm.slot}\n` +
        `• Usuario / Paciente: ${bookingForm.patient}\n` +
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
      customer: user ? user.name : "Usuario / Paciente Web",
      phone: user ? user.phone : "-",
      items: cart.map((i) => `${i.qty}x ${i.name}`).join(", "),
      total: totalCart
    });
    const lines = cart
      .map((i) => `- ${i.qty}x ${i.name} ($${(i.price * i.qty).toLocaleString("es-AR")})`)
      .join("\n");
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
    <div className="min-h-screen flex flex-col text-base">
      <header className="sticky top-0 z-40 bg-gradient-to-r from-teal-800 via-teal-700 to-emerald-600 text-white shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-3">
          <a href="#top" className="flex items-center gap-3 shrink-0">
            <div className="w-11 h-11 rounded-2xl bg-white text-teal-700 flex items-center justify-center font-extrabold text-2xl shadow-sm">
              +
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-xl sm:text-2xl tracking-tight text-white">
                  Salud<span className="text-emerald-200">Argentina</span>
                </span>
                <span className="text-xs font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-white/20 text-white">
                  Beta
                </span>
              </div>
              <p className="hidden sm:block text-xs text-teal-100">
                {lang === "en" ? "Medical Network & Pharmacies in Mendoza" : "Red Médica, Farmacias y Servicios de Mendoza"}
              </p>
            </div>
          </a>

          <nav className="hidden xl:flex items-center gap-6 text-sm font-bold text-teal-50">
            <a href="#mapa" className="hover:text-white transition">
              {lang === "en" ? "Interactive Map" : "Mapa Interactivo"}
            </a>
            <a href="#directorio" className="hover:text-white transition">
              {lang === "en" ? "Directory" : "Directorio"}
            </a>
            <a href="#farmacias" className="hover:text-white transition">
              {lang === "en" ? "24h Pharmacies" : "Farmacias de Turno"}
            </a>
            <a href="#tienda" className="hover:text-white transition">
              {lang === "en" ? "Health Store" : "Tienda Salud"}
            </a>
            <a
              href="/admin/"
              className="px-3 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-white font-bold transition"
            >
              Panel Admin
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            <select
              aria-label="Seleccionar zona"
              value={zoneFilter}
              onChange={(e) => setZoneFilter(e.target.value)}
              className="hidden md:block px-3 py-2 rounded-xl bg-white/15 border border-white/25 text-white text-sm font-bold focus:outline-none"
            >
              <option value="todas" className="text-slate-900">
                📍 Luján / Chacras (Todas)
              </option>
              {zones
                .filter((z) => z !== "todas")
                .map((z) => (
                  <option key={z} value={z} className="text-slate-900">
                    📍 {z}
                  </option>
                ))}
            </select>

            <button
              onClick={handleGeolocate}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/20 hover:bg-white/30 border border-white/30 text-white text-sm font-bold transition"
              title="Ver servicios cerca de tu ubicación"
            >
              <Navigation className={`w-4 h-4 ${locating ? "animate-spin" : ""}`} />
              <span>{lang === "en" ? "Near me" : "Cerca mío"}</span>
            </button>

            <a
              href="/registro/"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white text-teal-800 hover:bg-teal-50 text-sm font-extrabold transition shadow-xs"
            >
              {user
                ? `${user.name.split(" ")[0]} • Mi cuenta`
                : lang === "en"
                ? "Sign In / Join"
                : "Ingresar / Registrarme"}
            </a>

            <button
              onClick={() => setCartOpen(true)}
              className="relative p-2.5 rounded-xl bg-white/15 hover:bg-white/25 text-white transition"
              title="Ver carrito"
            >
              <ShoppingCart className="w-5 h-5" />
              {qtyCart > 0 && (
                <span className="absolute -top-1.5 -right-1.5 w-6 h-6 rounded-full bg-amber-400 text-slate-950 text-xs font-extrabold flex items-center justify-center">
                  {qtyCart}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      <InteractiveMapSection
        entities={data.entities}
        pharmacies={data.pharmacies}
        selectedZone={zoneFilter}
        onSelectEntity={(ent) => setSelectedEntity(ent)}
        onBookEntity={(ent) => setBookingEntity(ent)}
        userCoords={userCoords}
        onRequestGeolocation={handleGeolocate}
        locating={locating}
      />

      <section
        id="top"
        className="bg-gradient-to-b from-teal-50/70 via-white to-slate-50 dark:from-slate-900 dark:via-slate-950 dark:to-slate-950 pt-14 pb-16 border-b border-slate-200/70 dark:border-slate-800"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="inline-flex items-center gap-2.5 px-4 py-2 rounded-full bg-white dark:bg-slate-900 border border-teal-200 dark:border-slate-700 shadow-xs text-sm font-semibold text-teal-800 dark:text-teal-300 mb-6">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
            {lang === "en"
              ? "National Health & Services Network • Starting in Mendoza"
              : "Red Nacional de Salud y Servicios • Iniciando en Mendoza"}
          </div>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-slate-900 dark:text-white tracking-tight max-w-4xl mx-auto leading-tight">
            {lang === "en" ? "Your health in Mendoza and Argentina, " : "Tu salud en Mendoza y Argentina, "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-teal-600 to-emerald-600">
              {lang === "en" ? "connected instantly" : "conectada y al instante"}
            </span>
          </h1>

          <div className="mt-8 max-w-6xl mx-auto bg-white dark:bg-slate-900 p-4 rounded-3xl shadow-lg shadow-slate-200/60 dark:shadow-none border border-slate-200/90 dark:border-slate-800 grid grid-cols-1 md:grid-cols-12 gap-3">
            <div className="md:col-span-5 relative">
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={
                  lang === "en"
                    ? "Specialty, doctor, clinic or business..."
                    : "Especialidad, profesional, entidad o negocio..."
                }
                className="w-full pl-11 pr-4 py-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-base focus:outline-none focus:ring-2 focus:ring-teal-500 transition"
              />
              <Search className="w-5 h-5 text-slate-400 absolute left-3.5 top-4" />
            </div>

            <div className="md:col-span-2">
              <select
                value={provinceFilter}
                onChange={(e) => {
                  setProvinceFilter(e.target.value);
                  setZoneFilter("todas");
                }}
                className="w-full px-3.5 py-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-base text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-500"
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
                className="w-full px-3.5 py-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-base text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-500"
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
                className="w-full px-3.5 py-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-base text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-500"
              >
                <option value="todos">Todos los registros</option>
                <option value="profesional">Profesional / Entidad</option>
                <option value="comerciante">Comerciante / Negocio</option>
              </select>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap justify-center gap-2.5 text-sm font-semibold">
            {["Chacras de Coria", "Luján de Cuyo", "Mendoza Capital", "Godoy Cruz", "Maipú"].map((z) => (
              <button
                key={z}
                onClick={() => {
                  setZoneFilter(z);
                  document.getElementById("directorio")?.scrollIntoView({ behavior: "smooth" });
                }}
                className="px-4 py-2 rounded-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-teal-400 text-slate-700 dark:text-slate-200 transition"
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
              className="px-4 py-2 rounded-full bg-teal-50 dark:bg-teal-950 border border-teal-200 dark:border-teal-800 text-teal-800 dark:text-teal-300 hover:bg-teal-100 transition"
            >
              Ver todos
            </button>
          </div>
        </div>
      </section>

      <section id="directorio" className="py-16 sm:py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-10 gap-4">
          <div>
            <span className="text-sm font-bold uppercase tracking-wider text-teal-600">
              Cartilla, Comercios & Turnos Online
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white mt-1.5">
              {lang === "en" ? "Featured Professionals & Clinics" : "Profesionales, Entidades y Negocios"}
            </h2>
          </div>
          <p className="text-base font-medium text-slate-600 dark:text-slate-400">
            Mostrando {filteredEntities.length} resultado{filteredEntities.length === 1 ? "" : "s"}
          </p>
        </div>

        {filteredEntities.length === 0 ? (
          <div className="text-center py-14 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 text-base text-slate-600">
            No encontramos resultados con esos filtros. Probá limpiar la búsqueda.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {filteredEntities.map((item) => (
              <div
                key={item.id}
                className="bg-white dark:bg-slate-900 rounded-3xl p-7 border border-slate-200/90 dark:border-slate-800 shadow-xs hover:shadow-md transition flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <span className="px-3 py-1.5 rounded-xl bg-teal-50 dark:bg-teal-950 text-teal-800 dark:text-teal-300 text-sm font-bold">
                      {item.category}
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-sm font-bold text-amber-700 bg-amber-50 px-3 py-1 rounded-xl">
                      <Star className="w-4 h-4 fill-amber-400 text-amber-400" /> {item.rating || "4.9"}
                    </span>
                  </div>
                  <h3 className="text-xl font-extrabold text-slate-900 dark:text-white mt-4">{item.name}</h3>
                  {item.matricula && (
                    <p className="text-sm text-slate-500 dark:text-slate-400 font-semibold mt-0.5">{item.matricula}</p>
                  )}
                  <p className="text-sm font-semibold text-slate-700 dark:text-slate-300 mt-3 flex items-start gap-2">
                    <MapPin className="w-4 h-4 text-teal-600 shrink-0 mt-1" />
                    <span>
                      {item.zone} ({item.province || "Mendoza"}) —{" "}
                      <span className="font-normal text-slate-600 dark:text-slate-400">{item.address}</span>
                    </span>
                  </p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {(item.insurances || []).map((ins) => (
                      <span
                        key={ins}
                        className="text-xs sm:text-sm px-3 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-medium"
                      >
                        {ins}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-6 pt-5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
                  <div>
                    <span className="block text-xs text-slate-500">Disponibilidad</span>
                    <span className="text-sm font-bold text-emerald-700 dark:text-emerald-400">{item.nextSlot}</span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <button
                      onClick={() => setSelectedEntity(item)}
                      className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-teal-400 text-slate-800 dark:text-slate-200 text-sm font-bold transition"
                    >
                      Ver ficha
                    </button>
                    <button
                      onClick={() => setBookingEntity(item)}
                      className="px-4 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-sm font-bold transition"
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

      <section id="farmacias" className="py-16 sm:py-20 bg-white dark:bg-slate-900 border-y border-slate-200/80 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between mb-10 gap-4">
            <div>
              <div className="inline-flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" /> Guardia 24 hs • Actualizado Hoy
              </div>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white mt-1.5">
                {lang === "en" ? "24h Pharmacies on Duty" : "Farmacias de Turno"}
              </h2>
            </div>
            <div className="flex flex-wrap gap-2.5">
              {["todas", "Luján / Chacras", "Capital / Godoy Cruz"].map((z) => (
                <button
                  key={z}
                  onClick={() => setPharmZone(z)}
                  className={`px-4 py-2.5 rounded-xl text-sm font-bold transition ${
                    pharmZone === z
                      ? "bg-teal-600 text-white"
                      : "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200"
                  }`}
                >
                  {z === "todas" ? "Todas" : z}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {filteredPharmacies.map((p) => (
              <div
                key={p.id}
                className="p-6 rounded-3xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-emerald-800 bg-emerald-100 px-3 py-1 rounded-full">
                      {p.area}
                    </span>
                    <span className="text-sm font-bold text-emerald-700 dark:text-emerald-400">● Abierta</span>
                  </div>
                  <h3 className="text-lg font-extrabold text-slate-900 dark:text-white mt-4">{p.name}</h3>
                  <p className="text-sm text-slate-700 dark:text-slate-300 mt-2 flex items-start gap-2">
                    <MapPin className="w-4 h-4 text-teal-600 shrink-0 mt-1" /> <span>{p.address}</span>
                  </p>
                  <p className="text-sm text-slate-600 dark:text-slate-400 mt-1.5 flex items-center gap-2">
                    <Clock className="w-4 h-4 text-slate-400 shrink-0" /> <span>{p.hours}</span>
                  </p>
                </div>
                <div className="mt-5 pt-4 border-t border-slate-200/80 dark:border-slate-700 flex items-center justify-between gap-2">
                  <span className="text-sm font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                    <Phone className="w-4 h-4 text-teal-600" /> {p.phone}
                  </span>
                  <a
                    href={`https://maps.google.com/?q=${encodeURIComponent(p.name + " " + p.address + " Mendoza")}`}
                    target="_blank"
                    rel="noreferrer"
                    className="text-sm font-bold text-teal-700 dark:text-teal-300 hover:underline"
                  >
                    Cómo llegar →
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="tienda" className="py-16 sm:py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-10 gap-4">
          <div>
            <span className="text-sm font-bold uppercase tracking-wider text-teal-600">Equipamiento & Bienestar</span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white mt-1.5">
              {lang === "en" ? "Health Store" : "Tienda Salud Argentina"}
            </h2>
          </div>
          <p className="text-base text-slate-600 dark:text-slate-400">Envíos en el día o retiro en puntos adheridos</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {data.products.map((prod) => (
            <div
              key={prod.id}
              className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200/90 dark:border-slate-800 flex flex-col justify-between"
            >
              <div>
                <span className="inline-block text-xs font-bold px-3 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                  {prod.category}
                </span>
                <div className="my-5 h-32 rounded-2xl bg-gradient-to-br from-teal-50 to-slate-100 dark:from-slate-800 dark:to-slate-900 flex items-center justify-center text-teal-600 font-extrabold text-3xl">
                  +
                </div>
                <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">{prod.tag}</span>
                <h3 className="text-lg font-extrabold text-slate-900 dark:text-white mt-1">{prod.name}</h3>
              </div>
              <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                <span className="text-xl font-extrabold text-slate-900 dark:text-white">
                  ${Number(prod.price).toLocaleString("es-AR")}
                </span>
                <button
                  onClick={() => addToCart(prod)}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-900 dark:bg-teal-600 hover:bg-teal-600 text-white text-sm font-bold transition"
                >
                  <Plus className="w-4 h-4" /> Agregar
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="py-16 bg-slate-900 text-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="max-w-xl">
            <span className="inline-block px-3.5 py-1 rounded-full bg-teal-500/20 text-teal-300 text-xs font-bold uppercase tracking-wider mb-3">
              Expansión Mendoza & Argentina
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold leading-tight">
              Sumá tu perfil profesional, entidad o negocio de salud
            </h2>
            <p className="mt-3 text-slate-300 text-base leading-relaxed">
              Registrate como Usuario / Paciente, Profesional / Entidad o Comerciante / Negocio y conectá con la comunidad de tu zona.
            </p>
          </div>
          <div className="flex flex-wrap gap-3.5 shrink-0">
            <a
              href="/registro/"
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 font-extrabold text-base transition"
            >
              Registrarme ahora <ArrowRight className="w-4 h-4" />
            </a>
            <a
              href="/admin/"
              className="px-6 py-3.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-base transition"
            >
              Panel Admin
            </a>
          </div>
        </div>
      </section>

      <footer className="bg-slate-950 text-slate-400 py-10 border-t border-slate-800 text-sm mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-lg bg-teal-600 text-white font-extrabold flex items-center justify-center text-base">
              +
            </span>
            <span className="font-bold text-white text-base">Salud Argentina</span>
            <span className="text-sm text-slate-500">• Mendoza & Argentina</span>
          </div>
          <div className="flex items-center gap-6 text-sm">
            <a href="/registro/" className="hover:text-white transition">
              Registro / Cuenta
            </a>
            <a href="/admin/" className="hover:text-white transition">
              Administración
            </a>
            <span className="text-slate-500">© 2026 Salud Argentina</span>
          </div>
        </div>
      </footer>

      <FloatingPreferences lang={lang} setLang={setLang} />

      <HealthSearchBot
        data={data}
        lang={lang}
        onSelectEntity={(ent) => setSelectedEntity(ent)}
        onBookEntity={(ent) => setBookingEntity(ent)}
      />

      {selectedEntity && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-md w-full p-7 shadow-2xl border border-slate-100 dark:border-slate-800 space-y-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <span className="px-3 py-1 rounded-xl bg-teal-50 text-teal-800 text-xs font-bold">
                  {selectedEntity.category}
                </span>
                <h3 className="text-2xl font-extrabold text-slate-900 dark:text-white mt-2.5">
                  {selectedEntity.name}
                </h3>
                {selectedEntity.matricula && (
                  <p className="text-sm text-slate-500 font-semibold">{selectedEntity.matricula}</p>
                )}
              </div>
              <button
                onClick={() => setSelectedEntity(null)}
                className="p-2 rounded-xl text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{selectedEntity.bio}</p>
            {selectedEntity.lat && <MiniMap lat={selectedEntity.lat} lng={selectedEntity.lng} label={selectedEntity.name} height={180} />}
            <a href={`/ficha/e${selectedEntity.id}`} className="block text-sm font-bold text-celeste-600">Ver ficha completa →</a>
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 text-sm space-y-2">
              <p className="font-semibold text-slate-800 dark:text-slate-200">
                📍 {selectedEntity.zone} ({selectedEntity.province || "Mendoza"}) — {selectedEntity.address}
              </p>
              <p className="text-emerald-700 dark:text-emerald-400 font-bold">
                🕒 Próximo turno: {selectedEntity.nextSlot}
              </p>
              <a
                href={`https://maps.google.com/?q=${encodeURIComponent(
                  selectedEntity.address + " " + (selectedEntity.province || "Mendoza")
                )}`}
                target="_blank"
                rel="noreferrer"
                className="inline-block text-teal-700 dark:text-teal-300 font-bold hover:underline pt-1"
              >
                Ver ubicación en Google Maps →
              </a>
            </div>
            <div className="flex flex-wrap gap-2">
              {(selectedEntity.insurances || []).map((i) => (
                <span
                  key={i}
                  className="text-xs px-3 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-semibold"
                >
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
              className="w-full py-3.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-base transition"
            >
              Reservar turno ahora
            </button>
          </div>
        </div>
      )}

      {bookingEntity && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-md w-full p-7 shadow-2xl border border-slate-100 dark:border-slate-800">
            <div className="flex items-start justify-between gap-2">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-teal-600">Reserva de Turno</span>
                <h3 className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1">{bookingEntity.name}</h3>
                <p className="text-sm text-slate-500 mt-0.5">
                  {bookingEntity.category} • {bookingEntity.zone}
                </p>
              </div>
              <button
                onClick={() => setBookingEntity(null)}
                className="p-2 rounded-xl text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleConfirmBooking} className="mt-5 space-y-4">
              <div>
                <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  Día y horario disponible
                </label>
                <select
                  value={bookingForm.slot}
                  onChange={(e) => setBookingForm({ ...bookingForm, slot: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
                >
                  <option>Mañana — 09:30 hs</option>
                  <option>Mañana — 11:00 hs</option>
                  <option>Jueves — 16:30 hs</option>
                  <option>Viernes — 10:15 hs</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  Obra Social / Prepaga
                </label>
                <select
                  value={bookingForm.insurance}
                  onChange={(e) => setBookingForm({ ...bookingForm, insurance: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
                >
                  <option>OSDE</option>
                  <option>Swiss Medical</option>
                  <option>OSEP</option>
                  <option>Galeno</option>
                  <option>Particular</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  Nombre del usuario / paciente
                </label>
                <input
                  type="text"
                  required
                  value={bookingForm.patient}
                  onChange={(e) => setBookingForm({ ...bookingForm, patient: e.target.value })}
                  placeholder="Tu nombre completo"
                  className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  Teléfono / WhatsApp
                </label>
                <input
                  type="tel"
                  required
                  value={bookingForm.phone}
                  onChange={(e) => setBookingForm({ ...bookingForm, phone: e.target.value })}
                  placeholder="261 555 1234"
                  className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
                />
              </div>
              <button
                type="submit"
                className="w-full py-3.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-base transition"
              >
                Confirmar y enviar por WhatsApp
              </button>
            </form>
          </div>
        </div>
      )}

      {cartOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex justify-end">
          <div className="bg-white dark:bg-slate-900 w-full max-w-md h-full flex flex-col justify-between p-6 shadow-2xl">
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800">
                <h3 className="text-xl font-extrabold text-slate-900 dark:text-white">Tu Carrito Salud</h3>
                <button
                  onClick={() => setCartOpen(false)}
                  className="p-2 rounded-xl text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="mt-4 space-y-3 max-h-[60vh] overflow-y-auto">
                {cart.length === 0 ? (
                  <p className="text-base text-slate-500 text-center py-10">Tu carrito está vacío.</p>
                ) : (
                  cart.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700"
                    >
                      <div>
                        <p className="text-sm font-bold text-slate-900 dark:text-white">{item.name}</p>
                        <p className="text-xs text-slate-500 mt-0.5">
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

            <div className="pt-4 border-t border-slate-200 dark:border-slate-800">
              <div className="flex items-center justify-between text-lg font-extrabold text-slate-900 dark:text-white mb-4">
                <span>Total estimado</span>
                <span>${totalCart.toLocaleString("es-AR")}</span>
              </div>
              <button
                onClick={handleCheckout}
                className="w-full py-3.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-base transition"
              >
                Finalizar pedido por WhatsApp
              </button>
            </div>
          </div>
        </div>
      )}

      {toast && (
        <div className="fixed bottom-5 left-5 z-50 bg-slate-900 text-white px-5 py-3.5 rounded-2xl shadow-xl text-sm font-semibold flex items-center gap-2.5">
          <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}
