const fs = require("fs");
const path = require("path");
const https = require("https");

const root = path.join(__dirname, "..");
const imgDir = path.join(root, "public", "images");
const dataDir = path.join(root, "data");
fs.mkdirSync(imgDir, { recursive: true });
fs.mkdirSync(dataDir, { recursive: true });

const images = {
  "logo.png": "https://everlum.com.mx/wp-content/uploads/2025/05/everlum-logo.png",
  "logo-white.png": "https://everlum.com.mx/wp-content/uploads/2025/05/everlum-logo-blanco.png",
  "hero-1.jpg": "https://everlum.com.mx/wp-content/uploads/2026/03/arnaud-mariat-6-fSU7-L90U-unsplash.jpg",
  "hero-2.jpg": "https://everlum.com.mx/wp-content/uploads/2025/06/Banner-Home.jpg",
  "hero-3.jpg": "https://everlum.com.mx/wp-content/uploads/2026/03/claudio-schwarz-B5Uxl-QEGOE-unsplash-1.jpg",
  "prod-cyliane.png": "https://everlum.com.mx/wp-content/uploads/2025/05/iluminacion-industrial.png",
  "prod-cali.png": "https://everlum.com.mx/wp-content/uploads/2025/05/areas-peligrosas.png",
  "prod-sole.png": "https://everlum.com.mx/wp-content/uploads/2025/10/lamparas-solares-1.png",
  "prod-apollo.png": "https://everlum.com.mx/wp-content/uploads/2025/10/apollo-1.png",
  "cat-industrial.jpg": "https://everlum.com.mx/wp-content/uploads/2025/05/iluminacion-industrial-3.jpg",
  "cat-peligrosas.jpg": "https://everlum.com.mx/wp-content/uploads/2025/05/areas-peligrosas.jpg",
  "cat-solares.jpg": "https://everlum.com.mx/wp-content/uploads/2025/10/luminarias-solares-scaled.jpg",
  "cat-interior.jpg": "https://everlum.com.mx/wp-content/uploads/2026/03/iluminacion.jpg",
  "cat-exterior.jpg": "https://everlum.com.mx/wp-content/uploads/2025/05/iluminacion-exterior.jpg",
  "cat-retail.jpg": "https://everlum.com.mx/wp-content/uploads/2025/05/retail-y-de-acento.jpg",
  "cat-publico.jpg": "https://everlum.com.mx/wp-content/uploads/2025/05/alumbrado-publico.jpg",
  "cat-emergencia.jpg": "https://everlum.com.mx/wp-content/uploads/2025/05/iluminacion-emergencia.jpg",
  "about.jpg": "https://everlum.com.mx/wp-content/uploads/2025/06/nosotros-pag-home-.jpg",
  "banner-calidad.jpg": "https://everlum.com.mx/wp-content/uploads/2025/05/banner-fondo.jpg",
  "blog-1.jpg": "https://everlum.com.mx/wp-content/uploads/2025/05/nosotros-banner.jpg",
  "blog-2.jpg": "https://everlum.com.mx/wp-content/uploads/2025/05/1686336274_en-idei-club-p-light-industry-factory-dizain-30.jpg",
  "blog-3.jpg": "https://everlum.com.mx/wp-content/uploads/2025/05/AdobeStock_946392347-2048x1152-1.jpeg",
  "project-1.jpeg": "https://everlum.com.mx/wp-content/uploads/2025/07/WhatsApp-Image-2025-07-09-at-4.09.04-PM-3.jpeg",
  "project-2.jpeg": "https://everlum.com.mx/wp-content/uploads/2025/07/WhatsApp-Image-2025-07-09-at-4.09.04-PM-4.jpeg",
  "project-3.jpeg": "https://everlum.com.mx/wp-content/uploads/2025/07/WhatsApp-Image-2025-07-09-at-4.09.04-PM-5.jpeg",
  "project-4.jpeg": "https://everlum.com.mx/wp-content/uploads/2025/07/WhatsApp-Image-2025-07-09-at-4.09.04-PM-6.jpeg",
  "project-5.jpeg": "https://everlum.com.mx/wp-content/uploads/2025/07/WhatsApp-Image-2025-07-09-at-4.09.05-PM.jpeg",
  "project-6.jpeg": "https://everlum.com.mx/wp-content/uploads/2025/07/WhatsApp-Image-2025-06-27-at-9.38.52-PM-1.jpeg",
  "project-7.jpeg": "https://everlum.com.mx/wp-content/uploads/2025/07/WhatsApp-Image-2025-06-27-at-9.38.52-PM.jpeg",
  "project-8.jpeg": "https://everlum.com.mx/wp-content/uploads/2025/07/WhatsApp-Image-2025-07-07-at-3.58.27-PM.jpeg",
  "project-9.jpeg": "https://everlum.com.mx/wp-content/uploads/2025/07/WhatsApp-Image-2025-07-07-at-3.58.30-PM.jpeg",
  "project-10.jpeg": "https://everlum.com.mx/wp-content/uploads/2025/07/WhatsApp-Image-2025-07-09-at-4.09.02-PM.jpeg",
};

