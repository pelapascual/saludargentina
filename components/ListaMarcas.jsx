"use client";

import { useEffect, useState } from "react";
import { api } from "../lib/api";

export const ID_MARCAS = "marcas-sugeridas";

// Las marcas que ya existen, para sugerirlas al escribir: va con <input list={ID_MARCAS}>
export default function ListaMarcas() {
  const [marcas, setMarcas] = useState([]);
  useEffect(() => { api("marcas").then((r) => setMarcas(r.marcas || [])).catch(() => {}); }, []);
  return <datalist id={ID_MARCAS}>{marcas.map((m) => <option key={m} value={m} />)}</datalist>;
}
