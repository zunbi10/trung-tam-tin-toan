/* ===================== v3: ĐÁNH GIÁ — LUYỆN TẬP CHƯƠNG · KIỂM TRA CHƯƠNG · ĐỀ GIỮA/CUỐI KỲ · TRANG IN (SPEC §4–§5) ===================== */
/* Ngân hàng câu = các bước của lesson trong chương: quiz.questions[j] (mcq), numeric (short), truefalse (tf), essay.
   Mỗi câu có lv ∈ nb/th/vd/vdc (thiếu → th; essay thiếu → vd), lessonId, ch, bài. Bài kỹ năng có sẵn (không có quiz) góp câu "choice" và câu đố cuối. */
const LVO=["nb","th","vd","vdc"];
const CT_CFG=Object.assign({minutes:30,mcq:10,short:4,truefalse:1,maxAttempts:3},CUR.chapterTest||{});
/* v5: mỗi câu mang dang (số thứ tự dạng trong bài, theo tài liệu trường); phần chỉ luyện một dạng (dangs:[k]) → câu thiếu dang nhận k. step = chỉ số bước (0-based) cho đề ôn tập */
function lesQ(L,ch,no,nc){const out=[],base={lid:L.id,ch,no,nc:!!nc},d1=Array.isArray(L.dangs)&&L.dangs.length===1?L.dangs[0]:undefined,D=x=>x||d1;
  L.steps.forEach((st,i)=>{const sid=L.id+"#"+(i+1),b2=Object.assign({step:i},base);
    if(st.mquiz)st.mquiz.questions.forEach((q,j)=>out.push(Object.assign({id:sid+"#"+j,kind:"mcq",q:q.q,opts:q.opts,a:q.a,why:q.why||"",lv:q.lv||"th",raw:q.rq||stripTags(q.q),fig:q.fig,dang:D(q.dang)},b2)));
    else if(st.mnum)out.push(Object.assign({id:sid,kind:"short",q:st.mnum.q,answers:st.mnum.answers,tol:st.mnum.tol,unit:st.mnum.unit,why:st.mnum.why||"",lv:st.mnum.lv||"th",raw:st.mnum.raw,fig:st.mnum.fig,dang:D(st.mnum.dang)},b2));
    else if(st.mtf)out.push(Object.assign({id:sid,kind:"tf",stem:st.mtf.stem,items:st.mtf.items,lv:st.mtf.lv||"th",raw:st.mtf.raw,fig:st.mtf.fig,dang:D(st.mtf.dang)},b2));
    else if(st.messay)out.push(Object.assign({id:sid,kind:"essay",problem:st.messay.problem,solution:st.messay.solution,checklist:st.messay.checklist,lv:st.messay.lv||"vd",raw:st.messay.raw,fig:st.messay.fig,dang:D(st.messay.dang)},b2));
    else if(st.choice&&!L.ext&&Array.isArray(st.choice.opts))out.push(Object.assign({id:sid,kind:"mcq",q:esc(st.choice.q||stripTags(st.t)),opts:st.choice.opts,a:st.choice.a,why:st.choice.why||"",lv:"th",raw:stripTags(st.choice.q||st.t)},base))});
  if(!out.some(q=>q.kind==="mcq")&&L.check&&Array.isArray(L.check.o))
    out.push(Object.assign({id:L.id+"#c",kind:"mcq",q:L.tex?texInline(L.check.q):esc(L.check.q),opts:L.check.o.map(x=>L.tex?texInline(x):esc(x)),a:L.check.a,why:"",lv:"nb",raw:L.check.q},base));
  return out}
/* pred(c, khóa bài | null, nc, bài) — đề ôn tập chương chỉ vào kho khi withDeot (bankIndex: chấm/xem lại), không vào luyện tập/kiểm tra/đề kỳ */
function bankFrom(T,pred,withDeot){const out=[],seen=new Set();if(!T)return out;
  treeChapters(T).forEach(c=>{const add=(p,no,nc,b)=>{if(!pred(c,no,nc,b))return;lesQ(p.L,c.ch,no,nc).forEach(q=>{if(!seen.has(q.id)){seen.add(q.id);out.push(q)}})};
    c.bais.forEach(b=>baiItems(b).forEach(p=>add(p,b.key,false,b)));c.extra.forEach(p=>add(p,null,false,null));c.nc.forEach(p=>add(p,null,true,null));
    if(withDeot)c.deot.forEach(p=>lesQ(p.L,c.ch,null,false).forEach(q=>{if(!seen.has(q.id)){seen.add(q.id);out.push(Object.assign(q,{deot:true}))}}))});return out}
function chBank(prog,grade,ch){const T=treeOf(prog,grade),ck="q"+ch;if(T&&TREE_CACHE.map[prog+grade]===T){T._q=T._q||{};if(T._q[ck])return T._q[ck];return T._q[ck]=bankFrom(T,c=>c.ch===ch)}return bankFrom(T,c=>c.ch===ch)}
function chQuestionCount(T,ch){const b=chBank(T.prog,T.grade,ch),obj=b.filter(q=>q.kind!=="essay");return {prac:obj.length,test:b.some(q=>q.kind==="mcq")}}
function bankIndex(prog,grade){const T=treeOf(prog,grade);if(!T)return {};if(T._ix)return T._ix;const ix={};bankFrom(T,()=>true,true).forEach(q=>ix[q.id]=q);return T._ix=ix}
/* hạt giống cố định → đề cố định */
function seedFn(str){let h=1779033703^str.length;for(let i=0;i<str.length;i++){h=Math.imul(h^str.charCodeAt(i),3432918353);h=h<<13|h>>>19}
  h=Math.imul(h^h>>>16,2246822507);h=Math.imul(h^h>>>13,3266489909);return (h^h>>>16)>>>0}
