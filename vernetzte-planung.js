/* Vernetzte Unterrichtsplanung (nur Lehrkräfte)
   Eigene Seite #vup: dieselbe Ansicht und dieselben Daten wie die Unterrichtsbibliothek.
   Auf den Themenseiten steht unter „Schüleransicht ansehen“ zusätzlich der Lehrplanbezug.
   Quelle: LehrplanPLUS, Fachoberschule, Pädagogik/Psychologie 11 (S), gültig ab SJ 2026/27 (PDF vom 13.12.2026). */
(function(){
 var TITEL="Vernetzte Unterrichtsplanung";
 var LB={
  1:"Wesenszüge wissenschaftlicher Pädagogik und Psychologie begreifen",
  2:"Grundlagen des Erlebens und Verhaltens analysieren, verstehen und anwenden",
  3:"Erziehungsprozesse individuumsbezogen und kompetenzorientiert gestalten",
  4:"Lernen als multidimensionalen und steuerbaren Prozess verstehen"
 };
 var S="Die Schülerinnen und Schüler ";
 var K={
  gegenstand:"bestimmen die Gegenstandsbereiche der Pädagogik und Psychologie, um diese sowie deren Wechselwirkungen an konkreten Situationen verdeutlichen zu können.",
  wissenschaft:"verdeutlichen die Merkmale einer wissenschaftlichen Pädagogik bzw. Psychologie, um sie von alltagspsychologischen Aussagen abzugrenzen.",
  experiment:"erläutern am Beispiel eines ausgewählten Experiments die Art und Weise systematischer Erkenntnisgewinnung, um Verständnis für methodische Herangehensweisen in der Pädagogik und Psychologie zu zeigen.",
  wahrnehmung:"erläutern den Wahrnehmungsprozess anhand von Beispielen aus verschiedenen Lebensbereichen und sind sich somit der Wahrnehmung als subjektive Konstruktion der Wirklichkeit unter Berücksichtigung individueller und sozialer Einflussfaktoren bewusst.",
  gedaechtnis:"verdeutlichen ein Mehrspeicher-Modell des Gedächtnisses einschließlich der Einflüsse von Kontrollprozessen, um Phänomene aus Schule und Beruf zu erklären.",
  speicher:"unterscheiden mithilfe ausgewählter Beispiele verschiedene Speichersysteme, um die Komplexität des Langzeitgedächtnisses zu erläutern.",
  strategien:"verwenden auf der Grundlage der Gedächtnisforschung effektive Lernstrategien, auch mittels digitaler Hilfsmittel, um ihren eigenen Wissenserwerb zu optimieren.",
  emotion:"verdeutlichen anhand einer ausgewählten Emotion die Komponenten von Emotionen und wenden Strategien zur Emotionsregulation an.",
  motivation:"zeigen anhand der Merkmale des Motivationsbegriffs dessen Prozesscharakter auf, um eigene und fremde Motivation zu analysieren.",
  weiner:"erläutern die Attributionstheorie nach Weiner, um an konkreten Beispielen die Bedeutung von Kognitionen und Emotionen für die Motivation zu verstehen. Sie leiten daraus sinnvolle Konsequenzen für die eigene Motivation und die von anderen ab.",
  erziehung:"erläutern Merkmale von Erziehung an Beispielen des eigenen Praktikums- bzw. Berufsalltags.",
  muendigkeit:"verstehen Mündigkeit als Kompetenz im dreifachen Sinn und zeigen deren Erwerb mithilfe geeigneter Erziehungsmaßnahmen auf.",
  stile:"zeigen unterschiedliche Erziehungsstile anhand von Alltags- und Berufssituationen auf, um dadurch Konsequenzen für das eigene erzieherische Handeln abzuleiten.",
  baybep:"sind sich des Stellenwerts der frühen Bildung und Erziehung bewusst und verdeutlichen anhand geeigneter Beispiele Umsetzungsmöglichkeiten zur Förderung verschiedener Bildungs- und Erziehungsbereiche.",
  lernen:"verdeutlichen die Merkmale des Begriffs Lernen, um diesen an geeigneten Beispielen aus ihrem Erfahrungsbereich aufzuzeigen.",
  klassisch:"erklären Verhalten und Erleben mithilfe des klassischen Konditionierens, um dies auf Alltags- und berufliche Situationen anzuwenden. Sie leiten daraus Konsequenzen für das pädagogische Handeln ab.",
  operant:"erklären Verhalten und Erleben mithilfe des operanten Konditionierens, um dies auf Alltags- und berufliche Situationen anzuwenden. Sie leiten daraus Konsequenzen für das pädagogische Handeln ab.",
  bandura:"erklären Verhalten und Erleben mithilfe der sozial-kognitiven Theorie, um dies auf Alltags- und berufliche Situationen anzuwenden. Sie leiten daraus Konsequenzen für das pädagogische Handeln ab.",
  medien:"setzen sich auf der Basis einer Lerntheorie mit positiven und negativen Einflüssen von Medien und deren Inhalten auseinander, um kompetent mit medialen Einflüssen umzugehen und diese zu nutzen."
 };
 var PAED="Gegenstand der Pädagogik: Erziehungswissenschaft und -praxis, u. a. ";
 /* je Thema: [Lernbereich, Kompetenzen, Inhalte] */
 var T={
  pp01:[1,["gegenstand"],["Gegenstand der Psychologie: Erleben und Verhalten"]],
  pp02:[1,["wissenschaft"],["Merkmale wissenschaftlicher Aussagen: systematische Gewinnung, Überprüfbarkeit, Allgemeingültigkeit, Objektivität","Merkmale alltagspsychologischer Aussagen: zufällige Erkenntnisgewinnung, fehlende Überprüfbarkeit, unzulässige Verallgemeinerung, Subjektivität"]],
  pp03:[1,["experiment"],["Experiment als wissenschaftliche Methode: Willkürlichkeit, Variierbarkeit und Wiederholbarkeit"]],
  pp1a1:[1,["gegenstand"],["Gegenstand der Pädagogik: Erziehungswissenschaft und -praxis"]],
  pp1a2:[1,["gegenstand"],[PAED+"Ziele und Handlungen der Erziehung"]],
  pp1a3:[1,["gegenstand"],[PAED+"Beziehung zwischen Erziehenden und Zu-Erziehenden"]],
  pp1a4:[1,["gegenstand"],[PAED+"Einrichtungen der Erziehung"]],
  pp09:[2,["wahrnehmung"],["Wahrnehmung: Begriff und Prozess mit Reizaufnahme, Weiterleitung und Verarbeitung von Informationen, Bewertung/Empfindung, Reaktion; individuelle und soziale Einflussfaktoren"]],
  pp2p2:[2,["gedaechtnis"],["Gedächtnis: Begriff und Modell (Ultrakurzzeitgedächtnis; Kurzzeitgedächtnis und Langzeitgedächtnis; Kontrollprozesse, u. a. Organisation, Elaboration)"]],
  pp12:[2,["strategien"],["Strategien zum Wissenserwerb, z. B. Mindmap, Karteikarten"]],
  pp2a1:[2,["speicher"],["Speichersysteme des Langzeitgedächtnisses (deklarative und nicht-deklarative) nach Markowitsch"]],
  pp10:[2,["emotion"],["Emotion: Begriff und Komponenten, ein konkretes Beispiel für Emotion, Strategien zur Emotionsregulation (je eine antezedenzfokussierte und eine reaktionsfokussierte)"]],
  pp11:[2,["motivation","weiner"],["Motivation: Begriff und Merkmale","Attributionstheorie nach Weiner: Ergebnis- und attributionsabhängige Emotionen (z. B. Freude vs. Stolz); Konsequenzen der dimensionalen Eigenschaften für Emotion (internal, external), Erfolgserwartung (stabil, variabel) und Motivation"]],
  pp04:[3,["erziehung"],["Merkmale von Erziehung: u. a. beabsichtigte Lernhilfe, soziale Kommunikation und Interaktion"]],
  pp06:[3,["muendigkeit"],["Mündigkeit nach Roth: Begriff; Selbst-, Sach- und Sozialkompetenz; Möglichkeiten der Umsetzung durch Erziehungsmaßnahmen"]],
  pp05:[3,["stile"],["Erziehungsstile nach Baumrind: autoritativ, autoritär, permissiv, vernachlässigend"]],
  pp07:[3,["baybep"],["Themenbezogene Bildungs- und Erziehungsbereiche gemäß BayBEP, u. a. digitale Medien und Technologien, Umwelt, Gesundheit"]],
  pp4p1:[4,["lernen"],["Merkmale des Begriffs Lernen: Verhaltensaufbau oder -änderung, relativ dauerhaft, keine Reifung, Erfahrung und Übung, nicht direkt beobachtbar"]],
  pp13:[4,["klassisch"],["Klassisches Konditionieren nach Pawlow: Konditionierungsprozess und weitere relevante Begriffe (Reizgeneralisierung, Konditionierung höherer Ordnung)"]],
  pp14:[4,["operant"],["Operantes Konditionieren nach Thorndike und Skinner: Lerngesetze; Lernen durch Verstärkung, Verstärkerarten, Relativität von Verstärkern"]],
  pp15:[4,["bandura"],["Sozial-kognitive Theorie nach Bandura: Phasen und Teilprozesse: Aufmerksamkeitsprozesse (Bedingungen der Aufmerksamkeit), Gedächtnisprozesse, motorische Reproduktionsprozesse, Motivationsprozesse (Erwartungshaltungen, Formen der Bekräftigung)"]],
  pp16:[4,["medien"],["Medien als Einflussfaktor für Lernprozesse auf Basis einer Lerntheorie"]]
 };
 function li(a){return a.map(function(x){return"<li>"+x+"</li>"}).join("")}
 function box(id){
  var d=T[id];if(!d)return"";
  return'<section class="vup-lp" aria-label="Lehrplanbezug"><div class="vup-lp-k"><b>Lehrplanbezug · LehrplanPLUS FOS 11</b><small>Lernbereich '+d[0]+": "+LB[d[0]]+'</small></div><div class="vup-lp-s"><div><h4>Inhalte</h4><ul>'+li(d[2])+'</ul></div><div><h4>Kompetenzerwartungen</h4><p>'+S+"…</p><ul>"+li(d[1].map(function(k){return K[k]}))+"</ul></div></div></section>";
 }
 function css(){
  if(document.getElementById("vupCss"))return;
  var s=document.createElement("style");s.id="vupCss";
  s.textContent=".vup-lp{margin-top:14px;background:#fff;border:1px solid var(--line,#dce7ef);border-left:6px solid var(--c,#3A8FD4);border-radius:14px;padding:14px 16px;text-align:left;color:var(--ink,#17384f)}.vup-lp-k b{display:block;color:var(--t,#075a9d);font-size:14px}.vup-lp-k small{display:block;letter-spacing:0;margin-top:2px;color:var(--muted,#6c8190);font-size:12.5px}.vup-lp-s{display:grid;grid-template-columns:1fr 1fr;gap:6px 24px;margin-top:10px}.vup-lp h4{margin:0 0 4px;font-size:13px}.vup-lp p{margin:0 0 2px;font-size:13px;color:var(--muted,#6c8190)}.vup-lp ul{margin:0;padding-left:18px;font-size:13.5px;line-height:1.5}.vup-lp li{margin-bottom:4px}@media(max-width:800px){.vup-lp-s{grid-template-columns:1fr}}";
  document.head.appendChild(s);
 }
 function baue(html,fn){var t=document.createElement("template");t.innerHTML=html;fn(t.content);return t.innerHTML}

 var V=window.LXVUP={
  aktiv:false,
  /* merkt sich, ob man sich gerade in der Vernetzten Unterrichtsplanung bewegt */
  route:function(seite){
   if(seite==="vup")V.aktiv=true;
   else if(/^(news|start|unterricht|lk-unterricht|lk-inhalte|lk-planung|wochenauftrag|live|lernstaende|kw-checkouts|team|pp-auftraege)$/.test(seite))V.aktiv=false;
  },
  uebersicht:function(html){
   return baue(html,function(w){
    var h=w.querySelector(".page-head h1");if(h)h.textContent=TITEL;
   });
  },
  thema:function(html,id){
   css();
   return baue(html,function(w){
    var z=w.querySelector('button[data-kw="wand"]');if(z)z.textContent="← "+TITEL;
    var kopf=w.querySelector("header.kw-kopf"),lp=box(id);if(!kopf||!lp)return;
    var akt=kopf.querySelector(".kw-aktionen");
    if(akt)akt.insertAdjacentHTML("afterend",lp);else kopf.insertAdjacentHTML("beforeend",lp);
   });
  }
 };
 document.addEventListener("click",function(e){
  var a=e.target.closest&&e.target.closest("a.nav-link,a.brand");
  if(a&&a.getAttribute("data-page")!=="vup")V.aktiv=false;
 },true);
})();
