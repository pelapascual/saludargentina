// Buscador del sitio: entiende lo que la gente escribe con sus palabras y lo compara con lo cargado.
// Lo usan la guía (/buscar), el mapa, el Market, /profesionales y Dr. Sal, para que todos den lo mismo.
//
//   const b = entender("cardiologo en godoy cruz", data);
//   b.puntos(ficha)              → 0 si no corresponde; cuanto más alto, más relevante
//   b.puntos(farmacia, "farmacia")
//   b.puntos(producto, "producto", nombreDelVendedor)
//
// Para sumar una palabra que la gente usa, agregala en IDEAS (a la izquierda, lo que escriben; a la derecha, lo que hay que encontrar).

export const norm = (t) => (t || "").toString().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
// " texto en palabras " y las siglas juntas: «O.S.E.P.» → « osep »
const plano = (t) => ` ${norm(t).replace(/[^a-z0-9]+/g, " ").trim()} `.replace(/ (?:[a-z] ){2,}/g, (s) => ` ${s.replace(/ /g, "")} `);

// Cada idea: [lo que escribe la gente, lo que se busca en las fichas, opciones]
// A la izquierda, «*» al final = cualquier terminación (cardiolog* = cardiólogo, cardióloga, cardiología).
// A la derecha siempre vale el comienzo de palabra («dent» = dental, dentista).
// blanda: si hay otra palabra más precisa, solo ayuda a ordenar («clínica de ojos», «dentista para chicos»).
// producto: también trae productos con esas palabras.
const IDEAS = [
  // Especialidades, dolencias y partes del cuerpo
  ["dentista*|odontolog*|muela*|diente*|caries|dentadura*|brackets|encias", "odontolog|dental|dent |dentista|ortodonc|endodonc"],
  ["cardiolog*|corazon|hipertension|arritmia*|presion alta|electrocardiograma*|ergometria*", "cardiolog|cardiovascular|corazon|hipertension|hemodinamia|electrocardiograma|ergometria"],
  ["pediatr*", "pediatr"],
  ["chico|chicos|chica|chicas|nene|nenes|nena|nenas|nino|ninos|nina|ninas|bebe|bebes|hijo|hijos|hija|hijas|infantil*", "pediatr|infant|ninos|neonatolog", { blanda: true }],
  ["ginecolog*|obstetr*|embarazo|embarazada*|partera*|papanicolau|pap|menopausia|control prenatal", "ginecolog|obstetr|parter"],
  ["parto|partos|maternidad*|neonatolog*", "maternidad|neonatolog|obstetr"],
  ["dermatolog*|piel|acne|lunar|lunares|verruga*|manchas en la piel|psoriasis", "dermatolog|piel"],
  ["traumatolog*|hueso|huesos|fractura*|quebradura*|esguince*|rodilla|rodillas|hombro|cadera|columna|cintura|espalda|menisco*|ligamentos", "traumatolog|ortopedia y traumatologia|columna"],
  ["kinesi*|quinesi*|kine|fisioterap*|rehabilitacion*|contractura*|rpg", "kinesi|fisioterap|rehabilitacion|fisiatr"],
  ["psicolog*|sicolog*|terapeuta|terapia de pareja|terapia familiar|ansiedad|angustia|ataque de panico|ataques de panico|estres", "psicolog|salud mental|psicoterap|psicoanal"],
  ["psiquiatr*|siquiatr*|salud mental|depresion|suicid*|bipolar", "psiquiatr|salud mental|psicolog"],
  ["adiccion*|alcoholismo", "adiccion|salud mental"],
  ["nutricionista*|nutricion*|nutriolog*|dieta|dietas|bajar de peso|adelgaza*|obesidad|sobrepeso", "nutricion|adelgaza|obesidad"],
  ["oculista*|oftalm*|ojo|ojos|vista|cataratas|conjuntivitis|glaucoma|miopia", "oftalmolog|ojos|oculist|vision"],
  ["otorrino*|oido|oidos|garganta|nariz|sinusitis|anginas", "otorrino|foniatr"],
  ["fonoaudiolog*|fono|tartamud*|audiometria*|audiolog*", "fonoaudiolog|audiolog|audiometr"],
  ["neurolog*|cabeza|migrana*|jaqueca*|epilepsia|parkinson|alzheimer|neurociruj*", "neurolog|neurociencia|neurociruj|neurocirug"],
  ["neumolog*|neumonolog*|pulmon|pulmones|asma|bronquitis|tos|espirometria*", "neumonolog|neumolog|respirator|respirar"],
  ["gastroenterolog*|gastro|estomago|panza|gastritis|higado|colon|endoscopia*|colonoscopia*", "gastro|digestiv|endoscop|hepatolog"],
  ["proctolog*|coloproctolog*|hemorroide*", "coloproctolog|proctolog"],
  ["urolog*|prostata|vejiga", "urolog|androlog"],
  ["nefrolog*|rinon|rinones|dialisis", "nefrolog|dialisis|nefra|fresenius"],
  ["endocrin*|tiroides|hormona*", "endocrin|tiroides"],
  ["diabetolog*|diabetes|diabetico|diabetica", "diabet|endocrin", { producto: true }],
  ["alergista*|alergolog*|alergia|alergias|rinitis|inmunolog*", "alergi|inmunolog"],
  ["reumatolog*|artritis|artrosis|reuma", "reumatolog"],
  ["hematolog*|anemia|hemoterapia", "hematolog|hemoterapia"],
  ["oncolog*|cancer|tumor|tumores|quimioterapia|radioterapia", "oncolog|cancer|radioterapia|quimioterapia"],
  ["infectolog*|vih|hiv", "infectolog"],
  ["podolog*|pedicur*|una encarnada|unas encarnadas|juanete*|callos", "podolog"],
  ["flebolog*|varices|varice", "flebolog|cirugia vascular|linfolog"],
  ["cirujano plastico|cirujana plastica|cirugia plastica|cirugia estetica", "plastica|cirugia estetica"],
  ["cirujan*|cirugia*|operacion|operarme", "cirugia|cirujan"],
  ["geriatr*|asilo*|abuelo|abuelos|adultos mayores|ancianos|hogar de ancianos|residencia de adultos mayores", "geriatr|adultos mayores|ancianos|abuelos"],
  ["discapacidad|discapacitados", "discapacidad|discapacitad|terapeutico|centro de dia"],
  ["veterinari*|mascota|mascotas|perro|gato", "veterinari"],
  ["enfermer*", "enfermeria|inyect"],
  ["inyectable*|inyeccion*|inyectar*|ponerme una inyeccion|vacunar*", "inyect|enfermeria|vacunat|vacunac"],
  ["estetica|botox|depilacion|cosmetolog*", "estetica|cosmetolog|depilacion"],
  ["medicina laboral|medico laboral|preocupacional*|examen preocupacional", "laboral|ocupacional"],
  ["medico clinico|medica clinica|clinica medica|medicina clinica|clinico|clinicos|medicina general|medico general|medica general|medico de cabecera|medica de cabecera|medico de familia|medicina familiar|generalista*|chequeo*|apto fisico|fiebre|gripe|resfrio|resfriado", "clinica medica|medicina clinica|medicina general|medicina familiar|medico clinico|medico general|medicina interna"],
  // Estudios
  ["laboratorio*|analisis|analisis de sangre|analisis clinicos|extraccion de sangre|sacarme sangre|sangre|bioquimic*", "laboratorio|bioquimic|bioanalisis|analisis clinicos"],
  ["ecografia*", "ecograf|diagnostico por imagenes|imagenes"],
  ["radiografia*|rayos|rayos x|placa|placas", "radiograf|radiolog|rayos|diagnostico por imagenes|imagenes"],
  ["resonancia*", "resonancia|diagnostico por imagenes|imagenes"],
  ["tomografia*", "tomograf|diagnostico por imagenes|imagenes"],
  ["mamografia*", "mamograf|diagnostico por imagenes|imagenes"],
  ["imagenes|diagnostico por imagen", "diagnostico por imagen|imagenes|radiolog|ecograf"],
  // Lugares
  ["vacuna*|vacunatorio*|vacunacion*|vacuna antigripal|vacuna de la gripe|vacuna para la gripe|antigripal", "vacunat|vacunac|calendario nacional"],
  ["hospital*", "hospital"],
  ["salita*|caps|centro de salud|centros de salud|posta sanitaria|centro de atencion primaria|atencion primaria", "salita|caps|centro de salud|centro municipal de salud|posta sanitaria|atencion primaria"],
  ["ambulancia*|traslado*", "ambulancia|traslado|emergencia"],
  ["guardia|guardias|urgencia*|urgente*|emergencia*|accidente|dolor de pecho|infarto|acv|no puedo respirar|intoxicacion", "guardia|24 h|emergencia|hospital", { blanda: true }],
  ["clinica|clinicas|sanatorio*", "clinica|sanatorio", { blanda: true, lugar: true }],
  ["consultorio*|policonsultorio*", "consultorio|policonsultorio|cons med|centro medico", { blanda: true }],
  ["centro medico|centros medicos|centro|centros|instituto|institutos", "centro|instituto|policonsultorio", { blanda: true, lugar: true }],
  ["medico|medicos|medica|medicas|doctor|doctores|doctora|doctoras|dr|dra|especialista*|profesional|profesionales", "medico|medica|dr |dra |profesional|centro medico", { blanda: true }],
  ["medicina", "medicina", { blanda: true }],
  // Comercios y productos
  ["farmacia*|pharmacy|farmaceutic*", "farmacia"],
  ["optica*|anteojo*|lentes|lente|gafas|lentes de contacto", "optica|anteojo|lente", { producto: true }],
  ["ortopedi*|silla de ruedas|sillas de ruedas|muleta*|baston|bastones|andador*|rodillera*|tobillera*|faja|fajas|plantilla*|cama ortopedica|colchon antiescaras|bota walker", "ortoped"],
  ["audifono*", "audifono|audiolog", { producto: true }],
  ["tensiometro*|aparato para la presion|aparato de presion|tomarme la presion|medir la presion", "tensiometro", { producto: true }],
  ["glucometro*|medidor de azucar|medidor de glucosa", "glucometro", { producto: true }],
  ["nebulizador*|nebulizar*", "nebulizador", { producto: true }],
  ["saturometro*|oximetro*", "oximetro|saturometro", { producto: true }],
  ["curita|curitas|aposito*|vendita*", "curita|aposito|venda", { producto: true }],
  ["panal|panales", "panal", { producto: true }],
  ["protector solar|bloqueador solar|bloqueador", "protector solar|proteccion solar", { producto: true }],
  ["leche de formula|leche maternizada", "leche de formula|formula", { producto: true }],
  ["remedio*|medicamento*|medicacion|medicinas|pastilla*|comprimido*|receta|recetas", "medicamento", { producto: true, remedio: true }],
  // Medicamentos comunes: si nadie lo tiene publicado, se ofrecen farmacias para consultar. Con marca, también se busca la droga.
  ["ibuprofeno|ibupirac|actron", "ibuprofeno|ibupirac|actron", { producto: true, remedio: true }],
  ["paracetamol|tafirol", "paracetamol|tafirol", { producto: true, remedio: true }],
  ["aspirina*|bayaspirina|aspirineta*", "aspirina|bayaspirina|aspirineta", { producto: true, remedio: true }],
  ["amoxicilina*|amoxidal", "amoxicilina|amoxidal", { producto: true, remedio: true }],
  ["enalapril|lotrial", "enalapril|lotrial", { producto: true, remedio: true }],
  ["levotiroxina|t4", "levotiroxina|t4 ", { producto: true, remedio: true }],
  ["clonazepam|rivotril", "clonazepam|rivotril", { producto: true, remedio: true }],
  ["insulina*", "insulina", { producto: true, remedio: true }],
  ...["omeprazol", "losartan", "metformina", "atorvastatina", "diclofenac", "loratadina", "salbutamol", "azitromicina", "cefalexina", "dexametasona", "prednisona", "betametasona", "alprazolam", "sertralina", "buscapina", "sertal", "dipirona", "naproxeno", "ketorolac", "amlodipina", "valsartan", "rosuvastatina", "pantoprazol", "ranitidina", "cetirizina", "anticonceptivo*", "antibiotico*", "analgesico*", "antialergico*", "antiinflamatorio*", "jarabe*"]
    .map((r) => [r, r.replace("*", ""), { producto: true, remedio: true }])
].map(([dice, busca, op = {}]) => ({ dice: dice.split("|"), busca: busca.split("|").map((x) => ` ${x}`), ...op }));

