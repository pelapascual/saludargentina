"use client";

import { useState } from "react";
import { localidadesDe } from "./zonas";

// Distancia en km entre dos puntos {lat, lng}
export const km = (a, b) => {
  if (!a || !b || b.lat == null || b.lng == null) return null;
  const R = 6371, t = Math.PI / 180, dLa = (b.lat - a.lat) * t, dLo = (b.lng - a.lng) * t;
  const x = Math.sin(dLa / 2) ** 2 + Math.cos(a.lat * t) * Math.cos(b.lat * t) * Math.sin(dLo / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(x));
};
export const kmTexto = (d) => (d == null ? "" : d < 1 ? `${Math.round(d * 1000)} m` : `${d.toFixed(1)} km`);
// Con ubicación aproximada (sin altura exacta) se dice «a unos»
export const distanciaTexto = (t, lugar, d) => t(lugar?.ubicacionAprox ? "a unos {k}" : "a {k}", { k: kmTexto(d) });
// «Desde $35.000» → 35000; «$40.000 a $60.000» → 40000. Sin precio (o en 0) → null
export const precioNum = (v) => {
  if (typeof v === "number") return v > 0 ? v : null;
  const m = String(v ?? "").match(/\d[\d.]*(,\d+)?/);
  if (!m) return null;
  const n = Number(/^\d+\.\d{1,2}$/.test(m[0]) ? m[0] : m[0].replace(/\./g, "").replace(",", "."));
  return n > 0 ? n : null;
};
export const precioDe = (x) => precioNum(x?.price ?? x?.precio);

// Pide la ubicación una vez; aviso = texto para mostrar mientras busca o si falla
export function useUbicacion() {
  const [yo, setYo] = useState(null);
  const [aviso, setAviso] = useState("");
  const pedir = (onFail) => {
    if (yo) return;
    if (typeof navigator === "undefined" || !navigator.geolocation) { setAviso("Tu navegador no comparte ubicación."); onFail?.(); return; }
    setAviso("Buscando tu ubicación…");
    navigator.geolocation.getCurrentPosition(
      (p) => { setYo({ lat: p.coords.latitude, lng: p.coords.longitude }); setAviso(""); },
      () => { setAviso("No pudimos ver tu ubicación. Podés elegir tu localidad de la lista, o revisar el permiso del navegador."); onFail?.(); },
      { timeout: 15000, maximumAge: 300000 }
    );
  };
  return { yo, aviso, pedir };
}

// Orden de un listado. «Más cerca» pide la ubicación; si no se puede, vuelve al orden de siempre.
export function useOrden() {
  const [orden, setOrden] = useState("relevancia");
  const { yo, aviso, pedir } = useUbicacion();
  const cambiarOrden = (v) => { setOrden(v); if (v === "cerca") pedir(() => setOrden((o) => (o === "cerca" ? "relevancia" : o))); };
  // Si ya dio permiso antes, el listado arranca por lo más cercano sin tocar nada
  const cercaSiYaPuede = () => navigator.permissions?.query({ name: "geolocation" }).then((p) => p.state === "granted" && cambiarOrden("cerca")).catch(() => {});
  return { orden, cambiarOrden, cercaSiYaPuede, yo, aviso };
}

// Qué tan nuevo es un producto: los números de alta van creciendo. Los de ejemplo no cuentan.
export const publicado = (p) => (p.demo ? null : Number(p.id) || null);

// Ordena una lista según la opción elegida. Lo que no tiene el dato (ubicación, precio, localidad) va siempre al final.
// lugarDe: de dónde sale la ubicación; en un producto, del negocio que lo vende.
export function ordenar(lista, orden, yo, lugarDe = (x) => x) {
  const por = (dato, signo = 1) => lista.map((x) => [x, dato(x)])
    .sort(([, a], [, b]) => (a == null) - (b == null) || (a == null ? 0 : typeof a === "string" ? a.localeCompare(b) : (a - b) * signo))
    .map(([x]) => x);
  if (orden === "cerca" && yo) return por((x) => km(yo, lugarDe(x)));
  if (orden === "nuevo") return por(publicado, -1);
  if (orden === "puntuacion") return por((x) => Number(x.rating) || null, -1);
  if (orden === "az") return por((x) => x.name || null);
  if (orden === "menor") return por(precioDe);
  if (orden === "mayor") return por(precioDe, -1);
  if (orden === "zona") return por((x) => localidadesDe(lugarDe(x))[0] || null);
  if (orden === "negocio") return por((x) => lugarDe(x)?.name || null);
  return [...lista];
}
