/* ===================== ĐỢT 10: MÔN MỚI — POWERPOINT, AI & AN TOÀN SỐ, TƯ DUY MÁY TÍNH ===================== */
(()=>{const i=SUBJECTS.findIndex(s=>s.id==="exam");
SUBJECTS.splice(i,0,
 {id:"ppt",name:"PowerPoint",color:"var(--ppt)",soft:"var(--pptSoft)",open:true,
  desc:"Làm bài trình chiếu: slide, bố cục, màu nền, chèn hình và trình chiếu ngay trên trang."},
 {id:"ai",name:"AI & an toàn số",color:"var(--ai)",soft:"var(--aiSoft)",open:true,
  desc:"Hiểu trợ lý AI, hỏi cho rõ, kiểm chứng thông tin và nhận biết ảnh, tin giả."},
 {id:"ct",name:"Tư duy máy tính",color:"var(--ct)",soft:"var(--ctSoft)",open:true,
  desc:"Thuật toán, lệnh rõ ràng, mã nhị phân, vẽ tranh bằng số — học không cần phần mềm."});
})();
ICON.ppt=`<rect x="3" y="3" width="18" height="13" rx="2"/><path d="M12 16v4M8 20h8M7 8h8M7 11h5"/>`;
ICON.ai=`<rect x="5" y="8" width="14" height="10" rx="3"/><circle cx="9.5" cy="13" r="1"/><circle cx="14.5" cy="13" r="1"/><path d="M12 8V4M10 4h4"/>`;
ICON.ct=`<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="8.5" y="14" width="7" height="7" rx="1"/><path d="M10 6.5h4M6.5 10v4l3 3M17.5 10v4l-3 3"/>`;

/* ---------- Hình minh họa môn mới ---------- */
const aiBotG=(x,y,s)=>`<g transform="translate(${x} ${y}) scale(${s||1})"><rect x="-26" y="-20" width="52" height="42" rx="10" class="f-tim"/><circle class="eye" cx="-11" cy="-2" r="6"/><circle class="eye" cx="11" cy="-2" r="6"/><circle class="ink" cx="-10" cy="-1" r="2.6"/><circle class="ink" cx="12" cy="-1" r="2.6"/><path class="lnw" fill="none" d="M-9 10 q9 6 18 0"/><line class="ln" x1="0" y1="-20" x2="0" y2="-30"/><circle class="f-scratch" cx="0" cy="-33" r="4.5"/></g>`;
function aiPic(kind){
 if(kind==="bot") return W(aiBotG(56,100)+R(104,30,204,38,"card",14)+T(206,48,"Em: Gợi ý 3 trò chơi sinh nhật?",{s:11,w:700})
  +R(104,80,204,56,"soft",14)+T(206,100,"AI: 1. Ghép hình · 2. Đố vui",{s:11,w:700})+T(206,116,"3. Tìm kho báu trong nhà",{s:11,w:700})
  +lbl(160,178,"Trợ lý AI trò chuyện được như người",12));
 if(kind==="wrong") return W(aiBotG(56,96)+R(104,56,180,44,"card",14)+T(192,80,"Một tuần có 8 ngày!",{s:13,w:800})+bigX(292,66)
  +lbl(160,146,"AI nói sai mà vẫn rất tự tin",13)+T(160,176,"Luôn kiểm tra lại thông tin quan trọng",{s:11,c:"txm"}));
 if(kind==="copy") return W(R(20,30,132,122,"card",8)+T(86,52,"AI gợi ý, em viết",{s:12,w:800,c:"txok"})
  +[0,1,2,3].map(i=>`<rect x="32" y="${64+i*16}" width="${106-(i%2)*20}" height="7" rx="3" class="soft2"/>`).join("")+bigOk(86,142)
  +R(168,30,132,122,"card",8)+T(234,52,"Chép nguyên bài",{s:12,w:800,c:"txbad"})
  +[0,1,2,3].map(i=>`<rect x="180" y="${64+i*16}" width="108" height="7" rx="3" class="f-bad" opacity=".3"/>`).join("")+bigX(234,142));
 if(kind==="fake"){let f="";for(let i=0;i<6;i++)f+=`<rect x="${206+i*11}" y="${58-(i%3)*6}" width="8" height="${30+(i%3)*6}" rx="4" class="f-scratch"/>`;
  return W(R(44,24,232,128,"card",8)+`<circle class="f-scratch" cx="116" cy="80" r="26"/><circle class="eye" cx="108" cy="74" r="5"/><circle class="eye" cx="126" cy="74" r="5"/>`
  +`<rect x="200" y="84" width="76" height="26" rx="12" class="f-scratch"/>`+f
  +`<circle class="ring pulse" cx="238" cy="70" r="34"/>`+lbl(160,174,"Bàn tay có… 6 ngón?! Ảnh do AI vẽ",13))}
 if(kind==="check") return W([0,1,2].map(i=>R(22+i*96,36,84,86,"card",8)+T(64+i*96,56,"Nguồn "+(i+1),{s:11,w:800})
  +[0,1].map(j=>`<rect x="${32+i*96}" y="${64+j*12}" width="64" height="6" rx="3" class="soft2"/>`).join("")
  +(i<2?bigOk(64+i*96,102):bigX(64+i*96,102))).join("")+lbl(160,168,"So sánh 2–3 nguồn rồi mới tin",13));
 return "";
}
function ctPic(kind){
 if(kind==="algo") return W(lbl(160,34,"Thuật toán: các bước theo đúng thứ tự",13)
  +[0,1,2,3].map(i=>R(14+i*78,74,62,46,"card",8)+T(45+i*78,96,"Bước",{s:10,c:"txm"})+T(45+i*78,110,String(i+1),{s:14,w:800})
   +(i<3?arrow(78+i*78,97,92+i*78,97):"")).join("")+T(160,160,"Đảo thứ tự là hỏng việc ngay!",{s:12,w:700,c:"txa"}));
 if(kind==="robot") return W(aiBotG(70,104)+R(118,46,176,44,"card",14)+T(206,64,"“Phết bơ lên bánh”",{s:12,w:800})+T(206,80,"Phết cả hộp luôn nhé?",{s:11,c:"txm"})
  +lbl(160,156,"Robot chỉ làm đúng y lời em nói",13));
 if(kind==="bits") return W([16,8,4,2,1].map((v,i)=>`<g transform="translate(${52+i*56} 72)"><circle r="22" class="${[1,0,1,0,0][i]?"hl":"soft2"}"/><rect x="-8" y="22" width="16" height="10" rx="3" class="ink"/><text y="6" text-anchor="middle" class="tx" font-size="14" font-weight="800">${v}</text></g>`).join("")
  +lbl(160,134,"Bật là cộng số đó vào",12)+T(160,168,"Bật 16 và 4 → tạo ra số 20",{s:13,w:800,c:"txa"}));
 if(kind==="pixel"){const H=["0110110","1111111","1111111","0111110","0011100","0001000"];
  return W(H.map((r,ri)=>r.split("").map((v,ci)=>`<rect x="${98+ci*18}" y="${28+ri*18}" width="16" height="16" rx="3" class="${+v?"f-bad":"soft"}"/>`).join("")).join("")
  +lbl(160,166,"Ảnh = lưới ô vuông nhỏ (pixel)",13))}
 if(kind==="pattern") return W(["#e5383b","#2b6cd4","#2b6cd4","#e5383b","#2b6cd4","#2b6cd4","#e5383b"].map((c,i)=>`<circle cx="${52+i*34}" cy="86" r="13" fill="${c}"/>`).join("")
  +R(276,72,30,28,"card",8)+T(291,92,"?",{s:16,w:800})+lbl(160,140,"Tìm quy luật: hình nào tiếp theo?",13));
 if(kind==="bug") return W(["Lấy cốc","Rót nước","Uống","Vắt cam vào cốc"].map((t,i)=>R(70,24+i*38,180,30,"card",8)+T(86,44+i*38,(i+1)+". "+t,{a:"start",s:12,w:700})
   +(i===2?bigX(276,39+i*38):"")).join("")+lbl(160,186,"Có một bước sai chỗ — đó là “bug”!",12));
 return "";
}
function pptPic(kind){
 if(kind==="show") return W(R(40,16,240,140,"card",8)+`<rect x="52" y="28" width="216" height="26" rx="4" class="hl"/>`+T(160,46,"Con mèo của em",{s:14,w:800,c:"txk"})
  +`<circle class="f-scratch" cx="104" cy="106" r="24"/><circle class="eye" cx="96" cy="100" r="5"/><circle class="eye" cx="112" cy="100" r="5"/>`
  +[0,1].map(i=>`<rect x="150" y="${92+i*20}" width="112" height="9" rx="4" class="soft2"/>`).join("")
  +person(300,170,.85,"f-tim")+lbl(150,180,"Slide: một trang chiếu lên màn hình",12));
 if(kind==="gb") return W(R(12,30,140,96,"card",6)+T(82,64,"Mèo",{s:22,w:800})+`<circle class="f-scratch" cx="82" cy="96" r="15"/>`+bigOk(82,150)
  +R(168,30,140,96,"card",6)+[...Array(7)].map((_,i)=>`<rect x="176" y="${38+i*12}" width="124" height="6" rx="2" class="soft2"/>`).join("")+bigX(238,150)
  +T(82,186,"Ít chữ, chữ to",{s:12,w:800,c:"txok"})+T(238,186,"Cả bức tường chữ",{s:12,w:800,c:"txbad"}));
 if(kind==="contrast") return W(`<rect x="12" y="36" width="140" height="92" rx="6" fill="#1f2447"/>`+T(82,86,"Chữ trắng",{s:16,w:800,c:"txw"})+bigOk(82,150)
  +`<rect x="168" y="36" width="140" height="92" rx="6" fill="#1f2447"/>`+`<text x="238" y="90" text-anchor="middle" font-size="16" font-weight="800" fill="#3a3f66">Chữ tối</text>`+bigX(238,150)
  +lbl(160,20,"Nền tối thì chọn chữ sáng",13));
 return pptPic("show");
}

/* ---------- XƯỞNG TRÌNH CHIẾU (SLIDES LAB) ---------- */
const SL_THEMES=[["#ffffff","#26214a"],["#fff3cd","#5a3a00"],["#e3f0ff","#0b3a6b"],["#f3e8ff","#45187a"],["#1f2447","#ffffff"]];
function slStep(){if(S.view!=="lesson"||!S.les||S.step<1)return null;const st=lesById(S.les).steps[S.step-1];return st&&st.slidelab?st:null}
function slState(st){const key=labKey();
  if(!S.slab[key]){const init=(st.slidelab.init||[{}]).map(x=>Object.assign({title:"",body:"",b2:"",layout:"tc",theme:0,img:null},x));
    S.slab[key]={slides:init,cur:0,present:null,seen:{},shows:0}}
  return S.slab[key]}
function slApi(L,ev){const titles=L.slides.map(s=>s.title.trim());
  return {slides:L.slides,count:L.slides.length,cur:L.cur,titles,uniq:new Set(titles.filter(Boolean)).size,
   hasImg:L.slides.some(s=>s.img!=null),anyTheme:L.slides.some(s=>s.theme>0),anyLayout:k=>L.slides.some(s=>s.layout===k),
   shows:L.shows,seenAll:L.slides.length>0&&L.slides.every((_,i)=>L.seen[i]),ev:ev||{}}}
function wpass(key,okText){if(S.simDone[key])return;S.simDone[key]=true;
  const okT=addr(okText||"Đúng rồi!",curKid());
  const m=document.getElementById("simmsg");if(m){m.className="simmsg ok";m.textContent=okT+" Nhấn “Xong bước này” để đi tiếp."}
  const n=document.getElementById("nextbtn");if(n){n.disabled=false;n.classList.add("pop")}
  chime(true)}
