// Acceso al portal de distribuidores con enlace mágico (sin contraseñas).
//
// - Enlace: token firmado con HMAC-SHA256 (PORTAL_SECRET), vence en 15 minutos,
//   un solo uso (nonce). En serverless el registro de nonces usados vive en la
//   memoria de cada instancia; para un solo uso estricto hace falta un almacén
//   compartido (Upstash Redis / Vercel KV).
// - Sesión: cookie HttpOnly, Secure, SameSite=Lax, firmada, 8 horas.

const crypto = require("crypto");

const LINK_TTL_MS = 15 * 60 * 1000;
const SESSION_TTL_MS = 8 * 60 * 60 * 1000;
const COOKIE = "ev_portal";
const DEV_SECRET = "solo-para-preview-no-usar-en-produccion";

function isProduction() {
  return process.env.VERCEL_ENV === "production";
}

function secret() {
  const s = (process.env.PORTAL_SECRET || "").trim();
  if (s.length >= 32) return s;
  if (isProduction()) throw new Error("PORTAL_SECRET no está definido en producción.");
  return DEV_SECRET;
}

function b64url(buf) {
  return Buffer.from(buf).toString("base64url");
}

function sign(payload) {
  const body = b64url(JSON.stringify(payload));
  const mac = crypto.createHmac("sha256", secret()).update(body).digest("base64url");
  return `${body}.${mac}`;
}

function verify(token) {
  if (typeof token !== "string" || token.length > 2000) return null;
  const [body, mac] = token.split(".");
  if (!body || !mac) return null;
  const expected = crypto.createHmac("sha256", secret()).update(body).digest("base64url");
  const a = Buffer.from(mac);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const data = JSON.parse(Buffer.from(body, "base64url").toString("utf8"));
    if (!data || typeof data.exp !== "number" || Date.now() > data.exp) return null;
    return data;
  } catch {
    return null;
  }
}

// ---------- Enlace mágico ----------

const mem = globalThis.__everlumPortal || (globalThis.__everlumPortal = { used: new Map(), hits: new Map() });

function createLoginToken(distributor) {
  return sign({
    t: "login",
    pid: distributor.partnerId,
    em: distributor.email.toLowerCase(),
    n: crypto.randomBytes(12).toString("base64url"),
    exp: Date.now() + LINK_TTL_MS,
  });
}

function consumeLoginToken(token) {
  const data = verify(token);
  if (!data || data.t !== "login") return null;
  const now = Date.now();
  for (const [nonce, exp] of mem.used) if (exp < now) mem.used.delete(nonce);
  if (mem.used.has(data.n)) return null;
  mem.used.set(data.n, data.exp);
  return data;
}

// ---------- Sesión ----------

function createSession(distributor) {
  return sign({
    t: "session",
    pid: distributor.partnerId,
    em: distributor.email.toLowerCase(),
    nm: distributor.nombre,
    co: distributor.empresa,
    sim: distributor.simulado ? 1 : 0,
    exp: Date.now() + SESSION_TTL_MS,
  });
}

function parseCookies(header) {
  const out = {};
  String(header || "")
    .split(";")
    .forEach((part) => {
      const i = part.indexOf("=");
      if (i > 0) out[part.slice(0, i).trim()] = decodeURIComponent(part.slice(i + 1).trim());
    });
  return out;
}

function readSession(req) {
  const data = verify(parseCookies(req.headers.cookie)[COOKIE]);
  if (!data || data.t !== "session") return null;
  return { partnerId: data.pid, email: data.em, nombre: data.nm, empresa: data.co, simulado: Boolean(data.sim) };
}

function setSessionCookie(res, value) {
  const secure = process.env.VERCEL ? "; Secure" : "";
  res.setHeader(
    "Set-Cookie",
    `${COOKIE}=${encodeURIComponent(value)}; Path=/registro-de-proyectos; HttpOnly; SameSite=Lax; Max-Age=${SESSION_TTL_MS / 1000}${secure}`
  );
}

function clearSessionCookie(res) {
  res.setHeader("Set-Cookie", `${COOKIE}=; Path=/registro-de-proyectos; HttpOnly; SameSite=Lax; Max-Age=0`);
}

// ---------- Rate limit (por IP, en memoria de la instancia) ----------

function clientIp(req) {
  const fwd = String(req.headers["x-forwarded-for"] || "").split(",")[0].trim();
  return (fwd || req.socket?.remoteAddress || "local").slice(0, 80);
}

function allow(key, limit, windowMs) {
  const now = Date.now();
  const hits = (mem.hits.get(key) || []).filter((t) => now - t < windowMs);
  if (hits.length >= limit) {
    mem.hits.set(key, hits);
    return false;
  }
  hits.push(now);
  mem.hits.set(key, hits);
  if (mem.hits.size > 5000) mem.hits.delete(mem.hits.keys().next().value);
  return true;
}

// ---------- Envío del correo ----------

function mailMode() {
  if (process.env.RESEND_API_KEY && process.env.PORTAL_MAIL_FROM) return "resend";
  return isProduction() ? "off" : "preview";
}

async function sendMagicLink(distributor, link) {
  const m = mailMode();
  if (m === "preview") {
    console.log("[registro][preview] enlace de acceso para", distributor.email, link);
    return { mode: m, shown: link };
  }
  if (m === "off") throw new Error("No hay proveedor de correo configurado.");
  const html = `<p>Hola ${distributor.nombre}:</p><p>Para registrar un proyecto en Everlum entra con este enlace. Vence en 15 minutos y solo funciona una vez.</p><p><a href="${link}">Entrar al registro de proyectos</a></p><p>Si no lo pediste, ignora este correo.</p>`;
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: process.env.PORTAL_MAIL_FROM,
      to: [distributor.email],
      subject: "Tu enlace para registrar proyectos en Everlum",
      html,
    }),
    signal: AbortSignal.timeout(10000),
  });
  if (!res.ok) throw new Error(`Resend HTTP ${res.status}`);
  return { mode: m };
}

module.exports = {
  createLoginToken,
  consumeLoginToken,
  createSession,
  readSession,
  setSessionCookie,
  clearSessionCookie,
  clientIp,
  allow,
  mailMode,
  sendMagicLink,
  LINK_TTL_MS,
};
