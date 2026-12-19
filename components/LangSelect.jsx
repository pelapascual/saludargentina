"use client";

import { Languages } from "lucide-react";
import { LANGS, setLang, useT } from "../lib/i18n";

// Selector de idioma: español, inglés y portugués. Se guarda en este dispositivo.
export default function LangSelect({ className = "" }) {
  const { t, lang } = useT();
  return (
    <label className={`relative flex items-center gap-1 h-9 sm:h-10 pl-2 pr-1 rounded-xl border border-noche-3 text-white hover:bg-noche-2 ${className}`} title={t("Idioma")}>
      <Languages className="w-4 h-4 shrink-0" aria-hidden />
      <span className="sr-only">{t("Idioma")}</span>
      <select value={lang} onChange={(e) => setLang(e.target.value)} className="bg-transparent text-sm font-bold outline-none cursor-pointer appearance-none pr-1">
        {LANGS.map(([k, name, code]) => <option key={k} value={k} className="text-noche" title={name}>{code}</option>)}
      </select>
    </label>
  );
}
