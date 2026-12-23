"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { URL_TURNOS } from "../lib/turnos";
import Deslizar from "./Deslizar";
import { Bot, X, Send, MapPin, Calendar, Sparkles, Mic } from "lucide-react";

export default function HealthSearchBot({ data, onSelectEntity, onBookEntity, lang, ocultarBotonEnCelular = false }) {
  const [open, setOpen] = useState(false);
  // En el celular aparece recién al bajar un poco, para no tapar los botones del inicio.
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const ver = () => setVisible(window.innerWidth >= 640 || window.scrollY > 220);
    ver();
    window.addEventListener("scroll", ver, { passive: true });
    window.addEventListener("resize", ver);
    return () => { window.removeEventListener("scroll", ver); window.removeEventListener("resize", ver); };
  }, []);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState([
    {
      role: "bot",
      text:
        lang === "en"
          ? "Hi! Ask me for doctors, clinics, pharmacies on duty or medical supplies loaded on the site."
          : "¡Hola! Soy Dr. Sal. Escribime o mandame un audio y te busco médicos, especialidades, farmacias de turno o insumos cargados en la web."
    }
  ]);

  const [listening, setListening] = useState(false);
  const recRef = useRef(null);
  const sendRef = useRef(null);

  // Abrir Dr. Sal desde cualquier parte: window.dispatchEvent(new CustomEvent("drsal:open", { detail: { voice: true } }))
  useEffect(() => {
    const onOpen = (e) => {
      setOpen(true);
      if (e.detail?.query) sendRef.current?.(e.detail.query);
      if (e.detail?.voice) setTimeout(() => startVoice(), 150);
    };
    window.addEventListener("drsal:open", onOpen);
    return () => window.removeEventListener("drsal:open", onOpen);
  }, []);

  const startVoice = () => {
    const SR = typeof window !== "undefined" && (window.SpeechRecognition || window.webkitSpeechRecognition);
    if (!SR) {
      setMessages((m) => [...m, { role: "bot", text: "Tu navegador no permite dictar por voz. Probá desde Chrome o escribime." }]);
      return;
    }
    if (listening) { recRef.current?.stop(); return; }
    const rec = new SR();
    rec.lang = "es-AR";
    rec.interimResults = false;
    rec.onresult = (ev) => {
      const text = ev.results[0][0].transcript;
      sendRef.current?.(text);
    };
    rec.onend = () => setListening(false);
    rec.onerror = () => setListening(false);
    recRef.current = rec;
    setListening(true);
    rec.start();
  };

  const searchSite = (text) => {
    const q = text.toLowerCase().trim();
    const tokens = q
      .split(/\s+/)
      .filter((w) => w.length > 2 && !["con", "para", "los", "las", "una", "uno", "que", "hay", "cerca", "busco", "necesito"].includes(w));

    const matchScore = (str) => {
      const target = (str || "").toLowerCase();
      if (!tokens.length) return 1;
      return tokens.reduce((acc, t) => (target.includes(t) ? acc + 1 : acc), 0);
    };

    const matchedEntities = (data.entities || [])
      .map((e) => ({
        item: e,
        kind: "entity",
        score: matchScore(`${e.name} ${e.category} ${e.zone} ${e.address} ${(e.insurances || []).join(" ")}`)
      }))
      .filter((x) => x.score > 0)
      .sort((a, b) => b.score - a.score);

    const matchedPharmacies = (data.pharmacies || [])
      .map((p) => ({
        item: p,
        kind: "pharmacy",
        score: matchScore(`farmacia ${p.name} ${p.zone} ${p.area} ${p.address}`)
      }))
      .filter((x) => x.score > 0)
      .sort((a, b) => b.score - a.score);

    const matchedProducts = (data.products || [])
      .map((pr) => ({
        item: pr,
        kind: "product",
        score: matchScore(`tienda insumo producto ${pr.name} ${pr.category} ${pr.tag}`)
      }))
      .filter((x) => x.score > 0)
      .sort((a, b) => b.score - a.score);

    return {
      entities: matchedEntities.slice(0, 3).map((x) => x.item),
      pharmacies: matchedPharmacies.slice(0, 2).map((x) => x.item),
      products: matchedProducts.slice(0, 2).map((x) => x.item)
    };
  };

  const sendQuery = (rawText) => {
    const text = (rawText ?? input).trim();
    if (!text) return;
    // Las farmacias de turno cambian cada día: van al listado por fecha
    if (/farmacia/i.test(text) && /turno|guardia/i.test(text)) {
      setMessages((prev) => [...prev, { role: "user", text }, { role: "bot", text: "Acá tenés las farmacias de turno de hoy, por zona:", link: [URL_TURNOS, "Ver farmacias de turno"] }]);
      setInput("");
      return;
    }
    const found = searchSite(text);
    const totalFound = found.entities.length + found.pharmacies.length + found.products.length;

    const replyText =
      totalFound > 0
        ? `Encontré ${totalFound} coincidencia${totalFound === 1 ? "" : "s"} dentro de Salud Argentina:`
        : "No encontré coincidencias exactas con esas palabras. Probá buscando por zona (ej: Chacras, Luján, Capital), especialidad (Clínica, Cardiología, Pediatría) o Farmacia.";

    setMessages((prev) => [
      ...prev,
      { role: "user", text },
      { role: "bot", text: replyText, results: found }
    ]);
    setInput("");
  };
  sendRef.current = sendQuery;

  const quickPrompts = useMemo(
    () => ["Clínica en Chacras con OSDE", "Farmacias de turno hoy", "Cardiología en Mendoza", "Tensiómetro"],
    []
  );

  return (
    <div className={`fixed bottom-[76px] right-3 sm:bottom-5 sm:right-5 z-50 flex flex-col items-end transition-all duration-300 ${visible || open ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4 pointer-events-none"}`}>
      {open && (
        <div className="mb-3 w-[calc(100vw-24px)] max-h-[70vh] sm:max-h-none sm:w-[390px] bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-700 overflow-hidden flex flex-col">
          <div className="bg-gradient-to-r from-noche to-noche-2 text-white px-5 py-4 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-2xl bg-white/15 flex items-center justify-center">
                <Bot className="w-5 h-5" />
              </div>
              <div>
                <h4 className="font-extrabold text-sm leading-tight">Dr. Sal</h4>
                <span className="text-xs text-teal-100 flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-emerald-300" /> Buscador interno activo
                </span>
              </div>
            </div>
            <button
              onClick={() => setOpen(false)}
              className="p-1.5 rounded-xl hover:bg-white/15 transition"
              aria-label="Cerrar asistente"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="p-4 space-y-3 max-h-80 overflow-y-auto bg-slate-50 dark:bg-slate-950/60 text-sm">
            {messages.map((m, idx) => (
              <div key={idx} className={`flex flex-col ${m.role === "user" ? "items-end" : "items-start"}`}>
                <div
                  className={`px-3.5 py-2.5 rounded-2xl max-w-[90%] ${
                    m.role === "user"
                      ? "bg-teal-600 text-white font-medium"
                      : "bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 border border-slate-200/80 dark:border-slate-700"
                  }`}
                >
                  {m.text}
                  {m.link && <a href={m.link[0]} className="mt-2 block w-fit px-3 py-2 rounded-xl bg-teal-600 text-white font-bold">{m.link[1]}</a>}
                </div>

                {m.results && (
                  <div className="mt-2 w-full space-y-2">
                    {[["Especialistas", m.results.entities.filter((x) => x.type === "profesional")], ["Lugares", m.results.entities.filter((x) => x.type !== "profesional")]].map(([g, arr]) => arr.length > 0 && (<div key={g} className="space-y-2"><div className="text-xs font-extrabold uppercase tracking-wider text-slate-500">{g}</div>{arr.map((ent) => (
                      <div
                        key={ent.id}
                        className="p-3 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-xs"
                      >
                        <div className="font-extrabold text-slate-900 dark:text-white text-sm">{ent.name}</div>
                        <div className="text-xs text-teal-700 dark:text-teal-300 font-semibold">
                          {ent.category} • {ent.zone}
                        </div>
                        <div className="mt-2 flex items-center gap-2">
                          <button
                            onClick={() => (window.location.href = `/ficha/e${ent.id}`)}
                            className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-700 text-xs font-bold text-slate-800 dark:text-slate-100"
                          >
                            Ver ficha
                          </button>
                          <button
                            onClick={() => (window.location.href = `/ficha/e${ent.id}`)}
                            className="px-2.5 py-1 rounded-lg bg-teal-600 text-white text-xs font-bold inline-flex items-center gap-1"
                          >
                            <Calendar className="w-3 h-3" /> Turno
                          </button>
                        </div>
                      </div>
                    ))}</div>))}

                    {m.results.pharmacies.map((ph) => (
                      <div
                        key={ph.id}
                        onClick={() => (window.location.href = `/ficha/f${ph.id}`)}
                        className="cursor-pointer p-3 rounded-2xl bg-emerald-50/80 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800"
                      >
                        <div className="font-extrabold text-emerald-950 dark:text-emerald-200 text-sm">{ph.name}</div>
                        <div className="text-xs text-emerald-800 dark:text-emerald-300 flex items-center gap-1 mt-0.5">
                          <MapPin className="w-3 h-3" /> {ph.address} ({ph.hours})
                        </div>
                      </div>
                    ))}

                    {m.results.products.map((pr) => (
                      <div
                        key={pr.id}
                        className="p-3 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-between"
                      >
                        <div>
                          <div className="font-bold text-xs text-slate-900 dark:text-white">{pr.name}</div>
                          <div className="text-xs text-slate-500">{pr.category}</div>
                        </div>
                        <span className="font-extrabold text-xs text-teal-700 dark:text-teal-300">
                          ${Number(pr.price).toLocaleString("es-AR")}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>

          <Deslizar fuera="bg-white dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800" className="px-3 py-2 flex gap-1.5">
            {quickPrompts.map((qp) => (
              <button
                key={qp}
                onClick={() => sendQuery(qp)}
                className="shrink-0 px-2.5 py-1 rounded-full bg-teal-50 dark:bg-slate-800 text-teal-800 dark:text-teal-300 text-xs font-semibold hover:bg-teal-100 transition"
              >
                {qp}
              </button>
            ))}
          </Deslizar>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendQuery();
            }}
            className="p-3 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 flex items-center gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ej: pediatra en Godoy Cruz, farmacia..."
              className="flex-1 px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
            />
            <button
              type="button"
              onClick={startVoice}
              className={`p-2.5 rounded-xl text-white transition ${listening ? "bg-red-600 animate-pulse" : "bg-sky-500 hover:bg-sky-600"}`}
              aria-label={listening ? "Dejar de escuchar" : "Hablarle a Dr. Sal"}
            >
              <Mic className="w-4 h-4" />
            </button>
            <button
              type="submit"
              className="p-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white transition"
              aria-label="Buscar"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}

      <button
        onClick={() => setOpen((v) => !v)}
        aria-label="Abrir Dr. Sal"
        className={`relative ${ocultarBotonEnCelular ? "hidden sm:flex" : "flex"} group items-center gap-3 p-1.5 sm:pl-4 sm:pr-3 sm:py-3 rounded-full bg-gradient-to-r from-noche to-celeste-600 text-white shadow-xl shadow-sky-900/25 transition`}
      >
        {!open && <span aria-hidden className="absolute inset-0 rounded-full bg-celeste/60 animate-ping motion-reduce:hidden" />}
        <div className="relative text-left hidden sm:block">
          <div className="text-xs font-extrabold leading-tight flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5 text-emerald-200" /> Dr. Sal
          </div>
          <div className="text-xs text-teal-100">Buscá en toda la web</div>
        </div>
        <div className="relative w-10 h-10 rounded-full bg-white/15 flex items-center justify-center">
          <Bot className="w-6 h-6" />
        </div>
      </button>
    </div>
  );
}
