/* Lehrkraft, Live-Ansicht: Was genau muss noch einmal erklärt werden?
   Wertet die gespeicherten Antworten aus Check-in und Check-out inhaltlich aus
   (Begriffe, Theorie, Anwendung) statt nur den Titel der Aufgabe zu nennen.
   Es wird nichts gespeichert. checkin-archiv.json enthält frühere Fassungen der Aufgaben,
   damit auch ältere Ergebnisse richtig gelesen werden. */
(function () {
  "use strict";
  var ARCHIV = null, ARCHIV_P = null, EIGEN = {}, AUF = {};
  var TEILE = [["b", "Begriffe", "Fachbegriffe noch einmal klären", "#B42318"], ["t", "Theorie", "Theorie noch einmal erklären", "#1F4FD1"], ["a", "Anwendung", "Am Fall oder Beispiel noch einmal üben", "#17783C"]];

  function ms(x) { return x && x.toMillis ? x.toMillis() : 0; }
  function klein(s) { return String(s == null ? "" : s).trim().replace(/\s+/g, " "); }
  function schl(s) { return klein(s).toLowerCase().replace(/[„“”"'’.,:;!?()]/g, "").trim(); }
  function ohnePunkt(s) { return klein(s).replace(/\.$/, ""); }

  /* Kurzform der Aufgabenbank -> gleiche Aufgabenform wie in der App */
  function bauen(roh, id, X) {
    return roh.map(function (d) {
      var k = { ci2: true, tag: d[1] };
      if (d[0] === "Z") { k.typ = "zuordnung"; k.text = d[2]; k.paare = d[3].map(function (p) { var i = p.indexOf("="); return { l: p.slice(0, i), r: p.slice(i + 1) }; }); k.extra = d[4] || []; }
      else if (d[0] === "L") { k.typ = "lueckentext"; k.text = d[2]; k.loesung = d[3].map(function (a) { return a[0]; }); k.alt = d[3]; }
      else if (d[0] === "M") { k.typ = "mc"; k.situation = d[2]; k.text = d[3]; k.optionen = X.mischen(d[4].slice(), id + d[3] + d[2]); k.richtig = k.optionen.indexOf(d[4][0]); }
      else { k.typ = "kprim"; k.vignette = d[2]; k.text = d[3]; k.statements = X.mischen(d[4].slice(), id + d[3]).map(function (s) { return { text: s.slice(1), correct: s[0] === "+" }; }); }
      return k;
    });
  }

  /* Eine Antwort in einzelne Teile zerlegen: ok je Teil. null = Antwort passt nicht zu dieser Aufgabe */
  function teile(f, a, X) {
    var typ = f.typ || "mc", t;
    if (a == null) return null;
    if (typ === "mc") { a = Number(a); return a >= 0 && a < f.optionen.length ? [{ ok: a === f.richtig, wahl: f.optionen[a] }] : null; }
    if (typ === "kprim") {
      t = String(a).split("");
      return t.length === f.statements.length ? t.map(function (x, i) { return { ok: (x === "r") === !!f.statements[i].correct }; }) : null;
    }
    if (typ === "zuordnung") {
      t = String(a).split(","); var re = f.paare.map(function (p) { return p.r; }).concat(f.extra || []);
      if (t.length !== f.paare.length) return null;
      return t.map(function (x, i) { var w = x === "-" ? null : re[Number(x)]; return { ok: w === f.paare[i].r, wahl: w }; });
    }
    if (typ === "lueckentext") {
      t = String(a).split("|"); if (t.length !== f.loesung.length) return null;
      var T = String(f.text || "").split("___");
      return t.map(function (x, i) {
        var w = x === "-" ? "" : x;
        if (!f.alt) return { ok: w === f.loesung[i], wahl: w };
        var v = (String(T[i] || "").match(/[A-Za-zÄÖÜäöüß-]*$/) || [""])[0], n = (String(T[i + 1] || "").match(/^[A-Za-zÄÖÜäöüß-]*/) || [""])[0], l = f.alt[i].slice();
        f.alt[i].forEach(function (y) { l.push(v + y, y + n, v + y + n); });
        var doppelt = t.some(function (y, p) { return p < i && X.norm(y) === X.norm(w) && X.norm(f.alt[p][0]) !== X.norm(f.alt[i][0]) && X.wortOk(y, f.alt[p]); });
        return { ok: X.wortOk(w, l) && !doppelt, wahl: w };
      });
    }
    if (typ === "reihenfolge") { t = String(a).split(","); return t.length === f.schritte.length ? [{ ok: t.every(function (x, i) { return x === String(i + 1); }) }] : null; }
    return null;
  }

  /* Passt die Aufgabenfassung zu diesem Versuch? Titel gleich und Punkte je Aufgabe nachrechenbar */
  function passt(fr, d, rf, X) {
    if (!fr || !fr.length || fr.length !== (d.antworten || []).length) return null;
    var aus = [];
    for (var i = 0; i < fr.length; i++) {
      var f = fr[i];
      if (d.tg && d.tg.length && (f.tag || "") !== d.tg[i]) return null;
      if (f.typ === "frei" || f.typ === "offen") { aus.push(null); continue; }
      var p = teile(f, d.antworten[i], X); if (!p) return null;
      if (rf && rf[i] && (rf[i] === "1") !== p.every(function (x) { return x.ok; })) return null;
      aus.push(p);
    }
    return aus;
  }
  function fassungen(id, d, zeit, X) {
    var l = [], sicher = function (fn) { try { var x = fn(); if (x && x.length) l.push(x); } catch (e) { /* Fassung fehlt */ } };
    if (d.ver === 3) {
      var alt = (ARCHIV && ARCHIV[id]) || [], e = EIGEN[id];
      if (e && e.v === 3 && e.zeit <= zeit) l.push(e.fragen);
      alt.filter(function (v) { return v.bis > zeit; }).forEach(function (v) { sicher(function () { return bauen(v.f, id, X); }); });
      sicher(function () { return X.bank(id); });
      alt.slice().reverse().filter(function (v) { return v.bis <= zeit; }).forEach(function (v) { sicher(function () { return bauen(v.f, id, X); }); });
      if (e && e.v === 3 && e.zeit > zeit) l.push(e.fragen);
    } else {
      if (EIGEN[id] && EIGEN[id].v !== 3) l.push(EIGEN[id].fragen);
      sicher(function () { return X.bankAlt(id); });
    }
    return l;
  }

  /* Aus einem Aufgabenteil den Inhalt benennen */
  function inhalt(f, i, teil) {
    var typ = f.typ || "mc";
    if (typ === "zuordnung") {
      var p = f.paare[i], l = klein(p.l), r = klein(p.r);
      var fall = /\b(Fall|Fälle|Situation|Situationen|Beispiel|Beispiele|Beispielen|Aussage|Aussagen|Verhalten|Szene|Szenen)\b/.test(f.text || "") || /^„/.test(l);
      if (fall && l.length < r.length * .6 && !/^„/.test(l)) { var h = l; l = r; r = h; }
      if (fall) return { teil: "a", key: "z" + schl(r), titel: r, info: "Beispiel: " + l, falsch: teil.wahl && !teil.ok ? teil.wahl : "" };
      var links = l.length < r.length && !/\?$/.test(l);
      return { teil: "b", key: "b" + schl(links ? l : r), titel: links ? l : r, info: links ? r : l, falsch: teil.wahl && !teil.ok ? teil.wahl : "" };
    }
    if (typ === "lueckentext") {
      /* Alle Lücken eines Satzes gehören zu einer Definition */
      var n = 0, satz = String(f.text).replace(/___/g, function () { return "\u0001" + n + "\u0002" + f.loesung[n++] + "\u0003"; });
      var st = (satz.match(/(?:\u0001[^\u0003]*\u0003|(?:z\. ?B|u\. ?a|bzw|usw|\d+)\.|„[^“]*“|[^.!?])+[.!?]?/g) || [satz]).filter(function (x) { return x.indexOf("\u0001" + i + "\u0002") >= 0; })[0] || satz;
      st = klein(st.replace(/\u0001\d+\u0002|\u0003/g, ""));
      /* Ist es eine Definition, steht der Fachbegriff als Überschrift und der Satz darunter */
      var m = st.length > 60 && st.match(/^(?:(?:Der|Die|Das|Ein|Eine|Unter) )?([A-ZÄÖÜ][^,;:.„]{2,44}?) (?:ist (?:der|die|das|ein|eine|jede)|sind|bedeutet|bezeichnet|umfasst|besteht darin|versteht man) /);
      var name = m && !/^(Mit|Nach|Besonders|Er|Sie|Es|Das|Dies|Diese|Dieser|Man|Wer|Was|Ziel|Dabei|Hier|Als|Bei|In|Im|Zu|Wenn|Für|Entscheidend|Zwei|Drei|Ein|Eine)( |$)/.test(m[1]) ? m[1].replace(/^Unter (?:einem |einer |der |dem )?/, "") : "";
      return { teil: "b", key: name ? "b" + schl(name) : "l" + schl(st), titel: name ? "Definition: " + name : ohnePunkt(st), wort: klein(f.loesung[i]), info: name ? st : "", falsch: "" };
    }
    if (typ === "kprim") {
      /* stimmt === false: Die Person hielt eine falsche Aussage für richtig */
      var s = f.statements[i];
      return { teil: "t", key: "t" + schl(s.text), titel: ohnePunkt(s.text), stimmt: !!s.correct, info: f.vignette ? "Zusammenhang: " + klein(f.vignette) : "" };
    }
    if (typ === "reihenfolge") return { teil: "t", key: "r" + schl(f.text), titel: "Richtige Reihenfolge", info: f.schritte.map(klein).join(" → ") };
    var fallText = klein(f.situation), anw = !!fallText || /Anwenden/.test(f.phase || "");
    return { teil: anw ? "a" : "t", key: "m" + schl(fallText + f.text), titel: ohnePunkt(f.optionen[f.richtig]), info: klein((fallText ? "Fall: " + fallText + " " : "") + f.text), falsch: teil.ok ? "" : teil.wahl };
  }

  /* Alle Inhalte einer Person zu einem Thema; Check-out ersetzt den Check-in beim gleichen Inhalt */
  function person(uid, tid, D, X) {
    var aus = { p: {}, tags: {}, ohne: [], da: false };
    [tid, tid + "@ende"].forEach(function (id) {
      var d = (D.ci || []).find(function (x) { return x.uid === uid && x.wocheId === id; });
      if (!d || !Array.isArray(d.antworten)) return;
      var v = Array.isArray(d.verlauf) ? d.verlauf : [], letzter = v[v.length - 1] || {}, rf = letzter.rf ? String(letzter.rf) : "", zeit = letzter.t || ms(d.createdAt) || Date.now();
      var l = fassungen(id, d, zeit, X), erg = null, fr = null;
      for (var i = 0; i < l.length && !erg; i++) { erg = passt(l[i], d, rf, X); fr = l[i]; }
      aus.da = true;
      if (!erg) { (d.tg || []).forEach(function (t, i) { if (t && (rf[i] === "0" || rf[i] === "h")) aus.ohne.push(t); }); return; }
      var neu = {};
      erg.forEach(function (p, i) {
        if (!p) return;
        p.forEach(function (t, j) {
          var x = inhalt(fr[i], j, t), a = neu[x.key];
          x.ok = t.ok; x.worte = x.wort && !t.ok ? [x.wort] : [];
          if (a && x.wort && !a.ok && !t.ok) a.worte = a.worte.concat(x.worte);
          if (!a) neu[x.key] = x; else if (a.ok && !t.ok) neu[x.key] = x;
          if (!t.ok && fr[i].tag) { var g = aus.tags[fr[i].tag] = aus.tags[fr[i].tag] || []; if (g.indexOf(nenne(x)) < 0) g.push(nenne(x)); }
        });
      });
      for (var k in neu) aus.p[k] = neu[k];
    });
    return aus;
  }

  function nenne(x) { return x.stimmt === false ? "Irrtum: „" + x.titel + "“" : x.titel; }

  function punkte(leute) {
    var P = {};
    leute.forEach(function (r) {
      for (var k in r.w.p) {
        var x = r.w.p[k], y = P[k] = P[k] || { k: k, teil: x.teil, titel: x.titel, stimmt: x.stimmt, n: 0, nein: [], infos: {}, falsch: {}, worte: {} };
        y.n++;
        if (x.ok) continue;
        (x.worte || []).forEach(function (w) { y.worte[w] = (y.worte[w] || 0) + 1; });
        y.nein.push(r.u); y.infos[x.info] = (y.infos[x.info] || 0) + 1;
        if (x.falsch) y.falsch[x.falsch] = (y.falsch[x.falsch] || 0) + 1;
      }
    });
    return Object.keys(P).map(function (k) { return P[k]; }).filter(function (y) { return y.nein.length; })
      .sort(function (a, b) { return b.nein.length - a.nein.length || b.nein.length / b.n - a.nein.length / a.n; });
  }
  function meist(o) { return Object.keys(o).sort(function (a, b) { return o[b] - o[a]; }); }

  function zeile(y, X) {
    var e = X.esc, f = meist(y.falsch)[0], q = y.nein.length / y.n, alle = y.n >= 5 && q >= .5;
    var titel = y.stimmt === false ? "Irrtum: „" + e(y.titel) + "“" : e(y.titel);
    return '<li class="wh-p"><div class="wh-t"><b>' + titel + "</b>"
      + meist(y.infos).slice(0, 2).filter(Boolean).map(function (i) { return "<small>" + e(i) + "</small>"; }).join("")
      + (meist(y.worte).length ? '<small class="wh-f">Fehlte oder war falsch: ' + meist(y.worte).map(e).join(", ") + "</small>" : "")
      + (f && y.teil !== "t" ? '<small class="wh-f">' + (y.teil === "b" ? "Verwechselt mit: " : "Stattdessen gewählt: ") + e(f) + (y.falsch[f] > 1 ? " (" + y.falsch[f] + "-mal)" : "") + "</small>" : "")
      + '</div><div class="wh-z"><b>' + y.nein.length + " von " + y.n + '</b> unsicher<span class="wh-b"><i style="width:' + Math.round(q * 100) + '%"></i></span></div>'
      + '<div class="wh-w">' + (alle ? "<b>Mit der ganzen Klasse klären</b>" : y.nein.length > 1 ? "<b>Kleingruppe</b>" : "<b>Einzeln ansprechen</b>") + "<small>" + y.nein.map(X.name).join(", ") + "</small></div></li>";
  }
  function stil() {
    if (document.getElementById("whCss")) return;
    var s = document.createElement("style"); s.id = "whCss";
    s.textContent = ".wh-teil{border-left:5px solid var(--w);padding:2px 0 2px 14px;margin:16px 0}.wh-teil h4{margin:0;font-size:16px;color:var(--w)}.wh-teil h4 small{color:#55697b;font-weight:400;font-size:13px;margin-left:6px}.wh-l{list-style:none;margin:4px 0 0;padding:0}.wh-p{display:grid;grid-template-columns:minmax(0,1fr) 130px minmax(150px,240px);gap:6px 18px;padding:10px 0;border-bottom:1px solid #e3ebf2;font-size:14px;line-height:1.4}.wh-p small{display:block;color:#55697b;font-size:12.5px;margin-top:2px}.wh-p small.wh-f{color:#94281B}.wh-z{font-size:13px}.wh-b{display:block;height:6px;border-radius:3px;background:#e6ecf2;margin-top:5px;overflow:hidden}.wh-b i{display:block;height:100%;background:var(--w)}.wh-mehr>summary{cursor:pointer;font-size:13px;padding:8px 0;color:#234}.wh-kurz{background:#eef4fa;border-radius:10px;padding:10px 14px;margin:10px 0;font-size:14px;line-height:1.5}.wh-kurz p{margin:3px 0}.wh-ps p{margin:4px 0}@media(max-width:760px){.wh-p{grid-template-columns:1fr}}";
    document.head.appendChild(s);
  }
  function laden(tid, X) {
    if (!ARCHIV_P) ARCHIV_P = fetch("checkin-archiv.json?v=20261225a").then(function (r) { return r.ok ? r.json() : {}; }).catch(function () { return {}; }).then(function (a) { ARCHIV = a; });
    var jetzt = Date.now(), M = laden.m = laden.m || {}, m = M[tid];
    if (!m || jetzt - m.t > 300000) {
      m = M[tid] = { t: jetzt, da: !!m };
      Promise.all([ARCHIV_P].concat([tid, tid + "@ende"].map(function (id) {
        return X.eigene(id).then(function (d) { EIGEN[id] = d && d.fragen && d.fragen.length ? { v: d.v, fragen: d.fragen, zeit: ms(d.updatedAt) } : null; }).catch(function () { EIGEN[id] = null; });
      }))).then(function () { m.da = true; X.neu(); });
    }
    return m.da && ARCHIV;
  }

  window.WH = {
    klasse: function (tid, D, roster, X) {
      stil();
      if (!laden(tid, X)) return { n: 0, html: '<p class="lsx-leise">Antworten werden ausgewertet …</p>' };
      var leute = roster.map(function (u) { return { u: u, w: person(u.uid, tid, D, X) }; }).filter(function (r) { return r.w.da; });
      if (!leute.length) return { n: 0, html: '<p class="lsx-leise">Noch keine Ergebnisse zu diesem Thema.</p>' };
      var P = punkte(leute), viele = P.filter(function (y) { return y.nein.length > 1; }), e = X.esc;
      var kurz = TEILE.map(function (t) { var l = viele.filter(function (y) { return y.teil === t[0]; }).slice(0, 3); return l.length ? "<p><b>" + t[1] + ":</b> " + l.map(function (y) { return e(nenne(y)) + " (" + y.nein.length + " von " + y.n + ")"; }).join(" · ") + "</p>" : ""; }).join("");
      var html = '<p class="lsx-leise">Thema: <b>' + e(X.thema(tid)) + "</b>. Ausgewertet sind die Antworten aus dem jeweils letzten Check-in und Check-out von " + leute.length + (leute.length === 1 ? " Person." : " Personen.") + " „Irrtum“ heißt: Diese falsche Aussage wurde für richtig gehalten.</p>"
        + (kurz ? '<div class="wh-kurz"><b>Das Wichtigste zuerst</b>' + kurz + "</div>" : "")
        + TEILE.map(function (t) {
          var l = P.filter(function (y) { return y.teil === t[0]; }); if (!l.length) return "";
          var v = l.filter(function (y) { return y.nein.length > 1; }), ein = l.filter(function (y) { return y.nein.length === 1; }), haupt = v.slice(0, 6), rest = v.slice(6).concat(ein), k = tid + t[0];
          return '<section class="wh-teil" style="--w:' + t[3] + '"><h4>' + t[1] + "<small>" + t[2] + "</small></h4>"
            + (haupt.length ? '<ul class="wh-l">' + haupt.map(function (y) { return zeile(y, X); }).join("") + "</ul>" : "")
            + (rest.length ? '<details class="wh-mehr" ' + (AUF[k] ? "open" : "") + " ontoggle=\"WH.auf('" + e(k) + "',this.open)\"><summary>" + (haupt.length ? "Weitere Inhalte" : "Nur bei einzelnen Personen") + " (" + rest.length + ')</summary><ul class="wh-l">' + rest.map(function (y) { return zeile(y, X); }).join("") + "</ul></details>" : "") + "</section>";
        }).join("");
      var ohne = leute.filter(function (r) { return r.w.ohne.length; });
      if (ohne.length) html += '<p class="lsx-leise">Nicht genau aufschlüsselbar, weil die Aufgaben danach geändert wurden: ' + ohne.map(function (r) { return X.name(r.u) + " (" + r.w.ohne.map(e).join(", ") + ")"; }).join("; ") + "</p>";
      if (!P.length && !ohne.length) html += '<p class="lsx-leise">Alle Antworten waren richtig.</p>';
      return { n: P.length, html: html };
    },
    /* Offene Inhalte einer Person, für die aufgeklappte Zeile in der Live-Ansicht */
    person: function (uid, tid, D, X) {
      stil();
      if (!laden(tid, X)) return "";
      var w = person(uid, tid, D, X), l = Object.keys(w.p).map(function (k) { return w.p[k]; }).filter(function (x) { return !x.ok; });
      if (!w.da || !l.length) return "";
      return '<div class="wh-ps">' + TEILE.map(function (t) { var m = l.filter(function (x) { return x.teil === t[0]; }); return m.length ? '<p><b style="color:' + t[3] + '">' + t[1] + ":</b> " + m.map(function (x) { return X.esc(nenne(x)); }).join(" · ") + "</p>" : ""; }).join("") + "</div>";
    },
    /* Inhalte statt Aufgabentitel, für die Liste „Begleitung und Tutoren“ */
    zumTitel: function (uid, tid, tag, D, X) { return laden(tid, X) ? person(uid, tid, D, X).tags[tag] || [tag] : [tag]; },
    auf: function (k, o) { AUF[k] = o; },
    _test: { bauen: bauen, teile: teile, inhalt: inhalt, passt: passt, person: person, setze: function (a) { ARCHIV = a; } }
  };
})();
