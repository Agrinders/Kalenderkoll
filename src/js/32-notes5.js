/* ---------- Notes, round 5 ----------
   Undo and redo, earlier versions, sub-points, who does what, dates and reminders on points, comments, moving points
   to another list or note, swiping a point away, hiding ticked points, quantities, templates, a code lock for private
   notes, "Maya är här", notes linked to events, picture captions and cropping, link icons and titles, and notes in
   their own place in the side menu. */

/* A small window with one text field. Resolves with the text, or null for Avbryt. */
function askText(title,sub,val,ph,o){o=o||{};return new Promise(res=>{askOpts(title,sub,[]).then(v=>{const i=document.getElementById("at_in");res(v==="ok"&&i?i.value:null)});
  $("sc_o").innerHTML=`<input id="at_in" class="field nlname" type="${o.type||"text"}"${o.num?' inputmode="numeric" pattern="[0-9]*"':""} maxlength="${o.max||300}" placeholder="${esc(ph||"")}" enterkeyhint="done" autocomplete="off"><button type="button" class="btn wide" data-sco="ok">${esc(o.ok||tx("Klar","Done"))}</button>`;
  const i=$("at_in");i.value=val||"";i.onkeydown=e=>{if(e.key==="Enter"){e.preventDefault();closeSC("ok")}};setTimeout(()=>{i.focus();try{i.select()}catch(e){}},120)})}
const LS={get(k,d){try{const v=localStorage.getItem("kalenderkoll."+k);return v===null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem("kalenderkoll."+k,JSON.stringify(v))}catch(e){}}};
const dueTxt=iso=>{const n=dn(iso),t=todayN();return n===t?tx("Idag","Today"):n===t+1?tx("Imorgon","Tomorrow"):n===t-1?tx("Igår","Yesterday"):fmtD(n,{day:"numeric",month:"short"})};

/* ---------- Points: sub-points, who, date, comment, quantity ---------- */
const _mb32=mmBlock;mmBlock=function(b){const d=_mb32(b);
  if(b.t==="c"){if(b.in)d.dataset.in=String(b.in);if(b.w)d.dataset.w=b.w;if(b.due)d.dataset.due=b.due;if(b.cm){d.dataset.cm=b.cm;if(b.cmb)d.dataset.cmb=b.cmb}if(b.oq)d.dataset.oq="1";
    const q=document.createElement("input");q.className="mbqt";q.type="text";q.maxLength=12;q.placeholder=tx("antal","qty");q.setAttribute("aria-label",tx("Antal","Quantity"));q.value=b.qt||"";
    const f=d.querySelector(".mbf");if(f)f.after(q);else d.appendChild(q);chipPaint(d)}
  if(b.t==="lh"&&b.oq)d.dataset.oq="1";
  if(b.t==="l"&&b.u)linkPaint(d,b);
  if(b.t==="i"){if(b.cap)d.dataset.cap=b.cap;if(b.ar)d.dataset.ar=b.ar;const box=d.querySelector(".mbim");if(box){const c=document.createElement("input");c.className="mbcap";c.type="text";c.maxLength=200;c.placeholder=tx("Skriv en bildtext","Write a caption");c.value=b.cap||"";box.after(c)}}
  return d};
const _ie32=itemExtra;itemExtra=function(d){const o=_ie32(d);if(+d.dataset.in===1||+d.dataset.in===2)o.in=+d.dataset.in;if(d.dataset.w==="a"||d.dataset.w==="b")o.w=d.dataset.w;
  if(d.dataset.due)o.due=d.dataset.due;if(d.dataset.cm){o.cm=d.dataset.cm;if(d.dataset.cmb)o.cmb=d.dataset.cmb}if(d.dataset.oq)o.oq=1;
  const q=d.querySelector(".mbqt");if(q&&q.value.trim())o.qt=q.value.trim();return o};
/* The small things on a point's line: who does it and its date; a comment goes on its own line under it. */
function chipPaint(d){const key=[d.dataset.w,d.dataset.due,d.classList.contains("done"),d.dataset.cm,d.dataset.cmb,todayN(),S.lang].join("|");if(d._ck===key)return;d._ck=key;let c=d.querySelector(".mbch");const w=d.dataset.w,due=d.dataset.due;
  if(!w&&!due){if(c)c.remove()}else{if(!c){c=document.createElement("span");c.className="mbch";const q=d.querySelector(".mbqt")||d.querySelector(".mbf");if(q)q.after(c);else d.appendChild(c)}
    const late=due&&dn(due)<todayN()&&!d.classList.contains("done"),now=due&&dn(due)===todayN();
    c.innerHTML=(due?`<button type="button" class="mbdue${late?" late":now?" now":""}" data-it="due"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="5.5" width="16" height="14.5" rx="3"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4"/></svg>${esc(dueTxt(due))}</button>`:"")+
      (w?`<button type="button" class="mbwdo" data-it="who" style="--wc:${pvar(w)}" aria-label="${esc(tx("Gör det: ","Doing it: ")+pname(w))}">${esc((pname(w)[0]||"?").toUpperCase())}</button>`:"")}
  let m=d.querySelector(".mbcm");const cm=d.dataset.cm;
  if(!cm){if(m)m.remove()}else{if(!m){m=document.createElement("button");m.type="button";m.className="mbcm";m.dataset.it="cm";d.appendChild(m)}
    const by=d.dataset.cmb;m.style.setProperty("--wc",pvar(by||"g"));m.innerHTML=`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5.5h14a1.5 1.5 0 0 1 1.5 1.5v8.5A1.5 1.5 0 0 1 19 17h-8l-4.5 3.5V17H5a1.5 1.5 0 0 1-1.5-1.5V7A1.5 1.5 0 0 1 5 5.5z"/></svg>${by?`<b>${esc(pname(by))}:</b> `:""}${esc(cm)}`}}
$("mm_body").addEventListener("click",e=>{const b=e.target.closest(".mbch [data-it],.mbcm");if(!b)return;e.preventDefault();e.stopPropagation();const d=b.closest(".mb");if(d)itemAct(b.dataset.it,d)},true);
/* Tab and Shift+Tab move a point in and out; Backspace on an empty sub-point moves it out first. */
addEventListener("keydown",e=>{const t=e.target,d=t&&t.closest&&t.closest("#mm_body>.mb-c");if(!d||!t.matches(".mbf>input"))return;
  if(e.key==="Tab"){e.preventDefault();e.stopPropagation();itemIndent(d,e.shiftKey?-1:1)}
  else if(e.key==="Backspace"&&!t.value&&+d.dataset.in>0){e.preventDefault();e.stopPropagation();itemIndent(d,-1)}},true);
function itemIndent(d,k){const v=Math.max(0,Math.min(2,(+d.dataset.in||0)+k));if(v)d.dataset.in=String(v);else delete d.dataset.in;mmChanged()}
/* A new point gets the same indent as the one it follows. */
const _ins32=mmInsert;mmInsert=function(b,after,focus){if(b&&b.t==="c"&&b.in===undefined){const at=after||mmCur();if(at&&at.dataset&&at.dataset.t==="c"&&+at.dataset.in)b={...b,in:+at.dataset.in}}return _ins32.apply(this,[b,after,focus].concat([].slice.call(arguments,3)))};
$("mm_body").addEventListener("input",e=>{const t=e.target;if(t.classList&&t.classList.contains("mbcap")){const d=t.closest(".mb");if(t.value.trim())d.dataset.cap=t.value.slice(0,200);else delete d.dataset.cap}});

