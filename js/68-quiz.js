/* ===================== v8: BÀI KIỂM TRA & BÀI ÔN TẬP DO GIÁO VIÊN TẠO ===================== */
/* Collection `quizzes/<id>` (đề, KHÔNG có đáp án): {id, kind:"test"|"review", title, owner, ownerName, classIds, grade, subj:"toan"|"tin",
     status:"draft"|"published", minutes, maxAttempts, openAt, closeAt (ms), shuffle, showAnswers:"ngay"|"sau"|"khong", thangDiem:10,
     questions:[{id, type:"mcq"|"tf"|"short"|"essay", text, opts?, items?:[{s}], unit?, points, lv, ch?, src?, fig?}]}
   Collection `quizKeys/<id>` (đáp án, cùng id): {quizId, owner, classIds, answers:[{a?, items?:[{a,why}], answers?, tol?, why?, solution?, checklist?}]}
   Bài nộp: `submissions/quiz__<hs>__<đề>__<lần>` {kind:"quiz", quizId, quizKind, attempt, answers, perQ, auto, autoMax, essay[], essayMax, max, score10|null, status}
     — chỉ ghi qua STORE.quiz.submit (chấm phía kho: học sinh không cần đọc đáp án). Điểm tự luận: grades/<id bài nộp> (luồng chấm sẵn có).
   Học sinh: "Bài được giao" (trang chủ) → trang `quiz`. Giáo viên/HT/admin: tab "quizzes". In đề/đáp án: trang `qzprint`. Móc: js/98-v8.js. */
const QZ={},QZK={};
const QZ_KIND={test:"Bài kiểm tra",review:"Bài ôn tập"};
const QZ_TYPE={mcq:"Trắc nghiệm",tf:"Đúng/sai 4 ý",short:"Trả lời ngắn",essay:"Tự luận"};
const QZ_SHOW={ngay:"Ngay sau khi nộp (khi đã dùng hết số lần làm)",sau:"Sau khi đóng đề",khong:"Không hiện"};
const QZ_PTS={mcq:1,tf:1,short:1,essay:2};
const QZ_TF=[0,0.1,0.25,0.5,1];
function qzSubscribe(){if(!window.STORE)return;const sd=STORE.db;
  const on=(col,obj)=>{try{sd.collection(col).onSnapshot(snap=>{Object.keys(obj).forEach(k=>delete obj[k]);snap.docs.forEach(d=>{const v=d.data();if(v)obj[d.id]=Object.assign({id:d.id},v)});render()},e=>console.warn(col,e))}catch(e){console.warn(col,e)}};
  on("quizzes",QZ);on("quizKeys",QZK)}

/* ---------- tiện ích ---------- */
const qzR2=x=>Math.round(x*100)/100;
const qzT=s=>texInline(String(s==null?"":s),{br:true});
const pad2=n=>String(n).padStart(2,"0");
function qzDT(ms){if(!ms)return "";const d=new Date(ms);return d.getFullYear()+"-"+pad2(d.getMonth()+1)+"-"+pad2(d.getDate())+"T"+pad2(d.getHours())+":"+pad2(d.getMinutes())}
function qzParseDT(s){if(!s)return null;const t=new Date(s).getTime();return Number.isFinite(t)?t:null}
const qzWhen=ms=>ms?fmtDate(ms):"—";
function qzSubs(qid,uid){return Object.values(SUBS).filter(s=>s.kind==="quiz"&&s.quizId===qid&&(!uid||s.uid===uid)).sort((a,b)=>(a.attempt||0)-(b.attempt||0))}
function qzTotal(s){if(!s)return null;if(!s.essayMax)return s.auto;const g=GRADES[s.id];return g?qzR2(s.auto+(g.essayTotal||0)):null}
function qzScore10(s){const t=qzTotal(s);if(t==null)return null;return s.max?qzR2(t/s.max*10):0}
function qzPct(s){return s&&s.autoMax?Math.round(s.auto/s.autoMax*100):0}
function qzBest(subs){let b=null;subs.forEach(s=>{const v=qzScore10(s);if(v!=null&&(b==null||v>b))b=v});return b}
const QZ_PUB=["id","type","text","opts","items","unit","points","lv","ch","src","fig"],QZ_KEYF=["a","answers","tol","why","solution","checklist"];
/* giống splitQuiz trong js/store/local.js */
function qzSplit(full){const cp=o=>JSON.parse(JSON.stringify(o));const pub=cp(full),key={quizId:full.id,owner:full.owner,classIds:cp(full.classIds||[]),answers:[]};
  pub.questions=(full.questions||[]).map(q=>{const o={},k={};QZ_PUB.forEach(f=>{if(q[f]!=null)o[f]=cp(q[f])});QZ_KEYF.forEach(f=>{if(q[f]!=null)k[f]=cp(q[f])});
    if(q.type==="tf"){o.items=(q.items||[]).map(it=>({s:it.s}));k.items=(q.items||[]).map(it=>({a:!!it.a,why:it.why||""}))}key.answers.push(k);return o});return {pub,key}}
function qzMerge(pub,key){const q=JSON.parse(JSON.stringify(pub||{}));q.questions=(q.questions||[]).map((x,i)=>{const k=((key&&key.answers)||[])[i]||{},o=Object.assign({},x,JSON.parse(JSON.stringify(k)));
    if(x.type==="tf")o.items=(x.items||[]).map((it,j)=>Object.assign({s:it.s},(k.items||[])[j]||{a:true,why:""}));return o});delete q.id;q.id=pub&&pub.id;return q}
/* câu → dạng hiển thị của qHTML (63-assess.js); key = phần đáp án (có thể thiếu) */
function qzDisp(x,k){const fig=x.fig&&typeof figBox==="function"?figBox(x.fig)||"":"";k=k||{};
  if(x.type==="mcq")return {kind:"mcq",q:qzT(x.text),opts:(x.opts||[]).map(qzT),a:k.a,why:k.why?qzT(k.why):"",fig};
  if(x.type==="tf")return {kind:"tf",stem:qzT(x.text),items:(x.items||[]).map((it,j)=>({s:qzT(it.s),a:((k.items||[])[j]||{}).a,why:((k.items||[])[j]||{}).why?qzT(k.items[j].why):""})),fig};
  if(x.type==="short")return {kind:"short",q:qzT(x.text),answers:(k.answers||[]).map(String),tol:k.tol||0,unit:x.unit||"",why:k.why?qzT(k.why):"",fig};
  return {kind:"essay",problem:qzT(x.text),solution:k.solution?qzT(k.solution):"",checklist:(k.checklist||[]).map(qzT),fig}}
const qzSwap=h=>h.replace(/data-act="as-mcq"/g,'data-act="qz-mcq"').replace(/data-act="as-tf"/g,'data-act="qz-tf"').replace(/data-asin=/g,"data-qzin=").replace(/data-ases=/g,"data-qzes=").replace(/id="as-in-/g,'id="qz-in-').replace(/for="as-in-/g,'for="qz-in-').replace(/id="as-es-/g,'id="qz-es-');
/* chấm tại trình duyệt — CHỈ dùng cho xem trước của giáo viên (bài thật chấm trong STORE.quiz.submit) */
function qzGradeLocal(full,ans){let auto=0,autoMax=0,essayMax=0;const perQ=[];
  full.questions.forEach((x,i)=>{const p=+x.points||0,a=ans[i];if(x.type==="essay"){essayMax+=p;perQ.push({max:p,essay:true});return}let pts=0;
    if(x.type==="mcq")pts=a!=null&&+a===x.a?p:0;else if(x.type==="tf")pts=QZ_TF[(x.items||[]).filter((it,j)=>a&&a[j]===it.a).length]*p;else pts=a!=null&&numMatch(String(a),(x.answers||[]).map(String),x.tol)?p:0;
    auto+=pts;autoMax+=p;perQ.push({pts:qzR2(pts),max:p,ok:pts>=p-1e-9})});
  const max=autoMax+essayMax;return {auto:qzR2(auto),autoMax:qzR2(autoMax),essayMax:qzR2(essayMax),max:qzR2(max),perQ,score10:essayMax?null:(max?qzR2(auto/max*10):0)}}

/* ---------- trạng thái với học sinh ---------- */
function qzMine(k){const cls=new Set(k&&k.classIds||[]);Object.values(CLASSES).forEach(c=>{if((c.studentIds||[]).includes(k.id))cls.add(c.id)});
  return Object.values(QZ).filter(q=>q.status==="published"&&(q.classIds||[]).some(c=>cls.has(c))).sort((a,b)=>(a.closeAt||9e15)-(b.closeAt||9e15))}
function qzStatus(q,uid){const subs=qzSubs(q.id,uid),t=Date.now(),max=Math.max(1,+q.maxAttempts||1);
  if(q.openAt&&t<q.openAt)return {k:"soon",txt:"Chưa mở · mở "+qzWhen(q.openAt),subs};
  if(q.kind==="test"&&subs.length>=max){const v=qzBest(subs);return {k:"done",txt:"Đã làm · "+(v==null?"chờ chấm tự luận":"điểm "+fmtPt(v)+"/10"),subs,done:true}}
  if(q.closeAt&&t>q.closeAt){if(subs.length){const v=q.kind==="test"?qzBest(subs):null;return {k:"done",txt:"Đã làm"+(q.kind==="test"?(v==null?" · chờ chấm":" · điểm "+fmtPt(v)+"/10"):" · đúng "+qzPct(subs[subs.length-1])+"%"),subs,done:true}}return {k:"expired",txt:"Hết hạn",subs}}
  if(subs.length){if(q.kind==="test"){const v=qzBest(subs);return {k:"open",txt:"Đang mở · đã làm "+subs.length+"/"+max+" lần"+(v!=null?" · "+fmtPt(v)+"/10":""),subs,done:true}}
    return {k:"open",txt:"Đang mở · đã ôn "+subs.length+" lần · lần gần nhất đúng "+qzPct(subs[subs.length-1])+"%",subs,done:true}}
  return {k:"open",txt:"Đang mở"+(q.closeAt?" · hạn "+qzWhen(q.closeAt):""),subs}}
const QZ_PILL={soon:"Chưa mở",open:"Đang mở",expired:"Hết hạn",done:"Đã làm"};
function qzAssignedItems(k){return qzMine(k).map(q=>{const s=qzStatus(q,k.id);
  return `<button class="asgi qzi${s.done?" done":""}${s.k==="expired"?" over":""}" data-act="qz-open" data-id="${esc(q.id)}"><span class="adot">${s.done?"✓":""}</span><span class="asgt"><b>${esc(q.title)}</b><small>${QZ_KIND[q.kind]}${q.kind==="test"&&q.minutes?" · "+q.minutes+" phút":""} · ${esc(s.txt)}</small></span><span class="pill qzst-${s.k}">${QZ_PILL[s.k]}</span></button>`})}

