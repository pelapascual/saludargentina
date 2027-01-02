// Categorías y subcategorías para productos, servicios y profesionales.
// Se guardan como "Categoría / Subcategoría" en el campo de categoría (así siguen funcionando los filtros).
export const CATEGORIAS = {
  producto: {
    "Medicamentos": ["Venta libre", "Con receta", "Analgésicos", "Antibióticos", "Antialérgicos", "Antigripales", "Digestivos", "Antiinflamatorios", "Cardiovasculares", "Diabetes", "Dermatológicos", "Oftalmológicos", "Respiratorios", "Psicofármacos", "Anticonceptivos", "Homeopatía", "Fitoterapia", "Vitaminas"],
    "Nutrición y suplementos": ["Suplementos", "Vitaminas y minerales", "Proteínas", "Omega 3", "Probióticos", "Dietéticos", "Sin TACC", "Sin azúcar", "Nutrición enteral", "Fórmulas especiales"],
    "Higiene y cuidado": ["Higiene personal", "Higiene bucal", "Cuidado del cabello", "Cuidado de la piel", "Protección solar", "Desodorantes", "Afeitado y depilación", "Higiene íntima", "Repelentes"],
    "Dermocosmética": ["Rostro", "Cuerpo", "Antiage", "Acné", "Pieles sensibles", "Maquillaje", "Fragancias"],
    "Bebés y niños": ["Pañales", "Toallitas", "Alimentación", "Leches de fórmula", "Mamaderas y chupetes", "Higiene", "Cuidado de la piel", "Lactancia"],
    "Mamá y embarazo": ["Lactancia", "Extractores de leche", "Fajas posparto", "Vitaminas prenatales", "Tests de embarazo"],
    "Adultos mayores": ["Pañales para adultos", "Apósitos", "Cuidado de la piel", "Protectores de cama", "Ayudas para el baño", "Pastilleros"],
    "Ortopedia y movilidad": ["Andadores", "Bastones", "Muletas", "Sillas de ruedas", "Scooters", "Fajas y corsés", "Plantillas", "Rodilleras", "Tobilleras", "Muñequeras", "Cuellos ortopédicos", "Medias de compresión", "Camas ortopédicas", "Colchones antiescaras", "Almohadas"],
    "Rehabilitación y kinesiología": ["Electroestimuladores", "Bandas elásticas", "Pelotas y discos", "Frío y calor", "Cintas kinesiológicas", "Masajeadores"],
    "Aparatos de control": ["Tensiómetros", "Glucómetros", "Tiras reactivas", "Termómetros", "Oxímetros", "Balanzas", "Nebulizadores", "Monitores cardíacos"],
    "Respiratorio": ["Nebulizadores", "Concentradores de oxígeno", "Tubos de oxígeno", "CPAP", "Máscaras y cánulas", "Aerocámaras"],
    "Diabetes": ["Glucómetros", "Tiras reactivas", "Lancetas", "Agujas y jeringas", "Sensores", "Endulzantes"],
    "Insumos médicos": ["Descartables", "Guantes", "Barbijos", "Jeringas y agujas", "Curaciones", "Gasas y vendas", "Apósitos", "Antisépticos", "Sondas y bolsas", "Equipamiento", "Instrumental"],
    "Primeros auxilios": ["Botiquines", "Curitas", "Vendas", "Antisépticos", "Inmovilizadores"],
    "Óptica": ["Anteojos recetados", "Anteojos de sol", "Lentes de contacto", "Líquidos para lentes", "Accesorios"],
    "Audición": ["Audífonos", "Pilas", "Protectores auditivos", "Accesorios"],
    "Salud sexual": ["Preservativos", "Lubricantes", "Tests"],
    "Equipamiento para consultorio": ["Camillas", "Instrumental", "Esterilización", "Mobiliario", "Diagnóstico", "Descartables"],
    "Odontología (productos)": ["Cepillos", "Hilo dental", "Enjuagues", "Ortodoncia", "Prótesis"]
  },
  servicio: {
    "Consulta y atención": ["Consulta presencial", "Teleconsulta", "Consulta a domicilio", "Control niño sano", "Chequeo general", "Certificado de aptitud", "Segunda opinión"],
    "Odontología": ["Consulta", "Limpieza", "Arreglos", "Endodoncia", "Ortodoncia", "Implantes", "Prótesis", "Blanqueamiento", "Odontopediatría", "Urgencias"],
    "Kinesiología y rehabilitación": ["Rehabilitación", "Kinesiología a domicilio", "Masoterapia", "Respiratoria", "Deportiva", "Neurológica", "Piso pélvico", "RPG", "Hidroterapia"],
    "Nutrición": ["Plan alimentario", "Control", "Descenso de peso", "Nutrición deportiva", "Diabetes", "Celiaquía"],
    "Psicología y salud mental": ["Sesión individual", "Terapia de pareja", "Terapia familiar", "Infantojuvenil", "Psicopedagogía", "Psiquiatría", "Grupos terapéuticos", "Online"],
    "Estudios y diagnóstico": ["Laboratorio", "Extracción a domicilio", "Ecografía", "Radiografía", "Tomografía", "Resonancia", "Mamografía", "Densitometría", "Electrocardiograma", "Ergometría", "Holter", "Doppler", "Espirometría", "Audiometría"],
    "Vacunación": ["Vacunas adultos", "Vacunas niños", "Vacunas para viajes", "Antigripal", "Vacunación a domicilio"],
    "Enfermería": ["Inyectables", "Control de presión", "Curaciones", "Enfermería a domicilio", "Colocación de sueros", "Cuidado de pacientes"],
    "Cuidados y acompañamiento": ["Acompañante terapéutico", "Cuidador de adultos mayores", "Internación domiciliaria", "Cuidados paliativos"],
    "Estética y bienestar": ["Dermatología estética", "Depilación", "Tratamientos faciales", "Masajes", "Podología", "Cosmetología"],
    "Fonoaudiología": ["Evaluación", "Tratamiento del lenguaje", "Audiología", "Deglución"],
    "Terapia ocupacional": ["Niños", "Adultos", "Adultos mayores"],
    "Óptica": ["Examen visual", "Adaptación de lentes", "Reparaciones"],
    "Cirugías y procedimientos": ["Cirugía ambulatoria", "Cirugía programada", "Endoscopía", "Biopsias"],
    "Emergencias y traslados": ["Ambulancia", "Traslado programado", "Emergencia a domicilio", "Área protegida"],
    "Salud ocupacional": ["Exámenes preocupacionales", "Medicina laboral", "ART", "Capacitaciones"],
    "Veterinaria": ["Consulta", "Vacunación", "Cirugía", "Guardia"]
  },
  centro: {
    "Centro médico": ["Odontología", "Kinesiología", "Pediatría", "Clínica médica", "Múltiple"],
    "Clínica o sanatorio": ["Clínica médica", "Cirugía", "Maternidad", "Internación"],
    "Hospital": ["General", "Especializado"],
    "Salita o CAPS": ["Atención primaria", "Vacunación"],
    "Vacunatorio": ["Vacunación"],
    "Geriátrico o residencia": ["Residencia de adultos mayores", "Hogar de día", "Cuidados permanentes", "Rehabilitación"],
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
// Categoría con la que se filtra y se agrupa un producto. Higiene va en una sola: junta «Higiene» (nombre viejo),
// «Higiene y cuidado / Higiene personal», «Higiene y cuidado / Higiene íntima», etc.
export function categoriaFiltro(valor) {
  const { cat } = separarCategoria(valor);
  return cat === "Higiene" || cat === "Higiene y cuidado" ? "Higiene y cuidado" : valor || "";
}
// En el Market se ven todas las categorías: los nombres viejos o casi iguales van con la que corresponde, para que no se repitan
const EN_MARKET = {
  "Cuidado": "Adultos mayores", "Bebés": "Bebés y niños", "Pediatría": "Bebés y niños", "Botiquín": "Primeros auxilios", "Insumos": "Insumos médicos",
  "Aparatos": "Aparatos de control", "Monitoreo": "Aparatos de control", "Diagnóstico": "Aparatos de control",
  "Ortopedia": "Ortopedia y movilidad", "Movilidad": "Ortopedia y movilidad", "Inmovilizadores": "Ortopedia y movilidad", "Fajas": "Ortopedia y movilidad",
  "Plantillas": "Ortopedia y movilidad", "Alquiler": "Ortopedia y movilidad",
  "Suplementos": "Nutrición y suplementos", "Nutrición": "Nutrición y suplementos", "Odontología (productos)": "Odontología",
  "Kinesiología": "Rehabilitación y kinesiología", "Kinesiología y rehabilitación": "Rehabilitación y kinesiología", "Psicología": "Psicología y salud mental",
};
export function categoriaMarket(valor) {
  const { cat, sub } = separarCategoria(categoriaFiltro(valor));
  return unirCategoria(EN_MARKET[cat] || cat, sub);
}
// «Adultos mayores» incluye también «Adultos mayores / Apósitos»
export const enCategoria = (valor, elegida) => { const c = categoriaMarket(valor); return c === elegida || c.startsWith(`${elegida} / `); };
export const unirCategoria = (cat, sub) => (sub ? `${cat} / ${sub}` : cat);

// Categoría que sugiere el nombre: «Anteojos de sol Ray-Ban» → «Óptica / Anteojos de sol». Si no se sabe, "".
const raices = (t) => String(t || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").split(/[^a-z0-9]+/).filter((x) => x.length > 2 && !["para", "con", "sin", "las", "los", "del"].includes(x)).map((x) => x.replace(/(es|s)$/, ""));
export function sugerirCategoria(tipo, nombre) {
  const n = new Set(raices(nombre)); let mejor = "", largo = 0;
  if (!n.size) return "";
  for (const c of listaCategorias(tipo)) for (const s of listaSubcategorias(tipo, c)) {
    const r = raices(s), l = r.join("").length;
    if (r.length && l > largo && r.every((x) => n.has(x))) { mejor = unirCategoria(c, s); largo = l; }
  }
  return mejor || (tipo === "producto" && ["anteojo", "lente", "lent", "armazon", "gafa"].some((x) => n.has(x)) ? "Óptica" : "");
}