/* ---------- Per list: quantity, hide ticked, untick all ---------- */
var LSOPEN=false;let HDONE=new Set(LS.get("hidedone",[]));
const _ip32=itemsPaint;itemsPaint=function(){_ip32();const body=$("mm_body"),seen=new Set();
  body.querySelectorAll(":scope>.mb-lh .mbhid").forEach(x=>x.remove());
  body.querySelectorAll(":scope>.mb-c").forEach(c=>{if(seen.has(c))return;const G=mmGroup(c).filter(x=>x.dataset.t==="c");G.forEach(x=>seen.add(x));if(!G.length)return;
    const F=flagHolder(G[0]),oq=!!(F&&F.dataset.oq),hd=!!(F&&HDONE.has(F.dataset.b));let nh=0;
    G.forEach(x=>{x.classList.toggle("showq",oq);const a=document.activeElement,h=hd&&x.classList.contains("done")&&Date.now()-(+x.dataset.dt||0)>700&&!(a&&x.contains(a)&&a.matches("input,textarea"));x.classList.toggle("hdn",h);if(h)nh++;chipPaint(x)});
    if(F&&F.dataset.t==="lh"&&nh){const s=document.createElement("button");s.type="button";s.className="mbhid";s.textContent=tx(`${nh} klara dolda`,`${nh} done hidden`);const pg=F.querySelector(".mbsum");if(pg)pg.before(s);else F.appendChild(s)}})};
$("mm_body").addEventListener("click",e=>{const b=e.target.closest(".mbhid");if(!b)return;e.preventDefault();e.stopPropagation();const F=b.closest(".mb");HDONE.delete(F.dataset.b);LS.set("hidedone",[...HDONE]);itemsPaint()},true);
/* A ticked point in a list that hides ticked points slips away after a moment. */
$("mm_body").addEventListener("click",e=>{if(!e.target.closest(".mbck"))return;setTimeout(()=>{if(MM.open)itemsPaint()},900)});

/* ---------- The Lista menu: this point, and the list's extras ---------- */
const _lst32=mmLst;mmLst=function(open){_lst32(open);const f=$("mm_lst");if(f.hidden)return;const d=mmTarget();
  const F=d&&(d.dataset.t==="c"||d.dataset.t==="lh")?flagHolder(d):null;
  if(F){const sw=(k,l,sub,on,attr)=>`<button type="button" class="mmsw${on?" on":""}" ${attr}><span><b>${l}</b><small>${sub}</small></span><i></i></button>`;
    f.insertAdjacentHTML("beforeend",sw("oq",tx("Antal","Quantity"),tx("Hur många, t.ex. 2 st eller 500 g","How many, e.g. 2 or 500 g"),!!F.dataset.oq,'data-flag="oq"')+
      sw("hd",tx("Dölj klara","Hide done"),tx("Bockade punkter göms (bara på din telefon)","Ticked points are hidden (only on your phone)"),HDONE.has(F.dataset.b),"data-hd")+
      `<button type="button" class="mmunt" data-unt><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12a8 8 0 1 0 2.4-5.7M4 4v4.5h4.5"/></svg>${tx("Avbocka alla","Untick all")}</button>`);
    /* The list's extras fold away, so the menu stays short. */
    const ps=[...f.children].find(x=>x.tagName==="P"&&x.nextElementSibling&&x.nextElementSibling.matches('[data-flag]'));if(ps){const dt=document.createElement("details");dt.className="mmmore";if(LSOPEN)dt.open=true;
      dt.innerHTML=`<summary><span><b>${tx("Listans tillval","List extras")}</b><small>${tx("Beskrivning, kostnad, antal, dölj klara","Description, cost, quantity, hide done")}</small></span></summary>`;ps.before(dt);let x=ps.nextElementSibling;ps.remove();while(x){const n=x.nextElementSibling;dt.appendChild(x);x=n}
      dt.addEventListener("toggle",()=>{LSOPEN=dt.open})}}
  if(d&&d.dataset.t==="c"){const B=(k,ic,l,bad)=>`<button type="button" data-it="${k}"${bad?' class="bad"':""}><svg viewBox="0 0 24 24" aria-hidden="true">${ic}</svg><span>${l}</span></button>`;
    const nm=(d.querySelector(".mbf>input")||{}).value||"";
    f.insertAdjacentHTML("afterbegin",`<p>${tx("Den här punkten","This point")}${nm.trim()?`: <b>${esc(nm.trim().slice(0,40))}</b>`:""}</p><div class="mmit5">`+
      B("in",'<path d="M4 6h16M10 12h10M10 18h10M4 10l3 2-3 2"/>',tx("Indrag","Indent"))+
      B("out",'<path d="M4 6h16M10 12h10M10 18h10M7 10l-3 2 3 2"/>',tx("Ut","Outdent"))+
      B("who",'<circle cx="12" cy="8.5" r="3.5"/><path d="M5 19.5c.8-3.3 3.6-5 7-5s6.2 1.7 7 5"/>',tx("Vem gör det","Who does it"))+
      B("due",'<rect x="4" y="5.5" width="16" height="14.5" rx="3"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4"/>',tx("Datum","Date"))+
      B("cm",'<path d="M5 5.5h14a1.5 1.5 0 0 1 1.5 1.5v8.5A1.5 1.5 0 0 1 19 17h-8l-4.5 3.5V17H5a1.5 1.5 0 0 1-1.5-1.5V7A1.5 1.5 0 0 1 5 5.5z"/>',tx("Kommentar","Comment"))+
      B("mv",'<path d="M5 12h13M13 7l5 5-5 5"/>',tx("Flytta till…","Move to…"))+
      B("ev",'<rect x="4" y="5.5" width="16" height="14.5" rx="3"/><path d="M4 10h16M12 13v5M9.5 15.5h5"/>',tx("Gör till händelse","Make an event"))+
      B("del",'<path d="M5 7h14M10 7V5h4v2M7 7l1 12h8l1-12"/>',tx("Ta bort","Delete"),true)+`</div>`)}};
$("mm_lst").addEventListener("click",e=>{const d=mmTarget();let b;
  if(b=e.target.closest("[data-it]")){e.stopPropagation();if(!d)return;const k=b.dataset.it;mmLst(false);itemAct(k,d);return}
  if(b=e.target.closest("[data-hd]")){const F=flagHolder(d);if(!F)return;const id=F.dataset.b;if(HDONE.has(id))HDONE.delete(id);else HDONE.add(id);LS.set("hidedone",[...HDONE]);b.classList.toggle("on",HDONE.has(id));itemsPaint();return}
  if(b=e.target.closest("[data-unt]")){const G=d?mmGroup(d).filter(x=>x.dataset.t==="c"):[];let n=0;G.forEach(x=>{if(x.classList.contains("done")){n++;x.classList.remove("done");const ck=x.querySelector(".mbck");if(ck)ck.classList.remove("on");delete x.dataset.db;delete x.dataset.dt;if(typeof whoPaint==="function")whoPaint(x)}});
    mmLst(false);if(n){mmChanged();itemsPaint();toast(tx(`${n} punkter avbockade`,`${n} points unticked`),2000)}return}});
