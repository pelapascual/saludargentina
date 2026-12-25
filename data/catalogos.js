// Catálogos de marcas para cargar en la ficha de un negocio (superadmin → Productos → «Desde un catálogo»).
// Solo lo que dice el catálogo: sin precio ni stock, que los pone cada negocio.
const PANALES = "Adultos mayores / Pañales para adultos";
const APOSITOS = "Adultos mayores / Apósitos";
const CAMA = "Adultos mayores / Protectores de cama";
const HIGIENE = "Higiene y cuidado / Higiene personal";
const TALLES = { CH: "Chico", M: "Mediano", G: "Grande", EG: "Extra Grande", EEG: "Extra Extra Grande" };

// Una línea del catálogo → un producto por talle y cantidad. variantes: [talle, cantidades, foto, detalle]
const linea = (marca, nombre, categoria, descripcion, variantes) => variantes.flatMap(([talle, cantidades, foto, detalle]) =>
  cantidades.map((n) => ({
    nombre: [nombre, TALLES[talle], n !== 1 && `x ${n}`].filter(Boolean).join(" "), categoria, marca, tipo: "producto",
    presentacion: n === 1 ? "1 unidad" : typeof n === "number" ? `Paquete x ${n} unidades` : n,
    ...(talle ? { talle: `${TALLES[talle]} (${talle})` } : {}),
    descripcion: [descripcion, detalle].filter(Boolean).join(" "), foto: `/catalogos/comodin-donna/${foto}.jpg`,
  })));
const comodin = (...a) => linea("Comodín", ...a);
const donna = (...a) => linea("Donna", ...a);

export const CATALOGOS = [{
  nombre: "Comodín y Donna",
  nota: "Del catálogo de Hisan S.A., de agosto de 2019. Confirmá con el negocio qué presentaciones siguen a la venta.",
  productos: [
    ...comodin("Pañales Comodín Rectos Clásico", PANALES, "Pañales descartables rectos para adultos, para incontinencia extrema. Con gel que neutraliza olores y aloe vera natural. Unisex.", [
      ["G", [10, 20, 50], "recto-clasico-g", "De 40 a 85 kg."],
      ["EG", [10, 20, 50], "recto-clasico-eg", "De 85 a 100 kg."],
      ["EEG", [20], "recto-clasico-eeg", "Más de 100 kg."],
    ]),
    ...comodin("Pañales Comodín Anatómicos Elastizados Juvenil", PANALES, "Pañales descartables anatómicos y elastizados, línea juvenil. Súper absorbentes, con aloe vera.", [
      ["CH", [10], "anatomico-juvenil"],
      ["M", [8], "anatomico-juvenil", "De 35 a 47 kg."],
    ]),
    ...comodin("Pañales Comodín Anatómicos Elastizados Adulto", PANALES, "Pañales descartables anatómicos y elastizados para adultos. Súper absorbentes, con aloe vera.", [
      ["G", [8, 16], "anatomico-adulto", "De 47 a 85 kg."],
      ["EG", [8, 16], "anatomico-adulto"],
    ]),
    ...comodin("Ropa interior descartable Comodín", PANALES, "Ropa interior descartable para adultos, para incontinencia extrema. Anatómica, con cintura elastizada, barreras y gel que neutraliza olores. Unisex. Cintura hasta 146 cm.", [
      ["G", [8], "ropa-interior-g"],
      ["EG", [8], "ropa-interior-eg"],
    ]),
    ...comodin("Pañales Comodín Básicos Rectos", PANALES, "Pañales descartables rectos para adultos, para incontinencia extrema. Súper absorbentes.", [
      ["G", [50], "basico-g", "De 40 a 85 kg."],
      ["EG", [50], "basico-eg", "Más de 85 kg."],
    ]),
    ...comodin("Apósitos Comodín Refuerza Pañal", APOSITOS, "Apósitos descartables para reforzar el pañal. Súper absorbentes, con aloe vera.", [
      ["M", [10], "refuerza-panal-m"],
      ["G", [10, 20], "refuerza-panal"],
      ["EG", [10, 20], "refuerza-panal"],
    ]),
    ...comodin("Apósitos Comodín Incontinencia", APOSITOS, "Apósitos descartables para adultos, con cinta adhesiva. Súper absorbentes, con aloe vera.", [
      ["M", [10], "incontinencia-m", "Para incontinencia moderada."],
      ["G", [10, 20], "incontinencia-g", "Para incontinencia fuerte."],
      ["EG", [10, 20], "incontinencia-eg", "Para incontinencia extrema."],
    ]),
    ...comodin("Apósitos Comodín Post-Parto", "Higiene y cuidado / Higiene íntima", "Apósitos post-parto hipoalergénicos y súper absorbentes, con cinta adhesiva. Talle único.", [["", [10], "post-parto"]]),
    ...comodin("Zaleas descartables Comodín", CAMA, "Protector de cama descartable, totalmente impermeable y súper absorbente. Medida: 60 x 90 cm.", [["G", [10], "zalea"]]),
    ...comodin("Bombacha plástica Comodín Talle 1", PANALES, "Bombacha plástica para incontinencia. Lavable, de alta durabilidad, con elástico de algodón.", [["", [1], "bombacha-plastica"]]),
    ...comodin("Cubre colchón Comodín 1 plaza", CAMA, "Cubre colchón para incontinencia, de 1 plaza. Lavable, de alta durabilidad, con elástico de algodón.", [["", [1], "cubre-colchon"]]),
    ...comodin("Paños jabonosos Comodín Practi Baño", "Adultos mayores / Ayudas para el baño", "Paños jabonosos descartables para higienizar en forma rápida y simple. Con aloe vera y suave aroma natural. Para adultos y niños desde los 2 años.", [["", [10, 20], "panos-jabonosos"]]),
    ...comodin("Toallas húmedas Comodín Adultos", "Adultos mayores / Cuidado de la piel", "Toallas húmedas para el aseo íntimo diario de adultos, suavemente aromatizadas, con aloe vera y alantoína. Medida: 25 x 21 cm.", [["", [60], "toallas-humedas"]]),
    ...donna("Algodón hidrófilo Donna", HIGIENE, "Algodón 100% natural, de máxima suavidad y absorción.", [["", ["75 g", "150 g", "300 g", "500 g"], "algodon"]]),
    ...donna("Hisopos flexibles Donna", HIGIENE, "Hisopos flexibles de puro algodón, hipoalergénicos.", [["", [100], "hisopos"]]),
    ...donna("Protectores mamarios Donna", "Mamá y embarazo / Lactancia", "Protectores mamarios anatómicos y absorbentes, de tela respirable y con banda adhesiva. En sobres individuales.", [
      ["", [12], "protectores-mamarios-12"],
      ["", [24], "protectores-mamarios-24"],
    ]),
  ],
}];
