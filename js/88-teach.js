/* ===================== v6: CÔNG CỤ GIÁO VIÊN — sổ điểm · điểm danh · lịch dạy · nhận xét · thông báo lớp · Hôm nay ===================== */
/* Dùng chung với hiệu trưởng (chế độ chỉ xem): gbView(c,prog,readonly), attStatsHTML(c,readonly). */

/* ---------- SỔ ĐIỂM ---------- */
const GB_KINDS={mieng:"Miệng",p15:"15 phút",tiet:"1 tiết",th:"Thực hành",khac:"Khác"};
const GBW={kt:1,deot:1,gk:2,ck:3};
function gbProg(c){const st=TC();st.gb=st.gb||{};const ps=classProgs(c);return ps.includes(st.gb.prog)?st.gb.prog:ps[0]}
function gbGrade(c,kids){return +c.grade||(kids[0]?kidGrade(kids[0]):6)}
function gbMeta(c,prog){return GB[c.id+"__"+prog]||null}
/* cột: tự động (kiểm tra chương, đề ôn tập chương, đề kỳ — có ít nhất một học sinh làm) + cột tự thêm (meta.cols) */
function gbCols(c,prog,kids){const g=gbGrade(c,kids),ids=new Set(kids.map(k=>k.id)),T=treeOf(prog,g),cols=[],val={};
  const chs=[];treeChapters(T).forEach(x=>{if(!chs.some(y=>y.ch===x.ch))chs.push(x)});
  chs.forEach(x=>{const key=chKey(prog,g,x.ch),v={};kids.forEach(k=>{const t=(progOf(k.id).tests||{})[key];if(t&&(t.attempts||[]).length)v[k.id]=+t.best||0});
    if(Object.keys(v).length){const id="kt"+x.ch;cols.push({id,name:"KT "+chShort(prog,x),title:"Kiểm tra "+chLow(prog,x.ch),w:GBW.kt,auto:"kt"});val[id]=v}});
  const ex={};Object.values(SUBS).forEach(s=>{if(s.kind!=="exam"||!ids.has(s.uid)||s.prog!==prog||+s.grade!==g||!s.max)return;const tot=examTotal(s),v=tot!=null?tot:(s.essayMax?null:s.auto);if(v==null)return;
    const v10=Math.round(v/s.max*1000)/100,E=ex[s.examKey]||(ex[s.examKey]={s,v:{}});if(E.v[s.uid]==null||v10>E.v[s.uid])E.v[s.uid]=v10});
  const exs=Object.values(ex).sort((a,b)=>{const o=x=>x.s.deot?0:/^gk/.test(x.s.examId)?1:2;return o(a)-o(b)||String(a.s.examId).localeCompare(String(b.s.examId))});
  exs.forEach(E=>{const s=E.s,kd=examKind(s),id="ex-"+s.examKey;let name;
    if(s.deot){const pl=lesPlace(lesById(s.deot),"toan",g);name="Đề ôn "+(pl?chShort("toan",pl.c):"chương")}else name=String(s.examId).toUpperCase();
    cols.push({id,name,title:s.examTitle||s.examId,w:GBW[kd],auto:kd});val[id]=E.v});
  const M=gbMeta(c,prog);(M&&M.cols||[]).forEach(col=>{const id=col.id;cols.push(Object.assign({},col,{w:+col.w||1,title:(GB_KINDS[col.kind]||"")+(col.date?" · "+dmy(col.date):"")}));
    const v={};kids.forEach(k=>{const d=GB[c.id+"__"+prog+"__"+k.id];if(d&&d.s&&d.s[id]!=null&&d.s[id]!=="")v[k.id]=+d.s[id]});val[id]=v});
  return {cols,val,g}}
