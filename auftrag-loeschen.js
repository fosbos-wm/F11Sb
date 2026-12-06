/* Kreuz an jeder Auftragskarte (nur Lehrkräfte): entfernt das Thema aus dem Arbeitsauftrag.
   Nutzt die vorhandenen Löschfunktionen der App (mit deren Rückfrage), ändert app.js nicht.
   - Karte eines Themas: nur dieses Thema fliegt aus dem Auftrag.
   - Karte eines Projekts, einer optionalen Aufgabe oder eines Auftrags ohne Thema: der ganze Auftrag wird gelöscht
     (vorher eigene Warnung, falls weitere Karten daran hängen).
   - Karten ohne Auftrag (automatische Vorschläge) haben kein Kreuz. */
(function () {
  "use strict";

  function karte(el) {
    return (window.__lx3Cards || [])[Number(el.dataset.lx3)] || null;
  }

  function markieren() {
    /* Nur in der Lehrkraft-Ansicht: dort gibt es „Reihenfolge ändern“ */
    var lehrkraft = !!document.querySelector(".lx3-rang");
    document.querySelectorAll(".lx3-c[data-lx3]").forEach(function (el) {
      var c = karte(el), da = el.querySelector(".al-x");
      if (!lehrkraft || !c || !c.aid) { if (da) da.remove(); return; }
      if (da) return;
      var x = document.createElement("span");
      x.className = "al-x";
      x.setAttribute("role", "button");
      x.setAttribute("aria-label", "Entfernen");
      x.title = c.tid ? "Dieses Thema aus dem Auftrag entfernen" : "Auftrag löschen";
      x.textContent = "✕";
      el.appendChild(x);
    });
  }

  function ausloesen(attr) {
    var h = document.createElement("span");
    Object.keys(attr).forEach(function (k) { h.setAttribute(k, attr[k]); });
    h.hidden = true;
    document.body.appendChild(h);
    h.click();
    h.remove();
  }

  window.addEventListener("click", function (ev) {
    var x = ev.target.closest && ev.target.closest(".al-x");
    if (!x) return;
    ev.stopPropagation();
    ev.preventDefault();
    var el = x.closest(".lx3-c"), c = el && karte(el);
    if (!c || !c.aid) return;
    if (c.tid) {
      ausloesen({ "data-wa": "themadel", "data-id": c.aid, "data-t": c.tid });
      return;
    }
    var weitere = (window.__lx3Cards || []).filter(function (k) { return k !== c && k.aid === c.aid; }).length;
    if (weitere && !confirm("Dieser Eintrag gehört zu einem Arbeitsauftrag mit " + weitere + " weiteren Karte(n). Der ganze Auftrag wird gelöscht. Fortfahren?")) return;
    ausloesen({ "data-wa": "del", "data-id": c.aid });
  }, true);

  var css = document.createElement("style");
  css.textContent =
    ".lx3-c{position:relative}" +
    ".lx3-c .al-x{position:absolute;top:6px;right:6px;width:24px;height:24px;border-radius:50%;display:flex;align-items:center;justify-content:center;" +
    "font-size:13px;line-height:1;font-weight:700;color:#b32b32;background:#fff;border:1px solid #e3b9bc;cursor:pointer}" +
    ".lx3-c .al-x:hover{background:#b32b32;color:#fff}" +
    ".lx3-c:has(.al-x) .lx3-ct{padding-right:26px}";
  document.head.appendChild(css);

  var geplant = false;
  new MutationObserver(function () {
    if (geplant) return;
    geplant = true;
    requestAnimationFrame(function () { geplant = false; markieren(); });
  }).observe(document.documentElement, { childList: true, subtree: true });
  markieren();
})();
