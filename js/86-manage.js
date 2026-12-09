/* ===================== v3: GIÁO VIÊN · PHỤ HUYNH · QUẢN TRỊ (SPEC §4, §7, §8) ===================== */
/* Giáo viên: lưới học sinh × chương (ô = mức trung bình), chi tiết phần + câu sai, cột kiểm tra/đề, chấm tự luận đề kỳ + dự án,
   giao bài mở rộng (phần, bài, luyện tập/kiểm tra chương, đề, buổi khóa), xuất CSV (UTF-8 BOM), in đề cho lớp, chỉnh phạm vi đề.
   Phụ huynh: "Tuần này của con" (in được). Quản trị: lớp có grade/programs/tracks; phạm vi đề (settings/exams). */

/* ---------- bài được giao (học sinh) ---------- */
function asgItemDone(k,a,it){const p=progOf(k.id),since=a.createdAt||0;
  if(it.type==="chprac"){const r=(p.prac||{})[chKey(it.prog,it.grade,it.ch)];return !!(r&&r.last>=since)}
  if(it.type==="chtest"){const t=(p.tests||{})[chKey(it.prog,it.grade,it.ch)];return !!(t&&(t.attempts||[]).some(x=>x.at>=since))}
  if(it.type==="exam")return Object.values(SUBS).some(s=>s.kind==="exam"&&s.uid===k.id&&s.examKey===examKey(it.prog,it.grade,it.examId)&&s.at>=since);
  if(it.type==="deot")return Object.values(SUBS).some(s=>s.kind==="exam"&&s.uid===k.id&&s.deot===it.lid&&s.at>=since); /* v6 */
  if(it.type==="dang"){const r=(p.prac||{})[chKey(it.prog,it.grade,it.ch)+"-"+it.key+"-d"+it.k];return !!(r&&r.last>=since)}
  if(it.type==="session"){const t=trackById(it.track),lv=t&&(t.levels||[]).find(l=>+l.level===+it.level),s=lv&&lv.sessions.find(x=>+x.no===+it.session);
    const ls=s?sessionLessons(t,lv,s):[];return ls.length>0&&ls.every(L=>isDone(k.id,L.id))}
  return false}
function asgItemProg(it){return it.type==="session"?"tracks":it.prog}
function lesProgKey(L){return L.subj==="math"?"toan":L.subj==="tin"?"tin":LESSONS_IN_TRACKS().has(L.id)?"tracks":"skills"}
let _LIT=null,_LITs="";function LESSONS_IN_TRACKS(){const st=treeStamp();if(_LIT&&_LITs===st)return _LIT;_LIT=new Set();(CUR.tracks||[]).forEach(t=>(t.levels||[]).forEach(lv=>lv.sessions.forEach(s=>(s.lessonIds||[]).forEach(id=>_LIT.add(id)))));_LITs=st;return _LIT}
function assignmentsFor(k){const cls=new Set(k&&k.classIds||[]);Object.values(CLASSES).forEach(c=>{if((c.studentIds||[]).includes(k.id))cls.add(c.id)});
  return Object.values(ASSIGNMENTS).filter(a=>cls.has(a.classId)&&!(a.uids&&a.uids.length&&!a.uids.includes(k.id))).sort((a,b)=>(a.due||"9").localeCompare(b.due||"9")||(b.createdAt||0)-(a.createdAt||0))}
function asgEntries(k,prog){const out=[];assignmentsFor(k).forEach(a=>{
  (a.lessonIds||[]).forEach(id=>{const L=lesById(id);if(!L)return;const pk=lesProgKey(L);
    if(prog!=="all"&&!(pk===prog||(prog==="skills"&&pk==="tracks")||(prog==="tracks"&&pk==="tracks")))return;out.push({a,L,done:isDone(k.id,id)})});
  (a.items||[]).forEach((it,i)=>{if(prog!=="all"&&asgItemProg(it)!==prog)return;out.push({a,it,i,done:asgItemDone(k,a,it)})})});return out}
function assignedHTML(k,prog){if(!k||!S.who||S.who.preview||isAdult(k))return "";const items=asgEntries(k,prog||"all");
  if(!items.length)return "";const left=items.filter(x=>!x.done).length,today=new Date().toISOString().slice(0,10);
  const TY={chprac:"Luyện tập chương",chtest:"Kiểm tra chương",exam:"Đề kỳ",session:"Buổi khóa kỹ năng",deot:"Đề ôn tập chương",dang:"Luyện theo dạng"};
  return `<section class="asg" id="assigned"><div class="asgh"><div><small>Bài được giao</small><h2>${left?left+" bài cần làm":"Đã xong hết bài được giao"}</h2></div><span class="asgn">${items.length-left}/${items.length}</span></div>
   <div class="asglist">${items.map(x=>{const over=x.a.due&&!x.done&&x.a.due<today,meta=(x.a.due?" · hạn "+fmtDay(x.a.due)+(over?" (quá hạn)":""):"")+(x.a.note?" · "+esc(x.a.note):"");
     if(x.L)return `<button class="asgi${x.done?" done":""}${over?" over":""}" data-act="open" data-id="${esc(x.L.id)}" data-from="${progOfLesson(x.L)||""}"><span class="adot">${x.done?"✓":""}</span><span class="asgt"><b>${lesTitle(x.L,k)}</b><small>${subjById(x.L.subj)?subjById(x.L.subj).name:""}${meta}</small></span></button>`;
     return `<button class="asgi${x.done?" done":""}${over?" over":""}" data-act="asg-item" data-id="${esc(x.a.id)}" data-i="${x.i}"><span class="adot">${x.done?"✓":""}</span><span class="asgt"><b>${esc(x.it.title||"")}</b><small>${TY[x.it.type]||""}${meta}</small></span></button>`}).join("")}</div></section>`}
function asgGo(aid,i){const a=ASSIGNMENTS[aid],it=a&&(a.items||[])[i];if(!it)return;
  if(it.type==="chprac"){S.prog=it.prog;cpStart(it.prog,it.grade,it.ch)}
  else if(it.type==="chtest"){S.prog=it.prog;ctOpen(it.prog,it.grade,it.ch)}
  else if(it.type==="exam"){S.prog=it.prog;exOpen(it.prog,it.grade,it.examId)}
  else if(it.type==="deot"){S.prog="toan";deotOpen(it.grade,it.lid)}
  else if(it.type==="dang"){S.prog=it.prog;dgStart(it.prog,it.grade,it.ch,it.key,it.k)}
  else if(it.type==="session"){S.trk=it.track;S.prog="tracks";go("track");setTimeout(()=>{const el=document.getElementById("s-"+it.level+"-"+it.session);el&&el.scrollIntoView({block:"start"})},0)}}

