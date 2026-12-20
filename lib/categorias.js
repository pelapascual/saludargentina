// Categorías y subcategorías para productos, servicios y profesionales.
// Se guardan como "Categoría / Subcategoría" en el campo de categoría (así siguen funcionando los filtros).
export const CATEGORIAS = {
  producto: {
    "Medicamentos": ["Venta libre", "Con receta", "Analgésicos", "Antibióticos", "Vitaminas"],
    "Ortopedia y movilidad": ["Andadores", "Muletas", "Sillas de ruedas", "Fajas y corsés", "Plantillas", "Rodilleras"],
    "Óptica": ["Anteojos", "Lentes de contacto", "Accesorios"],
    "Insumos médicos": ["Descartables", "Curaciones", "Equipamiento"],
    "Higiene y cuidado": ["Higiene personal", "Cuidado de la piel", "Protección solar"],
    "Bebés y niños": ["Pañales", "Alimentación", "Higiene"],
    "Nutrición y suplementos": ["Suplementos", "Dietéticos", "Sin TACC"]
  },
  servicio: {
    "Consulta y atención": ["Consulta presencial", "Teleconsulta", "Control niño sano"],
    "Odontología": ["Limpieza", "Ortodoncia", "Implantes", "Urgencias"],
    "Kinesiología": ["Rehabilitación", "Masoterapia", "Respiratoria"],
    "Nutrición": ["Plan alimentario", "Control"],
    "Psicología": ["Sesión individual", "Terapia de pareja", "Infantojuvenil"],
    "Estudios y diagnóstico": ["Laboratorio", "Ecografía", "Radiografía", "Electrocardiograma"],
    "Vacunación": ["Vacunas adultos", "Vacunas niños"],
    "Óptica": ["Examen visual", "Adaptación de lentes"]
  },
  centro: {
    "Centro médico": ["Odontología", "Kinesiología", "Pediatría", "Clínica médica", "Múltiple"],
    "Clínica o sanatorio": ["Clínica médica", "Cirugía", "Maternidad", "Internación"],
    "Hospital": ["General", "Especializado"],
    "Salita o CAPS": ["Atención primaria", "Vacunación"],
    "Vacunatorio": ["Vacunación"],
    "Laboratorio": ["Análisis clínicos", "Imágenes"],
    "Consultorio": ["Individual", "Compartido"]
  },
  comerciante: {
    "Farmacia": ["Farmacia general", "Dermocosmética", "Homeopatía", "Con turno"],
    "Óptica": ["Anteojos", "Lentes de contacto"],
    "Ortopedia": ["Movilidad", "Ortesis"],
    "Insumos médicos": ["Descartables", "Equipamiento"],
    "Otro comercio o servicio": ["General"]
  },
  profesional: {
    "Clínica y medicina general": ["Clínica médica", "Medicina familiar", "Medicina general", "Medicina interna", "Geriatría", "Medicina del deporte", "Medicina del trabajo", "Medicina legal"],
    "Pediatría": ["Pediatría", "Neonatología", "Adolescencia", "Puericultura", "Vacunación infantil", "Cirugía pediátrica", "Psiquiatría infantil"],
    "Cardiología y vascular": ["Cardiología", "Cardiología infantil", "Hemodinamia", "Cirugía cardiovascular", "Angiología", "Cirugía vascular"],
    "Ginecología y obstetricia": ["Ginecología", "Obstetricia", "Ginecología oncológica", "Ecografía obstétrica", "Mastología", "Fertilidad", "Climaterio"],
    "Dermatología y estética": ["Dermatología", "Dermatología estética", "Medicina estética", "Dermatología oncológica", "Cirugía plástica", "Cirugía estética"],
    "Traumatología y ortopedia": ["Traumatología", "Traumatología deportiva", "Ortopedia", "Cirugía de mano", "Cirugía de columna", "Cirugía de hombro", "Cirugía de rodilla", "Cirugía de cadera", "Ortopedia infantil"],
    "Neurología y neurocirugía": ["Neurología", "Neurología infantil", "Neurocirugía", "Neurofisiología", "Cefaleas", "Epilepsia"],
    "Ojos": ["Oftalmología", "Oftalmología pediátrica", "Retina", "Glaucoma", "Córnea", "Estrabismo", "Optometría"],
    "Oídos, nariz y garganta": ["Otorrinolaringología", "Audiología", "Otología", "Rinología", "Foniatría"],
    "Digestivo": ["Gastroenterología", "Gastroenterología pediátrica", "Coloproctología", "Cirugía digestiva", "Hepatología", "Endoscopía digestiva"],
    "Respiratorio": ["Neumonología", "Neumonología infantil", "Alergia respiratoria", "Cirugía torácica", "Medicina del sueño"],
    "Endocrinología y metabolismo": ["Endocrinología", "Diabetología", "Endocrinología infantil", "Obesidad", "Metabolismo óseo"],
    "Riñón y urología": ["Nefrología", "Nefrología infantil", "Urología", "Andrología", "Urología pediátrica", "Urología femenina"],
    "Sangre, inmunidad y alergias": ["Hematología", "Hemoterapia", "Inmunología", "Alergia e inmunología", "Reumatología"],
    "Infecciones y oncología": ["Infectología", "Infectología pediátrica", "Oncología clínica", "Oncología radiante", "Cuidados paliativos"],
    "Diagnóstico por imágenes": ["Radiología", "Ecografía", "Tomografía", "Resonancia magnética", "Medicina nuclear", "Densitometría", "Mamografía"],
    "Anestesia y cirugía general": ["Anestesiología", "Cirugía general", "Cirugía infantil", "Cirugía de tórax", "Cirugía bariátrica", "Cirugía de mama", "Cirugía de tiroides", "Cirugía de vesícula"],
    "Salud mental": ["Psicología", "Psicología clínica", "Psicología infantojuvenil", "Psicología del deporte", "Psicopedagogía", "Psiquiatría", "Psiquiatría infantojuvenil", "Psicoanálisis", "Terapia de pareja", "Terapia familiar", "Neuropsicología", "Adicciones"],
    "Odontología": ["Odontología general", "Ortodoncia", "Endodoncia", "Implantología", "Periodoncia", "Odontopediatría", "Cirugía bucal", "Prótesis dental", "Estética dental", "Odontología legal", "Radiología odontológica", "Blanqueamiento dental", "Odontología geriátrica"],
    "Kinesiología y rehabilitación": ["Kinesiología", "Kinesiología respiratoria", "Kinesiología deportiva", "Kinesiología neurológica", "Kinesiología pediátrica", "Rehabilitación", "Fisiatría", "Drenaje linfático"],
    "Nutrición": ["Nutrición", "Nutrición clínica", "Nutrición deportiva", "Nutrición infantil", "Nutrición embarazo"],
    "Otros paramédicos": ["Fonoaudiología", "Terapia ocupacional", "Podología", "Acompañante terapéutico", "Estimulación temprana", "Musicoterapia", "Quiropraxia", "Osteopatía", "Masoterapia", "Psicomotricidad", "Enfermería", "Enfermería domiciliaria", "Obstetricia", "Partería"],
    "Bioquímica y farmacia": ["Bioquímica", "Farmacéutico", "Farmacia clínica", "Laboratorio clínico", "Análisis de sangre", "Genética", "Citología"],
    "Medicina complementaria": ["Medicina tradicional", "Homeopatía", "Acupuntura", "Hipnoterapia", "Medicina china", "Medicina ayurvédica"]
  }
};