/* trung bình môn theo hệ số: Σ(hệ số × điểm) / Σ hệ số, chỉ tính cột có điểm; làm tròn 1 chữ số */
function gbAvg(cols,val,uid){let a=0,w=0;cols.forEach(c=>{const v=val[c.id]&&val[c.id][uid];if(v!=null&&!isNaN(v)){a+=c.w*v;w+=c.w}});return w?Math.round(a/w*10)/10:null}
function gbView(c,progArg,ro){const st=TC(),G=st.gb||(st.gb={}),kids=classStudents(c),prog=progArg||gbProg(c),M=gbMeta(c,prog),locked=!!(M&&M.locked),me=meUser(),admin=myRole()==="admin";
  const edit=!ro&&!locked&&myRole()==="teacher",{cols,val,g}=gbCols(c,prog,kids),ps=classProgs(c);
  return `<div class="sec-h gbh"><h2>Sổ điểm ${PROGS[prog].name} ${g} · ${esc(c.name||c.id)}</h2><p>${locked?`${icn("lock","sm")} Đã khóa sổ ${M.lockedAt?fmtDate(M.lockedAt):""}`:ro?"Chỉ xem":"Nhập điểm thang 10 · Enter hoặc ↓ xuống dòng · Tab sang cột"}</p></div>
  ${roleMsg(G)}
  <div class="sfrow gbctl noprint">${ps.length>1?`<label class="sf sm"><span>Môn</span><select data-act="gb-prog">${ps.map(p=>`<option value="${p}" ${p===prog?"selected":""}>${PROGS[p].name}</option>`).join("")}</select></label>`:""}
   <div class="sf"><div class="stbtns">${edit?`<button class="btn ghost small" data-act="gb-col-open">${icn("plus")}Thêm cột điểm</button>`:""}
    <button class="btn ghost small" data-act="gb-csv" data-id="${esc(c.id)}" data-prog="${prog}">${icn("download")}Xuất CSV</button><button class="btn ghost small" data-act="print">${icn("printer")}In</button>
    ${edit?(G.lockAsk?`<span class="confirm">Khóa sổ? Sau khi khóa chỉ quản trị mở lại.<button class="btn small" data-act="gb-lock-yes" data-prog="${prog}">Khóa</button><button class="btn ghost small" data-act="gb-lock-no">Thôi</button></span>`:`<button class="btn ghost small" data-act="gb-lock" data-prog="${prog}">${icn("lock")}Khóa sổ</button>`):""}
    ${locked&&admin?`<button class="btn ghost small" data-act="gb-unlock" data-prog="${prog}">Mở khóa sổ</button>`:""}</div></div></div>
  ${edit&&G.newCol?`<div class="stbox gbnew"><h3>Cột điểm mới</h3><div class="sfrow"><label class="sf"><span>Tên cột</span><input id="gbc-name" data-keep maxlength="30" value="${esc(G.newCol.name||"")}" placeholder="Ví dụ: 15 phút 2"></label>
    <label class="sf sm"><span>Loại</span><select id="gbc-kind">${Object.entries(GB_KINDS).map(([k,n])=>`<option value="${k}" ${G.newCol.kind===k?"selected":""}>${n}</option>`).join("")}</select></label>
    <label class="sf sm"><span>Hệ số</span><select id="gbc-w">${[1,2,3].map(w=>`<option value="${w}" ${+G.newCol.w===w?"selected":""}>${w}</option>`).join("")}</select></label>
    <label class="sf sm"><span>Ngày</span><input type="date" id="gbc-date" value="${esc(G.newCol.date||isoD())}"></label></div>
    <div class="stactions"><button class="btn" data-act="gb-col-save" data-prog="${prog}">Thêm cột</button><button class="btn ghost" data-act="gb-col-cancel">Hủy</button></div></div>`:""}
  <div class="gridwrap gbwrap"><table class="gbt" id="gbt" data-c="${esc(c.id)}" data-prog="${prog}"><thead><tr><th class="gbn">Học sinh</th>
   ${cols.map(col=>`<th class="${col.auto?"gba":"gbm"}" title="${esc(col.title||col.name)}"><span>${esc(col.name)}</span><small>hệ số ${col.w}${col.auto?" · tự động":""}</small>
     ${edit&&!col.auto?(G.delCol===col.id?`<span class="confirm"><button class="btn small" data-act="gb-col-delyes" data-id="${esc(col.id)}" data-prog="${prog}">Xóa</button><button class="btn ghost small" data-act="gb-col-delno">Thôi</button></span>`:`<button class="iconbtn sm" data-act="gb-col-del" data-id="${esc(col.id)}" aria-label="Xóa cột ${esc(col.name)}">${icn("x")}</button>`):""}</th>`).join("")}
   <th class="gbtb">TB môn</th></tr></thead><tbody>
   ${kids.map((k,r)=>{const tb=gbAvg(cols,val,k.id);return `<tr data-u="${esc(k.id)}"><th scope="row" class="gbn">${esc(k.name)}</th>${cols.map((col,ci)=>{const v=val[col.id][k.id];
     if(col.auto||!edit)return `<td class="num${v!=null&&v<5?" bad":""}${col.auto?" auto":""}">${v!=null?fmtPt(v):"—"}</td>`;
     return `<td class="gbc"><input class="gbin" id="gb-${esc(k.id)}-${esc(col.id)}" data-keep data-r="${r}" data-ci="${ci}" data-u="${esc(k.id)}" data-col="${esc(col.id)}" data-cls="${esc(c.id)}" data-prog="${prog}" inputmode="decimal" autocomplete="off" value="${v!=null?fmtPt(v):""}" aria-label="${esc(k.name)}, ${esc(col.name)}"></td>`}).join("")}
     <td class="num gbtb" data-tb="${esc(k.id)}"><b>${tb!=null?fmt1(tb):"—"}</b></td></tr>`}).join("")||`<tr><td class="muted" colspan="${cols.length+2}">Lớp chưa có học sinh.</td></tr>`}</tbody></table></div>
  <p class="muted small">Hệ số mặc định: kiểm tra chương và đề ôn tập 1 · giữa kỳ 2 · cuối kỳ 3. Cột “tự động” lấy điểm tốt nhất học sinh làm trên trang.</p>`}
function gbCSV(cid,prog){const c=CLASSES[cid];if(!c)return;const kids=classStudents(c),{cols,val,g}=gbCols(c,prog,kids);
  csvDownload("so-diem-"+cid+"-"+prog+g+"-"+isoD()+".csv",[["Mã","Họ tên"].concat(cols.map(x=>x.name+" (hệ số "+x.w+")"),["TB môn"])].concat(kids.map(k=>[k.code||k.id,k.name].concat(cols.map(x=>val[x.id][k.id]!=null?fmtPt(val[x.id][k.id]):""),[(v=>v==null?"":fmt1(v))(gbAvg(cols,val,k.id))]))))}
function gbSaveCell(el){const G=TC().gb||(TC().gb={}),cid=el.dataset.cls,prog=el.dataset.prog,u=el.dataset.u,col=el.dataset.col,id=cid+"__"+prog+"__"+u,old=GB[id],raw=String(el.value).trim().replace(",",".");
  const s=Object.assign({},old&&old.s||{});if(raw===""){if(s[col]==null)return;delete s[col]}
  else{const v=Number(raw);if(!isFinite(v)||v<0||v>10){G.msg="Điểm phải là số từ 0 đến 10.";G.msgKind="bad";el.value=s[col]!=null?fmtPt(s[col]):"";render();return}
    const r=Math.round(v*100)/100;if(s[col]===r)return;s[col]=r}
  const me=meUser();sdb().doc("gradebook/"+id).set({classId:cid,prog,uid:u,s,by:me.id,at:Date.now()}).then(()=>{if(G.msgKind==="bad"){G.msg="";G.msgKind=""}}).catch(e=>{G.msg=errText(e);G.msgKind="bad";render()})}