/* The new-list window gets Antal too. */
const _nla32=newListAsk;newListAsk=function(at){_nla32(at);const box=$("sc_o").querySelector(".nlf");if(box)box.insertAdjacentHTML("beforeend",`<button type="button" class="mmsw" data-nlf="oq"><span><b>${tx("Antal","Quantity")}</b><small>${tx("Hur många av varje sak","How many of each thing")}</small></span><i></i></button>`)};
const _mnl32=makeNamedList;makeNamedList=function(at,name,st){_mnl32(at,name,st);if(st&&st.oq){const c=mmCur(),F=c?flagHolder(c):null;if(F){F.dataset.oq="1";F._sig="";mmChanged();itemsPaint()}}};

/* What a point can do. */
async function itemAct(k,d){if(!d||!d.isConnected||!MM.open)return;const txt=((d.querySelector(".mbf>input")||{}).value||"").trim();
  if(k==="in"||k==="out"){itemIndent(d,k==="in"?1:-1);return}
  if(k==="who"){const v=await askOpts(tx("Vem gör det?","Who does it?"),txt,[["a",pname("a"),""],["b",pname("b"),""],["x",tx("Ingen särskild","Nobody in particular"),""]]);if(!v||!d.isConnected)return;
    if(v==="x")delete d.dataset.w;else d.dataset.w=v;chipPaint(d);mmChanged();return}
  if(k==="due"){const el=document.createElement("div");el.innerHTML="<span></span>";el.value=d.dataset.due||"";el.dataset.base=d.dataset.due||nd(todayN());
    el.addEventListener("change",()=>{if(!d.isConnected)return;if(el.value)d.dataset.due=el.value;else delete d.dataset.due;chipPaint(d);mmChanged();if(el.value){askNotify();toast(tx("Du påminns kl 9 den dagen · och den syns i kalendern","You're reminded at 9 that day · and it shows in the calendar"),3000)}});openDP(el);return}
  if(k==="cm"){const v=await askText(tx("Kommentar","Comment"),txt,d.dataset.cm||"",tx("Skriv en fråga eller kommentar","Write a question or comment"));if(v===null||!d.isConnected)return;
    if(v.trim()){d.dataset.cm=v.trim().slice(0,300);d.dataset.cmb=ME||"a"}else{delete d.dataset.cm;delete d.dataset.cmb}chipPaint(d);mmChanged();return}
  if(k==="ev"){mmSave();openES(null,null,{n:txt,d:d.dataset.due||nd(todayN()),ad:!0,memo:MM.id});return}
  if(k==="del"){itemDrop(d);return}
  if(k==="mv")itemMove(d)}
/* Removing a point, with Ångra. The point comes back with a new id, so nothing that already counts it as removed hides it. */
function itemDrop(d){const all=mmRead(),b=all.find(x=>x.b===d.dataset.b),prev=d.previousElementSibling,next=d.nextElementSibling;d.remove();mmChanged();
  const t=toast(tx("Punkten togs bort","The point was removed")+(b&&b.x?" · "+b.x:""));if(!t||!b)return;const u=document.createElement("button");u.className="tundo";u.textContent=tx("Ångra","Undo");
  u.onclick=ev=>{ev.stopPropagation();dropToast(t);if(!MM.open)return;const n=mmBlock({...b,b:bid(),tm:Date.now()});n._u=Date.now();
    if(prev&&prev.isConnected)prev.after(n);else if(next&&next.isConnected)next.before(n);else $("mm_body").appendChild(n);mmChanged();itemsPaint()};
  clearTimeout(t._t);t._t=setTimeout(()=>dropToast(t),6000);t.appendChild(u)}
/* Moving a point to another list in the note, or to a list in another note. */
async function itemMove(d){const here=new Set(mmGroup(d)),heads=[];const seen=new Set();let ln=0;
  $("mm_body").querySelectorAll(":scope>.mb-c,:scope>.mb-lh").forEach(x=>{if(seen.has(x))return;const G=mmGroup(x);G.forEach(y=>seen.add(y));if(!G.length)return;ln++;if(G.includes(d))return;
    const h=G[0].dataset.t==="lh"?G[0]:G[0].previousElementSibling&&G[0].previousElementSibling.dataset.t==="lh"?G[0].previousElementSibling:null,nm=h?(h.querySelector("input").value.trim()||tx("Lista utan namn","Unnamed list")):tx(`Lista ${ln}`,`List ${ln}`);heads.push([G,nm])});
  const others=MEMOS.filter(m=>!m.del&&m.id!==MM.id).sort((a,b)=>b.up-a.up).slice(0,8);
  const v=await askOpts(tx("Flytta till…","Move to…"),((d.querySelector(".mbf>input")||{}).value||"").trim(),[...heads.map(([G,nm],i)=>["h"+i,nm,tx("I den här anteckningen","In this note")]),...others.map(m=>["m"+m.id,m.ti.trim()||tx("Utan rubrik","Untitled"),tx("En annan anteckning","Another note")])]);
  if(!v||!d.isConnected||!MM.open)return;
  if(v[0]==="h"){const G=heads[+v.slice(1)][0].filter(x=>x.dataset.t==="c"),last=G[G.length-1]||heads[+v.slice(1)][0][0];if(!last)return;const m=G[0]&&G[0].dataset.m;
    if(m)d.dataset.m=m;else delete d.dataset.m;if(m){d.classList.remove("done");const ck=d.querySelector(".mbck");if(ck)ck.classList.remove("on")}d._u=Date.now();last.after(d);mmChanged();itemsPaint();toast(tx("Flyttad","Moved"),1600);return}
  const id=v.slice(1),m=MEMOS.find(x=>x.id===id);if(!m)return;const b=mmRead().find(x=>x.b===d.dataset.b);if(!b)return;
  d.remove();mmChanged();const nb={...b,b:bid(),tm:Date.now()};delete nb.od;delete nb.op;delete nb.oq;
  const bl=[...m.bl];let at=-1;bl.forEach((x,i)=>{if(x.t==="c")at=i});if(at>=0){const lm=bl[at].m;if(lm)nb.m=lm;else delete nb.m}else delete nb.m;bl.splice(at>=0?at+1:bl.length,0,nb);
  const nm={...m,bl,up:Date.now(),ub:ME||m.ub};const i=MEMOS.findIndex(x=>x.id===id);MEMOS[i]=nm;put("memo_"+id,memoDoc(nm));
  const t=toast(tx("Flyttad till ","Moved to ")+(m.ti.trim()||tx("anteckningen","the note"))),o=document.createElement("button");o.className="tundo";o.textContent=tx("Öppna","Open");
  o.onclick=ev=>{ev.stopPropagation();dropToast(t);closeMM();setTimeout(()=>openMM(id),260)};if(t){clearTimeout(t._t);t._t=setTimeout(()=>dropToast(t),5000);t.appendChild(o)}}

