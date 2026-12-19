// Módulo de publicidad: estructura de datos (maqueta).
// Cuando haya base de datos, cada lista de abajo es una tabla.
//
// espacios      { id, nombre, ubicacion, formato, medidas, precioMes, cupos }
// campanias     { id, anunciante, anuncianteTipo (profesional|institucion|comercio|marca),
//                 espacioId, imagen, titulo, link, desde, hasta,
//                 segmento: { rubros[], zonas[], provincias[] },
//                 estado (borrador|revision|activa|pausada|terminada),
//                 impresiones, clics, cobrado }
// notificaciones{ id, titulo, texto, link, segmento: { roles[], zonas[], rubros[] },
//                 programada (fecha/hora o null = ahora), estado (borrador|programada|enviada),
//                 enviadas, abiertas }

export const ESPACIOS = [
  { id: "home-top", nombre: "Portada, banner principal", ubicacion: "Inicio, debajo del buscador", formato: "Banner ancho", medidas: "1200×300", ancho: 1200, alto: 300, precioMes: 60000, cupos: 3 },
  { id: "mapa-pin", nombre: "Pin destacado en el mapa", ubicacion: "Mapa, pin grande con logo", formato: "Pin + tarjeta", medidas: "Logo 200×200", precioMes: 25000, cupos: 20 },
  { id: "busqueda-top", nombre: "Primero en resultados", ubicacion: "Búsqueda de profesionales y comercios", formato: "Tarjeta patrocinada", medidas: "Usa la ficha", precioMes: 30000, cupos: 3 },
  { id: "ficha-lateral", nombre: "Lateral de fichas", ubicacion: "Fichas del mismo rubro y zona", formato: "Banner cuadrado", medidas: "600×600", ancho: 600, alto: 600, precioMes: 15000, cupos: 5 },
  { id: "drsal", nombre: "Sugerido por Dr. Sal", ubicacion: "Respuestas del bot", formato: "Resultado patrocinado", medidas: "Usa la ficha", precioMes: 20000, cupos: 2 },
  { id: "mercado", nombre: "Market, vidriera", ubicacion: "Portada del Market", formato: "Banner cuadrado", medidas: "800×800", ancho: 800, alto: 800, precioMes: 20000, cupos: 6 }
];

export const CAMPANIAS = [
  { id: 1, anunciante: "Ortopedia Mendoza", anuncianteTipo: "comercio", espacioId: "home-top", titulo: "20% en botas walker", link: "/ficha/e5", desde: "2026-12-15", hasta: "2027-01-15", segmento: { rubros: ["Ortopedia"], zonas: ["Gran Mendoza"] }, estado: "activa", impresiones: 4820, clics: 131, cobrado: 60000 },
  { id: 2, anunciante: "Clínica de Cuyo", anuncianteTipo: "institucion", espacioId: "mapa-pin", titulo: "Guardia 24 hs", link: "/ficha/e3", desde: "2026-12-01", hasta: "2026-12-31", segmento: { rubros: ["Guardia"], zonas: ["Ciudad", "Godoy Cruz"] }, estado: "activa", impresiones: 9310, clics: 402, cobrado: 25000 },
  { id: 3, anunciante: "Dra. Laura Gómez", anuncianteTipo: "profesional", espacioId: "busqueda-top", titulo: "Pediatría, turnos esta semana", link: "/ficha/e1", desde: "2027-01-02", hasta: "2027-02-02", segmento: { rubros: ["Pediatría"], zonas: ["Luján"] }, estado: "revision", impresiones: 0, clics: 0, cobrado: 0 },
  { id: 4, anunciante: "Farmacia Chacras", anuncianteTipo: "comercio", espacioId: "drsal", titulo: "Envío a domicilio", link: "/ficha/f1", desde: "2026-11-01", hasta: "2026-11-30", segmento: { rubros: ["Farmacia"], zonas: ["Chacras"] }, estado: "terminada", impresiones: 2210, clics: 88, cobrado: 20000 }
];

export const NOTIFICACIONES = [
  { id: 1, titulo: "Farmacias de turno hoy", texto: "Mirá cuáles están abiertas cerca tuyo.", link: "/mapa", segmento: { roles: ["Pacientes"], zonas: ["Todas"] }, programada: "Todos los días 20:00", estado: "programada", enviadas: 0, abiertas: 0 },
  { id: 2, titulo: "Campaña de vacunación antigripal", texto: "Vacunatorios con turnos disponibles.", link: "/mapa", segmento: { roles: ["Pacientes"], zonas: ["Gran Mendoza"] }, programada: null, estado: "enviada", enviadas: 1840, abiertas: 512 }
];

export const RUBROS = ["Todos", "Médicos", "Odontología", "Pediatría", "Farmacia", "Guardia", "Ortopedia", "Laboratorio", "Vacunatorio"];
export const ZONAS = ["Todas", "Gran Mendoza", "Ciudad", "Godoy Cruz", "Luján", "Chacras", "Maipú", "Guaymallén"];
export const ROLES = ["Todos", "Pacientes", "Profesionales", "Instituciones", "Comercios"];
