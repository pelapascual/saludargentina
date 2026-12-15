"use client";

import { useEffect, useState } from "react";
import { ArrowLeft, CheckCircle2, User, Stethoscope, Store } from "lucide-react";
import { getSessionUser, setSessionUser, appendList, KEYS } from "../../lib/store";

export default function RegistroPage() {
  const [role, setRole] = useState("paciente");
  const [currentUser, setCurrentUser] = useState(null);
  const [savedOk, setSavedOk] = useState(false);
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    zone: "Chacras de Coria",
    insurance: "OSDE",
    specialty: "",
    matricula: "",
    address: ""
  });

  useEffect(() => {
    const u = getSessionUser();
    if (u) {
      setCurrentUser(u);
      setRole(u.role || "paciente");
      setForm((prev) => ({ ...prev, ...u }));
    }
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    const record = { ...form, role };
    setSessionUser(record);
    setCurrentUser(record);
    appendList(KEYS.REGISTRATIONS, record);
    setSavedOk(true);
  };

  return (
    <div className="min-h-screen bg-slate-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-2xl mx-auto">
        <a href="/" className="inline-flex items-center gap-2 text-sm font-bold text-teal-700 hover:underline mb-6">
          <ArrowLeft className="w-4 h-4" /> Volver al inicio
        </a>

        <div className="bg-white rounded-3xl p-8 border border-slate-200 shadow-sm">
          <h1 className="text-3xl font-extrabold text-slate-900">Ingresar o Registrarme</h1>
          <p className="text-base text-slate-600 mt-1">
            Elegí tu perfil para operar dentro de Salud Argentina.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-6">
            {[
              { id: "paciente", label: "Usuario / Paciente", icon: User },
              { id: "profesional", label: "Profesional / Entidad", icon: Stethoscope },
              { id: "comerciante", label: "Comerciante / Negocio", icon: Store }
            ].map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setRole(item.id)}
                  className={`p-4 rounded-2xl border text-left transition ${
                    role === item.id
                      ? "border-teal-600 bg-teal-50/70 text-teal-900"
                      : "border-slate-200 hover:border-teal-300 text-slate-700"
                  }`}
                >
                  <Icon className="w-5 h-5 text-teal-600 mb-2" />
                  <div className="font-extrabold text-sm">{item.label}</div>
                </button>
              );
            })}
          </div>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1">Nombre completo o Razón Social</label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1">Teléfono / WhatsApp</label>
                <input
                  type="tel"
                  required
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1">Email</label>
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1">Zona principal</label>
                <select
                  value={form.zone}
                  onChange={(e) => setForm({ ...form, zone: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-sm"
                >
                  <option>Chacras de Coria</option>
                  <option>Luján de Cuyo</option>
                  <option>Mendoza Capital</option>
                  <option>Godoy Cruz</option>
                  <option>Maipú</option>
                </select>
              </div>
            </div>

            {role === "paciente" ? (
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1">Obra Social / Prepaga</label>
                <input
                  type="text"
                  value={form.insurance}
                  onChange={(e) => setForm({ ...form, insurance: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-sm"
                />
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-1">Especialidad o Rubro</label>
                  <input
                    type="text"
                    required
                    value={form.specialty}
                    onChange={(e) => setForm({ ...form, specialty: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-1">Dirección del consultorio / local</label>
                  <input
                    type="text"
                    required
                    value={form.address}
                    onChange={(e) => setForm({ ...form, address: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-sm"
                  />
                </div>
              </div>
            )}

            <button
              type="submit"
              className="w-full py-3.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-extrabold text-base transition"
            >
              Guardar perfil y continuar
            </button>
          </form>

          {savedOk && (
            <div className="mt-5 p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-sm font-semibold flex items-center justify-between">
              <span className="flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                ¡Listo {currentUser?.name}! Tu perfil ya está activo.
              </span>
              <a href="/" className="underline font-extrabold">
                Ir al mapa →
              </a>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
