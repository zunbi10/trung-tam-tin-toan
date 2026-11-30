/* ===================== CHƯƠNG TRÌNH TOÁN / TIN HỌC SGK (THCS · KẾT NỐI TRI THỨC) ===================== */
/* Bài Toán (subj "math") và Tin học SGK (subj "tin") là Lesson JSON v1.2 nạp từ db. Mỗi bài có grade + books.kntt
   = vị trí của bài trong sách Kết nối tri thức. Cây Lớp → Học kỳ → Chương → Bài → Phần dựng ở js/62-program.js. (v3: bỏ chọn bộ sách) */
const MATH_BOOKS={kntt:{name:"Kết nối tri thức",full:"Kết nối tri thức với cuộc sống",short:"KNTT"}};
const ljBookSubj=s=>s==="math"||s==="tin";
const LV_NAMES={nb:"Nhận biết",th:"Thông hiểu",vd:"Vận dụng",vdc:"Vận dụng cao"};
const KATEX_URL="https://cdnjs.cloudflare.com/ajax/libs/KaTeX/0.16.9/katex.min.js";
SUBJECTS.push({id:"math",name:"Toán",color:"var(--math)",soft:"var(--mathSoft)",open:true,program:"toan",
  desc:"Toán THCS lớp 6–9 theo sách Kết nối tri thức với cuộc sống (thứ tự theo tài liệu của trường): lý thuyết, ví dụ, trắc nghiệm, điền đáp số, đúng/sai và tự luận có hướng dẫn."});
SUBJECTS.push({id:"tin",name:"Tin học",color:"var(--pc)",soft:"var(--pcSoft)",open:true,program:"tin",icon:"pc",
  desc:"Tin học THCS lớp 6–8 theo sách Kết nối tri thức với cuộc sống: lý thuyết, thực hành, trắc nghiệm và đúng/sai."});
ICON.math=`<circle cx="12" cy="4.5" r="1.7"/><path d="M11.2 6.1L6 20M12.8 6.1L18 20M7.6 15.6c2.9 1.3 5.9 1.3 8.8 0"/>`;
const lvlFromGrade=g=>g<=5?"choi":g<=7?"cay":"rung";
const mathBookOf=kid=>"kntt";
const mathBookOr=kid=>mathBookOf(kid)||"kntt";
const mathDefaultGrade=age=>age<=11?6:age===12?7:8;
function mathLessons(){return LESSONS.filter(l=>l.subj==="math"&&!l.preview)}
function mathGrades(){return [...new Set(mathLessons().map(l=>l.grade))].filter(Number.isFinite).sort((a,b)=>a-b)}
function mathGradeOf(k){const p=progOf(k.id),gs=mathGrades();let g=p.mathGrade||k.mathGrade||mathDefaultGrade(k.age);
  if(gs.length&&!gs.includes(g)) g=gs.reduce((a,b)=>Math.abs(b-g)<Math.abs(a-g)?b:a); return g}
function mathOrdered(grade,book){return mathLessons().filter(l=>l.grade===grade&&l.books&&l.books[book])
  .sort((a,b)=>{const A=a.books[book],B=b.books[book];return (A.ch-B.ch)||(A.ord-B.ord)||String(a.id).localeCompare(String(b.id))})}
function mathOnlyOther(grade,book){return []}
function mathChapters(grade,book){const out=[];mathOrdered(grade,book).forEach(l=>{const m=l.books[book];
  let c=out[out.length-1];if(!c||c.ch!==m.ch){c={ch:m.ch,title:m.chTitle,volume:m.volume||0,les:[]};out.push(c)}c.les.push(l)});
  out.forEach(c=>{c.groups=mathGroups(c.les,book)});return out}
function mathLesNo(m){return m&&Array.isArray(m.lessons)&&m.lessons.length?"Bài "+(m.lessons.length>1?m.lessons[0]+"–"+m.lessons[m.lessons.length-1]:m.lessons[0]):""}
/* M5 — bài nhỏ: mỗi bài SGK được tách thành vài bài nhỏ (trường parent/part/of/goal; books[bộ].ord thập phân 6.1, 6.2…).
   Trang gom bài nhỏ theo bài SGK của bộ sách đang chọn — khóa nhóm = bộ sách + lớp + ch + lessons.join + lessonTitle.
   Một bài nhỏ có thể nằm ở 2 nhóm của 2 bộ sách (chỉ hiện theo bộ đang chọn). Bài không có part/of (Xưởng soạn) = nhóm 1 bài. */
const mathIsPart=L=>!!L&&Number.isInteger(L.part)&&Number.isInteger(L.of);
function mathGroupKey(L,book){const m=L&&L.books&&L.books[book];return m?[book,L.grade,m.ch,(m.lessons||[]).join(","),m.lessonTitle].join("|"):null}
const mathOrdCmp=book=>(a,b)=>{const A=a.books[book],B=b.books[book];return (A.ch-B.ch)||(A.ord-B.ord)||String(a.id).localeCompare(String(b.id))};
function mathGroups(les,book){const out=[],idx={};
  les.forEach(l=>{const k=mathGroupKey(l,book);if(k==null)return;let g=idx[k];if(!g){g=idx[k]={key:k,book,m:l.books[book],les:[]};out.push(g)}g.les.push(l)});
  out.forEach(g=>g.les.sort(mathOrdCmp(book)));return out}
function mathGroupHead(m,html){const n=mathLesNo(m),t=m&&m.lessonTitle||"";return n?(html?`<span class="mgn">${n}</span> · `:n+" · ")+t:t}
/* thứ tự học trong lớp: chương → nhóm (theo ord nhỏ nhất của nhóm) → bài nhỏ theo ord */
function mathSeq(grade,book){const out=[];mathChapters(grade,book).forEach(c=>c.groups.forEach(g=>out.push(...g.les)));return out}
function mathSeqNext(L,k){if(!L||L.subj!=="math"||!L.books)return null;const bk=mathBookFor(L,k&&k.id);if(!bk)return null;
  const seq=mathSeq(L.grade,bk),i=seq.findIndex(x=>x.id===L.id);return i>=0&&i+1<seq.length?seq[i+1]:null}
/* vị trí bài nhỏ trong nhóm của bộ sách đang chọn: phần k/n (k, n theo nhóm bài SGK, không theo part/of của bài lớn cũ) */
function mathGroupPos(L,bk){const key=mathGroupKey(L,bk);if(key==null)return {i:0,n:1};
  const G=mathLessons().filter(x=>x.grade===L.grade&&mathGroupKey(x,bk)===key).sort(mathOrdCmp(bk)),i=G.findIndex(x=>x.id===L.id);
  return i<0?{i:0,n:1}:{i,n:G.length}}
function mathSubHTML(L,k){const bk=mathBookFor(L,k&&k.id),m=bk&&L.books[bk];if(!m)return "";const P=mathGroupPos(L,bk);
  const t=P.n>1||mathIsPart(L)?mathGroupHead(m)+(P.n>1?" · phần "+(P.i+1)+"/"+P.n:""):mathLesNo(m);return t?`<p class="msub">${t}</p>`:""}
const mathGoalHTML=L=>L&&L.goal?`<p class="mgoal"><b>Mục tiêu</b>${L.goal}</p>`:"";
function lesTitle(L,k){if(!L||L.subj!=="math"||!L.books||mathIsPart(L)||(typeof isDangSet==="function"&&(isDangSet(L)||isDeot(L))))return L?L.title:""; /* v5: bộ luyện theo dạng / đề ôn tập giữ tên riêng */const kid=k||curKid(),bk=kid?mathBookOr(kid.id):"kntt";
  const m=L.books[bk]||L.books.kntt;return m&&m.lessonTitle?m.lessonTitle:L.title}
function mathNext(k){const bk=mathBookOr(k.id),g=mathGradeOf(k),gs=mathGrades();
  const tryG=gg=>mathSeq(gg,bk).find(l=>!isDone(k.id,l.id)); /* M5: cùng thứ tự với thẻ nhóm & “Bài tiếp theo” */
  let n=tryG(g); if(n) return n; for(const gg of gs){if(gg!==g){n=tryG(gg);if(n)return n}} return null}
function mathQuizBest(kid,lid){const q=(progOf(kid).quiz||{})[lid];return q&&q.total?q:null}
/* M5: ngưỡng huy hiệu Toán theo TỈ LỆ số bài của lớp (số bài nhỏ thay đổi theo kho), không dùng số tuyệt đối */
const MATH_BADGE_RATIO=1/3;
function mathRatioDone(p,g){const b="kntt",ls=mathOrdered(g,b);if(!ls.length)return false;
  return ls.filter(l=>(p.done||{})[l.id]).length>=Math.ceil(ls.length*MATH_BADGE_RATIO)}