function slCheck(ev){const st=slStep();if(!st||S.simDone[labKey()])return;
  try{if(st.slidelab.goal(slApi(slState(st),ev)))wpass(labKey(),st.slidelab.ok)}catch(e){}}
function slPageHTML(s,edit){const th=SL_THEMES[s.theme];
  const img=s.img!=null?`<div class="sl-img">${photoSvg(PHOTOS[s.img][1])}</div>`:"";
  if(edit) return `<div class="sl-page lay-${s.layout}" style="background:${th[0]};color:${th[1]}">
    <input class="sl-title" data-slfield="title" value="${esc(s.title)}" placeholder="Nhấp để gõ tiêu đề" aria-label="Tiêu đề slide">
    ${s.layout==="title"?"":s.layout==="two"
      ?`<div class="sl-cols"><textarea data-slfield="body" placeholder="Cột trái" aria-label="Cột trái">${esc(s.body)}</textarea><textarea data-slfield="b2" placeholder="Cột phải" aria-label="Cột phải">${esc(s.b2)}</textarea></div>`
      :`<textarea class="sl-body" data-slfield="body" placeholder="Nhấp để gõ nội dung" aria-label="Nội dung slide">${esc(s.body)}</textarea>`}${img}</div>`;
  return `<div class="sl-page show lay-${s.layout}" style="background:${th[0]};color:${th[1]}">
    <div class="sl-title">${esc(s.title)||"&nbsp;"}</div>
    ${s.layout==="title"?"":s.layout==="two"?`<div class="sl-cols"><div>${esc(s.body)}</div><div>${esc(s.b2)}</div></div>`:`<div class="sl-body">${esc(s.body)}</div>`}${img}</div>`;
}
function slabHTML(st){const L=slState(st),cur=L.slides[L.cur];
  if(L.present!=null){const s=L.slides[L.present];
    return `<div class="slab present"><div class="sl-stage">${slPageHTML(s,false)}</div>
     <div class="sl-pbar"><button class="btn small" data-slact="pprev" ${L.present===0?"disabled":""}>← Trước</button>
      <span>Slide ${L.present+1} / ${L.slides.length}</span>
      <button class="btn small" data-slact="pnext" ${L.present>=L.slides.length-1?"disabled":""}>Sau →</button>
      <button class="btn ghost small" data-slact="pexit">Thoát (Esc)</button></div></div>`}
  return `<div class="slab"><div class="sl-side">${L.slides.map((s,i)=>{const th=SL_THEMES[s.theme];
     return `<button class="sl-th${i===L.cur?" on":""}" data-slsel="${i}" style="background:${th[0]};color:${th[1]}"><b>${esc(s.title)||"(chưa có tiêu đề)"}</b><span>Slide ${i+1}</span></button>`}).join("")}
    <div class="sl-sbtns"><button class="btn ghost small" data-slact="add">+ Slide</button><button class="btn ghost small" data-slact="del" ${L.slides.length<2?"disabled":""}>Xóa</button></div></div>
   <div class="sl-main"><div class="sl-tools">
     <span class="sl-lb">Bố cục</span>${[["title","Tiêu đề"],["tc","Tiêu đề + nội dung"],["two","Hai cột"]].map(x=>`<button type="button" class="wlb t${cur.layout===x[0]?" on":""}" data-sllay="${x[0]}">${x[1]}</button>`).join("")}
     <span class="sl-lb">Nền</span><span class="wl-cols">${SL_THEMES.map((t,i)=>`<button type="button" class="wlc${cur.theme===i?" on":""}" data-sltheme="${i}" style="background:${t[0]};border:2px solid ${t[1]}" aria-label="Màu nền ${i+1}"></button>`).join("")}</span>
     <span class="sl-lb">Hình</span>${PHOTOS.map((p,i)=>`<button type="button" class="sl-im${cur.img===i?" on":""}" data-slimg="${i}" title="${esc(p[0])}">${photoSvg(p[1])}</button>`).join("")}<button type="button" class="wlb t" data-slimg="-1">Bỏ hình</button>
     <span class="wl-gap"></span><button type="button" class="btn small run" data-slact="present">▶ Trình chiếu</button></div>
    ${slPageHTML(cur,true)}</div></div>`}
document.addEventListener("click",e=>{
  const st=slStep(); if(!st) return;
  const sel=e.target.closest("[data-slsel]"),act=e.target.closest("[data-slact]"),lay=e.target.closest("[data-sllay]"),th=e.target.closest("[data-sltheme]"),im=e.target.closest("[data-slimg]");
  if(!sel&&!act&&!lay&&!th&&!im) return;
  const L=slState(st),cur=L.slides[L.cur];
  if(sel){L.cur=+sel.dataset.slsel}
  else if(lay){cur.layout=lay.dataset.sllay;slCheck({type:"layout"})}
  else if(th){cur.theme=+th.dataset.sltheme;slCheck({type:"theme"})}
  else if(im){cur.img=+im.dataset.slimg<0?null:+im.dataset.slimg;slCheck({type:"img"})}
  else if(act){const a=act.dataset.slact;
    if(a==="add"){L.slides.push({title:"",body:"",b2:"",layout:"tc",theme:cur.theme,img:null});L.cur=L.slides.length-1;slCheck({type:"add"})}
    if(a==="del"&&L.slides.length>1){L.slides.splice(L.cur,1);L.cur=Math.max(0,L.cur-1)}
    if(a==="present"){L.present=0;L.seen[0]=true;L.shows++;slCheck({type:"present"})}
    if(a==="pnext"&&L.present<L.slides.length-1){L.present++;L.seen[L.present]=true;slCheck({type:"pnav"})}
    if(a==="pprev"&&L.present>0){L.present--;L.seen[L.present]=true;slCheck({type:"pnav"})}
    if(a==="pexit"){L.present=null;slCheck({type:"pexit"})}}
  render();
});
document.addEventListener("input",e=>{
  const st=slStep(); if(!st||e.target.dataset.slfield===undefined) return;
  const L=slState(st);
  L.slides[L.cur][e.target.dataset.slfield]=e.target.value;
  if(e.target.dataset.slfield==="title"){const tb=document.querySelector(`.sl-th[data-slsel="${L.cur}"] b`);if(tb)tb.textContent=e.target.value||"(chưa có tiêu đề)"}
  slCheck({type:"type"});
});
document.addEventListener("keydown",e=>{
  const st=slStep(); if(!st) return;
  const L=slState(st); if(L.present==null) return;
  if(e.key==="Escape"){e.preventDefault();L.present=null;render()}
  else if(e.key==="ArrowRight"&&L.present<L.slides.length-1){e.preventDefault();L.present++;L.seen[L.present]=true;slCheck({type:"pnav"});render()}
  else if(e.key==="ArrowLeft"&&L.present>0){e.preventDefault();L.present--;render()}
});

/* ---------- THỬ THÁCH TƯ DUY (xếp thứ tự · nhị phân · pixel) ---------- */
const PZ_BITS=[16,8,4,2,1];
function pzStep(){if(S.view!=="lesson"||!S.les||S.step<1)return null;const st=lesById(S.les).steps[S.step-1];return st&&st.puzzle?st:null}
function pzState(st){const key=labKey();
  if(!S.puz[key]){const c=st.puzzle;
    if(c.kind==="order"){let ord;do{ord=shuffle(c.items.map((_,i)=>i))}while(ord.every((x,i)=>x===i));S.puz[key]={ord}}
    else if(c.kind==="bits")S.puz[key]={on:[0,0,0,0,0],round:0};
    else S.puz[key]={g:c.target.map(r=>r.split("").map(()=>0))}}
  return S.puz[key]}
const bulbSvg=`<svg viewBox="0 0 40 52" aria-hidden="true"><path class="bgl" d="M20 3a14 14 0 0 1 9 24c-2 2-3 4-3 7h-12c0-3-1-5-3-7A14 14 0 0 1 20 3z" stroke-width="2"/><rect x="13" y="37" width="14" height="6" rx="2" class="ink"/><rect x="16" y="45" width="8" height="4" rx="2" class="ink"/></svg>`;
function pzHTML(st){const c=st.puzzle,P=pzState(st),done=!!S.simDone[labKey()];
 if(c.kind==="order") return `<div class="pz pz-order${done?" done":""}">${P.ord.map((it,pos)=>`<div class="pz-card"><span class="pz-n">${pos+1}</span><b>${esc(c.items[it])}</b>
   <span class="pz-ud"><button type="button" data-pzmove="${pos},-1" ${pos===0||done?"disabled":""} aria-label="Chuyển lên">▲</button><button type="button" data-pzmove="${pos},1" ${pos===P.ord.length-1||done?"disabled":""} aria-label="Chuyển xuống">▼</button></span></div>`).join("")}
  <button type="button" class="btn small run" data-pzact="check" ${done?"disabled":""}>✓ Kiểm tra</button></div>`;
 if(c.kind==="bits"){const target=c.rounds[P.round],sum=P.on.reduce((a,b,i)=>a+(b?PZ_BITS[i]:0),0);
  return `<div class="pz pz-bits${done?" done":""}"><p class="pz-goal">${done?"Xong cả "+c.rounds.length+" vòng! ✓":`Vòng ${P.round+1}/${c.rounds.length} · Tạo số <b>${target}</b>${c.labels?` <span class="pz-let">(chữ ${c.labels[P.round]})</span>`:""}`}</p>
   <div class="pz-bulbs">${PZ_BITS.map((v,i)=>`<button type="button" class="pz-bulb${P.on[i]?" on":""}" data-pzbit="${i}" ${done?"disabled":""} aria-label="Bóng đèn ${v}">${bulbSvg}<b>${v}</b></button>`).join("")}</div>
   <p class="pz-sum">Tổng đang bật: <b>${sum}</b></p></div>`}
 const clue=r=>{const runs=r.match(/1+/g);return runs?runs.map(x=>x.length).join(" · "):"0"};
 return `<div class="pz pz-pix${done?" done":""}"><div class="pz-grid">${c.target.map((row,r)=>`<div class="pz-row"><span class="pz-clue">${clue(row)}</span>${row.split("").map((_,ci)=>`<button type="button" class="pz-cell${P.g[r][ci]?" on":""}" data-pzcell="${r},${ci}" ${done?"disabled":""} aria-label="Hàng ${r+1} ô ${ci+1}"></button>`).join("")}</div>`).join("")}</div>
  <button type="button" class="btn ghost small" data-pzact="clear" ${done?"disabled":""}>Xóa hết</button></div>`;
}
document.addEventListener("click",e=>{
  const st=pzStep(); if(!st) return;
  const key=labKey(); if(S.simDone[key]) return;
  const c=st.puzzle,P=pzState(st);
  const mv=e.target.closest("[data-pzmove]"),bit=e.target.closest("[data-pzbit]"),cell=e.target.closest("[data-pzcell]"),act=e.target.closest("[data-pzact]");
  if(!mv&&!bit&&!cell&&!act) return;
  if(mv){const [pos,d]=mv.dataset.pzmove.split(",").map(Number),t=pos+d;
    if(t>=0&&t<P.ord.length){[P.ord[pos],P.ord[t]]=[P.ord[t],P.ord[pos]];render()}return}
  if(act&&act.dataset.pzact==="check"){
    if(P.ord.every((x,i)=>x===i)){wpass(key,c.ok);render();return}
    chime(false);let i=0;while(P.ord[i]===i)i++;
    const box=document.querySelector(".pz");if(box){box.classList.remove("shake");void box.offsetWidth;box.classList.add("shake")}
    const m=document.getElementById("simmsg");if(m){m.className="simmsg warn";m.textContent=addr(`Gợi ý: thẻ ở vị trí ${i+1} chưa đúng chỗ. ${c.hint||""}`,curKid())}
    return}
  if(act&&act.dataset.pzact==="clear"){P.g=P.g.map(r=>r.map(()=>0));render();return}
  if(bit){const i=+bit.dataset.pzbit;P.on[i]=P.on[i]?0:1;
    const sum=P.on.reduce((a,b,j)=>a+(b?PZ_BITS[j]:0),0);
    if(sum===c.rounds[P.round]){
      if(P.round>=c.rounds.length-1){wpass(key,c.ok);render();return}
      P.round++;P.on=[0,0,0,0,0];chime(true)}
    render();return}
  if(cell){const [r,ci]=cell.dataset.pzcell.split(",").map(Number);P.g[r][ci]=P.g[r][ci]?0:1;
    if(c.target.every((row,ri)=>row.split("").every((v,cj)=>+v===P.g[ri][cj])))wpass(key,c.ok);
    render();return}
});

