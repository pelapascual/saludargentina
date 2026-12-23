// Sección Infantil: qué lugares y profesionales atienden chicos, y cuáles son maternidades.
// Se decide con lo que ya está cargado (especialidad, rubro, servicios marcados por el dueño, nombre).
const norm = (t) => (t || "").toString().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
const textoDe = (e) => norm([e.name, e.category, e.subtipo, ...(e.tags || []), ...(e.especialidades || []), ...(e.expertoEn || []), ...(e.servicios || [])].join(" "));

// Servicios que el dueño de una ficha puede marcar (se suman a la lista de Servicios de Mi ficha)
export const SERVICIOS_INFANTIL = ["Maternidad", "Neonatología", "Guardia pediátrica", "Atiende chicos"];

const RE_CHICOS = /pediatr|neonat|infant|ninos|nino sano|adolesc|puericult|odontopediatr|guardia pediatrica|atiende chicos|maternidad|materno|hospital de ninos/;
const RE_MATERNIDAD = /maternidad|neonatolog/;

export const esMaternidad = (e) => !!e && e.type !== "profesional" && (e.subtipo === "maternidad" || RE_MATERNIDAD.test(textoDe(e)));
// Embarazo y parto: maternidades y lugares o profesionales de ginecología y obstetricia
const RE_EMBARAZO = /ginecolog|ginecomam|gineco-|obstetr|partera/;
export const esChicosOMaternidad = (e) => esInfantil(e) || esMaternidad(e) || (!!e && RE_EMBARAZO.test(textoDe(e)));
// Vacunatorios entran porque vacunan a chicos (Calendario Nacional)
export const esInfantil = (e) => !!e && (RE_CHICOS.test(textoDe(e)) || e.subtipo === "vacunatorio" || /vacun/.test(norm(`${e.name} ${e.category}`)));