/* ---------- TRANG LÀM BÀI (học sinh; giáo viên xem trước) ---------- */
let QZ_T=null;
function qzData(){const Z=S.qz;if(!Z)return null;if(Z.preview)return {q:Z.full,key:qzSplit(Z.full).key};const q=QZ[Z.id];return q?{q,key:QZK[Z.id]||null}:null}
function qzLeft(){const Z=S.qz;if(!Z||!Z.min)return 0;return Math.max(0,Math.round(Z.min*60-(Date.now()-Z.t0)/1000))}
function qzStopTimer(){if(QZ_T){clearInterval(QZ_T);QZ_T=null}}
function qzStartTimer(){qzStopTimer();QZ_T=setInterval(()=>{const Z=S.qz;if(S.view!=="quiz"||!Z||!Z.started||Z.res){qzStopTimer();return}
  const el=document.getElementById("qztimer"),l=qzLeft();if(el)el.textContent=clockFmt(l);if(l<=0){qzStopTimer();qzSubmit(true)}},1000)}
function qzOpen(id){const q=QZ[id];if(!q)return;qzStopTimer();S.qz={id,started:false,res:null,ans:{},chk:{},i:0};go("quiz")}
function qzCanStart(q,uid){const t=Date.now(),subs=qzSubs(q.id,uid);
  if(!q.questions||!q.questions.length)return "Bài chưa mở"+(q.openAt?": mở lúc "+qzWhen(q.openAt):"")+".";
  if(q.openAt&&t<q.openAt)return "Bài chưa mở: mở lúc "+qzWhen(q.openAt)+".";
  if(q.closeAt&&t>q.closeAt)return "Bài đã hết hạn lúc "+qzWhen(q.closeAt)+", không làm được nữa.";
  if(q.kind==="test"&&subs.length>=Math.max(1,+q.maxAttempts||1))return "Em đã dùng hết "+Math.max(1,+q.maxAttempts||1)+" lần làm bài này.";
  return ""}
function qzStart(){const Z=S.qz,D=qzData();if(!Z||!D)return;const q=D.q,k=curKid();
  if(!Z.preview){const why=qzCanStart(q,k&&k.id);if(why){Z.err=why;render();return}}
  const n=q.questions.length,idx=[...Array(n).keys()];Z.order=q.shuffle?shuffle(idx):idx;Z.perm={};
  q.questions.forEach((x,i)=>{if(x.type==="mcq"){const p=(x.opts||[]).map((_,j)=>j);Z.perm[i]=q.shuffle?shuffle(p):p}});
  Z.ans={};Z.chk={};Z.i=0;Z.ok=0;Z.started=true;Z.res=null;Z.err="";Z.confirm=false;Z.t0=Date.now();
  Z.attempt=Z.preview?1:qzSubs(q.id,k.id).length+1;
  Z.min=q.kind==="test"?Math.max(0.05,Math.min(+q.minutes||15,q.closeAt?(q.closeAt-Date.now())/60000:1e9)):null;
  if(Z.min)qzStartTimer();render();window.scrollTo(0,0)}
function qzReadInputs(){const Z=S.qz;if(!Z)return;document.querySelectorAll("[data-qzin]").forEach(el=>{const v=el.value.trim();Z.ans[+el.dataset.qzin]=v===""?undefined:v});
  document.querySelectorAll("[data-qzes]").forEach(el=>{Z.ans[+el.dataset.qzes]=el.value})}
function qzSubmit(auto){const Z=S.qz,D=qzData(),k=curKid();if(!Z||!Z.started||Z.res||Z.busy||!D)return;qzReadInputs();qzStopTimer();
  if(Z.preview){const G=qzGradeLocal(Z.full,Z.ans);Z.res={doc:Object.assign({answers:Z.ans,attempt:1,at:Date.now()},G),key:qzSplit(Z.full).key,auto:!!auto};Z.started=false;render();window.scrollTo(0,0);return}
  Z.busy=true;STORE.quiz.submit(Z.id,{answers:Z.ans,startedAt:Z.t0}).then(r=>{Z.busy=false;Z.res={id:r.id,doc:r.doc,key:r.key,auto:!!auto};Z.started=false;
      if(typeof draftClear==="function")draftClear();chime(true);render();window.scrollTo(0,0)})
    .catch(e=>{Z.busy=false;Z.started=false;Z.err=(e&&e.message)||errText(e);if(typeof draftClear==="function")draftClear();render()})}
function qzQHTML(D,i,mode){const Z=S.qz,x=D.q.questions[i],kk=mode==="do"?null:((D.key||{}).answers||[])[i];const dq=qzDisp(x,kk);
  return qzSwap(qHTML(dq,{perm:Z.perm&&Z.perm[i]},Z.ans[i],i,mode))}
function qzResultHTML(D){const Z=S.qz,R=Z.res,s=R.doc,q=D.q,key=R.key||(Z.preview?null:QZK[Z.id])||null,sc=Z.preview?s.score10:qzScore10(Object.assign({id:R.id},s));
  const pend=s.essayMax&&sc==null;const isRev=q.kind==="review";
  const top=isRev?`<div class="asres ${qzPct(s)>=50?"ok":"no"}" id="qzres"><div class="mqbig">${qzPct(s)}<small>%</small></div><div><b>${qzPct(s)>=80?"Giỏi lắm!":qzPct(s)>=50?"Khá lắm!":"Cố lên nhé!"}</b><p>Em đúng ${s.perQ.filter(x=>x.ok).length}/${s.perQ.filter(x=>!x.essay).length} câu. Bài ôn tập không tính điểm — làm lại bao nhiêu lần cũng được.</p></div></div>`
    :`<div class="asres ${pend?"":sc>=5?"ok":"no"}" id="qzres"><div class="mqbig">${pend?fmtPt(s.auto):fmtPt(sc)}<small>${pend?"/"+fmtPt(s.autoMax):"/10"}</small></div><div><b>${R.auto?"Hết giờ — bài đã tự nộp. ":""}Đã nộp lần ${s.attempt}.</b>
      <p>${pend?"Phần trắc nghiệm được "+fmtPt(s.auto)+"/"+fmtPt(s.autoMax)+" điểm. Phần tự luận ("+fmtPt(s.essayMax)+" điểm) chờ thầy cô chấm, điểm sẽ hiện ở đây và trong sổ điểm.":"Điểm quy về thang 10."}</p></div></div>`;
  let body="";
  if(key){body=`<h3 class="mqh">Xem lại bài làm</h3><ol class="aslist">${q.questions.map((x,i)=>{const dq=qzDisp(x,(key.answers||[])[i]);
      return `<li>${x.type==="essay"?qHTML(dq,null,s.answers[i],i,"review")+(dq.solution?`<details class="essol"><summary>Lời giải mẫu</summary><div>${dq.solution}</div></details>`:""):qzSwap(qHTML(dq,{perm:Z.perm&&Z.perm[i]},s.answers[i],i,"review"))}</li>`}).join("")}</ol>`}
  else body=`<h3 class="mqh">Kết quả từng câu</h3><p class="muted small">${q.showAnswers==="khong"?"Thầy cô không công bố đáp án bài này.":q.showAnswers==="sau"?"Đáp án hiện sau khi đề đóng ("+qzWhen(q.closeAt)+").":"Đáp án hiện khi em đã dùng hết số lần làm."}</p>
    <div class="ptable"><table><caption class="sr">Điểm từng câu</caption><thead><tr><th scope="col">Câu</th><th scope="col">Loại</th><th scope="col">Kết quả</th></tr></thead><tbody>${s.perQ.map((p,i)=>`<tr><td>${i+1}</td><td>${QZ_TYPE[q.questions[i].type]}</td><td>${p.essay?"Chờ chấm":p.ok?"Đúng · "+fmtPt(p.pts)+"/"+fmtPt(p.max):fmtPt(p.pts)+"/"+fmtPt(p.max)}</td></tr>`).join("")}</tbody></table></div>`;
  const again=Z.preview||isRev||!qzCanStart(q,(curKid()||{}).id);
  return top+body+`<div class="mqbtns">${again?`<button class="btn" data-act="qz-start">${isRev?"↻ Ôn lại":"Làm lại"}</button>`:""}<button class="btn ghost" data-act="qz-back">${Z.preview?"Về trình soạn đề":"Về trang chủ"}</button></div>`}
