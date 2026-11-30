/* ===================== ĐỢT 5: TRÒ CHƠI HÓA ===================== */
const STAR_LESSON=10, STAR_QUIZ=5, STAR_ROOM=2, STAR_WC=20;
const dayKey=t=>{const d=new Date(t);return d.getFullYear()+"-"+(d.getMonth()+1)+"-"+d.getDate()};
function weekStart(t=Date.now()){const d=new Date(t);d.setHours(0,0,0,0);d.setDate(d.getDate()-((d.getDay()+6)%7));return d.getTime()}
const weekNo=()=>Math.floor(weekStart()/(7*864e5));
function events(p){return Object.entries(p.done||{}).map(([id,t])=>({t,s:STAR_LESSON,k:"lesson",id})).concat(p.log||[])}
const starsOf=(id,since=0)=>events(progOf(id)).filter(e=>e.t>=since).reduce((a,e)=>a+e.s,0);
function streakOf(id){const days=new Set(events(progOf(id)).map(e=>dayKey(e.t)));let n=0;const d=new Date();if(!days.has(dayKey(d)))d.setDate(d.getDate()-1);while(days.has(dayKey(d))){n++;d.setDate(d.getDate()-1)}return n}
function addLog(p,s,k){p.log=(p.log||[]).concat([{t:Date.now(),s,k}]).slice(-400)}

/* Thử thách tuần: mỗi tuần một thử thách */
const WCH=[
 {id:"l3",t:"Hoàn thành 3 bài học",n:3,f:(p,ws)=>Object.values(p.done||{}).filter(t=>t>=ws).length},
 {id:"s2",t:"Học bài ở 2 môn khác nhau",n:2,f:(p,ws)=>new Set(Object.entries(p.done||{}).filter(([,t])=>t>=ws).map(([id])=>(lesById(id)||{}).subj)).size},
 {id:"r3",t:"Luyện 3 bài trong Phòng luyện gõ",n:3,f:(p,ws)=>(p.log||[]).filter(e=>e.k==="room"&&e.t>=ws).length},
 {id:"q3",t:"Trả lời đúng ngay lần đầu 3 câu đố",n:3,f:(p,ws)=>(p.log||[]).filter(e=>e.k==="quiz"&&e.t>=ws).length},
 {id:"d3",t:"Học 3 ngày khác nhau trong tuần",n:3,f:(p,ws)=>new Set(events(p).filter(e=>e.t>=ws).map(e=>dayKey(e.t))).size},
];
const curWC=()=>WCH[weekNo()%WCH.length];
function checkWC(p){const w=curWC(),ws=weekStart();if((p.wc||0)===ws)return false;if(w.f(p,ws)>=w.n){addLog(p,STAR_WC,"wc");p.wc=ws;return true}return false}

/* Huy hiệu (tính từ dữ liệu) */
const doneN=p=>Object.keys(p.done||{}).length;
const bestWpm=p=>Math.max(0,...Object.values(p.typing||{}).map(x=>x.wpm||0));
const subjDone=(p,s)=>{const a=lessonsOf(s);return a.length&&a.every(l=>(p.done||{})[l.id])};
const BADGES=[
 {id:"b1",name:"Bước đầu tiên",d:"Xong 1 bài",g:"1",f:p=>doneN(p)>=1},
 {id:"b10",name:"Chăm học",d:"Xong 10 bài",g:"10",f:p=>doneN(p)>=10},
 {id:"b30",name:"Siêng năng",d:"Xong 30 bài",g:"30",f:p=>doneN(p)>=30},
 {id:"b60",name:"Học giả nhí",d:"Xong 60 bài",g:"60",f:p=>doneN(p)>=60},
 {id:"st3",name:"Lửa nhỏ",d:"3 ngày liên tục",g:"3",f:(p,id)=>streakOf(id)>=3},
 {id:"st7",name:"Lửa bền",d:"7 ngày liên tục",g:"7",f:(p,id)=>streakOf(id)>=7},
 {id:"st14",name:"Lửa rực",d:"14 ngày liên tục",g:"14",f:(p,id)=>streakOf(id)>=14},
 {id:"ty15",name:"Ngón tay nhanh",d:"Gõ 15 từ/phút",g:"15",f:p=>bestWpm(p)>=15},
 {id:"ty25",name:"Tia chớp",d:"Gõ 25 từ/phút",g:"25",f:p=>bestWpm(p)>=25},
 {id:"ty35",name:"Siêu tốc",d:"Gõ 35 từ/phút",g:"35",f:p=>bestWpm(p)>=35},
 {id:"multi",name:"Nhà khám phá",d:"Học ở 4 môn",g:"4",f:p=>new Set(Object.keys(p.done||{}).map(id=>(lesById(id)||{}).subj)).size>=4},
 {id:"wc",name:"Chiến binh tuần",d:"Xong 1 thử thách tuần",g:"W",f:p=>(p.log||[]).some(e=>e.k==="wc")},
].concat(["pc","scratch","typing","word","excel","python","web"].map(s=>({id:"m-"+s,name:"Cao thủ "+(s==="pc"?"máy tính":s==="typing"?"gõ phím":s==="web"?"làm web":s[0].toUpperCase()+s.slice(1)),d:"Xong mọi bài môn này",sub:s,f:p=>subjDone(p,s)})));
const badgesOf=id=>{const p=progOf(id);return BADGES.filter(b=>b.f(p,id))};
function medal(b,on){const c=b.sub?`var(--${b.sub==="pc"?"pc":b.sub})`:b.id.startsWith("st")?"#ff7a2e":b.id.startsWith("ty")?"var(--typing)":"var(--tim)";
  return `<div class="medal${on?"":" off"}" title="${b.d}"><span class="mcoin" style="${on?`background:${c}`:""}">${b.sub?ico(b.sub,"#fff"):`<b>${b.g}</b>`}</span><strong>${b.name}</strong><small>${b.d}</small></div>`}

/* Nhân vật và đồ trang trí mở khóa bằng sao */
const ITEMS=[{id:"hat",name:"Mũ tiệc",need:20},{id:"glasses",name:"Kính râm",need:50},{id:"scarf",name:"Khăn quàng",need:90},{id:"cape",name:"Áo choàng",need:140},{id:"crown",name:"Vương miện",need:220},{id:"antenna",name:"Ăng-ten robot",need:320},{id:"headset",name:"Tai nghe game thủ",need:450}];
function avatarSvg(k,look,size=64){
  const L=new Set(look||[]);let s="";
  if(L.has("cape")) s+=`<path d="M22 58 Q50 30 78 58 L86 96 H14Z" fill="#c8374f" stroke="#26214a" stroke-width="2"/>`;
  s+=`<circle cx="50" cy="56" r="30" fill="${k.color}" stroke="#26214a" stroke-width="2.5"/>`;
  s+=`<circle cx="40" cy="52" r="7" fill="#fff"/><circle cx="60" cy="52" r="7" fill="#fff"/><circle cx="41" cy="53" r="3" fill="#26214a"/><circle cx="61" cy="53" r="3" fill="#26214a"/><path d="M40 68 q10 8 20 0" fill="none" stroke="#26214a" stroke-width="2.5" stroke-linecap="round"/>`;
  if(L.has("glasses")) s+=`<rect x="30" y="45" width="17" height="12" rx="4" fill="#26214a"/><rect x="53" y="45" width="17" height="12" rx="4" fill="#26214a"/><path d="M47 50h6" stroke="#26214a" stroke-width="2.5"/>`;
  if(L.has("scarf")) s+=`<path d="M26 78 q24 12 48 0 l-2 8 q-22 10 -44 0z" fill="#2fb24c" stroke="#26214a" stroke-width="2"/><rect x="58" y="82" width="8" height="14" rx="2" fill="#2fb24c" stroke="#26214a" stroke-width="2"/>`;
  if(L.has("hat")&&!L.has("crown")) s+=`<path d="M38 30 L50 4 L62 30Z" fill="#ffd23f" stroke="#26214a" stroke-width="2"/><circle cx="50" cy="5" r="4" fill="#ff7d93"/>`;
  if(L.has("crown")) s+=`<path d="M32 30 L34 12 L42 22 L50 8 L58 22 L66 12 L68 30Z" fill="#ffd23f" stroke="#26214a" stroke-width="2"/>`;
  if(L.has("antenna")) s+=`<path d="M50 26 V10" stroke="#26214a" stroke-width="2.5"/><circle cx="50" cy="8" r="5" fill="#4cbfe6" stroke="#26214a" stroke-width="2"/>`;
  if(L.has("headset")) s+=`<path d="M20 56 Q20 22 50 22 Q80 22 80 56" fill="none" stroke="#26214a" stroke-width="5"/><rect x="14" y="50" width="12" height="20" rx="5" fill="#9966ff" stroke="#26214a" stroke-width="2"/><rect x="74" y="50" width="12" height="20" rx="5" fill="#9966ff" stroke="#26214a" stroke-width="2"/>`;
  return `<svg class="avsvg" viewBox="0 0 100 100" width="${size}" height="${size}" aria-hidden="true">${s}</svg>`;
}
const lookOf=id=>progOf(id).look||[];