/* ---------- Swipe a point to the left to remove it ---------- */
(()=>{let S0=null;const body=$("mm_body");
  body.addEventListener("touchstart",e=>{const d=e.target.closest(".mb-c");if(!d||d.parentElement!==body||e.touches.length!==1||e.target.closest(".mbgrip,.mbck,.mbch,.mbcm,.mbnew"))return;const t=e.touches[0];S0={d,x:t.clientX,y:t.clientY,on:false,dx:0}},{passive:true});
  body.addEventListener("touchmove",e=>{if(!S0)return;const t=e.touches[0],dx=t.clientX-S0.x,dy=t.clientY-S0.y;
    if(!S0.on){if(Math.abs(dy)>10&&Math.abs(dy)>Math.abs(dx)){S0=null;return}if(dx<-14&&Math.abs(dx)>Math.abs(dy)*1.6){S0.on=true;S0.d.classList.add("swp");const a=document.activeElement;if(a&&S0.d.contains(a))a.blur()}else return}
    e.preventDefault();S0.dx=Math.min(0,dx);S0.d.style.transform=`translateX(${S0.dx}px)`;S0.d.classList.toggle("swgo",S0.dx<-Math.min(140,S0.d.clientWidth*.38))},{passive:false});
  const end=()=>{if(!S0)return;const s=S0;S0=null;if(!s.on)return;const go=s.dx<-Math.min(140,s.d.clientWidth*.38);
    if(go){s.d.style.transition="transform .18s ease,opacity .18s ease";s.d.style.transform="translateX(-100%)";s.d.style.opacity="0";setTimeout(()=>{s.d.style.cssText="";s.d.classList.remove("swp","swgo");itemDrop(s.d)},170)}
    else{s.d.style.transition="transform .2s ease";s.d.style.transform="";setTimeout(()=>{s.d.style.transition="";s.d.classList.remove("swp","swgo")},210)}};
  body.addEventListener("touchend",end);body.addEventListener("touchcancel",end)})();

/* ---------- Undo and redo while writing ---------- */
var UNDO={s:[],i:-1,t:0,busy:false};
const undoSnap=()=>({ti:$("mm_ti").value,bl:mmRead().map(b=>{const{tm,...r}=b;return r})});
function undoTake(){if(!MM.open||!MM.m||UNDO.busy)return;const s=undoSnap(),j=JSON.stringify(s);if(UNDO.s[UNDO.i]&&JSON.stringify(UNDO.s[UNDO.i])===j)return;
  UNDO.s=UNDO.s.slice(0,UNDO.i+1);UNDO.s.push(s);if(UNDO.s.length>80)UNDO.s.shift();UNDO.i=UNDO.s.length-1;undoPaint()}
function undoPaint(){const u=$("mm_un"),r=$("mm_re");if(!u)return;u.disabled=UNDO.i<=0;r.disabled=UNDO.i>=UNDO.s.length-1}
/* Putting a snapshot back: every line that differs counts as just changed, so a merge never brings the old text back. */
function mmApply(s){if(!MM.open||!MM.m)return;const before=new Map(mmRead().map(b=>[b.b,b])),th=MEMOS.find(x=>x.id===MM.id),gone=new Set([...(MM.m.gone||[]),...((th&&th.gone)||[])]),now=Date.now();
  const bl=s.bl.map(b=>{const x={...b},y=before.get(x.b);if(gone.has(x.b)&&!y){x.b=bid();x.tm=now}else x.tm=y&&mbSig(y)===mbSig(x)?y.tm||now:now;return x});
  UNDO.busy=true;MM.m={...MM.m,ti:s.ti,bl};const k=MM.lastKey;mmPaint();MM.lastKey=k;$("mm_ti").value=s.ti;mmChanged();UNDO.busy=false;undoPaint()}
function mmUndo(k){clearTimeout(UNDO.t);undoTake();const j=UNDO.i+k;if(j<0||j>=UNDO.s.length)return;UNDO.i=j;mmApply(UNDO.s[j])}
(()=>{const f=$("mm_find");if(!f)return;f.insertAdjacentHTML("beforebegin",`<button class="ib mmur" id="mm_un" type="button" disabled aria-label="${esc(tx("Ångra","Undo"))}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 14 4.5 9.5 9 5"/><path d="M4.5 9.5H14a5.5 5.5 0 0 1 0 11h-3"/></svg></button><button class="ib mmur" id="mm_re" type="button" disabled aria-label="${esc(tx("Gör om","Redo"))}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 14 4.5-4.5L15 5"/><path d="M19.5 9.5H10a5.5 5.5 0 0 0 0 11h3"/></svg></button>`);
  ["mm_un","mm_re"].forEach((id,i)=>{const b=$(id);b.addEventListener("mousedown",e=>e.preventDefault());b.onclick=()=>mmUndo(i?1:-1)})})();
const _chg32=mmChanged;mmChanged=function(){_chg32.apply(this,arguments);if(!UNDO.busy){clearTimeout(UNDO.t);UNDO.t=setTimeout(undoTake,650)}tplPaint()};
const _open32=openMM;openMM=function(id){
  /* A private note behind a code asks for the code first. */
  const m=id&&MEMOS.find(x=>x.id===id);if(m&&m.priv&&pinSet()&&!PINOK){pinAsk().then(ok=>{if(ok)openMM(id)});return}
  _open32.apply(this,arguments);UNDO={s:[],i:-1,t:0,busy:false};if(MM.m){undoTake();verKeep(true);presWrite();tipMove()}undoPaint();tplPaint()};

/* ---------- Earlier versions (kept on this phone) ---------- */
function mmVerAll(){return LS.get("ver",{})}
function verKeep(force){if(!MM.m||!MM.m.at)return;const m=MEMOS.find(x=>x.id===MM.id);if(!m||memoEmpty(m))return;const A=mmVerAll(),L=A[m.id]||[],last=L[L.length-1],key=memoKey(m);
  if(last&&last.k===key)return;if(!force&&last&&Date.now()-last.at<180000)return;
  L.push({at:Date.now(),by:m.ub||m.by||"",k:key,ti:m.ti,bl:m.bl.map(b=>{const{tm,...r}=b;return r})});A[m.id]=L.slice(-25);
  const ids=Object.keys(A).sort((a,b)=>(A[b][A[b].length-1]||{}).at-(A[a][A[a].length-1]||{}).at);ids.slice(40).forEach(i=>delete A[i]);
  try{localStorage.setItem("kalenderkoll.ver",JSON.stringify(A))}catch(e){ids.slice(20).forEach(i=>delete A[i]);LS.set("ver",A)}}
