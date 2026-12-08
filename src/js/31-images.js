/* ---------- Pictures: several at once, size, side, and a gallery ----------
   Choosing several pictures asks how to place them: in a grid, as a gallery you swipe through, as a gallery at the
   very top of the note, or one under the other. A single picture is tapped to choose it: then it can be made smaller
   or larger with the corner handle and placed left, centre or right. Tapping a chosen picture shows it large. */
function imgPrep(f){return new Promise(res=>{const u=URL.createObjectURL(f),im=new Image();
  im.onload=()=>{const max=2200,k=Math.min(1,max/Math.max(im.width,im.height)),c=document.createElement("canvas");c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);const g=c.getContext("2d");g.fillStyle="#fff";g.fillRect(0,0,c.width,c.height);g.drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(u);
    let q=.85,data=c.toDataURL("image/jpeg",q);while(data.length>900000&&q>.5){q-=.1;data=c.toDataURL("image/jpeg",q)}
    if(data.length>900000){const k2=Math.sqrt(850000/data.length),c2=document.createElement("canvas");c2.width=Math.round(c.width*k2);c2.height=Math.round(c.height*k2);c2.getContext("2d").drawImage(c,0,0,c2.width,c2.height);data=c2.toDataURL("image/jpeg",.8)}
    if(data.length>950000){res(null);return}const id=newId()+Math.random().toString(36).slice(2,4);MIMG[id]=data;put("mimg_"+id,{kind:"mimg",id,memo:MM.id,data,at:Date.now()});res(id)};
  im.onerror=()=>{URL.revokeObjectURL(u);res(null)};im.src=u})}
async function mmAddMany(F){const at=mmCur()||mmLast;toast(tx("Förbereder bilderna…","Preparing the pictures…"),1500);
  const ids=(await Promise.all(F.map(imgPrep))).filter(Boolean);if(!ids.length){toast(tx("Bilderna gick inte att använda","Those pictures could not be used"));return}
  if(ids.length===1){mmInsert({t:"i",i:ids[0]},at&&at.isConnected?at:null);mmChanged();return}
  const how=await askOpts(tx(`${ids.length} bilder`,`${ids.length} pictures`),tx("Hur ska de ligga?","How should they be placed?"),[
    ["grid",tx("Rutnät","Grid"),tx("Små rutor bredvid varandra","Small squares side by side")],
    ["scroll",tx("Bildspel","Gallery"),tx("En rad bilder som du sveper i sidled","A row of pictures you swipe sideways")],
    ["top",tx("Bildspel överst","Gallery at the top"),tx("Bildspelet hamnar längst upp i anteckningen","The gallery goes at the very top of the note")],
    ["each",tx("Bara lägg in dem","Just put them in"),tx("En bild i taget, under varandra","One picture at a time, one under the other")]]);
  if(!MM.open)return;
  if(how==="grid"||how==="scroll"){mmInsert({t:"g",is:ids,lay:how},at&&at.isConnected?at:null)}
  else if(how==="top"){const g=mmBlock({t:"g",is:ids,lay:"scroll"});$("mm_body").prepend(g)}
  else{let after=at&&at.isConnected?at:null;ids.forEach(id=>{after=mmInsert({t:"i",i:id},after)})}
  mmChanged()}
/* Choosing a picture: a small bar with left, centre, right, and a handle in the corner for the size. */
function imgBar(d){document.querySelectorAll("#mm_body .mb-i.pick").forEach(x=>{if(x!==d){x.classList.remove("pick");const b=x.querySelector(".mbib");if(b)b.remove()}});if(!d)return;
  d.classList.add("pick");if(d.querySelector(".mbib"))return;const al=d.dataset.al||"c";
  const bar=document.createElement("div");bar.className="mbib";
  bar.innerHTML=`<button type="button" data-ial="l" class="${al==="l"?"on":""}" aria-label="${esc(tx("Vänster","Left"))}"><svg viewBox="0 0 24 24"><path d="M4 5h16M4 19h16M4 9h8v6H4z"/></svg></button><button type="button" data-ial="c" class="${al==="c"?"on":""}" aria-label="${esc(tx("Mitten","Centre"))}"><svg viewBox="0 0 24 24"><path d="M4 5h16M4 19h16M8 9h8v6H8z"/></svg></button><button type="button" data-ial="r" class="${al==="r"?"on":""}" aria-label="${esc(tx("Höger","Right"))}"><svg viewBox="0 0 24 24"><path d="M4 5h16M4 19h16M12 9h8v6h-8z"/></svg></button><span></span><button type="button" data-iw="100" aria-label="${esc(tx("Full bredd","Full width"))}"><svg viewBox="0 0 24 24"><path d="M4 12h16M7 9l-3 3 3 3M17 9l3 3-3 3"/></svg></button><button type="button" data-iopen aria-label="${esc(tx("Visa stor","Show large"))}"><svg viewBox="0 0 24 24"><path d="M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7"/></svg></button><button type="button" data-idel aria-label="${esc(tx("Ta bort","Remove"))}"><svg viewBox="0 0 24 24"><path d="M5 7h14M10 7V5h4v2M7 7l1 12h8l1-12"/></svg></button>`;
  d.appendChild(bar)}