/* Trang: Góc của em */
function vMe(){
  const k=kidById(S.who.kid), p=progOf(k.id), st=starsOf(k.id), have=new Set(badgesOf(k.id).map(b=>b.id)), look=new Set(lookOf(k.id));
  return `${header()}<button class="crumb" data-act="home">← Trang chính</button>
  <section class="me"><div class="mebig">${avatarSvg(k,[...look],150)}</div>
   <div><h1>Góc của ${k.name}</h1><p class="mestats"><span><b>${st}</b> sao</span><span><b>${streakOf(k.id)}</b> ngày liên tục</span><span><b>${have.size}</b>/${BADGES.length} huy hiệu</span></p>
   ${rankCard(k.id)}<h3>Đồ trang trí</h3><p class="muted">Gom sao để mở khóa. Nhấn để đeo hoặc tháo.</p>
   <div class="items">${ITEMS.map(it=>{const ok=st>=it.need,on=look.has(it.id);return `<button class="item${on?" on":""}" data-act="wear" data-id="${it.id}" ${ok?"":"disabled"}>${avatarSvg(k,[it.id],44)}<span>${it.name}</span><small>${ok?(on?"Đang đeo":"Đã mở"):"Cần "+it.need+" sao"}</small></button>`}).join("")}</div></div></section>
  <div class="sec-h"><h2>Con đường danh hiệu</h2><p>Gom sao để thăng hạng · mỗi danh hiệu có 3 bậc</p></div>${rankLadder(k.id)}
  <div class="sec-h"><h2>Huy hiệu</h2><p>Huy hiệu màu là em đã đạt được</p></div>
  <div class="medals">${BADGES.map(b=>medal(b,have.has(b.id))).join("")}</div>`;
}
/* Bảng xếp hạng */
function leaderboard(){
  const tab=S.lbTab||"week", ws=weekStart();
  const rows=KIDS().map(a=>({a,w:starsOf(a.id,ws),t:starsOf(a.id),s:streakOf(a.id)})).sort((x,y)=>tab==="week"?(y.w-x.w||y.t-x.t):(y.t-x.t));
  return `<div class="lb"><div class="lbhead"><h2>Bảng xếp hạng</h2><div class="tabs"><button data-act="lb" data-id="week" aria-pressed="${tab==="week"}">Tuần này</button><button data-act="lb" data-id="all" aria-pressed="${tab==="all"}">Tất cả</button></div></div>
   <ol class="lbl">${rows.map((r,i)=>`<li class="${S.who.kid===r.a.id?"self":""}"><span class="rank r${i+1}">${i+1}</span>${avatarSvg(r.a,lookOf(r.a.id),40)}<span class="lbn">${r.a.name}${S.who.kid===r.a.id?" (em)":""}<small>${rankIco(rankOfKid(r.a.id).r,14)} ${rankOfKid(r.a.id).name}</small></span><span class="lbs">${FLAME}${r.s}</span><span class="lbv"><b>${tab==="week"?r.w:r.t}</b> sao</span></li>`).join("")}</ol>
   <p class="muted small">${tab==="week"?"Tuần mới bắt đầu từ thứ Hai, ai cũng có cơ hội đứng đầu!":"Tổng số sao từ trước tới nay."}</p></div>`;
}
function weeklyCard(id){
  const p=progOf(id),w=curWC(),ws=weekStart(),n=Math.min(w.n,w.f(p,ws)),done=(p.wc||0)===ws;
  return `<div class="wc${done?" done":""}"><small>Thử thách tuần · +${STAR_WC} sao</small><h3>${w.t}</h3><div class="bar"><i style="width:${n/w.n*100}%;background:var(--scratch)"></i></div><span>${done?"Hoàn thành! Đã nhận "+STAR_WC+" sao":n+"/"+w.n}</span></div>`;
}


/* ===================== ĐỢT 5: BÀI NÂNG CAO ===================== */
const addSvg=(svg,extra)=>svg.replace(/<\/svg>$/,extra+"</svg>");
const MYB="#ff6680", PEN="#0fbd8c";

/* --- Máy tính --- */
function snip(){return W(screen(`<rect x="15" y="9" width="290" height="174" fill="#000" opacity=".35"/>`
  +`<rect x="110" y="16" width="100" height="24" rx="6" class="card"/>`+[0,1,2,3].map(i=>`<rect x="${118+i*22}" y="22" width="14" height="12" rx="2" class="${i===0?"hl":"soft2"}"/>`).join("")
  +`<rect x="70" y="64" width="150" height="80" fill="#fff" opacity=".9" class="xdash" style="stroke:var(--tim);stroke-width:2.5;stroke-dasharray:6 4"/>`+cur(214,138)
  +lbl(145,108,"Kéo chuột chọn vùng",13)))}