/* ---------- GIÁO VIÊN: lưới học sinh × chương ---------- */
const TCG=()=>{const st=TC();st.grid=st.grid||{prog:null,grade:null,cell:null};return st.grid};
function classProgs(c){const ok=uiProgs(),p=(c&&c.programs||[]).filter(x=>PROGS[x]&&ok.includes(x));return p.length?p:ok}
function gridCfg(c){const G=TCG();const prog=PROGS[G.prog]?G.prog:classProgs(c)[0];const gs=progGrades(prog);let g=+G.grade||+c.grade||gs[0];if(!gs.includes(g))g=gs[0];return {prog,grade:g}}
function examCell(k,prog,grade,e){const s=examSubs(k.id,examKey(prog,grade,e.id)).slice(-1)[0];if(!s)return {t:"—",v:""};const tot=examTotal(s);
  if(s.essayMax&&tot==null)return {t:`<span class="pill wait">Chờ chấm</span>`,v:"Chờ chấm",auto:s.auto};return {t:`<b>${fmtPt(tot!=null?tot:s.auto)}</b><small>/${fmtPt(s.max)}</small>`,v:fmtPt(tot!=null?tot:s.auto)}}
function vGrid(c,kids){const {prog,grade}=gridCfg(c),T=treeOf(prog,grade),chs=[],seen=new Set();treeChapters(T).forEach(x=>{if(!seen.has(x.ch)){seen.add(x.ch);chs.push(x)}});
  const exams=T?T.exams:[],G=TCG(),cell=G.cell;
  const head=`<tr><th>Học sinh</th>${chs.map(x=>`<th title="${esc(x.title)}">${chShort(prog,x)}</th>`).join("")}${exams.map(e=>`<th>${esc(e.id.toUpperCase())}</th>`).join("")}</tr>`;
  const rows=kids.map(k=>`<tr><th scope="row">${esc(k.name)}</th>${chs.map(x=>{const parts=chParts(T,x.ch),m=mAvg(k.id,parts),lv=MLV[Math.round(m*4)].id,t=(progOf(k.id).tests||{})[chKey(prog,grade,x.ch)];
      const on=cell&&cell.u===k.id&&cell.ch===x.ch;
      return `<td><button class="gcell m-${lv}${on?" on":""}" data-act="tg-cell" data-u="${esc(k.id)}" data-ch="${x.ch}" aria-label="${esc(k.name)}, ${chLabel(prog,x.ch)}: ${Math.round(m*100)}%"><b>${Math.round(m*100)}%</b>${t&&t.attempts&&t.attempts.length?`<small>KT ${fmtPt(t.best)}</small>`:""}</button></td>`}).join("")}
    ${exams.map(e=>`<td class="num gex">${examCell(k,prog,grade,e).t}</td>`).join("")}</tr>`).join("");
  return `<div class="sec-h" style="margin-top:22px"><h2>Bảng thành thạo</h2><p>Ô = mức thành thạo trung bình của chương (KT = điểm kiểm tra chương tốt nhất). Bấm ô để xem từng phần và câu sai.</p></div>
  <div class="sfrow gridctl"><label class="sf"><span>Chương trình</span><select data-act="tg-prog">${uiProgs().map(p=>`<option value="${p}" ${p===prog?"selected":""}>${PROGS[p].name}</option>`).join("")}</select></label>
   <label class="sf"><span>Lớp</span><select data-act="tg-grade">${progGrades(prog).map(g=>`<option value="${g}" ${g===grade?"selected":""}>Lớp ${g}</option>`).join("")}</select></label>
   <div class="sf"><span>&nbsp;</span><button class="btn ghost" data-act="tg-csv">Xuất CSV</button></div></div>
  ${mLegend()}
  <div class="gridwrap"><table class="tgrid" id="tgrid"><thead>${head}</thead><tbody>${rows||`<tr><td class="muted">Lớp chưa có học sinh.</td></tr>`}</tbody></table></div>
  ${cell?gridDetail(prog,grade,T,cell):""}`}
function gridDetail(prog,grade,T,cell){const k=kidById(cell.u);if(!k)return "";const c=treeChapters(T).find(x=>x.ch===cell.ch)||{},p=progOf(k.id),ix=bankIndex(prog,grade);
  const parts=chParts(T,cell.ch),t=(p.tests||{})[chKey(prog,grade,cell.ch)];
  const wrongT=[];if(t)(t.attempts||[]).forEach((a,ai)=>(a.items||[]).forEach(x=>{if(!x.ok){const q=ix[x.id];if(q)wrongT.push({ai,q})}}));
  return `<div class="stbox gdet" id="gdet"><div class="sthead"><h2>${esc(k.name)} · ${chLabel(prog,cell.ch)}. ${esc(c.title||"")}</h2><button class="btn ghost small" data-act="tg-cell-close">Đóng</button></div>
   <ul class="gparts">${parts.map(x=>{const m=(p.mastery||{})[x.L.id];return `<li>${msq(k.id,x.L.id)}<span><b>${stripTags(lesTitle(x.L,k))}</b><small>${mName(mLevel(k.id,x.L.id))}${m?" · tốt nhất "+Math.round(m.best*100)+"%":""}${(p.done||{})[x.L.id]?" · xong "+fmtDay(p.done[x.L.id]):""}</small>
     ${m&&m.wrong&&m.wrong.length?`<ul class="gwrong">${m.wrong.map(w0=>{const w=wrongText(x.L,w0);return `<li>${x.L.tex?texInline(w):esc(w)}</li>`}).join("")}</ul>`:""}</span></li>`}).join("")}</ul>
   ${t?`<h3>Kiểm tra chương: ${t.attempts.map((a,i)=>"lần "+(i+1)+" "+fmtPt(a.score)).join(" · ")}</h3>${wrongT.length?`<ul class="gwrong">${wrongT.slice(0,12).map(w=>`<li>Lần ${w.ai+1}: ${w.q.q||w.q.stem||esc(w.q.raw||"")}</li>`).join("")}</ul>`:`<p class="muted">Không có câu sai.</p>`}`:`<p class="muted">Chưa làm kiểm tra chương.</p>`}</div>`}
/* CSV (UTF-8 BOM, dấu phẩy, mỗi ô trong ngoặc kép) */
function tcCSV(c,kids){const {prog,grade}=gridCfg(c),T=treeOf(prog,grade),chs=[],seen=new Set();treeChapters(T).forEach(x=>{if(!seen.has(x.ch)){seen.add(x.ch);chs.push(x)}});
  const q=v=>'"'+String(v==null?"":v).replace(/"/g,'""')+'"',exams=T?T.exams:[];
  const head=["Mã","Họ tên","Phần đã xong","Sao"].concat(chs.map(x=>chLabel(prog,x.ch)+" thành thạo %"),chs.map(x=>chLabel(prog,x.ch)+" kiểm tra"),exams.map(e=>e.title));
  const seq=treeSeq(prog,grade);
  const rows=kids.map(k=>{const p=progOf(k.id);return [k.code||k.id,k.name,seq.filter(l=>isDone(k.id,l.id)).length,starsOf(k.id)]
    .concat(chs.map(x=>Math.round(mAvg(k.id,chParts(T,x.ch))*100)),chs.map(x=>{const t=(p.tests||{})[chKey(prog,grade,x.ch)];return t&&t.attempts&&t.attempts.length?fmtPt(t.best):""}),exams.map(e=>examCell(k,prog,grade,e).v))});
  return "﻿"+[head].concat(rows).map(r=>r.map(q).join(",")).join("\r\n")+"\r\n"}
function tcDownloadCSV(){const c=tcClass();if(!c)return;const {prog,grade}=gridCfg(c),txt=tcCSV(c,classStudents(c));
  try{const blob=new Blob([txt],{type:"text/csv;charset=utf-8"}),a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=(c.id||"lop")+"-"+prog+grade+"-"+new Date().toISOString().slice(0,10)+".csv";document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500)}catch(e){}
  window.__lastCSV=txt}

