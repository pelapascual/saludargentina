import { separarCategoria } from "../lib/categorias";

// Dibujos propios de las categorías de producto, todos del mismo estilo: trazo azul noche y rellenos planos.
const M = "#3DDC97", C = "#7FD3F7", W = "#FFFFFF", A = "#FFD166", R = "#FF9FB0", N = "#13213B";
const gota = (x, y, s = 1) => <path d={`M${x} ${y}c${5 * s} ${7 * s} ${8 * s} ${10 * s} ${8 * s} ${15 * s}a${8 * s} ${8 * s} 0 0 1-${16 * s} 0c0-${5 * s} ${3 * s}-${8 * s} ${8 * s}-${15 * s}z`} fill={C} />;
const corazon = (x, y, color, s = 1) => <path transform={`translate(${x} ${y}) scale(${s})`} strokeWidth={3.5 / s} d="M0 8C-4 0-16 1-16 11c0 9 10 15 16 20 6-5 16-11 16-20C16 1 4 0 0 8z" fill={color} />;

const D = {
  panal: <><path d="M14 26h68v15c-14 2-21 13-22 31H36c-1-18-8-29-22-31z" fill={W} /><path d="M38 26h20v46H38z" fill={M} /><path d="M8 28h13v10H8zM75 28h13v10H75z" fill={A} /></>,
  aposito: <><path d="M35 12c-8 0-11 7-10 15 1 8 5 13 5 21s-4 13-5 21c-1 8 2 15 10 15h26c8 0 11-7 10-15-1-8-5-13-5-21s4-13 5-21c1-8-2-15-10-15z" fill={W} /><path d="M42 22h12c4 0 6 4 5 9-1 6-3 10-3 17s2 11 3 17c1 5-1 9-5 9H42c-4 0-6-4-5-9 1-6 3-10 3-17s-2-11-3-17c-1-5 1-9 5-9z" fill={M} />{gota(48, 36, 0.8)}</>,
  cama: <><path d="M12 22v56M84 48v30" /><rect x="12" y="50" width="72" height="18" rx="4" fill={W} /><rect x="17" y="36" width="23" height="14" rx="6" fill={C} /><path d="M44 45h35a5 5 0 0 1 5 5v11H44z" fill={M} /><path d="M54 53h20" /></>,
  esponja: <><rect x="14" y="44" width="62" height="34" rx="12" fill={A} /><path d="M28 56h.1M42 66h.1M54 55h.1M64 67h.1M30 69h.1" strokeWidth="6" /><circle cx="36" cy="28" r="9" fill={C} /><circle cx="58" cy="22" r="6" fill={W} /><circle cx="76" cy="33" r="8" fill={C} /></>,
  jabon: <><path d="M48 30V17H31v7" /><path d="M41 30h14v10H41z" fill={W} /><rect x="28" y="40" width="40" height="43" rx="10" fill={M} /><rect x="28" y="52" width="40" height="18" fill={W} />{gota(48, 51, 0.65)}</>,
  flor: <><path d="M48 58v26M48 78c8 0 13-4 15-11-9-1-14 3-15 11z" fill={M} />{[0, 72, 144, 216, 288].map((g) => <ellipse key={g} cx="48" cy="22" rx="9" ry="12" transform={`rotate(${g} 48 38)`} fill={R} />)}<circle cx="48" cy="38" r="8" fill={A} /></>,
  mamadera: <><path d="M41 24c0-5 3-6 3-10a4 4 0 0 1 8 0c0 4 3 5 3 10z" fill={A} /><rect x="32" y="24" width="32" height="10" rx="4" fill={M} /><path d="M34 34h28l3 9v34a7 7 0 0 1-7 7H38a7 7 0 0 1-7-7V43z" fill={W} /><path d="M31 54h34v23a7 7 0 0 1-7 7H38a7 7 0 0 1-7-7z" fill={C} /><path d="M55 48h10M55 64h10M55 74h10" /></>,
  crema: <><path d="M30 14h36l-6 50H36z" fill={C} /><path d="M29 14h38" /><rect x="36" y="64" width="24" height="18" rx="4" fill={M} />{corazon(48, 26, W, 0.65)}</>,
  pastillas: <><g transform="rotate(-45 42 42)"><path d="M42 28h18a14 14 0 0 1 0 28H42z" fill={W} /><path d="M42 28H24a14 14 0 0 0 0 28h18z" fill={M} /></g><circle cx="66" cy="68" r="14" fill={C} /><path d="M57 73l18-10" /></>,
  manzana: <><path d="M48 32c-8-6-27-5-27 17 0 18 12 34 20 34 4 0 4-2 7-2s3 2 7 2c8 0 20-16 20-34 0-22-19-23-27-17z" fill={R} /><path d="M48 32c0-7-1-11-4-15" /><path d="M50 23c3-9 10-11 17-10 0 8-7 13-17 10z" fill={M} /></>,
  pote: <><rect x="18" y="32" width="60" height="16" rx="5" fill={M} /><path d="M22 48h52v24a9 9 0 0 1-9 9H31a9 9 0 0 1-9-9z" fill={C} /><path d="M36 64h24" /><path d="M66 8l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" fill={A} /></>,
  bebe: <><circle cx="17" cy="51" r="7" fill={A} /><circle cx="79" cy="51" r="7" fill={A} /><circle cx="48" cy="50" r="31" fill={W} /><path d="M48 19c-6 5-3 13 4 12" /><path d="M37 47h.1M59 47h.1" strokeWidth="6" /><path d="M38 59c5 8 15 8 20 0z" fill={R} /></>,
  baston: <><path d="M32 82V30a13 13 0 0 1 26 0v4" stroke={N} strokeWidth="11" /><path d="M32 81V30a13 13 0 0 1 26 0v3" stroke={M} strokeWidth="5" />{corazon(64, 48, R, 0.9)}</>,
  silla: <><path d="M22 16h10l5 36h27l8 24h9" /><path d="M35 38h25" /><path d="M36 44h24v9H37z" fill={M} /><circle cx="42" cy="64" r="19" fill={C} fillOpacity=".75" /><circle cx="42" cy="64" r="5" fill={W} /></>,
  pesa: <><path d="M30 44h36v8H30z" fill={W} /><rect x="20" y="26" width="13" height="44" rx="5" fill={M} /><rect x="63" y="26" width="13" height="44" rx="5" fill={M} /><rect x="10" y="36" width="10" height="24" rx="4" fill={C} /><rect x="76" y="36" width="10" height="24" rx="4" fill={C} /></>,
  tensiometro: <><rect x="12" y="18" width="56" height="44" rx="9" fill={W} /><rect x="20" y="26" width="40" height="22" rx="4" fill={C} /><path d="M24 38h7l4-7 6 12 4-5h11" /><path d="M32 55h16" /><path d="M68 42h6a8 8 0 0 1 8 8v8" /><path d="M82 58c7 4 7 22 0 25-7-3-7-21 0-25z" fill={M} /></>,
  pulmones: <><path d="M48 14v28M48 40l-10 8M48 40l10 8" /><path d="M38 28c-13 3-25 24-24 45 0 9 8 10 15 6 7-3 10-6 10-13z" fill={R} /><path d="M58 28c13 3 25 24 24 45 0 9-8 10-15 6-7-3-10-6-10-13z" fill={R} /></>,
  glucometro: <><rect x="18" y="14" width="40" height="62" rx="11" fill={W} /><rect x="25" y="23" width="26" height="20" rx="4" fill={M} /><path d="M31 33h14" /><circle cx="38" cy="57" r="6" fill={A} /><path d="M33 76h10v9H33z" fill={W} /><path d="M72 40c6 9 10 13 10 19a10 10 0 0 1-20 0c0-6 4-10 10-19z" fill={R} /></>,
  jeringa: <g transform="rotate(45 48 48)"><path d="M48 70v20M48 20V8M38 8h20" /><path d="M42 62h12v9H42z" fill={A} /><rect x="36" y="20" width="24" height="42" rx="4" fill={W} /><path d="M36 38h24v20a4 4 0 0 1-4 4H40a4 4 0 0 1-4-4z" fill={C} /><path d="M30 20h36M52 30h8M52 48h8" /></g>,
  botiquin: <><path d="M36 30v-7a6 6 0 0 1 6-6h12a6 6 0 0 1 6 6v7" /><rect x="12" y="30" width="72" height="48" rx="10" fill={M} /><path d="M43 40h10v9h9v10h-9v9H43v-9h-9V49h9z" fill={W} /></>,
  anteojos: <><path d="M12 48l8-20M84 48l-8-20" /><circle cx="28" cy="54" r="17" fill={C} /><circle cx="68" cy="54" r="17" fill={C} /><path d="M45 52c2-3 4-3 6 0" /><path d="M20 53c1-4 4-6 7-7M60 53c1-4 4-6 7-7" stroke={W} /></>,
  oido: <><path d="M26 42a22 22 0 0 1 44 0c0 15-13 17-14 28-1 14-18 17-24 5" fill={A} /><path d="M36 43a12 12 0 0 1 24 0c0 8-9 8-9 16" /><path d="M78 26c6 10 6 22 0 32" stroke={N} /></>,
  corazon: <>{corazon(48, 14, R, 2.05)}<path d="M35 45l9 9 17-18" stroke={W} strokeWidth="6" /></>,
  estetoscopio: <><path d="M22 16h-5v18a18 18 0 0 0 36 0V16h-5" /><path d="M35 52v10a18 18 0 0 0 36 0v-8" /><circle cx="71" cy="44" r="11" fill={M} /><circle cx="71" cy="44" r="3" fill={W} /></>,
  diente: <><path d="M48 24c-8-7-28-7-28 13 0 13 6 17 8 29 1 9 3 17 8 17 7 0 5-22 12-22s5 22 12 22c5 0 7-8 8-17 2-12 8-16 8-29 0-20-20-20-28-13z" fill={W} /><path d="M29 38c0-5 3-8 7-8" stroke={C} strokeWidth="5" /></>,
  bolsa: <><path d="M20 32h56l5 50H15z" fill={M} /><path d="M35 40V27a13 13 0 0 1 26 0v13" /><path d="M48 50v20M38 60h20" stroke={W} strokeWidth="6" /></>,
};

