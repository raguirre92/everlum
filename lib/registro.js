// Registro de proyectos para distribuidores y proyectistas: validación y vistas.

const { layout, pageHero, esc, PRIVACY } = require("./render");
const { geo, findEstado, findMunicipio, TIPO_PROYECTO, TIPO_CLIENTE, normalizeTipoProyecto } = require("./odoo");

const BASE = "/registro-de-proyectos";
const MAX_FILE_BYTES = 4 * 1024 * 1024; // Vercel limita el cuerpo de la petición a ~4.5 MB
const FILE_TYPES = {
  "application/pdf": [".pdf"],
  "image/jpeg": [".jpg", ".jpeg"],
  "image/png": [".png"],
  "image/webp": [".webp"],
};
const EMAIL_RE = /^[^\s@<>()[\]\\,;:"]+@[^\s@<>()[\]\\,;:"]+\.[a-z]{2,}$/i;

function clean(value, max) {
  return String(value ?? "")
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .trim()
    .slice(0, max);
}

function validEmail(value) {
  const v = clean(value, 254).toLowerCase();
  return EMAIL_RE.test(v) ? v : "";
}

function sniffMime(buffer) {
  if (!buffer || buffer.length < 12) return "";
  if (buffer.slice(0, 5).toString("latin1") === "%PDF-") return "application/pdf";
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) return "image/jpeg";
  if (buffer.slice(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "image/png";
  if (buffer.slice(0, 4).toString("latin1") === "RIFF" && buffer.slice(8, 12).toString("latin1") === "WEBP") return "image/webp";
  return "";
}

/** Valida en servidor. Devuelve { values, errors, file }. */
function validateProject(body, file) {
  const v = {
    clienteFinal: clean(body.cliente_final, 160),
    estado: clean(body.estado, 2),
    municipio: clean(body.municipio, 3),
    tipoProyecto: normalizeTipoProyecto(body.tipo_proyecto),
    tipoCliente: clean(body.tipo_cliente, 20),
    tipoClienteOtro: clean(body.tipo_cliente_otro, 120),
    descripcion: clean(body.descripcion, 5000),
    aviso: body.aviso === "si",
  };
  const errors = {};
  const estado = findEstado(v.estado);
  if (!estado) errors.estado = "Elige el estado.";
  else if (!findMunicipio(estado, v.municipio)) errors.municipio = "Elige el municipio.";
  if (!TIPO_PROYECTO[v.tipoProyecto]) errors.tipo_proyecto = "Elige interior, exterior o ambos.";
  if (!TIPO_CLIENTE[v.tipoCliente]) errors.tipo_cliente = "Elige el tipo de cliente.";
  if (v.tipoCliente === "otro" && v.tipoClienteOtro.length < 2) errors.tipo_cliente_otro = "Escribe el tipo de cliente.";
  if (v.tipoCliente !== "otro") v.tipoClienteOtro = "";
  if (v.descripcion.length < 10) errors.descripcion = "Describe el proyecto (mínimo 10 caracteres).";
  if (!v.aviso) errors.aviso = "Necesitamos tu aceptación del aviso de privacidad.";

  let safeFile = null;
  if (file && file.size > 0) {
    const ext = (file.originalname.match(/\.[a-z0-9]+$/i) || [""])[0].toLowerCase();
    const sniffed = sniffMime(file.buffer);
    if (file.size > MAX_FILE_BYTES) errors.archivo = "El archivo pesa más de 4 MB.";
    else if (!sniffed || !FILE_TYPES[sniffed].includes(ext)) errors.archivo = "Sube un PDF, JPG, PNG o WEBP.";
    else {
      const name = clean(file.originalname.normalize("NFC").replace(/[\\/:*?"<>|]+/g, "_"), 120) || `archivo${ext}`;
      safeFile = { originalname: name, mimetype: sniffed, size: file.size, buffer: file.buffer };
    }
  }
  return { values: v, errors, file: safeFile };
}

// ---------- Vistas ----------

const hero = () => pageHero("Registro de proyectos", "hero-2.jpg");

function page(title, inner, scripts) {
  const body = `${hero()}
  <section class="page-section rp"><div class="wrap narrow">${inner}</div></section>`;
  return layout({ title: `${title} – Everlum`, active: "", body, noindex: true, scripts });
}

function previewBanner(text) {
  return `<p class="rp-banner" role="note"><strong>Vista previa.</strong> ${text}</p>`;
}

function honeypot() {
  return `<div class="rp-hp" aria-hidden="true"><label>Sitio web<input type="text" name="sitio_web" tabindex="-1" autocomplete="off"></label></div>`;
}

function loginPage({ error = "", email = "", dryRun = false } = {}) {
  const inner = `
    <p class="kicker">Distribuidores y proyectistas</p>
    <h2>Registra tus proyectos con Everlum</h2>
    <p>Entra con el correo que tienes registrado con nosotros. Te enviaremos un enlace de acceso, sin contraseña.</p>
    ${dryRun ? previewBanner("No se consulta Odoo: cualquier correo entra como distribuidor de prueba. Usa uno que empiece con <em>nohabilitado</em> para ver el rechazo.") : ""}
    ${error ? `<p class="rp-error" role="alert">${esc(error)}</p>` : ""}
    <form class="rp-form" action="${BASE}/acceso" method="post" novalidate>
      ${honeypot()}
      <label class="rp-field full">Correo electrónico
        <input type="email" name="email" value="${esc(email)}" required autocomplete="email" maxlength="254" placeholder="tucorreo@empresa.com">
      </label>
      <button class="btn" type="submit">Enviar enlace de acceso</button>
    </form>
    <p class="rp-note">¿Aún no eres distribuidor Everlum? <a href="/#contacto">Escríbenos</a>.</p>`;
  return page("Registro de proyectos", inner);
}

function linkSentPage({ shownLink = "", denied = false } = {}) {
  const inner = `
    <h2>Revisa tu correo</h2>
    <p>Si tu correo está habilitado para registrar proyectos, te llegará un enlace de acceso. Vence en 15 minutos y solo funciona una vez.</p>
    ${shownLink ? previewBanner(`En esta vista previa no se envían correos. Este es el enlace que llegaría: <a href="${esc(shownLink)}">Entrar al registro de proyectos</a>`) : ""}
    ${denied ? previewBanner("Este correo no está habilitado; en producción no se envía nada y el mensaje es el mismo.") : ""}
    <p><a href="${BASE}">Volver</a></p>`;
  return page("Revisa tu correo", inner);
}

function confirmLoginPage(token) {
  const inner = `
    <h2>Entrar al registro de proyectos</h2>
    <p>Confirma para abrir tu sesión.</p>
    <form action="${BASE}/entrar" method="post">
      <input type="hidden" name="token" value="${esc(token)}">
      <button class="btn" type="submit">Entrar</button>
    </form>`;
  return page("Entrar", inner);
}

function invalidLinkPage() {
  return page(
    "Enlace no válido",
    `<h2>Este enlace ya no es válido</h2><p>Puede haber vencido o ya se usó. Pide uno nuevo.</p><a class="btn" href="${BASE}">Pedir otro enlace</a>`
  );
}

function unavailablePage() {
  return page(
    "No disponible",
    `<h2>El registro de proyectos no está disponible por ahora</h2><p>Escríbenos a <a href="mailto:info@everlum.com.mx">info@everlum.com.mx</a>.</p>`
  );
}

function checkbox(name, value, label, checked) {
  return `<label class="rp-choice"><input type="checkbox" name="${name}" value="${value}" ${checked ? "checked" : ""}> ${label}</label>`;
}

function tipoProyectoChecked(current, value) {
  return current === value || current === "interior_exterior";
}

function err(errors, key) {
  return errors[key] ? `<span class="rp-field-error" id="e-${key}">${esc(errors[key])}</span>` : "";
}

function formPage({ session, values = {}, errors = {}, dryRun = false, formError = "" }) {
  const estados = geo.estados
    .map((e) => `<option value="${e.cve}" ${values.estado === e.cve ? "selected" : ""}>${esc(e.nombre)}</option>`)
    .join("");
  const estado = findEstado(values.estado);
  const municipios = estado
    ? estado.municipios
        .map(([cve, nombre]) => `<option value="${cve}" ${values.municipio === cve ? "selected" : ""}>${esc(nombre)}</option>`)
        .join("")
    : "";
  const tipos = Object.entries(TIPO_CLIENTE)
    .map(([k, label]) => `<option value="${k}" ${values.tipoCliente === k ? "selected" : ""}>${label}</option>`)
    .join("");
  const hasErrors = Object.keys(errors).length > 0;

  const inner = `
    <p class="kicker">Distribuidores y proyectistas</p>
    <h2>Registra un proyecto</h2>
    ${dryRun ? previewBanner("Modo de prueba: el registro no se envía a Odoo; al enviar verás exactamente lo que se mandaría.") : ""}
    <div class="rp-who">
      <dl>
        <div><dt>Empresa</dt><dd>${esc(session.empresa)}</dd></div>
        <div><dt>Nombre</dt><dd>${esc(session.nombre)}</dd></div>
        <div><dt>Correo</dt><dd>${esc(session.email)}</dd></div>
      </dl>
      <form action="${BASE}/salir" method="post"><button class="rp-link" type="submit">Cerrar sesión</button></form>
    </div>
    ${hasErrors ? `<p class="rp-error" role="alert">Revisa los campos marcados.</p>` : ""}
    ${formError ? `<p class="rp-error" role="alert">${esc(formError)}</p>` : ""}
    <form class="rp-form" action="${BASE}" method="post" enctype="multipart/form-data" novalidate data-max-bytes="${MAX_FILE_BYTES}">
      ${honeypot()}
      <label class="rp-field full">Cliente final <span class="rp-opt">(opcional)</span>
        <input name="cliente_final" value="${esc(values.clienteFinal)}" maxlength="160" placeholder="Nombre de la empresa o persona">
      </label>
      <label class="rp-field">Estado del cliente final
        <select name="estado" id="rp-estado" required aria-describedby="e-estado">
          <option value="">Elige el estado</option>${estados}
        </select>${err(errors, "estado")}
      </label>
      <label class="rp-field">Municipio
        <select name="municipio" id="rp-municipio" required ${estado ? "" : "disabled"} aria-describedby="e-municipio">
          <option value="">${estado ? "Elige el municipio" : "Primero elige el estado"}</option>${municipios}
        </select>${err(errors, "municipio")}
      </label>
      <fieldset class="rp-field full" id="rp-tipo-proyecto" aria-describedby="e-tipo_proyecto"><legend>Tipo de proyecto <span class="rp-opt">(puedes marcar ambos)</span></legend>
        <div class="rp-choices">${checkbox("tipo_proyecto", "interior", "Interior", tipoProyectoChecked(values.tipoProyecto, "interior"))}${checkbox("tipo_proyecto", "exterior", "Exterior", tipoProyectoChecked(values.tipoProyecto, "exterior"))}</div>
        ${err(errors, "tipo_proyecto")}
      </fieldset>
      <label class="rp-field">Tipo de cliente
        <select name="tipo_cliente" id="rp-tipo-cliente" required>
          <option value="">Elige una opción</option>${tipos}
        </select>${err(errors, "tipo_cliente")}
      </label>
      <label class="rp-field" id="rp-otro-wrap" ${values.tipoCliente === "otro" ? "" : "hidden"}>¿Qué tipo de cliente?
        <input name="tipo_cliente_otro" id="rp-otro" value="${esc(values.tipoClienteOtro)}" maxlength="120" ${values.tipoCliente === "otro" ? "required" : ""}>
        ${err(errors, "tipo_cliente_otro")}
      </label>
      <label class="rp-field full">Descripción del proyecto
        <textarea name="descripcion" rows="6" maxlength="5000" required placeholder="Alcance, áreas, cantidad aproximada de luminarias, fechas, etc.">${esc(values.descripcion)}</textarea>
        ${err(errors, "descripcion")}
      </label>
      <label class="rp-field full">Planos o fotos <span class="rp-opt">(opcional: PDF, JPG, PNG o WEBP, máximo 4 MB)</span>
        <input type="file" name="archivo" id="rp-archivo" accept=".pdf,.jpg,.jpeg,.png,.webp,application/pdf,image/jpeg,image/png,image/webp">
        <span class="rp-help">¿Tu archivo pesa más? Envíalo después a tu asesor o compártelo con un enlace en la descripción.</span>
        ${err(errors, "archivo")}
      </label>
      <label class="rp-check full">
        <input type="checkbox" name="aviso" value="si" ${values.aviso ? "checked" : ""} required>
        <span>He leído y acepto el <a href="${PRIVACY}" target="_blank" rel="noopener noreferrer">Aviso de Privacidad</a>.</span>
      </label>
      ${err(errors, "aviso")}
      <button class="btn" type="submit">Registrar proyecto</button>
    </form>`;
  return page("Registro de proyectos", inner, ["/js/registro.js?v=2"]);
}

function successPage({ result }) {
  const payload = result && result.dryRun
    ? `${previewBanner("No se envió nada a Odoo. Esto es exactamente lo que se mandaría:")}
       <pre class="rp-payload">${esc(JSON.stringify(result.payload, null, 2))}</pre>`
    : "";
  const inner = `
    <p class="form-ok" role="status">Recibimos el registro de tu proyecto. Tu asesor de Everlum lo revisará y te contactará.</p>
    ${payload}
    <p><a class="btn" href="${BASE}">Registrar otro proyecto</a></p>`;
  return page("Proyecto registrado", inner);
}

module.exports = {
  BASE,
  MAX_FILE_BYTES,
  validEmail,
  validateProject,
  loginPage,
  linkSentPage,
  confirmLoginPage,
  invalidLinkPage,
  unavailablePage,
  formPage,
  successPage,
};
