// Adaptador de Odoo para el registro de proyectos (Eversol, company_id 2).
//
// Modos:
//  - DRY-RUN (por defecto): faltan ODOO_URL / ODOO_DB / ODOO_UID / ODOO_API_KEY.
//    No hay ninguna llamada a Odoo. La búsqueda del distribuidor usa un contacto
//    simulado y el registro solo se arma, se registra en el log y se devuelve.
//  - LECTURA: con las cuatro variables, la búsqueda del distribuidor es real
//    (solo search_read). El registro sigue en dry-run.
//  - ESCRITURA: además REGISTRO_ODOO_WRITE=1. Crea crm.lead e ir.attachment.

const crypto = require("crypto");
const { encodeMethodCall, parseMethodResponse } = require("./xmlrpc");
const geo = require("../data/mx-estados-municipios.json");

const COMPANY_ID = 2; // EVERSOL
const COUNTRY_MX = 156;
const MEDIUM_SITIO_WEB = 17;

const MODELS = new Set(["res.partner", "crm.lead", "ir.attachment"]);
const READ_METHODS = new Set(["search_read"]);
const WRITE_METHODS = new Set(["create"]);

function envInt(name, fallback) {
  const raw = (process.env[name] || "").trim();
  if (!raw) return fallback;
  const n = Number(raw);
  return Number.isInteger(n) && n > 0 ? n : fallback;
}

function settings() {
  return {
    portalField: (process.env.ODOO_PORTAL_FIELD || "x_habilitar_portal").trim(),
    teamId: envInt("REGISTRO_TEAM_ID", 1), // "Sales": el equipo que hoy usa Eversol
    userId: envInt("REGISTRO_USER_ID", 0) || false, // sin asignar hasta que Rafa decida
    tagId: envInt("REGISTRO_TAG_ID", 0) || false, // etiqueta "Registro de proyecto" (por crear)
    stageId: envInt("REGISTRO_STAGE_ID", 0) || false, // vacío: Odoo usa la primera etapa
  };
}

function config() {
  const url = (process.env.ODOO_URL || "").trim().replace(/\/+$/, "");
  const db = (process.env.ODOO_DB || "").trim();
  const apiKey = (process.env.ODOO_API_KEY || "").trim();
  const uid = Number(process.env.ODOO_UID);
  if (!url || !db || !apiKey || !Number.isInteger(uid) || uid <= 0) return null;
  return { url, db, uid, apiKey };
}

function mode() {
  if (!config()) return "dry-run";
  return process.env.REGISTRO_ODOO_WRITE === "1" ? "write" : "read";
}

function redact(text) {
  const key = (process.env.ODOO_API_KEY || "").trim();
  let out = String(text || "");
  if (key) out = out.split(key).join("***");
  return out;
}

async function executeKw(model, method, args, kwargs = {}) {
  const cfg = config();
  if (!cfg) throw new Error("Odoo no está configurado (dry-run).");
  if (!MODELS.has(model)) throw new Error("Modelo fuera de la lista permitida.");
  if (WRITE_METHODS.has(method)) {
    if (mode() !== "write") throw new Error("Escritura en Odoo deshabilitada.");
  } else if (!READ_METHODS.has(method)) {
    throw new Error("Método fuera de la lista permitida.");
  }
  const callKwargs = {
    ...kwargs,
    context: { allowed_company_ids: [COMPANY_ID], default_company_id: COMPANY_ID, ...(kwargs.context || {}) },
  };
  const xml = encodeMethodCall("execute_kw", [cfg.db, cfg.uid, cfg.apiKey, model, method, args, callKwargs]);
  const res = await fetch(`${cfg.url}/xmlrpc/2/object`, {
    method: "POST",
    headers: { "Content-Type": "text/xml" },
    body: xml,
    signal: AbortSignal.timeout(15000),
  });
  const text = await res.text();
  if (!res.ok) throw new Error(`Odoo HTTP ${res.status}: ${redact(text).slice(0, 300)}`);
  try {
    return parseMethodResponse(text);
  } catch (err) {
    throw new Error(redact(err.message).slice(0, 500));
  }
}

// ---------- Distribuidor ----------

function m2oName(value) {
  return Array.isArray(value) && typeof value[1] === "string" ? value[1] : "";
}
function m2oId(value) {
  return Array.isArray(value) && typeof value[0] === "number" ? value[0] : null;
}

function toDistributor(row) {
  const empresa =
    row.commercial_company_name ||
    m2oName(row.parent_id) ||
    (row.is_company ? row.name : "") ||
    m2oName(row.commercial_partner_id);
  return {
    partnerId: row.id,
    nombre: row.name || "",
    empresa: empresa || row.name || "",
    email: String(row.email || "").trim(),
    commercialPartnerId: m2oId(row.commercial_partner_id) || row.id,
    simulado: false,
  };
}