BADGES.push(...[6,7,8,9].map(g=>({id:"math"+g,name:"Nhà toán học lớp "+g,d:"Xong 1/3 số bài Toán lớp "+g,sub:"math",f:p=>mathRatioDone(p,g)})));

/* ---------- công thức: $...$ / $$...$$ → KaTeX (MathML) ---------- */
const TEX_RE=/\$\$([\s\S]+?)\$\$|\$([^$\n]+?)\$/g;
function txtPart(s,o){let h=String(s).split("\n").map(x=>sanInline(x)).join(o&&o.br?"<br>":"\n");return h}
function texInline(t,o){t=String(t==null?"":t).slice(0,(o&&o.max)||3000);let out="",last=0,m;TEX_RE.lastIndex=0;
  while((m=TEX_RE.exec(t))){out+=txtPart(t.slice(last,m.index),o);const disp=m[1]!=null,src=(disp?m[1]:m[2]).trim().slice(0,400);
    out+=`<span class="tex${disp?" texd":""}" data-tex="${esc(src)}"><code>${esc(src)}</code></span>`;last=TEX_RE.lastIndex}
  return out+txtPart(t.slice(last),o)}
let KATEX_P=null,KATEX_FAIL=false;
function texLoad(){if(window.katex&&window.katex.renderToString)return Promise.resolve(window.katex);if(KATEX_FAIL)return Promise.reject(new Error("katex"));
  if(!KATEX_P)KATEX_P=new Promise((ok,bad)=>{const s=document.createElement("script");s.referrerPolicy="no-referrer";s.src=KATEX_URL;s.async=true;
    s.onload=()=>window.katex?ok(window.katex):(KATEX_FAIL=true,bad(new Error("katex")));s.onerror=()=>{KATEX_FAIL=true;bad(new Error("katex"))};document.head.appendChild(s)});
  return KATEX_P}
function texRender(){if(!document.querySelector(".tex:not([data-r])"))return;
  texLoad().then(k=>{document.querySelectorAll(".tex:not([data-r])").forEach(el=>{
      try{el.innerHTML=k.renderToString(el.dataset.tex,{output:"mathml",throwOnError:false,trust:false,strict:"ignore",displayMode:el.classList.contains("texd")});el.dataset.r="1"}
      catch(e){el.dataset.r="x";el.classList.add("texfail")}});texLong()},
    ()=>{document.querySelectorAll(".tex:not([data-r])").forEach(el=>{el.dataset.r="x";el.classList.add("texfail")})})}
/* v4: công thức dài hơn khung → khối cuộn ngang (không tràn trang ở 360px) */
function texLong(){document.querySelectorAll(".tex").forEach(el=>{const p=el.parentElement;if(!p)return;el.classList.remove("texlong");
  if(el.scrollWidth>p.clientWidth+1||el.getBoundingClientRect().right>p.getBoundingClientRect().right+1)el.classList.add("texlong")})}
/* kiểm tra LaTeX khi soạn */
function texIssues(str){const s=String(str==null?"":str),e=[];
  if(((s.match(/\$\$/g)||[]).length)%2)return ["dấu $$ chưa đóng"];
  const rest=s.replace(/\$\$([\s\S]*?)\$\$/g,(m,x)=>{chk(x);return " "});
  if(((rest.match(/\$/g)||[]).length)%2)e.push("dấu $ chưa đóng (mỗi công thức cần một cặp $…$)");
  rest.replace(/\$([^$]*)\$/g,(m,x)=>{if(/\n/.test(x))e.push("công thức $…$ không được xuống dòng");chk(x);return ""});
  function chk(x){let d=0;for(const c of x.replace(/\\[{}]/g,"")){if(c==="{")d++;else if(c==="}"){d--;if(d<0)break}}
    if(d!==0)e.push("ngoặc { } trong công thức “"+plainTxt(x,40)+"” chưa cân bằng");if(x.length>400)e.push("một công thức dài quá 400 ký tự");}
  return [...new Set(e)]}

/* ---------- số: đáp số dạng số nguyên, thập phân (, hoặc .), phân số a/b ---------- */
function parseNumAll(s){s=String(s==null?"":s).trim().replace(/\s+/g,"").replace(/[−–]/g,"-");if(!s)return [];
  let m=s.match(/^([+-]?\d+)\/([+-]?\d+)$/);if(m){const d=+m[2];return d?[{n:+m[1]*(d<0?-1:1),d:Math.abs(d)}]:[]}
  const out=[];
  m=s.match(/^([+-]?)(\d+)(?:[.,](\d+))?$/);if(m){const fr=m[3]||"",d=Math.pow(10,fr.length);out.push({n:(m[1]==="-"?-1:1)*(+m[2]*d+(fr?+fr:0)),d})}
  if(/^[+-]?\d{1,3}(\.\d{3})+$/.test(s)) out.push({n:+s.replace(/\./g,""),d:1}); /* 1.000 = một nghìn */
  return out}
const parseNum=s=>parseNumAll(s)[0]||null;
function numEq(a,b,tol){if(tol>0)return Math.abs(a.n/a.d-b.n/b.d)<=tol+1e-12;return a.n*b.d===b.n*a.d}
function numMatch(input,answers,tol){const xs=parseNumAll(input);if(!xs.length)return null;
  return answers.some(ans=>{const b=parseNum(ans);return b&&xs.some(x=>numEq(x,b,tol))})}
const numShow=a=>String(a).replace(/^(-?\d+)\.(\d+)$/,"$1,$2");

/* ---------- trắc nghiệm (quiz) ---------- */
function mqNew(st,attempt){const Q=st.mquiz,n=Q.questions.length,idx=[...Array(n).keys()],sh=Q.shuffle!==false;
  const order=sh?shuffle(idx):idx,opt={};order.forEach(q=>{const m=[...Array(Q.questions[q].opts.length).keys()];opt[q]=sh?shuffle(m):m});
  return {order,opt,i:0,ans:{},attempt,fin:false}}
function mqState(key,st){S.mq=S.mq||{};if(!S.mq[key])S.mq[key]=mqNew(st,1);return S.mq[key]}
function mqScore(st,Z){return Z.order.filter(q=>Z.ans[q]===st.mquiz.questions[q].a).length}
function mqHTML(st,key){const Q=st.mquiz,Z=mqState(key,st),N=Z.order.length;
  if(Z.fin){const sc=mqScore(st,Z),ok=sc/N>=Q.pass,wrong=Z.order.filter(q=>Z.ans[q]!==Q.questions[q].a);
    return `<div class="mq"><div class="mqres ${ok?"ok":"no"}"><div class="mqbig">${sc}<small>/${N}</small></div><div><b>${ok?"Đạt rồi! Giỏi lắm.":"Chưa đạt "+Math.round(Q.pass*100)+"%."}</b>
      <p>${ok?"Em có thể sang bước tiếp, hoặc làm lại để đạt điểm tuyệt đối.":Z.attempt>=2?"Em đã làm "+Z.attempt+" lần. Đọc kỹ các câu sai bên dưới rồi sang bước tiếp nhé.":"Đọc lại các câu sai bên dưới rồi làm lại nhé."}</p>${Z.bonus?`<p class="gain">+${Z.bonus} sao thưởng vì đạt từ 80% ngay lần đầu</p>`:""}</div></div>
      ${wrong.length?`<h3 class="mqh">Ôn lại câu sai (${wrong.length})</h3><ol class="mqwrong">${wrong.map(q=>{const x=Q.questions[q];
        return `<li><div class="mqq">${x.q}</div>${x.fig||""}<p class="mqyou">Em chọn: ${Z.ans[q]!=null?x.opts[Z.ans[q]]:"(chưa chọn)"}</p><p class="mqright">Đáp án đúng: ${x.opts[x.a]}</p>${x.why?`<p class="mqwhy">${x.why}</p>`:""}</li>`}).join("")}</ol>`:""}
      <div class="mqbtns"><button class="btn ghost" data-act="mq-retry">↻ Làm lại (xáo câu hỏi)</button></div></div>`}
  const q=Z.order[Z.i],x=Q.questions[q],pick=Z.ans[q],answered=pick!=null;
  return `<div class="mq"><div class="mqtop"><span>Câu ${Z.i+1}/${N}</span><span class="mqbar"><i style="width:${(Z.i+(answered?1:0))/N*100}%"></i></span>${Z.attempt>1?`<span class="mqatt">Lần ${Z.attempt}</span>`:""}</div>
    <div class="mqq">${x.q}</div>${x.fig||""}
    <div class="mqopts">${Z.opt[q].map((o,j)=>{const cls=!answered?"":o===x.a?" right":o===pick?" wrong":" dim";
      return `<button class="mqopt${cls}" data-act="mq-ans" data-o="${o}" ${answered?"disabled":""}><span class="mqk">${"ABCDEF"[j]}</span><span>${x.opts[o]}</span></button>`}).join("")}</div>
    ${answered?`<div class="mqfb ${pick===x.a?"good":"bad"}"><b>${pick===x.a?"Chính xác!":"Chưa đúng."}</b> ${x.why||(pick===x.a?"":"Đáp án đúng: "+x.opts[x.a])}</div>
      <div class="mqbtns"><button class="btn" data-act="mq-next">${Z.i+1<N?"Câu tiếp →":"Xem kết quả"}</button></div>`:""}</div>`}
