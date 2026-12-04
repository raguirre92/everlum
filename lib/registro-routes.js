// Rutas del registro de proyectos (/registro-de-proyectos).

const express = require("express");
const multer = require("multer");
const odoo = require("./odoo");
const auth = require("./portal-auth");
const view = require("./registro");

const router = express.Router();
const BASE = view.BASE;

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: view.MAX_FILE_BYTES, files: 1, fields: 20, fieldSize: 10000 },
});

function isProduction() {
  return process.env.VERCEL_ENV === "production";
}

// En producción el portal no funciona sin Odoo (nunca con distribuidor simulado).
function available() {
  return !(isProduction() && odoo.mode() === "dry-run");
}

function dryRunFor(session) {
  return odoo.mode() !== "write" || Boolean(session && session.simulado);
}

function origin(req) {
  const host = req.headers["x-forwarded-host"] || req.headers.host;
  const proto = req.headers["x-forwarded-proto"] || (process.env.VERCEL ? "https" : "http");
  return `${proto}://${host}`;
}

router.use((req, res, next) => {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Robots-Tag", "noindex, nofollow");
  if (!available() && req.path !== "/municipios.json") return res.status(503).send(view.unavailablePage());
  next();
});

router.get("/municipios.json", (req, res) => {
  res.setHeader("Cache-Control", "public, max-age=86400");
  res.json(odoo.geo);
});

router.get("/", (req, res) => {
  const session = auth.readSession(req);
  if (!session) return res.send(view.loginPage({ dryRun: odoo.mode() === "dry-run" }));
  res.send(view.formPage({ session, dryRun: dryRunFor(session) }));
});

router.post("/acceso", express.urlencoded({ extended: false, limit: "10kb" }), async (req, res) => {
  const dryRun = odoo.mode() === "dry-run";
  if (req.body.sitio_web) return res.send(view.linkSentPage()); // honeypot: respuesta normal, sin acción
  const email = view.validEmail(req.body.email);
  if (!email) return res.status(400).send(view.loginPage({ error: "Escribe un correo válido.", email: req.body.email, dryRun }));
  const ip = auth.clientIp(req);
  if (!auth.allow(`acceso:${ip}`, 5, 15 * 60 * 1000) || !auth.allow(`acceso-mail:${email}`, 3, 15 * 60 * 1000)) {
    return res.status(429).send(view.loginPage({ error: "Demasiados intentos. Espera unos minutos.", email, dryRun }));
  }
  try {
    const distributor = await odoo.findPortalPartner(email);
    if (!distributor) {
      console.log("[registro] acceso pedido por un correo no habilitado");
      return res.send(view.linkSentPage({ denied: auth.mailMode() === "preview" }));
    }
    const token = auth.createLoginToken(distributor);
    const link = `${origin(req)}${BASE}/entrar?token=${encodeURIComponent(token)}`;
    const sent = await auth.sendMagicLink(distributor, link);
    res.send(view.linkSentPage({ shownLink: sent.shown || "" }));
  } catch (err) {
    console.error("[registro] error al pedir acceso:", err.message);
    res.status(502).send(view.loginPage({ error: "No pudimos procesar tu solicitud. Intenta de nuevo en unos minutos.", email, dryRun }));
  }
});

// GET solo muestra un botón: los antivirus de correo abren los enlaces y gastarían el token.
router.get("/entrar", (req, res) => {
  const token = String(req.query.token || "");
  if (!token) return res.redirect(BASE);
  res.send(view.confirmLoginPage(token));
});

router.post("/entrar", express.urlencoded({ extended: false, limit: "10kb" }), async (req, res) => {
  const data = auth.consumeLoginToken(String(req.body.token || ""));
  if (!data) return res.status(400).send(view.invalidLinkPage());
  try {
    // Se vuelve a consultar Odoo: si le quitaron el acceso en estos minutos, no entra.
    const distributor = await odoo.findPortalPartner(data.em);
    if (!distributor || distributor.partnerId !== data.pid) return res.status(403).send(view.invalidLinkPage());
    auth.setSessionCookie(res, auth.createSession(distributor));
    res.redirect(303, BASE);
  } catch (err) {
    console.error("[registro] error al entrar:", err.message);
    res.status(502).send(view.invalidLinkPage());
  }
});

router.post("/salir", (req, res) => {
  auth.clearSessionCookie(res);
  res.redirect(303, BASE);
});

function wantsJson(req) {
  return String(req.headers.accept || "").includes("application/json");
}

router.post("/", (req, res) => {
  const session = auth.readSession(req);
  if (!session) {
    if (wantsJson(req)) return res.status(401).json({ ok: false, error: "Sesión vencida." });
    return res.redirect(303, BASE);
  }
  upload.single("archivo")(req, res, async (uploadErr) => {
    const dryRun = dryRunFor(session);
    const body = req.body || {};
    const fail = (status, extra) => {
      if (wantsJson(req)) return res.status(status).json({ ok: false, ...extra });
      return res.status(status).send(view.formPage({ session, dryRun, ...extra }));
    };
    if (uploadErr) {
      const msg = uploadErr.code === "LIMIT_FILE_SIZE" ? "El archivo pesa más de 4 MB." : "No pudimos leer el archivo.";
      return fail(400, { values: {}, errors: { archivo: msg } });
    }
    if (body.sitio_web) return wantsJson(req) ? res.json({ ok: true }) : res.send(view.successPage({ result: null }));
    if (!auth.allow(`registro:${auth.clientIp(req)}`, 10, 10 * 60 * 1000) || !auth.allow(`registro-p:${session.partnerId}`, 10, 60 * 60 * 1000)) {
      return fail(429, { values: {}, errors: {}, formError: "Demasiados registros seguidos. Espera unos minutos." });
    }
    const { values, errors, file } = view.validateProject(body, req.file);
    if (Object.keys(errors).length) return fail(400, { values, errors });
    try {
      // Datos del distribuidor siempre desde Odoo (o el simulado en dry-run), nunca del formulario.
      const distributor = await odoo.findPortalPartner(session.email);
      if (!distributor || distributor.partnerId !== session.partnerId) {
        auth.clearSessionCookie(res);
        return fail(403, { values, errors: {}, formError: "Tu acceso ya no está habilitado." });
      }
      const result = await odoo.createDealRegistration(values, distributor, file, {
        acceptedAt: new Date(),
        pageUrl: `${origin(req)}${BASE}`,
      });
      if (wantsJson(req)) return res.json({ ok: true, ...result });
      res.send(view.successPage({ result }));
    } catch (err) {
      console.error("[registro] error al registrar:", err.message);
      fail(502, { values, errors: {}, formError: "No pudimos guardar el registro. Intenta de nuevo en unos minutos." });
    }
  });
});

module.exports = { router, BASE };
