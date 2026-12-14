(function () {
  "use strict";

  var SRC = window.SOURCE || { content: {}, pubs: [] };
  var C = SRC.content, PUBS = SRC.pubs;
  var ME = /^juan pablo carranza$/i;

  var T = {
    es: {
      "s.profile": "Perfil", "s.career": "Trayectoria", "s.output": "Producción", "s.education": "Formación",
      all: "Todo", lead: "Gestión", academia: "Docencia", consulting: "Consultoría",
      article: "Artículos", proceedings: "Congresos", outreach: "Divulgación",
      "g.article": "Artículos en revistas científicas", "g.proceedings": "Publicaciones en congresos", "g.outreach": "Divulgación de la ciencia",
      "m.article": "artículos en revistas", "m.proceedings": "trabajos en congresos",
      "m.outreach": "piezas de divulgación", "m.consulting": "consultorías internacionales",
      present: "actualidad", search: "Buscar por título, autor, revista o año",
      empty: "No hay resultados para esa búsqueda.", cite: "Citar", copied: "Cita copiada al portapapeles",
      "k.media": "Radio", "k.video": "Video", "k.talk": "Conferencia", "k.blog": "Nota",
      top: "Volver arriba",
    },
    en: {
      "s.profile": "Profile", "s.career": "Career", "s.output": "Publications", "s.education": "Education",
      all: "All", lead: "Leadership", academia: "Academia", consulting: "Consulting",
      article: "Articles", proceedings: "Conferences", outreach: "Outreach",
      "g.article": "Journal articles", "g.proceedings": "Conference proceedings", "g.outreach": "Science outreach",
      "m.article": "journal articles", "m.proceedings": "conference papers",
      "m.outreach": "outreach pieces", "m.consulting": "international consultancies",
      present: "present", search: "Search by title, author, journal or year",
      empty: "No results for that search.", cite: "Cite", copied: "Citation copied to clipboard",
      "k.media": "Radio", "k.video": "Video", "k.talk": "Talk", "k.blog": "Article",
      top: "Back to top",
    },
  };

  var qs = new URLSearchParams(location.search);
  var S = {
    lang: T[qs.get("lang")] ? qs.get("lang") : (localStorage.getItem("jpc-lang") || "es"),
    exp: "all", pub: "all", q: "",
  };
  if (!T[S.lang]) S.lang = "es";

  var $ = function (id) { return document.getElementById(id); };
  var t = function (k) { return T[S.lang][k]; };
  var esc = function (s) {
    return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  };
  var fold = function (s) { return String(s).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase(); };
  var count = function (cat) { return PUBS.filter(function (p) { return p.cat === cat; }).length; };
  var exps = function () { return (C.experience && C.experience[S.lang]) || []; };

  function renderStatic() {
    document.documentElement.lang = S.lang;
    document.querySelectorAll("[data-t]").forEach(function (el) { el.textContent = t(el.dataset.t); });
    document.querySelectorAll("[data-lang]").forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.lang === S.lang); });
    $("q").placeholder = t("search");
    $("to-top").setAttribute("aria-label", t("top"));
    $("year").textContent = new Date().getFullYear();

    // Cargo actual: el primer cargo de gestión vigente
    var cur = exps().filter(function (e) { return e.to === null && e.type === "lead"; })[0];
    $("role").textContent = cur
      ? cur.title.replace(/,?\s*(de la )?Universidad Nacional de Córdoba$/i, "")
      : "";

    $("bio").innerHTML = ((C.bio && C.bio[S.lang]) || []).map(function (p) { return "<p>" + p + "</p>"; }).join("");

    var m = [
      [count("article"), "m.article"], [count("proceedings"), "m.proceedings"], [count("outreach"), "m.outreach"],
      [exps().filter(function (e) { return e.type === "consulting"; }).length, "m.consulting"],
    ];
    $("metrics").innerHTML = m.map(function (x) { return "<div><dt>" + x[0] + "</dt><dd>" + t(x[1]) + "</dd></div>"; }).join("");

    $("edu").innerHTML = ((C.education && C.education[S.lang]) || []).map(function (e) {
      var org = e.org.replace(/^por (la|el)\s+/i, "");
      org = org.charAt(0).toUpperCase() + org.slice(1);
      return "<li><h3>" + esc(e.degree) + "</h3><p>" + esc(org) + "</p></li>";
    }).join("");
  }

  function tabs(el, opts, active, pick) {
    el.innerHTML = opts.map(function (o) {
      return '<button type="button" role="tab" data-v="' + o[0] + '" aria-selected="' + (o[0] === active) + '">' +
        esc(o[1]) + '<span class="n">' + o[2] + "</span></button>";
    }).join("");
    el.onclick = function (ev) { var b = ev.target.closest("button"); if (b) pick(b.dataset.v); };
  }

  function renderExp() {
    var all = exps();
    var n = function (k) { return k === "all" ? all.length : all.filter(function (e) { return e.type === k; }).length; };
    tabs($("exp-tabs"), ["all", "lead", "academia", "consulting"].map(function (k) { return [k, t(k), n(k)]; }),
      S.exp, function (v) { S.exp = v; renderExp(); });

    $("exp").innerHTML = all.filter(function (e) { return S.exp === "all" || e.type === S.exp; }).map(function (e) {
      return '<li class="' + (e.to ? "" : "live") + '">' +
        '<div class="when">' + e.from + " – " + (e.to || t("present")) + '<span class="type">' + t(e.type) + "</span></div>" +
        "<div><h3>" + esc(e.title) + "</h3>" +
        (e.context ? '<p class="ctx">' + esc(e.context) + "</p>" : "") +
        (e.desc ? '<p class="desc">' + esc(e.desc) + "</p>" : "") + "</div></li>";
    }).join("");
  }

  function match(p) {
    if (S.pub !== "all" && p.cat !== S.pub) return false;
    if (!S.q) return true;
    var hay = fold([p.title, p.authors.join(" "), p.venue, p.year, p.place].join(" "));
    return fold(S.q).split(/\s+/).every(function (w) { return hay.indexOf(w) > -1; });
  }

  function cite(p) {
    var s = p.authors.join(", ") + " (" + p.year + "). " + p.title + ". " + p.venue;
    if (p.volume) s += ", " + p.volume + (p.number ? "(" + p.number + ")" : "");
    if (p.pages) s += ", " + p.pages;
    s += ".";
    if (p.doi) s += " https://doi.org/" + p.doi;
    else if (p.url) s += " " + p.url;
    return s;
  }

  function renderPubs(all) {
    tabs($("pub-tabs"), ["all", "article", "proceedings", "outreach"].map(function (k) {
      return [k, t(k), k === "all" ? PUBS.length : count(k)];
    }), S.pub, function (v) { S.pub = v; renderPubs(); });

    var list = all ? PUBS : PUBS.filter(match);
    if (!list.length) { $("pubs").innerHTML = '<p class="empty">' + t("empty") + "</p>"; return; }

    var cats = (S.pub === "all" || all) ? ["article", "proceedings", "outreach"] : [S.pub];
    $("pubs").innerHTML = cats.map(function (cat) {
      var items = list.filter(function (p) { return p.cat === cat; });
      if (!items.length) return "";
      var last = null;
      return '<h3 class="group-h">' + t("g." + cat) + "</h3><ol>" + items.map(function (p) {
        var rep = p.year === last; last = p.year;
        var href = p.doi ? "https://doi.org/" + p.doi : p.url;
        var ve = "<i>" + esc(p.venue) + "</i>";
        if (p.volume) ve += ", " + esc(p.volume) + (p.number ? "(" + esc(p.number) + ")" : "");
        if (p.pages) ve += ", " + esc(p.pages);
        if (p.place) ve += ". " + esc(p.place);
        var acts = [];
        if (p.doi) acts.push('<a href="https://doi.org/' + esc(p.doi) + '" target="_blank" rel="noopener">DOI</a>');
        else if (p.url) acts.push('<a href="' + esc(p.url) + '" target="_blank" rel="noopener">Link</a>');
        if (cat !== "outreach") acts.push('<button type="button" data-cite="' + esc(p.id) + '">' + t("cite") + "</button>");
        return '<li class="pub"><div class="y' + (rep ? " rep" : "") + '">' + p.year + "</div><div>" +
          "<h4>" + (href ? '<a href="' + esc(href) + '" target="_blank" rel="noopener">' + esc(p.title) + "</a>" : esc(p.title)) +
          (p.kind ? '<span class="kind">' + t("k." + p.kind) + "</span>" : "") + "</h4>" +
          '<p class="au">' + p.authors.map(function (a) { return ME.test(a) ? "<b>" + esc(a) + "</b>" : esc(a); }).join(", ") + "</p>" +
          '<p class="ve">' + ve + "</p>" +
          (acts.length ? '<div class="acts">' + acts.join("") + "</div>" : "") +
          "</div></li>";
      }).join("") + "</ol>";
    }).join("");
  }

  function renderAll() { renderStatic(); renderExp(); renderPubs(); }

  // ---------------------------------------------------------------- eventos
  document.querySelector(".seg").addEventListener("click", function (ev) {
    var b = ev.target.closest("[data-lang]"); if (!b) return;
    S.lang = b.dataset.lang; localStorage.setItem("jpc-lang", S.lang);
    var u = new URL(location.href); u.searchParams.set("lang", S.lang); history.replaceState(null, "", u);
    renderAll();
  });
  $("theme").addEventListener("click", function () {
    var n = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = n; localStorage.setItem("jpc-theme", n);
  });
  $("print").addEventListener("click", function () { print(); });
  addEventListener("beforeprint", function () { renderPubs(true); });
  addEventListener("afterprint", function () { renderPubs(); });

  var qt;
  $("q").addEventListener("input", function (ev) {
    clearTimeout(qt); qt = setTimeout(function () { S.q = ev.target.value.trim(); renderPubs(); }, 120);
  });
  $("pubs").addEventListener("click", function (ev) {
    var b = ev.target.closest("[data-cite]"); if (!b) return;
    var p = PUBS.filter(function (x) { return x.id === b.dataset.cite; })[0]; if (!p) return;
    var text = cite(p);
    (navigator.clipboard ? navigator.clipboard.writeText(text) : Promise.reject()).catch(function () {
      var ta = document.createElement("textarea"); ta.value = text; document.body.appendChild(ta); ta.select();
      try { document.execCommand("copy"); } catch (e) {} ta.remove();
    }).then(function () { toast(t("copied")); });
  });
  var tt;
  function toast(m) { var el = $("toast"); el.textContent = m; el.classList.add("show"); clearTimeout(tt); tt = setTimeout(function () { el.classList.remove("show"); }, 2000); }

  if ("IntersectionObserver" in window) {
    var links = document.querySelectorAll(".toc a");
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) links.forEach(function (l) { l.classList.toggle("on", l.getAttribute("href") === "#" + e.target.id); });
      });
    }, { rootMargin: "-30% 0px -60% 0px" });
    document.querySelectorAll(".main section").forEach(function (s) { io.observe(s); });
  }

  // botón volver arriba
  var top = $("to-top");
  top.addEventListener("click", function () { scrollTo({ top: 0, behavior: "smooth" }); });
  var onScroll = function () { top.classList.toggle("show", scrollY > 500); };
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  renderAll();
})();
