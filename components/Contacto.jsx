"use client";

import { MessageCircle, Phone } from "lucide-react";
import { linkLlamar, linkWhatsapp } from "../lib/contacto";

// Llamar o escribir por WhatsApp a un profesional o lugar. En un profesional, el WhatsApp sale solo si aceptó mostrarlo en «Mi ficha».
export default function Contacto({ item, sedes = [], className = "h-11 px-4 rounded-xl" }) {
  const profesional = item.type === "profesional";
  const tel = linkLlamar(item.phone || sedes.map((s) => s.telefono).find(Boolean));
  const numeroWa = profesional ? (item.waPublico === true ? item.whatsapp : "") : item.whatsapp || item.phone;
  const wa = linkWhatsapp(numeroWa, profesional ? `Hola, vi la ficha de ${item.name} en Salud Argentina y quería pedir un turno.` : "");
  const base = `${className} font-extrabold flex items-center justify-center gap-2 text-[#0B1A30]`;
  if (!tel && !wa) return profesional && !item.email ? <p className="text-sm text-slate-500 self-center">Todavía no cargó un teléfono de contacto.</p> : null;
  return (
    <>
      {wa && <a href={wa} target="_blank" rel="noopener noreferrer" aria-label={`Escribir por WhatsApp a ${item.name}`} className={`${base} bg-menta`}><MessageCircle className="w-4 h-4" /> WhatsApp</a>}
      {tel && <a href={tel} aria-label={`Llamar a ${item.name}`} className={`${base} bg-celeste`}><Phone className="w-4 h-4" /> Llamar</a>}
    </>
  );
}
