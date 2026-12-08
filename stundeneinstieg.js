/* Stundeneinstieg: verknüpft Termine im Wochenplan mit der passenden Digitalen Tafel.
   Beim Planen: Art „Einführung ins Thema“ wählen, dann das Thema (nach LB1–LB4 sortiert).
   Neue Einführung anlegen:
   1. Tafel in tafeln-einstieg/lb1 … lb4 hochladen.
   2. Unten in TAFELN eine Zeile ergänzen.
   3. In index.html die Versionsnummer hinter stundeneinstieg.js erhöhen. */
(function () {
  "use strict";

  var VORSATZ = "Einführung: "; /* so heißt der Termin im Wochenplan */
  var ART = "Einführung ins Thema";
  var TAFELN = [
    { lb: 2, nr: 1, titel: "Der Begriff Persönlichkeit",
      datei: "tafeln-einstieg/lb2/lb2-01_persoenlichkeit/01_rucksack.html?v=1",
      ablauf: "tafeln-einstieg/lb2/lb2-01_persoenlichkeit/ablauf.json?v=1",
      alt: /begriff.{0,6}pers(ö|oe)nlichkeit/i }
  ];

  var LB = {
    1: { name: "Entwicklung", farbe: "#3F7FC1" },
    2: { name: "Persönlichkeit und Identität", farbe: "#8A64B8" },
    3: { name: "Soziale Arbeit", farbe: "#3C9A6B" },
    4: { name: "Kommunikation", farbe: "#C9773A" }
  };

  /* Termine im Wochenraster und in den Wochenübersichten (Lehrkräfte und Schüler:innen) */
  var EINTRAG = ".lxg-t, .lx3-t, .lxs-ev, .lxs-wz, .lxs-tz > span";
  /* Diese Terminarten behalten ihr bisheriges Verhalten, auch wenn das Thema im Titel steht */
  var ANDERE = /k-?prim|selbstlernkurs|fachaufsatz|check-?(in|out)|lernrallye|\btest\b|übung|projekt|rückgabe|feedback|lernstandsgespräch/i;

  function tafelZu(el) {
    var text = (el.textContent || "") + " " + (el.getAttribute("title") || "");
    var genau = TAFELN.filter(function (t) { return text.indexOf(VORSATZ + t.titel) >= 0; })[0];
    if (genau) return genau;
    if (ANDERE.test(text)) return null;
    return TAFELN.filter(function (t) { return t.alt && t.alt.test(text); })[0] || null;
  }

  function treffer(ev) {
    var z = ev.target;
    if (!z || !z.closest || z.closest("button, a")) return null;
    var el = z.closest(EINTRAG);
    var t = el && tafelZu(el);
    return t ? t : null;
  }

  /* ---------- Weg zurück zum Termin (Details, Löschen) ----------
     Ein Klick auf den Termin öffnet die Tafel statt des Termin-Fensters der App. Deshalb führt ein Knopf dorthin. */
  function terminKnopf(box, termin) {
    if (!termin) return;
    var info = termin.closest("[data-ptinfo]"), raster = termin.closest(".lxg-t");
    if (!info && !raster) return;
    var id = info && info.getAttribute("data-ptinfo");
    var k = document.createElement("button");
    k.type = "button";
    k.className = "se-termin";
    k.textContent = info ? "Termin-Details" : "Termin löschen";
    k.onclick = function () {
      schliessen();
      if (info) {
        /* Hilfselement: löst das Termin-Fenster der App aus, ohne die Tafel erneut zu öffnen */
        var x = document.createElement("span");
        x.setAttribute("data-ptinfo", id);
        x.hidden = true;
        document.body.appendChild(x);
        x.click();
        x.remove();
        return;
      }
      /* Planungsraster: zur Liste mit den Löschen-Knöpfen springen */
      var kopf = Array.prototype.filter.call(document.querySelectorAll(".lxw-liste > h4"), function (h) {
        return h.textContent.indexOf("Geplante Pflichttermine") >= 0;
      })[0];
      if (kopf) kopf.scrollIntoView({ behavior: "smooth", block: "start" });
    };
    box.querySelector(".se-kopf").insertBefore(k, box.querySelector(".se-zu"));
  }

  /* ---------- Vollbild-Ansicht der Tafel ---------- */
  var offen = null;

  function schliessen() {
    if (!offen) return;
    if (offen._ende) offen._ende();
    if (document.fullscreenElement) document.exitFullscreen().catch(function () {});
    offen.remove();
    offen = null;
    document.documentElement.style.overflow = "";
  }

  /* Lehrkräfte: Referentenansicht (Tafel + mitlaufender Ablauf), wenn ein Ablauf hinterlegt ist.
     Schüler:innen und Tafeln ohne Ablauf: nur die Tafel. */
  function istLehrkraft() {
    try { return !!(window.lxIstLehrkraft && window.lxIstLehrkraft()); } catch (e) { return false; }
  }
  var ablaufCache = {};
  function ablaufLaden(t) {
    if (!t.ablauf) return Promise.resolve(null);
    if (!ablaufCache[t.ablauf]) {
      ablaufCache[t.ablauf] = fetch(t.ablauf).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; });
    }
    return ablaufCache[t.ablauf];
  }

  function oeffnen(t, termin) {
    if (istLehrkraft() && t.ablauf) {
      ablaufLaden(t).then(function (a) {
        if (a && a.zeilen && a.tafeln) oeffnenReferent(t, termin, a); else oeffnenEinfach(t, termin);
      });
      return;
    }
    oeffnenEinfach(t, termin);
  }

  function oeffnenEinfach(t, termin) {
    schliessen();
    var box = document.createElement("div");
    box.className = "se-ansicht";
    box.setAttribute("role", "dialog");
    box.setAttribute("aria-label", "Digitale Tafel: " + t.titel);
    box.style.setProperty("--lb", LB[t.lb].farbe);
    box.innerHTML = '<div class="se-kopf"><span class="se-chip">LB ' + t.lb + '</span><b></b>' +
      '<button type="button" class="se-zu">✕ Schließen</button></div>' +
      '<div class="se-hinweis">Handy quer drehen, dann ist die Tafel größer.</div>' +
      '<div class="se-buehne"><iframe allow="fullscreen" allowfullscreen></iframe></div>';
    box.querySelector("b").textContent = "Einführung in die Unterrichtsstunde · " + t.titel;
    box.querySelector(".se-zu").onclick = schliessen;
    var f = box.querySelector("iframe");
    f.title = t.titel;
    terminKnopf(box, termin);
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
    einpassen();
  }


  /* ---------- Referentenansicht (nur Lehrkräfte) ---------- */
  function h(x) {
    return String(x == null ? "" : x).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;" }[c];
    });
  }

  function tabelle(kopf, zeilen) {
    return '<table class="se-tab"><thead><tr>' + kopf.map(function (k) { return "<th>" + h(k) + "</th>"; }).join("") +
      "</tr></thead><tbody>" + zeilen.map(function (z) {
        return "<tr>" + z.map(function (c) { return "<td>" + h(c) + "</td>"; }).join("") + "</tr>";
      }).join("") + "</tbody></table>";
  }

  function aktuelleZeile(a, z) {
    for (var i = 0; i < a.zeilen.length; i++) {
      var r = a.zeilen[i];
      if (r.tafel === z.tafel && z.schritt >= r.von && z.schritt <= r.bis) return i;
    }
    return -1;
  }

  function panelHTML(a, z) {
    var zi = aktuelleZeile(a, z), r = zi >= 0 ? a.zeilen[zi] : null;
    var tf = a.tafeln.filter(function (x) { return x.nr === z.tafel; })[0] || a.tafeln[0];
    var summe = a.zeilen.reduce(function (s, x) { return s + (parseInt(x.zeit, 10) || 0); }, 0);
    var o = '<div class="se-tabs">' + a.tafeln.map(function (x) {
      return '<button type="button" data-sp="tafel" data-n="' + x.nr + '" class="' + (x.nr === z.tafel ? "an" : "") + '">Tafelbild ' + x.nr + "</button>";
    }).join("") + "</div>";

    if (r) {
      o += '<section class="se-jetzt"><div class="se-jz-kopf"><span class="se-zeit">' + h(r.zeit) + '</span><span class="se-form">' + h(r.form) +
        '</span><span class="se-pos">Ablauf ' + (zi + 1) + " von " + a.zeilen.length + "</span></div><h3>" + h(r.schritt) + "</h3>" +
        '<p class="se-impuls">' + h(r.impuls) + "</p>" +
        (tf.schritte && tf.schritte[z.schritt - 1] ? '<p class="se-auf"><b>Auf der Tafel (' + z.schritt + " / " + z.von + "):</b> " + h(tf.schritte[z.schritt - 1]) + "</p>" : "") +
        "</section>";
    }

    o += '<section class="se-info"><h4>Tafelbild ' + tf.nr + " · " + h(tf.titel) + "</h4><p><b>Inhalt:</b> " + h(tf.inhalt) +
      "<br><b>Führt zu:</b> " + h(tf.fuehrtZu) + "</p>";
    if (tf.ergebnis) {
      o += "<h5>" + h(tf.ergebnis.titel) + "</h5>" + tabelle(tf.ergebnis.kopf, tf.ergebnis.zeilen) +
        '<p class="se-merk">' + h(tf.ergebnis.merksatz) + "</p>";
    }
    if (tf.sicherung) {
      o += "<h5>" + h(tf.sicherung.titel) + "</h5>" + tabelle(tf.sicherung.kopf, tf.sicherung.zeilen);
    }
    if (tf.definition) {
      o += '<div class="se-def"><b>' + h(tf.definition.titel) + "</b><p>" + h(tf.definition.text) + "</p></div>";
    }
    o += "</section>";

    o += '<section class="se-gesamt"><h4>Ablauf gesamt · ' + summe + " Min.</h4><table class=\"se-tab\"><thead><tr><th>Zeit</th><th>Schritt und Sozialform</th><th>Impuls</th><th>Tafelbild</th></tr></thead><tbody>" +
      a.zeilen.map(function (x, i) {
        return '<tr class="se-zeile' + (i === zi ? " aktiv" : "") + '"><td>' + h(x.zeit) + "</td><td>" + h(x.schritt) + " <small>(" + h(x.form) + ")</small></td><td>" +
          h(x.impuls) + "</td><td>" + x.tafel + "</td></tr>";
      }).join("") + "</tbody></table></section>";

    o += '<details class="se-det"><summary>Idee, Ziel und Material</summary><p><b>Idee:</b> ' + h(a.idee) + "</p><p><b>Ziel:</b> " + h(a.ziel) +
      "</p><b>Material</b><ul>" + a.material.map(function (m) { return "<li>" + h(m) + "</li>"; }).join("") + "</ul></details>";
    return o;
  }

  function oeffnenReferent(t, termin, a) {
    schliessen();
    var box = document.createElement("div");
    box.className = "se-ansicht";
    box.setAttribute("role", "dialog");
    box.setAttribute("aria-label", "Referentenansicht: " + t.titel);
    box.style.setProperty("--lb", LB[t.lb].farbe);
    var teil = 0.333;
    try { var gs = parseFloat(localStorage.getItem("seTeil")); if (gs >= 0.2 && gs <= 0.6) teil = gs; } catch (e) {}
    box.innerHTML = '<div class="se-kopf"><span class="se-chip">LB ' + t.lb + '</span><b></b>' +
      '<button type="button" class="se-zu">✕ Schließen</button></div>' +
      '<div class="se-geteilt"><div class="se-links"><div class="se-vorschau"><iframe allow="fullscreen" allowfullscreen></iframe></div>' +
      '<div class="se-steuer"><button type="button" data-sp="zurueck">‹ Schritt</button><button type="button" data-sp="vor" class="se-vor">Weiter ›</button>' +
      '<label class="se-gr">Tafelgröße <select data-sp="breite"><option value="0.25">klein</option><option value="0.333">⅓</option><option value="0.5">groß</option></select></label></div>' +
      '<p class="se-tipp">Pfeiltasten und Leertaste blättern weiter. Der Ablauf rechts läuft automatisch mit.</p></div>' +
      '<div class="se-rechts"></div></div>';
    box.querySelector("b").textContent = "Einführung in die Unterrichtsstunde · " + t.titel;
    box.querySelector(".se-zu").onclick = schliessen;
    terminKnopf(box, termin);

    var geteilt = box.querySelector(".se-geteilt"), vor = box.querySelector(".se-vorschau"),
        f = vor.querySelector("iframe"), rechts = box.querySelector(".se-rechts"),
        wahl = box.querySelector('select[data-sp="breite"]');
    var z = { tafel: 1, schritt: 1, von: 1 }, letzteZeile = -2, beobachter = null;

    function breite(p) {
      geteilt.style.gridTemplateColumns = (p * 100) + "% 1fr";
      var best = ["0.25", "0.333", "0.5"].reduce(function (x, y) { return Math.abs(y - p) < Math.abs(x - p) ? y : x; });
      wahl.value = best;
      skalieren();
    }
    function skalieren() {
      var s = vor.clientWidth / 1366;
      if (s > 0) f.style.cssText = "width:1366px;height:768px;transform-origin:0 0;transform:scale(" + s + ")";
    }
    function zeichnen() {
      var zi = aktuelleZeile(a, z), alteScroll = rechts.scrollTop;
      rechts.innerHTML = panelHTML(a, z);
      if (zi === letzteZeile) rechts.scrollTop = alteScroll;
      else {
        var akt = rechts.querySelector(".se-zeile.aktiv");
        if (akt && akt.scrollIntoView) akt.scrollIntoView({ block: "nearest" });
      }
      letzteZeile = zi;
    }
    function tafelLaden(n) {
      var tf = a.tafeln.filter(function (x) { return x.nr === n; })[0];
      if (!tf) return;
      z.tafel = n; z.schritt = 1;
      f.src = tf.datei + "#embed-1";
      zeichnen();
    }
    function lesen() {
      try {
        var d = f.contentDocument, sc = d && d.getElementById("stepcount");
        var m = sc && /(\d+)\s*\/\s*(\d+)/.exec(sc.textContent);
        var pfad = f.contentWindow.location.pathname, nr = /\/0?(\d)_[^\/]*\.html$/.exec(pfad);
        if (nr) z.tafel = parseInt(nr[1], 10);
        if (m) { z.schritt = parseInt(m[1], 10); z.von = parseInt(m[2], 10); }
        zeichnen();
      } catch (e) {}
    }
    function inTafel(fn) { try { return fn(f.contentDocument); } catch (e) { return null; } }
    function weiter() {
      var n = inTafel(function (d) { return d.getElementById("next"); });
      if (n && !n.disabled) { n.click(); return; }
      if (z.tafel < a.tafeln.length) tafelLaden(z.tafel + 1);
    }
    function zurueck() {
      if (z.schritt > 1) {
        var b = inTafel(function (d) {
          return Array.prototype.filter.call(d.querySelectorAll("button"), function (x) { return /^‹/.test(x.textContent); })[0];
        });
        if (b) b.click();
      } else if (z.tafel > 1) tafelLaden(z.tafel - 1);
    }

    f.onload = function () {
      try {
        var w = f.contentWindow, d = f.contentDocument;
        w.focus();
        w.addEventListener("keydown", function (e) { if (e.key === "Escape") schliessen(); });
        /* Am Ende einer Tafel springt Weiter zur nächsten, am Anfang Zurück zur vorigen (vor dem Handler der Tafel) */
        w.addEventListener("keydown", function (e) {
          var tg = e.target, tag = tg && tg.tagName;
          if (/INPUT|TEXTAREA|SELECT/.test(tag) || (tg && tg.isContentEditable)) return;
          var n = d.getElementById("next");
          if ((e.key === "ArrowRight" || (e.key === " " && tag !== "BUTTON")) && n && n.disabled) { e.preventDefault(); weiter(); }
          else if (e.key === "ArrowLeft" && z.schritt <= 1 && z.tafel > 1) { e.preventDefault(); zurueck(); }
        }, true);
        var sc = d.getElementById("stepcount");
        if (beobachter) beobachter.disconnect();
        if (sc && w.MutationObserver) {
          beobachter = new w.MutationObserver(lesen);
          beobachter.observe(sc, { childList: true, characterData: true, subtree: true });
        }
      } catch (e) {}
      lesen();
    };

    box.addEventListener("click", function (ev) {
      var k = ev.target.closest && ev.target.closest("[data-sp]");
      if (!k || k.tagName === "SELECT") return;
      var w = k.getAttribute("data-sp");
      if (w === "tafel") tafelLaden(parseInt(k.getAttribute("data-n"), 10));
      else if (w === "vor") weiter();
      else if (w === "zurueck") zurueck();
    });
    wahl.addEventListener("change", function () {
      var p = parseFloat(wahl.value);
      try { localStorage.setItem("seTeil", String(p)); } catch (e) {}
      breite(p);
    });
    /* Tastatur auch dann, wenn der Fokus nicht in der Tafel liegt */
    function taste(e) {
      if (offen !== box) return;
      var t = e.target, tag = t && t.tagName;
      if (/INPUT|TEXTAREA|SELECT/.test(tag) || (t && t.isContentEditable)) return;
      if (e.key === "ArrowRight" || (e.key === " " && tag !== "BUTTON")) { e.preventDefault(); weiter(); }
      else if (e.key === "ArrowLeft") { e.preventDefault(); zurueck(); }
    }
    document.addEventListener("keydown", taste);
    var ro = window.ResizeObserver ? new ResizeObserver(skalieren) : null;
    if (ro) ro.observe(vor);
    window.addEventListener("resize", skalieren);
    box._ende = function () {
      document.removeEventListener("keydown", taste);
      window.removeEventListener("resize", skalieren);
      if (ro) ro.disconnect();
      if (beobachter) beobachter.disconnect();
    };

    document.body.appendChild(box);
    document.documentElement.style.overflow = "hidden";
    offen = box;
    breite(teil);
    zeichnen();
    f.src = a.tafeln[0].datei + "#embed-1";
  }

  /* Die Tafeln sind für den Beamer (16:9) gebaut: auf kleinen Bildschirmen als Ganzes verkleinern */
  function einpassen() {
    if (!offen) return;
    var b = offen.querySelector(".se-buehne");
    if (!b) return;
    var f = b.querySelector("iframe");
    var w = b.clientWidth, h = b.clientHeight;
    if (w >= 1000 && h >= 500) { f.style.cssText = ""; return; }
    var s = Math.min(w / 1366, h / 768);
    f.style.cssText = "width:1366px;height:768px;transform-origin:0 0;transform:scale(" + s + ");" +
      "left:" + (w - 1366 * s) / 2 + "px;top:" + (h - 768 * s) / 2 + "px";
  }
  window.addEventListener("resize", einpassen);

  /* Vor den Handlern der App abfangen (sonst würde z. B. die Stunde im Raster markiert) */
  window.addEventListener("mousedown", function (ev) {
    if (treffer(ev)) { ev.stopPropagation(); ev.preventDefault(); }
  }, true);
  window.addEventListener("click", function (ev) {
    var t = treffer(ev);
    if (t) { ev.stopPropagation(); ev.preventDefault(); oeffnen(t, ev.target.closest(EINTRAG)); }
  }, true);
  window.addEventListener("keydown", function (ev) {
    if (offen && ev.key === "Escape") { schliessen(); return; }
    if ((ev.key === "Enter" || ev.key === " ") && ev.target.closest) {
      var t = treffer(ev);
      if (t) { ev.stopPropagation(); ev.preventDefault(); oeffnen(t, ev.target.closest(EINTRAG)); }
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
    var anker = inhalt.querySelector(".wb-gitter");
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
        k.innerHTML = "<b></b><small>Nr. " + t.nr + " · 3 Tafelseiten</small>";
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

  /* ---------- Auswahl beim Einplanen: Art „Einführung ins Thema“ ---------- */
  function wert(id, v) {
    var x = document.getElementById(id);
    if (!x) return;
    x.value = v;
    x.dispatchEvent(new Event("change", { bubbles: true }));
  }

  function gewaehlt() {
    var w = document.getElementById("seThema");
    return w && w.value !== "" ? TAFELN[Number(w.value)] : null;
  }

  function themaUebernehmen() {
    var t = gewaehlt(), titel = document.getElementById("ptTitel");
    if (!titel) return;
    if (t) {
      titel.value = VORSATZ + t.titel;
      wert("ptFach", "Pädagogik / Psychologie");
      wert("ptLb", String(t.lb));
    } else if (titel.value.indexOf(VORSATZ) === 0) {
      titel.value = "";
    }
  }

  function auswahlZeigen() {
    var art = document.getElementById("ptArt"), wrap = document.getElementById("seThemaWrap");
    if (!art || !wrap) return;
    var an = art.value === ART;
    wrap.hidden = !an;
    ["ptLbWrap", "ptNeuWrap"].forEach(function (id) {
      var x = document.getElementById(id);
      if (x && an) x.hidden = true;
    });
  }

  function auswahlEinbauen() {
    var art = document.getElementById("ptArt");
    if (!art || document.getElementById("seThemaWrap")) return;
    var o = document.createElement("option");
    o.textContent = ART;
    art.insertBefore(o, art.options[1] || null);

    var wrap = document.createElement("label");
    wrap.id = "seThemaWrap";
    wrap.hidden = true;
    wrap.textContent = "Einführungsthema (öffnet die Digitale Tafel)";
    var wahl = document.createElement("select");
    wahl.id = "seThema";
    wahl.add(new Option("Bitte wählen", ""));
    [1, 2, 3, 4].forEach(function (n) {
      var g = document.createElement("optgroup");
      g.label = "LB " + n + " · " + LB[n].name;
      TAFELN.forEach(function (t, i) {
        if (t.lb === n) g.appendChild(new Option(t.nr + ". " + t.titel, String(i)));
      });
      if (!g.children.length) {
        var leer = new Option("noch keine Einführung vorhanden", "");
        leer.disabled = true;
        g.appendChild(leer);
      }
      wahl.appendChild(g);
    });
    wrap.appendChild(wahl);
    var zeile = art.closest("label");
    zeile.parentNode.insertBefore(wrap, zeile.nextSibling);

    wahl.addEventListener("change", themaUebernehmen);
  }

  /* läuft nach dem Handler der App, damit unsere Anzeige gilt */
  window.addEventListener("change", function (ev) {
    if (!ev.target || ev.target.id !== "ptArt") return;
    if (ev.target.value !== ART) {
      var w = document.getElementById("seThema");
      if (w) { w.value = ""; themaUebernehmen(); }
    }
    auswahlZeigen();
  });

  /* Ohne Thema nicht speichern */
  window.addEventListener("click", function (ev) {
    var k = ev.target.closest && ev.target.closest('[data-wa="ptsave"]');
    var art = document.getElementById("ptArt");
    if (!k || !art || art.value !== ART) return;
    if (!gewaehlt()) {
      ev.stopPropagation();
      ev.preventDefault();
      alert("Bitte ein Einführungsthema wählen.");
      return;
    }
    themaUebernehmen();
  }, true);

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
    requestAnimationFrame(function () { geplant = false; markieren(); ordner(); auswahlEinbauen(); });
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
    ".se-termin{border:2px solid #1B2A47;border-radius:10px;padding:6px 12px;background:#fff;color:#1B2A47;font-weight:700;cursor:pointer;white-space:nowrap}" +
    ".se-buehne{flex:1;min-height:0;position:relative;overflow:hidden}" +
    ".se-buehne iframe{position:absolute;left:0;top:0;width:100%;height:100%;border:0}" +
    ".se-hinweis{display:none;color:#fff;text-align:center;font-size:13px;padding:8px}" +
    "@media (max-width:700px) and (orientation:portrait){.se-hinweis{display:block}}" +
    ".se-ordner{margin:0 0 18px;border:1px solid #d8e2ec;border-radius:16px;padding:12px 16px;background:#fff}" +
    ".se-ordner>summary{font-size:20px;font-weight:700;cursor:pointer}" +
    ".se-lb{margin-top:10px;border-left:6px solid var(--lb);border-radius:12px;padding:10px 14px;background:#f7f9fb;background:color-mix(in srgb,var(--lb) 9%,#fff)}" +
    ".se-lb>summary{cursor:pointer;font-weight:700;color:var(--lb)}" +
    ".se-lb>summary small{margin-left:6px;background:var(--lb);color:#fff;border-radius:999px;padding:1px 8px}" +
    ".se-gitter{display:flex;flex-wrap:wrap;gap:10px;margin-top:10px}" +
    ".se-karte{display:flex;flex-direction:column;gap:4px;text-align:left;min-width:230px;padding:14px 16px;border:1px solid var(--lb);border-top:6px solid var(--lb);border-radius:12px;background:#fff;color:#1B2A47;cursor:pointer;font:inherit}" +
    ".se-geteilt{flex:1;min-height:0;display:grid;grid-template-columns:33.3% 1fr}" +
    ".se-links{background:#0F1420;padding:10px;display:flex;flex-direction:column;gap:8px;overflow:auto;min-width:0}" +
    ".se-vorschau{position:relative;width:100%;aspect-ratio:16/9;background:#fff;border-radius:8px;overflow:hidden;flex:none}" +
    ".se-vorschau iframe{position:absolute;left:0;top:0;border:0}" +
    ".se-steuer{display:flex;gap:8px;align-items:center;flex-wrap:wrap}" +
    ".se-steuer button{border:0;border-radius:10px;padding:8px 14px;background:#e8edf3;color:#1B2A47;font-weight:700;cursor:pointer}" +
    ".se-steuer .se-vor{background:#fff;border:2px solid var(--lb)}" +
    ".se-gr{margin-left:auto;color:#cdd6e3;font-size:13px}.se-gr select{margin-left:4px;border-radius:8px;padding:4px}" +
    ".se-tipp{color:#9fb0c6;font-size:12px;margin:0}" +
    ".se-rechts{background:#f4f7fb;color:#1B2A47;overflow:auto;padding:14px 18px 40px;min-width:0}" +
    ".se-rechts h3,.se-rechts h4,.se-rechts h5{margin:0}" +
    ".se-tabs{display:flex;gap:8px;margin-bottom:12px;flex-wrap:wrap}" +
    ".se-tabs button{border:2px solid var(--lb);background:#fff;color:var(--lb);border-radius:999px;padding:6px 14px;font-weight:700;cursor:pointer}" +
    ".se-tabs button.an{background:var(--lb);color:#fff}" +
    ".se-jetzt{background:#fff;border:2px solid var(--lb);border-left-width:10px;border-radius:14px;padding:14px 18px;margin-bottom:14px}" +
    ".se-jz-kopf{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-bottom:6px}" +
    ".se-zeit{background:#1B2A47;color:#fff;border-radius:999px;padding:3px 12px;font-weight:700}" +
    ".se-form{background:color-mix(in srgb,var(--lb) 18%,#fff);color:var(--lb);border-radius:999px;padding:3px 12px;font-weight:700}" +
    ".se-pos{margin-left:auto;color:#6b7785;font-size:13px}" +
    ".se-jetzt h3{font-size:22px;line-height:1.25}" +
    ".se-impuls{font-size:22px;font-style:italic;margin:8px 0;color:#0b4f86}" +
    ".se-auf{margin:6px 0 0;color:#455468;font-size:14px}" +
    ".se-info,.se-gesamt{background:#fff;border:1px solid #d8e2ec;border-radius:14px;padding:12px 16px;margin-bottom:14px}" +
    ".se-info h4,.se-gesamt h4{font-size:16px;margin-bottom:6px;color:var(--lb)}" +
    ".se-info h5{margin:12px 0 6px;font-size:14px}" +
    ".se-info p{margin:4px 0;font-size:14px;line-height:1.4}" +
    ".se-tab{width:100%;border-collapse:collapse;font-size:14px}" +
    ".se-tab th,.se-tab td{border-bottom:1px solid #e3ebf2;padding:6px 8px;text-align:left;vertical-align:top}" +
    ".se-tab th{background:#eef3f8;font-size:13px}" +
    ".se-zeile.aktiv td{background:#fff1c9;font-weight:700}" +
    ".se-merk{background:#eef7ee;border-left:5px solid #3C9A6B;border-radius:8px;padding:8px 12px}" +
    ".se-def{margin-top:12px;background:#f1ecf8;border-left:6px solid #8A64B8;border-radius:10px;padding:10px 14px}" +
    ".se-def p{margin:4px 0 0;font-size:15px}" +
    ".se-det{background:#fff;border:1px solid #d8e2ec;border-radius:14px;padding:10px 16px;font-size:14px}" +
    ".se-det summary{cursor:pointer;font-weight:700}" +
    "@media (max-width:900px){.se-geteilt{grid-template-columns:1fr!important;grid-template-rows:auto 1fr;overflow:auto}.se-gr{display:none}}" +
    ".se-leer{color:#6b7785;font-size:13px}";
  document.head.appendChild(css);

  new MutationObserver(pruefen).observe(document.documentElement, { childList: true, subtree: true });
  window.addEventListener("hashchange", pruefen);
  pruefen();
})();
