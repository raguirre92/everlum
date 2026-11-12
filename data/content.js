const categories = [
  {
    slug: "iluminacion-industrial",
    name: "Iluminación Industrial",
    menu: "Iluminación Industrial",
    image: "cat-industrial.jpg",
    text: "Luminarias para naves, fábricas y centros de producción. Alto rendimiento, larga vida útil y bajo mantenimiento.",
  },
  {
    slug: "areas-peligrosas",
    name: "Áreas Peligrosas",
    menu: "Áreas Peligrosas",
    image: "cat-peligrosas.jpg",
    text: "Luminarias para altas temperaturas, industria y áreas peligrosas.",
  },
  {
    slug: "luminarias-solares",
    name: "Luminarias Solares",
    menu: "Luminarias Solares",
    image: "cat-solares.jpg",
    text: "Iluminación solar para espacios exteriores que necesitan luz directa, sin depender de la red.",
  },
  {
    slug: "iluminacion-interior",
    name: "Iluminación Interior",
    menu: "Iluminación Interior",
    image: "cat-interior.jpg",
    text: "Soluciones LED para interiores comerciales, oficinas y espacios de trabajo.",
  },
  {
    slug: "reflectores-y-exteriores",
    name: "Reflectores y Exterior",
    menu: "Reflectores y exteriores",
    image: "cat-exterior.jpg",
    text: "Reflectores de luz blanca fría para visibilidad clara y precisa en exteriores.",
  },
  {
    slug: "retail-y-de-acento",
    name: "Retail y de Acento",
    menu: "Retail y de Acento",
    image: "cat-retail.jpg",
    text: "Iluminación de acento para retail, exhibición y espacios donde la luz también comunica.",
  },
  {
    slug: "alumbrado-publico",
    name: "Alumbrado Público",
    menu: "Alumbrado Público",
    image: "cat-publico.jpg",
    text: "Luminarias para vialidades, estacionamientos y espacios urbanos.",
  },
  {
    slug: "luminario-de-emergencia-y-salida",
    name: "Iluminación Emergencia",
    menu: "Luminario de emergencia y salida",
    image: "cat-emergencia.jpg",
    text: "Luminarios de emergencia y señalización de salida.",
  },
  {
    slug: "wallpack",
    name: "Wallpack",
    menu: "Wallpack",
    image: null,
    text: "Luminarias de muro para perímetros, accesos y fachadas.",
  },
  {
    slug: "lamparas-basicas",
    name: "Lámparas Básicas",
    menu: "Lámparas Básicas",
    image: null,
    text: "Lámparas LED de uso general para reposición y proyectos de volumen.",
  },
];

const products = [
  {
    slug: "cyliane",
    name: "Cyliane",
    category: "Iluminación Industrial",
    categorySlug: "iluminacion-industrial",
    image: "prod-cyliane.png",
    text: "Luminaria HighBay ideal para industria, fabrica industrial. Con potencias desde los 400W y 500W.",
  },
  {
    slug: "cali",
    name: "Cali",
    category: "Áreas Peligrosas",
    categorySlug: "areas-peligrosas",
    image: "prod-cali.png",
    text: "Luminaria ideal para altas temperaturas, industria y áreas peligrosas. Tiene potencias desde los 100W, 200W y 400W.",
  },
  {
    slug: "sole",
    name: "Solé",
    category: "Lámparas Solares",
    categorySlug: "luminarias-solares",
    image: "prod-sole.png",
    text: "La luminaria Solar Solé es ideal para iluminar espacios exteriores que necesitan una iluminación directa. Tiene potencias de los 20W y 50W.",
  },
  {
    slug: "apollo",
    name: "Apollo",
    category: "Reflectores y Exterior",
    categorySlug: "reflectores-y-exteriores",
    image: "prod-apollo.png",
    text: "Disponible en potencias de 50W, 100W, 200W, 300W 400W, 500W, 600W. Emite una luz blanca fría ideal para garantizar visibilidad clara y precisa.",
  },
];

