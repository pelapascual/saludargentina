"use client";

import { useEffect } from "react";

export default function PwaRegister() {
  useEffect(() => {
    if ("serviceWorker" in navigator) navigator.serviceWorker.register("/sw.js").catch(() => {});
    // Guardar el aviso de instalación para el botón "Descargar la app"
    const onPrompt = (e) => {
      e.preventDefault();
      window.__saInstallPrompt = e;
      window.dispatchEvent(new Event("sa:installable"));
    };
    window.addEventListener("beforeinstallprompt", onPrompt);
    return () => window.removeEventListener("beforeinstallprompt", onPrompt);
  }, []);
  return null;
}
