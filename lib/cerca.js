"use client";

import { useState } from "react";

// Distancia en km entre dos puntos {lat, lng}
export const km = (a, b) => {
  if (!a || !b || b.lat == null || b.lng == null) return null;
  const R = 6371, t = Math.PI / 180, dLa = (b.lat - a.lat) * t, dLo = (b.lng - a.lng) * t;
  const x = Math.sin(dLa / 2) ** 2 + Math.cos(a.lat * t) * Math.cos(b.lat * t) * Math.sin(dLo / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(x));
};
export const kmTexto = (d) => (d == null ? "" : d < 1 ? `${Math.round(d * 1000)} m` : `${d.toFixed(1)} km`);
export const precioNum = (v) => { const n = Number(String(v ?? "").replace(/[^\d]/g, "")); return n || null; };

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
      () => { setAviso("No pudimos ver tu ubicación. Revisá el permiso del navegador."); onFail?.(); }
    );
  };
  return { yo, aviso, pedir };
}

// Ordena una lista de lugares/personas según la opción elegida
export function ordenar(lista, orden, yo) {
  const r = [...lista];
  if (orden === "cerca" && yo) r.sort((a, b) => (km(yo, a) ?? 1e9) - (km(yo, b) ?? 1e9));
  if (orden === "puntuacion") r.sort((a, b) => (Number(b.rating) || 0) - (Number(a.rating) || 0));
  if (orden === "az") r.sort((a, b) => (a.name || "").localeCompare(b.name || ""));
  if (orden === "menor") r.sort((a, b) => (precioNum(a.precio) ?? 1e12) - (precioNum(b.precio) ?? 1e12));
  if (orden === "mayor") r.sort((a, b) => (precioNum(b.precio) ?? -1) - (precioNum(a.precio) ?? -1));
  if (orden === "zona") r.sort((a, b) => (a.zone || "").localeCompare(b.zone || "") || (a.name || "").localeCompare(b.name || ""));
  return r;
}
