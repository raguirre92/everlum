const { categories, products, posts } = require("../data/content");

const CATALOG = "https://everlum.com.mx/wp-content/uploads/2026/04/Everlun-catalogo-2026_Breve.pdf";
const PRIVACY = "https://everlum.com.mx/wp-content/uploads/2026/04/Aviso-de-Privacidad-EVERLUM.pdf";

function esc(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function icons() {
  return {
    search: `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M16 16.5 20 20.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>`,
    facebook: `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M14.5 8.5V6.8c0-.7.5-1 1.1-1H17V3h-2.2C12.2 3 11 4.4 11 6.6v1.9H9v2.8h2V21h3.5v-9.7h2.3l.4-2.8h-2.7z"/></svg>`,
    linkedin: `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M6.7 9.3H4V20h2.7V9.3zM5.3 4C4.4 4 3.7 4.7 3.7 5.6S4.4 7.2 5.3 7.2 7 6.5 7 5.6 6.3 4 5.3 4zM20 20h-2.7v-5.6c0-1.6-.6-2.6-2-2.6-1 0-1.6.7-1.9 1.4-.1.2-.1.6-.1.9V20H10.6s.1-9.3 0-10.7h2.7v1.8c.4-.6 1.2-1.6 3-1.6 2.2 0 3.7 1.4 3.7 4.5V20z"/></svg>`,
    instagram: `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 7.4A4.6 4.6 0 1 0 16.6 12 4.6 4.6 0 0 0 12 7.4zm0 7.6A3 3 0 1 1 15 12a3 3 0 0 1-3 3zm5.9-8.8a1.1 1.1 0 1 1-1.1-1.1 1.1 1.1 0 0 1 1.1 1.1zM12 4.8c1.5 0 1.7 0 2.3.1a3.7 3.7 0 0 1 1.2.2 2.4 2.4 0 0 1 1.4 1.4 3.7 3.7 0 0 1 .2 1.2c.1.6.1.8.1 2.3s0 1.7-.1 2.3a3.7 3.7 0 0 1-.2 1.2 2.4 2.4 0 0 1-1.4 1.4 3.7 3.7 0 0 1-1.2.2c-.6.1-.8.1-2.3.1s-1.7 0-2.3-.1a3.7 3.7 0 0 1-1.2-.2 2.4 2.4 0 0 1-1.4-1.4 3.7 3.7 0 0 1-.2-1.2c-.1-.6-.1-.8-.1-2.3s0-1.7.1-2.3a3.7 3.7 0 0 1 .2-1.2 2.4 2.4 0 0 1 1.4-1.4 3.7 3.7 0 0 1 1.2-.2c.6-.1.8-.1 2.3-.1m0-1.6c-1.5 0-1.7 0-2.4.1a5.3 5.3 0 0 0-1.8.3 4 4 0 0 0-2.3 2.3 5.3 5.3 0 0 0-.3 1.8C5.1 8.2 5 8.4 5 12s.1 3.8.2 4.4a5.3 5.3 0 0 0 .3 1.8 4 4 0 0 0 2.3 2.3 5.3 5.3 0 0 0 1.8.3c.6.1.8.1 2.4.1s1.8 0 2.4-.1a5.3 5.3 0 0 0 1.8-.3 4 4 0 0 0 2.3-2.3 5.3 5.3 0 0 0 .3-1.8c.1-.6.1-.8.1-2.4s0-1.8-.1-2.4a5.3 5.3 0 0 0-.3-1.8 4 4 0 0 0-2.3-2.3 5.3 5.3 0 0 0-1.8-.3c-.6-.1-.8-.1-2.4-.1z"/></svg>`,
    tiktok: `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M14.8 3c.4 2.4 1.7 4.1 4 4.5v2.4c-1.4 0-2.7-.4-4-1.2v6.1c0 3.4-2.6 6.2-6.2 6.2S2.6 18.2 2.4 14.8c-.2-3.5 2.4-6.4 5.9-6.4.4 0 .8 0 1.2.1v2.6a3.5 3.5 0 0 0-1.1-.2 3.4 3.4 0 0 0 0 6.8 3.4 3.4 0 0 0 3.4-3.5V3h3z"/></svg>`,
    pin: `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2.5a7 7 0 0 0-7 7c0 5.2 7 12 7 12s7-6.8 7-12a7 7 0 0 0-7-7zm0 9.5a2.5 2.5 0 1 1 2.5-2.5A2.5 2.5 0 0 1 12 12z"/></svg>`,
    mail: `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M3 6.5A1.5 1.5 0 0 1 4.5 5h15A1.5 1.5 0 0 1 21 6.5v11a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 17.5zm1.8.8 6.7 4.6a.9.9 0 0 0 1 0l6.7-4.6"/></svg>`,
    phone: `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M7.2 3.6h2.2l1.2 3.1-1.6 1a12.4 12.4 0 0 0 5.3 5.3l1-1.6 3.1 1.2v2.2a1.6 1.6 0 0 1-1.7 1.6A15.2 15.2 0 0 1 5.6 5.3a1.6 1.6 0 0 1 1.6-1.7z"/></svg>`,
    chev: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>`,
  };
}

const I = icons();

function socialLinks(extraClass = "") {
  const items = [
    ["https://www.facebook.com/everlumlighting/", "Facebook", I.facebook],
    ["https://mx.linkedin.com/company/everlum-lighting-solutions", "LinkedIn", I.linkedin],
    ["https://www.instagram.com/everlumlighting/", "Instagram", I.instagram],
    ["https://www.tiktok.com/@everlum.ls", "TikTok", I.tiktok],
  ];
  return `<div class="socials ${extraClass}">${items
    .map(
      ([href, label, icon]) =>
        `<a class="social" href="${href}" target="_blank" rel="noopener noreferrer" aria-label="${label}">${icon}</a>`
    )
    .join("")}</div>`;
}

function header(active) {
  const item = (href, label, key) =>
    `<a class="${active === key ? "is-active" : ""}" href="${href}">${label}</a>`;

  const menu = categories
    .map((c) => `<a href="/categoria/${c.slug}">${esc(c.menu)}</a>`)
    .join("");

  return `<a class="skip" href="#contenido">Ir al contenido</a>
<header class="site-header">
  <div class="wrap header-top">
    <a class="logo" href="/" aria-label="Everlum, inicio">
      <img src="/images/logo.png" alt="everlum lighting solutions">
    </a>
    <form class="search" action="/buscar" method="get" role="search">
      <label class="sr-only" for="q">Search</label>
      <span class="search-icon">${I.search}</span>
      <input id="q" name="q" type="search" placeholder="Buscar producto" autocomplete="off">
    </form>
    ${socialLinks()}
    <button class="nav-toggle" type="button" aria-expanded="false" aria-controls="site-nav">
      <span></span><span></span><span></span>
      <span class="sr-only">Menú</span>
    </button>
  </div>
  <div class="wrap nav-row">
    <nav id="site-nav" class="site-nav" aria-label="Principal">
      ${item("/", "Inicio", "inicio")}
      <div class="has-sub">
        <a class="${active === "productos" ? "is-active" : ""}" href="/productos">Productos ${I.chev}</a>
        <div class="submenu">${menu}</div>
      </div>
      ${item("/nosotros", "Nosotros", "nosotros")}
      <a href="${CATALOG}" target="_blank" rel="noopener noreferrer">Catalogo</a>
      ${item("/blog", "Blog", "blog")}
      ${item("/faq", "FAQ", "faq")}
    </nav>
    <a class="btn btn-nav" href="/#contacto">Contacto</a>
  </div>
</header>`;
}

function footer() {
  return `<footer class="site-footer">
  <div class="wrap footer-grid">
    <a class="logo logo-white" href="/"><img src="/images/logo-white.png" alt="everlum lighting solutions"></a>
    <p>En Everlum nos enfocamos en el alta calidad de nuestros productos y en la atención a nuestros distribuidores, manejamos productos de iluminación a base de tecnología LED.</p>
    <div class="footer-contact">
      <a class="info-line" href="https://maps.app.goo.gl/1JPXSo1fD73JuYsm9" target="_blank" rel="noopener noreferrer">
        <span class="info-icon">${I.pin}</span>
        <span><strong>Dirección</strong>Simón Herrera 218, Col. Burócratas del Estado, Monterrey, NL - C.P. 64380</span>
      </a>
      <a class="info-line" href="mailto:info@everlum.com.mx">
        <span class="info-icon">${I.mail}</span>
        <span><strong>Correo electrónico</strong>info@everlum.com.mx</span>
      </a>
      <a class="info-line" href="tel:8122306028">
        <span class="info-icon">${I.phone}</span>
        <span><strong>Teléfono</strong>Oficina: 81 2230 6028<br>Celular: 81 8010 4155</span>
      </a>
    </div>
    <div class="footer-social">
      <h2>¡Síguenos en redes!</h2>
      ${socialLinks()}
    </div>
  </div>
  <div class="wrap footer-copy">
    <p>© 2025 Everlum Lighting Solutions – Diseño web por <a href="https://pixelero.com.mx/" target="_blank" rel="noopener noreferrer">Pixelero</a> | <a href="${PRIVACY}" target="_blank" rel="noopener noreferrer">Aviso de Privacidad</a></p>
  </div>
</footer>
<a class="whatsapp" href="https://wa.me/5218132819499?text=${encodeURIComponent("Hola *Everlum*. Necesito más información sobre Everlum https://everlum.com.mx/")}" target="_blank" rel="noopener noreferrer" aria-label="WhatsApp">
  <span class="wa-panel">
    <strong>Hola 👋, bienvenido a Everlum</strong>
    <span>¿Podemos ayudarle?</span>
  </span>
  <img src="/images/whatsapp.png" alt="" width="64" height="64">
</a>`;
}

function layout({ title, active, body, description, noindex, scripts }) {
  return `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description || "Everlum Lighting Solutions, fabricante de iluminación industrial LED en Monterrey.")}">
  ${noindex ? '<meta name="robots" content="noindex, nofollow">\n  ' : ""}<link rel="icon" href="/favicon.ico" sizes="48x48">
  <link rel="icon" type="image/png" sizes="192x192" href="/icon-192.png">
  <link rel="icon" type="image/png" sizes="512x512" href="/icon.png">
  <link rel="apple-touch-icon" href="/apple-icon.png">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link rel="preconnect" href="https://cdn.jsdelivr.net" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Quicksand:wght@400;500;600;700&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="/css/styles.css?v=9">
</head>
<body>
${header(active)}
<main id="contenido">${body}</main>
${footer()}
<script src="https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/gsap.min.js" defer></script>
<script src="https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/ScrollTrigger.min.js" defer></script>
<script src="https://cdn.jsdelivr.net/npm/lenis@1.1.18/dist/lenis.min.js" defer></script>
<script src="/js/main.js?v=8" defer></script>
${(scripts || []).map((src) => `<script src="${src}" defer></script>`).join("\n")}
</body>
</html>`;
}

function contactBlock(sent) {
  const notice = sent
    ? `<p class="form-ok" role="status">Recibimos tu mensaje. El equipo de Everlum te contactará pronto.</p>`
    : "";
  return `<section class="contact section-animate" id="contacto">
  <div class="wrap contact-grid">
    <div>
      <h2>Contacto</h2>
      <a class="info-line dark" href="https://maps.app.goo.gl/a7RFUFyYeRWtstuX7" target="_blank" rel="noopener noreferrer">
        <span class="info-icon">${I.pin}</span>
        <span><strong>Dirección</strong>Simón Herrera 218, Col. Burócratas del Estado, Monterrey, NL - C.P. 64380</span>
      </a>
      <a class="info-line dark" href="mailto:info@everlum.com.mx">
        <span class="info-icon">${I.mail}</span>
        <span><strong>Correo electrónico</strong>info@everlum.com.mx</span>
      </a>
      <a class="info-line dark" href="tel:8122306028">
        <span class="info-icon">${I.phone}</span>
        <span><strong>Teléfono</strong>Oficina: 81 2230 6028<br>celular: 81 8010 4155</span>
      </a>
    </div>
    <div>
      <h3>¡Envíanos un mensaje!</h3>
      ${notice}
      <form class="message-form" action="/contacto" method="post">
        <label>Nombre<input name="nombre" placeholder="Nombre" required></label>
        <label>Empresa<input name="empresa" placeholder="Empresa" required></label>
        <label>Ciudad<input name="ciudad" placeholder="Ciudad" required></label>
        <label>Teléfono<input name="telefono" placeholder="Teléfono" required></label>
        <label class="full">Email<input type="email" name="email" placeholder="Correo electrónico" required></label>
        <label class="full">Mensaje<textarea name="mensaje" placeholder="Mensaje" rows="3"></textarea></label>
        <button class="btn btn-block" type="submit">Enviar</button>
      </form>
    </div>
  </div>
</section>`;
}

function homePage(sent) {
  const cards = products
    .map(
      (p) => `<a class="product-card" href="/productos/${p.slug}">
        <span class="product-photo"><img src="/images/${p.image}" alt="${esc(p.name)}"></span>
        <h3>${esc(p.name)}</h3>
        <p class="product-cat">${esc(p.category)}</p>
        <p>${esc(p.text)}</p>
      </a>`
    )
    .join("");

  const cats = categories
    .filter((c) =>
      [
        "iluminacion-industrial",
        "areas-peligrosas",
        "luminarias-solares",
        "iluminacion-interior",
        "reflectores-y-exteriores",
        "retail-y-de-acento",
        "alumbrado-publico",
        "luminario-de-emergencia-y-salida",
      ].includes(c.slug)
    )
    .map(
      (c) => `<a class="cat-tile" href="/categoria/${c.slug}" style="background-image:url('/images/${c.image}')">
        <span>${c.slug === "retail-y-de-acento" ? "Retail y<br>de Acento" : esc(c.name)}</span>
      </a>`
    )
    .join("");

  const gallery = [
    "project-1.jpeg",
    "project-2.jpeg",
    "project-3.jpeg",
    "project-4.jpeg",
    "project-5.jpeg",
    "project-6.jpeg",
    "project-7.jpeg",
    "project-8.jpeg",
    "project-9.jpeg",
    "project-10.jpeg",
  ]
    .map(
      (file, i) =>
        `<a class="shot shot-${i + 1}" href="/images/${file}" target="_blank" rel="noopener"><img src="/images/${file}" alt="Proyecto Everlum ${i + 1}" loading="lazy" decoding="async"></a>`
    )
    .join("");

  const blog = posts
    .map(
      (post) => `<article class="post-card">
        <a class="post-media" href="/blog/${post.slug}">
          <img src="/images/${post.image}" alt="" loading="lazy" decoding="async">
          <span class="badge">Blog</span>
        </a>
        <div class="post-body">
          <h3><a href="/blog/${post.slug}">${esc(post.title)}</a></h3>
          <p>${esc(post.excerpt)}</p>
          <a class="more" href="/blog/${post.slug}">Leer más »</a>
        </div>
      </article>`
    )
    .join("");

  const body = `<section class="hero" aria-label="Portada">
  <div class="hero-slides" aria-hidden="true">
    <div class="hero-slide is-on" style="background-image:url('/images/hero-1.jpg')"></div>
    <div class="hero-slide" style="background-image:url('/images/hero-2.jpg')"></div>
    <div class="hero-slide" style="background-image:url('/images/hero-3.jpg')"></div>
  </div>
  <div class="wrap hero-copy">
    <p class="hero-eyebrow">Fabricante LED · Monterrey</p>
    <h2>Eficiencia y calidad en nuestras luminarias</h2>
    <h1>Everlum Lighting Solutions, Fabricante de iluminación industrial led Monterrey</h1>
    <div class="hero-actions">
      <a class="btn" href="#lanzamientos"><span aria-hidden="true">›</span> Más información</a>
      <a class="btn btn-ghost" href="/#contacto">Hablar con ventas</a>
    </div>
  </div>
  <div class="hero-dots" role="tablist" aria-label="Imágenes de portada"></div>
</section>

<section class="products section-animate" id="lanzamientos">
  <div class="wrap">
    <h2>Algunos productos</h2>
    <div class="product-grid">${cards}</div>
  </div>
</section>

<section class="categories section-animate">
  <div class="wrap">
    <h2>Categorías</h2>
    <p class="lead">Contamos con una gran variedad de categorías de luminarias, ideales para cada tipo de aplicación: iluminación interior, exterior, solar, industrial así como, alumbrado público. Cada una de nuestras líneas está fabricada bajo estrictos estándares de calidad, garantizando un rendimiento superior, larga vida útil y bajo mantenimiento.</p>
    <div class="cat-grid">${cats}</div>
  </div>
</section>

<section class="about section-animate">
  <div class="wrap about-grid">
    <img src="/images/about.jpg" alt="Planta e iluminación interior Everlum" loading="lazy">
    <div>
      <p class="kicker">Everlum Lighting Solutions</p>
      <h2>Acerca de Nosotros</h2>
      <p>Somos una empresa mexicana fabricante de iluminación industrial led <a class="wiki" href="https://es.wikipedia.org/wiki/Monterrey" target="_blank" rel="noopener noreferrer">Monterrey</a>, enfocados en la calidad de nuestros productos para así proveer a nuestros clientes con alta rentabilidad en sus proyectos.</p>
      <a class="btn" href="/nosotros"><span aria-hidden="true">›</span> Conoce más</a>
    </div>
  </div>
</section>

<section class="quality section-animate" style="background-image:url('/images/banner-calidad.jpg')">
  <div class="wrap quality-copy">
    <h2>Calidad Everlum</h2>
    <p>En primer lugar nos enfocamos en garantizar que nuestras luminarias superen tus expectativas, proporcionando un rendimiento excepcional así como, confiabilidad.</p>
  </div>
</section>

<section class="projects section-animate">
  <div class="wrap">
    <h2>Proyectos</h2>
    <p class="lead">En Everlum, como fabricante de iluminación industrial LED en Monterrey, hemos tenido el privilegio de colaborar con empresas líderes en diversos sectores que buscan soluciones de alto rendimiento, eficiencia energética y también larga durabilidad. Nuestros proyectos reflejan el compromiso con la calidad, la innovación y la satisfacción total de nuestros clientes.</p>
    <div class="gallery">${gallery}</div>
  </div>
</section>

<section class="blog-band section-animate">
  <div class="wrap">
    <h2>Blog</h2>
    <p class="lead light">Mejoras en la economía de las empresas utilizando tecnología LED con resultados traducidos en ahorro.</p>
    <div class="post-grid">${blog}</div>
  </div>
</section>
${contactBlock(sent)}`;

  return layout({
    title: "Everlum – Lighting Solutions",
    active: "inicio",
    body,
  });
}

function pageHero(title, image) {
  const style = image ? ` style="background-image:url('/images/${image}')"` : "";
  return `<section class="page-hero"${style}><div class="wrap"><h1>${esc(title)}</h1></div></section>`;
}

function nosotrosPage() {
  const body = `${pageHero("Iluminación que marca la diferencia", "about.jpg")}
  <section class="page-section">
    <div class="wrap narrow">
      <p class="kicker">Everlum Lighting Solutions</p>
      <h2>Somos líderes en:</h2>
      <p>En responder a las necesidades latentes en el mercado nacional en el mundo de la iluminación LED, respaldando a nuestros distribuidores con información técnica de calidad, precios competitivos en el mercado y soluciones integrales para sus proyectos. Mantenemos un alto inventario para apoyarte rápidamente en las necesidades de cada proyecto.</p>
      <h2>¿Por qué elegir Everlum?</h2>
      <p>Everlum es una empresa que se destaca por la calidad de sus productos, buscando solucionar las necesidades de iluminación que tienen nuestros clientes, es por eso que siempre estamos a la vanguardia con los productos más modernos y demandados en el mercado además de nuestra rápida entrega y gran apoyo a nuestros distribuidores en sus proyectos.</p>
      <p class="stats"><span>Años de experiencia</span><span>Distribuidores a nivel nacional</span></p>
    </div>
  </section>`;
  return layout({ title: "Nosotros – Everlum", active: "nosotros", body });
}

function faqPage() {
  const { faqs } = require("../data/content");
  const items = faqs
    .map(
      (item, i) => `<details class="faq" ${i === 0 ? "open" : ""}>
        <summary>${esc(item.q)}</summary>
        <p>${esc(item.a)}</p>
      </details>`
    )
    .join("");
  const body = `${pageHero("Preguntas y respuestas frecuentes", "hero-2.jpg")}
  <section class="page-section"><div class="wrap narrow">${items}</div></section>`;
  return layout({ title: "FAQ – Everlum", active: "faq", body });
}

function blogPage() {
  const cards = posts
    .map(
      (post) => `<article class="post-card">
        <a class="post-media" href="/blog/${post.slug}"><img src="/images/${post.image}" alt=""><span class="badge">Blog</span></a>
        <div class="post-body">
          <h3><a href="/blog/${post.slug}">${esc(post.title)}</a></h3>
          <p>${esc(post.excerpt)}</p>
          <a class="more" href="/blog/${post.slug}">Leer más »</a>
        </div>
      </article>`
    )
    .join("");
  const body = `${pageHero("Blog", "blog-2.jpg")}
  <section class="page-section"><div class="wrap"><div class="post-grid">${cards}</div></div></section>`;
  return layout({ title: "Blog – Everlum", active: "blog", body });
}

function postPage(post) {
  const html = post.blocks
    .map((block) => {
      if (typeof block === "string") return `<p>${esc(block)}</p>`;
      if (block.h) return `<h2>${esc(block.h)}</h2>`;
      if (block.li) return `<ul>${block.li.map((li) => `<li>${esc(li)}</li>`).join("")}</ul>`;
      return "";
    })
    .join("");
  const body = `<article class="article">
    <div class="article-hero" style="background-image:url('/images/${post.image}')"></div>
    <div class="wrap narrow">
      <p class="kicker">Everlum Lighting Solutions</p>
      <h1>${esc(post.title)}</h1>
      <p class="meta">${esc(post.date)}</p>
      ${html}
      <p><a class="more" href="/blog">← Volver al blog</a></p>
    </div>
  </article>`;
  return layout({ title: `${post.title} – Everlum`, active: "blog", description: post.excerpt, body });
}

function productsPage() {
  const cards = products
    .map(
      (p) => `<a class="product-card plain" href="/productos/${p.slug}">
        <span class="product-photo"><img src="/images/${p.image}" alt="${esc(p.name)}"></span>
        <h3>${esc(p.name)}</h3>
        <p class="product-cat">${esc(p.category)}</p>
        <p>${esc(p.text)}</p>
      </a>`
    )
    .join("");
  const links = categories
    .map((c) => `<a class="chip" href="/categoria/${c.slug}">${esc(c.menu)}</a>`)
    .join("");
  const body = `${pageHero("Productos", "cat-industrial.jpg")}
  <section class="page-section">
    <div class="wrap">
      <div class="chips">${links}</div>
      <div class="product-grid light">${cards}</div>
    </div>
  </section>`;
  return layout({ title: "Productos – Everlum", active: "productos", body });
}

function categoryPage(category) {
  const list = products.filter((p) => p.categorySlug === category.slug);
  const cards = list.length
    ? `<div class="product-grid light">${list
        .map(
          (p) => `<a class="product-card plain" href="/productos/${p.slug}">
            <span class="product-photo"><img src="/images/${p.image}" alt="${esc(p.name)}"></span>
            <h3>${esc(p.name)}</h3>
            <p>${esc(p.text)}</p>
          </a>`
        )
        .join("")}</div>`
    : `<p class="lead">Cuéntanos el proyecto y te proponemos la luminaria de esta línea. Escríbenos a <a href="mailto:info@everlum.com.mx">info@everlum.com.mx</a> o por WhatsApp.</p>`;
  const body = `${pageHero(category.name, category.image || "hero-2.jpg")}
  <section class="page-section"><div class="wrap narrow"><p>${esc(category.text)}</p>${cards}<p><a class="btn" href="/#contacto">Solicitar información</a></p></div></section>`;
  return layout({ title: `${category.name} – Everlum`, active: "productos", description: category.text, body });
}

function productPage(product) {
  const body = `<section class="page-section">
    <div class="wrap product-detail">
      <img src="/images/${product.image}" alt="${esc(product.name)}">
      <div>
        <p class="kicker"><a href="/categoria/${product.categorySlug}">${esc(product.category)}</a></p>
        <h1>${esc(product.name)}</h1>
        <p>${esc(product.text)}</p>
        <a class="btn" href="/#contacto">Solicitar información</a>
      </div>
    </div>
  </section>`;
  return layout({ title: `${product.name} – Everlum`, active: "productos", description: product.text, body });
}

function searchPage(query) {
  const q = query.trim().toLowerCase();
  const foundProducts = products.filter((p) => `${p.name} ${p.category} ${p.text}`.toLowerCase().includes(q));
  const foundCats = categories.filter((c) => `${c.name} ${c.menu} ${c.text}`.toLowerCase().includes(q));
  const foundPosts = posts.filter((p) => `${p.title} ${p.excerpt}`.toLowerCase().includes(q));
  const blocks = [];
  if (foundProducts.length) {
    blocks.push(`<h2>Productos</h2><ul class="results">${foundProducts
      .map((p) => `<li><a href="/productos/${p.slug}">${esc(p.name)}</a><span>${esc(p.category)}</span></li>`)
      .join("")}</ul>`);
  }
  if (foundCats.length) {
    blocks.push(`<h2>Categorías</h2><ul class="results">${foundCats
      .map((c) => `<li><a href="/categoria/${c.slug}">${esc(c.name)}</a></li>`)
      .join("")}</ul>`);
  }
  if (foundPosts.length) {
    blocks.push(`<h2>Blog</h2><ul class="results">${foundPosts
      .map((p) => `<li><a href="/blog/${p.slug}">${esc(p.title)}</a></li>`)
      .join("")}</ul>`);
  }
  const empty = q
    ? `<p>No encontramos resultados para “${esc(query)}”.</p>`
    : `<p>Escribe el nombre de un producto o una categoría.</p>`;
  const body = `${pageHero("Buscar producto")}
  <section class="page-section"><div class="wrap narrow">
    <form class="search search-page" action="/buscar" method="get">
      <span class="search-icon">${I.search}</span>
      <input name="q" type="search" value="${esc(query)}" placeholder="Buscar producto">
    </form>
    ${blocks.join("") || empty}
  </div></section>`;
  return layout({ title: "Buscar – Everlum", active: "", body });
}

function notFound() {
  const body = `${pageHero("Página no encontrada")}
  <section class="page-section"><div class="wrap narrow"><p>Esa ruta no existe en esta copia.</p><a class="btn" href="/">Volver al inicio</a></div></section>`;
  return layout({ title: "No encontrada – Everlum", active: "", body });
}

module.exports = {
  categories,
  products,
  posts,
  homePage,
  nosotrosPage,
  faqPage,
  blogPage,
  postPage,
  productsPage,
  categoryPage,
  productPage,
  searchPage,
  notFound,
  contactBlock,
  layout,
  pageHero,
  esc,
  PRIVACY,
};