function toast(){return W(screen(`<rect x="170" y="100" width="128" height="54" rx="8" class="card"/>`+R(178,108,40,30,"stagebg",3)+spriteBall(198,123,8)+T(224,120,"Đã chụp",{a:"start",s:11,w:800})+T(224,136,"Nhấn để lưu",{a:"start",s:9,c:"txm"})+ringR(170,100,128,54)+cur(286,146)))}
function email(o={}){
  let s=R(6,6,308,188,"card",6)+`<rect x="7" y="7" width="306" height="20" rx="5" class="f-word"/>`+T(18,21,"Thư điện tử",{a:"start",s:10,w:800,c:"txw"});
  s+=`<rect x="14" y="34" width="70" height="24" rx="12" class="${o.hl==="compose"?"hl":"soft2"}"/>`+T(49,50,"Soạn thư",{s:10,w:800,c:o.hl==="compose"?"txk":"tx"});
  ["Hộp thư đến","Đã gửi","Thư nháp"].forEach((t,i)=>s+=T(18,80+i*20,t,{a:"start",s:10,w:i===0?800:500}));
  [0,1,2,3].forEach(i=>s+=R(92,34+i*30,214,24,"soft",4)+R(100,42+i*30,60,8,"soft2",2)+R(170,42+i*30,120,8,"soft2",2));
  if(o.hl==="compose") s+=ringR(14,34,70,24)+cur(70,52);
  if(o.compose){s+=R(120,40,190,150,"card",6)+`<rect x="121" y="41" width="188" height="18" rx="5" class="f-word"/>`+T(128,54,"Thư mới",{a:"start",s:9,w:800,c:"txw"});
    s+=T(128,76,"Đến:",{a:"start",s:9,c:"txm"})+T(152,76,"bome@gmail.com",{a:"start",s:10,w:700})+`<line class="ln1" x1="126" y1="82" x2="304" y2="82"/>`;
    s+=T(128,96,"Chủ đề:",{a:"start",s:9,c:"txm"})+T(164,96,"Bài tập Word của con",{a:"start",s:10,w:700})+`<line class="ln1" x1="126" y1="102" x2="304" y2="102"/>`;
    s+=T(128,118,"Con gửi bố mẹ thiệp sinh nhật ạ.",{a:"start",s:9.5})+(o.file?R(128,128,110,18,"soft",4)+T(134,141,"Thiep-sinh-nhat.docx",{a:"start",s:8.5,w:700}):"");
    s+=`<rect x="128" y="162" width="52" height="22" rx="11" fill="#2b5fb4"/>`+T(154,177,"Gửi",{s:11,w:800,c:"txw"})+`<path class="ln" fill="none" d="M196 166 l-6 8 a4 4 0 0 0 6 4 l8 -10 a6 6 0 0 0 -8 -6 l-8 10"/>`;
    if(o.hl==="to") s+=ringR(124,64,182,38);
    if(o.hl==="attach") s+=ring(198,172,13)+cur(202,176);
    if(o.hl==="send") s+=ringR(128,162,52,22)+cur(170,180);}
  return W(s);
}
function search(q,o={}){
  let b=R(30,74,260,26,"card",13)+T(46,92,q,{a:"start",s:12,w:700})+`<circle class="ln" fill="none" cx="272" cy="86" r="6"/><path class="ln" d="M276 90 l5 5"/>`;
  (o.res||[["Kết quả 1","vi.wikipedia.org"],["Kết quả 2","vnexpress.net"]]).forEach((r,i)=>{const y=114+i*34;b+=T(30,y,r[0],{a:"start",s:11,w:700,c:"txlink"})+T(30,y+13,r[1],{a:"start",s:9,c:"txok"})+R(30,y+18,220,5,"soft2",2)});
  if(o.ringQ) b+=ringR(30,74,260,26);
  if(o.ringUrl) b+=ringR(28,114+13-10,110,14);
  if(o.note) b+=lbl(160,186,o.note,12);
  return browser("google.com",{hl:false,body:b});
}
function zipIco(x,y){return fold(x,y)+[0,1,2,3].map(i=>`<rect x="${x+16}" y="${y+8+i*5}" width="6" height="3" class="ink"/>`).join("")}
function zipPic(mode){
  let s=win(10,10,300,178,"File Explorer");
  const files=["anh1.png","anh2.png","bai.docx"];
  if(mode!=="zip"&&mode!=="extract") files.forEach((f,i)=>{const x=30+i*80;s+=(mode==="select"||mode==="compress"?`<rect x="${x-8}" y="44" width="56" height="62" rx="4" class="selbg"/>`:"")+fileIco(x+6,50)+T(x+20,100,f,{s:9})});
  if(mode==="select") s+=cur(190,80)+lbl(160,150,"Giữ Ctrl + nhấp từng file",13);
  if(mode==="compress") s+=menu(140,70,["Open","Copy","Compress to ZIP file","Delete"],2,140)+cur(250,128);
  if(mode==="zip") s+=zipIco(40,50)+T(60,100,"Bai-nop.zip",{s:9,w:800})+lbl(190,80,"1 file gọn, dễ gửi",13);
  if(mode==="extract") s+=zipIco(40,50)+T(60,100,"Bai-nop.zip",{s:9,w:800})+cur(64,70)+menu(70,74,["Open","Extract All...","Delete"],1,120)+lbl(220,160,"Giải nén ra thư mục",12);
  return W(s);
}
function taskMgr(o={}){
  let s=win(10,10,300,178,"Task Manager")+T(24,52,"Ứng dụng",{a:"start",s:10,w:800})+T(220,52,"Trạng thái",{a:"start",s:10,w:800});
  [["Trình duyệt","Đang chạy"],["Trò chơi","Không phản hồi"],["Notepad","Đang chạy"]].forEach((r,i)=>{const y=62+i*26;
    s+=`<rect x="18" y="${y}" width="284" height="22" rx="4" class="${i===1&&o.sel?"hl":"soft"}"/>`+T(26,y+15,r[0],{a:"start",s:10,w:700,c:i===1&&o.sel?"txk":"tx"})+T(220,y+15,r[1],{a:"start",s:9.5,w:700,c:i===1?"txbad":"txm"})});
  if(o.sel) s+=cur(120,104);
  s+=`<rect x="226" y="158" width="72" height="22" rx="4" class="${o.end?"hl":"soft2"}"/>`+T(262,173,"End task",{s:10,w:800,c:o.end?"txk":"tx"});
  if(o.end) s+=ringR(226,158,72,22)+cur(288,176);
  return W(s);
}
function clipHist(){return W(screen(`<rect x="150" y="20" width="150" height="132" rx="8" class="card"/>`+T(160,38,"Lịch sử sao chép",{a:"start",s:10,w:800})
  +["Em thích tin học","bome@gmail.com","Bai tap cua An"].map((t,i)=>`<rect x="158" y="${48+i*32}" width="134" height="26" rx="4" class="${i===1?"hl":"soft"}"/>`+T(166,65+i*32,t,{a:"start",s:9.5,w:700,c:i===1?"txk":"tx"})).join("")+cur(270,88)))}

/* --- Scratch --- */
function stars(n=14){let s="";for(let i=0;i<n;i++){const x=30+((i*67)%260),y=50+((i*41)%120);s+=`<path transform="translate(${x} ${y}) scale(.7)" d="M0 -10 L3 -3 L10 -3 L4 2 L6 10 L0 5 L-6 10 L-4 2 L-10 -3 L-3 -3Z" fill="#ffd23f" stroke="#d99a00"/>`}return s}
const soundTab=()=>addSvg(scratchUI({}),ringR(136,32,58,16)+cur(170,44)+lbl(118,142,"Tab Âm thanh"));
const extBtn=()=>addSvg(scratchUI({}),`<rect x="8" y="172" width="22" height="18" rx="4" class="f-tim"/>`+T(19,185,"+",{s:13,w:800,c:"txw"})+ringR(8,172,22,18)+cur(24,186)+lbl(110,142,"Thêm tiện ích"));
function myBlockDlg(){return W(R(40,16,240,168,"card",10)+T(160,42,"Tạo một khối",{s:14,w:800})+`<rect x="90" y="60" width="140" height="40" rx="6" fill="${MYB}"/>`+R(104,70,112,20,"card",10)+T(160,84,"nhảy",{s:12,w:700})+ringR(104,70,112,20)
  +`<rect class="hl pulse" x="190" y="146" width="70" height="26" rx="13"/>`+T(225,163,"OK",{s:12,w:800,c:"txk"}))}
function penStage(){let s=R(14,36,292,154,"stagebg",8)+flagIco(234,8,true)+stopIco(270,9);
  let x=130,y=150,a=0,pts=[[x,y]];for(let i=0;i<6;i++){x+=55*Math.cos(a);y-=55*Math.sin(a);pts.push([x,y]);a+=Math.PI/3}
  s+=`<polyline fill="none" stroke="${PEN}" stroke-width="4" stroke-linejoin="round" points="${pts.map(p=>p.map(v=>v.toFixed(1)).join(",")).join(" ")}"/>`+spriteBall(130,150,12);return W(s)}

/* --- Word nâng cao --- */
function rib(btns,hl){let s=`<rect x="8" y="41" width="304" height="36" class="soft"/>`,x=14;btns.forEach((b,i)=>{const w=Math.max(54,b.length*5.4+14);s+=`<rect x="${x}" y="44" width="${w}" height="30" rx="3" class="${i===hl?"hl":"card"}"/>`+T(x+w/2,63,b,{s:8.5,w:700,c:i===hl?"txk":"tx"});
  if(i===hl) s+=ringR(x,44,w,30)+cur(x+w-8,70);x+=w+6});return s}