function mockDistributor(email) {
  // Solo en dry-run. Cualquier correo entra como distribuidor habilitado,
  // salvo los que empiezan con "nohabilitado", para probar el rechazo.
  if (/^nohabilitado/i.test(email)) return null;
  return {
    partnerId: 999999,
    nombre: "Contacto Demo",
    empresa: "Distribuidora Demo S.A. de C.V.",
    email,
    commercialPartnerId: 999998,
    simulado: true,
  };
}

/**
 * Busca un contacto habilitado para el portal por correo (solo lectura).
 * Habilitado = el contacto o su empresa (commercial_partner_id) tienen el campo de portal en True.
 * Contactos compartidos (company_id vacío) o de Eversol.
 */
async function findPortalPartner(email) {
  const clean = String(email || "").trim().toLowerCase();
  if (!clean) return null;
  if (mode() === "dry-run") return mockDistributor(clean);
  const { portalField } = settings();
  const domain = [
    ["email", "=ilike", clean],
    ["active", "=", true],
    ["company_id", "in", [false, COMPANY_ID]],
    "|",
    [portalField, "=", true],
    [`commercial_partner_id.${portalField}`, "=", true],
  ];
  const rows = await executeKw("res.partner", "search_read", [domain], {
    fields: ["id", "name", "email", "is_company", "parent_id", "commercial_partner_id", "commercial_company_name"],
    order: "is_company asc, id asc",
    limit: 5,
  });
  if (!Array.isArray(rows) || !rows.length) return null;
  return toDistributor(rows[0]);
}

// ---------- Registro ----------

const TIPO_PROYECTO = { interior: "Interior", exterior: "Exterior", interior_exterior: "Interior y exterior" };

/** Normaliza tipo_proyecto (string o array de checkboxes) a interior, exterior o interior_exterior. */
function normalizeTipoProyecto(raw) {
  const list = (Array.isArray(raw) ? raw : [raw]).map((x) => String(x ?? "").trim().toLowerCase());
  if (list.includes("interior_exterior")) return "interior_exterior";
  const interior = list.includes("interior");
  const exterior = list.includes("exterior");
  if (interior && exterior) return "interior_exterior";
  if (interior) return "interior";
  if (exterior) return "exterior";
  return "";
}
const TIPO_CLIENTE = {
  industrial: "Industrial",
  vialidad: "Vialidad",
  residencial: "Residencial",
  comercial: "Comercial",
  municipal: "Municipal",
  otro: "Otro",
};

function findEstado(cve) {
  return geo.estados.find((e) => e.cve === cve) || null;
}
function findMunicipio(estado, cveMun) {
  if (!estado) return null;
  const row = estado.municipios.find((m) => m[0] === cveMun);
  return row ? { cve: row[0], nombre: row[1] } : null;
}

