// Vacunas de los chicos según el Calendario Nacional de Vacunación del Ministerio de Salud de la Nación.
// Copiado a mano de la fuente oficial (abajo). Cuando el Ministerio publique uno nuevo, hay que actualizar
// esta tabla y FUENTE. La app no indica vacunas: muestra el calendario oficial y lo que la familia marcó.
export const FUENTE = {
  titulo: "Calendario Nacional de Vacunación 2026",
  organismo: "Ministerio de Salud de la Nación",
  publicado: "2025-12-23",
  url: "https://www.argentina.gob.ar/sites/default/files/2025-12-23_calendario_nacional_vacunacion.pdf",
  pagina: "https://www.argentina.gob.ar/salud/vacunas",
  telefono: "0800 222 1002"
};

// Para qué sirve cada vacuna (notas 1 a 9 del calendario)
export const VACUNAS = {
  bcg: { nombre: "BCG", previene: "Previene formas graves de tuberculosis." },
  hb: { nombre: "Hepatitis B", previene: "Previene la hepatitis B." },
  neumo: { nombre: "Neumococo conjugada", previene: "Previene meningitis, neumonía y sepsis por neumococo." },
  quintuple: { nombre: "Quíntuple o pentavalente", previene: "DTP-HB-Hib: previene difteria, tétanos, tos convulsa, hepatitis B y Haemophilus influenzae b." },
  ipv: { nombre: "IPV (antipoliomielítica)", previene: "Vacuna antipoliomielítica inactivada tipo Salk." },
  rotavirus: { nombre: "Rotavirus", previene: "Previene la diarrea grave por rotavirus." },
  meningo: { nombre: "Meningococo ACYW", previene: "Previene la enfermedad invasiva por meningococo." },
  gripe: { nombre: "Antigripal", previene: "Previene la gripe (influenza)." },
  hepa: { nombre: "Hepatitis A", previene: "Previene la hepatitis A." },
  tv: { nombre: "Triple viral", previene: "Previene sarampión, rubéola y paperas." },
  varicela: { nombre: "Varicela", previene: "Previene la varicela." },
  tbc: { nombre: "Triple bacteriana celular", previene: "DTP: previene difteria, tétanos y tos convulsa." },
  dtpa: { nombre: "Triple bacteriana acelular", previene: "dTpa: previene difteria, tétanos y tos convulsa." },
  vph: { nombre: "Virus del papiloma humano (VPH)", previene: "Previene infecciones por VPH. Para varones y mujeres." },
  fa: { nombre: "Fiebre amarilla", previene: "Solo para quienes viven en zonas de riesgo." },
  fha: { nombre: "Fiebre hemorrágica argentina", previene: "Solo para quienes viven o trabajan en zonas de riesgo." }
};

// Cada dosis: a qué edad toca. «meses» desde el nacimiento; «anio» = en el año calendario en que cumple esa edad.
// «hasta» (meses): la dosis va en ese rango. «nota»: aclaración del calendario (letras A a Q).
// «si»: solo para algunos chicos según su fecha de nacimiento. «riesgo»: solo zonas de riesgo.
export const DOSIS = [
  { id: "bcg", v: "bcg", dosis: "Única dosis", meses: 0, nota: "Antes de salir de la maternidad." },
  { id: "hb0", v: "hb", dosis: "Dosis neonatal", meses: 0, nota: "En las primeras 12 horas de vida." },
  { id: "neumo1", v: "neumo", dosis: "1ª dosis", meses: 2 },
  { id: "quint1", v: "quintuple", dosis: "1ª dosis", meses: 2 },
  { id: "ipv1", v: "ipv", dosis: "1ª dosis", meses: 2 },
  { id: "rota1", v: "rotavirus", dosis: "1ª dosis", meses: 2, limite: 3.5, nota: "La 1ª dosis debe administrarse antes de las catorce semanas y seis días o tres meses y medio de vida." },
  { id: "meningo1", v: "meningo", dosis: "1ª dosis", meses: 3 },
  { id: "neumo2", v: "neumo", dosis: "2ª dosis", meses: 4 },
  { id: "quint2", v: "quintuple", dosis: "2ª dosis", meses: 4 },
  { id: "ipv2", v: "ipv", dosis: "2ª dosis", meses: 4 },
  { id: "rota2", v: "rotavirus", dosis: "2ª dosis", meses: 4, limite: 6, nota: "La 2ª dosis debe administrarse antes de las veinticuatro semanas o los seis meses de vida." },
  { id: "meningo2", v: "meningo", dosis: "2ª dosis", meses: 5 },
  { id: "quint3", v: "quintuple", dosis: "3ª dosis", meses: 6 },
  { id: "ipv3", v: "ipv", dosis: "3ª dosis", meses: 6 },
  { id: "gripe", v: "gripe", dosis: "Dosis anual", meses: 6, hasta: 24, anual: true, nota: "Todos los años entre los 6 y los 24 meses. Deberán recibir 2 dosis de la vacuna separadas al menos por cuatro semanas." },
  { id: "neumoR", v: "neumo", dosis: "Refuerzo", meses: 12 },
  { id: "hepa", v: "hepa", dosis: "Única dosis", meses: 12 },
  { id: "tv1", v: "tv", dosis: "1ª dosis", meses: 12 },
  { id: "meningoR", v: "meningo", dosis: "Refuerzo", meses: 15 },
  { id: "varicela1", v: "varicela", dosis: "1ª dosis", meses: 15 },
  { id: "quintR", v: "quintuple", dosis: "1º refuerzo", meses: 15, hasta: 18 },
  { id: "tv2", v: "tv", dosis: "2ª dosis", meses: 15, hasta: 18, si: (nac) => nac >= "2024-07-01" },
  { id: "fa1", v: "fa", dosis: "1ª dosis", meses: 18, riesgo: true, nota: "Residentes en zonas de riesgo." },
  { id: "tv2b", v: "tv", dosis: "2ª dosis", anio: 5, si: (nac) => nac >= "2021-01-01" && nac < "2024-07-01", nota: "2ª dosis en el año en que cumplen 5 años, para quienes nacieron en 2021, 2022, 2023 y en los primeros 6 meses de 2024." },
  { id: "ipvR", v: "ipv", dosis: "Refuerzo", anio: 5 },
  { id: "varicela2", v: "varicela", dosis: "2ª dosis", anio: 5 },
  { id: "tbcR", v: "tbc", dosis: "2º refuerzo", anio: 5 },
  { id: "meningo11", v: "meningo", dosis: "Única dosis", anio: 11 },
  { id: "dtpa11", v: "dtpa", dosis: "Refuerzo", anio: 11 },
  { id: "vph11", v: "vph", dosis: "Única dosis", anio: 11, nota: "Varones y mujeres." },
  { id: "fa11", v: "fa", dosis: "Refuerzo", anio: 11, riesgo: true, nota: "Residentes en zona de riesgo si la 1ª dosis la recibió antes de los 2 años." },
  { id: "hb11", v: "hb", dosis: "Iniciar o completar esquema", anio: 11, revisar: true, nota: "Si no hubiera recibido el esquema completo, deberá completarlo. En caso de tener que iniciar: 1ª dosis, 2ª dosis al mes de la primera y 3ª dosis a los seis meses de la primera." },
  { id: "tv11", v: "tv", dosis: "Iniciar o completar esquema", anio: 11, revisar: true, nota: "Si no hubiera recibido dos dosis de triple viral o una dosis de triple viral + 1 dosis de doble viral, después del año de vida." },
  { id: "fha15", v: "fha", dosis: "Única dosis", anio: 15, riesgo: true, nota: "Residentes y/o trabajadores con riesgo ocupacional en zona de riesgo que no hayan recibido anteriormente la vacuna." }
];