function vQuiz(){const Z=S.qz,D=qzData();if(!Z||!D)return `${header()}<div class="mempty"><b>Không tìm thấy bài.</b><button class="btn" data-act="qz-back">Về trang chủ</button></div>`;
  const q=D.q,k=curKid(),isRev=q.kind==="review",max=Math.max(1,+q.maxAttempts||1),subs=Z.preview?[]:qzSubs(q.id,k&&k.id);
  const head=`${header()}${Z.preview?`<div class="pvbar" role="status"><span><b>Đang xem trước đề</b> · bài làm không được lưu</span><button class="btn small" data-act="qz-back">← Về trình soạn đề</button></div>`:""}<button class="crumb" data-act="qz-back">← ${Z.preview?"Trình soạn đề":"Trang chủ"}</button>
   <section class="ashead"><small>${QZ_KIND[q.kind]} · ${esc(q.ownerName||"Thầy cô")} · ${isRev?"không tính giờ, không tính điểm":(q.minutes||15)+" phút · thang 10 · tối đa "+max+" lần"}</small><h1>${esc(q.title)}</h1>
    <p class="muted">Mở ${qzWhen(q.openAt)} · đóng ${qzWhen(q.closeAt)} · ${(q.questions||[]).length||q.qCount||0} câu</p></section>`;
  if(Z.res)return head+qzResultHTML(D);
  if(Z.started){
    if(isRev){const n=Z.order.length,i=Z.order[Z.i],x=q.questions[i],chk=!!Z.chk[i],a=Z.ans[i];
      if(!D.key)return head+`<p class="note">Đang tải đáp án…</p>`;
      const can=x.type==="tf"?[0,1,2,3].every(j=>a&&a[j]!=null):x.type==="short"?a!=null&&String(a).trim()!=="":x.type==="essay"?true:a!=null;
      return head+`<div class="mq aspanel" id="qzrev"><div class="mqtop"><span>Câu ${Z.i+1}/${n}</span><span class="mqbar"><i style="width:${(Z.i+(chk?1:0))/n*100}%"></i></span><span class="lvtag">${LV_NAMES[x.lv]||""}</span></div>
        ${x.type==="essay"?qHTML(qzDisp(x,chk?(D.key.answers||[])[i]:null),null,a,i,chk?"review":"do").replace(/data-ases=/g,"data-qzes=").replace(/id="as-es-/g,'id="qz-es-')+(chk?`<div class="essol"><span class="estag">Lời giải mẫu</span><div>${qzT(((D.key.answers||[])[i]||{}).solution||"")}</div></div>`:""):qzQHTML(D,i,chk?"fb":"do")}
        <div class="mqbtns">${chk?`<button class="btn" data-act="qz-next">${Z.i+1<n?"Câu tiếp →":"Xem kết quả"}</button>`:x.type!=="mcq"?`<button class="btn" data-act="qz-check" ${can?"":"disabled"}>${x.type==="essay"?"Xem lời giải mẫu":"Kiểm tra"}</button>`:""}</div></div>`}
    return head+`<div class="astimer" role="timer" aria-live="off">Còn lại <b id="qztimer">${clockFmt(qzLeft())}</b> · Lần ${Z.attempt}</div>
      <ol class="aslist" id="qzlist">${Z.order.map(i=>{const x=q.questions[i];return `<li><span class="lvtag">${QZ_TYPE[x.type]} · ${fmtPt(+x.points||0)} điểm</span>${qzQHTML(D,i,"do")}</li>`}).join("")}</ol>
      <div class="mqbtns"><button class="btn" data-act="qz-submit">Nộp bài</button>${Z.confirm?`<span class="confirm" role="group" aria-label="Xác nhận nộp bài">Nộp bài và kết thúc?<button class="btn small" data-act="qz-submit-yes">Nộp</button><button class="btn ghost small" data-act="qz-submit-no">Làm tiếp</button></span>`:""}</div>`}
  const why=Z.preview?"":qzCanStart(q,k&&k.id);
  const rows=subs.map(s=>{const v=qzScore10(s);return `<tr><td>Lần ${s.attempt}</td><td>${fmtDate(s.at)}</td><td class="num">${isRev?qzPct(s)+"% đúng":v==null?`<span class="pill wait">Chờ chấm</span> ${fmtPt(s.auto)}/${fmtPt(s.autoMax)}`:`<b>${fmtPt(v)}/10</b>`}</td></tr>${GRADES[s.id]&&GRADES[s.id].comment?`<tr class="excm"><td colspan="3">Nhận xét của thầy cô: ${esc(GRADES[s.id].comment)}</td></tr>`:""}`}).join("");
  return head+`<div class="asintro"><ul>${isRev?`<li>Không tính giờ. Mỗi câu em kiểm tra ngay và xem giải thích.</li><li>Làm lại không giới hạn, không vào sổ điểm (thầy cô thấy em đã ôn và tỉ lệ đúng).</li>`
      :`<li>Thời gian ${q.minutes||15} phút — hết giờ bài tự nộp. Rời trang giữa chừng: bài được lưu, quay lại làm tiếp (đồng hồ vẫn chạy).</li><li>Tối đa ${max} lần · em đã làm ${subs.length} lần.</li><li>Trắc nghiệm, đúng/sai, trả lời ngắn chấm ngay; tự luận thầy cô chấm.</li>`}</ul>
    ${why?`<p class="err" id="qzblock" role="alert">${esc(why)}</p>`:""}${Z.err&&!why?`<p class="err" role="alert">${esc(Z.err)}</p>`:""}
    <button class="btn" data-act="qz-start" ${why?"disabled":""}>${subs.length?(isRev?"↻ Ôn lại":"Làm lần "+(subs.length+1)):"Bắt đầu"}</button></div>
   ${subs.length?`<h3 class="mqh">Các lần đã làm</h3><div class="ptable"><table><caption class="sr">Các lần đã làm</caption><thead><tr><th scope="col">Lần</th><th scope="col">Nộp lúc</th><th scope="col">${isRev?"Tỉ lệ đúng":"Điểm"}</th></tr></thead><tbody>${rows}</tbody></table></div>`:""}`}
function qzRevCheck(){const Z=S.qz,D=qzData();if(!Z||!D||!D.key)return;const i=Z.order[Z.i];if(Z.chk[i])return;qzReadInputs();const x=D.q.questions[i],k=(D.key.answers||[])[i]||{},a=Z.ans[i];let ok=false;
  if(x.type==="mcq")ok=a!=null&&+a===k.a;else if(x.type==="tf")ok=(k.items||[]).every((it,j)=>a&&a[j]===it.a);else if(x.type==="short")ok=a!=null&&!!numMatch(String(a),(k.answers||[]).map(String),k.tol);else ok=true;
  Z.chk[i]=true;if(ok&&x.type!=="essay")Z.ok++;if(x.type!=="essay")chime(ok);render()}

/* ---------- GIÁO VIÊN / HIỆU TRƯỞNG / ADMIN: danh sách, soạn đề, kết quả ---------- */
function QA(){const u=meUser(),id=u?u.id:null;if(!S.qa||S.qa.uid!==id)S.qa={uid:id,mode:"list",draft:null,editing:null,errs:[],ferr:{},msg:"",msgKind:"",f:{cls:"",kind:"",st:""},
  add:"bank",bank:{grade:"",ch:"",bai:"",lv:"",kind:"",q:"",sel:{}},mx:{ch:"",kind:"",nb:2,th:2,vd:1,vdc:0},confirmDel:null,res:null};return S.qa}
const qaStaff=()=>["admin","principal"].includes(myRole());
function qaCanEdit(q){const u=meUser();return !!u&&!!q&&(qaStaff()||(u.role==="teacher"&&q.owner===u.id))}
function qaHasSubs(id){return !!id&&Object.values(SUBS).some(s=>s.kind==="quiz"&&s.quizId===id)}
function qaClasses(){return myRole()==="teacher"?myClasses():classList()}
function qaBlank(kind){const u=meUser(),c0=qaClasses()[0],t=Date.now(),d0=new Date();d0.setMinutes(0,0,0);
  return {id:"",kind,title:"",owner:u.id,ownerName:u.name,classIds:c0?[c0.id]:[],grade:c0&&+c0.grade||6,subj:"toan",status:"draft",minutes:kind==="test"?15:null,maxAttempts:kind==="test"?1:null,
    openAt:d0.getTime(),closeAt:d0.getTime()+7*864e5,shuffle:kind==="test",showAnswers:kind==="test"?"sau":"ngay",thangDiem:10,questions:[]}}
function qaNewQ(type){const b={id:"q"+uid(),type,text:"",points:QZ_PTS[type],lv:type==="essay"?"vd":"nb"};
  if(type==="mcq")Object.assign(b,{opts:["","","",""],a:0,why:""});if(type==="tf")Object.assign(b,{items:[0,1,2,3].map(()=>({s:"",a:true,why:""})),lv:"th"});
  if(type==="short")Object.assign(b,{answers:[""],tol:0,unit:"",why:"",lv:"th"});if(type==="essay")Object.assign(b,{solution:"",checklist:[]});return b}
/* ngân hàng câu: lấy câu gốc (JSON thô, còn LaTeX) từ kho bài theo id câu "bài#bước#câu" */
function qaRawOf(q){const p=String(q.id).split("#"),d=EXT.ldocs[p[0]];if(!d)return null;let r=null;
  if(p[1]==="c"){const c=d.check;if(c&&Array.isArray(c.o))r={type:"mcq",text:c.q,opts:c.o.slice(),a:c.a,why:"",lv:"nb"}}
  else{const s=(d.steps||[])[+p[1]-1];if(!s)return null;
    if(s.type==="quiz"){const x=(s.questions||[])[+p[2]];if(x)r={type:"mcq",text:x.q,opts:x.opts.slice(),a:x.a,why:x.why||"",lv:x.lv||s.lv||"th",fig:x.fig}}
    else if(s.type==="numeric")r={type:"short",text:s.q,answers:(Array.isArray(s.answer)?s.answer:[s.answer]).map(String),tol:s.tol||0,unit:s.unit||"",why:s.why||"",lv:s.lv||"th",fig:s.fig};
    else if(s.type==="truefalse")r={type:"tf",text:s.stem,items:(s.items||[]).map(it=>({s:it.s,a:!!it.a,why:it.why||""})),lv:s.lv||"th",fig:s.fig};
    else if(s.type==="essay")r={type:"essay",text:s.problem,solution:s.solution,checklist:(s.checklist||[]).slice(),lv:s.lv||"vd",fig:s.fig}}
  if(!r)return null;Object.keys(r).forEach(k=>{if(r[k]==null)delete r[k]});return Object.assign(r,{id:"q"+uid(),points:QZ_PTS[r.type],ch:q.ch||undefined,src:q.id})}
function qaPool(prog,grade,ch){const ix=bankIndex(prog,grade);return Object.values(ix).filter(q=>(!ch||q.ch===+ch)&&!q.deot&&EXT.ldocs[String(q.id).split("#")[0]])}
const qaQText=q=>stripTags(q.raw||q.q||q.stem||q.problem||"");
const qaKindOf={mcq:"mcq",tf:"tf",short:"short",essay:"essay"};

/* ---------- kiểm tra hợp lệ (lỗi tiếng Việt, gắn vào ô) ---------- */
function qaValidate(d){const E=[],put=(p,m)=>E.push({p,m}),u=meUser();
  if(String(d.title||"").trim().length<2)put("title","Tiêu đề cần ít nhất 2 ký tự.");
  if(!(d.classIds||[]).length)put("classIds","Chọn ít nhất một lớp được giao.");
  else if(u.role==="teacher"){const mine=myClasses().map(c=>c.id);if(d.classIds.some(c=>!mine.includes(c)))put("classIds","Chỉ giao cho lớp thầy cô dạy.")}
  if(!d.openAt)put("openAt","Chọn thời điểm mở đề.");if(!d.closeAt)put("closeAt","Chọn thời điểm đóng đề.");else if(d.openAt&&d.closeAt<=d.openAt)put("closeAt","Thời điểm đóng phải sau thời điểm mở.");
  if(d.kind==="test"){if(!(Number.isInteger(+d.minutes)&&+d.minutes>=1&&+d.minutes<=180))put("minutes","Thời gian làm bài từ 1 đến 180 phút.");
    if(!(Number.isInteger(+d.maxAttempts)&&+d.maxAttempts>=1&&+d.maxAttempts<=10))put("maxAttempts","Số lần làm từ 1 đến 10.")}
  if(!(d.questions||[]).length)put("questions","Đề cần ít nhất 1 câu hỏi.");if((d.questions||[]).length>60)put("questions","Tối đa 60 câu mỗi đề.");
  (d.questions||[]).forEach((x,i)=>{const P="questions."+i+".",N="Câu "+(i+1)+": ";
    if(!String(x.text||"").trim())put(P+"text",N+"chưa có nội dung câu hỏi.");
    if(!(+x.points>0&&+x.points<=100))put(P+"points",N+"điểm phải lớn hơn 0.");
    if(x.type==="mcq"){const o=(x.opts||[]).map(s=>String(s||"").trim());if(o.length<2||o.some(s=>!s))put(P+"opts",N+"điền đủ các phương án (không để trống).");
      else if(new Set(o).size!==o.length)put(P+"opts",N+"có hai phương án giống nhau.");if(!(Number.isInteger(+x.a)&&+x.a>=0&&+x.a<o.length))put(P+"opts",N+"chọn phương án đúng.")}
    if(x.type==="tf"){if((x.items||[]).length!==4||x.items.some(it=>!String(it.s||"").trim()))put(P+"items",N+"điền đủ 4 ý a, b, c, d.");if((x.items||[]).some(it=>typeof it.a!=="boolean"))put(P+"items",N+"chọn Đúng/Sai cho từng ý.")}
    if(x.type==="short"){const A=(x.answers||[]).map(s=>String(s||"").trim()).filter(Boolean);if(!A.length)put(P+"answers",N+"chưa có đáp số.");
      else if(A.some(a=>!parseNum(a)))put(P+"answers",N+"đáp số phải là số, ví dụ 12 · 0,75 · 3/4.");if(x.tol!=null&&x.tol!==""&&!(+x.tol>=0))put(P+"tol",N+"sai số không âm.")}
    if(x.type==="essay"&&!String(x.solution||"").trim())put(P+"solution",N+"cần lời giải mẫu / hướng dẫn chấm.")});
  return E}