function gbMetaSave(cid,prog,patch,okMsg){const G=TC().gb||(TC().gb={}),M=gbMeta(CLASSES[cid],prog),me=meUser();
  const doc=Object.assign({classId:cid,prog,cols:[],locked:false},M?(({id,...r})=>r)(M):{},patch,{by:me.id,updatedAt:Date.now()});
  sdb().doc("gradebook/"+cid+"__"+prog).set(doc).then(()=>{G.msg=okMsg;G.msgKind="ok";render()}).catch(e=>{G.msg=errText(e);G.msgKind="bad";render()})}

/* ---------- ĐIỂM DANH ---------- */
const ATS_BTN={p:"Có mặt",e:"Vắng P",u:"Vắng KP",l:"Muộn"};
const AT=()=>{const st=TC();return st.at||(st.at={date:isoD(),draft:null,cls:null})};
function attDraft(c,date){const A=AT();if(!A.draft||A.cls!==c.id||A.dkey!==date){A.cls=c.id;A.dkey=date;A.draft={};classStudents(c).forEach(k=>{const d=ATT[c.id+"__"+date+"__"+k.id];if(d)A.draft[k.id]={s:d.s,note:d.note||""}})}return A.draft}
function attReadNotes(){const A=AT();if(!A.draft)return;document.querySelectorAll("[data-atnote]").forEach(el=>{const u=el.dataset.atnote;A.draft[u]=A.draft[u]||{};A.draft[u].note=el.value})}
function vAttendance(c){const A=AT(),kids=classStudents(c),date=A.date||isoD(),D=attDraft(c,date),saved=kids.filter(k=>ATT[c.id+"__"+date+"__"+k.id]).length;
  const sdates=Object.values(SESS).filter(s=>s.classId===c.id).map(s=>s.date).sort().reverse().slice(0,6);
  return `<div class="sec-h"><h2>Điểm danh ${esc(c.name||c.id)}</h2><p>${dowName(date)}, ${dmy(date)} · ${saved?saved+"/"+kids.length+" đã lưu":"chưa điểm danh"}</p></div>${roleMsg(A)}
  <div class="sfrow attctl"><label class="sf sm"><span>Ngày</span><input type="date" id="at-date" value="${esc(date)}" data-act="at-date"></label>
   ${sdates.length?`<div class="sf"><span>Buổi học</span><div class="chips">${sdates.map(d=>`<button class="chip${d===date?" on":""}" data-act="at-pick" data-id="${esc(d)}">${dm(d)}</button>`).join("")}</div></div>`:""}</div>
  <div class="attgrid" id="attgrid">${kids.map(k=>{const m=D[k.id]||{};return `<div class="attrow"><b>${esc(k.name)}</b>
    <div class="attopts" role="group" aria-label="Điểm danh ${esc(k.name)}">${Object.keys(ATS).map(v=>`<button class="attb ${v}${m.s===v?" on":""}" data-act="at-mark" data-u="${esc(k.id)}" data-v="${v}" aria-pressed="${m.s===v}" title="${ATS[v]}">${ATS_BTN[v]}</button>`).join("")}</div>
    <input class="attnote" data-atnote="${esc(k.id)}" id="atn-${esc(k.id)}" data-keep maxlength="120" value="${esc(m.note||"")}" placeholder="Ghi chú" aria-label="Ghi chú cho ${esc(k.name)}"></div>`}).join("")||`<p class="muted">Lớp chưa có học sinh.</p>`}</div>
  <div class="stactions"><button class="btn" data-act="at-save">Lưu điểm danh</button><button class="btn ghost" data-act="at-all">Đánh dấu còn lại có mặt</button></div>
  <div class="sec-h" style="margin-top:26px"><h2>Thống kê chuyên cần</h2></div>${attStatsHTML(c)}`}
function attStatsHTML(c,ro){const kids=classStudents(c),L=Object.values(ATT).filter(a=>a.classId===c.id),dates=[...new Set(L.map(a=>a.date))].sort().slice(-10);
  if(!L.length)return `<p class="muted">Chưa có dữ liệu điểm danh.</p>`;
  return `<div class="gridwrap"><table class="gbt attst"><thead><tr><th class="gbn">Học sinh</th>${dates.map(d=>`<th title="${dowName(d)} ${dmy(d)}">${dm(d)}</th>`).join("")}<th>Có mặt</th><th>Muộn</th><th>Vắng P</th><th>Vắng KP</th><th>Chuyên cần</th></tr></thead><tbody>
   ${kids.map(k=>{const my=L.filter(a=>a.uid===k.id),cn=attCount(my);return `<tr><th scope="row" class="gbn">${esc(k.name)}</th>${dates.map(d=>{const a=my.find(x=>x.date===d);return `<td class="num">${a?`<span class="attl1 ${a.s}" title="${ATS[a.s]}${a.note?": "+esc(a.note):""}">${ATS_S[a.s]}</span>`:"·"}</td>`}).join("")}
     <td class="num">${cn.p}</td><td class="num">${cn.l}</td><td class="num">${cn.e}</td><td class="num">${cn.u}</td><td class="num${cn.rate!=null&&cn.rate<.8?" bad":""}"><b>${pctS(cn.rate)}</b></td></tr>`}).join("")}</tbody></table></div>
  <p class="muted small">C có mặt · M đi muộn · P vắng có phép · K vắng không phép. Chuyên cần = (có mặt + muộn) / số buổi.</p>`}