const posts = [
  {
    slug: "por-que-elegir-a-everlum-como-tu-proveedor-de-luminarias-led",
    title: "¿Por qué elegir a Everlum como tu proveedor de luminarias LED?",
    excerpt:
      "En Everlum, no sólo ofrecemos productos, sino soluciones personalizadas que maximizan el rendimiento energético y la estética de cada proyecto.",
    image: "blog-1.jpg",
    date: "16 de mayo de 2025",
    blocks: [
      "En un mercado lleno de opciones, elegir el proveedor correcto de luminarias LED es clave para asegurar calidad, ahorro y durabilidad. En Everlum, no solo ofrecemos productos, sino soluciones personalizadas que maximizan el rendimiento energético y la estética de cada proyecto.",
      { h: "1. Tecnología de punta y eficiencia comprobada" },
      "Nuestras luminarias LED están diseñadas con lo último en tecnología, asegurando:",
      { li: ["Alto rendimiento lumínico.", "Ahorros energéticos de hasta un 80.", "Vida útil prolongada y bajo mantenimiento."] },
      { h: "2. Soluciones a la medida de tu proyecto" },
      "Cada espacio tiene necesidades únicas. Por eso ofrecemos:",
      { li: ["Asesoría técnica gratuita.", "Estudios fotométricos para la distribución óptima de la luz.", "Diseño de iluminación a medida para industria, comercio, oficinas y espacios arquitectónicos."] },
      { h: "3. Calidad certificada y productos duraderos" },
      "Trabajamos con estándares de calidad exigentes y materiales de alta resistencia:",
      { li: ["Luminarias con certificaciones", "Opciones resistentes al polvo, humedad y altas temperaturas.", "Garantías claras y soporte postventa confiable"] },
    ],
  },
  {
    slug: "como-mejorar-la-eficiencia-energetica-en-edificios-con-led",
    title: "Cómo mejorar la eficiencia energética en edificios con LED",
    excerpt:
      "La tecnología LED se ha convertido en una aliada clave para reducir el consumo energético en edificios sin sacrificar calidad ni confort visual.",
    image: "blog-2.jpg",
    date: "16 de mayo de 2025",
    blocks: [
      "La eficiencia energética es una prioridad en la arquitectura moderna, tanto por razones económicas como ambientales. En este contexto, la tecnología LED se ha convertido en una aliada clave para reducir el consumo energético en edificios sin sacrificar calidad ni confort visual.",
      { h: "¿Por qué la iluminación LED es más eficiente?" },
      { h: "Menor consumo de energía." },
      "Los LEDs consumen hasta un 80% menos energía que las bombillas incandescentes y alrededor de un 40-50% menos que los fluorescentes.",
      { h: "Menor generación de calor." },
      "A diferencia de otras tecnologías, los LEDs transforman la mayor parte de la energía en luz, no en calor, reduciendo también la carga térmica en sistemas de climatización.",
      { h: "Estrategias para mejorar la eficiencia energética con iluminación LED" },
      { h: "Sustitución progresiva o total del sistema antiguo" },
      "Reemplazar lámparas halógenas o fluorescentes por tecnología LED genera ahorros desde el primer mes. Se puede hacer de forma gradual por zonas o como un solo proyecto de retrofit.",
      { h: "Implementación de sensores y controles inteligentes" },
      { li: ["Sensores de presencia: apagan automáticamente la luz cuando no hay actividad.", "Fotoceldas: ajustan la intensidad según la luz natural disponible.", "Reguladores (dimmers): permiten ajustar la iluminación según la necesidad."] },
      { h: "Diseño de iluminación eficiente" },
      "Un buen diseño evita zonas sobre-iluminadas o mal distribuidas. Esto implica realizar un estudio lumínico para instalar el número justo de luminarias en las ubicaciones correctas.",
      { h: "Zonificación y control independiente" },
      "Dividir el edificio por zonas y permitir un control separado optimiza el uso de luz según la función y ocupación del espacio.",
      { h: "Uso de luminarias certificadas y de alta eficiencia" },
      "Elegir productos con certificaciones como DLC, ENERGY STAR o NOM garantiza que cumplen con estándares internacionales de rendimiento y ahorro energético.",
    ],
  },
  {
    slug: "iluminacion-para-espacios-industriales-retos-y-soluciones",
    title: "Iluminación para espacios industriales: retos y soluciones",
    excerpt:
      "La iluminación en espacios industriales no solo es un factor clave para la productividad y la seguridad laboral, sino también una herramienta estratégica para la eficiencia energética.",
    image: "blog-3.jpg",
    date: "16 de mayo de 2025",
    blocks: [
      "La iluminación en espacios industriales no solo es un factor clave para la productividad y la seguridad laboral, sino también una herramienta estratégica para la eficiencia energética. Elegir la solución adecuada requiere considerar múltiples desafíos que van más allá de simplemente “iluminar” un área de trabajo.",
      { h: "Principales retos de la iluminación industrial" },
      { h: "Altura de los techos" },
      "Muchos espacios industriales tienen techos elevados, lo que dificulta una distribución uniforme de la luz sin deslumbramientos ni sombras.",
      { h: "Condiciones ambientales exigentes" },
      "En algunas industrias, hay presencia de polvo, humedad, calor o productos químicos que requieren luminarias resistentes y con certificaciones especiales (como IP65 o mayor).",
      { h: "Consumo energético elevado" },
      "La operación continua (24/7 en muchos casos) puede generar costos energéticos significativos si no se eligen luminarias eficientes.",
      { h: "Seguridad y normativas" },
      "Se deben cumplir normativas nacionales e internacionales de iluminación, especialmente en áreas peligrosas o zonas de producción.",
      { h: "Mantenimiento complicado" },
      "El reemplazo de luminarias en zonas altas o de difícil acceso puede ser costoso y arriesgado si no se planifica bien.",
      { h: "Soluciones modernas para iluminar espacios industriales" },
      { h: "Tecnología LED" },
      "La iluminación LED ha revolucionado el sector industrial: menor consumo, mayor durabilidad (más de 50,000 horas), menor mantenimiento y excelente rendimiento lumínico.",
      { h: "Sistemas de control inteligente" },
      "Incorporar sensores de presencia, reguladores de intensidad y sistemas de automatización permite adaptar la luz a las necesidades reales del espacio.",
      { h: "Luminarias específicas para cada zona" },
      { li: ["Áreas de trabajo: luz blanca neutra o fría (4000K a 6000K) para mantener la concentración.", "Zonas de almacenamiento: distribución uniforme y sin sombras.", "Exteriores y patios de carga: luminarias resistentes a la intemperie y con buena distribución."] },
      { h: "Iluminación modular y adaptable" },
      "Diseñar con sistemas modulares permite adaptar la instalación a futuras expansiones sin grandes cambios estructurales.",
      { h: "Estudios fotométricos y diseño personalizado" },
      "Realizar un estudio previo asegura una correcta distribución de luz y evita sobre-iluminación o zonas oscuras.",
    ],
  },
];