/* ---------- GIÁO VIÊN: chấm tự luận đề kỳ + dự án ---------- */
function classSubs(c){const ids=new Set(classStudents(c).map(k=>k.id));return Object.values(SUBS).filter(s=>ids.has(s.uid)).sort((a,b)=>(a.at||0)-(b.at||0))}
function vGrading(c){const subs=classSubs(c),pend=subs.filter(s=>(s.kind==="exam"&&s.essayMax&&!GRADES[s.id])||(s.kind==="project"&&(!GRADES[s.id]||(GRADES[s.id].at||0)<s.at))),
  done=subs.filter(s=>GRADES[s.id]&&!pend.includes(s));const open=TC().gopen;
  return `<div class="sec-h" style="margin-top:22px"><h2>Chấm bài (${pend.length} chờ chấm)</h2><p>Tự luận đề kỳ: nhập điểm từng bài + nhận xét. Dự án cuối level: chấm rubric 4 tiêu chí × 4 mức (đạt từ ${PASS_PROJ}/16 → học sinh in được chứng nhận).</p></div>
  ${pend.length?pend.map(s=>gradeCard(s)).join(""):`<p class="muted">Không có bài chờ chấm.</p>`}
  ${done.length?`<details class="stbox" ${open?"open":""}><summary>Đã chấm (${done.length})</summary>${done.map(s=>gradeCard(s,true)).join("")}</details>`:""}`}
function gradeCard(s,graded){const k=kidById(s.uid)||{name:s.uid},g=GRADES[s.id]||{},sid=esc(s.id);
  if(s.kind==="exam"){const ix=bankIndex(s.prog,s.grade);
    return `<div class="stbox grc" id="gr-${sid}"><div class="sthead"><h2>${esc(k.name)} · ${esc(s.examTitle||s.examId)} · ${PROGS[s.prog]?PROGS[s.prog].name:""} ${s.grade} · lần ${s.attempt}</h2><small class="muted">Nộp ${fmtDate(s.at)} · trắc nghiệm ${fmtPt(s.auto)}/${fmtPt(s.autoMax)}</small></div>
     ${(s.essay||[]).map((e,i)=>{const q=ix[e.qid];return `<div class="grq"><div class="esprob"><span class="estag">Bài ${i+1} · ${fmtPt(e.max)} điểm</span><div>${q?q.problem:esc(e.problem||"")}</div></div>
       <div class="grans"><small>Bài làm của học sinh</small><pre>${esc(e.text||"(để trống)")}</pre></div>
       ${q?`<details><summary>Hướng dẫn chấm</summary><div class="essol"><div>${q.solution}</div>${(q.checklist||[]).length?`<ul>${q.checklist.map(x=>`<li>${x}</li>`).join("")}</ul>`:""}</div></details>`:""}
       <label class="sf grpt"><span>Điểm bài ${i+1} (0–${fmtPt(e.max)})</span><input type="number" id="gr-${sid}-${i}" min="0" max="${e.max}" step="0.25" value="${g.essayScores?g.essayScores[i]:""}"></label></div>`}).join("")}
     <label class="sf"><span>Nhận xét</span><textarea id="gr-${sid}-c" rows="2" maxlength="600">${esc(g.comment||"")}</textarea></label>
     <div class="stactions"><button class="btn" data-act="gr-save" data-id="${sid}">${graded?"Lưu lại":"Lưu điểm"}</button>${graded?`<span class="muted small">Tổng: ${fmtPt(examTotal(s))}/${fmtPt(s.max)}</span>`:""}</div></div>`}
  const t=trackById(s.track),lv=t&&(t.levels||[]).find(x=>+x.level===+s.level),pj=(lv&&lv.project)||{};
  return `<div class="stbox grc" id="gr-${sid}"><div class="sthead"><h2>${esc(k.name)} · Dự án ${esc(s.title||pj.title||"")} · ${esc(s.trackTitle||s.track)} level ${s.level}</h2><small class="muted">Nộp ${fmtDate(s.at)}</small></div>
   <div class="grans"><small>Mô tả của học sinh</small><pre>${esc(s.desc||"")}</pre>${s.link?`<p><a href="${esc(s.link)}" target="_blank" rel="noopener noreferrer">${esc(s.link)} ↗</a></p>`:""}</div>
   <div class="rubg">${(pj.rubric||[0,1,2,3].map(i=>({name:"Tiêu chí "+(i+1)}))).map((r,i)=>`<label class="sf"><span>${esc(r.name)}</span><select id="pg-${sid}-${i}">${[1,2,3,4].map(v=>`<option value="${v}" ${(g.rubric||[])[i]===v?"selected":""}>${v} · ${RUBRIC_LV[v-1]}</option>`).join("")}</select></label>`).join("")}</div>
   <label class="sf"><span>Nhận xét</span><textarea id="gr-${sid}-c" rows="2" maxlength="600">${esc(g.comment||"")}</textarea></label>
   <div class="stactions"><button class="btn" data-act="pg-save" data-id="${sid}">${graded?"Lưu lại":"Chấm dự án"}</button>${g.total!=null?`<span class="muted small">${g.total}/16 · ${g.total>=PASS_PROJ?"Đạt":"Chưa đạt"}</span>`:""}</div></div>`}
function grSave(sid,proj){const s=SUBS[sid],st=TC(),me=meUser();if(!s)return;const r2=x=>Math.round(x*100)/100;let doc;
  if(proj){const rub=[0,1,2,3].map(i=>{const el=document.getElementById("pg-"+sid+"-"+i);return el?+el.value:1});doc={kind:"project",uid:s.uid,sub:sid,rubric:rub,total:rub.reduce((a,b)=>a+b,0)}}
  else{const sc=(s.essay||[]).map((e,i)=>{const el=document.getElementById("gr-"+sid+"-"+i);let v=el?parseFloat(String(el.value).replace(",",".")):NaN;if(!Number.isFinite(v))v=0;return r2(Math.max(0,Math.min(e.max,v)))});
    doc={kind:"exam",uid:s.uid,sub:sid,essayScores:sc,essayTotal:r2(sc.reduce((a,b)=>a+b,0))}}
  const cm=document.getElementById("gr-"+sid+"-c");Object.assign(doc,{comment:String(cm?cm.value:"").trim().slice(0,600),by:me?me.id:null,byName:me?me.name:"",at:Date.now()});
  sdb().doc("grades/"+sid).set(doc).then(()=>setMsg(st,"Đã lưu điểm cho "+((kidById(s.uid)||{}).name||s.uid)+".","ok")).catch(e=>setMsg(st,errText(e),"bad"))}

