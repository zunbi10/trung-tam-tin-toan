/* ===================== v7: LƯU BÀI ĐANG LÀM DỞ (progress.draft) ===================== */
/* Kiểm tra chương (S.ct), đề ôn tập chương + đề giữa/cuối kỳ (S.ex), luyện tập chương / luyện theo dạng (S.cp).
   Mỗi thay đổi (chọn đáp án, gõ đáp số/tự luận, sang câu) → lưu trạng thái vào progress.draft (một ô duy nhất: bài làm gần nhất):
     {kind:"ct"|"ex"|"cp", key, title, savedAt, t0, min, state:{…}} — t0 = thời điểm bắt đầu thật (đồng hồ chạy theo thời gian thực, kể cả khi rời trang),
     đề kỳ dựng lại từ hạt giống (seed) nên chỉ lưu đáp án; kiểm tra chương lưu danh sách câu (items) vì đề chọn ngẫu nhiên.
   Tải lại trang → trang chủ / cây chương trình hỏi "Làm tiếp" (hoặc Nộp bài / Bỏ). Bài có giờ mà đã hết giờ → tự nộp với các câu đã làm. */
let DRAFT_T=null,DRAFT_BUSY=false;
const draftCopy=o=>JSON.parse(JSON.stringify(o==null?null:o));
function draftOf(uid){const d=(progOf(uid)||{}).draft;return d&&typeof d==="object"&&d.kind?d:null}
function draftActive(){const v=S.view;
  if(v==="chtest"&&S.ct&&S.ct.started&&!S.ct.res)return "ct";
  if(v==="exam"&&S.ex&&S.ex.started&&!S.ex.done&&S.ex.B)return "ex";
  if(v==="chprac"&&S.cp&&!S.cp.fin&&S.cp.items&&S.cp.items.length)return "cp";
  return null}
function draftBuild(kind){
  if(kind==="ct"){const C=S.ct,T=treeOf(C.prog,C.grade),c=T&&treeChapters(T).find(x=>x.ch===C.ch);
    return {kind,key:"ct:"+C.key,title:"Kiểm tra "+(C.prog==="toan"?"chương":"chủ đề")+" "+stripTags(chLabel(C.prog,C.ch)).replace(/^(Chương|Chủ đề)\s*/,"")+(c?" · "+stripTags(c.title):""),
      t0:S.asT0,min:S.asMin,state:{prog:C.prog,grade:C.grade,ch:C.ch,key:C.key,items:C.items,ans:C.ans}}}
  if(kind==="ex"){const E=S.ex;
    return {kind,key:"ex:"+E.key+":"+E.attempt,title:E.deot?E.title||"Đề ôn tập chương":((examDef(E.prog,E.grade,E.id)||{}).title||E.id)+" · "+PROGS[E.prog].name+" lớp "+E.grade,
      t0:S.asT0,min:S.asMin,state:{prog:E.prog,grade:E.grade,id:E.id,key:E.key,deot:!!E.deot,lid:E.lid,title:E.title,attempt:E.attempt,seed:E.seed,ans:E.ans}}}
  if(kind==="cp"){const C=S.cp,st=draftCopy(C);delete st.vung;
    return {kind,key:"cp:"+C.key,title:C.dang?"Luyện theo dạng "+C.dang.k+" · "+C.dang.bai:"Luyện tập "+stripTags(chLabel(C.prog,C.ch)),t0:null,min:null,state:st}}
  return null}
/* ghi ngay (không debounce) — dùng khi rời trang */
function draftSaveNow(){if(DRAFT_T){clearTimeout(DRAFT_T);DRAFT_T=null}const k=curKid(),kind=draftActive();if(!k||!kind||(S.who&&S.who.preview))return;
  const d=draftBuild(kind);if(!d)return;d.savedAt=Date.now();const p=draftCopy(progOf(k.id));p.done=p.done||{};
  const old=p.draft;if(old&&old.key===d.key&&JSON.stringify(old.state)===JSON.stringify(draftCopy(d.state)))return;
  p.draft=draftCopy(d);S.progress[k.id]=p;saveProg(k.id)}
function draftSoon(){if(DRAFT_T)clearTimeout(DRAFT_T);DRAFT_T=setTimeout(()=>{DRAFT_T=null;draftSaveNow()},600)}
function draftClear(uid){uid=uid||(curKid()||{}).id;if(!uid)return;const p=progOf(uid);if(!p.draft)return;const c=draftCopy(p);delete c.draft;S.progress[uid]=c;saveProg(uid)}
function draftLeft(d){if(!d||!d.min||!d.t0)return null;return Math.max(0,Math.round(d.min*60-(Date.now()-d.t0)/1000))}
/* khôi phục trạng thái; trả về true nếu thành công */
function draftRestore(d){const s=draftCopy(d.state)||{};
  if(d.kind==="ct"){S.ct={prog:s.prog,grade:s.grade,ch:s.ch,key:s.key,started:true,res:null,items:s.items||[],ans:s.ans||{}};S.asT0=d.t0;S.asMin=d.min;return "chtest"}
  if(d.kind==="ex"){const E={prog:s.prog,grade:s.grade,id:s.id,key:s.key,deot:s.deot,lid:s.lid,title:s.title,attempt:s.attempt,seed:s.seed,ans:s.ans||{},started:true,done:false,confirm:false,review:null};
    E.B=buildAny(E.prog,E.grade,E.id,E.seed);E.items=E.B.parts.flatMap(p=>p.items);S.ex=E;S.asT0=d.t0;S.asMin=d.min;return "exam"}
  if(d.kind==="cp"){S.cp=Object.assign(s,{fin:false});return "chprac"}
  return null}
