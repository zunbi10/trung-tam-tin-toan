/* v8.2 · DỌN GIAO DIỆN
   1) Bài Python / HTML: tab Mã ↔ Kết quả (Xem trước) dưới 768px; chạy xong tự sang Kết quả, lỗi thì gắn nhãn "Có lỗi".
      Hàng phím ký hiệu chèn tại con trỏ, giữ focus ô mã; khi bàn phím ảo mở, hàng phím bám ngay trên bàn phím (visualViewport).
   2) Hình `fig` (js/61-fig.js): khung hẹp làm chữ hiển thị < 12px → dựng lại với hệ số cỡ chữ k (nhãn tự đẩy tránh nét),
      nới viewBox theo nội dung thật. Hình `fig` + hình vẽ tay (.ill): chạm để phóng to trong hộp thoại (cuộn, +/−, Esc/nút/chạm nền).
 */
(function(){
  const mq=window.matchMedia?matchMedia("(max-width:767px)"):{matches:false};
  /* ---------- 1. IDE ---------- */
  function setIdeTab(t,focusTab){
    const ide=document.querySelector(".ide");if(!ide)return;
    IDE_TAB.key=S.les+"-"+S.step;IDE_TAB.t=t;
    ide.classList.toggle("tab-code",t==="code");ide.classList.toggle("tab-out",t==="out");
    document.querySelectorAll(".idetabs [data-idetab]").forEach(b=>{const on=b.dataset.idetab===t;b.setAttribute("aria-selected",on);b.tabIndex=on?0:-1;if(on&&focusTab)b.focus()});
  }
  function setIdeErr(on){IDE_TAB.key=S.les+"-"+S.step;IDE_TAB.err=!!on;const i=document.querySelector(".idetabs .idebad");if(i)i.hidden=!on;
    const o=document.getElementById("idt-out");if(o)o.classList.toggle("err",!!on)}
  window.setIdeTab=setIdeTab;
  document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-idetab]");if(!b)return;setIdeTab(b.dataset.idetab)});
  document.addEventListener("keydown",e=>{const b=e.target.closest&&e.target.closest("[data-idetab]");if(!b)return;
    if(e.key==="ArrowRight"||e.key==="ArrowLeft"){e.preventDefault();setIdeTab(b.dataset.idetab==="code"?"out":"code",true)}});
  /* Chạy Python: trên điện thoại chuyển sang tab Kết quả; báo lỗi rõ trên tab */
  const _run=runPython;
  runPython=function(code,onDone){
    setIdeErr(false);if(mq.matches)setIdeTab("out");
    return _run(code,function(ok){if(ok!==true){setIdeErr(true);if(mq.matches)setIdeTab("out")}return onDone.apply(this,arguments)})};
  /* Phím ký hiệu: không lấy focus khỏi ô mã (pointerdown/mousedown preventDefault), chèn tại con trỏ */
  const keep=e=>{if(e.target.closest&&e.target.closest(".symbar button"))e.preventDefault()};
  document.addEventListener("pointerdown",keep,true);document.addEventListener("mousedown",keep,true);
  document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest(".symbar [data-sym]");if(!b)return;
    const ed=document.getElementById("ed");if(!ed)return;e.preventDefault();
    const s=b.dataset.sym,a=ed.selectionStart,z=ed.selectionEnd;
    if(document.activeElement!==ed)ed.focus({preventScroll:true});
    ed.setRangeText(s,a,z,"end");ed.dispatchEvent(new Event("input",{bubbles:true}))});
  /* Hàng phím bám trên bàn phím ảo */
  function kb(){const vv=window.visualViewport;const h=vv?Math.max(0,innerHeight-vv.height-vv.offsetTop):0;document.documentElement.style.setProperty("--kb",Math.round(h)+"px")}
  if(window.visualViewport){visualViewport.addEventListener("resize",kb);visualViewport.addEventListener("scroll",kb)}
  document.addEventListener("focusin",e=>{if(e.target.id==="ed"){document.documentElement.classList.add("edfocus");kb()}});
  document.addEventListener("focusout",e=>{if(e.target.id==="ed")document.documentElement.classList.remove("edfocus")});

  /* ---------- 2a. chữ trong hình fig ≥ 12px ---------- */
  const MINPX=12;
  function vbOf(svg){const v=svg.viewBox&&svg.viewBox.baseVal;return v&&v.width?v:null}
  function grow(svg){/* nới viewBox ra hết nội dung thật (nhãn to hơn có thể vượt khung) */
    try{const v=vbOf(svg),b=svg.getBBox();if(!v||!b.width)return;
      const x0=Math.min(v.x,b.x-2),y0=Math.min(v.y,b.y-2),x1=Math.max(v.x+v.width,b.x+b.width+2),y1=Math.max(v.y+v.height,b.y+b.height+2);
      if(x0<v.x-.5||y0<v.y-.5||x1>v.x+v.width+.5||y1>v.y+v.height+.5){const w=x1-x0,h=y1-y0;
        svg.setAttribute("viewBox",[x0,y0,w,h].map(n=>Math.round(n*10)/10).join(" "));svg.setAttribute("width",Math.round(w));svg.setAttribute("height",Math.round(h));svg.style.maxWidth=Math.round(w)+"px"}}catch(e){}}
  function shown(svg){const v=vbOf(svg),w=svg.getBoundingClientRect().width;return v&&w?w/v.width:0}
  function rebuild(svg,k){const fig=FIGREG[svg.dataset.fid];if(!fig)return svg;const h=figSVG(fig,{k});if(!h)return svg;
    const t=document.createElement("div");t.innerHTML=h;const n=t.firstElementChild;svg.replaceWith(n);grow(n);return n}
  function fitFig(svg){
    if(!svg.isConnected||svg.closest("#zoomdlg"))return;const w=svg.getBoundingClientRect().width;if(!w)return;
    let k=+svg.dataset.k||1,sc=shown(svg);if(!sc)return;
    const narrow=w<400||innerWidth<768;
    if(!narrow){if(k>1)rebuild(svg,1);return}
    if(MINPX*k*sc>=MINPX-0.05&&!(k>1&&MINPX*k*sc>MINPX*1.3))return;
    if(k>1&&MINPX*k*sc>MINPX*1.3){svg=rebuild(svg,1);k=1;sc=shown(svg);if(!sc||MINPX*sc>=MINPX-0.05)return}
    for(let i=0;i<5;i++){const nk=Math.min(2.2,Math.max(k+0.02,Math.ceil(100/sc)/100+0.03));
      if(nk<=k)break;k=nk;svg=rebuild(svg,k);sc=shown(svg);if(!sc||MINPX*k*sc>=MINPX-0.05)break}}
  function fitAll(){document.querySelectorAll("#app svg.fig[data-fid]").forEach(s=>{try{fitFig(s)}catch(e){console.warn("fig",e)}})}
  window.figFitAll=fitAll;

  /* ---------- 2b. chạm để phóng to ---------- */
  const ZSEL="#app svg.fig, #app svg.ill";
  function zoomable(svg){if(svg.closest("button,a,.thumb,.zoomdlg,[data-nozoom],.lkcard,.ptile,.pkcard"))return false;
    const r=svg.getBoundingClientRect();return r.width>=120||svg.closest("details:not([open])")}
  function enhance(){
    document.querySelectorAll(ZSEL).forEach(svg=>{
      if(svg.dataset.zoomed||!zoomable(svg))return;svg.dataset.zoomed="1";
      let host=svg.parentElement;
      if(!host.classList.contains("figbox")&&!host.classList.contains("zw")){const w=document.createElement("span");w.className="zw";svg.replaceWith(w);w.appendChild(svg);host=w}
      host.classList.add("zhost");
      if(host.querySelector(":scope>.zoombtn"))return;
      const lab=(svg.getAttribute("aria-label")||"").trim();
      const b=document.createElement("button");b.type="button";b.className="zoombtn";
      b.setAttribute("aria-label","Chạm để phóng to hình"+(lab?": "+lab:""));b.title="Chạm để phóng to";
      b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true" width="18" height="18"><circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="M15.5 15.5 21 21M10.5 7.5v6M7.5 10.5h6" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>';
      host.appendChild(b)})}
  document.addEventListener("click",e=>{const t=e.target;if(!t.closest)return;
    const b=t.closest(".zoombtn");if(b){e.preventDefault();e.stopPropagation();openZoom(b.parentElement.querySelector("svg.fig,svg.ill"),b);return}
    const h=t.closest(".zhost");if(h&&!t.closest("button,a,input,select,textarea")&&h.closest("#app")){const s=h.querySelector("svg.fig,svg.ill");if(s&&(t===s||s.contains(t))){openZoom(s,h.querySelector(".zoombtn"))}}},true);
  let dlg=null,opener=null,z=1,base=0,dkey="";
  const viewKey=()=>[S.view,S.who&&(S.who.uid||S.who.code||S.who.kid),S.les,S.step,S.ptab].join("|");
  function ensureDlg(){if(dlg)return dlg;dlg=document.createElement("dialog");dlg.id="zoomdlg";dlg.className="zoomdlg";dlg.setAttribute("aria-label","Hình phóng to");
    dlg.innerHTML='<div class="zbar"><b class="ztitle">Hình phóng to</b><button type="button" class="zbtn" data-z="-1" aria-label="Thu nhỏ">−</button><output class="zpct" aria-live="polite">100%</output><button type="button" class="zbtn" data-z="1" aria-label="Phóng to">+</button><button type="button" class="zbtn zclose" aria-label="Đóng hình phóng to">✕</button></div><div class="zscroll" tabindex="0"><div class="zinner"></div></div>';
    document.body.appendChild(dlg);
    dlg.addEventListener("click",e=>{if(e.target===dlg||e.target.classList.contains("zscroll"))dlg.close();else if(e.target.closest(".zclose"))dlg.close();
      else{const zb=e.target.closest("[data-z]");if(zb)setZ(z*(+zb.dataset.z>0?1.4:1/1.4))}});
    dlg.addEventListener("close",()=>{document.documentElement.classList.remove("zoomopen");const o=opener;opener=null;if(o&&o.isConnected)o.focus({preventScroll:true})});
    dlg.addEventListener("keydown",e=>{if(e.key==="+"||e.key==="="){e.preventDefault();setZ(z*1.4)}else if(e.key==="-"){e.preventDefault();setZ(z/1.4)}});
    return dlg}
  function setZ(v){z=Math.max(1,Math.min(5,v));const s=dlg.querySelector(".zinner svg");if(s){s.style.width=Math.round(base*z)+"px";s.style.maxWidth="none"}
    dlg.querySelector(".zpct").textContent=Math.round(z*100)+"%";dlg.querySelector('[data-z="-1"]').disabled=z<=1.001;dlg.querySelector('[data-z="1"]').disabled=z>=4.99}
  function openZoom(svg,from){if(!svg)return;ensureDlg();opener=from||null;
    const c=svg.cloneNode(true);c.removeAttribute("data-zoomed");c.removeAttribute("style");c.removeAttribute("width");c.removeAttribute("height");
    c.removeAttribute("aria-hidden");c.setAttribute("role","img");if(!c.getAttribute("aria-label"))c.setAttribute("aria-label","Hình minh hoạ");
    const inner=dlg.querySelector(".zinner");inner.innerHTML="";inner.appendChild(c);
    dlg.querySelector(".ztitle").textContent=(svg.getAttribute("aria-label")||"Hình phóng to").slice(0,80);
    if(!dlg.open){try{dlg.showModal()}catch(e){dlg.setAttribute("open","")}}
    document.documentElement.classList.add("zoomopen");
    const sc=dlg.querySelector(".zscroll"),v=vbOf(c);base=Math.max(120,sc.clientWidth-16);
    if(v){const ar=v.height/v.width,maxH=sc.clientHeight-16;if(base*ar>maxH&&maxH>100)base=Math.max(120,maxH/ar)}
    dkey=viewKey();setZ(1);dlg.querySelector(".zclose").focus({preventScroll:true})}
  window.openZoom=openZoom;

  let rT=0;
  const _ar=afterRender;
  afterRender=function(){const r=_ar.apply(this,arguments);
    try{if(dlg&&dlg.open&&viewKey()!==dkey){opener=null;dlg.close()}fitAll();enhance()}catch(e){console.warn("ui82",e)}return r};
  addEventListener("resize",()=>{clearTimeout(rT);rT=setTimeout(()=>{try{fitAll();enhance()}catch(e){}},150)});
  /* <details> mở ra: hình bên trong mới có kích thước */
  document.addEventListener("toggle",e=>{if(e.target.tagName==="DETAILS"&&e.target.open)setTimeout(()=>{fitAll();enhance()},0)},true);
})();