/* ---------- đề kỳ: in cho lớp + phạm vi đề ---------- */
function vClassExams(c){const {prog,grade}=gridCfg(c),T=treeOf(prog,grade);if(!T)return "";
  return `<div class="sec-h" style="margin-top:22px"><h2>Đề kiểm tra ${PROGS[prog].name} lớp ${grade}</h2><p>Mỗi học sinh làm trên trang có đề riêng. Bản in cho cả lớp dùng một mã đề cố định.</p></div>
  <div class="exbl">${T.exams.map(e=>{const sc=examScope(prog,grade,e.id),seed=c.id+"|"+examKey(prog,grade,e.id)+"|1";
    return `<div class="exb"><b>${esc(e.title)}</b><small>${esc(scopeText(sc.lessons))}${sc.custom?" · đã chỉnh":""}</small>
     <span class="stbtns"><button class="btn ghost small" data-act="pv-open" data-prog="${prog}" data-grade="${grade}" data-id="${esc(e.id)}" data-seed="${esc(seed)}" data-mode="de">In đề</button><button class="btn ghost small" data-act="pv-open" data-prog="${prog}" data-grade="${grade}" data-id="${esc(e.id)}" data-seed="${esc(seed)}" data-mode="dapan">In đáp án</button>
     <button class="btn ghost small" data-act="sc-open" data-prog="${prog}" data-grade="${grade}" data-id="${esc(e.id)}">Phạm vi</button></span></div>`}).join("")}</div>
  ${S.scope&&S.scope.from==="teacher"?scopeEditor():""}`}
function scopeEditor(){const Z=S.scope,T=treeOf(Z.prog,Z.grade),E=examDef(Z.prog,Z.grade,Z.id);if(!T||!E)return "";const sel=new Set(Z.sel);
  return `<div class="stbox scoped" id="scoped"><div class="sthead"><h2>Phạm vi ${esc(E.title)} · ${PROGS[Z.prog].name} lớp ${Z.grade}</h2><button class="btn ghost small" data-act="sc-close">Đóng</button></div>
   <p class="muted small">Mặc định: ${esc(scopeText(E.lessons.map(String)))}${E.scope?" — "+esc(E.scope):""}. Bài “Luyện tập nâng cao” của chương được tính khi chọn đủ mọi bài của chương.</p>
   ${T.terms.map(t=>`<h3>${esc(t.title)}</h3>${t.chapters.map(c=>`<fieldset class="scch"><legend>${esc(c.label||chLabel(Z.prog,c.ch))}. ${esc(c.title)}</legend>${c.bais.map(b=>`<label class="asgopt"><input type="checkbox" data-scb="${esc(b.key)}" data-nos="${esc(b.key===String(b.no)||!Number.isInteger(b.no)?b.nos.join(","):"")}" ${unitInScope(b,sel)?"checked":""}> <span>${esc(b.label)}. ${esc(b.title)}${b.sgk?` <small class="muted">(${esc(b.sgk)})</small>`:""}</span></label>`).join("")}</fieldset>`).join("")}`).join("")}
   <div class="stactions"><button class="btn" data-act="sc-save">Lưu phạm vi</button><button class="btn ghost" data-act="sc-reset">Về mặc định</button>${Z.msg?`<span class="stmsg ${Z.msgKind||""}" role="status">${esc(Z.msg)}</span>`:""}</div></div>`}
function scopeSave(reset){const Z=S.scope;if(!Z)return;const cur=JSON.parse(JSON.stringify(SETTINGS.exams||{}));cur[Z.prog]=cur[Z.prog]||{};cur[Z.prog][Z.grade]=cur[Z.prog][Z.grade]||{};
  if(reset)delete cur[Z.prog][Z.grade][Z.id];else{const out=[];[...document.querySelectorAll("[data-scb]")].filter(x=>x.checked).forEach(x=>{[x.dataset.scb].concat((x.dataset.nos||"").split(",").filter(Boolean)).forEach(v=>{if(!out.includes(v))out.push(v)})});cur[Z.prog][Z.grade][Z.id]=out}
  cur.updatedAt=Date.now();sdb().doc("settings/exams").set(cur).then(()=>{Z.msg=reset?"Đã trả về phạm vi mặc định.":"Đã lưu phạm vi đề.";Z.msgKind="ok";Z.sel=examScope(Z.prog,Z.grade,Z.id).lessons;render()})
    .catch(e=>{Z.msg=errText(e);Z.msgKind="bad";render()})}
function vAdminExams(){const Z=S.scope&&S.scope.from==="admin"?S.scope:null;
  return `<section class="greet"><div><h1>Đề kiểm tra</h1><p>Phạm vi đề giữa kỳ / cuối kỳ theo từng lớp. Lưu vào cài đặt <code>settings/exams</code>; mặc định lấy từ khung chương trình.</p></div></section>
  ${uiProgs().map(prog=>`<div class="stbox"><h2>${PROGS[prog].name}</h2>${progGrades(prog).map(g=>{const T=treeOf(prog,g);return `<div class="scrow"><b>Lớp ${g}</b><div class="exbl">${(T?T.exams:[]).map(e=>{const sc=examScope(prog,g,e.id);
     return `<div class="exb"><b>${esc(e.title)}</b><small>${esc(scopeText(sc.lessons))}${sc.custom?" · đã chỉnh":""}</small><span class="stbtns"><button class="btn ghost small" data-act="sc-open" data-from="admin" data-prog="${prog}" data-grade="${g}" data-id="${esc(e.id)}">Sửa phạm vi</button>
      <button class="btn ghost small" data-act="pv-open" data-prog="${prog}" data-grade="${g}" data-id="${esc(e.id)}" data-seed="mau|${examKey(prog,g,e.id)}" data-mode="de">Xem đề mẫu</button></span></div>`}).join("")}</div></div>`}).join("")}</div>`).join("")}
  ${Z?scopeEditor():""}`}