const _save32=mmSave;mmSave=function(){const r=_save32.apply(this,arguments);try{verKeep(false)}catch(e){}if(typeof remSched==="function")remSched();return r};
async function verOpen(){if(!MM.m)return;mmSave();const L=(mmVerAll()[MM.id]||[]).slice().reverse(),cur=memoKey(MEMOS.find(x=>x.id===MM.id)||MM.m);
  const opts=L.filter(v=>v.k!==cur).slice(0,15).map((v,i)=>{const C=v.bl.filter(b=>b.t==="c"),txt=v.bl.filter(b=>b.t==="p"||b.t==="c").map(b=>b.x).join(" ").replace(/\s+/g," ").trim();
    return[String(L.indexOf(v)),whenTxt(v.at)+(v.by?" · "+pname(v.by):""),(v.ti.trim()?v.ti.trim()+" · ":"")+(C.length?C.length+tx(" punkter · "," points · "):"")+txt.slice(0,60)]});
  if(!opts.length){toast(tx("Inga tidigare versioner på den här telefonen än","No earlier versions on this phone yet"),2500);return}
  const v=await askOpts(tx("Tidigare versioner","Earlier versions"),tx("Välj en version att gå tillbaka till. Det du har nu sparas som en version först.","Pick a version to go back to. What you have now is saved as a version first."),opts);
  if(v===null||!MM.open)return;const ver=L[+v];if(!ver)return;verKeep(true);undoTake();mmApply({ti:ver.ti,bl:ver.bl});undoTake();toast(tx("Versionen är återställd · Ångra med ↶","The version is restored · Undo with ↶"),3000)}

/* ---------- The ⋯ menu gets versions, linking to an event, and the code lock ---------- */
let MOREX=null;
const _ask32=askOpts;askOpts=function(title,sub,opts){if(MOREX&&opts&&opts.length){const x=MOREX;MOREX=null;const at=opts.findIndex(o=>o[0]==="del");opts=[...opts];opts.splice(at<0?opts.length:at,0,...x.opts);
    return _ask32.call(this,title,sub,opts).then(v=>{if(v&&x.keys.includes(v)){setTimeout(()=>x.run(v),0);return null}return v})}
  return _ask32.apply(this,arguments)};
(()=>{const b=$("mm_more"),prev=b.onclick;b.onclick=function(){if(!MM.m)return;const o=[["ver",tx("Tidigare versioner","Earlier versions"),tx("Gå tillbaka till hur anteckningen såg ut förut","Go back to how the note looked before")],
    ["evl",tx("Koppla till en händelse","Link to an event"),tx("Öppna anteckningen från händelsen i kalendern","Open the note from the event in the calendar")]];
  if(MM.m.priv)o.push(["pin",pinSet()?tx("Kodlås för privata","Code lock for private"):tx("Lås privata med kod","Lock private notes with a code"),pinSet()?tx("Ändra eller ta bort koden","Change or remove the code"):tx("Bara på den här telefonen","Only on this phone")]);
  MOREX={opts:o,keys:o.map(x=>x[0]),run:v=>{if(v==="ver")verOpen();else if(v==="evl")evLinkAsk();else if(v==="pin")pinMenu()}};const r=prev&&prev.apply(this,arguments);setTimeout(()=>{MOREX=null},0);return r}})();

/* ---------- Notes and events ---------- */
const evOfMemo=id=>EV.filter(e=>e.memo===id);
async function evLinkAsk(){if(!MM.m)return;mmSave();const n=todayN(),L=[];const seen=new Set();
  for(const o of between(n-1,n+90)){if(seen.has(o.e.id))continue;seen.add(o.e.id);L.push(o);if(L.length>=12)break}
  const v=await askOpts(tx("Koppla till en händelse","Link to an event"),tx("Händelsen får en knapp som öppnar anteckningen","The event gets a button that opens the note"),[["new",tx("Ny händelse…","New event…"),tx("Med anteckningens namn","With the note's name")],...L.map(o=>["e"+o.e.id,o.e.n,cap(fmtD(o.s,{weekday:"short",day:"numeric",month:"short"}))+(o.e.memo&&o.e.memo!==MM.id?" · "+tx("byter anteckning","replaces its note"):"")])]);
  if(!v||!MM.open)return;if(v==="new"){openES(null,null,{n:MM.m.ti.trim(),memo:MM.id});return}
  const e=EV.find(z=>z.id===v.slice(1));if(!e)return;saveEv({...e,memo:MM.id});mmMeta();toast(tx("Kopplad till ","Linked to ")+e.n,2000)}
/* In the event window: a row that opens the linked note, or links one. */
(()=>{const at=$("es").querySelector(".links");if(!at)return;const r=document.createElement("div");r.id="es_mm";r.className="esmm";at.before(r);
  r.addEventListener("click",async e=>{if(!ES)return;const b=e.target.closest("[data-esmm]");if(!b)return;const k=b.dataset.esmm;
    if(k==="open"){const id=ES.memo;closeES();openMM(id);return}
    if(k==="x"){ES.memo="";esMemoPaint();return}
    const L=MEMOS.filter(m=>!m.del&&!m.priv).sort((a,b)=>b.up-a.up).slice(0,12);
    const v=await askOpts(tx("Koppla en anteckning","Link a note"),"",[["new",tx("Ny anteckning","New note"),tx("Med händelsens namn","With the event's name")],...L.map(m=>["m"+m.id,m.ti.trim()||tx("Utan rubrik","Untitled"),whenTxt(m.up)])]);
    if(!v||!ES)return;if(v==="new"){const now=Date.now(),id=newId(),m={id,ti:$("es_n").value.trim()||tx("Anteckning","Note"),tu:now,gone:[],bl:[{t:"p",x:"",b:bid(),tm:0}],at:now,up:now,by:ME||"",ub:ME||""};MEMOS.push(m);put("memo_"+id,memoDoc(m));ES.memo=id}else ES.memo=v.slice(1);esMemoPaint()})})();
function esMemoPaint(){const r=$("es_mm");if(!r||!ES)return;const m=ES.memo&&MEMOS.find(x=>x.id===ES.memo&&!x.del);
  const ic='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3.5h7.5L19 8v11.5a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1v-15a1 1 0 0 1 1-1z"/><path d="M14 3.5V8h5M9 12.5h6M9 16h4"/></svg>';
  r.innerHTML=m?`<button type="button" class="esmmc" data-esmm="open">${ic}<span><small>${tx("Anteckning","Note")}</small><b>${esc(m.ti.trim()||tx("Utan rubrik","Untitled"))}</b></span><em>${tx("Öppna","Open")}</em></button><button type="button" class="esmmx" data-esmm="x" aria-label="${esc(tx("Ta bort kopplingen","Remove the link"))}">×</button>`
    :`<button type="button" class="esmma" data-esmm="add">${ic}${tx("Koppla en anteckning","Link a note")}</button>`}
const _pes32=paintES;paintES=function(){_pes32.apply(this,arguments);esMemoPaint()};
/* An event with a note shows a small note mark. */
const _evRow32=evRow;evRow=function(o){const h=_evRow32.apply(this,arguments);return o&&o.e&&o.e.memo&&MEMOS.some(m=>m.id===o.e.memo&&!m.del)?h.replace("</b>",'</b><em class="evmm" aria-label="'+esc(tx("Har en anteckning","Has a note"))+'"></em>'):h};
/* Points with a date show on that day, under "Från anteckningar". */
function dueOn(n){const iso=nd(n),L=[];MEMOS.forEach(m=>{if(m.del)return;m.bl.forEach(b=>{if(b.t==="c"&&b.due===iso&&String(b.x||"").trim())L.push([m,b])})});return L}
const _dayRows32=dayRows;dayRows=function(n){const h=_dayRows32.apply(this,arguments),L=dueOn(n);if(!L.length)return h;
  return h+`<div class="dsmm"><p>${tx("Från anteckningar","From notes")}</p>${L.map(([m,b])=>`<button type="button" class="dsmmi${b.d&&!b.m?" done":""}" data-mmgo="${esc(m.id)}" data-mmb="${esc(b.b)}"><i></i><span><b>${esc(b.x)}</b><small>${esc(m.ti.trim()||tx("Anteckning","Note"))}${b.w?" · "+esc(pname(b.w)):""}</small></span></button>`).join("")}</div>`};
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-mmgo]");if(!b)return;e.stopPropagation();const id=b.dataset.mmgo,bb=b.dataset.mmb;closeDS();openMM(id);
  setTimeout(()=>{const d=document.querySelector(`#mm_body>.mb[data-b="${CSS.escape(bb)}"]`);if(!d)return;d.scrollIntoView({block:"center"});d.classList.add("mbflash");setTimeout(()=>d.classList.remove("mbflash"),1600)},380)},true);
