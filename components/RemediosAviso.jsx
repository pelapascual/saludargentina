"use client";
// Revisa cada 30 s si toca tomar un remedio y avisa (mientras la web o la app estén abiertas).
// Cada toma se avisa una sola vez por día, y otra vez a los 15 min si no se marcó como tomada.
import { useEffect } from "react";
import { getRemedios, tomasDeHoy, avisar, diasRestantes, fechaKey } from "../lib/remedios";
import { sincronizarPush } from "../lib/push";

const K = "salud_argentina_avisos_remedios";

export default function RemediosAviso() {
  useEffect(() => {
    const revisar = () => {
      let hechos = {};
      try { hechos = JSON.parse(localStorage.getItem(K) || "{}"); } catch {}
      const hoy = fechaKey();
      Object.keys(hechos).forEach((k) => !k.startsWith(hoy) && delete hechos[k]);
      const ahora = new Date();
      const min = ahora.getHours() * 60 + ahora.getMinutes();
      const lista = getRemedios();
      tomasDeHoy(lista).forEach(({ m, h, clave, tomada }) => {
        if (tomada) return;
        const [hh, mm] = h.split(":").map(Number);
        const atraso = min - (hh * 60 + mm);
        if (atraso >= 0 && atraso < 60 && !hechos[`${clave} ${m.id}`]) {
          hechos[`${clave} ${m.id}`] = 1;
          avisar(`Hora de tu remedio · ${h}`, `${m.nombre}${m.dosis ? ` · ${m.dosis}` : ""}`);
        } else if (atraso >= 15 && atraso < 60 && hechos[`${clave} ${m.id}`] === 1) {
          hechos[`${clave} ${m.id}`] = 2;
          avisar(`¿Ya tomaste ${m.nombre}?`, `Era a las ${h}. Marcalo como tomado en Mis remedios.`);
        }
      });
      lista.forEach((m) => {
        const r = diasRestantes(m);
        if (r !== null && r <= 5 && !hechos[`${hoy} stock ${m.id}`]) {
          hechos[`${hoy} stock ${m.id}`] = 1;
          avisar(`Reponé ${m.nombre}`, r <= 0 ? "Según tus datos, ya se terminó." : `Te quedan unos ${r} días.`);
        }
      });
      localStorage.setItem(K, JSON.stringify(hechos));
    };
    revisar();
    sincronizarPush(getRemedios()); // por si el navegador renovó la suscripción
    const t = setInterval(revisar, 30000);
    return () => clearInterval(t);
  }, []);
  return null;
}