function htmlEsc(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function odooNow(date = new Date()) {
  return date.toISOString().slice(0, 19).replace("T", " "); // UTC, formato de Odoo
}

/** Arma los valores de crm.lead. input ya viene validado. */
function buildLeadVals(input, distributor, meta = {}) {
  const s = settings();
  const estado = findEstado(input.estado);
  const municipio = findMunicipio(estado, input.municipio);
  const tipoCliente =
    input.tipoCliente === "otro" ? `Otro: ${input.tipoClienteOtro}` : TIPO_CLIENTE[input.tipoCliente];
  const lugar = `${municipio ? municipio.nombre : ""}, ${estado ? estado.nombre : ""}`;
  const titulo = input.clienteFinal ? input.clienteFinal : lugar;

  const rows = [
    ["Distribuidor", `${distributor.empresa} (${distributor.nombre}, ${distributor.email})`],
    ["Cliente final", input.clienteFinal || "No indicado"],
    ["Ubicación", `${lugar} (INEGI ${input.estado}${input.municipio})`],
    ["Tipo de proyecto", TIPO_PROYECTO[input.tipoProyecto]],
    ["Tipo de cliente", tipoCliente],
    ["Archivo adjunto", meta.attachmentName || "Sin archivo"],
  ];
  const description =
    `<p><strong>Registro de proyecto desde everlum.com.mx</strong></p><ul>` +
    rows.map(([k, v]) => `<li><strong>${htmlEsc(k)}:</strong> ${htmlEsc(v)}</li>`).join("") +
    `</ul><p><strong>Descripción del proyecto:</strong></p><p>${htmlEsc(input.descripcion).replace(/\n/g, "<br>")}</p>`;

  const vals = {
    type: "opportunity",
    name: `Registro de proyecto – ${distributor.empresa} – ${titulo}`.slice(0, 250),
    company_id: COMPANY_ID,
    team_id: s.teamId,
    user_id: s.userId,
    partner_id: distributor.partnerId,
    email_from: distributor.email,
    contact_name: distributor.nombre,
    partner_name: distributor.empresa,
    country_id: COUNTRY_MX,
    state_id: estado ? estado.odoo_state_id : false,
    city: municipio ? municipio.nombre : false,
    medium_id: MEDIUM_SITIO_WEB,
    description,
    x_studio_tipo_venta: "Iluminacion",
    x_studio_de_dnde_llego: "Sitio Web",
    x_web_aviso_privacidad: odooNow(meta.acceptedAt),
    x_web_pagina: meta.pageUrl || false,
    // Campos nuevos (por crear en Odoo). Si no existen, se reintenta sin ellos;
    // la información sigue completa en la descripción.
    x_registro_cliente_final: input.clienteFinal || false,
    x_registro_tipo_proyecto: input.tipoProyecto,
    x_registro_tipo_cliente: input.tipoCliente,
    x_registro_tipo_cliente_otro: input.tipoCliente === "otro" ? input.tipoClienteOtro : false,
    x_registro_municipio_inegi: `${input.estado}${input.municipio}`,
  };
  if (s.tagId) vals.tag_ids = [[6, 0, [s.tagId]]];
  if (s.stageId) vals.stage_id = s.stageId;
  if (!vals.user_id) delete vals.user_id;
  return vals;
}

function buildAttachmentVals(file) {
  if (!file) return null;
  return {
    name: file.originalname,
    res_model: "crm.lead",
    res_id: "<id del crm.lead creado>",
    mimetype: file.mimetype,
    company_id: COMPANY_ID,
    type: "binary",
    datas: file.buffer.toString("base64"),
  };
}

function summarizeAttachment(vals, file) {
  if (!vals) return null;
  return {
    ...vals,
    datas: `<base64 de ${file.size} bytes, sha256 ${crypto.createHash("sha256").update(file.buffer).digest("hex")}>`,
  };
}

function isCustomFieldFault(msg) {
  return /x_[a-z0-9_]+/i.test(msg) || /invalid field|unknown field|does not exist/i.test(msg);
}

function without(vals, prefix) {
  return Object.fromEntries(Object.entries(vals).filter(([k]) => !k.startsWith(prefix)));
}

async function createWithFallback(model, vals) {
  const attempts = [vals, without(vals, "x_registro_"), without(vals, "x_")];
  let lastErr;
  for (const payload of attempts) {
    try {
      return await executeKw(model, "create", [payload]);
    } catch (err) {
      lastErr = err;
      if (!isCustomFieldFault(err.message)) throw err;
      console.error("[registro] Odoo rechazó campos x_; se reintenta sin ellos");
    }
  }
  throw lastErr;
}

/**
 * Crea el registro. En dry-run o lectura no escribe: devuelve el payload exacto.
 */
async function createDealRegistration(input, distributor, file, meta = {}) {
  const leadVals = buildLeadVals(input, distributor, { ...meta, attachmentName: file && file.originalname });
  const attachmentVals = buildAttachmentVals(file);
  const currentMode = mode();
  if (currentMode !== "write" || distributor.simulado) {
    const payload = {
      modo: currentMode === "write" ? "dry-run (distribuidor simulado)" : "dry-run",
      odoo: "No se envió nada a Odoo.",
      llamadas: [
        { model: "crm.lead", method: "create", vals: leadVals },
        ...(attachmentVals
          ? [{ model: "ir.attachment", method: "create", vals: summarizeAttachment(attachmentVals, file) }]
          : []),
      ],
    };
    console.log("[registro][dry-run]", JSON.stringify(payload));
    return { dryRun: true, payload };
  }
  const leadId = await createWithFallback("crm.lead", leadVals);
  let attachmentId = null;
  if (attachmentVals) {
    try {
      attachmentId = await executeKw("ir.attachment", "create", [{ ...attachmentVals, res_id: leadId }]);
    } catch (err) {
      console.error("[registro] no se pudo adjuntar el archivo al lead", leadId, redact(err.message));
    }
  }
  return { dryRun: false, leadId, attachmentId };
}

module.exports = { mode, findPortalPartner, createDealRegistration, buildLeadVals, geo, findEstado, findMunicipio, TIPO_PROYECTO, TIPO_CLIENTE, normalizeTipoProyecto };
