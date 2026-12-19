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
    "Medicina": ["Clínica médica", "Pediatría", "Cardiología", "Dermatología", "Ginecología", "Traumatología", "Oftalmología"],
    "Odontología": ["Odontología general", "Ortodoncia", "Endodoncia", "Implantología"],
    "Salud mental": ["Psicología", "Psiquiatría"],
    "Paramédicos": ["Kinesiología", "Nutrición", "Fonoaudiología", "Terapia ocupacional"],
    "Enfermería y obstetricia": ["Enfermería", "Obstetricia"]
  }
};

export const listaCategorias = (tipo) => Object.keys(CATEGORIAS[tipo] || {});
export const listaSubcategorias = (tipo, cat) => (CATEGORIAS[tipo] || {})[cat] || [];
export function separarCategoria(valor) {
  const [cat = "", sub = ""] = String(valor || "").split(" / ");
  return { cat, sub };
}
export const unirCategoria = (cat, sub) => (sub ? `${cat} / ${sub}` : cat);