function qaErr(p){const st=QA(),m=st.ferr[p];return m&&m.length?`<p class="ferr show" id="qae-${esc(p.replace(/\./g,"-"))}" role="alert">${icn("alert","sm")}<span>${m.map(esc).join(" ")}</span></p>`:""}
function qaInv(p){const st=QA();return st.ferr[p]&&st.ferr[p].length?` aria-invalid="true" aria-describedby="qae-${esc(p.replace(/\./g,"-"))}"`:""}
let QA_N=0;
function qaField(lbl,p,val,o){o=o||{};const id="qa-"+(++QA_N),pv=o.tex&&(o.rows||o.pv),show=pv&&/\$/.test(String(val||""));
  const ctl=o.rows?`<textarea id="${id}" data-qa="${esc(p)}"${o.kind?` data-qak="${o.kind}"`:""} rows="${o.rows}" spellcheck="false" placeholder="${esc(o.ph||"")}"${o.dis?" disabled":""}${qaInv(p)}${pv?` data-pv="${id}-pv"`:""}>${esc(val==null?"":val)}</textarea>`
    :`<input id="${id}" data-qa="${esc(p)}"${o.kind?` data-qak="${o.kind}"`:""} value="${esc(val==null?"":val)}"${o.type?` type="${o.type}"`:""}${o.attrs||""} placeholder="${esc(o.ph||"")}"${o.dis?" disabled":""}${qaInv(p)}${pv?` data-pv="${id}-pv"`:""}>`;
  return `<div class="sf${o.cls?" "+o.cls:""}"><label for="${id}">${esc(lbl)}</label>${ctl}${pv?`<div class="aupv" id="${id}-pv"${show?"":" hidden"}><small>Xem trước công thức</small><div>${show?qzT(val):""}</div></div>`:""}${o.hint?`<small class="muted">${o.hint}</small>`:""}${qaErr(p)}</div>`}
function qaSel(lbl,p,val,opts,o){o=o||{};const id="qa-"+(++QA_N);return `<div class="sf${o.cls?" "+o.cls:""}"><label for="${id}">${esc(lbl)}</label><select id="${id}" data-qa="${esc(p)}"${o.kind?` data-qak="${o.kind}"`:""}${o.rr?' data-rr="1"':""}${o.dis?" disabled":""}${qaInv(p)}>${opts.map(([v,n])=>`<option value="${esc(v)}" ${String(v)===String(val==null?"":val)?"selected":""}>${esc(n)}</option>`).join("")}</select>${qaErr(p)}</div>`}
function qaQForm(x,i,n,lock){const P="questions."+i,dis=lock;
  const head=`<div class="stchead"><span class="stepbig">${i+1}</span><b class="autype">${QZ_TYPE[x.type]}${x.src?` <small class="muted">· từ ngân hàng</small>`:""}</b>
    ${lock?"":`<span class="stcbtn"><button type="button" class="btn ghost small" data-act="qa-up" data-i="${i}" ${i?"":"disabled"} aria-label="Đưa câu ${i+1} lên">▲</button><button type="button" class="btn ghost small" data-act="qa-down" data-i="${i}" ${i<n-1?"":"disabled"} aria-label="Đưa câu ${i+1} xuống">▼</button><button type="button" class="btn ghost small" data-act="qa-dup" data-i="${i}" aria-label="Nhân bản câu ${i+1}">⧉</button><button type="button" class="btn ghost small" data-act="qa-rm" data-i="${i}" aria-label="Xoá câu ${i+1}">✕</button></span>`}</div>`;
  let body=qaField(x.type==="tf"?"Phần dẫn chung":x.type==="essay"?"Đề bài tự luận":"Câu hỏi",P+".text",x.text,{rows:2,tex:true,dis})+(x.fig?`<div class="qafig">${typeof figBox==="function"?figBox(x.fig)||"":""}<small class="muted">Hình vẽ từ ngân hàng câu</small></div>`:"");
  if(x.type==="mcq")body+=`<div class="auopts" role="radiogroup" aria-label="Đáp án đúng câu ${i+1}">${(x.opts||[]).map((o,k)=>{const oid="qa-o-"+i+"-"+k;return `<div class="auopt"><label class="aurad"><input type="radio" name="qa-a-${i}" data-qa="${P}.a" data-qak="int" value="${k}" ${+x.a===k?"checked":""}${dis?" disabled":""}><span class="sr">Phương án ${"ABCDEF"[k]} đúng</span><b aria-hidden="true">${"ABCDEF"[k]}</b></label><input id="${oid}" data-qa="${P}.opts.${k}" value="${esc(o||"")}" aria-label="Phương án ${"ABCDEF"[k]} câu ${i+1}" placeholder="Phương án ${"ABCDEF"[k]}" data-pv="${oid}-pv"${dis?" disabled":""}${qaInv(P+".opts")}><div class="aupv" id="${oid}-pv" hidden><div></div></div></div>`}).join("")}</div>${qaErr(P+".opts")}
    ${dis?"":`<div class="aurow"><button type="button" class="btn ghost small" data-act="qa-oadd" data-i="${i}" ${(x.opts||[]).length>=6?"disabled":""}>＋ Phương án</button><button type="button" class="btn ghost small" data-act="qa-odel" data-i="${i}" ${(x.opts||[]).length<=2?"disabled":""}>Bớt phương án cuối</button></div>`}${qaField("Giải thích",P+".why",x.why,{tex:true,pv:true,dis})}`;
  if(x.type==="tf")body+=(x.items||[]).map((it,j)=>`<div class="qatf"><b>${"abcd"[j]})</b>${qaField("Ý "+"abcd"[j],P+".items."+j+".s",it.s,{tex:true,pv:true,dis,cls:"grow"})}<div class="aurow" role="radiogroup" aria-label="Ý ${"abcd"[j]} câu ${i+1}"><label class="aurad"><input type="radio" name="qa-tf-${i}-${j}" data-qa="${P}.items.${j}.a" data-qak="bool" value="1" ${it.a===true?"checked":""}${dis?" disabled":""}> Đúng</label><label class="aurad"><input type="radio" name="qa-tf-${i}-${j}" data-qa="${P}.items.${j}.a" data-qak="bool" value="0" ${it.a===false?"checked":""}${dis?" disabled":""}> Sai</label></div>${qaField("Giải thích ý "+"abcd"[j],P+".items."+j+".why",it.why,{dis,cls:"grow"})}</div>`).join("")+qaErr(P+".items");
  if(x.type==="short")body+=`<div class="sfrow">${qaField("Đáp số đúng (nhiều đáp số: cách nhau bằng |)",P+".answers",(x.answers||[]).join(" | "),{kind:"answers",dis,ph:"9",cls:"grow"})}${qaField("Sai số",P+".tol",x.tol==null?"":x.tol,{kind:"num",type:"number",attrs:' min="0" step="any"',dis,cls:"sm"})}${qaField("Đơn vị",P+".unit",x.unit,{dis,cls:"sm"})}</div>${qaField("Giải thích",P+".why",x.why,{tex:true,pv:true,dis})}`;
  if(x.type==="essay")body+=qaField("Lời giải mẫu / hướng dẫn chấm",P+".solution",x.solution,{rows:4,tex:true,dis})+qaField("Tiêu chí chấm — mỗi dòng một ý",P+".checklist",(x.checklist||[]).join("\n"),{rows:3,kind:"lines",dis});
  body+=`<div class="sfrow">${qaSel("Mức độ",P+".lv",x.lv||"",AU_LV,{cls:"sm",dis})}${qaField("Điểm",P+".points",x.points,{kind:"num",type:"number",attrs:' min="0.25" step="0.25"',dis,cls:"sm"})}</div>`;
  return `<div class="stcard qacard" id="qa-q-${i}">${head}${body}</div>`}
function qaBankHTML(d){const st=QA(),B=st.bank,prog=d.subj||"toan",gs=auGrades(prog),g=+B.grade||+d.grade||gs[0],T=treeOf(prog,g),chs=T?treeChapters(T).filter((c,i,a)=>a.findIndex(y=>y.ch===c.ch)===i):[];
  const c=chs.find(x=>x.ch===+B.ch),bais=c?treeChapters(T).filter(x=>x.ch===c.ch).flatMap(x=>x.bais):[];const used=new Set(d.questions.map(x=>x.src).filter(Boolean)),q=auNorm(B.q).trim();
  const pool=qaPool(prog,g,B.ch).filter(x=>(!B.bai||x.no===B.bai)&&(!B.lv||x.lv===B.lv)&&(!B.kind||x.kind===B.kind)&&(!q||auNorm(qaQText(x)).includes(q)));const shown=pool.slice(0,30),nsel=Object.keys(B.sel).filter(k=>B.sel[k]).length;
  return `<div class="sfrow aufilt"><div class="sf sm"><label for="qb-g">Lớp</label><select id="qb-g" data-qab="grade">${gs.map(x=>`<option value="${x}" ${x===g?"selected":""}>Lớp ${x}</option>`).join("")}</select></div>
     <div class="sf"><label for="qb-c">Chương</label><select id="qb-c" data-qab="ch"><option value="">Tất cả chương</option>${chs.map(x=>`<option value="${x.ch}" ${x.ch===+B.ch?"selected":""}>${esc(stripTags(x.label||chLabel(prog,x.ch)))}. ${esc(stripTags(x.title))}</option>`).join("")}</select></div>
     ${c?`<div class="sf"><label for="qb-b">Bài</label><select id="qb-b" data-qab="bai"><option value="">Mọi bài</option>${bais.map(b=>`<option value="${esc(b.key)}" ${b.key===B.bai?"selected":""}>${esc(b.label)} · ${esc(stripTags(b.title))}</option>`).join("")}</select></div>`:""}
     <div class="sf sm"><label for="qb-l">Mức độ</label><select id="qb-l" data-qab="lv"><option value="">Mọi mức</option>${AU_LV.slice(1).map(([k,v])=>`<option value="${k}" ${k===B.lv?"selected":""}>${v}</option>`).join("")}</select></div>
     <div class="sf sm"><label for="qb-k">Loại câu</label><select id="qb-k" data-qab="kind"><option value="">Mọi loại</option>${Object.entries(QZ_TYPE).map(([k,v])=>`<option value="${k}" ${k===B.kind?"selected":""}>${v}</option>`).join("")}</select></div>
     <div class="sf"><label for="qb-q">Từ khoá</label><input id="qb-q" type="search" data-qab="q" data-keep value="${esc(B.q)}" placeholder="phân số, lũy thừa…"></div></div>
   <p class="muted small" aria-live="polite">${pool.length} câu phù hợp${pool.length>shown.length?" · hiện "+shown.length+" câu đầu":""} · đã chọn ${nsel}</p>
   <ul class="qabank">${shown.map(x=>{const on=!!B.sel[x.id],dup=used.has(x.id),it=itemOf(x),cid="qb-s-"+x.id.replace(/[^a-z0-9]/gi,"_");
     return `<li class="${on?"on":""}"><label class="aurad"><input type="checkbox" id="${cid}" data-qasel="${esc(x.id)}" ${on?"checked":""}${dup?" disabled":""}> <span><b>${QZ_TYPE[qaKindOf[x.kind]]||x.kind}</b> · ${LV_NAMES[x.lv]||""}${dup?" · đã có trong đề":""}<br><small>${esc(qaQText(x).slice(0,160))}</small></span></label>
       <details><summary>Xem trước</summary>${qHTML(x,it,undefined,0,"review").replace(/data-act="as-[a-z]+"/g,"").replace(/data-as(in|es)="\d+"/g,"")}</details></li>`}).join("")}</ul>
   <div class="aurow"><button type="button" class="btn" data-act="qa-bankadd" ${nsel?"":"disabled"}>Thêm ${nsel} câu đã chọn</button></div>`}
