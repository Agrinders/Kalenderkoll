/* ---------- Lista: the keyboard goes down, a new list is set up in one go ----------
   Tapping Lista puts the keyboard away (and it stays away when the menu closes). Choosing a list kind for a line
   does not bring it back; tap the line to write. "Ny lista med rubrik" opens a small window where the name, the
   kind and the extras (description, cost and total) are chosen at once. */
$("mm_chk").addEventListener("click",()=>{SELHOLD=null;const a=mmKbField();if(a)a.blur();MMKB=false});
/* Changing the kind of a list that already exists keeps the keyboard away; turning a line into a new list
   gives that line the cursor, so you can write the first point straight away. */
let WASLIST=false;$("mm_lst").addEventListener("click",e=>{const d=mmTarget();WASLIST=!!(d&&(d.dataset.t==="c"||d.dataset.t==="lh")&&mmGroup(d).length)},true);
$("mm_lst").addEventListener("click",e=>{const b=e.target.closest("[data-lk]");if(!b||b.dataset.lk==="named"||!WASLIST)return;setTimeout(()=>{const a=mmKbField();if(a)a.blur()},0)});
/* The new-list window */
$("mm_lst").addEventListener("click",e=>{const b=e.target.closest('[data-lk="named"]');if(!b)return;e.stopImmediatePropagation();e.preventDefault();
  const at=mmTarget();mmLst(false);newListAsk(at)},true);
function newListAsk(at){const st={k:"c",od:false,op:false};
  const sw=(k,l,sub)=>`<button type="button" class="mmsw" data-nlf="${k}"><span><b>${l}</b><small>${sub}</small></span><i></i></button>`;
  const kinds=[["c",tx("Bockar","Ticks")],["b",tx("Punkter","Bullets")],["n",tx("Nummer","Numbers")]];
  askOpts(tx("Ny lista","New list"),"",[]).then(v=>{if(v!=="ok")return;
    const name=(document.getElementById("nl_n")||{value:""}).value;makeNamedList(at,name,st)});
  $("sc_o").innerHTML=`<input id="nl_n" class="field nlname" type="text" maxlength="200" placeholder="${esc(tx("Listans namn","List name"))}" enterkeyhint="done">
    <div class="seg nlk">${kinds.map(([v,l])=>`<button type="button" data-nlk="${v}" class="${v==="c"?"on":""}">${l}</button>`).join("")}</div>
    <div class="nlf">${sw("od",tx("Beskrivning under punkterna","Description under the points"),tx("En rad för detaljer under varje punkt","A line for details under each point"))}${sw("op",tx("Kostnad och summa","Cost and total"),tx("Ett belopp på varje punkt och summan för listan","An amount on each point and the list's total"))}</div>
    <button type="button" class="btn wide" data-sco="ok">${tx("Skapa listan","Create the list")}</button>`;
  $("sc_o").onclick=e=>{const k=e.target.closest("[data-nlk]");if(k){st.k=k.dataset.nlk;$("sc_o").querySelectorAll("[data-nlk]").forEach(x=>x.classList.toggle("on",x===k));return}
    const f=e.target.closest("[data-nlf]");if(f){st[f.dataset.nlf]=!st[f.dataset.nlf];f.classList.toggle("on",st[f.dataset.nlf])}};
  const n=$("nl_n");n.onkeydown=e=>{if(e.key==="Enter"){e.preventDefault();closeSC("ok")}};setTimeout(()=>n.focus(),120)}
function makeNamedList(at,name,st){const h=mmBlock({t:"lh",x:String(name||"").slice(0,200)});
  if(st.od)h.dataset.od="1";if(st.op)h.dataset.op="1";
  if(at&&!at.isConnected)at=null;
  if(at&&at.dataset.t==="p"&&!at.querySelector("textarea").value.trim())at.replaceWith(h);
  else if(at){let x=at;if(x.dataset.t==="c"||x.dataset.t==="lh"){const G=mmGroup(x);if(G.length)x=G[G.length-1]}x.after(h)}else{const last=$("mm_body").lastElementChild;if(last&&last.dataset.t==="p"&&!last.querySelector("textarea").value.trim())last.replaceWith(h);else $("mm_body").appendChild(h)}
  const c=mmBlock({t:"c",x:"",d:false,...(st.k!=="c"?{m:st.k}:{})});h.after(c);if(!c.nextElementSibling)c.after(mmBlock({t:"p",x:""}));
  mmChanged();if(typeof itemsPaint==="function")itemsPaint();
  /* Something new to write in: the first point gets the cursor. */
  MMSOFT=false;const i=c.querySelector(".mbf>input");if(i)i.focus()}
const _askOpts29=askOpts;askOpts=function(){$("sc_o").onclick=null;return _askOpts29.apply(this,arguments)};
