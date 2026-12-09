/* ===================== v8 · ĐIỀU HƯỚNG THEO NHÓM CHỨC NĂNG (trang quản lý) =====================
   Thay dãy tab ngang dài bằng các NHÓM, mỗi nhóm là một menu xổ xuống. Chỉ đổi cách điều hướng:
   id tab, nội dung trang con, S.ptab và hành động data-act="ptab" giữ nguyên (52-studio.js xử lý).
   - NAV_GROUPS: cấu hình nhóm DUY NHẤT. Tab có id không nằm trong nhóm nào → nhóm cuối "Khác".
   - navGroupsFor(tabs): gom danh sách roleTabs() của vai trò hiện tại → các nhóm khác rỗng.
   - ≥768px: thanh nhóm ngang (cuộn ngang ở máy tính bảng) + menu = popover (Popover API + anchor positioning;
     dự phòng: định vị bằng JS). <768px: nút "Chức năng" mở sheet <dialog> có các nhóm dạng <details>.
   - ≤3 trang (vd. vai trò ít trang): giữ thanh tab phẳng cũ (ptabsHTML).
   Nạp SAU js/95-modern.js; bọc navMain/navOverflow/curTab/vParent/render, không sửa file cũ. */
const NAV_GROUPS=[
  {id:"overview",label:"Tổng quan",icon:"target",tabs:["hq","today","week"]},
  {id:"teach",label:"Đào tạo",icon:"book",tabs:["studio","quizzes","exams","progress","gradebook","reports","rcards"]},
  {id:"academic",label:"Học vụ",icon:"class",tabs:["admis","classes","hclasses","class","students","promote","tkb","attendance"]},
  {id:"finance",label:"Tài chính",icon:"list",tabs:["fees"]},
  {id:"accounts",label:"Tài khoản",icon:"users",tabs:["users","teachers"]},
  {id:"comms",label:"Truyền thông",icon:"bell",tabs:["notices","plan"]},
  {id:"system",label:"Hệ thống",icon:"settings",tabs:["settings"]}];
const NAV_OTHER={id:"other",label:"Khác",icon:"more"};
const NAV_DESC={hq:"Bức tranh chung của trường",today:"Việc cần làm trong ngày",week:"Lịch và bài của con tuần này",
  studio:"Soạn, nhập và duyệt bài học",quizzes:"Bài kiểm tra và bài ôn tập",exams:"Phạm vi và đề kiểm tra định kỳ",progress:"Tiến độ học của học sinh",
  gradebook:"Bảng điểm theo lớp",reports:"Báo cáo học tập, in theo kỳ",rcards:"Phiếu báo kết quả gửi phụ huynh",
  admis:"Hồ sơ đăng ký nhập học",classes:"Tạo lớp, xếp học sinh, giáo viên",hclasses:"Các lớp và chỉ số chính",class:"Bài giao, chấm bài, điểm danh",
  students:"Tra cứu hồ sơ học sinh",promote:"Chuyển lớp sang năm học mới",tkb:"Lịch các buổi học",attendance:"Điểm danh và chuyên cần",
  fees:"Khoản thu, công nợ, phiếu thu",users:"Cấp mã, mật khẩu, vai trò",teachers:"Đội ngũ và bài chờ chấm",
  notices:"Gửi và theo dõi thông báo",plan:"Mốc kế hoạch năm học",settings:"Tên trung tâm, sao lưu, cấu hình"};
const NAV_FLAT_MAX=3;
function navGroupsFor(tabs){const seen=new Set(),byId=new Map(tabs.map(t=>[t[0],t]));
  const out=NAV_GROUPS.map(g=>({id:g.id,label:g.label,icon:g.icon,tabs:g.tabs.filter(id=>byId.has(id)&&!seen.has(id)&&seen.add(id)).map(id=>byId.get(id))})).filter(g=>g.tabs.length);
  const rest=tabs.filter(t=>!seen.has(t[0]));if(rest.length)out.push(Object.assign({},NAV_OTHER,{tabs:rest}));return out}
