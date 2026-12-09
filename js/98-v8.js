/* ===================== v8: MÓC VÀO TRANG CÓ SẴN (nạp cuối cùng, sau js/95-modern.js) ===================== */
/* Không sửa logic file cũ: bọc hàm theo kiểu js/89-ops.js. Mã chính: js/53-author.js (bài tự soạn), js/68-quiz.js (đề kiểm tra / ôn tập). */
(function(){
  /* ---------- 1. điều hướng: Xưởng soạn bài cho GV + HT; tab "Bài kiểm tra" cho GV, HT, admin ---------- */
  Object.assign(NAV_ICON,{quizzes:"check-circle"});
  const _roleTabs=roleTabs;
  roleTabs=function(){const r=myRole(),t=_roleTabs().slice();
    if(r==="teacher"){const i=t.findIndex(x=>x[0]==="progress");t.splice(i<0?2:i,0,["studio","Xưởng soạn bài"],["quizzes","Bài kiểm tra"]);return t}
    if(r==="principal"){t.splice(1,0,["studio","Xưởng soạn bài"],["quizzes","Bài kiểm tra"]);return t}
    if(r==="admin"){const i=t.findIndex(x=>x[0]==="studio");t.splice(i+1,0,["quizzes","Bài kiểm tra"]);return t}
    return t};
  const _vParent=vParent;
  const _ngw=h=>typeof NG!=="undefined"&&NG.wrap?NG.wrap(h):h; /* thanh nhóm chức năng (js/96-navgroups.js) */
  vParent=function(){const t=curTab();if(t==="studio")return _ngw(`${header()}${vAuthor()}`);if(t==="quizzes")return _ngw(`${header()}${vQuizAdmin()}`);
    const h=_vParent();return t==="week"?h+parentQuizHTML():h};
  /* huy hiệu số bài trên tab Xưởng: số bài tự soạn của tôi (admin: số bài Xưởng như cũ) */
  const _ptabs=ptabsHTML;
  ptabsHTML=function(){const h=_ptabs();if(myRole()==="admin")return h;const u=meUser(),n=Object.values(EXT.ldocs).filter(d=>auIsAuthored(d)&&u&&d.owner===u.id).length;
    return h.replace(/<small class="nbadge">\d+<\/small>/,n?`<small class="nbadge">${n}</small>`:"")};
  Object.assign(V3_VIEWS,{quiz:vQuiz,qzprint:vQzPrint});

  /* ---------- 2. bài tự soạn trong kho bài: nháp không vào LESSONS; vị trí chương riêng (không trộn vào phần của bài SGK) ---------- */
  const _fromJSON=fromJSON;
  fromJSON=function(o){const L=_fromJSON(o);if(o&&o.owner&&!o.seed){L.gv={owner:o.owner,ownerName:o.ownerName||"",classIds:(o.classIds||[]).slice(),status:o.status||"draft",clonedFrom:o.clonedFrom};
      const m=L.books&&L.books.kntt;if(m)L.gvPlace={ch:m.ch,lessons:m.lessons};delete L.books}return L};
  const _validate=validateLessonJSON;
  validateLessonJSON=function(o,ctx){const e=_validate(o,ctx);if(o&&typeof o==="object"&&o.owner&&!o.books)return e.filter(m=>!/cần vị trí trong sách Kết nối tri thức/.test(m));return e};
  const _applyExt=applyExt;
  applyExt=function(){_applyExt();for(let i=LESSONS.length-1;i>=0;i--){const L=LESSONS[i];if(L.gv&&!L.preview&&L.gv.status!=="published")LESSONS.splice(i,1)}};
  /* trang chủ học sinh: "Bài của thầy cô" (sau "Bài được giao") */
  const _home=vStudentHome;
  vStudentHome=function(){const h=_home(),k=kidById(S.who.kid),blk=auHomeHTML(k);return blk?h.replace('<section class="progsec">',blk+'<section class="progsec">'):h};
  /* cây chương trình: khối "Thầy cô soạn" dưới chương */
  const _chap=chapterHTML;
  chapterHTML=function(k,T,c,openKey){const h=_chap(k,T,c,openKey),blk=auTreeBlock(k,T,c);if(!blk)return h;const i=h.lastIndexOf("</div></div></details>");return i<0?h:h.slice(0,i)+blk+h.slice(i)};
  /* xem trước xong → về đúng tab */
  const _exitPv=exitPreview;
  exitPreview=function(){const t=S.ptab;_exitPv();if(t==="studio"){S.ptab="studio";render()}};

  /* ---------- 3. "Bài được giao": thêm đề kiểm tra / ôn tập ---------- */
  const _asg=assignedHTML;
  assignedHTML=function(k,prog){const h=_asg(k,prog);if(prog!=="all"||!k||!S.who||S.who.preview||isAdult(k))return h;const qs=qzMine(k);if(!qs.length)return h;
    const items=qzAssignedItems(k),qd=qs.filter(q=>qzStatus(q,k.id).done).length;
    if(!h)return `<section class="asg" id="assigned"><div class="asgh"><div><small>Bài được giao</small><h2>${qs.length-qd?(qs.length-qd)+" bài cần làm":"Đã xong hết bài được giao"}</h2></div><span class="asgn">${qd}/${qs.length}</span></div><div class="asglist">${items.join("")}</div></section>`;
    return h.replace(/<h2>[^<]*<\/h2><\/div><span class="asgn">(\d+)\/(\d+)<\/span>/,(m,d,n)=>{const D=+d+qd,N=+n+qs.length;return `<h2>${N-D?(N-D)+" bài cần làm":"Đã xong hết bài được giao"}</h2></div><span class="asgn">${D}/${N}</span>`})
      .replace('<div class="asglist">','<div class="asglist">'+items.join(""))};

  /* ---------- 4. chấm tự luận: dùng lại luồng chấm (grades/<id bài nộp>, gr-save) ---------- */
  const _needs=needsGrading;
  needsGrading=function(s){return (s&&s.kind==="quiz"&&s.essayMax&&!GRADES[s.id])||_needs(s)};
  const _gradeCard=gradeCard;
  gradeCard=function(s,graded){if(!s||s.kind!=="quiz")return _gradeCard(s,graded);const k=kidById(s.uid)||{name:s.uid},g=GRADES[s.id]||{},sid=esc(s.id),q=QZ[s.quizId],key=QZK[s.quizId];
    return `<div class="stbox grc" id="gr-${sid}"><div class="sthead"><h2>${esc(k.name)} · ${esc(s.quizTitle||"Bài kiểm tra")} · lần ${s.attempt}</h2><small class="muted">Nộp ${fmtDate(s.at)} · phần tự chấm ${fmtPt(s.auto)}/${fmtPt(s.autoMax)}</small></div>
     ${(s.essay||[]).map((e,i)=>{const x=q&&q.questions[e.idx],kk=key&&(key.answers||[])[e.idx];return `<div class="grq"><div class="esprob"><span class="estag">Câu ${e.idx+1} · ${fmtPt(e.max)} điểm</span><div>${x?qzT(x.text):esc(e.problem||"")}</div></div>
       <div class="grans"><small>Bài làm của học sinh</small><pre>${esc(e.text||"(để trống)")}</pre></div>
       ${kk?`<details><summary>Hướng dẫn chấm</summary><div class="essol"><div>${qzT(kk.solution||"")}</div>${(kk.checklist||[]).length?`<ul>${kk.checklist.map(c=>`<li>${qzT(c)}</li>`).join("")}</ul>`:""}</div></details>`:""}
       <label class="sf grpt"><span>Điểm câu ${e.idx+1} (0–${fmtPt(e.max)})</span><input type="number" id="gr-${sid}-${i}" min="0" max="${e.max}" step="0.25" value="${g.essayScores?g.essayScores[i]:""}"></label></div>`}).join("")}
     <label class="sf"><span>Nhận xét</span><textarea id="gr-${sid}-c" rows="2" maxlength="600">${esc(g.comment||"")}</textarea></label>
     <div class="stactions"><button class="btn" data-act="gr-save" data-id="${sid}">${graded?"Lưu lại":"Lưu điểm"}</button>${graded?`<span class="muted small">Tổng: ${fmtPt(qzScore10(s)||0)}/10</span>`:""}</div></div>`};
  const _vGrading=vGrading;
  vGrading=function(c){const h=_vGrading(c);const ids=new Set(classStudents(c).map(k=>k.id));const pend=Object.values(SUBS).filter(s=>s.kind==="quiz"&&ids.has(s.uid)&&s.essayMax&&!GRADES[s.id]);
    return h+(pend.length?`<div class="sec-h"><h2>Tự luận bài kiểm tra của thầy cô (${pend.length} chờ chấm)</h2><p>Chấm xong, điểm cập nhật cho học sinh và vào sổ điểm lớp.</p></div>${pend.map(s=>gradeCard(s)).join("")}`:"")};

  /* ---------- 5. sổ điểm: mỗi bài kiểm tra (kind test) giao cho lớp = một cột tự động (điểm cao nhất đã chấm, thang 10, hệ số 1) ---------- */
  const _gbCols=gbCols;
  gbCols=function(c,prog,kids){const r=_gbCols(c,prog,kids);const qs=Object.values(QZ).filter(q=>q.kind==="test"&&(q.classIds||[]).includes(c.id)&&(q.subj||"toan")===prog).sort((a,b)=>(a.openAt||0)-(b.openAt||0));
    const add=[];qs.forEach(q=>{const v={};kids.forEach(k=>{const b=qzBest(qzSubs(q.id,k.id));if(b!=null)v[k.id]=b});const id="qz-"+q.id;add.push({id,name:qaShort(q),title:q.title,w:1,auto:"qz"});r.val[id]=v});
    if(add.length){const i=r.cols.findIndex(x=>!x.auto);r.cols.splice(i<0?r.cols.length:i,0,...add)}return r};

  /* ---------- 6. lưu bài dở cho bài kiểm tra có giờ (progress.draft, kind "qz") ---------- */
  const _dAct=draftActive,_dBuild=draftBuild,_dRest=draftRestore,_dSub=draftSubmit;
  draftActive=function(){if(S.view==="quiz"&&S.qz&&S.qz.started&&!S.qz.res&&!S.qz.preview&&QZ[S.qz.id]&&QZ[S.qz.id].kind==="test")return "qz";return _dAct()};
  draftBuild=function(kind){if(kind!=="qz")return _dBuild(kind);const Z=S.qz,q=QZ[Z.id];return {kind:"qz",key:"qz:"+Z.id+":"+Z.attempt,title:q?q.title:"Bài kiểm tra",t0:Z.t0,min:Z.min,state:{id:Z.id,attempt:Z.attempt,order:Z.order,perm:Z.perm,ans:Z.ans}}};
  draftRestore=function(d){if(d.kind!=="qz")return _dRest(d);const s=draftCopy(d.state)||{};if(!QZ[s.id])return null;S.qz={id:s.id,started:true,res:null,attempt:s.attempt,order:s.order||[],perm:s.perm||{},ans:s.ans||{},chk:{},i:0,t0:d.t0,min:d.min};return "quiz"};
  draftSubmit=function(d,auto){if(d.kind!=="qz")return _dSub(d,auto);const v=draftRestore(d);if(!v){draftClear();render();return}S.draftAuto=auto?d.title:null;S.view="quiz";qzSubmit(!!auto)};
  const _dResume=draftResume;
  draftResume=function(){const k=curKid(),d=k&&draftOf(k.id);if(!d||d.kind!=="qz")return _dResume();const v=draftRestore(d);if(!v){draftClear(k.id);render();return}
    if(draftLeft(d)<=0){draftSubmit(d,true);go("quiz");return}qzStartTimer();go("quiz")};
  document.addEventListener("click",e=>{const b=e.target.closest('[data-act="draft-submit"]');if(!b)return;const k=curKid(),d=k&&draftOf(k.id);if(d&&d.kind==="qz"){e.stopImmediatePropagation();draftSubmit(d,false);go("quiz")}},true);

  /* ---------- 7. phụ huynh: điểm bài kiểm tra của con ---------- */
  window.parentQuizHTML=function(){const kids=learnersFor().filter(k=>!isAdult(k));const rows=[];
    kids.forEach(k=>{Object.values(SUBS).filter(s=>s.kind==="quiz"&&s.uid===k.id&&s.quizKind==="test").sort((a,b)=>(b.at||0)-(a.at||0)).forEach(s=>{const v=qzScore10(s);
      rows.push(`<tr><td>${esc(k.name)}</td><td>${esc(s.quizTitle||"")}</td><td class="num">${s.attempt}</td><td class="num">${v==null?`<span class="pill wait">Chờ chấm</span> ${fmtPt(s.auto)}/${fmtPt(s.autoMax)}`:`<b>${fmtPt(v)}</b>/10`}</td><td>${fmtDate(s.at)}</td></tr>${GRADES[s.id]&&GRADES[s.id].comment?`<tr class="excm"><td colspan="5">Nhận xét: ${esc(GRADES[s.id].comment)}</td></tr>`:""}`)})});
    return `<section class="stbox pqz" id="parentquiz"><h2>Bài kiểm tra của thầy cô</h2>${rows.length?`<div class="ptable"><table><caption class="sr">Điểm bài kiểm tra của con</caption><thead><tr><th scope="col">Học sinh</th><th scope="col">Bài</th><th scope="col">Lần</th><th scope="col">Điểm</th><th scope="col">Nộp lúc</th></tr></thead><tbody>${rows.join("")}</tbody></table></div>`:`<p class="muted">Chưa có bài kiểm tra nào.</p>`}</section>`};

  qzSubscribe();
  render();
})();
