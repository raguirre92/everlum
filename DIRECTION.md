# Everlum — Dirección visual (upgrade UX/UI)

## Tesis visual
**Luz industrial precisa.** Everlum es fabricante LED en Monterrey: el sitio debe sentirse como un showroom técnico limpio, no como un template genérico. La fotografía real (naves, proyectos, productos) es el protagonista; la UI solo enmarca, ritma y guía. Jerarquía tipográfica Quicksand grande y aireada sobre navy/blanco, con el azul de marca como acento de acción y revelación.

## Asset focal del hero
`/images/hero-1.jpg` (con rotación hacia hero-2 / hero-3). Overlay navy gradual, copy legible desde el primer frame estático. El producto no se inventa: la foto industrial existente es el momento cinematográfico.

## Jerarquía tipográfica (Quicksand)
- Display / H1 hero: ~clamp(2.5rem, 6vw, 4.5rem), weight 500, tracking ligeramente negativo
- Section titles: ~clamp(2rem, 4.5vw, 3.5rem), weight 500
- Kicker / eyebrow: 1.125–1.5rem, color `--blue`
- Body: 1rem–1.125rem, `--ink` / muted
- UI / nav / CTA: 0.875rem, uppercase, tracking 0.06em, weight 600

## Color system (Everlum real — sin inventar)
- Navy `#1a284d` — fondos de producto, blog, footer, overlays
- Blue `#6da9d2` / hover `#5b96bf` — CTAs, acentos, links activos
- Ink `#333333` / muted `#414141` — texto
- Line `#d5d5d5`, search `#f6f6f6`, wiki `#cc3366`
- Blanco puro para superficies de contenido

## Secuencia de secciones (home)
1. Header sticky refinado (logo, búsqueda, nav, CTA Contacto)
2. Hero cinematográfico + CTA a lanzamientos
3. Productos destacados (navy band)
4. Categorías (mosaico fotográfico)
5. Acerca de (foto + copy)
6. Calidad Everlum (banner full-bleed)
7. Proyectos (galería ritmada)
8. Blog (navy band)
9. Contacto + formulario
10. Footer + WhatsApp flotante

## Narrativa de motion (GSAP)
- Intro hero: overlay + copy + CTA con stagger breve (legible antes de terminar)
- Scroll: títulos section revelan palabra a palabra (restrained); cards/tiles fade-up con stagger
- Product cards y cat tiles: hover CSS (lift / brightness); no pelear con ScrollTrigger
- Hero slideshow: crossfade + ken-burns suave; pausa en reduced-motion
- Prefer `prefers-reduced-motion: reduce` → estados finales inmediatos, sin Lenis ni scrub

## Smooth-scroll
**Lenis** (único). Integrado con GSAP ScrollTrigger (`ScrollerProxy` / `lenis.on('scroll')`). No Locomotive.

## Three.js
**No.** La fotografía real y el producto PNG ya dan profundidad; un shader competiría con la marca y el performance en móvil.

## Plan de assets
- Conservar 100% de `/public/images` (logo, heroes, categorías, proyectos, productos, blog, WhatsApp)
- Iconos de UI: Solar vía Iconify CDN donde haga falta; SVGs sociales existentes se mantienen
- Tipografía: Quicksand Google Fonts (ya en uso)
- GSAP + ScrollTrigger + Lenis por CDN (sin bundler; Express estático)
- Sin testimonios, partners, premios ni claims de Awwwards
