/* ---------- A see-through "Ny punkt" line under every list ----------
   Under the last point of each list sits a faint line; tapping it adds a new point there and you can write
   straight away. Enter still works too. The progress bar beside a list's name is gone, so the name has room;
   the small count (3/5) stays. */
function ghostPaint(){const body=$("mm_body");if(!body)return;body.querySelectorAll(".mbnew").forEach(g=>g.remove());
  body.querySelectorAll(":scope>.mb-c").forEach(d=>{const nx=d.nextElementSibling;if(nx&&nx.dataset.t==="c")return;const own=d.querySelector(".mbf>input");if(own&&!own.value.trim())return;
    const g=document.createElement("button");g.type="button";g.className="mbnew";g.tabIndex=-1;
    g.innerHTML=`<span class="mbnk${d.dataset.m?" m-"+d.dataset.m:""}"></span><span>${esc(tx("Ny punkt","New point"))}</span>`;d.appendChild(g)})}
const _mmProg28=mmProg;mmProg=function(){_mmProg28.apply(this,arguments);ghostPaint()};
/* The tap goes to the new line itself, never to "close the keyboard first". */
document.addEventListener("mousedown",e=>{if(e.target.closest("#mm_body .mbnew")){e.preventDefault();e.stopPropagation()}},true);
document.addEventListener("pointerdown",e=>{if(e.target.closest("#mm_body .mbnew"))e.stopPropagation()},true);
document.addEventListener("click",e=>{const g=e.target.closest("#mm_body .mbnew");if(!g)return;e.preventDefault();e.stopPropagation();
  const d=g.closest(".mb");g.remove();mmSwallow=false;MMSOFT=false;
  const n=mmInsert({t:"c",x:"",d:false,...(d.dataset.m?{m:d.dataset.m}:{}),...(d.dataset.f?{f:d.dataset.f}:{})},d,true);
  const i=n&&n.querySelector(".mbf>input");if(i)i.focus();mmChanged()},true);
/* While something is being moved the new lines step aside, so every point has its usual height. */
const _startDrag28=startDrag;startDrag=function(){document.querySelectorAll("#mm_body .mbnew").forEach(g=>g.remove());return _startDrag28.apply(this,arguments)};
const _drEnd28=drEnd;drEnd=function(){const r=_drEnd28.apply(this,arguments);setTimeout(ghostPaint,0);return r};
let GHT=0;$("mm_body").addEventListener("input",e=>{if(e.target.matches(".mbf>input")){clearTimeout(GHT);GHT=setTimeout(ghostPaint,150)}});