function wordX(o){
  const tab=["Home","Insert","Layout","References"].includes(o.tab)?o.tab:"Home";
  let base=wordWin({tab:tab==="Insert"?"Insert":"Home",tabName:o.tab,lines:o.lines||[],size:o.size,sel:o.sel});
  let x="";
  if(o.rib) x+=rib(o.rib,o.hl===undefined?-1:o.hl);
  if(o.tab&&o.tab!=="Home"){const i=["File","Home","Insert","Layout","References","View"].indexOf(o.tab);const TX=[14,44,80,118,158,214];x+=`<rect x="${8}" y="27" width="304" height="13" class="card" style="stroke:none"/>`+["File","Home","Insert","Layout","References","View"].map((t,j)=>T(TX[j],37,t,{a:"start",s:9,w:j===i?800:500})).join("")+`<rect x="${TX[i]-2}" y="38" width="${i===4?50:34}" height="2" class="f-tim"/>`;
    if(!o.rib&&o.tab!=="Insert") x+=`<rect x="8" y="41" width="304" height="36" class="soft"/>`}
  if(o.table){const [r,c]=o.table.size,cw=200/c;for(let i=0;i<r;i++)for(let j=0;j<c;j++){const xx=60+j*cw,yy=92+i*18;x+=`<rect x="${xx}" y="${yy}" width="${cw}" height="18" class="${i===0&&o.table.head?"xh":"xc"}" style="stroke:var(--ink)"/>`;const v=(o.table.data||[])[i]&&(o.table.data[i][j]||"");if(v)x+=T(xx+4,yy+13,v,{a:"start",s:8.5,w:i===0?800:500})}
    if(o.table.cur) x+=`<rect x="${60+o.table.cur[1]*cw}" y="${92+o.table.cur[0]*18}" width="${cw}" height="18" class="xsel" style="stroke:var(--tim)"/>`}
  if(o.grid){for(let i=0;i<4;i++)for(let j=0;j<6;j++)x+=`<rect x="${120+j*14}" y="${84+i*14}" width="12" height="12" class="${i<3&&j<3?"hl":"soft2"}"/>`;x+=T(162,148,"Bảng 3 x 3",{s:10,w:800,c:"txa"})+cur(158,124)}
  if(o.header) x+=`<line x1="52" y1="100" x2="268" y2="100" class="dash" style="stroke:var(--tim)"/>`+T(56,94,"Bài tập Tin học – An",{a:"start",s:9,w:700})+T(262,94,"Đầu trang",{a:"end",s:8,c:"txa"});
  if(o.footer) x+=`<line x1="52" y1="178" x2="268" y2="178" class="dash" style="stroke:var(--tim)"/>`+T(160,189,"Trang 1",{s:9,w:700})+T(262,189,"Chân trang",{a:"end",s:8,c:"txa"});
  if(o.toc) x+=T(60,100,"Mục lục",{a:"start",s:12,w:800})+[["1. Gia đình em","1"],["2. Sở thích","2"],["3. Ước mơ","3"]].map((r,i)=>T(60,120+i*16,r[0],{a:"start",s:9.5})+`<line x1="${130}" y1="${120+i*16}" x2="250" y2="${120+i*16}" class="dash" style="stroke-dasharray:1 3"/>`+T(262,120+i*16,r[1],{a:"end",s:9.5})).join("");
  if(o.styles){x+=`<rect x="8" y="41" width="304" height="36" class="soft"/>`+["Normal","Heading 1","Heading 2","Title"].map((t,i)=>`<rect x="${14+i*72}" y="44" width="66" height="30" rx="3" class="${i===1?"hl":"card"}"/>`+T(47+i*72,63,t,{s:i===1?10:9,w:i===1?800:500,c:i===1?"txk":"tx"})).join("")+ringR(86,44,66,30)+cur(140,70)}
  if(o.cols) x+=[0,1].map(c=>[0,1,2,3,4,5].map(i=>`<rect x="${58+c*108}" y="${96+i*13}" width="${96-(i%3)*10}" height="6" rx="2" class="soft2"/>`).join("")).join("");
  if(o.land) x+=`<rect x="48" y="82" width="224" height="110" class="soft"/><rect x="24" y="96" width="272" height="90" class="stagebg" style="stroke:var(--ink)"/>`+T(160,146,"Trang nằm ngang",{s:12,w:800,c:"txa"});
  if(o.margins) x+=`<rect x="70" y="96" width="180" height="88" class="dash" style="stroke:var(--tim)"/>`+T(160,144,"Lề trang",{s:11,w:800,c:"txa"});
  if(o.find) x+=R(100,92,200,96,"card",6)+T(110,110,"Tìm và Thay thế",{a:"start",s:10,w:800})+T(110,130,"Tìm:",{a:"start",s:9,c:"txm"})+R(150,120,140,16,"soft",3)+T(155,132,"meo",{a:"start",s:9,w:700})
    +T(110,152,"Thay bằng:",{a:"start",s:9,c:"txm"})+R(160,142,130,16,"soft",3)+T(165,154,"mèo",{a:"start",s:9,w:700})+`<rect x="208" y="164" width="82" height="18" rx="4" class="hl"/>`+T(249,177,"Replace All",{s:9,w:800,c:"txk"})+ringR(208,164,82,18);
  if(o.squiggle) x+=`<path d="M108 106 q3 3 6 0 t6 0 t6 0 t6 0 t6 0" fill="none" stroke="#e5383b" stroke-width="1.5"/>`+menu(110,112,["con mèo","con meo","Ignore"],0,96)+cur(160,128);
  if(o.wordart) x+=`<text x="160" y="130" text-anchor="middle" font-size="30" font-weight="900" fill="#ff8c1a" stroke="#c8374f" stroke-width="1.5" font-family="var(--display)">Sinh nhật vui!</text>`;
  if(o.shape) x+=`<path transform="translate(220 140)" d="M0 -26 L8 -8 L26 -8 L12 4 L17 24 L0 12 L-17 24 L-12 4 L-26 -8 L-8 -8Z" fill="#ffd23f" stroke="#d99a00" stroke-width="2"/>`+(o.shape==="draw"?cur(240,160)+`<rect x="194" y="114" width="52" height="50" class="dash" style="stroke:var(--tim)"/>`:"");
  if(o.note) x+=lbl(160,186,o.note,12);
  return addSvg(base,x);
}

/* --- Excel nâng cao --- */
function xOver(svg,o){let x="";
  Object.entries(o.fillc||{}).forEach(([a,c])=>{const p=xcell(a);x+=`<rect x="${p.x+1}" y="${p.y+1}" width="52" height="16" fill="${c}" opacity=".45"/>`});
  (o.filter||[]).forEach(a=>{const p=xcell(a);x+=`<rect x="${p.x+40}" y="${p.y+3}" width="12" height="12" rx="2" class="soft2"/><path d="M${p.x+43} ${p.y+8} l3 3 l3 -3" class="ln" fill="none"/>`});
  if(o.btn) x+=`<rect x="232" y="27" width="76" height="18" rx="3" class="${o.btnHl?"hl":"card"}"/>`+T(270,40,o.btn,{s:8.5,w:800,c:o.btnHl?"txk":"tx"})+(o.btnHl?ringR(232,27,76,18)+cur(296,42):"");
  if(o.dd) x+=menu(o.dd[0],o.dd[1],o.dd[2],o.dd[3],o.dd[4]||130)+cur(o.dd[0]+90,o.dd[1]+o.dd[3]*20+18);
  return addSvg(svg,x)}
const ex=(o,ov)=>xOver(excelWin(o),ov||{});
const SCORE={A1:"Tên",B1:"Điểm",C1:"Kết quả",A2:"An",B2:8,A3:"Bình",B3:4,A4:"Chi",B4:9,A5:"Dũng",B5:6};

