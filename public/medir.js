// Cuenta las visitas para las estadísticas del superadmin (api/estadisticas.php). Va en todas las páginas, también en las guías.
// Sin cookies y sin datos de la persona: un número al azar por visita, que vence a los 30 minutos sin uso.
(function () {
  var CLAVE = "sa_visita_v1", ULTIMO = "sa_visita_tiempo_v1", MEDIA_HORA = 30 * 60e3, QUIETO = 2 * 60e3;
  if (navigator.webdriver) return;
  var guardado = function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } };
  var medible = function () {
    // Las visitas del superadmin no se cuentan
    return !/^\/(panel\/superadmin|admin|clave)(\/|$)/.test(location.pathname) && !guardado("salud_argentina_admin_token_v1");
  };
  var azar = function () {
    var a = new Uint8Array(20), s = ""; crypto.getRandomValues(a);
    for (var i = 0; i < 20; i++) s += "abcdefghijklmnopqrstuvwxyz012345"[a[i] % 32];
    return s;
  };
  var mandar = function (d) {
    var t = JSON.stringify(d), url = "/api/?r=visita";
    try { if (navigator.sendBeacon && navigator.sendBeacon(url, t)) return; } catch (e) {}
    try { fetch(url, { method: "POST", body: t, keepalive: true }).catch(function () {}); } catch (e) {}
  };

  var memoria = null; // si el navegador no deja guardar, la visita dura lo que dure la página
  var visita = function () {
    var v = memoria, ahora = Date.now(), nueva = false;
    try { v = JSON.parse(guardado(CLAVE)) || memoria; } catch (e) {}
    if (!v || !v.id || !(ahora - v.t < MEDIA_HORA)) {
      var hoy = new Date().toLocaleDateString("en-CA", { timeZone: "America/Argentina/Buenos_Aires" });
      v = { id: azar(), dia: hoy, previa: (v && v.dia) || "" }; nueva = true;
    }
    v.t = ahora; memoria = v;
    try { localStorage.setItem(CLAVE, JSON.stringify(v)); } catch (e) {}
    return { id: v.id, previa: v.previa, nueva: nueva };
  };

  var pagina = null; // { v, p, ruta, ms, dicho }: la que se está mirando
  var ultimoUso = Date.now(), ultimoTic = Date.now(), buscado = "";
  // Tiempo de estadía: solo cuenta con la página a la vista y la persona usándola (hasta 2 minutos sin tocar nada)
  var sumar = function () {
    var ahora = Date.now(), pasaron = ahora - ultimoTic; ultimoTic = ahora;
    // Un salto largo es el equipo suspendido, no lectura
    if (pagina && document.visibilityState === "visible" && ahora - ultimoUso < QUIETO && pasaron < 5000) pagina.ms += pasaron;
  };
  var avisarTiempo = function () {
    sumar(); if (!pagina) return;
    var s = Math.round(pagina.ms / 1000);
    if (s > pagina.dicho) { pagina.dicho = s; visita(); var d = { t: "tiempo", v: pagina.v, p: pagina.p, s: s }; try { localStorage.setItem(ULTIMO, JSON.stringify(d)); } catch (e) {} mandar(d); }
  };
  // Lo que se manda justo al salir de una página a veces no llega: la siguiente lo repite (el servidor se queda con el más alto)
  var repetirTiempo = function () {
    var d = guardado(ULTIMO); if (!d) return;
    try { localStorage.removeItem(ULTIMO); mandar(JSON.parse(d)); } catch (e) {}
  };
  var datos = function () { var id = new URLSearchParams(location.search).get("id"); return { r: location.pathname, id: id && /^\d+$/.test(id) ? id : "" }; };
  var buscar = function (q) {
    q = (q || "").trim().toLowerCase();
    if (q.length < 3 || q === buscado || !medible()) return;
    buscado = q; mandar({ t: "buscar", q: q });
  };
  var ver = function () {
    avisarTiempo(); pagina = null; repetirTiempo();
    if (!medible()) return;
    var v = visita(), d = datos(), sp = new URLSearchParams(location.search);
    d.t = "ver"; d.v = v.id; d.p = azar(); d.previa = v.previa;
    if (v.nueva) {
      var host = ""; try { host = new URL(document.referrer).hostname; } catch (e) {}
      if (host === location.hostname) host = "";
      d.origen = sp.get("utm_source") || host || (sp.get("fbclid") ? "facebook.com" : "");
      d.campania = sp.get("utm_campaign") || ""; d.pago = sp.get("gclid") ? "google" : "";
      d.tactil = navigator.maxTouchPoints > 1 ? 1 : 0;
      d.app = matchMedia("(display-mode: standalone)").matches || navigator.standalone ? 1 : 0;
    }
    ultimoUso = ultimoTic = Date.now();
    pagina = { v: v.id, p: d.p, ruta: d.r + "|" + d.id, ms: 0, dicho: 0 };
    mandar(d);
    if (/^\/(buscar|mapa|mercado|profesionales)\/?$/.test(d.r)) buscar(sp.get("q"));
  };
  // Al pasar de una página a otra sin recargar. Cambiar solo los filtros de la dirección no es otra página.
  var cambio = function () { setTimeout(function () { var d = datos(); if (!pagina || pagina.ruta.replace(/\/?\|/, "|") !== (d.r + "|" + d.id).replace(/\/?\|/, "|")) ver(); }, 0); };
  ["pushState", "replaceState"].forEach(function (f) { var o = history[f]; history[f] = function () { var r = o.apply(this, arguments); cambio(); return r; }; });
  addEventListener("popstate", cambio);
  addEventListener("pageshow", function (e) { if (e.persisted) ver(); });
  addEventListener("pagehide", avisarTiempo);
  document.addEventListener("visibilitychange", function () {
    if (document.visibilityState === "hidden") { sumarOculta(); return; }
    ultimoUso = ultimoTic = Date.now();
    // Volvió después de un rato largo: es otra visita
    var v = null; try { v = JSON.parse(guardado(CLAVE)); } catch (e) {}
    if (pagina && v && Date.now() - v.t > MEDIA_HORA) ver();
  });
  // Al ocultarse, lo último que estuvo a la vista todavía cuenta
  function sumarOculta() {
    var ahora = Date.now(), pasaron = ahora - ultimoTic; ultimoTic = ahora;
    if (pagina && ahora - ultimoUso < QUIETO && pasaron < 5000) pagina.ms += pasaron;
    avisarTiempo();
  }
  ["pointerdown", "pointermove", "keydown", "scroll", "touchstart"].forEach(function (e) { addEventListener(e, function () { ultimoUso = Date.now(); }, { passive: true, capture: true }); });
  setInterval(sumar, 1000);
  setInterval(avisarTiempo, 15000);

  // Contactos: WhatsApp, llamar, cómo llegar, mail y links a otros sitios
  document.addEventListener("click", function (e) {
    var a = e.target && e.target.closest && e.target.closest("a[href]"); if (!a || !medible() || /^\/panel\//.test(location.pathname)) return;
    var h = a.href, tipo = /^tel:/.test(h) ? "llamar" : /^mailto:/.test(h) ? "mail" : /^https:\/\/(wa\.me\/\d|api\.whatsapp\.com)/.test(h) ? "whatsapp"
      : /^https?:\/\/([^/]*\.)?(google\.[a-z.]+\/maps|maps\.|openstreetmap\.org)/.test(h) ? "mapa" : /^https?:/.test(h) && a.hostname !== location.hostname ? "sitio" : "";
    if (!tipo || a.closest(".leaflet-control-attribution")) return;
    var d = datos(); d.t = "accion"; d.a = tipo; mandar(d);
  }, true);
  // Buscadores que filtran mientras se escribe: vale lo que quedó escrito
  document.addEventListener("change", function (e) { if (e.target && e.target.hasAttribute && e.target.hasAttribute("data-medir-busqueda")) buscar(e.target.value); }, true);

  if (document.prerendering) document.addEventListener("prerenderingchange", ver, { once: true }); else ver();
})();
