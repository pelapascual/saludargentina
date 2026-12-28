import SiteHeader from "./SiteHeader";
import { MessageCircle } from "lucide-react";
import { ACTUALIZADO, COMPLETO, RESPONSABLE, WHATSAPP } from "../lib/legal";
import { linkWhatsapp } from "../lib/contacto";

const Falta = ({ que }) => <mark className="bg-amber-200 text-noche px-1 rounded">[falta: {que}]</mark>;
export const Nombre = () => RESPONSABLE.nombre || <Falta que="nombre del responsable" />;
export const Domicilio = () => RESPONSABLE.domicilio || <Falta que="domicilio" />;
export const Mail = () => (RESPONSABLE.mail ? <a href={`mailto:${RESPONSABLE.mail}`}>{RESPONSABLE.mail}</a> : <Falta que="mail de contacto" />);
export const WhatsApp = ({ texto, children = "Escribir por WhatsApp" }) => (
  <a href={linkWhatsapp(WHATSAPP, texto)} target="_blank" rel="noopener noreferrer" className="self-start min-h-[48px] px-5 rounded-xl bg-menta text-noche inline-flex items-center gap-2 !no-underline"><MessageCircle className="w-5 h-5" /> {children}</a>
);

export function Seccion({ titulo, children }) {
  return <section className="flex flex-col gap-3"><h2 className="text-xl font-extrabold">{titulo}</h2>{children}</section>;
}

export default function PaginaLegal({ titulo, intro, children }) {
  return (
    <div className="min-h-screen bg-[#F5F6F9] dark:bg-slate-950 text-noche dark:text-slate-100">
      <SiteHeader />
      <main className="max-w-3xl mx-auto px-5 sm:px-8 py-8 sm:py-12 flex flex-col gap-8 leading-relaxed [&_a]:underline [&_a]:font-semibold [&_ul]:list-disc [&_ul]:pl-6 [&_ul]:grid [&_ul]:gap-2">
        <div className="flex flex-col gap-3">
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">{titulo}</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">Última actualización: {ACTUALIZADO}</p>
          {!COMPLETO && <p className="bg-amber-100 text-noche rounded-xl p-4 text-sm font-bold">Borrador: faltan los datos del responsable del sitio.</p>}
          <p className="text-lg">{intro}</p>
        </div>
        {children}
      </main>
    </div>
  );
}