/* ---------- BÀI HỌC MỚI ---------- */
const SLD=(title,body,x)=>Object.assign({title,body:body||""},x||{});
LESSONS.push(
/* ===== POWERPOINT ===== */
{id:"ppt1",subj:"ppt",lvl:"choi",title:"Slide đầu tiên của em",min:4,
 intro:{young:"PowerPoint giống một xấp tranh kể chuyện: mỗi tờ là một slide chiếu lên màn hình thật to!",
  old:"PowerPoint là phần mềm trình chiếu: bài gồm nhiều slide, mỗi slide một ý, chiếu lần lượt khi thuyết trình."},
 steps:[
  {v:pptPic("show"),t:"Bài trình chiếu gồm nhiều <b>slide</b>. Mỗi slide có tiêu đề và nội dung, chiếu lên màn hình cho cả lớp xem."},
  {v:pptPic("show"),t:"Nhấp vào ô <b>tiêu đề</b> trong xưởng bên dưới và gõ <b>Con mèo của em</b> (hoặc chủ đề em thích).",
   slidelab:{goal:a=>a.titles[a.cur].length>=3,hint:"Nhấp vào dòng chữ to ở trên slide rồi gõ.",ok:"Slide có tiêu đề rồi!"}},
  {v:pptPic("show"),t:"Gõ 1–2 dòng vào ô <b>nội dung</b> bên dưới tiêu đề.",
   slidelab:{init:[SLD("Con mèo của em","")],goal:a=>a.slides[a.cur].body.trim().length>=5,
    hint:"Nhấp vào vùng trống dưới tiêu đề rồi gõ vài chữ.",ok:"Slide đầu tiên hoàn chỉnh!"}}],
 check:{q:"Một trang trong bài trình chiếu gọi là gì?",o:["Slide","Thư mục","Công thức"],a:0},
 links:[{t:"Trợ giúp PowerPoint (Microsoft)",u:"https://support.microsoft.com/vi-vn/powerpoint"}]},
{id:"ppt2",subj:"ppt",lvl:"choi",title:"Thêm slide và chọn bố cục",min:4,
 intro:{young:"Một tờ tranh thì chưa thành câu chuyện. Mình thêm slide và chọn kiểu sắp xếp cho từng trang nhé!",
  old:"Mỗi ý lớn một slide. Bố cục (layout) quyết định slide có những ô gì: chỉ tiêu đề, tiêu đề + nội dung, hay hai cột."},
 steps:[
  {v:pptPic("show"),t:"Nhấn nút <b>+ Slide</b> để thêm trang thứ hai.",
   slidelab:{init:[SLD("Con mèo của em","Mèo tên là Mun, 2 tuổi")],goal:a=>a.count>=2,
    hint:"Nút + Slide nằm dưới danh sách slide bên trái.",ok:"Đã có 2 slide!"}},
  {v:pptPic("show"),t:"Chọn bố cục <b>Hai cột</b> cho slide, rồi gõ vào cả hai cột (ví dụ: cột trái “Thích”, cột phải “Không thích”).",
   slidelab:{init:[SLD("Mèo thích gì?","")],goal:a=>a.slides.some(s=>s.layout==="two"&&s.body.trim()&&s.b2.trim()),
    hint:"Nhấn nút Hai cột trên thanh công cụ, rồi gõ vào cả hai ô.",ok:"Bố cục hai cột dùng được rồi!"}},
  {v:pptPic("gb"),t:"Khi nào nên dùng bố cục <b>Hai cột</b>?",
   choice:{q:"Khi nào nên dùng bố cục Hai cột?",opts:["Khi muốn so sánh hai thứ cạnh nhau","Khi slide chỉ có một câu chào"],a:0,
    why:"Đúng! Hai cột hợp để so sánh: thích/không thích, trước/sau, đúng/sai.",no:"Một câu chào chỉ cần bố cục Tiêu đề thôi."}}],
 check:{q:"Mỗi slide nên chứa bao nhiêu ý lớn?",o:["Một ý lớn","Càng nhiều càng tốt"],a:0}},
{id:"ppt3",subj:"ppt",lvl:"cay",title:"Màu nền và bộ màu",min:4,
 intro:{young:"Slide trắng tinh hơi buồn. Mình khoác áo màu cho cả bài nào!",
  old:"Màu nền tạo không khí cho bài. Quan trọng nhất: chữ phải tương phản với nền để dễ đọc."},
 steps:[
  {v:pptPic("contrast"),t:"Chọn một <b>màu nền</b> em thích cho slide (ô Nền trên thanh công cụ).",
   slidelab:{init:[SLD("Con mèo của em","Mèo tên là Mun")],goal:a=>a.ev.type==="theme"&&a.slides[a.cur].theme>0,
    hint:"Nhấn một ô màu cạnh chữ Nền.",ok:"Slide có màu áo mới!"}},
  {v:pptPic("contrast"),t:"Nền màu tối thì chữ nên màu gì?",
   choice:{q:"Nền màu tối thì chữ nên màu gì cho dễ đọc?",opts:["Chữ sáng (trắng, vàng nhạt)","Chữ tối cho hợp tông"],a:0,
    why:"Chuẩn! Chữ và nền phải tương phản: nền tối – chữ sáng, nền sáng – chữ tối.",no:"Chữ tối trên nền tối thì ngồi cuối lớp không đọc nổi đâu."}}],
 check:{q:"Vì sao chữ phải tương phản với nền?",o:["Để người xem đọc được từ xa","Để file nhẹ hơn"],a:0}},
{id:"ppt4",subj:"ppt",lvl:"cay",title:"Chèn hình vào slide",min:3,
 intro:{young:"Một bức hình đáng giá cả ngàn chữ! Mình gắn hình vào slide nhé.",
  old:"Hình minh họa giúp slide sinh động và dễ nhớ hơn nhiều dòng chữ."},
 steps:[
  {v:pptPic("show"),t:"Nhấn một <b>hình</b> trên thanh công cụ để chèn vào slide.",
   slidelab:{init:[SLD("Chuyến đi biển","Cả nhà đi biển mùa hè")],goal:a=>a.hasImg,
    hint:"Các ô hình nhỏ nằm cạnh chữ Hình trên thanh công cụ.",ok:"Slide có hình rồi, sinh động hẳn!"}},
  {v:pptPic("gb"),t:"Slide kể về chuyến đi biển thì chèn hình nào hợp nhất?",
   choice:{q:"Slide kể về chuyến đi biển thì chèn hình nào hợp nhất?",opts:["Hình cả nhà đi biển","Hình nào đẹp là được, không cần liên quan"],a:0,
    why:"Đúng! Hình phải phục vụ nội dung, không phải để trang trí bừa.",no:"Hình không liên quan làm người xem rối, chọn hình đúng chủ đề nhé."}}],
 check:{q:"Chèn hình vào slide để làm gì?",o:["Minh họa cho nội dung, dễ nhớ hơn","Cho file nặng hơn"],a:0}},
{id:"ppt5",subj:"ppt",lvl:"cay",title:"Trình chiếu bài của em",min:4,
 intro:{young:"Giờ phút quan trọng nhất: bấm nút và cả bài hiện lên như ở rạp!",
  old:"Chế độ trình chiếu phóng to từng slide. Dùng phím mũi tên để chuyển, Esc để thoát."},
 steps:[
  {v:pptPic("show"),t:"Nhấn nút <b>▶ Trình chiếu</b>.",
   slidelab:{init:[SLD("Con mèo của em","Mèo tên là Mun",{img:0}),SLD("Mèo thích gì?","Cá rán, ngủ nướng"),SLD("Cảm ơn!","",{layout:"title",theme:3})],
    goal:a=>a.ev.type==="present",hint:"Nút ▶ Trình chiếu màu xanh ở góc phải thanh công cụ.",ok:"Bài của em đang được trình chiếu!"}},
  {v:pptPic("show"),t:"Trong trình chiếu, nhấn <b>Sau →</b> (hoặc phím mũi tên) xem lần lượt <b>hết cả 3 slide</b>.",
   slidelab:{init:[SLD("Con mèo của em","Mèo tên là Mun",{img:0}),SLD("Mèo thích gì?","Cá rán, ngủ nướng"),SLD("Cảm ơn!","",{layout:"title",theme:3})],
    goal:a=>a.seenAll,hint:"Nhấn ▶ Trình chiếu trước, rồi nhấn Sau → cho tới slide cuối.",ok:"Em đã chiếu trọn bài từ đầu đến cuối!"}}],
 check:{q:"Phím nào thoát chế độ trình chiếu?",o:["Esc","Enter","Tab"],a:0}},
{id:"ppt6",subj:"ppt",lvl:"rung",title:"Bí quyết slide đẹp",min:4,
 intro:{young:"Slide đẹp không phải slide nhiều chữ nhất, mà là slide ai nhìn cũng hiểu ngay!",
  old:"Ba nguyên tắc vàng: ít chữ, chữ to, mỗi slide một ý. Slide là bảng tóm tắt, không phải bài văn."},
 steps:[
  {v:pptPic("gb"),t:"Nhìn hai slide mẫu: slide nào dễ đọc hơn khi chiếu lên màn hình?",
   choice:{q:"Slide nào dễ đọc hơn khi chiếu lên màn hình lớn?",opts:["Slide ít chữ, chữ to","Slide chép kín chữ như trang vở"],a:0,
    why:"Đúng! Slide chỉ ghi ý chính; phần còn lại em nói bằng miệng.",no:"Slide kín chữ thì người xem mải đọc, không nghe em nói nữa."}},
  {v:pptPic("gb"),t:"Khi thuyết trình, phần giải thích chi tiết nằm ở đâu?",
   choice:{q:"Phần giải thích chi tiết nên nằm ở đâu?",opts:["Ở lời nói của em khi thuyết trình","Chép hết lên slide"],a:0,
    why:"Chính xác! Slide là điểm tựa, em mới là người kể chuyện.",no:"Chép hết lên slide thì em chỉ còn đứng đọc, rất chán."}},
  {v:pptPic("contrast"),t:"Chọn cỡ chữ cho slide thế nào?",
   choice:{q:"Cỡ chữ trên slide nên thế nào?",opts:["To, bạn ngồi cuối lớp vẫn đọc được","Nhỏ để nhét được nhiều chữ"],a:0,
    why:"Đúng! Luôn nghĩ đến người ngồi xa nhất.",no:"Chữ nhỏ thì nửa lớp phía sau chịu thua."}}],
 check:{q:"Ba bí quyết slide đẹp là gì?",o:["Ít chữ, chữ to, mỗi slide một ý","Nhiều chữ, nhiều màu, nhiều hiệu ứng"],a:0}},
{id:"ppt7",subj:"ppt",lvl:"rung",title:"Dự án: con vật em thích",min:5,
 intro:{young:"Làm hẳn một bài trình chiếu về con vật em mê nhất, rồi chiếu cho cả nhà xem!",
  old:"Dự án tổng hợp: 3 slide có tiêu đề riêng, trang trí màu và hình, trình chiếu trọn bài."},
 steps:[
  {v:pptPic("show"),t:"Làm bài <b>3 slide</b>, mỗi slide một tiêu đề khác nhau: tên con vật → nó ăn gì → vì sao em thích.",
   slidelab:{goal:a=>a.count>=3&&a.uniq>=3,hint:"Nhấn + Slide để thêm trang, nhớ gõ tiêu đề khác nhau cho từng trang.",ok:"Bộ khung 3 slide đã xong!"},
   tip:"Gõ tiêu đề xong hãy thêm slide mới, kẻo quên."},
  {v:pptPic("show"),t:"Trang trí: chọn <b>màu nền</b> và chèn ít nhất <b>một hình</b>.",
   slidelab:{init:[SLD("Chú chó Bông","Giống chó ta, 3 tuổi"),SLD("Bông ăn gì?","Cơm trộn thịt, xương gặm"),SLD("Vì sao em thích?","Bông canh nhà và hay làm nũng")],
    goal:a=>a.hasImg&&a.anyTheme,hint:"Chọn một ô màu ở mục Nền và một hình ở mục Hình.",ok:"Bài trình chiếu lung linh rồi!"}},
  {v:pptPic("show"),t:"<b>Trình chiếu</b> trọn bài từ slide đầu đến slide cuối!",
   slidelab:{init:[SLD("Chú chó Bông","Giống chó ta, 3 tuổi",{img:0,theme:2}),SLD("Bông ăn gì?","Cơm trộn thịt, xương gặm",{theme:2}),SLD("Cảm ơn cả nhà!","",{layout:"title",theme:2})],
    goal:a=>a.seenAll,hint:"Nhấn ▶ Trình chiếu rồi bấm Sau → tới hết.",ok:"Tràng pháo tay cho bài trình chiếu đầu tiên của em!"}}],
 check:{q:"Trước khi trình chiếu cho cả nhà, em nên làm gì?",o:["Chiếu thử và tập nói trước một lần","Không cần chuẩn bị gì"],a:0},
 links:[{t:"Trợ giúp PowerPoint (Microsoft)",u:"https://support.microsoft.com/vi-vn/powerpoint"}]},

/* ===== AI & AN TOÀN SỐ ===== */
{id:"ai1",subj:"ai",lvl:"choi",title:"AI là gì?",min:4,
 intro:{young:"Em từng hỏi một trợ lý ảo và được trả lời chưa? Đó là AI — máy tính biết học và trò chuyện!",
  old:"AI (trí tuệ nhân tạo) là chương trình máy tính học từ rất nhiều dữ liệu để trả lời, dịch, vẽ, gợi ý như con người."},
 steps:[
  {v:aiPic("bot"),t:"AI học từ hàng núi sách vở và bài viết, nên trò chuyện, giải thích, gợi ý được như người."},
  {v:aiPic("bot"),t:"Việc nào AI giúp em được?",
   choice:{q:"Việc nào AI giúp em tốt?",opts:["Giải thích bài khó, gợi ý ý tưởng","Ăn cơm và đi ngủ giúp em"],a:0,
    why:"Đúng! AI giỏi giải thích, gợi ý, dịch, tóm tắt.",no:"Có những việc chỉ em làm được thôi!"}},
  {v:aiPic("wrong"),t:"AI có luôn đúng không?",
   choice:{q:"AI có biết tất cả và luôn đúng không?",opts:["Không — AI có thể nhầm, có khi còn bịa","Có, máy tính thì luôn đúng"],a:0,
    why:"Chính xác! AI đôi khi trả lời sai mà giọng vẫn rất tự tin.",no:"AI học từ dữ liệu của con người, mà con người thì cũng hay nhầm."}}],
 check:{q:"AI là gì?",o:["Chương trình máy tính biết học và trả lời","Một con robot ngoài vũ trụ","Một trò chơi"],a:0}},
{id:"ai2",subj:"ai",lvl:"choi",title:"Hỏi AI thế nào cho rõ",min:4,
 intro:{young:"Hỏi mơ hồ thì AI trả lời lung tung. Hỏi rõ ràng là có ngay câu trả lời xịn!",
  old:"Câu hỏi tốt nói rõ: muốn gì, cho ai, bao nhiêu, kiểu gì. Càng cụ thể, câu trả lời càng trúng ý."},
 steps:[
  {v:aiPic("bot"),t:"Bí quyết: nói rõ em muốn <b>gì</b>, <b>cho ai</b>, <b>bao nhiêu</b>. Ví dụ: “Gợi ý 3 trò chơi sinh nhật cho bé 7 tuổi, chơi trong nhà”."},
  {v:aiPic("bot"),t:"Câu hỏi nào rõ ràng hơn?",
   choice:{q:"Câu hỏi nào rõ ràng hơn?",opts:["“Gợi ý 3 trò chơi sinh nhật cho bé 7 tuổi, chơi trong nhà”","“Trò chơi?”"],a:0,
    why:"Đúng! Câu hỏi nêu rõ số lượng, độ tuổi, địa điểm.",no:"“Trò chơi?” thì AI chẳng biết em muốn gì."}},
  {v:aiPic("bot"),t:"AI trả lời chưa đúng ý thì sao?",
   choice:{q:"AI trả lời chưa đúng ý em. Em làm gì?",opts:["Hỏi lại và nói rõ hơn điều mình muốn","Bỏ cuộc, tắt máy"],a:0,
    why:"Chuẩn! Trò chuyện với AI là hỏi đi hỏi lại cho tới khi rõ.",no:"Chỉ cần nói rõ hơn là AI hiểu ngay, đừng vội bỏ cuộc."}}],
 check:{q:"Câu hỏi tốt cần nói rõ điều gì?",o:["Muốn gì, cho ai, bao nhiêu","Càng ngắn càng tốt"],a:0}},
{id:"ai5",subj:"ai",lvl:"choi",title:"Giữ bí mật với chatbot",min:4,
 intro:{young:"Chatbot nói chuyện dễ thương thật, nhưng vẫn là “người lạ trên mạng” đấy nhé!",
  old:"Không chia sẻ thông tin cá nhân (địa chỉ, trường, số điện thoại, mật khẩu) với AI hay chatbot — như với mọi người lạ trên mạng."},
 steps:[
  {v:safety("home"),t:"Chatbot cũng như người lạ: chuyện riêng của gia đình và thông tin cá nhân thì giữ kín."},
  {v:safety("home"),t:"Chatbot hỏi địa chỉ nhà để “gửi quà”. Em làm gì?",
   choice:{q:"Chatbot hỏi tên trường, địa chỉ nhà để “tặng quà”. Em làm gì?",opts:["Không đưa, kể cho bố mẹ biết","Đưa ngay để nhận quà"],a:0,
    why:"Đúng! Quà từ người lạ trên mạng hầu hết là bẫy.",no:"Không có món quà nào đổi lấy địa chỉ nhà em cả."}},
  {v:safety("lock"),t:"Những gì không kể cho AI?",
   choice:{q:"Thông tin nào KHÔNG kể cho AI/chatbot?",opts:["Địa chỉ, trường, số điện thoại, mật khẩu","Món ăn em thích"],a:0,
    why:"Chính xác! Thông tin định danh là bí mật của em và gia đình.",no:"Món ăn yêu thích thì vô hại; địa chỉ và mật khẩu mới là bí mật."}}],
 check:{q:"Chatbot nên được coi như ai?",o:["Người lạ trên mạng","Người thân trong nhà"],a:0},
 links:[{t:"Be Internet Awesome (Google)",u:"https://beinternetawesome.withgoogle.com"}]},
{id:"ai3",subj:"ai",lvl:"cay",title:"AI cũng sai — luôn kiểm chứng",min:4,
 intro:{young:"AI thỉnh thoảng “bịa chuyện” mà mặt vẫn tỉnh bơ. Thám tử nhí phải kiểm tra lại!",
  old:"AI có thể tạo ra thông tin sai nghe rất thuyết phục (gọi là “ảo giác”). Thông tin quan trọng luôn phải kiểm chứng."},
 steps:[
  {v:aiPic("wrong"),t:"AI trả lời trôi chảy nhưng có lúc sai hẳn — kiểu “một tuần có 8 ngày”. Nghe xuôi tai không có nghĩa là đúng."},
  {v:aiPic("check"),t:"AI nói một năm lịch sử nghe lạ lạ. Em làm gì?",
   choice:{q:"AI bảo “Vua Quang Trung sinh năm 1920”. Em làm gì?",opts:["Thấy nghi nghi — kiểm tra lại sách hoặc 2–3 trang uy tín","Chép ngay vào bài cho nhanh"],a:0,
    why:"Đúng! Năm 1920 sai hẳn. Luôn đối chiếu sách giáo khoa, trang uy tín.",no:"Chép ngay là dính bẫy “AI bịa” — kiểm tra trước đã."}},
  {v:aiPic("check"),t:"Thông tin quan trọng từ AI thì sao?",
   choice:{q:"Thông tin quan trọng (sức khỏe, bài thi) lấy từ AI nên được…",opts:["Kiểm chứng với người lớn và nguồn đáng tin","Tin luôn vì AI thông minh"],a:0,
    why:"Chuẩn! Chuyện quan trọng luôn hỏi thêm người lớn, bác sĩ, thầy cô.",no:"AI chỉ là một nguồn tham khảo, không thay được người có chuyên môn."}}],
 check:{q:"“Ảo giác” của AI nghĩa là gì?",o:["AI bịa ra thông tin sai nghe rất thật","AI nhìn thấy ma","Màn hình bị nhòe"],a:0}},
{id:"ai4",subj:"ai",lvl:"cay",title:"Dùng AI làm bài đúng cách",min:4,
 intro:{young:"AI là bạn cùng học siêu giỏi — nhưng bài của em thì em phải tự làm mới giỏi lên được!",
  old:"AI dùng đúng là trợ thủ: gợi ý dàn ý, giải thích chỗ khó. Chép nguyên bài AI viết là gian lận và không học được gì."},
 steps:[
  {v:aiPic("copy"),t:"Hai cách dùng AI: nhờ gợi ý rồi tự viết ✓ — hay bảo AI viết hộ rồi chép nguyên ✗."},
  {v:aiPic("copy"),t:"Cô giao bài văn tả con mèo. Cách dùng AI nào đúng?",
   choice:{q:"Cô giao bài văn tả con mèo. Cách dùng AI nào đúng?",opts:["Nhờ AI gợi ý dàn ý, rồi tự viết bằng lời của em","Bảo AI viết cả bài rồi chép nguyên nộp cô"],a:0,
    why:"Đúng! Ý tưởng có thể nhờ gợi ý, nhưng câu chữ phải là của em.",no:"Chép nguyên là gian lận, cô đọc là biết ngay vì không giống giọng văn của em."}},
  {v:aiPic("copy"),t:"Vì sao không chép nguyên bài AI viết?",
   choice:{q:"Vì sao không nên chép nguyên bài của AI?",opts:["Vì không trung thực và em chẳng học được gì","Vì AI viết xấu hơn em"],a:0,
    why:"Chính xác! Bài tập là để em luyện não, nhờ AI làm hộ thì não nghỉ chơi.",no:"AI viết không tệ đâu — vấn đề là trung thực và việc học của em."}}],
 check:{q:"Dùng AI khi học thế nào là đúng?",o:["Nhờ gợi ý, giải thích — rồi tự làm","Để AI làm hết cho nhanh"],a:0}},
{id:"ai6",subj:"ai",lvl:"rung",title:"Ảnh giả, tin giả",min:5,
 intro:{young:"Bây giờ máy tính vẽ được ảnh y như thật. Mắt thám tử của em phải tinh hơn nữa!",
  old:"AI tạo được ảnh và video như thật. Dấu hiệu nhận biết: chi tiết lạ (tay, chữ, bóng đổ), nguồn không rõ. Quy tắc: kiểm tra chéo 2–3 nguồn uy tín."},
 steps:[
  {v:aiPic("fake"),t:"Ảnh AI vẽ thường lộ chi tiết lạ: bàn tay thừa ngón, chữ méo mó, bóng đổ sai hướng."},
  {v:aiPic("fake"),t:"Dấu hiệu nào cho thấy ảnh do AI tạo?",
   choice:{q:"Dấu hiệu nào hay gặp ở ảnh do AI tạo?",opts:["Tay 6 ngón, chữ méo, bóng đổ kỳ lạ","Ảnh có nhiều màu sắc"],a:0,
    why:"Đúng! Soi kỹ bàn tay, chữ viết, bóng đổ là lộ ngay.",no:"Màu sắc thì ảnh nào cũng có — hãy soi chi tiết lạ."}},
  {v:aiPic("check"),t:"Tin giật gân lan truyền trên mạng. Em làm gì trước khi tin?",
   choice:{q:"Tin “Cá mập bơi giữa phố sau mưa” lan khắp mạng. Em làm gì?",opts:["Kiểm tra xem 2–3 báo uy tín có đăng không","Chia sẻ ngay cho nóng"],a:0,
    why:"Chuẩn! Tin thật thì báo lớn sẽ đăng. Không thấy đâu đăng thì gần như chắc là tin giả.",no:"Chia sẻ tin giả là tiếp tay cho nó lan xa hơn."}},
  {v:aiPic("check"),t:"Video người nổi tiếng nói điều kỳ lạ thì sao?",
   choice:{q:"Video một người nổi tiếng nói điều rất kỳ lạ. Em nghĩ sao?",opts:["Có thể là video ghép (deepfake) — kiểm chứng nguồn trước","Video có hình có tiếng thì chắc chắn thật"],a:0,
    why:"Đúng! Giờ cả khuôn mặt lẫn giọng nói đều làm giả được.",no:"“Trăm nghe không bằng một thấy” giờ không còn đúng — video cũng giả được."}}],
 check:{q:"Quy tắc vàng trước khi tin một tin giật gân?",o:["Kiểm tra chéo 2–3 nguồn uy tín","Xem số lượt chia sẻ"],a:0},
 links:[{t:"Be Internet Awesome (Google)",u:"https://beinternetawesome.withgoogle.com"}]},

/* ===== TƯ DUY MÁY TÍNH ===== */
{id:"ct1",subj:"ct",lvl:"mam",title:"Thuật toán là gì?",min:4,
 intro:{young:"Đánh răng, pha mì, gấp máy bay giấy… việc gì cũng có các bước. Xếp đúng thứ tự là xong việc — đó là thuật toán!",
  old:"Thuật toán là dãy các bước rõ ràng, theo đúng thứ tự, để hoàn thành một việc. Máy tính chạy mọi thứ bằng thuật toán."},
 steps:[
  {v:ctPic("algo"),t:"Thuật toán = các bước làm việc <b>theo đúng thứ tự</b>, như công thức nấu ăn."},
  {v:ctPic("algo"),t:"Xếp các bước <b>đánh răng</b> đúng thứ tự.",
   puzzle:{kind:"order",items:["Lấy bàn chải và kem đánh răng","Bóp kem lên bàn chải","Chải răng thật kỹ","Súc miệng với nước","Rửa bàn chải, cất đi"],
    hint:"Nghĩ xem buổi sáng em làm việc gì trước.",ok:"Thuật toán đánh răng chạy ngon lành!"}},
  {v:ctPic("algo"),t:"Giờ đến <b>pha mì tôm</b> — xếp cho đúng nhé.",
   puzzle:{kind:"order",items:["Đun sôi nước","Cho mì và gia vị vào bát","Đổ nước sôi vào bát","Đậy nắp, chờ 3 phút","Mở nắp và thưởng thức"],
    hint:"Chưa có nước sôi thì chưa đổ được vào bát.",ok:"Bát mì hoàn hảo nhờ đúng thứ tự!"}}],
 check:{q:"Thuật toán là gì?",o:["Các bước rõ ràng theo đúng thứ tự","Một loại máy tính","Một trò chơi"],a:0}},
{id:"ct2",subj:"ct",lvl:"mam",title:"Lệnh phải thật rõ",min:4,
 intro:{young:"Chơi trò “robot bánh mì” nhé: em ra lệnh, robot làm đúng y lời — kể cả khi lệnh ngớ ngẩn!",
  old:"Máy tính không tự hiểu ngầm. Lệnh thiếu hay mơ hồ là máy làm sai ngay — vì vậy lập trình phải cực kỳ rõ ràng."},
 steps:[
  {v:ctPic("robot"),t:"Robot chỉ làm <b>đúng y</b> lời em nói — không tự đoán, không tự hiểu ngầm như người."},
  {v:ctPic("robot"),t:"Lệnh “phết bơ lên bánh” — robot phết luôn cả hộp bơ chưa mở! Vì sao?",
   choice:{q:"Robot phết cả hộp bơ chưa mở lên bánh. Vì sao?",opts:["Lệnh chưa rõ: phải bảo mở hộp, lấy dao, phết một lớp mỏng","Robot bị hỏng"],a:0,
    why:"Đúng! Robot không sai — lệnh của mình thiếu bước.",no:"Robot làm đúng y lệnh đấy chứ — tại lệnh thiếu bước thôi."}},
  {v:ctPic("robot"),t:"Lệnh nào robot hiểu được?",
   choice:{q:"Lệnh nào rõ ràng với robot?",opts:["“Tiến 3 bước, rẽ trái, nhặt quả bóng đỏ”","“Lại đằng kia lấy cái đó hộ cái”"],a:0,
    why:"Chuẩn! Có số bước, có hướng, có vật cụ thể.",no:"“Đằng kia” là đâu? “Cái đó” là cái gì? Robot chịu chết."}}],
 check:{q:"Vì sao lệnh cho máy tính phải thật rõ?",o:["Vì máy không tự hiểu ngầm như người","Vì máy lười"],a:0}},
{id:"ct3",subj:"ct",lvl:"choi",title:"Mã nhị phân: 0 và 1",min:5,
 intro:{young:"Máy tính chỉ biết hai thứ: tắt và bật — 0 và 1. Vậy mà ghép lại thành được cả thế giới!",
  old:"Mọi dữ liệu trong máy đều là dãy 0/1 (nhị phân). Mỗi vị trí mang một giá trị: 16, 8, 4, 2, 1 — bật vị trí nào thì cộng số đó."},
 steps:[
  {v:ctPic("bits"),t:"Mỗi bóng đèn mang một giá trị: <b>16 · 8 · 4 · 2 · 1</b>. Bật đèn nào thì cộng số đó."},
  {v:ctPic("bits"),t:"Bật tắt bóng đèn để tạo đúng số máy yêu cầu. Có 3 vòng!",
   puzzle:{kind:"bits",rounds:[5,12,21],hint:"Cộng giá trị các đèn đang bật cho bằng số cần tạo.",ok:"Em đã nói được ngôn ngữ 0 và 1!"}},
  {v:ctPic("bits"),t:"Giải mã tên: mỗi chữ cái một con số, A=1, B=2, C=3… N=14. Tạo số của chữ <b>A</b> rồi chữ <b>N</b> — ra tên bạn <b>AN</b>!",
   puzzle:{kind:"bits",rounds:[1,14],labels:["A","N"],hint:"A là 1. N là chữ thứ 14.",ok:"A–N: em vừa viết tên bằng mã nhị phân!"}},
  {v:ctPic("bits"),t:"Đố nhanh: số 5 cần bật đèn nào?",
   choice:{q:"Muốn tạo số 5, bật những bóng đèn nào?",opts:["Đèn 4 và đèn 1","Đèn 2 và đèn 1","Chỉ đèn 16"],a:0,
    why:"Đúng! 4 + 1 = 5.",no:"Cộng thử lại xem: cần hai đèn có tổng bằng 5."}}],
 check:{q:"Máy tính lưu mọi thứ bằng gì?",o:["Dãy số 0 và 1","Chữ viết tay","Hình vẽ màu"],a:0}},
{id:"ct4",subj:"ct",lvl:"choi",title:"Vẽ tranh bằng số",min:5,
 intro:{young:"Em có tin một bức tranh chỉ là một dãy số không? Giải mã dãy số để hiện ra bức tranh bí mật nào!",
  old:"Ảnh là lưới ô nhỏ (pixel), mỗi ô một con số. Dãy số bên mỗi hàng cho biết các cụm ô liền nhau cần tô — giải mã là ra hình."},
 steps:[
  {v:ctPic("pixel"),t:"Ảnh trên màn hình là <b>lưới ô vuông nhỏ</b> gọi là pixel. Máy chỉ lưu các con số mô tả từng ô."},
  {v:ctPic("pixel"),t:"Tô ô theo dãy số bên trái mỗi hàng (ví dụ “2 · 2” = một cụm 2 ô, cách ra, rồi một cụm 2 ô — em tự tìm vị trí). Giải mã xong sẽ hiện hình bí mật!",
   puzzle:{kind:"pixel",target:["0110110","1111111","1111111","0111110","0011100","0001000"],
    hint:"Hình đối xứng trái–phải đấy. Sai thì nhấp lại ô để bỏ tô.",ok:"Một trái tim hiện ra từ dãy số!"},
   tip:"Bắt đầu từ hàng tô kín (số 7) cho dễ."},
  {v:ctPic("pixel"),t:"Vì sao máy tính lưu ảnh bằng số?",
   choice:{q:"Vì sao máy tính lưu ảnh bằng các con số?",opts:["Vì máy chỉ hiểu các con số (0 và 1)","Vì con số đẹp hơn màu"],a:0,
    why:"Đúng! Ảnh, nhạc, chữ — tất cả đều thành số khi vào máy.",no:"Máy không biết “đẹp” — nó chỉ biết số thôi."}}],
 check:{q:"Pixel là gì?",o:["Một ô vuông nhỏ trong bức ảnh","Một loài vật","Một phần mềm"],a:0}},
{id:"ct5",subj:"ct",lvl:"cay",title:"Tìm quy luật",min:4,
 intro:{young:"Thám tử giỏi nhìn đâu cũng thấy quy luật. Máy tính cũng vậy — đoán được điều sắp tới nhờ quy luật!",
  old:"Nhận ra quy luật (pattern) là kỹ năng cốt lõi của tư duy máy tính: thấy điều lặp lại để đoán bước kế và viết chương trình gọn hơn."},
 steps:[
  {v:ctPic("pattern"),t:"Quy luật là điều <b>lặp đi lặp lại</b>. Tìm được quy luật là đoán được điều tiếp theo."},
  {v:ctPic("pattern"),t:"Dãy số: 2, 4, 6, 8, … số tiếp theo?",
   choice:{q:"Dãy 2, 4, 6, 8, … số tiếp theo là gì?",opts:["10","9","12"],a:0,
    why:"Đúng! Quy luật: mỗi lần cộng 2.",no:"Nhìn khoảng cách giữa các số: 2 → 4 → 6 → 8…"}},
  {v:ctPic("pattern"),t:"Khó hơn nè: 1, 2, 4, 8, 16, … ?",
   choice:{q:"Dãy 1, 2, 4, 8, 16, … số tiếp theo là gì?",opts:["32","24","20"],a:0,
    why:"Chuẩn! Mỗi lần nhân đôi.",no:"Thử xem mỗi số gấp mấy lần số trước nó."}},
  {v:ctPic("pattern"),t:"Chuỗi màu: đỏ, xanh, xanh, đỏ, xanh, xanh, đỏ, … tiếp theo?",
   choice:{q:"Đỏ, xanh, xanh, đỏ, xanh, xanh, đỏ, … màu tiếp theo?",opts:["Xanh","Đỏ"],a:0,
    why:"Đúng! Cụm lặp là “đỏ–xanh–xanh”.",no:"Tách thành từng cụm 3: đỏ–xanh–xanh | đỏ–xanh–xanh | đỏ–…"}}],
 check:{q:"Tìm quy luật giúp gì cho lập trình?",o:["Đoán bước kế tiếp và viết chương trình gọn hơn","Không giúp gì"],a:0}},
{id:"ct6",subj:"ct",lvl:"rung",title:"Gỡ lỗi như lập trình viên",min:5,
 intro:{young:"Chương trình chạy sai không phải tận thế — đó là lúc chơi trò truy tìm “con bọ”!",
  old:"Lỗi trong chương trình gọi là bug; tìm và sửa gọi là debug. Bình tĩnh dò từng bước là kỹ năng quý nhất của lập trình viên."},
 steps:[
  {v:ctPic("bug"),t:"Lỗi trong chương trình gọi là <b>bug</b> (con bọ). Tìm và sửa lỗi gọi là <b>debug</b>."},
  {v:ctPic("bug"),t:"Thuật toán “Pha nước cam” bị lỗi: 1. Lấy cốc → 2. Rót nước → 3. Uống → 4. Vắt cam vào cốc.",
   choice:{q:"Bước nào đặt sai chỗ?",opts:["Bước 4 phải nằm trước bước 3","Bước 1 sai","Không có bước nào sai"],a:0,
    why:"Đúng! Uống xong mới vắt cam thì… cốc nước cam đâu?",no:"Đọc lại từ trên xuống: uống ở bước 3 mà bước 4 mới vắt cam!"}},
  {v:ctPic("bug"),t:"Chương trình Scratch này bị xếp sai thứ tự. Kéo xếp lại cho đúng: <b>cờ → đi → nói</b>, rồi nhấn ▶ Chạy thử.",
   blocklab:{tray:["flag","move","say"],answer:["flag","move","say"],initPlaced:["say","flag","move"],
    hint:"Khối mũ vàng luôn đứng đầu tiên.",ok:"Hết bug! Chương trình chạy mượt.",
    get preview(){return stage({flag:true,say:"Xin chào!",sx:110})}}},
  {v:ctPic("bug"),t:"Chương trình chạy sai, việc đầu tiên nên làm?",
   choice:{q:"Chương trình chạy sai, việc đầu tiên nên làm là gì?",opts:["Bình tĩnh đọc lại từng bước để tìm chỗ sai","Xóa hết làm lại từ đầu","Đổ lỗi cho máy tính"],a:0,
    why:"Chuẩn! Dò từng bước như thám tử — bug sẽ lộ diện.",no:"Đừng vội! Thường chỉ sai một chỗ nhỏ, dò từng bước là thấy."}}],
 check:{q:"“Bug” trong lập trình nghĩa là gì?",o:["Lỗi trong chương trình","Con bọ ngoài vườn","Một phần thưởng"],a:0}}
);
/* Huy hiệu Cao thủ cho môn mới */
BADGES.push(...["ppt","ai","ct"].map(s=>({id:"m-"+s,name:"Cao thủ "+(s==="ppt"?"trình chiếu":s==="ai"?"AI":"tư duy"),d:"Xong mọi bài môn này",sub:s,f:p=>subjDone(p,s)})));