// Departamentos y zonas como los nombra la gente → cómo figuran en las fichas
const ZONAS = [
  ["mendoza capital|ciudad de mendoza|capital|ciudad", ["capital", "ciudad", "mendoza capital"]],
  ["godoy cruz|godoy", ["godoy cruz"]],
  ["guaymallen", ["guaymallen"]],
  ["las heras", ["las heras"]],
  ["maipu", ["maipu"]],
  ["chacras de coria|chacras", ["chacras"]],
  ["lujan de cuyo|lujan", ["lujan", "chacras"]],
  ["san rafael", ["san rafael"]],
  ["san martin", ["san martin"]],
  ["san carlos", ["san carlos"]],
  ["santa rosa", ["santa rosa"]],
  ["general alvear|alvear", ["general alvear"]],
  ["rivadavia", ["rivadavia"]],
  ["junin", ["junin"]],
  ["lavalle", ["lavalle"]],
  ["la paz", ["la paz"]],
  ["malargue", ["malargue"]],
  ["tunuyan", ["tunuyan"]],
  ["tupungato", ["tupungato"]],
  ["valle de uco", ["tunuyan", "tupungato", "san carlos"]],
  ["zona este", ["san martin", "junin", "rivadavia", "santa rosa", "la paz"]]
].map(([dice, es]) => ({ dice: dice.split("|"), es: es.map((z) => ` ${z} `) }));