function mqFinish(L,st,key,Z){Z.fin=true;const sc=mqScore(st,Z),N=Z.order.length,ok=sc/N>=st.mquiz.pass;
  S.mqBest=S.mqBest||{};const ob=S.mqBest[key];if(!ob||sc>=ob.sc)S.mqBest[key]={sc,N,wrong:Z.order.filter(q=>Z.ans[q]!==st.mquiz.questions[q].a).map(q=>st.mquiz.questions[q].rq)};
  if(ok||Z.attempt>=2){S.simDone[key]=true}
  chime(ok);
  if(!S.who||S.who.preview) return;
  const kid=S.who.kid,p=JSON.parse(JSON.stringify(progOf(kid)));p.done=p.done||{};p.quiz=p.quiz||{};
  const qk=L.steps.findIndex(s=>s.mquiz)===S.step-1?L.id:L.id+"#s"+S.step, old=p.quiz[qk];
  if(!old&&Z.attempt===1&&sc/N>=0.8){addLog(p,STAR_QUIZ,"mquiz");Z.bonus=STAR_QUIZ}
  p.quiz[qk]={best:Math.max(old?old.best:0,sc),total:N,n:(old?old.n:0)+1};p.last=Date.now();
  S.progress[kid]=p;saveProg(kid)}

/* ---------- điền đáp số (numeric) ---------- */
function mnHTML(st,key){const C=st.mnum,Z=(S.mn=S.mn||{})[key]||(S.mn[key]={tries:0,val:"",status:""}),done=!!S.simDone[key];
  return `<div class="mn"><div class="mnrow"><label for="mnin">Đáp số của em</label><span class="mninwrap"><input id="mnin" inputmode="decimal" autocomplete="off" value="${esc(Z.val)}" ${done?"disabled":""} placeholder="Ví dụ: 12 · 0,75 · 3/4" aria-describedby="mnfb">${C.unit?`<span class="mnunit">${esc(C.unit)}</span>`:""}</span>
    <button class="btn" data-act="mn-check" ${done?"disabled":""}>Kiểm tra</button></div>
    <p class="mnhelp">Số thập phân dùng dấu phẩy hoặc dấu chấm; phân số viết dạng a/b.</p>
    <div id="mnfb" role="status">${Z.status==="ok"?`<p class="mnfb good"><b>Chính xác!</b> ${C.why||""}</p>`
      :Z.status==="bad1"?`<p class="mnfb bad"><b>Chưa đúng.</b> ${C.hint?"Gợi ý: "+C.hint:"Em kiểm tra lại phép tính nhé."}</p>`
      :Z.status==="shown"?`<p class="mnfb show"><b>Đáp số đúng: ${esc(C.answers.map(numShow).join(" hoặc "))}${C.unit?" "+esc(C.unit):""}</b> ${C.why||""}</p>`
      :Z.status==="nan"?`<p class="mnfb bad">Em nhập một con số nhé (ví dụ 12, 0,75 hoặc 3/4).</p>`:""}</div></div>`}
function mnCheck(){const L=lesById(S.les),st=L&&L.steps[S.step-1];if(!st||!st.mnum)return;const key=S.les+"-"+S.step,Z=S.mn[key]||(S.mn[key]={tries:0,val:"",status:""});
  if(S.simDone[key])return;const inp=document.getElementById("mnin");Z.val=inp?inp.value:Z.val;
  const r=numMatch(Z.val,st.mnum.answers,st.mnum.tol);
  if(r===null){Z.status="nan";render();return}
  if(r){Z.status="ok";S.simDone[key]=true;chime(true)}
  else{Z.tries++;chime(false);if(Z.tries>=2){Z.status="shown";S.simDone[key]=true}else Z.status="bad1"}
  render();setTimeout(()=>{const i=document.getElementById("mnin");if(i&&!i.disabled)i.focus()},0)}

/* ---------- tự luận có hướng dẫn (essay) ---------- */
function esState(){S.es=S.es||{};const k=S.les+"#"+S.step;return S.es[k]||(S.es[k]={hints:0,draft:"",sol:false,ck:{}})}
const esCanSol=Z=>Z.hints>=1||Z.draft.trim().length>=20;
function esHTML(st,key){const E=st.messay,Z=esState(),done=!!S.simDone[key],ckAll=!E.checklist.length||E.checklist.every((_,i)=>Z.ck[i]);
  return `<div class="es"><div class="esprob"><span class="estag">Đề bài</span><div>${E.problem}</div>${E.fig||""}</div>
    <label class="esdraft"><span>Nháp của em (không chấm điểm — viết các bước em nghĩ ra)</span><textarea id="esdraft" rows="5" spellcheck="false" placeholder="Bước 1: …">${esc(Z.draft)}</textarea></label>
    <div class="eshints">${E.hints.slice(0,Z.hints).map((h,i)=>`<div class="eshint"><b>Gợi ý ${i+1}</b><div>${h}</div></div>`).join("")}</div>
    <div class="esbtns">${Z.hints<E.hints.length?`<button class="btn ghost" data-act="es-hint">💡 Gợi ý ${Z.hints+1}/${E.hints.length}</button>`:`<span class="muted small">Đã mở hết gợi ý.</span>`}
     ${Z.sol?"":`<button class="btn ghost" id="essolbtn" data-act="es-sol" ${esCanSol(Z)?"":"disabled"}>Xem lời giải mẫu</button>`}</div>
    ${Z.sol?"":`<p class="muted small" id="essolnote">${esCanSol(Z)?"":"Hãy tự làm trước: viết vài dòng nháp hoặc mở ít nhất 1 gợi ý thì mới xem được lời giải mẫu."}</p>`}
    ${Z.sol?`<div class="essol"><span class="estag">Lời giải mẫu</span><div>${E.solution}</div></div>
     ${E.checklist.length?`<div class="esck"><b>Em tự kiểm tra bài của mình:</b>${E.checklist.map((c,i)=>`<label><input type="checkbox" data-act="es-ck" data-i="${i}" ${Z.ck[i]?"checked":""} ${done?"disabled":""}> <span>${c}</span></label>`).join("")}</div>`:""}
     ${done?"":`<button class="btn" data-act="es-done" ${ckAll?"":"disabled"}>✓ Em đã tự kiểm tra xong</button>`}`:""}</div>`}

/* ---------- đúng/sai 4 ý (truefalse, v1.2) — chấm theo thang Bộ GD: 1 ý 0,1 · 2 ý 0,25 · 3 ý 0,5 · 4 ý 1,0 ---------- */
const TF_SCALE=[0,0.1,0.25,0.5,1];
function tfState(key){S.tf=S.tf||{};return S.tf[key]||(S.tf[key]={pick:{},checked:false,n:0,best:0})}
function tfHTML(st,key){const C=st.mtf,Z=tfState(key),all=C.items.every((_,i)=>Z.pick[i]!=null),fp=x=>String(x).replace(".",",");
  return `<div class="tf"><div class="tfstem">${C.stem}</div>${C.fig||""}<p class="muted small">Với mỗi ý a), b), c), d) em chọn Đúng hoặc Sai, rồi bấm Kiểm tra.</p><ol class="tfl">${C.items.map((it,i)=>{const p=Z.pick[i],ok=Z.checked&&p===it.a;
    return `<li class="tfi${Z.checked?(ok?" right":" wrong"):""}"><div class="tfs"><b>${"abcd"[i]})</b> ${it.s}</div><div class="tfb" role="group" aria-label="Ý ${"abcd"[i]}">
     <button data-act="tf-pick" data-i="${i}" data-v="1" aria-pressed="${p===true}" ${Z.checked?"disabled":""}>Đúng</button><button data-act="tf-pick" data-i="${i}" data-v="0" aria-pressed="${p===false}" ${Z.checked?"disabled":""}>Sai</button></div>
     ${Z.checked?`<p class="tfwhy"><b>${ok?"Chính xác.":"Chưa đúng."}</b> Ý này ${it.a?"Đúng":"Sai"}. ${it.why||""}</p>`:""}</li>`}).join("")}</ol>
    ${Z.checked?`<div class="tfres ${Z.n===4?"ok":""}" role="status"><b>Em đúng ${Z.n}/4 ý · ${fp(TF_SCALE[Z.n])} điểm</b><small>Thang chấm Bộ GD: đúng 1 ý 0,1 · 2 ý 0,25 · 3 ý 0,5 · 4 ý 1,0 điểm.</small></div><div class="mqbtns"><button class="btn ghost" data-act="tf-retry">↻ Làm lại</button></div>`
     :`<div class="mqbtns"><button class="btn" data-act="tf-check" ${all?"":"disabled"}>Kiểm tra</button></div>`}</div>`}