/* ===================== ĐỢT 10: LUYỆN THI MOS / IC3 ===================== */
Object.assign(SUBJECTS.find(s=>s.id==="exam"),{open:true,color:"var(--exam)",soft:"var(--examSoft)",
 desc:"Chứng chỉ tin học quốc tế MOS và IC3: lộ trình ôn, checklist kỹ năng tự tích theo tiến độ, và đề thi thử chấm điểm ngay trên trang."});

function certPic(kind){
  const tt={mos:["MOS","Microsoft Office Specialist"],ic3:["IC3 GS6","Chuẩn kỹ năng số quốc tế"],
    mosw:["MOS Word","Đề thi thử · 5 nhiệm vụ"],mosx:["MOS Excel","Đề thi thử · 5 nhiệm vụ"],ic3t:["IC3","15 câu · 10 phút"]}[kind]||["MOS",""];
  let s=R(26,16,268,140,"card",12)+`<rect x="26" y="16" width="268" height="26" rx="12" fill="var(--exam)"/>`
   +T(160,34,"CHỨNG CHỈ QUỐC TẾ",{s:11,w:800,c:"txw"})
   +`<circle cx="76" cy="100" r="26" fill="var(--exam)"/><path d="M76 86l4.3 8.7 9.7 1.4-7 6.8 1.7 9.6-8.7-4.6-8.7 4.6 1.7-9.6-7-6.8 9.7-1.4z" fill="#fff"/>`
   +`<path d="M66 122 l-7 26 l17 -9 l17 9 l-7 -26" fill="var(--exam)" opacity=".55"/>`
   +T(196,96,tt[0],{s:24,w:800})+T(196,120,tt[1],{s:11.5,c:"txm"});
  return W(s);
}
/* điểm thi thử của bài hiện tại */
function examScore(L,les){let got=0,tot=0;L.steps.forEach((st,i)=>{if(st.wordlab||st.excellab){tot++;if(S.simDone[les+"-"+(i+1)])got++}});return {got,tot}}
function examMaybeSave(){
  if(S.view!=="lesson"||!S.les) return;
  const L=lesById(S.les); if(!L||!L.exam||L.exam==="ic3") return;
  const st=L.steps[S.step-1]; if(!st||!st.examEnd||S.examSaved) return;
  S.examSaved=true;
  const sc=examScore(L,S.les), id=S.who.kid, p=JSON.parse(JSON.stringify(progOf(id)));
  p.done=p.done||{}; p.exam=p.exam||{};
  const old=p.exam[L.exam]||{best:0,n:0};
  p.exam[L.exam]={best:Math.max(old.best,sc.got),n:old.n+1}; p.last=Date.now();
  S.progress[id]=p; saveProg(id); chime(sc.got===sc.tot);
}
/* ---------- Đề trắc nghiệm IC3 ---------- */
const IC3Q=[
 {dom:"Kiến thức công nghệ",q:"Bộ phận nào được coi là “bộ não” của máy tính?",o:["CPU (bộ xử lý)","Màn hình","Bàn phím"],a:0,why:"CPU xử lý mọi phép tính và lệnh, nên được gọi là bộ não của máy."},
 {dom:"Kiến thức công nghệ",q:"Phần mềm (software) là gì?",o:["Các chương trình chạy trên máy tính","Những bộ phận sờ được của máy","Dây cắm nguồn"],a:0,why:"Phần mềm là chương trình; phần sờ được gọi là phần cứng."},
 {dom:"Kiến thức công nghệ",q:"Một chương trình bị treo (không phản hồi), cách xử lý đúng là gì?",o:["Mở Task Manager và chọn End task","Rút dây điện ngay","Nhấn chuột thật nhiều lần"],a:0,why:"Task Manager (Ctrl+Shift+Esc) đóng riêng chương trình treo mà không hại máy."},
 {dom:"Kiến thức công nghệ",q:"Muốn khóa màn hình khi rời khỏi máy, em nhấn gì?",o:["Windows + L","Ctrl + C","Alt + F4"],a:0,why:"Windows + L khóa máy, người khác không xem được khi em vắng mặt."},
 {dom:"Quản lý thông tin",q:"Muốn tìm đúng cụm từ “hệ mặt trời” trên Google, em gõ thế nào?",o:['Đặt cụm từ trong ngoặc kép',"Viết hoa toàn bộ","Thêm thật nhiều dấu chấm than"],a:0,why:"Ngoặc kép yêu cầu tìm đúng nguyên cụm từ đó."},
 {dom:"Quản lý thông tin",q:"Nguồn thông tin nào đáng tin cậy hơn?",o:["Trang báo, bách khoa uy tín và so sánh 2–3 nguồn","Trang lạ đầy quảng cáo","Tin nhắn chuyển tiếp không rõ nguồn"],a:0,why:"Luôn xem tên trang và kiểm tra chéo vài nguồn trước khi tin."},
 {dom:"Sáng tạo nội dung",q:"File tài liệu Word có đuôi là gì?",o:[".docx",".xlsx",".png"],a:0,why:".docx là Word, .xlsx là Excel, .png là ảnh."},
 {dom:"Sáng tạo nội dung",q:"Công thức trong Excel luôn bắt đầu bằng dấu gì?",o:["Dấu =","Dấu +","Chữ fx"],a:0,why:"Có dấu = ở đầu Excel mới hiểu đó là công thức cần tính."},
 {dom:"Sáng tạo nội dung",q:"Slide trình chiếu đẹp nên như thế nào?",o:["Ít chữ, chữ to rõ, có hình minh họa","Càng nhiều chữ càng tốt","Mỗi slide dùng 5 kiểu chữ khác nhau"],a:0,why:"Slide là để nhìn nhanh; ít chữ, chữ to giúp người xem nắm ý ngay."},
 {dom:"Giao tiếp",q:"Ô Chủ đề (Subject) của email dùng để làm gì?",o:["Tóm tắt thư nói về việc gì","Ghi địa chỉ người nhận","Đính kèm file"],a:0,why:"Chủ đề ngắn gọn giúp người nhận biết ngay nội dung thư."},
 {dom:"Giao tiếp",q:"Cần gửi 30 tấm ảnh dung lượng lớn cho cô giáo, cách hợp lý là?",o:["Nén thành file zip hoặc gửi link Google Drive","Gửi 30 email, mỗi email một ảnh","In hết ra rồi gửi bưu điện"],a:0,why:"Nén zip hoặc chia sẻ qua Drive gọn, nhanh và không vượt giới hạn đính kèm."},
 {dom:"Cộng tác",q:"Muốn bạn cùng sửa bài nhóm trên Google Drive, em chia sẻ với quyền nào?",o:["Người chỉnh sửa","Người xem","Không chia sẻ gì cả"],a:0,why:"Người chỉnh sửa mới sửa được nội dung; Người xem chỉ đọc."},
 {dom:"Cộng tác",q:"Làm bài nhóm trên tài liệu trực tuyến có lợi gì?",o:["Cả nhóm cùng sửa chung một bản, thấy thay đổi ngay","Mỗi người giữ một bản khác nhau","Không ai thấy phần của ai"],a:0,why:"Tài liệu trực tuyến cho nhiều người cùng làm trên một bản duy nhất."},
 {dom:"Công dân số",q:"Dùng AI để làm bài tập đúng cách là thế nào?",o:["Nhờ AI gợi ý rồi tự viết bằng lời của mình","Chép nguyên bài AI viết và nộp","Nhờ AI làm hộ toàn bộ bài kiểm tra"],a:0,why:"AI là người gợi ý; bài nộp phải là công sức và lời văn của em."},
 {dom:"Công dân số",q:"Khi bình luận trên mạng, em nên thế nào?",o:["Lịch sự như nói chuyện trước mặt","Nói gì cũng được vì không ai biết mình","Chê bai người khác cho vui"],a:0,why:"Trên mạng vẫn là con người thật; lời nói lịch sự thể hiện công dân số tốt."},
 {dom:"An toàn và bảo mật",q:"Mật khẩu nào mạnh nhất?",o:["Dài, trộn chữ hoa, chữ thường, số và ký hiệu","Ngày sinh của em","123456"],a:0,why:"Mật khẩu dài và trộn nhiều loại ký tự rất khó đoán."},
 {dom:"An toàn và bảo mật",q:"Tin nhắn “Bạn trúng thưởng! Bấm link nhận quà” — em làm gì?",o:["Không bấm, đây thường là lừa đảo","Bấm ngay kẻo hết quà","Chuyển tiếp cho bạn bè"],a:0,why:"Trúng thưởng không rõ nguồn hầu như luôn là lừa đảo để lấy thông tin."},
 {dom:"An toàn và bảo mật",q:"File tải về tên “phim-hay.mp4.exe” thực chất là gì?",o:["Một chương trình (.exe), có thể là virus","Phim chất lượng cao","File ảnh"],a:0,why:"Đuôi cuối cùng mới quyết định: .exe là chương trình chạy, không phải phim."},
];
let IC3T=null;
const clockFmt=t=>Math.floor(t/60)+":"+String(t%60).padStart(2,"0");
function curIc3(){if(S.view!=="lesson"||!S.les||S.step<1)return null;const st=lesById(S.les).steps[S.step-1];return st&&st.ic3?st:null}
function ic3New(key){
  if(IC3T){clearInterval(IC3T);IC3T=null}
  const qs=shuffle(IC3Q).slice(0,15).map(q=>{const idx=shuffle(q.o.map((_,i)=>i));return {q:q.q,dom:q.dom,why:q.why,o:idx.map(i=>q.o[i]),a:idx.indexOf(q.a)}});
  S.ic3={key,qs,i:0,ans:[],left:600,done:false,score:0};
  IC3T=setInterval(ic3Tick,1000);
}
function ic3Tick(){
  if(!curIc3()||!S.ic3||S.ic3.done){if(IC3T){clearInterval(IC3T);IC3T=null}return}
  S.ic3.left--;
  if(S.ic3.left<=0){ic3Finish();render();return}
  const c=document.getElementById("ic3clock");
  if(c){c.textContent=clockFmt(S.ic3.left);if(S.ic3.left<=60)c.classList.add("low")}
}
function ic3Finish(){
  const Z=S.ic3; if(!Z||Z.done) return;
  Z.done=true; if(IC3T){clearInterval(IC3T);IC3T=null}
  Z.score=Z.qs.reduce((a,q,i)=>a+(Z.ans[i]===q.a?1:0),0);
  S.simDone[Z.key]=true;
  const id=S.who.kid, p=JSON.parse(JSON.stringify(progOf(id)));
  p.done=p.done||{}; p.exam=p.exam||{};
  const old=p.exam.ic3||{best:0,n:0};
  p.exam.ic3={best:Math.max(old.best,Z.score),n:old.n+1}; p.last=Date.now();
  S.progress[id]=p; saveProg(id); chime(Z.score>=10);
}
function ic3HTML(key){
  const Z=S.ic3; if(!Z||Z.key!==key) return "";
  if(Z.done){
    const wrong=Z.qs.map((q,i)=>({q,g:Z.ans[i]})).filter(x=>x.g!==x.q.a);
    return `<div class="ic3 done"><div class="exscore">${Z.score}<small>/15</small></div>
     <p class="say exmid">${Z.score>=12?"Xuất sắc! Em sẵn sàng cho đề thật rồi.":Z.score>=8?"Khá tốt! Ôn lại các câu sai bên dưới nhé.":"Không sao, xem lại phần giải thích rồi làm đề khác nhé!"}</p>
     ${wrong.length?`<h3 class="ic3h">Các câu cần xem lại (${wrong.length})</h3><div class="ic3wrong">${wrong.map(x=>`<div class="ic3w"><small>${x.q.dom}</small><p><b>${esc(x.q.q)}</b></p><p class="ic3right">Đáp án đúng: ${esc(x.q.o[x.q.a])}</p><p class="muted">${esc(x.q.why)}</p></div>`).join("")}</div>`:`<p class="simmsg ok">Em trả lời đúng tất cả các câu!</p>`}
     <div class="exbtns"><button class="btn" data-act="ic3new">Làm đề khác</button></div></div>`;
  }
  const q=Z.qs[Z.i];
  return `<div class="ic3"><div class="ic3top"><span class="ic3n">Câu ${Z.i+1}/${Z.qs.length}</span>
    <span class="bar ic3bar"><i style="width:${Z.i/Z.qs.length*100}%;background:var(--exam)"></i></span>
    <b id="ic3clock" class="ic3clock${Z.left<=60?" low":""}">${clockFmt(Z.left)}</b></div>
   <p class="ic3dom">${esc(q.dom)}</p><p class="say">${esc(q.q)}</p>
   <div class="opts">${q.o.map((o,i)=>`<button class="opt" data-act="ic3ans" data-i="${i}">${esc(o)}</button>`).join("")}</div></div>`;
}
/* ---------- Bài học môn Luyện thi ---------- */
const CKL_MOSW=[
 {t:"Quản lý tài liệu: tạo, lưu, đầu trang – chân trang, số trang",ids:["wd1","wd7","wd11"]},
 {t:"Định dạng chữ, đoạn văn: đậm/nghiêng, cỡ, màu, căn lề, tìm & thay thế",ids:["wd2","wd3","wd4","wd14"]},
 {t:"Quản lý bảng và danh sách",ids:["wd5","wd9"]},
 {t:"Chèn và định dạng hình ảnh, hình khối",ids:["wd6","wd10"]},
 {t:"Tham chiếu: tiêu đề chuẩn và mục lục tự động",ids:["wd12"]},
 {t:"Cộng tác: nhận xét, theo dõi thay đổi",ids:[],note:"Phần này em sẽ luyện trên Word thật trước khi thi."}];
