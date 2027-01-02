"use client";

import Link from "next/link";
import { linkMarca } from "../lib/marcas";
import { useT } from "../lib/i18n";

// La marca de un producto: al tocarla se ven todos los productos de esa marca en el Market.
export default function Marca({ marca, onClick, children, className = "text-sm" }) {
  const { t } = useT();
  if (!marca) return null;
  return <Link href={linkMarca(marca)} onClick={onClick} title={t("Ver más productos de {m}", { m: marca })} className={`self-start font-bold text-celeste-600 dark:text-celeste underline underline-offset-2 ${className}`}>{children || marca}</Link>;
}