function tfAct(a,b){const L=lesById(S.les),st=L&&L.steps[S.step-1];if(!st||!st.mtf)return;const key=S.les+"-"+S.step,Z=tfState(key);
  if(a==="tf-pick"){if(Z.checked)return;Z.pick[+b.dataset.i]=b.dataset.v==="1";render();return}
  if(a==="tf-check"){if(!st.mtf.items.every((_,i)=>Z.pick[i]!=null))return;Z.checked=true;Z.n=st.mtf.items.filter((it,i)=>Z.pick[i]===it.a).length;Z.best=Math.max(Z.best||0,Z.n);S.simDone[key]=true;chime(Z.n===4);render();return}
  if(a==="tf-retry"){Z.checked=false;Z.pick={};render()}}

/* ---------- màn chọn chương trình ---------- */
const PROG_ART={tin:`<svg viewBox="0 0 120 90" aria-hidden="true"><rect x="10" y="8" width="100" height="62" rx="8" fill="currentColor" opacity=".14"/><rect x="10" y="8" width="100" height="62" rx="8" fill="none" stroke="currentColor" stroke-width="4"/><path d="M48 30l-12 9 12 9M72 30l12 9-12 9M64 26l-8 26" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><path d="M46 82h28M60 70v12" stroke="currentColor" stroke-width="4" stroke-linecap="round"/></svg>`,
 toan:`<svg viewBox="0 0 120 90" aria-hidden="true"><path d="M14 78L56 12l0 66z" fill="currentColor" opacity=".14" stroke="currentColor" stroke-width="4" stroke-linejoin="round"/><path d="M14 78h42" stroke="currentColor" stroke-width="4"/><path d="M48 78v-8h8" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="88" cy="16" r="4" fill="none" stroke="currentColor" stroke-width="4"/><path d="M86 20l-12 52M90 20l12 52M78 56c6 3 14 3 20 0" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/><text x="66" y="88" font-size="16" font-weight="800" fill="currentColor" font-family="serif">π</text></svg>`};
function setProgram(id){const k=curKid();if(!k)return;S.prog=id;const p=progOf(k.id);
  if(p.program!==id&&!(S.who&&S.who.preview)){const c=JSON.parse(JSON.stringify(p));c.done=c.done||{};c.program=id;S.progress[k.id]=c;saveProg(k.id)}}
function setMathPref(kid,patch){const c=JSON.parse(JSON.stringify(progOf(kid)));c.done=c.done||{};Object.assign(c,patch);S.progress[kid]=c;saveProg(kid)}
/* v3: màn chọn chương trình (vPick), công tắc Tin|Toán, màn chọn bộ sách và trang Toán cũ được thay bằng
   trang chủ học sinh + cây chương trình trong js/62-program.js. */
function mexHTML(x){return `<div class="mex"><span class="estag">Ví dụ</span><div>${x.problem}</div>${x.fig||""}<details><summary>Xem lời giải</summary><div class="mexs">${x.solution}</div></details></div>`}

/* ---------- Lesson JSON v1.1: kiểm tra phần mở rộng ---------- */
function ljTex(o){return !!o&&(o.subj==="math"||o.tex===true)}
function ljBooks(B,tex){const out={},F=x=>tex?texInline(x):esc(x);Object.keys(MATH_BOOKS).forEach(k=>{const m=B&&B[k];if(!m)return;
  out[k]={ch:Math.round(m.ch),chTitle:F(String(m.chTitle).slice(0,120)),lessonTitle:F(String(m.lessonTitle).slice(0,160)),ord:Number(m.ord)||0,
    volume:[1,2].includes(m.volume)?m.volume:undefined,lessons:Array.isArray(m.lessons)?m.lessons.slice(0,12).map(n=>Math.round(n)):undefined,
    optional:m.optional==="a"||m.optional==="b"?m.optional:undefined}});return out}