const NG=(()=>{
  const POP=Object.prototype.hasOwnProperty.call(HTMLElement.prototype,"popover");
  let ANCHOR=false;try{ANCHOR=CSS.supports("anchor-name: --a")&&CSS.supports("top: anchor(bottom)")}catch(e){}
  const LSK="tt.navlast.";
  const st={open:null,sheet:false,acc:null};
  const active=()=>!!(S.who&&S.who.parent&&!S.who.preview)&&roleTabs().length>NAV_FLAT_MAX;
  const remember=id=>{try{localStorage.setItem(LSK+myRole(),id)}catch(e){}};
  const recall=()=>{try{return localStorage.getItem(LSK+myRole())}catch(e){return null}};
  const badge=id=>{const n=id==="studio"&&typeof EXT!=="undefined"&&EXT.ldocs?Object.keys(EXT.ldocs).length:0;return n?`<small class="nbadge">${n}</small>`:""};
  const item=([id,nm],cur,role)=>`<button class="ngitem" ${role?'role="menuitem" ':""}data-act="ptab" data-id="${id}"${cur===id?' aria-current="page"':""}>
     <span class="ngi">${icn(NAV_ICON[id]||"list")}</span><span class="ngt"><b>${esc(nm)}</b>${NAV_DESC[id]?`<small>${esc(NAV_DESC[id])}</small>`:""}</span>${badge(id)}</button>`;
  function barHTML(){const tabs=roleTabs(),cur=curTab(),G=navGroupsFor(tabs),cg=G.find(g=>g.tabs.some(t=>t[0]===cur))||G[0],ct=tabs.find(t=>t[0]===cur)||tabs[0];
    const lbl=myRole()==="admin"?"Quản trị":myRole()==="principal"?"Trang hiệu trưởng":myRole()==="teacher"?"Trang giáo viên":"Trang phụ huynh";
    const groups=G.map(g=>{const on=g===cg;
      if(g.tabs.length===1){const [id,nm]=g.tabs[0];return `<li><button class="nggrp${on?" on":""}" data-act="ptab" data-id="${id}" data-ng="${g.id}"${cur===id?' aria-current="page"':""} title="${esc(nm)}">${icn(g.icon)}<span>${esc(g.label)}</span></button></li>`}
      const mid="ngm-"+g.id;
      return `<li><button class="nggrp${on?" on":""}" data-ng="${g.id}" aria-haspopup="menu" aria-expanded="false" aria-controls="${mid}" id="ngb-${g.id}"${POP?` popovertarget="${mid}"`:""} style="anchor-name:--ng-${g.id}">${icn(g.icon)}<span>${esc(g.label)}</span>${icn("chev-down","ngcv")}</button>
        <div class="ngmenu" id="${mid}" role="menu" aria-labelledby="ngb-${g.id}"${POP?' popover':' hidden'} style="position-anchor:--ng-${g.id}">${g.tabs.map(t=>item(t,cur,true)).join("")}</div></li>`}).join("");
    const sheet=`<dialog class="ngsheet" id="ngsheet" aria-labelledby="ngsheet-t"><div class="sheeth"><b id="ngsheet-t">Chức năng</b><button class="iconbtn ngclose" data-ngx="close" aria-label="Đóng">${icn("x")}</button></div>
      <div class="ngacc">${G.map(g=>{const open=st.acc?st.acc.has(g.id):g===cg;
        return `<details data-ng="${g.id}"${open?" open":""}><summary>${icn(g.icon)}<span>${esc(g.label)}</span><small>${g.tabs.length}</small>${icn("chev-down","ngcv")}</summary><div class="ngaccl">${g.tabs.map(t=>item(t,cur,false)).join("")}</div></details>`}).join("")}</div></dialog>`;
    return `<nav class="ngbar noprint" aria-label="${lbl}"><ul class="nggroups">${groups}</ul>
      <button class="ngphone" data-ngx="sheet" aria-haspopup="dialog" aria-expanded="false" aria-controls="ngsheet">${icn("menu")}<span class="ngpl">Chức năng</span><b>${esc(ct[1])}</b>${icn("chev-down","ngcv")}</button>
      <p class="ngcrumb"><span>${esc(cg.label)}</span><span aria-hidden="true">›</span><b>${esc(ct[1])}</b></p>${sheet}</nav>`}
  /* ---- vị trí menu ---- */
  function place(menu,btn){if(!menu||!btn)return;const vw=document.documentElement.clientWidth;
    if(ANCHOR&&POP){menu.style.removeProperty("left");menu.style.removeProperty("top");return}
    const r=btn.getBoundingClientRect(),w=Math.min(menu.offsetWidth||320,vw-16);let x=r.left;if(x+w>vw-8)x=Math.max(8,vw-8-w);
    menu.style.left=x+"px";menu.style.top=(r.bottom+6)+"px"}
  const btnOf=gid=>document.getElementById("ngb-"+gid),menuOf=gid=>document.getElementById("ngm-"+gid);
  function setExp(gid,v){const b=btnOf(gid);if(b)b.setAttribute("aria-expanded",String(v))}
  function openMenu(gid,focus){if(st.open&&st.open!==gid)closeMenu(st.open,false);const m=menuOf(gid),b=btnOf(gid);if(!m||!b)return;
    if(POP){if(!m.matches(":popover-open"))try{m.showPopover()}catch(e){}}else{m.hidden=false;m.classList.add("open")}
    st.open=gid;setExp(gid,true);place(m,b);if(focus){const its=[...m.querySelectorAll(".ngitem")];const f=focus==="last"?its[its.length-1]:(m.querySelector('[aria-current="page"]')&&focus!=="first"?m.querySelector('[aria-current="page"]'):its[0]);f&&f.focus({preventScroll:true})}}
  function closeMenu(gid,ret){const m=menuOf(gid);if(m){if(POP){if(m.matches(":popover-open"))try{m.hidePopover()}catch(e){}}else{m.hidden=true;m.classList.remove("open")}}
    if(st.open===gid)st.open=null;setExp(gid,false);if(ret){const b=btnOf(gid);b&&b.focus({preventScroll:true})}}
  /* toggle của popover (light-dismiss, Esc, popover khác mở) → đồng bộ aria-expanded + trạng thái */
  document.addEventListener("toggle",e=>{const t=e.target;if(!t||!t.classList||!t.classList.contains("ngmenu"))return;const gid=t.id.slice(4);
    if(e.newState==="open"){if(st.open&&st.open!==gid)setExp(st.open,false);st.open=gid;setExp(gid,true);place(t,btnOf(gid))}
    else{setExp(gid,false);if(st.open===gid)st.open=null}},true);
  /* bấm */
  document.addEventListener("click",e=>{const t=e.target;if(!t.closest)return;
    const it=t.closest('.ngbar [data-act="ptab"]');if(it){remember(it.dataset.id);st.acc=null;if(st.open)closeMenu(st.open,false);st.open=null;if(st.sheet){st.sheet=false;const d=document.getElementById("ngsheet");d&&d.open&&d.close()}return}
    const gb=t.closest(".nggrp[aria-controls]");if(gb){if(!POP){e.preventDefault();const g=gb.dataset.ng;st.open===g?closeMenu(g,false):openMenu(g,e.detail===0?"cur":null)}return}
    const sx=t.closest("[data-ngx]");if(sx){if(sx.dataset.ngx==="sheet")openSheet();else closeSheet(true);return}
    if(t.matches&&t.matches("dialog.ngsheet")){closeSheet(true);return} /* chạm nền */
    if(!POP&&st.open&&!t.closest(".ngmenu"))closeMenu(st.open,false)},true);
  /* nhớ nhóm người dùng tự gập/mở trong sheet (qua các lần vẽ lại); đổi trang thì về mặc định */
  document.addEventListener("click",e=>{if(e.target.closest&&e.target.closest(".ngacc summary"))setTimeout(()=>{st.acc=new Set([...document.querySelectorAll(".ngacc>details[open]")].map(x=>x.dataset.ng))},0)});
  /* bàn phím */
  document.addEventListener("keydown",e=>{const t=e.target;if(!t.closest)return;
    const gb=t.closest(".nggrp[aria-controls]");
    if(gb&&["ArrowDown","ArrowUp","Enter"," "].includes(e.key)){e.preventDefault();const g=gb.dataset.ng;if(st.open===g&&(e.key==="Enter"||e.key===" ")){closeMenu(g,true);return}openMenu(g,e.key==="ArrowUp"?"last":"first");return}
    if(gb&&(e.key==="ArrowRight"||e.key==="ArrowLeft")){const all=[...document.querySelectorAll(".nggroups>li>.nggrp")];const i=all.indexOf(gb);const n=all[(i+(e.key==="ArrowRight"?1:-1)+all.length)%all.length];if(n){e.preventDefault();n.focus()}return}
    const m=t.closest(".ngmenu");if(!m)return;const its=[...m.querySelectorAll(".ngitem")],i=its.indexOf(t.closest(".ngitem")),gid=m.id.slice(4);
    if(e.key==="ArrowDown"||e.key==="ArrowUp"){e.preventDefault();its[(i+(e.key==="ArrowDown"?1:-1)+its.length)%its.length].focus()}
    else if(e.key==="Home"||e.key==="End"){e.preventDefault();its[e.key==="Home"?0:its.length-1].focus()}
    else if(e.key==="Escape"){e.preventDefault();e.stopPropagation();closeMenu(gid,true)}
    else if(e.key==="Tab"){closeMenu(gid,false)}},true);
  window.addEventListener("scroll",()=>{if(st.open&&!(ANCHOR&&POP))place(menuOf(st.open),btnOf(st.open))},true);
  window.addEventListener("resize",()=>{if(st.open)place(menuOf(st.open),btnOf(st.open))});
  /* sheet điện thoại */
  function openSheet(){const d=document.getElementById("ngsheet");if(!d)return;st.sheet=true;if(!d.open){try{d.showModal()}catch(e){d.setAttribute("open","")}}
    const b=document.querySelector(".ngphone");b&&b.setAttribute("aria-expanded","true");const f=d.querySelector('.ngitem[aria-current="page"]')||d.querySelector("summary");f&&f.focus({preventScroll:true})}
  function closeSheet(ret){const d=document.getElementById("ngsheet");st.sheet=false;if(d&&d.open)d.close();const b=document.querySelector(".ngphone");if(b){b.setAttribute("aria-expanded","false");ret&&b.focus({preventScroll:true})}}
  document.addEventListener("close",e=>{if(e.target&&e.target.id==="ngsheet"&&st.sheet){st.sheet=false;const b=document.querySelector(".ngphone");if(b){b.setAttribute("aria-expanded","false");b.focus({preventScroll:true})}}},true);
  /* sau mỗi lần vẽ lại: mở lại menu / sheet đang mở, trả focus về đúng mục */
  function after(focusId,focusIn){if(!document.querySelector(".ngbar")){st.open=null;st.sheet=false;return}
    if(st.open){const gid=st.open;if(!menuOf(gid)||!btnOf(gid)||btnOf(gid).offsetParent===null){st.open=null}else{st.open=null;openMenu(gid,null);
      if(focusIn==="menu"){const f=menuOf(gid).querySelector('.ngitem[data-id="'+focusId+'"]');f&&f.focus({preventScroll:true})}}}
    if(focusIn==="btn"&&focusId){const b=btnOf(focusId);b&&b.focus({preventScroll:true})}
    if(st.sheet){const d=document.getElementById("ngsheet");if(d&&!d.open){try{d.showModal()}catch(e){d.setAttribute("open","")}const b=document.querySelector(".ngphone");b&&b.setAttribute("aria-expanded","true");
      const f=(focusIn==="sheet"&&focusId&&d.querySelector('.ngitem[data-id="'+focusId+'"]'))||d.querySelector('.ngitem[aria-current="page"]')||d.querySelector("summary");f&&f.focus({preventScroll:true})}}}
  return {POP,ANCHOR,st,active,barHTML,after,remember,recall,openMenu,closeMenu,openSheet,closeSheet}})();

