"use client";
// Revisa cada 30 s si toca tomar un remedio y avisa (mientras la web o la app estén abiertas).
// Cada toma se avisa una sola vez por día, y otra vez a los 15 min si no se marcó como tomada.
import { useEffect } from "react";
import { getRemedios, tomasDeHoy, avisar, diasRestantes, fechaKey } from "../lib/remedios";
import { sincronizarPush } from "../lib/push";
import { getHijos } from "../lib/familia";
import { calendarioDe } from "../lib/vacunas";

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
      const hijos = getHijos();
      const para = (m) => { const h = m.para && hijos.find((x) => x.id === m.para); return h ? ` para ${h.nombre}` : ""; };
      tomasDeHoy(lista).forEach(({ m, h, clave, tomada }) => {
        if (tomada) return;
        const [hh, mm] = h.split(":").map(Number);
        const atraso = min - (hh * 60 + mm);
        if (atraso >= 0 && atraso < 60 && !hechos[`${clave} ${m.id}`]) {
          hechos[`${clave} ${m.id}`] = 1;
          avisar(`Hora del remedio${para(m)} · ${h}`, `${m.nombre}${m.dosis ? ` · ${m.dosis}` : ""}`);
        } else if (atraso >= 15 && atraso < 60 && hechos[`${clave} ${m.id}`] === 1) {
          hechos[`${clave} ${m.id}`] = 2;
          avisar(para(m) ? `¿Ya le diste ${m.nombre}${para(m)}?` : `¿Ya tomaste ${m.nombre}?`, `Era a las ${h}. Marcalo como tomado en Mis remedios.`);
        }
      });
      lista.forEach((m) => {
        const r = diasRestantes(m);
        if (r !== null && r <= 5 && !hechos[`${hoy} stock ${m.id}`]) {
          hechos[`${hoy} stock ${m.id}`] = 1;
          avisar(`Reponé ${m.nombre}`, r <= 0 ? "Según tus datos, ya se terminó." : `Te quedan unos ${r} días.`);
        }
      });
      // Vacunas: un aviso por día y por hijo si tiene alguna que ya le toca (solo con la web o la app abiertas)
      hijos.forEach((h) => {
        const n = calendarioDe(h).filter((d) => d.estado === "toca" && !d.revisar).length;
        if (n && !hechos[`${hoy} vac ${h.id}`] && ahora.getHours() >= 9) {
          hechos[`${hoy} vac ${h.id}`] = 1;
          avisar(`Vacunas de ${h.nombre}`, n === 1 ? "Tiene 1 vacuna del calendario pendiente." : `Tiene ${n} vacunas del calendario pendientes.`, "/panel/paciente/hijos?hijo=" + h.id);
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