function validateV11(o,e){
  if(o.tex!=null&&typeof o.tex!=="boolean")e.push("tex phải là true hoặc false.");
  if(o.strand!=null&&!isStr(o.strand,1,60))e.push("Mạch kiến thức (strand) tối đa 60 ký tự.");
  const isMath=o.subj==="math",isBook=ljBookSubj(o.subj),SN=isMath?"Toán":"Tin học";
  if(isBook||o.grade!=null){if(!(Number.isInteger(o.grade)&&o.grade>=1&&o.grade<=12))e.push("Lớp (grade) phải là số nguyên từ 1 đến 12"+(isBook?" — bắt buộc với bài "+SN+".":"."))}
  if(o.optional!=null&&o.optional!=="a"&&o.optional!=="b")e.push("Bài tự chọn (optional) là \"a\" hoặc \"b\".");
  if(isBook||o.books!=null){const B=o.books;
    if(!B||typeof B!=="object"||Array.isArray(B)||!B.kntt)e.push("Bài "+(isBook?SN:"")+" cần vị trí trong sách Kết nối tri thức: books.kntt.");
    else Object.keys(B).forEach(k=>{const P="books."+k+": ";if(!(k in MATH_BOOKS))return; /* v3: chỉ dùng books.kntt, bộ khác bỏ qua */
      const m=B[k];if(!m||typeof m!=="object"||Array.isArray(m)){e.push(P+"phải là một đối tượng { ch, chTitle, lessonTitle, ord }.");return}
      if(!(Number.isInteger(m.ch)&&m.ch>=1&&m.ch<=30))e.push(P+"số chương (ch) là số nguyên từ 1 đến 30.");
      if(!isStr(m.chTitle,1,120))e.push(P+"thiếu tên chương (chTitle), tối đa 120 ký tự.");
      if(!isStr(m.lessonTitle,1,160))e.push(P+"thiếu tên bài theo sách (lessonTitle), tối đa 160 ký tự.");
      if(!Number.isFinite(m.ord))e.push(P+"thứ tự trong chương (ord) phải là một số.");
      if(m.volume!=null&&![1,2].includes(m.volume))e.push(P+"tập sách (volume) là 1 hoặc 2.");
      if(m.lessons!=null&&!(Array.isArray(m.lessons)&&m.lessons.length&&m.lessons.length<=12&&m.lessons.every(n=>Number.isInteger(n)&&n>=1&&n<=80)))e.push(P+"số bài trong sách (lessons) là mảng số nguyên, ví dụ [23] hoặc [23, 24].");
      if(m.optional!=null&&m.optional!=="a"&&m.optional!=="b")e.push(P+"bài tự chọn (optional) là \"a\" hoặc \"b\".")})}
  /* M5: bài nhỏ — parent/part/of/goal đều tùy chọn */
  if(o.parent!=null){if(!(typeof o.parent==="string"&&/^x-[a-z0-9][a-z0-9-]{1,60}$/.test(o.parent)))e.push("Mã bài lớn (parent) phải bắt đầu bằng “x-”, chỉ gồm chữ thường không dấu, số và gạch ngang.");
    else if(o.parent===o.id)e.push("Mã bài lớn (parent) phải khác mã bài (id).")}
  if(o.part!=null||o.of!=null){
    if(!(Number.isInteger(o.part)&&o.part>=1&&o.part<=10))e.push("Phần thứ (part) là số nguyên từ 1 đến 10 — dùng cùng với tổng số phần (of).");
    if(!(Number.isInteger(o.of)&&o.of>=1&&o.of<=20&&(!Number.isInteger(o.part)||o.of>=o.part)))e.push("Tổng số phần (of) là số nguyên, không nhỏ hơn phần thứ (part).")}
  if(o.goal!=null&&!isStr(o.goal,1,300))e.push("Mục tiêu (goal) không để trống, tối đa 300 ký tự.");
  /* v5: theo tài liệu trường */
  if(o.dangs!=null&&!(Array.isArray(o.dangs)&&o.dangs.length<=30&&o.dangs.every(ljDangOK)))e.push("Các dạng bài của phần (dangs) là mảng số thứ tự dạng, ví dụ [1, 2].");
  if(o.school!=null&&!(o.school&&typeof o.school==="object"&&!Array.isArray(o.school)&&(o.school.doc==null||isStr(o.school.doc,1,80))&&(o.school.unit==null||isStr(o.school.unit,1,80))))e.push("Nguồn tài liệu trường (school) dạng { doc, unit }, mỗi trường tối đa 80 ký tự.");
  if(o.kind!=null&&!isStr(o.kind,1,30))e.push("Loại phần (kind) tối đa 30 ký tự.");
  if(o.de!=null){const d=o.de;if(!d||typeof d!=="object"||Array.isArray(d))e.push("Đề ôn tập (de) dạng { phut, thangDiem, diem }.");
    else{if(d.phut!=null&&!(Number.isFinite(d.phut)&&d.phut>=5&&d.phut<=180))e.push("Đề ôn tập: thời gian (de.phut) từ 5 đến 180 phút.");
      if(d.thangDiem!=null&&!(Number.isFinite(d.thangDiem)&&d.thangDiem>0&&d.thangDiem<=100))e.push("Đề ôn tập: thang điểm (de.thangDiem) là số dương.");
      if(d.diem!=null&&!(typeof d.diem==="object"&&!Array.isArray(d.diem)&&Object.entries(d.diem).every(([k,v])=>/^\d{1,2}$/.test(k)&&Number.isFinite(v)&&v>=0&&v<=20)))e.push("Đề ôn tập: điểm từng bước (de.diem) dạng { \"3\": 2, \"4\": 1.5 }.");
      if(d.format!=null&&!isStr(d.format,1,600))e.push("Đề ôn tập: mô tả khuôn đề (de.format) tối đa 600 ký tự.")}}
  if(ljTex(o)){const tx=[];const add=(lbl,v)=>{if(typeof v==="string")texIssues(v).forEach(x=>tx.push(lbl+": "+x))};add("Mục tiêu",o.goal);
    if(typeof o.intro==="string")add("Lời mở đầu",o.intro);else if(o.intro&&typeof o.intro==="object"){add("Lời mở đầu",o.intro.young);add("Lời mở đầu",o.intro.old)}
    (Array.isArray(o.steps)?o.steps:[]).forEach((s,i)=>{if(!s||typeof s!=="object")return;const P="Bước "+(i+1);
      ["text","tip","q","why","no","hint","problem","solution"].forEach(f=>add(P,s[f]));
      ["opts","hints","checklist"].forEach(f=>{if(Array.isArray(s[f]))s[f].forEach(x=>add(P,x))});
      if(s.example&&typeof s.example==="object"){add(P+" (ví dụ)",s.example.problem);add(P+" (ví dụ)",s.example.solution)}
      if(Array.isArray(s.questions))s.questions.forEach((q,j)=>{if(!q||typeof q!=="object")return;const Q=P+" câu "+(j+1);add(Q,q.q);add(Q,q.why);if(Array.isArray(q.opts))q.opts.forEach(x=>add(Q,x))})});
    if(o.check&&typeof o.check==="object"){add("Câu đố cuối",o.check.q);if(Array.isArray(o.check.o))o.check.o.forEach(x=>add("Câu đố cuối",x))}
    [...new Set(tx)].slice(0,8).forEach(x=>e.push("Công thức — "+x))}
}
const LJ_LV=["nb","th","vd","vdc"];
const ljDangOK=x=>Number.isInteger(x)&&x>=1&&x<=30;
/* v7: hình vẽ khai báo (FORMATS §1) — fig ở bước say/numeric/essay/truefalse, ở example và ở từng câu quiz */
const LJ_FIG_STEPS=["say","numeric","essay","truefalse"];
function validateFigs(s,P,e){if(typeof figCheck!=="function")return;const one=(f,W)=>figCheck(f).errors.forEach(x=>e.push(W+"hình (fig): "+x));
  if(s.fig!=null){if(!LJ_FIG_STEPS.includes(s.type))e.push(P+"hình (fig) chỉ gắn vào bước say, numeric, essay, truefalse (câu quiz: gắn vào từng câu; ví dụ: example.fig).");else one(s.fig,P)}
  if(s.example&&typeof s.example==="object"&&s.example.fig!=null)one(s.example.fig,P+"ví dụ: ");
  if(Array.isArray(s.questions))s.questions.forEach((q,j)=>{if(q&&typeof q==="object"&&q.fig!=null)one(q.fig,P+"câu "+(j+1)+": ")})}
function validateStepV11(s,P,e,ctx){if(!(ctx&&ctx.figSoft))validateFigs(s,P,e);
  if(s.lv!=null&&!LJ_LV.includes(s.lv))e.push(P+"mức độ (lv) phải là nb, th, vd hoặc vdc.");
  if(s.dang!=null&&!ljDangOK(s.dang))e.push(P+"dạng bài (dang) là số thứ tự dạng trong bài, từ 1 đến 30.");
  if(s.type==="quiz"&&Array.isArray(s.questions))s.questions.forEach((q,j)=>{if(q&&typeof q==="object"&&q.dang!=null&&!ljDangOK(q.dang))e.push(P+"câu "+(j+1)+": dạng bài (dang) là số từ 1 đến 30.")});
  if(s.type==="quiz"&&Array.isArray(s.questions))s.questions.forEach((q,j)=>{if(q&&typeof q==="object"&&q.lv!=null&&!LJ_LV.includes(q.lv))e.push(P+"câu "+(j+1)+": mức độ (lv) phải là nb, th, vd hoặc vdc.")});
  if(s.type==="truefalse"){if(s.text!=null&&!isStr(s.text,1,1500))e.push(P+"lời dẫn (text) tối đa 1500 ký tự.");
    if(!isStr(s.stem,1,1500))e.push(P+"thiếu phần dẫn (stem) của câu đúng/sai, tối đa 1500 ký tự.");
    if(!Array.isArray(s.items)||s.items.length!==4)e.push(P+"câu đúng/sai cần đúng 4 ý (items).");
    else s.items.forEach((it,j)=>{const Q=P+"ý "+"abcd"[j]+": ";if(!it||typeof it!=="object"){e.push(Q+"phải là { s, a, why }.");return}
      if(!isStr(it.s,1,500))e.push(Q+"thiếu nội dung (s), tối đa 500 ký tự.");
      if(typeof it.a!=="boolean")e.push(Q+"đáp án (a) là true (Đúng) hoặc false (Sai).");
      if(it.why!=null&&!isStr(it.why,1,600))e.push(Q+"giải thích (why) tối đa 600 ký tự.")})}
  if(s.type==="say"&&s.example!=null){const x=s.example;if(!x||typeof x!=="object"||!isStr(x.problem,1,1500)||!isStr(x.solution,1,3000))e.push(P+"ví dụ (example) cần { problem, solution }: đề tối đa 1500, lời giải tối đa 3000 ký tự.")}
  if(s.type==="quiz"){if(s.text!=null&&!isStr(s.text,1,1500))e.push(P+"lời dẫn (text) tối đa 1500 ký tự.");
    if(!Array.isArray(s.questions)||s.questions.length<2||s.questions.length>20)e.push(P+"trắc nghiệm cần 2 đến 20 câu (questions).");
    else s.questions.forEach((q,j)=>{const Q=P+"câu "+(j+1)+": ";if(!q||typeof q!=="object"||Array.isArray(q)){e.push(Q+"phải là một đối tượng { q, opts, a, why }.");return}
      if(!isStr(q.q,1,500))e.push(Q+"thiếu câu hỏi (q), tối đa 500 ký tự.");
      if(!Array.isArray(q.opts)||q.opts.length<2||q.opts.length>6||!q.opts.every(x=>isStr(x,1,300)))e.push(Q+"cần 2 đến 6 đáp án (opts), mỗi đáp án không để trống, tối đa 300 ký tự.");
      else{if(!Number.isInteger(q.a)||q.a<0||q.a>=q.opts.length)e.push(Q+"đáp án đúng (a) phải từ 0 đến "+(q.opts.length-1)+" (0 là đáp án đầu tiên).");
        if(new Set(q.opts.map(x=>String(x).trim())).size!==q.opts.length)e.push(Q+"có hai đáp án giống hệt nhau.")}
      if(q.why!=null&&!isStr(q.why,1,600))e.push(Q+"lời giải thích (why) tối đa 600 ký tự.")});
    if(s.pass!=null&&!(Number.isFinite(s.pass)&&s.pass>0&&s.pass<=1))e.push(P+"điểm đạt (pass) là số lớn hơn 0 và không quá 1, ví dụ 0.8.");
    if(s.shuffle!=null&&typeof s.shuffle!=="boolean")e.push(P+"shuffle phải là true hoặc false.")}
  if(s.type==="numeric"){if(!isStr(s.q,1,500))e.push(P+"thiếu câu hỏi (q), tối đa 500 ký tự.");
    const A=Array.isArray(s.answer)?s.answer:[s.answer];
    if(s.answer==null||!A.length||A.length>10||!A.every(x=>(typeof x==="number"&&Number.isFinite(x)&&!!parseNum(String(x)))||(typeof x==="string"&&!!parseNum(x))))e.push(P+"đáp số (answer) phải là số, phân số dạng \"3/4\", số thập phân dạng \"0,75\", hoặc mảng các đáp số được chấp nhận.");
    if(s.tol!=null&&!(Number.isFinite(s.tol)&&s.tol>=0))e.push(P+"sai số cho phép (tol) là số không âm.");
    if(s.unit!=null&&!isStr(s.unit,1,20))e.push(P+"đơn vị (unit) tối đa 20 ký tự.");
    ["hint","why"].forEach(f=>{if(s[f]!=null&&!isStr(s[f],1,600))e.push(P+f+" tối đa 600 ký tự.")})}
  if(s.type==="essay"){if(s.text!=null&&!isStr(s.text,1,1500))e.push(P+"lời dẫn (text) tối đa 1500 ký tự.");
    if(!isStr(s.problem,1,1500))e.push(P+"thiếu đề bài tự luận (problem), tối đa 1500 ký tự.");
    if(!Array.isArray(s.hints)||s.hints.length<1||s.hints.length>6||!s.hints.every(x=>isStr(x,1,600)))e.push(P+"cần 1 đến 6 gợi ý (hints), mỗi gợi ý tối đa 600 ký tự.");
    if(!isStr(s.solution,1,3000))e.push(P+"thiếu lời giải mẫu (solution), tối đa 3000 ký tự.");
    if(s.checklist!=null&&!(Array.isArray(s.checklist)&&s.checklist.length<=8&&s.checklist.every(x=>isStr(x,1,200))))e.push(P+"tiêu chí tự chấm (checklist) tối đa 8 dòng, mỗi dòng tối đa 200 ký tự.")}
}
/* soạn trắc nghiệm dạng chữ trong Xưởng */
function ljQuizParse(txt){return String(txt||"").split(/\n\s*\n/).map(b=>b.split("\n").map(x=>x.trim()).filter(Boolean)).filter(l=>l.length).map(l=>{
  const q={q:l[0],opts:[],a:0};l.slice(1).forEach(x=>{if(/^=>/.test(x))q.why=x.replace(/^=>\s*/,"");else{if(/^\*/.test(x))q.a=q.opts.length;q.opts.push(x.replace(/^\*\s*/,""))}});return q})}
