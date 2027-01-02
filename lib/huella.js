// Ingreso con huella, cara o PIN del dispositivo (passkeys). El teléfono o la compu comprueba quién es y firma; el sitio nunca recibe la huella.
import { api } from "./api";

const MARCA = "salud_argentina_huella_v1"; // en este dispositivo ya se activó: el botón va destacado
const aB64 = (b) => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const deB64 = (t) => Uint8Array.from(atob(t.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));
const marca = (admin) => MARCA + (admin ? "_admin" : "");

// Números de las huellas activadas en este dispositivo (puede haber más de una cuenta)
export const huellasDeAca = (admin = false) => { try { return JSON.parse(localStorage.getItem(marca(admin))) || []; } catch { return []; } };
const guardar = (ids, admin) => { try { localStorage.setItem(marca(admin), JSON.stringify([...new Set(ids)])); } catch {} };
export const anotarHuella = (id, admin = false) => guardar([...huellasDeAca(admin), id], admin);
export const olvidarHuella = (id, admin = false) => guardar(huellasDeAca(admin).filter((x) => x !== id), admin);

export const olvidarTodas = (admin = false) => guardar([], admin);

// ¿Este dispositivo puede? (tiene huella, cara o PIN configurado y el navegador lo permite)
export async function hayHuella() {
  try {
    return !!window.PublicKeyCredential && "getPublicKey" in window.AuthenticatorAttestationResponse.prototype
      && await window.PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable();
  } catch { return false; }
}

const explicar = (e, otro) => new Error(e?.name === "NotAllowedError" || e?.name === "AbortError" ? otro : e?.message || otro);

// Devuelve { pideClave: true } si antes hay que escribir la contraseña
export async function activarHuella({ admin = false, password = "" } = {}) {
  const r = await api("huella/activar-opciones", { method: "POST", admin, body: { password } });
  if (r.pideClave) return r;
  const o = r.opciones;
  let c;
  try {
    c = await navigator.credentials.create({ publicKey: {
      ...o, challenge: deB64(o.challenge), user: { ...o.user, id: deB64(o.user.id) },
      excludeCredentials: o.excludeCredentials.map((x) => ({ ...x, id: deB64(x.id) }))
    } });
  } catch (e) {
    if (e?.name === "InvalidStateError") throw new Error("En este dispositivo ya estaba activado. Salí de tu cuenta y probá entrar así.");
    throw explicar(e, "No se activó. Podés probar de nuevo cuando quieras.");
  }
  const publica = c.response.getPublicKey();
  if (!publica) throw new Error("Este dispositivo usa un formato que todavía no aceptamos");
  const r2 = await api("huella/activar", { method: "POST", admin, body: { cliente: aB64(c.response.clientDataJSON), autenticador: aB64(c.response.getAuthenticatorData()), publica: aB64(publica) } });
  anotarHuella(r2.id, admin);
  return { ok: true };
}

export async function entrarConHuella(admin = false) {
  const { opciones: o } = await api("huella/entrar-opciones", { method: "POST" });
  let c;
  try { c = await navigator.credentials.get({ publicKey: { ...o, challenge: deB64(o.challenge) } }); }
  catch (e) { throw explicar(e, "No se pudo entrar así. Si todavía no lo activaste, entrá con tu contraseña y activalo desde tu cuenta."); }
  const r = await api("huella/entrar", { method: "POST", body: { admin, id: aB64(c.rawId), cliente: aB64(c.response.clientDataJSON), autenticador: aB64(c.response.authenticatorData), firma: aB64(c.response.signature) } });
  anotarHuella(r.huella, !!r.superadmin);
  return r;
}
