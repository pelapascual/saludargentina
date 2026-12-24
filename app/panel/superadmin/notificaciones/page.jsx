"use client";

import { useEffect, useState } from "react";
import { api } from "../../../../lib/api";
import PanelLayout, { Card, Tag } from "../../../../components/PanelLayout";
import { SUPERADMIN_NAV } from "../../../../lib/superadminNav";

const input = "h-10 px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm w-full";

// Avisos automáticos (remedios) y prueba de mails. Mandar avisos a mano a todos llega más adelante.
// El cron corre cada minuto: si no pasó por acá en los últimos 10, no está configurado o se cortó
const cronAlDia = (iso) => !!iso && Date.now() - new Date(iso) < 10 * 60000;

export default function Notificaciones() {
  const [rem, setRem] = useState(null);
  const [pm, setPm] = useState({ email: "", res: null, cargando: false });
  const probarMail = async () => { setPm({ ...pm, cargando: true, res: null }); try { setPm({ ...pm, cargando: false, res: await api("admin/probar-mail", { method: "POST", body: { email: pm.email }, admin: true }) }); } catch (x) { setPm({ ...pm, cargando: false, res: { error: x.message } }); } };
  useEffect(() => { api("admin/push", { admin: true }).then(setRem).catch((x) => setRem({ error: x.message })); }, []);
  return (
    <PanelLayout role="Superadmin" who="Equipo Salud Argentina" nav={SUPERADMIN_NAV} title="Notificaciones push">
      <p className="text-sm text-slate-500 -mt-2">Acá ves si los avisos automáticos y los mails están funcionando. Mandar un aviso a mano a todos los usuarios llega más adelante.</p>
      <div className="grid lg:grid-cols-2 gap-5">
        <Card title="Recordatorios de remedios (automáticos)">
          {!rem && <p className="text-sm text-slate-500">Cargando…</p>}
          {rem?.error && <p className="text-sm text-red-700">{rem.error}</p>}
          {rem?.ok && <div className="grid gap-2 text-sm">
            <p><b>{rem.dispositivos}</b> dispositivos con avisos activados. Solo se guardan horarios, nunca nombres de remedios.</p>
            <p>Avisos al celular, última revisión: {rem.ultimo ? <>{new Date(rem.ultimo).toLocaleString("es-AR")} {rem.ultimo_via === "web" ? <Tag tone="celeste">por una visita, falta el cron</Tag> : <Tag tone="menta">por el cron</Tag>}</> : <Tag tone="red">todavía no corrió</Tag>}</p>
            <p>Avisos por mail, última revisión: {rem.mail ? <>{rem.mail.ultimo} {cronAlDia(rem.mail.ultimo_cron) ? <Tag tone="menta">el cron funciona</Tag> : <Tag tone="red">falta el cron</Tag>} · {rem.mail.pendientes_hoy} horarios guardados</> : <Tag tone="red">todavía no corrió</Tag>}</p>
            {rem.mail && <p>Último mail de remedios enviado: {rem.mail.ultimo_envio || "ninguno todavía"}{rem.mail.ultimo_fallo && <span className="text-red-700"> · último envío fallido: {rem.mail.ultimo_fallo}</span>}</p>}
            <p className="text-xs text-slate-500">Mientras alguien use el sitio, la web revisa los avisos una vez por minuto. Para que salgan a horario aunque nadie entre, en cPanel → Cron Jobs agregá estas dos líneas con frecuencia «Una vez por minuto» (* * * * *):</p>
            <code className="block text-xs p-2 rounded-lg bg-slate-100 dark:bg-slate-800 break-all select-all">{rem.cron}</code>
            <code className="block text-xs p-2 rounded-lg bg-slate-100 dark:bg-slate-800 break-all select-all">{rem.cron_mail}</code>
            <a href="/panel/paciente/remedios/" className="font-bold text-celeste-600">Cargar un remedio de prueba y probar los avisos →</a>
          </div>}
        </Card>
        <Card title="Probar envío de mails">
          <p className="text-sm text-slate-500">Manda un mail de prueba (códigos de contraseña y avisos de remedios usan el mismo envío) y muestra cuándo corrió el cron de remedios.</p>
          <div className="flex gap-2"><input type="email" value={pm.email} onChange={(e) => setPm({ ...pm, email: e.target.value })} placeholder="tu mail" className={input} /><button onClick={probarMail} disabled={pm.cargando || !pm.email} className="h-10 px-4 rounded-xl text-sm font-bold bg-noche text-white dark:bg-menta dark:text-noche shrink-0">{pm.cargando ? "Enviando…" : "Probar"}</button></div>
          {pm.res?.error && <p className="text-sm text-red-700">{pm.res.error}</p>}
          {pm.res && !pm.res.error && <div className="text-sm grid gap-1">
            <p>{pm.res.enviado ? <Tag tone="menta">El servidor lo envió</Tag> : <Tag tone="red">El servidor no pudo enviarlo</Tag>} {pm.res.enviado && "Si no llega en 5 minutos (mirá spam), el problema es del correo del dominio."}</p>
            {!pm.res.mail_habilitado && <p className="text-red-700">La función de mail está deshabilitada en el hosting.</p>}
            <p>Cron de remedios: {pm.res.cron ? `${cronAlDia(pm.res.cron.ultimo_cron) ? "funciona" : "no está corriendo (lo reemplazan las visitas)"} · última revisión ${pm.res.cron.ultimo} · enviados ${pm.res.cron.enviados} · fallidos ${pm.res.cron.fallos} · horarios activos ${pm.res.cron.pendientes_hoy}` : <span className="text-red-700">todavía no corrió nunca (revisá el comando en cPanel → Cron Jobs)</span>}</p>
          </div>}
        </Card>
      </div>
    </PanelLayout>
  );
}