function rngOf(str){let a=seedFn(String(str));return ()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296}}
function shuffleR(arr,r){const a=arr.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
/* chọn câu theo ma trận lv; thiếu mức thì lấy mức gần nhất (approx) */
function pickLv(pool,dist,count,r,used){const res=[];let approx=false;const want=[];
  if(dist)Object.entries(dist).forEach(([lv,n])=>{for(let i=0;i<n;i++)want.push(lv)});while(want.length<count)want.push(null);
  for(const lv of want.slice(0,count)){let c=[];
    if(!lv)c=pool.filter(q=>!used.has(q.id));
    else for(let d=0;d<4;d++){c=pool.filter(q=>!used.has(q.id)&&Math.abs(LVO.indexOf(q.lv)-LVO.indexOf(lv))===d);if(c.length){if(d>0)approx=true;break}}
    if(!c.length){approx=true;break}
    c.sort((x,y)=>x.id<y.id?-1:1);const q=c[Math.floor(r()*c.length)];used.add(q.id);res.push(q)}
  return {items:res,approx}}
function itemOf(q,r){const it={qid:q.id,kind:q.kind};if(q.kind==="mcq")it.perm=r?shuffleR(q.opts.map((_,i)=>i),r):q.opts.map((_,i)=>i);return it}

/* ---------- chấm ---------- */
function itemScore(q,ans,max){if(!q)return 0;
  if(q.kind==="mcq")return ans===q.a?max:0;
  if(q.kind==="short")return ans!=null&&numMatch(String(ans),q.answers,q.tol)?max:0;
  if(q.kind==="tf"){const n=q.items.filter((it,i)=>ans&&ans[i]===it.a).length;return TF_SCALE[n]*max}
  return 0}
const tfRight=(q,ans)=>q.items.filter((it,i)=>ans&&ans[i]===it.a).length;

/* ---------- hiển thị 1 câu (dùng chung luyện tập / kiểm tra / đề kỳ) ---------- */
function qHTML(q,it,ans,idx,mode){/* mode: "do" (đang làm) | "review" (xem đáp án) | "fb" (đã chấm câu này trong luyện tập) */
  if(!q)return `<div class="asq gone"><p class="muted">(Câu hỏi này không còn trong kho bài.)</p></div>`;
  const dis=mode!=="do"?"disabled":"";
  if(q.kind==="mcq"){const perm=it&&it.perm||q.opts.map((_,i)=>i);
    return `<div class="asq"><div class="mqq">${q.q}</div>${q.fig||""}<div class="mqopts">${perm.map((o,j)=>{const cls=mode==="do"?(ans===o?" picked":""):o===q.a?" right":ans===o?" wrong":" dim";
      return `<button class="mqopt${cls}" data-act="as-mcq" data-q="${idx}" data-o="${o}" ${dis} aria-pressed="${ans===o}"><span class="mqk">${"ABCDEF"[j]}</span><span>${q.opts[o]}</span></button>`}).join("")}</div>
      ${mode!=="do"?`<div class="mqfb ${ans===q.a?"good":"bad"}"><b>${ans===q.a?"Chính xác!":ans==null?"Chưa trả lời.":"Chưa đúng."}</b> ${ans===q.a?q.why:"Đáp án đúng: "+q.opts[q.a]+(q.why?". "+q.why:"")}</div>`:""}</div>`}
  if(q.kind==="tf"){const A=ans||{};
    return `<div class="asq tf"><div class="tfstem">${q.stem}</div>${q.fig||""}<ol class="tfl">${q.items.map((x,i)=>{const p=A[i],ok=p===x.a;
      return `<li class="tfi${mode!=="do"?(ok?" right":" wrong"):""}"><div class="tfs"><b>${"abcd"[i]})</b> ${x.s}</div><div class="tfb" role="group" aria-label="Ý ${"abcd"[i]}"><button data-act="as-tf" data-q="${idx}" data-i="${i}" data-v="1" aria-pressed="${p===true}" ${dis}>Đúng</button><button data-act="as-tf" data-q="${idx}" data-i="${i}" data-v="0" aria-pressed="${p===false}" ${dis}>Sai</button></div>
       ${mode!=="do"?`<p class="tfwhy"><b>${ok?"Chính xác.":"Chưa đúng."}</b> Ý này ${x.a?"Đúng":"Sai"}. ${x.why||""}</p>`:""}</li>`}).join("")}</ol>
      ${mode!=="do"?`<p class="tfres"><b>Đúng ${tfRight(q,A)}/4 ý · ${fmtPt(TF_SCALE[tfRight(q,A)])} điểm</b></p>`:""}</div>`}
  if(q.kind==="short"){const ok=mode!=="do"&&ans!=null&&numMatch(String(ans),q.answers,q.tol);
    return `<div class="asq"><div class="mqq">${q.q}</div>${q.fig||""}<div class="mnrow"><label for="as-in-${idx}">Đáp số</label><span class="mninwrap"><input id="as-in-${idx}" data-asin="${idx}" inputmode="decimal" autocomplete="off" value="${esc(ans==null?"":ans)}" ${dis} placeholder="Ví dụ: 12 · 0,75 · 3/4">${q.unit?`<span class="mnunit">${esc(q.unit)}</span>`:""}</span></div>
      ${mode!=="do"?`<p class="mnfb ${ok?"good":"bad"}"><b>${ok?"Chính xác!":"Chưa đúng."}</b> Đáp số: ${esc(q.answers.map(numShow).join(" hoặc "))}${q.unit?" "+esc(q.unit):""}. ${q.why||""}</p>`:""}</div>`}
  if(q.kind==="essay")return `<div class="asq"><div class="esprob"><span class="estag">Đề bài</span><div>${q.problem}</div>${q.fig||""}</div>
      <label class="esdraft"><span>Bài làm của em (gõ các bước giải)</span><textarea id="as-es-${idx}" data-ases="${idx}" rows="6" spellcheck="false" ${dis}>${esc(ans||"")}</textarea></label></div>`;
  return ""}

/* ---------- LUYỆN TẬP CHƯƠNG: 10 câu, phản hồi ngay, không tính điểm ---------- */
function cpStart(prog,grade,ch){const k=curKid();const bank=chBank(prog,grade,ch).filter(q=>q.kind!=="essay");if(!bank.length)return;
  const weak=bank.filter(q=>mLevel(k.id,q.lid)!=="mastered"),strong=bank.filter(q=>mLevel(k.id,q.lid)==="mastered");
  const pick=shuffle(weak).concat(shuffle(strong)).slice(0,10);
  S.cp={prog,grade,ch,key:chKey(prog,grade,ch),items:shuffle(pick).map(q=>itemOf(q,Math.random)),i:0,ans:{},chk:{},ok:0,fin:false};go("chprac")}