function get(url, redirects = 0) {
  return new Promise((resolve, reject) => {
    const req = https.get(url, { headers: { "User-Agent": "Mozilla/5.0 EverlumLocalCopy" } }, (res) => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location && redirects < 5) {
        const next = new URL(res.headers.location, url).href;
        res.resume();
        resolve(get(next, redirects + 1));
        return;
      }
      if (res.statusCode !== 200) {
        res.resume();
        reject(new Error(`${res.statusCode} ${url}`));
        return;
      }
      const chunks = [];
      res.on("data", (c) => chunks.push(c));
      res.on("end", () => resolve(Buffer.concat(chunks)));
    });
    req.on("error", reject);
  });
}

function htmlToLines(html) {
  const main = html.match(/<main[\s\S]*?<\/main>/i);
  let chunk = main ? main[0] : html;
  chunk = chunk.replace(/<script[\s\S]*?<\/script>/gi, "").replace(/<style[\s\S]*?<\/style>/gi, "");
  chunk = chunk.replace(/<br\s*\/?>/gi, "\n").replace(/<\/(p|h1|h2|h3|li|div)>/gi, "\n");
  chunk = chunk.replace(/<[^>]+>/g, "");
  chunk = chunk
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#8211;/g, "–")
    .replace(/&#8217;/g, "’")
    .replace(/&#8220;/g, "“")
    .replace(/&#8221;/g, "”")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">");
  return chunk
    .split("\n")
    .map((l) => l.replace(/\s+/g, " ").trim())
    .filter((l) => l.length > 1);
}

async function main() {
  const jobs = Object.entries(images).map(async ([name, url]) => {
    const dest = path.join(imgDir, name);
    if (fs.existsSync(dest) && fs.statSync(dest).size > 1000) {
      console.log("skip", name);
      return;
    }
    const buf = await get(url);
    fs.writeFileSync(dest, buf);
    console.log("img", name, buf.length);
  });

  const pages = {
    nosotros: "https://everlum.com.mx/nosotros/",
    faq: "https://everlum.com.mx/faq/",
    blog: "https://everlum.com.mx/blog/",
    post1: "https://everlum.com.mx/2025/05/16/por-que-elegir-a-everlum-como-tu-proveedor-de-luminarias-led/",
    post2: "https://everlum.com.mx/2025/05/16/como-mejorar-la-eficiencia-energetica-en-edificios-con-led/",
    post3: "https://everlum.com.mx/2025/05/16/iluminacion-para-espacios-industriales-retos-y-soluciones/",
  };

  const texts = {};
  const pageJobs = Object.entries(pages).map(async ([key, url]) => {
    const buf = await get(url);
    texts[key] = htmlToLines(buf.toString("utf8")).slice(0, 120);
    console.log("page", key, texts[key].length);
  });

  const results = await Promise.allSettled([...jobs, ...pageJobs]);
  const failed = results.filter((r) => r.status === "rejected");
  failed.forEach((r) => console.error("FAIL", r.reason && r.reason.message));
  fs.writeFileSync(path.join(dataDir, "scraped.json"), JSON.stringify(texts, null, 2));
  console.log("done", "failed", failed.length);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