const FRASES_VACIAS = ["sin turno", "cerca mio", "cerca de mi", "cerca de casa", "cerca tuyo", "de turno", "obra social", "por favor", "24 hs", "24 horas", "las 24"];
// «curitas con envío»: se busca «curitas» y van primero los que lo mandan
const PIDE_ENVIO = / (?:envios?(?: a domicilio)?|delivery|tiendas? online|comprar online)(?= )/g;
const VACIAS = new Set("a al el la los las un una unos unas de del en y o u e con sin por para que hay es mi me tengo tiene quiero busco buscar buscando necesito donde esta estan cerca hoy ahora ya manana abierta abierto abiertas abiertos dolor dolores duele duelen problema problemas control turno turnos atiende atienden atienda atencion algun alguna alguno buen buena bueno mejor consulta ver sacar comprar conseguir precio precios mendoza".split(" "));

const mismaPalabra = (w, d) => (d.endsWith("*") ? w.startsWith(d.slice(0, -1)) : w === d);
// ¿Las palabras desde i forman esta frase?
const enFrase = (ws, i, frase) => { const f = frase.split(" "); return i + f.length <= ws.length && f.every((d, k) => mismaPalabra(ws[i + k], d)) ? f.length : 0; };
const masLarga = (ws, i, lista) => { let mejor = null; for (const x of lista) for (const d of x.dice) { const n = enFrase(ws, i, d); if (n > (mejor?.n || 0)) mejor = { x, n }; } return mejor; };

