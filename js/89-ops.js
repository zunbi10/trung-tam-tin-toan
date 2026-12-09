/* ===================== v7c: VẬN HÀNH TRUNG TÂM =====================
   Tuyển sinh & xếp lớp · lên lớp cuối năm (hoàn tác được) · thời khoá biểu tuần (phát hiện trùng) · sổ học phí (CHỈ ghi sổ, in phiếu thu A5)
   · phiếu báo kết quả cuối kỳ (A4, giáo viên lập, hiệu trưởng duyệt, phụ huynh xem sau khi duyệt).
   Collection (docs/KIEN-TRUC.md mục v7c): admissions, timetable, fees, reports, opslog. Quyền: js/store/local.js + supabase/schema.sql mục v7c.
   Nạp sau js/88-teach.js, trước js/90-events.js; bọc roleTabs/vParent/v6Subscribe/stuSideHTML/vTeacherToday/vAdultHome (không sửa file cũ). */
const ADM={},TTB={},FEES={},RCS={},OPSLOG={};

/* ---------- 0. tiện ích ---------- */
const DOWN=["","Thứ Hai","Thứ Ba","Thứ Tư","Thứ Năm","Thứ Sáu","Thứ Bảy","Chủ nhật"];
const isoDow=iso=>{const g=new Date(iso+"T00:00").getDay();return g===0?7:g};
/* tiền: 1.200.000 ₫ (dấu chấm phân cách nghìn, không phụ thuộc ICU của trình duyệt) */
const vnd=n=>{n=Math.round(+n||0);return (n<0?"−":"")+String(Math.abs(n)).replace(/\B(?=(\d{3})+(?!\d))/g,".")+" ₫"};
const parseVnd=t=>{const d=String(t==null?"":t).replace(/[^\d]/g,"").slice(0,12);return d?+d:0};
/* số tiền bằng chữ tiếng Việt: 0 → "Không đồng"; 1.005.000 → "Một triệu không trăm linh năm nghìn đồng"; tối đa 999.999.999.999 */
const DGW=["không","một","hai","ba","bốn","năm","sáu","bảy","tám","chín"];
function read3(n,full){const h=Math.floor(n/100),t=Math.floor(n/10)%10,u=n%10,o=[];
  if(h||full)o.push(DGW[h],"trăm");
  if(t===0){if(u){if(h||full)o.push("linh");o.push(DGW[u])}}
  else if(t===1){o.push("mười");if(u===5)o.push("lăm");else if(u)o.push(DGW[u])}
  else{o.push(DGW[t],"mươi");if(u===1)o.push("mốt");else if(u===4)o.push("tư");else if(u===5)o.push("lăm");else if(u)o.push(DGW[u])}
  return o.join(" ")}
function vndWords(n){n=Math.floor(Math.abs(+n||0));if(!n)return "Không đồng";if(n>=1e12)return vnd(n);
  const g=[];let x=n;while(x>0){g.push(x%1000);x=Math.floor(x/1000)}const U=["","nghìn","triệu","tỷ"],top=g.length-1,p=[];
  for(let i=top;i>=0;i--){if(!g[i])continue;p.push(read3(g[i],i<top)+(U[i]?" "+U[i]:""))}
  const s=p.join(" ");return s.charAt(0).toUpperCase()+s.slice(1)+" đồng"}
const opName=id=>(USERS[id]||{}).name||"";
const ttTeacher=r=>opName(r.teacherId)||r.teacherName||""; /* học sinh/phụ huynh không đọc được hồ sơ giáo viên → dùng tên lưu kèm buổi học */
const clsName=id=>CLASSES[id]?(CLASSES[id].name||id):(id||"—");
const isGrad=u=>!!u&&u.status==="graduated";
function opsSubscribe(){if(!window.STORE)return;const sd=STORE.db;
  const on=(col,obj)=>{try{sd.collection(col).onSnapshot(snap=>{Object.keys(obj).forEach(k=>delete obj[k]);snap.docs.forEach(d=>{const v=d.data();if(v)obj[d.id]=Object.assign({id:d.id},v)});render()},e=>console.warn(col,e))}catch(e){console.warn(col,e)}};
  on("admissions",ADM);on("timetable",TTB);on("fees",FEES);on("reports",RCS);on("opslog",OPSLOG)}
const _v6SubscribeV7c=v6Subscribe;
v6Subscribe=function(){_v6SubscribeV7c();opsSubscribe()};

/* trạng thái trang (đổi người đăng nhập → làm mới) */
function OPST(){const u=meUser(),id=u?u.id:null;if(!S.ops||S.ops.uid!==id)S.ops={uid:id,adm:{f:"",form:null,msg:"",msgKind:""},pr:{year:"",map:{},msg:"",msgKind:""},
  tt:{sub:"grid",f:"",form:null,force:false,msg:"",msgKind:"",kid:""},fee:{cls:"",per:"",st:"",bulk:null,pay:null,rcpt:null,msg:"",msgKind:""},
  rc:{cls:"",term:"",d:{},print:null,msg:"",msgKind:""}};return S.ops}
const isStaff=()=>["admin","principal"].includes(myRole());
function opMsg(st){return st&&st.msg?`<p class="stmsg ${st.msgKind||""}" role="status">${esc(st.msg)}</p>`:""}
function opSet(st,m,k){st.msg=m;st.msgKind=k||"";render()}

/* ---------- 1. điều hướng theo vai trò ---------- */
Object.assign(NAV_ICON,{admis:"flag",promote:"layers",tkb:"clock",fees:"list",rcards:"award"});
const _roleTabsV7c=roleTabs;
roleTabs=function(){const r=myRole(),t=_roleTabsV7c();
  if(r==="admin")return t.concat([["admis","Tuyển sinh"],["promote","Lên lớp"],["tkb","Thời khoá biểu"],["fees","Học phí"],["rcards","Phiếu báo kết quả"]]);
  if(r==="principal")return t.concat([["admis","Tuyển sinh"],["tkb","Thời khoá biểu"],["fees","Học phí"],["rcards","Phiếu báo kết quả"]]);
  if(r==="teacher")return t.concat([["tkb","Thời khoá biểu"],["rcards","Phiếu báo kết quả"]]);
  if(r==="parent")return t.concat([["tkb","Lịch học"],["fees","Học phí"],["rcards","Phiếu báo kết quả"]]);
  return t};
const OPS_TABS={admis:()=>vAdmissions(),promote:()=>vPromote(),tkb:()=>isStaff()?vTTStaff():vTTMine(),fees:()=>isStaff()?vFeesStaff():vFeesMine(),rcards:()=>vReportCards()};
const _vParentV7c=vParent;
vParent=function(){const t=curTab();if(OPS_TABS[t])return `${header()}${OPS_TABS[t]()}`;let h=_vParentV7c();
  if(t==="week")h=h.replace('<div class="noprint pwtop">','<div class="noprint pwtop">'+ttNextHTML(myTTRows(),{who:"parent"}));
  return h};
/* trang chủ: "Buổi học sắp tới" (từ thời khoá biểu) */
const _stuSideV7c=stuSideHTML;
stuSideHTML=function(k){return ttNextHTML(myTTRows(),{who:"student"})+_stuSideV7c(k)};
const _vTodayV7c=vTeacherToday;
vTeacherToday=function(){return _vTodayV7c().replace('<aside class="hqside">','<aside class="hqside">'+ttNextHTML(myTTRows(),{who:"teacher"}))};
const _vAdultHomeV7c=vAdultHome;
vAdultHome=function(){const h=_vAdultHomeV7c(),k=curKid(),n=k?Object.values(FEES).filter(f=>f.uid===k.id).length:0;
  return n?h+`<section class="stbox mini opsfeecard"><h2>Học phí của bạn</h2><p>${n} khoản đã ghi sổ · còn nợ ${vnd(feeOweSum(Object.values(FEES).filter(f=>f.uid===k.id)))}</p><div><button class="btn ghost" data-act="op-go" data-to="myfees">Xem học phí</button></div></section>`:h};

/* ---------- 2. hộp thoại (native <dialog>, nằm ngoài #app nên không bị vẽ lại; Esc đóng, focus trả về nút mở) ---------- */
function opsDlg(){let d=document.getElementById("opsdlg");if(d)return d;d=document.createElement("dialog");d.id="opsdlg";d.className="opsdlg";d.setAttribute("aria-labelledby","opsdlg-t");
  d.addEventListener("close",()=>{d.innerHTML=""});document.body.append(d);return d}
function opsDialogOpen(title,body){const d=opsDlg();d.innerHTML=`<h2 id="opsdlg-t">${title}</h2>${body}`;
  if(typeof d.showModal==="function"){if(!d.open)d.showModal()}else d.setAttribute("open","");
  const af=d.querySelector("[autofocus]");if(af)af.focus()}
function opsDialogClose(){const d=document.getElementById("opsdlg");if(d&&d.open){if(typeof d.close==="function")d.close();else{d.removeAttribute("open");d.innerHTML=""}}}
function opsDialogErr(m){const e=document.getElementById("opsdlg-err");if(e){e.textContent=m;e.hidden=!m}}

/* ---------- 3. TUYỂN SINH & XẾP LỚP ---------- */
const ADM_ST={new:"Mới",consulted:"Đã tư vấn",placed:"Đã xếp lớp",cancelled:"Huỷ"};
const ADM_PILL={new:"mid",consulted:"mid",placed:"ok",cancelled:"hi"};
function admPrograms(){return ["Toán","Tin học"].concat((CUR.tracks||[]).map(t=>t.title))}
function nextCode(prefix){let mx=0;Object.values(USERS).forEach(u=>{const m=String(u.code||u.id).match(new RegExp("^"+prefix+"(\\d+)$"));if(m)mx=Math.max(mx,+m[1])});return prefix+String(mx+1).padStart(3,"0")}
const genPw=()=>{const a="abcdefghjkmnpqrstuvwxyz23456789";let s="";for(let i=0;i<6;i++)s+=a[Math.floor(Math.random()*a.length)];return s};
/* gợi ý lớp: cùng khối, sĩ số ít trước; lớp khác xếp sau */
function admSuggest(grade){return classList().map(c=>({c,n:classStudents(c).length,same:+c.grade===+grade})).sort((a,b)=>(b.same-a.same)||(a.n-b.n)||String(a.c.id).localeCompare(String(b.c.id)))}
function vAdmissions(){const st=OPST().adm,all=Object.values(ADM).sort((a,b)=>(b.createdAt||0)-(a.createdAt||0)),list=st.f?all.filter(a=>a.status===st.f):all,F=st.form;
  const cnt=s=>all.filter(a=>a.status===s).length;
  return `<section class="greet"><div><h1>Tuyển sinh &amp; xếp lớp</h1><p>${all.length} hồ sơ · ${cnt("new")} mới · ${cnt("consulted")} đã tư vấn · ${cnt("placed")} đã xếp lớp. Thông tin liên hệ do trung tâm nhập, chỉ quản trị và hiệu trưởng xem.</p></div>
   <div class="stbtns"><button class="btn" data-act="op-adm-new">${icn("plus","sm")} Thêm hồ sơ</button></div></section>
  ${opMsg(st)}
  ${F?admFormHTML(F):""}
  <search class="sfrow opfilt noprint"><div class="sf sm"><label for="adm-f">Lọc theo trạng thái</label><select id="adm-f" data-op-filter="adm.f"><option value="">Tất cả (${all.length})</option>${Object.entries(ADM_ST).map(([k,v])=>`<option value="${k}" ${st.f===k?"selected":""}>${v} (${cnt(k)})</option>`).join("")}</select></div></search>
  <div class="ptable"><table class="optable cardtab" id="adm-table"><caption>Hồ sơ đăng ký${st.f?" · "+ADM_ST[st.f]:""}</caption>
   <thead><tr><th scope="col">Học sinh</th><th scope="col">Khối</th><th scope="col">Chương trình / khoá</th><th scope="col">Phụ huynh</th><th scope="col">Trạng thái</th><th scope="col">Ghi chú</th><th scope="col"><span class="sr">Thao tác</span></th></tr></thead>
   <tbody>${list.map(a=>`<tr data-id="${esc(a.id)}"><th scope="row">${esc(a.name)}<small class="muted"> · ${fmtDay(a.createdAt)}</small></th><td class="num">${a.grade?esc(a.grade):"Người lớn"}</td><td>${esc(a.program||"—")}</td>
     <td>${esc(a.parentName||"—")}${a.parentPhone?`<br><small class="muted">${esc(a.parentPhone)}</small>`:""}</td>
     <td>${a.status==="placed"||a.status==="cancelled"?`<span class="lvp ${ADM_PILL[a.status]}">${ADM_ST[a.status]}</span>${a.status==="placed"?`<br><small class="muted">${esc((USERS[a.uid]||{}).code||a.uid||"")} · ${esc(a.classId?clsName(a.classId):"chưa có lớp")}</small>`:""}`
       :`<label class="sr" for="adm-st-${esc(a.id)}">Trạng thái hồ sơ ${esc(a.name)}</label><select id="adm-st-${esc(a.id)}" data-act="op-adm-st" data-id="${esc(a.id)}">${["new","consulted","cancelled"].map(k=>`<option value="${k}" ${a.status===k?"selected":""}>${ADM_ST[k]}</option>`).join("")}</select>`}</td>
     <td class="wrap">${esc(a.note||"")}</td>
     <td><div class="adact">${a.status!=="placed"&&a.status!=="cancelled"?`<button class="btn small" data-act="op-adm-place" data-id="${esc(a.id)}">Xếp lớp</button>`:""}<button class="btn ghost small" data-act="op-adm-edit" data-id="${esc(a.id)}">Sửa</button></div></td></tr>`).join("")
     ||`<tr><td colspan="7" class="muted">Chưa có hồ sơ${st.f?" ở trạng thái này":""}.</td></tr>`}</tbody></table></div>`}