/* ---------- GIÁO VIÊN: trang Lớp của tôi ---------- */
function studentRow(k,c){const p=progOf(k.id),done=Object.keys(p.done||{}).length,asg=[];
  Object.values(ASSIGNMENTS).filter(a=>a.classId===c.id).forEach(a=>(a.lessonIds||[]).forEach(id=>asg.push(id)));
  const ad=asg.filter(id=>p.done&&p.done[id]).length;
  const qs=Object.values(p.quiz||{});const avg=qs.length?Math.round(qs.reduce((x,q)=>x+q.best/q.total,0)/qs.length*100):null;
  return `<tr><td><span class="chip" style="border:0;padding:0">${ava(k)}<button class="linkbtn" data-act="hq-stu" data-id="${esc(k.id)}">${esc(k.name)}</button><small class="muted"> ${esc(k.code||k.id)}</small></span></td>
   <td class="num">${done}</td><td class="num">${asg.length?ad+"/"+asg.length:"—"}</td><td class="num">${starsOf(k.id)}</td><td class="num">${FLAME}${streakOf(k.id)}</td><td class="num">${avg!=null?avg+"%":"—"}</td><td class="num">${fmtDate(p.last)}</td></tr>`}
function vTeacher(){const st=TC(),cs=myClasses(),c=tcClass();
  if(HQ().stu&&USERS[HQ().stu])return vStuProfile(HQ().stu,"hq-stu-back"); /* v6: hồ sơ học sinh */
  if(!c)return `<section class="greet"><div><h1>Lớp của tôi</h1><p>Tài khoản này chưa được gán lớp nào. Hãy nhờ quản trị viên gán lớp.</p></div></section>`;
  const kids=classStudents(c),asgs=Object.values(ASSIGNMENTS).filter(a=>a.classId===c.id).sort((a,b)=>(b.createdAt||0)-(a.createdAt||0));
  const pend=classSubs(c).filter(s=>(s.kind==="exam"&&s.essayMax&&!GRADES[s.id])||(s.kind==="project"&&(!GRADES[s.id]||(GRADES[s.id].at||0)<s.at))).length;
  return `<section class="greet"><div><h1>${esc(c.name||c.id)}${c.grade?` <small class="muted">· lớp ${c.grade}</small>`:""}</h1><p>${kids.length} học sinh · ${asgs.length} lần giao bài · chương trình: ${classProgs(c).map(p=>PROGS[p].name).join(", ")}${(c.tracks||[]).length?" · khóa: "+c.tracks.map(t=>(trackById(t)||{}).title||t).join(", "):""}</p></div>
   <div class="stars"><div class="stat"><b>${kids.filter(k=>progOf(k.id).last&&Date.now()-progOf(k.id).last<7*864e5).length}</b><span>học trong 7 ngày</span></div><div class="stat"><b>${pend}</b><span>bài chờ chấm</span></div></div></section>
  ${cs.length>1?`<div class="sfrow" style="margin-bottom:12px"><label class="sf" style="max-width:320px"><span>Lớp</span><select data-act="tc-class">${cs.map(x=>`<option value="${esc(x.id)}" ${x.id===c.id?"selected":""}>${esc(x.name||x.id)}</option>`).join("")}</select></label></div>`:""}
  ${tcSubtabs()}${tcSub()!=="overview"?tcSubBody(c):`
  ${roleMsg(st)}
  <div class="ptable"><table><thead><tr><th>Học sinh</th><th>Bài xong</th><th>Bài giao đã xong</th><th>Sao</th><th>Chuỗi ngày</th><th>Trắc nghiệm</th><th>Học gần nhất</th></tr></thead>
   <tbody>${kids.length?kids.map(k=>studentRow(k,c)).join(""):`<tr><td colspan="7" class="muted">Lớp chưa có học sinh.</td></tr>`}</tbody></table></div>
  ${vGrid(c,kids)}
  ${vGrading(c)}
  ${vClassExams(c)}
  <div class="sec-h" style="margin-top:22px"><h2>Giao bài</h2><p>Giao phần, cả bài SGK, luyện tập/kiểm tra chương, đề kỳ hoặc buổi khóa kỹ năng; đặt hạn và ghi chú. Học sinh thấy khối “Bài được giao”.</p></div>
  ${st.assign?tcAssignForm(st.assign,c):`<p><button class="btn" data-act="tc-assign-open">＋ Giao bài mới</button></p>`}
  <div class="stbox" style="margin-top:14px"><h2>Bài đã giao (${asgs.length})</h2>${asgs.length?`<div class="stlist">${asgs.map(a=>{const ls_=(a.lessonIds||[]).map(lesById).filter(Boolean),its=a.items||[];
    const tg=a.uids&&a.uids.length?kids.filter(k=>a.uids.includes(k.id)):kids;
    const dn=tg.filter(k=>(ls_.length||its.length)&&ls_.every(L=>isDone(k.id,L.id))&&its.every(it=>asgItemDone(k,a,it))).length;
    const names=ls_.map(L=>stripTags(lesTitle(L))).concat(its.map(it=>it.title));
    return `<div class="strow"><span class="stdot">${dn===tg.length&&tg.length?"✓":names.length}</span><div class="strinfo"><b>${esc(names.slice(0,6).join(" · "))||"(bài không còn)"}${names.length>6?" … (+"+(names.length-6)+")":""}</b><small>${a.due?"Hạn "+fmtDay(a.due)+" · ":""}${dn}/${tg.length} em xong${a.uids&&a.uids.length?" · nhóm "+tg.length+" em":""}${a.note?" · "+esc(a.note):""} · giao ${fmtDate(a.createdAt)}</small></div>
     <div class="stract">${(()=>{const ok=overdueKids(a).length;return ok?`<span class="pill wait">${ok} em quá hạn</span><button class="btn ghost small" data-act="tc-remind" data-id="${esc(a.id)}">Nhắc</button>`:""})()}${st.confirmDel===a.id?`<span class="confirm">Thu hồi?<button class="btn small" data-act="tc-asg-delyes" data-id="${esc(a.id)}">Thu hồi</button><button class="btn ghost small" data-act="tc-asg-delno">Thôi</button></span>`:`<button class="btn ghost small" data-act="tc-asg-del" data-id="${esc(a.id)}">Thu hồi</button>`}</div></div>`}).join("")}</div>`:`<p class="muted">Chưa giao bài nào.</p>`}</div>`}`}
