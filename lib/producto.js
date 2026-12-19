// Atributos que puede tener cualquier producto o servicio (ortopedia, óptica, insumos, farmacia...).
// Lo mismo que ATRIBUTOS_PRODUCTO en public/api/planes.php.
export const ATRIBUTOS = [
  ["marca", "Marca"], ["modelo", "Modelo"], ["presentacion", "Presentación", "Ej: caja x 30 comprimidos, 500 ml"],
  ["medidas", "Medidas o peso", "Ej: 60 x 45 cm, 8 kg"], ["talle", "Talle"], ["color", "Color"],
  ["garantia", "Garantía", "Ej: 6 meses"], ["codigo", "Código o SKU"]
];
export const CONDICIONES = [["nuevo", "Nuevo"], ["usado", "Usado"], ["alquiler", "En alquiler"]];
export const MARCAS = [["envio", "Envío a domicilio"], ["retiro", "Retiro en el local"], ["cubreObraSocial", "Lo puede cubrir la obra social"], ["bajoReceta", "Venta bajo receta"]];
