import { soloOnline } from "./venta";

// Un lugar que está dentro de otro (un local en un centro comercial, un consultorio en una clínica). Se guarda en la ficha como
//   dentro: { id, nombre, detalle }   id: ficha del lugar (null si no está en la guía) · detalle: «Local 24, planta baja»
// Un profesional lo dice en cada lugar donde atiende: sedes[].lugarId y sedes[].piso
const norm = (t) => String(t || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, " ").trim();
const porNombre = (a, b) => a.name.localeCompare(b.name);

// Dónde está, con el nombre actual del lugar si tiene ficha. null si no está dentro de otro.
export function dentroDe(item, fichas = []) {
  const d = item?.dentro;
  if (!d?.nombre || item.type === "profesional" || soloOnline(item)) return null;
  const lugar = (d.id && fichas.find((x) => x.id === d.id)) || null;
  return { nombre: lugar?.name || d.nombre, detalle: d.detalle || "", lugar };
}
export const textoDentro = (d) => (d ? [d.nombre, d.detalle].filter(Boolean).join(", ") : "");

// Las fichas que están adentro de este lugar (los profesionales van aparte, en «Profesionales que atienden acá»)
export const adentroDe = (item, fichas = []) => fichas.filter((x) => x.dentro?.id === item.id && x.type !== "profesional" && !soloOnline(x)).sort(porNombre);

// Lugares que se pueden elegir para una ficha: ni ella misma ni los que están adentro de ella
export const lugaresPara = (ficha, fichas = []) => fichas.filter((x) => x.type !== "profesional" && x.id !== ficha?.id && !(ficha?.id && x.dentro?.id === ficha.id) && !soloOnline(x) && !!x.demo === !!ficha?.demo);

// Primero los centros comerciales: es lo que más se busca acá
export function buscarLugares(q, lugares) {
  const ps = norm(q).split(" ").filter(Boolean);
  if (ps.join("").length < 3) return [];
  return lugares.map((x) => {
    const nombre = norm(x.name), todo = `${nombre} ${norm(x.address)} ${norm(x.zone)}`;
    return ps.every((p) => todo.includes(p)) ? [x, (x.subtipo === "shopping" ? 4 : 0) + (ps.every((p) => nombre.includes(p)) ? 2 : 0) + (nombre.startsWith(ps[0]) ? 1 : 0)] : null;
  }).filter(Boolean).sort((a, b) => b[1] - a[1] || porNombre(a[0], b[0])).slice(0, 6).map(([x]) => x);
}

// Un punto aproximado no se copia: quedaría como si fuera exacto
const puntoDe = (l) => (l?.lat && l?.lng && !l.ubicacionAprox ? { lat: l.lat, lng: l.lng } : {});
// Dirección, zona y punto del lugar para copiar en la ficha
export function ubicacionDe(lugar) {
  return { ...(lugar.address ? { address: lugar.address } : {}), ...(lugar.zone ? { zone: lugar.zone } : {}), ...(lugar.provincia ? { provincia: lugar.provincia } : {}), ...puntoDe(lugar) };
}
// Al elegir un lugar: si la ficha todavía no tiene dirección ni punto, toma los del lugar. Lo que ya estaba no se pisa.
export function completarUbicacion(f, lugar) {
  const u = ubicacionDe(lugar), n = {};
  if (!f.address && !f.lat) return u;
  if (!f.zone && u.zone) n.zone = u.zone;
  return n;
}
export const mismaUbicacion = (f, lugar) => Object.entries(ubicacionDe(lugar)).every(([k, v]) => (k === "lat" || k === "lng" ? Math.abs(Number(f[k]) - v) < 1e-5 : k === "provincia" || norm(f[k]) === norm(v)));

// En un profesional nuevo, el lugar pasa a ser donde atiende
export const comoSede = ({ id, nombre, detalle }, direccion = "") => ({
  sedes: [{ lugarId: id || null, nombre, direccion, telefono: "", piso: detalle || "", horarios: {}, mismasObras: true, obras: [] }],
  lugares: id ? [id] : [],
});
