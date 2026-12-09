/* ===================== VAI TRÒ: PHỤ HUYNH · GIÁO VIÊN · QUẢN TRỊ ===================== */
/* S.who = {kid} (học sinh) | {parent:true, role:"parent"|"teacher"|"admin", uid} (trang quản lý, view "parent") */
const ROLE_NAMES={admin:"Quản trị",principal:"Hiệu trưởng",teacher:"Giáo viên",parent:"Phụ huynh",student:"Học sinh"};
function roleName(r){return ROLE_NAMES[r]||"Phụ huynh"}
function roleShort(r){return {admin:"Q",principal:"HT",teacher:"GV",parent:"PH",student:"HS"}[r]||"P"}
function meUser(){if(!S.who)return null;const id=S.who.uid||S.who.kid;return USERS[id]||(window.STORE&&STORE.auth.current())||null}
function myRole(){const u=meUser();return u?u.role:(S.who&&S.who.parent?"parent":"student")}
const sdb=()=>window.STORE?STORE.db:db;
function classList(){return Object.values(CLASSES).sort((a,b)=>(a.grade||0)-(b.grade||0)||String(a.name||a.id).localeCompare(String(b.name||b.id),"vi"))}
function myClasses(){const u=meUser();if(!u)return [];if(u.role==="admin"||u.role==="principal")return classList();
  if(u.role==="parent"){const ids=new Set();(u.childIds||[]).forEach(c=>{const k=USERS[c];(k&&k.classIds||[]).forEach(x=>ids.add(x))});return classList().filter(c=>ids.has(c.id))}
  const mine=new Set(u.classIds||[]);return classList().filter(c=>mine.has(c.id)||(c.teacherIds||[]).includes(u.id)||(c.studentIds||[]).includes(u.id))}
function classStudents(c){if(!c)return [];const ids=new Set(c.studentIds||[]);ACCOUNTS.forEach(k=>{if((k.classIds||[]).includes(c.id))ids.add(k.id)});
  return [...ids].map(kidById).filter(Boolean).sort((a,b)=>String(a.name).localeCompare(String(b.name),"vi"))}
function learnersFor(){const u=meUser();if(!u)return [];if(u.role==="admin"||u.role==="principal")return ACCOUNTS.slice();
  if(u.role==="parent")return (u.childIds||[]).map(kidById).filter(Boolean);
  if(u.role==="teacher"){const seen=new Set(),out=[];myClasses().forEach(c=>classStudents(c).forEach(k=>{if(!seen.has(k.id)){seen.add(k.id);out.push(k)}}));return out}
  return []}
const fmtDay=ts=>{if(!ts)return "";const d=new Date(ts);return isNaN(d)?"":d.toLocaleDateString("vi-VN",{day:"2-digit",month:"2-digit",year:"numeric"})};
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);

/* ---------- tab của trang quản lý ---------- */
function roleTabs(){const r=myRole();
  /* v6: hiệu trưởng 7 trang; quản trị thấy thêm mọi trang của hiệu trưởng; giáo viên có trang "Hôm nay" */
  return r==="admin"?[["users","Người dùng"],["classes","Quản lý lớp"],["studio","Xưởng soạn bài"],["progress","Tiến độ"],["exams","Đề kiểm tra"],["settings","Cài đặt"]].concat(PRINCIPAL_TABS)
   :r==="principal"?PRINCIPAL_TABS.concat([["progress","Tiến độ"]])
   :r==="teacher"?[["class","Lớp của tôi"],["today","Hôm nay"],["progress","Tiến độ"]]:[["week","Tuần này của con"],["progress","Tiến độ"]]}
