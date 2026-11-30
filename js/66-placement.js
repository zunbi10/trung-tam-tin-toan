/* ===================== v7: KIỂM TRA ĐẦU VÀO (FORMATS §3) ===================== */
/* Dữ liệu: data/placement.js → window.PLACEMENT = {<id>: {id, kind:"track"|"math", track?|grade?, minutes, questions:[{q,opts,a,why,level?|topic,reviewCh,reviewGrade,fig?}]}}.
   Khoá kỹ năng: nút "Kiểm tra đầu vào" ở trang khoá → làm → đề xuất cấp (luật: đúng ≥3/4 câu cấp 1 → Trung cấp; thêm ≥3/4 câu cấp 2 → Nâng cao; còn lại Cơ bản).
   Toán: đầu mỗi lớp "Kiểm tra kiến thức nền" → chủ đề yếu + link chương nên ôn. Kết quả lưu progress.placement[<khoá | toan{lớp}>];
   giáo viên / hiệu trưởng / quản trị thấy trong hồ sơ học sinh (vStuProfile). */
const PL_LEVELS={1:"Cơ bản",2:"Trung cấp",3:"Nâng cao"};
function plData(){return window.PLACEMENT&&typeof window.PLACEMENT==="object"?window.PLACEMENT:{}}
function plForTrack(tid){const P=plData();return Object.values(P).find(x=>x&&x.kind==="track"&&x.track===tid)||(P[tid]&&P[tid].kind!=="math"?P[tid]:null)}
function plForGrade(g){const P=plData();return P["toan"+g]&&Array.isArray(P["toan"+g].questions)?P["toan"+g]:null}
function plKeyOf(D){return D.kind==="math"?"toan"+D.grade:(D.track||D.id)}
function plResult(uid,key){return ((progOf(uid).placement)||{})[key]||null}
/* luật xếp cấp (FORMATS §3) — dùng chung cho trang và kiểm thử */
function plLevelFor(sc){const c1=(sc&&sc[1])||0,c2=(sc&&sc[2])||0;return c1>=3?(c2>=3?3:2):1}
/* chủ đề yếu: đúng dưới 2/3 số câu của chủ đề */
function plWeak(D,ans){const by={};D.questions.forEach((q,i)=>{const t=q.topic||"Khác",o=by[t]||(by[t]={topic:t,right:0,total:0,reviewCh:q.reviewCh,reviewGrade:q.reviewGrade});o.total++;if(ans[i]===q.a)o.right++});
  return Object.values(by).map(o=>Object.assign(o,{weak:o.right*3<o.total*2}))}
function plChapter(g,ch){if(!g||!ch)return null;const T=typeof treeOf==="function"?treeOf("toan",g):null;if(!T)return null;const c=treeChapters(T).find(x=>x.ch===ch);return c?{c,label:chLabel("toan",c.ch)+". "+c.title,key:chKey("toan",g,c.ch)+"-t"+c.term}:null}

/* ---------- khối trên trang khoá / cây Toán ---------- */
function plTrackHTML(k,t){const D=plForTrack(t.id);if(!D||!k)return "";const r=plResult(k.id,plKeyOf(D)),lv=r&&(t.levels||[]).find(x=>+x.level===+r.level);
  return `<section class="plbox" id="plbox"><div class="plh"><span class="plico" aria-hidden="true">${icn("target")}</span><div><h2>Kiểm tra đầu vào</h2>
    <p>${r?`Đề xuất cho em: <b class="plrec">Level ${r.level} · ${esc(PL_LEVELS[r.level])}${lv&&lv.title?" — "+esc(lv.title):""}</b> <small class="muted">(làm ngày ${fmtDate(r.at)} · cấp 1: ${r.score[1]||0}/${r.n[1]||0} · cấp 2: ${r.score[2]||0}/${r.n[2]||0} · cấp 3: ${r.score[3]||0}/${r.n[3]||0})</small>`
      :`${D.questions.length} câu · ${D.minutes} phút. Làm thử để biết em nên bắt đầu từ Cơ bản, Trung cấp hay Nâng cao.`}</p></div></div>
   <div class="stbtns">${r?`<a class="btn small" href="#lv-${r.level}">Tới Level ${r.level}</a>`:""}<button class="btn ${r?"ghost ":""}small" data-act="pl-open" data-id="${esc(D.id)}">${r?"Làm lại":"Bắt đầu kiểm tra"}</button></div></section>`}