/* ---------- LỊCH DẠY / BUỔI HỌC ---------- */
function sessContentOpts(c){const g=+c.grade||6,out=[];classProgs(c).forEach(pr=>{const T=treeOf(pr,g);if(!T)return;treeChapters(T).forEach(ch=>{const os=ch.bais.map(b=>`<option value="bai|${pr}|${ch.ch}|${esc(b.key)}">${esc(b.label)}. ${esc(stripTags(b.title))}</option>`).join("");
    if(os)out.push(`<optgroup label="${esc(PROGS[pr].name+" "+g+" · "+(ch.label||chLabel(pr,ch.ch))+". "+stripTags(ch.title))}">${os}</optgroup>`)})});
  (c.tracks||[]).forEach(tid=>{const t=trackById(tid);if(!t)return;(t.levels||[]).forEach(lv=>out.push(`<optgroup label="${esc(t.title+" · Level "+lv.level)}">${lv.sessions.map(s=>`<option value="ss|${esc(t.id)}|${lv.level}|${s.no}">Buổi ${s.no}. ${esc(s.title)}</option>`).join("")}</optgroup>`))});
  return out.join("")}
function sessContentLabel(v,c){const p=String(v||"").split("|");if(p[0]==="bai"){const T=treeOf(p[1],+c.grade||6),ch=treeChapters(T).find(x=>x.ch===+p[2]),b=ch&&ch.bais.find(x=>x.key===p[3]);return b?PROGS[p[1]].name+": "+stripTags(b.label+". "+b.title):""}
  if(p[0]==="ss"){const t=trackById(p[1]),lv=t&&(t.levels||[]).find(x=>+x.level===+p[2]),s=lv&&lv.sessions.find(x=>+x.no===+p[3]);return t&&s?t.title+" · L"+p[2]+" · Buổi "+p[3]+": "+s.title:""}return ""}
function vSessions(c){const st=TC(),F=st.sf,today=isoD(),L=Object.values(SESS).filter(s=>s.classId===c.id).sort((a,b)=>(a.date+(a.start||"")).localeCompare(b.date+(b.start||""))),up=L.filter(s=>s.status!=="taught"&&s.date>=today),past=L.filter(s=>!(s.status!=="taught"&&s.date>=today)).reverse();
  const row=s=>`<div class="sessrow${s.status==="taught"?" done":s.date<today?" late":""}" id="ss-${esc(s.id)}"><span class="sessd"><b>${dm(s.date)}</b><small>${dowName(s.date)}</small></span><div class="sessi"><b>${esc(s.title||"Buổi học")}</b><small>${esc((s.start||"")+(s.end?"–"+s.end:""))}${s.note?" · "+esc(s.note):""}${s.status==="taught"?" · đã dạy":s.date<today?" · chưa ghi đã dạy":""}</small>
     ${s.review?`<p class="sessrev">“${esc(s.review)}”</p>`:""}
     ${st.rev===s.id?`<label class="sf"><span>Nhận xét buổi học</span><textarea id="ss-rev" data-keep rows="2" maxlength="600" placeholder="Nội dung đã dạy, mức độ hiểu bài của lớp…">${esc(s.review||"")}</textarea></label><div class="stactions"><button class="btn small" data-act="ss-taught-save" data-id="${esc(s.id)}">Lưu: đã dạy</button><button class="btn ghost small" data-act="ss-rev-no">Thôi</button></div>`:""}</div>
     <div class="stract">${st.rev!==s.id?`<button class="btn ghost small" data-act="ss-taught" data-id="${esc(s.id)}">${s.status==="taught"?"Sửa nhận xét":"Ghi đã dạy"}</button>`:""}${s.status!=="taught"?`<button class="btn ghost small" data-act="ss-att" data-id="${esc(s.date)}">Điểm danh</button><button class="iconbtn" data-act="ss-del" data-id="${esc(s.id)}" aria-label="Xóa buổi">${icn("x")}</button>`:""}</div></div>`;
  return `<div class="sec-h"><h2>Lịch dạy ${esc(c.name||c.id)}</h2><p>Học sinh thấy “Buổi học tới” trên trang chủ.</p></div>${roleMsg(st)}
  ${F?`<div class="stbox" id="ss-form"><h3>Buổi học mới</h3><div class="sfrow"><label class="sf sm"><span>Ngày</span><input type="date" id="ssf-date" value="${esc(F.date||today)}"></label><label class="sf sm"><span>Bắt đầu</span><input type="time" id="ssf-start" value="${esc(F.start||"18:00")}"></label><label class="sf sm"><span>Kết thúc</span><input type="time" id="ssf-end" value="${esc(F.end||"19:30")}"></label></div>
    <label class="sf"><span>Nội dung dự kiến (phần / bài / buổi khóa)</span><select id="ssf-plan"><option value="">— tự ghi —</option>${sessContentOpts(c)}</select></label>
    <div class="sfrow"><label class="sf"><span>Tiêu đề (bỏ trống = theo nội dung đã chọn)</span><input id="ssf-title" data-keep maxlength="120" value="${esc(F.title||"")}"></label><label class="sf"><span>Ghi chú cho học sinh</span><input id="ssf-note" data-keep maxlength="160" value="${esc(F.note||"")}" placeholder="Ví dụ: mang thước kẻ"></label></div>
    <div class="stactions"><button class="btn" data-act="ss-save">Lưu buổi học</button><button class="btn ghost" data-act="ss-cancel">Hủy</button></div></div>`:`<p><button class="btn" data-act="ss-new">${icn("plus")}Thêm buổi học</button></p>`}
  <h3 class="mqh">Sắp tới (${up.length})</h3><div class="sesslist">${up.map(row).join("")||`<p class="muted small">Chưa có buổi học sắp tới.</p>`}</div>
  <h3 class="mqh">Đã qua (${past.length})</h3><div class="sesslist">${past.slice(0,12).map(row).join("")||`<p class="muted small">—</p>`}</div>`}