function curTab(){const t=roleTabs().map(x=>x[0]);return t.includes(S.ptab)?S.ptab:t[0]}
function ptabsHTML(){const tabs=roleTabs();if(tabs.length<2)return "";const cur=curTab();const n=Object.keys(EXT.ldocs).length;
  /* v4: thanh này nằm trong khung ứng dụng (sidebar desktop / bottom-nav mobile) */
  return `<nav class="ptabs" aria-label="${myRole()==="admin"?"Quản trị":myRole()==="principal"?"Trang hiệu trưởng":myRole()==="teacher"?"Trang giáo viên":"Trang phụ huynh"}">${tabs.map(([id,nm])=>`<button data-act="ptab" data-id="${id}" aria-pressed="${cur===id}" title="${nm}"${cur===id?' aria-current="page"':""}>${navLabel(id,nm)}${id==="studio"&&n?`<small class="nbadge">${n}</small>`:""}</button>`).join("")}</nav>`}
function vParent(){const t=curTab();
  const V6={hq:vHQ,hclasses:vHQClasses,teachers:vHQTeachers,students:vHQStudents,reports:vHQReports,notices:vHQNotices,plan:vHQPlan,today:vTeacherToday};
  const body=V6[t]?V6[t]():t==="studio"?vStudio():t==="users"?vAdminUsers():t==="classes"?vAdminClasses():t==="settings"?vAdminSettings():t==="class"?vTeacher():t==="week"?vParentWeek():t==="exams"?vAdminExams():vParentProgress();
  return `${header()}${body}`}
function roleMsg(st){return st&&st.msg?`<p class="stmsg ${st.msgKind||""}" role="status">${esc(st.msg)}</p>`:""}
function setMsg(st,m,k){st.msg=m;st.msgKind=k||"";render()}
function errText(e){return e&&e.code==="permission-denied"?"Tài khoản này không có quyền thực hiện thao tác.":(e&&e.message)||"Chưa thực hiện được."}

/* ---------- GIÁO VIÊN: Lớp của tôi ---------- */
const TC=()=>S.tc||(S.tc={classId:null,assign:null,msg:"",msgKind:"",confirmDel:null});
function tcClass(){const cs=myClasses();const st=TC();if(!cs.length)return null;if(!st.classId||!cs.some(c=>c.id===st.classId))st.classId=cs[0].id;return CLASSES[st.classId]}
/* v3: bài được giao, trang Lớp của tôi, giao bài mở rộng → js/86-manage.js */

/* ---------- QUẢN TRỊ ---------- */
const AD=()=>S.ad||(S.ad={msg:"",msgKind:"",pwFor:null,newUser:null,csv:"",csvRes:null,newClass:null,confirmDel:null,cmsg:"",cmsgKind:"",smsg:"",smsgKind:""});
function userRow(u){const st=AD();const cls=(u.classIds||[]).map(c=>CLASSES[c]?CLASSES[c].name||c:c).join(", ");
  const kids=u.role==="parent"?(u.childIds||[]).map(c=>USERS[c]?USERS[c].name:c).join(", "):"";
  return `<tr class="${u.locked?"off":""}"><td><b>${esc(u.code||u.id)}</b></td><td>${esc(u.name)}${u.locked?` <span class="pill">Đã khóa</span>`:""}</td><td>${roleName(u.role)}${u.mode==="adult"?" (người lớn)":""}</td>
   <td>${esc(cls||kids||"—")}</td><td class="num">${u.birthYear||"—"}</td>
   <td><div class="adact">${st.pwFor===u.id?`<span class="confirm"><input type="password" id="ad-pw" placeholder="Mật khẩu mới" aria-label="Mật khẩu mới" style="width:130px"><button class="btn small" data-act="ad-pw-save" data-id="${esc(u.id)}">Lưu</button><button class="btn ghost small" data-act="ad-pw-cancel">Thôi</button></span>`
     :`<button class="btn ghost small" data-act="ad-pw" data-id="${esc(u.id)}">Đặt lại mật khẩu</button>`}
    ${u.role==="admin"?"":`<button class="btn ghost small" data-act="ad-lock" data-id="${esc(u.id)}" data-v="${u.locked?"0":"1"}">${u.locked?"Mở khóa":"Khóa"}</button>`}
    ${u.role==="admin"?"":st.confirmDel==="u:"+u.id?`<span class="confirm">Xóa?<button class="btn small" data-act="ad-user-delyes" data-id="${esc(u.id)}">Xóa</button><button class="btn ghost small" data-act="ad-delno">Thôi</button></span>`:`<button class="btn ghost small" data-act="ad-user-del" data-id="${esc(u.id)}">Xóa</button>`}</div></td></tr>`}
