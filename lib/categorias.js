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
    "Medicina": ["Clínica médica", "Pediatría", "Neonatología", "Cardiología", "Dermatología", "Ginecología y obstetricia", "Traumatología", "Oftalmología", "Otorrinolaringología", "Neurología", "Gastroenterología", "Endocrinología", "Nefrología", "Neumonología", "Reumatología", "Oncología", "Hematología", "Infectología", "Urología", "Geriatría", "Medicina del deporte", "Medicina familiar", "Medicina interna", "Alergia e inmunología", "Diabetología", "Medicina nuclear", "Radiología", "Anestesiología", "Cirugía general", "Cirugía plástica", "Cirugía cardiovascular", "Neurocirugía", "Cirugía pediátrica", "Medicina del trabajo", "Medicina estética", "Medicina legal", "Psiquiatría infantil"],
    "Odontología": ["Odontología general", "Ortodoncia", "Endodoncia", "Implantología", "Periodoncia", "Odontopediatría", "Cirugía bucal", "Prótesis dental", "Estética dental", "Odontología legal", "Radiología odontológica"],
    "Salud mental": ["Psicología", "Psicología infantojuvenil", "Psicopedagogía", "Psiquiatría", "Psicoanálisis", "Terapia de pareja", "Neuropsicología"],
    "Paramédicos": ["Kinesiología", "Kinesiología respiratoria", "Kinesiología deportiva", "Nutrición", "Fonoaudiología", "Terapia ocupacional", "Podología", "Acompañante terapéutico", "Estimulación temprana", "Musicoterapia", "Quiropraxia", "Osteopatía"],
    "Enfermería y obstetricia": ["Enfermería", "Obstetricia", "Partería", "Enfermería domiciliaria"],
    "Diagnóstico": ["Laboratorio clínico", "Ecografía", "Tomografía", "Resonancia magnética", "Electrocardiograma", "Radiografía", "Densitometría", "Análisis de sangre"],
    "Farmacia y bioquímica": ["Bioquímica", "Farmacéutico", "Farmacia clínica"],
    "Otros": ["Medicina tradicional", "Hipnoterapia", "Masajes terapéuticos"]
  }
};

export const listaCategorias = (tipo) => Object.keys(CATEGORIAS[tipo] || {});
export const listaSubcategorias = (tipo, cat) => (CATEGORIAS[tipo] || {})[cat] || [];
export function separarCategoria(valor) {
  const [cat = "", sub = ""] = String(valor || "").split(" / ");
  return { cat, sub };
}
export const unirCategoria = (cat, sub) => (sub ? `${cat} / ${sub}` : cat);