function vChPrac(){const C=S.cp,k=curKid();if(!C||!k)return vHome();const ix=bankIndex(C.prog,C.grade),T=treeOf(C.prog,C.grade),c=treeChapters(T).find(x=>x.ch===C.ch)||{};
  const head=`${header()}<button class="crumb" data-act="as-back">← ${PROGS[C.prog].name} lớp ${C.grade}</button>
   ${C.dang?`<section class="ashead"><small>Luyện theo dạng · ${esc(C.dang.bai)} · không tính điểm</small><h1>Dạng ${C.dang.k}${C.dang.title?". "+esc(C.dang.title):""}</h1></section>`
     :`<section class="ashead"><small>Luyện tập ${c.practical?"nhóm":C.prog==="toan"?"chương":"chủ đề"} · không tính điểm</small><h1>${chLabel(C.prog,C.ch)}. ${esc(c.title||"")}</h1></section>`}`;
  if(C.fin)return head+`<div class="asres"><div class="mqbig">${C.ok}<small>/${C.items.length}</small></div><div><b>${C.ok===C.items.length?"Xuất sắc!":C.ok>=C.items.length*0.7?"Khá lắm!":"Cố lên nhé!"}</b>
     <p>Em trả lời đúng ${C.ok}/${C.items.length} câu.${C.vung?" "+C.vung+" phần lên mức <b>Vững</b>.":""}</p><div class="mqbtns"><button class="btn" data-act="cp-again">↻ Luyện tiếp ${C.dang?DG_N:10} câu</button><button class="btn ghost" data-act="as-back">Về cây chương trình</button></div></div></div>`;
  const it=C.items[C.i],q=ix[it.qid],chk=!!C.chk[C.i],a=C.ans[C.i];
  const canCheck=q&&(q.kind==="tf"?q.items.every((_,j)=>a&&a[j]!=null):q.kind==="short"?a!=null&&String(a).trim()!=="":a!=null);
  return head+`<div class="mq aspanel"><div class="mqtop"><span>Câu ${C.i+1}/${C.items.length}</span><span class="mqbar"><i style="width:${(C.i+(chk?1:0))/C.items.length*100}%"></i></span><span class="lvtag">${LV_NAMES[q&&q.lv]||""}</span></div>
   ${qHTML(q,it,a,C.i,chk?"fb":"do")}
   <div class="mqbtns">${chk?`<button class="btn" data-act="cp-next">${C.i+1<C.items.length?"Câu tiếp →":"Xem kết quả"}</button>`:q&&q.kind!=="mcq"?`<button class="btn" data-act="cp-check" ${canCheck?"":"disabled"}>Kiểm tra</button>`:""}</div></div>`}
function cpCheck(){const C=S.cp;if(!C||C.chk[C.i])return;const ix=bankIndex(C.prog,C.grade),q=ix[C.items[C.i].qid];if(!q)return;
  const a=C.ans[C.i],ok=q.kind==="tf"?tfRight(q,a)===4:itemScore(q,a,1)>0;C.chk[C.i]=true;if(ok){C.ok++;(C.right=C.right||[]).push(q.lid)}chime(ok);render()}
function cpFinish(){const C=S.cp,k=curKid();C.fin=true;if(!k||(S.who&&S.who.preview)){render();return}
  const p=JSON.parse(JSON.stringify(progOf(k.id)));p.done=p.done||{};p.prac=p.prac||{};const o=p.prac[C.key]||{n:0};
  p.prac[C.key]={n:(o.n||0)+1,last:Date.now(),best:Math.max(o.best||0,C.ok)};C.vung=masteryFromMixed(p,C.right||[]);p.last=Date.now();
  S.progress[k.id]=p;saveProg(k.id);render()}

/* ---------- v5: LUYỆN THEO DẠNG — 8 câu có dang = k trong các phần của bài (ưu tiên phần chưa Vững), phản hồi ngay ---------- */
const DG_N=8;
function dgStart(prog,grade,ch,key,k){const kid=curKid(),T=treeOf(prog,grade);if(!kid||!T)return;
  const c=treeChapters(T).find(x=>(ch==null||isNaN(ch)||x.ch===ch)&&x.bais.some(b=>b.key===key)),b=c&&c.bais.find(x=>x.key===key);if(!b)return;
  const pool=dangPool(b,k);if(!pool.length)return;const D=dangList(b).find(d=>d.k===k);
  const weak=pool.filter(q=>mLevel(kid.id,q.lid)!=="mastered"),strong=pool.filter(q=>mLevel(kid.id,q.lid)==="mastered");
  const pick=shuffle(weak).concat(shuffle(strong)).slice(0,DG_N);
  S.cp={prog,grade,ch:c.ch,unit:key,key:chKey(prog,grade,c.ch)+"-"+key+"-d"+k,dang:{k,title:D?D.title:"",bai:stripTags(b.label+" · "+b.title)},
    items:shuffle(pick).map(q=>itemOf(q,Math.random)),i:0,ans:{},chk:{},ok:0,fin:false};go("chprac")}

/* ---------- KIỂM TRA CHƯƠNG: 10 trắc nghiệm + 4 trả lời ngắn + 1 đúng/sai, 30 phút, thang 10, tối đa 3 lần ---------- */
function ctBuild(prog,grade,ch){const bank=chBank(prog,grade,ch),r=Math.random,used=new Set(),items=[];
  [["mcq",CT_CFG.mcq],["short",CT_CFG.short],["tf",CT_CFG.truefalse]].forEach(([kd,n])=>{shuffle(bank.filter(q=>q.kind===kd)).slice(0,n).forEach(q=>{used.add(q.id);items.push(itemOf(q,r))})});
  return items}
const CT_W={mcq:0.5,short:1,tf:1};
function ctOpen(prog,grade,ch){S.ct={prog,grade,ch,key:chKey(prog,grade,ch),started:false};go("chtest")}
function ctAttempts(kid,key){const t=(progOf(kid).tests||{})[key];return t&&t.attempts?t.attempts:[]}
function vChTest(){const C=S.ct,k=curKid();if(!C||!k)return vHome();const ix=bankIndex(C.prog,C.grade),T=treeOf(C.prog,C.grade),c=treeChapters(T).find(x=>x.ch===C.ch)||{};
  const att=ctAttempts(k.id,C.key),left=CT_CFG.maxAttempts-att.length,tr=(progOf(k.id).tests||{})[C.key];
  const head=`${header()}<button class="crumb" data-act="as-back">← ${PROGS[C.prog].name} lớp ${C.grade}</button>
   <section class="ashead"><small>Kiểm tra ${C.prog==="toan"?"chương":"chủ đề"} · ${CT_CFG.minutes} phút · thang 10 · tối đa ${CT_CFG.maxAttempts} lần</small><h1>${chLabel(C.prog,C.ch)}. ${esc(c.title||"")}</h1></section>`;
  if(C.res)return head+`<div class="asres ${C.res.score>=5?"ok":"no"}" id="ctres"><div class="mqbig">${fmtPt(C.res.score)}<small>/10</small></div><div><b>Lần ${att.length} · ${C.res.score>=8?"Giỏi lắm!":C.res.score>=5?"Đạt yêu cầu.":"Chưa đạt, em ôn lại các phần còn yếu nhé."}</b>
     <p>Điểm tốt nhất: <b>${fmtPt(tr?tr.best:C.res.score)}/10</b> · còn ${Math.max(0,left)} lần làm.${C.res.vung?" "+C.res.vung+" phần lên mức Vững.":""}</p></div></div>
     <h3 class="mqh">Xem lại bài làm</h3><ol class="aslist">${C.items.map((it,i)=>`<li>${qHTML(ix[it.qid],it,C.ans[i],i,"review")}</li>`).join("")}</ol>
     <div class="mqbtns"><button class="btn ghost" data-act="as-back">Về cây chương trình</button></div>`;
  if(!C.started)return head+`<div class="asintro"><ul><li>${CT_CFG.mcq} câu trắc nghiệm (0,5 điểm/câu), ${CT_CFG.short} câu trả lời ngắn (1 điểm/câu), ${CT_CFG.truefalse} câu đúng/sai (1 điểm, chấm theo số ý đúng). Thiếu loại câu nào thì điểm quy về thang 10.</li>
     <li>Thời gian ${CT_CFG.minutes} phút, hết giờ bài tự nộp.</li><li>Em đã làm ${att.length}/${CT_CFG.maxAttempts} lần${tr?" · điểm tốt nhất "+fmtPt(tr.best)+"/10":""}.</li></ul>
     ${att.length?`<div class="ptable"><table><thead><tr><th>Lần</th><th>Điểm</th><th>Ngày</th></tr></thead><tbody>${att.map((x,i)=>`<tr><td>${i+1}</td><td class="num">${fmtPt(x.score)}</td><td>${fmtDate(x.at)}</td></tr>`).join("")}</tbody></table></div>`:""}
     ${left>0?`<button class="btn" data-act="ct-start">Bắt đầu lần ${att.length+1}</button>`:`<p class="err" id="ctblock" role="alert">Em đã dùng hết ${CT_CFG.maxAttempts} lần làm bài kiểm tra này. Hãy luyện tập chương để ôn thêm nhé.</p><button class="btn" disabled data-act="ct-start">Bắt đầu</button>`}</div>`;
  return head+`<div class="astimer" role="timer" aria-live="off">Còn lại <b id="astimer">${clockFmt(asLeft())}</b></div>
   <ol class="aslist">${C.items.map((it,i)=>`<li><span class="lvtag">${{mcq:"Trắc nghiệm",short:"Trả lời ngắn",tf:"Đúng/sai"}[it.kind]} · ${fmtPt(CT_W[it.kind])} điểm</span>${qHTML(ix[it.qid],it,C.ans[i],i,"do")}</li>`).join("")}</ol>
   <div class="mqbtns"><button class="btn" data-act="ct-submit">Nộp bài</button></div>`}