// Raíz de una palabra suelta: plural y terminación de especialista («curitas» → «curita», «toxicólogo» → «toxicolog»)
const raiz = (w) => {
  const e = w.match(/^(.{3,}(?:olog|iatr))(?:[oa]s?|ias?)$/);
  if (e) return e[1];
  if (w.length > 5 && /[^aeiou]es$/.test(w)) return w.slice(0, -2);
  return w.length > 4 && w.endsWith("s") ? w.slice(0, -1) : w;
};

// Errores comunes: se compara por cómo suena («hoftalmologo», «sicologo», «farmasia») y hasta 1 o 2 letras de diferencia
const suena = (w) => w.replace(/^ps/, "s").replace(/ch/g, "1").replace(/h/g, "").replace(/qu/g, "k").replace(/c(?=[ei])/g, "s").replace(/[cq]/g, "k").replace(/z/g, "s").replace(/x/g, "s").replace(/v/g, "b").replace(/ll/g, "y").replace(/g(?=[ei])/g, "j").replace(/(.)\1/g, "$1");
function distancia(a, b, max) {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let ante = [], prev = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const fila = [i];
    for (let j = 1; j <= b.length; j++) {
      fila[j] = Math.min(prev[j] + 1, fila[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) fila[j] = Math.min(fila[j], ante[j - 2] + 1);
    }
    ante = prev; prev = fila;
  }
  return prev[b.length];
}
// Palabras completas que el buscador conoce, para corregir hacia ellas
const TERMINA = [[/(olog|iatr)$/, ["o", "a", "ia"]], [/^(kinesi|quinesi)$/, ["ologo", "ologa", "ologia"]], [/^otorrino$/, ["", "laringologo", "laringologia"]], [/^oftalm$/, ["ologo", "ologa", "ologia"]], [/^endocrin$/, ["ologo", "ologa", "ologia"]], [/^obstetr$/, ["a", "icia"]], [/^ortopedi$/, ["a"]], [/^enfermer$/, ["o", "a", "ia"]], [/^veterinari$/, ["o", "a"]], [/^cirujan$/, ["o", "a"]]];
const CONOCIDAS = [...new Set([...IDEAS, ...ZONAS].flatMap((x) => x.dice.flatMap((d) => d.split(" ").flatMap((w) => {
  if (!w.endsWith("*")) return [w];
  const r = w.slice(0, -1), t = TERMINA.find(([re]) => re.test(r));
  return t ? t[1].map((f) => r + f) : [r];
}))))].filter((w) => w.length > 3);

