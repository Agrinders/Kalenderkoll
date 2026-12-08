/* ---------- A note is never lost ----------
   While a note is open, a copy of it is kept on the phone a moment after every change. When the shared copy is
   confirmed saved, the phone's copy is dropped. If the app is closed or the saving fails, the next start puts the
   note back. Leaving the app saves at once, and a saving that fails is shown and tried again. */
const DKEY="kalenderkoll.drafts";
function draftsGet(){try{return JSON.parse(localStorage.getItem(DKEY)||"{}")||{}}catch(e){return{}}}
function draftsSet(o){try{localStorage.setItem(DKEY,JSON.stringify(o))}catch(e){}}
function draftKeep(){if(!MM.open||!MM.m)return;try{const bl=mmRead();if(!$("mm_ti").value.trim()&&!bl.some(b=>b.t!=="p"||(b.x||"").trim())){const D=draftsGet();if(D[MM.id]){delete D[MM.id];draftsSet(D)}return}
  const D=draftsGet();D[MM.id]={m:{...MM.m,ti:$("mm_ti").value.slice(0,120),bl,up:Date.now(),ub:ME||MM.m.ub,at:MM.m.at||Date.now(),by:MM.m.by||ME||""},at:Date.now()};draftsSet(D)}catch(e){}}
let DRT=0;const _mmChanged30=mmChanged;mmChanged=function(){_mmChanged30.apply(this,arguments);clearTimeout(DRT);DRT=setTimeout(draftKeep,350)};
const _mmSave30=mmSave;mmSave=function(){try{return _mmSave30.apply(this,arguments)}catch(e){MM.dirty=true;draftKeep();$("mm_st").textContent=tx("Kunde inte spara – försöker igen","Could not save – trying again");clearTimeout(MM.t);MM.t=setTimeout(mmSave,4000);try{console.error("mmSave",e)}catch(x){}}};
/* A confirmed save of a note drops its copy on the phone (only copies older than that save). */
const _put30=put;put=function(id,v){const r=_put30.apply(this,arguments);if(/^memo_/.test(id)&&v&&v.kind==="memo"){const at=Date.now(),mid=v.id;Promise.resolve(r).then(ok=>{if(ok===false){if(MM.open&&MM.id===mid){draftKeep();$("mm_st").textContent=tx("Kunde inte spara – försöker igen","Could not save – trying again");MM.dirty=true;clearTimeout(MM.t);MM.t=setTimeout(mmSave,5000)}return}
    const D=draftsGet();if(D[mid]&&D[mid].at<=at){delete D[mid];draftsSet(D)}}).catch(()=>{})}return r};
/* Leaving the app (or the phone locking) saves right away. */
const flushNow=()=>{if(MM.open&&MM.m){draftKeep();if(MM.dirty)mmSave()}};
document.addEventListener("visibilitychange",()=>{if(document.hidden)flushNow()});addEventListener("pagehide",flushNow);addEventListener("freeze",flushNow);
/* At start, once the notes are in: a kept copy that is newer than what was saved is put back. */
let DRCHK=false;
function draftsRestore(){if(DRCHK||!window.KK||KK.mode==="starting")return;DRCHK=true;const D=draftsGet();let n=0;
  Object.entries(D).forEach(([id,o])=>{const d=o&&o.m;if(!d||!Array.isArray(d.bl)){delete D[id];return}const m=MEMOS.find(x=>x.id===id);
    if(m&&(m.del||(+m.up||0)>=(+d.up||0)||memoKey(m)===memoKey({...m,ti:d.ti,bl:d.bl}))){delete D[id];return}
    if(MM.open&&MM.id===id)return;
    const back=memoClean({...d,up:Date.now()},"memo_"+id);if(!back){delete D[id];return}
    const i=MEMOS.findIndex(x=>x.id===id);if(i>=0)MEMOS[i]=back;else MEMOS.push(back);put("memo_"+id,memoDoc(back));n++});
  draftsSet(D);if(n){renderMemos();toast(n===1?tx("En anteckning som inte hann sparas är återställd","A note that had not been saved is back"):tx(`${n} anteckningar som inte hann sparas är återställda`,`${n} notes that had not been saved are back`),5000)}}
const _watchNew30=watchNew;watchNew=function(){_watchNew30.apply(this,arguments);try{setTimeout(draftsRestore,1500)}catch(e){}};
setTimeout(()=>{if(window.KK&&KK.mode==="local")draftsRestore()},2500);
/* A note deleted for good leaves no copy behind. */
const _del30=del;del=function(id){if(/^memo_/.test(id)){const D=draftsGet(),k=id.slice(5);if(D[k]){delete D[k];draftsSet(D)}}return _del30.apply(this,arguments)};