const ASG_KINDS={part:"Phần (bài nhỏ)",bai:"Bài SGK (mọi phần)",chprac:"Luyện tập chương",chtest:"Kiểm tra chương",deot:"Đề ôn tập chương",dang:"Luyện theo dạng",exam:"Đề giữa/cuối kỳ",session:"Buổi khóa kỹ năng"};
function tcAssignForm(A,c){A.kind=A.kind||"part";const subs=SUBJECTS.filter(s=>s.open&&!s.hidden&&(s.id!=="tin"||tinOn())),kind=A.kind;let pick="";
  const progSel=()=>{const prog=PROGS[A.prog]?A.prog:classProgs(c)[0];A.prog=prog;const gs=progGrades(prog);const g=gs.includes(+A.grade)?+A.grade:(gs.includes(+c.grade)?+c.grade:gs[0]);A.grade=g;
    return `<label class="sf"><span>Chương trình</span><select data-f="prog" data-tcf="1">${uiProgs().map(p=>`<option value="${p}" ${p===prog?"selected":""}>${PROGS[p].name}</option>`).join("")}</select></label>
     <label class="sf"><span>Lớp</span><select data-f="grade" data-tcf="1">${gs.map(x=>`<option value="${x}" ${x===g?"selected":""}>Lớp ${x}</option>`).join("")}</select></label>`};
  let ctl="";
  if(kind==="part"){const bookS=ljBookSubj(A.subj);const grades=A.subj==="math"?mathGrades():[6,7,8];
    const pool=LESSONS.filter(L=>!L.preview&&!L.adultOnly&&L.subj===A.subj&&(!bookS||!A.grade||L.grade===+A.grade));
    ctl=`<label class="sf"><span>Môn</span><select data-f="subj" data-tcf="1">${subs.map(s=>`<option value="${s.id}" ${s.id===A.subj?"selected":""}>${s.name}</option>`).join("")}</select></label>
      ${bookS?`<label class="sf"><span>Lớp</span><select data-f="grade" data-tcf="1"><option value="">Tất cả</option>${grades.map(g=>`<option value="${g}" ${+A.grade===g?"selected":""}>Lớp ${g}</option>`).join("")}</select></label>`:""}`;
    pick=pool.length?pool.map(L=>`<label class="asgopt"><input type="checkbox" data-f="sel" data-id="${esc(L.id)}" ${A.sel[L.id]?"checked":""}> <span>${lesTitle(L)}<small> · ${L.min} phút${ljBookSubj(L.subj)&&L.grade?" · lớp "+L.grade:""}</small></span></label>`).join(""):`<p class="muted">Môn này chưa có bài.</p>`}
  else if(kind==="session"){const ts=CUR.tracks||[];const t=trackById(A.track)||ts[0];A.track=t&&t.id;
    ctl=`<label class="sf"><span>Khóa</span><select data-f="track" data-tcf="1">${ts.map(x=>`<option value="${esc(x.id)}" ${t&&x.id===t.id?"selected":""}>${esc(x.title)}</option>`).join("")}</select></label>`;
    pick=t?(t.levels||[]).map(lv=>lv.sessions.map(s=>{const sid="ss|"+t.id+"|"+lv.level+"|"+s.no;return `<label class="asgopt"><input type="checkbox" data-f="sel" data-id="${esc(sid)}" ${A.sel[sid]?"checked":""}> <span>Level ${lv.level} · Buổi ${s.no}. ${esc(s.title)}</span></label>`}).join("")).join(""):""}
  else{ctl=progSel();const T=treeOf(A.prog,A.grade),seen=new Set();
    if(kind==="deot"){pick=treeChapters(T).map(ch=>ch.deot.length?`<fieldset class="scch"><legend>${esc(ch.label||chLabel(A.prog,ch.ch))}. ${esc(ch.title)}</legend>${ch.deot.map(p=>{const sid="deot|"+p.L.id;return `<label class="asgopt"><input type="checkbox" data-f="sel" data-id="${esc(sid)}" ${A.sel[sid]?"checked":""}> <span>${esc(stripTags(p.L.title))}<small> · ${(p.L.de&&p.L.de.phut)||p.L.min} phút · thang 10</small></span></label>`}).join("")}</fieldset>`:"").join("")}
    else if(kind==="dang"){pick=treeChapters(T).map(ch=>{const bs=ch.bais.map(b=>{const D=dangList(b).filter(d=>dangPool(b,d.k).length);return D.length?`<div class="dgpick"><b>${esc(b.label)}. ${esc(stripTags(b.title))}</b>${D.map(d=>{const sid="dang|"+ch.ch+"|"+b.key+"|"+d.k;return `<label class="asgopt"><input type="checkbox" data-f="sel" data-id="${esc(sid)}" ${A.sel[sid]?"checked":""}> <span>Dạng ${d.k}. ${esc(d.title)}<small> · ${dangPool(b,d.k).length} câu</small></span></label>`}).join("")}</div>`:""}).join("");
      return bs?`<fieldset class="scch"><legend>${esc(ch.label||chLabel(A.prog,ch.ch))}. ${esc(ch.title)}</legend>${bs}</fieldset>`:""}).join("")}
    else if(kind==="exam")pick=(T?T.exams:[]).map(e=>{const sid="ex|"+e.id;return `<label class="asgopt"><input type="checkbox" data-f="sel" data-id="${esc(sid)}" ${A.sel[sid]?"checked":""}> <span>${esc(e.title)}<small> · ${esc(scopeText(examScope(A.prog,A.grade,e.id).lessons))}</small></span></label>`}).join("");
    else pick=treeChapters(T).map(ch=>{if(kind!=="bai"){if(seen.has(ch.ch))return "";seen.add(ch.ch);const sid="ch|"+ch.ch;
        return `<label class="asgopt"><input type="checkbox" data-f="sel" data-id="${esc(sid)}" ${A.sel[sid]?"checked":""}> <span>${esc(ch.label||chLabel(A.prog,ch.ch))}. ${esc(ch.title)}</span></label>`}
      return `<fieldset class="scch"><legend>${esc(ch.label||chLabel(A.prog,ch.ch))}. ${esc(ch.title)}</legend>${ch.bais.map(b=>{const sid="bai|"+ch.ch+"|"+b.key,n=baiItems(b).length;return `<label class="asgopt"><input type="checkbox" data-f="sel" data-id="${esc(sid)}" ${A.sel[sid]?"checked":""} ${n?"":"disabled"}> <span>${esc(b.label)}. ${esc(b.title)}<small> · ${n?n+" phần":"đang soạn"}</small></span></label>`}).join("")}</fieldset>`}).join("")}
  return `<div class="stbox"><h2>Giao bài mới cho ${esc(c.name||c.id)}</h2>
   <div class="sfrow"><label class="sf"><span>Loại</span><select data-f="kind" data-tcf="1">${Object.entries(ASG_KINDS).map(([k2,v])=>`<option value="${k2}" ${k2===kind?"selected":""}>${v}</option>`).join("")}</select></label>${ctl}
    <label class="sf"><span>Hạn nộp</span><input type="date" data-f="due" value="${esc(A.due||"")}"></label>
    <label class="sf"><span>Giao cho</span><select data-f="who" data-tcf="1"><option value="all" ${A.who!=="group"?"selected":""}>Cả lớp</option><option value="group" ${A.who==="group"?"selected":""}>Nhóm học sinh</option></select></label></div>
   ${A.who==="group"?`<div class="sf"><span>Học sinh trong nhóm</span><div class="chips grpick">${classStudents(c).map(k=>`<label class="chip"><input type="checkbox" data-f="gu" data-id="${esc(k.id)}" ${(A.uids||{})[k.id]?"checked":""}> ${esc(k.name)}</label>`).join("")}</div></div>`:""}
   <label class="sf"><span>Ghi chú cho học sinh (không bắt buộc)</span><input data-f="note" maxlength="160" value="${esc(A.note||"")}" placeholder="Ví dụ: làm trước buổi thứ Bảy"></label>
   <div class="sf"><span>Chọn (${Object.keys(A.sel).filter(k=>A.sel[k]).length} đã chọn)</span>
    <div class="asgpick">${pick||`<p class="muted">Chưa có mục nào.</p>`}</div></div>
   <div class="stactions"><button class="btn" data-act="tc-assign-save">Giao bài</button><button class="btn ghost" data-act="tc-assign-cancel">Hủy</button></div></div>`}
