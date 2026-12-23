"use client";

import { useEffect, useState } from "react";
import { KEYS } from "./store";

// Idiomas del sitio. El texto en español es la clave: si falta una traducción, se ve en español.
export const LANGS = [["es", "Español", "ES"], ["en", "English", "EN"], ["pt", "Português", "PT"]];
const EVENT = "sa:lang";

export function getLang() {
  try { const l = JSON.parse(localStorage.getItem(KEYS.PREFS) || "{}").lang; if (LANGS.some(([k]) => k === l)) return l; } catch {}
  try { const n = (navigator.language || "").slice(0, 2); if (n === "en" || n === "pt") return n; } catch {}
  return "es";
}

export function setLang(l) {
  try { localStorage.setItem(KEYS.PREFS, JSON.stringify({ ...JSON.parse(localStorage.getItem(KEYS.PREFS) || "{}"), lang: l })); } catch {}
  document.documentElement.lang = l;
  window.dispatchEvent(new CustomEvent(EVENT, { detail: l }));
}

// const { t, lang } = useT();  t("Buscar") → "Search" / "Buscar"
// t("Resultados para {q}", { q }) reemplaza {q}.
export function useT() {
  const [lang, setL] = useState("es");
  useEffect(() => {
    const l = getLang(); setL(l); document.documentElement.lang = l;
    const on = (e) => setL(e.detail);
    window.addEventListener(EVENT, on);
    return () => window.removeEventListener(EVENT, on);
  }, []);
  const t = (s, vars) => {
    let out = lang === "es" ? s : (DICT[s] && DICT[s][lang === "en" ? 0 : 1]) || s;
    if (vars) for (const k in vars) out = out.split(`{${k}}`).join(vars[k]);
    return out;
  };
  return { t, lang, locale: lang === "en" ? "en-US" : lang === "pt" ? "pt-BR" : "es-AR" };
}

