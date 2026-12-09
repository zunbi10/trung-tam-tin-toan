/* ===================== v8 → v9.1 · ĐIỀU HƯỚNG THEO NHÓM CHỨC NĂNG (trang quản lý) =====================
   Chỉ đổi cách điều hướng: id tab, nội dung trang con, S.ptab và hành động data-act="ptab" giữ nguyên (52-studio.js xử lý).
   - NAV_GROUPS: cấu hình nhóm DUY NHẤT. Tab có id không nằm trong nhóm nào → nhóm cuối "Khác".
   - navGroupsFor(tabs): gom danh sách roleTabs() của vai trò hiện tại → các nhóm khác rỗng.
   - v9.1 ≥1024px: menu dọc dạng accordion trong sidebar trái (<nav class="sn">), nhiều nhóm mở cùng lúc,
     nhớ mở/đóng từng nhóm theo vai trò (localStorage tt.navopen.<vai trò>). 768–1023px: sidebar là dải biểu tượng (rail),
     bấm nhóm → bảng nổi (flyout) cạnh rail. <768px: nút "Chức năng" mở sheet <dialog> có các nhóm dạng <details>.
   - Trong nội dung trang (.ngbar): nút "Chức năng" (điện thoại) + đường dẫn "Nhóm › Trang" (≥768px).
   - ≤3 trang (vd. vai trò ít trang): giữ thanh tab phẳng cũ (ptabsHTML).
   Nạp SAU js/95-modern.js; bọc header/navMain/navOverflow/curTab/vParent/render, không sửa file cũ. */
