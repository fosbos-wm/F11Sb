/* Edelsteinweg: spielerische Schüleransicht der Lernstände (Fächer und Themen).
   Regel: Ein Edelstein je Thema und Ebene, sobald bei einer Übung dieser Ebene
   im ersten Versuch mindestens drei Viertel richtig sind. Ein Stein bleibt.
   Es wird nichts Neues gespeichert; ausgewertet werden die vorhandenen Ergebnisse. */
(function () {
  "use strict";
  var GRENZE = 0.75, FARBE = ["#B42318", "#1F4FD1", "#17783C"], NAME = ["Begriffe", "Theorie", "Praxis"], GRAU = "#B3BDC9";

  function ms(r) { var t = r && r.createdAt; return t && t.toMillis ? t.toMillis() : (r && r.t) || 0; }

  /* Ebene (1–3) einer Übung aus ihrer Kennung; 0 = zählt nicht */
  function ebene(sid, katalog, X) {
    var s = String(sid || ""), m;
    if (!s || /kprim/i.test(s) || /^(fa_|vid-)/.test(s)) return 0;
    if ((m = s.match(/-afb([123])$/))) return +m[1];
    if ((m = s.match(/(?:^|-)e([123])-(?:rot|blau|gruen)/))) return +m[1];
    if ((m = s.match(/-([123])-\d-/))) return +m[1];
    var k = katalog[s];
    if (!k) return 0;
    var art = String((k.pfad || []).slice(-1)[0] || "");
    if (/K-Prim|Fachaufsatz/i.test(art)) return 0;
    var niv = /^vertieft/i.test(art) ? "vertiefung3" : /^mittel/i.test(art) ? "vertiefung2" : "uebung";
    return { b: 1, t: 2, a: 3 }[X.lxBereichArt(art, niv)] || 1;
  }

  /* Welche Ebenen lassen sich bei einem Thema überhaupt messen? */
  function moeglich(tid, katalog, X) {
    var da = {};
    ((X.KW.mat || {})[tid] || []).forEach(function (h) {
      if (!/^(uebung|vertiefung[123])$/.test(h.kategorie)) return;
      var u = String(h.url || ""), m, n = 0;
      if (/kprim|^fa:|^lb4-lernen\//.test(u)) return; /* diese Seiten melden kein Ergebnis */
      if ((m = u.match(/station\.html\?s=([A-Za-z0-9_-]+)/))) n = ebene(m[1], katalog, X);
      else if ((m = u.match(/\/ebene-([123])-/))) n = +m[1];
      if (n) da[n] = 1;
    });
    return da;
  }

  async function daten(X) {
    await X.ewEinstLaden().catch(function () {});
    var M = await X.lxMeinLaden(true);
    await X.lxTitelLaden().catch(function () {});
    var liste = await X.kwUbKatalog().catch(function () { return []; }), katalog = {};
    (liste || []).forEach(function (k) { katalog[k.id] = k; });
    var D = { ci: Object.values(M.ci), ub: M.ub, fa: M.fa };
    var lbs = X.LX_CFG.phasen().slice().sort(function (a, b) { return a.lbNum - b.lbNum; }).map(function (ph) {
      var themen = X.kwThemenVonPhase(ph).filter(function (t) { return !t.leistung; }).map(function (t) {
        var erste = {};
        M.ub.filter(function (r) { return r.wocheId === t.id && r.max > 0; })
          .sort(function (a, b) { return ms(a) - ms(b); })
          .forEach(function (r) { if (!erste[r.stationId]) erste[r.stationId] = r; });
        var offen = !!X.lxThemaSichtbar(t), da = moeglich(t.id, katalog, X), stein = {}, zeit = 0;
        Object.keys(erste).forEach(function (sid) {
          var r = erste[sid], n = ebene(sid, katalog, X);
          zeit = Math.max(zeit, ms(r));
          if (!n) return;
          da[n] = 1;
          if (r.punkte / r.max >= GRENZE) stein[n] = 1;
        });
        var ci = M.ci[t.id], co = M.ci[t.id + "@ende"], e1 = X.ewErster(ci), e2 = X.ewErster(co);
        zeit = Math.max(zeit, ms(ci), ms(co));
        var ziele = offen ? X.lsxZiele(X.uid, t.id, D) : [];
        return {
          id: t.id, name: String(X.lsThemaName(t.id)).replace(/^LB\s*\d+\s*[·:-]\s*/, ""), offen: offen, zeit: zeit,
          ebenen: [1, 2, 3].filter(function (n) { return da[n]; }),
          stein: stein,
          start: e1 && e1.q != null ? e1.q : null,
          danach: e2 && e2.q != null ? e2.q : null,
          kann: ziele.filter(function (z) { return z.s === true || z.s === 1; }).map(function (z) { return z.t; }),
          uebt: ziele.filter(function (z) { return z.s === false || z.s === 0; }).map(function (z) { return z.t; }),
          check: X.checkinAusBank(t.id).length > 0
        };
      });
      return {
        nr: ph.lbNum, titel: ph.lbTitel || "", themen: themen,
        steine: themen.reduce(function (s, t) { return s + Object.keys(t.stein).length; }, 0),
        alle: themen.reduce(function (s, t) { return s + t.ebenen.length; }, 0),
        zeit: themen.reduce(function (s, t) { return Math.max(s, t.zeit); }, 0)
      };
    }).filter(function (l) { return l.themen.length; });
    var aktuell = lbs.slice().sort(function (a, b) { return b.zeit - a.zeit; })[0];
    if (!aktuell || !aktuell.zeit) aktuell = lbs.filter(function (l) { return l.themen.some(function (t) { return t.offen; }); })[0] || lbs[0];
    return { lbs: lbs, aktuell: aktuell, steine: lbs.reduce(function (s, l) { return s + l.steine; }, 0) };
  }

  /* ---------- Zeichnen ---------- */
  function stein(farbe, voll, gr) {
    var p = "M2 6L6 2h8l4 4-8 10z";
    return '<svg class="ed-st" width="' + gr + '" height="' + gr + '" viewBox="0 0 20 18" aria-hidden="true">' + (voll
      ? '<path d="' + p + '" fill="' + farbe + '" stroke="#fff" stroke-width="1.4"/><path d="M6 5h4" stroke="#fff" stroke-width="1.6" stroke-linecap="round" opacity=".75"/>'
      : '<path d="' + p + '" fill="#fff" stroke="' + GRAU + '" stroke-width="1.5" stroke-dasharray="2.5 2.5"/>') + "</svg>";
  }
  function steine(t, gr) {
    if (!t.ebenen.length) return "";
    var hat = t.ebenen.filter(function (n) { return t.stein[n]; }).map(function (n) { return NAME[n - 1]; });
    return '<span class="ed-steine" role="img" aria-label="Edelsteine: ' + (hat.length ? hat.join(", ") : "noch keiner") + '">' +
      t.ebenen.map(function (n) { return stein(FARBE[n - 1], !!t.stein[n], gr); }).join("") + "</span>";
  }
  function truhe(voll) {
    return '<svg width="30" height="26" viewBox="-16 -20 32 28" aria-hidden="true" style="opacity:' + (voll ? 1 : .4) + '"><rect x="-14" y="-10" width="28" height="17" rx="3" fill="#A9713F"/><path d="M-14-10c0-13 28-13 28 0z" fill="#8A5A30"/><rect x="-3" y="-13" width="6" height="11" rx="2" fill="#F5B52B"/></svg>';
  }
  function legende() {
    return '<div class="ed-legende">' + NAME.map(function (n, i) { return "<span>" + stein(FARBE[i], true, 18) + n + "</span>"; }).join("") + "</div>";
  }

  /* Kachel wie in „Meine Lernpfade“ */
  function kachel(name, i, D, neu, X) {
    var f = X.lxFachFarbe(name), g = X.lxFachFigur(name), aktiv = f.key === "pp" && !!D,
      sh = X.LX_WEGFORM[f.key], W = 300, H = 130, l = aktiv ? D.aktuell : null;
    var anteil = 0;
    if (aktiv && l) l.themen.forEach(function (t, k) { if (Object.keys(t.stein).length || t.zeit) anteil = (k + 1.5) / (l.themen.length + 1); });
    var pkt = function (fr) { var q = X.lxWegBei(fr, sh); return [q[0] / W * 100, q[1] / H * 100]; };
    var ort = function (p, extra) { return 'style="left:' + p[0].toFixed(2) + "%;top:" + p[1].toFixed(2) + "%" + (extra || "") + '"'; };
    var dot = 'fill="none" stroke-width="4" stroke-dasharray="0.1 8" stroke-linecap="round"';
    var svg = '<path d="' + X.lxWegPfad(anteil, 1, sh) + '" ' + dot + ' stroke="' + GRAU + '"/>' +
      (anteil > 0 ? '<path d="' + X.lxWegPfad(0, anteil, sh) + '" ' + dot + ' stroke="' + f.c + '"/>' : "");
    var oben = "", n = aktiv && l ? l.themen.length : 3;
    for (var k = 0; k < n; k++) {
      var fr = (k + 1) / (n + 1), t = aktiv && l ? l.themen[k] : null, q = X.lxWegBei(fr, sh),
        hat = t ? [1, 2, 3].filter(function (e) { return t.stein[e]; }) : [];
      svg += '<circle cx="' + q[0].toFixed(1) + '" cy="' + q[1].toFixed(1) + '" r="3.4" fill="' + (hat.length ? f.c : "#fff") + '" stroke="' + (hat.length ? f.c : GRAU) + '" stroke-width="1.5"/>';
      if (hat.length) oben += '<span class="ed-ueber" ' + ort(pkt(fr)) + ">" + hat.map(function (e) { return stein(FARBE[e - 1], true, 11); }).join("") + "</span>";
    }
    var bild = '<div class="lxt-bild ed-bild"><svg class="ed-weg" viewBox="0 0 ' + W + " " + H + '" preserveAspectRatio="none" aria-hidden="true">' + svg + "</svg>" + oben +
      '<span class="ed-ziel" ' + ort(pkt(1)) + ">" + truhe(aktiv && l && l.alle && l.steine === l.alle) + "</span>" +
      '<span class="lxt-wfig" ' + ort(pkt(anteil)) + "><span>" + X.lxFigurSVG(g, f.c, false) + "</span></span></div>";
    var seg = aktiv ? D.lbs.map(function (x) {
      return '<i title="LB ' + x.nr + ": " + x.steine + " von " + x.alle + ' Edelsteinen"' + (x === D.aktuell ? ' class="akt"' : "") + '><b style="width:' + (x.alle ? Math.round(x.steine / x.alle * 100) : 0) + '%"></b></i>';
    }).join("") : "<i></i><i></i><i></i><i></i>";
    var cap = aktiv ? D.steine + (D.steine === 1 ? " Edelstein" : " Edelsteine") + " gesammelt" : "Lernstand folgt";
    var pill = aktiv ? (neu > 0 ? "+" + neu + " neu" : "LB " + (l ? l.nr : 1)) : "Folgt";
    var innen = '<div class="lxt-kopf"><h3>' + X.esc(name) + '</h3><span class="lxt-av">' + X.lxFigurSVG(g, f.c, 0, 1) + "</span></div>" + bild +
      '<div class="lxt-fuss"><div class="lxt-seg' + (aktiv ? "" : " lxt-seg0") + '">' + seg + '</div><div class="lxt-cap"><span>' + cap + '</span><em class="lxt-pill' + (aktiv ? "" : " folgt") + '">' + pill + "</em></div>" +
      (aktiv && l ? '<small class="lxt-sub">LB ' + l.nr + " · " + X.esc(l.titel) + "</small>" : "") + "</div>";
    var sty = 'style="--fc:' + f.c + ";--fb:" + f.bg + ";--ft:" + f.t + '"';
    return aktiv
      ? '<button type="button" class="lxt-k an" ' + sty + ' data-lsfach="edel" aria-label="' + X.esc(name + ": " + cap) + '">' + innen + "</button>"
      : '<div class="lxt-k aus" ' + sty + ' role="group" aria-label="' + X.esc(name) + ': folgt">' + innen + "</div>";
  }

  function faecherSeite(D, X) {
    var schluessel = "lxEdel:" + X.uid, alt = null, neu = 0;
    try { alt = localStorage.getItem(schluessel); } catch (e) {}
    if (alt != null) neu = Math.max(0, D.steine - (+alt || 0));
    var kacheln = X.lxFaecherAlle().filter(function (n) { return !/Wahlpflicht/.test(n); })
      .map(function (n, i) { return kachel(n, i, D, neu, X); }).join("");
    return X.kwSchuelerBanner() + X.banner + '<div class="lxf lxt ed"><div class="ed-kopf"><h1>Meine Lernstände in der ' + X.LX_CFG.klasse + ". Klasse</h1>" + legende() + "</div>" +
      '<p class="ed-regel">Einen Edelstein bekommst du, wenn bei einer Übung im ersten Versuch mindestens drei Viertel richtig sind.</p>' +
      '<div class="lxt-grid">' + kacheln + "</div>" +
      '<div class="ed-mehr"><button type="button" class="secondary" data-lsfach="details">Nächste Schritte und Tests</button><button type="button" class="secondary" data-lsfach="pruefung">Für die Schulaufgabe lernen</button><button type="button" class="secondary" data-lsfach="fertig">Bearbeitete Themen</button></div></div>' + X.footer();
  }

  function themenWeg(l, f, X) {
    var n = l.themen.length, W = Math.max(600, n * 170), H = 190, P = [], i;
    for (i = 0; i <= n + 1; i++) P.push([30 + i * (W - 60) / (n + 1), i === 0 ? 135 : i === n + 1 ? 70 : (i % 2 ? 80 : 130)]);
    var d = function (bis) {
      var s = "M" + P[0][0] + " " + P[0][1];
      for (var k = 1; k <= bis; k++) { var a = P[k - 1], b = P[k], mx = (a[0] + b[0]) / 2; s += " C" + mx + " " + a[1] + " " + mx + " " + b[1] + " " + b[0] + " " + b[1]; }
      return s;
    };
    var letzte = 0;
    l.themen.forEach(function (t, k) { if (Object.keys(t.stein).length || t.zeit) letzte = k + 1; });
    var dot = 'fill="none" stroke-width="7" stroke-dasharray="0.1 14" stroke-linecap="round"';
    var svg = '<path d="' + d(n + 1) + '" ' + dot + ' stroke="' + GRAU + '"/>' + (letzte ? '<path d="' + d(letzte) + '" ' + dot + ' stroke="' + f.c + '"/>' : "");
    var setze = function (html, x, y, w, h) {
      return html.replace(/^<svg([^>]*?)>/, function (m, attr) {
        return "<svg" + attr.replace(/\s(width|height|style)="[^"]*"/g, "") + ' x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '">';
      });
    };
    l.themen.forEach(function (t, k) {
      var p = P[k + 1], an = Object.keys(t.stein).length > 0;
      svg += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="14" fill="' + (an ? f.c : "#fff") + '" stroke="' + (an ? f.c : GRAU) + '" stroke-width="3"/><text x="' + p[0] + '" y="' + (p[1] + 5) + '" text-anchor="middle" font-size="14" font-weight="800" fill="' + (an ? "#fff" : "#55697B") + '">' + (k + 1) + "</text>";
      if (t.offen) t.ebenen.forEach(function (n, j) {
        svg += setze(stein(FARBE[n - 1], !!t.stein[n], 20), p[0] - t.ebenen.length * 11.5 + j * 23 + 1, p[1] + 22, 21, 19);
      });
    });
    var z = P[n + 1], fig = P[letzte], mitte = letzte ? (P[letzte][0] + P[letzte + 1][0]) / 2 : fig[0], hoehe = letzte ? (P[letzte][1] + P[letzte + 1][1]) / 2 : fig[1];
    svg += setze(truhe(l.alle && l.steine === l.alle), z[0] - 18, z[1] - 30, 36, 32);
    svg += setze(X.lxFigurSVG(X.figur, f.c, false), mitte - 17, hoehe - 58, 34, 56);
    return '<div class="ed-rolle"><div class="ed-karte" style="min-width:' + Math.round(W * .8) + 'px"><svg class="ed-weg" viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="Weg durch ' + n + ' Themen">' + svg + "</svg></div></div>";
  }

  function punkte(q, farbe, leer) {
    if (q == null) return '<small class="ed-leer">' + leer + "</small>";
    var n = Math.round(q * 8), s = '<span class="ed-punkte" role="img" aria-label="' + n + ' von 8 Punkten">';
    for (var i = 0; i < 8; i++) s += '<i style="background:' + (i < n ? farbe : "#E2E8F0") + '"></i>';
    return s + "</span>";
  }

  function karte(t, k, f, X) {
    var kopf = "<h3><em>" + (k + 1) + "</em>" + X.esc(t.name) + "</h3>";
    if (!t.offen) return '<section class="ed-thema zu">' + kopf + '<p class="ed-leer">Dieses Thema folgt.</p></section>';
    var fehlt = t.ebenen.filter(function (n) { return !t.stein[n]; });
    var knopf = t.check && t.start == null ? "Wissens-Check starten"
      : !t.ebenen.length ? "Zum Thema"
      : !fehlt.length ? "Nochmal ansehen"
      : fehlt.length === 1 ? NAME[fehlt[0] - 1] + "-Edelstein holen" : "Weiterüben";
    var liste = function (a) { return a.slice(0, 2).map(X.esc).join("<br>") + (a.length > 2 ? "<br>und " + (a.length - 2) + " weitere" : ""); };
    return '<section class="ed-thema">' + kopf +
      '<div class="ed-zeile"><span>Start</span>' + punkte(t.start, "#8796A5", "noch offen") + "</div>" +
      '<div class="ed-zeile"><span>Nach dem Üben</span>' + punkte(t.danach, f.c, "kommt nach dem Üben") + "</div>" +
      '<div class="ed-zeile"><span>Edelsteine</span>' + (steine(t, 20) || '<small class="ed-leer">folgen</small>') + "</div>" +
      (t.kann.length ? '<p class="ed-kann"><b>Das kannst du schon</b><br>' + liste(t.kann) + "</p>" : "") +
      (t.uebt.length ? '<p class="ed-uebt"><b>Das übst du noch</b><br>' + liste(t.uebt) + "</p>" : "") +
      '<button type="button" class="secondary" data-kw="thema" data-id="' + X.esc(t.id) + '">' + knopf + "</button></section>";
  }

  function themenSeite(D, wahl, X) {
    var l = D.lbs.filter(function (x) { return x.nr === wahl; })[0] || D.aktuell;
    var zurueck = '<div class="ed-mehr ed-oben"><button type="button" class="secondary" data-lsfach="">← Meine Lernstände</button></div>';
    if (!l) return zurueck + '<div class="kw-leer">Noch keine Themen.</div>' + X.footer();
    var f = X.lxFachFarbe("Pädagogik / Psychologie");
    X.figur = X.lxFachFigur("Pädagogik / Psychologie");
    var tabs = '<div class="ed-tabs">' + D.lbs.map(function (x) {
      return '<button type="button" data-lsfach="edel:' + x.nr + '"' + (x === l ? ' class="an" aria-current="true"' : "") + ">LB " + x.nr + "</button>";
    }).join("") + "</div>";
    return X.kwSchuelerBanner() + X.banner + zurueck + '<div class="ed" style="--fc:' + f.c + '"><div class="ed-kopf"><h1>LB ' + l.nr + " · " + X.esc(l.titel) + "</h1>" + legende() + "</div>" + tabs +
      '<div class="ed-flaeche">' + themenWeg(l, f, X) + "</div>" +
      '<div class="ed-raster">' + l.themen.map(function (t, k) { return karte(t, k, f, X); }).join("") + "</div></div>" + X.footer();
  }

  function stil() {
    if (document.getElementById("edelCss")) return;
    var s = document.createElement("style");
    s.id = "edelCss";
    s.textContent = [
      ".ed{color:#17324B;text-align:left}",
      ".ed-kopf{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:flex-end;gap:10px 24px}.ed-kopf h1{margin:0}",
      ".ed-legende{display:flex;flex-wrap:wrap;gap:16px;font-size:14px}.ed-legende span{display:flex;align-items:center;gap:6px}",
      ".ed-regel{color:#55697B;font-size:14px;margin:8px 0 14px}",
      ".ed-st{display:block;flex:none}.ed-steine{display:inline-flex;gap:3px}",
      ".ed-bild,.ed-karte{position:relative}.ed-bild .ed-weg{display:block;width:100%;height:100%}.ed-karte .ed-weg{display:block;width:100%;height:auto}",
      ".ed-ueber{position:absolute;display:flex;gap:1px;transform:translate(-50%,calc(-100% - 7px));pointer-events:none}",
      ".ed-ziel{position:absolute;transform:translate(-50%,-85%);line-height:0}",
      "",
      ".ed-mehr{display:flex;flex-wrap:wrap;gap:10px;margin:18px 0 0}.ed-mehr.ed-oben{margin:0 0 12px}",
      ".ed-tabs{display:flex;gap:8px;margin:12px 0;flex-wrap:wrap}.ed-tabs button{min-height:44px;padding:0 18px;border:1px solid #B9CDDD;border-radius:12px;background:#fff;color:#17324B;font-weight:800;cursor:pointer}.ed-tabs button.an{background:#17324B;border-color:#17324B;color:#fff}",
      ".ed-flaeche{background:#fff;border:1px solid #DBE3EA;border-top:6px solid var(--fc);border-radius:18px;padding:6px 8px}.ed-rolle{overflow-x:auto}",
      ".ed-raster{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:14px;margin-top:14px}",
      ".ed-thema{background:#fff;border:1px solid #DBE3EA;border-radius:16px;padding:14px;display:flex;flex-direction:column;gap:10px}.ed-thema.zu{opacity:.65}",
      ".ed-thema h3{margin:0;font-size:17px;display:flex;gap:8px;align-items:flex-start}.ed-thema h3 em{font-style:normal;flex:none;width:24px;height:24px;border-radius:50%;background:var(--fc);color:#fff;font-size:13px;display:flex;align-items:center;justify-content:center}",
      ".ed-zeile{display:flex;justify-content:space-between;align-items:center;gap:8px;min-height:20px;font-size:13px}",
      ".ed-punkte{display:flex;gap:4px}.ed-punkte i{width:13px;height:13px;border-radius:50%}.ed-leer{color:#55697B;font-size:13px}",
      ".ed-thema p{margin:0;font-size:14px;line-height:1.4}.ed-kann b{color:#23702D}.ed-uebt b{color:#8F4F16}.ed-thema button{margin-top:auto;min-height:44px}"
    ].join("");
    document.head.appendChild(s);
  }

  window.LXEDEL = {
    ebene: ebene,
    seite: async function (wahl, X) {
      stil();
      var D = await daten(X);
      if (!wahl) return faecherSeite(D, X);
      /* gesehen: ab jetzt zählen nur noch neue Steine als „neu“ */
      try { localStorage.setItem("lxEdel:" + X.uid, String(D.steine)); } catch (e) {}
      return themenSeite(D, +wahl.split(":")[1] || 0, X);
    }
  };
})();
