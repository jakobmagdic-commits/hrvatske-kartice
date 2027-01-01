/* B2-Kurs – gemeinsames Modul für Hrvatski und Ivrit.
   Einbau: KURS_UI.mount(container, {lang:"hr"|"he", data:KURS, state:obj, save:fn, back:fn, speak:fn|null})
   state wird vom Modul befüllt und von der App gespeichert/synchronisiert. */
(function(){
"use strict";
const LV=["A2","B1","B2"];
let C=null,O=null,D=null,ST=null,V={v:"home"};
const $=s=>C.querySelector(s);
const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const today=()=>{const d=new Date();return Math.floor((d.getTime()-d.getTimezoneOffset()*60000)/864e5);};
const HE=()=>O.lang==="he";
const fem=()=>!!(O.fem&&O.fem());
const nik=()=>ST.nik!==0;            // Vokalzeichen zeigen (nur Hebräisch)
const save=()=>{try{O.save&&O.save();}catch(e){}};
/* ---------- Text-Helfer ---------- */
const NIKUD=/[֑-ׇ]/g;
function heTxt(o,base){ // wählt passende Variante eines hebräischen Textes
  const f=fem();const k=base||"t";
  const withN=(f&&o[k+"f"])||o[k];const without=(f&&o[(k==="t"?"tp":k+"p")+"f"])||o[k==="t"?"tp":k+"p"]||(withN||"").replace(NIKUD,"");
  return nik()?withN:without;}
function show(s){return HE()?`<span class="kx-he" dir="rtl">${esc(s)}</span>`:esc(s);}
function lines(t){ // Erklärtext: Zeilen mit " | " werden Tabellen
  const out=[];let tb=[];
  const flush=()=>{if(tb.length){out.push(`<table class="kx-tb">${tb.map(r=>`<tr>${r.split(" | ").map(c=>`<td>${esc(c)}</td>`).join("")}</tr>`).join("")}</table>`);tb=[];}};
  String(t||"").split("\n").forEach(l=>{if(l.includes(" | "))tb.push(l);else{flush();if(l.trim())out.push(`<p>${esc(l)}</p>`);}});flush();return out.join("");}
/* ---------- Prüfen ---------- */
const HR_MAP={"č":"c","ć":"c","š":"s","ž":"z","đ":"dj","dž":"dz"};
function norm(s){s=String(s||"").toLowerCase().replace(NIKUD,"").replace(/[.,!?;:„“"”'’«»()\[\]–—\-…¿¡־׳״]/g," ").replace(/\s+/g," ").trim();
  if(HE())s=s.replace(/ך/g,"כ").replace(/ם/g,"מ").replace(/ן/g,"נ").replace(/ף/g,"פ").replace(/ץ/g,"צ").replace(/יי/g,"י").replace(/וו/g,"ו");return s;}
const plain=s=>norm(s).replace(/dž|[čćšžđ]/g,m=>HR_MAP[m]);
function lev(a,b){if(a===b)return 0;const m=a.length,n=b.length;if(!m||!n)return m||n;let p=Array(n+1).fill(0).map((_,i)=>i);for(let i=1;i<=m;i++){let c=[i];for(let j=1;j<=n;j++)c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));p=c;}return p[n];}
/* ergibt {ok:2 richtig |1 fast |0 falsch, best:Lösung, why} */
function check(input,answers){
  const x=norm(input);if(!x)return{ok:0,best:answers[0]};
  let best=answers[0],bd=1e9;
  for(const a of answers){const y=norm(a);if(x===y)return{ok:2,best:a};
    if(!HE()&&plain(x)===plain(a))return{ok:1,best:a,why:"Achte auf die Zeichen č ć š ž đ."};
    if(HE()&&x.replace(/[וי]/g,"")===y.replace(/[וי]/g,""))return{ok:1,best:a,why:"Fast: Achte auf die volle Schreibweise mit ו und י."};
    const d=lev(x,y);if(d<bd){bd=d;best=a;}}
  const L0=norm(best).length;const lim=L0<6?0:Math.max(1,Math.floor(L0/12));
  if(bd<=lim)return{ok:1,best,why:"Fast: ein kleiner Tippfehler."};
  return{ok:0,best};}
function checkFree(input,turn){ // Gespräch: Stichwörter oder Nähe zu einer Musterantwort
  const x=norm(input);if(x.split(" ").length<2&&(turn.a[0]||"").split(" ").length>2)return{ok:0};
  const r=check(input,turn.a);if(r.ok)return r;
  const keys=(turn.keys||[]).map(k=>String(k).split("|").map(norm).filter(Boolean)).filter(k=>k.length);
  const xv=x.replace(/[וי]/g,"");const hit=keys.filter(alts=>alts.some(k=>x.includes(k)||(!HE()&&plain(x).includes(plain(k)))||(HE()&&k.replace(/[וי]/g,"").length>1&&xv.includes(k.replace(/[וי]/g,"")))));
  if(keys.length&&hit.length===keys.length)return{ok:2,best:turn.a[0],free:1};
  if(keys.length&&hit.length>=Math.ceil(keys.length/2))return{ok:1,best:turn.a[0],why:"Verständlich, aber es fehlt etwas Wichtiges."};
  return{ok:0,best:turn.a[0]};}
/* ---------- Hebräische Bildschirmtastatur ---------- */
const KB="ק ר א ט ו ן ם פ|ש ד ג כ ע י ח ל ך ף|ז ס ב ה נ מ צ ת ץ";
function kbHTML(){return HE()?`<div class="kx-kb">${KB.split("|").map(r=>`<div>${r.split(" ").map(k=>`<button type="button" data-k="${k}">${k}</button>`).join("")}</div>`).join("")}<div><button type="button" data-k=" " class="kx-sp">Leerzeichen</button><button type="button" data-k="⌫">⌫</button></div></div>`:"";}
function bindKb(inp){C.querySelectorAll(".kx-kb button").forEach(b=>b.onclick=()=>{const k=b.dataset.k;if(k==="⌫")inp.value=inp.value.slice(0,-1);else inp.value+=k;inp.focus();});}
/* ---------- Fortschritt ---------- */
function st(){ST.g=ST.g||{};ST.t=ST.t||{};ST.d=ST.d||{};ST.l=ST.l||{};ST.s=ST.s||{};ST.tests=ST.tests||[];ST.u=ST.u||{};return ST;}
const lvOk=it=>!ST.lv||LV.indexOf(it.lv)<=LV.indexOf(ST.lv);
function prog(){const g=D.gram||[],t=D.trans||[],d=D.dlg||[],l=D.read||[],s=D.write||[];
  return{gram:[g.filter(x=>(ST.g[x.id]||{}).done).length,g.length],trans:[t.filter(x=>(ST.t[x.id]||[0])[0]>=4).length,t.length],
    dlg:[d.filter(x=>(ST.d[x.id]||0)>=70).length,d.length],read:[l.filter(x=>(ST.l[x.id]||0)>=70).length,l.length],write:[s.filter(x=>(ST.s[x.id]||{}).done).length,s.length],slang:[(D.slang||[]).filter(x=>ST.u[x.id]).length,(D.slang||[]).length]};}
const bar=(a,b)=>`<div class="kx-bar"><i style="width:${b?Math.round(a/b*100):0}%"></i></div><small>${a} von ${b}</small>`;
/* ---------- Ansichten ---------- */
const SEC=[["gram","Grammatik","Formen selbst bilden"],["trans","Übersetzen","ganze Sätze selbst schreiben"],["dlg","Gespräche","selbst antworten wie im echten Gespräch"],["read","Lesen","Texte von 150 bis 750 Wörtern"],["write","Schreiben","E-Mails, Meinungen, Berichte"],["slang","Umgangssprache","so reden die Leute wirklich"],["zeit","Zeitsprung: heute","Gespräche und Texte im heutigen Israel"],["listen","Hören","echte Stimmen"],["test","B2-Test","wo stehst du?"]];
const R={};
const allD=()=>(D.dlg||[]).concat(D.zdlg||[]);const allR=()=>(D.read||[]).concat(D.zread||[]);
R.home=()=>{const p=prog();const due=transDue().length;
  return `<div class="kx-top"><button class="kx-back" data-xg="__back">‹ Zurück</button><b>B2-Kurs</b>${HE()?`<label class="kx-tg"><input type="checkbox" id="kxNik" ${nik()?"checked":""}> Vokalzeichen</label>`:""}</div>
  <p class="kx-lead">Hier übst du, was für B2 nötig ist: Grammatik anwenden, selbst schreiben, Gespräche führen, Texte lesen. Die Vokabeln lernst du weiter wie gewohnt.</p>
  <div class="kx-today"><b>Heute:</b> ${todayPlan()}</div>
  <div class="kx-grid">${SEC.filter(s=>(s[0]!=="listen"||(D.listen&&D.listen.length))&&(s[0]!=="slang"||(D.slang&&D.slang.length))&&(s[0]!=="zeit"||((D.zdlg||[]).length+(D.zread||[]).length))).map(([k,t,d])=>`<button class="kx-sec" data-xg="${k}"><b>${t}</b><span>${d}</span>${p[k]?bar(...p[k]):k==="trans"&&due?`<small>${due} fällig</small>`:""}</button>`).join("")}</div>`;};
function todayPlan(){const g=(D.gram||[]).find(x=>!(ST.g[x.id]||{}).done);const due=transDue().length;const parts=[];
  if(g)parts.push(`Grammatik „${esc(g.title)}“`);parts.push(`${Math.min(due,20)} Sätze übersetzen`);
  const d=allD().find(x=>!ST.d[x.id]&&lvOk(x));if(d)parts.push(`Gespräch „${esc(d.title)}“`);return parts.join(" · ");}
const lvSel=()=>`<div class="kx-lv">${["A2","B1","B2"].map(l=>`<span class="kx-pill">${l}</span>`).join("")}</div>`;
function list(key,title,items,state,doneFn,sub){return `<div class="kx-top"><button class="kx-back" data-xg="home">‹ Kurs</button><b>${title}</b></div>${sub||""}
  ${LV.map(l=>{const its=items.filter(x=>x.lv===l);if(!its.length)return"";return `<h3 class="kx-h">${l}</h3>${its.map(x=>{const dn=doneFn(x);return `<button class="kx-row ${dn?"done":""}" data-xo="${key}" data-id="${esc(x.id)}"><span>${dn?"✓":"○"}</span><span>${esc(x.title||x.task||"")}${x.genre?` <small>· ${esc(x.genre)}</small>`:""}</span></button>`}).join("")}`}).join("")}`;}
/* Grammatik */
R.gram=()=>list("gramL","Grammatik",D.gram||[],ST.g,x=>(ST.g[x.id]||{}).done);
R.gramL=()=>{const L=(D.gram||[]).find(x=>x.id===V.id);if(!L)return R.home();
  return `<div class="kx-top"><button class="kx-back" data-xg="gram">‹ Grammatik</button><b>${esc(L.title)}</b><span class="kx-pill">${L.lv}</span></div>
  <div class="kx-card">${lines(L.expl)}</div>${(L.ex||[]).length?`<div class="kx-card">${L.ex.map(e=>`<div class="kx-ex">${show(HE()?heTxt(e):e.t)}${HE()&&e.tr?`<small>${esc(e.tr)}</small>`:""}<div>${esc(e.de)}</div></div>`).join("")}</div>`:""}
  <button class="kx-btn" data-xa="drill">Üben (${L.items.length} Aufgaben)</button>${(ST.g[L.id]||{}).best!=null?`<p class="kx-note">Bestes Ergebnis: ${ST.g[L.id].best} %</p>`:""}`;};
function drillStart(kind,items,back){V={v:"drill",kind,items:items.slice(),i:0,right:0,wrong:[],back,res:null,id:V.id};}
R.drill=()=>{const it=V.items[V.i];if(!it)return drillEnd();
  const q=HE()?(nik()?it.q:(it.qp||String(it.q).replace(NIKUD,""))):it.q;const r=V.res;
  return `<div class="kx-top"><button class="kx-back" data-xg="${V.back}">‹ Abbrechen</button><span class="kx-note">${V.i+1} / ${V.items.length}</span></div><div class="kx-bar"><i style="width:${V.i/V.items.length*100}%"></i></div>
  <div class="kx-card kx-q">${show(q)}${it.hint&&!r?`<div class="kx-note">Tipp: ${esc(it.hint)}</div>`:""}</div>
  ${r?fb(r,it.de,HE()&&it.an?it.an:null):`<input id="kxIn" class="kx-in" ${HE()?'dir="rtl" lang="he"':'lang="hr"'} autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Antwort eintippen">${kbHTML()}<button class="kx-btn" data-xa="chk">Prüfen</button>`}`;};
function fb(r,de,disp){const cls=["no","almost","ok"][r.ok];const lab=["Nicht ganz.","Fast richtig.","Richtig!"][r.ok];
  return `<div class="kx-fb ${cls}"><b>${lab}</b>${r.why?` ${esc(r.why)}`:""}<div>Lösung: ${show(disp||r.best)}</div>${de?`<div class="kx-note">${esc(de)}</div>`:""}${r.your?`<div class="kx-note">Du: ${show(r.your)}</div>`:""}</div><button class="kx-btn" data-xa="next" id="kxNext">Weiter</button>${r.ok===0&&r.your&&V.kind==="trans"?`<button class="kx-btn sec" data-xa="iwr">Meine Lösung war auch richtig (anders formuliert)</button>`:""}`;}
function drillEnd(){const n=V.items.length,p=Math.round(V.right/n*100);
  if(V.kind==="gram"){const g=ST.g[V.id]=ST.g[V.id]||{};g.best=Math.max(g.best||0,p);if(p>=80)g.done=1;save();}
  return `<h2 class="kx-h2">${p>=80?"Geschafft":"Noch einmal üben"}</h2><div class="kx-card"><p>${V.right} von ${n} richtig (${p} %).</p>${p<80&&V.kind==="gram"?"<p>Ab 80 % gilt die Lektion als gelernt.</p>":""}</div>
  ${V.wrong.length?`<button class="kx-btn" data-xa="redo">Die ${V.wrong.length} falschen wiederholen</button>`:""}<button class="kx-btn sec" data-xg="${V.back}">Weiter</button>`;}
/* Übersetzen (mit Wiederholung) */
const IV=[0,1,3,7,16,35,80];
function transDue(){const t=today();return (D.trans||[]).filter(x=>{const s=ST.t[x.id];return s&&s[1]<=t;});}
function transNew(n){return (D.trans||[]).filter(x=>!ST.t[x.id]&&lvOk(x)).slice(0,n);}
R.trans=()=>{const due=transDue().length,p=prog().trans;
  return `<div class="kx-top"><button class="kx-back" data-xg="home">‹ Kurs</button><b>Übersetzen</b></div>
  <p class="kx-lead">Du schreibst ganze Sätze selbst. Mehrere richtige Lösungen werden erkannt. Sätze, die du kannst, kommen in immer größeren Abständen wieder.</p>
  <div class="kx-card">${bar(...p)}<p>${due} Sätze fällig · ${Object.keys(ST.t).length} begonnen</p></div>
  ${due?`<button class="kx-btn" data-xa="tdue">Fällige üben (${Math.min(due,20)})</button>`:""}<button class="kx-btn ${due?"sec":""}" data-xa="tnew">10 neue Sätze</button>
  <p class="kx-note">Stufe wählen: ${["A2","B1","B2",""].map(l=>`<button class="kx-pill ${ST.lv===l||(!l&&!ST.lv)?"on":""}" data-lv="${l}">${l||"alle"}</button>`).join(" ")}</p>`;};
function transItems(list){return list.map(x=>({id:x.id,q:x.de,a:fem()&&x.af?x.af:x.a,an:fem()&&x.anf?x.anf:x.an,de:"",isT:1,lv:x.lv}));}
/* Gespräche */
R.dlg=()=>list("dlgP","Gespräche",D.dlg||[],ST.d,x=>(ST.d[x.id]||0)>=70,`<p class="kx-lead">Du antwortest selbst, wie im echten Gespräch. Es zählt, dass deine Antwort passt und verständlich ist, nicht ein bestimmter Wortlaut.</p>`);
R.dlgP=()=>{const G=allD().find(x=>x.id===V.id);if(!G)return R.home();V.i=V.i||0;V.pts=V.pts||0;V.me=V.me||0;V.log=V.log||[];
  const ts=G.turns;let h=`<div class="kx-top"><button class="kx-back" data-xg="${(D.zdlg||[]).some(x=>x.id===G.id)?"zeit":"dlg"}">‹ Zurück</button><b>${esc(G.title)}</b><span class="kx-pill">${G.lv}</span></div><p class="kx-note">${esc(G.setting||"")}</p><div class="kx-log">${V.log.join("")}`;
  while(V.i<ts.length&&!ts[V.i].me){const t=ts[V.i];const s=HE()?heTxt(t):t.t;V.log.push(`<div class="kx-npc"><small>${esc(t.who||"")}</small>${show(s)}${O.speak?`<button class="kx-say" data-say="${esc(HE()?(t.tp||s):s)}">▶</button>`:""}${HE()&&t.tr?`<small>${esc(fem()&&t.trf?t.trf:t.tr)}</small>`:""}<details><summary>Deutsch</summary>${esc(t.de)}</details></div>`);h+=V.log[V.log.length-1];V.i++;}
  if(V.i>=ts.length){const p=V.me?Math.round(V.pts/(V.me*2)*100):100;ST.d[G.id]=Math.max(ST.d[G.id]||0,p);save();return h+`</div><div class="kx-card"><b>Gespräch beendet.</b> ${p} %</div><button class="kx-btn" data-xg="dlg">Weiter</button>`;}
  const t=ts[V.i];const r=V.res;
  return h+`</div><div class="kx-me"><small>Du willst sagen:</small> ${esc(fem()&&t.def?t.def:t.de)}</div>${r?`<div class="kx-fb ${["no","almost","ok"][r.ok]}"><b>${["Das passt noch nicht.","Verständlich.","Gut gesagt!"][r.ok]}</b>${r.why?` ${esc(r.why)}`:""}<div class="kx-note">So könnte man es sagen:</div>${(fem()&&t.af?t.af:t.a).slice(0,3).map(a=>`<div>${show(a)}</div>`).join("")}</div><button class="kx-btn" data-xa="dnext" id="kxNext">Weiter</button>`:`<textarea id="kxIn" class="kx-in" rows="2" ${HE()?'dir="rtl" lang="he"':'lang="hr"'} spellcheck="false" placeholder="Deine Antwort"></textarea>${kbHTML()}<button class="kx-btn" data-xa="dchk">Antworten</button><button class="kx-btn sec" data-xa="dskip">Ich weiß es nicht – Lösung zeigen</button>`}`;};
/* Lesen */
R.read=()=>list("readT","Lesen",D.read||[],ST.l,x=>(ST.l[x.id]||0)>=70);
R.readT=()=>{const T=allR().find(x=>x.id===V.id);if(!T)return R.home();
  let tx=HE()&&nik()&&T.textn?T.textn:T.text;let html=esc(tx);
  if(HE()&&tx===T.textn){const gk=x=>norm(x).replace(/[וי]/g,"");const gm={};(T.gl||[]).forEach((g,i)=>{const k=gk(g.w);if(k&&!k.includes(" ")&&gm[k]==null)gm[k]=i;});
    html=String(tx).split(/(\s+)/).map(tok=>{const k=gk(tok);return gm[k]!=null?`<span class="kx-gl" data-gl="${gm[k]}">${esc(tok)}</span>`:esc(tok);}).join("");}
  else (T.gl||[]).forEach((g,i)=>{const w=esc(g.w);if(!w)return;const re=new RegExp(w.replace(/[.*+?^${}()|[\]\\]/g,"\\$&"));html=html.replace(re,`<span class="kx-gl" data-gl="${i}">${w}</span>`);});
  html=html.split(/\n\n+/).map(p=>`<p>${p}</p>`).join("");
  return `<div class="kx-top"><button class="kx-back" data-xg="${(D.zread||[]).some(x=>x.id===T.id)?"zeit":"read"}">‹ Zurück</button><b>${esc(T.title)}</b><span class="kx-pill">${T.lv}</span></div>
  <div class="kx-card kx-text" ${HE()?'dir="rtl"':""}>${html}</div><div id="kxGl" class="kx-note">Unterstrichene Wörter antippen für die Bedeutung.</div>${(T.gl||[]).length?`<details class="kx-card"><summary>Wörter zum Text (${T.gl.length})</summary>${T.gl.map(g=>`<div class="kx-ex">${show(g.w)} = ${esc(g.de)}</div>`).join("")}</details>`:""}
  <button class="kx-btn" data-xa="rq">Fragen zum Text (${T.qs.length})</button>`;};
R.readQ=()=>{const T=allR().concat(D.listen||[]).find(x=>x.id===V.id);const LV=(D.listen||[]).some(x=>x.id===V.id);const q=T.qs[V.qi];
  if(!q){const p=Math.round(V.right/T.qs.length*100);ST.l[T.id]=Math.max(ST.l[T.id]||0,p);save();return `<h2 class="kx-h2">${V.right} von ${T.qs.length} richtig</h2><button class="kx-btn" data-xg="${LV?"listen":"read"}">Weiter</button><button class="kx-btn sec" data-xo="${LV?"listenV":"readT"}" data-id="${esc(T.id)}">${LV?"Noch einmal anschauen":"Text noch einmal lesen"}</button>`;}
  return `<div class="kx-top"><button class="kx-back" data-xo="${LV?"listenV":"readT"}" data-id="${esc(T.id)}">‹ ${LV?"Video":"Text"}</button><span class="kx-note">Frage ${V.qi+1} / ${T.qs.length}</span></div><div class="kx-card"><b>${esc(q.q)}</b></div><div class="kx-opts">${q.a.map((a,i)=>`<button data-xa="rpick" data-i="${i}" ${V.picked!=null?"disabled":""} class="${V.picked!=null?(i===q.c?"ok":i===V.picked?"no":""):""}">${esc(a)}</button>`).join("")}</div>${V.picked!=null?`<button class="kx-btn" data-xa="rnext">Weiter</button>`:""}`;};
/* Schreiben */
R.write=()=>list("writeT","Schreiben",D.write||[],ST.s,x=>(ST.s[x.id]||{}).done,`<p class="kx-lead">Schreib selbst, prüf deinen Text mit der Liste und vergleich ihn dann mit dem Mustertext. Am meisten bringt es, den Text danach mit einer kroatischen bzw. israelischen Freundin oder einem Freund durchzugehen.</p>`);
R.writeT=()=>{const T=(D.write||[]).find(x=>x.id===V.id);const s=ST.s[T.id]=ST.s[T.id]||{};
  return `<div class="kx-top"><button class="kx-back" data-xg="write">‹ Schreiben</button><span class="kx-pill">${T.lv}</span></div><div class="kx-card"><b>${esc(T.task)}</b></div>
  <details class="kx-card"><summary>Nützliche Wendungen</summary>${(T.phr||[]).map(p=>`<div class="kx-ex">${show(HE()?(nik()&&p.tn?p.tn:String(p.t).replace(NIKUD,"")):p.t)} <small>${esc(p.de)}</small></div>`).join("")}</details>
  <textarea id="kxTxt" class="kx-in" rows="9" ${HE()?'dir="rtl" lang="he"':'lang="hr"'}>${esc(s.txt||"")}</textarea>${kbHTML()}<div class="kx-note" id="kxWc"></div>
  <div class="kx-card"><b>Prüf deinen Text:</b>${(T.check||[]).map((c,i)=>`<label class="kx-chk"><input type="checkbox" data-ck="${i}" ${(s.ck||[])[i]?"checked":""}> ${esc(c)}</label>`).join("")}</div>
  <details class="kx-card" id="kxModel"><summary>Mustertext zeigen</summary><div ${HE()?'dir="rtl"':""}>${show(HE()&&nik()&&T.modeln?T.modeln:T.model)}</div></details>
  <button class="kx-btn" data-xa="wdone">Fertig</button>`;};
/* Hören (echte Videos, Fragen dazu) */
R.listen=()=>list("listenV","Hören",D.listen||[],ST.l,x=>(ST.l[x.id]||0)>=70,`<p class="kx-lead">Echte Videos mit Muttersprachlern. Schau oder hör zuerst ohne Untertitel, beantworte die Fragen, dann noch einmal.</p>`);
R.listenV=()=>{const T=(D.listen||[]).find(x=>x.id===V.id);if(!T)return R.home();
  return `<div class="kx-top"><button class="kx-back" data-xg="listen">‹ Hören</button><b>${esc(T.title)}</b><span class="kx-pill">${T.lv}</span></div>
  <div class="kx-vid"><iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(T.yt)}?start=${T.start|0}${T.end?"&end="+(T.end|0):""}&rel=0" title="${esc(T.title)}" allow="encrypted-media; picture-in-picture" allowfullscreen></iframe></div>
  <p class="kx-note">${esc(T.about||"")} Falls das Video nicht startet: <a href="https://www.youtube.com/watch?v=${encodeURIComponent(T.yt)}&t=${T.start|0}s" target="_blank" rel="noopener">auf YouTube öffnen</a>.</p>
  <button class="kx-btn" data-xa="lq">Fragen (${T.qs.length})</button>`;};
/* Zeitsprung (heutiges Israel) */
R.zeit=()=>list("dlgP","Zeitsprung: heute",D.zdlg||[],ST.d,x=>(ST.d[x.id]||0)>=70,`<p class="kx-lead">Rafael und du seid im heutigen Israel gelandet. Hier übst du die modernen Wörter: Café, Bus, Wohnung, Apotheke, Handy. Zuerst Gespräche, darunter Texte.</p>`)+list("readT","",D.zread||[],ST.l,x=>(ST.l[x.id]||0)>=70).replace(/^<div class="kx-top">.*?<\/div>/,"<h2 class=\"kx-h2\">Texte</h2>");
/* Umgangssprache */
const REG={razg:"umgangssprachlich",sleng:"Slang",zagreb:"Zagreb/Norden",dalm:"Dalmatien/Küste",slav:"Slawonien"};
R.slang=()=>{const f=V.f||"";const its=(D.slang||[]).filter(x=>!f||x.reg===f);
  return `<div class="kx-top"><button class="kx-back" data-xg="home">‹ Kurs</button><b>Umgangssprache</b></div><p class="kx-lead">Was man in Kroatien wirklich hört, mit Beispiel. Derbe Ausdrücke sind markiert: verstehen ja, selbst sagen nur unter Freunden.</p>
  <button class="kx-btn" data-xa="squiz">Quiz: 10 Ausdrücke</button>
  <p>${[["","alle"]].concat(Object.entries(REG)).map(([k,t])=>`<button class="kx-pill ${f===k?"on":""}" data-sf="${k}">${t}</button>`).join(" ")}</p>
  ${its.map(x=>`<details class="kx-card"><summary>${ST.u[x.id]?"✓ ":""}<b>${esc(x.t)}</b> · ${esc(x.de)} <small class="kx-note">${esc(REG[x.reg]||"")}</small></summary><p class="kx-note">${esc(x.use||"")}</p>${x.ex?`<div class="kx-ex">${esc(x.ex.t)}<small>${esc(x.ex.de)}</small></div>`:""}</details>`).join("")}`;};
R.squiz=()=>{const q=V.qs[V.qi];if(!q){return `<h2 class="kx-h2">${V.right} von ${V.qs.length} richtig</h2><button class="kx-btn" data-xa="squiz">Noch 10</button><button class="kx-btn sec" data-xg="slang">Zur Liste</button>`;}
  return `<div class="kx-top"><button class="kx-back" data-xg="slang">‹ Liste</button><span class="kx-note">${V.qi+1} / ${V.qs.length}</span></div><div class="kx-card"><b class="kx-q">${esc(q.x.t)}</b>${q.x.ex?`<div class="kx-note">${esc(q.x.ex.t)}</div>`:""}</div><div class="kx-opts">${q.o.map((o,i)=>`<button data-xa="spick" data-i="${i}" ${V.picked!=null?"disabled":""} class="${V.picked!=null?(o===q.x.de?"ok":i===V.picked?"no":""):""}">${esc(o)}</button>`).join("")}</div>${V.picked!=null?`${q.x.ex?`<p class="kx-note">${esc(q.x.ex.de)}</p>`:""}<button class="kx-btn" data-xa="snext">Weiter</button>`:""}`;};
/* B2-Test */
R.test=()=>{const last=ST.tests[ST.tests.length-1];
  return `<div class="kx-top"><button class="kx-back" data-xg="home">‹ Kurs</button><b>B2-Test</b></div>
  <p class="kx-lead">Etwa 15 Minuten: 12 Grammatikformen, 6 Sätze übersetzen, ein Lesetext. Du siehst danach, wo du stehst.</p>
  ${last?`<div class="kx-card">Letzter Test: Grammatik ${last.g} %, Schreiben ${last.t} %, Lesen ${last.r} % → <b>${esc(last.lvl)}</b></div>`:""}
  <button class="kx-btn" data-xa="tstart">Test starten</button>`;};
function testLevel(g,t,r){const m=(g+t+r)/3;return m>=80?"B2 erreicht":m>=65?"gutes B1, auf dem Weg zu B2":m>=45?"B1":m>=25?"A2":"A1–A2";}
/* ---------- Ereignisse ---------- */
function act(a,el){
  if(a==="drill"){const L=D.gram.find(x=>x.id===V.id);drillStart("gram",shuffle(L.items),"gramL");V.id=L.id;}
  else if(a==="chk"){const inp=$("#kxIn");const it=V.items[V.i];const r=check(inp.value,it.a);r.your=inp.value;V.res=r;if(r.ok)V.right++;else V.wrong.push(it);
    if(it.isT){const s=ST.t[it.id]||[0,0];s[0]=r.ok===2?Math.min(6,s[0]+1):r.ok===1?s[0]:Math.max(0,s[0]-2);s[1]=today()+IV[s[0]];ST.t[it.id]=s;save();}}
  else if(a==="next"){V.i++;V.res=null;}
  else if(a==="iwr"){const it=V.items[V.i];V.right++;V.wrong=V.wrong.filter(x=>x!==it);const st0=ST.t[it.id];if(st0){st0[0]=Math.min(6,(st0[0]||0)+1);st0[1]=today()+IV[st0[0]];}save();V.i++;V.res=null;}
  else if(a==="redo"){const w=V.wrong;V.items=w;V.i=0;V.right=0;V.wrong=[];V.res=null;}
  else if(a==="tdue"){drillStart("trans",transItems(shuffle(transDue()).slice(0,20)),"trans");}
  else if(a==="tnew"){const n=transNew(10);if(!n.length)return;n.forEach(x=>ST.t[x.id]=[0,today()]);save();drillStart("trans",transItems(n),"trans");}
  else if(a==="dchk"||a==="dskip"){const G=allD().find(x=>x.id===V.id);const t=G.turns[V.i];const val=a==="dskip"?"":$("#kxIn").value;const tt=Object.assign({},t,{a:fem()&&t.af?t.af:t.a});const r=a==="dskip"?{ok:0}:checkFree(val,tt);V.res=r;V.me++;V.pts+=r.ok;
    V.log.push(`<div class="kx-mine">${val?show(val):"<i>…</i>"}</div>`);}
  else if(a==="dnext"){V.i++;V.res=null;}
  else if(a==="rq"){V={v:"readQ",id:V.id,qi:0,right:0,picked:null};}
  else if(a==="rpick"){const T=allR().concat(D.listen||[]).find(x=>x.id===V.id);V.picked=+el.dataset.i;if(V.picked===T.qs[V.qi].c)V.right++;}
  else if(a==="rnext"){V.qi++;V.picked=null;}
  else if(a==="lq"){V={v:"readQ",id:V.id,qi:0,right:0,picked:null,listen:1};}
  else if(a==="wdone"){const T=D.write.find(x=>x.id===V.id);const s=ST.s[T.id];s.txt=$("#kxTxt").value;s.done=1;save();V={v:"write"};}
  else if(a==="squiz"){const all=D.slang||[];const pick=shuffle(all.filter(x=>!ST.u[x.id]).concat(shuffle(all)).slice(0,40)).slice(0,10);V={v:"squiz",qi:0,right:0,picked:null,qs:pick.map(x=>({x,o:shuffle([x.de].concat(shuffle(all.filter(y=>y.de!==x.de)).slice(0,3).map(y=>y.de)))}))};}
  else if(a==="spick"){const q=V.qs[V.qi];V.picked=+el.dataset.i;if(q.o[V.picked]===q.x.de){V.right++;ST.u[q.x.id]=1;save();}}
  else if(a==="snext"){V.qi++;V.picked=null;}
  else if(a==="tstart"){const gi=shuffle((D.gram||[]).flatMap(L=>L.items.map(i=>Object.assign({lv:L.lv},i))).filter(x=>x.lv!=="A2")).slice(0,12);
    const ti=transItems(shuffle((D.trans||[]).filter(x=>x.lv==="B2")).slice(0,6));const rd=shuffle((D.read||[]).filter(x=>x.lv==="B2"))[0];
    V={v:"drill",kind:"test",items:gi.concat(ti),i:0,right:0,wrong:[],back:"test",res:null,test:{gN:gi.length,rd:rd&&rd.id,g:0}};}
  render();}
function shuffle(a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
/* Test: Auswertung nach dem Drill und dem Lesetext */
const _drillEnd=drillEnd;
drillEnd=function(){if(V.kind!=="test")return _drillEnd();
  if(V.test.phase!=="read"){const gRight=V.items.slice(0,V.test.gN).filter(x=>!V.wrong.includes(x)).length;V.test.g=Math.round(gRight/V.test.gN*100);
    const tn=V.items.length-V.test.gN;V.test.t=tn?Math.round((V.right-gRight)/tn*100):0;V.test.phase="read";
    if(V.test.rd){const t=V.test;V={v:"readT",id:t.rd,testCarry:t};return R.readT().replace('data-xa="rq"','data-xa="rq"');}}
  return "";};
/* ---------- Render & Bindung ---------- */
function render(){let h;
  if(V.v==="readQ"&&V.testCarry&&!allR().find(x=>x.id===V.id).qs[V.qi]){const t=V.testCarry;t.r=Math.round(V.right/(allR().find(x=>x.id===V.id).qs.length)*100);
    const res={d:today(),g:t.g,t:t.t,r:t.r,lvl:testLevel(t.g,t.t,t.r)};ST.tests.push(res);save();V={v:"test"};}
  h=(R[V.v]||R.home)();C.innerHTML=`<div class="kx">${h}</div>`;bind();window.scrollTo(0,0);}
function bind(){
  C.querySelectorAll("[data-xg]").forEach(b=>b.onclick=()=>{const g=b.dataset.xg;if(g==="__back"){O.back&&O.back();return;}V={v:g};render();});
  C.querySelectorAll("[data-xo]").forEach(b=>b.onclick=()=>{const carry=V.testCarry;V={v:b.dataset.xo,id:b.dataset.id};if(carry)V.testCarry=carry;render();});
  C.querySelectorAll("[data-xa]").forEach(b=>b.onclick=()=>{const carry=V.testCarry;act(b.dataset.xa,b);if(carry&&!V.testCarry&&V.v==="readQ")V.testCarry=carry;});
  C.querySelectorAll("[data-sf]").forEach(b=>b.onclick=()=>{V={v:"slang",f:b.dataset.sf};render();});
  C.querySelectorAll("[data-lv]").forEach(b=>b.onclick=()=>{ST.lv=b.dataset.lv||"";save();render();});
  C.querySelectorAll("[data-say]").forEach(b=>b.onclick=()=>O.speak&&O.speak(b.dataset.say));
  C.querySelectorAll("[data-gl]").forEach(s=>s.onclick=()=>{const T=allR().find(x=>x.id===V.id);const g=T.gl[+s.dataset.gl];$("#kxGl").innerHTML=`<b>${show(g.w)}</b> = ${esc(g.de)}`;});
  const nk=$("#kxNik");if(nk)nk.onchange=()=>{ST.nik=nk.checked?1:0;save();render();};
  const inp=$("#kxIn");if(inp){bindKb(inp);inp.focus();inp.onkeydown=e=>{if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();const b=C.querySelector('[data-xa="chk"],[data-xa="dchk"]');b&&b.click();}};}
  const nx=$("#kxNext");if(nx)nx.focus();
  const tx=$("#kxTxt");if(tx){bindKb(tx);const wc=()=>{const n=tx.value.trim()?tx.value.trim().split(/\s+/).length:0;$("#kxWc").textContent=n+" Wörter";const T=D.write.find(x=>x.id===V.id);ST.s[T.id].txt=tx.value;};tx.oninput=()=>{wc();clearTimeout(tx._t);tx._t=setTimeout(save,800);};wc();}
  C.querySelectorAll("[data-ck]").forEach(c=>c.onchange=()=>{const T=D.write.find(x=>x.id===V.id);const s=ST.s[T.id];s.ck=s.ck||[];s.ck[+c.dataset.ck]=c.checked?1:0;save();});}
const CSS=`.kx{max-width:720px;margin:0 auto;padding:4px 2px 40px}.kx-top{display:flex;align-items:center;gap:10px;margin:6px 0 10px;flex-wrap:wrap}.kx-top b{font-size:18px;flex:1}
.kx-back{background:none;border:0;color:inherit;font:inherit;padding:10px 4px;cursor:pointer;opacity:.8}.kx-lead{margin:4px 0 12px;opacity:.85}.kx-note{font-size:13px;opacity:.75;margin:6px 0}
.kx-today{background:rgba(127,127,127,.12);padding:10px 12px;border-radius:10px;margin-bottom:12px}
.kx-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}.kx-sec{text-align:start;padding:14px;border-radius:12px;border:1px solid rgba(127,127,127,.35);background:rgba(127,127,127,.06);color:inherit;font:inherit;cursor:pointer;display:flex;flex-direction:column;gap:4px;min-height:96px}
.kx-sec b{font-size:16px}.kx-sec span{font-size:13px;opacity:.8}.kx-bar{height:6px;background:rgba(127,127,127,.25);border-radius:3px;overflow:hidden;margin-top:6px}.kx-bar i{display:block;height:100%;background:currentColor;opacity:.7}
.kx-card{padding:12px 14px;border-radius:12px;border:1px solid rgba(127,127,127,.3);margin:10px 0}.kx-card p{margin:6px 0}.kx-tb{border-collapse:collapse;margin:6px 0;font-size:14px}.kx-tb td{border:1px solid rgba(127,127,127,.35);padding:4px 8px}
.kx-ex{margin:6px 0}.kx-ex small{display:block;opacity:.7}.kx-he{font-size:1.25em;line-height:1.6}.kx-q{font-size:18px}
.kx-in{width:100%;font:inherit;font-size:17px;padding:12px;border-radius:10px;border:1px solid rgba(127,127,127,.5);background:transparent;color:inherit;margin:8px 0}
.kx-btn{display:block;width:100%;padding:14px;margin:8px 0;border-radius:12px;border:0;font:inherit;font-weight:600;cursor:pointer;background:#2e6f8e;color:#fff}.kx-btn.sec{background:rgba(127,127,127,.18);color:inherit}
.kx-fb{padding:12px 14px;border-radius:12px;margin:10px 0}.kx-fb.ok{background:rgba(40,160,80,.15)}.kx-fb.almost{background:rgba(230,160,0,.18)}.kx-fb.no{background:rgba(220,60,50,.15)}
.kx-row{display:flex;gap:10px;width:100%;text-align:start;padding:12px;border:0;border-bottom:1px solid rgba(127,127,127,.25);background:none;color:inherit;font:inherit;cursor:pointer}.kx-row.done{opacity:.7}.kx-h{margin:16px 0 4px;font-size:15px;opacity:.8}
.kx-pill{display:inline-block;font-size:12px;padding:2px 8px;border-radius:9px;border:1px solid rgba(127,127,127,.5);background:none;color:inherit;font-family:inherit;cursor:pointer}.kx-pill.on{background:rgba(127,127,127,.25)}
.kx-log{margin:8px 0}.kx-npc,.kx-mine{padding:10px 12px;border-radius:12px;margin:8px 0;max-width:92%}.kx-npc{background:rgba(127,127,127,.12)}.kx-npc small{display:block;opacity:.7}.kx-mine{background:rgba(46,111,142,.18);margin-inline-start:auto}
.kx-npc details{font-size:13px;opacity:.8;margin-top:4px}.kx-me{margin:10px 0 0}.kx-say{border:0;background:none;color:inherit;cursor:pointer;padding:4px 8px}
.kx-text{line-height:1.7;font-size:17px}.kx-gl{text-decoration:underline dotted;cursor:pointer}.kx-opts button{display:block;width:100%;text-align:start;padding:12px;margin:6px 0;border-radius:10px;border:1px solid rgba(127,127,127,.4);background:none;color:inherit;font:inherit;cursor:pointer}
.kx-opts .ok{background:rgba(40,160,80,.2)}.kx-opts .no{background:rgba(220,60,50,.18)}.kx-chk{display:block;margin:6px 0}.kx-h2{margin:14px 0}.kx-tg{font-size:13px}
.kx-kb{display:flex;flex-direction:column;gap:4px;margin:4px 0}.kx-kb div{display:flex;gap:4px;justify-content:center;direction:ltr}.kx-kb button{min-width:30px;padding:9px 0;flex:1;max-width:40px;border-radius:7px;border:1px solid rgba(127,127,127,.4);background:rgba(127,127,127,.08);color:inherit;font-size:17px}.kx-kb .kx-sp{max-width:none;flex:4;font-size:14px}
.kx-vid{position:relative;padding-top:56.25%;border-radius:12px;overflow:hidden;background:#000}.kx-vid iframe{position:absolute;inset:0;width:100%;height:100%;border:0}`;
function mount(el,opts){C=el;O=opts;D=opts.data||{};ST=st.call(null,ST=opts.state)||opts.state;ST=opts.state;st();
  if(!document.getElementById("kxCss")){const s=document.createElement("style");s.id="kxCss";s.textContent=CSS;document.head.appendChild(s);}
  if(!V||!R[V.v])V={v:"home"};render();}
window.KURS_UI={mount,check,_norm:norm,reset(){V={v:"home"};}};
})();
