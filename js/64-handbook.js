/* ===================== v7: SỔ TAY LÝ THUYẾT HÌNH HỌC (FORMATS §2) ===================== */
/* Dữ liệu: data/handbook.js → window.HANDBOOK = [{grade,title,topics:[{id,title,items:[{title,text,fig?,note?}]}]}] (sinh bởi tools/build-data.py).
   Trang "handbook" trong Toán: tìm kiếm (không dấu), lọc lớp, in được. Mở từ cây Toán và từ nút "Sổ tay" trong bài hình học. */
const HB_GEO_RE=/h[iì]nh|tam gi[aá]c|g[oó]c|đường thẳng|đường tròn|tứ giác|song song|vuông góc|\btia\b|đoạn thẳng|đa giác|lăng trụ|hình chóp|hình trụ|hình nón|hình cầu|đối xứng|định lí py|pythagore|thales|ta-lét|tiếp tuyến|cung|dây/i;
function hbData(){return Array.isArray(window.HANDBOOK)?window.HANDBOOK.filter(b=>b&&Array.isArray(b.topics)):[]}
function hbGrades(){return hbData().map(b=>b.grade)}
const hbNorm=s=>String(s==null?"":s).replace(/<[^>]+>/g," ").replace(/\$/g," ").replace(/\\[a-zA-Z]+/g," ").normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/đ/gi,"d").toLowerCase().replace(/\s+/g," ").trim();
function hbIsGeo(L){if(!L||L.subj!=="math")return false;const m=L.books&&L.books.kntt,pl=typeof lesPlace==="function"?lesPlace(L,"toan"):null;
  return HB_GEO_RE.test([L.strand||"",m?stripTags(m.chTitle||""):"",pl&&pl.c?pl.c.title||"":"",pl&&pl.b?pl.b.title||"":""].join(" "))||/h[iì]nh h[oọ]c/i.test(L.strand||"")}
function hbOpen(grade,back){const gs=hbGrades();S.hb=S.hb||{q:""};S.hb.g=gs.includes(+grade)?+grade:(S.hb.g!=null?S.hb.g:0);S.hbBack=back||null;S.prog="toan";go("handbook")}
/* nút ở cây Toán và trong bài hình học */
function hbEntryHTML(g){if(!hbData().length)return "";const has=hbGrades().includes(+g);
  return `<div class="hbentry"><span class="hbico" aria-hidden="true">${icn("book")}</span><div><b>Sổ tay lý thuyết hình học</b><small>${has?"Định nghĩa, tính chất, cách chứng minh thường dùng — lớp "+g:"Tra cứu định nghĩa, tính chất hình học lớp "+hbGrades().join(", ")}</small></div><button class="btn ghost small" data-act="hb-open" data-grade="${has?g:0}">Mở sổ tay</button></div>`}
function hbLessonBtn(L){if(!hbData().length||!hbIsGeo(L)||(S.who&&S.who.preview))return "";return `<button class="btn ghost small hbbtn" data-act="hb-open" data-grade="${+L.grade||0}" data-from="lesson">${icn("book","sm")}Sổ tay</button>`}
function hbItemHTML(it,ti,ii,grade){const T=x=>texInline(String(x||""),{br:true}),s=hbNorm([it.title,it.text,it.note].join(" "));
  return `<article class="hbitem" id="hb-${grade}-${ti}-${ii}" data-s="${esc(s)}"><h4>${T(it.title)}</h4><div class="hbtext">${T(it.text)}</div>${it.fig?figBox(it.fig):""}
   ${it.note?`<div class="hbnote"><b>Cách dùng khi chứng minh</b><div>${T(it.note)}</div></div>`:""}</article>`}