// "español": ["English", "Português"]
const DICT = {
  // Encabezado y menú
  "Idioma": ["Language", "Idioma"],
  "Activar notificaciones": ["Turn on notifications", "Ativar notificações"],
  "Notificaciones": ["Notifications", "Notificações"],
  "Instalar la app": ["Install the app", "Instalar o app"],
  "Descargá la app": ["Get the app", "Baixe o app"],
  "Ingresar": ["Log in", "Entrar"],
  "Salir": ["Log out", "Sair"],
  "Sumá tu consultorio o negocio": ["List your practice or business", "Cadastre seu consultório ou negócio"],
  "Tu navegador no permite notificaciones.": ["Your browser doesn't support notifications.", "Seu navegador não permite notificações."],
  "¡Listo! Te vamos a avisar de tus turnos y farmacias de turno.": ["Done! We'll let you know about your appointments and on-duty pharmacies.", "Pronto! Vamos avisar sobre suas consultas e farmácias de plantão."],
  "Las notificaciones quedaron desactivadas.": ["Notifications are turned off.", "As notificações ficaram desativadas."],
  "Para instalarla: en el menú del navegador elegí \"Agregar a pantalla de inicio\".": ["To install it: in your browser menu choose \"Add to Home Screen\".", "Para instalar: no menu do navegador escolha \"Adicionar à tela inicial\"."],
  "Inicio": ["Home", "Início"],
  "Buscar": ["Search", "Buscar"],
  "Mapa": ["Map", "Mapa"],
  "Ajustes": ["Settings", "Ajustes"],
  "Cuenta": ["Account", "Conta"],
  "Menú": ["Menu", "Menu"],
  "Tamaño de letra": ["Text size", "Tamanho da letra"],
  "Letra": ["Text", "Letra"],
  "Normal": ["Normal", "Normal"],
  "Grande": ["Large", "Grande"],
  "Muy grande": ["Extra large", "Muito grande"],
  "Modo claro": ["Light mode", "Modo claro"],
  "Modo oscuro": ["Dark mode", "Modo escuro"],
  "Claro / oscuro": ["Light / dark", "Claro / escuro"],

  // Inicio
  "Hola": ["Hi", "Olá"],
  "Buen día": ["Good morning", "Bom dia"],
  "Buenas tardes": ["Good afternoon", "Boa tarde"],
  "Buenas noches": ["Good evening", "Boa noite"],
  "Toda la salud cerca tuyo,": ["All of healthcare near you,", "Toda a saúde perto de você,"],
  "en un solo mapa.": ["on a single map.", "em um só mapa."],
  "¿Qué buscás?": ["What are you looking for?", "O que você procura?"],
  "Consultorio": ["Doctor's office", "Consultório"],
  "Especialidad": ["Specialty", "Especialidade"],
  "Obra social": ["Health insurance", "Plano de saúde"],
  "Buscá por|especialidad u obra social": ["Search by|specialty or insurance", "Busque por|especialidade ou plano"],
  "¿Sos profesional de la salud?": ["Are you a health professional?", "Você é profissional de saúde?"],
  "Sumate gratis": ["Join for free", "Cadastre-se grátis"],
  "Profesional": ["Professional", "Profissional"],
  "Farmacia": ["Pharmacy", "Farmácia"],
  "Farmacia de turno": ["On-duty pharmacy", "Farmácia de plantão"],
  "Hospital": ["Hospital", "Hospital"],
  "Clínica o centro": ["Clinic or center", "Clínica ou centro"],
  "Negocio": ["Shop", "Loja"],
  "Producto": ["Product", "Produto"],
  "Ver en el mapa": ["See on the map", "Ver no mapa"],
  "Profesionales": ["Professionals", "Profissionais"],
  "Clínicas y guardias": ["Clinics and ER", "Clínicas e pronto-socorro"],
  "Farmacias de turno": ["On-duty pharmacies", "Farmácias de plantão"],
  "Vacunatorios": ["Vaccination centers", "Postos de vacinação"],
  "Especialidad u obra social": ["Specialty or health insurance", "Especialidade ou plano de saúde"],
  "Especialidad, obra social o nombre": ["Specialty, insurance or name", "Especialidade, plano de saúde ou nome"],
  "¿Dónde?": ["Where?", "Onde?"],
  "¿Dónde? Todas": ["Where? All", "Onde? Todas"],
  "Buscalo por mí": ["Find it for me", "Busque para mim"],
  "Dr. Sal busca por vos, escribiendo o por audio": ["Dr. Sal searches for you, by text or voice", "Dr. Sal busca por você, por texto ou áudio"],
  "Probá:": ["Try:", "Experimente:"],
  "“farmacia de turno abierta ahora” · “dentista de urgencia en Godoy Cruz” · “vacuna antigripal sin turno”": ["“on-duty pharmacy open now” · “emergency dentist in Godoy Cruz” · “flu shot, no appointment”", "“farmácia de plantão aberta agora” · “dentista de urgência em Godoy Cruz” · “vacina da gripe sem agendamento”"],
  "lugares y profesionales": ["places and professionals", "locais e profissionais"],
  "zonas en {p}": ["areas in {p}", "zonas em {p}"],
  "el país": ["the country", "o país"],
  "Directo": ["Direct", "Direto"],
  "contacto sin intermediarios": ["contact, no middlemen", "contato sem intermediários"],
  "Servicios|destacados": ["Featured|services", "Serviços|em destaque"],
  "Productos|destacados": ["Featured|products", "Produtos|em destaque"],
  "Buscá por|obra social": ["Search by|health insurance", "Busque por|plano de saúde"],
  "Buscá por|especialidad": ["Search by|specialty", "Busque por|especialidade"],
  "Buscá por|zona": ["Search by|area", "Busque por|zona"],
  "Ver todos": ["See all", "Ver todos"],
  "Ver todas": ["See all", "Ver todas"],
  "Ver todas ({n})": ["See all ({n})", "Ver todas ({n})"],
  "Ver menos": ["See less", "Ver menos"],
  "Todo": ["All", "Tudo"],
  "Turno hoy": ["Appointment today", "Consulta hoje"],
  "Teleconsulta": ["Telehealth", "Teleconsulta"],
  "Acepta OSEP": ["Takes OSEP", "Aceita OSEP"],
  "Acepta PAMI": ["Takes PAMI", "Aceita PAMI"],
  "Abierto ahora": ["Open now", "Aberto agora"],
  "Destacado": ["Featured", "Destaque"],
  "Productos": ["Products", "Produtos"],
  "Servicio": ["Service", "Serviço"],
  "En stock": ["In stock", "Em estoque"],
  "Sin stock": ["Out of stock", "Sem estoque"],
  "Hay stock": ["In stock", "Em estoque"],
  "Entrá al Market: farmacias, ópticas y ortopedias con precios y stock →": ["Visit the Market: pharmacies, opticians and orthopedic stores with prices and stock →", "Entre no Market: farmácias, óticas e ortopedias com preços e estoque →"],
  "Ver el mapa": ["See the map", "Ver o mapa"],
  "Llamar a {n}": ["Call {n}", "Ligar para {n}"],
  "lugar": ["place", "local"],
  "lugares": ["places", "locais"],
  "Sos profesional": ["Are you a professional?", "Você é profissional?"],
  "Publicá tu ficha gratis: CV, especialidades, agenda y turnos online.": ["Publish your free profile: CV, specialties, schedule and online booking.", "Publique seu perfil grátis: currículo, especialidades, agenda e consultas online."],
  "Publicá tu ficha gratis": ["Publish your free profile", "Publique seu perfil grátis"],
  "Tenés una clínica o salita": ["Do you run a clinic?", "Você tem uma clínica ou posto?"],
  "Servicios, guardia, obras sociales y tu equipo en el mapa.": ["Services, ER, insurance and your team on the map.", "Serviços, pronto-socorro, planos e sua equipe no mapa."],
  "Ver mi panel": ["Go to my dashboard", "Ver meu painel"],
  "Tenés un comercio": ["Do you have a store?", "Você tem uma loja?"],
  "Farmacia, óptica u ortopedia: planes de Básico a Tienda.": ["Pharmacy, optician or orthopedic store: plans from Basic to Store.", "Farmácia, ótica ou ortopedia: planos do Básico ao Loja."],
  "Guía de salud": ["Health guide", "Guia de saúde"],
  "Farmacias": ["Pharmacies", "Farmácias"],
  "La información no reemplaza la consulta médica · En emergencias llamá al": ["This information does not replace seeing a doctor · In an emergency call", "As informações não substituem a consulta médica · Em emergências ligue"],
  "Clínica médica": ["General medicine", "Clínica médica"],
  "Pediatría": ["Pediatrics", "Pediatria"],
  "Odontología": ["Dentistry", "Odontologia"],
  "Psicología": ["Psychology", "Psicologia"],
  "Ginecología": ["Gynecology", "Ginecologia"],
  "Traumatología": ["Orthopedics", "Ortopedia"],
  "Kinesiología": ["Physical therapy", "Fisioterapia"],
  "Nutrición": ["Nutrition", "Nutrição"],
  "Cardiología": ["Cardiology", "Cardiologia"],
  "Dermatología": ["Dermatology", "Dermatologia"],
  "Oftalmología": ["Ophthalmology", "Oftalmologia"],
  "Fonoaudiología": ["Speech therapy", "Fonoaudiologia"],

  // Buscar
  "Profesionales y especialidades": ["Professionals and specialties", "Profissionais e especialidades"],
  "Clínicas y centros": ["Clinics and centers", "Clínicas e centros"],
  "Hospitales": ["Hospitals", "Hospitais"],
  "Maternidades": ["Maternity hospitals", "Maternidades"],
  "Para chicos": ["For kids", "Para crianças"],
  "Para chicos y maternidad": ["Kids and maternity", "Crianças e maternidade"],
  "Maternidad": ["Maternity", "Maternidade"],
  "Inyectable": ["Injections", "Injetáveis"],
  "Todos los negocios": ["All shops", "Todas as lojas"],
  "Todos los productos": ["All products", "Todos os produtos"],
  "Vacunatorio": ["Vaccination center", "Posto de vacinação"],
  "Todavía no hay maternidades marcadas en esta zona. Las clínicas pueden marcarlo en su ficha.": ["No maternity hospitals marked in this area yet. Clinics can mark it on their page.", "Ainda não há maternidades marcadas nesta região. As clínicas podem marcar isso na sua página."],
  "Comercios y servicios": ["Stores and services", "Lojas e serviços"],
  "Profesional, especialidad, clínica, farmacia o producto": ["Professional, specialty, clinic, pharmacy or product", "Profissional, especialidade, clínica, farmácia ou produto"],
  "Qué buscás": ["What you're looking for", "O que você procura"],
  "Más cerca": ["Nearest", "Mais perto"],
  "De turno / guardia": ["On duty / ER", "De plantão / pronto-socorro"],
  "Con stock": ["In stock", "Com estoque"],
  "Rubro": ["Category", "Categoria"],
  "Todos los rubros": ["All categories", "Todas as categorias"],
  "Zona": ["Area", "Zona"],
  "Todas las zonas": ["All areas", "Todas as zonas"],
  "Ordenar": ["Sort", "Ordenar"],
  "Más relevantes": ["Most relevant", "Mais relevantes"],
  "Más cerca primero": ["Nearest first", "Mais perto primeiro"],
  "Mejor puntuados": ["Top rated", "Mais bem avaliados"],
  "Menor precio": ["Lowest price", "Menor preço"],
  "Mayor precio": ["Highest price", "Maior preço"],
  "Por zona": ["By area", "Por zona"],
  "Por nombre (A-Z)": ["By name (A-Z)", "Por nome (A-Z)"],
  "Resultados para": ["Results for", "Resultados para"],
  "Toda la guía": ["The whole guide", "Todo o guia"],
  " en {d}": [" in {d}", " em {d}"],
  "Productos con stock": ["Products in stock", "Produtos com estoque"],
  "No encontramos productos con eso. Probá en el Market.": ["We didn't find products for that. Try the Market.", "Não encontramos produtos com isso. Tente no Market."],
  "Abierto": ["Open", "Aberto"],
  "Cerrado": ["Closed", "Fechado"],
  "a {k}": ["{k} away", "a {k}"],
  "No hay especialistas cargados con eso todavía. Mirá los lugares de abajo.": ["No specialists listed for that yet. Check the places below.", "Ainda não há especialistas com isso. Veja os locais abaixo."],
  "Hospitales con guardia": ["Hospitals with ER", "Hospitais com pronto-socorro"],
  "No encontramos hospitales con eso.": ["We didn't find hospitals for that.", "Não encontramos hospitais com isso."],
  "Clínicas y centros con guardia": ["Clinics and centers with ER", "Clínicas e centros com pronto-socorro"],
  "Clínicas, hospitales y centros": ["Clinics, hospitals and centers", "Clínicas, hospitais e centros"],
  "No encontramos lugares con eso.": ["We didn't find places for that.", "Não encontramos locais com isso."],
  "No encontramos farmacias con esos filtros.": ["We didn't find pharmacies with those filters.", "Não encontramos farmácias com esses filtros."],
  "Te mostramos resultados para «{q}».": ["Showing results for “{q}”.", "Mostrando resultados para “{q}”."],
  "No encontramos «{q}». Te mostramos lo más parecido.": ["We didn't find “{q}”. Here is the closest match.", "Não encontramos “{q}”. Mostramos o mais parecido."],
  "No hay resultados en esa zona. Te mostramos los de toda la provincia.": ["No results in that area. Showing the whole province.", "Não há resultados nessa zona. Mostramos os de toda a província."],
  "Todavía ninguna farmacia publicó ese medicamento. Podés consultar en estas:": ["No pharmacy has listed that medicine yet. You can ask at these:", "Nenhuma farmácia publicou esse medicamento ainda. Você pode consultar nestas:"],
  "Todavía no tenemos «{q}» en la guía. Probá con otra palabra o mirá estos lugares, que pueden orientarte:": ["We don't have “{q}” in the guide yet. Try another word or check these places, which can point you in the right direction:", "Ainda não temos “{q}” no guia. Tente outra palavra ou veja estes locais, que podem orientar você:"],
  "Filtros y orden": ["Filters and sorting", "Filtros e ordem"],
  "Ocultar filtros": ["Hide filters", "Ocultar filtros"],
  "Centros médicos": ["Medical centers", "Centros médicos"],
  "Hoy": ["Today", "Hoje"],
  "Mañana": ["Tomorrow", "Amanhã"],
  "Elegir otro día": ["Choose another day", "Escolher outro dia"],
  "Cargando…": ["Loading…", "Carregando…"],
  "Todavía no tenemos los turnos de ese día.": ["We don't have the schedule for that day yet.", "Ainda não temos os plantões desse dia."],
  "Ver el cronograma oficial": ["See the official schedule", "Ver a escala oficial"],
  "Buscar {n} en el mapa": ["Find {n} on the map", "Buscar {n} no mapa"],
  "Cronograma del Ministerio de Salud de Mendoza. Puede haber cambios: si podés, llamá antes de ir.": ["Schedule from the Mendoza Ministry of Health. It may change: call before you go if you can.", "Escala do Ministério da Saúde de Mendoza. Pode mudar: se puder, ligue antes de ir."],
  "Ayer": ["Yesterday", "Ontem"],
  "Día y noche": ["Day and night", "Dia e noite"],
  "Hasta las 24 hs": ["Until midnight", "Até as 24 h"],
  "Hasta las 22 hs": ["Until 10 pm", "Até as 22 h"],
  "De madrugada puede seguir atendiendo la farmacia que estaba de turno ayer.": ["In the early morning, yesterday's on-duty pharmacy may still be the one open.", "De madrugada, a farmácia de plantão de ontem ainda pode estar atendendo."],
  "El cronograma no indica farmacias de turno ese día en esta zona.": ["The schedule doesn't list an on-duty pharmacy that day in this area.", "A escala não indica farmácias de plantão nesse dia nesta zona."],
  "Ver las más cercanas a mí": ["Show the nearest to me", "Ver as mais próximas de mim"],
  "✓ De la más cercana a la más lejana": ["✓ Nearest to farthest", "✓ Da mais próxima à mais distante"],
  "Ya cerró": ["Already closed", "Já fechou"],
  "Otras {n} de turno, sin distancia porque no pudimos confirmar dónde quedan": ["Another {n} on duty, without distance because we couldn't confirm where they are", "Outras {n} de plantão, sem distância porque não conseguimos confirmar onde ficam"]
};
