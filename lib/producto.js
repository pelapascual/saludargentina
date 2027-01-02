// Atributos que puede tener cualquier producto o servicio (ortopedia, óptica, insumos, farmacia...).
// Lo mismo que ATRIBUTOS_PRODUCTO en public/api/planes.php.
export const ATRIBUTOS = [
  ["marca", "Marca"], ["color", "Color"], ["peso", "Peso", "Ej: 250 g"], ["unidades", "Unidades que trae", "Ej: 30"],
  ["presentacion", "Presentación", "Ej: caja, frasco 500 ml"], ["medidas", "Medidas", "Ej: 60 x 45 cm"], ["talle", "Talle", "Ej: M"],
  ["material", "Material", "Ej: acetato"], ["modelo", "Modelo"], ["garantia", "Garantía", "Ej: 6 meses"], ["codigo", "Código o SKU"]
];
// Los que se ven siempre al cargar; el resto está en «más datos»
export const PRINCIPALES = ["marca", "color", "peso", "unidades"];
// Datos propios de cada rubro (los grupos de lib/productoCampos.js), según la categoría elegida
export const POR_RUBRO = {
  optica: [["tipoLente", "Tipo de lente", "Ej: polarizado"], ["graduacion", "Graduación", "Ej: +1.50"], ["armazon", "Armazón", "Ej: completo"]],
  ortopedia: [["pesoMaximo", "Soporta hasta", "Ej: 120 kg"], ["lado", "Lado", "Ej: izquierdo"]],
  medicamento: [["principioActivo", "Principio activo (droga)"], ["concentracion", "Concentración", "Ej: 400 mg"], ["forma", "Forma", "Ej: comprimidos"], ["laboratorio", "Laboratorio"]],
  equipo: [["uso", "Para qué sirve"], ["alimentacion", "Alimentación", "Ej: pilas AA"]],
  cuidado: [["uso", "Para qué sirve"]],
};
export const CONDICIONES = [["nuevo", "Nuevo"], ["usado", "Usado"], ["alquiler", "En alquiler"]];
export const MARCAS = [["envio", "Envío a domicilio"], ["retiro", "Retiro en el local"], ["cubreObraSocial", "Lo puede cubrir la obra social"], ["bajoReceta", "Venta bajo receta"]];