const POR_SUBCATEGORIA = {
  "Pañales para adultos": "panal", "Pañales": "panal", "Apósitos": "aposito", "Protectores de cama": "cama", "Ayudas para el baño": "esponja",
  "Cuidado de la piel": "crema", "Protección solar": "crema", "Higiene íntima": "flor", "Higiene bucal": "diente", "Pastilleros": "pastillas",
  "Glucómetros": "glucometro", "Tiras reactivas": "glucometro", "Nebulizadores": "pulmones", "Curitas": "botiquin",
};
const POR_CATEGORIA = {
  "Medicamentos": "pastillas", "Nutrición y suplementos": "manzana", "Higiene y cuidado": "jabon", "Dermocosmética": "pote", "Bebés y niños": "bebe",
  "Mamá y embarazo": "mamadera", "Adultos mayores": "baston", "Ortopedia y movilidad": "silla", "Rehabilitación y kinesiología": "pesa",
  "Aparatos de control": "tensiometro", "Respiratorio": "pulmones", "Diabetes": "glucometro", "Insumos médicos": "jeringa", "Primeros auxilios": "botiquin",
  "Óptica": "anteojos", "Audición": "oido", "Salud sexual": "corazon", "Equipamiento para consultorio": "estetoscopio", "Odontología (productos)": "diente", "Odontología": "diente",
};

// categoria: "Categoría / Subcategoría". Una que no conocemos (sumada desde el superadmin) lleva la bolsa.
export default function DibujoCategoria({ categoria, className = "" }) {
  const { cat, sub } = separarCategoria(categoria);
  return (
    <svg viewBox="0 0 96 96" className={className} fill="none" stroke={N} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {D[POR_SUBCATEGORIA[sub] || POR_CATEGORIA[cat] || "bolsa"]}
    </svg>
  );
}