function admFormHTML(F){const g=F.grade==null?"":String(F.grade),progs=admPrograms();
  return `<form class="stbox opform" data-opform="adm" aria-labelledby="admf-h" novalidate><h2 id="admf-h">${F.id?"Sửa hồ sơ":"Hồ sơ đăng ký mới"}</h2>
   <p class="muted small">Ô có dấu <span aria-hidden="true">*</span> là bắt buộc. Chỉ nhập thông tin phụ huynh đồng ý cung cấp cho trung tâm.</p>
   <div class="sfrow"><div class="sf"><label for="admf-name">Họ tên học sinh <span aria-hidden="true">*</span></label><input id="admf-name" name="name" data-ob="adm" data-keep required maxlength="80" autocomplete="off" data-error="admf-name-err" aria-invalid="false" value="${esc(F.name||"")}">
     <p class="ferr" id="admf-name-err">${icn("alert","sm")}<span>Lỗi: hãy nhập họ tên học sinh.</span></p></div>
    <div class="sf"><label for="admf-grade">Lớp / khối <span aria-hidden="true">*</span></label><select id="admf-grade" name="grade" data-ob="adm" required data-error="admf-grade-err" aria-invalid="false"><option value="">— chọn —</option>${[6,7,8,9].map(x=>`<option value="${x}" ${g===String(x)?"selected":""}>Lớp ${x}</option>`).join("")}<option value="0" ${g==="0"?"selected":""}>Người lớn</option></select>
     <p class="ferr" id="admf-grade-err">${icn("alert","sm")}<span>Lỗi: hãy chọn lớp hoặc “Người lớn”.</span></p></div>
    <div class="sf"><label for="admf-prog">Chương trình / khoá muốn học</label><input id="admf-prog" name="program" data-ob="adm" data-keep list="admf-progs" maxlength="80" autocomplete="off" value="${esc(F.program||"")}"><datalist id="admf-progs">${progs.map(p=>`<option value="${esc(p)}"></option>`).join("")}</datalist></div></div>
   <div class="sfrow"><div class="sf"><label for="admf-pn">Họ tên phụ huynh</label><input id="admf-pn" name="parentName" data-ob="adm" data-keep maxlength="80" autocomplete="off" value="${esc(F.parentName||"")}"></div>
    <div class="sf"><label for="admf-pp">Số điện thoại phụ huynh</label><input id="admf-pp" name="parentPhone" data-ob="adm" data-keep type="tel" inputmode="tel" maxlength="20" autocomplete="off" pattern="[0-9 +.\\(\\)\\-]{8,20}" data-error="admf-pp-err" aria-invalid="false" value="${esc(F.parentPhone||"")}">
     <p class="ferr" id="admf-pp-err">${icn("alert","sm")}<span>Lỗi: số điện thoại gồm 8–20 chữ số (có thể có dấu cách, +, chấm, gạch).</span></p></div>
    <div class="sf"><label for="admf-trial">Mã tài khoản học thử (nếu có)</label><input id="admf-trial" name="trialCode" data-ob="adm" data-keep maxlength="30" autocapitalize="off" autocorrect="off" spellcheck="false" autocomplete="off" value="${esc(F.trialCode||"")}" aria-describedby="admf-trial-h"><small id="admf-trial-h" class="muted">Để dùng kết quả kiểm tra đầu vào khi xếp lớp.</small></div></div>
   <div class="sf"><label for="admf-note">Ghi chú</label><textarea id="admf-note" name="note" data-ob="adm" data-keep rows="2" maxlength="400">${esc(F.note||"")}</textarea></div>
   <div class="stactions"><button class="btn" type="submit">${F.id?"Lưu thay đổi":"Lưu hồ sơ"}</button><button class="btn ghost" type="button" data-act="op-adm-cancel">Huỷ</button></div></form>`}
function admSave(){const st=OPST().adm,F=st.form;if(!F)return;const me=meUser();
  const doc={name:String(F.name||"").trim().slice(0,80),grade:+F.grade||0,program:String(F.program||"").trim().slice(0,80),parentName:String(F.parentName||"").trim().slice(0,80),
    parentPhone:String(F.parentPhone||"").trim().slice(0,20),trialCode:String(F.trialCode||"").trim().toLowerCase().slice(0,30),note:String(F.note||"").trim().slice(0,400)};
  const old=F.id?ADM[F.id]:null,id=F.id||"adm"+uid();
  const full=Object.assign({},old||{status:"new",createdAt:Date.now(),by:me.id},doc);delete full.id;
  sdb().doc("admissions/"+id).set(full).then(()=>{st.form=null;opSet(st,(old?"Đã lưu hồ sơ ":"Đã thêm hồ sơ ")+doc.name+".","ok")}).catch(e=>opSet(st,errText(e),"bad"))}
function trialUser(a){const c=String(a&&a.trialCode||"").toLowerCase();if(!c)return null;return Object.values(USERS).find(u=>u.role==="student"&&String(u.code||u.id).toLowerCase()===c)||null}
function admPlaceOpen(id){const a=ADM[id];if(!a)return;const sug=admSuggest(a.grade),tu=trialUser(a),parents=Object.values(USERS).filter(u=>u.role==="parent").sort((x,y)=>String(x.name).localeCompare(String(y.name),"vi"));
  const first=a.grade?sug.find(x=>x.same):null;let plNote="";
  if(tu){const R=(progOf(tu.id).placement)||{},m=R["toan"+a.grade];if(m&&m.total){const w=(m.weak||[]).filter(x=>x.weak);plNote=`Kiểm tra kiến thức nền Toán lớp ${m.grade}: ${m.right}/${m.total} câu${w.length?" · nên ôn: "+w.map(x=>x.topic).join(", "):""}${m.right/m.total<0.5?" · kết quả thấp, cân nhắc lớp dưới hoặc lớp có sĩ số ít để kèm thêm":""}.`}}
  opsDialogOpen("Xếp lớp: "+esc(a.name),`<form class="opform" data-opform="place" data-id="${esc(id)}" novalidate>
   <p class="muted small">Khối ${a.grade||"người lớn"}${a.program?" · muốn học "+esc(a.program):""}. Gợi ý theo khối và sĩ số (lớp ít học sinh trước).</p>
   ${tu?`<div class="opnote"><b>Tài khoản học thử: ${esc(tu.code||tu.id)} · ${esc(tu.name)}</b>${plNote?`<p>${esc(plNote)}</p>`:""}${typeof plProfileHTML==="function"?plProfileHTML(tu.id):""}</div>`:""}
   <fieldset class="opfs"><legend>Lớp</legend><div class="opradios">${sug.map((x,i)=>`<label class="oprad"><input type="radio" name="classId" value="${esc(x.c.id)}" ${first&&first.c.id===x.c.id?"checked":""} required><span><b>${esc(x.c.name||x.c.id)}</b><small>Khối ${x.c.grade||"—"} · ${x.n} học sinh${(x.c.teacherIds||[]).length?" · "+esc((x.c.teacherIds||[]).map(opName).join(", ")):""}${first&&first.c.id===x.c.id?" · gợi ý":""}</small></span></label>`).join("")}
     <label class="oprad"><input type="radio" name="classId" value="" ${first?"":"checked"}><span><b>Chưa xếp lớp</b><small>Học viên người lớn hoặc học riêng</small></span></label></div></fieldset>
   <fieldset class="opfs"><legend>Tài khoản học sinh</legend>
    ${tu?`<div class="opradios"><label class="oprad"><input type="radio" name="acct" value="trial" checked><span><b>Dùng tài khoản học thử ${esc(tu.code||tu.id)}</b><small>Giữ tiến độ và kết quả kiểm tra đầu vào</small></span></label><label class="oprad"><input type="radio" name="acct" value="new"><span><b>Tạo tài khoản mới</b></span></label></div>`:`<input type="hidden" name="acct" value="new">`}
    <fieldset class="opsub" id="pl-newacct" ${tu?"disabled hidden":""}><legend class="sr">Tài khoản mới</legend><div class="sfrow"><div class="sf"><label for="pl-code">Mã đăng nhập <span aria-hidden="true">*</span></label><input id="pl-code" name="code" required pattern="[A-Za-z0-9._\\-]{2,30}" autocapitalize="off" autocorrect="off" spellcheck="false" autocomplete="off" value="${esc(nextCode("hs"))}" data-error="pl-code-err" aria-invalid="false"><p class="ferr" id="pl-code-err">${icn("alert","sm")}<span>Lỗi: 2–30 chữ cái không dấu, số, dấu chấm hoặc gạch.</span></p></div>
     <div class="sf"><label for="pl-pw">Mật khẩu <span aria-hidden="true">*</span></label><input id="pl-pw" name="password" required minlength="6" autocomplete="new-password" value="${esc(genPw())}" data-error="pl-pw-err" aria-invalid="false"><p class="ferr" id="pl-pw-err">${icn("alert","sm")}<span>Lỗi: mật khẩu cần ít nhất 6 ký tự.</span></p></div></div></fieldset></fieldset>
   <fieldset class="opfs"><legend>Tài khoản phụ huynh (tài khoản riêng)</legend><div class="opradios">
     <label class="oprad"><input type="radio" name="par" value="none" checked><span><b>Không tạo</b></span></label>
     <label class="oprad"><input type="radio" name="par" value="new"><span><b>Tạo tài khoản phụ huynh mới</b></span></label>
     ${parents.length?`<label class="oprad"><input type="radio" name="par" value="old"><span><b>Gắn với phụ huynh có sẵn</b></span></label>`:""}</div>
    <fieldset class="opsub" id="pl-parnew" disabled hidden><legend class="sr">Phụ huynh mới</legend><div class="sfrow"><div class="sf"><label for="pl-pname">Họ tên phụ huynh <span aria-hidden="true">*</span></label><input id="pl-pname" name="pname" required maxlength="80" autocomplete="off" value="${esc(a.parentName||"")}" data-error="pl-pname-err" aria-invalid="false"><p class="ferr" id="pl-pname-err">${icn("alert","sm")}<span>Lỗi: hãy nhập họ tên phụ huynh.</span></p></div>
     <div class="sf"><label for="pl-pcode">Mã đăng nhập <span aria-hidden="true">*</span></label><input id="pl-pcode" name="pcode" required pattern="[A-Za-z0-9._\\-]{2,30}" autocapitalize="off" autocorrect="off" spellcheck="false" autocomplete="off" value="${esc(nextCode("ph"))}" data-error="pl-pcode-err" aria-invalid="false"><p class="ferr" id="pl-pcode-err">${icn("alert","sm")}<span>Lỗi: 2–30 chữ cái không dấu, số, dấu chấm hoặc gạch.</span></p></div>
     <div class="sf"><label for="pl-ppw">Mật khẩu <span aria-hidden="true">*</span></label><input id="pl-ppw" name="ppassword" required minlength="6" autocomplete="new-password" value="${esc(genPw())}" data-error="pl-ppw-err" aria-invalid="false"><p class="ferr" id="pl-ppw-err">${icn("alert","sm")}<span>Lỗi: mật khẩu cần ít nhất 6 ký tự.</span></p></div></div></fieldset>
    ${parents.length?`<fieldset class="opsub" id="pl-parold" disabled hidden><legend class="sr">Phụ huynh có sẵn</legend><div class="sf"><label for="pl-pold">Phụ huynh</label><select id="pl-pold" name="pold">${parents.map(p=>`<option value="${esc(p.id)}">${esc(p.name)} (${esc(p.code||p.id)})</option>`).join("")}</select></div></fieldset>`:""}</fieldset>
   <p class="ferr show" id="opsdlg-err" role="alert" hidden></p>
   <div class="opdlgact"><button class="btn ghost" type="button" data-act="op-dlg-close" autofocus>Huỷ</button><button class="btn" type="submit">Xếp lớp</button></div></form>`)}
async function admPlace(form){const id=form.dataset.id,a=ADM[id],st=OPST().adm;if(!a)return;const fd=new FormData(form),cid=String(fd.get("classId")||""),acct=fd.get("acct")||"new",par=fd.get("par")||"none";
  if(typeof MWG!=="undefined"&&!MWG.checkFields(form.querySelectorAll("input,select")))return;
  const btn=form.querySelector('[type=submit]');if(btn)btn.disabled=true;
  try{let stu,pwShow="";const tu=trialUser(a);
    if(acct==="trial"&&tu){stu=tu;await STORE.admin.updateUser(tu.id,{classIds:[...new Set((tu.classIds||[]).filter(c=>CLASSES[c]).concat(cid?[cid]:[]))]})}
    else{const pw=String(fd.get("password")||"");stu=await STORE.admin.createUser({code:fd.get("code"),name:a.name,role:"student",password:pw,classIds:cid?[cid]:[],mode:a.grade?"kid":"adult",mathGrade:a.grade||undefined});pwShow=pw}
    let pmsg="",pid=null;
    if(par==="new"){const ppw=String(fd.get("ppassword")||""),p=await STORE.admin.createUser({code:fd.get("pcode"),name:fd.get("pname"),role:"parent",password:ppw,childIds:[stu.id]});pid=p.id;pmsg=` · phụ huynh ${p.code} (mật khẩu ${ppw})`}
    else if(par==="old"){const p=USERS[fd.get("pold")];if(p){await STORE.admin.updateUser(p.id,{childIds:[...new Set((p.childIds||[]).concat(stu.id))]});pid=p.id;pmsg=` · gắn với phụ huynh ${p.code||p.id}`}}
    const me=meUser(),doc=Object.assign({},a,{status:"placed",uid:stu.id,classId:cid||null,parentUid:pid,placedAt:Date.now(),placedBy:me.id});delete doc.id;
    await sdb().doc("admissions/"+id).set(doc);opsDialogClose();
    opSet(st,`Đã xếp lớp ${a.name}: tài khoản ${stu.code||stu.id}${pwShow?" (mật khẩu "+pwShow+")":""}${cid?" vào "+clsName(cid):" (chưa có lớp)"}${pmsg}. Ghi lại mật khẩu để trao cho gia đình.`,"ok")}
  catch(e){opsDialogErr(errText(e));if(btn)btn.disabled=false}}