/* Reminders for dated points: at 9 in the morning, for points that are yours or nobody's in particular. */
function itemRems(now){const out=[],n0=todayN();MEMOS.forEach(m=>{if(m.del)return;m.bl.forEach(b=>{if(b.t!=="c"||!b.due||(b.d&&!b.m)||!String(b.x||"").trim()||(b.w&&b.w!==ME))return;const n=dn(b.due);if(n<n0||n>n0+21)return;
  const [y,mo,d]=ymd(n),at=new Date(y,mo,d,9,0).getTime();if(at<now+5000)return;out.push({id:remId("it"+m.id+b.b),title:b.x,body:(m.ti.trim()||tx("Anteckning","Note"))+" · "+tx("idag","today"),schedule:{at:new Date(at),allowWhileIdle:true},extra:{d:b.due}})})});return out}

/* ---------- Who is here: "Maya är här" while your partner has the same note open ---------- */
var PRESW=0;
function presWrite(){clearInterval(PRESW);const go=()=>{if(!col||!ME||!SHARED()||!MM.open||!MM.m||MM.m.priv)return;try{const p=col.doc("pres_"+ME).set({kind:"pres",memo:MM.id,at:Date.now(),by:ME});if(p&&p.catch)p.catch(()=>{})}catch(e){}};go();PRESW=setInterval(go,45000)}
function presClear(){clearInterval(PRESW);if(!col||!ME||!SHARED())return;const v=DOCS["pres_"+ME];if(v&&v.memo){try{const p=col.doc("pres_"+ME).set({kind:"pres",memo:"",at:Date.now(),by:ME});if(p&&p.catch)p.catch(()=>{})}catch(e){}}}
const _close32=closeMM;closeMM=function(){const was=MM.open;_close32.apply(this,arguments);if(was)presClear()};
document.addEventListener("visibilitychange",()=>{if(document.hidden)presClear();else if(MM.open)presWrite()});
/* Fresh means written within the last 100 seconds, judged by the time this phone first saw it, so clocks need not agree. */
var PRSEEN={};
function partnerHere(){const v=DOCS["pres_"+other(ME||"a")];if(!v||!v.memo||!MM.open||v.memo!==MM.id||(MM.m&&MM.m.priv))return false;const k=v.memo+"@"+v.at;if(!PRSEEN[k])PRSEEN[k]=Date.now();return Date.now()-PRSEEN[k]<100000}
function herePaint(){const meta=$("mm_meta");if(!meta)return;let s=meta.querySelector(".mmhere");const on=partnerHere()&&!(typeof presOn==="function"&&presOn(MM.id));
  if(!on){if(s)s.remove();return}if(!s){s=document.createElement("span");s.className="mmhere";meta.appendChild(s)}s.style.setProperty("--wc",pvar(other(ME||"a")));s.innerHTML=`<i></i>${esc(tx(`${pname(other(ME||"a"))} är här`,`${pname(other(ME||"a"))} is here`))}`}
setInterval(()=>{if(MM.open)herePaint()},4000);

/* ---------- The line under the title: who changed it last, and linked events ---------- */
const _meta32=mmMeta;mmMeta=function(){_meta32.apply(this,arguments);const m=MM.m,el=$("mm_meta");if(!m||!el)return;
  const parts=[];if(m.at)parts.push((m.by?tx("Skapad av ","Created by ")+pname(m.by)+" · ":"")+whenTxt(m.at));
  if(m.up>m.at+60000)parts.push(tx("Ändrad ","Changed ")+(m.ub?tx("av ","by ")+pname(m.ub)+" · ":"")+whenTxt(m.up));
  const tn=[...el.childNodes].find(x=>x.nodeType===3);if(tn)tn.data=parts.join(" · ");else el.prepend(document.createTextNode(parts.join(" · ")));
  el.querySelectorAll(".mmevl").forEach(x=>x.remove());const E=evOfMemo(m.id).slice(0,2);
  E.forEach(e=>{const o=between(todayN()-1,todayN()+400).find(x=>x.e.id===e.id),b=document.createElement("button");b.type="button";b.className="mmevl";b.dataset.ev=e.id;
    b.innerHTML=`<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="5.5" width="16" height="14.5" rx="3"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4"/></svg>${esc(e.n)}${o?" · "+esc(cap(fmtD(o.s,{weekday:"short",day:"numeric",month:"short"}))):""}`;el.appendChild(b)});herePaint()};
$("mm_meta").addEventListener("click",e=>{const b=e.target.closest(".mmevl");if(!b)return;e.stopPropagation();mmSave();openES(b.dataset.ev)},true);
const _saveEv32=saveEv;saveEv=function(e){_saveEv32.apply(this,arguments);if(MM.open&&e&&e.memo===MM.id)setTimeout(mmMeta,0)};

/* ---------- Templates: an empty new note offers a few ready lists ---------- */
const TPL=()=>[["shop",tx("Handlelista","Shopping list"),"🛒"],["pack",tx("Packlista","Packing list"),"🧳"],["move",tx("Flyttlista","Moving list"),"📦"],["gift",tx("Julklappslista","Christmas gifts"),"🎁"],["week",tx("Veckomeny","Weekly menu"),"🍲"],["todo",tx("Att göra","To do"),"✅"]];
function tplBlocks(k){const L=(name,items,o)=>[{t:"lh",x:name,...(o||{})},...(items.length?items:[""]).map(x=>({t:"c",x,d:false}))],P=(x,s)=>({t:"p",x,...(s?{s}:{})});
  if(k==="shop")return[tx("Handlelista","Shopping list"),[...L(tx("Frukt och grönt","Fruit and veg"),[],{oq:1}),...L(tx("Mejeri","Dairy"),[],{oq:1}),...L(tx("Skafferi","Pantry"),[],{oq:1}),...L(tx("Övrigt","Other"),[],{oq:1})]];
  if(k==="pack")return[tx("Packlista","Packing list"),[...L(tx("Kläder","Clothes"),[tx("Underkläder","Underwear"),tx("Strumpor","Socks"),tx("Tröja","Jumper"),tx("Byxor","Trousers"),tx("Pyjamas","Pyjamas")]),...L(tx("Necessär","Toiletries"),[tx("Tandborste","Toothbrush"),tx("Tandkräm","Toothpaste"),tx("Schampo","Shampoo"),tx("Mediciner","Medicines")]),...L(tx("Övrigt","Other"),[tx("Laddare","Charger"),tx("Pass eller id-kort","Passport or ID"),tx("Hörlurar","Headphones"),tx("Nycklar","Keys")])]];
  if(k==="move")return[tx("Flyttlista","Moving list"),[...L(tx("En månad innan","A month before"),[tx("Säg upp eller flytta elavtalet","Cancel or move the electricity contract"),tx("Boka flyttbil eller flyttfirma","Book a van or movers"),tx("Flytta bredband","Move broadband"),tx("Gör adressändring","Change your address")]),...L(tx("Veckan innan","The week before"),[tx("Packa kartonger","Pack boxes"),tx("Frosta av frysen","Defrost the freezer"),tx("Boka flyttstädning","Book move-out cleaning")]),...L(tx("Flyttdagen","Moving day"),[tx("Läs av elmätaren","Read the electricity meter"),tx("Lämna nycklarna","Hand over the keys")])]];
  if(k==="gift")return[tx("Julklappar","Christmas gifts"),[...L(tx("Julklappar","Gifts"),[],{od:1,op:1})]];
  if(k==="week")return[tx("Veckomeny","Weekly menu"),[0,1,2,3,4,5,6].flatMap(i=>[P(cap(dlong?dlong(i):dshort(i)),"h2"),P("")])];
  return[tx("Att göra","To do"),[...L(tx("Att göra","To do"),[])]]}