function tcAssignBuild(A){const lessonIds=[],items=[],sel=Object.keys(A.sel).filter(k=>A.sel[k]);
  sel.forEach(s=>{const p=s.split("|");
    if(p[0]==="bai"){const T=treeOf(A.prog,+A.grade),c=treeChapters(T).filter(x=>x.ch===+p[1]);c.forEach(x=>x.bais.filter(b=>b.key===p[2]).forEach(b=>baiItems(b).forEach(pp=>{if(!lessonIds.includes(pp.L.id))lessonIds.push(pp.L.id)})))}
    else if(p[0]==="ch"){const T=treeOf(A.prog,+A.grade),c=treeChapters(T).find(x=>x.ch===+p[1]);items.push({type:A.kind,prog:A.prog,grade:+A.grade,ch:+p[1],title:(A.kind==="chprac"?"Luyện tập ":"Kiểm tra ")+chLabel(A.prog,+p[1]).replace(/^C/,"c")+": "+(c?stripTags(c.title):"")+" ("+PROGS[A.prog].name+" "+A.grade+")"})}
    else if(p[0]==="ex"){const E=examDef(A.prog,+A.grade,p[1]);items.push({type:"exam",prog:A.prog,grade:+A.grade,examId:p[1],title:(E?E.title:p[1])+" · "+PROGS[A.prog].name+" "+A.grade})}
    else if(p[0]==="deot"){const L=lesById(p[1]);items.push({type:"deot",prog:"toan",grade:+A.grade,lid:p[1],title:(L?stripTags(L.title):"Đề ôn tập chương")+" · Toán "+A.grade})}
    else if(p[0]==="dang"){const T=treeOf(A.prog,+A.grade),c=treeChapters(T).find(x=>x.ch===+p[1]&&x.bais.some(b=>b.key===p[2])),b=c&&c.bais.find(x=>x.key===p[2]),D=b&&dangList(b).find(d=>d.k===+p[3]);
      items.push({type:"dang",prog:A.prog,grade:+A.grade,ch:+p[1],key:p[2],k:+p[3],title:"Luyện dạng "+p[3]+(D?": "+D.title:"")+(b?" ("+stripTags(b.label)+", "+PROGS[A.prog].name+" "+A.grade+")":"")})}
    else if(p[0]==="ss"){const t=trackById(p[1]),lv=t&&(t.levels||[]).find(x=>+x.level===+p[2]),s2=lv&&lv.sessions.find(x=>+x.no===+p[3]);items.push({type:"session",track:p[1],level:+p[2],session:+p[3],title:(t?t.title:p[1])+" · L"+p[2]+" · Buổi "+p[3]+(s2?": "+s2.title:"")})}
    else if(lesById(s)&&!lessonIds.includes(s))lessonIds.push(s)});
  return {lessonIds,items}}

/* ---------- PHỤ HUYNH: Tuần này của con ---------- */
function weekRange(){const ws=weekStart(),we=ws+7*864e5-1;return {ws,we,txt:fmtDay(ws)+" – "+fmtDay(we)}}
function vParentWeek(){const kids=learnersFor().filter(k=>!isAdult(k)),W=weekRange(),today=new Date().toISOString().slice(0,10),soon=new Date(Date.now()+7*864e5).toISOString().slice(0,10);
  return `<section class="greet noprint"><div><h1>Tuần này của con</h1><p>${W.txt} · tóm tắt hằng tuần, in được.</p></div><div class="stbtns"><button class="btn" data-act="print">In trang này</button></div></section>
  <div class="noprint pwtop">${noticeStrip()}${kids.length?upcomingHTML([...new Set(kids.map(k=>kidGrade(k)))],[...new Set(kids.flatMap(k=>kidClassIds(k)))],{days:30,max:5}):""}</div>
  ${kids.length?"":`<p class="muted">Chưa có học sinh nào được gắn với tài khoản này.</p>`}
  ${kids.map(k=>{const p=progOf(k.id),parts=Object.entries(p.done||{}).filter(([,t])=>t>=W.ws).sort((a,b)=>a[1]-b[1]).map(([id])=>lesById(id)).filter(Boolean);
    const ms=Object.entries(p.mastery||{}).filter(([,m])=>m.at>=W.ws&&MLV_I[m.level]>=2).map(([id,m])=>({L:lesById(id),m})).filter(x=>x.L);
    const tests=Object.entries(p.tests||{}).flatMap(([key,t])=>(t.attempts||[]).filter(a=>a.at>=W.ws).map(a=>({key,a})));
    const exs=Object.values(SUBS).filter(s=>s.uid===k.id&&s.at>=W.ws);
    const asg=asgEntries(k,"all").filter(x=>!x.done&&x.a.due);const over=asg.filter(x=>x.a.due<today),up=asg.filter(x=>x.a.due>=today&&x.a.due<=soon);
    const cms=Object.values(GRADES).filter(g=>g.uid===k.id&&g.comment).sort((a,b)=>b.at-a.at).slice(0,3);
    const tkName=key=>{const m=key.match(/^(toan|tin)-(\d+)-ch(\d+)$/);if(!m)return key;const T=treeOf(m[1],+m[2]),c=treeChapters(T).find(x=>x.ch===+m[3]);return PROGS[m[1]].name+" "+m[2]+" · "+chLabel(m[1],+m[3])+(c?". "+stripTags(c.title):"")};
    const nm=x=>x.L?stripTags(lesTitle(x.L,k)):x.it?x.it.title:"";
    return `<article class="pweek" id="pweek-${esc(k.id)}"><header><h2>${esc(k.name)}</h2><small>${esc(centerName())} · tuần ${W.txt}</small></header>
     <div class="pwstats"><div class="stat"><b>${parts.length}</b><span>phần đã học</span></div><div class="stat"><b>${ms.length}</b><span>mức thành thạo mới</span></div><div class="stat"><b>${starsOf(k.id,W.ws)}</b><span>sao tuần này</span></div><div class="stat"><b>${over.length}</b><span>bài quá hạn</span></div></div>
     <div class="pwgrid"><section><h3>Đã học tuần này</h3>${parts.length?`<ul>${parts.slice(0,10).map(L=>`<li>${stripTags(lesTitle(L,k))}</li>`).join("")}${parts.length>10?`<li class="muted">… và ${parts.length-10} phần khác</li>`:""}</ul>`:`<p class="muted">Chưa học phần nào trong tuần.</p>`}</section>
      <section><h3>Mức thành thạo mới</h3>${ms.length?`<ul>${ms.slice(0,10).map(x=>`<li><span class="msq m-${x.m.level}"></span> ${stripTags(lesTitle(x.L,k))}: <b>${mName(x.m.level)}</b></li>`).join("")}</ul>`:`<p class="muted">—</p>`}</section>
      <section><h3>Điểm kiểm tra</h3>${tests.length||exs.length?`<ul>${tests.map(x=>`<li>Kiểm tra ${esc(tkName(x.key))}: <b>${fmtPt(x.a.score)}/10</b></li>`).join("")}${exs.map(s=>s.kind==="exam"?`<li>${esc(s.examTitle||s.examId)} (${PROGS[s.prog]?PROGS[s.prog].name:""} ${s.grade}): <b>${examTotal(s)!=null||!s.essayMax?fmtPt(examTotal(s)!=null?examTotal(s):s.auto)+"/"+fmtPt(s.max):"Chờ chấm"}</b></li>`:`<li>Dự án ${esc(s.title||"")}: <b>${GRADES[s.id]?GRADES[s.id].total+"/16":"Chờ chấm"}</b></li>`).join("")}</ul>`:`<p class="muted">Không có bài kiểm tra trong tuần.</p>`}</section>
      <section><h3>Bài được giao</h3>${over.length||up.length?`<ul>${over.map(x=>`<li class="bad">Quá hạn ${fmtDay(x.a.due)}: ${esc(nm(x))}</li>`).join("")}${up.map(x=>`<li>Hạn ${fmtDay(x.a.due)}: ${esc(nm(x))}</li>`).join("")}</ul>`:`<p class="muted">Không có bài quá hạn hay sắp đến hạn.</p>`}</section>
      ${parentWeekExtra(k,W)}
      <section class="pwcm"><h3>Nhận xét khi chấm bài</h3>${cms.length?`<ul>${cms.map(g=>`<li>“${esc(g.comment)}” <small class="muted">— ${esc(g.byName||"")}, ${fmtDay(g.at)}</small></li>`).join("")}</ul>`:`<p class="muted">Chưa có nhận xét mới.</p>`}</section></div></article>`}).join("")}`}