/* ---------- 4. LÊN LỚP CUỐI NĂM (chỉ quản trị — đổi tài khoản và lớp) ---------- */
function curYear(){const P=plan();const ys=classList().map(c=>c.year).filter(Boolean).sort();return ys.length?ys[ys.length-1]:(P&&P.year)||(()=>{const d=new Date(),y=d.getMonth()>=7?d.getFullYear():d.getFullYear()-1;return y+"–"+(y+1)})()}
const nextYear=y=>{const m=String(y||"").match(/(\d{4})\D+(\d{4})/);return m?(+m[1]+1)+"–"+(+m[2]+1):""};
function prDefaultTarget(c){const g=+c.grade||0;if(g>=9)return "grad";if(!g)return "keep";const suf=String(c.id).replace(/^L?\d+/,""),want="L"+(g+1)+suf;
  if(CLASSES[want])return want;const o=classList().find(x=>+x.grade===g+1&&String(x.id).replace(/^L?\d+/,"")===suf);return o?o.id:"new:"+want}
function prTarget(c){const st=OPST().pr;return st.map[c.id]||prDefaultTarget(c)}
function prTargetName(t){return t==="grad"?"Đã ra trường (lưu trữ)":t==="keep"?"Giữ nguyên lớp":t.startsWith("new:")?"Lớp mới "+t.slice(4)+" (tạo khi chạy)":clsName(t)}
/* kế hoạch: mỗi học sinh → lớp mới (theo lớp nguồn); lớp → danh sách học sinh mới */
function prPlan(){const cs=classList(),tg={};cs.forEach(c=>tg[c.id]=prTarget(c));const map=c=>{const t=tg[c];return !t||t==="keep"?c:t};
  const studs={};cs.forEach(c=>classStudents(c).forEach(k=>{const u=USERS[k.id];if(u&&!isGrad(u))studs[u.id]=u}));
  const moves=Object.values(studs).map(u=>{const old=(u.classIds||[]).filter(c=>CLASSES[c]);cs.forEach(c=>{if((c.studentIds||[]).includes(u.id)&&!old.includes(c.id))old.push(c.id)});
    const nw=[...new Set(old.map(map).filter(t=>t!=="grad").map(t=>t.startsWith("new:")?t.slice(4):t))],grad=!nw.length&&old.some(c=>tg[c]==="grad");return {u,old,nw,grad}});
  const created=[...new Set(Object.values(tg).filter(t=>t.startsWith("new:")).map(t=>t.slice(4)))];
  const after={};cs.map(c=>c.id).concat(created).forEach(id=>after[id]=[]);moves.forEach(m=>m.nw.forEach(c=>{(after[c]=after[c]||[]).push(m.u.id)}));
  return {tg,moves,created,after}}
function vPromote(){const st=OPST().pr,cs=classList().slice().sort((a,b)=>(b.grade||0)-(a.grade||0)),from=curYear(),to=st.year||nextYear(from),last=OPSLOG.promotion,P=prPlan();
  if(myRole()!=="admin")return `<section class="greet"><div><h1>Lên lớp cuối năm</h1><p>Chỉ tài khoản quản trị chạy được thao tác này.</p></div></section>`;
  const nG=P.moves.filter(m=>m.grad).length,nM=P.moves.filter(m=>!m.grad&&m.nw.join()!==m.old.join()).length;
  return `<section class="greet"><div><h1>Lên lớp cuối năm</h1><p>Năm học hiện tại: <b>${esc(from)}</b>. Học sinh chuyển lên khối trên, lớp 9 chuyển sang “đã ra trường” (lưu trữ, không xoá). Tiến độ, điểm, điểm danh cũ giữ nguyên.</p></div></section>
  ${opMsg(st)}
  ${last&&!last.undone?`<div class="stbox opundo" id="pr-last"><h2>Lần lên lớp gần nhất</h2><p>${esc(last.fromYear)} → <b>${esc(last.toYear)}</b> · ${fmtDate(last.at)} · ${esc(last.byName||"")} · ${esc(last.summary||"")}</p>
    <div class="stbtns"><button class="btn ghost" data-act="op-pr-undo">Hoàn tác lần lên lớp này</button></div></div>`:""}
  <form class="stbox opform" data-opform="promote" aria-labelledby="pr-h" novalidate><h2 id="pr-h">Bước 1 · Năm học mới</h2>
   <div class="sfrow"><div class="sf"><label for="pr-year">Năm học mới <span aria-hidden="true">*</span></label><input id="pr-year" name="year" data-ob="pr" data-keep required pattern="\\d{4}\\s*(–|-)\\s*\\d{4}" value="${esc(to)}" data-error="pr-year-err" aria-invalid="false" aria-describedby="pr-year-h"><small id="pr-year-h" class="muted">Dạng 2027–2028.</small>
     <p class="ferr" id="pr-year-err">${icn("alert","sm")}<span>Lỗi: năm học có dạng 2027–2028.</span></p></div></div>
   <h2>Bước 2 · Xem trước</h2>
   <div class="ptable"><table class="optable" id="pr-table"><caption>Lớp hiện tại → lớp năm học ${esc(to)}</caption><thead><tr><th scope="col">Lớp hiện tại</th><th scope="col">Sĩ số</th><th scope="col">Chuyển tới</th></tr></thead>
    <tbody>${cs.map(c=>{const t=prTarget(c),n=classStudents(c).filter(k=>!isGrad(USERS[k.id])).length,others=classList().filter(x=>x.id!==c.id);
      return `<tr><th scope="row">${esc(c.name||c.id)} <small class="muted">${esc(c.id)}${c.grade?" · khối "+c.grade:""}</small></th><td class="num">${n}</td>
       <td><label class="sr" for="pr-t-${esc(c.id)}">Lớp chuyển tới của ${esc(c.name||c.id)}</label><select id="pr-t-${esc(c.id)}" data-act="op-pr-map" data-id="${esc(c.id)}">
        ${[...new Set([prDefaultTarget(c),"keep","grad"])].concat(others.map(x=>x.id).filter(x=>x!==prDefaultTarget(c))).map(v=>`<option value="${esc(v)}" ${v===t?"selected":""}>${esc(prTargetName(v))}</option>`).join("")}</select></td></tr>`}).join("")}</tbody></table></div>
   <p class="opsum" id="pr-sum">${nM} học sinh lên lớp · ${nG} học sinh ra trường${P.created.length?" · tạo lớp mới: "+esc(P.created.join(", ")):""}.</p>
   <div class="stactions"><button class="btn" type="submit">Bước 3 · Xác nhận lên lớp…</button></div></form>
  ${OPSLOG.promotion&&OPSLOG.promotion.undone?`<p class="muted small">Lần lên lớp ${esc(OPSLOG.promotion.fromYear)} → ${esc(OPSLOG.promotion.toYear)} đã được hoàn tác.</p>`:""}`}
function prConfirm(){const st=OPST().pr,P=prPlan(),from=curYear(),to=String(st.year||nextYear(from)).replace(/\s*[-–]\s*/,"–");
  const nG=P.moves.filter(m=>m.grad).length,nM=P.moves.length-nG;
  opsDialogOpen("Xác nhận lên lớp",`<p>Chuyển năm học <b>${esc(from)}</b> → <b>${esc(to)}</b>: ${nM} học sinh vào lớp mới, ${nG} học sinh “đã ra trường”${P.created.length?", tạo lớp "+esc(P.created.join(", ")):""}.</p>
   <p class="muted small">Ứng dụng lưu ảnh chụp trước khi chạy; có thể hoàn tác ngay sau đó.</p><p class="ferr show" id="opsdlg-err" role="alert" hidden></p>
   <div class="opdlgact"><button class="btn ghost" type="button" data-act="op-dlg-close" autofocus>Huỷ</button><button class="btn" type="button" data-act="op-pr-run">Lên lớp</button></div>`)}
async function prRun(){const st=OPST().pr,P=prPlan(),from=curYear(),to=String(st.year||nextYear(from)).replace(/\s*[-–]\s*/,"–"),me=meUser(),now=Date.now();
  const snap={classes:{},users:{}};Object.values(CLASSES).forEach(c=>{const o=Object.assign({},c);delete o.id;snap.classes[c.id]=JSON.parse(JSON.stringify(o))});P.created.forEach(id=>{if(!snap.classes[id])snap.classes[id]=null});
  P.moves.forEach(m=>{const u=m.u;snap.users[u.id]={classIds:(u.classIds||[]).slice(),history:u.history||null,status:u.status||null,graduatedYear:u.graduatedYear||null,mathGrade:u.mathGrade||null}});
  const nG=P.moves.filter(m=>m.grad).length,summary=(P.moves.length-nG)+" học sinh lên lớp, "+nG+" ra trường"+(P.created.length?", tạo lớp "+P.created.join(", "):"");
  try{await sdb().doc("opslog/promotion").set({fromYear:from,toYear:to,at:now,by:me.id,byName:me.name,summary,snapshot:snap,undone:false});
    for(const id of P.created){const g=+String(id).replace(/^L?(\d+).*$/,"$1")||null,src=classList().find(c=>P.tg[c.id]==="new:"+id);
      await sdb().doc("classes/"+id).set({name:"Lớp "+String(id).replace(/^L/,""),grade:g,programs:src?(src.programs||[]):[],tracks:src?(src.tracks||[]):[],teacherIds:[],studentIds:P.after[id]||[],year:to,createdAt:now})}
    for(const c of classList()){if(P.created.includes(c.id))continue;const o=Object.assign({},c);delete o.id;o.studentIds=P.after[c.id]||[];o.year=to;await sdb().doc("classes/"+c.id).set(o)}
    for(const m of P.moves){const u=m.u,hist=(u.history||[]).concat(m.old.map(c=>({year:from,classId:c,className:(snap.classes[c]||{}).name||c,grade:(snap.classes[c]||{}).grade||null})));
      const patch={classIds:m.nw,history:hist};const g=Math.max(0,...m.nw.map(c=>+(CLASSES[c]||{}).grade||+String(c).replace(/^L?(\d+).*$/,"$1")||0));
      if(m.grad){patch.status="graduated";patch.graduatedYear=from}else if(g)patch.mathGrade=Math.min(9,g);
      await STORE.admin.updateUser(u.id,patch)}
    opsDialogClose();st.map={};opSet(st,"Đã lên lớp sang năm học "+to+": "+summary+".","ok")}
  catch(e){opsDialogErr(errText(e))}}
async function prUndo(){const st=OPST().pr,L=OPSLOG.promotion;if(!L||L.undone||!L.snapshot)return;const S0=L.snapshot;
  try{for(const [id,c] of Object.entries(S0.classes||{})){if(c)await sdb().doc("classes/"+id).set(c);else if(CLASSES[id])await sdb().doc("classes/"+id).delete()}
    for(const [id,v] of Object.entries(S0.users||{})){if(!USERS[id])continue;await STORE.admin.updateUser(id,{classIds:v.classIds||[],history:v.history,status:v.status,graduatedYear:v.graduatedYear,mathGrade:v.mathGrade})}
    const o=Object.assign({},L,{undone:true,undoneAt:Date.now()});delete o.id;await sdb().doc("opslog/promotion").set(o);opsDialogClose();opSet(st,"Đã hoàn tác: lớp và học sinh trở về năm học "+L.fromYear+".","ok")}
  catch(e){opsDialogErr(errText(e))}}