function plMathHTML(k,g){const D=plForGrade(g);if(!D||!k)return "";const r=plResult(k.id,plKeyOf(D));
  const weak=r?(r.weak||[]).filter(w=>w.weak):[];
  return `<section class="plbox" id="plbox"><div class="plh"><span class="plico" aria-hidden="true">${icn("target")}</span><div><h2>Kiểm tra kiến thức nền lớp ${g}</h2>
    <p>${r?`Lần gần nhất (${fmtDate(r.at)}): đúng <b>${r.right}/${r.total}</b> câu. ${weak.length?"Chủ đề nên ôn lại:":"Em nắm chắc kiến thức nền — học tiếp lớp "+g+" thôi!"}`
      :`${D.questions.length} câu · ${D.minutes} phút về kiến thức lớp dưới cần cho lớp ${g}. Làm xong em biết chủ đề nào nên ôn trước.`}</p>
    ${weak.length?`<ul class="plweak">${weak.map(w=>{const C=plChapter(w.reviewGrade,w.reviewCh);return `<li><b>${esc(w.topic)}</b> <small class="muted">${w.right}/${w.total} câu đúng</small>${C?` <button class="linkbtn" data-act="pl-goch" data-grade="${w.reviewGrade}" data-ch="${w.reviewCh}">Ôn ${esc(C.label)} (lớp ${w.reviewGrade})</button>`:w.reviewGrade?` <small class="muted">· ôn kiến thức lớp ${w.reviewGrade}${w.reviewCh?", chương "+w.reviewCh:""}</small>`:""}</li>`}).join("")}</ul>`:""}</div></div>
   <div class="stbtns"><button class="btn ${r?"ghost ":""}small" data-act="pl-open" data-id="${esc(D.id)}">${r?"Làm lại":"Bắt đầu kiểm tra"}</button></div></section>`}
/* hồ sơ học sinh (giáo viên / hiệu trưởng / quản trị) */
function plProfileHTML(uid){const R=(progOf(uid).placement)||{},ks=Object.keys(R);
  return `<section class="stbox plprof"><h2>Kiểm tra đầu vào</h2>${ks.length?`<div class="ptable flat"><table><thead><tr><th>Bài</th><th>Ngày</th><th>Kết quả</th></tr></thead><tbody>${ks.map(key=>{const r=R[key];
    if(r.kind==="math"){const w=(r.weak||[]).filter(x=>x.weak);return `<tr><td>Kiến thức nền Toán lớp ${r.grade}</td><td>${fmtDay(r.at)}</td><td class="wrap">${r.right}/${r.total} câu${w.length?` · <span class="bad">yếu: ${esc(w.map(x=>x.topic).join(", "))}</span>`:" · không có chủ đề yếu"}</td></tr>`}
    const t=typeof trackById==="function"?trackById(key):null;return `<tr><td>${esc(t?t.title:key)}</td><td>${fmtDay(r.at)}</td><td class="wrap">Đề xuất <b>Level ${r.level} · ${esc(PL_LEVELS[r.level]||"")}</b> <small class="muted">(cấp 1: ${r.score[1]||0}/${r.n[1]||0}, cấp 2: ${r.score[2]||0}/${r.n[2]||0}, cấp 3: ${r.score[3]||0}/${r.n[3]||0})</small></td></tr>`}).join("")}</tbody></table></div>`
   :`<p class="muted small">Học sinh chưa làm bài kiểm tra đầu vào nào.</p>`}</section>`}

/* ---------- làm bài ---------- */
let PL_T=null;
function plOpen(id){const D=plData()[id];if(!D)return;S.pl={id,started:false,res:null,back:S.view==="track"?{view:"track",trk:S.trk}:{view:"home",prog:S.prog}};go("placement")}
function plStart(){const P=S.pl,D=P&&plData()[P.id];if(!D)return;const r=Math.random;
  P.order=D.kind==="track"?[1,2,3].flatMap(lv=>shuffleR(D.questions.map((q,i)=>i).filter(i=>(D.questions[i].level||1)===lv),r)):shuffleR(D.questions.map((_,i)=>i),r);
  P.perm={};P.order.forEach(i=>{P.perm[i]=shuffleR(D.questions[i].opts.map((_,j)=>j),r)});
  P.ans={};P.started=true;P.res=null;P.t0=Date.now();P.min=D.minutes||15;P.confirm=false;plTimer();render();window.scrollTo(0,0)}
function plLeft(){const P=S.pl;return P?Math.max(0,Math.round(P.min*60-(Date.now()-P.t0)/1000)):0}
function plTimer(){if(PL_T)clearInterval(PL_T);PL_T=setInterval(()=>{const P=S.pl;if(S.view!=="placement"||!P||!P.started||P.res){clearInterval(PL_T);PL_T=null;return}
  const el=document.getElementById("pltimer"),l=plLeft();if(el)el.textContent=clockFmt(l);if(l<=0){clearInterval(PL_T);PL_T=null;plSubmit(true)}},1000)}