// Texto de cada ficha ya preparado (se calcula una vez por ficha)
const cache = new WeakMap();
function textoDe(item, tipo, vendedor) {
  const listo = cache.get(item);
  if (listo && listo.vendedor === vendedor) return listo;
  const zona = plano(`${item.zone || ""} ${item.area || ""} ${(item.address || "").split(",").slice(1).join(" ")}`);
  let nombre = plano(item.name), rubro, resto;
  if (tipo === "farmacia") { nombre = plano(`farmacia ${item.name}`); rubro = " farmacia "; resto = plano(`${item.area || ""} ${item.address || ""}`); }
  else if (tipo === "producto") { rubro = plano(item.category); resto = plano(`${item.marca || ""} ${item.descripcion || ""} ${vendedor || ""}`); }
  else {
    rubro = plano(`${item.category || ""} ${item.subtipo || ""} ${item.type === "profesional" ? "profesional" : ""}`);
    resto = plano([...(item.expertoEn || []), ...(item.tags || []), ...(item.especialidades || []), ...(item.servicios || []), item.guardia === true ? "guardia" : "", item.hours].map((x) => (typeof x === "string" ? x : x?.nombre || x?.name || "")).join(" , "));
  }
  // La dirección solo cuenta para palabras sueltas: buscar «remedios» no trae lo que está en la calle Remedios de Escalada
  const r = { vendedor, zona, nombre, rubro, resto, direccion: tipo === "producto" ? "" : plano([item.address, item.dentro?.nombre].filter(Boolean).join(" , ")), obras: plano((item.insurances || []).join(" , ")) };
  cache.set(item, r);
  return r;
}

