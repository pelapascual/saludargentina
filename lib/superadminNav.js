// Menú del superadmin. Cada sección tiene su página: las que todavía no tienen
// pantalla propia se muestran con /panel/superadmin/[slug] (ver SECCIONES).
const B = "/panel/superadmin";

export const SUPERADMIN_GROUPS = [
  { label: "Inicio", href: B },
  { label: "Directorio", items: [
    ["Importar", `${B}/importar`], ["Editar datos", "/admin"], ["Profesionales", `${B}/profesionales`],
    ["Instituciones", `${B}/instituciones`], ["Comercios", `${B}/comercios`], ["Pedidos para administrar", `${B}/reclamos`], ["Moderación", `${B}/moderacion`],
    ["Reseñas", `${B}/resenas`], ["Destacados", `${B}/destacados`], ["Especialidades", `${B}/especialidades`]
  ] },
  { label: "Clientes y plata", items: [
    ["CRM", `${B}/crm`], ["Cobros", `${B}/cobros`], ["Planes y precios", `${B}/planes`], ["Facturación", `${B}/facturacion`]
  ] },
  { label: "El sitio", items: [
    ["Portada y textos", `${B}/portada`], ["SEO y Google", `${B}/seo`], ["Publicidad", `${B}/publicidad`], ["Zonas y mapa", `${B}/zonas`],
    ["Farmacias de turno", `${B}/farmacias`], ["Actualizar sitio", `${B}/actualizar`]
  ] },
  { label: "Avisos", items: [
    ["Notificaciones push", `${B}/publicidad#notificaciones`], ["Mensajes", `${B}/mensajes`]
  ] }
];

// Para PanelLayout: con grupos, el menú se dibuja horizontal.
export const SUPERADMIN_NAV = { groups: SUPERADMIN_GROUPS };

export const SECCIONES = {
  profesionales: { t: "Profesionales", d: "Todas las fichas de profesionales: verificar matrícula (SISA/REFEPS), editar CV, especialidades y dónde atienden.", edit: true },
  instituciones: { t: "Instituciones", d: "Clínicas, hospitales, salitas, consultorios y vacunatorios: datos, servicios, guardia y obras sociales.", edit: true },
  comercios: { t: "Comercios", d: "Farmacias, ópticas, ortopedias y demás comercios: ficha, plan, productos y stock.", edit: true },
  moderacion: { t: "Moderación", d: "Publicaciones del Market, fotos y cambios de fichas que esperan aprobación." },
  resenas: { t: "Reseñas", d: "Aprobar, ocultar o responder calificaciones de pacientes." },
  destacados: { t: "Destacados", d: "Elegir qué fichas y productos aparecen destacados en el inicio y en el mapa." },
  especialidades: { t: "Etiquetas de especialidades", d: "Lista de especialidades y etiquetas que se usan en las fichas y en el buscador." },
  crm: { t: "CRM", d: "Pacientes, profesionales, instituciones y comercios en una sola lista, con filtros por tipo, zona, plan, especialidad, obra social y última actividad." },
  cobros: { t: "Cobros", d: "Pagos recibidos, comprobantes por revisar y planes vencidos." },
  planes: { t: "Planes y precios", d: "Básico, Intermedio, Pro, Full y Tienda: qué incluye cada uno, precios y promociones." },
  facturacion: { t: "Facturación", d: "Facturas emitidas a cada negocio y descarga para el contador." },
  portada: { t: "Portada y textos", d: "Textos del inicio, banners y preguntas frecuentes." },
  zonas: { t: "Zonas y mapa", d: "Provincias y zonas habilitadas, y capas del mapa.", edit: true },
  farmacias: { t: "Farmacias de turno", d: "Calendario de farmacias de turno por zona.", edit: true, editLabel: "Editar farmacias de turno" },
  actualizar: { t: "Actualizar sitio", d: "Publicar en la web los cambios hechos en «Editar datos». Hoy se hace desde Editar datos → Configuración General, con un token de GitHub.", edit: true, editLabel: "Ir a publicar", now: true },
  mensajes: { t: "Mensajes", d: "Mensajes y consultas que llegan al equipo, y emails a usuarios." }
};
