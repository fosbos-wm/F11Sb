/* Interaktives Lernvideo – gemeinsamer Player (F11Sb). Daten: data/<id>.js setzt window.VIDEO */
(function(){
"use strict";
var $=function(id){return document.getElementById(id)};
var esc=function(s){return String(s==null?"":s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;")};
var md=function(s){return esc(s).replace(/\*\*(.+?)\*\*/g,"<b>$1</b>")};
function mdBlock(s){
  var lines=String(s||"").split("\n"),parts=[],ul=null;
  lines.forEach(function(l){
    if(/^\s*-\s+/.test(l)){ul=ul||[];ul.push(md(l.replace(/^\s*-\s+/,"")));}
    else{if(ul){parts.push('<ul class="bl">'+ul.map(function(x){return"<li>"+x+"</li>"}).join("")+"</ul>");ul=null;}parts.push(md(l));}
  });
  if(ul)parts.push('<ul class="bl">'+ul.map(function(x){return"<li>"+x+"</li>"}).join("")+"</ul>");
  var out="";parts.forEach(function(p,i){out+=(i&&!/^<ul/.test(p)&&!/<\/ul>$/.test(parts[i-1])?"<br>":"")+p});
  return out;
}
function shuf(a,seed){
  var arr=a.map(function(x,i){return[x,((i+1)*(seed*2+7)+3*(seed+1))%(a.length+5)+i/100]});
  arr.sort(function(p,q){return p[1]-q[1]});return arr.map(function(p){return p[0]});
}
var dur=function(len){return Math.min(16,Math.max(3.2,2.4+len/18))};
var V,items=[],ST={idx:-1,k:0,playing:true,timer:null,answered:{},first:{},tries:{}},CUR={},QT=0;
var stage,frame;

/* ---------- Karten ---------- */
function variant(label){
  var w=String(label||"").split(/[\s:·,!]/)[0];
  if(/^Definition/.test(w))return"cream";
  if(/^(Beispiel|Fall|Einstieg|Lernsituation|Situation)/.test(w))return"sky";
  if(/^(Achtung|Kritisch|Wichtig|Verwechslung)/.test(w))return"rose";
  return"mint";
}
function cardHTML(c,ctr){
  var U=function(len){var i=ctr.n++;ctr.d.push(dur(len));return i};
  var i,h="";
  switch(c.t){
  case"text":{
    var inUl=false;h='<div class="tx">';
    c.u.forEach(function(u){
      i=U(u.s.length);
      if(u.k==="li"){if(!inUl){h+='<ul class="bl">';inUl=true}h+='<li class="u" data-u="'+i+'">'+md(u.s)+'</li>'}
      else{if(inUl){h+='</ul>';inUl=false}h+='<span class="u p" data-u="'+i+'">'+md(u.s)+' </span>'}
    });
    if(inUl)h+='</ul>';return h+'</div>';}
  case"merke":case"situation":
    i=U(String(c.text).length+String(c.label).length);
    return'<div class="cd '+variant(c.label)+' u" data-u="'+i+'"><h3>'+esc(c.label||"")+'</h3>'+mdBlock(c.text)+'</div>';
  case"zitat":
    i=U(String(c.text).length);
    return'<div class="cd quote u" data-u="'+i+'">'+mdBlock(c.text)+(c.quelle?'<small>– '+esc(c.quelle)+'</small>':'')+'</div>';
  case"aufbau":{
    var len=0;c.zeilen.forEach(function(z){len+=String(z.text).length+String(z.label).length});
    i=U(len);
    return'<div class="auf u" data-u="'+i+'">'+c.zeilen.map(function(z){return'<div class="r '+esc(z.farbe||"")+'"><div class="lb"><span>'+md(z.label)+'</span></div><div class="tt"><span>'+md(z.text)+'</span></div></div>'}).join("")+(c.beschriftung?'<div class="cap">'+esc(c.beschriftung)+'</div>':'')+(c.legende?'<div class="cap">'+esc(typeof c.legende==="string"?c.legende:JSON.stringify(c.legende))+'</div>':'')+'</div>';}
  case"schema":
    i=U(80);
    return'<div class="u" data-u="'+i+'"><div class="sch"><div class="n">'+md(c.links)+'</div><div class="m"><i>⇄</i>'+(c.mitte||[]).map(esc).join("<br>")+'</div><div class="n r">'+md(c.rechts)+'</div></div>'+(c.beschriftung?'<div class="auf"><div class="cap">'+esc(c.beschriftung)+'</div></div>':'')+'</div>';
  case"notizen":{
    var l2=0;c.items.forEach(function(x){l2+=x.length});i=U(l2);
    return'<div class="notes u" data-u="'+i+'">'+(c.beschriftung?'<div class="hd">'+esc(c.beschriftung)+'</div>':'')+c.items.map(function(x){return'<div class="q">'+md(x)+'</div>'}).join("")+'</div>';}
  case"fussnote":
    i=U(40);return'<div class="cd fn u" data-u="'+i+'">'+md(c.text)+'</div>';
  }
  return"";
}
var meas;
function measure(c){
  meas.innerHTML=cardHTML(c,{n:0,d:[]});
  return meas.offsetHeight+12;
}
var CAP=474;
function splitCards(c,out){
  if(c.t==="text"&&c.u.length>1&&measure(c)>CAP){
    var m=Math.ceil(c.u.length/2);
    splitCards({t:"text",u:c.u.slice(0,m)},out);splitCards({t:"text",u:c.u.slice(m)},out);
  }else out.push(c);
}
function paginate(cards){
  var flat=[];cards.forEach(function(c){splitCards(c,flat)});
  var pages=[],cur=[],used=0;
  flat.forEach(function(c){
    var h=measure(c);
    if(used+h>CAP*1.08&&cur.length){pages.push(cur);cur=[];used=0}
    cur.push(c);used+=h;
  });
  if(cur.length)pages.push(cur);
  return pages;
}

/* ---------- Aufbau des Ablaufs ---------- */
function build(){
  items=[];QT=0;
  V.sections.forEach(function(sec,si){
    paginate(sec.cards||[]).forEach(function(pg){
      var ctr={n:0,d:[]};
      var html=pg.map(function(c){return cardHTML(c,ctr)}).join("");
      if(ctr.n)items.push({t:"p",sec:si,html:html,d:ctr.d});
    });
    (sec.tasks||[]).forEach(function(tk,j){QT++;items.push({t:"q",sec:si,task:tk,n:QT,id:si+":"+j})});
  });
  items.push({t:"r"});
}
function totalMin(){
  var s=0,q=0;items.forEach(function(it){if(it.t==="p")s+=it.d.reduce(function(a,b){return a+b},0);if(it.t==="q")q++});
  return Math.max(1,Math.round((s+q*25)/60));
}

/* ---------- Anzeige ---------- */
function fit(){
  var b=stage.querySelector(".body");if(!b)return;
  var sc=parseFloat(b.dataset.sc||"1");
  while(b.scrollHeight>b.clientHeight+1&&sc>0.62){sc=Math.round((sc-0.04)*100)/100;b.style.setProperty("--sc",sc);b.dataset.sc=sc}
  CUR.overflow=b.scrollHeight>b.clientHeight+1;
}
function chrome(kick,title,body,q){
  var n=10,pos=Math.min(n-1,Math.floor(Math.max(0,ST.idx)/Math.max(1,items.length-1)*n));
  var dots="";for(var i=0;i<n;i++)dots+='<span class="dot'+(i===pos?" on":"")+'"></span>';
  stage.innerHTML='<div class="bar"></div><img class="logo" src="../logo.jpg" alt=""><div class="kick'+(q?" q":"")+'">'+esc(kick)+'</div><h1>'+title+'</h1><div class="body" data-sc="1">'+body+'</div><div class="foot"><span>'+esc(V.fuss||"Pädagogik/Psychologie")+'</span><span class="dots">'+dots+'</span></div>';
}
function clearTimer(){if(ST.timer){clearTimeout(ST.timer);ST.timer=null}}
function unitStep(k){
  ST.k=k;
  stage.querySelectorAll(".u").forEach(function(e){e.classList.toggle("h",+e.dataset.u>k)});
  schedule();
}
function schedule(){
  clearTimer();var it=items[ST.idx];if(!it||it.t!=="p"||!ST.playing)return;
  ST.timer=setTimeout(function(){next()},it.d[ST.k]*parseFloat($("speed").value)*1000);
}
function show(idx,k){
  clearTimer();ST.idx=idx;var it=items[idx];CUR={};
  var sec=V.sections[it.sec];
  if(it.t==="p"){
    chrome(sec.kicker||"Lernvideo",md(sec.titel||V.titel),it.html,false);
    fit();unitStep(k||0);
  }else if(it.t==="q")renderQ(it);
  else renderRes();
  ui();
}
function next(){
  var it=items[ST.idx];
  if(it.t==="p"&&ST.k<it.d.length-1){unitStep(ST.k+1);ui();return}
  if(ST.idx<items.length-1)show(ST.idx+1);else{ST.playing=false;ui()}
}
function prev(){
  var it=items[ST.idx];
  if(it.t==="p"&&ST.k>0){unitStep(ST.k-1);ui();return}
  if(ST.idx>0){var j=ST.idx-1,p=items[j];show(j,p.t==="p"?p.d.length-1:0)}
}

/* ---------- Aufgaben ---------- */
var LABEL={mc:"Welche Antwort stimmt?",lueckentext:"Ergänze die Lücken",zuordnung:"Ordne zu",sortieren:"Sortiere in die richtige Kategorie",reihenfolge:"Bringe in die richtige Reihenfolge",kprim:"Richtig oder falsch?",frei:"Schreibaufgabe zum Selbstvergleich"};
function renderQ(it){
  var t=it.task,title=md(t.titel||(t.typ==="kprim"?t.stamm:"")||LABEL[t.typ]||"Aufgabe");
  var body="";
  if(t.typ==="mc"){
    var o=t.optionen.map(function(x,i){return{t:x,i:i}});
    body='<div class="qtext">'+md(t.frage)+'</div><div class="opts" id="opts">'+shuf(o,it.n).map(function(x){return'<button class="opt" data-i="'+x.i+'">'+md(x.t)+'</button>'}).join("")+'</div><div class="fb none" id="fb"></div>';
  }else if(t.typ==="lueckentext"){
    var parts=[],sol=[],re=/\{\{(.+?)\}\}/g,last=0,m;
    while((m=re.exec(t.text))){parts.push(esc(t.text.slice(last,m.index)));parts.push(sol.length);sol.push(m[1]);last=re.lastIndex}
    parts.push(esc(t.text.slice(last)));
    var bank=(t.woerter||[]).slice();var cnt={};bank.forEach(function(w){cnt[w]=(cnt[w]||0)+1});
    var need={};sol.forEach(function(w){need[w]=(need[w]||0)+1});
    Object.keys(need).forEach(function(w){for(var c=cnt[w]||0;c<need[w];c++)bank.push(w)});
    CUR.sol=sol;
    body='<div class="gaptext" id="gt">'+parts.map(function(p){return typeof p==="number"?'<span class="gap" data-g="'+p+'">&nbsp;</span>':p.replace(/\*\*(.+?)\*\*/g,"<b>$1</b>")}).join("")+'</div><div class="bank" id="bank">'+shuf(bank,it.n).map(function(w,i){return'<button class="wd" data-w="'+esc(w)+'" data-b="'+i+'">'+esc(w)+'</button>'}).join("")+'</div><div><button class="act" id="chk" disabled>Prüfen</button><button class="act sec" id="giveup" style="display:none">Lösung zeigen</button></div><div class="fb none" id="fb"></div>';
  }else if(t.typ==="reihenfolge"){
    var cards=t.absaetze.map(function(x,i){return{t:x,i:i}});CUR.cards=shuf(cards,it.n);
    body=(t.hinweis?'<div class="hint">'+md(t.hinweis)+'</div>':'')+'<div class="cols"><div><div class="hd">Karten (antippen)</div><div id="cards"></div></div><div><div class="hd">Deine Reihenfolge</div><div id="slots"></div></div></div><div><button class="act" id="chk" disabled>Prüfen</button><button class="act sec" id="giveup" style="display:none">Lösung zeigen</button></div><div class="fb none" id="fb"></div>';
  }else if(t.typ==="zuordnung"){
    var labs=[];t.paare.forEach(function(p){if(labs.indexOf(p[1])<0)labs.push(p[1])});
    CUR.labs=labs;
    var lng=labs.some(function(x){return String(x).length>45});
    body='<div id="rows" class="'+(lng?"long":"")+'">'+t.paare.map(function(p,i){return'<div class="mrow"><div class="l">'+md(p[0])+'</div><div class="s" data-r="'+i+'"></div></div>'}).join("")+'</div><div class="hd" style="margin-top:6px">Begriffe (erst Zeile, dann Begriff antippen)</div><div class="bank'+(lng?" long":"")+'" id="bank">'+shuf(labs,it.n).map(function(w){return'<button class="wd" data-w="'+esc(w)+'">'+md(w)+'</button>'}).join("")+'</div><div><button class="act" id="chk" disabled>Prüfen</button><button class="act sec" id="giveup" style="display:none">Lösung zeigen</button></div><div class="fb none" id="fb"></div>';
  }else if(t.typ==="sortieren"){
    var all=[];t.kategorien.forEach(function(k,ci){k.items.forEach(function(x){all.push({t:x,c:ci})})});
    CUR.queue=shuf(all,it.n);
    body='<div class="sortcard" id="sc"></div><div class="cats" id="cats">'+t.kategorien.map(function(k,ci){return'<div><button class="catb" data-c="'+ci+'">'+md(k.name)+'</button><div class="placed" id="pl'+ci+'"></div></div>'}).join("")+'</div><div class="fb none" id="fb"></div>';
  }else if(t.typ==="kprim"){
    body='<div class="hint">'+md(t.stamm||"")+'</div><div id="kp">'+t.aussagen.map(function(a,i){return'<div class="krow" data-r="'+i+'"><div class="tx2">'+md(a.text)+'</div><div class="tf"><button data-v="1">Richtig</button><button data-v="0">Falsch</button></div></div>'}).join("")+'</div><div><button class="act" id="chk" disabled>Prüfen</button><button class="act sec" id="giveup" style="display:none">Lösung zeigen</button></div><div class="fb none" id="fb"></div>';
  }else if(t.typ==="frei"){
    body='<div class="qtext">'+md(t.frage)+'</div>'+(t.hinweis?'<div class="hint">'+md(t.hinweis)+' Pausiere das Video, notiere deine Antwort im Heft und vergleiche dann.</div>':'')+'<div><button class="act gr" id="show">Musterlösung zeigen</button></div><div id="mu" style="display:none"></div>';
  }
  chrome("Check-in · Aufgabe "+it.n+" von "+QT,title,body+'',true);
  stage.insertAdjacentHTML("beforeend",'<button class="nextq" id="nq">Weiter →</button>');
  $("nq").disabled=!ST.answered[it.id];$("nq").onclick=function(){next()};
  var b=stage.querySelector(".body");b.dataset.sc="1";
  setup[t.typ](it,t);fit();
}
function setFb(msg,ok){var f=$("fb");if(!f)return;f.className="fb "+(ok?"ok":"bad");f.innerHTML=msg;fit()}
function solved(it,ok){
  if(!(it.id in ST.first))ST.first[it.id]=ok;
  ST.answered[it.id]=true;$("nq").disabled=false;ui();
}
function fail(it){ST.tries[it.id]=(ST.tries[it.id]||0)+1;if(ST.first[it.id]===undefined)ST.first[it.id]=false;var g=$("giveup");if(g&&ST.tries[it.id]>=2){g.style.display="";}}
var setup={};
setup.mc=function(it,t){
  var wrap=$("opts");
  wrap.onclick=function(e){
    var b=e.target.closest(".opt");if(!b||b.disabled)return;var ok=+b.dataset.i===t.richtig;
    if(ok){b.classList.add("ok");wrap.querySelectorAll(".opt").forEach(function(x){x.disabled=true});setFb(t.erklaerung?md(t.erklaerung):"Richtig!",true);solved(it,ST.first[it.id]!==false)}
    else{b.classList.add("bad");b.disabled=true;ST.first[it.id]=false;setFb("Nicht ganz. Überlege noch einmal und wähle eine andere Antwort.",false)}
  };
  CUR.solve=function(){wrap.querySelector('.opt[data-i="'+t.richtig+'"]').click()};
};
setup.lueckentext=function(it,t){
  var ans={},gaps=[].slice.call(stage.querySelectorAll(".gap")),n=CUR.sol.length,used={};
  function upd(){
    gaps.forEach(function(g){var w=ans[g.dataset.g];g.textContent=w!==undefined?w:" ";g.classList.remove("ok","bad")});
    var u={};Object.keys(ans).forEach(function(k){u[ans[k].b]=1});
    stage.querySelectorAll(".wd").forEach(function(x){x.disabled=!!u[x.dataset.b]});
    var all=true;for(var i=0;i<n;i++)if(ans[i]===undefined)all=false;$("chk").disabled=!all||ST.answered[it.id];
  }
  var al={};
  var mapW={};
  $("bank").onclick=function(e){var b=e.target.closest(".wd");if(!b||b.disabled)return;var f=-1;for(var i=0;i<n;i++)if(al[i]===undefined){f=i;break}if(f<0)return;al[f]={w:b.dataset.w,b:b.dataset.b};ans[f]=b.dataset.w;ans[f]=b.dataset.w;a2();};
  function a2(){var shown={};Object.keys(al).forEach(function(k){shown[k]=al[k].w});gaps.forEach(function(g){var v=al[g.dataset.g];g.textContent=v?v.w:" ";g.classList.remove("ok","bad")});var usedB={};Object.keys(al).forEach(function(k){usedB[al[k].b]=1});stage.querySelectorAll(".wd").forEach(function(x){x.disabled=!!usedB[x.dataset.b]||!!ST.answered[it.id]});var all=true;for(var i=0;i<n;i++)if(!al[i])all=false;$("chk").disabled=!all||!!ST.answered[it.id]}
  $("gt").onclick=function(e){var g=e.target.closest(".gap");if(!g||ST.answered[it.id])return;delete al[g.dataset.g];delete ans[g.dataset.g];$("fb").className="fb none";a2()};
  $("chk").onclick=function(){
    var res=[];for(var i=0;i<n;i++)res.push(String(al[i].w).trim().toLowerCase()===String(CUR.sol[i]).trim().toLowerCase());
    var ok=res.every(Boolean);gaps.forEach(function(g,i){g.classList.add(res[i]?"ok":"bad")});
    if(ok){setFb(t.erklaerung?md(t.erklaerung):"Richtig!",true);$("chk").disabled=true;stage.querySelectorAll(".wd").forEach(function(x){x.disabled=true});solved(it,ST.first[it.id]!==false)}
    else{fail(it);setFb("Noch nicht ganz. Tippe auf eine rot markierte Lücke, um das Wort zu entfernen, und versuche es noch einmal.",false)}
  };
  $("giveup").onclick=function(){
    var bw=[].slice.call(stage.querySelectorAll(".wd"));al={};var taken={};
    CUR.sol.forEach(function(w,i){var b=bw.filter(function(x){return x.dataset.w===w&&!taken[x.dataset.b]})[0];taken[b.dataset.b]=1;al[i]={w:w,b:b.dataset.b}});
    a2();gaps.forEach(function(g){g.classList.add("ok")});ST.first[it.id]=false;setFb((t.erklaerung?md(t.erklaerung):"Die richtige Lösung ist eingetragen."),true);$("chk").disabled=true;stage.querySelectorAll(".wd").forEach(function(x){x.disabled=true});solved(it,false);
  };
  CUR.solve=function(){var bw=[].slice.call(stage.querySelectorAll(".wd")),taken={};al={};CUR.sol.forEach(function(w,i){var b=bw.filter(function(x){return x.dataset.w===w&&!taken[x.dataset.b]})[0];taken[b.dataset.b]=1;al[i]={w:w,b:b.dataset.b}});a2();$("chk").click()};
  a2();
};
setup.reihenfolge=function(it,t){
  var picks=[];var cards=CUR.cards,n=cards.length;
  function render(){
    $("cards").innerHTML=cards.map(function(c,i){return'<button class="ocard" data-i="'+i+'"'+(picks.indexOf(i)>=0?" disabled":"")+'>'+md(c.t)+'</button>'}).join("");
    var h="";for(var p=0;p<n;p++){var i=picks[p];h+=i===undefined?'<div class="slot"><span class="sn">'+(p+1)+'</span></div>':'<div class="slot f" data-p="'+p+'"><span class="sn">'+(p+1)+'</span><span>'+md(cards[i].t)+'</span></div>'}
    $("slots").innerHTML=h;$("chk").disabled=picks.length<n||!!ST.answered[it.id];fit();
  }
  $("cards").onclick=function(e){var b=e.target.closest(".ocard");if(!b||b.disabled||ST.answered[it.id])return;picks.push(+b.dataset.i);render()};
  $("slots").onclick=function(e){var s=e.target.closest(".slot.f");if(!s||ST.answered[it.id])return;picks.splice(+s.dataset.p,1);$("fb").className="fb none";render()};
  function mark(){var ok=true;[].slice.call($("slots").children).forEach(function(s,p){var good=cards[picks[p]].i===p;if(!good)ok=false;s.classList.add(good?"ok":"bad")});return ok}
  $("chk").onclick=function(){var ok=mark();if(ok){setFb("Richtig! Die Reihenfolge stimmt.",true);$("chk").disabled=true;solved(it,ST.first[it.id]!==false)}else{fail(it);setFb("Nicht ganz. Entferne falsche (rote) Karten durch Antippen und versuche es noch einmal.",false)}};
  $("giveup").onclick=function(){picks=[];for(var p=0;p<n;p++)picks.push(cards.findIndex(function(c){return c.i===p}));render();mark();ST.first[it.id]=false;setFb("Die richtige Reihenfolge ist eingetragen.",true);$("chk").disabled=true;solved(it,false)};
  CUR.solve=function(){picks=[];for(var p=0;p<n;p++)picks.push(cards.findIndex(function(c){return c.i===p}));render();$("chk").click()};
  render();
};
setup.zuordnung=function(it,t){
  var asg={},sel=0,rows=[].slice.call(stage.querySelectorAll(".mrow .s")),n=t.paare.length;
  function upd(){
    rows.forEach(function(r,i){var v=asg[i];r.textContent=v!==undefined?v:"";r.classList.remove("ok","bad");r.classList.toggle("f",v!==undefined);r.classList.toggle("sel",i===sel&&v===undefined)});
    var all=true;for(var i=0;i<n;i++)if(asg[i]===undefined)all=false;$("chk").disabled=!all||!!ST.answered[it.id];
  }
  function firstFree(){for(var i=0;i<n;i++)if(asg[i]===undefined)return i;return-1}
  stage.querySelector("#rows").onclick=function(e){var s=e.target.closest(".s");if(!s||ST.answered[it.id])return;var i=+s.dataset.r;if(asg[i]!==undefined)delete asg[i];sel=i;$("fb").className="fb none";upd()};
  $("bank").onclick=function(e){var b=e.target.closest(".wd");if(!b||ST.answered[it.id])return;var i=asg[sel]===undefined?sel:firstFree();if(i<0)return;asg[i]=b.dataset.w;var f=firstFree();sel=f<0?sel:f;upd()};
  function mark(){var ok=true;rows.forEach(function(r,i){var g=asg[i]===t.paare[i][1];if(!g)ok=false;r.classList.add(g?"ok":"bad")});return ok}
  $("chk").onclick=function(){var ok=mark();if(ok){setFb(t.erklaerung?md(t.erklaerung):"Richtig zugeordnet!",true);$("chk").disabled=true;solved(it,ST.first[it.id]!==false)}else{fail(it);setFb("Noch nicht ganz. Tippe auf eine rot markierte Zeile, um sie zu ändern.",false)}};
  $("giveup").onclick=function(){t.paare.forEach(function(p,i){asg[i]=p[1]});upd();mark();ST.first[it.id]=false;setFb("Die richtige Zuordnung ist eingetragen."+(t.erklaerung?" "+md(t.erklaerung):""),true);$("chk").disabled=true;solved(it,false)};
  CUR.solve=function(){t.paare.forEach(function(p,i){asg[i]=p[1]});upd();$("chk").click()};
  upd();
};
setup.sortieren=function(it,t){
  var q=CUR.queue.slice(),mist=0,idx=0;
  function nextCard(){
    if(idx>=q.length){$("sc").textContent="Alles zugeordnet!";$("sc").classList.add("done");setFb("Alle Begriffe sind richtig einsortiert."+(t.erklaerung?" "+md(t.erklaerung):""),true);stage.querySelectorAll(".catb").forEach(function(b){b.disabled=true});solved(it,mist===0&&ST.first[it.id]!==false);return}
    $("sc").innerHTML=md(q[idx].t);
  }
  $("cats").onclick=function(e){
    var b=e.target.closest(".catb");if(!b||b.disabled||idx>=q.length)return;
    var c=+b.dataset.c;
    if(q[idx].c===c){var d=document.createElement("div");d.innerHTML=md(q[idx].t);$("pl"+c).appendChild(d);idx++;$("fb").className="fb none";nextCard();fit()}
    else{mist++;ST.first[it.id]=false;var s=$("sc");s.classList.remove("shake");void s.offsetWidth;s.classList.add("shake");setFb("Das passt nicht in diese Kategorie. Überlege noch einmal.",false)}
  };
  CUR.solve=function(){while(idx<q.length){stage.querySelector('.catb[data-c="'+q[idx].c+'"]').click()}};
  nextCard();
};
setup.kprim=function(it,t){
  var sel={},rows=[].slice.call(stage.querySelectorAll(".krow")),n=t.aussagen.length;
  function upd(){rows.forEach(function(r,i){[].slice.call(r.querySelectorAll(".tf button")).forEach(function(b){b.classList.toggle("sel",sel[i]!==undefined&&+b.dataset.v===sel[i])})});var all=true;for(var i=0;i<n;i++)if(sel[i]===undefined)all=false;$("chk").disabled=!all||!!ST.answered[it.id]}
  $("kp").onclick=function(e){var b=e.target.closest(".tf button");if(!b||ST.answered[it.id])return;var r=b.closest(".krow");sel[+r.dataset.r]=+b.dataset.v;r.classList.remove("ok","bad");upd()};
  function mark(){var ok=true;rows.forEach(function(r,i){var g=sel[i]===(t.aussagen[i].richtig?1:0);if(!g)ok=false;r.classList.add(g?"ok":"bad");var ex=r.querySelector(".ex");if(!ex&&t.aussagen[i].erklaerung){ex=document.createElement("div");ex.className="ex";ex.innerHTML=md(t.aussagen[i].erklaerung);r.style.flexWrap="wrap";r.appendChild(ex)}});fit();return ok}
  $("chk").onclick=function(){var ok=mark();if(ok){setFb(t.erklaerung?md(t.erklaerung):"Alle Aussagen richtig beurteilt!",true);$("chk").disabled=true;solved(it,ST.first[it.id]!==false)}else{fail(it);setFb("Mindestens eine Aussage ist noch falsch (rot). Ändere sie und prüfe erneut.",false)}};
  $("giveup").onclick=function(){t.aussagen.forEach(function(a,i){sel[i]=a.richtig?1:0});upd();mark();ST.first[it.id]=false;setFb("Die richtige Lösung ist eingetragen.",true);$("chk").disabled=true;solved(it,false)};
  CUR.solve=function(){t.aussagen.forEach(function(a,i){sel[i]=a.richtig?1:0});upd();$("chk").click()};
  upd();
};
setup.frei=function(it,t){
  $("show").onclick=function(){
    this.style.display="none";var m=$("mu");m.style.display="";
    var h='<div class="muster"><b>Musterlösung</b><br>'+mdBlock(t.muster||"")+'</div>';
    if(t.kriterien&&t.kriterien.length)h+='<div class="krit"><b>Vergleiche mit deiner Antwort:</b>'+t.kriterien.map(function(k){return'<label><input type="checkbox"> '+md(typeof k==="string"?k:(k.text||JSON.stringify(k)))+'</label>'}).join("")+'</div>';
    h+='<div><button class="act gr" id="okb">Das passt zu meiner Antwort</button><button class="act sec" id="nob">Das muss ich noch üben</button></div>';
    m.innerHTML=h;fit();
    $("okb").onclick=function(){solved(it,true);$("okb").disabled=true;$("nob").disabled=true};
    $("nob").onclick=function(){solved(it,false);$("okb").disabled=true;$("nob").disabled=true};
  };
  CUR.solve=function(){$("show").click();$("okb").click()};
};

/* ---------- Meldung an die App (Lernstand) ---------- */
var RUNS=0,T0=Date.now(),DONE=false,LASTMSG="",ackTimer=null;
function saveMsg(t){LASTMSG=t;var m=document.getElementById("savemsg");if(m)m.textContent=t}
window.addEventListener("message",function(e){
  if(e.origin!==location.origin||!e.data||e.data.ubGespeichert!==("vid-"+V.id))return;
  if(ackTimer){clearTimeout(ackTimer);ackTimer=null}
  saveMsg("Dein Ergebnis ist gespeichert. Es hilft deiner Lehrkraft einzuschätzen, wo du stehst. Keine Note.");
});
function report(got){
  var qs=items.filter(function(i){return i.t==="q"}),alle=qs.every(function(i){return ST.answered[i.id]});
  if(window.parent===window){saveMsg("Hier wird nichts gespeichert. Die Aufgaben dienen nur der Selbstkontrolle.");return}
  if(!alle){saveMsg("Es wurden nicht alle Aufgaben bearbeitet. Darum wird dieses Ergebnis nicht gespeichert.");return}
  if(DONE){saveMsg(LASTMSG);return}
  DONE=true;RUNS++;
  saveMsg("Dein Ergebnis wird gespeichert …");
  var run=RUNS;
  try{window.parent.postMessage({ubErgebnis:{sid:"vid-"+V.id,punkte:got,max:QT,versuch:run,zuege:qs.reduce(function(a,i){return a+(ST.tries[i.id]||0)},0),sekunden:Math.round((Date.now()-T0)/1000)}},location.origin)}catch(x){}
  ackTimer=setTimeout(function(){ackTimer=null;saveMsg("Dieses Ergebnis wurde nicht gespeichert (zum Beispiel bei Anmeldung als Lehrkraft). Die Aufgaben dienen der Selbstkontrolle.")},4000);
  T0=Date.now();
}

/* ---------- Ergebnis ---------- */
function renderRes(){
  var qs=items.filter(function(i){return i.t==="q"}),got=qs.filter(function(i){return ST.first[i.id]}).length;
  var rows=qs.map(function(i){
    var ok=ST.first[i.id],title=(V.sections[i.sec].titel||"");
    var first=items.indexOf(items.filter(function(x){return x.sec===i.sec})[0]);
    return'<div class="res"><span class="m '+(ok?"y":"n")+'">'+(ok?"✓":"–")+'</span><span>Aufgabe '+i.n+': '+md(title.length>52?title.slice(0,50)+"…":title)+'</span>'+(ok?"":'<button class="again" data-i="'+first+'">Kapitel ansehen</button>')+'</div>';
  }).join("");
  var body='<div class="cols" style="gap:36px"><div style="flex:.8"><div class="score">'+got+' von '+QT+'</div><div style="margin-top:8px;color:#3d4f46">Aufgaben gleich im ersten Versuch gelöst.</div><div class="cd cream" id="savemsg" style="margin-top:18px;font-size:.85em"></div><button class="act gr" id="restart" style="margin-top:16px">Video von vorn</button></div><div style="flex:1.2;max-height:470px;overflow:auto">'+rows+'</div></div>';
  chrome("Ergebnis","Dein Ergebnis",body,false);
  $("restart").onclick=function(){ST.answered={};ST.first={};ST.tries={};DONE=false;LASTMSG="";T0=Date.now();show(0)};
  report(got);
  [].slice.call(stage.querySelectorAll(".again")).forEach(function(b){b.onclick=function(){show(+b.dataset.i)}});
}

/* ---------- Steuerung ---------- */
function ui(){
  var segs=$("prog").children;
  [].forEach.call(segs,function(s,i){var it=items[i],f=0;
    if(i<ST.idx)f=100;else if(i===ST.idx){f=it.t==="p"?(ST.k+1)/it.d.length*100:(it.t==="q"&&ST.answered[it.id]?100:30);if(it.t==="r")f=100}
    s.firstChild.style.width=f+"%"});
  var it=items[ST.idx];
  $("bPlay").textContent=ST.playing?"⏸ Pause":"▶ Weiter spielen";
  $("bPlay").disabled=!it||it.t!=="p";
  $("bPrev").disabled=ST.idx<=0&&ST.k<=0;
  $("bNext").disabled=!it||(it.t==="q"&&!ST.answered[it.id])||it.t==="r";
  var ch=$("chapsel");if(it)ch.value=it.t==="r"?"res":String(it.sec);
  schedule();
}
function buildCtrl(){
  var p=$("prog");p.innerHTML="";
  items.forEach(function(it,i){
    var s=document.createElement("div");s.className="seg"+(it.t==="q"?" qz":"");
    s.style.flex=it.t==="p"?it.d.reduce(function(a,b){return a+b},0):(it.t==="q"?9:6);
    s.innerHTML='<div class="fill"></div>';s.title=it.t==="q"?"Aufgabe "+it.n:(it.t==="r"?"Ergebnis":V.sections[it.sec].titel);
    s.onclick=function(){show(i)};p.appendChild(s);
  });
  var sel=$("chapsel");sel.innerHTML="";
  V.sections.forEach(function(sec,si){
    if(!items.some(function(x){return x.sec===si}))return;
    var o=document.createElement("option");o.value=si;o.textContent=(sec.titel||"Kapitel").replace(/\*\*/g,"");sel.appendChild(o);
  });
  var o=document.createElement("option");o.value="res";o.textContent="Ergebnis";sel.appendChild(o);
  sel.onchange=function(){
    if(sel.value==="res"){show(items.length-1);return}
    var i=items.findIndex(function(x){return x.sec===+sel.value});show(i);
  };
}
function fitStage(){stage.style.transform="scale("+(frame.clientWidth/1280)+")"}

function init(video){
  V=video;stage=$("stage");frame=$("frame");
  document.title="Lernvideo: "+(V.titel||"");
  new ResizeObserver(fitStage).observe(frame);fitStage();
  meas=document.createElement("div");
  meas.style.cssText="position:absolute;left:-5000px;top:0;width:1168px;font-size:22px;line-height:1.38;visibility:hidden";
  meas.className="body";meas.style.height="auto";meas.style.overflow="visible";document.body.appendChild(meas);
  var go=function(){
    build();buildCtrl();
    $("st1").textContent="Lernvideo · "+(V.lb?"Lernbereich "+V.lb:"");
    $("st2").innerHTML=md(V.titel||"");
    $("st3").textContent="ca. "+totalMin()+" Minuten · "+QT+" Aufgaben · Pause, Tempo und Kapitelwahl jederzeit möglich";
    var first=items[0];ST.idx=0;
    $("startbtn").onclick=function(){$("startov").style.display="none";ST.playing=true;show(0)};
    window.__vt={V:V,items:items,ST:ST,show:show,next:next,solve:function(){if(CUR.solve)CUR.solve()},cur:function(){return CUR},QT:QT};
    $("bPlay").onclick=function(){ST.playing=!ST.playing;if(ST.playing)schedule();else clearTimer();ui()};
    $("bNext").onclick=function(){next()};$("bPrev").onclick=function(){prev()};
    $("speed").onchange=function(){schedule()};
    document.addEventListener("keydown",function(e){
      if($("startov").style.display!=="none")return;
      if(e.target&&e.target.closest&&e.target.closest("select,input,textarea,button")&&e.code==="Space")return;
      if(e.code==="Space"){e.preventDefault();if(!$("bPlay").disabled)$("bPlay").click();else if(!$("bNext").disabled)next()}
      else if(e.code==="ArrowRight"&&!$("bNext").disabled)next();
      else if(e.code==="ArrowLeft"&&!$("bPrev").disabled)prev();
    });
    /* Vorschau hinter dem Start-Overlay */
    show(0);clearTimer();stage.querySelectorAll(".u").forEach(function(e){e.classList.add("h")});ST.playing=false;ui();
    window.__vtReady=true;
  };
  (document.fonts&&document.fonts.ready?document.fonts.ready:Promise.resolve()).then(function(){
    // Messung braucht geladene Schrift
    Promise.all([400,600,700,800].map(function(w){return document.fonts.load(w+" 22px InterV")})).catch(function(){}).then(go);
  });
}
window.VideoPlayer={init:init};
})();
