// Quién responde por el sitio. Sale en /privacidad/ y /terminos/. Mientras falte un dato, las páginas avisan que son un borrador.
export const RESPONSABLE = {
  nombre: "Pablo Pascual", // persona o empresa titular del sitio
  domicilio: "", // la ley 25.326 (art. 6) pide informarlo
  mail: ""       // donde se reciben los pedidos sobre datos personales
};
export const ACTUALIZADO = "28 de diciembre de 2026";
export const COMPLETO = Object.values(RESPONSABLE).every(Boolean);