/* ---------- NHẬN XÉT HỌC SINH (tuần / tháng, mẫu câu gợi ý) ---------- */
function cmSuggest(k,per){const M=SM(),s=M.ST[k.id];if(!s)return [];const from=per==="month"?(()=>{const d=new Date();return new Date(d.getFullYear(),d.getMonth(),1).getTime()})():weekStart(),out=[];
  const parts=Object.values(s.p.done||{}).filter(t=>t>=from).length,lbl=per==="month"?"tháng này":"tuần này";
  out.push(parts?`${lbl[0].toUpperCase()+lbl.slice(1)} em hoàn thành ${parts} phần học.`:`${lbl[0].toUpperCase()+lbl.slice(1)} em chưa học phần nào trên trang, cần cố gắng hơn.`);
  if(parts>=5)out.push("Em học đều đặn, chăm chỉ. Cô/thầy khen em!");
  const sc=s.scores.filter(x=>x.at>=from);if(sc.length){const v=sc[sc.length-1];out.push(v.v>=8?`Bài ${v.title} đạt ${fmtPt(v.v)} điểm, kết quả tốt.`:v.v>=5?`Bài ${v.title} đạt ${fmtPt(v.v)} điểm, em cần ôn lại những câu sai.`:`Bài ${v.title} chỉ đạt ${fmtPt(v.v)} điểm, em cần ôn lại kiến thức chương này.`)}
  if(s.over)out.push(`Em còn ${s.over} bài được giao đã quá hạn, hãy hoàn thành sớm.`);
  const at=attCount(Object.values(ATT).filter(a=>a.uid===k.id&&a.date>=isoD(from)));if(at.n)out.push(at.u?`Em vắng không phép ${at.u} buổi, gia đình lưu ý nhắc em đi học đầy đủ.`:at.l?`Em đi muộn ${at.l} buổi, cần đến lớp đúng giờ.`:"Em đi học đầy đủ, đúng giờ.");
  /* chương yếu nhất của chương trình lớp */
  const pr=(s.classes[0]&&classProgs(s.classes[0])[0])||"toan",T=treeOf(pr,s.grade);let weak=null;treeChapters(T).forEach(c=>{const ps=chParts(T,c.ch);if(!ps.length||!ps.some(p=>(s.p.done||{})[p.L.id]))return;const m=mAvg(k.id,ps);if(m<.5&&(!weak||m<weak.m))weak={c,m}});
  if(weak)out.push(`Em nên luyện thêm ${chLow(pr,weak.c.ch)}: ${stripTags(weak.c.title)}.`);
  out.push("Em tích cực phát biểu xây dựng bài.","Em cần tập trung hơn trong giờ học.");return out}
function vComments(c){const st=TC(),C=st.cm||(st.cm={per:"week"}),key=periodKey(C.per),me=meUser(),kids=classStudents(c);
  return `<div class="sec-h"><h2>Nhận xét học sinh</h2><p>Nhận xét ${esc(periodName(key))} · phụ huynh thấy ở “Tuần này của con”, hiệu trưởng thấy trong hồ sơ học sinh.</p></div>${roleMsg(C)}
  <div class="sfrow noprint"><div class="sf"><span>Kỳ nhận xét</span><div class="tabs" role="group"><button data-act="cm-per" data-id="week" aria-pressed="${C.per==="week"}">Tuần này</button><button data-act="cm-per" data-id="month" aria-pressed="${C.per==="month"}">Tháng này</button></div></div></div>
  <div class="cmgrid">${kids.map(k=>{const d=CMTS["st__"+k.id+"__"+key+"__"+me.id],sug=cmSuggest(k,C.per);
    return `<div class="stbox cmrow" id="cmr-${esc(k.id)}"><div class="sthead"><b>${esc(k.name)}</b>${d?`<small class="muted">Đã lưu ${fmtDate(d.at)}</small>`:""}</div>
     <div class="cmsug" aria-label="Mẫu câu gợi ý">${sug.map(t=>`<button class="chip sug" data-act="cm-sug" data-u="${esc(k.id)}" data-t="${esc(t)}">${icn("plus","sm")}${esc(t)}</button>`).join("")}</div>
     <textarea id="cm-${esc(k.id)}" data-keep rows="3" maxlength="800" placeholder="Bấm mẫu câu để thêm, rồi sửa cho phù hợp." aria-label="Nhận xét cho ${esc(k.name)}">${esc(d?d.text:"")}</textarea>
     <div class="stactions"><button class="btn small" data-act="cm-save" data-u="${esc(k.id)}">Lưu nhận xét</button></div></div>`}).join("")||`<p class="muted">Lớp chưa có học sinh.</p>`}</div>`}
function cmSave(c,uids){const st=TC(),C=st.cm||(st.cm={per:"week"}),key=periodKey(C.per),me=meUser();const jobs=[];
  uids.forEach(u=>{const ta=document.getElementById("cm-"+u),txt=String(ta?ta.value:"").trim();if(!txt)return;const id="st__"+u+"__"+key+"__"+me.id,d=CMTS[id];if(d&&d.text===txt)return;
    jobs.push(sdb().doc("comments/"+id).set({kind:"student",uid:u,classId:c.id,period:C.per,key,text:txt.slice(0,800),by:me.id,byName:me.name,at:Date.now()}))});
  if(!jobs.length){C.msg="Chưa có nhận xét mới để lưu.";C.msgKind="bad";render();return}
  Promise.all(jobs).then(()=>{C.msg="Đã lưu "+jobs.length+" nhận xét.";C.msgKind="ok";render()}).catch(e=>{C.msg=errText(e);C.msgKind="bad";render()})}

