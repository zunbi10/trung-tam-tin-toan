/* v8.1 · ĐIỆN THOẠI
   1) Bài gõ 10 ngón / Phòng luyện gõ trên màn cảm ứng: một ô nhập cố định nằm ngoài #app (không bị render() thay mới,
      nên giữ được focus và bàn phím ảo), nhận ký tự qua keydown (bàn phím thật) HOẶC beforeinput/input (bàn phím ảo),
      không đếm đôi: keydown đã xử lý thì preventDefault → trình duyệt không phát beforeinput/input cho phím đó.
   2) Dán data-label cho ô bảng quản lý để CSS dựng dạng thẻ dưới 640px. */
(function(){
  let inp=null, comp=false, seen=0;
  function pracOn(){return !!(typeof curPracText==="function"&&curPracText())}
  function ensure(){
    if(inp&&document.body.contains(inp))return inp;
    inp=document.createElement("input");
    Object.assign(inp,{id:"pracin",type:"text",autocomplete:"off",spellcheck:false});
    inp.setAttribute("inputmode","text");inp.setAttribute("autocapitalize","off");inp.setAttribute("autocorrect","off");
    inp.setAttribute("enterkeyhint","done");inp.setAttribute("aria-label","Ô gõ luyện tập");inp.className="pracin";
    document.body.appendChild(inp);
    inp.addEventListener("keydown",e=>{
      if(e.isComposing||e.keyCode===229||e.key==="Unidentified"||e.key==="Process")return; // bàn phím ảo: để beforeinput/input lo
      if(e.ctrlKey||e.metaKey||e.altKey)return;
      if(e.key==="Escape"){inp.blur();return}
      if(e.key.length!==1)return;
      e.preventDefault();e.stopPropagation();feed(e.key)});
    inp.addEventListener("beforeinput",e=>{
      if(!e.cancelable||e.isComposing||comp)return;            // không chặn được → xử lý ở "input" theo giá trị
      if(e.inputType==="insertText"&&e.data){e.preventDefault();feed(e.data)}
      else if(/^delete/.test(e.inputType)){e.preventDefault()}  // không cho xoá: luyện gõ chỉ tiến
      else if(e.inputType==="insertLineBreak"||e.inputType==="insertParagraph"){e.preventDefault()}});
    inp.addEventListener("compositionstart",()=>{comp=true});
    inp.addEventListener("compositionend",()=>{comp=false;onValue(true)});
    inp.addEventListener("input",()=>onValue(!comp));
    inp.addEventListener("focus",()=>{document.documentElement.classList.add("pracfocus");setTimeout(reveal,300)});
    inp.addEventListener("blur",()=>document.documentElement.classList.remove("pracfocus"));
    return inp}
  // giá trị ô (khi beforeinput không chặn được, ví dụ gõ có ghép chữ): lấy phần mới, rồi xoá ô khi không còn ghép
  function onValue(final){
    const v=inp.value;if(v.length<seen)seen=v.length;
    const add=v.slice(seen);seen=v.length;if(add)feed(add);
    if(final){inp.value="";seen=0}}
  function feed(chs){if(!pracOn())return;pracFeed(chs);reveal()}
  // bàn phím ảo che màn: kéo chữ đang gõ vào phần nhìn thấy
  function reveal(){const c=document.querySelector(".ptext .pc")||document.querySelector(".ptext");if(!c)return;
    const vv=window.visualViewport,h=vv?vv.height:innerHeight,top=vv?vv.offsetTop:0,r=c.getBoundingClientRect();
    if(r.top<top+60||r.bottom>top+h-24)c.scrollIntoView({block:"center",inline:"nearest"})}
  window.pracFocus=function(){if(!pracOn())return;const i=ensure();i.value="";seen=0;i.focus({preventScroll:true});reveal()};
  document.addEventListener("click",e=>{const t=e.target;if(!t||!t.closest)return;
    if(t.closest('[data-act="prac-focus"]')||(t.closest("[data-pracarea]")&&!t.closest("button,a,input"))){e.preventDefault();window.pracFocus()}},true);
  const _ar=afterRender;
  afterRender=function(){const r=_ar.apply(this,arguments);
    try{if(inp&&document.activeElement===inp&&!pracOn())inp.blur();labelTables()}catch(e){console.warn("mobile",e)}return r};

  /* data-label cho ô bảng: lấy chữ của tiêu đề cột tương ứng (bỏ qua colspan phức tạp) */
  function labelTables(){
    document.querySelectorAll("#app table").forEach(t=>{
      const head=t.tHead&&t.tHead.rows[t.tHead.rows.length-1];if(!head)return;
      const labs=[];[...head.cells].forEach(c=>{const n=c.colSpan||1,l=(c.getAttribute("aria-label")||c.textContent||"").replace(/\s+/g," ").trim();for(let k=0;k<n;k++)labs.push(l)});
      [...t.tBodies].forEach(b=>[...b.rows].forEach(r=>{let i=0;[...r.cells].forEach(c=>{if(!c.hasAttribute("data-label")&&labs[i])c.setAttribute("data-label",labs[i]);i+=c.colSpan||1})}))})}
  window.labelTables=labelTables;
  /* Xưởng JSON cũ: ô tìm + "Hiện thêm" */
  document.addEventListener("input",e=>{if(e.target&&e.target.id==="st-q"&&typeof ST==="function"){const st=ST();st.q=e.target.value;st.lim=30;render()}});
  document.addEventListener("click",e=>{const b=e.target&&e.target.closest&&e.target.closest('[data-act="st-more"]');if(!b||typeof ST!=="function")return;
    const st=ST();st.lim=(st.lim||30)+30;render()});
})();