function plSubmit(auto){const P=S.pl,D=P&&plData()[P.id],k=curKid();if(!D||!P.started||P.res)return;if(PL_T){clearInterval(PL_T);PL_T=null}
  const ans={};Object.entries(P.ans).forEach(([i,o])=>ans[+i]=o);const right=D.questions.filter((q,i)=>ans[i]===q.a).length;let res;
  if(D.kind==="math"){res={kind:"math",grade:D.grade,at:Date.now(),right,total:D.questions.length,weak:plWeak(D,ans)}}
  else{const score={1:0,2:0,3:0},n={1:0,2:0,3:0};D.questions.forEach((q,i)=>{const lv=q.level||1;n[lv]++;if(ans[i]===q.a)score[lv]++});res={kind:"track",track:D.track,at:Date.now(),score,n,level:plLevelFor(score),right,total:D.questions.length}}
  res.auto=!!auto;P.res=res;P.started=false;
  if(k&&!(S.who&&S.who.preview)){const p=JSON.parse(JSON.stringify(progOf(k.id)));p.done=p.done||{};p.placement=p.placement||{};const key=plKeyOf(D),o=p.placement[key];
    p.placement[key]=Object.assign({},res,{n2:((o&&o.n2)||0)+1});p.last=Date.now();S.progress[k.id]=p;saveProg(k.id)}
  chime(true);render();window.scrollTo(0,0)}
function vPlacement(){const P=S.pl,D=P&&plData()[P.id],k=curKid();if(!D||!k)return vHome();
  const t=D.kind==="track"&&typeof trackById==="function"?trackById(D.track):null,title=D.kind==="math"?"Kiểm tra kiến thức nền lớp "+D.grade:"Kiểm tra đầu vào · "+(t?t.title:D.track);
  const head=`${header()}<button class="crumb" data-act="pl-back">← ${D.kind==="math"?"Toán lớp "+D.grade:esc(t?t.title:"Khoá kỹ năng")}</button>
   <section class="ashead"><small>${D.questions.length} câu · ${D.minutes} phút · không tính điểm</small><h1>${esc(title)}</h1></section>`;
  const Q=i=>{const q=D.questions[i],T=D.kind==="math"?(x=>texInline(String(x),{})):(x=>sanInline(String(x)));return {q,T}}; /* đề kỹ năng có thể chứa "$A$1" (Excel) → không coi là công thức */
  if(P.res){const R=P.res;const lvT=t&&(t.levels||[]).find(x=>+x.level===+R.level);
    const rv=P.order.map((i,n)=>{const {q,T}=Q(i),a=P.ans[i];return `<li><div class="asq"><div class="mqq">${T(q.q)}</div>${q.fig?figBox(q.fig):""}<div class="mqopts">${P.perm[i].map((o,j)=>`<button class="mqopt${o===q.a?" right":a===o?" wrong":" dim"}" disabled><span class="mqk">${"ABCDEF"[j]}</span><span>${T(q.opts[o])}</span></button>`).join("")}</div>
      <div class="mqfb ${a===q.a?"good":"bad"}"><b>${a===q.a?"Chính xác!":a==null?"Chưa trả lời.":"Chưa đúng."}</b> ${q.why?T(q.why):""}</div></div></li>`}).join("");
    return head+(R.kind==="track"?`<div class="asres ok" id="plres"><div class="mqbig">${R.right}<small>/${R.total}</small></div><div><b>Đề xuất: Level ${R.level} · ${esc(PL_LEVELS[R.level])}${lvT&&lvT.title?" — "+esc(lvT.title):""}</b>
       <p>Cấp 1: ${R.score[1]}/${R.n[1]} · Cấp 2: ${R.score[2]}/${R.n[2]} · Cấp 3: ${R.score[3]}/${R.n[3]}.${R.auto?" Hết giờ, bài đã tự nộp.":""}</p>
       <p class="muted small">Luật xếp cấp: đúng từ 3/4 câu cấp 1 → Trung cấp; đúng thêm từ 3/4 câu cấp 2 → Nâng cao; còn lại bắt đầu từ Cơ bản.</p>
       <div class="mqbtns"><button class="btn" data-act="pl-golv" data-lv="${R.level}">Tới Level ${R.level}</button><button class="btn ghost" data-act="pl-back">Về khoá</button></div></div></div>`
      :(()=>{const weak=R.weak.filter(w=>w.weak);return `<div class="asres ${weak.length?"no":"ok"}" id="plres"><div class="mqbig">${R.right}<small>/${R.total}</small></div><div><b>${weak.length?"Em nên ôn lại "+weak.length+" chủ đề trước khi học lớp "+R.grade:"Kiến thức nền vững — học tiếp lớp "+R.grade+" thôi!"}</b>${R.auto?"<p>Hết giờ, bài đã tự nộp.</p>":""}
       <ul class="plweak">${R.weak.map(w=>{const C=w.weak&&plChapter(w.reviewGrade,w.reviewCh);return `<li class="${w.weak?"bad":"ok"}"><b>${esc(w.topic)}</b> <small>${w.right}/${w.total} câu đúng${w.weak?" · nên ôn":""}</small>${C?` <button class="linkbtn" data-act="pl-goch" data-grade="${w.reviewGrade}" data-ch="${w.reviewCh}">Ôn ${esc(C.label)} (lớp ${w.reviewGrade})</button>`:w.weak&&w.reviewGrade?` <small class="muted">· ôn kiến thức lớp ${w.reviewGrade}</small>`:""}</li>`}).join("")}</ul>
       <div class="mqbtns"><button class="btn ghost" data-act="pl-back">Về Toán lớp ${R.grade}</button></div></div></div>`})())
      +`<h3 class="mqh">Xem lại bài làm</h3><ol class="aslist">${rv}</ol>`}
  if(!P.started)return head+`<div class="asintro"><ul><li>${D.questions.length} câu trắc nghiệm, mỗi câu một đáp án đúng. Thời gian ${D.minutes} phút, hết giờ bài tự nộp.</li>
     <li>${D.kind==="math"?"Câu hỏi về kiến thức lớp dưới cần cho lớp "+D.grade+". Kết quả cho biết chủ đề nào em nên ôn lại, kèm đường dẫn tới chương ôn.":"Câu hỏi chia 3 cấp. Kết quả đề xuất em bắt đầu từ Cơ bản, Trung cấp hay Nâng cao."}</li><li>Bài không tính điểm, làm lại được.</li></ul>
     <div class="mqbtns"><button class="btn" data-act="pl-start">Bắt đầu</button></div></div>`;
  const un=P.order.filter(i=>P.ans[i]==null).length;
  return head+`<div class="astimer" role="timer">Còn lại <b id="pltimer">${clockFmt(plLeft())}</b></div>
   <ol class="aslist">${P.order.map((i,n)=>{const {q,T}=Q(i),a=P.ans[i];return `<li><div class="asq"><div class="mqq">${T(q.q)}</div>${q.fig?figBox(q.fig):""}<div class="mqopts">${P.perm[i].map((o,j)=>`<button class="mqopt${a===o?" picked":""}" data-act="pl-ans" data-q="${i}" data-o="${o}" aria-pressed="${a===o}"><span class="mqk">${"ABCDEF"[j]}</span><span>${T(q.opts[o])}</span></button>`).join("")}</div></div></li>`}).join("")}</ol>
   <div class="mqbtns"><button class="btn" data-act="pl-submit">Nộp bài</button>${P.confirm?`<span class="confirm">${un?"Còn "+un+" câu chưa làm. ":""}Nộp bài?<button class="btn small" data-act="pl-submit-yes">Nộp</button><button class="btn ghost small" data-act="pl-submit-no">Làm tiếp</button></span>`:""}</div>`}