function ljQuizText(qs){return (Array.isArray(qs)?qs:[]).map(q=>[q.q||""].concat((q.opts||[]).map((o,i)=>(i===q.a?"*":"")+o)).concat(q.why?["=> "+q.why]:[]).join("\n")).join("\n\n")}
const LJ_MATH_EXAMPLE={id:"x-toan6-phan-so-bang-nhau",subj:"math",grade:6,strand:"Số và đại số",audience:"kid",title:"Phân số bằng nhau",min:15,
 books:{kntt:{ch:6,chTitle:"Phân số",lessons:[23],lessonTitle:"Mở rộng phân số. Phân số bằng nhau",ord:1,volume:2}},
 intro:{young:"Một chiếc bánh chia đôi hay chia 4 phần lấy 2 thì phần ăn vẫn như nhau! Hôm nay mình tìm hiểu phân số bằng nhau nhé.",old:"Hai phân số có thể viết khác nhau nhưng cùng biểu diễn một giá trị. Bài này ôn quy tắc nhận biết phân số bằng nhau và tính chất cơ bản của phân số."},
 steps:[
  {type:"say",text:"Hai phân số $\\frac{a}{b}$ và $\\frac{c}{d}$ <b>bằng nhau</b> nếu $a \\cdot d = b \\cdot c$.",pic:"emoji:🍰|Phân số bằng nhau",
   example:{problem:"Hai phân số $\\frac{2}{3}$ và $\\frac{8}{12}$ có bằng nhau không?",solution:"Ta có $2 \\cdot 12 = 24$ và $3 \\cdot 8 = 24$.\nVì hai tích bằng nhau nên $\\frac{2}{3} = \\frac{8}{12}$."}},
  {type:"say",text:"<b>Tính chất cơ bản:</b> nhân hoặc chia cả tử và mẫu với cùng một số nguyên khác 0 thì được phân số bằng phân số đã cho: $$\\frac{a}{b} = \\frac{a \\cdot m}{b \\cdot m} \\quad (m \\neq 0)$$",pic:"emoji:✖️|Nhân cả tử và mẫu"},
  {type:"quiz",text:"Chọn đáp án đúng cho từng câu.",questions:[
   {q:"Phân số nào bằng $\\frac{1}{2}$?",opts:["$\\frac{2}{4}$","$\\frac{2}{3}$","$\\frac{3}{4}$","$\\frac{1}{3}$"],a:0,why:"$1 \\cdot 4 = 2 \\cdot 2 = 4$ nên $\\frac{1}{2} = \\frac{2}{4}$."},
   {q:"Biết $\\frac{3}{5} = \\frac{x}{15}$. Giá trị của $x$ là",opts:["9","6","12","5"],a:0,why:"$3 \\cdot 15 = 5 \\cdot x$ nên $x = 45 : 5 = 9$."},
   {q:"Rút gọn $\\frac{12}{18}$ về phân số tối giản.",opts:["$\\frac{2}{3}$","$\\frac{4}{6}$","$\\frac{6}{9}$","$\\frac{3}{2}$"],a:0,why:"ƯCLN(12, 18) = 6, chia cả tử và mẫu cho 6 được $\\frac{2}{3}$."},
   {q:"Cặp phân số nào KHÔNG bằng nhau?",opts:["$\\frac{2}{5}$ và $\\frac{4}{9}$","$\\frac{1}{3}$ và $\\frac{3}{9}$","$\\frac{-1}{2}$ và $\\frac{2}{-4}$","$\\frac{5}{10}$ và $\\frac{1}{2}$"],a:0,why:"$2 \\cdot 9 = 18$ còn $5 \\cdot 4 = 20$, hai tích khác nhau."},
   {q:"Phân số $\\frac{-6}{8}$ bằng phân số nào?",opts:["$\\frac{-3}{4}$","$\\frac{3}{4}$","$\\frac{-6}{4}$","$\\frac{6}{-16}$"],a:0,why:"Chia cả tử và mẫu cho 2: $\\frac{-6}{8} = \\frac{-3}{4}$."},
   {q:"Viết $\\frac{3}{-7}$ thành phân số có mẫu dương.",opts:["$\\frac{-3}{7}$","$\\frac{3}{7}$","$\\frac{-3}{-7}$","$\\frac{7}{3}$"],a:0,why:"Nhân cả tử và mẫu với $-1$: $\\frac{3}{-7} = \\frac{-3}{7}$."},
   {q:"Phân số tối giản là phân số mà",opts:["tử và mẫu chỉ có ước chung là 1 và −1","tử nhỏ hơn mẫu","mẫu là số nguyên tố","tử bằng 1"],a:0,why:"Đó là định nghĩa phân số tối giản: không rút gọn được nữa."},
   {q:"Biết $\\frac{4}{x} = \\frac{8}{14}$. Giá trị của $x$ là",opts:["7","28","16","2"],a:0,why:"$4 \\cdot 14 = 8 \\cdot x$ nên $x = 56 : 8 = 7$."}]},
  {type:"numeric",q:"Tìm $x$, biết $\\frac{x}{12} = \\frac{3}{4}$.",answer:9,hint:"Áp dụng quy tắc: $x \\cdot 4 = 12 \\cdot 3$.",why:"$x = \\frac{12 \\cdot 3}{4} = 9$."},
  {type:"numeric",q:"Viết phân số $\\frac{15}{20}$ dưới dạng số thập phân.",answer:"0,75",hint:"Rút gọn $\\frac{15}{20}$ trước, rồi đổi sang số thập phân.",why:"$\\frac{15}{20} = \\frac{3}{4} = 0{,}75$."},
  {type:"essay",problem:"Rút gọn phân số $\\frac{36}{48}$ về phân số tối giản. Trình bày cách làm.",hints:["Tìm ƯCLN(36, 48).","ƯCLN(36, 48) = 12. Chia cả tử và mẫu cho 12."],
   solution:"Ta có ƯCLN(36, 48) = 12.\n$\\frac{36}{48} = \\frac{36 : 12}{48 : 12} = \\frac{3}{4}$.\nVì ƯCLN(3, 4) = 1 nên $\\frac{3}{4}$ là phân số tối giản.",
   checklist:["Em tìm đúng ƯCLN(36, 48) = 12","Em chia cả tử và mẫu cho cùng một số","Kết quả là phân số tối giản $\\frac{3}{4}$"]}],
 check:{q:"Hai phân số $\\frac{a}{b}$ và $\\frac{c}{d}$ bằng nhau khi nào?",o:["$a \\cdot d = b \\cdot c$","$a + d = b + c$","$a \\cdot c = b \\cdot d$"],a:0}};