function qaMxHTML(d){const st=QA(),M=st.mx,prog=d.subj||"toan",g=+d.grade||6,T=treeOf(prog,g),chs=T?treeChapters(T).filter((c,i,a)=>a.findIndex(y=>y.ch===c.ch)===i):[];
  return `<p class="muted small">Chọn chương và số câu mỗi mức độ — hệ thống lấy ngẫu nhiên từ ngân hàng câu lớp ${g}, sau đó thầy cô sửa tay từng câu.</p>
   <div class="sfrow aufilt"><div class="sf"><label for="qm-c">Chương</label><select id="qm-c" data-qam="ch"><option value="">Tất cả chương</option>${chs.map(x=>`<option value="${x.ch}" ${x.ch===+M.ch?"selected":""}>${esc(stripTags(x.label||chLabel(prog,x.ch)))}. ${esc(stripTags(x.title))}</option>`).join("")}</select></div>
    <div class="sf sm"><label for="qm-k">Loại câu</label><select id="qm-k" data-qam="kind"><option value="">Mọi loại</option>${Object.entries(QZ_TYPE).map(([k,v])=>`<option value="${k}" ${k===M.kind?"selected":""}>${v}</option>`).join("")}</select></div>
    ${["nb","th","vd","vdc"].map(lv=>`<div class="sf sm"><label for="qm-${lv}">${LV_NAMES[lv]}</label><input id="qm-${lv}" type="number" min="0" max="30" data-qam="${lv}" value="${+M[lv]||0}"></div>`).join("")}</div>
   <div class="aurow"><button type="button" class="btn" data-act="qa-mx">Sinh câu theo ma trận</button></div>`}
function qaEditorHTML(){const st=QA(),d=st.draft,lock=qaHasSubs(st.editing),u=meUser();QA_N=0;const n=d.questions.length,tot=qzR2(d.questions.reduce((a,x)=>a+(+x.points||0),0));
  const cls=qaClasses(),isT=d.kind==="test";
  const errTop=st.errs.length?`<div class="sterrs" role="alert" id="qa-errs"><b>Cần sửa ${st.errs.length} lỗi:</b><ul>${st.errs.slice(0,10).map(e=>`<li>${esc(e.m)}</li>`).join("")}</ul></div>`:"";
  return `<section class="studio qaedit"><button class="crumb" data-act="qa-list">← Danh sách đề</button>
   <div class="sthead"><div><h1>${st.editing?"Sửa":"Tạo"} ${QZ_KIND[d.kind].toLowerCase()}</h1><p>${isT?"Tính giờ, giới hạn số lần, tự chấm phần khách quan; tự luận vào hàng “Chờ chấm”; điểm vào sổ điểm lớp.":"Không tính giờ, làm lại không giới hạn, xem giải thích ngay sau mỗi câu, không vào sổ điểm."}</p></div></div>
   ${roleMsg(st)}${errTop}
   ${lock?`<p class="note" role="status">${icn("lock","sm")} Đề đã có bài nộp: chỉ sửa được tiêu đề, hạn, thời gian, số lần, trạng thái. Muốn đổi câu hỏi hãy <button class="btn ghost small" data-act="qa-clone" data-id="${esc(st.editing)}">Nhân bản thành đề mới</button>.</p>`:""}
   <div class="stform"><div class="stbox"><h2>Thông tin đề</h2>
    ${qaField("Tiêu đề","title",d.title,{ph:isT?"Kiểm tra 15 phút — Lũy thừa":"Ôn tập: Tính chia hết"})}
    <div class="sfrow">${qaSel("Môn","subj",d.subj,[["toan","Toán"],["tin","Tin học"]],{rr:true,cls:"sm",dis:lock})}${qaSel("Khối","grade",d.grade,auGrades(d.subj||"toan").map(g=>[g,"Lớp "+g]),{kind:"int",rr:true,cls:"sm",dis:lock})}
     ${qaField("Mở lúc","openAt",qzDT(d.openAt),{kind:"dt",type:"datetime-local",cls:"sm"})}${qaField("Đóng lúc","closeAt",qzDT(d.closeAt),{kind:"dt",type:"datetime-local",cls:"sm"})}
     ${isT?qaField("Thời gian (phút)","minutes",d.minutes,{kind:"int",type:"number",attrs:' min="1" max="180"',cls:"sm"})+qaField("Số lần làm tối đa","maxAttempts",d.maxAttempts,{kind:"int",type:"number",attrs:' min="1" max="10"',cls:"sm"}):""}</div>
    <fieldset class="aufs"><legend>Lớp được giao</legend><div class="chips">${cls.map(c=>`<label class="chip auchk"><input type="checkbox" data-qacls="${esc(c.id)}" ${d.classIds.includes(c.id)?"checked":""}> ${esc(c.name||c.id)}</label>`).join("")||`<span class="muted">Chưa được phân lớp.</span>`}</div>${u.role==="teacher"?`<small class="muted">Chỉ giao cho lớp thầy cô dạy.</small>`:""}${qaErr("classIds")}</fieldset>
    <div class="sfrow">${isT?qaSel("Hiện đáp án cho học sinh","showAnswers",d.showAnswers,Object.entries(QZ_SHOW)):""}
     <div class="sf sm"><span>Xáo trộn</span><label class="aurad"><input type="checkbox" data-qa="shuffle" data-qak="bool" ${d.shuffle?"checked":""}${lock?" disabled":""}> Xáo câu và phương án</label></div>
     <div class="sf sm"><span>Trạng thái</span><div class="aurow" role="radiogroup" aria-label="Trạng thái">${Object.entries(AU_ST).map(([k,v])=>`<label class="aurad"><input type="radio" name="qa-st" data-qa="status" value="${k}" ${d.status===k?"checked":""}> ${v}</label>`).join("")}</div></div></div></div>
   <div class="stbox"><div class="sthead"><h2>Câu hỏi (${n})</h2><p class="qatot" aria-live="polite">Tổng ${fmtPt(tot)} điểm → quy về <b>thang 10</b>${tot?" (mỗi điểm = "+fmtPt(qzR2(10/tot))+" điểm thang 10)":""}${lock||!n?"":` <button type="button" class="btn ghost small" data-act="qa-even">Chia đều 10 điểm</button>`}</p></div>${qaErr("questions")}
    ${d.questions.map((x,i)=>qaQForm(x,i,n,lock)).join("")||`<p class="muted">Chưa có câu nào — thêm bằng một trong ba cách bên dưới.</p>`}</div>
   ${lock?"":`<div class="stbox"><h2>Thêm câu</h2><div class="tabs subtabs" role="group" aria-label="Cách thêm câu">${[["bank","Chọn từ ngân hàng"],["new","Tự viết câu mới"],["mx","Sinh nhanh theo ma trận"]].map(([k,v])=>`<button data-act="qa-addmode" data-id="${k}" aria-pressed="${st.add===k}">${v}</button>`).join("")}</div>
    ${st.add==="bank"?qaBankHTML(d):st.add==="mx"?qaMxHTML(d):`<div class="aurow">${Object.entries(QZ_TYPE).map(([k,v])=>`<button type="button" class="btn ghost" data-act="qa-new" data-id="${k}">＋ ${v}</button>`).join("")}</div>`}</div>`}
   </div><div class="stactions auact"><button class="btn" data-act="qa-preview">${icn("play","sm")} Xem trước</button><button class="btn" data-act="qa-save">Lưu đề</button><button class="btn ghost" data-act="qa-list">Hủy</button></div></section>`}
function qaRow(q){const st=QA(),subs=qzSubs(q.id),kids=new Set(subs.map(s=>s.uid)),can=qaCanEdit(q),id=esc(q.id),pend=subs.filter(s=>s.essayMax&&!GRADES[s.id]).length,t=Date.now();
  const state=q.status!=="published"?"Nháp":t<(q.openAt||0)?"Chưa mở":q.closeAt&&t>q.closeAt?"Đã đóng":"Đang mở";
  const del=st.confirmDel&&st.confirmDel.id===q.id?(st.confirmDel.step===2?`<span class="confirm" role="group" aria-label="Xác nhận lần hai"><span><b>Xoá cả ${subs.length} bài nộp và điểm?</b> Không hoàn tác được.</span><button class="btn small danger" data-act="qa-delall" data-id="${id}">Xoá đề + bài nộp</button><button class="btn ghost small" data-act="qa-delno">Thôi</button></span>`
      :subs.length?`<span class="confirm" role="group" aria-label="Đề đã có bài nộp"><span>Đề đã có ${subs.length} bài nộp. Nên <b>đóng đề</b> thay vì xoá.</span><button class="btn small" data-act="qa-close" data-id="${id}">Đóng đề</button><button class="btn ghost small" data-act="qa-del2" data-id="${id}">Vẫn xoá…</button><button class="btn ghost small" data-act="qa-delno">Thôi</button></span>`
      :`<span class="confirm" role="group" aria-label="Xác nhận xoá"><span>Xoá đề “${esc(q.title)}”?</span><button class="btn small danger" data-act="qa-delyes" data-id="${id}">Xoá</button><button class="btn ghost small" data-act="qa-delno">Thôi</button></span>`):"";
  return `<tr><td><b>${esc(q.title)}</b><br><small class="muted">${QZ_KIND[q.kind]}${q.kind==="test"?" · "+(q.minutes||15)+" phút · "+(q.maxAttempts||1)+" lần":""} · ${(q.questions||[]).length} câu</small></td><td>${esc(auClassesText(q.classIds))}</td>
   <td><span class="pill${state==="Đang mở"?" ok":state==="Nháp"?" wait":""}">${state}</span><br><small class="muted">${qzWhen(q.openAt)} → ${qzWhen(q.closeAt)}</small></td>${qaStaff()?`<td>${esc(q.ownerName||q.owner)}</td>`:""}
   <td class="num">${kids.size}${pend?`<br><span class="pill wait">${pend} chờ chấm</span>`:""}</td>
   <td><div class="adact"><button class="btn ghost small" data-act="qa-res" data-id="${id}">Kết quả</button>${can?`<button class="btn ghost small" data-act="qa-edit" data-id="${id}">Sửa</button>`:""}<button class="btn ghost small" data-act="qa-clone" data-id="${id}">Nhân bản</button>
    ${can?(del||`<button class="btn ghost small" data-act="qa-del" data-id="${id}">Xoá</button>`):""}</div></td></tr>`}
