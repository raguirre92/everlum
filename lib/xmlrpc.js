// Cliente XML-RPC mínimo para Odoo (sin dependencias).

function xmlEscape(value) {
  return String(value).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function encodeValue(value) {
  if (value === null || value === undefined) return "<value><boolean>0</boolean></value>";
  if (typeof value === "boolean") return `<value><boolean>${value ? 1 : 0}</boolean></value>`;
  if (typeof value === "number") {
    if (!Number.isFinite(value)) throw new Error("Número XML-RPC no finito.");
    return Number.isInteger(value) ? `<value><int>${value}</int></value>` : `<value><double>${value}</double></value>`;
  }
  if (typeof value === "string") return `<value><string>${xmlEscape(value)}</string></value>`;
  if (Array.isArray(value)) return `<value><array><data>${value.map(encodeValue).join("")}</data></array></value>`;
  if (typeof value === "object") {
    const members = Object.entries(value)
      .filter(([, v]) => v !== undefined)
      .map(([k, v]) => `<member><name>${xmlEscape(k)}</name>${encodeValue(v)}</member>`)
      .join("");
    return `<value><struct>${members}</struct></value>`;
  }
  throw new Error("Tipo XML-RPC no soportado.");
}

function encodeMethodCall(method, params) {
  const body = params.map((p) => `<param>${encodeValue(p)}</param>`).join("");
  return `<?xml version="1.0"?><methodCall><methodName>${xmlEscape(method)}</methodName><params>${body}</params></methodCall>`;
}

function decodeXml(text) {
  return text
    .replace(/&#x([0-9a-fA-F]+);/g, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&amp;/g, "&");
}

class Reader {
  constructor(source) {
    this.s = source;
    this.i = 0;
  }
  ws() {
    while (this.i < this.s.length && /\s/.test(this.s[this.i])) this.i += 1;
  }
  starts(t) {
    return this.s.startsWith(t, this.i);
  }
  expect(t) {
    this.ws();
    if (!this.starts(t)) throw new Error(`XML-RPC inválido cerca de ${this.i}.`);
    this.i += t.length;
  }
  until(t) {
    const at = this.s.indexOf(t, this.i);
    if (at < 0) throw new Error("XML-RPC truncado.");
    const out = this.s.slice(this.i, at);
    this.i = at + t.length;
    return out;
  }
  value() {
    this.expect("<value>");
    this.ws();
    if (!this.starts("<")) return decodeXml(this.until("</value>"));
    const out = this.typed();
    this.expect("</value>");
    return out;
  }
  typed() {
    const m = /^<([A-Za-z0-9.:]+)(\s[^>]*)?(\/)?>/.exec(this.s.slice(this.i));
    if (!m) throw new Error("XML-RPC sin tipo.");
    const tag = m[1];
    this.i += m[0].length;
    if (m[3] === "/") return tag === "nil" || tag === "ex:nil" ? null : "";
    if (tag === "struct") return this.struct();
    if (tag === "array") return this.array();
    const text = this.until(`</${tag}>`);
    if (tag === "int" || tag === "i4" || tag === "i8") return parseInt(text.trim(), 10);
    if (tag === "double") return Number(text.trim());
    if (tag === "boolean") return text.trim() === "1" || text.trim().toLowerCase() === "true";
    if (tag === "nil" || tag === "ex:nil") return null;
    return decodeXml(text);
  }
  struct() {
    const out = {};
    for (;;) {
      this.ws();
      if (this.starts("</struct>")) {
        this.expect("</struct>");
        return out;
      }
      this.expect("<member>");
      this.expect("<name>");
      const name = decodeXml(this.until("</name>"));
      out[name] = this.value();
      this.expect("</member>");
    }
  }
  array() {
    this.expect("<data>");
    const items = [];
    for (;;) {
      this.ws();
      if (this.starts("</data>")) {
        this.expect("</data>");
        this.expect("</array>");
        return items;
      }
      items.push(this.value());
    }
  }
}

function parseMethodResponse(xml) {
  const r = new Reader(xml.trim());
  r.ws();
  if (r.starts("<?xml")) r.until("?>");
  r.expect("<methodResponse>");
  r.ws();
  if (r.starts("<fault>")) {
    r.expect("<fault>");
    const fault = r.value();
    throw new Error((fault && fault.faultString) || "Error de Odoo.");
  }
  r.expect("<params>");
  r.expect("<param>");
  return r.value();
}

module.exports = { encodeMethodCall, parseMethodResponse };
