/* ===================== ĐỢT 8: WORD ẢO & EXCEL ẢO ===================== */
function labStep(){if(S.view!=="lesson"||!S.les||S.step<1)return null;const st=lesById(S.les).steps[S.step-1];return st&&(st.wordlab||st.excellab)?st:null}
const labKey=()=>S.les+"-"+S.step;
function labState(st){const key=labKey();if(!S.lab[key]){S.lab[key]=st.wordlab?{html:(st.wordlab.init||"")}:{cells:Object.assign({},(st.excellab.init||{})),sel:st.excellab.sel||"A1"}}return S.lab[key]}
function labPass(st){
  const key=labKey(); if(S.simDone[key]) return; S.simDone[key]=true;
  const cfg=st.wordlab||st.excellab, okT=addr(cfg.ok||"Đúng rồi!",curKid());
  const m=document.getElementById("simmsg");if(m){m.className="simmsg ok";m.textContent=okT+" Nhấn “Xong bước này” để đi tiếp."}
  const n=document.getElementById("nextbtn");if(n){n.disabled=false;n.classList.add("pop")}
  chime(true);
}
function labNudge(st,msg){
  const cfg=st.wordlab||st.excellab;
  const m=document.getElementById("simmsg");if(m&&!S.simDone[labKey()]){m.className="simmsg warn";m.textContent="Gợi ý: "+addr(msg||cfg.hint||"",curKid())}
}
function labCheck(ev){
  const st=labStep(); if(!st||S.simDone[labKey()]) return;
  try{
    if(st.wordlab){const ed=document.getElementById("wlEd");if(!ed)return;
      if(st.wordlab.goal(ed.innerHTML,ed.innerText||"",ev||{})) labPass(st)}
    else{const L=labState(st);
      const api={raw:a=>String(L.cells[a.toUpperCase()]??""),v:a=>xlVal(L.cells,a.toUpperCase()),sel:L.sel,ev:ev||{}};
      if(st.excellab.goal(api)) labPass(st)}
  }catch(e){}
}
/* ---------- WORD LAB ---------- */
const WL_COLORS=["#e5383b","#e8940c","#2fb24c","#2b6cd4","#9966ff"];
function wlHTML(st){
  return `<div class="wlab"><div class="wl-tools" role="toolbar" aria-label="Thanh công cụ">
   <button type="button" class="wlb" data-wl="bold" title="Chữ đậm"><b>B</b></button>
   <button type="button" class="wlb" data-wl="italic" title="Chữ nghiêng"><i>I</i></button>
   <button type="button" class="wlb" data-wl="underline" title="Gạch chân"><u>U</u></button>
   <select class="wls" data-wlsize aria-label="Cỡ chữ"><option value="">Cỡ chữ</option><option value="3">Vừa</option><option value="5">To</option><option value="7">Rất to</option></select>
   <span class="wl-cols">${WL_COLORS.map(c=>`<button type="button" class="wlc" data-wlcolor="${c}" style="background:${c}" title="Màu chữ" aria-label="Màu chữ ${c}"></button>`).join("")}</span>
   <span class="wl-gap"></span>
   <button type="button" class="wlb t" data-wl="justifyLeft">Trái</button>
   <button type="button" class="wlb t" data-wl="justifyCenter">Giữa</button>
   <button type="button" class="wlb t" data-wl="justifyRight">Phải</button>
   <button type="button" class="wlb t" data-wl="insertUnorderedList">• Chấm</button>
   <button type="button" class="wlb t" data-wl="insertOrderedList">1. Số</button>
  </div><div id="wlEd" contenteditable="true" spellcheck="false" aria-label="Trang soạn thảo"></div></div>`;
}
const WL_NEEDSEL=["bold","italic","underline"];
function wlSave(){const st=labStep(),ed=document.getElementById("wlEd");if(st&&st.wordlab&&ed)labState(st).html=ed.innerHTML}
function wlSelOK(){const ed=document.getElementById("wlEd"),sel=getSelection();
  return ed&&sel&&sel.rangeCount&&!sel.isCollapsed&&ed.contains(sel.anchorNode)&&ed.contains(sel.focusNode)}
document.addEventListener("mousedown",e=>{if(e.target.closest(".wl-tools"))e.preventDefault()});
document.addEventListener("click",e=>{
  const st=labStep(); if(!st||!st.wordlab) return;
  const b=e.target.closest("[data-wl]"), c=e.target.closest("[data-wlcolor]");
  if(!b&&!c) return;
  const cmd=b?b.dataset.wl:"foreColor";
  if((WL_NEEDSEL.includes(cmd)||c)&&!wlSelOK()){labNudge(st,"Kéo chuột bôi đen chữ trước, rồi mới nhấn nút này nhé.");return}
  document.getElementById("wlEd").focus();
  try{document.execCommand(cmd,false,c?c.dataset.wlcolor:null)}catch(err){}
  wlSave();labCheck({type:"cmd",cmd});
});
document.addEventListener("change",e=>{
  const st=labStep(); if(!st||!st.wordlab||e.target.dataset.wlsize===undefined) return;
  const v=e.target.value; e.target.value="";
  if(!v) return;
  if(!wlSelOK()){labNudge(st,"Kéo chuột bôi đen chữ trước, rồi mới chọn cỡ chữ nhé.");return}
  document.getElementById("wlEd").focus();
  try{document.execCommand("fontSize",false,v)}catch(err){}
  wlSave();labCheck({type:"cmd",cmd:"fontSize"});
});
document.addEventListener("input",e=>{if(e.target.id==="wlEd"){wlSave();labCheck({type:"type"})}});
document.addEventListener("selectionchange",()=>{
  const st=labStep(); if(!st||!st.wordlab) return;
  if(wlSelOK()){const t=String(getSelection()).trim();labCheck({type:"select",len:t.length,text:t})}
});
/* ---------- EXCEL LAB ---------- */
/* v5 (engine E1–E3): lưới A–H × 12; địa chỉ tuyệt đối $A$1 / $A1 / A$1 (kéo điền giữ phần có $); toán tử & nối chuỗi (ưu tiên thấp hơn + −);
   hằng TRUE/FALSE; hàm SUM, AVERAGE (làm tròn 2 chữ số), MAX, MIN, IF (lồng được), COUNTIF, COUNT, COUNTA, ROUND, SUMIF, VLOOKUP (khớp chính xác),
   AND, OR, NOT. Lỗi: #DIV/0! (chia 0), #N/A (VLOOKUP không thấy), #LỖI (cú pháp, vòng lặp). Bộ tính dùng chung với tests/excel_lab.test.cjs. */
const XL_COLS=["A","B","C","D","E","F","G","H"], XL_ROWS=12;
const XL_REF="\\$?[A-Ha-h]\\$?(?:1[0-2]|[1-9])(?![0-9])";
function xlNum(v){if(typeof v==="number")return v;if(typeof v==="boolean")return v?1:0;const n=parseFloat(String(v).replace(",","."));return isNaN(n)?0:n}
const xlErr=v=>typeof v==="string"&&/^#(LỖI|DIV\/0!|N\/A)$/.test(v);
function XlE(code){this.code=code}
function xlVal(cells,addr,seen){
  seen=seen||new Set(); addr=addr.replace(/\$/g,"").toUpperCase();
  const raw=String(cells[addr]??"");
  if(raw[0]!=="=") {if(raw==="")return "";if(/^(TRUE|FALSE)$/i.test(raw))return raw.toUpperCase()==="TRUE";const n=Number(raw.replace(",","."));return isNaN(n)?raw:n}
  if(seen.has(addr)) return "#LỖI"; seen.add(addr);
  try{const v=xlExpr(raw.slice(1),cells,seen);return typeof v==="boolean"?(v?"TRUE":"FALSE"):(typeof v==="number"&&!isFinite(v)?"#DIV/0!":v)}catch(e){return e instanceof XlE?e.code:"#LỖI"}
}
function xlRange(a,b){a=a.replace(/\$/g,"").toUpperCase();b=b.replace(/\$/g,"").toUpperCase();
  const ca=XL_COLS.indexOf(a[0]),cb=XL_COLS.indexOf(b[0]),ra=+a.slice(1),rb=+b.slice(1),out=[],cols=[];
  for(let c=Math.min(ca,cb);c<=Math.max(ca,cb);c++){const col=[];for(let r=Math.min(ra,rb);r<=Math.max(ra,rb);r++){out.push(XL_COLS[c]+r);col.push(XL_COLS[c]+r)}cols.push(col)}
  out.cols=cols;return out}