function qaListHTML(){const st=QA(),F=st.f,u=meUser(),t=Date.now();
  const all=Object.values(QZ).filter(q=>qaStaff()||q.owner===u.id).filter(q=>(!F.cls||(q.classIds||[]).includes(F.cls))&&(!F.kind||q.kind===F.kind)&&(!F.st||(F.st==="draft"?q.status!=="published":F.st==="open"?q.status==="published"&&t>=(q.openAt||0)&&!(q.closeAt&&t>q.closeAt):F.st==="closed"?q.status==="published"&&q.closeAt&&t>q.closeAt:true)))
    .sort((a,b)=>(b.updatedAt||0)-(a.updatedAt||0));
  return `<section class="greet"><div><h1>Bài kiểm tra & ôn tập</h1><p>Tạo đề từ ngân hàng câu, tự viết hoặc sinh theo ma trận; giao cho lớp; xem kết quả, chấm tự luận, xuất CSV, in đề.</p></div>
   <div class="stbtns"><button class="btn" data-act="qa-newquiz" data-id="test">＋ Bài kiểm tra</button><button class="btn ghost" data-act="qa-newquiz" data-id="review">＋ Bài ôn tập</button></div></section>${roleMsg(st)}
  <div class="stbox"><div class="sfrow aufilt"><div class="sf sm"><label for="qf-c">Lớp</label><select id="qf-c" data-qaf="cls"><option value="">Mọi lớp</option>${qaClasses().map(c=>`<option value="${esc(c.id)}" ${c.id===F.cls?"selected":""}>${esc(c.name||c.id)}</option>`).join("")}</select></div>
    <div class="sf sm"><label for="qf-k">Loại</label><select id="qf-k" data-qaf="kind"><option value="">Mọi loại</option><option value="test" ${F.kind==="test"?"selected":""}>Bài kiểm tra</option><option value="review" ${F.kind==="review"?"selected":""}>Bài ôn tập</option></select></div>
    <div class="sf sm"><label for="qf-s">Trạng thái</label><select id="qf-s" data-qaf="st"><option value="">Mọi trạng thái</option><option value="draft" ${F.st==="draft"?"selected":""}>Nháp</option><option value="open" ${F.st==="open"?"selected":""}>Đang mở</option><option value="closed" ${F.st==="closed"?"selected":""}>Đã đóng</option></select></div></div>
   ${all.length?`<div class="ptable"><table class="qatab cardtab"><caption class="sr">Danh sách đề</caption><thead><tr><th scope="col">Đề</th><th scope="col">Lớp</th><th scope="col">Trạng thái</th>${qaStaff()?'<th scope="col">Người tạo</th>':""}<th scope="col">Đã nộp</th><th scope="col"><span class="sr">Thao tác</span></th></tr></thead><tbody>${all.map(qaRow).join("")}</tbody></table></div>`:`<p class="muted">Chưa có đề nào phù hợp.</p>`}</div>`}

/* ---------- kết quả + thống kê câu + chấm tự luận ---------- */
function qaKids(q){const seen=new Set(),out=[];(q.classIds||[]).forEach(c=>classStudents(CLASSES[c]).forEach(k=>{if(!seen.has(k.id)){seen.add(k.id);out.push(Object.assign({cls:c},k))}}));return out}
function qaStats(q){const subs=qzSubs(q.id),last={};subs.forEach(s=>{if(!last[s.uid]||s.attempt>last[s.uid].attempt)last[s.uid]=s});const L=Object.values(last);
  return (q.questions||[]).map((x,i)=>{if(x.type==="essay"){const gs=L.map(s=>{const g=GRADES[s.id];if(!g)return null;const ei=(s.essay||[]).findIndex(e=>e.idx===i);return ei<0?null:(g.essayScores||[])[ei]}).filter(v=>v!=null);
      return {n:gs.length,pct:gs.length&&x.points?Math.round(gs.reduce((a,b)=>a+b,0)/gs.length/x.points*100):null,essay:true}}
    const ps=L.map(s=>(s.perQ||[])[i]).filter(Boolean);return {n:ps.length,pct:ps.length?Math.round(ps.filter(p=>p.ok).length/ps.length*100):null}})}
function qaReviewHTML(q,key,s){return `<ol class="aslist">${q.questions.map((x,i)=>{const dq=qzDisp(x,(key.answers||[])[i]),a=(s.answers||{})[i];
  if(x.type==="essay"){const ei=(s.essay||[]).findIndex(e=>e.idx===i),g=GRADES[s.id];return `<li>${qHTML(dq,null,a,i,"review")}<div class="essol"><span class="estag">Điểm</span><div>${g?fmtPt((g.essayScores||[])[ei]||0)+"/"+fmtPt(x.points):"Chờ chấm"}</div></div></li>`}
  return `<li>${qHTML(dq,null,a,i,"review").replace(/data-act="as-[a-z]+"/g,"")}</li>`}).join("")}</ol>`}
function qaResHTML(){const st=QA(),R=st.res,q=QZ[R.id],key=QZK[R.id];if(!q)return `<p class="muted">Đề không còn.</p>`;const isRev=q.kind==="review";
  const kids=qaKids(q),subs=qzSubs(q.id),stats=qaStats(q),pend=subs.filter(s=>s.essayMax&&!GRADES[s.id]);
  const rows=kids.map(k=>{const ss=subs.filter(s=>s.uid===k.id),l=ss[ss.length-1],v=l?qzScore10(l):null,b=qzBest(ss);
    return `<tr><td><b>${esc(k.name)}</b><br><small class="muted">${esc(k.code||k.id)}</small></td><td>${esc(auClassName(k.cls))}</td><td class="num">${ss.length}</td>
     <td class="num">${!l?"—":isRev?qzPct(l)+"%":v==null?`<span class="pill wait">Chờ chấm</span>`:fmtPt(v)}</td><td class="num">${!ss.length?"—":isRev?Math.max(...ss.map(qzPct))+"%":b==null?"—":fmtPt(b)}</td><td>${l?fmtDate(l.at)+(l.late?" (nộp muộn)":""):`<span class="muted">Chưa làm</span>`}</td>
     <td>${l?`<button class="btn ghost small" data-act="qa-sub" data-id="${esc(l.id)}">Xem bài</button>`:""}</td></tr>`}).join("");
  const sv=R.sub&&SUBS[R.sub];
  return `<section class="studio"><button class="crumb" data-act="qa-list">← Danh sách đề</button>
   <div class="sthead"><div><h1>Kết quả: ${esc(q.title)}</h1><p>${QZ_KIND[q.kind]} · ${esc(auClassesText(q.classIds))} · ${subs.length} lượt nộp · ${new Set(subs.map(s=>s.uid)).size}/${kids.length} học sinh${isRev?" · không vào sổ điểm":" · điểm vào sổ điểm lớp (cột “"+esc(qaShort(q))+"”)"}</p></div>
    <div class="stbtns"><button class="btn ghost" data-act="qa-csv" data-id="${esc(q.id)}">${icn("download","sm")} Xuất CSV</button><button class="btn ghost" data-act="qa-print" data-id="${esc(q.id)}" data-mode="de">${icn("printer","sm")} In đề</button><button class="btn ghost" data-act="qa-print" data-id="${esc(q.id)}" data-mode="dapan">In đáp án</button></div></div>
   ${roleMsg(st)}${roleMsg(TC())}
   <div class="ptable"><table class="qares cardtab"><caption>Kết quả từng học sinh</caption><thead><tr><th scope="col">Học sinh</th><th scope="col">Lớp</th><th scope="col">Số lần</th><th scope="col">${isRev?"% đúng lần cuối":"Điểm lần cuối"}</th><th scope="col">${isRev?"% cao nhất":"Cao nhất"}</th><th scope="col">Nộp lúc</th><th scope="col"><span class="sr">Xem</span></th></tr></thead><tbody>${rows}</tbody></table></div>
   <div class="ptable"><table class="qastat"><caption>Thống kê từng câu (lần làm gần nhất của mỗi học sinh)</caption><thead><tr><th scope="col">Câu</th><th scope="col">Loại</th><th scope="col">Mức</th><th scope="col">Điểm</th><th scope="col">Tỉ lệ đúng</th></tr></thead>
    <tbody>${q.questions.map((x,i)=>{const s=stats[i];return `<tr><td>${i+1}. ${esc(stripTags(String(x.text||"")).slice(0,70))}</td><td>${QZ_TYPE[x.type]}</td><td>${LV_NAMES[x.lv]||"—"}</td><td class="num">${fmtPt(+x.points||0)}</td>
     <td class="num"><span class="qabar" aria-hidden="true"><i style="width:${s.pct||0}%"></i></span> ${s.pct==null?"—":s.pct+"%"+(s.essay?" (điểm TB)":"")} <small class="muted">(${s.n})</small></td></tr>`}).join("")}</tbody></table></div>
   ${pend.length?`<div class="sec-h"><h2>Chấm tự luận (${pend.length} chờ chấm)</h2></div>${pend.map(s=>gradeCard(s)).join("")}`:""}
   ${sv&&key?`<div class="stbox" id="qa-subv"><h2>Bài làm của ${esc((kidById(sv.uid)||{}).name||sv.uid)} · lần ${sv.attempt}</h2>${qaReviewHTML(q,key,sv)}${sv.essayMax&&GRADES[sv.id]?gradeCard(sv,true):""}</div>`:""}</section>`}
