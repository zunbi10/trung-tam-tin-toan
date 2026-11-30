/* ===================== TIỆN ÍCH ===================== */
const kidById=id=>ACCOUNTS.find(k=>k.id===id)||(id===PREVIEW_ID?PREVIEW_KID:undefined);
const subjById=id=>SUBJECTS.find(s=>s.id===id);
const lesById=id=>LESSONS.find(l=>l.id===id);
const lessonsOf=(s,l)=>LESSONS.filter(x=>x.subj===s&&(!l||x.lvl===l)&&!x.adultOnly&&!x.preview);
const isDone=(kid,lid)=>!!progOf(kid).done[lid];
function voiceOf(kid){if(isAdult(kid))return "old";const p=progOf(kid.id);return S.voiceOverride||p.voice||voiceForAge(kid.age)}
function nextFor(kid){
  if(isAdult(kid)){const id=adultIds().find(i=>!isDone(kid.id,i));return id?lesById(id):null}
  const order=["mam","choi","cay","rung"], start=order.indexOf(levelForAge(kid.age));
  const pool=LESSONS.filter(l=>!isDone(kid.id,l.id)&&!l.adultOnly&&!l.preview&&l.subj!=="math");
  pool.sort((a,b)=>{const da=Math.abs(order.indexOf(a.lvl)-start),dbb=Math.abs(order.indexOf(b.lvl)-start);return da-dbb||LESSONS.indexOf(a)-LESSONS.indexOf(b)});
  const lastSubj=progOf(kid.id).lastSubj;
  return pool.find(l=>l.subj===lastSubj)||pool[0];
}
function fmtDate(ts){if(!ts)return "—";const d=new Date(ts);return d.toLocaleDateString("vi-VN",{day:"2-digit",month:"2-digit"})+" "+d.toLocaleTimeString("vi-VN",{hour:"2-digit",minute:"2-digit"})}
const ava=k=>`<span class="ava" style="background:${k.color}">${k.name[0]}</span>`;