/* ---------- 5. THỜI KHOÁ BIỂU ---------- */
const TT_CT={teacher:"Trùng giáo viên",room:"Trùng phòng",class:"Trùng lớp"};
const roomKey=r=>String(r||"").trim().toLowerCase().replace(/\s+/g,"");
const ttOverlap=(a,b)=>+a.dow===+b.dow&&!!a.start&&!!a.end&&!!b.start&&!!b.end&&a.start<b.end&&b.start<a.end;
function ttPair(a,b){const t=[];if(!ttOverlap(a,b))return t;if(a.teacherId&&a.teacherId===b.teacherId)t.push("teacher");if(roomKey(a.room)&&roomKey(a.room)===roomKey(b.room))t.push("room");if(a.classId&&a.classId===b.classId)t.push("class");return t}
function ttConflicts(rows){const out=[];for(let i=0;i<rows.length;i++)for(let j=i+1;j<rows.length;j++)ttPair(rows[i],rows[j]).forEach(type=>out.push({type,a:rows[i],b:rows[j]}));return out}
function ttConflictsFor(d,rows){const out=[];rows.forEach(r=>{if(d.id&&r.id===d.id)return;ttPair(d,r).forEach(type=>out.push({type,a:d,b:r}))});return out}
const ttRows=()=>Object.values(TTB).sort((a,b)=>(+a.dow-+b.dow)||String(a.start).localeCompare(String(b.start))||String(a.classId).localeCompare(String(b.classId)));
const ttWhen=r=>DOWN[+r.dow]+" "+esc(r.start||"")+"–"+esc(r.end||"");
function ttDesc(r){return `${esc(clsName(r.classId))} · ${esc(r.subject||"Buổi học")}${ttTeacher(r)?" · "+esc(ttTeacher(r)):""}${r.room?" · phòng "+esc(r.room):""}`}
/* buổi học trong lớp/giáo viên/phụ huynh đang đăng nhập */
function myTTRows(){const u=meUser();if(!u)return [];const r=u.role,all=ttRows();
  if(r==="admin"||r==="principal")return all;
  if(r==="teacher"){const mine=new Set(myClasses().map(c=>c.id));return all.filter(x=>x.teacherId===u.id||mine.has(x.classId))}
  if(r==="parent"){const ks=(u.childIds||[]).map(kidById).filter(Boolean),m={};ks.forEach(k=>kidClassIds(k).forEach(c=>(m[c]=m[c]||[]).push(k.name)));return all.filter(x=>m[x.classId]).map(x=>Object.assign({},x,{kids:m[x.classId]}))}
  const k=curKid();if(!k)return [];const cs=new Set(kidClassIds(k));return all.filter(x=>cs.has(x.classId))}
/* các buổi sắp tới trong 7 ngày (hôm nay: bỏ buổi đã kết thúc) */
function ttUpcoming(rows,n){const now=new Date(),hm=String(now.getHours()).padStart(2,"0")+":"+String(now.getMinutes()).padStart(2,"0"),today=isoD(now),out=[];
  for(let d=0;d<7;d++){const iso=isoAdd(today,d),dw=isoDow(iso);rows.filter(r=>+r.dow===dw&&(d>0||String(r.end)>hm)).forEach(r=>out.push({iso,r}))}
  return out.sort((a,b)=>(a.iso+a.r.start).localeCompare(b.iso+b.r.start)).slice(0,n||3)}
function ttNextHTML(rows,opt){if(!rows.length)return "";const L=ttUpcoming(rows,3),who=opt.who,today=isoD();
  const go=who==="student"?`data-act="op-go" data-to="ttable"`:`data-act="ptab" data-id="tkb"`;
  return `<section class="upc ttnext" id="ttnext" aria-labelledby="ttnext-h"><div class="sec-h"><h2 id="ttnext-h">Buổi học sắp tới</h2><button class="linkbtn" ${go}>Thời khoá biểu</button></div>
   ${L.length?`<ol class="upl">${L.map(x=>`<li class="up-sess"><span class="upd"><b>${x.iso===today?"Hôm nay":dm(x.iso)}</b><small>${DOWN[isoDow(x.iso)]}</small></span><span class="upt"><b>${esc(x.r.start)}–${esc(x.r.end)} · ${esc(x.r.subject||"Buổi học")}</b><small>${esc(clsName(x.r.classId))}${x.r.room?" · phòng "+esc(x.r.room):""}${who!=="teacher"&&ttTeacher(x.r)?" · "+esc(ttTeacher(x.r)):""}${x.r.kids?" · "+esc(x.r.kids.join(", ")):""}</small></span></li>`).join("")}</ol>`
    :`<p class="muted small">Không có buổi học trong 7 ngày tới.</p>`}</section>`}
/* lưới tuần (desktop, in) + danh sách theo ngày (mobile) — cùng dữ liệu, CSS chọn cách hiện */
function ttChip(r,opt){const cf=opt.conf&&opt.conf.has(r.id);
  return `<span class="ttc${cf?" conf":""}"><b>${esc(r.subject||"Buổi học")}</b><small>${[opt.noClass?"":esc(clsName(r.classId)),opt.inGrid?"":esc(r.start)+"–"+esc(r.end)].filter(Boolean).join(" · ")}${opt.noTeacher||!ttTeacher(r)?"":" · "+esc(ttTeacher(r))}${r.room?" · P. "+esc(r.room):""}${r.kids?" · "+esc(r.kids.join(", ")):""}</small>${cf?`<small class="ttcf">${icn("alert","sm")} Trùng lịch</small>`:""}${opt.edit?`<button class="btn ghost small noprint" data-act="op-tt-edit" data-id="${esc(r.id)}" aria-label="Sửa buổi ${esc(DOWN[+r.dow])} ${esc(r.start)} ${esc(clsName(r.classId))}">Sửa</button>`:""}</span>`}
function ttGridHTML(rows,cap,opt){opt=opt||{};if(!rows.length)return `<div class="mempty"><b>Chưa có buổi học.</b><p>Thời khoá biểu sẽ hiện ở đây khi trung tâm xếp lịch.</p></div>`;
  const days=[1,2,3,4,5,6].concat(rows.some(r=>+r.dow===7)?[7]:[]),slots=[...new Set(rows.map(r=>r.start+"–"+r.end))].sort();
  return `<div class="ttwrap"><div class="ptable ttgridw"><table class="ttgrid"><caption>${esc(cap)}</caption><thead><tr><th scope="col">Giờ</th>${days.map(d=>`<th scope="col">${DOWN[d]}</th>`).join("")}</tr></thead>
   <tbody>${slots.map(sl=>`<tr><th scope="row">${esc(sl)}</th>${days.map(d=>`<td>${rows.filter(r=>+r.dow===d&&r.start+"–"+r.end===sl).map(r=>ttChip(r,Object.assign({inGrid:true},opt))).join("")}</td>`).join("")}</tr>`).join("")}</tbody></table></div>
   <div class="ttdays" aria-label="${esc(cap)} theo ngày" role="region">${days.filter(d=>rows.some(r=>+r.dow===d)).map(d=>`<section class="ttday"><h3>${DOWN[d]}</h3><ul>${rows.filter(r=>+r.dow===d).sort((a,b)=>String(a.start).localeCompare(String(b.start))).map(r=>`<li>${ttChip(r,opt)}</li>`).join("")}</ul></section>`).join("")}</div></div>`}
function ttFilterRows(rows,f){if(!f)return rows;const [k,v]=[f.slice(0,1),f.slice(2)];return rows.filter(r=>k==="c"?r.classId===v:k==="t"?r.teacherId===v:k==="r"?roomKey(r.room)===roomKey(v):true)}
function vTTStaff(){const st=OPST().tt,all=ttRows(),conf=ttConflicts(all),cset=new Set(conf.flatMap(x=>[x.a.id,x.b.id])),rows=ttFilterRows(all,st.f),sub=st.sub;
  const teachers=Object.values(USERS).filter(u=>u.role==="teacher"),rooms=[...new Set(all.map(r=>String(r.room||"").trim()).filter(Boolean))].sort();
  const fname=st.f?(st.f[0]==="c"?clsName(st.f.slice(2)):st.f[0]==="t"?opName(st.f.slice(2)):"phòng "+st.f.slice(2)):"toàn trung tâm";
  return `<section class="greet noprint"><div><h1>Thời khoá biểu</h1><p>${all.length} buổi mỗi tuần · ${conf.length?`<b class="bad">${conf.length} xung đột</b>`:"không có xung đột"}.</p></div>
   <div class="stbtns"><button class="btn" data-act="op-tt-new">${icn("plus","sm")} Thêm buổi</button><button class="btn ghost" data-act="print">${icn("printer","sm")} In</button></div></section>
  ${opMsg(st)}
  ${st.form?ttFormHTML(st.form,all):""}
  <div class="tabs subtabs noprint" role="group" aria-label="Cách xem thời khoá biểu">${[["grid","Lưới tuần"],["list","Danh sách"],["conf","Xung đột"+(conf.length?" ("+conf.length+")":"")]].map(([id,n])=>`<button data-act="op-tt-sub" data-id="${id}" aria-pressed="${sub===id}">${n}</button>`).join("")}</div>
  ${sub!=="conf"?`<search class="sfrow opfilt noprint"><div class="sf sm"><label for="tt-f">Xem theo</label><select id="tt-f" data-op-filter="tt.f"><option value="">Toàn trung tâm</option>
    <optgroup label="Lớp">${classList().map(c=>`<option value="c:${esc(c.id)}" ${st.f==="c:"+c.id?"selected":""}>${esc(c.name||c.id)}</option>`).join("")}</optgroup>
    <optgroup label="Giáo viên">${teachers.map(t=>`<option value="t:${esc(t.id)}" ${st.f==="t:"+t.id?"selected":""}>${esc(t.name)}</option>`).join("")}</optgroup>
    <optgroup label="Phòng">${rooms.map(r=>`<option value="r:${esc(r)}" ${st.f==="r:"+r?"selected":""}>${esc(r)}</option>`).join("")}</optgroup></select></div></search>`:""}
  <h2 class="printonly">Thời khoá biểu · ${esc(fname)} · ${esc(centerName())}</h2>
  ${sub==="grid"?ttGridHTML(rows,"Thời khoá biểu tuần · "+fname,{conf:cset,edit:true})
   :sub==="list"?`<div class="ptable"><table class="optable" id="tt-list"><caption>Danh sách buổi học · ${esc(fname)}</caption><thead><tr><th scope="col">Thứ</th><th scope="col">Giờ</th><th scope="col">Lớp</th><th scope="col">Môn / khoá</th><th scope="col">Giáo viên</th><th scope="col">Phòng</th><th scope="col"><span class="sr">Thao tác</span></th></tr></thead>
     <tbody>${rows.map(r=>`<tr class="${cset.has(r.id)?"conf":""}"><th scope="row">${DOWN[+r.dow]}</th><td>${esc(r.start)}–${esc(r.end)}</td><td>${esc(clsName(r.classId))}</td><td>${esc(r.subject||"")}</td><td>${esc(ttTeacher(r)||"—")}</td><td>${esc(r.room||"—")}</td>
      <td><div class="adact"><button class="btn ghost small" data-act="op-tt-edit" data-id="${esc(r.id)}">Sửa</button><button class="btn ghost small" data-act="op-tt-del" data-id="${esc(r.id)}">Xoá</button></div></td></tr>`).join("")||`<tr><td colspan="7" class="muted">Chưa có buổi học.</td></tr>`}</tbody></table></div>`
   :ttConfHTML(conf)}`}
function ttConfHTML(conf){if(!conf.length)return `<div class="mempty" id="tt-conf"><b>Không có xung đột.</b><p>Không có giáo viên, phòng hay lớp nào bị xếp hai buổi chồng giờ.</p></div>`;
  return `<div class="ptable"><table class="optable" id="tt-conf"><caption>Xung đột thời khoá biểu (${conf.length})</caption><thead><tr><th scope="col">Loại</th><th scope="col">Buổi thứ nhất</th><th scope="col">Buổi thứ hai</th><th scope="col"><span class="sr">Sửa</span></th></tr></thead>
   <tbody>${conf.map(x=>`<tr data-type="${x.type}"><th scope="row"><span class="lvp hi">${TT_CT[x.type]}</span>${x.type==="teacher"?`<br><small>${esc(opName(x.a.teacherId))}</small>`:x.type==="room"?`<br><small>Phòng ${esc(x.a.room)}</small>`:`<br><small>${esc(clsName(x.a.classId))}</small>`}</th>
    <td>${ttWhen(x.a)}<br><small>${ttDesc(x.a)}</small></td><td>${ttWhen(x.b)}<br><small>${ttDesc(x.b)}</small></td>
    <td><div class="adact"><button class="btn ghost small" data-act="op-tt-edit" data-id="${esc(x.a.id)}">Sửa buổi 1</button><button class="btn ghost small" data-act="op-tt-edit" data-id="${esc(x.b.id)}">Sửa buổi 2</button></div></td></tr>`).join("")}</tbody></table></div>`}
function ttLiveHTML(F,all){const ok=F.classId&&F.dow&&F.start&&F.end;if(!ok)return "";if(F.end<=F.start)return `<p class="ttwarn">${icn("alert","sm")} Giờ kết thúc phải sau giờ bắt đầu.</p>`;
  const c=ttConflictsFor(F,all);if(!c.length)return `<p class="ttok">${icn("check","sm")} Không trùng lịch giáo viên, phòng hay lớp.</p>`;
  return `<div class="ttwarn"><b>${icn("alert","sm")} Phát hiện ${c.length} trùng lịch:</b><ul>${c.map(x=>`<li data-type="${x.type}"><b>${TT_CT[x.type]}</b> với ${ttWhen(x.b)} · ${ttDesc(x.b)}</li>`).join("")}</ul></div>`}