function ctSubmit(){const C=S.ct,k=curKid();if(!C||C.res||!C.started)return;const ix=bankIndex(C.prog,C.grade);
  asReadInputs(C);let raw=0,max=0;const items=C.items.map((it,i)=>{const q=ix[it.qid],w=CT_W[it.kind]||0,pts=itemScore(q,C.ans[i],w);raw+=pts;max+=w;return {id:it.qid,ok:pts>=w-1e-9,pts:Math.round(pts*100)/100}});
  const score=max?Math.round(raw/max*1000)/100:0;C.res={score};asStopTimer();
  if(k&&!(S.who&&S.who.preview)){const p=JSON.parse(JSON.stringify(progOf(k.id)));p.done=p.done||{};p.tests=p.tests||{};const o=p.tests[C.key]||{best:0,attempts:[]};
    if(o.attempts.length>=CT_CFG.maxAttempts){render();return}
    o.attempts=o.attempts.concat([{score,at:Date.now(),items}]);o.best=Math.max(o.best||0,score);p.tests[C.key]=o;
    C.res.vung=masteryFromMixed(p,items.filter(x=>x.ok).map(x=>(ix[x.id]||{}).lid).filter(Boolean));p.last=Date.now();S.progress[k.id]=p;saveProg(k.id)}
  chime(score>=5);render();window.scrollTo(0,0)}

/* ---------- ĐỀ GIỮA KỲ / CUỐI KỲ theo examFormat (SPEC §5) ---------- */
const EXF_DEFAULT={minutes:90,parts:[{type:"mcq",title:"Phần I. Trắc nghiệm nhiều lựa chọn",count:12,each:0.25,lv:{nb:6,th:4,vd:2}},{type:"truefalse",title:"Phần II. Trắc nghiệm đúng sai",count:2,each:1,scoring:[0,0.1,0.25,0.5,1]},
  {type:"short",title:"Phần III. Trả lời ngắn",count:4,each:0.5,lv:{th:2,vd:2}},{type:"essay",title:"Phần IV. Tự luận",count:2,total:3,lv:{vd:1,vdc:1}}]};
function examFormat(prog){const F=CUR.examFormat||{};return F[prog]||(F.parts?F:null)||(prog==="toan"?F.toan:null)||EXF_DEFAULT}
function examKey(prog,grade,id){return prog+"-"+grade+"-"+id}
function examDef(prog,grade,id){const G=((CUR[prog]&&CUR[prog].grades)||{})[grade];return G&&(G.exams||[]).find(e=>e.id===id)}
function examScope(prog,grade,id){const E=examDef(prog,grade,id)||{lessons:[]},ov=((((SETTINGS.exams||{})[prog]||{})[grade])||{})[id];
  return {exam:E,lessons:(Array.isArray(ov)?ov:E.lessons||[]).map(String),custom:Array.isArray(ov)}}
function scopeText(ls){const nums=ls.filter(x=>/^\d+$/.test(x)).map(Number).sort((a,b)=>a-b),tt=ls.filter(x=>/^tt\d+$/.test(x)).map(x=>+x.slice(2)).sort((a,b)=>a-b);
  const other=ls.filter(x=>!/^\d+$/.test(x)&&!/^tt\d+$/.test(x)).map(x=>x==="hdtn"?"HĐTN":/^\d+b$/.test(x)?"Bài "+x.slice(0,-1)+" (phần 2)":x);const rs=[];
  nums.forEach(n=>{const l=rs[rs.length-1];if(l&&l[1]===n-1)l[1]=n;else rs.push([n,n])});
  const parts=[];if(rs.length)parts.push("Bài "+rs.map(r=>r[0]===r[1]?r[0]:r[0]+"–"+r[1]).join(", "));parts.push(...other);if(tt.length)parts.push("Toán thực tế (Chủ đề "+tt.join(", ")+")");
  return parts.join(", ")||"Chưa chọn bài"}
/* v5: bài/chủ đề thuộc phạm vi khi khóa của nó, hoặc một số bài SGK của nó, có trong danh sách */
const unitInScope=(b,sc)=>!!b&&(sc.has(b.key)||b.nos.some(n=>sc.has(String(n))));
function examPool(prog,grade,id){const sc=new Set(examScope(prog,grade,id).lessons),T=treeOf(prog,grade);if(!T)return [];const chAll={};
  treeChapters(T).forEach(c=>{(chAll[c.ch]=chAll[c.ch]||[]).push(...c.bais.filter(b=>b.kind!=="hdtn"))});
  const chIn=ch=>(chAll[ch]||[]).length>0&&chAll[ch].every(b=>unitInScope(b,sc));
  return bankFrom(T,(c,no,nc,b)=>nc?chIn(c.ch):!!b&&unitInScope(b,sc))}