const vocab = new WeakMap();
function palabrasDe(data) {
  const clave = data?.entities;
  if (!clave) return [];
  if (!vocab.has(clave)) {
    const s = new Set();
    const sumar = (t) => plano(t).split(" ").forEach((w) => w.length > 2 && s.add(w));
    clave.forEach((e) => { const x = textoDe(e); sumar(x.nombre + x.rubro + x.resto + x.obras + x.zona + x.direccion); });
    (data.pharmacies || []).forEach((p) => sumar(`${p.name} ${p.area} ${p.address}`));
    (data.products || []).forEach((p) => sumar(`${p.name} ${p.category} ${p.marca || ""} ${p.descripcion || ""}`));
    vocab.set(clave, [...s]);
  }
  return vocab.get(clave);
}

function corregir(w, delSitio) {
  const max = w.length > 7 ? 2 : 1, s = suena(w);
  let mejor = null;
  const probar = (c, extra) => { const d = distancia(s, suena(c), max) + extra; if (d <= max + extra && (!mejor || d < mejor.d)) mejor = { c, d }; };
  CONOCIDAS.forEach((c) => probar(c, 0));
  // hacia nombres propios, solo una letra de diferencia («colombia» no es «colonia»)
  delSitio.forEach((c) => c.length > 4 && suena(c)[0] === s[0] && distancia(s, suena(c), 1) <= 1 && probar(c, 0.5));
  return mejor?.c || null;
}

