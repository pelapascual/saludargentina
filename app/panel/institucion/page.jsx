"use client";

import { useEffect } from "react";

// Esta pantalla ahora es el editor real "Mi ficha" (datos, productos y servicios), que guarda en la base.
export default function Page() {
  useEffect(() => { window.location.replace("/panel/mi-ficha/"); }, []);
  return <p className="p-6 text-sm">Abriendo tu ficha…</p>;
}