function vAdminUsers(){const st=AD();const users=Object.values(USERS).sort((a,b)=>["admin","principal","teacher","student","parent"].indexOf(a.role)-["admin","principal","teacher","student","parent"].indexOf(b.role)||String(a.code||a.id).localeCompare(String(b.code||b.id)));
  const N=st.newUser,cs=classList(),students=ACCOUNTS.filter(k=>!k.mode);
  return `<section class="greet"><div><h1>Người dùng</h1><p>${users.length} tài khoản · ${users.filter(u=>u.role==="principal").length} hiệu trưởng · ${users.filter(u=>u.role==="student").length} học sinh · ${users.filter(u=>u.role==="teacher").length} giáo viên · ${users.filter(u=>u.role==="parent").length} phụ huynh</p></div>
   <div class="stbtns"><button class="btn" data-act="ad-user-new">＋ Tạo tài khoản</button><button class="btn ghost" data-act="ad-csv-open">Nhập CSV</button></div></section>
  ${roleMsg(st)}
  ${N?`<div class="stbox"><h2>Tài khoản mới</h2>
   <p class="muted small">Các ô có dấu <span aria-hidden="true">*</span> là bắt buộc.</p>
   <div class="sfrow" id="ad-newform"><div class="sf"><label for="adf-code">Mã đăng nhập <span aria-hidden="true">*</span></label><input id="adf-code" data-f="code" data-adf="1" required pattern="[A-Za-z0-9._\\-]{2,30}" autocapitalize="off" autocorrect="off" spellcheck="false" autocomplete="off" data-error="adf-code-err" aria-invalid="false" value="${esc(N.code||"")}" placeholder="hs011">
     <p class="ferr" id="adf-code-err">${icn("alert","sm")}<span>Lỗi: mã đăng nhập gồm 2–30 chữ cái không dấu, số, dấu chấm, gạch ngang hoặc gạch dưới.</span></p></div>
    <div class="sf"><label for="adf-name">Họ tên <span aria-hidden="true">*</span></label><input id="adf-name" data-f="name" data-adf="1" required maxlength="80" autocomplete="off" data-error="adf-name-err" aria-invalid="false" value="${esc(N.name||"")}" placeholder="Nguyễn Văn A">
     <p class="ferr" id="adf-name-err">${icn("alert","sm")}<span>Lỗi: hãy nhập họ tên.</span></p></div>
    <label class="sf"><span>Vai trò</span><select data-f="role" data-adf="1" data-rerender="1">${Object.entries(ROLE_NAMES).filter(([k])=>k!=="admin").map(([k,v])=>`<option value="${k}" ${k===(N.role||"student")?"selected":""}>${v}</option>`).join("")}<option value="admin" ${N.role==="admin"?"selected":""}>Quản trị</option></select></label>
    <div class="sf"><label for="adf-pw">Mật khẩu <span aria-hidden="true">*</span></label><input id="adf-pw" data-f="password" data-adf="1" required minlength="4" autocomplete="new-password" data-error="adf-pw-err" aria-invalid="false" value="${esc(N.password||"")}" placeholder="ít nhất 4 ký tự">
     <p class="ferr" id="adf-pw-err">${icn("alert","sm")}<span>Lỗi: mật khẩu cần ít nhất 4 ký tự.</span></p></div></div>
   <div class="sfrow">${["student","teacher"].includes(N.role||"student")?`<label class="sf"><span>Lớp</span><select data-f="classId" data-adf="1"><option value="">— chưa xếp lớp —</option>${cs.map(c=>`<option value="${esc(c.id)}" ${c.id===N.classId?"selected":""}>${esc(c.name||c.id)}</option>`).join("")}</select></label>`:""}
    ${(N.role||"student")==="student"?`<label class="sf"><span>Năm sinh</span><input type="number" min="1930" max="2030" data-f="birthYear" data-adf="1" value="${esc(N.birthYear||"")}" placeholder="2014"></label>
     <label class="sf"><span>Chế độ</span><select data-f="mode" data-adf="1"><option value="kid" ${N.mode!=="adult"?"selected":""}>Trẻ em</option><option value="adult" ${N.mode==="adult"?"selected":""}>Người lớn</option></select></label>
     <label class="sf"><span>Lớp Toán</span><select data-f="mathGrade" data-adf="1"><option value="">Tự chọn</option>${[6,7,8,9].map(g=>`<option value="${g}" ${+N.mathGrade===g?"selected":""}>Lớp ${g}</option>`).join("")}</select></label>`:""}
    ${N.role==="parent"?`<label class="sf"><span>Con (giữ Ctrl để chọn nhiều)</span><select multiple size="4" data-f="childIds" data-adf="1">${students.map(k=>`<option value="${esc(k.id)}" ${(N.childIds||[]).includes(k.id)?"selected":""}>${esc(k.name)} (${esc(k.code||k.id)})</option>`).join("")}</select></label>`:""}</div>
   <div class="stactions"><button class="btn" data-act="ad-user-save">Tạo tài khoản</button><button class="btn ghost" data-act="ad-user-cancel">Hủy</button></div></div>`:""}
  ${st.csvOpen?`<div class="stbox"><h2>Nhập CSV</h2><p class="muted small">Mỗi dòng: <code>code,name,role,password,class,birthYear</code> — role: student, teacher, parent, principal; class: mã lớp (nhiều lớp cách nhau bằng |). Dòng tiêu đề (bắt đầu bằng “code”) được bỏ qua.</p>
   <label class="sf"><span>Nội dung CSV</span><textarea id="ad-csv" class="stcode" rows="8" spellcheck="false" placeholder="hs011,Nguyễn Văn B,student,hs123,L6A,2015">${esc(st.csv||"")}</textarea></label>
   <div class="stactions"><button class="btn" data-act="ad-csv-save">Nhập</button><button class="btn ghost" data-act="ad-csv-cancel">Đóng</button></div>
   ${st.csvRes?`<ul class="stimp">${st.csvRes.created.map(u=>`<li class="ok"><span>✓</span><div><b>${esc(u.name)}</b> <small>${esc(u.code)} · ${roleName(u.role)}</small></div></li>`).join("")}${st.csvRes.errors.map(e=>`<li class="bad"><span>✗</span><div><b>Dòng ${e.line}</b> <small>${esc(e.text)}</small><ul><li>${esc(e.msg)}</li></ul></div></li>`).join("")}</ul>`:""}</div>`:""}
  <div class="ptable"><table class="cardtab usertab"><thead><tr><th>Mã</th><th>Tên</th><th>Vai trò</th><th>Lớp / Con</th><th>Năm sinh</th><th></th></tr></thead><tbody>${users.map(userRow).join("")}</tbody></table></div>`}