const CKL_MOSX=[
 {t:"Quản lý trang tính, sổ tính: ô – hàng – cột, định dạng bảng, định dạng số",ids:["ex1","ex3","ex9"]},
 {t:"Ô và vùng dữ liệu: nhập liệu, kéo công thức, tô màu theo điều kiện",ids:["ex2","ex6","ex12"]},
 {t:"Bảng dữ liệu: sắp xếp và lọc",ids:["ex11"]},
 {t:"Công thức và hàm: SUM, AVERAGE, MAX/MIN, IF, COUNTIF",ids:["ex4","ex5","ex7","ex10","ex13"]},
 {t:"Biểu đồ và dự án tổng hợp",ids:["ex8","ex14"]}];
const CKL_IC3=[
 {t:"Kiến thức công nghệ cơ bản: máy tính, bàn phím, xử lý máy treo",ids:["pc1","pc2","pc4","pc15"]},
 {t:"Công dân số: ứng xử trên mạng, dùng AI đúng cách",ids:["pc10","ai4"]},
 {t:"Quản lý thông tin: tìm kiếm thông minh, nhận biết tin giả",ids:["pc13","ai6"]},
 {t:"Sáng tạo nội dung: văn bản, bảng tính, trình chiếu",ids:["wd8","ex14","ppt7"]},
 {t:"Giao tiếp: thư điện tử",ids:["pc12"]},
 {t:"Cộng tác: chia sẻ file trên Google Drive",ids:["pc18"]},
 {t:"An toàn và bảo mật: nút tải giả, đuôi file, mật khẩu",ids:["pc19","pc20","ai5"]}];