const faqs = [
  {
    q: "¿Qué tipo de luminarias LED fabrican?",
    a: "Fabricamos una amplia gama de luminarias LED para aplicaciones industriales, comerciales, arquitectónicas y residenciales. Desde reflectores y paneles hasta soluciones personalizadas.",
  },
  {
    q: "¿Venden directamente al público?",
    a: "No. Enfocamos nuestras ventas exclusivamente a distribuidores, contratistas, integradores y mayoristas del sector eléctrico y de iluminación.",
  },
  {
    q: "¿Tienen stock disponible o todo es bajo pedido?",
    a: "Contamos con stock en productos clave y líneas de alta rotación. También fabricamos bajo pedido para proyectos específicos o diseños personalizados.",
  },
  {
    q: "¿Ofrecen asesoría técnica para proyectos de iluminación?",
    a: "Sí, nuestro equipo de ingeniería puede apoyar con diseño fotométrico, selección de luminarias, cálculos de iluminación y eficiencia energética.",
  },
  {
    q: "¿Los productos cuentan con certificaciones?",
    a: "Sí, nuestras luminarias están certificadas conforme a normas nacionales e internacionales.",
  },
];

const projects = [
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
];

const homeCategories = [
  "iluminacion-industrial",
  "areas-peligrosas",
  "luminarias-solares",
  "iluminacion-interior",
  "reflectores-y-exteriores",
  "retail-y-de-acento",
  "alumbrado-publico",
  "luminario-de-emergencia-y-salida",
];

module.exports = { categories, products, posts, faqs, projects, homeCategories };