var dlong=typeof dlong==="function"?dlong:(i=>cap(new Date(2024,0,1+i).toLocaleDateString(S.lang==="en"?"en-GB":"sv-SE",{weekday:"long"})));
function tplPaint(){let r=$("mm_tpl");const on=MM.open&&MM.m&&MM.fresh&&memoEmpty({ti:$("mm_ti").value,bl:mmRead()});
  if(!on){if(r)r.remove();return}if(r)return;r=document.createElement("div");r.id="mm_tpl";r.className="mmtpl";
  r.innerHTML=`<p>${tx("Börja från en mall","Start from a template")}</p><div>${TPL().map(([k,l,ic])=>`<button type="button" data-tpl="${k}"><span>${ic}</span>${esc(l)}</button>`).join("")}</div>`;
  ($("mm_pv")||$("mm_meta")).after(r)}
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-tpl]");if(!b||!MM.open)return;e.stopPropagation();const[ti,bl]=tplBlocks(b.dataset.tpl),now=Date.now();
  MM.m.ti=ti;MM.m.bl=bl.map(x=>({...x,b:bid(),tm:now}));const pr=MM.m.priv;mmPaint();MM.m.priv=pr;$("mm_ti").value=ti;MM.lastTi="";mmChanged();itemsPaint();const r=$("mm_tpl");if(r)r.remove();
  const a=document.activeElement;if(a&&a.blur)a.blur();toast(tx("Mallen är inlagd · ändra hur du vill","The template is in · change it as you like"),2200)},true);

/* ---------- A code lock for private notes (on this phone) ---------- */
var PINOK=false,PINHID=0;
const pinSet=()=>!!LS.get("pin","");
async function pinHash(p){const s="kalenderkoll:"+p;try{const h=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(s));return[...new Uint8Array(h)].map(x=>x.toString(16).padStart(2,"0")).join("")}catch(e){return"x"+remId(s)}}
async function pinAsk(){const v=await askText(tx("Privata anteckningar","Private notes"),tx("Skriv koden för att öppna","Type the code to open"),"",tx("Kod","Code"),{type:"password",num:true,max:8,ok:tx("Öppna","Open")});if(v===null)return false;
  if(await pinHash(v)===LS.get("pin","")){PINOK=true;renderMemos();return true}toast(tx("Fel kod","Wrong code"),2000);return false}
async function pinMenu(){if(!pinSet()){const a=await askText(tx("Välj en kod","Pick a code"),tx("4–8 siffror. Koden finns bara på den här telefonen – glömmer du den går de privata anteckningarna inte att öppna här.","4–8 digits. The code is only on this phone – if you forget it, the private notes cannot be opened here."),"",tx("Kod","Code"),{type:"password",num:true,max:8,ok:tx("Nästa","Next")});
    if(a===null)return;if(!/^\d{4,8}$/.test(a)){toast(tx("Koden ska vara 4–8 siffror","The code should be 4–8 digits"),2500);return}
    const b=await askText(tx("Skriv koden igen","Type the code again"),"","",tx("Kod","Code"),{type:"password",num:true,max:8,ok:tx("Lås","Lock")});if(b===null)return;if(a!==b){toast(tx("Koderna var inte lika","The codes did not match"),2500);return}
    LS.set("pin",await pinHash(a));PINOK=true;renderMemos();toast(tx("Privata anteckningar har nu kodlås","Private notes now have a code lock"),2500);return}
  const v=await askOpts(tx("Kodlås","Code lock"),tx("Låses när appen har varit stängd en minut","Locks when the app has been closed for a minute"),[["lock",tx("Lås nu","Lock now"),""],["chg",tx("Byt kod","Change the code"),""],["off",tx("Ta bort kodlåset","Remove the code lock"),"",true]]);
  if(v==="lock"){PINOK=false;closeMM();renderMemos();return}if(!v)return;
  const c=await askText(tx("Nuvarande kod","Current code"),"","",tx("Kod","Code"),{type:"password",num:true,max:8,ok:tx("Fortsätt","Continue")});if(c===null)return;if(await pinHash(c)!==LS.get("pin","")){toast(tx("Fel kod","Wrong code"),2000);return}
  if(v==="off"){LS.set("pin","");toast(tx("Kodlåset är borttaget","The code lock is removed"),2000);renderMemos();return}LS.set("pin","");pinMenu()}
document.addEventListener("visibilitychange",()=>{if(!pinSet())return;if(document.hidden){PINHID=Date.now();return}
  if(PINHID&&Date.now()-PINHID>60000){PINOK=false;if(MM.open&&MM.m&&MM.m.priv)closeMM();renderMemos()}});
const _rm32=renderMemos;renderMemos=function(){_rm32.apply(this,arguments);if(!pinSet()||PINOK)return;
  document.querySelectorAll("#t_memos .mmi[data-memo]").forEach(r=>{const m=MEMOS.find(x=>x.id===r.dataset.memo);if(!m||!m.priv)return;const th=r.querySelector(".mmth");if(th)th.remove();const t=r.querySelector(".mmit");
    if(t)t.innerHTML=`<b><span class="mmlock"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5.5" y="10.5" width="13" height="9.5" rx="2.5"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/></svg></span>${tx("Privat anteckning","Private note")}</b><small>${tx("Låst · tryck och skriv koden","Locked · tap and type the code")}</small>`})};

/* ---------- Pictures: caption, crop, and removing one picture from a gallery ---------- */
const AR=["","1","43","169"],ARN={"":tx("Hela bilden","Whole picture"),"1":tx("Kvadrat","Square"),"43":"4:3","169":"16:9"};
const _bar32=imgBar;imgBar=function(d){_bar32.apply(this,arguments);if(!d)return;const bar=d.querySelector(".mbib");if(!bar||bar.querySelector("[data-iar]"))return;
  const s=bar.querySelector("span");const b=document.createElement("button");b.type="button";b.dataset.iar="1";b.setAttribute("aria-label",tx("Beskär","Crop"));b.innerHTML='<svg viewBox="0 0 24 24"><path d="M7 3v14h14M3 7h14v14"/></svg>';(s||bar.lastChild).after(b)};
