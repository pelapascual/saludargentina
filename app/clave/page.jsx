"use client";

import { useState } from "react";
import SiteHeader from "../../components/SiteHeader";
import CampoClave from "../../components/Clave";

// Crea el código (hash SHA-256) de una contraseña nueva de superadmin.
// Todo se calcula en este teléfono o compu: la contraseña no se manda a ningún lado.
export default function Clave() {
  const [pw, setPw] = useState("");
  const [pw2, setPw2] = useState("");
  const [hash, setHash] = useState("");
  const [copiado, setCopiado] = useState(false);
  const corta = pw.length > 0 && pw.length < 10;
  const distinta = pw2 && pw !== pw2;
  const generar = async (e) => {
    e.preventDefault();
    if (corta || distinta || !pw) return;
    const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(pw));
    setHash([...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join(""));
    setCopiado(false);
  };
  const copiar = async () => { await navigator.clipboard?.writeText(hash); setCopiado(true); };
  const campo = "h-12 px-4 rounded-2xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900";
  return (
    <div className="min-h-screen bg-[#F6F8F7] dark:bg-noche text-noche dark:text-white pb-24">
      <SiteHeader subtitle="Contraseña de superadmin" />
      <main className="max-w-xl mx-auto px-5 py-8 flex flex-col gap-4">
        <h1 className="text-2xl font-extrabold">Nueva contraseña de superadmin</h1>
        <p className="text-sm text-slate-600 dark:text-slate-300">Elegí una contraseña y anotala en un lugar seguro. Esta página genera un código a partir de ella. La contraseña no sale de este dispositivo.</p>
        <form onSubmit={generar} className="flex flex-col gap-3">
          <CampoClave value={pw} onChange={(e) => { setPw(e.target.value); setHash(""); }} placeholder="Contraseña nueva (mínimo 10 caracteres)" className={campo} autoComplete="new-password" />
          <CampoClave value={pw2} onChange={(e) => { setPw2(e.target.value); setHash(""); }} placeholder="Repetila" className={campo} autoComplete="new-password" />
          {corta && <p className="text-sm font-bold text-amber-700">Tiene que tener al menos 10 caracteres.</p>}
          {distinta && <p className="text-sm font-bold text-amber-700">Las dos no coinciden.</p>}
          <button className="h-12 rounded-2xl bg-noche text-white dark:bg-menta dark:text-noche font-extrabold">Generar código</button>
        </form>
        {hash && (
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 flex flex-col gap-3 text-sm">
            <b>Tu código:</b>
            <code className="break-all bg-slate-100 dark:bg-slate-800 p-3 rounded-xl">{hash}</code>
            <button onClick={copiar} className="h-11 rounded-xl bg-menta text-noche font-extrabold">{copiado ? "Copiado ✓" : "Copiar código"}</button>
            <ol className="list-decimal pl-5 flex flex-col gap-1">
              <li>Abrí los secretos del repo en GitHub (Settings → Secrets and variables → Actions).</li>
              <li>Tocá el lápiz de <b>ADMIN_PASSWORD_SHA256</b> y pegá este código.</li>
              <li>Avisá para volver a publicar el sitio. Desde ahí, entrás con tu contraseña nueva.</li>
            </ol>
          </div>
        )}
      </main>
    </div>
  );
}
