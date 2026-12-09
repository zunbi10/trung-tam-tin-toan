/* ===================== v6 · MODERN WEB GUIDANCE (docs/MODERN-WEB.md) =====================
   Các nâng cấp theo bộ hướng dẫn "Modern Web Guidance" (nhóm Chrome, Apache 2.0) — luôn là NÂNG CẤP DẦN:
   trình duyệt cũ không có tính năng thì giữ nguyên hành vi trước đây.
   1. Sheet "Thêm" (mobile) = popover (ui-components/dialog, Rule 3 + declarative-dialog-popover-control);
      dự phòng: lớp phủ tự chế cũ (.sheetback + role=dialog) khi không có Popover API.
   2. Báo lỗi biểu mẫu cho trình đọc màn hình: đồng bộ aria-invalid với :user-invalid, liên kết lỗi qua
      aria-describedby, một vùng aria-live chung (accessibility/accessible-error-announcement,
      forms/validate-input-after-interaction, forms/required-field-feedback); dự phòng khi thiếu :user-invalid.
   3. View transitions khi đổi trang con (tab) và bước bài học, tắt khi prefers-reduced-motion
      (ui-behaviors/same-document-transitions, ui-behaviors/motion).
   4. Vùng bảng cuộn được: tabindex=0 + role=region + tên (ui-atoms/responsive-table).
   5. Bảng lớn (300+ học sinh) nối dòng từng đợt, nhường luồng chính bằng scheduler.yield() (performance/break-up-long-tasks); dự phòng setTimeout.
   Nạp SAU js/90-events.js (bọc render() lần nữa; 87-school.js đã bọc một lần). */