/* ---------- THÔNG BÁO LỚP ---------- */
function vClassNotices(c){const st=TC(),me=meUser(),list=Object.values(NOTICES).filter(n=>(n.scope&&n.scope.classId===c.id)||(n.by===me.id&&n.scope&&n.scope.type==="users"&&(n.classId===c.id))).sort((a,b)=>(b.at||0)-(a.at||0));
  return `<div class="sec-h"><h2>Thông báo lớp ${esc(c.name||c.id)}</h2><p>Gửi cho học sinh và/hoặc phụ huynh của lớp.</p></div>${roleMsg(st)}
  <div class="stbox ntform"><div class="sfrow"><fieldset class="sf ntroles"><legend>Gửi tới</legend><div class="chips"><label class="chip"><input type="checkbox" class="tn-role" value="student" checked> Học sinh</label><label class="chip"><input type="checkbox" class="tn-role" value="parent" checked> Phụ huynh</label></div></fieldset></div>
   <label class="sf"><span>Tiêu đề</span><input id="tn-title" data-keep maxlength="120" placeholder="Ví dụ: Buổi thứ Bảy học bù"></label>
   <label class="sf"><span>Nội dung</span><textarea id="tn-body" data-keep rows="3" maxlength="2000"></textarea></label>
   <div class="stactions"><button class="btn" data-act="tn-send" data-id="${esc(c.id)}">${icn("bell")}Gửi thông báo lớp</button></div></div>
  <div class="ntlist" style="margin-top:16px">${list.map(n=>noticeItem(n,true,true)).join("")||`<p class="muted small">Chưa có thông báo của lớp.</p>`}</div>`}

/* ---------- trang "Lớp của tôi": thanh mục con ---------- */
const TC_SUBS=[["overview","Tổng quan lớp"],["gradebook","Sổ điểm"],["attendance","Điểm danh"],["sessions","Lịch dạy"],["comments","Nhận xét"],["notices","Thông báo lớp"]];
function tcSub(){const st=TC();return TC_SUBS.some(x=>x[0]===st.sub)?st.sub:"overview"}
function tcSubtabs(){const cur=tcSub();return `<div class="tabs subtabs noprint" role="group" aria-label="Mục của lớp">${TC_SUBS.map(([id,n])=>`<button data-act="tc-sub" data-id="${id}" aria-pressed="${cur===id}">${n}</button>`).join("")}</div>`}
function tcSubBody(c){const s=tcSub();return s==="gradebook"?gbView(c):s==="attendance"?vAttendance(c):s==="sessions"?vSessions(c):s==="comments"?vComments(c):s==="notices"?vClassNotices(c):""}

/* ---------- GIÁO VIÊN: Hôm nay ---------- */
function overdueKids(a){const c=CLASSES[a.classId];if(!c||!a.due||a.due>=isoD())return [];const tg=classStudents(c).filter(k=>!(a.uids&&a.uids.length)||a.uids.includes(k.id));
  return tg.filter(k=>asgEntries(k,"all").some(x=>x.a.id===a.id&&!x.done))}
function vTeacherToday(){const M=SM(),cs=myClasses(),cids=cs.map(c=>c.id),me=meUser(),T=M.TE[me.id]||{pend:[],old:[]},today=isoD();
  const sessT=Object.values(SESS).filter(s=>cids.includes(s.classId)&&s.date===today),sessN=nextSessions(cids,4).filter(s=>s.date!==today);
  const attn=Object.values(M.ST).filter(s=>s.alerts.length&&s.classes.some(c=>cids.includes(c.id))).sort((a,b)=>b.level-a.level);
  const overA=Object.values(ASSIGNMENTS).filter(a=>cids.includes(a.classId)&&a.due&&a.due<today).map(a=>({a,ks:overdueKids(a)})).filter(x=>x.ks.length);
  const un=unreadNotices().length,grades=[...new Set(cs.map(c=>+c.grade).filter(Boolean))];
  return `<section class="greet"><div><h1>Hôm nay</h1><p>${dowName(today)}, ${dmy(today)} · ${cs.length} lớp phụ trách</p></div></section>
  <div class="kpis"><div class="stat"><b>${T.pend.length}</b><span>bài chờ chấm${T.old.length?" · "+T.old.length+" quá 3 ngày":""}</span></div><div class="stat"><b>${sessT.length}</b><span>buổi dạy hôm nay</span></div><div class="stat"><b>${attn.length}</b><span>học sinh cần chú ý</span></div><div class="stat"><b>${un}</b><span>thông báo chưa đọc</span></div></div>
  ${noticeStrip()}
  <div class="hqgrid"><div class="hqmain">
   <section class="stbox todo"><h2>Việc cần làm</h2><ul class="todol">
    ${sessT.map(s=>`<li>${icn("clock","sm")}<span><b>Dạy ${esc((CLASSES[s.classId]||{}).name||s.classId)} lúc ${esc(s.start||"")}: ${esc(s.title||"")}</b><small>${s.status==="taught"?"Đã ghi đã dạy":"Sau buổi: điểm danh và ghi nhận xét buổi"}</small></span><span class="stbtns"><button class="btn small" data-act="td-go" data-c="${esc(s.classId)}" data-sub="attendance" data-d="${esc(s.date)}">Điểm danh</button><button class="btn ghost small" data-act="td-go" data-c="${esc(s.classId)}" data-sub="sessions">Lịch dạy</button></span></li>`).join("")}
    ${cs.map(c=>{const n=T.pend.filter(s=>classStudents(c).some(k=>k.id===s.uid)).length;return n?`<li>${icn("pen","sm")}<span><b>Chấm ${n} bài của ${esc(c.name||c.id)}</b><small>Tự luận đề kỳ, đề ôn tập, dự án</small></span><button class="btn small" data-act="td-go" data-c="${esc(c.id)}" data-sub="overview" data-to="grading">Chấm bài</button></li>`:""}).join("")}
    ${overA.map(x=>`<li>${icn("alert","sm")}<span><b>${x.ks.length} em quá hạn: ${esc(asgName(x.a))}</b><small>${esc((CLASSES[x.a.classId]||{}).name||"")} · hạn ${fmtDay(x.a.due)}${x.a.remindedAt?" · đã nhắc "+fmtDate(x.a.remindedAt):""}</small></span><button class="btn ghost small" data-act="tc-remind" data-id="${esc(x.a.id)}">Nhắc học sinh</button></li>`).join("")}
    ${!sessT.length&&!T.pend.length&&!overA.length?`<li class="muted">Hôm nay không có việc tồn đọng.</li>`:""}</ul></section>
   <section class="stbox attn"><div class="sec-h"><h2>Học sinh cần chú ý</h2></div>${attn.length?`<ul class="attl">${attn.slice(0,10).map(s=>`<li>${lvPill(s.level)}<span>${stuLink(s)}<small>${esc(s.classes.map(c=>c.name||c.id).join(", "))} · ${s.alerts.map(a=>esc(a.t)).join(" · ")}</small></span></li>`).join("")}</ul>`:`<p class="muted small">Không có học sinh cần chú ý.</p>`}</section></div>
   <aside class="hqside">${sessN.length?`<section class="stbox mini"><h2>Buổi dạy sắp tới</h2><ul class="upl">${sessN.map(s=>`<li class="up-sess"><span class="upd"><b>${dm(s.date)}</b><small>${dowName(s.date)}</small></span><span class="upt"><b>${esc((CLASSES[s.classId]||{}).name||"")}: ${esc(s.title||"")}</b><small>${esc(s.start||"")}</small></span></li>`).join("")}</ul></section>`:""}
    ${upcomingHTML(grades,[],{days:45,max:5,sess:0})}</aside></div>`}