function examBuild(prog,grade,id,seed){const F=examFormat(prog),pool=examPool(prog,grade,id),r=rngOf(seed),used=new Set();let approx=false;const parts=[],notes=[];
  (F.parts||[]).forEach(P=>{const kind={mcq:"mcq",truefalse:"tf",short:"short",essay:"essay"}[P.type];if(!kind||!P.count)return;
    const R=pickLv(pool.filter(q=>q.kind===kind),P.lv||null,P.count,r,used);if(R.approx)approx=true;
    const each=P.type==="essay"?(P.total||0)/P.count:(P.each||0);
    if(R.items.length<P.count)notes.push(P.title+": kho chỉ có "+R.items.length+"/"+P.count+" câu phù hợp.");
    if(R.items.length)parts.push({type:P.type,kind,title:P.title||"",each,scoring:P.scoring||TF_SCALE,items:R.items.map(q=>itemOf(q,r))})});
  let n=0;parts.forEach(p=>p.items.forEach(it=>{it.idx=n++;it.max=p.each}));
  const max=parts.reduce((a,p)=>a+p.items.length*p.each,0),fullMax=(F.parts||[]).reduce((a,P)=>a+(P.type==="essay"?(P.total||0):(P.count||0)*(P.each||0)),0);
  return {prog,grade,id,seed,minutes:F.minutes||90,parts,approx,notes,note:F.note||"",max:Math.round(max*100)/100,fullMax:Math.round(fullMax*100)/100}}
/* ---------- v5: ĐỀ ÔN TẬP CHƯƠNG — một phần (lesson) làm như bài kiểm tra: giữ thứ tự câu, thang 10, tự luận giáo viên chấm, in được ----------
   Điểm: de.diem = {"<chỉ số bước>": điểm cả bước} (nhận cả đếm từ 0 lẫn từ 1 — chọn cách khớp nhiều bước có câu hỏi hơn); thiếu thì
   trắc nghiệm 0,5 · trả lời ngắn 1 · đúng/sai 1 · tự luận 2. Tổng luôn quy về 10. id đề = "deot:<lessonId>". */
function deotKey(prog,grade,lid){return prog+"-"+grade+"-deot-"+lid}
const deotTen=(s,score)=>s&&s.max?Math.round(score/s.max*1000)/100:0;
const DEOT_W={mcq:0.5,short:1,tf:1,essay:2};
function deotBuild(prog,grade,lid,seed){const L=lesById(lid),r=rngOf(seed||lid);
  const B={prog,grade,id:"deot:"+lid,seed,deot:true,lid,title:L?stripTags(L.title):"Đề ôn tập chương",minutes:(L&&L.de&&L.de.phut)||(L&&L.min)||30,parts:[],approx:false,notes:[],note:(L&&L.de&&L.de.format)||"",max:0,fullMax:10};
  if(!L){B.notes.push("Đề này không còn trong kho bài.");return B}
  const qs=lesQ(L,null,null,false).filter(q=>q.step!=null),dm=(L.de&&L.de.diem)||{},keys=Object.keys(dm).map(Number);
  const scor=new Set(qs.map(q=>q.step)),off=keys.filter(k=>scor.has(k-1)).length>keys.filter(k=>scor.has(k)).length?1:0;
  const perStep={};qs.forEach(q=>{perStep[q.step]=(perStep[q.step]||0)+1});
  const raw=q=>{const v=dm[q.step+off];return Number.isFinite(v)?v/perStep[q.step]:DEOT_W[q.kind]||0};
  const tot=qs.reduce((a,q)=>a+raw(q),0)||1;
  const TT={mcq:"Phần I. Trắc nghiệm nhiều lựa chọn",tf:"Phần II. Trắc nghiệm đúng sai",short:"Phần III. Trả lời ngắn",essay:"Phần IV. Tự luận"},TY={mcq:"mcq",tf:"truefalse",short:"short",essay:"essay"};
  let n=0;["mcq","tf","short","essay"].forEach(kd=>{const its=qs.filter(q=>q.kind===kd);if(!its.length)return;
    B.parts.push({type:TY[kd],kind:kd,title:TT[kd],each:0,scoring:TF_SCALE,items:its.map(q=>{const it=itemOf(q,r);it.idx=n++;it.max=Math.round(raw(q)/tot*10*100)/100;return it})})});
  const all=B.parts.flatMap(P=>P.items);if(all.length){const d=Math.round((10-all.reduce((x,it)=>x+it.max,0))*100)/100;all[all.length-1].max=Math.round((all[all.length-1].max+d)*100)/100}
  B.parts.forEach(P=>{const m=P.items.map(x=>x.max);P.each=m.every(x=>x===m[0])?m[0]:0;P.sum=Math.round(m.reduce((a,b)=>a+b,0)*100)/100});
  B.max=Math.round(B.parts.reduce((a,P)=>a+P.sum,0)*100)/100;return B}