function vHandbook(){const H=S.hb=S.hb||{g:0,q:""},data=hbData(),k=curKid();
  if(H.g==null){const kg=k?kidGrade(k):0;H.g=hbGrades().includes(kg)?kg:0}
  const books=data.filter(b=>!H.g||b.grade===H.g),q=hbNorm(H.q),hit=it=>!q||hbNorm([it.title,it.text,it.note].join(" ")).includes(q);
  let n=0,tot=0;books.forEach(b=>b.topics.forEach(t=>t.items.forEach(it=>{tot++;if(hit(it))n++})));
  const back=S.hbBack&&S.hbBack.view==="lesson"&&lesById(S.hbBack.les)?`<button class="crumb" data-act="hb-back">← Về bài học</button>`:`<button class="crumb" data-act="prog" data-id="toan">← Toán</button>`;
  return `${header()}${back}
  <section class="greet hbhead"><div><h1>Sổ tay lý thuyết hình học</h1><p>Định nghĩa, tính chất và cách chứng minh thường dùng theo SGK Kết nối tri thức. Gõ để tìm nhanh, bấm In để in thành tài liệu ôn tập.</p></div>
   <div class="stbtns noprint"><button class="btn" data-act="print">${icn("printer")}In sổ tay</button></div></section>
  ${data.length?`<div class="hbbar noprint"><label class="hbsearch">${icn("search")}<span class="sr">Tìm trong sổ tay</span><input id="hbq" type="search" value="${esc(H.q||"")}" placeholder="Tìm: tam giác cân, đường trung trực, Pythagore…" autocomplete="off"></label>
    <div class="tabs" role="group" aria-label="Lọc theo lớp"><button data-act="hb-grade" data-id="0" aria-pressed="${!H.g}">Tất cả</button>${hbGrades().map(g=>`<button data-act="hb-grade" data-id="${g}" aria-pressed="${H.g===g}">Lớp ${g}</button>`).join("")}</div>
    <small class="muted" id="hbcount" role="status">${q?n+"/"+tot+" mục khớp":tot+" mục"}</small></div>`
   :`<div class="mempty"><b>Sổ tay đang được soạn.</b><p class="muted">Thầy cô sẽ bổ sung sớm.</p></div>`}
  <div class="hbbook" id="hbbook">${books.map(b=>`<section class="hbgrade" data-g="${b.grade}"><h2 class="mvol">${esc(b.title||("Hình học "+b.grade))}</h2>
    <nav class="hbtoc noprint" aria-label="Mục lục ${esc(b.title||"")}">${b.topics.map((t,ti)=>`<a href="#hbt-${b.grade}-${ti}">${esc(t.title)}</a>`).join("")}</nav>
    ${b.topics.map((t,ti)=>{const its=t.items.map((it,ii)=>({it,ii}));const vis=its.filter(x=>hit(x.it)).length;
      return `<section class="hbtopic" id="hbt-${b.grade}-${ti}" ${vis?"":"hidden"}><h3>${esc(t.title)}</h3><div class="hbitems">${its.map(x=>{const h=hbItemHTML(x.it,ti,x.ii,b.grade);return hit(x.it)?h:h.replace('<article class="hbitem"','<article class="hbitem" hidden')}).join("")}</div></section>`}).join("")}</section>`).join("")}
   <p class="muted hbnone" id="hbnone" ${q&&!n?"":"hidden"}>Không tìm thấy mục nào khớp “${esc(H.q||"")}”. Thử từ khoá ngắn hơn, ví dụ “cân”, “song song”.</p></div>`}
/* tìm kiếm tại chỗ (không vẽ lại trang → giữ con trỏ trong ô tìm) */
function hbFilter(v){const H=S.hb=S.hb||{g:0,q:""};H.q=v;const q=hbNorm(v),box=document.getElementById("hbbook");if(!box)return;let n=0,tot=0;
  box.querySelectorAll(".hbtopic").forEach(t=>{let vis=0;t.querySelectorAll(".hbitem").forEach(a=>{tot++;const ok=!q||(a.dataset.s||"").includes(q);a.hidden=!ok;if(ok){vis++;n++}});t.hidden=!vis});
  const c=document.getElementById("hbcount");if(c)c.textContent=q?n+"/"+tot+" mục khớp":tot+" mục";const no=document.getElementById("hbnone");if(no){no.hidden=!(q&&!n);no.textContent="Không tìm thấy mục nào khớp “"+v+"”. Thử từ khoá ngắn hơn, ví dụ “cân”, “song song”."}}
V3_VIEWS.handbook=vHandbook;
document.addEventListener("click",e=>{const b=e.target.closest("[data-act]");if(!b)return;const a=b.dataset.act;if(!/^hb-/.test(a))return;
  if(a==="hb-open"){const back=b.dataset.from==="lesson"&&S.view==="lesson"?{view:"lesson",les:S.les,step:S.step}:null;hbOpen(+b.dataset.grade||0,back)}
  else if(a==="hb-grade"){S.hb=S.hb||{q:""};S.hb.g=+b.dataset.id||0;render()}
  else if(a==="hb-back"){const B=S.hbBack;S.hbBack=null;if(B&&lesById(B.les)){S.lesFrom=S.lesFrom||"toan";go("lesson",{les:B.les,step:B.step})}else go("home")}});
document.addEventListener("input",e=>{if(e.target&&e.target.id==="hbq")hbFilter(e.target.value)});