function ttFormHTML(F,all){const teachers=Object.values(USERS).filter(u=>u.role==="teacher"),rooms=[...new Set(all.map(r=>String(r.room||"").trim()).filter(Boolean))].sort(),subs=admPrograms();const st=OPST().tt;
  const conf=F.classId&&F.dow&&F.start&&F.end&&F.end>F.start?ttConflictsFor(F,all):[];
  return `<form class="stbox opform" data-opform="tt" aria-labelledby="ttf-h" novalidate><h2 id="ttf-h">${F.id?"Sửa buổi học":"Thêm buổi học"}</h2>
   <div class="sfrow"><div class="sf"><label for="ttf-class">Lớp <span aria-hidden="true">*</span></label><select id="ttf-class" name="classId" data-ob="tt" required data-error="ttf-class-err" aria-invalid="false"><option value="">— chọn lớp —</option>${classList().map(c=>`<option value="${esc(c.id)}" ${F.classId===c.id?"selected":""}>${esc(c.name||c.id)}</option>`).join("")}</select><p class="ferr" id="ttf-class-err">${icn("alert","sm")}<span>Lỗi: hãy chọn lớp.</span></p></div>
    <div class="sf"><label for="ttf-dow">Thứ <span aria-hidden="true">*</span></label><select id="ttf-dow" name="dow" data-ob="tt" required>${[1,2,3,4,5,6,7].map(d=>`<option value="${d}" ${+F.dow===d?"selected":""}>${DOWN[d]}</option>`).join("")}</select></div>
    <div class="sf"><label for="ttf-start">Bắt đầu <span aria-hidden="true">*</span></label><input id="ttf-start" name="start" type="time" data-ob="tt" data-keep required step="300" value="${esc(F.start||"")}" data-error="ttf-start-err" aria-invalid="false"><p class="ferr" id="ttf-start-err">${icn("alert","sm")}<span>Lỗi: hãy nhập giờ bắt đầu.</span></p></div>
    <div class="sf"><label for="ttf-end">Kết thúc <span aria-hidden="true">*</span></label><input id="ttf-end" name="end" type="time" data-ob="tt" data-keep required step="300" value="${esc(F.end||"")}" data-error="ttf-end-err" aria-invalid="false"><p class="ferr" id="ttf-end-err">${icn("alert","sm")}<span>Lỗi: giờ kết thúc phải sau giờ bắt đầu.</span></p></div></div>
   <div class="sfrow"><div class="sf"><label for="ttf-sub">Môn / khoá</label><input id="ttf-sub" name="subject" data-ob="tt" data-keep list="ttf-subs" maxlength="60" autocomplete="off" value="${esc(F.subject||"")}"><datalist id="ttf-subs">${subs.map(p=>`<option value="${esc(p)}"></option>`).join("")}</datalist></div>
    <div class="sf"><label for="ttf-tc">Giáo viên</label><select id="ttf-tc" name="teacherId" data-ob="tt"><option value="">— chưa phân công —</option>${teachers.map(t=>`<option value="${esc(t.id)}" ${F.teacherId===t.id?"selected":""}>${esc(t.name)} (${esc(t.code||t.id)})</option>`).join("")}</select></div>
    <div class="sf"><label for="ttf-room">Phòng</label><input id="ttf-room" name="room" data-ob="tt" data-keep list="ttf-rooms" maxlength="30" autocomplete="off" value="${esc(F.room||"")}"><datalist id="ttf-rooms">${rooms.map(r=>`<option value="${esc(r)}"></option>`).join("")}</datalist></div></div>
   <div id="tt-live" class="ttlive" aria-live="polite">${ttLiveHTML(F,all)}</div>
   <div class="stactions"><button class="btn" type="submit" id="ttf-save">${conf.length&&st.force?"Vẫn lưu dù trùng lịch":"Lưu buổi học"}</button><button class="btn ghost" type="button" data-act="op-tt-cancel">Huỷ</button>
    ${F.id?`<button class="btn ghost" type="button" data-act="op-tt-del" data-id="${esc(F.id)}">Xoá buổi này</button>`:""}</div></form>`}
function ttLive(){const st=OPST().tt,F=st.form,el=document.getElementById("tt-live");if(!F||!el)return;st.force=false;el.innerHTML=ttLiveHTML(F,ttRows());const b=document.getElementById("ttf-save");if(b)b.textContent="Lưu buổi học"}
function ttSave(form){const st=OPST().tt,F=st.form;if(!F)return;const end=form.querySelector("#ttf-end");
  if(end){end.setCustomValidity(F.start&&F.end&&F.end<=F.start?"Giờ kết thúc phải sau giờ bắt đầu.":"")}
  if(typeof MWG!=="undefined"&&!MWG.checkFields(form.querySelectorAll("input,select")))return;
  const doc={classId:F.classId,dow:+F.dow||1,start:F.start,end:F.end,subject:String(F.subject||"").trim().slice(0,60),teacherId:F.teacherId||null,room:String(F.room||"").trim().slice(0,30),note:String(F.note||"").slice(0,200)};
  const conf=ttConflictsFor(Object.assign({id:F.id},doc),ttRows());
  if(conf.length&&!st.force){st.force=true;opSet(st,"Buổi học bị trùng lịch ("+[...new Set(conf.map(x=>TT_CT[x.type].toLowerCase()))].join(", ")+"). Sửa giờ/phòng/giáo viên hoặc bấm “Vẫn lưu dù trùng lịch”.","bad");return}
  const me=meUser(),id=F.id||"tt"+uid();doc.teacherName=doc.teacherId?opName(doc.teacherId):"";doc.by=me.id;doc.at=Date.now();
  sdb().doc("timetable/"+id).set(doc).then(()=>{st.form=null;st.force=false;opSet(st,(F.id?"Đã lưu buổi ":"Đã thêm buổi ")+DOWN[doc.dow]+" "+doc.start+"–"+doc.end+" · "+clsName(doc.classId)+(conf.length?" (còn "+conf.length+" xung đột — xem mục Xung đột).":"."),conf.length?"bad":"ok")}).catch(e=>opSet(st,errText(e),"bad"))}
function vTTMine(){const st=OPST().tt,r=myRole(),u=meUser();let rows=myTTRows();
  const kids=r==="parent"?(u.childIds||[]).map(kidById).filter(Boolean):[];if(r==="parent"&&st.kid)rows=rows.filter(x=>(x.kids||[]).includes((kidById(st.kid)||{}).name));
  const title=r==="teacher"?"Lịch dạy theo tuần":r==="parent"?"Lịch học của con":"Thời khoá biểu của em";
  return `<section class="greet noprint"><div><h1>${title}</h1><p>${rows.length} buổi mỗi tuần${r==="teacher"?" · các lớp tôi phụ trách":""}.</p></div><div class="stbtns"><button class="btn ghost" data-act="print">${icn("printer","sm")} In</button></div></section>
  ${kids.length>1?`<search class="sfrow opfilt noprint"><div class="sf sm"><label for="tt-kid">Học sinh</label><select id="tt-kid" data-op-filter="tt.kid"><option value="">Tất cả các con</option>${kids.map(k=>`<option value="${esc(k.id)}" ${st.kid===k.id?"selected":""}>${esc(k.name)}</option>`).join("")}</select></div></search>`:""}
  ${ttNextHTML(rows,{who:r==="teacher"?"teacher":r==="parent"?"parent":"student"}).replace(/<button class="linkbtn"[^>]*>Thời khoá biểu<\/button>/,"")}
  <h2 class="printonly">${title} · ${esc(u?u.name:"")} · ${esc(centerName())}</h2>
  ${ttGridHTML(rows,title,{noTeacher:r==="teacher"})}`}
function vTTPage(){return `${header()}<button class="crumb noprint" data-act="home">← Trang chủ</button>${vTTMine()}`}
V3_VIEWS.ttable=vTTPage;

/* ---------- 6. SỔ HỌC PHÍ (chỉ ghi sổ; không thanh toán trực tuyến) ---------- */
const feeDue=f=>Math.max(0,(+f.amount||0)-(+f.discount||0));
const feeOwe=f=>Math.max(0,feeDue(f)-(+f.paid||0));
const feeOweSum=L=>L.reduce((a,f)=>a+feeOwe(f),0);
const lastPay=f=>(f.payments||[])[(f.payments||[]).length-1]||null;
const perName=p=>{const m=String(p||"").match(/^(\d{4})-(\d{2})$/);return m?"tháng "+(+m[2])+"/"+m[1]:esc(p||"")};
const curPer=()=>{const d=new Date();return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")};
const rcNo=n=>String(n||0).padStart(6,"0");
function feeRows(){const st=OPST().fee;return Object.values(FEES).filter(f=>(!st.cls||f.classId===st.cls)&&(!st.per||f.period===st.per)&&(!st.st||(st.st==="owe"?feeOwe(f)>0:feeOwe(f)===0)))
  .sort((a,b)=>String(b.period).localeCompare(String(a.period))||String(clsName(a.classId)).localeCompare(String(clsName(b.classId)),"vi")||String(opName(a.uid)).localeCompare(String(opName(b.uid)),"vi"))}
function feeByClass(rows){const g={};rows.forEach(f=>{const k=f.classId||"";const o=g[k]||(g[k]={cid:k,n:0,due:0,paid:0,owe:0,kids:new Set()});o.n++;o.due+=feeDue(f);o.paid+=+f.paid||0;o.owe+=feeOwe(f);o.kids.add(f.uid)});
  return Object.values(g).sort((a,b)=>String(clsName(a.cid)).localeCompare(String(clsName(b.cid)),"vi"))}
function vFeesStaff(){const st=OPST().fee;if(st.rcpt)return vReceipt(st.rcpt,"op-fee-back");const rows=feeRows(),B=feeByClass(rows),pers=[...new Set(Object.values(FEES).map(f=>f.period))].sort().reverse(),tot=B.reduce((a,x)=>({due:a.due+x.due,paid:a.paid+x.paid,owe:a.owe+x.owe}),{due:0,paid:0,owe:0});
  return `<section class="greet"><div><h1>Sổ học phí</h1><p>Chỉ ghi sổ: trung tâm thu trực tiếp và ghi nhận ở đây, ứng dụng <b>không</b> nhận thanh toán trực tuyến. Giáo viên không xem được trang này.</p></div>
   <div class="stbtns"><button class="btn" data-act="op-fee-bulk">${icn("plus","sm")} Lập khoản thu theo lớp</button><button class="btn ghost" data-act="op-fee-csv">${icn("download","sm")} Xuất CSV công nợ</button></div></section>
  ${opMsg(st)}
  ${st.bulk?feeBulkHTML(st.bulk):""}
  <search class="sfrow opfilt noprint"><div class="sf sm"><label for="fee-cls">Lớp</label><select id="fee-cls" data-op-filter="fee.cls"><option value="">Tất cả</option>${classList().map(c=>`<option value="${esc(c.id)}" ${st.cls===c.id?"selected":""}>${esc(c.name||c.id)}</option>`).join("")}</select></div>
   <div class="sf sm"><label for="fee-per">Kỳ</label><select id="fee-per" data-op-filter="fee.per"><option value="">Tất cả</option>${pers.map(p=>`<option value="${esc(p)}" ${st.per===p?"selected":""}>${perName(p)}</option>`).join("")}</select></div>
   <div class="sf sm"><label for="fee-st">Tình trạng</label><select id="fee-st" data-op-filter="fee.st"><option value="">Tất cả</option><option value="owe" ${st.st==="owe"?"selected":""}>Còn nợ</option><option value="paid" ${st.st==="paid"?"selected":""}>Đã thu đủ</option></select></div></search>
  <div class="ptable"><table class="optable" id="fee-debt"><caption>Công nợ theo lớp</caption><thead><tr><th scope="col">Lớp</th><th scope="col">Học sinh</th><th scope="col">Phải thu</th><th scope="col">Đã thu</th><th scope="col">Còn nợ</th></tr></thead>
   <tbody>${B.map(x=>`<tr data-cls="${esc(x.cid)}"><th scope="row">${esc(x.cid?clsName(x.cid):"Không thuộc lớp")}</th><td class="num">${x.kids.size}</td><td class="num money">${vnd(x.due)}</td><td class="num money">${vnd(x.paid)}</td><td class="num money${x.owe?" bad":""}">${vnd(x.owe)}</td></tr>`).join("")||`<tr><td colspan="5" class="muted">Chưa có khoản thu.</td></tr>`}</tbody>
   ${B.length?`<tfoot><tr><th scope="row">Tổng</th><td></td><td class="num money">${vnd(tot.due)}</td><td class="num money">${vnd(tot.paid)}</td><td class="num money">${vnd(tot.owe)}</td></tr></tfoot>`:""}</table></div>
  ${st.pay&&FEES[st.pay.fid]?`<section class="stbox oppaybox" id="oppaybox"><h2>Ghi nhận thu · ${esc(opName(FEES[st.pay.fid].uid))}</h2><p class="muted small">${esc(FEES[st.pay.fid].item||"")} · ${esc(clsName(FEES[st.pay.fid].classId))}</p>${feePayHTML(FEES[st.pay.fid],st.pay)}</section>`:""}
  <div class="ptable"><table class="optable cardtab" id="fee-table"><caption>Các khoản thu (${rows.length})</caption><thead><tr><th scope="col">Học sinh</th><th scope="col">Lớp</th><th scope="col">Khoản</th><th scope="col">Số tiền</th><th scope="col">Giảm trừ</th><th scope="col">Đã thu</th><th scope="col">Còn nợ</th><th scope="col">Lần thu gần nhất</th><th scope="col"><span class="sr">Thao tác</span></th></tr></thead>
   <tbody>${rows.map(f=>{const lp=lastPay(f),o=feeOwe(f);return `<tr data-id="${esc(f.id)}"><th scope="row">${esc(opName(f.uid))}<small class="muted"> ${esc((USERS[f.uid]||{}).code||f.uid)}</small></th><td>${esc(clsName(f.classId))}</td><td>${esc(f.item||"")}${String(f.item||"").includes(perName(f.period))?"":`<br><small class="muted">${perName(f.period)}</small>`}</td>
     <td class="num money">${vnd(f.amount)}</td><td class="num money">${vnd(f.discount)}</td><td class="num money">${vnd(f.paid)}</td><td class="num money${o?" bad":""}">${vnd(o)}</td>
     <td>${lp?`${dmy(lp.date)}<br><small class="muted">${esc(lp.byName||"")} · phiếu ${rcNo(lp.no)}</small>`:"—"}</td>
     <td><div class="adact">${o?`<button class="btn small" data-act="op-fee-pay" data-id="${esc(f.id)}">Ghi nhận thu</button>`:""}${lp?`<button class="btn ghost small" data-act="op-fee-rcpt" data-id="${esc(f.id)}" data-no="${lp.no}">In phiếu thu</button>`:""}</div></td></tr>
`}).join("")||`<tr><td colspan="9" class="muted">Không có khoản thu phù hợp.</td></tr>`}</tbody></table></div>`}
function feeBulkHTML(B){const c=CLASSES[B.classId],n=c?classStudents(c).filter(k=>!isGrad(USERS[k.id])).length:0;
  return `<form class="stbox opform" data-opform="bulk" aria-labelledby="fb-h" novalidate><h2 id="fb-h">Lập khoản thu cho cả lớp</h2>
   <div class="sfrow"><div class="sf"><label for="fb-cls">Lớp <span aria-hidden="true">*</span></label><select id="fb-cls" name="classId" data-ob="bulk" data-rr required data-error="fb-cls-err" aria-invalid="false"><option value="">— chọn lớp —</option>${classList().map(x=>`<option value="${esc(x.id)}" ${B.classId===x.id?"selected":""}>${esc(x.name||x.id)}</option>`).join("")}</select><p class="ferr" id="fb-cls-err">${icn("alert","sm")}<span>Lỗi: hãy chọn lớp.</span></p></div>
    <div class="sf"><label for="fb-per">Kỳ (tháng) <span aria-hidden="true">*</span></label><input id="fb-per" name="period" type="month" data-ob="bulk" data-keep required value="${esc(B.period||"")}" data-error="fb-per-err" aria-invalid="false"><p class="ferr" id="fb-per-err">${icn("alert","sm")}<span>Lỗi: hãy chọn tháng.</span></p></div>
    <div class="sf"><label for="fb-item">Khoản thu <span aria-hidden="true">*</span></label><input id="fb-item" name="item" data-ob="bulk" data-keep required maxlength="80" value="${esc(B.item||"")}" data-error="fb-item-err" aria-invalid="false"><p class="ferr" id="fb-item-err">${icn("alert","sm")}<span>Lỗi: hãy nhập tên khoản thu.</span></p></div></div>
   <div class="sfrow"><div class="sf"><label for="fb-amt">Số tiền mỗi học sinh (₫) <span aria-hidden="true">*</span></label><input id="fb-amt" name="amount" data-ob="bulk" data-keep required inputmode="numeric" pattern="[0-9. ]*[1-9][0-9. ]*" maxlength="15" value="${esc(B.amount||"")}" data-error="fb-amt-err" aria-invalid="false" aria-describedby="fb-amt-h"><small id="fb-amt-h" class="muted">${B.amount?esc(vnd(parseVnd(B.amount))+" · "+vndWords(parseVnd(B.amount))):"Ví dụ 1200000"}</small><p class="ferr" id="fb-amt-err">${icn("alert","sm")}<span>Lỗi: số tiền phải lớn hơn 0.</span></p></div>
    <div class="sf"><label for="fb-disc">Giảm trừ mặc định (₫)</label><input id="fb-disc" name="discount" data-ob="bulk" data-keep inputmode="numeric" pattern="[0-9. ]*" maxlength="15" value="${esc(B.discount||"")}"></div>
    <div class="sf"><label for="fb-note">Ghi chú</label><input id="fb-note" name="note" data-ob="bulk" data-keep maxlength="120" value="${esc(B.note||"")}"></div></div>
   <p class="muted small">${c?`Tạo ${n} khoản cho ${esc(c.name||c.id)}; học sinh đã có khoản cùng tên trong kỳ này được bỏ qua.`:"Chọn lớp để xem số học sinh."}</p>
   <div class="stactions"><button class="btn" type="submit">Tạo khoản thu</button><button class="btn ghost" type="button" data-act="op-fee-bulkx">Huỷ</button></div></form>`}
const slug=s=>String(s||"").normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/đ/gi,"d").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"").slice(0,40)||"khoan";
async function feeBulkSave(form){const st=OPST().fee,B=st.bulk;if(!B)return;if(typeof MWG!=="undefined"&&!MWG.checkFields(form.querySelectorAll("input,select")))return;
  const c=CLASSES[B.classId],amt=parseVnd(B.amount),disc=Math.min(parseVnd(B.discount),amt),me=meUser();if(!c||!amt)return;
  const kids=classStudents(c).filter(k=>!isGrad(USERS[k.id])),item=String(B.item).trim().slice(0,80);let n=0,skip=0;
  try{for(const k of kids){const id=B.period+"__"+k.id+"__"+slug(item);if(FEES[id]||Object.values(FEES).some(f=>f.uid===k.id&&f.period===B.period&&f.item===item)){skip++;continue}
      await sdb().doc("fees/"+id).set({uid:k.id,classId:c.id,period:B.period,item,amount:amt,discount:disc,paid:0,payments:[],note:String(B.note||"").slice(0,120),by:me.id,createdAt:Date.now()});n++}
    st.bulk=null;opSet(st,`Đã tạo ${n} khoản thu cho ${c.name||c.id}${skip?`, bỏ qua ${skip} khoản đã có`:""}.`,"ok")}catch(e){opSet(st,errText(e),"bad")}}
