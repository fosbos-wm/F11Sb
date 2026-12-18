/* Stundeneinstieg: verknüpft Termine im Wochenplan mit der passenden Digitalen Tafel.
   Beim Planen: Art „Einführung ins Thema“ wählen, dann das Thema (nach LB1–LB4 sortiert).
   Neue Einführung anlegen:
   1. HTML-Datei in tafeln-einstieg/lb1 … lb4 hochladen.
   2. Unten in TAFELN eine Zeile ergänzen.
   3. In index.html die Versionsnummer hinter stundeneinstieg.js erhöhen. */
(function () {
  "use strict";

  var VORSATZ = "Einführung: "; /* so heißt der Termin im Wochenplan */
  var ART = "Einführung ins Thema";
  var TAFELN = [
    { lb: 2, nr: 1, titel: "Wahrnehmung",
      datei: "tafeln-einstieg/lb2/lb2-01_augenzeugen.html?v=2" },
    { lb: 2, nr: 2, titel: "Gedächtnis",
      datei: "tafeln-einstieg/lb2/lb2-02_gedaechtnis-quiz.html?v=2" },
    { lb: 2, nr: 3, titel: "Speichersysteme",
      datei: "tafeln-einstieg/lb2/lb2-03_fuenf-schubladen.html?v=2" },
    { lb: 2, nr: 4, titel: "Strategien zum Wissenserwerb",
      datei: "tafeln-einstieg/lb2/lb2-04_hack-oder-hoax.html?v=2" },
    { lb: 2, nr: 5, titel: "Emotion",
      datei: "tafeln-einstieg/lb2/lb2-05_gefuehle-ohne-worte.html?v=2" },
    { lb: 2, nr: 6, titel: "Motivation",
      datei: "tafeln-einstieg/lb2/lb2-06_buchstaben-challenge.html?v=2" },
    { lb: 2, nr: 7, titel: "Attributionstheorie nach Weiner",
      datei: "tafeln-einstieg/lb2/lb2-07_wortgefluester.html?v=2" },
    { lb: 3, nr: 1, titel: "Was ist Erziehung?",
      datei: "tafeln-einstieg/lb3/lb3-01_erziehung-oder-nicht.html?v=2" },
    { lb: 3, nr: 2, titel: "Erziehungsstile nach Baumrind",
      datei: "tafeln-einstieg/lb3/lb3-02_party-frage.html?v=2" },
    { lb: 3, nr: 3, titel: "Päd. Mündigkeit nach Roth",
      datei: "tafeln-einstieg/lb3/lb3-03_muendigkeit-roth.html?v=2", alt: /m(ü|ue)ndigkeit/i },
    { lb: 3, nr: 4, titel: "Kindergarten und BayBEP",
      datei: "tafeln-einstieg/lb3/lb3-04_nur-spielen.html?v=2" },
    { lb: 4, nr: 1, titel: "Merkmale des Begriffs Lernen",
      datei: "tafeln-einstieg/lb4/lb4-01_gelernt-oder-gewachsen.html?v=2" },
    { lb: 4, nr: 2, titel: "Klassisches Konditionieren nach Pawlow",
      datei: "tafeln-einstieg/lb4/lb4-02_zitrone-und-pausengong.html?v=2" },
    { lb: 4, nr: 3, titel: "Operantes Konditionieren nach Thorndike und Skinner",
      datei: "tafeln-einstieg/lb4/lb4-03_warum-immer-wieder.html?v=2" },
    { lb: 4, nr: 4, titel: "Sozial-kognitive Theorie nach Bandura",
      datei: "tafeln-einstieg/lb4/lb4-04_geheime-begruessung.html?v=2" },
    { lb: 4, nr: 5, titel: "Medien als Einflussfaktor für Lernprozesse",
      datei: "tafeln-einstieg/lb4/lb4-05_scroll-stopp.html?v=2" }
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
    if (document.fullscreenElement) document.exitFullscreen().catch(function () {});
    if (offen._ende) { try { offen._ende(); } catch (e) {} }
    offen.remove();
    offen = null;
    document.documentElement.style.overflow = "";
  }


  /* ---------- Beamer: nur die Tafel, die Ansicht am Laptop bleibt unverändert ---------- */
  function beamerAnbinden(box, f, t) {
    var kanal = null, bw = null, pc = null, bsEl = box.querySelector(".se-bs"), letzte = "", beob = null;
    var req = null, presId = null, rcT = null, rcN = 0, beendet = false, wl = null, wlBusy = false;
    var BEAMER_URL = "beamer.html?v=20261218a";
    try { if (window.BroadcastChannel) kanal = new BroadcastChannel("fosbos-beamer"); } catch (e) {}
    function zustand() {
      var w = f.contentWindow, d = w.document, el = d.querySelectorAll("#stage *"), r = [];
      for (var i = 0; i < el.length; i++) {
        var n = el[i], leaf = !n.children.length;
        r.push(n.tagName === "IMG" ? null : [n.getAttribute("class") || "", n.getAttribute("style") || "", leaf ? n.textContent : null]);
      }
      return { seite: (Number(w.eval("cur")) || 0) + 1, zustand: r };
    }
    function senden(erzwingen) {
      var ok = (pc && pc.state === "connected") || (bw && !bw.closed);
      if (!ok) return;
      var zs;
      try { zs = zustand(); } catch (e) { return; }
      var j = JSON.stringify(zs);
      if (!erzwingen && j === letzte) return;
      letzte = j;
      var m = { typ: "stand", datei: t.datei, seite: zs.seite, zustand: zs.zustand };
      if (pc && pc.state === "connected") { try { pc.send(JSON.stringify(m)); } catch (e) {} }
      if (bw && !bw.closed && kanal) { try { kanal.postMessage(m); } catch (e) {} }
    }
    /* Bildschirm wachhalten, solange der Beamer verbunden ist (Standby/Bildschirmschoner kappt sonst die Verbindung) */
    function wachhalten(an) {
      try {
        if (!navigator.wakeLock) return;
        if (an) {
          if (wl || wlBusy || beendet) return;
          wlBusy = true;
          navigator.wakeLock.request("screen").then(function (s) {
            wlBusy = false;
            if (beendet) { try { s.release(); } catch (e) {} return; }
            wl = s;
            s.addEventListener("release", function () { if (wl === s) wl = null; });
          }).catch(function () { wlBusy = false; });
        } else if (wl) { var w0 = wl; wl = null; try { w0.release(); } catch (e) {} }
      } catch (e) { wlBusy = false; }
    }
    function bStatus() {
      var ok = (pc && pc.state === "connected") || (bw && !bw.closed);
      var neu;
      if (ok) neu = "● Beamer verbunden";
      else if (rcT) neu = "○ Beamer getrennt – verbinde neu …";
      else if (pc && pc.state === "terminated") neu = "○ Beamer beendet – bitte „Tafel auf Beamer“ erneut klicken";
      else neu = "";
      if (bsEl.textContent !== neu) bsEl.textContent = neu;
      wachhalten(!!ok);
      return ok;
    }
    /* Nach einem Abriss die laufende Präsentation selbst wieder aufnehmen (ohne Auswahlfenster) */
    function neuVerbinden() {
      if (beendet || rcT || !req || !presId) return;
      rcN = 0;
      var versuch = function () {
        if (beendet || (pc && pc.state === "connected")) { rcT = null; bStatus(); return; }
        rcN++;
        req.reconnect(presId).then(function (c) { rcT = null; pcSetzen(c); }).catch(function (err) {
          if ((err && err.name === "NotFoundError") || rcN >= 20) { rcT = null; bStatus(); return; }
          rcT = setTimeout(versuch, 3000);
        });
      };
      rcT = setTimeout(versuch, 1500);
      bStatus();
    }
    function schritt(d) {
      try { var w = f.contentWindow; if (typeof w.go === "function") w.go((Number(w.eval("cur")) || 0) + d); } catch (e) {}
    }
    function befehl(d) {
      if (!d) return;
      if (d.typ === "hallo") { bStatus(); senden(true); }
      else if (d.typ === "cmd") schritt(d.c === "vor" ? 1 : -1);
    }
    function popup() {
      if (!kanal) { bsEl.textContent = "Dieser Browser unterstützt die Beamer-Ausgabe nicht."; return; }
      var hier = window;
      bw = window.open(BEAMER_URL, "fosbosBeamer", "popup,width=1280,height=720");
      if (!bw) { bsEl.textContent = "Pop-up blockiert – bitte Pop-ups für diese Seite erlauben."; return; }
      var zur = function () { try { hier.focus(); } catch (e) {} };
      zur(); setTimeout(zur, 300); setTimeout(zur, 1200);
      try {
        if (window.getScreenDetails) window.getScreenDetails().then(function (sd) {
          var ex = sd.screens.filter(function (x) { return !x.isPrimary; })[0];
          if (ex && bw && !bw.closed) { bw.moveTo(ex.availLeft, ex.availTop); bw.resizeTo(ex.availWidth, ex.availHeight); zur(); }
        }).catch(function () {});
      } catch (e) {}
      setTimeout(function () { bStatus(); senden(true); }, 700);
    }
    function pcSetzen(c) {
      if (pc && pc !== c) { pc.onmessage = pc.onconnect = pc.onstatechange = pc.onclose = pc.onterminate = null; }
      pc = c; presId = c.id;
      c.onmessage = function (e) { try { befehl(JSON.parse(e.data)); } catch (x) {} };
      c.onconnect = function () { bStatus(); senden(true); };
      c.onstatechange = function () { if (pc === c) bStatus(); };
      c.onclose = function () { if (pc === c) { bStatus(); neuVerbinden(); } };
      c.onterminate = function () { if (pc === c) bStatus(); };
      bStatus(); senden(true);
    }
    box.querySelector(".se-bm").onclick = function () {
      if (bStatus()) { senden(true); return; }
      if (window.PresentationRequest) {
        try {
          if (!req) req = new PresentationRequest([new URL(BEAMER_URL, location.href).href]);
          var neuStarten = function () {
            /* alte, hängende Verbindung sauber beenden, damit keine zweite Beamer-Seite danebenliegt */
            try { if (pc && pc.state !== "terminated") pc.terminate(); } catch (e) {}
            req.start().then(pcSetzen).catch(function (err) {
              if (err && err.name === "NotAllowedError") return;
              popup();
            });
          };
          if (rcT) { clearTimeout(rcT); rcT = null; }
          if (pc && pc.state === "closed" && presId) {
            /* Erst die bestehende Präsentation wieder aufnehmen */
            req.reconnect(presId).then(pcSetzen).catch(neuStarten);
          } else neuStarten();
          return;
        } catch (e) {}
      }
      popup();
    };
    if (kanal) kanal.onmessage = function (e) { befehl(e.data); };
    var tk = 0;
    var takt = setInterval(function () { if (++tk % 3 === 0) bStatus(); senden(false); }, 300);
    /* Pfeiltasten auch, wenn der Fokus nicht in der Tafel liegt */
    function taste(e) {
      if (offen !== box) return;
      var tg = e.target, tag = tg && tg.tagName;
      if (/INPUT|TEXTAREA|SELECT/.test(tag) || (tg && tg.isContentEditable)) return;
      if (e.key === "ArrowRight" || (e.key === " " && tag !== "BUTTON") || e.key === "PageDown") { e.preventDefault(); schritt(1); }
      else if (e.key === "ArrowLeft" || e.key === "PageUp") { e.preventDefault(); schritt(-1); }
    }
    document.addEventListener("keydown", taste);
    return {
      neu: function () {
        try {
          var w = f.contentWindow;
          if (beob) beob.disconnect();
          if (w.MutationObserver) {
            beob = new w.MutationObserver(function () { senden(false); });
            beob.observe(w.document.getElementById("stage"), { attributes: true, childList: true, subtree: true, characterData: true });
          }
        } catch (e) {}
        senden(true);
      },
      ende: function () {
        clearInterval(takt);
        beendet = true; if (rcT) { clearTimeout(rcT); rcT = null; } wachhalten(false);
        document.removeEventListener("keydown", taste);
        if (beob) beob.disconnect();
        try {
          var em = { typ: "ende" };
          if (pc && pc.state === "connected") { pc.send(JSON.stringify(em)); pc.terminate(); }
          if (kanal) { kanal.postMessage(em); kanal.close(); }
        } catch (e) {}
      }
    };
  }

  function istLehrkraft() {
    try { return !!(window.lxIstLehrkraft && window.lxIstLehrkraft()); } catch (e) { return false; }
  }
  var ablaufDaten = null;
  function ablaufLaden() {
    if (!ablaufDaten) ablaufDaten = fetch("tafeln-einstieg/ablauf.json?v=1").then(function (r) { return r.ok ? r.json() : {}; }).catch(function () { return {}; });
    return ablaufDaten;
  }
  /* Lehrkräfte: Referentenansicht (Tafel + mitlaufender Ablauf), wenn ein Ablauf hinterlegt ist. Schüler:innen: nur die Tafel. */
  /* erzwingen: Aufruf aus der Tafel-Übersicht der Lehrkräfte – dort immer die Referentenansicht */
  function oeffnen(t, termin, erzwingen) {
    if ((erzwingen || istLehrkraft())) {
      ablaufLaden().then(function (alle) {
        var a = alle && alle[t.lb + "-" + t.nr];
        if (a && a.zeilen && a.seiten) oeffnenReferent(t, termin, a); else oeffnenEinfach(t, termin);
      });
      return;
    }
    oeffnenEinfach(t, termin);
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
  function aktiveZeilen(a, seite) {
    var r = [];
    a.zeilen.forEach(function (x, i) { if (x.seiten.indexOf(seite) >= 0) r.push(i); });
    return r;
  }
  function panelHTML(a, seite, von) {
    var akt = aktiveZeilen(a, seite);
    var sp = a.seiten.filter(function (x) { return x.nr === seite; })[0];
    var summe = parseInt(String(a.zeilen[a.zeilen.length - 1].zeit).split("–").pop(), 10) || 0;
    var o = '<div class="se-tabs">' + a.seiten.map(function (x) {
      return '<button type="button" data-sp="seite" data-n="' + x.nr + '" class="' + (x.nr === seite ? "an" : "") + '">Tafelseite ' + x.nr + "</button>";
    }).join("") + "</div>";

    o += '<section class="se-jetzt"><div class="se-jz-kopf"><span class="se-zeit">Tafelseite ' + seite + " / " + von + "</span>" +
      '<span class="se-pos">' + h(a.titel) + "</span></div>";
    akt.forEach(function (i) {
      var r = a.zeilen[i];
      o += '<div class="se-jz-zeile"><span class="se-zeit">' + h(r.zeit) + " Min.</span> <b>" + h(r.phase) + "</b><p class=\"se-impuls\">" + h(r.text) + "</p></div>";
    });
    if (!akt.length) o += "<p>Zu dieser Tafelseite ist im Ablauf nichts vermerkt.</p>";
    o += "</section>";

    if (sp) {
      o += '<section class="se-info"><h4>Auf Tafelseite ' + seite + "</h4><ul class=\"se-liste\">" +
        sp.zeilen.map(function (x) { return "<li>" + h(x) + "</li>"; }).join("") + "</ul></section>";
    }
    o += '<section class="se-info"><h4>' + h(a.erwartet.titel) + "</h4>" + tabelle(a.erwartet.kopf, a.erwartet.zeilen) + "</section>";
    if (a.sicherung && a.sicherung.length) {
      o += '<div class="se-def"><b>Sicherung an der Tafel</b><ul class="se-liste">' +
        a.sicherung.map(function (x) { return "<li>" + h(x) + "</li>"; }).join("") + "</ul></div>";
    }
    o += '<section class="se-gesamt"><h4>Ablauf gesamt · ' + summe + ' Min.</h4><table class="se-tab"><thead><tr><th>Zeit</th><th>Phase</th><th>Was passiert?</th><th>Tafel</th></tr></thead><tbody>' +
      a.zeilen.map(function (x, i) {
        return '<tr class="se-zeile' + (akt.indexOf(i) >= 0 ? " aktiv" : "") + '"><td>' + h(x.zeit) + "</td><td>" + h(x.phase) + "</td><td>" + h(x.text) + "</td><td>" + h(x.seiten.join(", ")) + "</td></tr>";
      }).join("") + "</tbody></table></section>";

    o += '<details class="se-det"><summary>Idee, Motivation, Variante und Hinweis</summary>' +
      a.idee.map(function (x) { return "<p>" + h(x) + "</p>"; }).join("") +
      (a.warum ? "<p><b>Warum das motiviert:</b> " + h(a.warum) + "</p>" : "") +
      (a.meta ? "<p>" + h(a.meta) + "</p>" : "") +
      (a.variante ? "<p><b>Variante:</b> " + h(a.variante.replace(/^Variante:\s*/, "")) + "</p>" : "") +
      (a.hinweis ? "<p>" + h(a.hinweis) + "</p>" : "") + "</details>";
    return o;
  }

  function oeffnenReferent(t, termin, a) {
    schliessen();
    var box = document.createElement("div");
    box.className = "se-ansicht";
    box.setAttribute("role", "dialog");
    box.setAttribute("aria-label", "Referentenansicht: " + t.titel);
    box.style.setProperty("--lb", LB[t.lb].farbe);
    var teil = 0.4;
    try { var gs = parseFloat(localStorage.getItem("seTeil")); if (gs >= 0.2 && gs <= 0.6) teil = gs; } catch (e) {}
    box.innerHTML = '<div class="se-kopf"><span class="se-chip">LB ' + t.lb + '</span><b></b>' +
      '<span class="se-bs"></span><button type="button" class="se-bm">🖥 Tafel auf Beamer</button>' +
      '<button type="button" class="se-zu">✕ Schließen</button></div>' +
      '<div class="se-geteilt"><div class="se-links"><div class="se-vorschau"><iframe allow="fullscreen" allowfullscreen></iframe></div>' +
      '<div class="se-steuer"><button type="button" data-sp="zurueck">‹ Zurück</button><button type="button" data-sp="vor" class="se-vor">Weiter ›</button><label class="se-gr">Tafelgröße <select data-sp="breite"><option value="0.3">klein</option><option value="0.4">mittel</option><option value="0.5">groß</option></select></label></div>' +
      '<p class="se-tipp">Pfeiltasten und Leertaste blättern weiter. Der Ablauf rechts läuft automatisch mit.</p></div>' +
      '<div class="se-rechts"></div></div>';
    box.querySelector("b").textContent = "Einführung in die Unterrichtsstunde · " + t.titel;
    box.querySelector(".se-zu").onclick = schliessen;
    terminKnopf(box, termin);

    var geteilt = box.querySelector(".se-geteilt"), vor = box.querySelector(".se-vorschau"),
        f = vor.querySelector("iframe"), rechts = box.querySelector(".se-rechts"),
        wahl = box.querySelector('select[data-sp="breite"]');
    var z = { seite: 1, von: a.seiten.length }, letzte = -1, beobachter = null;
    var bm = beamerAnbinden(box, f, t);

    function breite(p) {
      geteilt.style.gridTemplateColumns = (p * 100) + "% 1fr";
      var best = ["0.3", "0.4", "0.5"].reduce(function (x, y) { return Math.abs(y - p) < Math.abs(x - p) ? y : x; });
      wahl.value = best;
      skalieren();
    }
    function skalieren() {
      var s = vor.clientWidth / 1920;
      if (s > 0) { vor.style.height = (1138 * s) + "px"; f.style.cssText = "width:1920px;height:1138px;transform-origin:0 0;transform:scale(" + s + ")"; }
    }
    function zeichnen() {
      var alteScroll = rechts.scrollTop;
      rechts.innerHTML = panelHTML(a, z.seite, z.von);
      if (z.seite === letzte) rechts.scrollTop = alteScroll;
      else rechts.scrollTop = 0;
      letzte = z.seite;
    }
    function lesen() {
      try {
        var n = (Number(f.contentWindow.eval("cur")) || 0) + 1;
        if (n !== z.seite || letzte === -1) { z.seite = n; zeichnen(); }
      } catch (e) {}
    }
    f.onload = function () {
      try {
        var w = f.contentWindow;
        w.focus();
        w.addEventListener("keydown", function (e) { if (e.key === "Escape") schliessen(); });
        var st = w.document.getElementById("stage");
        if (beobachter) beobachter.disconnect();
        if (st && w.MutationObserver) {
          beobachter = new w.MutationObserver(lesen);
          beobachter.observe(st, { attributes: true, attributeFilter: ["class"], subtree: true });
        }
      } catch (e) {}
      lesen();
      bm.neu();
    };
    box.addEventListener("click", function (ev) {
      var k = ev.target.closest && ev.target.closest("[data-sp]");
      if (!k || k.tagName === "SELECT") return;
      var w = k.getAttribute("data-sp");
      try {
        var fw = f.contentWindow, cur = Number(fw.eval("cur")) || 0;
        if (w === "seite") fw.go(parseInt(k.getAttribute("data-n"), 10) - 1);
        else if (w === "vor") fw.go(cur + 1);
        else if (w === "zurueck") fw.go(cur - 1);
      } catch (e) {}
    });
    wahl.addEventListener("change", function () {
      var p = parseFloat(wahl.value);
      try { localStorage.setItem("seTeil", String(p)); } catch (e) {}
      breite(p);
    });
    var ro = window.ResizeObserver ? new ResizeObserver(skalieren) : null;
    if (ro) ro.observe(vor);
    window.addEventListener("resize", skalieren);
    box._ende = function () {
      window.removeEventListener("resize", skalieren);
      if (ro) ro.disconnect();
      if (beobachter) beobachter.disconnect();
      bm.ende();
    };

    document.body.appendChild(box);
    document.documentElement.style.overflow = "hidden";
    offen = box;
    breite(teil);
    zeichnen();
    f.src = t.datei + "#embed-1";
  }

  function oeffnenEinfach(t, termin) {
    schliessen();
    var box = document.createElement("div");
    box.className = "se-ansicht";
    box.setAttribute("role", "dialog");
    box.setAttribute("aria-label", "Digitale Tafel: " + t.titel);
    box.style.setProperty("--lb", LB[t.lb].farbe);
    box.innerHTML = '<div class="se-kopf"><span class="se-chip">LB ' + t.lb + '</span><b></b>' +
      (istLehrkraft() ? '<span class="se-bs"></span><button type="button" class="se-bm">🖥 Tafel auf Beamer</button>' : "") +
      '<button type="button" class="se-zu">✕ Schließen</button></div>' +
      '<iframe allow="fullscreen" allowfullscreen></iframe>';
    box.querySelector("b").textContent = "Einführung in die Unterrichtsstunde · " + t.titel;
    box.querySelector(".se-zu").onclick = schliessen;
    var f = box.querySelector("iframe");
    f.title = t.titel;
    terminKnopf(box, termin);
    var bm = box.querySelector(".se-bm") ? beamerAnbinden(box, f, t) : { neu: function () {}, ende: function () {} };
    box._ende = bm.ende;
    f.onload = function () {
      bm.neu();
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
        k.innerHTML = "<b></b><small>Nr. " + t.nr + " · 3 Tafelseiten</small>";
        k.querySelector("b").textContent = t.titel;
        k.onclick = function () { oeffnen(t, null, true); };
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
    ".se-bm{border:2px solid #1B2A47;border-radius:10px;padding:6px 12px;background:#fff;color:#1B2A47;font-weight:700;cursor:pointer;white-space:nowrap}.se-bs{font-size:13px;color:#2e7d32;font-weight:700;white-space:nowrap}" +
    ".se-geteilt{flex:1;min-height:0;display:grid;grid-template-columns:40% 1fr}" +
    ".se-links{background:#0F1420;padding:10px;display:flex;flex-direction:column;gap:8px;overflow:auto;min-width:0}" +
    ".se-vorschau{position:relative;width:100%;background:#0F1420;border-radius:8px;overflow:hidden;flex:none}" +
    ".se-vorschau iframe{position:absolute;left:0;top:0;border:0}" +
    ".se-steuer{display:flex;gap:8px;align-items:center;flex-wrap:wrap}" +
    ".se-steuer button{border:0;border-radius:10px;padding:10px 18px;background:#e8edf3;color:#1B2A47;font-weight:700;font-size:16px;cursor:pointer}.se-steuer .se-vor{background:#fff;border:2px solid var(--lb)}.se-gr{margin-left:auto;color:#cdd6e3;font-size:13px}.se-gr select{margin-left:4px;border-radius:8px;padding:4px}" +
    ".se-tipp{color:#9fb0c6;font-size:12px;margin:0}" +
    ".se-rechts{background:#f4f7fb;color:#1B2A47;overflow:auto;padding:14px 18px 40px;min-width:0}" +
    ".se-rechts h3,.se-rechts h4,.se-rechts h5{margin:0}" +
    ".se-tabs{display:flex;gap:8px;margin-bottom:12px;flex-wrap:wrap}" +
    ".se-tabs button{border:2px solid var(--lb);background:#fff;color:var(--lb);border-radius:999px;padding:6px 14px;font-weight:700;cursor:pointer}" +
    ".se-tabs button.an{background:var(--lb);color:#fff}" +
    ".se-jetzt{background:#fff;border:2px solid var(--lb);border-left-width:10px;border-radius:14px;padding:14px 18px;margin-bottom:14px}" +
    ".se-jz-kopf{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-bottom:6px}" +
    ".se-jz-zeile{margin-top:8px}" +
    ".se-zeit{background:#1B2A47;color:#fff;border-radius:999px;padding:3px 12px;font-weight:700;font-size:14px}" +
    ".se-pos{margin-left:auto;color:#6b7785;font-size:13px}" +
    ".se-impuls{font-size:19px;line-height:1.4;margin:6px 0;color:#0b4f86}" +
    ".se-info,.se-gesamt{background:#fff;border:1px solid #d8e2ec;border-radius:14px;padding:12px 16px;margin-bottom:14px}" +
    ".se-info h4,.se-gesamt h4{font-size:16px;margin-bottom:6px;color:var(--lb)}" +
    ".se-liste{margin:4px 0 0;padding-left:20px;font-size:14px;line-height:1.45}" +
    ".se-tab{width:100%;border-collapse:collapse;font-size:14px}" +
    ".se-tab th,.se-tab td{border-bottom:1px solid #e3ebf2;padding:6px 8px;text-align:left;vertical-align:top}" +
    ".se-tab th{background:#eef3f8;font-size:13px}" +
    ".se-zeile.aktiv td{background:#fff1c9}" +
    ".se-def{margin-bottom:14px;background:#eef7ee;border-left:6px solid #3C9A6B;border-radius:10px;padding:10px 14px;font-size:14px}" +
    ".se-det{background:#fff;border:1px solid #d8e2ec;border-radius:14px;padding:10px 16px;font-size:14px}" +
    ".se-det summary{cursor:pointer;font-weight:700}" +
    "@media (max-width:900px){.se-geteilt{grid-template-columns:1fr!important;grid-template-rows:auto 1fr;overflow:auto}.se-gr{display:none}}" +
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