function imgSet(d,w,al){const box=d.querySelector(".mbim");if(w!==undefined){if(w>=99){delete d.dataset.w;box.style.width=""}else{d.dataset.w=String(Math.round(w));box.style.width=Math.round(w)+"%"}}
  if(al!==undefined){if(al==="c")delete d.dataset.al;else d.dataset.al=al;d.querySelectorAll("[data-ial]").forEach(b=>b.classList.toggle("on",b.dataset.ial===al))}}
$("mm_body").addEventListener("click",e=>{const d=e.target.closest(".mb-i");if(!d||!d.querySelector(".mbim"))return;
  const a=e.target.closest("[data-ial]");if(a){e.stopPropagation();imgSet(d,undefined,a.dataset.ial);mmChanged();return}
  const x=e.target.closest("[data-idel]");if(x){e.stopPropagation();if(!x.classList.contains("arm")){x.classList.add("arm");clearTimeout(x._t);x._t=setTimeout(()=>x.classList.remove("arm"),3000);toast(tx("Tryck igen för att ta bort bilden","Tap again to remove the picture"),2000);return}
    d.remove();if(!$("mm_body").children.length)$("mm_body").appendChild(mmBlock({t:"p",x:""}));mmChanged();return}
  const w=e.target.closest("[data-iw]");if(w){e.stopPropagation();imgSet(d,100,undefined);mmChanged();return}
  if(e.target.closest("[data-iopen]")||(e.target.tagName==="IMG"&&d.classList.contains("pick"))){const im=d.querySelector("img");$("mv_i").src=im.src;$("mv").classList.add("on");return}
  if(e.target.tagName==="IMG"){const a2=mmKbField();if(a2)a2.blur();imgBar(d)}});
document.addEventListener("pointerdown",e=>{if(!e.target.closest("#mm_body .mb-i.pick"))imgBar(null)},true);
/* The corner handle: drag to make the picture smaller or larger. */
$("mm_body").addEventListener("pointerdown",e=>{const h=e.target.closest(".mb-i.pick .mbrz");if(!h)return;e.preventDefault();e.stopPropagation();
  const d=h.closest(".mb-i"),box=d.querySelector(".mbim"),full=d.clientWidth,x0=e.clientX,w0=box.getBoundingClientRect().width,al=d.dataset.al||"c";
  const k=al==="r"?-1:al==="c"?2:1;
  const mv=ev=>{const w=Math.max(.25*full,Math.min(full,w0+(ev.clientX-x0)*k));imgSet(d,w/full*100,undefined)};
  const up=()=>{removeEventListener("pointermove",mv);removeEventListener("pointerup",up);removeEventListener("pointercancel",up);mmChanged()};
  addEventListener("pointermove",mv);addEventListener("pointerup",up);addEventListener("pointercancel",up)},true);
/* A gallery: tap a picture to see it large; ⋯ changes how it is laid out, splits it into single pictures, or removes it. */
$("mm_body").addEventListener("click",async e=>{const d=e.target.closest(".mb-g");if(!d)return;
  const im=e.target.closest(".mbgal img");if(im){$("mv_i").src=im.src;$("mv").classList.add("on");return}
  if(!e.target.closest(".mbgo"))return;e.stopPropagation();const lay=d.dataset.lay;
  const v=await askOpts(tx("Bilderna","The pictures"),"",[[lay==="grid"?"scroll":"grid",lay==="grid"?tx("Gör till bildspel","Make it a gallery"):tx("Gör till rutnät","Make it a grid"),lay==="grid"?tx("En rad du sveper i sidled","A row you swipe sideways"):tx("Små rutor bredvid varandra","Small squares side by side")],
    ["top",tx("Flytta längst upp","Move to the top"),""],["split",tx("Dela upp i separata bilder","Split into single pictures"),tx("Sedan kan du ändra storlek och sida på var och en","Then you can change size and side for each")],["del",tx("Ta bort bilderna","Remove the pictures"),"",true]]);
  if(!v||!d.isConnected)return;const is=d.dataset.is.split(",").filter(Boolean);
  if(v==="grid"||v==="scroll"){const n=mmBlock({t:"g",is,lay:v,b:d.dataset.b});d.replaceWith(n)}
  else if(v==="top"){$("mm_body").prepend(d)}
  else if(v==="split"){let after=d;is.forEach(i=>{const n=mmBlock({t:"i",i});after.after(n);after=n});d.remove()}
  else if(v==="del"){d.remove();if(!$("mm_body").children.length)$("mm_body").appendChild(mmBlock({t:"p",x:""}))}
  mmChanged()});