$("mm_body").addEventListener("click",e=>{const b=e.target.closest("[data-iar]");if(!b)return;e.stopPropagation();const d=b.closest(".mb-i"),i=(AR.indexOf(d.dataset.ar||"")+1)%AR.length;
  if(AR[i])d.dataset.ar=AR[i];else delete d.dataset.ar;toast(tx("Beskärning: ","Crop: ")+ARN[AR[i]],1400);mmChanged()},true);
var MVG=null;
$("mm_body").addEventListener("click",e=>{const im=e.target.closest(".mb-g .mbgal img");MVG=im?{d:im.closest(".mb-g"),i:im.dataset.gi}:null;const x=$("mv_d");if(x)x.hidden=!MVG},true);
(()=>{const s=$("mv_s");if(!s)return;const b=document.createElement("button");b.className="btn mvdel";b.id="mv_d";b.type="button";b.hidden=true;b.textContent=tx("Ta bort ur bildspelet","Remove from the gallery");s.before(b);
  $("mv_x").addEventListener("click",()=>{MVG=null;b.hidden=true});
  b.onclick=()=>{if(!MVG||!MVG.d.isConnected)return;const d=MVG.d,is=d.dataset.is.split(",").filter(x=>x&&x!==MVG.i);MVG=null;$("mv").classList.remove("on");
    if(!is.length)d.remove();else if(is.length===1)d.replaceWith(mmBlock({t:"i",i:is[0]}));else d.replaceWith(mmBlock({t:"g",is,lay:d.dataset.lay,b:d.dataset.b}));mmChanged();toast(tx("Bilden togs bort ur bildspelet","The picture was removed from the gallery"),1800)}})();

/* ---------- Links: the site's icon, and a title you can change ---------- */
function linkPaint(d,b){const f=d.querySelector(".mblf"),h=host(b.u);if(f&&!f.querySelector("img")){const im=document.createElement("img");im.alt="";im.loading="lazy";im.referrerPolicy="no-referrer";im.src="https://icons.duckduckgo.com/ip3/"+encodeURIComponent(h)+".ico";im.onerror=()=>im.remove();im.onload=()=>{if(im.naturalWidth<8)im.remove()};f.appendChild(im)}
  if(b.lt){d.dataset.lt=b.lt;const t=d.querySelector(".mblt b"),s=d.querySelector(".mblt small");if(t)t.textContent=b.lt;if(s)s.textContent=h}
  if(!d.querySelector(".mblte")){const e=document.createElement("button");e.type="button";e.className="mblte";e.setAttribute("aria-label",tx("Ändra namnet","Change the name"));e.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m13 7 4 4"/></svg>';const x=d.querySelector(".mbx");if(x)x.before(e);else d.appendChild(e)}}
$("mm_body").addEventListener("click",async e=>{const b=e.target.closest(".mblte");if(!b)return;e.preventDefault();e.stopPropagation();const d=b.closest(".mb");
  const v=await askText(tx("Länkens namn","The link's name"),host(d.dataset.u),d.dataset.lt||"",host(d.dataset.u),{max:120});if(v===null||!d.isConnected)return;
  if(v.trim())d.dataset.lt=v.trim();else delete d.dataset.lt;const t=d.querySelector(".mblt b"),s=d.querySelector(".mblt small");if(t)t.textContent=d.dataset.lt||host(d.dataset.u);if(s)s.textContent=d.dataset.lt?host(d.dataset.u):d.dataset.u;mmChanged()},true);

/* ---------- A hint about moving and removing points, the first few times ---------- */
let TIPMV=false;
function tipMove(){if(TIPMV||!MM.m)return;const n=LS.get("tipmv",0);if(n>=3||MM.m.bl.filter(b=>b.t==="c").length<2)return;TIPMV=true;LS.set("tipmv",n+1);
  const h=document.createElement("div");h.className="mmhint";h.id="mm_hint";h.innerHTML=`<span><b>${tx("Tips","Tip")}</b> ${tx("Håll i ⠿ för att flytta en punkt, svep åt vänster för att ta bort den. Lista-knappen har mer för punkten du står på.","Hold ⠿ to move a point, swipe left to remove it. The List button has more for the point you are on.")}</span><button type="button" aria-label="OK">OK</button>`;
  h.querySelector("button").onclick=()=>{h.remove();LS.set("tipmv",3)};$("mm_body").before(h)}
const _close32b=closeMM;closeMM=function(){const h=$("mm_hint");if(h)h.remove();return _close32b.apply(this,arguments)};

/* ---------- Anteckningar gets its own place in the side menu ---------- */
T.nN=["Anteckningar","Notes"];T.ttlN=["Anteckningar","Notes"];
var NOTESV=false;
(()=>{const ic='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3.5h7.5L19 8v11.5a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1v-15a1 1 0 0 1 1-1z"/><path d="M14 3.5V8h5M9 12.5h6M9 16h4"/></svg>';
  const dt=document.querySelector('#dr_tabs [data-go="t"]');if(dt)dt.insertAdjacentHTML("afterend",`<button class="di" type="button" data-go="n">${ic}<span data-i="nN">${esc(t("nN"))}</span></button>`);
  const nt=document.querySelector('nav button[data-go="t"]');if(nt)nt.insertAdjacentHTML("afterend",`<button data-go="n">${ic}<em data-i="nN">${esc(t("nN"))}</em></button>`)})();
const _go32=go;go=function(x){if(x==="n"){NOTESV=true;x="t"}else if(TABS.includes(x))NOTESV=false;const r=_go32.call(this,x);nvPaint();return r};
function nvPaint(){const on=tab==="t"&&NOTESV;document.body.classList.toggle("nview",on);document.body.classList.toggle("tview",tab==="t"&&!on);
  if(tab==="t")$("ttl").textContent=on?t("ttlN"):t("ttlT");
  document.querySelectorAll('#dr_tabs [data-go="t"],nav [data-go="t"]').forEach(b=>b.classList.toggle("on",tab==="t"&&!on));document.querySelectorAll('#dr_tabs [data-go="n"],nav [data-go="n"]').forEach(b=>b.classList.toggle("on",on))}
const _al32=applyLang;applyLang=function(){_al32.apply(this,arguments);nvPaint()};
nvPaint();
const _render32=render;render=function(){const r=_render32.apply(this,arguments);nvPaint();return r};
/* A line's fingerprint does not depend on the order its fields were written in, so a line is never redrawn for nothing. */
mbSig=function(b){const{b:_1,tm:_2,...r}=b;return JSON.stringify(r,Object.keys(r).sort())};
/* The point the Lista menu works on stays the same point even if it is redrawn while the menu is open. */
new MutationObserver(()=>{if(mmLast&&!mmLast.isConnected&&mmLast.dataset&&mmLast.dataset.b){const n=document.querySelector(`#mm_body>.mb[data-b="${CSS.escape(mmLast.dataset.b)}"]`);if(n)mmLast=n}}).observe($("mm_body"),{childList:true});