function asgName(a){const ls_=(a.lessonIds||[]).map(lesById).filter(Boolean),its=a.items||[];const n=ls_.map(L=>stripTags(lesTitle(L))).concat(its.map(i=>i.title));return n.slice(0,2).join(" · ")+(n.length>2?" …":"")}
function remind(aid){const a=ASSIGNMENTS[aid],st=TC();if(!a)return;const ks=overdueKids(a);if(!ks.length){setMsg(st,"Không có học sinh quá hạn.","bad");return}
  noticeSend(st,{title:"Nhắc bài quá hạn",body:"Bài được giao “"+asgName(a)+"” đã quá hạn ngày "+fmtDay(a.due)+". Em hoàn thành sớm nhé.",scope:{type:"users",uids:ks.map(k=>k.id)},classId:a.classId,roles:[]},
    ()=>{const n=Object.assign({},a);delete n.id;n.remindedAt=Date.now();sdb().doc("assignments/"+aid).set(n).catch(()=>{})})}

/* ---------- sự kiện ---------- */
document.addEventListener("click",e=>{const b=e.target.closest("[data-act]");if(!b||b.tagName==="SELECT")return;const a=b.dataset.act,id=b.dataset.id;
  if(!/^(gb-|at-|ss-|cm-|tn-|td-|tc-sub|tc-remind)/.test(a))return;const st=TC(),c=tcClass();const G=st.gb||(st.gb={});
  if(a==="tc-sub"){st.sub=id;HQ().stu=null;render()}
  else if(a==="tc-remind"){remind(id)}
  else if(a==="td-go"){st.classId=b.dataset.c;st.sub=b.dataset.sub;st.assign=null;if(b.dataset.d){AT().date=b.dataset.d;AT().draft=null}S.ptab="class";go("parent");
    if(b.dataset.to==="grading")setTimeout(()=>{const el=document.querySelector(".grc");el&&el.scrollIntoView({block:"start"})},0)}
  else if(a==="gb-col-open"){G.newCol={kind:"p15",w:1,date:isoD()};render();setTimeout(()=>{const i=document.getElementById("gbc-name");i&&i.focus()},0)}
  else if(a==="gb-col-cancel"){G.newCol=null;render()}
  else if(a==="gb-col-save"){if(!c)return;const name=String((document.getElementById("gbc-name")||{}).value||"").trim(),kind=(document.getElementById("gbc-kind")||{}).value||"khac",w=+((document.getElementById("gbc-w")||{}).value||1),date=(document.getElementById("gbc-date")||{}).value||"";
    if(!name){G.msg="Hãy đặt tên cột.";G.msgKind="bad";render();return}const M=gbMeta(c,b.dataset.prog);
    G.newCol=null;gbMetaSave(c.id,b.dataset.prog,{cols:(M&&M.cols||[]).concat([{id:"c"+uid(),name:name.slice(0,30),kind,w:Math.max(1,Math.min(3,w)),date}])},"Đã thêm cột “"+name+"” (hệ số "+w+").")}
  else if(a==="gb-col-del"){G.delCol=id;render()}
  else if(a==="gb-col-delno"){G.delCol=null;render()}
  else if(a==="gb-col-delyes"){if(!c)return;const M=gbMeta(c,b.dataset.prog);G.delCol=null;gbMetaSave(c.id,b.dataset.prog,{cols:(M&&M.cols||[]).filter(x=>x.id!==id)},"Đã xóa cột.")}
  else if(a==="gb-lock"){G.lockAsk=true;render()}
  else if(a==="gb-lock-no"){G.lockAsk=false;render()}
  else if(a==="gb-lock-yes"){if(!c)return;G.lockAsk=false;gbMetaSave(c.id,b.dataset.prog,{locked:true,lockedAt:Date.now(),lockedBy:meUser().id},"Đã khóa sổ điểm.")}
  else if(a==="gb-unlock"){const cid=(document.getElementById("gbt")||{}).dataset;if(cid)gbMetaSave(cid.c,b.dataset.prog,{locked:false,lockedAt:null},"Đã mở khóa sổ điểm.")}
  else if(a==="gb-csv"){gbCSV(id,b.dataset.prog)}
  else if(a==="at-mark"){attReadNotes();const A=AT();if(!A.draft)return;const u=b.dataset.u;A.draft[u]=Object.assign({},A.draft[u],{s:b.dataset.v});render()}
  else if(a==="at-all"){if(!c)return;attReadNotes();const A=AT(),D=attDraft(c,A.date||isoD());classStudents(c).forEach(k=>{if(!D[k.id]||!D[k.id].s)D[k.id]=Object.assign({},D[k.id],{s:"p"})});render()}
  else if(a==="at-pick"){AT().date=id;AT().draft=null;render()}
  else if(a==="at-save"){if(!c)return;attReadNotes();const A=AT(),date=A.date||isoD(),D=attDraft(c,date),me=meUser(),sess=Object.values(SESS).find(s=>s.classId===c.id&&s.date===date);
    const ks=classStudents(c).filter(k=>D[k.id]&&D[k.id].s);if(!ks.length){setMsg(A,"Chưa đánh dấu học sinh nào.","bad");return}
    Promise.all(ks.map(k=>sdb().doc("attendance/"+c.id+"__"+date+"__"+k.id).set(Object.assign({classId:c.id,date,uid:k.id,s:D[k.id].s,note:String(D[k.id].note||"").slice(0,120),by:me.id,at:Date.now()},sess?{session:sess.id}:{}))))
      .then(()=>{A.draft=null;setMsg(A,"Đã lưu điểm danh "+ks.length+"/"+classStudents(c).length+" học sinh ngày "+dmy(date)+".","ok")}).catch(err=>setMsg(A,errText(err),"bad"))}
  else if(a==="ss-new"){st.sf={date:isoD()};st.msg="";render()}
  else if(a==="ss-cancel"){st.sf=null;render()}
  else if(a==="ss-save"){if(!c)return;const v=i=>String((document.getElementById(i)||{}).value||"").trim(),pl=v("ssf-plan"),date=v("ssf-date");
    if(!date){setMsg(st,"Hãy chọn ngày.","bad");return}const lbl=sessContentLabel(pl,c),title=v("ssf-title")||lbl||"Buổi học",me=meUser();
    const doc={classId:c.id,date,start:v("ssf-start"),end:v("ssf-end"),title:title.slice(0,120),note:v("ssf-note").slice(0,160),plan:pl?{ref:pl,label:lbl}:null,prog:pl.split("|")[1]||"",status:"planned",by:me.id,createdAt:Date.now()};
    sdb().doc("sessions/s"+uid()).set(doc).then(()=>{st.sf=null;setMsg(st,"Đã thêm buổi học ngày "+dmy(date)+".","ok")}).catch(err=>setMsg(st,errText(err),"bad"))}
  else if(a==="ss-taught"){st.rev=id;render();setTimeout(()=>{const t=document.getElementById("ss-rev");t&&t.focus()},0)}
  else if(a==="ss-rev-no"){st.rev=null;render()}
  else if(a==="ss-taught-save"){const s=SESS[id];if(!s)return;const t=document.getElementById("ss-rev"),n=Object.assign({},s);delete n.id;n.status="taught";n.review=String(t?t.value:"").trim().slice(0,600);n.taughtAt=Date.now();
    sdb().doc("sessions/"+id).set(n).then(()=>{st.rev=null;setMsg(st,"Đã ghi buổi "+dmy(s.date)+" là đã dạy.","ok")}).catch(err=>setMsg(st,errText(err),"bad"))}
  else if(a==="ss-att"){st.sub="attendance";AT().date=id;AT().draft=null;render()}
  else if(a==="ss-del"){sdb().doc("sessions/"+id).delete().then(()=>setMsg(st,"Đã xóa buổi học.","ok")).catch(err=>setMsg(st,errText(err),"bad"))}
  else if(a==="cm-per"){const C=st.cm||(st.cm={});C.per=id;C.msg="";render()}
  else if(a==="cm-sug"){const ta=document.getElementById("cm-"+b.dataset.u);if(ta){ta.value=(ta.value.trim()?ta.value.trim()+" ":"")+b.dataset.t;ta.focus()}}
  else if(a==="cm-save"){if(c)cmSave(c,[b.dataset.u])}
  else if(a==="tn-send"){const roles=[...document.querySelectorAll(".tn-role")].filter(x=>x.checked).map(x=>x.value);if(!roles.length){setMsg(st,"Chọn ít nhất học sinh hoặc phụ huynh.","bad");return}
    const title=String((document.getElementById("tn-title")||{}).value||"").trim().slice(0,120),body=String((document.getElementById("tn-body")||{}).value||"").trim().slice(0,2000);
    noticeSend(st,{title,body,scope:{type:"class",classId:id},roles},()=>{["tn-title","tn-body"].forEach(i=>{const el=document.getElementById(i);if(el)el.value=""})})}});
