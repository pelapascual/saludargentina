// Menú del superadmin. Arriba solo lo que ya funciona; lo que todavía no tiene
// pantalla va en "Próximamente" (cerrado) y se muestra con /panel/superadmin/[slug].
const B = "/panel/superadmin";

export const SUPERADMIN_GROUPS = [
  { label: "Inicio", href: B },
  { label: "Fichas", items: [
    ["Profesionales", `${B}/profesionales`], ["Instituciones", `${B}/instituciones`],
    ["Comercios", `${B}/comercios`], ["Productos y servicios", `${B}/productos`], ["Destacados", `${B}/productos/?destacados=1`], ["Categorías", `${B}/categorias`], ["Importar", `${B}/importar`]
  ] },
  { label: "Para revisar", items: [
    ["Pedidos para administrar", `${B}/reclamos`]
  ] },
  { label: "El sitio", items: [
    ["SEO y Google", `${B}/seo`], ["Publicidad", `${B}/publicidad`], ["Pop-ups", `${B}/popups`], ["Notificaciones push", `${B}/notificaciones`]
  ] },
  { label: "Próximamente", soon: true, items: [
    ["Moderación", `${B}/moderacion`], ["Reseñas", `${B}/resenas`],
    ["CRM", `${B}/crm`], ["Cobros", `${B}/cobros`], ["Planes y precios", `${B}/planes`], ["Facturación", `${B}/facturacion`],
    ["Portada y textos", `${B}/portada`], ["Zonas y mapa", `${B}/zonas`], ["Farmacias de turno", `${B}/farmacias`], ["Mensajes", `${B}/mensajes`]
  ] }
];

// Para PanelLayout: con grupos, el menú se dibuja como barra lateral.
export const SUPERADMIN_NAV = { groups: SUPERADMIN_GROUPS };

export const SECCIONES = {
  moderacion: { t: "Moderación", d: "Publicaciones del Market, fotos y cambios de fichas que esperan aprobación." },
  resenas: { t: "Reseñas", d: "Aprobar, ocultar o responder calificaciones de pacientes." },
  destacados: { t: "Destacados", d: "Los productos y servicios destacados se eligen con la ★ en Fichas → Productos y servicios.", edit: true, editLabel: "Ver destacados", editHref: "/panel/superadmin/productos/?destacados=1" },
  especialidades: { t: "Especialidades", d: "Las especialidades se crean e importan en Fichas → Categorías.", edit: true, editLabel: "Ir a Categorías", editHref: "/panel/superadmin/categorias/" },
  crm: { t: "CRM", d: "Pacientes, profesionales, instituciones y comercios en una sola lista, con filtros por tipo, zona, plan, especialidad, obra social y última actividad." },
  cobros: { t: "Cobros", d: "Pagos recibidos, comprobantes por revisar y planes vencidos." },
  planes: { t: "Planes y precios", d: "Básico, Intermedio, Pro, Full y Tienda: qué incluye cada uno, precios y promociones." },
  facturacion: { t: "Facturación", d: "Facturas emitidas a cada negocio y descarga para el contador." },
  portada: { t: "Portada y textos", d: "Textos del inicio, banners y preguntas frecuentes." },
  zonas: { t: "Zonas y mapa", d: "Provincias y zonas habilitadas, y capas del mapa.", edit: true },
  farmacias: { t: "Farmacias de turno", d: "Calendario de farmacias de turno por zona. Las farmacias se cargan y editan en Fichas → Comercios.", edit: true, editLabel: "Ir a farmacias", editHref: "/panel/superadmin/comercios/" },
  actualizar: { t: "Actualizar sitio", d: "Los datos que cargás en el superadmin se ven en el sitio al instante. Los cambios de diseño y funciones se publican solos cada vez que se aprueba un cambio.", now: true },
  mensajes: { t: "Mensajes", d: "Mensajes y consultas que llegan al equipo, y emails a usuarios." }
};
