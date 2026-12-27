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

// Catálogos con un solo formato por producto: [nombre, categoría, foto, descripción]
const sueltos = (marca, carpeta, filas) => filas.map(([nombre, categoria, foto, descripcion]) => (
  { nombre, categoria, marca, tipo: "producto", descripcion, foto: `/catalogos/${carpeta}/${foto}.jpg` }));
const NEBULIZADORES = "Respiratorio / Nebulizadores";
const TENSIOMETROS = "Aparatos de control / Tensiómetros";
const TERMOMETROS = "Aparatos de control / Termómetros";
const BALANZAS = "Aparatos de control / Balanzas";
const CALOR = "Rehabilitación y kinesiología / Frío y calor";
const BANO = "Adultos mayores / Ayudas para el baño";
const ANDADORES = "Ortopedia y movilidad / Andadores";
const CURACIONES = "Insumos médicos / Curaciones";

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
}, {
  nombre: "Aspen",
  nota: "De los catálogos de Tenacta S.A.: el de abril de 2024 y, para ortopedia, el de abril de 2023. Confirmá qué modelos siguen a la venta.",
  productos: sueltos("Aspen", "aspen", [
    ["Nebulizador a pistón Aspen Familiar BR-CN116", NEBULIZADORES, "br-cn116", "Compacto, fácil de transportar y de bajo nivel de ruido (menos de 58 dB). Partículas de 3 µm. Incluye máscaras para adultos y niños, ampolla nebulizadora, adaptador bucal, tubo de aire, repuesto de filtro y bolso. Peso: 1,2 kg."],
    ["Nebulizador a pistón Aspen Compact BR-CN176", NEBULIZADORES, "br-cn176", "Compacto, fácil de transportar y de bajo nivel de ruido (menos de 58 dB). Partículas de 3 µm. Incluye máscaras para adultos y niños, ampolla nebulizadora, adaptador bucal, tubo de aire y repuesto de filtro. Peso: 1,2 kg."],
    ["Nebulizador ultrasónico Aspen NU 320 Lite", NEBULIZADORES, "nu-320", "Ultracompacto y muy silencioso (hasta 32 dB). Partículas de 5,54 µm. Con apagado automático y regulador del caudal de niebla. Incluye máscaras para adultos y niños, manguera y filtros de repuesto. Peso: 1,2 kg."],
    ["Nebulizador ultrasónico Aspen Evolution NB-152U", NEBULIZADORES, "nb-152u", "Sistema de membrana, con capacidad de 12 ml y hasta 55 dB de ruido. Partículas de 5 µm. Con regulador del caudal de niebla y de la tasa de nebulización. Incluye mascarillas para adultos y niños, tubos, adaptadores bucales y repuestos. Peso: 1,4 kg."],
    ["Aspirador de secreciones Aspen Aspir BR-SM181 1 litro", "Insumos médicos / Equipamiento", "br-sm181", "Bomba de pistón libre de lubricación, con vacuómetro, presión regulable y protección por rebalse. Depósito de 1000 ml. Uso discontinuo. Para uso hospitalario e internación domiciliaria. Hasta 60 dB. Peso: 3 kg."],
    ["Tensiómetro aneroide Aspen Tradicional AS 102", TENSIOMETROS, "as-102", "Tensiómetro manual de fácil lectura, con estetoscopio y manómetro."],
    ["Tensiómetro digital de brazo Aspen Carrdio C5", TENSIOMETROS, "c5-carrdio", "Automático. Indica riesgo de hipertensión y pulso irregular, y detecta el movimiento y la correcta posición del brazalete. 120 memorias para dos usuarios y promedio de las últimas 3 mediciones. Brazalete universal de 24 a 40 cm. Con estuche. Garantía de 3 años."],
    ["Tensiómetro digital de brazo Aspen Care KD553", TENSIOMETROS, "kd553", "Automático. Detecta latidos irregulares e indica riesgo de hipertensión. Promedio de las últimas 3 mediciones, día y hora, y aviso de batería baja. Brazalete universal de 22 a 48 cm. Con estuche y pilas."],
    ["Tensiómetro digital de brazo Aspen Prevent-Automat CF155F", TENSIOMETROS, "cf155f", "Automático. Indica riesgo de hipertensión y pulso irregular, y detecta el movimiento. 90 memorias y promedio de las últimas 3 mediciones. Brazalete universal. Con estuche."],
    ["Tensiómetro digital de brazo Aspen Grandes Dígitos KD5031", TENSIOMETROS, "kd5031", "Automático, con pantalla extra grande. Indica riesgo de hipertensión y pulso irregular. 30 memorias para tres usuarios y promedio de las últimas 3 mediciones. Brazalete universal de 22 a 42 cm. Con estuche."],
    ["Tensiómetro digital de muñeca Aspen Plus S150", TENSIOMETROS, "s150", "Automático, se maneja con un solo botón. Indica riesgo de hipertensión y pulso irregular, y detecta el movimiento. 90 memorias."],
    ["Termómetro infrarrojo a distancia Aspen Digital-Fast DET-306", TERMOMETROS, "det-306", "Mide en 1 segundo y sin contacto, en el centro de la frente. Sirve para personas y objetos. Alarma de fiebre, pantalla con 3 colores de alerta y 10 memorias."],
    ["Termómetro infrarrojo a distancia Aspen YT1", TERMOMETROS, "yt1", "Mide sin contacto, a una distancia de 0 a 5 cm y con un solo toque. Alerta de fiebre con vibración y sonido desde 37,6°. Pantalla iluminada y opción de silencio."],
    ["Termómetro digital de axila Aspen Basic MT-31", TERMOMETROS, "mt-31", "Mide en unos 60 segundos. Alarma de fiebre desde 37,8°, aviso sonoro y registro de la última medición. Punta rígida, resistente al agua. Con estuche."],
    ["Termómetro infrarrojo de contacto Aspen 4 en 1 TS8", TERMOMETROS, "ts8", "Mide en 1 segundo la temperatura en la frente, en el oído y del ambiente, y tiene reloj. Sin protector de sonda. Pantalla grande, apagado automático y base de apoyo."],
    ["Oxímetro de pulso Aspen Flow CMS50D1", "Aparatos de control / Oxímetros", "cms50d1", "Mide el nivel de oxígeno en sangre y la frecuencia del pulso. Pantalla LED con 6 modos y rotación automática. Apagado automático e indicador de batería baja."],
    ["Balanza inalámbrica con analizador corporal Aspen iFitness BP-300i", BALANZAS, "bp-300i", "Mide porcentaje de grasa, hidratación, masa muscular y masa ósea, y sugiere calorías. Comparte los datos con una app. Reconoce a varios usuarios y guarda el historial. Vidrio templado. Hasta 180 kg."],
    ["Balanza digital Aspen Glass B010", BALANZAS, "b010", "Balanza personal ultradelgada de vidrio templado, con pantalla amplia. División de 1 kg. Hasta 150 kg. Encendido y apagado automático. Batería incluida."],
    ["Balanza digital Aspen Anti-Slip B15", BALANZAS, "b15", "Balanza personal de vidrio templado, con pantalla amplia. División de 1 kg. Hasta 180 kg. Avisa sobrecarga y batería baja. Encendido y apagado automático. Batería incluida."],
    ["Balanza digital Aspen Bamboo EB3110H", BALANZAS, "eb3110h", "Balanza personal con superficie símil madera y pantalla iluminada. División de 0,1 kg. Hasta 180 kg. Avisa sobrecarga y batería baja. Encendido y apagado automático."],
    ["Balanza con analizador corporal Aspen EF-100", BALANZAS, "ef-100", "Mide porcentaje de grasa, hidratación, masa muscular y masa ósea, y sugiere calorías. Vidrio templado y pantalla con números grandes. División de 0,1 kg. Hasta 180 kg."],
    ["Balanza de cocina mecánica Aspen KCI", BALANZAS, "kci", "Liviana, con bowl de plástico removible y ajuste a cero. Hasta 2 kg."],
    ["Balanza de cocina digital Aspen Slim BC200", BALANZAS, "bc200", "Ultradelgada, de vidrio templado. Mide también volumen de agua y de leche. División de 1 g. Hasta 3 kg."],
    ["Balanza de cocina digital Aspen Steel BC210", BALANZAS, "bc210", "Con recipiente de acero inoxidable de 1,8 litros, temporizador con alarma e indicador de temperatura ambiente. División de 1 g. Hasta 3 kg."],
    ["Balanza de cocina digital Aspen Silver BC220", BALANZAS, "bc220", "Con recipiente transparente de 3 litros. División de 1 g. Hasta 3 kg."],
    ["Manta térmica cervical Aspen Intellisense MTC-01", CALOR, "mtc-01", "Manta anatómica para la zona cervical y los hombros, con control digital de 5 temperaturas y apagado automático de seguridad. Microfibra antialérgica, apta para lavarropas. Medida: 38 x 42 cm. Cable de 2,3 m."],
    ["Manta térmica universal Aspen Intellisense MT-01", CALOR, "mt-01", "Manta para la zona cervical, los hombros y la espalda, con control digital de 5 temperaturas y apagado automático de seguridad. Microfibra antialérgica, apta para lavarropas. Medida: 38 x 42 cm. Cable de 2,3 m."],
    ["Humidificador ultrasónico Aspen Air HU-3L", "Respiratorio", "hu-3l", "Ayuda a mantener la humedad del ambiente. Caudal de niebla ajustable, apagado automático y filtro con esferas de cerámica ionizadas."],
    ["Esterilizador de mamaderas para microondas Aspen Waves", "Bebés y niños / Mamaderas y chupetes", "waves", "Esteriliza hasta 6 mamaderas en 5 minutos en el microondas. Con tapa. Libre de BPA."],
    ["Sacaleche manual Aspen Materno SL", "Mamá y embarazo / Extractores de leche", "sl-manual", "Con almohadilla de silicona, manija ergonómica y 7 ajustes de succión. Incluye mamadera de 140 ml y contenedor adicional. Libre de BPA."],
    ["Aspirador nasal automático Aspen Delfín ANM12", "Bebés y niños / Higiene", "anm12", "Para bebés y niños de hasta 12 años. Liviano y de bajo nivel de ruido, con 12 melodías. Punta de silicona en dos medidas y recipiente transparente fácil de limpiar. Funciona con 2 pilas AA. Libre de BPA."],
    // Ortopedia y rehabilitación: solo está en el catálogo de 2023
    ["Inodoro portátil reforzado Aspen IPREF-05", BANO, "ipref-05", "Estructura de caño de hierro, con respaldo, asiento de plástico y bandeja desmontable. Altura regulable de 82 a 92 cm. Ancho: 53 cm. Hasta 100 kg."],
    ["Inodoro portátil con respaldo Aspen IPR-04", BANO, "ipr-04", "Estructura de caño de hierro, con asiento de plástico y bandeja desmontable. Altura regulable de 82 a 92 cm. Ancho: 53 cm. Hasta 100 kg."],
    ["Inodoro portátil sin respaldo Aspen IP-03", BANO, "ip-03", "Estructura de caño de hierro, con asiento de plástico y bandeja desmontable. Altura regulable de 68 a 86 cm. Ancho: 53 cm. Hasta 100 kg."],
    ["Barra de sujeción rebatible para baño Aspen BSR", BANO, "bsr", "Barra blanca de caño de hierro. Incluye tornillos y tarugos. Hasta 100 kg."],
    ["Barra de sujeción fija para baño Aspen BS-30 de 30 cm", BANO, "bs-30", "Barra blanca de caño de hierro, de 30 cm. Incluye tornillos y tarugos. Hasta 100 kg."],
    ["Barra de sujeción fija para baño Aspen BS-40 de 40 cm", BANO, "bs-40", "Barra blanca de caño de hierro, de 40 cm. Incluye tornillos y tarugos. Hasta 100 kg."],
    ["Barra de sujeción fija para baño Aspen BS-50 de 50 cm", BANO, "bs-50", "Barra blanca de caño de hierro, de 50 cm. Incluye tornillos y tarugos. Hasta 100 kg."],
    ["Barra de sujeción fija para baño Aspen BS-60 de 60 cm", BANO, "bs-60", "Barra blanca de caño de hierro, de 60 cm. Incluye tornillos y tarugos. Hasta 100 kg."],
    ["Andador plegable Aspen AT-01", ANDADORES, "at-01", "Andador tijera de caño de hierro, con empuñaduras de poliuretano y regatones de PVC. Altura regulable de 80 a 99 cm. Ancho: 50 cm. Hasta 100 kg."],
    ["Andador plegable con ruedas Aspen ATR-02", ANDADORES, "atr-02", "Andador tijera de caño de hierro, con ruedas macizas de 13 cm, empuñaduras de poliuretano y regatones de PVC. Altura regulable de 80 a 99 cm. Ancho: 50 cm. Hasta 100 kg."],
    ["Colchón antiescaras con compresor Aspen HF 6001 + HF 62012", "Ortopedia y movilidad / Colchones antiescaras", "colchon", "Colchoneta de PVC con celdas que alternan el inflado y compresor silencioso con ajuste de presión. Incluye manguera doble y kit de reparación. Medida: 200 x 90 cm. Hasta 130 kg."],
    ["Protector impermeable de antebrazo niño y adolescente Aspen PI200", CURACIONES, "pi200", "Mantiene seco el yeso o el vendaje en el baño o la ducha. Reutilizable, sin ftalatos ni látex. Medida: 50 x 24 x 15 cm."],
    ["Protector impermeable bajo rodilla niño y adolescente Aspen PI210", CURACIONES, "pi210", "Mantiene seco el yeso o el vendaje en el baño o la ducha. Reutilizable, sin ftalatos ni látex. Medida: 44 x 35 x 19 cm."],
    ["Protector impermeable de brazo adulto Aspen PI220", CURACIONES, "pi220", "Mantiene seco el yeso o el vendaje en el baño o la ducha. Reutilizable, sin ftalatos ni látex. Medida: 66 x 41 x 19 cm."],
    ["Protector impermeable bajo rodilla adulto Aspen PI230", CURACIONES, "pi230", "Mantiene seco el yeso o el vendaje en el baño o la ducha. Reutilizable, sin ftalatos ni látex. Medida: 61 x 42 x 19 cm."],
  ]),
}];