function vAdminClasses(){const st=AD(),cs=classList(),N=st.newClass;
  const teachers=Object.values(USERS).filter(u=>u.role==="teacher"),students=ACCOUNTS.filter(k=>!k.mode);
  return `<section class="greet"><div><h1>Lớp</h1><p>${cs.length} lớp · gán giáo viên, thêm hoặc bớt học sinh.</p></div><div class="stbtns"><button class="btn" data-act="ad-class-new">＋ Tạo lớp</button></div></section>
  ${st.cmsg?`<p class="stmsg ${st.cmsgKind||""}" role="status">${esc(st.cmsg)}</p>`:""}
  ${N?`<div class="stbox"><h2>Lớp mới</h2><div class="sfrow"><label class="sf"><span>Mã lớp</span><input data-f="id" data-adc="1" value="${esc(N.id||"")}" placeholder="L7A"></label><label class="sf"><span>Tên lớp</span><input data-f="name" data-adc="1" value="${esc(N.name||"")}" placeholder="Lớp 7A"></label><label class="sf"><span>Khối</span><input type="number" min="1" max="12" data-f="grade" data-adc="1" value="${esc(N.grade||"")}" placeholder="7"></label></div>
   <div class="stactions"><button class="btn" data-act="ad-class-save">Tạo lớp</button><button class="btn ghost" data-act="ad-class-cancel">Hủy</button></div></div>`:""}
  ${cs.map(c=>{const kids=classStudents(c),tids=c.teacherIds||[];const free=students.filter(k=>!kids.some(x=>x.id===k.id));
   return `<div class="stbox"><div class="sthead"><div><h2>${esc(c.name||c.id)} <small class="muted">${esc(c.id)}${c.grade?" · khối "+c.grade:""}</small></h2></div>
     ${st.confirmDel==="c:"+c.id?`<span class="confirm">Xóa lớp?<button class="btn small" data-act="ad-class-delyes" data-id="${esc(c.id)}">Xóa</button><button class="btn ghost small" data-act="ad-delno">Thôi</button></span>`:`<button class="btn ghost small" data-act="ad-class-del" data-id="${esc(c.id)}">Xóa lớp</button>`}</div>
    <div class="sfrow"><div class="sf"><span>Giáo viên</span><div class="chips">${tids.map(t=>`<span class="chip">${esc(USERS[t]?USERS[t].name:t)}<button class="x" data-act="ad-class-rmtc" data-id="${esc(c.id)}" data-u="${esc(t)}" aria-label="Bỏ giáo viên">✕</button></span>`).join("")}
      <select data-act="ad-class-addtc" data-id="${esc(c.id)}" aria-label="Thêm giáo viên"><option value="">＋ gán giáo viên…</option>${teachers.filter(t=>!tids.includes(t.id)).map(t=>`<option value="${esc(t.id)}">${esc(t.name)} (${esc(t.code||t.id)})</option>`).join("")}</select></div></div>
    <div class="sf"><span>Học sinh (${kids.length})</span><div class="chips">${kids.map(k=>`<span class="chip">${esc(k.name)}<small class="muted"> ${esc(k.code||k.id)}</small><button class="x" data-act="ad-class-rmstu" data-id="${esc(c.id)}" data-u="${esc(k.id)}" aria-label="Bớt học sinh">✕</button></span>`).join("")}
      <select data-act="ad-class-addstu" data-id="${esc(c.id)}" aria-label="Thêm học sinh"><option value="">＋ thêm học sinh…</option>${free.map(k=>`<option value="${esc(k.id)}">${esc(k.name)} (${esc(k.code||k.id)})</option>`).join("")}</select></div></div>${classProgHTML(c)}</div>`}).join("")}
  ${cs.length?"":`<p class="muted">Chưa có lớp nào.</p>`}`}
