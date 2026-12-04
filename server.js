const path = require("path");
const express = require("express");
const {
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
} = require("./lib/render");

const registro = require("./lib/registro-routes");

const basicAuth = require("./lib/basic-auth");

const app = express();
const port = process.env.PORT || 3010;
const messages = [];

app.use(basicAuth);
app.use(express.urlencoded({ extended: false }));
app.use(express.static(path.join(__dirname, "public")));
app.use(registro.BASE, registro.router);

app.get("/", (req, res) => {
  res.send(homePage(req.query.enviado === "1"));
});

app.get("/nosotros", (req, res) => res.send(nosotrosPage()));
app.get("/faq", (req, res) => res.send(faqPage()));
app.get("/blog", (req, res) => res.send(blogPage()));
app.get("/productos", (req, res) => res.send(productsPage()));
app.get("/buscar", (req, res) => res.send(searchPage(req.query.q || "")));

app.get("/blog/:slug", (req, res) => {
  const post = posts.find((item) => item.slug === req.params.slug);
  if (!post) return res.status(404).send(notFound());
  res.send(postPage(post));
});

app.get("/categoria/:slug", (req, res) => {
  const category = categories.find((item) => item.slug === req.params.slug);
  if (!category) return res.status(404).send(notFound());
  res.send(categoryPage(category));
});

app.get("/productos/:slug", (req, res) => {
  const product = products.find((item) => item.slug === req.params.slug);
  if (!product) return res.status(404).send(notFound());
  res.send(productPage(product));
});

app.post("/contacto", (req, res) => {
  const { nombre, empresa, ciudad, telefono, email, mensaje } = req.body;
  if (nombre && email) {
    messages.push({ nombre, empresa, ciudad, telefono, email, mensaje, at: new Date().toISOString() });
  }
  res.redirect("/?enviado=1#contacto");
});

app.use((req, res) => res.status(404).send(notFound()));

if (!process.env.VERCEL) {
  app.listen(port, () => {
    console.log(`Everlum local en http://localhost:${port}`);
  });
}

module.exports = app;