/* ---------- QUẢN TRỊ: lớp có grade / programs / tracks ---------- */
function classProgHTML(c){const ps=new Set(c.programs||[]),ts=new Set(c.tracks||[]);
  return `<div class="sfrow clprog"><label class="sf" style="max-width:110px"><span>Khối</span><input type="number" min="1" max="12" value="${esc(c.grade||"")}" data-act2="ad-class-grade" data-id="${esc(c.id)}" aria-label="Khối của ${esc(c.name||c.id)}"></label>
   <div class="sf"><span>Chương trình</span><div class="chips">${uiProgs().map(p=>`<label class="chip"><input type="checkbox" data-act2="ad-class-prog" data-id="${esc(c.id)}" data-p="${p}" ${ps.has(p)?"checked":""}> ${PROGS[p].name}${c.grade?" "+c.grade:""}</label>`).join("")}</div></div>
   <div class="sf"><span>Khóa kỹ năng</span><div class="chips">${[...ts].map(t=>`<span class="chip">${esc((trackById(t)||{}).title||t)}<button class="x" data-act="ad-class-rmtrk" data-id="${esc(c.id)}" data-u="${esc(t)}" aria-label="Bỏ khóa">✕</button></span>`).join("")}
    <select data-act="ad-class-addtrk" data-id="${esc(c.id)}" aria-label="Thêm khóa"><option value="">＋ gán khóa…</option>${(CUR.tracks||[]).filter(t=>!ts.has(t.id)).map(t=>`<option value="${esc(t.id)}">${esc(t.title)}</option>`).join("")}</select></div></div></div>`}
function classPatch(cid,patch){const c=CLASSES[cid];if(!c)return;const n=Object.assign({},c,patch);delete n.id;Object.keys(n).forEach(k=>{if(n[k]===undefined)delete n[k]});
  sdb().doc("classes/"+cid).set(n).catch(err=>{AD().cmsg=errText(err);AD().cmsgKind="bad";render()})}

/* ---------- đăng ký trang + sự kiện ---------- */
document.addEventListener("click",e=>{const b=e.target.closest("[data-act]");if(!b||b.tagName==="SELECT")return;const a=b.dataset.act,id=b.dataset.id;
  if(!/^(tg-|gr-|pg-|sc-|asg-item|ad-class-rmtrk)/.test(a))return;
  if(a==="asg-item"){asgGo(id,+b.dataset.i)}
  else if(a==="tg-cell"){TCG().cell={u:b.dataset.u,ch:+b.dataset.ch};render();setTimeout(()=>{const el=document.getElementById("gdet");el&&el.scrollIntoView({block:"nearest"})},0)}
  else if(a==="tg-cell-close"){TCG().cell=null;render()}
  else if(a==="tg-csv"){tcDownloadCSV()}
  else if(a==="gr-save"){grSave(id,false)}
  else if(a==="pg-save"){grSave(id,true)}
  else if(a==="sc-open"){const prog=b.dataset.prog,g=+b.dataset.grade;S.scope={from:b.dataset.from||"teacher",prog,grade:g,id,sel:examScope(prog,g,id).lessons};render();setTimeout(()=>{const el=document.getElementById("scoped");el&&el.scrollIntoView({block:"start"})},0)}
  else if(a==="sc-close"){S.scope=null;render()}
  else if(a==="sc-save"){scopeSave(false)}
  else if(a==="sc-reset"){scopeSave(true)}
  else if(a==="ad-class-rmtrk"){const c=CLASSES[id];if(c)classPatch(id,{tracks:(c.tracks||[]).filter(x=>x!==b.dataset.u)})}});
document.addEventListener("change",e=>{const t=e.target;const a=t.dataset&&(t.dataset.act||t.dataset.act2);if(!a)return;
  if(a==="tg-prog"){const G=TCG();G.prog=t.value;G.grade=null;G.cell=null;render()}
  else if(a==="tg-grade"){const G=TCG();G.grade=+t.value;G.cell=null;render()}
  else if(a==="ad-class-addtrk"){const c=CLASSES[t.dataset.id];if(c&&t.value)classPatch(c.id,{tracks:(c.tracks||[]).concat(t.value)})}
  else if(a==="ad-class-prog"){const c=CLASSES[t.dataset.id];if(!c)return;const s=new Set(c.programs||[]);t.checked?s.add(t.dataset.p):s.delete(t.dataset.p);classPatch(c.id,{programs:["toan","tin"].filter(x=>s.has(x))}) /* v5: Tin SGK ẩn vẫn giữ cờ "tin" đã có của lớp */}
  else if(a==="ad-class-grade"){const c=CLASSES[t.dataset.id];if(!c)return;const g=parseInt(t.value,10);classPatch(c.id,{grade:g>=1&&g<=12?g:undefined})}});