function draftResume(){const k=curKid(),d=k&&draftOf(k.id);if(!d)return;const v=draftRestore(d);if(!v){draftClear(k.id);render();return}
  S.prog=d.state&&d.state.prog||S.prog;if(d.kind!=="cp"&&draftLeft(d)<=0){draftSubmit(d,true);return}
  go(v)}
/* nộp bài dở (bấm "Nộp bài" ở thông báo, hoặc tự nộp khi đã hết giờ) */
function draftSubmit(d,auto){const v=draftRestore(d);if(!v)return;S.draftAuto=auto?d.title:null;
  if(v==="chtest"){S.view="chtest";ctSubmit()}else if(v==="exam"){S.view="exam";exSubmit()}else{draftClear();render()}}
/* thông báo ở trang chủ / cây chương trình */
function draftBannerHTML(k){if(!k||(S.who&&S.who.preview))return "";const d=draftOf(k.id);
  if(S.draftAuto&&!d)return `<div class="draftbar ok" role="status">${icn("check-circle")}<div><b>Bài “${esc(S.draftAuto)}” đã tự nộp</b><small>Hết giờ trong lúc em rời trang — bài được chấm với các câu em đã làm.</small></div><button class="btn ghost small" data-act="draft-ok">Đã hiểu</button></div>`;
  if(!d)return "";const left=draftLeft(d),timed=d.kind!=="cp",ans=d.state&&d.state.ans?Object.values(d.state.ans).filter(x=>x!=null&&x!=="").length:0;
  return `<div class="draftbar" role="alertdialog" aria-labelledby="draftt" aria-describedby="draftd">${icn("clock")}<div><b id="draftt">Em có bài đang làm dở: ${esc(d.title)}</b>
    <small id="draftd">${timed?(left>0?"Đồng hồ vẫn chạy — còn "+clockFmt(left)+". ":"Đã hết giờ — bài sẽ được nộp với các câu em đã làm. "):""}Đã trả lời ${ans} câu · lưu lúc ${fmtDate(d.savedAt)}.</small></div>
    <div class="stbtns"><button class="btn small" data-act="draft-resume">${timed&&left<=0?"Xem kết quả":"Làm tiếp"}</button>${timed?(left>0?`<button class="btn ghost small" data-act="draft-submit">Nộp bài</button>`:""):`<button class="btn ghost small" data-act="draft-drop">Bỏ</button>`}</div></div>`}
/* bài có giờ đã hết giờ khi em quay lại → tự nộp (một lần) */
function draftAutoCheck(){if(DRAFT_BUSY)return;const k=curKid();if(!k||(S.who&&S.who.preview)||draftActive())return;const d=draftOf(k.id);if(!d||d.kind==="cp")return;
  if(draftLeft(d)>0)return;if(["chtest","exam","lesson","placement","print"].includes(S.view))return;
  DRAFT_BUSY=true;setTimeout(()=>{try{const prevView=S.view,prevProg=S.prog;draftSubmit(d,true);S.view=prevView;S.prog=prevProg;render()}finally{DRAFT_BUSY=false}},0)}

/* ---------- móc vào luồng có sẵn (63-assess.js) ---------- */
(function(){
  const _ct=ctSubmit,_ex=exSubmit,_cp=cpFinish;
  ctSubmit=function(){const C=S.ct,live=C&&C.started&&!C.res;const r=_ct.apply(this,arguments);if(live&&C.res)draftClear();return r};
  exSubmit=function(){const E=S.ex,live=E&&E.started&&!E.done;const r=_ex.apply(this,arguments);if(live&&E.done)draftClear();return r};
  cpFinish=function(){const r=_cp.apply(this,arguments);const k=curKid(),d=k&&draftOf(k.id);if(d&&d.kind==="cp")draftClear(k.id);return r};
})();
/* afterRender (js/80-ui.js) nạp sau file này → móc khi mọi script đã chạy; render() gọi afterRender theo tên nên nhận bản đã móc */
function draftHookRender(){if(typeof afterRender!=="function"||afterRender.__draft)return;const _ar=afterRender;
  afterRender=function(){const r=_ar.apply(this,arguments);try{if(draftActive())draftSoon();else draftAutoCheck()}catch(e){console.warn("draft",e)}return r};afterRender.__draft=true}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",draftHookRender);else setTimeout(draftHookRender,0);
document.addEventListener("click",e=>{const b=e.target.closest("[data-act]");if(!b)return;const a=b.dataset.act;
  if(a==="draft-resume")draftResume();
  else if(a==="draft-submit"){const k=curKid(),d=k&&draftOf(k.id);if(d){draftSubmit(d,false);go(d.kind==="ct"?"chtest":"exam")}}
  else if(a==="draft-drop"){draftClear();render()}
  else if(a==="draft-ok"){S.draftAuto=null;render()}});
document.addEventListener("input",e=>{if(draftActive())draftSoon()});
/* rời trang / ẩn tab → ghi ngay */
document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="hidden"&&draftActive())draftSaveNow()});
window.addEventListener("pagehide",()=>{if(draftActive())draftSaveNow()});
