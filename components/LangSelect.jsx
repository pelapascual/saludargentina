"use client";

import { LANGS, setLang, useT } from "../lib/i18n";

// Selector de idioma: español, inglés y portugués. Se guarda en este dispositivo.
export default function LangSelect({ className = "w-9 h-9 sm:w-10 sm:h-10 rounded-xl border border-noche-3 text-white hover:bg-noche-2" }) {
  const { t, lang } = useT();
  return (
    <label className={`relative cursor-pointer ${className}`} title={t("Idioma")}>
      <span className="sr-only">{t("Idioma")}</span>
      <span className="text-[11px] font-extrabold" aria-hidden>{lang.toUpperCase()}</span>
      <select value={lang} onChange={(e) => setLang(e.target.value)} className="absolute inset-0 opacity-0 cursor-pointer">
        {LANGS.map(([k, name]) => <option key={k} value={k}>{name}</option>)}
      </select>
    </label>
  );
}