const pad = (n) => String(n).padStart(2, "0");
const iso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const sumarDias = (nac, n) => { const d = new Date(nac + "T12:00"); d.setDate(d.getDate() + n); return iso(d); };
const sumarMeses = (nac, m) => { const d = new Date(nac + "T12:00"); d.setMonth(d.getMonth() + m); return iso(d); };

// Fecha desde la que toca cada dosis para un chico
export function desde(d, nac) {
  if (d.anio != null) return `${Number(nac.slice(0, 4)) + d.anio}-01-01`;
  return sumarMeses(nac, d.meses);
}
export const edadLabel = (d) => d.anio != null ? `${d.anio} años` : d.meses === 0 ? "Al nacer" : d.hasta ? `${d.meses} a ${d.hasta} meses` : `${d.meses} meses`;

// Calendario del chico: cada dosis con su estado.
// estado: «tiene» (la familia la marcó), «toca» (ya le corresponde), «proxima» (más adelante),
// «paso» (ya pasó la edad límite que fija el calendario, o la temporada de antigripal de un año anterior)
export function calendarioDe(hijo, hoy = iso(new Date())) {
  const nac = hijo?.nacimiento;
  if (!nac) return [];
  const marcadas = hijo.vacunas || {};
  return DOSIS.filter((d) => (!d.si || d.si(nac)) && (!d.riesgo || hijo.zonaRiesgo)).flatMap((d) => {
    if (d.anual) {
      // Una fila por cada temporada en la que tiene entre 6 y 24 meses
      const ini = sumarMeses(nac, d.meses), fin = sumarMeses(nac, d.hasta);
      const anios = []; for (let a = Number(ini.slice(0, 4)); a <= Number(fin.slice(0, 4)); a++) anios.push(a);
      return anios.map((a) => {
        const id = `${d.id}-${a}`, f = a === Number(ini.slice(0, 4)) ? ini : `${a}-01-01`;
        return { ...d, id, dosis: `${d.dosis} ${a}`, desde: f, estado: marcadas[id] ? "tiene" : a < Number(hoy.slice(0, 4)) ? "paso" : f <= hoy ? "toca" : "proxima", aplicada: marcadas[id] };
      });
    }
    const f = desde(d, nac);
    const limite = d.limite ? sumarDias(nac, Math.floor(d.limite * 30.44)) : null;
    return [{ ...d, desde: f, estado: marcadas[d.id] ? "tiene" : limite && hoy > limite ? "paso" : f <= hoy ? "toca" : "proxima", aplicada: marcadas[d.id] }];
  }).sort((a, b) => a.desde.localeCompare(b.desde));
}

// Archivo de calendario (.ics) con las próximas vacunas, para que el teléfono avise
export function icsVacunas(hijos) {
  const hoy = iso(new Date());
  const ev = hijos.flatMap((h) => calendarioDe(h).filter((d) => d.estado === "proxima").map((d) => [
    "BEGIN:VEVENT", `UID:vac-${h.id}-${d.id}@saludargentina.com.ar`, `DTSTAMP:${hoy.replace(/-/g, "")}T000000`,
    `DTSTART;VALUE=DATE:${d.desde.replace(/-/g, "")}`, `SUMMARY:Vacuna de ${h.nombre}: ${VACUNAS[d.v].nombre} (${d.dosis})`,
    "BEGIN:VALARM", "ACTION:DISPLAY", `DESCRIPTION:Vacuna de ${h.nombre}`, "TRIGGER:PT9H", "END:VALARM", "END:VEVENT"
  ].join("\r\n")));
  return ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Salud Argentina//Vacunas//ES", ...ev, "END:VCALENDAR"].join("\r\n");
}
