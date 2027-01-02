/* Reise-Inhalte – gemeinsames Modul für Hrvatski und Ivrit.
   Alles gehört zu einem Ort der Reise: Spiel nach einer Szene, Gespräche, Telefonate, Lesen, Schreiben, Videos, Sätze, Ausdrücke.
   Alles Sichtbare in der Zielsprache, Deutsch nur als Übersetzung (über die Funktionen der App).
   REISE_UI.open(container, id, opts)   opts: {lang, data:REISE, state, save, back, speak, fem, tx(hr,de), tok(token,de), de():bool, earn(n), done(sceneKey):bool}
   REISE_UI.list(place) → Einträge eines Ortes, REISE_UI.gameFor(place, sceneKey) → Spiel nach einer Szene */
(function(){
"use strict";
let C=null,O=null,D=null,ST=null,V=null;
const $=s=>C.querySelector(s);
const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const today=()=>{const d=new Date();return Math.floor((d.getTime()-d.getTimezoneOffset()*60000)/864e5);};
const HE=()=>O.lang==="he";
const fem=()=>!!(O.fem&&O.fem());
const nik=()=>ST.nik!==0;
const save=()=>{try{O.save&&O.save();}catch(e){}};
const NIKUD=/[֑-ׇ]/g;
/* ---------- Sprache: Zielsprache, Deutsch als Übersetzung ---------- */
const U={
 next:["Dalje","הָלְאָה=hal'a=weiter","Weiter"], check:["Provjeri","בְּדֹק=bdok=prüfe","Prüfen"], back:["Natrag","חֲזָרָה=chasara=zurück","Zurück"],
 answer:["Odgovori","עֲנֵה=ane=antworte","Antworten"], dunno:["Ne znam, pokaži rješenje","אֵינִי=ejni=ich_nicht יוֹדֵעַ=jode'a=weiß","Ich weiß es nicht, Lösung zeigen"],
 qs:["Pitanja","שְׁאֵלוֹת=sche'elot=Fragen","Fragen"], ok:["Točno!","נָכוֹן!=nachon=richtig","Richtig!"], almost:["Skoro.","כִּמְעַט.=kim'at=fast","Fast."],
 no:["Nije točno.","לֹא=lo=nicht נָכוֹן.=nachon=richtig","Nicht richtig."], sol:["Rješenje:","הַתְּשׁוּבָה:=hatschuwa=die_Antwort","Lösung:"],
 rule:["Pravilo","הַכְּלָל=haklal=die_Regel","Regel"], play:["Igraj","שַׂחֵק=sachek=spiel","Spielen"], done:["Gotovo","סִיַּמְתִּי=sijamti=ich_bin_fertig","Fertig"],
 model:["Primjer teksta","דֻּגְמָה=dugma=Beispiel","Mustertext"], phr:["Korisni izrazi","בִּטּוּיִים=bitujim=Ausdrücke","Nützliche Wendungen"],
 ck:["Provjeri svoj tekst:","בְּדֹק=bdok=prüfe אֶת=et=(Akk.) הַכְּתָב:=haktaw=das_Geschriebene","Prüf deinen Text:"],
 fix:["Kopiraj tekst i otvori Claude","הַעְתֵּק=ha'tek=kopiere וּפְתַח=uftach=und_öffne Claude=Claude=Claude","Text kopieren und Claude öffnen"],
 fixh:["Daj na ispravak","תִּקּוּן=tikun=Korrektur","Korrigieren lassen"],
 fixt:["Gumb kopira tvoj tekst s molbom za ispravak. Zalijepi ga u Claude i dobit ćeš točne ispravke, bolje izraze i razinu.","הַכַּפְתּוֹר=hakaftor=der_Knopf מַעְתִּיק=ma'tik=kopiert אֶת=et=(Akk.) הַכְּתָב=haktaw=den_Text שֶׁלְּךָ.=schelcha=deinen הַדְבֵּק=hadbek=füge_ein אוֹתוֹ=oto=ihn בְּ־Claude=be-Claude=bei_Claude.","Der Knopf kopiert deinen Text mit einer Bitte um Korrektur. Füge ihn bei Claude ein und du bekommst genaue Korrekturen, bessere Formulierungen und das Niveau."],
 copied:["Kopirano. Sad ga zalijepi u Claude.","הוֹעְתַּק.=hu'tak=kopiert","Kopiert. Jetzt bei Claude einfügen."], nocopy:["Kopiranje nije uspjelo. Označi tekst dolje i kopiraj ga.","סַמֵּן=samen=markiere וְהַעְתֵּק.=weha'tek=und_kopiere","Kopieren ging nicht. Markiere den Text unten und kopiere ihn."],
 yt:["Ako video ne krene: otvori ga na YouTubeu.","אִם=im=wenn הַוִּידֵאוֹ=hawideo=das_Video לֹא=lo=nicht עוֹבֵד:=owed=geht יוּטְיוּבּ=jutjub=YouTube","Falls das Video nicht startet: auf YouTube öffnen."],
 words:["Riječi iz teksta","מִלִּים=milim=Wörter מֵהַכְּתָב=mehaktaw=aus_dem_Text","Wörter zum Text"], tapw:["Dodirni podcrtane riječi.","גַּע=ga=berühre בַּמִּלִּים=bamilim=die_Wörter","Unterstrichene Wörter antippen."],
 task:["Zadatak:","הַמְּשִׂימָה:=hamesima=die_Aufgabe","Aufgabe:"], say:["Kako bi se moglo reći:","אֶפְשָׁר=efschar=man_kann לוֹמַר:=lomar=sagen","So könnte man es sagen:"],
 good:["Dobro rečeno!","יָפֶה=jafe=schön אָמַרְתָּ!=amarta=gesagt","Gut gesagt!"], under:["Razumljivo.","מוּבָן.=muwan=verständlich","Verständlich."], notyet:["To još ne paše.","זֶה=ze=das עוֹד=od=noch לֹא=lo=nicht מַתְאִים.=mat'im=passt","Das passt noch nicht."],
 end:["Razgovor je gotov.","הַשִּׂיחָה=hasicha=das_Gespräch נִגְמְרָה.=nigmera=ist_zu_Ende","Gespräch beendet."], call:["Poziv","שִׂיחַת=sichat=Anruf טֶלֶפוֹן=telefon=Telefon","Anruf"],
 of:["od","מִתּוֹךְ=mitoch=von","von"], right:["točno","נָכוֹן=nachon=richtig","richtig"], again:["Još jednom","עוֹד=od=noch פַּעַם=pa'am=einmal","Noch einmal"],
 wrongs:["Ponovi pogrešne","חֲזֹר=chasor=wiederhole עַל=al=die הַטָּעֻיּוֹת=hata'ujot=Fehler","Die Fehler wiederholen"], coins:["novčića","מַטְבְּעוֹת=matbe'ot=Münzen","Münzen"],
 type:["Sad napiši sam:","עַכְשָׁו=achschaw=jetzt כְּתֹב=ktow=schreib לְבַד:=lewad=selbst","Jetzt schreib selbst:"], watch:["Pogledaj","צְפֵה=tsfe=schau","Anschauen"], read:["Čitaj","קְרָא=kra=lies","Lesen"],
 due:["za ponavljanje","לַחֲזָרָה=lachasara=zum_Wiederholen","fällig"], new10:["Novih 10","עֶשֶׂר=eser=zehn חֲדָשׁוֹת=chadaschot=neue","10 neue"], mine:["I moje je rješenje točno","גַּם=gam=auch הַתְּשׁוּבָה=hatschuwa=die_Antwort שֶׁלִּי=scheli=meine נְכוֹנָה=nechona=richtig","Meine Lösung war auch richtig"],
 nik:["","נִקּוּד=nikud=Vokalzeichen","Vokalzeichen"], stars:["Zvjezdice","כּוֹכָבִים=kochawim=Sterne","Sterne"]
};
function u(k){const e=U[k];if(!e)return k;return HE()?O.tok(e[1],e[2]):O.tx(e[0],e[2]);}
function f(o,k){const v=o&&((fem()&&o[k+"_f"])||o[k]);if(v==null||v==="")return "";const de=o[k+"_de"]||"";return HE()?O.tok(v,de):O.tx(v,de);}
function heTxt(o,base){const fm=fem();const k=base||"t";const withN=(fm&&o[k+"f"])||o[k];const without=(fm&&o[(k==="t"?"tp":k+"p")+"f"])||o[k==="t"?"tp":k+"p"]||(withN||"").replace(NIKUD,"");return nik()?withN:without;}
const sub=s=>O&&O.sub?O.sub(s==null?"":s):s;
function show(s){return HE()?`<span class="kx-he" dir="rtl">${esc(s)}</span>`:esc(sub(s));}
function deLine(s){s=sub(s);return s?`<details class="kx-de"><summary>🇦🇹</summary>${esc(s)}</details>`:"";}
function lines(t){const out=[];let tb=[];const flush=()=>{if(tb.length){out.push(`<table class="kx-tb">${tb.map(r=>`<tr>${r.split(" | ").map(c=>`<td>${HE()?O.tok(c,""):esc(c)}</td>`).join("")}</tr>`).join("")}</table>`);tb=[];}};
  String(t||"").split("\n").forEach(l=>{if(l.includes(" | "))tb.push(l);else{flush();if(l.trim())out.push(`<p>${HE()?O.tok(l,""):esc(l)}</p>`);}});flush();return out.join("");}
/* ---------- Prüfen ---------- */
const HR_MAP={"č":"c","ć":"c","š":"s","ž":"z","đ":"dj","dž":"dz"};
function norm(s){s=String(s||"").toLowerCase().replace(NIKUD,"").replace(/[.,!?;:„“"”'’«»()\[\]–—\-…¿¡־׳״]/g," ").replace(/\s+/g," ").trim();
  if(HE())s=s.replace(/ך/g,"כ").replace(/ם/g,"מ").replace(/ן/g,"נ").replace(/ף/g,"פ").replace(/ץ/g,"צ").replace(/יי/g,"י").replace(/וו/g,"ו");return s;}
const plain=s=>norm(s).replace(/dž|[čćšžđ]/g,m=>HR_MAP[m]);
function lev(a,b){if(a===b)return 0;const m=a.length,n=b.length;if(!m||!n)return m||n;let p=Array(n+1).fill(0).map((_,i)=>i);for(let i=1;i<=m;i++){let c=[i];for(let j=1;j<=n;j++)c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));p=c;}return p[n];}
const WHY={dia:["Pazi na č, ć, š, ž, đ.","","Achte auf č ć š ž đ."],vav:["","כִּמְעַט:=kim'at=fast כְּתִיב=ktiw=Schreibung מָלֵא=male=voll (ו, י)","Fast: volle Schreibung mit ו und י."],typo:["Mala tipfelerka.","טָעוּת=ta'ut=Fehler קְטַנָּה=ktana=kleiner","Ein kleiner Tippfehler."],miss:["Razumljivo, ali nešto važno nedostaje.","חָסֵר=chaser=es_fehlt מַשֶּׁהוּ=maschehu=etwas","Verständlich, aber es fehlt etwas Wichtiges."]};
const why=k=>{const e=WHY[k];return HE()?(e[1]?O.tok(e[1],e[2]):esc(e[2])):O.tx(e[0],e[2]);};
function check(input,answers){const x=norm(input);if(!x)return{ok:0,best:answers[0]};let best=answers[0],bd=1e9;
  for(const a of answers){const y=norm(a);if(x===y)return{ok:2,best:a};
    if(!HE()&&plain(x)===plain(a))return{ok:1,best:a,why:"dia"};
    if(HE()&&x.replace(/[וי]/g,"")===y.replace(/[וי]/g,""))return{ok:1,best:a,why:"vav"};
    const d=lev(x,y);if(d<bd){bd=d;best=a;}}
  const L0=norm(best).length;const lim=L0<6?0:Math.max(1,Math.floor(L0/12));if(bd<=lim)return{ok:1,best,why:"typo"};return{ok:0,best};}
function checkFree(input,turn){const x=norm(input);if(x.split(" ").length<2&&(turn.a[0]||"").split(" ").length>2)return{ok:0};
  const r=check(input,turn.a);if(r.ok)return r;
  const keys=(turn.keys||[]).map(k=>String(k).split("|").map(norm).filter(Boolean)).filter(k=>k.length);
  const xv=x.replace(/[וי]/g,"");const hit=keys.filter(alts=>alts.some(k=>x.includes(k)||(!HE()&&plain(x).includes(plain(k)))||(HE()&&k.replace(/[וי]/g,"").length>1&&xv.includes(k.replace(/[וי]/g,"")))));
  if(keys.length&&hit.length===keys.length)return{ok:2,best:turn.a[0],free:1};
  if(keys.length&&hit.length>=Math.ceil(keys.length/2))return{ok:1,best:turn.a[0],why:"miss"};return{ok:0,best:turn.a[0]};}
const KB="ק ר א ט ו ן ם פ|ש ד ג כ ע י ח ל ך ף|ז ס ב ה נ מ צ ת ץ";
function kbHTML(){return HE()?`<div class="kx-kb">${KB.split("|").map(r=>`<div>${r.split(" ").map(k=>`<button type="button" data-k="${k}">${k}</button>`).join("")}</div>`).join("")}<div><button type="button" data-k=" " class="kx-sp">␣</button><button type="button" data-k="⌫">⌫</button></div></div>`:"";}
function bindKb(inp){C.querySelectorAll(".kx-kb button").forEach(b=>b.onclick=()=>{const k=b.dataset.k;if(k==="⌫")inp.value=inp.value.slice(0,-1);else inp.value+=k;inp.focus();});}
function shuffle(a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
/* ---------- Daten ---------- */
function st(){["g","t","d","l","s","u","v"].forEach(k=>ST[k]=ST[k]||{});return ST;}
function place(p){return (D.places||{})[p]||{igre:[],izazovi:[]};}
function byId(id){for(const p in D.places){const P=D.places[p];for(const x of (P.igre||[]))if(x.id===id)return Object.assign({_p:p,type:"igra"},x);for(const x of (P.izazovi||[]))if(x.id===id)return Object.assign({_p:p},x);
  if(P.recenice&&("rec-"+p)===id)return Object.assign({_p:p,type:"recenice",id},P.recenice);if(P.izrazi&&("izr-"+p)===id)return Object.assign({_p:p,type:"izrazi",id},P.izrazi);}return null;}
const ICON={igra:"🧩",razgovor:"💬",telefon:"📞",citanje:"📰",pisanje:"✉️",video:"🎬",recenice:"🗣️",izrazi:"😉"};
function isDone(x){const id=x.id;return x.type==="igra"?(ST.g[id]||0)>=70:x.type==="pisanje"?!!(ST.s[id]||{}).done:x.type==="recenice"?(x.ids||[]).every(i=>(ST.t[i]||[0])[0]>=3):x.type==="izrazi"?(x.ids||[]).every(i=>ST.u[i]):(x.type==="citanje"||x.type==="video")?(ST.l[id]||0)>=70:(ST.d[id]||0)>=70;}
/* Einträge eines Ortes in der Reihenfolge der Geschichte; after = Szene, nach der er frei wird */
function list(p){const P=place(p);const out=[];
  (P.izazovi||[]).forEach(x=>out.push(Object.assign({after:x.k!=null?x.k:x.quest},x)));
  if(P.recenice)out.push(Object.assign({type:"recenice",id:"rec-"+p,after:P.recenice.k!=null?P.recenice.k:P.recenice.quest},P.recenice));
  if(P.izrazi)out.push(Object.assign({type:"izrazi",id:"izr-"+p,after:P.izrazi.k!=null?P.izrazi.k:P.izrazi.quest},P.izrazi));
  return out.map(x=>Object.assign(x,{done:isDone(x),icon:ICON[x.type]||"•",title:f(x,"naslov")}));}
function gameFor(p,key){const g=(place(p).igre||[]).find(x=>String(x.k!=null?x.k:x.quest)===String(key));return g?Object.assign({type:"igra",done:isDone(Object.assign({type:"igra"},g)),title:f(g,"naslov")},g):null;}
/* ---------- Ansichten ---------- */
const R={};
const top=(extra)=>`<div class="kx-top"><button class="kx-back" data-xa="__back">‹ ${u("back")}</button>${extra||""}${O.flag?O.flag():""}</div>`;
const intro=x=>`${x.uvod?`<div class="kx-card kx-uvod">${f(x,"uvod")}</div>`:""}${x.rafael?`<p class="kx-note">Rafael: ${esc(x.rafael)}</p>`:""}`;
/* Spiel nach der Szene: Formen wählen, danach die Fehler selbst schreiben. 3 Herzen, Münzen für Treffer. */
R.igra=()=>{const G=V.x;
  if(V.phase==null){return top(`<b>🧩 ${f(G,"naslov")}</b><span class="kx-pill">${esc(G.lv||"")}</span>`)+intro(G)+`<div class="kx-card"><b>${f(G,"tema")}</b><details><summary>${u("rule")}</summary>${HE()?lines(G.pravilo):lines(G.pravilo)}${deLine(G.pravilo_de)}</details></div><button class="kx-btn" data-xa="gstart">${u("play")} (${G.items.length})</button>${ST.g[G.id]!=null?`<p class="kx-note">★ ${stars(ST.g[G.id])}</p>`:""}`;}
  const it=V.items[V.i];if(!it)return gEnd();
  const q=HE()&&!nik()?String(it.q).replace(NIKUD,""):it.q;const r=V.res;
  const head=`<div class="kx-top"><button class="kx-back" data-xa="__back">‹</button><span class="kx-hearts">${"❤️".repeat(V.hp)}${"🤍".repeat(3-V.hp)}</span><span class="kx-note">🪙 ${V.coins}</span><span class="kx-note">${V.i+1}/${V.items.length}</span></div><div class="kx-bar"><i style="width:${V.i/V.items.length*100}%"></i></div>`;
  const qh=`<div class="kx-card kx-q">${show(q)}${HE()&&it.qtr?`<small class="kx-tr">${esc(it.qtr)}</small>`:""}${deLine(it.de)}</div>`;
  if(r)return head+qh+`<div class="kx-fb ${["no","almost","ok"][r.ok]}"><b>${u(["no","almost","ok"][r.ok])}</b>${r.why?" "+why(r.why):""}<div>${u("sol")} ${show(HE()?(it.opt||[]).find(o=>norm(o)===norm(it.a[0]))||it.a[0]:it.a[0])}</div>${it.hint?`<div class="kx-note">${f(it,"hint")}</div>`:""}</div><button class="kx-btn" data-xa="gnext" id="kxNext">${u("next")}</button>`;
  if(V.phase==="pick"&&it.opt&&it.opt.length){const o=V.opt||(V.opt=shuffle(it.opt));
    return head+qh+`<div class="kx-tiles">${o.map((x,i)=>`<button data-xa="gpick" data-i="${i}">${show(HE()&&!nik()?x.replace(NIKUD,""):x)}</button>`).join("")}</div>`;}
  return head+`<p class="kx-note">${u("type")}</p>`+qh+`<input id="kxIn" class="kx-in" ${HE()?'dir="rtl" lang="he"':'lang="hr"'} autocomplete="off" autocapitalize="off" spellcheck="false">${kbHTML()}<button class="kx-btn" data-xa="gchk">${u("check")}</button>`;};
const stars=p=>p>=90?"★★★":p>=70?"★★☆":p>=40?"★☆☆":"☆☆☆";
function gEnd(){const G=V.x,n=V.total,p=Math.round(V.right/n*100);if(!V.saved){ST.g[G.id]=Math.max(ST.g[G.id]||0,p);V.saved=1;if(O.earn&&V.coins)O.earn(V.coins);save();}
  return `<h2 class="kx-h2">${stars(p)}</h2><div class="kx-card"><p>${V.right} ${u("of")} ${n} ${u("right")} · 🪙 ${V.coins} ${u("coins")}</p></div>${V.wrong.length?`<button class="kx-btn" data-xa="gredo">${u("wrongs")} (${V.wrong.length})</button>`:""}<button class="kx-btn ${V.wrong.length?"sec":""}" data-xa="__back">${u("next")}</button>`;}
/* Gespräch und Telefonat */
R.razgovor=R.telefon=()=>{const G=V.x;V.i=V.i||0;V.pts=V.pts||0;V.me=V.me||0;V.log=V.log||[];const ph=G.type==="telefon";
  let h=top(`<b>${ph?"📞":"💬"} ${f(G,"naslov")}</b><span class="kx-pill">${esc(G.lv||"")}</span>`)+(V.i===0&&!V.log.length?intro(G):"")+`<div class="kx-log ${ph?"kx-phone":""}">${ph&&!V.log.length?`<div class="kx-ring">📞 ${u("call")}: ${esc(G.who||"")}</div>`:""}${V.log.join("")}`;
  const ts=G.turns;
  while(V.i<ts.length&&!ts[V.i].me){const t=ts[V.i];const s=HE()?heTxt(t):t.t;V.log.push(`<div class="kx-npc"><small>${esc(t.who||"")}</small>${show(s)}${O.speak?`<button class="kx-say" data-say="${esc(HE()?(t.tp||s):s)}">▶</button>`:""}${HE()&&t.tr?`<small class="kx-tr">${esc(fem()&&t.trf?t.trf:t.tr)}</small>`:""}${deLine(t.de)}</div>`);h+=V.log[V.log.length-1];V.i++;}
  if(V.i>=ts.length){const p=V.me?Math.round(V.pts/(V.me*2)*100):100;if(!V.saved){ST.d[G.id]=Math.max(ST.d[G.id]||0,p);V.saved=1;if(O.earn)O.earn(Math.round(p/20));save();}return h+`</div><div class="kx-card"><b>${u("end")}</b> ${stars(p)}</div><button class="kx-btn" data-xa="__back">${u("next")}</button>`;}
  const t=ts[V.i];const r=V.res;const want=fem()&&t.want_f?Object.assign({},t,{want:t.want_f}):t;
  return h+`</div><div class="kx-me"><small>${u("task")}</small> ${f(want,"want")||esc(t.de||"")}</div>${r?`<div class="kx-fb ${["no","almost","ok"][r.ok]}"><b>${u(["notyet","under","good"][r.ok])}</b>${r.why?" "+why(r.why):""}<div class="kx-note">${u("say")}</div>${(fem()&&t.af?t.af:t.a).slice(0,3).map(a=>`<div>${show(a)}</div>`).join("")}</div><button class="kx-btn" data-xa="dnext" id="kxNext">${u("next")}</button>`:`<textarea id="kxIn" class="kx-in" rows="2" ${HE()?'dir="rtl" lang="he"':'lang="hr"'} spellcheck="false"></textarea>${kbHTML()}<button class="kx-btn" data-xa="dchk">${u("answer")}</button><button class="kx-btn sec" data-xa="dskip">${u("dunno")}</button>`}`;};
/* Lesen */
R.citanje=()=>{const T=V.x;if(V.qi!=null)return quiz(T);
  let tx=HE()&&nik()&&T.textn?T.textn:T.text;let html=esc(tx);
  if(HE()&&tx===T.textn){const gk=x=>norm(x).replace(/[וי]/g,"");const gm={};(T.gl||[]).forEach((g,i)=>{const k=gk(g.w);if(k&&!k.includes(" ")&&gm[k]==null)gm[k]=i;});
    html=String(tx).split(/(\s+)/).map(tok=>{const k=gk(tok);return gm[k]!=null?`<span class="kx-gl" data-gl="${gm[k]}">${esc(tok)}</span>`:esc(tok);}).join("");}
  else (T.gl||[]).forEach((g,i)=>{const w=esc(g.w);if(!w)return;const re=new RegExp(w.replace(/[.*+?^${}()|[\]\\]/g,"\\$&"));html=html.replace(re,`<span class="kx-gl" data-gl="${i}">${w}</span>`);});
  html=html.split(/\n\n+/).map(p=>`<p>${p}</p>`).join("");
  return top(`<b>📰 ${f(T,"naslov")}</b><span class="kx-pill">${esc(T.lv||"")}</span>`)+intro(T)+`<div class="kx-card kx-text" ${HE()?'dir="rtl"':""}>${html}</div><div id="kxGl" class="kx-note">${u("tapw")}</div>${(T.gl||[]).length?`<details class="kx-card"><summary>${u("words")} (${T.gl.length})</summary>${T.gl.map(g=>`<div class="kx-ex">${show(g.w)} = ${esc(g.de)}</div>`).join("")}</details>`:""}<button class="kx-btn" data-xa="rq">${u("qs")} (${T.qs.length})</button>`;};
function quiz(T){const q=T.qs[V.qi];
  if(!q){const p=Math.round(V.right/T.qs.length*100);if(!V.saved){ST.l[T.id]=Math.max(ST.l[T.id]||0,p);V.saved=1;if(O.earn)O.earn(V.right);save();}return `<h2 class="kx-h2">${stars(p)}</h2><div class="kx-card">${V.right} ${u("of")} ${T.qs.length} ${u("right")}</div><button class="kx-btn" data-xa="__back">${u("next")}</button><button class="kx-btn sec" data-xa="rback">${u(T.type==="video"?"watch":"read")}</button>`;}
  const A=(i)=>HE()?O.tok(q.a[i],(q.a_de||[])[i]||""):O.tx(q.a[i],(q.a_de||[])[i]||"");
  return `<div class="kx-top"><button class="kx-back" data-xa="rback">‹</button><span class="kx-note">${V.qi+1} / ${T.qs.length}</span></div><div class="kx-card"><b>${HE()?O.tok(q.q,q.q_de||""):O.tx(q.q,q.q_de||"")}</b></div><div class="kx-opts">${q.a.map((a,i)=>`<button data-xa="rpick" data-i="${i}" ${V.picked!=null?"disabled":""} class="${V.picked!=null?(i===q.c?"ok":i===V.picked?"no":""):""}">${A(i)}</button>`).join("")}</div>${V.picked!=null?`<button class="kx-btn" data-xa="rnext">${u("next")}</button>`:""}`;}
/* Video */
R.video=()=>{const T=V.x;if(V.qi!=null)return quiz(T);
  return top(`<b>🎬 ${f(T,"naslov")}</b><span class="kx-pill">${esc(T.lv||"")}</span>`)+intro(T)+`<div class="kx-vid"><iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(T.yt)}?start=${T.start|0}${T.end?"&end="+(T.end|0):""}&rel=0" allow="encrypted-media; picture-in-picture" allowfullscreen></iframe></div>
  <p class="kx-note"><a href="https://www.youtube.com/watch?v=${encodeURIComponent(T.yt)}&t=${T.start|0}s" target="_blank" rel="noopener">${u("yt")}</a></p><button class="kx-btn" data-xa="rq">${u("qs")} (${T.qs.length})</button>`;};
/* Schreiben */
R.pisanje=()=>{const T=V.x;const s=ST.s[T.id]=ST.s[T.id]||{};const model=HE()?(fem()&&T.modelf?(nik()&&T.modelnf?T.modelnf:T.modelf):(nik()&&T.modeln?T.modeln:T.model)):(fem()&&T.modelf?T.modelf:T.model);
  return top(`<b>✉️ ${f(T,"naslov")}</b><span class="kx-pill">${esc(T.lv||"")}</span>`)+`<div class="kx-card"><b>${f(T,"zadatak")}</b></div>
  <details class="kx-card"><summary>${u("phr")}</summary>${(T.phr||[]).map(p=>`<div class="kx-ex">${show(HE()?(nik()&&p.tn?p.tn:String(p.t).replace(NIKUD,"")):p.t)} <small>${esc(p.de)}</small></div>`).join("")}</details>
  <textarea id="kxTxt" class="kx-in" rows="9" ${HE()?'dir="rtl" lang="he"':'lang="hr"'}>${esc(s.txt||"")}</textarea>${kbHTML()}<div class="kx-note" id="kxWc"></div>
  <div class="kx-card"><b>${u("ck")}</b>${(T.check||[]).map((c,i)=>`<label class="kx-chk"><input type="checkbox" data-ck="${i}" ${(s.ck||[])[i]?"checked":""}> ${typeof c==="string"?esc(c):f(c,"t")||""}${typeof c==="object"&&c.de?deLine(c.de):""}</label>`).join("")}</div>
  <details class="kx-card"><summary>${u("model")}</summary><div ${HE()?'dir="rtl"':""}>${show(model)}</div></details>
  <div class="kx-card"><b>${u("fixh")}</b><p class="kx-note">${u("fixt")}</p><button class="kx-btn sec" data-xa="wfix">${u("fix")}</button>${V.fix?`<p class="kx-note">${u(V.fixok?"copied":"nocopy")}</p><textarea class="kx-in" rows="6" readonly>${esc(V.fix)}</textarea>`:""}</div>
  <button class="kx-btn" data-xa="wdone">${u("done")}</button>`;};
/* Sätze, die der Erbe / der Reisende sagen will (mit Wiederholung) */
const IV=[0,1,3,7,16,35,80];
R.recenice=()=>{const P=V.x;if(V.items)return drill();const ids=P.ids||[];const due=ids.filter(i=>{const s=ST.t[i];return s&&s[1]<=today();});const nw=ids.filter(i=>!ST.t[i]);
  return top(`<b>🗣️ ${f(P,"naslov")}</b>`)+intro(P)+`<div class="kx-card">${ids.filter(i=>(ST.t[i]||[0])[0]>=3).length} / ${ids.length} ★</div>${due.length?`<button class="kx-btn" data-xa="tdue">${u("due")} (${due.length})</button>`:""}${nw.length?`<button class="kx-btn ${due.length?"sec":""}" data-xa="tnew">${u("new10")}</button>`:""}`;};
function drill(){const it=V.items[V.i];if(!it){const n=V.items.length;return `<h2 class="kx-h2">${stars(Math.round(V.right/n*100))}</h2><div class="kx-card">${V.right} ${u("of")} ${n} ${u("right")}</div><button class="kx-btn" data-xa="tback">${u("next")}</button>`;}
  const r=V.res;return `<div class="kx-top"><button class="kx-back" data-xa="tback">‹</button><span class="kx-note">${V.i+1} / ${V.items.length}</span></div><div class="kx-bar"><i style="width:${V.i/V.items.length*100}%"></i></div>
  <div class="kx-card kx-q">🇦🇹 ${esc(it.q)}</div>${r?`<div class="kx-fb ${["no","almost","ok"][r.ok]}"><b>${u(["no","almost","ok"][r.ok])}</b>${r.why?" "+why(r.why):""}<div>${u("sol")} ${show(HE()&&it.an?it.an:r.best)}</div>${r.your?`<div class="kx-note">${show(r.your)}</div>`:""}</div><button class="kx-btn" data-xa="tnext" id="kxNext">${u("next")}</button>${r.ok===0&&r.your?`<button class="kx-btn sec" data-xa="iwr">${u("mine")}</button>`:""}`:`<input id="kxIn" class="kx-in" ${HE()?'dir="rtl" lang="he"':'lang="hr"'} autocomplete="off" autocapitalize="off" spellcheck="false">${kbHTML()}<button class="kx-btn" data-xa="tchk">${u("check")}</button>`}`;}
/* Umgangssprache: jemand vor Ort bringt sie bei */
R.izrazi=()=>{const P=V.x;const all=(P.ids||[]).map(i=>D.U[i]).filter(Boolean);
  if(V.qs){const q=V.qs[V.qi];if(!q){if(!V.saved){V.saved=1;if(O.earn)O.earn(V.right);save();}return `<h2 class="kx-h2">${V.right} ${u("of")} ${V.qs.length} ${u("right")}</h2><button class="kx-btn" data-xa="squiz">${u("again")}</button><button class="kx-btn sec" data-xa="sback">${u("back")}</button>`;}
    return `<div class="kx-top"><button class="kx-back" data-xa="sback">‹</button><span class="kx-note">${V.qi+1} / ${V.qs.length}</span></div><div class="kx-card"><b class="kx-q">${esc(q.x.t)}</b>${q.x.ex?`<div class="kx-note">${esc(q.x.ex.t)}</div>`:""}</div><div class="kx-opts">${q.o.map((o,i)=>`<button data-xa="spick" data-i="${i}" ${V.picked!=null?"disabled":""} class="${V.picked!=null?(o===q.x.de?"ok":i===V.picked?"no":""):""}">🇦🇹 ${esc(o)}</button>`).join("")}</div>${V.picked!=null?`${q.x.ex?deLine(q.x.ex.de):""}<button class="kx-btn" data-xa="snext">${u("next")}</button>`:""}`;}
  return top(`<b>😉 ${f(P,"naslov")}</b>`)+intro(P)+`<button class="kx-btn" data-xa="squiz">${u("play")}</button>${all.map(x=>`<details class="kx-card"><summary>${ST.u[x.id]?"✓ ":""}<b>${esc(x.t)}</b>${x.ex?` · <i>${esc(x.ex.t)}</i>`:""}</summary><p class="kx-de">🇦🇹 ${esc(x.de)}</p>${x.ex?deLine(x.ex.de):""}</details>`).join("")}`;};
/* ---------- Ereignisse ---------- */
function act(a,el){const X=V.x;
  if(a==="__back"){V=null;O.back&&O.back();return;}
  if(a==="gstart"){V.items=shuffle(X.items.map(it=>fem()&&it.q_f?Object.assign({},it,{q:it.q_f,qtr:it.qtr_f||it.qtr,a:it.a_f||it.a,opt:it.opt_f||it.opt,hint:it.hint_f||it.hint,hint_f:undefined,hint_de:it.hint_de_f||it.hint_de}):it));V.total=V.items.length;V.i=0;V.right=0;V.wrong=[];V.hp=3;V.coins=0;V.phase="pick";V.res=null;V.opt=null;V.saved=0;}
  else if(a==="gpick"){const it=V.items[V.i];const pick=V.opt[+el.dataset.i];const okk=it.a.some(x=>norm(x)===norm(pick));V.res={ok:okk?2:0,best:it.a[0]};if(okk){V.right++;V.coins++;}else{V.wrong.push(it);V.hp=Math.max(0,V.hp-1);}}
  else if(a==="gchk"){const it=V.items[V.i];const r=check($("#kxIn").value,it.a);V.res=r;if(r.ok){V.right++;V.coins+=2;}else{V.wrong.push(it);V.hp=Math.max(0,V.hp-1);}}
  else if(a==="gnext"){V.i++;V.res=null;V.opt=null;if(V.hp===0){V.items=V.items.slice(0,V.i);}}
  else if(a==="gredo"){V.items=shuffle(V.wrong);V.i=0;V.wrong=[];V.phase="type";V.res=null;V.hp=3;V.saved=1;}
  else if(a==="dchk"||a==="dskip"){const t=X.turns[V.i];const val=a==="dskip"?"":$("#kxIn").value;const tt=Object.assign({},t,{a:fem()&&t.af?t.af:t.a});const r=a==="dskip"?{ok:0}:checkFree(val,tt);V.res=r;V.me++;V.pts+=r.ok;V.log.push(`<div class="kx-mine">${val?show(val):"<i>…</i>"}</div>`);}
  else if(a==="dnext"){V.i++;V.res=null;}
  else if(a==="rq"){V.qi=0;V.right=0;V.picked=null;V.saved=0;}
  else if(a==="rback"){V.qi=null;}
  else if(a==="rpick"){V.picked=+el.dataset.i;if(V.picked===X.qs[V.qi].c)V.right++;}
  else if(a==="rnext"){V.qi++;V.picked=null;}
  else if(a==="wfix"){const s=ST.s[X.id];s.txt=$("#kxTxt").value;save();const L=HE()?"Hebräisch":"Kroatisch";
    V.fix=`Ich lerne ${L} und möchte Niveau B2 erreichen. Bitte korrigiere meinen Text. Aufgabe war: ${X.zadatak_de||""}\n\n1. Zeig jeden Fehler (Grammatik, Wortwahl, ${HE()?"Rechtschreibung":"Fälle, Aspekt, Rechtschreibung"}) mit der richtigen Form und einer kurzen Erklärung auf Deutsch.\n2. Schreib den ganzen Text einmal korrigiert.\n3. Schlag 3 Formulierungen vor, die mehr nach B2 klingen.\n4. Schätze das Niveau (A2 bis C1) und sag, was mir zu B2 noch fehlt.\n\nMein Text:\n${s.txt}`;
    V.fixok=0;try{navigator.clipboard.writeText(V.fix).then(()=>{V.fixok=1;render();}).catch(()=>{});}catch(e){}window.open("https://claude.ai/new","_blank","noopener");}
  else if(a==="wdone"){const s=ST.s[X.id];s.txt=$("#kxTxt").value;if(!s.done&&O.earn)O.earn(5);s.done=1;save();V=null;O.back&&O.back();return;}
  else if(a==="tdue"||a==="tnew"){const ids=X.ids||[];let pick=a==="tdue"?shuffle(ids.filter(i=>{const s=ST.t[i];return s&&s[1]<=today();})).slice(0,20):ids.filter(i=>!ST.t[i]).slice(0,10);
    if(a==="tnew")pick.forEach(i=>ST.t[i]=[0,today()]);save();V.items=pick.map(i=>D.T[i]).filter(Boolean).map(x=>({id:x.id,q:x.de,a:fem()&&x.af?x.af:x.a,an:fem()&&x.anf?x.anf:x.an}));V.i=0;V.right=0;V.res=null;}
  else if(a==="tchk"){const it=V.items[V.i];const r=check($("#kxIn").value,it.a);r.your=$("#kxIn").value;V.res=r;if(r.ok)V.right++;const s=ST.t[it.id]||[0,0];s[0]=r.ok===2?Math.min(6,s[0]+1):r.ok===1?s[0]:Math.max(0,s[0]-2);s[1]=today()+IV[s[0]];ST.t[it.id]=s;if(r.ok&&O.earn)O.earn(r.ok);save();}
  else if(a==="tnext"){V.i++;V.res=null;}
  else if(a==="iwr"){const it=V.items[V.i];V.right++;const s=ST.t[it.id];if(s){s[0]=Math.min(6,(s[0]||0)+2);s[1]=today()+IV[s[0]];}save();V.i++;V.res=null;}
  else if(a==="tback"){V.items=null;}
  else if(a==="squiz"){const all=(X.ids||[]).map(i=>D.U[i]).filter(Boolean);const pool=Object.values(D.U);const pick=shuffle(all.filter(x=>!ST.u[x.id]).concat(shuffle(all))).slice(0,Math.min(10,all.length));
    V.qs=pick.filter((x,i,a)=>a.indexOf(x)===i).map(x=>({x,o:shuffle([x.de].concat(shuffle(pool.filter(y=>y.de!==x.de)).slice(0,3).map(y=>y.de)))}));V.qi=0;V.right=0;V.picked=null;V.saved=0;}
  else if(a==="spick"){const q=V.qs[V.qi];V.picked=+el.dataset.i;if(q.o[V.picked]===q.x.de){V.right++;ST.u[q.x.id]=1;save();}}
  else if(a==="snext"){V.qi++;V.picked=null;}
  else if(a==="sback"){V.qs=null;}
  render();}
function render(){const h=(R[V.x.type]||(()=>""))();C.innerHTML=`<div class="kx">${h}</div>`;bind();if(O.after)O.after();window.scrollTo(0,0);}
function bind(){
  C.querySelectorAll("[data-xa]").forEach(b=>b.onclick=()=>act(b.dataset.xa,b));
  C.querySelectorAll("[data-say]").forEach(b=>b.onclick=()=>O.speak&&O.speak(b.dataset.say));
  C.querySelectorAll("[data-gl]").forEach(s=>s.onclick=()=>{const g=V.x.gl[+s.dataset.gl];$("#kxGl").innerHTML=`<b>${show(g.w)}</b> = ${esc(g.de)}`;});
  const inp=$("#kxIn");if(inp){bindKb(inp);inp.focus();inp.onkeydown=e=>{if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();const b=C.querySelector('[data-xa="gchk"],[data-xa="dchk"],[data-xa="tchk"]');b&&b.click();}};}
  const nx=$("#kxNext");if(nx)nx.focus();
  const tx=$("#kxTxt");if(tx){bindKb(tx);const wc=()=>{const n=tx.value.trim()?tx.value.trim().split(/\s+/).length:0;$("#kxWc").textContent=n+" ✎";ST.s[V.x.id].txt=tx.value;};tx.oninput=()=>{wc();clearTimeout(tx._t);tx._t=setTimeout(save,800);};wc();}
  C.querySelectorAll("[data-ck]").forEach(c=>c.onchange=()=>{const s=ST.s[V.x.id];s.ck=s.ck||[];s.ck[+c.dataset.ck]=c.checked?1:0;save();});}
const CSS=`.kx{max-width:720px;margin:0 auto 30px;padding:10px 14px 24px;background:var(--surface,var(--card,#fffaf0));color:var(--ink,inherit);border-radius:22px;box-shadow:0 10px 26px rgba(22,50,61,.12)}.kx-top{display:flex;align-items:center;gap:10px;margin:6px 0 10px;flex-wrap:wrap}.kx-top b{font-size:18px;flex:1}
.kx-back{background:none;border:0;color:inherit;font:inherit;padding:10px 4px;cursor:pointer;opacity:.8}.kx-note{font-size:13px;opacity:.75;margin:6px 0}.kx-tr{display:block;font-size:13px;opacity:.7}
.kx-bar{height:6px;background:rgba(127,127,127,.25);border-radius:3px;overflow:hidden;margin:4px 0 8px}.kx-bar i{display:block;height:100%;background:currentColor;opacity:.7}
.kx-card{padding:12px 14px;border-radius:12px;border:1px solid rgba(127,127,127,.3);margin:10px 0}.kx-card p{margin:6px 0}.kx-uvod{background:rgba(127,127,127,.08)}.kx-tb{border-collapse:collapse;margin:6px 0;font-size:14px}.kx-tb td{border:1px solid rgba(127,127,127,.35);padding:4px 8px}
.kx-ex{margin:6px 0}.kx-ex small{display:block;opacity:.7}.kx-he{font-size:1.25em;line-height:1.6}.kx-q{font-size:18px}.kx-de{font-size:13px;opacity:.8;margin-top:4px}.kx-de summary{cursor:pointer;list-style:none}
.kx-in{width:100%;font:inherit;font-size:17px;padding:12px;border-radius:10px;border:1px solid rgba(127,127,127,.5);background:transparent;color:inherit;margin:8px 0;box-sizing:border-box}
.kx-btn{display:block;width:100%;padding:14px;margin:8px 0;border-radius:14px;border:0;font:inherit;font-weight:700;cursor:pointer;background:var(--sea,var(--acc,#2e6f8e));color:#fff;box-shadow:0 3px 0 rgba(0,0,0,.18)}.kx-btn.sec{background:rgba(127,127,127,.18);color:inherit}
.kx-fb{padding:12px 14px;border-radius:12px;margin:10px 0}.kx-fb.ok{background:rgba(40,160,80,.15)}.kx-fb.almost{background:rgba(230,160,0,.18)}.kx-fb.no{background:rgba(220,60,50,.15)}
.kx-pill{display:inline-block;font-size:12px;padding:2px 8px;border-radius:9px;border:1px solid rgba(127,127,127,.5)}.kx-hearts{flex:1}
.kx-tiles{display:flex;flex-wrap:wrap;gap:10px;margin:12px 0}.kx-tiles button{flex:1 1 40%;padding:16px 10px;font:inherit;font-size:18px;border-radius:14px;border:2px solid rgba(127,127,127,.4);background:rgba(127,127,127,.08);color:inherit;cursor:pointer;box-shadow:0 3px 0 rgba(0,0,0,.15)}
.kx-log{margin:8px 0}.kx-phone{border-left:4px solid #2e6f8e;padding-left:8px}.kx-ring{font-weight:600;margin:6px 0}.kx-npc,.kx-mine{padding:10px 12px;border-radius:12px;margin:8px 0;max-width:92%}.kx-npc{background:rgba(127,127,127,.12)}.kx-npc small{display:block;opacity:.7}.kx-mine{background:rgba(46,111,142,.18);margin-inline-start:auto}
.kx-me{margin:10px 0 0}.kx-say{border:0;background:none;color:inherit;cursor:pointer;padding:4px 8px}
.kx-text{line-height:1.7;font-size:17px}.kx-gl{text-decoration:underline dotted;cursor:pointer}.kx-opts button{display:block;width:100%;text-align:start;padding:12px;margin:6px 0;border-radius:10px;border:1px solid rgba(127,127,127,.4);background:none;color:inherit;font:inherit;cursor:pointer}
.kx-opts .ok{background:rgba(40,160,80,.2)}.kx-opts .no{background:rgba(220,60,50,.18)}.kx-chk{display:block;margin:6px 0}.kx-h2{margin:14px 0}
.kx-kb{display:flex;flex-direction:column;gap:4px;margin:4px 0}.kx-kb div{display:flex;gap:4px;justify-content:center;direction:ltr}.kx-kb button{min-width:30px;padding:9px 0;flex:1;max-width:40px;border-radius:7px;border:1px solid rgba(127,127,127,.4);background:rgba(127,127,127,.08);color:inherit;font-size:17px}.kx-kb .kx-sp{max-width:none;flex:4;font-size:14px}
.kx-vid{position:relative;padding-top:56.25%;border-radius:12px;overflow:hidden;background:#000}.kx-vid iframe{position:absolute;inset:0;width:100%;height:100%;border:0}
.rx-row{display:flex;gap:10px;align-items:center;width:100%;text-align:start;padding:12px;border:0;border-bottom:1px solid rgba(127,127,127,.25);background:none;color:inherit;font:inherit;cursor:pointer}.rx-row[disabled]{opacity:.45;cursor:default}.rx-row .rx-i{font-size:20px}.rx-row .rx-t{flex:1}`;
function css(){if(!document.getElementById("kxCss")){const s=document.createElement("style");s.id="kxCss";s.textContent=CSS;document.head.appendChild(s);}}
function init(opts){O=opts;D=opts.data||{};ST=opts.state;st();css();}
function open(el,id,opts){init(opts);C=el;if(V&&V.x&&V.x.id===id&&V.live){render();return;}const x=byId(id);if(!x){O.back&&O.back();return;}V={x,live:1};render();}
window.REISE_UI={init,open,list:(p)=>list(p),gameFor:(p,k)=>gameFor(p,k),isDoneId:id=>{const x=byId(id);return x?isDone(x):false;},u:k=>u(k),_norm:norm};
})();
