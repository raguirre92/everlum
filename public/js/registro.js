(function () {
  "use strict";
  var estado = document.getElementById("rp-estado");
  var municipio = document.getElementById("rp-municipio");
  var tipo = document.getElementById("rp-tipo-cliente");
  var otroWrap = document.getElementById("rp-otro-wrap");
  var otro = document.getElementById("rp-otro");
  var archivo = document.getElementById("rp-archivo");
  var form = document.querySelector(".rp-form[enctype]");
  var data = null;

  function load() {
    if (data) return Promise.resolve(data);
    return fetch("/registro-de-proyectos/municipios.json")
      .then(function (r) { return r.json(); })
      .then(function (d) { data = d; return d; });
  }

  function fill(cve) {
    municipio.innerHTML = "";
    var first = document.createElement("option");
    first.value = "";
    first.textContent = cve ? "Cargando…" : "Primero elige el estado";
    municipio.appendChild(first);
    municipio.disabled = true;
    if (!cve) return;
    load().then(function (d) {
      var e = d.estados.find(function (x) { return x.cve === cve; });
      first.textContent = "Elige el municipio";
      (e ? e.municipios : []).forEach(function (m) {
        var o = document.createElement("option");
        o.value = m[0];
        o.textContent = m[1];
        municipio.appendChild(o);
      });
      municipio.disabled = false;
    }).catch(function () { first.textContent = "No se pudo cargar la lista"; });
  }

  if (estado && municipio) estado.addEventListener("change", function () { fill(estado.value); });

  function toggleOtro() {
    var on = tipo.value === "otro";
    otroWrap.hidden = !on;
    otro.required = on;
    if (on) otro.focus();
  }
  if (tipo && otroWrap && otro) tipo.addEventListener("change", toggleOtro);

  var tiposProyecto = form ? form.querySelectorAll("input[name=tipo_proyecto]") : [];
  function syncTipoProyecto() {
    if (!tiposProyecto.length) return;
    var any = false;
    for (var i = 0; i < tiposProyecto.length; i++) if (tiposProyecto[i].checked) any = true;
    tiposProyecto[0].setCustomValidity(any ? "" : "Elige interior, exterior o ambos.");
  }
  for (var j = 0; j < tiposProyecto.length; j++) tiposProyecto[j].addEventListener("change", syncTipoProyecto);

  if (form && archivo) {
    var max = Number(form.getAttribute("data-max-bytes")) || 4194304;
    archivo.addEventListener("change", function () {
      var f = archivo.files && archivo.files[0];
      archivo.setCustomValidity(f && f.size > max ? "El archivo pesa más de 4 MB." : "");
      archivo.reportValidity();
    });
    form.addEventListener("submit", function (ev) {
      syncTipoProyecto();
      if (!form.checkValidity()) { ev.preventDefault(); form.reportValidity(); return; }
      var btn = form.querySelector("button[type=submit]");
      if (btn) { btn.disabled = true; btn.textContent = "Enviando…"; }
    });
  }
})();