function buildAny(prog,grade,id,seed){return String(id).startsWith("deot:")?deotBuild(prog,grade,String(id).slice(5),seed):examBuild(prog,grade,id,seed)}
function deotOpen(grade,lid){const L=lesById(lid);if(!L)return;S.ex={prog:"toan",grade,id:"deot:"+lid,key:deotKey("toan",grade,lid),deot:true,lid,title:stripTags(L.title),started:false};go("exam")}
const partPts=P=>P.type==="essay"||!P.each?fmtPt(P.sum!=null?P.sum:P.each*P.items.length)+" điểm":P.items.length+" câu × "+fmtPt(P.each)+" điểm";
function examSubs(uid,key){return Object.values(SUBS).filter(s=>s.kind==="exam"&&s.uid===uid&&s.examKey===key).sort((a,b)=>a.attempt-b.attempt)}
function examSubId(uid,key,att){return "exam__"+uid+"__"+key+"__"+att}
function exOpen(prog,grade,id){S.ex={prog,grade,id,key:examKey(prog,grade,id),started:false};go("exam")}
function examTotal(s){const g=GRADES[s.id];return g?Math.round((s.auto+(g.essayTotal||0))*100)/100:null}
function vExam(){const E=S.ex,k=curKid();if(!E||!k)return vHome();const subs=examSubs(k.id,E.key);
  if(E.deot){const B0=deotBuild(E.prog,E.grade,E.lid,"intro"),pl=lesPlace(lesById(E.lid),"toan",E.grade);
    var D={title:E.title},F={minutes:B0.minutes,note:B0.note,parts:B0.parts.map(P=>({type:P.type,title:P.title,count:P.items.length,each:P.each,total:P.sum}))},sc=null;
    var scLine=`Đề ôn tập chương${pl?" · "+esc(chLabel("toan",pl.c.ch))+". "+esc(pl.c.title):""} · thang 10`}
  else{var D=examDef(E.prog,E.grade,E.id)||{title:E.id},sc=examScope(E.prog,E.grade,E.id),F=examFormat(E.prog),scLine="Phạm vi: "+esc(scopeText(sc.lessons))+(sc.custom?" (thầy cô đã chỉnh)":"")}
  const head=`${header()}<button class="crumb" data-act="as-back">← ${PROGS[E.prog].name} lớp ${E.grade}</button>
   <section class="ashead"><small>${PROGS[E.prog].name} lớp ${E.grade} · ${F.minutes||90} phút</small><h1>${esc(D.title)}</h1><p class="muted">${scLine}</p></section>`;
  if(E.started&&E.B&&!E.done){const B=E.B,ix=bankIndex(E.prog,E.grade);
    return head+`<div class="astimer" role="timer">Còn lại <b id="astimer">${clockFmt(asLeft())}</b> · Lần ${E.attempt}</div>
     ${B.approx?`<p class="note">Ma trận gần đúng: kho chưa đủ câu đúng mức độ, một số câu lấy ở mức gần nhất.</p>`:""}
     ${B.parts.map(P=>`<section class="expart"><h2>${esc(P.title)} <small>(${partPts(P)})</small></h2>
       <ol class="aslist" start="1">${P.items.map(it=>`<li>${qHTML(ix[it.qid],it,E.ans[it.idx],it.idx,"do")}</li>`).join("")}</ol></section>`).join("")}
     ${B.note?`<p class="note">${esc(B.note)}</p>`:""}
     <div class="mqbtns"><button class="btn" data-act="ex-submit">Nộp bài</button>${E.confirm?`<span class="confirm">Nộp bài và kết thúc?<button class="btn small" data-act="ex-submit-yes">Nộp</button><button class="btn ghost small" data-act="ex-submit-no">Làm tiếp</button></span>`:""}</div>`}
  const rows=subs.map(s=>{const tot=examTotal(s),g=GRADES[s.id];return `<tr><td>Lần ${s.attempt}</td><td>${fmtDate(s.at)}</td><td class="num">${fmtPt(s.auto)}/${fmtPt(s.autoMax)}</td><td>${s.essayMax?(g?fmtPt(g.essayTotal||0)+"/"+fmtPt(s.essayMax):`<span class="pill wait">Chờ chấm</span>`):"—"}</td><td class="num"><b>${tot!=null||!s.essayMax?fmtPt(tot!=null?tot:s.auto)+"/"+fmtPt(s.max):"—"}</b></td>
     <td><button class="btn ghost small" data-act="ex-review" data-id="${esc(s.id)}">Xem bài</button> <button class="btn ghost small" data-act="pv-open" data-sub="${esc(s.id)}" data-mode="de">In đề</button></td></tr>${g&&g.comment?`<tr class="excm"><td colspan="6">Nhận xét của thầy cô: ${esc(g.comment)}</td></tr>`:""}`}).join("");
  const rv=E.review&&SUBS[E.review];
  return head+`<div class="asintro"><ul>${(F.parts||[]).map(P=>`<li><b>${esc(P.title||P.type)}</b>: ${P.type==="essay"?P.count+" bài, "+fmtPt(P.total)+" điểm":P.each?P.count+" câu × "+fmtPt(P.each)+" điểm":P.count+" câu, "+fmtPt(P.total)+" điểm"}${P.type==="truefalse"?" (1 ý 0,1 · 2 ý 0,25 · 3 ý 0,5 · 4 ý 1,0)":""}</li>`).join("")}
     ${F.note?`<li>${esc(F.note)}</li>`:""}<li>Mỗi lần làm là một đề riêng. Phần tự luận em gõ bài vào ô; thầy cô chấm trên trang Lớp của tôi.</li></ul>
     <div class="mqbtns"><button class="btn" data-act="ex-start">${subs.length?"Làm lại (lần "+(subs.length+1)+")":"Bắt đầu làm bài"}</button><button class="btn ghost" data-act="pv-open" data-mode="de" data-att="${subs.length+1}">In đề</button></div></div>
   ${subs.length?`<h3 class="mqh">Các lần đã nộp</h3><div class="ptable"><table class="exsubs"><thead><tr><th>Lần</th><th>Nộp lúc</th><th>Trắc nghiệm</th><th>Tự luận</th><th>Tổng</th><th></th></tr></thead><tbody>${rows}</tbody></table></div>`:""}
   ${rv?examReviewHTML(rv):""}`}
function examReviewHTML(s){const B=buildAny(s.prog,s.grade,s.examId,s.seed),ix=bankIndex(s.prog,s.grade),g=GRADES[s.id];
  return `<section class="exrev" id="exrev"><h3 class="mqh">Bài làm lần ${s.attempt}</h3>${B.parts.map(P=>`<section class="expart"><h2>${esc(P.title)}</h2><ol class="aslist">${P.items.map(it=>{const q=ix[it.qid],a=(s.answers||{})[it.idx];
    if(P.type==="essay"){const ei=(s.essay||[]).findIndex(e=>e.idx===it.idx);return `<li>${qHTML(q,it,a,it.idx,"review")}<div class="essol"><span class="estag">Điểm</span><div>${g?fmtPt((g.essayScores||[])[ei]||0)+"/"+fmtPt(it.max):"Chờ chấm"}</div></div>${g&&q?`<details><summary>Lời giải mẫu</summary><div>${q.solution}</div></details>`:""}</li>`}
    return `<li>${qHTML(q,it,a,it.idx,"review")}</li>`}).join("")}</ol></section>`).join("")}</section>`}
function exStart(){const E=S.ex,k=curKid();if(!E||!k)return;const subs=examSubs(k.id,E.key);E.attempt=subs.length+1;E.seed=k.id+"|"+E.key+"|"+E.attempt;
  E.B=buildAny(E.prog,E.grade,E.id,E.seed);E.items=E.B.parts.flatMap(p=>p.items);E.ans={};E.started=true;E.done=false;E.confirm=false;E.review=null;
  S.asT0=Date.now();S.asMin=E.B.minutes;asStartTimer();render();window.scrollTo(0,0)}
function exSubmit(){const E=S.ex,k=curKid();if(!E||!E.started||E.done||!k)return;asReadInputs(E);const ix=bankIndex(E.prog,E.grade);asStopTimer();
  let auto=0,autoMax=0,essayMax=0;const essay=[];
  E.B.parts.forEach(P=>P.items.forEach(it=>{const q=ix[it.qid],a=E.ans[it.idx];
    if(P.type==="essay"){essayMax+=it.max;essay.push({idx:it.idx,qid:it.qid,max:it.max,text:String(a||"").slice(0,4000),problem:q?q.raw:""})}
    else{autoMax+=it.max;auto+=itemScore(q,a,it.max)}}));
  const r2=x=>Math.round(x*100)/100,id=examSubId(k.id,E.key,E.attempt);
  const doc={kind:"exam",uid:k.id,classIds:k.classIds||[],prog:E.prog,grade:E.grade,examId:E.id,examKey:E.key,examTitle:E.deot?E.title:(examDef(E.prog,E.grade,E.id)||{}).title||E.id,deot:E.deot?E.lid:undefined,attempt:E.attempt,seed:E.seed,at:Date.now(),
    answers:E.ans,auto:r2(auto),autoMax:r2(autoMax),essay,essayMax:r2(essayMax),max:r2(autoMax+essayMax),status:essayMax?"pending":"done"};
  E.done=true;E.started=false;
  if(S.who&&S.who.preview){render();return}
  STORE.db.doc("submissions/"+id).set(doc).then(()=>{E.review=id;render()}).catch(e=>{E.err=errText(e);render()});
  const p=JSON.parse(JSON.stringify(progOf(k.id)));p.done=p.done||{};p.exams=p.exams||{};const o=p.exams[E.key]||{attempts:[]};
  o.attempts=o.attempts.concat([{attempt:E.attempt,at:doc.at,auto:doc.auto,autoMax:doc.autoMax,essayMax:doc.essayMax,sid:id}]);p.exams[E.key]=o;p.last=Date.now();S.progress[k.id]=p;saveProg(k.id);
  chime(true);render();window.scrollTo(0,0)}