const EXAM_LESSONS=[
{id:"exam1",subj:"exam",lvl:"rung",title:"MOS là gì? Lộ trình luyện thi",min:5,
 intro:{young:"MOS là chứng chỉ quốc tế của Microsoft cho Word, Excel, PowerPoint. Thi đạt là em có bằng được cả thế giới công nhận!",
        old:"MOS (Microsoft Office Specialist) là chứng chỉ tin học văn phòng quốc tế của Microsoft. Bài này cho em biết thi gì, thi ở đâu và em đã ôn được tới đâu."},
 steps:[
  {v:certPic("mos"),t:"<b>MOS</b> là chứng chỉ của Microsoft, công nhận toàn cầu. Mỗi môn thi riêng: Word (đề MO-100), Excel (đề MO-200)… Thi trên máy tính trong 50 phút, <b>làm nhiệm vụ trực tiếp trong phần mềm thật</b>, máy tự chấm điểm ngay. Ở Việt Nam, em đăng ký thi qua tổ chức IIG Việt Nam."},
  {v:certPic("mos"),t:"Checklist kỹ năng đề <b>MOS Word (MO-100)</b> — 6 nhóm. Mục nào chưa có dấu ✓ thì bấm vào tên bài để học:",checklist:{items:CKL_MOSW}},
  {v:certPic("mos"),t:"Checklist kỹ năng đề <b>MOS Excel (MO-200)</b> — 5 nhóm:",checklist:{items:CKL_MOSX}},
  {v:certPic("mos"),t:"Tình huống: trong phòng thi MOS, em làm bài bằng cách nào?",
   choice:{q:"Trong phòng thi MOS, em làm bài bằng cách nào?",opts:["Chọn đáp án A, B, C như thi trắc nghiệm","Thao tác thật trong Word/Excel theo từng nhiệm vụ đề yêu cầu"],a:1,
    why:"Đúng! MOS chấm bằng thao tác thật, vì vậy luyện bằng tay như các đề thi thử ở đây là cách ôn chuẩn nhất.",
    no:"MOS không phải trắc nghiệm — đề giao nhiệm vụ và em phải làm thật trong phần mềm."}}],
 check:{q:"Đề MOS Word có mã là gì?",o:["MO-100","MO-200","IC3"],a:0},
 links:[{t:"Các nhóm kỹ năng đề MO-100 (Microsoft Word)",u:"https://icevonline.com/certifications/certification-alignments/microsoft-r-office-exam-mo-100-microsoft-word-office-2019"},{t:"IIG Việt Nam – nơi đăng ký thi MOS/IC3",u:"https://iigvietnam.com"}]},
{id:"exam2",subj:"exam",lvl:"rung",title:"IC3 là gì? Lộ trình luyện thi",min:5,
 intro:{young:"IC3 là chứng chỉ chứng minh em dùng máy tính và internet giỏi, an toàn — như bằng lái xe trong thế giới số!",
        old:"IC3 Digital Literacy (chuẩn GS6 của Certiport) là chứng chỉ kỹ năng số quốc tế, nhiều trường ở Việt Nam dùng. Bài này giới thiệu cấu trúc và checklist ôn tập."},
 steps:[
  {v:certPic("ic3"),t:"<b>IC3 GS6</b> có 3 bậc: Level 1 (cơ bản) → Level 2 → Level 3 (nâng cao); đạt cả 3 được bằng Master. Mỗi bậc kiểm tra <b>7 mảng kỹ năng số</b>: công nghệ cơ bản, công dân số, quản lý thông tin, sáng tạo nội dung, giao tiếp, cộng tác, an toàn – bảo mật. Đề thi khoảng 50 phút, trộn trắc nghiệm và thao tác. Ở Việt Nam thi qua IIG."},
  {v:certPic("ic3"),t:"Checklist 7 mảng kỹ năng IC3 — em đã học được tới đâu rồi?",checklist:{items:CKL_IC3}},
  {v:certPic("ic3"),t:"Tình huống: em nên bắt đầu thi IC3 từ bậc nào?",
   choice:{q:"Em nên bắt đầu thi IC3 từ bậc nào?",opts:["Bắt buộc phải thi từ Level 1","Chọn bậc hợp với trình độ của mình, không bắt buộc theo thứ tự"],a:1,
    why:"Đúng! GS6 cho phép bắt đầu ở bậc phù hợp với em; làm đề thi thử để tự lượng sức trước.",
    no:"IC3 GS6 không bắt buộc thi lần lượt — em được chọn bậc vừa sức."}}],
 check:{q:"IC3 GS6 kiểm tra mấy mảng kỹ năng ở mỗi bậc?",o:["7 mảng","2 mảng","Chỉ 1 mảng"],a:0},
 links:[{t:"Giới thiệu IC3 GS6 (GoCertify/Certiport)",u:"https://www.gocertify.com/it-certification-press-releases/certiport-launches-global-standard-six-for-ic3-digital-literacy-certification-program"},{t:"IC3 tại Việt Nam (IIG)",u:"https://iigvietnam.com/ic3-test"}]},
{id:"examw",subj:"exam",lvl:"rung",title:"Thi thử MOS Word",min:10,exam:"mosw",
 intro:{young:"Đề thi thử 5 nhiệm vụ, làm thật trong Word ảo như phòng thi MOS. Bí quá thì được bỏ qua, cuối đề xem điểm!",
        old:"Đề mẫu phong cách MOS: 5 nhiệm vụ định dạng liên tiếp trên một văn bản, chấm tự động. Có thể bỏ qua nhiệm vụ khó và quay lại thi lại cả đề để phá kỷ lục."},
 steps:[
  {wordlab:{init:"Dã ngoại cuối tuần<div>Mang theo:</div><div>Mũ</div><div>Nước</div><div>Bánh mì</div><div>Lưu ý: nhớ đi giày thể thao</div>",
    goal:h=>hasTag(h,/<(b|strong)[\s>]/i),hint:"Kéo chuột bôi đen dòng “Dã ngoại cuối tuần” rồi nhấn nút B.",ok:"Nhiệm vụ 1 hoàn thành!"},
   v:certPic("mosw"),t:"<b>Nhiệm vụ 1/5:</b> Làm <b>chữ đậm</b> cho tiêu đề “Dã ngoại cuối tuần”."},
  {wordlab:{init:"<b>Dã ngoại cuối tuần</b><div>Mang theo:</div><div>Mũ</div><div>Nước</div><div>Bánh mì</div><div>Lưu ý: nhớ đi giày thể thao</div>",
    goal:h=>hasTag(h,/<font[^>]*size="?[5-7]/i),hint:"Bôi đen tiêu đề rồi chọn cỡ chữ To hoặc Rất to trong ô Cỡ chữ.",ok:"Nhiệm vụ 2 hoàn thành!"},
   v:certPic("mosw"),t:"<b>Nhiệm vụ 2/5:</b> Đổi <b>cỡ chữ</b> của tiêu đề thành To hoặc Rất to."},
  {wordlab:{init:'<font size="5"><b>Dã ngoại cuối tuần</b></font><div>Mang theo:</div><div>Mũ</div><div>Nước</div><div>Bánh mì</div><div>Lưu ý: nhớ đi giày thể thao</div>',
    goal:h=>/text-align:\s*center|<center|align="?center/i.test(h),hint:"Nhấp vào dòng tiêu đề rồi nhấn nút Giữa.",ok:"Nhiệm vụ 3 hoàn thành!"},
   v:certPic("mosw"),t:"<b>Nhiệm vụ 3/5:</b> <b>Căn giữa</b> dòng tiêu đề."},
  {wordlab:{init:'<div style="text-align:center"><font size="5"><b>Dã ngoại cuối tuần</b></font></div><div>Mang theo:</div><div>Mũ</div><div>Nước</div><div>Bánh mì</div><div>Lưu ý: nhớ đi giày thể thao</div>',
    goal:h=>hasTag(h,/<ul/i)&&(h.match(/<li/gi)||[]).length>=2,hint:"Bôi đen ba dòng Mũ, Nước, Bánh mì rồi nhấn nút • Chấm.",ok:"Nhiệm vụ 4 hoàn thành!"},
   v:certPic("mosw"),t:"<b>Nhiệm vụ 4/5:</b> Biến ba dòng <b>Mũ, Nước, Bánh mì</b> thành <b>danh sách chấm tròn</b>."},
  {wordlab:{init:'<div style="text-align:center"><font size="5"><b>Dã ngoại cuối tuần</b></font></div><div>Mang theo:</div><ul><li>Mũ</li><li>Nước</li><li>Bánh mì</li></ul><div>Lưu ý: nhớ đi giày thể thao</div>',
    goal:h=>hasTag(h,/<font[^>]*color=/i),hint:"Bôi đen dòng “Lưu ý…” rồi nhấn một ô màu trên thanh công cụ.",ok:"Nhiệm vụ 5 hoàn thành!"},
   v:certPic("mosw"),t:"<b>Nhiệm vụ 5/5:</b> Đổi <b>màu chữ</b> cho dòng “Lưu ý: nhớ đi giày thể thao”."},
  {examEnd:true,v:certPic("mosw"),t:"Kết quả đề thi thử MOS Word."}],
 check:{q:"Trong đề MOS thật, mỗi nhiệm vụ được chấm thế nào?",o:["Máy chấm tự động theo kết quả thao tác","Giám thị chấm bằng mắt","Không chấm"],a:0},
 links:[{t:"Các nhóm kỹ năng đề MO-100",u:"https://icevonline.com/certifications/certification-alignments/microsoft-r-office-exam-mo-100-microsoft-word-office-2019"}]},
{id:"examx",subj:"exam",lvl:"rung",title:"Thi thử MOS Excel",min:10,exam:"mosx",
 intro:{young:"Đề thi thử Excel: 5 nhiệm vụ với bảng giá đồ dùng học tập. Dùng hết các hàm em đã học nhé!",
        old:"Đề mẫu phong cách MOS Excel: nhập liệu, SUM, IF, kéo công thức, AVERAGE — chấm tự động theo giá trị ô."},
 steps:[
  {excellab:{init:{A1:"Món",B1:"Giá",A2:"Bút",B2:"5000",A3:"Vở",B3:"12000",A4:"Thước",B4:"7000"},sel:"A5",
    goal:a=>/tổng|tong/i.test(a.raw("A5")),hint:"Nhấp ô A5 rồi gõ chữ Tổng, nhấn Enter.",ok:"Nhiệm vụ 1 hoàn thành!"},
   v:certPic("mosx"),t:"<b>Nhiệm vụ 1/5:</b> Gõ chữ <b>Tổng</b> vào ô <b>A5</b>."},
  {excellab:{init:{A1:"Món",B1:"Giá",A2:"Bút",B2:"5000",A3:"Vở",B3:"12000",A4:"Thước",B4:"7000",A5:"Tổng"},sel:"B5",
    goal:a=>/^=.*sum/i.test(a.raw("B5"))&&a.v("B5")===24000,hint:"Ô B5 gõ =SUM(B2:B4) rồi nhấn Enter.",ok:"Nhiệm vụ 2 hoàn thành! Tổng là 24000."},
   v:certPic("mosx"),t:"<b>Nhiệm vụ 2/5:</b> Ô <b>B5</b>: dùng hàm <b>SUM</b> tính tổng giá từ B2 đến B4."},
  {excellab:{init:{A1:"Món",B1:"Giá",C1:"Loại",A2:"Bút",B2:"5000",A3:"Vở",B3:"12000",A4:"Thước",B4:"7000",A5:"Tổng",B5:"=SUM(B2:B4)"},sel:"C2",
    goal:a=>/^=.*if/i.test(a.raw("C2"))&&/rẻ|re/i.test(String(a.v("C2"))),hint:'Ô C2 gõ =IF(B2>=10000,"Đắt","Rẻ") rồi nhấn Enter.',ok:"Nhiệm vụ 3 hoàn thành!"},
   v:certPic("mosx"),t:'<b>Nhiệm vụ 3/5:</b> Ô <b>C2</b>: dùng hàm <b>IF</b> — giá từ 10000 trở lên ghi "Đắt", còn lại ghi "Rẻ".'},
  {excellab:{init:{A1:"Món",B1:"Giá",C1:"Loại",A2:"Bút",B2:"5000",A3:"Vở",B3:"12000",A4:"Thước",B4:"7000",A5:"Tổng",B5:"=SUM(B2:B4)",C2:'=IF(B2>=10000,"Đắt","Rẻ")'},sel:"C2",
    goal:a=>/^=/.test(a.raw("C3"))&&/đắt|dat/i.test(String(a.v("C3")))&&/rẻ|re/i.test(String(a.v("C4"))),
    hint:"Nhấp ô C2, kéo chấm vuông ở góc dưới phải xuống tới C4.",ok:"Nhiệm vụ 4 hoàn thành! Công thức tự đổi theo từng hàng."},
   v:certPic("mosx"),t:"<b>Nhiệm vụ 4/5:</b> <b>Kéo công thức</b> ở C2 xuống C3 và C4 bằng chấm vuông góc ô."},
  {excellab:{init:{A1:"Món",B1:"Giá",C1:"Loại",A2:"Bút",B2:"5000",A3:"Vở",B3:"12000",A4:"Thước",B4:"7000",A5:"Tổng",B5:"=SUM(B2:B4)",C2:'=IF(B2>=10000,"Đắt","Rẻ")',C3:'=IF(B3>=10000,"Đắt","Rẻ")',C4:'=IF(B4>=10000,"Đắt","Rẻ")',A6:"Trung bình"},sel:"B6",
    goal:a=>/^=.*average/i.test(a.raw("B6"))&&a.v("B6")===8000,hint:"Ô B6 gõ =AVERAGE(B2:B4) rồi nhấn Enter.",ok:"Nhiệm vụ 5 hoàn thành! Trung bình là 8000."},
   v:certPic("mosx"),t:"<b>Nhiệm vụ 5/5:</b> Ô <b>B6</b>: dùng hàm <b>AVERAGE</b> tính giá trung bình của B2:B4."},
  {examEnd:true,v:certPic("mosx"),t:"Kết quả đề thi thử MOS Excel."}],
 check:{q:"=IF(B2>=10000,\"Đắt\",\"Rẻ\") cho ra gì khi B2 = 5000?",o:["Rẻ","Đắt","10000"],a:0},
 links:[{t:"IIG Việt Nam – đăng ký thi MOS",u:"https://iigvietnam.com"}]},
{id:"exami",subj:"exam",lvl:"rung",title:"Thi thử IC3 (15 câu · 10 phút)",min:12,exam:"ic3",
 intro:{young:"Đề trắc nghiệm như thi IC3 thật: 15 câu, 10 phút, có đồng hồ đếm ngược. Sẵn sàng chưa?",
        old:"Đề trắc nghiệm mô phỏng IC3: 15 câu phủ 7 mảng kỹ năng GS6, giới hạn 10 phút, chấm ngay và giải thích từng câu sai. Mỗi lần làm là một đề xáo khác nhau."},
 steps:[
  {v:certPic("ic3t"),t:"Cách làm bài: mỗi màn hình một câu, chọn đáp án là tự chuyển câu tiếp. Đồng hồ <b>10 phút</b> chạy ở góc phải — hết giờ bài tự nộp. Làm xong em xem điểm và lời giải thích các câu sai. Sang bước sau để bắt đầu, đồng hồ chạy ngay nhé!"},
  {ic3:true,v:certPic("ic3t"),t:"Đề thi thử IC3 — chúc em may mắn!"}],
 check:{q:"Hết giờ mà chưa làm xong, bài thi IC3 sẽ thế nào?",o:["Tự động nộp và chấm các câu đã làm","Được làm thêm thoải mái","Bị hủy toàn bộ"],a:0},
 links:[{t:"IC3 GS6 có 3 bậc, 7 mảng kỹ năng (GoCertify)",u:"https://www.gocertify.com/it-certification-press-releases/certiport-launches-global-standard-six-for-ic3-digital-literacy-certification-program"},{t:"IC3 tại Việt Nam (IIG)",u:"https://iigvietnam.com/ic3-test"}]},
];
LESSONS.push(...EXAM_LESSONS);