function vAdminSettings(){const st=AD();const cur=(SETTINGS.center&&SETTINGS.center.name)||"";
  return `<section class="greet"><div><h1>Cài đặt</h1><p>Tên trung tâm hiện ở đầu trang và màn hình đăng nhập.</p></div></section>
  ${st.smsg?`<p class="stmsg ${st.smsgKind||""}" role="status">${esc(st.smsg)}</p>`:""}
  <div class="stbox"><label class="sf"><span>Tên trung tâm</span><input id="ad-center" maxlength="60" value="${esc(cur||centerName())}" placeholder="Trung tâm Tin – Toán"></label>
   <div class="stactions"><button class="btn" data-act="ad-settings-save">Lưu</button></div></div>
  <div class="note">Chế độ: <b>${window.STORE&&STORE.kind==="local"?"local (dữ liệu trong trình duyệt này)":"supabase"}</b>. ${window.STORE&&STORE.kind==="local"?`<button class="btn ghost small" data-act="ad-reset-demo">Xóa toàn bộ dữ liệu demo và nạp lại seed</button>`:""}</div>`}

/* ---------- sự kiện ---------- */
function tcForm(){const A=TC().assign;if(!A)return null;document.querySelectorAll('[data-f][data-tcf], .stbox [data-f="due"], .stbox [data-f="note"]').forEach(el=>{if(el.dataset.f!=="sel")A[el.dataset.f]=el.value});return A}
document.addEventListener("change",e=>{const t=e.target;if(!(t.dataset&&t.dataset.f))return;
  if(t.dataset.f==="gu"&&TC().assign){const A=TC().assign;A.uids=A.uids||{};A.uids[t.dataset.id]=t.checked;return}
  if(t.dataset.f==="sel"&&TC().assign){TC().assign.sel[t.dataset.id]=t.checked;const n=document.querySelector(".asgpick");const lbl=n&&n.previousElementSibling;if(lbl)lbl.textContent=`Chọn bài (${Object.keys(TC().assign.sel).filter(k=>TC().assign.sel[k]).length} đã chọn)`;return}
  if(t.dataset.tcf){const A=tcForm();if(A){if(["subj","kind","prog","track"].includes(t.dataset.f))A.sel={};if(t.dataset.f==="kind"&&["deot"].includes(A.kind))A.prog="toan";if(t.dataset.f==="prog")A.grade="";render()}return}
  if(t.dataset.adf){const N=AD().newUser;if(!N)return;N[t.dataset.f]=t.multiple?[...t.selectedOptions].map(o=>o.value):t.value;if(t.dataset.rerender)render();return}
  if(t.dataset.adc){const N=AD().newClass;if(N)N[t.dataset.f]=t.value}});