/* ---------- đồng hồ ---------- */
let AS_T=null;
function asLeft(){return Math.max(0,Math.round((S.asMin||30)*60-(Date.now()-(S.asT0||Date.now()))/1000))}
function asStartTimer(){asStopTimer();AS_T=setInterval(()=>{const el=document.getElementById("astimer");const left=asLeft();if(el)el.textContent=clockFmt(left);
  if(left<=0){asStopTimer();if(S.view==="chtest"&&S.ct&&S.ct.started&&!S.ct.res)ctSubmit();else if(S.view==="exam"&&S.ex&&S.ex.started&&!S.ex.done)exSubmit()}},1000)}
function asStopTimer(){if(AS_T){clearInterval(AS_T);AS_T=null}}
function asReadInputs(C){document.querySelectorAll("[data-asin]").forEach(el=>{const v=el.value.trim();C.ans[+el.dataset.asin]=v===""?undefined:v});
  document.querySelectorAll("[data-ases]").forEach(el=>{C.ans[+el.dataset.ases]=el.value})}

/* ---------- TRANG IN: đề / đáp án (CSS @media print) ---------- */
function pvOpen(o){S.pv=Object.assign({mode:"de"},o);S.pvBack=S.view==="print"?S.pvBack:S.view;go("print")}
function vPrint(){const V=S.pv;if(!V)return vHome();const B=buildAny(V.prog,V.grade,V.id,V.seed),D=B.deot?{title:B.title}:examDef(V.prog,V.grade,V.id)||{title:V.id},ix=bankIndex(V.prog,V.grade);
  const role=myRole(),canKey=role==="teacher"||role==="admin"||(V.sub&&SUBS[V.sub]);const mode=V.mode==="dapan"&&canKey?"dapan":"de";
  const u=V.uid?(USERS[V.uid]||kidById(V.uid)||{}):null,sc=B.deot?{lessons:[]}:examScope(V.prog,V.grade,V.id);
  const L="ABCDEF";
  const qPrint=(q,it,n)=>{if(!q)return `<li>(câu không còn trong kho)</li>`;
    if(q.kind==="mcq")return `<li><div>${q.q}</div>${q.fig||""}<ol class="popts">${it.perm.map((o,j)=>`<li><b>${L[j]}.</b> ${q.opts[o]}</li>`).join("")}</ol></li>`;
    if(q.kind==="tf")return `<li><div>${q.stem}</div>${q.fig||""}<ol class="ptf">${q.items.map((x,j)=>`<li><b>${"abcd"[j]})</b> ${x.s}</li>`).join("")}</ol></li>`;
    if(q.kind==="short")return `<li><div>${q.q}</div>${q.fig||""}<p class="pans">Đáp số: ……………………${q.unit?" "+esc(q.unit):""}</p></li>`;
    return `<li><div>${q.problem}</div>${q.fig||""}</li>`};
  const aPrint=(q,it,P)=>{if(!q)return `<li>—</li>`;
    if(q.kind==="mcq")return `<li><b>${L[it.perm.indexOf(q.a)]}</b></li>`;
    if(q.kind==="tf")return `<li>${q.items.map((x,j)=>"abcd"[j]+") "+(x.a?"Đúng":"Sai")).join(" · ")}</li>`;
    if(q.kind==="short")return `<li><b>${esc(q.answers.map(numShow).join(" hoặc "))}${q.unit?" "+esc(q.unit):""}</b></li>`;
    return `<li><div class="psol"><b>Lời giải (${fmtPt(it.max)} điểm)</b><div>${q.solution}</div>${(q.checklist||[]).length?`<b>Tiêu chí chấm</b><ul>${q.checklist.map(c=>`<li>${c}</li>`).join("")}</ul>`:""}</div></li>`};
  return `${header()}<div class="noprint printbar"><button class="btn ghost" data-act="pv-back">← Quay lại</button><button class="btn" data-act="print">${mode==="dapan"?"In đáp án":"In đề"}</button>
    ${canKey?`<span class="tabs"><button data-act="pv-mode" data-id="de" aria-pressed="${mode==="de"}">Đề</button><button data-act="pv-mode" data-id="dapan" aria-pressed="${mode==="dapan"}">Đáp án</button></span>`:""}
    <small class="muted">Khổ A4 dọc. Mã đề cố định theo hạt giống.</small></div>
  <article class="printdoc" id="printdoc"><header class="phd"><div><b>${esc(centerName())}</b><small>${PROGS[V.prog].name} lớp ${V.grade} · sách Kết nối tri thức</small></div>
    <div class="pti"><h1>${esc(D.title).toUpperCase()}${mode==="dapan"?" — ĐÁP ÁN":""}</h1><p>Môn ${PROGS[V.prog].name} lớp ${V.grade} · Thời gian: ${B.minutes} phút · Tổng ${fmtPt(B.max)} điểm${B.fullMax&&B.max<B.fullMax?" (đề chuẩn "+fmtPt(B.fullMax)+")":""}</p><small>Mã đề ${String(seedFn(V.seed)%9000+1000)} · ${B.deot?"Đề ôn tập chương · thang 10":esc(scopeText(sc.lessons))}</small></div></header>
   ${mode==="de"?`<p class="pname">Họ và tên: ${u?esc(u.name||""):"……………………………………"} &nbsp; Lớp: ……………</p>`:""}
   ${B.approx?`<p class="pnote">Ma trận gần đúng: kho chưa đủ câu đúng mức độ nên một số câu lấy ở mức gần nhất.</p>`:""}
   ${B.notes.map(n=>`<p class="pnote">${esc(n)}</p>`).join("")}
   ${B.parts.map(P=>`<section class="ppart"><h2>${esc(P.title)} <small>(${partPts(P)})</small></h2>
     ${P.type==="truefalse"&&mode==="de"?`<p class="pnote">Mỗi ý a), b), c), d) học sinh chọn Đúng hoặc Sai. Đúng 1 ý 0,1 · 2 ý 0,25 · 3 ý 0,5 · 4 ý 1,0 điểm.</p>`:""}
     <ol class="${mode==="dapan"&&P.type!=="essay"?"pkey":"pqs"}">${P.items.map((it,n)=>mode==="de"?qPrint(ix[it.qid],it,n):aPrint(ix[it.qid],it,P)).join("")}</ol></section>`).join("")}
   ${B.note?`<p class="pnote"><b>Ghi chú:</b> ${esc(B.note)}</p>`:""}<p class="pend">— Hết —</p></article>`}

