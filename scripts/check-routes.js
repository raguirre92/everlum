const http = require("http");

function req(method, path, body) {
  return new Promise((resolve) => {
    const r = http.request(
      { hostname: "localhost", port: 3010, path, method, headers: body ? { "Content-Type": "application/x-www-form-urlencoded", "Content-Length": Buffer.byteLength(body) } : {} },
      (res) => {
        res.resume();
        resolve(`${method} ${path} -> ${res.statusCode} ${res.headers.location || ""}`);
      }
    );
    r.on("error", (e) => resolve(String(e)));
    if (body) r.write(body);
    r.end();
  });
}

(async () => {
  const paths = ["/", "/nosotros", "/faq", "/blog", "/productos", "/categoria/wallpack", "/productos/apollo", "/buscar?q=sole", "/no-existe"];
  for (const path of paths) console.log(await req("GET", path));
  console.log(
    await req(
      "POST",
      "/contacto",
      "nombre=Ana&empresa=Luz&ciudad=Monterrey&telefono=8111111111&email=ana@test.com&mensaje=Hola"
    )
  );
})();