/* ---- bọc các hàm khung (giữ chữ ký) ---- */
const _navMainV8=navMain;
navMain=function(){if(NG.active())return "";return _navMainV8()};           /* nhóm thay cho thanh tab trong sidebar/bottom-nav */
const _navOverflowV8=navOverflow;
navOverflow=function(){if(NG.active())return [];return _navOverflowV8()};
const _curTabV8=curTab;
curTab=function(){if(!S.ptab&&S.who&&S.who.parent){const r=NG.recall();if(r&&roleTabs().some(t=>t[0]===r))S.ptab=r}return _curTabV8()};
const _vParentV8=vParent;
/* chèn thanh nhóm vào HTML một trang quản lý (dùng chung cho các trang do module khác vẽ, vd. js/98-v8.js) */
NG.wrap=function(h){if(!NG.active()||h.indexOf('class="ngbar')>=0||h.indexOf("nggroups")>=0)return h;const mk='<span id="main" tabindex="-1"></span>',i=h.indexOf(mk);
  return i<0?NG.barHTML()+h:h.slice(0,i+mk.length)+NG.barHTML()+h.slice(i+mk.length)};
vParent=function(){return NG.wrap(_vParentV8())};
const _renderV8=render;
render=function(){const a=document.activeElement;let fid=null,fin=null;
  if(a&&a.closest){if(a.closest(".ngmenu")){fin="menu";fid=a.dataset.id}else if(a.closest("#ngsheet")){fin="sheet";fid=a.dataset.id}else if(a.matches(".nggrp")){fin="btn";fid=a.dataset.ng}}
  _renderV8();try{NG.after(fid,fin)}catch(e){console.warn(e)}};
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest('[data-act="ptab"]');if(b&&S.who&&S.who.parent){NG.remember(b.dataset.id);NG.st.acc=null}},true);
