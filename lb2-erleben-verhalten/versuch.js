/* LB2-Versuchsschicht: zählt Versuche und meldet das Ergebnis jeder abgeschlossenen Übung an die App (postMessage "ubErgebnis") */
(function(){
 var P=(typeof PAGE!=="undefined"?PAGE:{}),H=location.hash||"",ST=(P.file||"x").replace(/\.html$/,"").replace(/[^A-Za-z0-9_-]/g,"-");
 var KEY="lb2v-"+ST,teacher=/[#&]l(&|$)/.test(H),m=H.match(/[#&]v=(\d+)/),base=m?+m[1]:(+localStorage.getItem(KEY)||0),sess=0,t0=Date.now();
 function ver(){return base+sess}
 function melde(p,mx){
  if(!(mx>0))return;sess++;var v=ver();
  try{localStorage.setItem(KEY,String(v))}catch(e){}
  try{if(window.parent!==window)window.parent.postMessage({ubErgebnis:{sid:"lb2-"+ST,punkte:Math.max(0,Math.min(mx,Math.round(p))),max:Math.round(mx),zuege:0,sekunden:Math.round((Date.now()-t0)/1000),versuch:v}},location.origin)}catch(e){}
  t0=Date.now();bar();
 }
 function bar(){
  if(P.lv==="anwendung")return;/* Praxisaufträge: ohne App, keine Wertung */
  var el=document.getElementById("lb2vb");
  if(!el){el=document.createElement("div");el.id="lb2vb";el.style.cssText="position:fixed;left:0;right:0;bottom:0;z-index:50;background:#fff;border-top:1px solid #cfd8e3;padding:8px 14px;font:600 14px system-ui,sans-serif";document.body.appendChild(el);document.body.style.paddingBottom="48px"}
  var v=ver();el.textContent=teacher?"Lehrkraft-Ansicht":(sess||base?("Durchgang "+v+" · Jeder abgeschlossene Durchgang wird für deinen Lernstand gezählt"):"Der erste Durchgang zählt für deinen Lernstand");
 }
 /* Engines mit Ergebnistext: Wer bin ich, Verwechslungsgefahr, Weiner-Tafel, Fall-Diagnose */
 if(typeof window.doneBox==="function"){var d0=window.doneBox;window.doneBox=function(t,a){var r=String(t).match(/(\d+)\s+von\s+(\d+)/);if(r)melde(+r[1],+r[2]);return d0.apply(this,arguments)}}
 /* alle übrigen Engines: Rückmeldefeld beobachten, wenn eine Runde fertig ist */
 var fmt=P.fmt,last="";
 function watch(sel,fn){var n=document.querySelector(sel);if(!n)return false;new MutationObserver(function(){var t=n.textContent||"";if(!t||t===last)return;last=t;try{fn(t,n)}catch(e){}}).observe(n,{childList:true,subtree:true,characterData:true});return true}
 var started=false;
 function start(){
  if(started)return;started=true;
  var area=document.getElementById("area");if(!area)return;
  if(fmt==="luecke"){area.addEventListener("click",function(e){if(e.target&&e.target.id==="chk"){var s=[].slice.call(area.querySelectorAll("select")),ok=s.filter(function(x){return x.value===x.dataset.ok}).length;melde(ok,s.length)}},true);return}
  var obs=new MutationObserver(function(){
   var fb=document.getElementById("fb")||document.getElementById("fbm");if(!fb||fb.dataset.w===fmt+"|"+fb.textContent)return;var t=fb.textContent||"";if(!t)return;
   var x;
   if(fmt==="memory"&&/Alle Paare gefunden/.test(t)){x=t.match(/in (\d+) Zügen \(Bestwert: (\d+)\)/);if(x){fb.dataset.w=fmt+"|"+t;var mv=+x[1],n=+x[2];melde(Math.max(0,n-(mv-n)/2),n)}}
   else if(fmt==="sortlab"&&/Fehlerfrei|Fehlgriff/.test(t)&&!area.querySelector(".pool button")){x=t.match(/(\d+) Fehlgriff/);var err=x?+x[1]:0,n2=area.querySelectorAll(".cell .in").length;fb.dataset.w=fmt+"|"+t;melde(Math.max(0,n2-err),n2)}
   else if(fmt==="seq"&&/Perfekt!|Noch nicht ganz/.test(t)){fb.dataset.w=fmt+"|"+t;melde(/Perfekt!/.test(t)?1:0,1)}
   else if(fmt==="fehler"&&/Fehlern gefunden/.test(t)){x=t.match(/(\d+) von (\d+) Fehlern gefunden(?:, (\d+) richtige)?/);if(x){fb.dataset.w=fmt+"|"+t;melde(Math.max(0,+x[1]-(+x[3]||0)),+x[2])}}
  });
  obs.observe(area,{childList:true,subtree:true,characterData:true});
 }
 document.addEventListener("DOMContentLoaded",function(){bar();start()});if(document.readyState!=="loading"){bar();start()}
})();
