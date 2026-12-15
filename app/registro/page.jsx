"use client";

import { useEffect, useState } from "react";
import {
  loadAppData,
  saveAppData,
  getList,
  appendList,
  getSessionUser,
  setSessionUser,
  KEYS
} from "../../lib/store";

export default function RegistroPage() {
  const [tab, setTab] = useState("register");
  const [user, setUser] = useState(null);
  const [bookings, setBookings] = useState([]);

  const [reg, setReg] = useState({
    role: "paciente",
    name: "",
    phone: "",
    email: "",
    province: "Mendoza",
    zone: "Chacras de Coria",
    insurance: "OSDE",
    category: "",
    matricula: "",
    address: "",
    password: ""
  });

  const [login, setLogin] = useState({ email: "", password: "" });

  useEffect(() => {
    const u = getSessionUser();
    setUser(u);
    if (u) {
      const allB = getList(KEYS.BOOKINGS);
      setBookings(allB.filter((b) => b.patient === u.name || b.phone === u.phone));
    }
  }, []);

  const handleRegister = (e) => {
    e.preventDefault();
    const users = getList(KEYS.USERS);
    if (users.some((u) => u.email === reg.email.trim().toLowerCase())) {
      alert("Ya existe una cuenta con ese correo.");
      return;
    }
    const cleanUser = { ...reg, email: reg.email.trim().toLowerCase() };
    appendList(KEYS.USERS, cleanUser);
    setSessionUser(cleanUser);
    setUser(cleanUser);

    if (cleanUser.role !== "paciente" && cleanUser.category) {
      const current = loadAppData();
      current.entities.unshift({
        id: Date.now(),
        type: cleanUser.role,
        name: cleanUser.name,
        category: cleanUser.category,
        province: cleanUser.province,
        zone: cleanUser.zone,
        address: cleanUser.address || `${cleanUser.zone}, ${cleanUser.province}`,
        matricula: cleanUser.matricula,
        insurances: ["OSDE", "OSEP", "Particular"],
        rating: "5.0",
        nextSlot: "Disponible hoy",
        phone: cleanUser.phone,
        bio: "Perfil registrado en Salud Argentina."
      });
      saveAppData(current);
    }
  };

  const handleLogin = (e) => {
    e.preventDefault();
    const users = getList(KEYS.USERS);
    const found = users.find(
      (u) => u.email === login.email.trim().toLowerCase() && u.password === login.password
    );
    if (!found) {
      alert("Correo o contraseña incorrectos.");
      return;
    }
    setSessionUser(found);
    setUser(found);
  };

  const handleLogout = () => {
    setSessionUser(null);
    setUser(null);
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <header className="glass border-b border-slate-200/80">
        <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
          <a href="/" className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-teal-500 to-emerald-600 text-white font-extrabold flex items-center justify-center">
              +
            </div>
            <span className="font-extrabold text-base text-slate-900">
              Salud<span className="text-teal-600">Argentina</span>
            </span>
          </a>
          <a href="/" className="text-xs font-bold text-slate-600 hover:text-teal-600">
            ← Volver al inicio
          </a>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center p-4 py-10">
        {!user ? (
          <div className="bg-white w-full max-w-lg rounded-3xl p-7 sm:p-8 shadow-xl shadow-slate-200/60 border border-slate-200/80">
            <div className="flex gap-2 p-1.5 rounded-2xl bg-slate-100 mb-6">
              <button
                onClick={() => setTab("register")}
                className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition ${
                  tab === "register" ? "bg-teal-600 text-white" : "text-slate-600 hover:bg-slate-200/60"
                }`}
              >
                Crear cuenta
              </button>
              <button
                onClick={() => setTab("login")}
                className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition ${
                  tab === "login" ? "bg-teal-600 text-white" : "text-slate-600 hover:bg-slate-200/60"
                }`}
              >
                Ya tengo cuenta
              </button>
            </div>

            {tab === "register" ? (
              <form onSubmit={handleRegister} className="space-y-3.5">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Tipo de perfil</label>
                  <select
                    value={reg.role}
                    onChange={(e) => setReg({ ...reg, role: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm"
                  >
                    <option value="paciente">Paciente (reservar turnos y pedidos rápidos)</option>
                    <option value="profesional">Profesional de la Salud</option>
                    <option value="centro">Centro Médico / Clínica / Farmacia</option>
                    <option value="servicio">Negocio / Servicio de Salud</option>
                  </select>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Nombre o Razón Social</label>
                    <input
                      type="text"
                      required
                      value={reg.name}
                      onChange={(e) => setReg({ ...reg, name: e.target.value })}
                      placeholder="Ej: Dra. Ana López"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">WhatsApp</label>
                    <input
                      type="tel"
                      required
                      value={reg.phone}
                      onChange={(e) => setReg({ ...reg, phone: e.target.value })}
                      placeholder="261 555 1234"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Provincia</label>
                    <select
                      value={reg.province}
                      onChange={(e) => setReg({ ...reg, province: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm"
                    >
                      <option>Mendoza</option>
                      <option>San Juan</option>
                      <option>San Luis</option>
                      <option>Córdoba</option>
                      <option>Buenos Aires</option>
                      <option>CABA</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Ciudad / Zona</label>
                    <input
                      type="text"
                      required
                      value={reg.zone}
                      onChange={(e) => setReg({ ...reg, zone: e.target.value })}
                      placeholder="Ej: Chacras de Coria"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Correo electrónico</label>
                  <input
                    type="email"
                    required
                    value={reg.email}
                    onChange={(e) => setReg({ ...reg, email: e.target.value })}
                    placeholder="tu@email.com"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm"
                  />
                </div>

                {reg.role === "paciente" ? (
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Obra Social / Prepaga habitual</label>
                    <select
                      value={reg.insurance}
                      onChange={(e) => setReg({ ...reg, insurance: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm"
                    >
                      <option>OSDE</option>
                      <option>Swiss Medical</option>
                      <option>OSEP</option>
                      <option>Galeno</option>
                      <option>Particular</option>
                    </select>
                  </div>
                ) : (
                  <div className="space-y-3 pt-1">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">Especialidad / Rubro</label>
                        <input
                          type="text"
                          required
                          value={reg.category}
                          onChange={(e) => setReg({ ...reg, category: e.target.value })}
                          placeholder="Ej: Cardiología / Óptica"
                          className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">Matrícula / Habilitación</label>
                        <input
                          type="text"
                          value={reg.matricula}
                          onChange={(e) => setReg({ ...reg, matricula: e.target.value })}
                          placeholder="Ej: MP 12345"
                          className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Dirección</label>
                      <input
                        type="text"
                        required
                        value={reg.address}
                        onChange={(e) => setReg({ ...reg, address: e.target.value })}
                        placeholder="Calle y número"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm"
                      />
                    </div>
                  </div>
                )}

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Contraseña</label>
                  <input
                    type="password"
                    required
                    minLength={4}
                    value={reg.password}
                    onChange={(e) => setReg({ ...reg, password: e.target.value })}
                    placeholder="Mínimo 4 caracteres"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-sm transition"
                >
                  Registrarme ahora
                </button>
              </form>
            ) : (
              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Correo electrónico</label>
                  <input
                    type="email"
                    required
                    value={login.email}
                    onChange={(e) => setLogin({ ...login, email: e.target.value })}
                    placeholder="tu@email.com"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Contraseña</label>
                  <input
                    type="password"
                    required
                    value={login.password}
                    onChange={(e) => setLogin({ ...login, password: e.target.value })}
                    placeholder="••••••"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full py-3 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-sm transition"
                >
                  Ingresar a mi cuenta
                </button>
              </form>
            )}
          </div>
        ) : (
          <div className="bg-white w-full max-w-lg rounded-3xl p-7 sm:p-8 shadow-xl border border-slate-200/80 space-y-5">
            <div className="flex items-start justify-between">
              <div>
                <span className="px-2.5 py-1 rounded-full bg-teal-100 text-teal-800 text-xs font-bold uppercase">
                  Perfil {user.role}
                </span>
                <h2 className="text-2xl font-extrabold text-slate-900 mt-2">{user.name}</h2>
              </div>
              <button
                onClick={handleLogout}
                className="px-3 py-1.5 rounded-xl bg-rose-50 text-rose-600 text-xs font-bold hover:bg-rose-100"
              >
                Cerrar sesión
              </button>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs space-y-1.5 text-slate-700">
              <p><strong>Email:</strong> {user.email}</p>
              <p><strong>WhatsApp:</strong> {user.phone}</p>
              <p><strong>Ubicación:</strong> {user.zone}, {user.province}</p>
              {user.role === "paciente" ? (
                <p><strong>Obra Social:</strong> {user.insurance}</p>
              ) : (
                <>
                  <p><strong>Rubro / Especialidad:</strong> {user.category} ({user.matricula || "-"})</p>
                  <p><strong>Dirección:</strong> {user.address}</p>
                </>
              )}
            </div>

            <div>
              <h3 className="text-sm font-extrabold text-slate-900 mb-2">Mis turnos solicitados</h3>
              {bookings.length === 0 ? (
                <p className="text-xs text-slate-500">Todavía no tenés turnos registrados desde este dispositivo.</p>
              ) : (
                <div className="space-y-2">
                  {bookings.map((b) => (
                    <div key={b.id} className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs">
                      <p className="font-bold text-slate-900">{b.doctor} — {b.specialty}</p>
                      <p className="text-slate-600 mt-0.5">{b.slot} • {b.insurance}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <a
              href="/"
              className="block text-center w-full py-3 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-sm transition"
            >
              Volver al directorio
            </a>
          </div>
        )}
      </main>
    </div>
  );
}