document.addEventListener("change",e=>{const t=e.target;
  if(t.classList&&t.classList.contains("gbin")){gbSaveCell(t);return}
  const a=t.dataset&&t.dataset.act;if(a==="gb-prog"){const G=TC().gb||(TC().gb={});G.prog=t.value;render()}
  else if(a==="at-date"){attReadNotes();AT().date=t.value||isoD();AT().draft=null;render()}});
/* nhập nhanh bằng bàn phím: Enter/↓ xuống, ↑ lên, ←/→ sang cột khi con trỏ ở mép ô */
document.addEventListener("keydown",e=>{const t=e.target;if(!(t.classList&&t.classList.contains("gbin")))return;let r=+t.dataset.r,ci=+t.dataset.ci,dr=0,dc=0;
  if(e.key==="Enter"||e.key==="ArrowDown")dr=e.shiftKey&&e.key==="Enter"?-1:1;else if(e.key==="ArrowUp")dr=-1;
  else if(e.key==="ArrowRight"&&t.selectionStart===t.value.length)dc=1;else if(e.key==="ArrowLeft"&&t.selectionStart===0)dc=-1;else return;
  const all=[...document.querySelectorAll(".gbin")];let nx=null;
  if(dr){nx=all.find(x=>+x.dataset.r===r+dr&&+x.dataset.ci===ci)}else{const row=all.filter(x=>+x.dataset.r===r).sort((a,b)=>a.dataset.ci-b.dataset.ci),i=row.indexOf(t);nx=row[i+dc]}
  e.preventDefault();if(nx){nx.focus();nx.select()}else t.blur()});