function feePayHTML(f,P){const o=feeOwe(f);
  return `<form class="oppay" data-opform="pay" data-id="${esc(f.id)}" aria-label="Ghi nhận thu ${esc(opName(f.uid))}" novalidate>
   <div class="sf sm"><label for="fp-amt">Số tiền thu (₫) <span aria-hidden="true">*</span></label><input id="fp-amt" name="amount" data-ob="pay" data-keep required inputmode="numeric" maxlength="15" value="${esc(P.amount!=null?P.amount:String(o))}" data-error="fp-amt-err" aria-invalid="false" aria-describedby="fp-amt-h"><small id="fp-amt-h" class="muted">Còn nợ ${vnd(o)}</small><p class="ferr" id="fp-amt-err">${icn("alert","sm")}<span>Lỗi: số tiền từ 1 ₫ đến ${vnd(o)}.</span></p></div>
   <div class="sf sm"><label for="fp-date">Ngày thu <span aria-hidden="true">*</span></label><input id="fp-date" name="date" type="date" data-ob="pay" data-keep required value="${esc(P.date||isoD())}"></div>
   <div class="sf"><label for="fp-note">Ghi chú</label><input id="fp-note" name="note" data-ob="pay" data-keep maxlength="120" value="${esc(P.note||"")}"></div>
   <div class="adact"><button class="btn small" type="submit">Lưu và cấp phiếu thu</button><button class="btn ghost small" type="button" data-act="op-fee-payx">Huỷ</button></div></form>`}
async function feePaySave(form){const st=OPST().fee,f=FEES[form.dataset.id],P=st.pay;if(!f||!P)return;const o=feeOwe(f),amt=parseVnd(P.amount!=null?P.amount:o),inp=form.querySelector("#fp-amt");
  if(inp)inp.setCustomValidity(amt>0&&amt<=o?"":"Số tiền không hợp lệ.");if(typeof MWG!=="undefined"&&!MWG.checkFields(form.querySelectorAll("input")))return;
  const me=meUser(),maxNo=Math.max(0,...Object.values(FEES).flatMap(x=>(x.payments||[]).map(p=>+p.no||0))),no=Math.max(+((OPSLOG.receiptSeq||{}).n)||0,maxNo)+1;
  const pay={no,amount:amt,date:P.date||isoD(),by:me.id,byName:me.name,note:String(P.note||"").slice(0,120),at:Date.now()};
  try{await sdb().doc("opslog/receiptSeq").set({n:no,at:Date.now()});const d=Object.assign({},f,{paid:(+f.paid||0)+amt,payments:(f.payments||[]).concat(pay)});delete d.id;
    await sdb().doc("fees/"+f.id).set(d);st.pay=null;st.rcpt={fid:f.id,no};opSet(st,"Đã ghi nhận thu "+vnd(amt)+" · phiếu thu số "+rcNo(no)+".","ok")}catch(e){opSet(st,errText(e),"bad")}}
function feeCSV(){const rows=feeRows(),head=["Lớp","Mã HS","Họ tên","Kỳ","Khoản","Số tiền","Giảm trừ","Phải thu","Đã thu","Còn nợ","Ngày thu gần nhất"];
  const out=[head].concat(rows.map(f=>{const lp=lastPay(f);return [clsName(f.classId),(USERS[f.uid]||{}).code||f.uid,opName(f.uid),f.period,f.item,+f.amount||0,+f.discount||0,feeDue(f),+f.paid||0,feeOwe(f),lp?lp.date:""]}));
  feeByClass(rows).forEach(x=>out.push(["Tổng "+(x.cid?clsName(x.cid):"không thuộc lớp"),"","","","","","",x.due,x.paid,x.owe,""]));
  csvDownload("cong-no-hoc-phi-"+isoD()+".csv",out)}
/* phiếu thu A5 — mỗi lần thu một phiếu, số tự tăng */
function vReceipt(R,backAct){const f=FEES[R.fid],p=f&&(f.payments||[]).find(x=>+x.no===+R.no);const back=`<button class="btn ghost" data-act="${backAct}">← Quay lại</button>`;
  if(!f||!p)return `<div class="mempty"><b>Không tìm thấy phiếu thu.</b>${back}</div>`;const u=USERS[f.uid]||{},ps=Object.values(USERS).filter(x=>x.role==="parent"&&(x.childIds||[]).includes(f.uid));
  return `<div class="noprint printbar">${back}<button class="btn" data-act="print">${icn("printer","sm")} In phiếu thu</button><small class="muted">Khổ A5. Phiếu ghi sổ nội bộ, không phải hoá đơn.</small></div>
  <article class="rcpt" id="rcpt" aria-labelledby="rcpt-h"><header class="rcpth"><div><b>${esc(centerName())}</b><small>Sổ học phí</small></div><div class="rcptno"><span>Số: <b>${rcNo(p.no)}</b></span><span>Ngày ${dmy(p.date)}</span></div></header>
   <h2 id="rcpt-h">PHIẾU THU</h2>
   <dl class="rcptd"><dt>Học sinh</dt><dd>${esc(u.name||f.uid)} <small>(${esc(u.code||f.uid)})</small></dd><dt>Lớp</dt><dd>${esc(clsName(f.classId))}</dd>
    <dt>Người nộp</dt><dd>${esc(ps.length?ps.map(x=>x.name).join(", "):"…………………………")}</dd><dt>Lý do nộp</dt><dd>${esc(f.item||"")}${String(f.item||"").includes(perName(f.period))?"":" ("+perName(f.period)+")"}</dd>
    <dt>Số tiền</dt><dd class="rcptamt">${vnd(p.amount)}</dd><dt>Bằng chữ</dt><dd class="rcptw"><i>${esc(vndWords(p.amount))}</i></dd>
    ${p.note?`<dt>Ghi chú</dt><dd>${esc(p.note)}</dd>`:""}<dt>Còn nợ sau lần thu</dt><dd>${vnd(Math.max(0,feeDue(f)-(f.payments||[]).filter(x=>+x.no<=+p.no).reduce((a,x)=>a+(+x.amount||0),0)))}</dd></dl>
   <footer class="rcsign two"><div><b>Người nộp tiền</b><small>(ký, ghi rõ họ tên)</small></div><div><b>Người thu tiền</b><small>(ký, ghi rõ họ tên)</small><span class="rcsn">${esc(p.byName||"")}</span></div></footer></article>`}
function vFeesMine(){const st=OPST().fee,u=meUser();if(st.rcpt)return vReceipt(st.rcpt,"op-fee-back");const kids=u.role==="parent"?(u.childIds||[]).map(id=>USERS[id]||kidById(id)).filter(Boolean):[u];
  return `<section class="greet"><div><h1>Học phí</h1><p>Các khoản trung tâm đã ghi sổ. Gia đình nộp trực tiếp tại trung tâm; ứng dụng không nhận thanh toán trực tuyến.</p></div></section>
  ${kids.map(k=>{const L=Object.values(FEES).filter(f=>f.uid===k.id).sort((a,b)=>String(b.period).localeCompare(String(a.period)));
    return `<section class="stbox"><h2>${esc(k.name)}</h2>${L.length?`<div class="ptable"><table class="optable fee-mine"><caption>Học phí của ${esc(k.name)} · còn nợ ${vnd(feeOweSum(L))}</caption><thead><tr><th scope="col">Khoản</th><th scope="col">Số tiền</th><th scope="col">Giảm trừ</th><th scope="col">Đã thu</th><th scope="col">Còn nợ</th><th scope="col">Phiếu thu</th></tr></thead>
     <tbody>${L.map(f=>`<tr><th scope="row">${esc(f.item||"")}<br><small class="muted">${perName(f.period)}</small></th><td class="num money">${vnd(f.amount)}</td><td class="num money">${vnd(f.discount)}</td><td class="num money">${vnd(f.paid)}</td><td class="num money${feeOwe(f)?" bad":""}">${vnd(feeOwe(f))}</td>
      <td>${(f.payments||[]).map(p=>`<button class="linkbtn" data-act="op-fee-rcpt" data-id="${esc(f.id)}" data-no="${p.no}">Số ${rcNo(p.no)} · ${dmy(p.date)}</button>`).join("<br>")||"—"}</td></tr>`).join("")}</tbody></table></div>`:`<p class="muted">Chưa có khoản học phí nào được ghi sổ.</p>`}</section>`}).join("")}`}