const qaShort=q=>{const t=String(q.title||"Đề").replace(/^Kiểm tra\s*/i,"KT ");return t.length>16?t.slice(0,15)+"…":t};
function qaCSV(id){const q=QZ[id];if(!q)return;const kids=qaKids(q),subs=qzSubs(id),isRev=q.kind==="review";
  const head=["Mã HS","Họ tên","Lớp","Số lần",isRev?"% đúng lần cuối":"Điểm lần cuối (thang 10)",isRev?"% cao nhất":"Điểm cao nhất","Trạng thái","Nộp lúc"].concat(q.questions.map((x,i)=>"Câu "+(i+1)+" ("+fmtPt(+x.points||0)+"đ)"));
  const rows=[head].concat(kids.map(k=>{const ss=subs.filter(s=>s.uid===k.id),l=ss[ss.length-1],v=l?qzScore10(l):null,b=qzBest(ss);
    return [k.code||k.id,k.name,auClassName(k.cls),ss.length,!l?"":isRev?qzPct(l):v==null?"":fmtPt(v),!ss.length?"":isRev?Math.max(...ss.map(qzPct)):b==null?"":fmtPt(b),!l?"Chưa làm":v==null&&!isRev?"Chờ chấm":"Đã làm",l?fmtDate(l.at):""]
      .concat(q.questions.map((x,i)=>{if(!l)return "";const p=(l.perQ||[])[i]||{};if(p.essay){const g=GRADES[l.id],ei=(l.essay||[]).findIndex(e=>e.idx===i);return g?fmtPt((g.essayScores||[])[ei]||0):"chờ chấm"}return fmtPt(p.pts||0)}))}));
  csvDownload("ket-qua-"+ljSlug(q.title||id)+".csv",rows);setMsg(QA(),"Đã xuất CSV ("+kids.length+" học sinh).","ok")}
function vQuizAdmin(){const st=QA();if(st.mode==="edit"&&st.draft)return qaEditorHTML();if(st.mode==="res"&&st.res)return qaResHTML();return qaListHTML()}

/* ---------- in đề / đáp án (CSS in sẵn có: .printdoc …) ---------- */
function vQzPrint(){const V=S.qzp,q=V&&QZ[V.id],key=V&&QZK[V.id];if(!q)return `${header()}<p class="muted">Đề không còn.</p>`;const full=qzMerge(q,key),mode=V.mode==="dapan"&&key?"dapan":"de",L="ABCDEF";
  const tot=qzR2(full.questions.reduce((a,x)=>a+(+x.points||0),0));
  const qP=(x,i)=>{const f=x.fig&&typeof figBox==="function"?figBox(x.fig)||"":"";
    if(x.type==="mcq")return `<li><div>${qzT(x.text)} <small>(${fmtPt(+x.points||0)} đ)</small></div>${f}<ol class="popts">${x.opts.map((o,j)=>`<li><b>${L[j]}.</b> ${qzT(o)}</li>`).join("")}</ol></li>`;
    if(x.type==="tf")return `<li><div>${qzT(x.text)} <small>(${fmtPt(+x.points||0)} đ)</small></div>${f}<ol class="ptf">${x.items.map((it,j)=>`<li><b>${"abcd"[j]})</b> ${qzT(it.s)}</li>`).join("")}</ol></li>`;
    if(x.type==="short")return `<li><div>${qzT(x.text)} <small>(${fmtPt(+x.points||0)} đ)</small></div>${f}<p class="pans">Đáp số: ……………………${x.unit?" "+esc(x.unit):""}</p></li>`;
    return `<li><div>${qzT(x.text)} <small>(${fmtPt(+x.points||0)} đ)</small></div>${f}</li>`};
  const aP=x=>{if(x.type==="mcq")return `<li><b>${L[x.a]}</b>${x.why?" — "+qzT(x.why):""}</li>`;if(x.type==="tf")return `<li>${x.items.map((it,j)=>"abcd"[j]+") "+(it.a?"Đúng":"Sai")).join(" · ")}</li>`;
    if(x.type==="short")return `<li><b>${esc((x.answers||[]).join(" hoặc "))}${x.unit?" "+esc(x.unit):""}</b></li>`;
    return `<li><div class="psol"><b>Lời giải (${fmtPt(+x.points||0)} điểm)</b><div>${qzT(x.solution||"")}</div>${(x.checklist||[]).length?`<b>Tiêu chí chấm</b><ul>${x.checklist.map(c=>`<li>${qzT(c)}</li>`).join("")}</ul>`:""}</div></li>`};
  return `${header()}<div class="noprint printbar"><button class="btn ghost" data-act="qzp-back">← Quay lại</button><button class="btn" data-act="print">${mode==="dapan"?"In đáp án":"In đề"}</button>
    ${key?`<span class="tabs"><button data-act="qzp-mode" data-id="de" aria-pressed="${mode==="de"}">Đề</button><button data-act="qzp-mode" data-id="dapan" aria-pressed="${mode==="dapan"}">Đáp án</button></span>`:""}<small class="muted">Khổ A4 dọc. Thứ tự câu như khi soạn (bản làm trực tuyến có thể xáo).</small></div>
   <article class="printdoc" id="printdoc"><header class="phd"><div><b>${esc(centerName())}</b><small>${q.subj==="tin"?"Tin học":"Toán"} lớp ${q.grade||""} · ${esc(auClassesText(q.classIds))}</small></div>
    <div class="pti"><h1>${esc(q.title).toUpperCase()}${mode==="dapan"?" — ĐÁP ÁN":""}</h1><p>${QZ_KIND[q.kind]}${q.kind==="test"?" · Thời gian: "+(q.minutes||15)+" phút":""} · ${full.questions.length} câu · Tổng ${fmtPt(tot)} điểm (quy về thang 10)</p><small>Giáo viên: ${esc(q.ownerName||"")}</small></div></header>
    ${mode==="de"?`<p class="pname">Họ và tên: …………………………………… &nbsp; Lớp: ……………</p>`:""}
    <section class="ppart"><ol class="${mode==="dapan"?"pkey":"pqs"}">${full.questions.map((x,i)=>mode==="de"?qP(x,i):aP(x)).join("")}</ol></section><p class="pend">— Hết —</p></article>`}

/* ---------- lưu đề ---------- */
function qaBuild(){const st=QA(),d=JSON.parse(JSON.stringify(st.draft)),u=meUser();if(!d.id)d.id="qz-"+uid();d.title=String(d.title||"").trim();
  d.questions=d.questions.map(x=>{const o=Object.assign({},x);o.text=String(o.text||"").trim();o.points=qzR2(+o.points||0);if(!o.lv)delete o.lv;
    if(o.type==="mcq"){o.opts=o.opts.map(s=>String(s||"").trim());o.a=+o.a||0;if(!String(o.why||"").trim())delete o.why}
    if(o.type==="tf")o.items=o.items.map(it=>({s:String(it.s||"").trim(),a:it.a===true||it.a==="1"?true:it.a===false||it.a==="0"?false:it.a,why:String(it.why||"").trim()}));
    if(o.type==="short"){o.answers=(o.answers||[]).map(s=>String(s||"").trim()).filter(Boolean);o.tol=+o.tol||0;if(!o.unit)delete o.unit;if(!String(o.why||"").trim())delete o.why}
    if(o.type==="essay"){o.checklist=(o.checklist||[]).filter(Boolean)}return o});
  if(d.kind==="review"){d.minutes=null;d.maxAttempts=null;d.showAnswers="ngay"}else{d.minutes=+d.minutes;d.maxAttempts=+d.maxAttempts}
  if(!st.editing){d.owner=u.id;d.ownerName=u.name;d.createdAt=Date.now()}d.updatedAt=Date.now();d.thangDiem=10;d.grade=+d.grade||6;return d}
function qaSave(){const st=QA(),d=qaBuild(),E=qaValidate(d);st.errs=E;st.ferr={};E.forEach(e=>(st.ferr[e.p]=st.ferr[e.p]||[]).push(e.m));
  if(E.length){st.msg="";render();setTimeout(()=>{const el=document.querySelector('#app [aria-invalid="true"]')||document.getElementById("qa-errs");if(el){el.scrollIntoView({block:"center"});el.focus&&el.focus({preventScroll:true})}},0);return}
  const lock=qaHasSubs(st.editing),sd=sdb();let p;
  if(lock){const old=QZ[st.editing];const pub=Object.assign({},old,{title:d.title,openAt:d.openAt,closeAt:d.closeAt,minutes:d.minutes,maxAttempts:d.maxAttempts,status:d.status,showAnswers:d.showAnswers,updatedAt:d.updatedAt});delete pub.id;
    p=sd.doc("quizzes/"+st.editing).set(pub)}
  else{const sp=qzSplit(d);delete sp.pub.id;p=sd.doc("quizzes/"+d.id).set(sp.pub).then(()=>sd.doc("quizKeys/"+d.id).set(sp.key))}
  p.then(()=>{st.mode="list";st.draft=null;st.editing=null;st.errs=[];st.ferr={};setMsg(st,"Đã lưu “"+d.title+"”"+(d.status==="published"?" và giao cho "+auClassesText(d.classIds)+".":" (nháp)."),"ok")}).catch(e=>setMsg(st,errText(e),"bad"))}
function qaSetPath(D,path,val,kind){const parts=path.split(".");let o=D;for(let i=0;i<parts.length-1;i++){const k=parts[i];if(o[k]==null)o[k]=/^\d+$/.test(parts[i+1])?[]:{};o=o[k]}
  let v=val;if(kind==="int")v=val===""?"":parseInt(val,10);else if(kind==="num")v=val===""?"":Number(String(val).replace(",","."));else if(kind==="dt")v=qzParseDT(val);
  else if(kind==="bool")v=typeof val==="boolean"?val:val==="1";else if(kind==="lines")v=String(val).split("\n").map(x=>x.trim()).filter(Boolean);else if(kind==="answers")v=String(val).split("|").map(x=>x.trim());
  o[parts[parts.length-1]]=v}

/* ---------- sự kiện ---------- */
const qaOn=()=>S.view==="parent"&&curTab()==="quizzes";
document.addEventListener("input",e=>{const t=e.target;if(!t||!t.dataset)return;
  if(S.view==="quiz"&&S.qz){if(t.dataset.qzin!=null){S.qz.ans[+t.dataset.qzin]=t.value.trim()===""?undefined:t.value.trim();const b=document.querySelector('[data-act="qz-check"]');if(b)b.disabled=!t.value.trim()}else if(t.dataset.qzes!=null)S.qz.ans[+t.dataset.qzes]=t.value;return}
  if(!qaOn())return;const st=QA();
  if(t.dataset.qab==="q"){st.bank.q=t.value;render();return}
  if(t.dataset.qam){st.mx[t.dataset.qam]=t.value;return}
  if(t.dataset.qa==null||!st.draft||t.type==="radio"||t.type==="checkbox"||t.tagName==="SELECT")return;qaSetPath(st.draft,t.dataset.qa,t.value,t.dataset.qak);
  if(st.ferr[t.dataset.qa]){delete st.ferr[t.dataset.qa];t.removeAttribute("aria-invalid");t.removeAttribute("aria-describedby");const er=document.getElementById("qae-"+t.dataset.qa.replace(/\./g,"-"));if(er)er.remove()}
  if(/\.points$/.test(t.dataset.qa)){const tot=qzR2(st.draft.questions.reduce((a,x)=>a+(+x.points||0),0)),el=document.querySelector(".qatot b");if(el&&el.parentNode){el.parentNode.firstChild.textContent="Tổng "+fmtPt(tot)+" điểm → quy về "}}
  if(t.dataset.pv){const box=document.getElementById(t.dataset.pv);if(box){const has=/\$/.test(t.value);box.hidden=!has;const d=box.querySelector("div");if(d&&has){d.innerHTML=qzT(t.value);texRender()}}}});