V3_VIEWS.placement=vPlacement;
function plGoChapter(g,ch){const C=plChapter(g,ch);S.prog="toan";S.tg=S.tg||{};S.tg.toan=g;S.topen={};if(C)S.topen[C.key]=true;go("home");
  if(C)setTimeout(()=>{const el=document.getElementById(C.key);if(el){el.open=true;el.scrollIntoView({block:"start"})}},30)}
document.addEventListener("click",e=>{const b=e.target.closest("[data-act]");if(!b)return;const a=b.dataset.act;if(!/^pl-/.test(a))return;const P=S.pl;
  if(a==="pl-open")plOpen(b.dataset.id);
  else if(a==="pl-start")plStart();
  else if(a==="pl-ans"){if(!P||!P.started)return;P.ans[+b.dataset.q]=+b.dataset.o;P.confirm=false;
    const box=b.closest(".mqopts");if(box){box.querySelectorAll(".mqopt").forEach(x=>{const on=x===b;x.classList.toggle("picked",on);x.setAttribute("aria-pressed",on)})}else render()}
  else if(a==="pl-submit"){if(P){P.confirm=true;render()}}
  else if(a==="pl-submit-no"){if(P){P.confirm=false;render()}}
  else if(a==="pl-submit-yes")plSubmit(false);
  else if(a==="pl-back"){if(PL_T){clearInterval(PL_T);PL_T=null}const B=P&&P.back;if(B&&B.view==="track"&&B.trk){S.trk=B.trk;S.prog="tracks";go("track")}else{if(B)S.prog=B.prog;go("home")}}
  else if(a==="pl-golv"){const B=P&&P.back;if(B&&B.trk){S.trk=B.trk;S.prog="tracks";go("track");setTimeout(()=>{const el=document.getElementById("lv-"+b.dataset.lv);el&&el.scrollIntoView({block:"start"})},30)}}
  else if(a==="pl-goch")plGoChapter(+b.dataset.grade,+b.dataset.ch)});
