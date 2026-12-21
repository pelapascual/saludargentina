"use client";

import { useEffect } from "react";

// Los productos se cargan en el editor real "Mi ficha", que guarda en la base.
export default function Page() {
  useEffect(() => { window.location.replace("/panel/mi-ficha/#productos"); }, []);
  return <p className="p-6 text-base">Abriendo tus productos…</p>;
}