document.addEventListener("change",e=>{const t=e.target;if(!t||!t.dataset||!qaOn())return;const st=QA();
  if(t.dataset.qaf){st.f[t.dataset.qaf]=t.value;render();return}
  if(t.dataset.qab){st.bank[t.dataset.qab]=t.value;if(t.dataset.qab==="grade"){st.bank.ch="";st.bank.bai=""}if(t.dataset.qab==="ch")st.bank.bai="";render();return}
  if(t.dataset.qam){st.mx[t.dataset.qam]=t.value;return}
  if(t.dataset.qasel){st.bank.sel[t.dataset.qasel]=t.checked;render();return}
  if(t.dataset.qacls&&st.draft){const D=st.draft;D.classIds=D.classIds.filter(x=>x!==t.dataset.qacls);if(t.checked)D.classIds.push(t.dataset.qacls);return}
  if(t.dataset.qa==null||!st.draft)return;if(t.type==="radio"&&!t.checked)return;
  qaSetPath(st.draft,t.dataset.qa,t.type==="checkbox"?t.checked:t.value,t.dataset.qak);
  if(t.dataset.qa==="subj"||t.dataset.qa==="grade"){st.bank.grade="";st.bank.ch="";st.bank.bai="";st.mx.ch=""}
  if(t.dataset.rr)render()});
document.addEventListener("click",e=>{const b=e.target.closest("[data-act]");if(!b||b.tagName==="SELECT")return;const a=b.dataset.act;if(!/^(qz-|qa-|qzp-)/.test(a))return;const id=b.dataset.id;
  /* học sinh */
  if(a==="qz-open"){qzOpen(id);return}
  if(a==="qz-back"){const Z=S.qz;qzStopTimer();if(Z&&Z.started&&!Z.res&&!Z.preview&&typeof draftSaveNow==="function")draftSaveNow();if(Z&&Z.preview){S.qz=null;S.ptab="quizzes";go("parent");return}S.qz=null;S.prog=null;go("home");return}
  if(a==="qz-start"){qzStart();return}
  if(a==="qz-mcq"){const Z=S.qz;if(!Z||!Z.started)return;const q=+b.dataset.q,D=qzData();qzReadInputs();if(D&&D.q.kind==="review"&&Z.chk[q])return;Z.ans[q]=+b.dataset.o;if(D&&D.q.kind==="review"){qzRevCheck();return}render();return}
  if(a==="qz-tf"){const Z=S.qz;if(!Z||!Z.started)return;const q=+b.dataset.q;if(Z.chk[q])return;qzReadInputs();Z.ans[q]=Object.assign({},Z.ans[q]);Z.ans[q][+b.dataset.i]=b.dataset.v==="1";render();return}
  if(a==="qz-check"){qzRevCheck();return}
  if(a==="qz-next"){const Z=S.qz;if(!Z)return;if(Z.i+1<Z.order.length){Z.i++;render();return}qzSubmit(false);return}
  if(a==="qz-submit"){qzReadInputs();S.qz.confirm=true;render();setTimeout(()=>{const y=document.querySelector('[data-act="qz-submit-yes"]');y&&y.focus()},0);return}
  if(a==="qz-submit-no"){qzReadInputs();S.qz.confirm=false;render();return}
  if(a==="qz-submit-yes"){qzSubmit(false);return}
  if(a==="qzp-back"){go(S.qzpBack||"parent");return}
  if(a==="qzp-mode"){S.qzp.mode=id;render();return}
  /* giáo viên */
  const st=QA(),D=st.draft,i=+b.dataset.i;
  if(a==="qa-list"){st.mode="list";st.draft=null;st.editing=null;st.res=null;st.errs=[];st.ferr={};st.msg="";render();return}
  if(a==="qa-newquiz"){st.draft=qaBlank(id);st.editing=null;st.mode="edit";st.errs=[];st.ferr={};st.msg="";st.bank.sel={};render();window.scrollTo(0,0);return}
  if(a==="qa-edit"){const q=QZ[id];if(!q||!qaCanEdit(q))return;st.draft=qzMerge(q,QZK[id]);st.draft.id=id;st.editing=id;st.mode="edit";st.errs=[];st.ferr={};st.msg="";st.bank.sel={};render();window.scrollTo(0,0);return}
  if(a==="qa-clone"){const q=QZ[id];if(!q)return;const u=meUser(),c=qzMerge(q,QZK[id]);c.id="";c.title=String(q.title).slice(0,100)+" (bản sao)";c.owner=u.id;c.ownerName=u.name;c.status="draft";c.clonedFrom=id;
    if(u.role==="teacher"){const mine=myClasses().map(x=>x.id);c.classIds=c.classIds.filter(x=>mine.includes(x));if(!c.classIds.length&&mine[0])c.classIds=[mine[0]]}
    c.questions.forEach(x=>{x.id="q"+uid()});st.draft=c;st.editing=null;st.mode="edit";st.errs=[];st.ferr={};setMsg(st,"Đã nhân bản — đây là đề mới (nháp), sửa rồi lưu.","ok");window.scrollTo(0,0);return}
  if(a==="qa-res"){st.res={id};st.mode="res";st.msg="";render();window.scrollTo(0,0);return}
  if(a==="qa-sub"){st.res.sub=id;render();setTimeout(()=>{const el=document.getElementById("qa-subv");el&&el.scrollIntoView({block:"start"})},0);return}
  if(a==="qa-csv"){qaCSV(id);return}
  if(a==="qa-print"){S.qzp={id,mode:b.dataset.mode||"de"};S.qzpBack=S.view;go("qzprint");return}
  if(a==="qa-del"){st.confirmDel={id,step:1};render();return}
  if(a==="qa-del2"){st.confirmDel={id,step:2};render();return}
  if(a==="qa-delno"){st.confirmDel=null;render();return}
  if(a==="qa-delyes"||a==="qa-delall"){const q=QZ[id];st.confirmDel=null;STORE.quiz.remove(id,{withSubs:a==="qa-delall"}).then(r=>setMsg(st,"Đã xoá đề “"+(q?q.title:id)+"”"+(r&&r.removed?" cùng "+r.removed+" bài nộp.":"."),"ok")).catch(x=>setMsg(st,x&&x.code==="has-submissions"?x.message+" Hãy đóng đề hoặc xác nhận xoá kèm bài nộp.":errText(x),"bad"));return}
  if(a==="qa-close"){const q=QZ[id];st.confirmDel=null;if(!q)return;const n=Object.assign({},q,{closeAt:Math.min(q.closeAt||Date.now(),Date.now()),updatedAt:Date.now()});delete n.id;
    sdb().doc("quizzes/"+id).set(n).then(()=>setMsg(st,"Đã đóng đề “"+q.title+"” — học sinh không làm được nữa, kết quả giữ nguyên.","ok")).catch(x=>setMsg(st,errText(x),"bad"));return}
  if(a==="qa-save"){qaSave();return}
  if(a==="qa-preview"){if(!D)return;const d=qaBuild(),E=qaValidate(d).filter(x=>x.p.startsWith("questions"));if(E.length){st.errs=E;st.ferr={};E.forEach(e=>(st.ferr[e.p]=st.ferr[e.p]||[]).push(e.m));render();return}
    st.errs=[];st.ferr={};d.openAt=null;d.closeAt=null;S.qz={id:d.id,preview:true,full:d,started:false,res:null,ans:{},chk:{},i:0};go("quiz");return}
  if(!D)return;const mv=(arr,x,y)=>{if(y<0||y>=arr.length)return;[arr[x],arr[y]]=[arr[y],arr[x]]};
  if(a==="qa-addmode"){st.add=id;render();return}
  if(a==="qa-new"){D.questions.push(qaNewQ(id));render();setTimeout(()=>{const c=document.getElementById("qa-q-"+(D.questions.length-1));if(c){c.scrollIntoView({block:"center"});const f=c.querySelector("textarea");f&&f.focus({preventScroll:true})}},0);return}
  if(a==="qa-up"||a==="qa-down"){mv(D.questions,i,a==="qa-up"?i-1:i+1);render();return}
  if(a==="qa-dup"){const c=JSON.parse(JSON.stringify(D.questions[i]));c.id="q"+uid();delete c.src;D.questions.splice(i+1,0,c);render();return}
  if(a==="qa-rm"){D.questions.splice(i,1);render();return}
  if(a==="qa-oadd"){D.questions[i].opts.push("");render();return}
  if(a==="qa-odel"){const x=D.questions[i];x.opts.pop();if(x.a>=x.opts.length)x.a=0;render();return}
  if(a==="qa-even"){const n=D.questions.length;if(!n)return;const e=Math.floor(10/n*4)/4;D.questions.forEach(x=>x.points=e);D.questions[n-1].points=qzR2(10-e*(n-1));render();return}
  if(a==="qa-bankadd"){const prog=D.subj||"toan",g=+st.bank.grade||+D.grade||6,ix=bankIndex(prog,g);let n=0;Object.keys(st.bank.sel).filter(k=>st.bank.sel[k]).forEach(k=>{const q=ix[k],r=q&&qaRawOf(q);if(r){D.questions.push(r);n++}});
    st.bank.sel={};setMsg(st,"Đã thêm "+n+" câu từ ngân hàng.","ok");return}
  if(a==="qa-mx"){const M=st.mx,prog=D.subj||"toan",g=+D.grade||6,used=new Set(D.questions.map(x=>x.src).filter(Boolean));const pool=qaPool(prog,g,M.ch).filter(q=>!used.has(q.id)&&(!M.kind||q.kind===M.kind));
    let n=0;const miss=[];["nb","th","vd","vdc"].forEach(lv=>{const want=Math.max(0,parseInt(M[lv],10)||0);if(!want)return;const c=shuffle(pool.filter(q=>q.lv===lv&&!used.has(q.id))).slice(0,want);
      c.forEach(q=>{const r=qaRawOf(q);if(r){D.questions.push(r);used.add(q.id);n++}});if(c.length<want)miss.push(LV_NAMES[lv]+": thiếu "+(want-c.length))});
    setMsg(st,"Đã sinh "+n+" câu theo ma trận."+(miss.length?" Ngân hàng không đủ câu — "+miss.join("; ")+".":" Thầy cô có thể sửa tay từng câu."),miss.length?"bad":"ok");return}
});
