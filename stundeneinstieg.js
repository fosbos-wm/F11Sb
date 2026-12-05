/* Stundeneinstieg: verknüpft Termine im Wochenplan mit der passenden Digitalen Tafel.
   Neue Einführung anlegen:
   1. HTML-Datei in tafeln-einstieg/lb1 … lb4 hochladen.
   2. Unten in TAFELN eine Zeile ergänzen.
   3. In index.html die Versionsnummer hinter stundeneinstieg.js erhöhen. */
(function () {
  "use strict";

  var TAFELN = [
    { lb: 3, titel: "Päd. Mündigkeit nach Roth", seiten: 3,
      datei: "tafeln-einstieg/lb3/lb3-03_muendigkeit-roth.html?v=1",
      suche: /m(ü|ue)ndigkeit/i }
  ];

  var LB = {
    1: { name: "Wissenschaft & Erziehung", farbe: "#2494A8" },
    2: { name: "Wahrnehmung, Gedächtnis, Emotion, Motivation", farbe: "#8460B8" },
    3: { name: "Erziehung", farbe: "#5FA33E" },
    4: { name: "Lernen", farbe: "#E08A2E" }
  };

  /* Termine im Wochenraster und in den Wochenübersichten (Lehrkräfte und Schüler:innen) */
  var EINTRAG = ".lxg-t, .lx3-t, .lxs-ev, .lxs-wz, .lxs-tz > span";
  /* Diese Terminarten behalten ihr bisheriges Verhalten, auch wenn das Thema im Titel steht */
  var ANDERE = /k-?prim|selbstlernkurs|fachaufsatz|check-?(in|out)|lernrallye|\btest\b|übung|projekt|rückgabe|feedback|lernstandsgespräch/i;

  function tafelZu(el) {
    var text = (el.textContent || "") + " " + (el.getAttribute("title") || "");
    if (ANDERE.test(text)) return null;
    return TAFELN.filter(function (t) { return t.suche.test(text); })[0] || null;
  }

  function treffer(ev) {
    var z = ev.target;
    if (!z || !z.closest || z.closest("button, a")) return null;
    var el = z.closest(EINTRAG);
    var t = el && tafelZu(el);
    return t ? t : null;
  }

  /* ---------- Vollbild-Ansicht der Tafel ---------- */
  var offen = null;

  function schliessen() {
    if (!offen) return;
    if (document.fullscreenElement) document.exitFullscreen().catch(function () {});
    offen.remove();
    offen = null;
    document.documentElement.style.overflow = "";
  }

  function oeffnen(t) {
    schliessen();
    var box = document.createElement("div");
    box.className = "se-ansicht";
    box.setAttribute("role", "dialog");
    box.setAttribute("aria-label", "Digitale Tafel: " + t.titel);
    box.style.setProperty("--lb", LB[t.lb].farbe);
    box.innerHTML = '<div class="se-kopf"><span class="se-chip">LB ' + t.lb + '</span><b></b>' +
      '<button type="button" class="se-zu">✕ Schließen</button></div>' +
      '<iframe allow="fullscreen" allowfullscreen></iframe>';
    box.querySelector("b").textContent = "Einführung in die Unterrichtsstunde · " + t.titel;
    box.querySelector(".se-zu").onclick = schliessen;
    var f = box.querySelector("iframe");
    f.title = t.titel;
    f.onload = function () {
      try {
        f.contentWindow.focus();
        f.contentWindow.addEventListener("keydown", function (e) { if (e.key === "Escape") schliessen(); });
      } catch (e) {}
    };
    f.src = t.datei + "#embed-1";
    document.body.appendChild(box);
    document.documentElement.style.overflow = "hidden";
    offen = box;
  }

  /* Vor den Handlern der App abfangen (sonst würde z. B. die Stunde im Raster markiert) */
  window.addEventListener("mousedown", function (ev) {
    if (treffer(ev)) { ev.stopPropagation(); ev.preventDefault(); }
  }, true);
  window.addEventListener("click", function (ev) {
    var t = treffer(ev);
    if (t) { ev.stopPropagation(); ev.preventDefault(); oeffnen(t); }
  }, true);
  window.addEventListener("keydown", function (ev) {
    if (offen && ev.key === "Escape") { schliessen(); return; }
    if ((ev.key === "Enter" || ev.key === " ") && ev.target.closest) {
      var t = treffer(ev);
      if (t) { ev.stopPropagation(); ev.preventDefault(); oeffnen(t); }
    }
  }, true);
  window.addEventListener("hashchange", schliessen);

  /* ---------- Ordner auf der Seite „Digitale Tafel“ (nur Lehrkräfte) ---------- */
  var ordnerOffen = {};

  function ordner() {
    var inhalt = document.getElementById("content");
    if (!inhalt || location.hash !== "#tafel" || inhalt.querySelector(".se-ordner")) return;
    /* Den Knopf „Neue Tafel“ gibt es nur für Lehrkräfte */
    if (!inhalt.querySelector("[onclick*=\"openWhiteboardForm('tafel')\"]")) return;
    var anker = inhalt.querySelector(".wb-einstiege");
    if (!anker) return;

    var haupt = document.createElement("details");
    haupt.className = "se-ordner";
    haupt.open = true;
    haupt.innerHTML = "<summary>Einführung in die Unterrichtsstunde</summary>";

    [1, 2, 3, 4].forEach(function (n) {
      var liste = TAFELN.filter(function (t) { return t.lb === n; });
      var d = document.createElement("details");
      d.className = "se-lb";
      d.style.setProperty("--lb", LB[n].farbe);
      d.open = ordnerOffen[n] !== undefined ? ordnerOffen[n] : liste.length > 0;
      d.addEventListener("toggle", function () { ordnerOffen[n] = d.open; });
      d.innerHTML = "<summary>LB " + n + " · " + LB[n].name + " <small>" + liste.length + "</small></summary>";
      var gitter = document.createElement("div");
      gitter.className = "se-gitter";
      liste.forEach(function (t) {
        var k = document.createElement("button");
        k.type = "button";
        k.className = "se-karte";
        k.innerHTML = "<b></b><small>" + t.seiten + " Tafelseiten</small>";
        k.querySelector("b").textContent = t.titel;
        k.onclick = function () { oeffnen(t); };
        gitter.appendChild(k);
      });
      if (!liste.length) gitter.innerHTML = '<span class="se-leer">Noch keine Tafel.</span>';
      d.appendChild(gitter);
      haupt.appendChild(d);
    });
    anker.parentNode.insertBefore(haupt, anker);
  }

  /* Anklickbare Termine kennzeichnen */
  function markieren() {
    document.querySelectorAll(EINTRAG).forEach(function (el) {
      if (!el.classList.contains("se-link") && tafelZu(el)) el.classList.add("se-link");
    });
  }

  var geplant = false;
  function pruefen() {
    if (geplant) return;
    geplant = true;
    requestAnimationFrame(function () { geplant = false; markieren(); ordner(); });
  }

  var css = document.createElement("style");
  css.textContent =
    ".se-link{cursor:pointer!important;text-decoration:underline;text-underline-offset:2px}" +
    ".se-link:hover{filter:brightness(.93)}" +
    ".se-ansicht{position:fixed;inset:0;z-index:100000;background:#0F1420;display:flex;flex-direction:column}" +
    ".se-kopf{display:flex;align-items:center;gap:10px;padding:8px 12px;background:#fff;border-bottom:5px solid var(--lb);color:#1B2A47}" +
    ".se-kopf b{flex:1;min-width:0;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}" +
    ".se-chip{background:var(--lb);color:#fff;border-radius:999px;padding:3px 10px;font-size:13px;font-weight:700;white-space:nowrap}" +
    ".se-zu{border:0;border-radius:10px;padding:8px 14px;background:#1B2A47;color:#fff;font-weight:700;cursor:pointer;white-space:nowrap}" +
    ".se-ansicht iframe{flex:1;width:100%;border:0}" +
    ".se-ordner{margin:0 0 18px;border:1px solid #d8e2ec;border-radius:16px;padding:12px 16px;background:#fff}" +
    ".se-ordner>summary{font-size:20px;font-weight:700;cursor:pointer}" +
    ".se-lb{margin-top:10px;border-left:6px solid var(--lb);border-radius:12px;padding:10px 14px;background:#f7f9fb;background:color-mix(in srgb,var(--lb) 9%,#fff)}" +
    ".se-lb>summary{cursor:pointer;font-weight:700;color:var(--lb)}" +
    ".se-lb>summary small{margin-left:6px;background:var(--lb);color:#fff;border-radius:999px;padding:1px 8px}" +
    ".se-gitter{display:flex;flex-wrap:wrap;gap:10px;margin-top:10px}" +
    ".se-karte{display:flex;flex-direction:column;gap:4px;text-align:left;min-width:230px;padding:14px 16px;border:1px solid var(--lb);border-top:6px solid var(--lb);border-radius:12px;background:#fff;color:#1B2A47;cursor:pointer;font:inherit}" +
    ".se-leer{color:#6b7785;font-size:13px}";
  document.head.appendChild(css);

  new MutationObserver(pruefen).observe(document.documentElement, { childList: true, subtree: true });
  window.addEventListener("hashchange", pruefen);
  pruefen();
})();
