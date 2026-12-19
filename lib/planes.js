// Qué puede cargar cada plan en su ficha (lo mismo que public/api/planes.php).
// Textos, ubicación, horarios, servicios y obras sociales: todos los planes.
export const PLANES = {
  "Básico": { fotos: 1, productos: 0 },
  "Intermedio": { fotos: 5, productos: 5 },
  "Pro": { fotos: 10, productos: 10 },
  "Full": { fotos: 20, productos: 50 },
  "Tienda": { fotos: 30, productos: Infinity }
};
export const limites = (plan) => PLANES[plan] || PLANES["Básico"];