LESSONS.push(
/* ---------- KỸ NĂNG MÁY TÍNH NÂNG CAO ---------- */
{id:"pc11",subj:"pc",lvl:"choi",title:"Chụp màn hình",min:4,
 intro:{young:"Thấy gì hay trên màn hình, em chụp lại như chụp ảnh bằng điện thoại vậy!",old:"Công cụ cắt màn hình của Windows chụp một vùng tùy chọn, ảnh được chép sẵn để dán vào Word, Paint, tin nhắn."},
 steps:[
  {v:keys(["Windows","Shift","S"],"Mở công cụ chụp"),t:"Nhấn cùng lúc <kbd>Windows</kbd> + <kbd>Shift</kbd> + <kbd>S</kbd>."},
  {v:snip(),t:"Màn hình tối lại. Kéo chuột chọn vùng muốn chụp."},
  {v:toast(),t:"Thông báo hiện ở góc phải. Nhấn vào để xem, vẽ và lưu ảnh."},
  {v:[keys(["Ctrl","V"],"Dán ảnh"),wordWin({lines:[{t:"Ảnh em chụp:"}],img:110})],t:"Hoặc mở Word, nhấn <kbd>Ctrl</kbd> + <kbd>V</kbd> để dán ảnh vừa chụp."}],
 check:{q:"Phím tắt chụp một vùng màn hình là gì?",o:["Windows + Shift + S","Ctrl + P","Alt + F4"],a:0}},
{id:"pc12",subj:"pc",lvl:"cay",title:"Gửi thư điện tử (email)",min:5,
 intro:{young:"Email là lá thư bay qua mạng, gửi đi là tới ngay! Mình gửi bài tập cho bố mẹ nhé.",old:"Một email gồm người nhận, chủ đề, nội dung và có thể đính kèm file. Đây là kỹ năng dùng hằng ngày ở trường và nơi làm việc."},
 steps:[
  {v:email({hl:"compose"}),t:"Mở hộp thư (ví dụ Gmail), nhấn <b>Soạn thư</b>."},
  {v:email({compose:true,hl:"to"}),t:"Ô <b>Đến</b>: email người nhận. Ô <b>Chủ đề</b>: thư nói về gì, thật ngắn."},
  {v:email({compose:true,hl:"attach",file:true}),t:"Nhấn hình <b>kẹp giấy</b> để đính kèm file bài tập."},
  {v:email({compose:true,hl:"send",file:true}),t:"Đọc lại một lượt rồi nhấn <b>Gửi</b>.",tip:"Chỉ gửi thư cho người quen. Thư lạ đòi mật khẩu thì báo bố mẹ."}],
 check:{q:"Ô Chủ đề của email dùng để làm gì?",o:["Ghi địa chỉ người nhận","Cho biết thư nói về việc gì","Đính kèm file"],a:1}},
{id:"pc13",subj:"pc",lvl:"cay",title:"Tìm kiếm thông minh trên mạng",min:5,
 intro:{young:"Mạng internet có cả tỷ trang. Biết vài mẹo tìm kiếm là em tìm ra điều mình cần nhanh như thám tử!",old:"Từ khóa ngắn, dấu ngoặc kép, dấu trừ và kiểm tra nguồn giúp tìm thông tin nhanh và đáng tin."},
 steps:[
  {v:search("cách vẽ con mèo đơn giản",{ringQ:true,note:"Từ khóa ngắn, rõ ràng"}),t:"Gõ vài từ khóa chính, không cần viết cả câu dài."},
  {v:search('"hệ mặt trời" cho trẻ em',{ringQ:true,note:"Ngoặc kép: đúng cụm từ"}),t:"Đặt cụm từ trong <b>ngoặc kép</b> để tìm đúng cụm đó."},
  {v:search("khủng long -phim",{ringQ:true,note:"Dấu trừ: bỏ bớt kết quả"}),t:"Dấu <b>trừ</b> trước một từ để bỏ kết quả có từ đó."},
  {v:search("khủng long ăn gì",{ringUrl:true,res:[["Khủng long – Wikipedia","vi.wikipedia.org"],["Bí mật khủng long","trang-la-123.xyz"]],note:"Xem tên trang web"}),t:"Xem <b>tên trang</b> bên dưới mỗi kết quả. Ưu tiên trang uy tín.",tip:"Đừng tin ngay. So sánh 2–3 trang khác nhau."}],
 check:{q:"Muốn tìm đúng cụm “bánh chưng xanh”, em gõ thế nào?",o:["bánh chưng xanh -","\"bánh chưng xanh\"","bánh + chưng + xanh"],a:1}},
{id:"pc14",subj:"pc",lvl:"rung",title:"Nén và giải nén file",min:4,
 intro:{young:"Nhiều file lộn xộn thì gói lại thành một gói quà nhỏ gọn để gửi đi!",old:"File .zip gom nhiều file thành một, thường nhỏ hơn, tiện gửi email hoặc nộp bài."},
 steps:[
  {v:zipPic("select"),t:"Chọn nhiều file: giữ <kbd>Ctrl</kbd> và nhấp từng file."},
  {v:zipPic("compress"),t:"Nhấp phải → <b>Compress to ZIP file</b>."},
  {v:zipPic("zip"),t:"Được một file .zip. Đặt tên rồi gửi đi."},
  {v:zipPic("extract"),t:"Nhận file zip: nhấp phải → <b>Extract All</b> để lấy file ra."}],
 check:{q:"Nhận được file .zip, muốn xem file bên trong thì làm gì?",o:["Xóa đi","Extract All (giải nén)","Đổi tên"],a:1}},
{id:"pc15",subj:"pc",lvl:"rung",title:"Máy bị đơ? Dùng Task Manager",min:4,
 intro:{young:"Có lúc một chương trình bị 'ngủ gật', bấm gì cũng không được. Mình có cách đánh thức máy mà không cần tắt nguồn!",old:"Task Manager cho thấy các chương trình đang chạy và đóng chương trình bị treo (Không phản hồi)."},
 steps:[
  {v:keys(["Ctrl","Shift","Esc"],"Mở Task Manager"),t:"Nhấn <kbd>Ctrl</kbd> + <kbd>Shift</kbd> + <kbd>Esc</kbd>."},
  {v:taskMgr({sel:true}),t:"Tìm chương trình ghi <b>Không phản hồi</b> (Not responding), nhấp chọn."},
  {v:taskMgr({sel:true,end:true}),t:"Nhấn <b>End task</b>. Chương trình bị đóng, máy chạy lại bình thường.",tip:"Bài chưa lưu sẽ mất, nên nhớ Ctrl + S thường xuyên."}],
 check:{q:"Khi một chương trình bị treo, cách an toàn là gì?",o:["Rút điện ngay","Mở Task Manager, chọn End task","Đập bàn phím"],a:1}},
{id:"pc16",subj:"pc",lvl:"rung",title:"Phím tắt cao thủ",min:5,
 intro:{young:"Cao thủ máy tính không cần chuột nhiều đâu. Mình học thêm 5 phím tắt siêu tiện nhé!",old:"Năm phím tắt nâng cao giúp làm việc nhanh và an toàn hơn."},
 steps:[
  {v:keys(["Windows","L"],"Khóa máy khi rời đi"),t:"Rời khỏi máy? <kbd>Windows</kbd> + <kbd>L</kbd> để khóa màn hình."},
  {v:[keys(["Windows","V"],"Lịch sử sao chép"),clipHist()],t:"<kbd>Windows</kbd> + <kbd>V</kbd>: chọn lại những thứ đã sao chép trước đó.",tip:"Lần đầu dùng, nhấn Turn on để bật."},
  {v:keys(["Ctrl","F"],"Tìm chữ trong trang"),t:"<kbd>Ctrl</kbd> + <kbd>F</kbd>: tìm một chữ trong trang web hay tài liệu."},
  {v:keys(["Ctrl","Shift","T"],"Mở lại tab lỡ đóng"),t:"Lỡ đóng tab trình duyệt? <kbd>Ctrl</kbd> + <kbd>Shift</kbd> + <kbd>T</kbd> mở lại."},
  {v:keys(["Ctrl","+"],"Phóng to · Ctrl và - để thu nhỏ"),t:"Chữ nhỏ quá? <kbd>Ctrl</kbd> + <kbd>+</kbd> để phóng to."}],
 check:{q:"Rời khỏi máy một lát, em nên nhấn gì?",o:["Windows + L","Ctrl + Z","Windows + D"],a:0}},

/* ---------- SCRATCH NÂNG CAO ---------- */
{id:"sc14",subj:"scratch",lvl:"choi",title:"Âm thanh và âm nhạc",min:5,
 intro:{young:"Trò chơi có tiếng kêu, có nhạc mới vui! Mình cho nhân vật kêu và chơi trống nhé.",old:"Thêm âm thanh có sẵn, và dùng tiện ích Âm nhạc để chơi nốt, chơi trống theo nhịp."},
 steps:[
  {v:soundTab(),t:"Mở tab <b>Âm thanh</b> để nghe và chọn âm thanh."},
  {v:blocks([HAT_FLAG,{t:"phát âm thanh [Meo] đến hết",c:SND,nw:true}]),t:`Nhóm <b>Âm thanh</b> (hồng): gắn ${B("phát âm thanh … đến hết",SND)}.`},
  {v:extBtn(),t:"Nhấn nút <b>Thêm tiện ích</b> ở góc dưới bên trái, chọn <b>Âm nhạc</b>."},
  {v:blocks([HAT_FLAG,{k:"c",t:"lặp lại [4]",c:CTL,in:[{t:"chơi trống [Trống lớn] trong [0.5] nhịp",c:PEN,nw:true},{t:"chơi nốt [60] trong [0.5] nhịp",c:PEN,nw:true}]}]),t:"Chơi trống và nốt nhạc. Thử đổi số 60 thành 64, 67."}],
 check:{q:"Muốn có khối chơi trống, em cần làm gì?",o:["Thêm tiện ích Âm nhạc","Đổi phông nền","Tạo biến"],a:0}},
{id:"sc11",subj:"scratch",lvl:"cay",title:"Phát tin: nhân vật nói chuyện",min:5,
 intro:{young:"Hai nhân vật muốn nói chuyện lần lượt. Bạn này nói xong thì 'gọi loa' báo đến lượt bạn kia!",old:"Phát tin (broadcast) gửi tín hiệu tới mọi nhân vật. Nhân vật nào có khối 'khi nhận tin' sẽ bắt đầu chạy."},
 steps:[
  {v:blocks([HAT_FLAG,{t:"nói [Chào bạn!] trong [2] giây",c:LOOK},{t:"phát tin [đến lượt bạn]",c:EVT,nw:true}]),t:`Nhân vật 1: nói xong thì ${B("phát tin đến lượt bạn",EVT)}.`},
  {v:blocks([{k:"hat",t:"khi nhận tin [đến lượt bạn]",c:EVT,nw:true},{t:"nói [Chào! Mình là Rô-bốt] trong [2] giây",c:LOOK}]),t:`Nhân vật 2: ${B("khi nhận tin đến lượt bạn",EVT)} thì trả lời.`},
  {v:stage({two:true,flag:true,say:"Chào bạn!",sx:100}),t:"Nhấn cờ: hai bạn nói chuyện lần lượt, không bị chen nhau.",tip:"Tạo tin mới: mở ô chọn trong khối phát tin → Tin nhắn mới."}],
 check:{q:"Khối nào bắt đầu chạy khi có tin được phát?",o:["khi bấm vào lá cờ xanh","khi nhận tin …","đợi 1 giây"],a:1}},
{id:"sc16",subj:"scratch",lvl:"cay",title:"Bút vẽ: vẽ hình bằng code",min:5,
 intro:{young:"Nhân vật cầm bút đi tới đâu là vẽ tới đó. Mình vẽ hình lục giác thật đẹp!",old:"Tiện ích Bút vẽ (Pen) để nhân vật để lại nét vẽ khi di chuyển, kết hợp vòng lặp tạo hình học."},
 steps:[
  {v:extBtn(),t:"Thêm tiện ích <b>Bút vẽ</b> (Pen)."},
  {v:blocks([HAT_FLAG,{t:"xóa tất cả",c:PEN,nw:true},{t:"đặt bút xuống",c:PEN,nw:true}]),t:"Xóa hình cũ rồi đặt bút xuống để bắt đầu vẽ."},
  {v:blocks([HAT_FLAG,{t:"xóa tất cả",c:PEN},{t:"đặt bút xuống",c:PEN},{k:"c",t:"lặp lại [6]",c:CTL,nw:true,in:[{t:"di chuyển [80] bước",c:MOV},{t:"xoay ↺ [60] độ",c:MOV}]}]),t:"Lặp 6 lần: đi 80 bước, xoay 60 độ."},
  {v:penStage(),t:"Nhấn cờ: được hình lục giác!",tip:"Thử lặp 5 lần, xoay 72 độ xem ra hình gì."}],
 check:{q:"Vẽ hình vuông cần lặp mấy lần, xoay bao nhiêu độ?",o:["4 lần, 90 độ","6 lần, 60 độ","3 lần, 90 độ"],a:0}},
{id:"sc12",subj:"scratch",lvl:"rung",title:"Nhân bản: mưa sao băng",min:5,
 intro:{young:"Một ngôi sao biết tự nhân bản thành cả trăm ngôi sao rơi đầy trời!",old:"Bản sao (clone) cho phép một nhân vật tạo ra nhiều bản giống hệt, mỗi bản chạy chương trình riêng."},
 steps:[
  {v:blocks([HAT_FLAG,{t:"ẩn",c:LOOK},{k:"c",t:"liên tục",c:CTL,in:[{t:"tạo bản sao của [bản thân tôi]",c:CTL,nw:true},{t:"đợi [0.3] giây",c:CTL}]}]),t:"Ngôi sao gốc ẩn đi và liên tục tạo bản sao."},
  {v:blocks([{k:"hat",t:"khi tôi bắt đầu là một bản sao",c:CTL,nw:true},{t:"đi tới x: [ngẫu nhiên] y: [170]",c:MOV},{t:"hiện",c:LOOK}]),t:`Mỗi bản sao: ${B("khi tôi bắt đầu là một bản sao",CTL)} → lên trời và hiện ra.`},
  {v:blocks([{k:"c",t:"lặp lại cho đến khi {y < -170}",c:CTL,in:[{t:"thay đổi y một lượng [-4]",c:MOV}]},{t:"xóa bản sao này",c:CTL,nw:true}]),t:"Rơi xuống tới đáy thì <b>xóa bản sao này</b>."},
  {v:addSvg(stage({flag:true,sx:280,sy:170}),stars(16)),t:"Nhấn cờ: mưa sao băng!",tip:"Luôn xóa bản sao khi xong việc, không máy sẽ chậm."}],
 check:{q:"Vì sao cần 'xóa bản sao này'?",o:["Để máy không bị chậm vì quá nhiều bản sao","Để đổi màu","Để tạo điểm"],a:0}},
{id:"sc13",subj:"scratch",lvl:"rung",title:"Tự tạo khối lệnh của em",min:5,
 intro:{young:"Em có thể tự phát minh ra khối lệnh mới, ví dụ khối 'nhảy'. Dùng bao nhiêu lần cũng được!",old:"Khối của tôi (My Blocks) gom nhiều lệnh thành một khối có tên, giống hàm trong các ngôn ngữ lập trình."},
 steps:[
  {v:myBlockDlg(),t:"Nhóm <b>Khối của tôi</b> → <b>Tạo một khối</b>, đặt tên <b>nhảy</b>."},
  {v:blocks([{k:"hat",t:"định nghĩa nhảy",c:MYB,nw:true},{t:"thay đổi y một lượng [60]",c:MOV},{t:"đợi [0.3] giây",c:CTL},{t:"thay đổi y một lượng [-60]",c:MOV}]),t:"Viết các lệnh dưới khối <b>định nghĩa nhảy</b>."},
  {v:blocks([{k:"hat",t:"khi bấm phím [phím trắng]",c:EVT},{t:"nhảy",c:MYB,nw:true}]),t:`Giờ chỉ cần dùng khối ${B("nhảy",MYB)}. Bấm phím cách thử!`,tip:"Khối tự tạo giúp chương trình ngắn và dễ đọc."}],
 check:{q:"Lợi ích của tự tạo khối là gì?",o:["Viết một lần, dùng nhiều lần","Làm nhân vật to hơn","Đổi phông nền"],a:0}},
{id:"sc15",subj:"scratch",lvl:"rung",title:"Dự án: trò chơi nhiều màn",min:5,
 intro:{young:"Trò chơi xịn thì có màn 1, màn 2, càng lên càng khó! Mình nâng cấp trò hứng táo nhé.",old:"Dùng biến, phông nền và phát tin để chuyển màn và tăng độ khó."},
 steps:[
  {v:blocks([HAT_FLAG,{t:"chuyển sang phông nền [Màn 1]",c:LOOK},{t:"đặt [Tốc độ] thành [-4]",c:VAR,nw:true}]),t:"Tạo biến <b>Tốc độ</b>. Màn 1: táo rơi chậm."},
  {v:blocks([{k:"c",t:"liên tục",c:CTL,in:[{k:"c",t:"nếu {Điểm = 10} thì",c:CTL,nw:true,in:[{t:"chuyển sang phông nền [Màn 2]",c:LOOK},{t:"đặt [Tốc độ] thành [-8]",c:VAR}]}]}]),t:"Đủ 10 điểm: sang <b>Màn 2</b>, táo rơi nhanh gấp đôi."},
  {v:blocks([{k:"c",t:"liên tục",c:CTL,in:[{t:"thay đổi y một lượng [Tốc độ]",c:MOV,nw:true}]}]),t:"Ở quả táo: rơi theo biến <b>Tốc độ</b> thay vì số cố định."},
  {v:blocks([{k:"hat",t:"khi phông nền chuyển thành [Màn 2]",c:EVT,nw:true},{t:"nói [Màn 2! Cố lên!] trong [2] giây",c:LOOK}]),t:"Thêm lời chúc khi sang màn mới. Em tự thêm Màn 3 nhé!"}],
 check:{q:"Biến Tốc độ giúp gì cho trò chơi?",o:["Đổi độ khó theo từng màn","Đổi tên nhân vật","Lưu dự án"],a:0}},

/* ---------- WORD NÂNG CAO ---------- */
{id:"wd9",subj:"word",lvl:"cay",title:"Kẻ bảng: thời khóa biểu",min:5,
 intro:{young:"Mình kẻ bảng thời khóa biểu thật gọn, không cần thước kẻ!",old:"Bảng (Table) sắp xếp thông tin theo hàng và cột, dùng cho thời khóa biểu, danh sách, so sánh."},
 steps:[
  {v:wordX({tab:"Insert",rib:["Table","Pictures","Shapes","WordArt"],hl:0}),t:"Thẻ <b>Insert</b> → <b>Table</b>."},
  {v:wordX({tab:"Insert",rib:["Table","Pictures","Shapes","WordArt"],grid:true}),t:"Rê chuột chọn số ô: 3 cột, 3 hàng. Nhấp để chèn."},
  {v:wordX({lines:[{t:"Thời khóa biểu",b:true}],table:{size:[4,3],head:true,data:[["Thứ","Sáng","Chiều"],["Hai","Toán","Vẽ"],["Ba","Tiếng Việt",""]],cur:[2,2]}}),t:"Gõ chữ vào ô. Nhấn <kbd>Tab</kbd> để sang ô tiếp theo.",tip:"Ở ô cuối cùng nhấn Tab sẽ tự thêm hàng mới."}],
 check:{q:"Trong bảng, phím nào để sang ô bên cạnh?",o:["Tab","Enter","Esc"],a:0}},
{id:"wd10",subj:"word",lvl:"cay",title:"Hình khối và chữ nghệ thuật",min:4,
 intro:{young:"Thêm ngôi sao, trái tim và chữ thật kêu cho tấm thiệp lung linh!",old:"Shapes chèn hình vẽ; WordArt tạo chữ trang trí có hiệu ứng."},
 steps:[
  {v:wordX({tab:"Insert",rib:["Table","Pictures","Shapes","WordArt"],hl:2}),t:"Thẻ <b>Insert</b> → <b>Shapes</b>, chọn hình ngôi sao."},
  {v:wordX({tab:"Insert",shape:"draw",lines:[{t:"Thiệp mừng",b:true,al:"c"}]}),t:"Kéo chuột trên trang để vẽ ngôi sao."},
  {v:wordX({tab:"Insert",rib:["Table","Pictures","Shapes","WordArt"],hl:3}),t:"<b>WordArt</b>: chọn một kiểu chữ đẹp."},
  {v:wordX({tab:"Insert",wordart:true,shape:true}),t:"Gõ chữ. Kéo để đặt chỗ em thích."}],
 check:{q:"Muốn chèn ngôi sao, em vào đâu?",o:["Insert → Shapes","Home → B","File → Save"],a:0}},
{id:"wd14",subj:"word",lvl:"cay",title:"Sửa chính tả và thay chữ hàng loạt",min:4,
 intro:{young:"Word là cô giáo kiểm tra chính tả: chữ nào sai sẽ có gạch đỏ ngoằn ngoèo!",old:"Gạch đỏ báo lỗi chính tả. Tìm và Thay thế (Ctrl+H) sửa một chữ ở mọi chỗ cùng lúc."},
 steps:[
  {v:wordX({lines:[{t:"Nhà em có con meo"}],squiggle:true}),t:"Chữ có <b>gạch đỏ</b>: nhấp phải, chọn chữ đúng."},
  {v:keys(["Ctrl","H"],"Tìm và Thay thế"),t:"Viết sai một chữ ở nhiều chỗ? Nhấn <kbd>Ctrl</kbd> + <kbd>H</kbd>."},
  {v:wordX({lines:[{t:"meo đen, meo trắng"}],find:true}),t:"Ô Tìm: chữ sai. Ô Thay bằng: chữ đúng. Nhấn <b>Replace All</b>."}],
 check:{q:"Phím tắt mở hộp Tìm và Thay thế là gì?",o:["Ctrl + H","Ctrl + F4","Ctrl + T"],a:0}},
{id:"wd11",subj:"word",lvl:"rung",title:"Đầu trang, chân trang, số trang",min:4,
 intro:{young:"Bài dài nhiều trang thì đánh số trang để không lẫn lộn!",old:"Header/Footer lặp lại trên mọi trang: ghi tên bài, tên học sinh, số trang."},
 steps:[
  {v:wordX({tab:"Insert",rib:["Header","Footer","Page Number"],hl:0}),t:"Thẻ <b>Insert</b> → <b>Header</b> → chọn kiểu đơn giản."},
  {v:wordX({tab:"Insert",header:true,lines:[{t:""},{t:"Nội dung bài..."}]}),t:"Gõ tên bài và tên em vào đầu trang."},
  {v:wordX({tab:"Insert",rib:["Header","Footer","Page Number"],hl:2}),t:"<b>Page Number</b> → Bottom of Page: số trang ở chân trang."},
  {v:wordX({tab:"Insert",header:true,footer:true,lines:[{t:""},{t:"Nội dung bài..."}]}),t:"Mọi trang đều có đầu trang và số trang. Nhấp đúp vào thân bài để quay lại."}],
 check:{q:"Số trang thường đặt ở đâu?",o:["Chân trang","Giữa bài","Trong bảng"],a:0}},
{id:"wd12",subj:"word",lvl:"rung",title:"Tiêu đề chuẩn và mục lục tự động",min:5,
 intro:{young:"Word có thể tự làm mục lục cho em, không cần ngồi chép từng dòng!",old:"Dùng kiểu Heading cho các đề mục, rồi References → Table of Contents tạo mục lục tự động."},
 steps:[
  {v:wordX({styles:true,lines:[{t:"Gia đình em",sz:14,b:true}],sel:0}),t:"Chọn dòng đề mục, nhấp kiểu <b>Heading 1</b> ở thẻ Home."},
  {v:wordX({tab:"References",rib:["Table of Contents","Update Table"],hl:0}),t:"Nhấp đầu trang, vào thẻ <b>References</b> → <b>Table of Contents</b>."},
  {v:wordX({tab:"References",toc:true}),t:"Mục lục tự hiện, có cả số trang!"},
  {v:wordX({tab:"References",rib:["Table of Contents","Update Table"],hl:1}),t:"Sửa bài xong, nhấn <b>Update Table</b> để mục lục cập nhật."}],
 check:{q:"Mục lục tự động lấy các đề mục có kiểu gì?",o:["Heading","Chữ đỏ","Chữ nghiêng"],a:0}},
{id:"wd13",subj:"word",lvl:"rung",title:"Bố cục trang: lề, khổ ngang, chia cột",min:4,
 intro:{young:"Làm báo tường thì cần trang nằm ngang và chữ chia cột như tờ báo thật!",old:"Thẻ Layout chỉnh lề (Margins), hướng giấy (Orientation) và chia cột (Columns)."},
 steps:[
  {v:wordX({tab:"Layout",rib:["Margins","Orientation","Size","Columns"],hl:0}),t:"Thẻ <b>Layout</b> → <b>Margins</b>: chọn lề hẹp hoặc rộng."},
  {v:wordX({tab:"Layout",rib:["Margins","Orientation","Size","Columns"],land:true}),t:"<b>Orientation</b> → <b>Landscape</b>: trang nằm ngang."},
  {v:wordX({tab:"Layout",rib:["Margins","Orientation","Size","Columns"],hl:3}),t:"<b>Columns</b> → <b>Two</b>: chữ chia thành 2 cột."},
  {v:wordX({tab:"Layout",cols:true}),t:"Trông như một tờ báo nhỏ rồi!"}],
 check:{q:"Muốn trang giấy nằm ngang, em chọn gì?",o:["Orientation → Landscape","Columns → Two","Margins → Wide"],a:0}},

/* ---------- EXCEL NÂNG CAO ---------- */
{id:"ex9",subj:"excel",lvl:"cay",title:"Định dạng tiền và phần trăm",min:4,
 intro:{young:"Số tiền nên có dấu chấm cho dễ đọc, như 50.000 đồng. Excel làm giúp em!",old:"Định dạng số không đổi giá trị, chỉ đổi cách hiển thị: tiền tệ, phần trăm, số chữ số thập phân."},
 steps:[
  {v:ex({sel:"B2",cells:{A1:"Món",B1:"Giá",A2:"Bút",B2:"5000",A3:"Vở",B3:"12000"},bold:["A1","B1"]},{btn:"Number ▾",btnHl:true}),t:"Chọn các ô tiền, nhấn ô định dạng <b>Number</b>."},
  {v:ex({sel:"B2",cells:{A1:"Món",B1:"Giá",A2:"Bút",B2:"5.000 ₫",A3:"Vở",B3:"12.000 ₫"},bold:["A1","B1"]},{btn:"Number ▾",dd:[200,46,["General","Number","Currency","Percentage"],2,100]}),t:"Chọn <b>Currency</b> (tiền tệ): có dấu chấm và ký hiệu tiền."},
  {v:ex({sel:"B2",cells:{A1:"Môn",B1:"Đúng",A2:"Toán",B2:"80%",A3:"Tiếng Việt",B3:"95%"},bold:["A1","B1"]},{btn:"%  Percent",btnHl:true}),t:"Nút <b>%</b>: số 0,8 hiện thành 80%."}],
 check:{q:"Định dạng số có làm thay đổi giá trị trong ô không?",o:["Có","Không, chỉ đổi cách hiển thị"],a:1}},
{id:"ex10",subj:"excel",lvl:"rung",title:"Hàm IF: Đạt hay chưa đạt",min:5,
 intro:{young:"Excel biết tự chấm bài: điểm từ 5 trở lên là Đạt, dưới 5 là cố gắng thêm!",old:"=IF(điều kiện; giá trị nếu đúng; giá trị nếu sai) giúp bảng tính tự quyết định."},
 steps:[
  {v:ex({sel:"C2",fx:'=IF(B2>=5,"Đạt","Chưa đạt")',cells:Object.assign({},SCORE,{C2:"=IF(B2>=5,…"}),bold:["A1","B1","C1"],red:["C2"]}),t:'Ô C2 gõ: <code>=IF(B2&gt;=5,"Đạt","Chưa đạt")</code>.'},
  {v:ex({sel:"C2",fill:"C5",cells:Object.assign({},SCORE,{C2:"Đạt"}),bold:["A1","B1","C1"]}),t:"Nhấn Enter, rồi kéo chấm vuông xuống tới C5."},
  {v:ex({sel:"C5",cells:Object.assign({},SCORE,{C2:"Đạt",C3:"Chưa đạt",C4:"Đạt",C5:"Đạt"}),bold:["A1","B1","C1"]}),t:"Excel tự chấm cho cả bảng!",tip:"Máy tính dùng dấu phẩy hay chấm phẩy giữa các phần tùy cài đặt. Nếu báo lỗi, thử dấu ;"}],
 check:{q:'=IF(B2>=5,"Đạt","Chưa đạt") ra gì khi B2 = 4?',o:["Đạt","Chưa đạt","4"],a:1}},
{id:"ex13",subj:"excel",lvl:"rung",title:"COUNTIF: đếm theo điều kiện",min:4,
 intro:{young:"Có bao nhiêu bạn Đạt? Excel đếm hộ em trong một giây!",old:"COUNTIF đếm số ô thỏa một điều kiện trong một vùng."},
 steps:[
  {v:ex({sel:"B6",range:"C2:C5",fx:'=COUNTIF(C2:C5,"Đạt")',cells:Object.assign({},SCORE,{C2:"Đạt",C3:"Chưa đạt",C4:"Đạt",C5:"Đạt",A6:"Số bạn đạt",B6:3}),bold:["A1","B1","C1","A6"]}),t:'<code>=COUNTIF(C2:C5,"Đạt")</code> đếm được 3 bạn.'},
  {v:ex({sel:"B6",range:"B2:B5",fx:'=COUNTIF(B2:B5,">=8")',cells:Object.assign({},SCORE,{A6:"Điểm giỏi",B6:2}),bold:["A1","B1","A6"]}),t:'Đếm số bạn điểm từ 8: <code>=COUNTIF(B2:B5,"&gt;=8")</code>.'}],
 check:{q:"COUNTIF dùng để làm gì?",o:["Cộng các số","Đếm ô thỏa điều kiện","Tìm số lớn nhất"],a:1}},
{id:"ex11",subj:"excel",lvl:"rung",title:"Sắp xếp và lọc dữ liệu",min:5,
 intro:{young:"Xếp các bạn từ điểm cao xuống thấp, hay chỉ xem những bạn Đạt, bấm vài cái là xong!",old:"Sort sắp xếp thứ tự; Filter ẩn bớt các hàng không thỏa điều kiện mà không xóa dữ liệu."},
 steps:[
  {v:ex({sel:"A1",range:"A1:C5",cells:Object.assign({},SCORE,{C2:"Đạt",C3:"Chưa đạt",C4:"Đạt",C5:"Đạt"}),bold:["A1","B1","C1"]},{btn:"Sort & Filter",btnHl:true}),t:"Chọn cả bảng, nhấn <b>Sort &amp; Filter</b> → <b>Filter</b>."},
  {v:ex({cells:Object.assign({},SCORE,{C2:"Đạt",C3:"Chưa đạt",C4:"Đạt",C5:"Đạt"}),bold:["A1","B1","C1"]},{filter:["A1","B1","C1"],dd:[90,100,["Sort Largest to Smallest","Sort Smallest to Largest"],0,150]}),t:"Nhấn mũi tên ở cột Điểm → <b>Sort Largest to Smallest</b>."},
  {v:ex({cells:{A1:"Tên",B1:"Điểm",C1:"Kết quả",A2:"Chi",B2:9,C2:"Đạt",A3:"An",B3:8,C3:"Đạt",A4:"Dũng",B4:6,C4:"Đạt"},bold:["A1","B1","C1"]},{filter:["A1","B1","C1"]}),t:"Lọc cột Kết quả chỉ chọn <b>Đạt</b>: bảng chỉ còn những bạn đạt.",tip:"Bỏ lọc: nhấn mũi tên → Clear Filter."}],
 check:{q:"Lọc (Filter) có xóa các hàng bị ẩn không?",o:["Có, xóa luôn","Không, chỉ tạm ẩn"],a:1}},
{id:"ex12",subj:"excel",lvl:"rung",title:"Tô màu tự động",min:4,
 intro:{young:"Điểm cao tự tô xanh, điểm thấp tự tô đỏ, như có phép thuật!",old:"Định dạng có điều kiện (Conditional Formatting) tự tô màu ô theo giá trị."},
 steps:[
  {v:ex({range:"B2:B5",sel:"B2",cells:SCORE,bold:["A1","B1"]},{btn:"Conditional ▾",btnHl:true}),t:"Chọn cột Điểm, nhấn <b>Conditional Formatting</b>."},
  {v:ex({range:"B2:B5",sel:"B2",cells:SCORE,bold:["A1","B1"]},{btn:"Conditional ▾",dd:[176,46,["Greater Than...","Less Than...","Between..."],0,120]}),t:"<b>Highlight Cells Rules</b> → <b>Greater Than</b>, gõ 7, chọn màu xanh."},
  {v:ex({cells:SCORE,bold:["A1","B1"]},{fillc:{B2:"#2fb24c",B4:"#2fb24c",B3:"#e5383b"}}),t:"Thêm luật <b>Less Than</b> 5 màu đỏ. Bảng tự tô màu!",tip:"Đổi điểm trong ô, màu tự đổi theo."}],
 check:{q:"Đổi điểm 4 thành 9, ô đó sẽ thế nào?",o:["Vẫn đỏ","Tự đổi sang xanh","Mất màu luôn"],a:1}},
{id:"ex14",subj:"excel",lvl:"rung",title:"Dự án: sổ tiết kiệm của em",min:5,
 intro:{young:"Mình làm sổ ghi tiền lì xì và tiền tiêu vặt, xem còn bao nhiêu để mua món đồ mơ ước!",old:"Dự án tổng hợp: định dạng tiền, công thức số dư cộng dồn, SUM và biểu đồ."},
 steps:[
  {v:ex({cells:{A1:"Ngày",B1:"Thu",C1:"Chi",D1:"Còn lại",A2:"1/2",B2:"200.000",A3:"5/2",C3:"30.000",A4:"9/2",B4:"50.000"},bold:["A1","B1","C1","D1"]}),t:"Kẻ bảng: Ngày, Thu, Chi, Còn lại. Định dạng tiền cho cột số."},
  {v:ex({sel:"D2",fx:"=B2-C2",cells:{A1:"Ngày",B1:"Thu",C1:"Chi",D1:"Còn lại",A2:"1/2",B2:"200.000",A3:"5/2",C3:"30.000",A4:"9/2",B4:"50.000",D2:"200.000"},bold:["A1","B1","C1","D1"]}),t:"Ô D2: <code>=B2-C2</code>."},
  {v:ex({sel:"D3",fx:"=D2+B3-C3",fill:"D4",cells:{A1:"Ngày",B1:"Thu",C1:"Chi",D1:"Còn lại",A2:"1/2",B2:"200.000",A3:"5/2",C3:"30.000",A4:"9/2",B4:"50.000",D2:"200.000",D3:"170.000"},bold:["A1","B1","C1","D1"]}),t:"Ô D3: <code>=D2+B3-C3</code> (còn lại hôm trước + thu − chi). Kéo xuống."},
  {v:ex({tab:"Insert",cells:{A1:"Ngày",B1:"Thu",C1:"Chi",D1:"Còn lại",A2:"1/2",B2:"200.000",A3:"5/2",C3:"30.000",A4:"9/2",B4:"50.000",D2:"200.000",D3:"170.000",D4:"220.000"},bold:["A1","B1","C1","D1"],chart:[200,170,220]}),t:"Vẽ biểu đồ cột Còn lại. Em tiết kiệm được ngày càng nhiều!",tip:"Đặt mục tiêu: mua gì, cần bao nhiêu tiền, khi nào đủ?"}],
 check:{q:"Công thức số dư =D2+B3-C3 nghĩa là gì?",o:["Còn lại hôm trước + thu − chi","Thu nhân chi","Cộng cả cột"],a:0}}
);