const NAV_GROUPS=[
  {id:"overview",label:"Tổng quan",icon:"target",tabs:["hq","today","week"]},
  {id:"teach",label:"Đào tạo",icon:"book",tabs:["studio","quizzes","exams","progress","gradebook","reports","rcards"]},
  {id:"academic",label:"Học vụ",icon:"class",tabs:["admis","classes","hclasses","class","students","promote","tkb","attendance"]},
  {id:"finance",label:"Tài chính",icon:"wallet",tabs:["fees"]},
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
Object.assign(NAV_ICON,{quizzes:"check-circle",gradebook:"grid",rcards:"award",admis:"clipboard",promote:"trend",tkb:"calendar",
  attendance:"check",fees:"wallet",users:"key"});
const NG=(()=>{
  const LSK="tt.navlast.",OSK="tt.navopen.";
  const st={sheet:false,acc:null,fly:null};
  const rail=()=>window.matchMedia("(min-width:768px) and (max-width:1023.98px)").matches;
  const active=()=>!!(S.who&&S.who.parent&&!S.who.preview)&&roleTabs().length>NAV_FLAT_MAX;
  const remember=id=>{try{localStorage.setItem(LSK+myRole(),id)}catch(e){}};
  const recall=()=>{try{return localStorage.getItem(LSK+myRole())}catch(e){return null}};
  /* trạng thái mở/đóng nhóm do người dùng chọn: {gid:true|false}; nhóm chưa chọn → mở nếu chứa trang hiện tại */
  const openMap=()=>{try{const o=JSON.parse(localStorage.getItem(OSK+myRole())||"{}");return o&&typeof o==="object"?o:{}}catch(e){return {}}};
  const saveOpen=o=>{try{localStorage.setItem(OSK+myRole(),JSON.stringify(o))}catch(e){}};
  const curGroup=(G,cur)=>G.find(g=>g.tabs.some(t=>t[0]===cur))||G[0];
  const badge=id=>{const n=id==="studio"&&typeof EXT!=="undefined"&&EXT.ldocs?Object.keys(EXT.ldocs).length:0;return n?`<small class="nbadge">${n}</small>`:""};
  const sbadge=id=>{const n=id==="studio"&&typeof EXT!=="undefined"&&EXT.ldocs?Object.keys(EXT.ldocs).length:0;return n?`<small class="nbadge" title="${n} bài">${n>99?"99+":n}</small>`:""};
  const item=([id,nm],cur)=>`<button class="ngitem" data-act="ptab" data-id="${id}"${cur===id?' aria-current="page"':""}>
     <span class="ngi">${icn(NAV_ICON[id]||"list")}</span><span class="ngt"><b>${esc(nm)}</b>${NAV_DESC[id]?`<small>${esc(NAV_DESC[id])}</small>`:""}</span>${badge(id)}</button>`;
  const SHORT={overview:"Tổng quan",teach:"Đào tạo",academic:"Học vụ",finance:"Tài chính",accounts:"Tài khoản",comms:"Tin tức",system:"Hệ thống",other:"Khác"};
  /* ---- menu bên trái (sidebar) ---- */
  function sideHTML(){const tabs=roleTabs(),cur=curTab(),G=navGroupsFor(tabs),cg=curGroup(G,cur),om=openMap();
    const rows=G.map(g=>{const on=g===cg,sh=esc(SHORT[g.id]||g.label);
      if(g.tabs.length===1){const [id,nm]=g.tabs[0];
        return `<li><button class="snrow snlink${on?" on":""}" data-act="ptab" data-id="${id}" data-sng="${g.id}"${cur===id?' aria-current="page"':""} title="${esc(nm)}"><span class="sni">${icn(g.icon)}</span><span class="snt">${esc(g.label)}</span><span class="sns" aria-hidden="true">${sh}</span>${sbadge(id)}</button></li>`}
      const open=g.id in om?!!om[g.id]:on,fly=st.fly===g.id;
      return `<li class="sng${open?" open":""}${fly?" fly":""}"><button class="snrow sngrp${on?" on":""}" id="sng-${g.id}" data-sng="${g.id}" aria-expanded="${rail()?fly:open}" aria-controls="snp-${g.id}" title="${esc(g.label)}"><span class="sni">${icn(g.icon)}</span><span class="snt">${esc(g.label)}</span><span class="sns" aria-hidden="true">${sh}</span>${icn("chev-down","sncv")}</button>
        <ul class="snsub" id="snp-${g.id}" aria-labelledby="sng-${g.id}"><li class="snfh" aria-hidden="true">${esc(g.label)}</li>${g.tabs.map(([id,nm])=>`<li><button class="snrow snitem" data-act="ptab" data-id="${id}"${cur===id?' aria-current="page"':""}><span class="sni">${icn(NAV_ICON[id]||"list")}</span><span class="snt">${esc(nm)}</span>${sbadge(id)}</button></li>`).join("")}</ul></li>`}).join("");
    return `<nav class="sn" aria-label="Chức năng quản lý"><ul class="snl">${rows}</ul></nav>`}
  const grpLi=gid=>{const b=document.getElementById("sng-"+gid);return b&&b.closest(".sng")};
  function toggleAcc(gid,v){const li=grpLi(gid);if(!li)return;const open=v===undefined?!li.classList.contains("open"):v;
    li.classList.toggle("open",open);li.querySelector(".sngrp").setAttribute("aria-expanded",String(open));const o=openMap();o[gid]=open;saveOpen(o)}
  function placeFly(gid){const li=grpLi(gid);if(!li)return;const b=li.querySelector(".sngrp"),m=li.querySelector(".snsub"),r=b.getBoundingClientRect(),vh=window.innerHeight;
    const h=m.offsetHeight||200;m.style.left=(li.closest(".top").getBoundingClientRect().right+6)+"px";m.style.top=Math.max(8,Math.min(r.top,vh-8-h))+"px"}
  function openFly(gid,focus){if(st.fly&&st.fly!==gid)closeFly(false);const li=grpLi(gid);if(!li)return;st.fly=gid;li.classList.add("fly");
    li.querySelector(".sngrp").setAttribute("aria-expanded","true");placeFly(gid);
    if(focus){const f=li.querySelector('.snitem[aria-current="page"]')||li.querySelector(".snitem");f&&f.focus({preventScroll:true})}}
  function closeFly(ret){const gid=st.fly;st.fly=null;if(!gid)return;const li=grpLi(gid);if(!li)return;li.classList.remove("fly");const b=li.querySelector(".sngrp");b.setAttribute("aria-expanded","false");ret&&b.focus({preventScroll:true})}
  /* ---- trong nội dung: nút Chức năng (điện thoại) + đường dẫn ---- */
  function barHTML(){const tabs=roleTabs(),cur=curTab(),G=navGroupsFor(tabs),cg=curGroup(G,cur),ct=tabs.find(t=>t[0]===cur)||tabs[0];
    const sheet=`<dialog class="ngsheet" id="ngsheet" aria-labelledby="ngsheet-t"><div class="sheeth"><b id="ngsheet-t">Chức năng</b><button class="iconbtn ngclose" data-ngx="close" aria-label="Đóng">${icn("x")}</button></div>
      <div class="ngacc">${G.map(g=>{const open=st.acc?st.acc.has(g.id):g===cg;
        return `<details data-ng="${g.id}"${open?" open":""}><summary>${icn(g.icon)}<span>${esc(g.label)}</span><small>${g.tabs.length}</small>${icn("chev-down","ngcv")}</summary><div class="ngaccl">${g.tabs.map(t=>item(t,cur)).join("")}</div></details>`}).join("")}</div></dialog>`;
    return `<div class="ngbar noprint">
      <button class="ngphone" data-ngx="sheet" aria-haspopup="dialog" aria-expanded="false" aria-controls="ngsheet">${icn("menu")}<span class="ngpl">Chức năng</span><b>${esc(ct[1])}</b>${icn("chev-down","ngcv")}</button>
      <p class="ngcrumb">${cg.label!==ct[1]?`<span>${esc(cg.label)}</span><span aria-hidden="true">›</span>`:""}<b>${esc(ct[1])}</b></p>${sheet}</div>`}
  /* bấm */
  document.addEventListener("click",e=>{const t=e.target;if(!t.closest)return;
    const it=t.closest('[data-act="ptab"]');
    if(it&&it.closest(".sn,.ngbar")){remember(it.dataset.id);st.acc=null;closeFly(false);
      /* vào trang của một nhóm → nhóm đó về mặc định (mở) */
      const g=navGroupsFor(roleTabs()).find(x=>x.tabs.some(y=>y[0]===it.dataset.id));if(g){const o=openMap();if(g.id in o){delete o[g.id];saveOpen(o)}}
      if(st.sheet){st.sheet=false;const d=document.getElementById("ngsheet");d&&d.open&&d.close()}return}
    const gb=t.closest(".sngrp");if(gb){e.preventDefault();const g=gb.dataset.sng;
      if(rail()){st.fly===g?closeFly(false):openFly(g,e.detail===0)}else toggleAcc(g);return}
    if(st.fly&&!t.closest(".snsub"))closeFly(false);
    const sx=t.closest("[data-ngx]");if(sx){if(sx.dataset.ngx==="sheet")openSheet();else closeSheet(true);return}
    if(t.matches&&t.matches("dialog.ngsheet")){closeSheet(true);return} /* chạm nền */},true);
  document.addEventListener("click",e=>{if(e.target.closest&&e.target.closest(".ngacc summary"))setTimeout(()=>{st.acc=new Set([...document.querySelectorAll(".ngacc>details[open]")].map(x=>x.dataset.ng))},0)});
  /* bàn phím: mũi tên lên/xuống giữa các hàng đang hiện, Home/End; Esc đóng bảng nổi; → mở bảng nổi (rail) */
  document.addEventListener("keydown",e=>{const t=e.target;if(!t.closest)return;const nav=t.closest(".sn");if(!nav)return;
    const row=t.closest(".snrow");if(!row)return;
    const rows=[...nav.querySelectorAll(".snrow")].filter(x=>x.offsetParent!==null&&x.getClientRects().length);const i=rows.indexOf(row);
    if(e.key==="ArrowDown"||e.key==="ArrowUp"){e.preventDefault();const n=rows[(i+(e.key==="ArrowDown"?1:-1)+rows.length)%rows.length];n&&n.focus()}
    else if(e.key==="Home"||e.key==="End"){e.preventDefault();rows[e.key==="Home"?0:rows.length-1].focus()}
    else if(e.key==="Escape"&&st.fly){e.preventDefault();e.stopPropagation();closeFly(true)}
    else if(row.classList.contains("sngrp")&&(e.key==="ArrowRight"||e.key==="ArrowLeft")){e.preventDefault();const g=row.dataset.sng;
      if(rail()){e.key==="ArrowRight"?openFly(g,true):closeFly(true)}else toggleAcc(g,e.key==="ArrowRight")}
    else if(e.key==="ArrowLeft"&&row.classList.contains("snitem")){const li=row.closest(".sng");if(li){e.preventDefault();if(rail())closeFly(true);else li.querySelector(".sngrp").focus()}}
    else if(e.key==="Tab"&&st.fly&&row.classList.contains("snitem")){const its=[...row.closest(".snsub").querySelectorAll(".snitem")];
      if((!e.shiftKey&&row===its[its.length-1])||(e.shiftKey&&row===its[0]))closeFly(false)}},true);
  window.addEventListener("resize",()=>{if(st.fly){if(!rail())closeFly(false);else placeFly(st.fly)}});
  document.addEventListener("scroll",e=>{if(st.fly&&!(e.target.closest&&e.target.closest(".snsub")))placeFly(st.fly)},true);
  /* sheet điện thoại */
  function openSheet(){const d=document.getElementById("ngsheet");if(!d)return;st.sheet=true;if(!d.open){try{d.showModal()}catch(e){d.setAttribute("open","")}}
    const b=document.querySelector(".ngphone");b&&b.setAttribute("aria-expanded","true");const f=d.querySelector('.ngitem[aria-current="page"]')||d.querySelector("summary");f&&f.focus({preventScroll:true})}
  function closeSheet(ret){const d=document.getElementById("ngsheet");st.sheet=false;if(d&&d.open)d.close();const b=document.querySelector(".ngphone");if(b){b.setAttribute("aria-expanded","false");ret&&b.focus({preventScroll:true})}}
  document.addEventListener("close",e=>{if(e.target&&e.target.id==="ngsheet"&&st.sheet){st.sheet=false;const b=document.querySelector(".ngphone");if(b){b.setAttribute("aria-expanded","false");b.focus({preventScroll:true})}}},true);
  /* sau mỗi lần vẽ lại: giữ cuộn của menu, mở lại bảng nổi / sheet, trả focus về đúng hàng */
  function after(f,scr){const nav=document.querySelector(".sn");
    if(nav&&scr)nav.scrollTop=scr;
    if(st.fly){const g=st.fly;st.fly=null;if(grpLi(g)&&rail())openFly(g,false)}
    if(f&&f.sel){const el=document.querySelector(f.sel);el&&el.focus({preventScroll:true})}
    if(st.sheet){const d=document.getElementById("ngsheet");if(d&&!d.open){try{d.showModal()}catch(e){d.setAttribute("open","")}const b=document.querySelector(".ngphone");b&&b.setAttribute("aria-expanded","true");
      const x=(f&&f.sheet&&d.querySelector('.ngitem[data-id="'+f.sheet+'"]'))||d.querySelector('.ngitem[aria-current="page"]')||d.querySelector("summary");x&&x.focus({preventScroll:true})}}}
  return {st,active,rail,sideHTML,barHTML,after,remember,recall,openFly,closeFly,toggleAcc,openSheet,closeSheet}})();

/* ---- bọc các hàm khung (giữ chữ ký) ---- */
const _navMainV8=navMain;
navMain=function(){if(NG.active())return "";return _navMainV8()};           /* nhóm thay cho thanh tab trong sidebar/bottom-nav */
const _navOverflowV8=navOverflow;
navOverflow=function(){if(NG.active())return [];return _navOverflowV8()};
const _headerV91=header;
/* v9.1: chèn menu nhóm vào sidebar (giữa logo và cụm tài khoản) */
header=function(){const h=_headerV91();if(!NG.active())return h;const k=h.indexOf('<div class="who">');const nav=NG.sideHTML();
  return k<0?h.replace("</header>",nav+"</header>"):h.slice(0,k)+nav+h.slice(k)};
const _curTabV8=curTab;
curTab=function(){if(!S.ptab&&S.who&&S.who.parent){const r=NG.recall();if(r&&roleTabs().some(t=>t[0]===r))S.ptab=r}return _curTabV8()};
const _vParentV8=vParent;
/* chèn nút Chức năng + đường dẫn vào HTML một trang quản lý (dùng chung cho các trang do module khác vẽ, vd. js/98-v8.js) */
NG.wrap=function(h){if(!NG.active()||h.indexOf('class="ngbar')>=0)return h;const mk='<span id="main" tabindex="-1"></span>',i=h.indexOf(mk);
  return i<0?NG.barHTML()+h:h.slice(0,i+mk.length)+NG.barHTML()+h.slice(i+mk.length)};
vParent=function(){return NG.wrap(_vParentV8())};
const _renderV8=render;
render=function(){const a=document.activeElement;let f=null;const nav=document.querySelector(".sn"),scr=nav?nav.scrollTop:0;
  if(a&&a.closest){if(a.closest(".sn")){f={sel:a.dataset.act==="ptab"?'.sn [data-act="ptab"][data-id="'+a.dataset.id+'"]':'#'+a.id}}else if(a.closest("#ngsheet")){f={sheet:a.dataset.id}}}
  _renderV8();try{NG.after(f,scr)}catch(e){console.warn(e)}};
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest('[data-act="ptab"]');if(b&&S.who&&S.who.parent){NG.remember(b.dataset.id);NG.st.acc=null}},true);
