export const MEDIOS = ["Efectivo", "Tarjeta de crédito", "Tarjeta de débito", "Mercado Pago", "Transferencia"];

export default function MediosPago({ medios = [], obrasSociales = [] }) {
  if (!medios.length && !obrasSociales.length) return null;
  return (
    <div className="flex flex-wrap gap-1.5">
      {medios.map((m) => <span key={m} className="text-xs font-semibold px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800">{m}</span>)}
      {obrasSociales.length > 0 && <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-menta-50 text-menta-700">Obras sociales y prepagas</span>}
    </div>
  );
}