V3_VIEWS.myfees=()=>`${header()}<button class="crumb noprint" data-act="home">← Trang chính</button>${vFeesMine()}`;

/* ---------- 7. PHIẾU BÁO KẾT QUẢ CUỐI KỲ (A4) ---------- */
const RC_ST={none:"Chưa lập",draft:"Nháp",submitted:"Chờ duyệt",approved:"Đã duyệt"};
const RC_PILL={none:"",draft:"mid",submitted:"mid",approved:"ok"};
function rcTerms(){const P=plan();return P&&(P.terms||[]).length?P.terms:[{id:"hk1",name:"Học kỳ I"},{id:"hk2",name:"Học kỳ II"}]}
function rcTermCur(){const st=OPST().rc,T=rcTerms();if(st.term&&T.some(t=>t.id===st.term))return st.term;const t=isoD(),c=T.find(x=>x.start&&x.end&&x.start<=t&&t<=x.end)||T.find(x=>x.start&&x.start>t);return (c||T[0]).id}
const rcTerm=id=>rcTerms().find(t=>t.id===id)||{id,name:id};
const rcId=(cid,term,u)=>cid+"__"+term+"__"+u;
function rcClasses(){return isStaff()?classList():myRole()==="teacher"?myClasses():[]}
function rcClassCur(){const st=OPST().rc,cs=rcClasses();if(!cs.length)return null;if(!st.cls||!cs.some(c=>c.id===st.cls))st.cls=cs[0].id;return CLASSES[st.cls]}
/* số liệu một phiếu: chuyên cần (attendance), thành thạo theo chương Toán, sổ điểm (progress.tests + đề kỳ đã chấm + cột tự nhập), khoá kỹ năng & chứng nhận */
function rcData(uid,cid,termId){const c=CLASSES[cid]||{id:cid},u=USERS[uid]||{},k=kidById(uid)||kidFromUser(u.id?u:{id:uid,name:uid}),T=rcTerm(termId),tno=+String(termId).replace(/\D/g,"")||1;
  const inT=d=>!T.start||!T.end||(d>=T.start&&d<=T.end);
  const att=attCount(Object.values(ATT).filter(a=>a.uid===uid&&(!cid||a.classId===cid)&&inT(a.date)));
  const g=+c.grade||kidGrade(k),progs=c.id&&CLASSES[cid]?classProgs(c):["toan"],mastery=[];
  if(progs.includes("toan")){const TR=treeOf("toan",g);const seen=new Set();treeChapters(TR).filter(x=>x.term===tno&&!x.practical).forEach(x=>{if(seen.has(x.ch))return;seen.add(x.ch);const parts=chParts(TR,x.ch);if(!parts.length)return;
    const v=mAvg(uid,parts),dn=parts.filter(p=>isDone(uid,(p.L||p).id)).length;mastery.push({label:chLabel("toan",x.ch),title:x.title,v,dn,n:parts.length,lv:MLV[Math.round(v*4)].id})})}
  const kids=c.id&&CLASSES[cid]?classStudents(c):[k];const scores=progs.map(pr=>{const {cols,val}=gbCols(c.id&&CLASSES[cid]?c:{id:cid||"",grade:g},pr,kids.some(x=>x.id===uid)?kids:kids.concat(k));
    const mine=cols.filter(col=>val[col.id]&&val[col.id][uid]!=null);return {prog:pr,cols:mine.map(col=>({name:col.title||col.name,w:col.w,v:val[col.id][uid]})),avg:gbAvg(mine,val,uid)}}).filter(x=>x.cols.length);
  const trIds=new Set((c.tracks||[]));(CUR.tracks||[]).forEach(t=>{if(trackProgress(k,t).d>0)trIds.add(t.id)});
  const tracks=[...trIds].map(trackById).filter(Boolean).map(t=>{const P=trackProgress(k,t);return {t,P,certs:(t.levels||[]).filter(lv=>projStatus(uid,t.id,lv.level).pass).map(lv=>lv.level)}});
  return {u,k,c,T,g,att,mastery,scores,tracks}}
function rcHTML(uid,cid,termId){const D=rcData(uid,cid,termId),R=RCS[rcId(cid,termId,uid)]||{},P=plan(),tch=(D.c.teacherIds||[]).map(opName).join(", ");
  return `<article class="rcard" id="rc-${esc(uid)}" aria-labelledby="rch-${esc(uid)}"><header class="rchead"><div><b>${esc(centerName())}</b><small>Năm học ${esc(D.c.year||(P&&P.year)||"")}</small></div>
    <h2 id="rch-${esc(uid)}">PHIẾU BÁO KẾT QUẢ HỌC TẬP</h2><p>${esc(D.T.name)}</p>${R.status!=="approved"?`<p class="rcdraft">Bản nháp — chưa được hiệu trưởng duyệt</p>`:""}</header>
   <dl class="rcinfo"><div><dt>Học sinh</dt><dd>${esc(D.u.name||uid)}</dd></div><div><dt>Mã</dt><dd>${esc(D.u.code||uid)}</dd></div><div><dt>Lớp</dt><dd>${esc(clsName(cid))}</dd></div>${D.u.birthYear?`<div><dt>Năm sinh</dt><dd>${D.u.birthYear}</dd></div>`:""}<div><dt>Giáo viên</dt><dd>${esc(R.byName||tch||"—")}</dd></div></dl>
   <section class="rcsec"><h3>Chuyên cần</h3>${D.att.n?`<table class="rctab"><caption class="sr">Chuyên cần ${esc(D.T.name)}</caption><thead><tr><th scope="col">Số buổi</th><th scope="col">Có mặt</th><th scope="col">Đi muộn</th><th scope="col">Vắng có phép</th><th scope="col">Vắng không phép</th><th scope="col">Tỉ lệ đi học</th></tr></thead>
     <tbody><tr><td>${D.att.n}</td><td>${D.att.p}</td><td>${D.att.l}</td><td>${D.att.e}</td><td>${D.att.u}</td><td>${pctS(D.att.rate)}</td></tr></tbody></table>`:`<p class="muted">Chưa có dữ liệu điểm danh trong kỳ.</p>`}</section>
   <section class="rcsec"><h3>Mức thành thạo theo chương · Toán ${D.g}</h3>${D.mastery.length?`<table class="rctab"><caption class="sr">Mức thành thạo theo chương</caption><thead><tr><th scope="col">Chương</th><th scope="col">Phần đã học</th><th scope="col">Mức</th></tr></thead>
     <tbody>${D.mastery.map(m=>`<tr><th scope="row">${esc(m.label)}. ${esc(m.title)}</th><td>${m.dn}/${m.n}</td><td><span class="msq m-${m.lv}" aria-hidden="true"></span> ${mName(m.lv)} <small class="muted">(${Math.round(m.v*100)}%)</small></td></tr>`).join("")}</tbody></table>`:`<p class="muted">Không có chương Toán trong kỳ này.</p>`}</section>
   <section class="rcsec"><h3>Điểm kiểm tra</h3>${D.scores.length?D.scores.map(s=>`<table class="rctab"><caption>${esc(PROGS[s.prog]?PROGS[s.prog].name:s.prog)} · trung bình môn <b>${fmt1(s.avg)}</b></caption><thead><tr><th scope="col">Bài kiểm tra</th><th scope="col">Hệ số</th><th scope="col">Điểm</th></tr></thead>
     <tbody>${s.cols.map(x=>`<tr><th scope="row">${esc(x.name)}</th><td>${x.w}</td><td>${fmt1(x.v)}</td></tr>`).join("")}</tbody></table>`).join(""):`<p class="muted">Chưa có điểm kiểm tra.</p>`}</section>
   <section class="rcsec"><h3>Khoá kỹ năng &amp; chứng nhận</h3>${D.tracks.length?`<ul class="rclist">${D.tracks.map(x=>`<li><b>${esc(x.t.title)}</b>: ${x.P.d}/${x.P.n} buổi${x.certs.length?` · chứng nhận Level ${x.certs.join(", ")}`:""}</li>`).join("")}</ul>`:`<p class="muted">Chưa tham gia khoá kỹ năng.</p>`}</section>
   <section class="rcsec"><h3>Nhận xét của giáo viên</h3><p class="rccm">${R.comment?esc(R.comment).replace(/\n/g,"<br>"):`<span class="muted">Chưa có nhận xét.</span>`}</p></section>
   <footer class="rcsign"><div><b>Phụ huynh</b><small>(ký, ghi rõ họ tên)</small></div><div><b>Giáo viên</b><small>(ký, ghi rõ họ tên)</small><span class="rcsn">${esc(R.byName||tch||"")}</span></div>
    <div><b>Hiệu trưởng</b><small>${R.status==="approved"?"Đã duyệt "+fmtDay(R.approvedAt):"(chưa duyệt)"}</small><span class="rcsn">${esc(R.status==="approved"?R.approvedByName||"":"")}</span></div></footer></article>`}
function vRCPrint(){const st=OPST().rc,P=st.print;return `<div class="noprint printbar"><button class="btn ghost" data-act="op-rc-pback">← Quay lại</button><button class="btn" data-act="print">${icn("printer","sm")} In ${P.uids.length>1?P.uids.length+" phiếu":"phiếu"}</button><small class="muted">Khổ A4 dọc, mỗi học sinh một trang.</small></div>
  <div class="rcprint">${P.uids.map(u=>rcHTML(u,P.cid,P.term)).join("")}</div>`}
function vReportCards(){const st=OPST().rc;if(st.print)return vRCPrint();const r=myRole();if(r==="parent")return vRCParent();
  const c=rcClassCur(),term=rcTermCur(),T=rcTerm(term),staff=isStaff();if(!c)return `<section class="greet"><div><h1>Phiếu báo kết quả</h1><p>Chưa có lớp.</p></div></section>`;
  const kids=classStudents(c).filter(k=>!isGrad(USERS[k.id])),rs=kids.map(k=>({k,R:RCS[rcId(c.id,term,k.id)]||null})),n=s=>rs.filter(x=>(x.R?x.R.status:"none")===s).length;
  return `<section class="greet"><div><h1>Phiếu báo kết quả cuối kỳ</h1><p>${staff?"Giáo viên lập và gửi duyệt; hiệu trưởng duyệt rồi in hàng loạt. Phụ huynh xem phiếu của con sau khi duyệt.":"Nhập nhận xét cho từng học sinh rồi gửi hiệu trưởng duyệt. Số liệu chuyên cần, thành thạo, điểm lấy tự động."}</p></div>
   <div class="stbtns">${staff?`<button class="btn" data-act="op-rc-approveall" ${n("submitted")?"":"disabled"}>Duyệt ${n("submitted")} phiếu chờ duyệt</button>`:`<button class="btn" data-act="op-rc-submitall">Gửi duyệt các phiếu có nhận xét</button>`}<button class="btn ghost" data-act="op-rc-printall">${icn("printer","sm")} In cả lớp</button></div></section>
  ${opMsg(st)}
  <search class="sfrow opfilt noprint"><div class="sf sm"><label for="rc-cls">Lớp</label><select id="rc-cls" data-op-filter="rc.cls">${rcClasses().map(x=>`<option value="${esc(x.id)}" ${x.id===c.id?"selected":""}>${esc(x.name||x.id)}</option>`).join("")}</select></div>
   <div class="sf sm"><label for="rc-term">Học kỳ</label><select id="rc-term" data-op-filter="rc.term">${rcTerms().map(t=>`<option value="${esc(t.id)}" ${t.id===term?"selected":""}>${esc(t.name)}</option>`).join("")}</select></div></search>
  <div class="ptable"><table class="optable cardtab" id="rc-table"><caption>${esc(T.name)} · ${esc(c.name||c.id)} · ${n("approved")}/${kids.length} đã duyệt</caption><thead><tr><th scope="col">Học sinh</th><th scope="col">Trạng thái</th><th scope="col">Nhận xét của giáo viên</th><th scope="col"><span class="sr">Thao tác</span></th></tr></thead>
   <tbody>${rs.map(({k,R})=>{const s=R?R.status:"none",ro=s==="approved"&&!staff,d=st.d[k.id]!=null?st.d[k.id]:(R?R.comment||"":"");
     return `<tr data-u="${esc(k.id)}"><th scope="row">${esc(k.name)}<small class="muted"> ${esc(k.code||k.id)}</small></th><td><span class="lvp ${RC_PILL[s]||""}">${RC_ST[s]}</span>${R&&R.status==="approved"?`<br><small class="muted">${esc(R.approvedByName||"")} · ${fmtDay(R.approvedAt)}</small>`:""}</td>
      <td class="wrap">${ro?`<p class="rccm">${esc(R.comment||"")}</p>`:`<label class="sr" for="rc-cm-${esc(k.id)}">Nhận xét cho ${esc(k.name)}</label><textarea id="rc-cm-${esc(k.id)}" class="rcin" data-rc="${esc(k.id)}" data-keep rows="2" maxlength="800">${esc(d)}</textarea>`}</td>
      <td><div class="adact">${ro?"":`<button class="btn ghost small" data-act="op-rc-save" data-u="${esc(k.id)}" data-s="${s==="approved"?"approved":s==="submitted"?"submitted":"draft"}">Lưu</button>`}
       ${!staff&&s!=="approved"&&s!=="submitted"?`<button class="btn small" data-act="op-rc-save" data-u="${esc(k.id)}" data-s="submitted">Gửi duyệt</button>`:""}
       ${staff&&s!=="approved"?`<button class="btn small" data-act="op-rc-approve" data-u="${esc(k.id)}">Duyệt</button>`:""}${staff&&s==="approved"?`<button class="btn ghost small" data-act="op-rc-unapprove" data-u="${esc(k.id)}">Bỏ duyệt</button>`:""}
       <button class="btn ghost small" data-act="op-rc-view" data-u="${esc(k.id)}">Xem / in</button></div></td></tr>`}).join("")||`<tr><td colspan="4" class="muted">Lớp chưa có học sinh.</td></tr>`}</tbody></table></div>`}