const MWG=(()=>{
  const POP=Object.prototype.hasOwnProperty.call(HTMLElement.prototype,"popover");
  const RM=window.matchMedia?matchMedia("(prefers-reduced-motion: reduce)"):{matches:true};
  let UI_SUP=false;try{UI_SUP=CSS.supports("selector(:user-invalid)")}catch(e){}

  /* ---------- 2. báo lỗi biểu mẫu ---------- */
  const live=document.createElement("div");live.className="vh";live.id="mwg-live";live.setAttribute("aria-live","polite");document.body.append(live);
  let timer=null,lastEl=null;
  const linkError=(el,shown)=>{const id=el.dataset.error;if(!id)return;
    const ids=(el.getAttribute("aria-describedby")||"").split(/\s+/).filter(x=>x&&x!==id);if(shown)ids.push(id);
    if(ids.length)el.setAttribute("aria-describedby",ids.join(" "));else el.removeAttribute("aria-describedby")};
  const spoken=n=>{const c=n.cloneNode(true);c.querySelectorAll('[aria-hidden="true"],svg').forEach(x=>x.remove());return c.textContent.replace(/\s+/g," ").trim()};
  const announce=el=>{const er=document.getElementById(el.dataset.error);if(!er)return;const lb=el.labels&&el.labels[0]?spoken(el.labels[0])+": ":"";
    clearTimeout(timer);live.textContent="";lastEl=el;timer=setTimeout(()=>{live.textContent=lb+spoken(er)},500)};
  const dirty=new WeakMap(),announced=new WeakSet();
  const isBad=el=>{if(el.classList.contains("uinv")){if(el.validity&&el.validity.valid)el.classList.remove("uinv");else return true}
    if(UI_SUP)return el.matches(":user-invalid");
    const d=dirty.get(el);const bad=!!(d&&d.i&&d.b&&el.validity&&!el.validity.valid);if(bad)el.classList.add("uinv");return bad};
  function sync(el,ann){if(!el||!el.dataset||!el.dataset.error||!el.matches("input,select,textarea"))return;
    if(isBad(el)){if(ann&&!announced.has(el)){announce(el);announced.add(el)}el.setAttribute("aria-invalid","true");linkError(el,true)}
    else{el.setAttribute("aria-invalid","false");linkError(el,false);announced.delete(el);if(lastEl===el){clearTimeout(timer);live.textContent=""}}}
  document.addEventListener("blur",e=>{const t=e.target;if(t&&t.dataset&&t.dataset.error){const d=dirty.get(t)||{};d.b=true;dirty.set(t,d);sync(t,true)}},true);
  document.addEventListener("input",e=>{const t=e.target;if(t&&t.dataset&&t.dataset.error){const d=dirty.get(t)||{};d.i=true;dirty.set(t,d);sync(t,false)}},true);
  document.addEventListener("change",e=>sync(e.target,true),true);
  document.addEventListener("invalid",e=>{announced.add(e.target);sync(e.target,false)},true);
  /* kiểm tra một nhóm ô khi bấm nút lưu (không có form submit): đánh dấu ô sai, aria-invalid, focus ô sai đầu tiên */
  function checkFields(list){const bad=[...list].filter(el=>el.willValidate&&el.validity&&!el.validity.valid);
    bad.forEach(el=>{el.classList.add("uinv");announced.add(el);sync(el,false)});if(bad.length)bad[0].focus();return !bad.length}

  /* ---------- 3. view transitions ---------- */
  let vtN=0;
  function vt(update,after){const canVT=typeof document.startViewTransition==="function"&&!RM.matches&&!document.hidden;
    if(!canVT){update();after&&after();return null}
    vtN++;window.__vtCount=vtN;let t;
    try{t=document.startViewTransition(update)}catch(e){update();after&&after();return null}
    /* v8: chuyển cảnh bị bỏ qua (bấm nhanh liên tiếp) → ready/finished reject "Transition was skipped": nuốt lỗi, không phải lỗi trang */
    try{t.ready.catch(()=>{});t.finished.catch(()=>{})}catch(e){}
    if(after)t.updateCallbackDone.then(after,()=>{});return t}
  /* vẽ lại có chuyển cảnh; sau đó trả focus về nút vừa bấm (nếu còn) hoặc tiêu đề trang */
  function vtRender(focusSel){const hadFocus=document.activeElement&&document.activeElement!==document.body;
    vt(()=>render(),()=>{if(!hadFocus)return;const a=document.activeElement;if(a&&a!==document.body&&document.contains(a))return;
      const el=focusSel&&[...document.querySelectorAll(focusSel)].find(x=>x.offsetParent!==null);
      if(el){el.focus({preventScroll:true});return}
      const h=document.querySelector("#main h1, #app h1");if(h){if(!h.hasAttribute("tabindex"))h.setAttribute("tabindex","-1");h.focus({preventScroll:true})}})}

  /* ---------- 1. sheet "Thêm" = popover ---------- */
  const sheet=()=>document.getElementById("navsheet");
  document.addEventListener("toggle",e=>{const t=e.target;if(!t||t.id!=="navsheet"||!POP)return;const open=e.newState==="open";
    const m=document.querySelector(".navmore");if(m)m.setAttribute("aria-expanded",String(open));
    if(S.navMore!==open){S.navMore=open;if(open){const f=t.querySelector(".navi");f&&f.focus()}}},true);

  /* ---------- 4. bảng cuộn: có thể cuộn bằng bàn phím + có tên vùng ---------- */
  function scrollRegions(){document.querySelectorAll(".ptable,.gridwrap").forEach(w=>{if(w.dataset.mwgR)return;
    if(w.scrollWidth<=w.clientWidth+1&&w.scrollHeight<=w.clientHeight+1)return;w.dataset.mwgR="1";
    if(!w.hasAttribute("tabindex"))w.tabIndex=0;if(!w.getAttribute("role"))w.setAttribute("role","region");
    if(!w.hasAttribute("aria-label")&&!w.hasAttribute("aria-labelledby")){let n=w,h=null;
      for(let i=0;i<6&&n&&!h;i++){let p=n.previousElementSibling;while(p&&!h){h=p.matches("h1,h2,h3")?p:p.querySelector&&p.querySelector("h1,h2,h3");p=p.previousElementSibling}n=n.parentElement}
      w.setAttribute("aria-label",((h&&h.textContent.trim())||"Bảng dữ liệu")+" (bảng cuộn được)")}})}

  /* ---------- 5. tác vụ dài → chia nhỏ (performance/break-up-long-tasks) ---------- */
  const yieldMain=()=>window.scheduler&&typeof scheduler.yield==="function"?scheduler.yield():new Promise(r=>setTimeout(r,0));
  let queue=[];
  function later(fn){queue.push(fn)}
  async function appendRows(tableId,items,rowFn,noteId,tok){const tb=document.querySelector("#"+tableId+" tbody");if(!tb||(tok!=null&&tb.parentNode.dataset.tok!==String(tok)))return;
    await yieldMain();let dl=performance.now()+40; /* nhường luồng ngay: lượt vẽ đầu chỉ gồm 120 dòng */
    for(let i=0;i<items.length;i+=25){if(!tb.isConnected)return;tb.insertAdjacentHTML("beforeend",items.slice(i,i+25).map(rowFn).join(""));
      if(performance.now()>=dl){await yieldMain();dl=performance.now()+40}}
    if(tb.isConnected){const n=document.getElementById(noteId);n&&n.remove()}}
  function afterRender(focusNavi){const q=queue;queue=[];q.forEach(f=>{try{f()}catch(e){console.warn(e)}});
    const sh=sheet();
    if(POP&&S.navMore&&sh&&sh.hasAttribute("popover")){const m=document.querySelector(".navmore"),visible=m&&m.offsetParent!==null; /* chỉ đo (ép layout) khi sheet đang mở */
      if(S.navMore&&visible&&!sh.matches(":popover-open")){try{sh.showPopover()}catch(e){}
        const f=(focusNavi&&sh.querySelector('.navi[data-to="'+focusNavi+'"]'))||null;if(f)f.focus({preventScroll:true})}
      else if(S.navMore&&!visible)S.navMore=false}
    /* đo bề rộng (ép layout) tối đa một lần mỗi khung hình — nhiều lượt vẽ liên tiếp (vd. nhập 276 bài) không bị nhân chi phí */
    if(!scanQ){scanQ=true;(window.requestAnimationFrame||setTimeout)(()=>{scanQ=false;try{scrollRegions()}catch(e){}})}}
  let scanQ=false;
  return {POP,RM,vt,vtRender,checkFields,sync,afterRender,later,appendRows,get vtCount(){return vtN}}})();

/* vẽ lại: giữ sheet "Thêm" đang mở + focus mục đang chọn qua các lần vẽ lại do dữ liệu cập nhật */
const _renderV6=render;
render=function(){const a=document.activeElement,inSheet=a&&a.closest&&a.closest("#navsheet")&&a.dataset?a.dataset.to:null;
  _renderV6();try{MWG.afterRender(inSheet)}catch(e){console.warn(e)}};
function vtRender(sel){MWG.vtRender(sel)}
MWG.afterRender();
