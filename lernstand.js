/* Lernstände für Schüler:innen
   Außen: Fächer (Ring) · Innen: vier Körbe je Lernbereich · Thema im Detail.
   Prozent = richtige Punkte im LETZTEN Versuch je Übung.
   Es wird nichts Neues gespeichert; ausgewertet werden die vorhandenen Ergebnisse. */
(function () {
  "use strict";
  var SITZT = 75, FAST = 50;
  var ST = {
    s: { c: "#2E7D4F", h: "#DCEFE2", t: "#1F5C39", name: "Das sitzt", l: "#A8D1B7", z: "✓", tipp: "ab und zu wiederholen", kurz: "sitzt" },
    f: { c: "#E59A12", h: "#FCEFD2", t: "#85560A", name: "Fast geschafft", l: "#F4D08A", z: "◐", tipp: "nochmal üben", kurz: "nochmal üben" },
    n: { c: "#D4503F", h: "#FBE1DE", t: "#94281B", name: "Nochmal lernen", l: "#EBA79E", z: "↻", tipp: "Lehrtext lesen", kurz: "Lehrtext lesen" },
    o: { c: "#AAB5C1", h: "#EEF2F6", t: "#55697B", name: "Noch offen", z: "○", tipp: "mit dem Check-in starten", kurz: "noch offen" }
  };
  var EOFF = "#E6ECF2";
  var EBENE = ["Begriffe", "Theorie", "Praxis"], EFARBE = ["#B42318", "#1F4FD1", "#17783C"], GRAU = "#B3BDC9";

  function ms(r) { var t = r && r.createdAt; return t && t.toMillis ? t.toMillis() : (r && r.t) || 0; }
  function datum(z) { if (!z) return ""; var d = new Date(z); return ("0" + d.getDate()).slice(-2) + "." + ("0" + (d.getMonth() + 1)).slice(-2) + "."; }
  function mittel(a) { return a.length ? Math.round(a.reduce(function (s, x) { return s + x; }, 0) / a.length) : null; }
  function zustand(p) { return p == null ? "o" : p >= SITZT ? "s" : p >= FAST ? "f" : "n"; }
  function pz(p) { return p == null ? "offen" : p + " %"; }

  /* Unter welcher Kennung speichert eine Übung ihr Ergebnis? */
  function kennungen(url) {
    var m = String(url).match(/station\.html\?s=([A-Za-z0-9_-]+)/);
    if (m) return [m[1]];
    m = String(url).match(/^lb(\d+)-([a-z0-9-]+)\/([A-Za-z0-9_-]+)\/([^\/]+)\.html$/);
    if (!m) return [];
    return ["lb3-" + m[3] + "-" + m[4], "lb3-" + m[2] + "-" + m[4], "lb2-" + m[4]].filter(function (k) { return k.indexOf("lb2-") !== 0 || m[1] === "2"; });
  }

  /* Übungen eines Themas, die ein Ergebnis melden */
  function uebungen(t, ph, katalog, liste, X) {
    var aus = [], da = {}, weitere = [], wd = {};
    ((X.KW.mat || {})[t.id] || []).forEach(function (h) {
      if (!/^(uebung|vertiefung[123])$/.test(h.kategorie)) return;
      var u = String(h.url || ""), k = kennungen(u);
      /* Arbeitsblätter, Fachaufsätze, Aufträge und Seiten ohne Ergebnismeldung zählen nicht */
      if (!k.length || /\.pdf|^fa:|auftrag|^lb\d+-kprim\/|^lb4-lernen\//i.test(u) || da[u]) {
        /* zählt nicht für den Lernstand, soll aber zum Üben erreichbar bleiben */
        if (u && !da[u] && !wd[u]) { wd[u] = 1; weitere.push({ url: u, titel: String(h.titel || "Übung") }); }
        return;
      }
      var e = 0, kprim = /kprim/i.test(u), m;
      if (/station\.html/.test(u)) {
        if (!katalog[k[0]]) return;
        var art = X.lxUebMeta(h, h.kategorie, { fa: [], ub: liste }, t, ph).art;
        kprim = /K-Prim/i.test(art);
        e = kprim ? 0 : { b: 1, t: 2, a: 3 }[X.lxBereichArt(art, h.kategorie)] || 1;
      } else if ((m = u.match(/(?:\/|^)e?([123])-(?:\d-|rot|blau|gruen)[^\/]*\.html$/))) e = +m[1];
      da[u] = 1;
      var titel = String(h.titel || (katalog[k[0]] || {}).titel || "Übung");
      aus.push({ url: u, keys: k, titel: titel, e: e, kprim: kprim, versuche: [] });
    });
    aus.weitere = weitere;
    return aus;
  }

  /* Schüleransicht im Lehrerkonto: Beispielwerte für LB 1 und 2, nur zur Anzeige (es wird nichts gespeichert) */
  var BEISPIEL = [{ p: [90, 80, 100], ci: 55, co: 90 }, { p: [75, 60, 65], ci: 40 }, { p: [35, 45, 30], ci: 25 }, null];
  function beispiel(ueb, i) {
    var b = BEISPIEL[i % BEISPIEL.length], jetzt = Date.now(), tag = 864e5;
    if (!b || !ueb.length) return null;
    var wahl = [];
    [1, 2, 3].forEach(function (e) { var u = ueb.filter(function (x) { return x.e === e; })[0]; if (u) wahl.push(u); });
    ueb.forEach(function (u) { if (wahl.length < 3 && wahl.indexOf(u) < 0) wahl.push(u); });
    wahl.slice(0, 3).forEach(function (u, k) { u.versuche = [{ p: Math.max(0, b.p[k] - 20), z: jetzt - 6 * tag }, { p: b.p[k], z: jetzt - 3 * tag }]; });
    var doc = function (q, z) { return { richtig: q, gesamt: 100, verlauf: [{ r: q, g: 100, t: z }], createdAt: { toMillis: function () { return z; } } }; };
    return { ci: doc(b.ci, jetzt - 8 * tag), co: b.co ? doc(b.co, jetzt - tag) : undefined };
  }

  async function daten(X) {
    await X.ewEinstLaden().catch(function () {});
    var M = await X.lxMeinLaden(true);
    await X.lxTitelLaden().catch(function () {});
    var liste = await X.kwUbKatalog().catch(function () { return []; }), katalog = {};
    (liste || []).forEach(function (k) { katalog[k.id] = k; });
    var vorschau = !!X.kwSchuelerBanner(), zeige = false;
    if (vorschau) {
      var echt = {};
      M.ub.forEach(function (r) { echt[r.wocheId] = 1; });
      Object.keys(M.ci).forEach(function (k) { echt[k.replace(/@ende$/, "")] = 1; });
      zeige = !X.LX_CFG.phasen().some(function (ph) { return ph.lbNum <= 2 && X.kwThemenVonPhase(ph).some(function (t) { return echt[t.id]; }); });
    }
    var lbs = X.LX_CFG.phasen().slice().sort(function (a, b) { return a.lbNum - b.lbNum; }).map(function (ph) {
      var themen = X.kwThemenVonPhase(ph).filter(function (t) { return !t.leistung; }).map(function (t, i) {
        var ueb = uebungen(t, ph, katalog, liste, X), nach = {};
        ueb.forEach(function (u) { u.keys.forEach(function (k) { nach[k] = u; }); });
        M.ub.filter(function (r) { return r.wocheId === t.id && r.max > 0 && !/^(vid-|fa_)/.test(r.stationId); })
          .sort(function (a, b) { return ms(a) - ms(b); })
          .forEach(function (r) {
            var u = nach[r.stationId];
            if (!u) { /* Ergebnis ohne passenden Eintrag im Material: trotzdem zeigen */
              u = nach[r.stationId] = { url: "", keys: [r.stationId], titel: r.titel || (katalog[r.stationId] || {}).titel || "Übung", e: 0, kprim: /kprim/i.test(r.stationId), versuche: [] };
              ueb.push(u);
            }
            u.versuche.push({ p: Math.round(Math.max(0, Math.min(1, r.punkte / r.max)) * 100), z: ms(r) });
          });
        ueb.forEach(function (u) {
          var n = u.versuche.length;
          u.erst = n ? u.versuche[0].p : null; u.letzt = n ? u.versuche[n - 1].p : null; u.z = n ? u.versuche[n - 1].z : 0;
        });
        var ci = M.ci[t.id], co = M.ci[t.id + "@ende"];
        if (zeige && ph.lbNum <= 2) {
          var bsp = beispiel(ueb, i);
          if (bsp) {
            ci = bsp.ci; co = bsp.co;
            ueb.forEach(function (u) { var n = u.versuche.length; u.erst = n ? u.versuche[0].p : null; u.letzt = n ? u.versuche[n - 1].p : null; u.z = n ? u.versuche[n - 1].z : 0; });
          }
        }
        var gemacht = ueb.filter(function (u) { return u.letzt != null; });
        var e1 = X.ewErster(ci), e2 = X.ewErster(co);
        var start = e1 && e1.q != null ? Math.round(e1.q * 100) : null, ende = e2 && e2.q != null ? Math.round(e2.last * 100) : null;
        var geuebt = mittel(gemacht.map(function (u) { return u.letzt; }));
        var p = ende != null ? ende : geuebt; /* Check-out (letzter Versuch) zählt; ohne Check-out vorläufig der Übungsschnitt */
        var ebenen = [1, 2, 3].map(function (n) {
          var alle = ueb.filter(function (u) { return u.e === n; });
          return alle.length ? { n: n, p: mittel(alle.filter(function (u) { return u.letzt != null; }).map(function (u) { return u.letzt; })) } : null;
        }).filter(Boolean);
        return {
          id: t.id, lb: ph.lbNum, name: String(X.lsThemaName(t.id)).replace(/^LB\s*\d+\s*[·:-]\s*/, ""),
          offen: !!X.lxThemaSichtbar(t), p: p, z: zustand(p), start: start, ende: ende, geuebt: geuebt, vorl: ende == null && geuebt != null, weitere: ueb.weitere || [], ebenen: ebenen, ueb: ueb,
          ciZeit: ms(ci), coZeit: ms(co), ubZeit: gemacht.reduce(function (s, u) { return Math.max(s, u.z); }, 0),
          check: X.checkinAusBank(t.id).length > 0
        };
      }).filter(function (t) { return t.offen || t.p != null || t.start != null; });
      return {
        nr: ph.lbNum, titel: ph.lbTitel || "", alle: X.kwThemenVonPhase(ph).filter(function (t) { return !t.leistung; }).length, themen: themen,
        p: (function () {
          var co = themen.filter(function (t) { return t.ende != null; });
          return mittel((co.length ? co : themen.filter(function (t) { return t.p != null; })).map(function (t) { return co.length ? t.ende : t.p; }));
        })(),
        abg: themen.filter(function (t) { return t.ende != null; }).length,
        vorl: themen.filter(function (t) { return t.vorl; }).length
      };
    }).filter(function (l) { return l.alle; });
    var alle = lbs.reduce(function (a, l) { return a.concat(l.themen); }, []);
    var mit = alle.filter(function (t) { return t.p != null; });
    var coAlle = alle.filter(function (t) { return t.ende != null; }), segs = [];
    lbs.forEach(function (l) {
      l.themen.forEach(function (t) { segs.push({ z: t.p == null ? "o" : t.z, v: !!t.vorl }); });
      for (var i = l.themen.length; i < l.alle; i++) segs.push({ z: "o", v: false });
    });
    /* Ring: erst Grün, dann Orange, dann Rot, zuletzt Grau; verbindliche (Check-out) vor vorläufigen */
    var rang = { s: 0, f: 1, n: 2, o: 3 };
    segs.sort(function (a, b) { return rang[a.z] - rang[b.z] || (a.v ? 1 : 0) - (b.v ? 1 : 0); });
    return {
      segs: segs, abg: coAlle.length, verb: coAlle.length > 0,
      beispiel: zeige, lbs: lbs, themen: alle, geuebt: mit.length, gesamt: lbs.reduce(function (s, l) { return s + l.alle; }, 0),
      p: coAlle.length ? mittel(coAlle.map(function (t) { return t.ende; })) : mittel(mit.map(function (t) { return t.p; })),
      cnt: { s: mit.filter(function (t) { return t.z === "s"; }).length, f: mit.filter(function (t) { return t.z === "f"; }).length, n: mit.filter(function (t) { return t.z === "n"; }).length }
    };
  }

  /* ---------- Bausteine ---------- */
  function zeichen(k, gr) {
    var c = ST[k];
    return '<svg width="' + gr + '" height="' + gr + '" viewBox="-10 -10 20 20" role="img" aria-label="' + c.name + '"><circle r="9" fill="' + c.c + '"/><text y="4" text-anchor="middle" font-size="11" font-weight="700" fill="#fff">' + c.z + "</text></svg>";
  }
  function legende(mitTipp) { return '<div class="ls4-legende">' + ["s", "f", "n", "o"].map(function (k) { return "<span>" + zeichen(k, 18) + "<span><b>" + ST[k].name + "</b>" + (mitTipp ? "<br><small>" + ST[k].tipp + "</small>" : "") + "</span></span>"; }).join("") + '<span><i class="ls4-hp"></i><span><b>Helle Farbe</b>' + (mitTipp ? "<br><small>vorläufig, Check-out fehlt</small>" : " = vorläufig") + "</span></span></div>"; }
  /* Ring mit einem Stück je Thema: Farbe = Stand, hell = vorläufig (noch kein Check-out), grau = noch offen */
  function ringThemen(segs, breite) {
    var R = 86, n = segs.length, w = n ? 360 / n : 0, gap = n > 1 ? Math.min(3, w * 0.3) : 0;
    var s = '<circle cx="100" cy="100" r="' + R + '" fill="none" stroke="' + EOFF + '" stroke-width="' + breite + '"/>';
    function pt(a) { var t = (a - 90) * Math.PI / 180; return (100 + R * Math.cos(t)).toFixed(1) + " " + (100 + R * Math.sin(t)).toFixed(1); }
    segs.forEach(function (g, i) {
      if (g.z === "o") return;
      var col = g.v ? ST[g.z].l : ST[g.z].c;
      if (n === 1) { s += '<circle cx="100" cy="100" r="' + R + '" fill="none" stroke="' + col + '" stroke-width="' + breite + '"/>'; return; }
      s += '<path d="M' + pt(i * w + gap / 2) + " A" + R + " " + R + " 0 0 1 " + pt((i + 1) * w - gap / 2) + '" fill="none" stroke="' + col + '" stroke-width="' + breite + '"/>';
    });
    return s;
  }
  /* Ein Ring, gefüllt bis zum Prozentwert (Themenseite) */
  function ringProzent(t, breite) {
    var R = 86, L = 2 * Math.PI * R, s = '<circle cx="100" cy="100" r="' + R + '" fill="none" stroke="' + EOFF + '" stroke-width="' + breite + '"/>';
    if (t.p == null || t.p <= 0) return s;
    var col = t.vorl ? ST[t.z].l : ST[t.z].c;
    return s + '<circle cx="100" cy="100" r="' + R + '" fill="none" stroke="' + col + '" stroke-width="' + breite + '" stroke-dasharray="' + (L * Math.min(t.p, 100) / 100).toFixed(1) + " " + L.toFixed(1) + '" transform="rotate(-90 100 100)"/>';
  }
  /* gesamt (optional): Ring steht für alle Themen; grün/orange/rot füllen nur ihren Anteil, der Rest bleibt grau */
  function ring(cnt, breite, gesamt) {
    var R = 86, L = 2 * Math.PI * R, tot = Math.max(cnt.s + cnt.f + cnt.n, gesamt || 0), ab = 0;
    var s = '<circle cx="100" cy="100" r="' + R + '" fill="none" stroke="#E6ECF2" stroke-width="' + breite + '"/>';
    ["s", "f", "n"].forEach(function (k) {
      if (!cnt[k]) return;
      var l = L * cnt[k] / tot;
      s += '<circle cx="100" cy="100" r="' + R + '" fill="none" stroke="' + ST[k].c + '" stroke-width="' + breite + '" stroke-dasharray="' + Math.max(l - (cnt[k] === tot ? 0 : 3), 1).toFixed(1) + " " + L.toFixed(1) + '" stroke-dashoffset="' + (-ab).toFixed(1) + '" transform="rotate(-90 100 100)"/>';
      ab += l;
    });
    return s;
  }
  function figurIn(X, g, farbe, x, y, w, h) {
    return X.lxFigurSVG(g, farbe, false).replace(/^<svg([^>]*?)>/, function (m, a) {
      return "<svg" + a.replace(/\s(width|height|style)="[^"]*"/g, "") + ' x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '">';
    });
  }
  /* Öffnet eine Übung oder einen Text so wie auf der Themenseite (Ergebnis wird gespeichert) */
  function oeffnen(url, tid, titel, text, stil, X) {
    var e = X.esc;
    if (/^(lb\d+-[a-z0-9-]+\/[a-z0-9\/_-]+\.html|uebungsbausteine\/station\.html\?s=.*)$/.test(url))
      return '<button type="button" class="' + stil + '" data-kw="ubopen" data-url="' + e(url) + '" data-w="' + e(tid) + '" data-t="' + e(titel) + '">' + text + "</button>";
    return '<a class="' + stil + '" href="' + e(url) + '" target="_blank" rel="noopener">' + text + "</a>";
  }
  function knopf(ziel, text, stil, extra) { return '<button type="button" class="' + stil + '" data-lsfach="' + ziel + '"' + (extra || "") + ">" + text + "</button>"; }
  function rahmen(D, X, innen) {
    var hinweis = D.beispiel ? '<div class="ls4-beispiel" role="note"><b>Beispielwerte in LB 1 und 2</b> – nur zur Ansicht, keine echten Ergebnisse. Schüler:innen sehen hier ausschließlich ihre eigenen.</div>' : "";
    return X.kwSchuelerBanner() + X.banner + '<div class="ls4">' + hinweis + innen + "</div>" + X.footer(); }

  function naechste(D) {
    var nach = D.themen.filter(function (t) { return t.p != null && t.z !== "s"; }).sort(function (a, b) { return a.p - b.p; });
    return nach.slice(0, 3);
  }

  /* ---------- Außen: Fächer ---------- */
  function faecher(D, X) {
    var karten = X.lxFaecherAlle().filter(function (n) { return !/Wahlpflicht/.test(n); }).map(function (name) {
      var f = X.lxFachFarbe(name), g = X.lxFachFigur(name), aktiv = f.key === "pp";
      var cnt = aktiv ? D.cnt : { s: 0, f: 0, n: 0 }, p = aktiv ? D.p : null;
      var svg = ringThemen(aktiv ? D.segs : [], 17) + figurIn(X, g, f.c, 78, 36, 44, 72) +
        '<text x="100" y="143" text-anchor="middle" font-size="34" font-weight="800" fill="#17324B">' + (p == null ? "–" : p + " %") + "</text>" +
        '<text x="100" y="163" text-anchor="middle" font-size="12" fill="#55697B">' + (p == null ? "" : D.verb ? "im Check-out richtig" : "vorläufig richtig") + "</text>";
      var innen = "<h3>" + X.esc(name) + '</h3><svg class="ls4-ring" viewBox="0 0 200 200" role="img" aria-label="' + (p == null ? "noch kein Ergebnis" : p + (D.verb ? " Prozent im Check-out richtig" : " Prozent vorläufig richtig")) + '">' + svg + "</svg>" +
        (aktiv
          ? '<span class="ls4-zeilen">' + ["s", "f", "n", "o"].map(function (k) { return "<span>" + zeichen(k, 18) + "<b>" + (k === "o" ? Math.max(D.gesamt - D.geuebt, 0) : cnt[k]) + "</b><em>" + (k === "o" ? (Math.max(D.gesamt - D.geuebt, 0) === 1 ? "Thema " : "Themen ") : cnt[k] === 1 ? "Thema: " : "Themen: ") + ST[k].kurz + "</em></span>"; }).join("") + "</span><small>" + D.abg + " von " + D.gesamt + " Themen mit Check-out</small>"
          : '<span class="ls4-zeilen">&nbsp;</span><small>Lernstand folgt</small>');
      var sty = ' style="--fc:' + f.c + '"';
      return aktiv ? '<button type="button" class="ls4-fach an" data-lsfach="pp"' + sty + ">" + innen + "</button>" : '<div class="ls4-fach"' + sty + ">" + innen + "</div>";
    }).join("");
    var n = naechste(D), los = D.themen.filter(function (t) { return t.p == null && t.offen; }).slice(0, 3);
    var zeilen = (n.length ? n : los).map(function (t) { return knopf("th:" + t.id, "<span>" + X.esc(t.name) + "</span><b>" + pz(t.p) + "</b>", "ls4-tipp"); }).join("");
    karten += '<aside class="ls4-next"><h2>Als Nächstes</h2><p>' + (n.length ? "Diese Themen lohnen sich gerade am meisten." : los.length ? (D.geuebt ? "Alles Geübte sitzt. Weiter geht es hier:" : "Hier kannst du starten:") : "Sobald Themen freigeschaltet sind, stehen sie hier.") + "</p>" + zeilen + "</aside>";
    return rahmen(D, X, '<div class="ls4-kopf"><div><h1>Meine Lernstände in der ' + X.LX_CFG.klasse + '. Klasse</h1><p>Jedes Stück des Rings ist ein Thema. Die Farbe zeigt dein Check-out-Ergebnis und sagt dir, was als Nächstes sinnvoll ist.</p></div>' + legende(true) + "</div>" +
      '<div class="ls4-faecher">' + karten + '</div><div class="ls4-mehr">' + knopf("pruefung", "Für die Schulaufgabe lernen", "ls4-hell") + knopf("fertig", "Bearbeitete Themen", "ls4-hell") + knopf("details", "Nächste Schritte und Tests", "ls4-hell") + "</div>");
  }

  /* ---------- Innen: vier Körbe ---------- */
  function koerbe(D, nr, X) {
    var l = D.lbs.filter(function (x) { return x.nr === nr; })[0];
    if (!l) l = D.lbs.slice().sort(function (a, b) {
      var z = function (x) { return x.themen.reduce(function (s, t) { return Math.max(s, t.ubZeit, t.ciZeit, t.coZeit); }, 0); };
      return z(b) - z(a);
    })[0] || D.lbs[0];
    var tabs = D.lbs.map(function (x) {
      return knopf("lb:" + x.nr, "<span>LB " + x.nr + " · " + X.esc(x.titel) + "</span><b>" + (x.p == null ? "noch offen" : (x.abg ? "" : "vorl. ") + x.p + " %") + "</b>", "ls4-tab" + (x === l ? " an" : ""), x === l ? ' aria-current="true"' : "");
    }).join("");
    var spalten = [["s", "Ab und zu wiederholen.", "Wiederholen"], ["f", "Eine Übungsrunde reicht oft schon.", "Jetzt üben"], ["n", "Hier lohnt sich der Lehrtext.", "Neu lernen"], ["o", "Starte mit dem Check-in.", "Starten"]].map(function (s) {
      var k = s[0], c = ST[k];
      var th = l.themen.filter(function (t) { return t.z === k; });
      if (k !== "o") th.sort(function (a, b) { return (a.vorl ? 1 : 0) - (b.vorl ? 1 : 0) || b.p - a.p; });
      var zeilen = th.map(function (t) {
        return knopf("th:" + t.id, '<span class="ls4-zk"><span>' + X.esc(t.name) + '</span><span class="ls4-pz">' + pz(t.p) + ' ›</span></span><span class="ls4-balken"><i style="width:' + (t.p || 0) + "%;background:" + (t.vorl ? c.l : c.c) + '"></i></span><span class="ls4-quelle">' + (k === "o" ? (t.start != null ? "Check-in gemacht" : "noch nichts gemacht") : t.vorl ? "vorläufig, Check-out fehlt" : "Check-out") + "</span>", "ls4-thema");
      }).join("");
      var ziel = k === "s" || k === "f" || k === "n" ? th[th.length - 1] : th[0];
      return '<section class="ls4-korb" style="--kc:' + c.c + ";--kh:" + c.h + ";--kt:" + c.t + '"><div class="ls4-korbkopf"><h2>' + c.z + " " + c.name + "</h2><b>" + th.length + "</b></div><p>" + s[1] + "</p>" + zeilen +
        (ziel ? knopf("th:" + ziel.id, s[2], "ls4-dunkel ls4-unten") : "") + "</section>";
    }).join("");
    var geuebt = l.themen.filter(function (t) { return t.p != null; }).length, spaeter = l.alle - l.themen.length;
    var satz = l.p == null ? "In LB " + l.nr + " hast du noch nichts geübt."
      : l.abg ? "In LB " + l.nr + " sind " + l.p + " % im Check-out richtig. " + l.abg + " von " + l.alle + (l.abg === 1 ? " Themen ist abgeschlossen" : " Themen sind abgeschlossen") + (l.vorl ? ", bei " + l.vorl + " sind die Werte noch vorläufig." : ".")
      : "In LB " + l.nr + " gibt es noch kein Check-out. Vorläufig sind " + l.p + " % richtig (aus den Übungen, " + geuebt + " von " + l.alle + " Themen geübt).";
    return rahmen(D, X, '<div class="ls4-kopf"><div class="ls4-titel">' + knopf("", "← Alle Fächer", "ls4-hell") + "<div><h1>Mein Lernstand: Pädagogik / Psychologie</h1><p>" + satz + " Tippe auf ein Thema für die Einzelheiten." + (spaeter > 0 ? " " + spaeter + (spaeter === 1 ? " weiteres Thema folgt." : " weitere Themen folgen.") : "") + "</p></div></div>" + legende() + "</div>" +
      '<nav class="ls4-tabs" aria-label="Lernbereiche">' + tabs + '</nav><div class="ls4-koerbe">' + spalten + "</div>");
  }

  /* ---------- Thema im Detail ---------- */
  function thema(D, id, X) {
    var t = D.themen.filter(function (x) { return x.id === id; })[0];
    if (!t) return koerbe(D, 0, X);
    var l = D.lbs.filter(function (x) { return x.nr === t.lb; })[0], c = ST[t.z], f = X.lxFachFarbe("Pädagogik / Psychologie"), g = X.lxFachFigur("Pädagogik / Psychologie");
    var gemacht = t.ueb.filter(function (u) { return u.letzt != null; });
    var cnt = { s: 0, f: 0, n: 0 };
    gemacht.forEach(function (u) { cnt[zustand(u.letzt)]++; });
    var a = '<section class="ls4-box"><h2>So stehst du</h2><svg class="ls4-gross" viewBox="0 0 200 200" role="img" aria-label="' + (t.p == null ? "noch offen" : t.p + (t.vorl ? " Prozent vorläufig richtig" : " Prozent im Check-out richtig")) + '">' + ringProzent(t, 17) +
      '<text x="100" y="108" text-anchor="middle" font-size="38" font-weight="800" fill="#17324B">' + pz(t.p) + '</text><text x="100" y="131" text-anchor="middle" font-size="13" fill="#55697B">' + (t.p == null ? "" : t.vorl ? "vorläufig (Übungen)" : "im Check-out richtig") + "</text></svg>" +
      t.ebenen.map(function (e) {
        return '<div class="ls4-ebene"><span><span>' + EBENE[e.n - 1] + "</span><span>" + pz(e.p) + '</span></span><span class="ls4-balken"><i style="width:' + (e.p || 0) + "%;background:" + EFARBE[e.n - 1] + '"></i></span></div>';
      }).join("") + "</section>";

    var punkte = [["Check-in", t.start, datum(t.ciZeit), 60, 112], ["Geübt", t.geuebt, datum(t.ubZeit), 220, 80], ["Check-out", t.ende, t.ende != null ? datum(t.coZeit) : "nach dem Üben", 380, 48]];
    var weit = t.ende != null ? 2 : t.geuebt != null ? 1 : 0;
    var weg = ["M60 112C140 112 140 80 220 80", "M220 80C300 80 300 48 380 48"];
    var dot = '" fill="none" stroke-width="7" stroke-dasharray="0.1 14" stroke-linecap="round" stroke="';
    var svg = weg.map(function (d, i) { return '<path d="' + d + dot + (i < weit ? f.c : "#C3CCD6") + '"/>'; }).join("") +
      punkte.map(function (p) {
        return '<circle cx="' + p[3] + '" cy="' + p[4] + '" r="30" fill="#fff" stroke="' + (p[1] != null ? f.c : GRAU) + '" stroke-width="5"/><text x="' + p[3] + '" y="' + (p[4] + 5) + '" text-anchor="middle" font-size="15" font-weight="800" fill="#17324B">' + pz(p[1]) +
          '</text><text x="' + p[3] + '" y="' + (p[4] + 50) + '" text-anchor="middle" font-size="14" font-weight="700" fill="#17324B">' + p[0] + '</text><text x="' + p[3] + '" y="' + (p[4] + 67) + '" text-anchor="middle" font-size="11" fill="#55697B">' + p[2] + "</text>";
      }).join("") + figurIn(X, g, f.c, punkte[weit][3] - 17, punkte[weit][4] - 76, 34, 56);
    var gut = gemacht.filter(function (u) { return u.letzt >= SITZT; }), noch = gemacht.filter(function (u) { return u.letzt < SITZT; }).sort(function (x, y) { return x.letzt - y.letzt; });
    var namen = function (a) { return a.slice(0, 3).map(function (u) { return X.esc(u.titel); }).join(" · ") + (a.length > 3 ? " und " + (a.length - 3) + " weitere" : ""); };
    var b = '<section class="ls4-box"><h2>Mein Verlauf</h2><svg class="ls4-weg" viewBox="0 0 440 200" role="img" aria-label="Check-in ' + pz(t.start) + ", geübt " + pz(t.geuebt) + ", Check-out " + pz(t.ende) + '">' + svg + "</svg>" +
      (gut.length ? '<div class="ls4-satz" style="background:' + ST.s.h + '"><b style="color:' + ST.s.t + '">✓ Das klappt schon:</b> ' + namen(gut) + "</div>" : "") +
      (noch.length ? '<div class="ls4-satz" style="background:' + ST.n.h + '"><b style="color:' + ST.n.t + '">↻ Das übst du noch:</b> ' + namen(noch) + "</div>" : "") +
      (t.start != null && t.ende != null ? '<div class="ls4-satz" style="background:' + ST.o.h + '"><b>Seit dem Check-in:</b> ' + (t.ende - t.start > 0 ? "+" + (t.ende - t.start) + " Prozentpunkte" : "Check-in " + t.start + " %, Check-out " + t.ende + " %") + "</div>" : "") +
      (!gemacht.length ? '<div class="ls4-satz" style="background:' + ST.o.h + '">Sobald du Übungen machst, siehst du hier, was schon klappt.</div>' : "") + "</section>";

    var schritte = [], thBtn = function (txt) { return '<button type="button" data-kw="thema" data-id="' + X.esc(t.id) + '" class="CLS">' + txt + "</button>"; };
    var text = ((X.KW.mat || {})[t.id] || []).filter(function (h) { return h.kategorie === "lehrtext" && h.url; })[0];
    var offen = t.ueb.filter(function (u) { return u.url && u.letzt == null; }).sort(function (x, y) { return (x.e || 4) - (y.e || 4); });
    var ziel = noch.filter(function (u) { return u.url; })[0] || offen[0], zielArt = noch.indexOf(ziel) > -1 ? "Nochmal üben" : "Üben";
    if (!ziel && gut.length) { ziel = gut.filter(function (u) { return u.url; }).sort(function (x, y) { return x.letzt - y.letzt; })[0]; zielArt = "Wiederholen"; }
    var sCheckin = t.check ? ["Check-in machen", "Zeigt, was du schon weißt", thBtn("Starten")] : null;
    var sLehr = text ? ["Lehrtext lesen", X.esc(String(text.titel || "").replace(/^Infotext:\s*/, "")), oeffnen(text.url, t.id, text.titel || "Lehrtext", "Lesen", "CLS", X)] : null;
    var sUeb = ziel ? [zielArt, X.esc(ziel.titel), oeffnen(ziel.url, t.id, ziel.titel, "Üben", "CLS", X)] : null;
    var sOut = ["Check-out machen", "Macht deinen Stand verbindlich", thBtn("Starten")];
    var reihe;
    if (t.ende != null) reihe = t.z === "n" ? [sLehr, sUeb] : t.z === "f" ? [sUeb, sLehr] : [sUeb];       /* Check-out gemacht: Farbe sagt, was dran ist */
    else if (t.geuebt != null) reihe = t.p >= FAST ? [sOut, sUeb] : [sLehr, sUeb, sOut];                    /* vorläufig: ab 50 % Check-out, sonst erst Lehrtext */
    else if (t.start != null) reihe = [sUeb, sLehr];                                                          /* Check-in gemacht, noch nicht geübt */
    else reihe = [sCheckin, sUeb];                                                                            /* noch nichts gemacht */
    reihe.forEach(function (x) { if (x && schritte.indexOf(x) < 0) schritte.push(x); });
    if (!schritte.length) schritte.push(["Zum Thema", "Alles zum Wiederholen an einem Ort", thBtn("Öffnen")]);
    var cs = '<section class="ls4-box"><h2>Dein nächster Schritt</h2>' + schritte.slice(0, 3).map(function (s, i) {
      return '<div class="ls4-schritt"><em>' + (i + 1) + "</em><div><b>" + s[0] + "</b><small>" + s[1] + "</small></div>" + s[2].replace("CLS", i ? "ls4-hell" : "ls4-dunkel") + "</div>";
    }).join("") + '<button type="button" class="ls4-hell" data-kw="thema" data-id="' + X.esc(t.id) + '">Zum ganzen Thema</button></section>';

    var zeilen = gemacht.concat(offen).map(function (u) {
      var z = zustand(u.letzt), s = ST[z];
      var akt = u.url ? oeffnen(u.url, t.id, u.titel, u.letzt == null ? "Üben" : z === "s" ? "Wiederholen" : "Nochmal üben", "ls4-hell", X) : "";
      var zelle = function (n, w) { return '<td data-l="' + n + '">' + w + "</td>"; };
      return "<tr>" + zelle("Übung", "<b>" + X.esc(u.titel) + "</b>") + zelle("Ebene", u.kprim ? "K-Prim" : u.e ? EBENE[u.e - 1] : "–") + zelle("Erster Versuch", u.erst == null ? "–" : u.erst + " %") + zelle("Letzter Versuch", u.letzt == null ? "–" : "<b>" + u.letzt + " %</b>") + zelle("Versuche", u.versuche.length) +
        zelle("Stand", '<span class="ls4-chip" style="background:' + s.h + ";color:" + s.t + '">' + s.z + " " + s.name + "</span>") + "<td>" + akt + "</td></tr>";
    }).join("");
    var tab = '<section class="ls4-box ls4-tabbox"><h2>Meine Übungen</h2><p>Alle Übungen mit Ergebnis. Du kannst jede so oft wiederholen, wie du möchtest, zum Beispiel für den nächsten Test.</p>' + (zeilen
      ? "<table><thead><tr><th>Übung</th><th>Ebene</th><th>Erster Versuch</th><th>Letzter Versuch</th><th>Versuche</th><th>Stand</th><th></th></tr></thead><tbody>" + zeilen + "</tbody></table>"
      : "<p>Zu diesem Thema gibt es noch keine Übungen mit Ergebnis.</p>") + "</section>";
    var artVon = function (u) { return /^fa:/.test(u) ? "Fachaufsatz-Training" : /kprim/i.test(u) ? "K-Prim" : /\.pdf/i.test(u) ? "Arbeitsblatt (PDF)" : /auftrag/i.test(u) ? "Auftrag" : "Übung"; };
    var weiter = (t.weitere || []).length ? '<section class="ls4-box"><h2>Weitere Übungen und Material</h2><p>Diese Aufgaben zählen nicht für deinen Lernstand. Du kannst sie trotzdem jederzeit zum Üben nutzen.</p>' + t.weitere.map(function (u) {
      var knopfOffen = /^fa:/.test(u.url) ? '<button type="button" class="ls4-hell" data-kw="faueb" data-id="' + X.esc(u.url.slice(3)) + '">Öffnen</button>' : oeffnen(u.url, t.id, u.titel, "Öffnen", "ls4-hell", X);
      return '<div class="ls4-zeile"><div><b>' + X.esc(u.titel) + "</b><small>" + artVon(u.url) + "</small></div>" + knopfOffen + "</div>";
    }).join("") + "</section>" : "";
    return rahmen(D, X, '<div class="ls4-titel">' + knopf("lb:" + t.lb, "← LB " + t.lb + " · " + X.esc(l.titel), "ls4-hell") + "<h1>" + X.esc(t.name) + '</h1><span class="ls4-chip gross" style="background:' + c.h + ";color:" + c.t + '">' + c.z + " " + c.name + (t.vorl ? " · vorläufig" : "") + "</span></div>" +
      '<div class="ls4-detail">' + a + b + cs + "</div>" + tab + weiter);
  }

  function css() {
    if (document.getElementById("ls4Css")) return;
    var s = document.createElement("style");
    s.id = "ls4Css";
    s.textContent = [
      ".ls4{max-width:1376px;margin:0 auto;display:flex;flex-direction:column;gap:14px;color:#17324B;text-align:left}",
      ".ls4 h1{margin:0;font-size:clamp(22px,2.6vw,30px);line-height:1.2}.ls4 h2{margin:0;font-size:18px}.ls4 p{margin:5px 0 0;color:#55697B;font-size:15px}",
      ".ls4 button,.ls4 a.ls4-hell,.ls4 a.ls4-dunkel{font:inherit;cursor:pointer;box-shadow:none;transform:none;margin:0;text-transform:none;letter-spacing:normal}",
      ".ls4-beispiel{background:#FCEFD2;color:#5E3D05;border:2px dashed #E59A12;border-radius:12px;padding:10px 14px;font-size:14px}",
      ".ls4-kopf{display:flex;justify-content:space-between;align-items:flex-end;gap:14px;flex-wrap:wrap}",
      ".ls4-titel{display:flex;gap:16px;align-items:center;flex-wrap:wrap}",
      ".ls4-legende,.ls4-zahlen{display:flex;gap:16px;flex-wrap:wrap;font-size:14px}.ls4-legende span,.ls4-zahlen>span{display:flex;align-items:center;gap:6px}.ls4-zahlen{justify-content:center;gap:14px;font-size:15px;min-height:20px}",
      ".ls4 .ls4-hell,.ls4 .ls4-dunkel{min-height:44px;box-sizing:border-box;display:inline-flex;align-items:center;justify-content:center;border-radius:10px;padding:0 16px;font-weight:700;font-size:14px;text-decoration:none;width:auto}",
      ".ls4 .ls4-hell{background:#fff;color:#17324B;border:1px solid #DBE3EA}.ls4 .ls4-dunkel{background:#17324B;color:#fff;border:1px solid #17324B}",
      ".ls4-faecher{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:14px}",
      ".ls4 .ls4-fach{display:flex;flex-direction:column;justify-content:space-between;align-items:stretch;gap:8px;background:#fff;color:#17324B;border:1px solid #DBE3EA;border-top:6px solid var(--fc);border-radius:18px;padding:12px 14px;min-width:0;width:auto;text-align:center;font-weight:400}",
      ".ls4 button.ls4-fach.an{box-shadow:0 0 0 3px color-mix(in srgb,var(--fc) 30%,#fff)}",
      ".ls4-fach h3{margin:0;font-size:16px;line-height:1.2;min-height:39px;text-align:left}.ls4-fach small{font-size:13px;color:#55697B}",
      ".ls4-ring{display:block;width:100%;max-height:190px}",
      ".ls4-hp{width:18px;height:18px;border-radius:50%;background:#F4D08A;border:2px solid #E59A12;box-sizing:border-box;flex:none;display:inline-block}.ls4-quelle{font-size:12px;font-weight:400;color:#55697B;text-align:left}.ls4-zeile{display:flex;justify-content:space-between;align-items:center;gap:12px;border-top:1px solid #DBE3EA;padding:9px 0}.ls4-zeile small{display:block;color:#55697B;font-size:12px}",
      ".ls4-zeilen{display:flex;flex-direction:column;gap:5px;font-size:14px;min-height:112px}.ls4-zeilen>span{display:flex;align-items:center;gap:7px}.ls4-zeilen b{min-width:20px;text-align:right;font-size:15px}.ls4-zeilen em{font-style:normal;color:#17324B;min-width:0}.ls4-legende small{color:#55697B;font-size:12px}",
      ".ls4-next{background:#17324B;color:#fff;border-radius:18px;padding:16px 14px;display:flex;flex-direction:column;justify-content:center;gap:10px;min-width:0}.ls4-next h2{color:#fff}.ls4 .ls4-next p{color:#D5E3F0;margin:0;font-size:13px}",
      ".ls4 .ls4-tipp{min-height:44px;display:flex;justify-content:space-between;align-items:center;gap:8px;background:#fff;color:#17324B;border:0;border-radius:10px;padding:8px 12px;font-size:14px;font-weight:700;text-align:left;width:100%}.ls4-tipp b{white-space:nowrap}",
      ".ls4-mehr{display:flex;gap:10px;flex-wrap:wrap}",
      ".ls4-tabs{display:flex;gap:10px;flex-wrap:wrap}.ls4 .ls4-tab{min-height:44px;width:auto;background:#fff;color:#17324B;border:1px solid #DBE3EA;border-radius:14px;padding:9px 18px;display:flex;gap:12px;align-items:center;font-size:15px;font-weight:700}.ls4 .ls4-tab b{font-size:19px;white-space:nowrap}.ls4 .ls4-tab.an{background:#17324B;color:#fff;border-color:#17324B}",
      ".ls4-koerbe{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:16px;min-height:60vh}",
      ".ls4-korb{background:var(--kh);border-top:7px solid var(--kc);border-radius:18px;padding:16px;display:flex;flex-direction:column;gap:10px;min-width:0}.ls4-korbkopf{display:flex;justify-content:space-between;align-items:center;gap:8px}.ls4-korbkopf h2{font-size:20px;color:var(--kt)}.ls4-korbkopf b{font-size:24px}.ls4 .ls4-korb p{margin:0;font-size:13px;color:#17324B}",
      ".ls4 .ls4-thema{background:#fff;color:#17324B;border:0;border-radius:12px;padding:11px 12px;display:flex;flex-direction:column;align-items:stretch;gap:6px;width:100%;text-align:left;font-size:14px;font-weight:700;min-height:44px}",
      ".ls4-zk{display:flex;justify-content:space-between;gap:8px}.ls4-zk>span:first-child{min-width:0;overflow-wrap:anywhere;hyphens:auto}.ls4-pz{white-space:nowrap}",
      ".ls4-balken{display:block;height:9px;border-radius:5px;background:#E6ECF2;overflow:hidden}.ls4-balken i{display:block;height:100%}",
      ".ls4 .ls4-unten{margin-top:auto}",
      ".ls4-detail{display:grid;grid-template-columns:minmax(0,300px) minmax(0,1fr) minmax(0,430px);gap:16px}",
      ".ls4-box{background:#fff;border:1px solid #DBE3EA;border-radius:18px;padding:18px;display:flex;flex-direction:column;gap:12px;min-width:0;box-sizing:border-box}",
      ".ls4-gross{display:block;width:100%;max-height:180px}.ls4-weg{display:block;width:100%;max-height:250px}",
      ".ls4-ebene>span:first-child{display:flex;justify-content:space-between;font-size:14px;font-weight:700;margin-bottom:5px}.ls4-ebene .ls4-balken{height:12px}",
      ".ls4-satz{border-radius:12px;padding:10px 12px;font-size:14px;line-height:1.45}",
      ".ls4-schritt{display:flex;gap:12px;align-items:center;border:1px solid #DBE3EA;border-radius:14px;padding:12px}.ls4-schritt em{font-style:normal;flex:none;width:34px;height:34px;border-radius:50%;background:#C2386B;color:#fff;display:flex;align-items:center;justify-content:center;font-weight:700}.ls4-schritt>div{flex:1;min-width:0}.ls4-schritt b{display:block;font-size:15px}.ls4-schritt small{font-size:13px;color:#55697B;overflow-wrap:anywhere}",
      ".ls4-tabbox table{width:100%;border-collapse:collapse;font-size:14px}.ls4-tabbox th{text-align:left;padding:8px 10px;font-size:13px;color:#55697B}.ls4-tabbox td{padding:8px 10px;border-top:1px solid #DBE3EA;text-align:left}.ls4-tabbox td:last-child{text-align:right}",
      ".ls4-chip{display:inline-block;border-radius:99px;padding:4px 12px;font-weight:700;white-space:nowrap}.ls4-chip.gross{padding:8px 16px}",
      "@media (max-width:1100px){.ls4-faecher{grid-template-columns:repeat(3,minmax(0,1fr))}.ls4-koerbe{grid-template-columns:repeat(2,minmax(0,1fr));min-height:0}.ls4-detail{grid-template-columns:repeat(2,minmax(0,1fr))}.ls4-detail>:last-child{grid-column:1/-1}}",
      "@media (max-width:700px){.ls4-faecher{grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}.ls4-fach h3{font-size:14px;overflow-wrap:anywhere;hyphens:auto}.ls4-next{grid-column:1/-1}.ls4-koerbe,.ls4-detail{grid-template-columns:minmax(0,1fr)}.ls4-tabbox thead{display:none}.ls4-tabbox table,.ls4-tabbox tbody,.ls4-tabbox tr,.ls4-tabbox td{display:block;width:100%;box-sizing:border-box}.ls4-tabbox tr{border-top:1px solid #DBE3EA;padding:8px 0}.ls4-tabbox td{border:0;padding:3px 0}.ls4-tabbox td[data-l]:not(:first-child)::before{content:attr(data-l) \": \";color:#55697B}.ls4-tabbox td:last-child{text-align:left}}"
    ].join("\n");
    document.head.appendChild(s);
  }

  window.LXSTAND = {
    /* wahl: "" Fächer · "pp" oder "lb:N" Körbe · "th:ID" Thema */
    eigene: function (wahl) { return !wahl || /^(pp|lb:|th:)/.test(String(wahl)); },
    seite: async function (wahl, X) {
      css();
      var D = await daten(X), w = String(wahl || "");
      if (w.indexOf("th:") === 0) return thema(D, w.slice(3), X);
      if (w === "pp" || w.indexOf("lb:") === 0) return koerbe(D, +w.slice(3) || 0, X);
      return faecher(D, X);
    }
  };
})();