function vRCParent(){const u=meUser(),kids=(u.childIds||[]).map(id=>USERS[id]||kidById(id)).filter(Boolean);
  return `<section class="greet"><div><h1>Phiếu báo kết quả</h1><p>Phiếu cuối kỳ của con hiện ở đây sau khi hiệu trưởng duyệt.</p></div></section>
  ${kids.map(k=>{const L=Object.values(RCS).filter(r=>r.uid===k.id&&r.status==="approved").sort((a,b)=>(b.approvedAt||0)-(a.approvedAt||0));
    return `<section class="stbox"><h2>${esc(k.name)}</h2>${L.length?`<ul class="todol">${L.map(r=>`<li>${icn("award","sm")}<span><b>${esc(rcTerm(r.term).name)} · ${esc(clsName(r.classId))}</b><small>Duyệt ${fmtDay(r.approvedAt)} · ${esc(r.approvedByName||"")}</small></span><button class="btn small" data-act="op-rc-pview" data-id="${esc(r.id)}">Xem / in phiếu</button></li>`).join("")}</ul>`:`<p class="muted">Chưa có phiếu báo đã duyệt.</p>`}</section>`}).join("")||`<p class="muted">Chưa có học sinh nào được gắn với tài khoản này.</p>`}`}
async function rcWrite(uid,status){const st=OPST().rc,c=rcClassCur(),term=rcTermCur(),me=meUser();if(!c)return;const id=rcId(c.id,term,uid),old=RCS[id];
  const el=document.getElementById("rc-cm-"+uid),comment=String(el?el.value:st.d[uid]!=null?st.d[uid]:old?old.comment||"":"").trim().slice(0,800);
  const P=plan(),doc=Object.assign({},old||{},{uid,classId:c.id,term,year:c.year||(P&&P.year)||"",comment,status});delete doc.id;
  if(myRole()==="teacher"||!old||!old.by){doc.by=old&&old.by&&myRole()!=="teacher"?old.by:me.id;doc.byName=old&&old.byName&&myRole()!=="teacher"?old.byName:me.name}
  doc.at=Date.now();if(status==="approved"){doc.approvedBy=me.id;doc.approvedByName=me.name;doc.approvedAt=Date.now()}else{delete doc.approvedBy;delete doc.approvedByName;delete doc.approvedAt}
  await sdb().doc("reports/"+id).set(doc);delete st.d[uid]}
function rcAct(uid,status,msg){const st=OPST().rc;rcWrite(uid,status).then(()=>opSet(st,msg+" · "+opName(uid)+".","ok")).catch(e=>opSet(st,errText(e),"bad"))}
async function rcBulk(filter,status,label){const st=OPST().rc,c=rcClassCur(),term=rcTermCur();if(!c)return;let n=0;
  try{for(const k of classStudents(c)){const R=RCS[rcId(c.id,term,k.id)],el=document.getElementById("rc-cm-"+k.id),cm=el?el.value.trim():R?R.comment:"";if(!filter(R,cm))continue;await rcWrite(k.id,status);n++}
    opSet(st,label.replace("%n",n),n?"ok":"bad")}catch(e){opSet(st,errText(e),"bad")}}

/* ---------- 8. sự kiện ---------- */
function opForm(ob){const o=OPST();return ob==="adm"?o.adm.form:ob==="tt"?o.tt.form:ob==="bulk"?o.fee.bulk:ob==="pay"?o.fee.pay:ob==="pr"?o.pr:null}
function opBind(t){const ob=t.dataset&&t.dataset.ob;if(!ob)return false;const F=opForm(ob);if(!F)return true;F[t.name]=t.type==="checkbox"?t.checked:t.value;return true}
document.addEventListener("input",e=>{const t=e.target;if(t.dataset&&t.dataset.rc){OPST().rc.d[t.dataset.rc]=t.value;return}
  if(!opBind(t))return;const ob=t.dataset.ob;if(ob==="tt")ttLive();
  if(ob==="bulk"&&t.name==="amount"){const h=document.getElementById("fb-amt-h"),v=parseVnd(t.value);if(h)h.textContent=v?vnd(v)+" · "+vndWords(v):"Ví dụ 1200000"}});
document.addEventListener("change",e=>{const t=e.target;if(t.closest&&t.closest("#opsdlg")){const f=t.form;if(f&&t.name==="par"){[["new","pl-parnew"],["old","pl-parold"]].forEach(([v,id])=>{const fs=document.getElementById(id);if(fs){fs.disabled=t.value!==v;fs.hidden=t.value!==v}})}
    if(f&&t.name==="acct"){const fs=document.getElementById("pl-newacct");if(fs){fs.disabled=t.value!=="new";fs.hidden=t.value!=="new"}}return}
  if(t.dataset&&t.dataset.opFilter){const [a,k]=t.dataset.opFilter.split(".");const o=OPST()[a];o[k]=t.value;if(a==="fee")o.pay=null;render();return}
  if(opBind(t)){if(t.dataset.ob==="tt")ttLive();if(t.dataset.rr!=null)render();return}
  const a=t.dataset&&t.dataset.act;if(!a)return;
  if(a==="op-adm-st"){const d=ADM[t.dataset.id];if(!d)return;const o=Object.assign({},d,{status:t.value});delete o.id;sdb().doc("admissions/"+d.id).set(o).then(()=>opSet(OPST().adm,"Đã chuyển hồ sơ "+d.name+" sang “"+ADM_ST[t.value]+"”.","ok")).catch(er=>opSet(OPST().adm,errText(er),"bad"))}
  else if(a==="op-pr-map"){OPST().pr.map[t.dataset.id]=t.value;render()}});
document.addEventListener("submit",e=>{const f=e.target,k=f.dataset&&f.dataset.opform;if(!k)return;e.preventDefault();
  f.querySelectorAll("[data-ob]").forEach(opBind);
  if(k==="adm"){if(typeof MWG!=="undefined"&&!MWG.checkFields(f.querySelectorAll("input,select,textarea")))return;admSave()}
  else if(k==="place")admPlace(f);
  else if(k==="tt")ttSave(f);
  else if(k==="bulk")feeBulkSave(f);
  else if(k==="pay")feePaySave(f);
  else if(k==="promote"){if(typeof MWG!=="undefined"&&!MWG.checkFields(f.querySelectorAll("input")))return;prConfirm()}});
document.addEventListener("click",e=>{const b=e.target.closest("[data-act]");if(!b||b.tagName==="SELECT")return;const a=b.dataset.act,id=b.dataset.id;if(!/^op-/.test(a))return;const o=OPST();
  if(a==="op-go"){go(b.dataset.to)}
  else if(a==="op-dlg-close")opsDialogClose();
  /* tuyển sinh */
  else if(a==="op-adm-new"){o.adm.form={grade:""};o.adm.msg="";render();setTimeout(()=>{const i=document.getElementById("admf-name");i&&i.focus()},0)}
  else if(a==="op-adm-edit"){const d=ADM[id];if(!d)return;o.adm.form=Object.assign({},d);o.adm.msg="";render();setTimeout(()=>{const i=document.getElementById("admf-name");i&&i.focus()},0)}
  else if(a==="op-adm-cancel"){o.adm.form=null;render()}
  else if(a==="op-adm-place")admPlaceOpen(id);
  /* lên lớp */
  else if(a==="op-pr-run")prRun();
  else if(a==="op-pr-undo"){const L=OPSLOG.promotion;if(!L)return;opsDialogOpen("Hoàn tác lên lớp?",`<p>Trả mọi lớp và học sinh về trạng thái trước lần lên lớp ${esc(L.fromYear)} → ${esc(L.toYear)} (${fmtDate(L.at)}). Lớp tạo mới khi chạy sẽ bị xoá.</p><p class="ferr show" id="opsdlg-err" role="alert" hidden></p>
    <div class="opdlgact"><button class="btn ghost" type="button" data-act="op-dlg-close" autofocus>Không</button><button class="btn" type="button" data-act="op-pr-undoyes">Hoàn tác</button></div>`)}
  else if(a==="op-pr-undoyes")prUndo();
  /* thời khoá biểu */
  else if(a==="op-tt-sub"){o.tt.sub=id;render()}
  else if(a==="op-tt-new"){const f=o.tt.f;o.tt.form={dow:1,start:"18:00",end:"19:30",classId:f&&f[0]==="c"?f.slice(2):"",teacherId:f&&f[0]==="t"?f.slice(2):"",room:f&&f[0]==="r"?f.slice(2):"",subject:""};o.tt.force=false;o.tt.msg="";render();setTimeout(()=>{const i=document.getElementById("ttf-class");i&&i.focus()},0)}
  else if(a==="op-tt-edit"){const d=TTB[id];if(!d)return;o.tt.form=Object.assign({},d);o.tt.force=false;o.tt.msg="";render();window.scrollTo(0,0);setTimeout(()=>{const i=document.getElementById("ttf-class");i&&i.focus()},0)}
  else if(a==="op-tt-cancel"){o.tt.form=null;o.tt.force=false;render()}
  else if(a==="op-tt-del"){const d=TTB[id];if(!d)return;opsDialogOpen("Xoá buổi học?",`<p>${ttWhen(d)} · ${ttDesc(d)}</p><p class="ferr show" id="opsdlg-err" role="alert" hidden></p><div class="opdlgact"><button class="btn ghost" type="button" data-act="op-dlg-close" autofocus>Không xoá</button><button class="btn" type="button" data-act="op-tt-delyes" data-id="${esc(id)}">Xoá</button></div>`)}
  else if(a==="op-tt-delyes"){sdb().doc("timetable/"+id).delete().then(()=>{opsDialogClose();if(o.tt.form&&o.tt.form.id===id)o.tt.form=null;opSet(o.tt,"Đã xoá buổi học.","ok")}).catch(er=>opsDialogErr(errText(er)))}
  /* học phí */
  else if(a==="op-fee-bulk"){const p=curPer();o.fee.bulk={classId:o.fee.cls||"",period:p,item:"Học phí "+perName(p),amount:"",discount:"",note:""};o.fee.msg="";render();setTimeout(()=>{const i=document.getElementById("fb-cls");i&&i.focus()},0)}
  else if(a==="op-fee-bulkx"){o.fee.bulk=null;render()}
  else if(a==="op-fee-pay"){const f=FEES[id];if(!f)return;o.fee.pay={fid:id,amount:String(feeOwe(f)),date:isoD(),note:""};render();setTimeout(()=>{const b=document.getElementById("oppaybox");b&&b.scrollIntoView({block:"start"});const i=document.getElementById("fp-amt");i&&i.focus({preventScroll:true})},0)}
  else if(a==="op-fee-payx"){o.fee.pay=null;render()}
  else if(a==="op-fee-rcpt"){o.fee.rcpt={fid:id,no:+b.dataset.no};render();window.scrollTo(0,0)}
  else if(a==="op-fee-back"){o.fee.rcpt=null;render()}
  else if(a==="op-fee-csv"){feeCSV();opSet(o.fee,"Đã xuất CSV công nợ ("+feeRows().length+" khoản).","ok")}
  /* phiếu báo */
  else if(a==="op-rc-save"){const s=b.dataset.s;rcAct(b.dataset.u,s,s==="submitted"?"Đã gửi duyệt":"Đã lưu nhận xét")}
  else if(a==="op-rc-approve")rcAct(b.dataset.u,"approved","Đã duyệt phiếu");
  else if(a==="op-rc-unapprove")rcAct(b.dataset.u,"submitted","Đã bỏ duyệt phiếu");
  else if(a==="op-rc-submitall")rcBulk((R,cm)=>!!cm&&(!R||R.status==="draft"),"submitted","Đã gửi duyệt %n phiếu.");
  else if(a==="op-rc-approveall")rcBulk(R=>!!R&&R.status==="submitted","approved","Đã duyệt %n phiếu.");
  else if(a==="op-rc-view"){const c=rcClassCur();if(!c)return;o.rc.print={cid:c.id,term:rcTermCur(),uids:[b.dataset.u]};render();window.scrollTo(0,0)}
  else if(a==="op-rc-printall"){const c=rcClassCur();if(!c)return;o.rc.print={cid:c.id,term:rcTermCur(),uids:classStudents(c).filter(k=>!isGrad(USERS[k.id])).map(k=>k.id)};render();window.scrollTo(0,0)}
  else if(a==="op-rc-pview"){const R=RCS[id];if(!R)return;o.rc.print={cid:R.classId,term:R.term,uids:[R.uid]};render();window.scrollTo(0,0)}
  else if(a==="op-rc-pback"){o.rc.print=null;render()}});
/* đổi tab quản lý → bỏ chế độ in/phiếu thu đang mở */
document.addEventListener("click",e=>{const b=e.target.closest('[data-act="ptab"],[data-act="nav"]');if(!b||!S.ops)return;S.ops.rc.print=null;S.ops.fee.rcpt=null},true);