export function entender(q, data) {
  const escrito = plano(q).trim();
  let ws = escrito ? escrito.split(" ") : [];
  const sinEnvio = ` ${escrito} `.replace(PIDE_ENVIO, "").split(" ").filter(Boolean);
  const sacado = sinEnvio.length < ws.length, envio = sacado || / a domicilio /.test(` ${escrito} `);
  // Si solo escribió «envío a domicilio», eso es lo que busca
  if (sacado && sinEnvio.some((w) => !VACIAS.has(w))) ws = sinEnvio;
  const turno = / de turno | turno /.test(` ${escrito} `) && /farmac/.test(escrito);
  const abierto = / abiert[oa]s? /.test(` ${escrito} `);
  const grupos = [], zonas = [], sinEso = [];
  let corregido = false;
  const sitio = palabrasDe(data);
  const enSitio = (w) => { const r = raiz(w); return sitio.some((x) => x.startsWith(r) || (r.length > 5 && x.includes(r))); };
  const sumarIdea = (x, literal) => grupos.push({ ...x, literal: ` ${literal}` });

  for (let i = 0; i < ws.length;) {
    const z = masLarga(ws, i, ZONAS), idea = masLarga(ws, i, IDEAS);
    if (z && z.n >= (idea?.n || 0)) { zonas.push({ es: z.x.es, literal: ` ${ws.slice(i, i + z.n).join(" ")} ` }); i += z.n; continue; }
    if (idea) { sumarIdea(idea.x, idea.n === 1 ? raiz(ws[i]) : ws.slice(i, i + idea.n).join(" ")); i += idea.n; continue; }
    const frase = FRASES_VACIAS.find((f) => enFrase(ws, i, f));
    if (frase) { i += frase.split(" ").length; continue; }
    const w = ws[i];
    if (VACIAS.has(w) || w.length < 3) { i++; continue; }
    // A medio escribir («dentis»): se completa con lo que conoce
    const esta = enSitio(w);
    const completa = w.length > (esta ? 4 : 3) && IDEAS.find((x) => x.dice.some((d) => !d.includes(" ") && d.startsWith(w)));
    if (completa) { sumarIdea(completa, w); i++; continue; }
    if (!esta) {
      const c = w.length > 4 && corregir(w, sitio);
      if (c && c !== w) { ws = [...ws.slice(0, i), c, ...ws.slice(i + 1)]; corregido = true; continue; }
      sinEso.push(w);
    }
    grupos.push({ busca: [], literal: ` ${raiz(w)}`, suelta: raiz(w), noEsta: !esta });
    i++;
  }
  // Las palabras generales solo se exigen si no hay otra más precisa
  // y las que no están en ninguna ficha se dejan de lado si queda algo para buscar («tensiómetro omron»)
  const firmes = grupos.filter((g) => !g.blanda && !(g.noEsta && grupos.some((o) => !o.noEsta && !o.blanda)));
  const exigidos = firmes.length ? firmes : grupos.slice(0, 1);
  const literales = exigidos.map((g) => g.literal.trim()).join(" ");

  const valor = (g, t, tipo, item) => {
    if (g.lugar && item.type === "profesional") return 0;
    const lit = (x) => x.includes(g.literal) || (g.suelta?.length > 5 && x.includes(g.suelta));
    // Los productos sueltos no son «un pediatra» aunque digan Pediatría: valen por su nombre, y los servicios por su rubro
    const porIdea = tipo !== "producto" || g.producto || item.tipo === "servicio" ? g.busca : [];
    const es = (x) => porIdea.some((b) => x.includes(b));
    if (tipo === "producto" && !g.producto && !g.suelta && item.tipo !== "servicio") return lit(t.nombre) ? 4 : 0;
    return (lit(t.rubro) ? 7 : es(t.rubro) ? 4 : 0) + (lit(t.nombre) ? 6 : es(t.nombre) ? 3 : 0) + (lit(t.resto) ? 2 : es(t.resto) ? 1 : 0) + (g.suelta && (lit(t.obras) || lit(t.direccion)) ? 2 : 0);
  };

  const puntos = (item, tipo = "ficha", vendedor = "", { sinZona = false } = {}) => {
    if (!grupos.length && !zonas.length) return 1;
    const t = textoDe(item, tipo, vendedor);
    if (tipo === "producto" && !exigidos.length) return 0;
    let total = 1;
    for (const g of exigidos) {
      const v = valor(g, t, tipo, item);
      if (!v) return 0;
      total += v;
    }
    for (const g of grupos) if (!exigidos.includes(g)) total += valor(g, t, tipo, item) ? 2 : 0;
    if (tipo !== "producto") for (const z of zonas) {
      if (z.es.some((n) => t.zona.includes(n))) total += 2;
      else if (t.nombre.includes(z.literal)) total += 1; // «Hospital San Martín» puede estar en otra zona
      else if (!sinZona) return 0;
    }
    if (literales && t.nombre.includes(` ${literales}`)) total += 3;
    return item.demo ? total - 0.5 : total;
  };

  return {
    vacia: !grupos.length && !zonas.length,
    puntos, turno, abierto, envio,
    hayZona: zonas.length > 0,
    zona: !zonas.length ? "" : zonas[0].es.some((n) => n.includes("capital")) ? "Capital" : zonas[0].literal.trim(),
    remedio: exigidos.some((g) => g.remedio),
    // Palabras que no están en ninguna ficha, cuando igual se buscó por el resto
    sinEso: sinEso.filter((w) => !exigidos.some((g) => g.suelta === raiz(w))),
    corregida: corregido ? ws.join(" ").replace(/olog(o|a)(s?)\b/g, "ólog$1$2").replace(/ologia\b/g, "ología") : ""
  };
}

// ¿La ficha está en la zona elegida en «¿Dónde?»? «Ciudad», «Capital» y «Mendoza Capital» son lo mismo.
export function enZona(item, donde, tipo = "ficha") {
  if (!donde) return true;
  const d = plano(donde), z = ZONAS.find((x) => x.dice.includes(d.trim()));
  const t = textoDe(item, tipo).zona;
  return (z ? z.es : [d]).some((n) => t.includes(n));
}

// Los que corresponden, del más al menos relevante (si empatan, queda el orden que traían)
export const ordenados = (lista, puntosDe) => lista.map((x) => [x, puntosDe(x)]).filter(([, p]) => p > 0).sort((a, b) => b[1] - a[1]).map(([x]) => x);
