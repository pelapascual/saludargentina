// Teléfonos argentinos para los links de llamar y de WhatsApp
const soloDigitos = (t) => String(t || "").replace(/\D/g, "");
// Sin código de país, sin el 0 adelante y sin el 15: «0261 15 555-0000» → «2615550000»
function nacional(t) {
  let d = soloDigitos(t).replace(/^00/, "");
  if (d.startsWith("54") && d.length >= 12) d = d.slice(2).replace(/^9/, "");
  d = d.replace(/^0/, "");
  const con15 = d.length === 12 && d.match(/^(11|[23]\d{2}|[23]\d{3})15(\d{6,8})$/);
  return con15 && (con15[1] + con15[2]).length === 10 ? con15[1] + con15[2] : d;
}
// Los números cortos (107, 0800…) se marcan tal cual
export function linkLlamar(t) {
  const d = soloDigitos(t);
  if (!d) return null;
  if (d.startsWith("54") && d.length >= 12) return `tel:+${d}`;
  return `tel:${d}`;
}
// Número para el botón de WhatsApp de una ficha. Un profesional tiene que aceptar mostrarlo; un negocio o lugar lo muestra salvo que lo apague (waOculto).
export function numeroWhatsapp(v) {
  if (v?.type === "profesional") return v.waPublico === true ? v.whatsapp : "";
  return v?.waOculto === true ? "" : v?.whatsapp || v?.phone;
}
export function linkWhatsapp(t, texto) {
  const n = nacional(t);
  if (!/^(11|2|3)\d+$/.test(n) || n.length !== 10) return null; // sin característica (o un 0800) no se puede armar el link
  return `https://wa.me/549${n}${texto ? `?text=${encodeURIComponent(texto)}` : ""}`;
}