function xlExpr(s,cells,seen){
  let i=0;
  const ws=()=>{while(s[i]===" ")i++};
  const chk=v=>{if(xlErr(v))throw new XlE(v);return v};
  const isTrue=v=>v===true||v==="TRUE"||(v!==false&&v!=="FALSE"&&v!==""&&xlNum(v)!==0);
  function cmp(){let v=cat();ws();const m=/^(>=|<=|<>|=|>|<)/.exec(s.slice(i));
    if(m){i+=m[0].length;const r=cat();const a=chk(v),b=chk(r);
      const num=x=>typeof x==="number"||typeof x==="boolean";
      if(m[0]===">=")return xlNum(a)>=xlNum(b); if(m[0]==="<=")return xlNum(a)<=xlNum(b);
      if(m[0]===">")return xlNum(a)>xlNum(b); if(m[0]==="<")return xlNum(a)<xlNum(b);
      const eq=num(a)&&num(b)?xlNum(a)===xlNum(b):String(a).toLowerCase()===String(b).toLowerCase();
      return m[0]==="<>"?!eq:eq}
    return v}
  const str=v=>v===true?"TRUE":v===false?"FALSE":String(v);
  function cat(){let v=sum();for(;;){ws();if(s[i]==="&"){i++;v=str(chk(v))+str(chk(sum()))}else return v}}
  function sum(){let v=term();for(;;){ws();if(s[i]==="+"){i++;v=xlNum(chk(v))+xlNum(chk(term()))}else if(s[i]==="-"){i++;v=xlNum(chk(v))-xlNum(chk(term()))}else return v}}
  function term(){let v=fac();for(;;){ws();if(s[i]==="*"){i++;v=xlNum(chk(v))*xlNum(chk(fac()))}else if(s[i]==="/"){i++;const d=xlNum(chk(fac()));if(d===0)throw new XlE("#DIV/0!");v=xlNum(chk(v))/d}else return v}}
  function fac(){ws();
    if(s[i]==="("){i++;const v=cmp();ws();if(s[i]===")")i++;return v}
    if(s[i]==='"'){let j=s.indexOf('"',i+1);if(j<0)j=s.length;const v=s.slice(i+1,j);i=j+1;return v}
    if(s[i]==="-"){i++;return -xlNum(chk(fac()))}
    if(s[i]==="+"){i++;return fac()}
    const fn=/^([A-Za-z]+)\s*\(/.exec(s.slice(i));
    if(fn){i+=fn[0].length;const args=[];ws();
      if(s[i]===")"){i++}else{for(;;){args.push(arg());ws();if(s[i]===","||s[i]===";"){i++;continue}if(s[i]===")"){i++;break}throw 0}}
      return call(fn[1].toUpperCase(),args)}
    const bo=/^(TRUE|FALSE)(?![A-Za-z0-9(])/i.exec(s.slice(i));
    if(bo){i+=bo[0].length;return bo[1].toUpperCase()==="TRUE"}
    const cell=new RegExp("^"+XL_REF).exec(s.slice(i));
    if(cell){i+=cell[0].length;return xlVal(cells,cell[0],new Set(seen))}
    const n2=/^\d+(\.\d+)?/.exec(s.slice(i));
    if(n2){i+=n2[0].length;return parseFloat(n2[0])}
    throw 0}
  function arg(){ws();const r=new RegExp("^("+XL_REF+"):("+XL_REF+")").exec(s.slice(i));
    if(r){i+=r[0].length;return {range:xlRange(r[1],r[2])}}
    return cmp()}
  const cv=ad=>xlVal(cells,ad,new Set(seen));
  function vals(args){const out=[];args.forEach(a=>{if(a&&a.range)a.range.forEach(ad=>out.push(cv(ad)));else out.push(a)});return out}
  const isNumV=v=>typeof v==="number";
  function crit(c){c=String(c??"");const m=/^(>=|<=|<>|>|<|=)\s*(.*)$/.exec(c);
    if(m){const op=m[1],t=m[2],tn=t!==""&&!isNaN(Number(t.replace(",",".")))?Number(t.replace(",",".")):null;
      return v=>{if(tn!=null){if(v===""||!isNumV(v)&&isNaN(Number(v)))return op==="<>";const n=xlNum(v);
          return op===">="?n>=tn:op==="<="?n<=tn:op===">"?n>tn:op==="<"?n<tn:op==="="?n===tn:n!==tn}
        const eq=String(v).toLowerCase()===t.toLowerCase();return op==="<>"?!eq:op==="="?eq:false}}
    const cn=c!==""&&!isNaN(Number(c.replace(",",".")))?Number(c.replace(",",".")):null;
    return v=>cn!=null?(v!==""&&xlNum(v)===cn&&(isNumV(v)||!isNaN(Number(v)))):String(v).toLowerCase()===c.toLowerCase()}
  function call(name,args){
    const all=vals(args);all.forEach(chk);
    const nums=()=>vals(args).filter(v=>v!==""&&!isNaN(xlNum(v))&&(typeof v==="number"||/^-?\d/.test(String(v)))).map(xlNum);
    if(name==="SUM")return nums().reduce((a,b)=>a+b,0);
    if(name==="AVERAGE"){const n=nums();if(!n.length)throw new XlE("#DIV/0!");return Math.round(n.reduce((a,b)=>a+b,0)/n.length*100)/100}
    if(name==="MAX"){const n=nums();return n.length?Math.max(...n):0}
    if(name==="MIN"){const n=nums();return n.length?Math.min(...n):0}
    if(name==="IF")return isTrue(chk(args[0]))?(args.length>1?args[1]:true):(args.length>2?args[2]:false);
    if(name==="AND")return all.length>0&&all.filter(v=>v!=="").every(isTrue);
    if(name==="OR")return all.filter(v=>v!=="").some(isTrue);
    if(name==="NOT")return !isTrue(all[0]);
    if(name==="COUNT")return all.filter(isNumV).length;
    if(name==="COUNTA")return all.filter(v=>v!=="").length;
    if(name==="ROUND"){const x=xlNum(args[0]),d=Math.round(xlNum(args[1]??0)),f=Math.pow(10,d);const r=Math.round(Math.abs(x)*f+1e-9)/f;return x<0?-r:r}
    const rng=a=>a&&a.range?a.range:null;
    if(name==="COUNTIF"){const list=rng(args[0])?rng(args[0]).map(cv):[];const t=crit(args[1]);return list.filter(t).length}
    if(name==="SUMIF"){const R=rng(args[0]);if(!R)throw 0;const S2=rng(args[2])||R,t=crit(args[1]);let tot=0;
      R.forEach((ad,k)=>{if(t(cv(ad))){const v=S2[k]?cv(S2[k]):"";if(isNumV(v))tot+=v}});return tot}
    if(name==="VLOOKUP"){const R=rng(args[1]);if(!R)throw 0;const key=args[0],col=Math.round(xlNum(args[2]));
      if(args.length>3&&isTrue(args[3]))throw 0; /* chỉ khớp chính xác (tham số thứ 4 = FALSE hoặc 0) */
      if(col<1||col>R.cols.length)throw new XlE("#LỖI");
      const first=R.cols[0];for(let r=0;r<first.length;r++){const v=cv(first[r]);
        const eq=isNumV(v)&&(typeof key==="number"||!isNaN(Number(key)))&&key!==""?v===xlNum(key):String(v).toLowerCase()===String(key).toLowerCase();
        if(eq)return cv(R.cols[col-1][r])}
      throw new XlE("#N/A")}
    throw 0}
  const v=cmp(); ws(); if(i<s.length) throw 0; return v;
}
/* kéo điền: dịch số dòng của địa chỉ tương đối; phần có $ giữ nguyên */
function xlShift(raw,off){return String(raw)[0]==="="?raw.replace(new RegExp("(\\$?)([A-Ha-h])(\\$?)(1[0-2]|[1-9])(?![0-9])","g"),(m,dc,c,dr,r)=>dc+c+dr+(dr?r:Math.max(1,Math.min(XL_ROWS,+r+off)))):raw}
function xlHTML(){return `<div class="xlab"><div class="xl-fx"><b id="xlSel"></b><span class="xl-f">fx</span><span id="xlRaw"></span></div><div class="xl-scroll"><div id="xlgrid" class="xl-grid"></div></div><p class="pkb">Nhấp vào ô rồi gõ. <kbd>Enter</kbd> xuống dưới · <kbd>Tab</kbd> sang phải.</p></div>`}
let xlBusy=false;
function xlRender(){
  const st=labStep(); if(!st||!st.excellab) return;
  const L=labState(st), g=document.getElementById("xlgrid"); if(!g) return;
  xlBusy=true;
  let h=`<div class="xl-row xl-head"><div class="xl-rh"></div>${XL_COLS.map(c=>`<div class="xl-ch">${c}</div>`).join("")}</div>`;
  for(let r=1;r<=XL_ROWS;r++){
    h+=`<div class="xl-row"><div class="xl-rh">${r}</div>`+XL_COLS.map(c=>{
      const ad=c+r, selme=L.sel===ad, v=xlVal(L.cells,ad);
      const num=typeof v==="number";
      if(selme) return `<div class="xl-c sel" data-xlc="${ad}"><input id="xlIn" value="${esc(String(L.cells[ad]??""))}" autocomplete="off" spellcheck="false" aria-label="Ô ${ad}"><span class="xl-handle" title="Kéo xuống để sao chép"></span></div>`;
      return `<div class="xl-c${r===1&&v!==""?" hd":""}${num?" num":""}" data-xlc="${ad}">${esc(String(v))}</div>`}).join("")+`</div>`;
  }
  g.innerHTML=h;
  const se=document.getElementById("xlSel"),rw=document.getElementById("xlRaw");
  if(se)se.textContent=L.sel; if(rw)rw.textContent=String(L.cells[L.sel]??"");
  const inp=document.getElementById("xlIn"); if(inp){inp.focus();try{inp.select()}catch(e){}}
  xlBusy=false;
}
function xlCommit(){
  const st=labStep(); if(!st||!st.excellab) return;
  const L=labState(st), inp=document.getElementById("xlIn");
  if(inp){L.cells[L.sel]=inp.value.trim();const rw=document.getElementById("xlRaw");if(rw)rw.textContent=inp.value.trim()}
}
function xlMove(dc,dr){
  const st=labStep(); if(!st) return; const L=labState(st);
  const c=XL_COLS.indexOf(L.sel[0]), r=+L.sel.slice(1);
  L.sel=XL_COLS[Math.max(0,Math.min(XL_COLS.length-1,c+dc))]+Math.max(1,Math.min(XL_ROWS,r+dr));
  xlRender(); labCheck({type:"sel"});
}
document.addEventListener("click",e=>{
  const st=labStep(); if(!st||!st.excellab) return;
  const c=e.target.closest("[data-xlc]");if(!c)return;
  if(c.classList.contains("sel")){const i=document.getElementById("xlIn");if(i&&i.dataset.dirty!=="1")setTimeout(()=>{try{i.select()}catch(x){}},0);return}
  xlCommit(); labState(st).sel=c.dataset.xlc; xlRender(); labCheck({type:"sel"});
});
document.addEventListener("keydown",e=>{
  if(e.target.id!=="xlIn") return;
  if(e.key==="Enter"){e.preventDefault();xlCommit();labCheck({type:"commit"});xlMove(0,1)}
  else if(e.key==="Tab"){e.preventDefault();xlCommit();labCheck({type:"commit"});xlMove(e.shiftKey?-1:1,0)}
});
document.addEventListener("input",e=>{
  if(e.target.id!=="xlIn") return;
  e.target.dataset.dirty="1";
  const rw=document.getElementById("xlRaw"); if(rw)rw.textContent=e.target.value;
});
document.addEventListener("focusout",e=>{
  if(e.target.id==="xlIn"&&!xlBusy){xlCommit();labCheck({type:"commit"})}
});
let xlDrag=null;
document.addEventListener("pointerdown",e=>{
  const h=e.target.closest(".xl-handle"); if(!h) return;
  const st=labStep(); if(!st||!st.excellab) return;
  e.preventDefault(); xlCommit();
  const L=labState(st); xlDrag={from:L.sel,to:L.sel};
});
document.addEventListener("pointermove",e=>{
  if(!xlDrag) return;
  const el=document.elementFromPoint(e.clientX,e.clientY), c=el&&el.closest&&el.closest("[data-xlc]");
  if(!c) return;
  const ad=c.dataset.xlc;
  if(ad[0]===xlDrag.from[0]&&+ad.slice(1)>=+xlDrag.from.slice(1)){xlDrag.to=ad;
    document.querySelectorAll(".xl-c.fill").forEach(x=>x.classList.remove("fill"));
    xlRange(xlDrag.from,ad).forEach(a=>{const el2=document.querySelector(`[data-xlc="${a}"]`);if(el2)el2.classList.add("fill")})}
});
document.addEventListener("pointerup",()=>{
  if(!xlDrag) return;
  const st=labStep(), d=xlDrag; xlDrag=null;
  if(!st||!st.excellab) return;
  const L=labState(st), r0=+d.from.slice(1), r1=+d.to.slice(1), raw=L.cells[d.from]??"";
  if(r1>r0){for(let r=r0+1;r<=r1;r++)L.cells[d.from[0]+r]=xlShift(raw,r-r0);
    L.sel=d.from[0]+r1; xlRender(); labCheck({type:"fill",rows:r1-r0})}
  else xlRender();
});
function labRender(){
  const st=labStep(); if(!st) return;
  if(st.wordlab){const ed=document.getElementById("wlEd");
    if(ed&&ed.dataset.key!==labKey()){ed.dataset.key=labKey();ed.innerHTML=labState(st).html}}
  else xlRender();
}
/* ---------- GẮN VÀO BÀI HỌC ---------- */
const normF=t=>String(t).replace(/\s+/g,"").toUpperCase();
const hasTag=(h,re)=>re.test(h);
const LABPATCH={
 wd1:{2:{wordlab:{init:"",goal:(h,t)=>t.split("\n").map(x=>x.trim()).filter(x=>x.length>=2).length>=2,
   hint:"Gõ một dòng, nhấn Enter, rồi gõ thêm một dòng nữa.",ok:"Em đã viết được hai dòng!"},
   t:"Gõ vào trang trắng bên dưới <b>hai dòng</b>: tên thiệp và lời chúc. Nhấn <kbd>Enter</kbd> để xuống dòng."}},
 wd2:{0:{wordlab:{init:"Thiệp sinh nhật",goal:(h,t,ev)=>ev.type==="select"&&ev.len>=4,
   hint:"Đặt chuột trước chữ T, nhấn giữ nút trái và kéo tới hết chữ.",ok:"Bôi đen được rồi!"},
   t:"<b>Bôi đen</b> dòng chữ trong trang: kéo chuột từ đầu tới cuối chữ."},
  1:{wordlab:{init:"Thiệp sinh nhật",goal:h=>hasTag(h,/<(b|strong)[\s>]/i),
   hint:"Bôi đen chữ trước, rồi nhấn nút B.",ok:"Chữ đậm rồi!"},t:"Bôi đen chữ rồi nhấn nút <b>B</b> để làm đậm."},
  2:{wordlab:{init:"Thiệp sinh nhật",goal:h=>hasTag(h,/<(i|em)[\s>]/i),
   hint:"Bôi đen chữ trước, rồi nhấn nút I.",ok:"Chữ nghiêng rồi!"},t:"Bôi đen chữ rồi nhấn nút <b>I</b> để làm nghiêng."},
  3:{wordlab:{init:"Thiệp sinh nhật",goal:h=>hasTag(h,/<u[\s>]/i),
   hint:"Bôi đen chữ trước, rồi nhấn nút U.",ok:"Có gạch chân rồi!"},t:"Bôi đen chữ rồi nhấn nút <b>U</b> để gạch chân."}},
 wd3:{1:{wordlab:{init:"Thiệp sinh nhật",goal:h=>hasTag(h,/<font[^>]*size="?[5-7]/i),
   hint:"Bôi đen chữ, mở ô Cỡ chữ và chọn To hoặc Rất to.",ok:"Tiêu đề to đẹp rồi!"},
   t:"Bôi đen tiêu đề, mở ô <b>Cỡ chữ</b> và chọn <b>To</b>."},
  2:{wordlab:{init:"Thiệp sinh nhật",goal:h=>hasTag(h,/<font[^>]*color=/i),
   hint:"Bôi đen chữ rồi nhấn một ô màu trên thanh công cụ.",ok:"Chữ có màu rồi!"},
   t:"Bôi đen chữ rồi nhấn một <b>ô màu</b> em thích."}},
 wd4:{1:{wordlab:{init:"Thiệp sinh nhật",goal:h=>/text-align:\s*center|<center|align="?center/i.test(h),
   hint:"Nhấp vào dòng chữ rồi nhấn nút Giữa.",ok:"Tiêu đề ra giữa trang rồi!"},
   t:"Nhấp vào dòng tiêu đề rồi nhấn nút <b>Giữa</b>."},
  2:{wordlab:{init:"Thiệp sinh nhật<div>Từ: An</div>",goal:h=>/text-align:\s*right|align="?right/i.test(h),
   hint:"Nhấp vào dòng Từ: An rồi nhấn nút Phải.",ok:"Dòng ký tên sang phải rồi!"},
   t:"Nhấp vào dòng <b>Từ: An</b> rồi nhấn nút <b>Phải</b>."}},
 wd5:{0:{wordlab:{init:"Quà tặng Mai:<div>Gấu bông</div>",goal:h=>hasTag(h,/<ul/i),
   hint:"Nhấp vào dòng Gấu bông rồi nhấn nút • Chấm.",ok:"Có chấm tròn rồi!"},
   t:"Nhấp vào dòng <b>Gấu bông</b> rồi nhấn nút <b>• Chấm</b>."},
  1:{wordlab:{init:"Quà tặng Mai:<ul><li>Gấu bông</li></ul>",
   goal:h=>(h.match(/<li/gi)||[]).length>=3&&(h.match(/<li[^>]*>\s*(<[^>]+>)*[^<\s]/gi)||[]).length>=3,
   hint:"Nhấp vào cuối dòng Gấu bông, nhấn Enter rồi gõ món mới. Làm 2 lần.",ok:"Danh sách 3 món rồi!"},
   t:"Thêm <b>hai món quà nữa</b>: nhấp cuối dòng Gấu bông, nhấn <kbd>Enter</kbd>, gõ tên món."},
  2:{wordlab:{init:"Việc cần làm:<div>Gói quà</div><div>Viết thiệp</div>",goal:h=>hasTag(h,/<ol/i),
   hint:"Bôi đen hai dòng việc rồi nhấn nút 1. Số.",ok:"Danh sách đánh số rồi!"},
   t:"Bôi đen hai dòng việc rồi nhấn nút <b>1. Số</b> để đánh số thứ tự."}},
 wd8:{0:{wordlab:{init:"Chúc mừng sinh nhật!",
   goal:h=>hasTag(h,/<(b|strong)[\s>]/i)&&/text-align:\s*center|<center|align="?center/i.test(h)&&(hasTag(h,/<font[^>]*color=/i)||hasTag(h,/<font[^>]*size="?[5-7]/i)),
   hint:"Bôi đen tiêu đề rồi: nhấn B, nhấn Giữa, và chọn màu hoặc cỡ To.",ok:"Tiêu đề thiệp tuyệt đẹp!"},
   t:"Trang trí tiêu đề: <b>đậm</b>, <b>căn giữa</b>, và thêm <b>màu</b> hoặc cỡ chữ <b>To</b>."},
  2:{wordlab:{init:"Chúc mừng sinh nhật!<div>Chúc bà luôn khỏe mạnh</div><div>Cháu An</div>",
   goal:h=>hasTag(h,/<(i|em)[\s>]/i)&&/text-align:\s*right|align="?right/i.test(h),
   hint:"Bôi đen lời chúc nhấn I. Rồi nhấp dòng Cháu An, nhấn Phải.",ok:"Tấm thiệp hoàn chỉnh rồi!"},
   t:"Làm lời chúc <b>nghiêng</b> (I) và dòng ký tên <b>căn phải</b>."}},
 ex1:{2:{excellab:{init:{},sel:"A1",goal:a=>a.sel==="B3",
   hint:"Cột B là cột thứ hai. Hàng 3 là hàng thứ ba. Nhấp vào ô giao nhau.",ok:"Đúng ô B3 rồi!"},
   t:"Nhấp vào ô <b>B3</b> trong bảng bên dưới (cột B, hàng 3)."}},
 ex2:{0:{excellab:{init:{},sel:"A1",goal:a=>/tên|ten/i.test(a.raw("A1")),
   hint:"Nhấp ô A1, gõ chữ Tên rồi nhấn Enter.",ok:"Đã có tiêu đề cột!"},
   t:"Nhấp ô <b>A1</b>, gõ <b>Tên</b> rồi nhấn <kbd>Enter</kbd>."},
  1:{excellab:{init:{A1:"Tên"},sel:"A1",goal:a=>/kẹo|keo/i.test(a.raw("B1")),
   hint:"Nhấp ô A1, nhấn phím Tab để sang B1, rồi gõ Số kẹo.",ok:"Tab sang phải thành thạo!"},
   t:"Từ ô A1, nhấn <kbd>Tab</kbd> sang <b>B1</b> và gõ <b>Số kẹo</b>."},
  2:{excellab:{init:{A1:"Tên",B1:"Số kẹo"},sel:"A2",
   goal:a=>a.raw("A2")!==""&&a.raw("A3")!==""&&typeof a.v("B2")==="number"&&typeof a.v("B3")==="number",
   hint:"Điền tên ở cột A, số kẹo ở cột B, cho 2 bạn (hàng 2 và 3).",ok:"Bảng dữ liệu hoàn chỉnh!"},
   t:"Điền <b>hai bạn</b>: tên vào A2, A3 và số kẹo vào B2, B3."}},
 ex4:{1:{excellab:{init:{A1:"Tên",B1:"Sáng",C1:"Chiều",D1:"Cả ngày",A2:"An",B2:"5",C2:"3"},sel:"D2",
   goal:a=>normF(a.raw("D2"))==="=B2+C2"&&a.v("D2")===8,
   hint:"Nhấp ô D2, gõ =B2+C2 rồi nhấn Enter. Nhớ dấu = ở đầu.",ok:"Công thức đầu tiên chạy rồi: 5 + 3 = 8!"},
   t:"Nhấp ô <b>D2</b>, gõ <b>=B2+C2</b> rồi nhấn <kbd>Enter</kbd>."},
  2:{excellab:{init:{A1:"Tên",B1:"Sáng",C1:"Chiều",D1:"Cả ngày",A2:"An",B2:"5",C2:"3",D2:"=B2+C2"},sel:"B2",
   goal:a=>a.v("B2")===7&&a.v("D2")===10,
   hint:"Nhấp ô B2, gõ 7 rồi nhấn Enter. Nhìn ô D2 đổi theo!",ok:"D2 tự tính lại thành 10. Đó là phép màu của công thức!"},
   t:"Đổi ô <b>B2</b> thành <b>7</b> rồi nhấn Enter. Xem ô D2 tự đổi!"}},
 ex5:{2:{excellab:{init:{A1:"Tên",B1:"Số kẹo",A2:"An",B2:"5",A3:"Bình",B3:"3",A4:"Chi",B4:"7",A5:"Tổng"},sel:"B5",
   goal:a=>/^=SUM\(B2:B4\)$/.test(normF(a.raw("B5")))&&a.v("B5")===15,
   hint:"Nhấp ô B5, gõ =SUM(B2:B4) rồi nhấn Enter.",ok:"Tổng 15 cái kẹo, tính trong nháy mắt!"},
   t:"Nhấp ô <b>B5</b>, gõ <b>=SUM(B2:B4)</b> rồi nhấn <kbd>Enter</kbd>."}},
 ex6:{1:{excellab:{init:{A1:"Tên",B1:"Sáng",C1:"Chiều",D1:"Cả ngày",A2:"An",B2:"5",C2:"3",D2:"=B2+C2",A3:"Bình",B3:"2",C3:"4",A4:"Chi",B4:"6",C4:"1"},sel:"D2",
   goal:a=>normF(a.raw("D3"))==="=B3+C3"&&normF(a.raw("D4"))==="=B4+C4",
   hint:"Nhấp ô D2, rồi nhấn giữ chấm vuông nhỏ ở góc dưới phải của ô và kéo xuống tới D4.",ok:"Kéo công thức thành công: các hàng tự tính!"},
   t:"Nhấp ô <b>D2</b>, nhấn giữ <b>chấm vuông</b> ở góc ô và <b>kéo xuống D4</b>."}},
 ex7:{0:{excellab:{init:{A1:"Tên",B1:"Điểm",A2:"An",B2:"8",A3:"Bình",B3:"6",A4:"Chi",B4:"10",A5:"Trung bình"},sel:"B5",
   goal:a=>/^=AVERAGE\(B2:B4\)$/.test(normF(a.raw("B5")))&&a.v("B5")===8,
   hint:"Nhấp ô B5, gõ =AVERAGE(B2:B4) rồi nhấn Enter.",ok:"Điểm trung bình là 8!"},
   t:"Ô <b>B5</b>: gõ <b>=AVERAGE(B2:B4)</b> để tính điểm trung bình."},
  1:{excellab:{init:{A1:"Tên",B1:"Điểm",A2:"An",B2:"8",A3:"Bình",B3:"6",A4:"Chi",B4:"10",A5:"Trung bình",B5:"=AVERAGE(B2:B4)",A6:"Cao nhất"},sel:"B6",
   goal:a=>/^=MAX\(B2:B4\)$/.test(normF(a.raw("B6")))&&a.v("B6")===10,
   hint:"Nhấp ô B6, gõ =MAX(B2:B4) rồi nhấn Enter.",ok:"Điểm cao nhất là 10, của Chi!"},
   t:"Ô <b>B6</b>: gõ <b>=MAX(B2:B4)</b> để tìm điểm cao nhất."},
  2:{excellab:{init:{A1:"Tên",B1:"Điểm",A2:"An",B2:"8",A3:"Bình",B3:"6",A4:"Chi",B4:"10",A5:"Trung bình",B5:"=AVERAGE(B2:B4)",A6:"Cao nhất",B6:"=MAX(B2:B4)",C5:"Thấp nhất"},sel:"C6",
   goal:a=>/^=MIN\(B2:B4\)$/.test(normF(a.raw("C6")))&&a.v("C6")===6,
   hint:"Nhấp ô C6, gõ =MIN(B2:B4) rồi nhấn Enter.",ok:"Điểm thấp nhất là 6. Em đã biết 3 hàm mới!"},
   t:"Ô <b>C6</b>: gõ <b>=MIN(B2:B4)</b> để tìm điểm thấp nhất."}},
 ex10:{0:{excellab:{init:{A1:"Tên",B1:"Điểm",C1:"Kết quả",A2:"An",B2:"8",A3:"Bình",B3:"4",A4:"Chi",B4:"9",A5:"Dũng",B5:"6"},sel:"C2",
   goal:a=>/^=IF\(B2>=5[,;]"ĐẠT"[,;]"CHƯAĐẠT"\)$/.test(normF(a.raw("C2")))&&a.v("C2")==="Đạt",
   hint:'Nhấp ô C2, gõ =IF(B2>=5,"Đạt","Chưa đạt") rồi nhấn Enter. Nhớ ngoặc kép quanh chữ.',ok:"Excel tự chấm: An Đạt!"},
   t:'Nhấp ô <b>C2</b>, gõ <b>=IF(B2&gt;=5,"Đạt","Chưa đạt")</b> rồi nhấn <kbd>Enter</kbd>.'},
  1:{excellab:{init:{A1:"Tên",B1:"Điểm",C1:"Kết quả",A2:"An",B2:"8",A3:"Bình",B3:"4",A4:"Chi",B4:"9",A5:"Dũng",B5:"6",C2:'=IF(B2>=5,"Đạt","Chưa đạt")'},sel:"C2",
   goal:a=>a.v("C3")==="Chưa đạt"&&a.v("C4")==="Đạt"&&a.v("C5")==="Đạt",
   hint:"Nhấp ô C2, nhấn giữ chấm vuông ở góc ô và kéo xuống tới C5.",ok:"Cả bảng được chấm xong!"},
   t:"Nhấp ô <b>C2</b>, kéo <b>chấm vuông</b> ở góc ô xuống tới <b>C5</b>."}},
 ex13:{0:{excellab:{init:{A1:"Tên",B1:"Điểm",C1:"Kết quả",A2:"An",B2:"8",C2:"Đạt",A3:"Bình",B3:"4",C3:"Chưa đạt",A4:"Chi",B4:"9",C4:"Đạt",A5:"Dũng",B5:"6",C5:"Đạt",A6:"Số bạn đạt"},sel:"B6",
   goal:a=>/^=COUNTIF\(C2:C5[,;]"ĐẠT"\)$/.test(normF(a.raw("B6")))&&a.v("B6")===3,
   hint:'Nhấp ô B6, gõ =COUNTIF(C2:C5,"Đạt") rồi nhấn Enter.',ok:"Đếm được 3 bạn Đạt!"},
   t:'Ô <b>B6</b>: gõ <b>=COUNTIF(C2:C5,"Đạt")</b> rồi nhấn <kbd>Enter</kbd>.'},
  1:{excellab:{init:{A1:"Tên",B1:"Điểm",C1:"Kết quả",A2:"An",B2:"8",C2:"Đạt",A3:"Bình",B3:"4",C3:"Chưa đạt",A4:"Chi",B4:"9",C4:"Đạt",A5:"Dũng",B5:"6",C5:"Đạt",A6:"Điểm giỏi"},sel:"B6",
   goal:a=>/^=COUNTIF\(B2:B5[,;]">=8"\)$/.test(normF(a.raw("B6")))&&a.v("B6")===2,
   hint:'Nhấp ô B6, gõ =COUNTIF(B2:B5,">=8") rồi nhấn Enter. Điều kiện nằm trong ngoặc kép.',ok:"Có 2 bạn điểm giỏi!"},
   t:'Ô <b>B6</b>: gõ <b>=COUNTIF(B2:B5,"&gt;=8")</b> để đếm bạn điểm từ 8 trở lên.'}},
};
Object.entries(LABPATCH).forEach(([id,P])=>{const L=LESSONS.find(l=>l.id===id);if(!L)return;
  Object.entries(P).forEach(([i,cfg])=>{const st=L.steps[+i];if(!st)return;
    if(cfg.wordlab)st.wordlab=cfg.wordlab; if(cfg.excellab)st.excellab=cfg.excellab; if(cfg.t)st.t=cfg.t})});


/* ===================== ĐỢT 9: XƯỞNG KHỐI LỆNH (BLOCK LAB) ===================== */
const BLDEF={
 flag:{t:"khi bấm vào lá cờ xanh",c:EVT,hat:1},
 keyspace:{t:"khi bấm phím trắng",c:EVT,hat:1},
 move:{t:"di chuyển 10 bước",c:MOV},
 say:{t:"nói “Xin chào!” trong 2 giây",c:LOOK},
 costume:{t:"trang phục kế tiếp",c:LOOK},
 hide:{t:"ẩn",c:LOOK},
 forever:{t:"liên tục",c:CTL,cblk:1},
 iftouch:{t:"nếu đang chạm Nhân vật1? thì",c:CTL,cblk:1},
 wait02:{t:"đợi 0.2 giây",c:CTL},
 wait1:{t:"đợi 1 giây",c:CTL},
 bounce:{t:"nếu ở cạnh, bật lại",c:MOV},
 gorand:{t:"đi tới vị trí ngẫu nhiên",c:MOV},
 set0:{t:"đặt Điểm thành 0",c:VAR},
 chg1:{t:"thay đổi Điểm một lượng 1",c:VAR},
};
function blState(key){if(!S.blab[key]){const c=blCfg(key);S.blab[key]={placed:c&&c.initPlaced?c.initPlaced.slice():[]}}return S.blab[key]}
function blCfg(key){
  if(key==="game") return S.game&&S.game.puzzle;
  const st=S.les&&S.step>0?lesById(S.les).steps[S.step-1]:null;
  return st&&st.blocklab||null;
}
function blbHTML(id,src,idx,ind){const b=BLDEF[id];if(!b)return "";
  return `<div class="blb${b.hat?" hat":""}" data-bl="${id}" data-src="${src}"${idx!==undefined?` data-idx="${idx}"`:""} style="background:${b.c}${ind?`;margin-left:${ind*20}px`:""}">${esc(b.t)}</div>`}
function blabHTML(key,cfg,done){
  const placed=blState(key).placed, tray=cfg.tray.filter(id=>!placed.includes(id));
  let d=0; const rows=placed.map((id,i)=>{const h=blbHTML(id,"asm",i,Math.min(d,3));if(BLDEF[id]&&BLDEF[id].cblk)d++;return h});
  return `<div class="blab${done?" done":""}" data-key="${key}">
   <div class="bl-col"><h4>Khay khối lệnh</h4><div class="bl-tray">${tray.map(id=>blbHTML(id,"tray")).join("")||`<p class="bl-empty">Đã dùng hết khối</p>`}</div>
    <p class="pkb">Kéo khối sang phải (hoặc nhấp vào khối). Có khối thừa đấy!</p></div>
   <div class="bl-col"><h4>Vùng lắp ráp</h4><div class="bl-asm">${rows.join("")||`<p class="bl-empty">Thả khối vào đây, xếp từ trên xuống</p>`}</div>
    <div class="bl-btns"><button class="btn small run" data-act="blrun" data-key="${key}" ${done?"disabled":""}>▶ Chạy thử</button><button class="btn ghost small" data-act="blreset" data-key="${key}" ${done?"disabled":""}>Xếp lại</button></div></div></div>
  ${done?`<div class="blprev"><div class="figs">${cfg.preview||""}</div><span class="figcap">Chương trình chạy đúng!</span></div>`:""}`;
}
function blMsgEl(key){return document.getElementById(key==="game"?"gamemsg":"simmsg")}
function blRun(key){
  const cfg=blCfg(key); if(!cfg) return;
  const placed=blState(key).placed, ans=cfg.answer;
  const okAll=placed.length===ans.length&&placed.every((x,i)=>x===ans[i]);
  if(okAll){
    chime(true);
    if(key==="game"){S.game.win=true;saveGameRec("blocks",e=>{e.n=(e.n||0)+1})}
    else S.simDone[key]=true;
    render(); return;
  }
  chime(false);
  const box=document.querySelector(`.blab[data-key="${CSS.escape(key)}"]`);
  if(box){box.classList.remove("shake");void box.offsetWidth;box.classList.add("shake")}
  let msg;
  if(!placed.length) msg="Chưa có khối nào trong vùng lắp ráp.";
  else{let i=0;while(i<placed.length&&i<ans.length&&placed[i]===ans[i])i++;
    if(i>=placed.length&&placed.length<ans.length) msg="Đúng hướng rồi, nhưng còn thiếu khối.";
    else if(i<placed.length&&placed.length>ans.length&&i>=ans.length) msg="Có khối thừa ở cuối, kéo bớt ra nhé.";
    else msg=`Khối thứ ${i+1} chưa đúng chỗ.`}
  const m=blMsgEl(key);if(m){m.className="simmsg warn";m.textContent="Gợi ý: "+msg+(cfg.hint?" "+cfg.hint:"")}
}
/* kéo thả khối */
let blDrag=null, blMarkEl=null;
function blAsmOf(key){return document.querySelector(`.blab[data-key="${CSS.escape(key)}"] .bl-asm`)}
function blInsIdx(asm,y,skipEl){
  const kids=[...asm.querySelectorAll(".blb")].filter(x=>x!==skipEl);
  let idx=kids.length;
  for(let i=0;i<kids.length;i++){const r=kids[i].getBoundingClientRect();if(y<r.top+r.height/2){idx=i;break}}
  return {idx,kids};
}
document.addEventListener("pointerdown",e=>{
  const el=e.target.closest(".blab .blb"); if(!el||e.button) return;
  const wrap=el.closest(".blab"); if(wrap.classList.contains("done")) return;
  e.preventDefault();
  blDrag={key:wrap.dataset.key,id:el.dataset.bl,src:el.dataset.src,el,x:e.clientX,y:e.clientY,moved:false,ghost:null};
});
document.addEventListener("pointermove",e=>{
  if(!blDrag) return;
  if(!blDrag.moved&&Math.hypot(e.clientX-blDrag.x,e.clientY-blDrag.y)<6) return;
  if(!blDrag.moved){blDrag.moved=true;
    const g=blDrag.el.cloneNode(true);g.classList.add("bl-ghost");g.style.width=blDrag.el.getBoundingClientRect().width+"px";
    document.body.appendChild(g);blDrag.ghost=g;blDrag.el.classList.add("bl-dim")}
  blDrag.ghost.style.left=(e.clientX-24)+"px";blDrag.ghost.style.top=(e.clientY-16)+"px";
  const asm=blAsmOf(blDrag.key); if(!asm) return;
  const r=asm.getBoundingClientRect(), inA=e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom;
  asm.classList.toggle("over",inA);
  if(!blMarkEl){blMarkEl=document.createElement("div");blMarkEl.className="bl-mark"}
  if(inA){const {idx,kids}=blInsIdx(asm,e.clientY,blDrag.src==="asm"?blDrag.el:null);
    if(idx<kids.length)asm.insertBefore(blMarkEl,kids[idx]);else asm.appendChild(blMarkEl)}
  else if(blMarkEl.parentNode) blMarkEl.remove();
});
document.addEventListener("pointerup",e=>{
  if(!blDrag) return;
  const d=blDrag; blDrag=null;
  if(d.ghost)d.ghost.remove(); d.el.classList.remove("bl-dim");
  const asm=blAsmOf(d.key); if(asm)asm.classList.remove("over");
  const st=blState(d.key);
  if(!d.moved){ // nhấp: chuyển nhanh
    if(d.src==="tray")st.placed.push(d.id);
    else st.placed.splice(+d.el.dataset.idx,1);
    if(blMarkEl)blMarkEl.remove(); render(); return;
  }
  if(asm){
    const r=asm.getBoundingClientRect(), inA=e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom;
    let {idx}=blInsIdx(asm,e.clientY,d.src==="asm"?d.el:null);
    if(blMarkEl)blMarkEl.remove();
    if(inA){
      if(d.src==="asm"){const from=+d.el.dataset.idx;st.placed.splice(from,1);if(idx>from)idx--}
      st.placed.splice(idx,0,d.id); render(); return;
    }
    if(d.src==="asm"){st.placed.splice(+d.el.dataset.idx,1); render(); return}
  }
  if(blMarkEl)blMarkEl.remove();
  render();
});
/* gắn vào bài Scratch */
const BLPATCH={
 sc2:{2:{blocklab:{tray:["flag","move","say"],answer:["flag","move"],
   hint:"Khối mũ vàng (sự kiện) luôn nằm trên cùng.",ok:"Nhân vật đi được rồi!",
   get preview(){return stage({flag:true,move:"right",sx:150})}},
   t:`Lắp chương trình: ${B("khi bấm vào lá cờ xanh",EVT)} ở trên, ${B("di chuyển 10 bước",MOV)} ở dưới. Có một khối thừa!`}},
 sc3:{0:{blocklab:{tray:["flag","move","say","wait1"],answer:["flag","move","say"],
   hint:"Đi trước, nói sau.",ok:"Nhân vật vừa đi vừa chào!",
   get preview(){return stage({flag:true,say:"Xin chào!",sx:110})}},
   t:`Lắp: bấm cờ → đi 10 bước → ${B("nói Xin chào! trong 2 giây",LOOK)}. Cẩn thận khối thừa.`}},
 sc4:{1:{blocklab:{tray:["flag","forever","move","say"],answer:["flag","forever","move"],
   hint:"Khối di chuyển phải nằm ngay dưới khối liên tục (được lặp mãi).",ok:"Nhân vật đi mãi không ngừng!",
   get preview(){return stage({flag:true,move:"off"})}},
   t:`Lắp vòng lặp: bấm cờ → ${B("liên tục",CTL)} → bên trong là ${B("di chuyển 10 bước",MOV)}.`}},
 sc8:{2:{blocklab:{tray:["keyspace","chg1","set0"],answer:["keyspace","chg1"],
   hint:"Bắt đầu bằng khối sự kiện “khi bấm phím trắng”.",ok:"Bấm phím cách là được cộng điểm!",
   get preview(){return stage({flag:true,score:3,sx:150})}},
   t:`Lắp: ${B("khi bấm phím trắng",EVT)} → ${B("thay đổi Điểm một lượng 1",VAR)}. Khối nào không cần thì bỏ lại.`}},
 sc9:{3:{blocklab:{tray:["flag","forever","iftouch","chg1","gorand","wait1"],answer:["flag","forever","iftouch","chg1","gorand"],
   hint:"Thứ tự: cờ → liên tục → nếu chạm → cộng điểm → nhảy chỗ khác.",ok:"Ăn táo là được điểm, táo nhảy chỗ mới!",
   get preview(){return stage({flag:true,apple:[200,124],sx:160,score:5})}},
   t:"Lắp cả chương trình quả táo: kiểm tra chạm liên tục, chạm thì cộng điểm rồi nhảy chỗ khác. Có một khối thừa."}},
};
Object.entries(BLPATCH).forEach(([id,P])=>{const L=LESSONS.find(l=>l.id===id);if(!L)return;
  Object.entries(P).forEach(([i,cfg])=>{const st=L.steps[+i];if(!st)return;
    st.blocklab=cfg.blocklab; if(cfg.t)st.t=cfg.t})});

/* ===================== ĐỢT 9: PHÒNG TRÒ CHƠI ===================== */
const PAIRS=[["Ctrl + C","Sao chép"],["Ctrl + V","Dán"],["Ctrl + Z","Quay lại bước trước"],["Ctrl + S","Lưu bài"],
 ["Windows + E","Mở File Explorer"],["Alt + Tab","Chuyển cửa sổ"],["Ctrl + F","Tìm chữ trong trang"],["Windows + L","Khóa máy"],
 ["Ctrl + H","Tìm và thay thế"],["Backspace","Xóa chữ đứng trước"]];
const BLGAMES=[
 {name:"Đi bộ",tray:["flag","move","set0"],answer:["flag","move"],get preview(){return stage({flag:true,move:"right",sx:150})}},
 {name:"Chào bạn",tray:["flag","move","say","wait1"],answer:["flag","move","say"],get preview(){return stage({flag:true,say:"Xin chào!",sx:110})}},
 {name:"Đi mãi và bật tường",tray:["flag","forever","move","bounce","say"],answer:["flag","forever","move","bounce"],get preview(){return stage({flag:true,bounce:true,sx:120})}},
 {name:"Đếm điểm",tray:["keyspace","chg1","gorand"],answer:["keyspace","chg1"],get preview(){return stage({flag:true,score:3,sx:150})}},
 {name:"Ăn táo",tray:["flag","forever","iftouch","chg1","wait1"],answer:["flag","forever","iftouch","chg1"],get preview(){return stage({flag:true,apple:[200,124],sx:160,score:5})}},
 {name:"Bước chân thật",tray:["flag","forever","move","costume","wait02","hide"],answer:["flag","forever","move","costume","wait02"],get preview(){return stage({flag:true,run:true,move:"right",sx:160})}},
];
const GAMEINFO=[
 {id:"matching",name:"Ghép phím tắt",desc:"Ghép phím tắt với công dụng của nó. Càng nhanh càng giỏi!",rec:g=>g&&g.best?`Kỷ lục: ${g.best} giây`:"Chưa có kỷ lục"},
 {id:"quiz",name:"Đố nhanh 60 giây",desc:"Trả lời nhiều câu đố nhất trong 60 giây. Đúng từ 5 câu được +2 sao mỗi ngày.",rec:g=>g&&g.best?`Kỷ lục: ${g.best} câu đúng`:"Chưa có kỷ lục"},
 {id:"blocks",name:"Xếp khối theo mẫu",desc:"Lắp khối lệnh Scratch đúng thứ tự theo yêu cầu.",rec:g=>g&&g.n?`Đã xếp đúng ${g.n} đề`:"Chưa xếp đề nào"},
];
function saveGameRec(id,fn){
  const kid=S.who.kid,p=JSON.parse(JSON.stringify(progOf(kid)));p.done=p.done||{};
  p.games=p.games||{};const e=p.games[id]||{best:0,n:0};fn(e);p.games[id]=e;p.last=Date.now();
  S.progress[kid]=p;saveProg(kid);
}
function initGame(id){
  if(id==="matching"){
    const ps=shuffle(PAIRS).slice(0,6);
    const cards=shuffle(ps.flatMap((p,i)=>[{p:i,k:0,label:p[0]},{p:i,k:1,label:p[1]}]));
    S.game={id,cards,open:[],m:{},t0:null,fin:null,lock:false};
  }
  if(id==="quiz"){
    const kid=S.who.kid;
    let pool=LESSONS.filter(l=>progOf(kid).done[l.id]&&l.check);
    if(pool.length<5) pool=LESSONS.filter(l=>l.check);
    const qs=shuffle(pool).slice(0,30).map(l=>{
      const idx=shuffle(l.check.o.map((_,i)=>i));
      return {q:l.check.q,o:idx.map(i=>l.check.o[i]),a:idx.indexOf(l.check.a)}});
    S.game={id,qs,i:0,ok:0,started:false,end:false,t0:0,gained:0};
  }
  if(id==="blocks"){S.game={id,puzzle:rnd(BLGAMES),win:false};S.blab.game={placed:[]}}
}
let QTIMER=null;
function qTick(){
  const g=S.game;
  if(!g||g.id!=="quiz"||g.end||S.view!=="gameplay"){clearInterval(QTIMER);QTIMER=null;return}
  const left=Math.max(0,60-Math.floor((Date.now()-g.t0)/1000));
  const el=document.getElementById("qtime");if(el)el.textContent=left+" giây";
  if(left<=0)qEnd();
}
function qEnd(){
  const g=S.game; if(!g||g.end) return; g.end=true; clearInterval(QTIMER); QTIMER=null;
  const kid=S.who.kid;
  const today=dayKey(Date.now());
  const given=(progOf(kid).log||[]).some(e=>e.k==="game:quiz"&&dayKey(e.t)===today);
  const kid2=JSON.parse(JSON.stringify(progOf(kid)));kid2.done=kid2.done||{};kid2.games=kid2.games||{};
  const e=kid2.games.quiz||{best:0,n:0};e.n=(e.n||0)+1;if(g.ok>e.best)e.best=g.ok;kid2.games.quiz=e;
  if(g.ok>=5&&!given){kid2.log=(kid2.log||[]).concat([{t:Date.now(),s:2,k:"game:quiz"}]).slice(-400);g.gained=2}
  kid2.last=Date.now();S.progress[kid]=kid2;saveProg(kid);
  render();
}
function vGames(){
  const p=progOf(S.who.kid);
  return `${header()}<button class="crumb" data-act="home">← Trang chính</button>
  <section class="subjhead" style="background:var(--timSoft)"><div><h1 style="color:var(--tim)">Phòng trò chơi</h1>
   <p>Chơi để ôn lại những gì đã học. Mỗi lượt chỉ 1–2 phút.</p></div></section>
  <div class="rooms">${GAMEINFO.map(gi=>`<button class="room" data-act="gamego" data-id="${gi.id}">
    <span class="rtop"><b>${gi.name}</b><span class="pill">Ôn tập</span></span><small>${gi.desc}</small>
    <span class="rbest">${gi.rec((p.games||{})[gi.id])}</span></button>`).join("")}</div>`;
}
function vGamePlay(){
  const g=S.game, gi=GAMEINFO.find(x=>x.id===g.id);
  let body="";
  if(g.id==="matching"){
    const nm=Object.keys(g.m).length;
    body=`<div class="mgrid">${g.cards.map((c,i)=>{const op=g.open.includes(i),ma=g.m[i];
      return `<button class="mc${ma?" ok":""}${op?" open":""}${g.wrongIdx&&g.wrongIdx.includes(i)?" bad":""}" data-act="mcard" data-i="${i}" ${ma||g.fin?"disabled":""}>${c.k===0?`<kbd>${esc(c.label)}</kbd>`:esc(c.label)}</button>`}).join("")}</div>
     ${g.fin?`<p class="pdone">Xong trong ${g.fin} giây! ${(progOf(S.who.kid).games||{}).matching&&g.fin<=((progOf(S.who.kid).games||{}).matching.best||1e9)?"Kỷ lục mới!":""}</p>`
       :`<p class="simmsg">Đã ghép ${nm/2|0}/6 cặp. Nhấp một phím tắt rồi nhấp công dụng của nó.</p>`}`;
  }
  if(g.id==="quiz"){
    if(!g.started) body=`<div class="qintro"><p class="say">Trả lời nhiều câu đố nhất trong <b>60 giây</b>. Câu hỏi lấy từ các bài em đã học. Đúng từ 5 câu trở lên được <b>+2 sao</b> (mỗi ngày một lần).</p>
      <button class="btn" data-act="qstart">Bắt đầu đếm giờ</button></div>`;
    else if(g.end) body=`<div class="win"><div class="big">${g.ok>=5?"★":"☆"}</div><h2>Em trả lời đúng ${g.ok} câu!</h2>
      ${g.gained?`<p class="gain">+${g.gained} sao</p>`:g.ok>=5?`<p class="muted">Hôm nay em đã nhận sao trò này rồi, mai chơi tiếp nhé.</p>`:`<p class="muted">Đúng từ 5 câu để nhận sao. Chơi lại nào!</p>`}
      <div style="display:flex;gap:10px;justify-content:center;margin-top:12px"><button class="btn" data-act="gamego" data-id="quiz">Chơi lại</button><button class="btn ghost" data-act="games">Trò khác</button></div></div>`;
    else{const q=g.qs[g.i];
      body=`<div class="qbar"><span>Câu ${g.i+1} · đúng ${g.ok}</span><b id="qtime">60 giây</b></div>
      <p class="say">${esc(q.q)}</p><div class="opts">${q.o.map((o,i)=>`<button class="opt" data-act="qans" data-i="${i}">${esc(o)}</button>`).join("")}</div>`}
  }
  if(g.id==="blocks"){
    body=`<p class="say">Đề: <b>${esc(g.puzzle.name)}</b> — xếp các khối đúng thứ tự rồi nhấn ▶ Chạy thử.</p>
     ${blabHTML("game",g.puzzle,g.win)}
     <p id="gamemsg" class="simmsg${g.win?" ok":""}">${g.win?"Chính xác! Em lắp đúng chương trình.":"Kéo khối từ khay sang vùng lắp ráp."}</p>
     ${g.win?`<button class="btn" data-act="gamego" data-id="blocks">Đề mới →</button>`:""}`;
  }
  return `${header()}<button class="crumb" data-act="games">← Phòng trò chơi</button>
  <article class="player"><div class="phead"><h1>${gi.name}</h1><div class="meta"><span class="pill">Phòng trò chơi</span></div></div>
  <div class="pbody">${body}</div></article>`;
}