/* ---------- đăng ký trang ---------- */
Object.assign(V3_VIEWS,{chprac:vChPrac,chtest:vChTest,exam:vExam,print:vPrint,track:vTrack,cert:vCert});

/* ---------- sự kiện v3 (học sinh) ---------- */
function asBack(){asStopTimer();const C=S.view==="chprac"?S.cp:S.view==="chtest"?S.ct:S.ex;S.prog=C?C.prog:S.prog;go("home")}
document.addEventListener("click",e=>{const b=e.target.closest("[data-act]");if(!b||b.tagName==="SELECT")return;const a=b.dataset.act,id=b.dataset.id;
  if(!/^(cp-|ct-|ex-|exam-|as-|pv-|trk|pj-|cert-|dg-|deot-|print$)/.test(a))return;const k=curKid();
  if(a==="cp-open"||a==="ct-open"){if(!k)return;const prog=S.prog,g=progGrade(prog,k);if(a==="cp-open")cpStart(prog,g,+id);else ctOpen(prog,g,+id)}
  else if(a==="cp-again"){const C=S.cp;if(C&&C.dang)dgStart(C.prog,C.grade,C.ch,C.unit,C.dang.k);else if(C)cpStart(C.prog,C.grade,C.ch)}
  else if(a==="dg-prac"){if(!k)return;const prog=S.prog==="tin"?"tin":"toan",g=progGrade(prog,k);dgStart(prog,g,b.dataset.ch===""?null:+b.dataset.ch,b.dataset.key,+b.dataset.k)}
  else if(a==="deot-open"){if(!k)return;deotOpen(+b.dataset.grade||progGrade("toan",k),id)}
  else if(a==="cp-check"){asReadInputs(S.cp);cpCheck()}
  else if(a==="cp-next"){const C=S.cp;if(!C)return;if(C.i+1<C.items.length){C.i++;render()}else cpFinish()}
  else if(a==="as-mcq"){const C=S.view==="chprac"?S.cp:S.view==="chtest"?S.ct:S.ex;if(!C)return;if(S.view==="chprac"&&C.chk[C.i])return;asReadInputs(C);C.ans[+b.dataset.q]=+b.dataset.o;
    if(S.view==="chprac"){cpCheck();return}render()}
  else if(a==="as-tf"){const C=S.view==="chprac"?S.cp:S.view==="chtest"?S.ct:S.ex;if(!C)return;if(S.view==="chprac"&&C.chk[C.i])return;asReadInputs(C);const q=+b.dataset.q;C.ans[q]=Object.assign({},C.ans[q]);C.ans[q][+b.dataset.i]=b.dataset.v==="1";render()}
  else if(a==="as-back"){asBack()}
  else if(a==="ct-start"){const C=S.ct;if(!C||!k)return;if(ctAttempts(k.id,C.key).length>=CT_CFG.maxAttempts){render();return}C.items=ctBuild(C.prog,C.grade,C.ch);C.ans={};C.started=true;C.res=null;S.asT0=Date.now();S.asMin=CT_CFG.minutes;asStartTimer();render();window.scrollTo(0,0)}
  else if(a==="ct-submit"){ctSubmit()}
  else if(a==="exam-open"){const prog=b.dataset.prog||S.prog;exOpen(prog,+b.dataset.grade,id)}
  else if(a==="ex-start"){exStart()}
  else if(a==="ex-submit"){asReadInputs(S.ex);S.ex.confirm=true;render()}
  else if(a==="ex-submit-no"){asReadInputs(S.ex);S.ex.confirm=false;render()}
  else if(a==="ex-submit-yes"){exSubmit()}
  else if(a==="ex-review"){S.ex.review=id;render();setTimeout(()=>{const el=document.getElementById("exrev");el&&el.scrollIntoView({block:"start"})},0)}
  else if(a==="pv-open"){const E=S.ex;if(b.dataset.sub){const s=SUBS[b.dataset.sub];if(s)pvOpen({prog:s.prog,grade:s.grade,id:s.examId,seed:s.seed,uid:s.uid,sub:s.id,mode:b.dataset.mode||"de"});return}
    if(E&&k){const att=+b.dataset.att||1;pvOpen({prog:E.prog,grade:E.grade,id:E.id,seed:k.id+"|"+E.key+"|"+att,uid:k.id,mode:"de"});return}
    if(b.dataset.prog){pvOpen({prog:b.dataset.prog,grade:+b.dataset.grade,id,seed:b.dataset.seed,mode:b.dataset.mode||"de"})}}
  else if(a==="pv-mode"){S.pv.mode=id;render()}
  else if(a==="pv-back"){go(S.pvBack&&S.pvBack!=="print"?S.pvBack:(S.who&&S.who.parent?"parent":"home"))}
  else if(a==="print"){try{window.print()}catch(x){}}
  else if(a==="trk"){S.trk=id;S.prog="tracks";go("track")}
  else if(a==="trk-filter"){S.trkAll=id==="all";render()}
  else if(a==="pj-submit"){pjSubmit(id,+b.dataset.lv)}
  else if(a==="cert-open"){S.cert={track:id,level:+b.dataset.lv,uid:(b.dataset.uid||(k&&k.id))};S.certBack=S.view;go("cert")}
});
document.addEventListener("input",e=>{const t=e.target;if(!t.dataset)return;
  const C=S.view==="chprac"?S.cp:S.view==="chtest"?S.ct:S.view==="exam"?S.ex:null;
  if(C&&t.dataset.asin!=null){C.ans[+t.dataset.asin]=t.value.trim()===""?undefined:t.value.trim();if(S.view==="chprac"){const bt=document.querySelector('[data-act="cp-check"]');if(bt)bt.disabled=!t.value.trim()}}
  else if(C&&t.dataset.ases!=null){C.ans[+t.dataset.ases]=t.value}
  else if(t.dataset.pj){S.pj=S.pj||{};const key=t.dataset.pj+t.dataset.lv;S.pj[key]=S.pj[key]||{};S.pj[key][t.dataset.f]=t.value}});
document.addEventListener("keydown",e=>{const t=e.target;if(t&&t.dataset&&t.dataset.asin!=null&&e.key==="Enter"&&S.view==="chprac"){e.preventDefault();asReadInputs(S.cp);if(S.cp.ans[S.cp.i]!=null)cpCheck()}});