/* ---------- AI soạn nháp cho bài Toán ---------- */
function aiMathFields(A){return `<div class="sfrow">
  <label class="sf"><span>Lớp</span><select id="ai-grade" data-ai="grade" ${A.busy?"disabled":""}>${[1,2,3,4,5,6,7,8,9,10,11,12].map(g=>`<option value="${g}" ${+A.grade===g?"selected":""}>Lớp ${g}</option>`).join("")}</select></label>
  <label class="sf"><span>Bộ sách</span><select id="ai-book" data-ai="book" ${A.busy?"disabled":""}>${Object.entries(MATH_BOOKS).map(([k,b])=>`<option value="${k}" ${A.book===k?"selected":""}>${b.name}</option>`).join("")}</select></label>
  <label class="sf"><span>Chương số</span><input id="ai-ch" data-ai="ch" type="number" min="1" max="30" value="${esc(A.ch||"")}" placeholder="6" ${A.busy?"disabled":""}></label>
  <label class="sf"><span>Tên chương</span><input id="ai-chTitle" data-ai="chTitle" maxlength="120" value="${esc(A.chTitle||"")}" placeholder="Phân số" ${A.busy?"disabled":""}></label></div>`}
function aiMathReq(A){const b=MATH_BOOKS[A.book]||MATH_BOOKS.kntt;
  return `- Đây là bài TOÁN lớp ${+A.grade||6} theo chương trình GDPT 2018, bám sách "${b.full}"${A.ch?", chương "+A.ch:""}${A.chTitle?" ("+A.chTitle+")":""}.
- Bắt buộc có: "grade": ${+A.grade||6}, "books": {"${A.book||"kntt"}": {"ch": số chương, "chTitle": tên chương, "lessonTitle": tên bài đúng như trong sách, "ord": thứ tự trong chương, "lessons": [số bài]}}. Không có "lvl".
- Viết công thức bằng LaTeX trong $...$ (một dòng) hoặc $$...$$ (khối), ví dụ $\\frac{3}{4}$, $x^2$, $\\sqrt{9}$. Trong JSON nhớ viết hai dấu gạch chéo: "\\\\frac".
- Cấu trúc nên có: 1–3 bước "say" (lý thuyết ngắn, có "example" {problem, solution}), 1 bước "quiz" 8–10 câu, 1–2 bước "numeric", 1 bước "essay" (gợi ý từng bước + lời giải mẫu + checklist).
- MỌI đáp án, đáp số, lời giải phải tính đúng tuyệt đối. Tự kiểm tra lại từng phép tính trước khi trả lời.
`}
function aiMathFix(o,A){delete o.lvl;o.grade=+A.grade||6;const bk=MATH_BOOKS[A.book]?A.book:"kntt";
  const B0=o.books&&typeof o.books==="object"&&!Array.isArray(o.books)?o.books:{},m=B0[bk]&&typeof B0[bk]==="object"?B0[bk]:{};
  o.books={};o.books[bk]={ch:Number.isInteger(+A.ch)&&+A.ch>0?+A.ch:(Number.isInteger(m.ch)?m.ch:1),chTitle:String(A.chTitle||m.chTitle||"Chương").slice(0,120),
    lessonTitle:String(m.lessonTitle||o.title||A.topic).slice(0,160),ord:Number.isFinite(m.ord)?m.ord:1};
  const ln=Array.isArray(m.lessons)?m.lessons.filter(n=>Number.isInteger(n)&&n>=1&&n<=80).slice(0,6):[];if(ln.length)o.books[bk].lessons=ln;if(m.volume===1||m.volume===2)o.books[bk].volume=m.volume}

function mathBookFor(L,kid){if(!L||!L.books)return null;const b=kid?mathBookOr(kid):"kntt";return L.books[b]?b:Object.keys(L.books)[0]||null}
/* bước v1.1 → bước của engine (T = hàm chuyển chữ: có/không công thức) */
function ljStepV11(s,T){const tip=s.tip?T(s.tip):undefined;
  switch(s.type){
    case "quiz":return {t:s.text?T(s.text):"",tip,v:picFor(s.pic||"emoji:📝|Trắc nghiệm"),mquiz:{pass:Number.isFinite(s.pass)?s.pass:0.8,shuffle:s.shuffle!==false,
      questions:s.questions.map(q=>({q:T(q.q),opts:q.opts.map(x=>T(String(x))),a:q.a,why:q.why?T(q.why):"",rq:plainTxt(q.q,500),ro:q.opts.map(x=>plainTxt(x,200)),fig:figBox(q.fig)||undefined,lv:LJ_LV.includes(q.lv)?q.lv:undefined,dang:ljDangOK(q.dang)?q.dang:ljDangOK(s.dang)?s.dang:undefined}))}};
    case "numeric":return {t:s.text?T(s.text):"",tip,v:picFor(s.pic||"emoji:🔢|Điền đáp số"),mnum:{q:T(s.q),answers:(Array.isArray(s.answer)?s.answer:[s.answer]).map(x=>String(x)),
      tol:Number.isFinite(s.tol)?s.tol:0,unit:s.unit?plainTxt(s.unit,20):"",hint:s.hint?T(s.hint):"",why:s.why?T(s.why):"",raw:plainTxt(s.q,500),fig:figBox(s.fig)||undefined,lv:LJ_LV.includes(s.lv)?s.lv:undefined,dang:ljDangOK(s.dang)?s.dang:undefined}};
    case "essay":return {t:s.text?T(s.text):"",tip,v:picFor(s.pic||"emoji:✍️|Tự luận"),messay:{problem:T(s.problem),hints:s.hints.map(x=>T(x)),solution:T(s.solution),
      checklist:(Array.isArray(s.checklist)?s.checklist:[]).map(x=>T(x)),raw:plainTxt(s.problem,800),fig:figBox(s.fig)||undefined,lv:LJ_LV.includes(s.lv)?s.lv:undefined,dang:ljDangOK(s.dang)?s.dang:undefined}};
    case "truefalse":return {t:s.text?T(s.text):"",tip,v:picFor(s.pic||"emoji:✅|Đúng hay sai"),mtf:{stem:T(s.stem),items:s.items.map(it=>({s:T(it.s),a:it.a===true,why:it.why?T(it.why):"",rs:plainTxt(it.s,300)})),
      raw:plainTxt(s.stem,500),fig:figBox(s.fig)||undefined,lv:LJ_LV.includes(s.lv)?s.lv:undefined,dang:ljDangOK(s.dang)?s.dang:undefined}};
  }return null}
