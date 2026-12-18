// Dónde verificar una matrícula. Solo links confirmados.
// Registro nacional (REFEPS, dentro del sistema SISA del Ministerio de Salud de la Nación).
export const REFEPS_URL = "https://sisa.msal.gov.ar/sisa/";

// Colegios y consejos provinciales por profesión: pendiente de confirmar cada URL oficial antes de agregarla.
const PROVINCIALES = {
  // "Mendoza|Médico/a": "https://...",
};

export function linkMatricula(profesion, provincia) {
  return PROVINCIALES[`${provincia}|${profesion}`] || REFEPS_URL;
}
