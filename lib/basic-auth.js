// Contraseña HTTP Basic para revisión interna.
// Si PORTAL_BASIC_PASSWORD está definida, todas las rutas la piden (cualquier usuario).
// Sin la variable no hace nada.

const crypto = require("crypto");

const REALM = 'Basic realm="Everlum - revision interna", charset="UTF-8"';

function same(provided, expected) {
  const a = crypto.createHash("sha256").update(provided, "utf8").digest();
  const b = crypto.createHash("sha256").update(expected, "utf8").digest();
  return crypto.timingSafeEqual(a, b);
}

function basicAuth(req, res, next) {
  const password = process.env.PORTAL_BASIC_PASSWORD;
  if (!password) return next();
  res.setHeader("X-Robots-Tag", "noindex, nofollow");
  const header = String(req.headers.authorization || "");
  if (header.startsWith("Basic ")) {
    const decoded = Buffer.from(header.slice(6), "base64").toString("utf8");
    const i = decoded.indexOf(":");
    if (i >= 0 && same(decoded.slice(i + 1), password)) return next();
  }
  res.setHeader("WWW-Authenticate", REALM);
  res.setHeader("Cache-Control", "no-store");
  res.status(401).type("text/plain").send("Acceso restringido.");
}

module.exports = basicAuth;