/* Xưởng: ô vị trí bài trong sách KNTT (v3: chỉ một bộ) */
function ljBooksForm(d){const B=d.books||{};
  return `<div class="stbooks">${Object.entries(MATH_BOOKS).map(([k,b])=>{const m=B[k]||{},P="books."+k+".";
    return `<fieldset class="stbook"><legend>Vị trí trong sách <b>${b.name}</b> <small>· bỏ trống nếu bộ này không có bài</small></legend>
     <div class="sfrow"><label class="sf"><span>Chương số</span><input type="number" min="1" max="30" data-sf="${P}ch" data-sk="num" value="${esc(m.ch==null?"":m.ch)}" placeholder="6"></label>
      <label class="sf"><span>Tên chương</span><input data-sf="${P}chTitle" value="${esc(m.chTitle||"")}" placeholder="Phân số"></label>
      <label class="sf"><span>Thứ tự trong chương</span><input type="number" step="any" data-sf="${P}ord" data-sk="num" value="${esc(m.ord==null?"":m.ord)}" placeholder="1 hoặc 6.1"></label></div>
     <div class="sfrow"><label class="sf"><span>Tên bài theo sách</span><input data-sf="${P}lessonTitle" value="${esc(m.lessonTitle||"")}" placeholder="Phân số bằng nhau"></label>
      <label class="sf"><span>Số bài trong sách</span><input data-sf="${P}lessons" data-sk="ints" value="${esc((m.lessons||[]).join(", "))}" placeholder="23 hoặc 23, 24"></label>
      <label class="sf"><span>Tập</span><select data-sf="${P}volume" data-sk="num"><option value="">—</option>${[1,2].map(v=>`<option value="${v}" ${m.volume===v?"selected":""}>Tập ${v}</option>`).join("")}</select></label></div></fieldset>`}).join("")}${ljPartForm(d)}</div>`}
/* M5: bài nhỏ (tùy chọn) — parent/part/of/goal */
function ljPartForm(d){return `<fieldset class="stbook stpart"><legend>Bài nhỏ <small>· tùy chọn, khi một bài trong sách được tách thành nhiều bài nhỏ</small></legend>
   <div class="sfrow"><label class="sf"><span>Mã bài lớn (parent)</span><input data-sf="parent" value="${esc(d.parent||"")}" placeholder="x-toan6-phan-so"></label>
    <label class="sf"><span>Phần thứ (part)</span><input type="number" min="1" max="10" step="1" data-sf="part" data-sk="num" value="${esc(d.part==null?"":d.part)}" placeholder="1"></label>
    <label class="sf"><span>Trên tổng số phần (of)</span><input type="number" min="1" max="20" step="1" data-sf="of" data-sk="num" value="${esc(d.of==null?"":d.of)}" placeholder="3"></label></div>
   <label class="sf"><span>Mục tiêu bài nhỏ (goal, tối đa 300 ký tự)</span><textarea data-sf="goal" rows="2" maxlength="300" placeholder="Em nhận biết được…">${esc(d.goal||"")}</textarea></label></fieldset>`}
function ljMathInfo(d){return `<label class="sf"><span>Lớp</span><select data-sf="grade" data-sk="num">${[1,2,3,4,5,6,7,8,9,10,11,12].map(g=>`<option value="${g}" ${d.grade===g?"selected":""}>Lớp ${g}</option>`).join("")}</select></label>
  <label class="sf"><span>Mạch kiến thức</span><input data-sf="strand" value="${esc(d.strand||"")}" placeholder="Số và đại số"></label>`}
function ljMathClean(o){
  if(ljBookSubj(o.subj)){if(o.subj==="math")delete o.lvl;if(o.books&&typeof o.books==="object"){Object.keys(o.books).forEach(k=>{const m=o.books[k];
      if(!m||typeof m!=="object"||(m.ch==null&&!m.chTitle&&!m.lessonTitle&&m.ord==null)){delete o.books[k];return}
      Object.keys(m).forEach(f=>{if(m[f]===""||m[f]==null||(Array.isArray(m[f])&&!m[f].length))delete m[f]})})}}
  else{delete o.books;if(o.grade==null)delete o.grade}
  if(!o.strand)delete o.strand;
  ["parent","goal"].forEach(f=>{if(o[f]==null)return;o[f]=String(o[f]).trim();if(!o[f])delete o[f]});
  ["part","of"].forEach(f=>{if(o[f]==null||o[f]===""||Number.isNaN(o[f]))delete o[f]});
  (o.steps||[]).forEach(s=>{if(s.example&&typeof s.example==="object"&&!String(s.example.problem||"").trim()&&!String(s.example.solution||"").trim())delete s.example})}
/* Thầy Sao: ngữ cảnh bài Toán */
function mathAskHead(L,k){const bk=mathBookFor(L,k&&k.id),m=bk&&L.books[bk];
  return " — lớp "+L.grade+(bk?", sách "+MATH_BOOKS[bk].full:"")+(m?", chương "+m.ch+" ("+askPlain(m.chTitle)+")"+(m.lessons?", "+mathLesNo(m):""):"")+(L.strand?", mạch "+askPlain(L.strand):"")}
function mathAskCtx(st,key){let w="";
  if(st.mquiz){const Q=st.mquiz,Z=S.mq&&S.mq[key];
    if(!Z) w+="\nBài trắc nghiệm "+Q.questions.length+" câu, em chưa bắt đầu.";
    else if(Z.fin){const sc=mqScore(st,Z);w+="\nEm vừa làm xong bài trắc nghiệm (lần "+Z.attempt+"): đúng "+sc+"/"+Z.order.length+" câu.";
      const wr=Z.order.filter(q=>Z.ans[q]!==Q.questions[q].a).slice(0,4);if(wr.length)w+=" Các câu sai: "+wr.map(q=>"«"+Q.questions[q].rq+"» (đáp án đúng: "+Q.questions[q].ro[Q.questions[q].a]+")").join("; ")+"."}
    else{const q=Z.order[Z.i],x=Q.questions[q],pick=Z.ans[q];
      w+="\nCâu trắc nghiệm đang làm ("+(Z.i+1)+"/"+Z.order.length+"): "+x.rq+"\nCác lựa chọn: "+Z.opt[q].map((o,j)=>"ABCDEF"[j]+") "+x.ro[o]).join("; ")+".";
      if(pick!=null) w+=" Em đã chọn "+"ABCDEF"[Z.opt[q].indexOf(pick)]+(pick===x.a?" (đúng).":" (chưa đúng). Đáp án đúng là "+"ABCDEF"[Z.opt[q].indexOf(x.a)]+": chỉ giải thích khi em hỏi vì sao.");
      else w+=" Em chưa chọn — chỉ gợi ý, không nói đáp án."}}
  if(st.mnum){const Z=S.mn&&S.mn[key];w+="\nBài điền đáp số: "+st.mnum.raw+(st.mnum.unit?" (đơn vị: "+st.mnum.unit+")":"");
    if(Z&&Z.val) w+="\nEm vừa nhập: "+String(Z.val).slice(0,40)+(Z.status==="ok"?" (đúng).":Z.status==="bad1"?" (chưa đúng, lần 1).":Z.status==="shown"?" (sai 2 lần, bài đã hiện đáp số).":"");
    if(!S.simDone[key]) w+=" Không nói đáp số."}
  if(st.messay){const Z=S.es&&S.es[S.les+"#"+S.step];w+="\nBài tự luận: "+st.messay.raw;
    if(Z){if(Z.draft.trim()) w+="\nNháp hiện tại của em:\n"+Z.draft.slice(0,900);w+="\nEm đã mở "+Z.hints+"/"+st.messay.hints.length+" gợi ý"+(Z.sol?", đã xem lời giải mẫu.":", chưa xem lời giải mẫu — không viết lời giải hoàn chỉnh.")}}
  if(st.example) w+="\nVí dụ mẫu trong bước: "+askPlain(st.example.problem).slice(0,300);
  return w}
/* Trang phụ huynh: cột Toán */
function mathParentHead(){const gs=mathGrades().length?mathGrades():[6,7,8];return gs.map(g=>`<th>Toán ${g}</th>`).join("")}
function mathParentCells(k){const gs=mathGrades().length?mathGrades():[6,7,8];
  if(isAdult(k)) return gs.map(()=>`<td class="num">—</td>`).join("");
  const p=progOf(k.id),bk=mathBookOf(k.id),b=bk||"kntt";
  return gs.map(g=>{const all=mathOrdered(g,b),d=all.filter(l=>p.done[l.id]).length,qs=all.map(l=>(p.quiz||{})[l.id]).filter(Boolean);
    const avg=qs.length?Math.round(qs.reduce((a,q)=>a+q.best/q.total,0)/qs.length*100):null;
    return `<td class="num"><div style="display:flex;flex-direction:column;gap:4px;min-width:90px">${all.length?d+"/"+all.length:"—"}${all.length?`<span class="bar"><i style="width:${d/all.length*100}%;background:var(--math)"></i></span>`:""}${avg!=null?`<small class="muted">TN ${avg}%</small>`:""}</div></td>`}).join("")}