// Las que se suman desde el superadmin (tabla categorias) se agregan a las de acá.
let EXTRA = [];
const KEY_EXTRA = "salud_argentina_categorias_v1";
const uniq = (a) => [...new Set(a)];
export const listaCategorias = (tipo) => uniq([...Object.keys(CATEGORIAS[tipo] || {}), ...EXTRA.filter((r) => r.tipo === tipo).map((r) => r.cat)]);
export const listaSubcategorias = (tipo, cat) => uniq([...((CATEGORIAS[tipo] || {})[cat] || []), ...EXTRA.filter((r) => r.tipo === tipo && r.cat === cat && r.sub).map((r) => r.sub)]);
export const esDelSitio = (tipo, cat, sub) => (sub ? ((CATEGORIAS[tipo] || {})[cat] || []).includes(sub) : cat in (CATEGORIAS[tipo] || {}));

// Trae las categorías de la base una vez por visita (y usa la copia guardada mientras tanto).
let cargando = null;
export function cargarCategorias(forzar = false) {
  if (typeof window === "undefined") return Promise.resolve(EXTRA);
  if (!EXTRA.length) { try { EXTRA = JSON.parse(localStorage.getItem(KEY_EXTRA) || "[]"); } catch {} }
  if (cargando && !forzar) return cargando;
  cargando = fetch("/api/?r=categorias").then((r) => r.json()).then((d) => {
    if (d.ok) { EXTRA = d.categorias || []; localStorage.setItem(KEY_EXTRA, JSON.stringify(EXTRA)); window.dispatchEvent(new Event("salud:categorias")); }
    return EXTRA;
  }).catch(() => EXTRA);
  return cargando;
}
export function separarCategoria(valor) {
  const [cat = "", sub = ""] = String(valor || "").split(" / ");
  return { cat, sub };
}
export const unirCategoria = (cat, sub) => (sub ? `${cat} / ${sub}` : cat);