document.addEventListener("input",e=>{const t=e.target;if(t.id==="ad-csv"){AD().csv=t.value;return}
  if(t.dataset&&t.dataset.f&&t.dataset.adf){const N=AD().newUser;if(N&&!t.multiple)N[t.dataset.f]=t.value}
  if(t.dataset&&t.dataset.f&&t.dataset.adc){const N=AD().newClass;if(N)N[t.dataset.f]=t.value}});
document.addEventListener("change",e=>{const t=e.target;const a=t.dataset&&t.dataset.act;if(!a)return;
  if(a==="tc-class"){TC().classId=t.value;TC().assign=null;render()}
  else if(a==="ad-class-addtc"||a==="ad-class-addstu"){const c=CLASSES[t.dataset.id];const u=t.value;if(!c||!u)return;const k=a==="ad-class-addtc"?"teacherIds":"studentIds";
    const n=Object.assign({},c);n[k]=(c[k]||[]).concat(u);delete n.id;sdb().doc("classes/"+c.id).set(n).catch(err=>{AD().cmsg=errText(err);AD().cmsgKind="bad";render()})}});
document.addEventListener("click",e=>{
  const b=e.target.closest("[data-act]");if(!b||b.tagName==="SELECT")return;const a=b.dataset.act,id=b.dataset.id;
  if(!/^(tc-|ad-)/.test(a))return;
  const st=TC(),ad=AD();
  /* giáo viên */
  if(a==="tc-assign-open"){st.assign={kind:"part",subj:"pc",grade:"",due:"",note:"",sel:{}};st.msg="";render()}
  else if(a==="tc-assign-cancel"){st.assign=null;render()}
  else if(a==="tc-assign-save"){const A=tcForm(),c=tcClass();if(!A||!c)return;const B=tcAssignBuild(A),n=B.lessonIds.length+B.items.length;
    if(!n){setMsg(st,"Hãy chọn ít nhất một bài.","bad");return}
    const me=meUser();const doc={classId:c.id,lessonIds:B.lessonIds,due:A.due||null,note:String(A.note||"").slice(0,160),by:me?me.id:null,createdAt:Date.now()};if(B.items.length)doc.items=B.items;
    if(A.who==="group"){const us=Object.keys(A.uids||{}).filter(k=>A.uids[k]);if(!us.length){setMsg(st,"Hãy chọn ít nhất một học sinh trong nhóm.","bad");return}doc.uids=us} /* v6: giao cho nhóm */
    sdb().doc("assignments/"+uid()).set(doc).then(()=>{st.assign=null;setMsg(st,"Đã giao "+n+" mục cho "+(doc.uids?doc.uids.length+" học sinh lớp ":"")+(c.name||c.id)+".","ok")}).catch(err=>setMsg(st,errText(err),"bad"))}
  else if(a==="tc-asg-del"){st.confirmDel=id;render()}
  else if(a==="tc-asg-delno"){st.confirmDel=null;render()}
  else if(a==="tc-asg-delyes"){st.confirmDel=null;sdb().doc("assignments/"+id).delete().then(()=>setMsg(st,"Đã thu hồi bài giao.","ok")).catch(err=>setMsg(st,errText(err),"bad"))}
  /* quản trị: người dùng */
  else if(a==="ad-user-new"){ad.newUser={role:"student",mode:"kid"};ad.msg="";render()}
  else if(a==="ad-user-cancel"){ad.newUser=null;render()}
  else if(a==="ad-user-save"){const N=ad.newUser;if(!N)return;document.querySelectorAll("[data-f][data-adf]").forEach(el=>{N[el.dataset.f]=el.multiple?[...el.selectedOptions].map(o=>o.value):el.value});
    if(typeof MWG!=="undefined"&&!MWG.checkFields(document.querySelectorAll("#ad-newform [data-adf]")))return; /* v6 MWG: báo lỗi tại ô, aria-invalid + focus ô đầu tiên */
    const o={code:N.code,name:N.name,role:N.role||"student",password:N.password,classIds:N.classId?[N.classId]:[],childIds:N.childIds||[],birthYear:N.birthYear,mode:N.mode,mathGrade:N.mathGrade};
    STORE.admin.createUser(o).then(u=>{ad.newUser=null;setMsg(ad,"Đã tạo tài khoản "+u.code+" ("+u.name+").","ok")}).catch(err=>setMsg(ad,errText(err),"bad"))}
  else if(a==="ad-csv-open"){ad.csvOpen=true;ad.csvRes=null;render()}
  else if(a==="ad-csv-cancel"){ad.csvOpen=false;render()}
  else if(a==="ad-csv-save"){const ta=document.getElementById("ad-csv");const txt=ta?ta.value:ad.csv;ad.csv=txt;
    STORE.admin.importCSV(txt).then(r=>{ad.csvRes=r;if(r.created.length)ad.csv="";setMsg(ad,"Đã tạo "+r.created.length+" tài khoản"+(r.errors.length?", "+r.errors.length+" dòng lỗi.":"."),r.errors.length?"bad":"ok")}).catch(err=>setMsg(ad,errText(err),"bad"))}
  else if(a==="ad-pw"){ad.pwFor=id;render();setTimeout(()=>{const i=document.getElementById("ad-pw");i&&i.focus()},0)}
  else if(a==="ad-pw-cancel"){ad.pwFor=null;render()}
  else if(a==="ad-pw-save"){const i=document.getElementById("ad-pw");const np=i?i.value:"";STORE.admin.resetPassword(id,np).then(()=>{ad.pwFor=null;setMsg(ad,"Đã đặt lại mật khẩu cho "+id+".","ok")}).catch(err=>setMsg(ad,errText(err),"bad"))}
  else if(a==="ad-lock"){STORE.admin.setLocked(id,b.dataset.v==="1").then(()=>setMsg(ad,(b.dataset.v==="1"?"Đã khóa ":"Đã mở khóa ")+id+".","ok")).catch(err=>setMsg(ad,errText(err),"bad"))}
  else if(a==="ad-user-del"){ad.confirmDel="u:"+id;render()}
  else if(a==="ad-delno"){ad.confirmDel=null;render()}
  else if(a==="ad-user-delyes"){ad.confirmDel=null;STORE.admin.deleteUser(id).then(()=>setMsg(ad,"Đã xóa "+id+".","ok")).catch(err=>setMsg(ad,errText(err),"bad"))}
  /* quản trị: lớp */
  else if(a==="ad-class-new"){ad.newClass={};ad.cmsg="";render()}
  else if(a==="ad-class-cancel"){ad.newClass=null;render()}
  else if(a==="ad-class-save"){const N=ad.newClass;if(!N)return;document.querySelectorAll("[data-f][data-adc]").forEach(el=>{N[el.dataset.f]=el.value});
    const cid=String(N.id||"").trim().toUpperCase().replace(/[^A-Z0-9_-]/g,"");if(!cid){ad.cmsg="Mã lớp chỉ gồm chữ, số, gạch.";ad.cmsgKind="bad";render();return}
    if(CLASSES[cid]){ad.cmsg="Mã lớp "+cid+" đã có.";ad.cmsgKind="bad";render();return}
    const cg=N.grade?+N.grade:undefined;sdb().doc("classes/"+cid).set(Object.assign({name:String(N.name||cid).trim(),teacherIds:[],studentIds:[],programs:cg>=6&&cg<=8?["toan","tin"]:cg===9?["toan"]:[],tracks:[],createdAt:Date.now()},cg?{grade:cg}:{})).then(()=>{ad.newClass=null;ad.cmsg="Đã tạo lớp "+cid+".";ad.cmsgKind="ok";render()}).catch(err=>{ad.cmsg=errText(err);ad.cmsgKind="bad";render()})}
  else if(a==="ad-class-del"){ad.confirmDel="c:"+id;render()}
  else if(a==="ad-class-delyes"){ad.confirmDel=null;sdb().doc("classes/"+id).delete().then(()=>{ad.cmsg="Đã xóa lớp "+id+".";ad.cmsgKind="ok";render()}).catch(err=>{ad.cmsg=errText(err);ad.cmsgKind="bad";render()})}
  else if(a==="ad-class-rmtc"||a==="ad-class-rmstu"){const c=CLASSES[id];if(!c)return;const k=a==="ad-class-rmtc"?"teacherIds":"studentIds";const n=Object.assign({},c);n[k]=(c[k]||[]).filter(x=>x!==b.dataset.u);delete n.id;
    if(a==="ad-class-rmstu"){const u=USERS[b.dataset.u];if(u&&(u.classIds||[]).includes(id))STORE.admin.updateUser(u.id,{classIds:(u.classIds||[]).filter(x=>x!==id)}).catch(()=>{})}
    sdb().doc("classes/"+id).set(n).catch(err=>{ad.cmsg=errText(err);ad.cmsgKind="bad";render()})}
  /* quản trị: cài đặt */
  else if(a==="ad-settings-save"){const i=document.getElementById("ad-center");const name=String(i?i.value:"").trim().slice(0,60);if(!name){ad.smsg="Tên trung tâm không được để trống.";ad.smsgKind="bad";render();return}
    sdb().doc("settings/center").set({name,updatedAt:Date.now()}).then(()=>{ad.smsg="Đã lưu tên trung tâm.";ad.smsgKind="ok";render()}).catch(err=>{ad.smsg=errText(err);ad.smsgKind="bad";render()})}
  else if(a==="ad-reset-demo"){if(STORE.admin.resetAll){STORE.admin.resetAll();S.who=null;S.ad=null;go("login")}}
});
