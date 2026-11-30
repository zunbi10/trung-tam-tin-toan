/* ===================== THƯ VIỆN HÌNH MINH HỌA (SVG) ===================== */
const MOV="#4c97ff", LOOK="#9966ff", EVT="#e6b800", CTL="#ffab19", SENS="#4cbfe6", VAR="#ff8c1a", OP="#59c059", SND="#cf63cf";
const B = (t,c)=>`<span class="blk" style="background:${c}">${t}</span>`;

const W=(inner,w=320,h=200)=>`<svg class="ill" viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${inner}</svg>`;
const T=(x,y,s,o={})=>`<text x="${x}" y="${y}" class="${o.c||"tx"}" font-size="${o.s||13}" text-anchor="${o.a||"middle"}" font-weight="${o.w||600}">${s}</text>`;
const R=(x,y,w,h,c="card",rx=6)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" class="${c}"/>`;
const cur=(x,y)=>`<path class="cur" d="M${x} ${y} l0 20 l5 -5 l4 9 l4 -2 l-4 -9 l7 0 z"/>`;
const ring=(x,y,r)=>`<circle class="ring pulse" cx="${x}" cy="${y}" r="${r}"/>`;
const ringR=(x,y,w,h)=>`<rect class="ring pulse" x="${x-4}" y="${y-4}" width="${w+8}" height="${h+8}" rx="8"/>`;
const lbl=(x,y,t,sz=14)=>{const w=t.length*sz*.56+18;return `<rect class="lblbg" x="${x-w/2}" y="${y-sz-3}" width="${w}" height="${sz+10}" rx="${(sz+10)/2}"/>`+T(x,y,t,{s:sz,w:800,c:"txa"})};
const badge=(x,y,t)=>`<circle class="f-tim" cx="${x}" cy="${y}" r="13"/>`+T(x,y+5,t,{c:"txw",s:13,w:800});
function arrow(x1,y1,x2,y2,dash){const a=Math.atan2(y2-y1,x2-x1),h=11;
  const p=d=>[(x2-h*Math.cos(a+d)).toFixed(1),(y2-h*Math.sin(a+d)).toFixed(1)].join(",");
  return `<line class="arr" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" ${dash?'stroke-dasharray="6 5"':""}/><polygon class="arrh" points="${x2},${y2} ${p(-.45)} ${p(.45)}"/>`}
const startIco=(x,y)=>`<rect x="${x}" y="${y}" width="6" height="6" class="f-tim"/><rect x="${x+7}" y="${y}" width="6" height="6" class="f-tim"/><rect x="${x}" y="${y+7}" width="6" height="6" class="f-tim"/><rect x="${x+7}" y="${y+7}" width="6" height="6" class="f-tim"/>`;
const screen=(inner,tb=true)=>R(14,8,292,176,"card",8)+(tb?`<rect x="16" y="160" width="288" height="22" class="soft"/>`+startIco(27,165):"")+inner;
const fold=(x,y)=>`<path class="fold" transform="translate(${x} ${y})" d="M0 6 q0-4 4-4 h10 l4 4 h18 q4 0 4 4 v20 q0 4-4 4 h-32 q-4 0-4-4z"/>`;
const fileIco=(x,y)=>`<path class="soft2" transform="translate(${x} ${y})" d="M0 0 h20 l8 8 v26 h-28z"/><line class="ln1" x1="${x+5}" y1="${y+16}" x2="${x+22}" y2="${y+16}"/><line class="ln1" x1="${x+5}" y1="${y+22}" x2="${x+22}" y2="${y+22}"/>`;
const trash=(x,y)=>`<g transform="translate(${x} ${y})"><rect class="soft2" x="6" y="8" width="24" height="26" rx="3"/><rect class="ink" x="2" y="3" width="32" height="5" rx="2"/><rect class="ink" x="13" y="0" width="10" height="4" rx="1"/><line class="ln1" x1="13" y1="14" x2="13" y2="28"/><line class="ln1" x1="18" y1="14" x2="18" y2="28"/><line class="ln1" x1="23" y1="14" x2="23" y2="28"/></g>`;
function win(x,y,w,h,title,o={}){
  let s=R(x,y,w,h,"card",6)+`<rect x="${x+1}" y="${y+1}" width="${w-2}" height="22" class="soft" rx="5"/>`+T(x+10,y+16,title,{a:"start",s:11});
  s+=`<g class="ln" ><line x1="${x+w-18}" y1="${y+7}" x2="${x+w-10}" y2="${y+15}"/><line x1="${x+w-10}" y1="${y+7}" x2="${x+w-18}" y2="${y+15}"/></g>`;
  if(o.hlX) s+=ring(x+w-14,y+11,11)+cur(x+w-14,y+12);
  return s;
}
function menu(x,y,items,hl,w=100){let s=R(x,y,w,items.length*20+6,"card",4);
  items.forEach((t,i)=>{if(i===hl)s+=`<rect class="hl" x="${x+3}" y="${y+3+i*20}" width="${w-6}" height="20" rx="3"/>`;s+=T(x+10,y+17+i*20,t,{a:"start",s:11,w:i===hl?800:500})});return s}

/* Thiết bị */
function power(){return W(`<circle class="card" cx="110" cy="100" r="56"/>${ring(110,100,66)}
  <path class="ln" stroke-width="7" stroke-linecap="round" fill="none" d="M92 80 A28 28 0 1 0 128 80"/><line class="ln" stroke-width="7" stroke-linecap="round" x1="110" y1="66" x2="110" y2="100"/>`
  +T(240,92,"Nhấn",{s:18,c:"txm"})+T(240,124,"1 lần",{s:30,w:800,c:"txa"}))}
function mouse(o={}){
  const X=o.fingers?110:40;
  let s=`<rect class="card" x="${X}" y="30" width="100" height="150" rx="50"/>`;
  s+=`<path d="M${X} 80 A50 50 0 0 1 ${X+50} 30 V95 H${X} Z" class="${o.btn==="left"?"hl pulse":"soft2"}"/>`;
  s+=`<path d="M${X+50} 30 A50 50 0 0 1 ${X+100} 80 V95 H${X+50} Z" class="${o.btn==="right"?"hl pulse":"soft2"}"/>`;
  s+=`<rect class="ink" x="${X+46}" y="46" width="8" height="24" rx="4"/>`;
  if(o.fingers) return W(s+T(52,58,"Ngón trỏ",{s:14})+arrow(56,66,X+22,70)+T(268,58,"Ngón giữa",{s:14})+arrow(264,66,X+78,70));
  const bx=o.btn==="right"?X+75:X+25;
  if(o.n===2) s+=badge(bx,58,"×2"); else if(o.n===1) s+=badge(bx,58,"1");
  const side=o.btn==="right"?"Nút phải":"Nút trái";
  const what=o.hold?"nhấn giữ":o.n===2?"2 lần nhanh":"1 lần";
  return W(s+T(230,86,side,{s:18,c:"txm"})+T(230,122,what,{s:o.n===2?22:28,w:800,c:"txa"}));
}
function keys(list,label){
  const ws=list.map(k=>Math.max(60,k.length*12+28)), gap=34;
  const tot=ws.reduce((a,b)=>a+b,0)+gap*(list.length-1), w=Math.max(320,tot+40);
  let x=(w-tot)/2, s="";
  list.forEach((k,i)=>{
    s+=`<rect class="keysh" x="${x}" y="58" width="${ws[i]}" height="70" rx="12"/><rect class="hl" x="${x}" y="52" width="${ws[i]}" height="66" rx="12"/>`+T(x+ws[i]/2,92,k,{s:k.length>3?17:24,w:800,c:"txk"});
    if(i<list.length-1) s+=T(x+ws[i]+gap/2,96,"+",{s:28,w:800,c:"txa"});
    x+=ws[i]+gap;
  });
  if(label) s+=T(w/2,166,label,{s:15,c:"txm"});
  return W(s,w,200);
}
function login(){return W(screen(`<circle class="soft2" cx="160" cy="52" r="22"/><circle class="ink" cx="160" cy="46" r="8"/><path class="ink" d="M146 66 q14 -14 28 0z"/>
  ${R(100,90,120,28,"soft",6)}${T(160,110,"● ● ● ● ●",{s:12})}${T(160,140,"Gõ mật khẩu",{s:12,c:"txm"})}
  <rect class="hl pulse" x="232" y="88" width="56" height="32" rx="6"/>${T(260,109,"Enter",{s:13,w:800,c:"txk"})}`,false))}
function startMenu(mode){
  let s="";
  if(mode==="start") s+=ring(33,171,14)+cur(36,170)+arrow(150,110,52,160)+T(170,100,"Nút Start",{s:16,w:800,c:"txa"});
  if(mode==="shut"){ s+=R(18,30,180,128,"card",6)+`<circle class="ln" fill="none" cx="34" cy="142" r="7"/><line class="ln" x1="34" y1="133" x2="34" y2="141"/>`+ring(34,142,12)
    +menu(44,70,["Sleep","Shut down","Restart"],1,110)+cur(120,96)+T(250,90,"Tắt máy",{s:16,w:800,c:"txa"})+arrow(220,96,160,96)}
  if(mode==="search"){ s+=R(18,30,200,128,"card",6)+R(28,40,180,24,"soft",12)+T(40,57,"notepad",{a:"start",s:13,w:700})
    +`<rect class="hl pulse" x="28" y="74" width="180" height="30" rx="5"/>`+fileIco(36,76)+T(76,94,"Notepad",{a:"start",s:13,w:800})
    +`<rect class="hl" x="232" y="74" width="60" height="30" rx="6"/>`+T(262,94,"Enter",{s:13,w:800,c:"txk"})}
  return W(screen(s));
}

/* Màn hình nền */
function desktop(o={}){
  let s="";
  const F=[40,22], Tr=[40,86];
  if(o.sel) s+=`<rect class="selbg" x="${Tr[0]-10}" y="${Tr[1]-6}" width="58" height="64" rx="4"/>`;
  if(o.drag) s+=`<g opacity=".35">${fold(F[0],F[1])}</g>`;
  if(!o.drag&&!o.dropped) s+=fold(F[0],F[1])+T(F[0]+20,F[1]+50,"Bài tập",{s:10});
  s+=trash(Tr[0]+2,Tr[1])+T(Tr[0]+20,Tr[1]+50,"Thùng rác",{s:10});
  if(o.hover) s+=ring(F[0]+20,F[1]+18,26)+cur(F[0]+26,F[1]+20);
  if(o.hold) s+=ring(F[0]+20,F[1]+18,26)+cur(F[0]+26,F[1]+20)+T(190,60,"Giữ chặt nút trái",{s:14,w:800,c:"txa"})+T(190,82,"chưa buông tay",{s:13,c:"txm"});
  if(o.drag) s+=arrow(84,40,196,86,true)+fold(200,76)+cur(224,96)+T(150,140,"Kéo đi…",{s:15,w:800,c:"txa"});
  if(o.dropped) s+=fold(200,76)+T(220,126,"Bài tập",{s:10})+T(150,40,"Buông tay ✓",{s:16,w:800,c:"txok"});
  if(o.dbl) s+=cur(Tr[0]+24,Tr[1]+18)+badge(Tr[0]+48,Tr[1]+8,"×2");
  if(o.sel) s+=cur(Tr[0]+24,Tr[1]+18)+T(200,110,"Đã chọn",{s:16,w:800,c:"txa"});
  if(o.window) s+=win(100,26,190,120,"Thùng rác",{hlX:o.hlX})+T(195,95,"(trống)",{s:12,c:"txm"});
  if(o.menu) s+=menu(140,30,["View","Sort by","Refresh","New","Display"],-1,110)+cur(128,22)+T(220,150,"Menu hiện ra",{s:14,w:800,c:"txa"});
  return W(screen(s));
}

/* Notepad */
function notepad(o={}){
  let s=win(20,14,280,170,"Notepad")+T(30,52,"File   Edit   View",{a:"start",s:10,c:"txm",w:500});
  (o.lines||[""]).forEach((t,i)=>{
    const y=84+i*28;
    if(o.sel===i) s+=`<rect class="selbg" x="30" y="${y-18}" width="${Math.max(30,t.length*8.6)}" height="24" rx="2"/>`;
    if(o.bad&&i===(o.lines.length-1)){const a=t.slice(0,-o.bad),b=t.slice(-o.bad);
      s+=`<text x="32" y="${y}" class="tx" font-size="16" font-weight="500">${a}<tspan class="txbad" font-weight="800">${b}</tspan><tspan class="caretT">|</tspan></text>`;}
    else {const last=i===(o.lines||[""]).length-1&&o.caret!==false;s+=`<text x="32" y="${y}" class="tx" font-size="16" font-weight="500">${t}${last?'<tspan class="caretT">|</tspan>':""}</text>`}
  });
  if(o.note) s+=T(160,172,o.note,{s:13,w:800,c:"txa"});
  return W(s);
}

/* Tiếng Việt */
function ime(){return W(`<rect x="10" y="150" width="300" height="34" class="soft" rx="4"/>${startIco(22,160)}
  ${R(220,154,46,26,"hl pulse",4)}${T(243,172,"ENG",{s:12,w:800,c:"txk"})}${T(290,172,"10:00",{s:10,c:"txm"})}
  ${menu(96,40,["ENG  English","VI  Tiếng Việt – Telex"],1,200)}${cur(220,70)}${arrow(243,148,243,90)}${T(60,120,"1. Nhấn ENG",{a:"start",s:13,w:800,c:"txa"})}${T(60,24,"2. Chọn Telex",{a:"start",s:13,w:800,c:"txa"})}`)}
function telex(pairs,cols=3){
  const big=pairs.length===1, cw=big?260:88, ch=pairs[0][2]?64:52, gx=10, gy=12;
  const rows=Math.ceil(pairs.length/cols), c=big?1:Math.min(cols,pairs.length);
  const tw=c*cw+(c-1)*gx, w=Math.max(320,tw+30), h=Math.max(150,rows*ch+(rows-1)*gy+40);
  let s="";
  pairs.forEach((p,i)=>{const r=Math.floor(i/c),k=i%c,x=(w-tw)/2+k*(cw+gx),y=20+r*(ch+gy);
    s+=R(x,y,cw,ch,"card",10)+T(x+(big?60:22),y+31,p[0],{s:big?17:15,w:800,c:"txk"})+T(x+(big?130:44),y+31,"→",{s:16,c:"txm"})+T(x+cw-(big?60:20),y+33,p[1],{s:big?22:24,w:800,c:"txa"});
    if(p[2]) s+=T(x+cw/2,y+54,p[2],{s:11,c:"txm"});
  });
  return W(s,w,h);
}

/* File Explorer */
function explorer(o={}){
  let s=win(10,10,300,178,o.title||"File Explorer");
  ["Desktop","Documents","Downloads","Pictures"].forEach((t,i)=>{const y=46+i*26;
    if(o.side===t) s+=`<rect class="hl" x="16" y="${y-15}" width="80" height="22" rx="4"/>`;
    s+=T(24,y,t,{a:"start",s:11,w:o.side===t?800:500});});
  if(o.side&&o.ringSide) s+=ringR(16,31+26,80,22)+cur(80,62);
  s+=`<line class="ln1" x1="102" y1="34" x2="102" y2="186"/>`;
  (o.folders||[]).forEach((f,i)=>{const x=120+i*80,y=46;
    s+=fold(x,y);
    if(f.edit){s+=`<rect class="card edit" x="${x-12}" y="${y+40}" width="${Math.max(70,f.name.length*6.4)}" height="20" rx="3"/>`+T(x-8,y+54,f.name,{a:"start",s:10,w:700});}
    else s+=T(x+20,y+52,f.name,{s:10});
    if(f.ring) s+=ring(x+20,y+20,28)+cur(x+26,y+22);
  });
  if(o.file){s+=fileIco(130,60)+T(144,112,o.file,{s:10})+ring(144,78,26)+cur(150,82)+badge(172,60,"×2")}
  if(o.menu) s+=menu(112,44,["View","Sort by","New","Properties"],2,92)+menu(198,84,["Folder","Shortcut","Text Doc"],0,96)+cur(250,96)+T(206,170,"New → Folder",{s:13,w:800,c:"txa"});
  if(o.hint) s+=T(205,170,o.hint,{s:13,w:800,c:"txa"});
  return W(s);
}
function saveDlg(o={}){
  let s=win(10,10,300,178,"Save As");
  ["Desktop","Documents","Pictures"].forEach((t,i)=>{const y=46+i*26;if(t==="Documents")s+=`<rect class="hl" x="16" y="${y-15}" width="80" height="22" rx="4"/>`;s+=T(24,y,t,{a:"start",s:11,w:t==="Documents"?800:500})});
  s+=`<line class="ln1" x1="102" y1="34" x2="102" y2="134"/>`+fold(130,46)+T(150,98,"Bai tap cua An",{s:10});
  if(o.step==="folder") s+=ring(150,64,28)+cur(156,66)+badge(180,46,"×2");
  s+=T(20,156,"File name:",{a:"start",s:10,c:"txm"})+R(78,142,140,22,"soft",3)+T(84,157,o.step==="name"?"bai-dau-tien":"",{a:"start",s:11,w:700});
  s+=`<rect class="${o.step==="name"?"hl pulse":"soft"}" x="232" y="142" width="64" height="24" rx="4"/>`+T(264,158,"Save",{s:12,w:800,c:"txk"});
  if(o.step==="name") s+=ringR(78,142,140,22);
  return W(s);
}

/* Nhiều cửa sổ */
function twoWin(){return W(screen(win(30,20,170,110,"Trình duyệt")+win(120,50,170,100,"Notepad")))}
function altTab(){return W(screen(`<rect x="40" y="40" width="240" height="100" rx="10" class="soft"/>`+win(56,56,96,64,"Trình duyệt")+win(168,56,96,64,"Notepad")+ringR(168,56,96,64)
  +T(160,132,"Giữ Alt, nhấn Tab để chọn",{s:12,w:700,c:"txa"})))}
function snap(both){return W(screen(win(18,12,140,146,"Trình duyệt")+(both?win(162,12,140,146,"Notepad")+T(232,95,"Vừa xem, vừa làm",{s:11,w:700,c:"txa"}):`<rect x="164" y="14" width="136" height="142" rx="6" class="dash"/>`+T(232,88,"Chọn cửa sổ",{s:12,c:"txm"})+T(232,106,"cho nửa này",{s:12,c:"txm"}))))}
function browser(url,o={}){
  let s=win(10,10,300,178,"Trình duyệt")+R(22,40,276,26,"soft",13)+T(36,58,url,{a:"start",s:13,w:800});
  if(o.hl!==false) s+=ringR(22,40,276,26);
  if(o.body) s+=o.body; else s+=R(22,80,276,12,"soft",3)+R(22,100,200,12,"soft",3)+R(22,120,240,12,"soft",3);
  return W(s);
}

/* An toàn mạng */
function person(x,y,s=1,cls="f-tim"){return `<g transform="translate(${x} ${y}) scale(${s})"><circle class="${cls}" cx="0" cy="-30" r="14"/><path class="${cls}" d="M-20 10 q0 -26 20 -26 q20 0 20 26z"/></g>`}
const bigX=(x,y)=>`<circle class="f-bad" cx="${x}" cy="${y}" r="20"/><path class="lnw" d="M${x-8} ${y-8} L${x+8} ${y+8} M${x+8} ${y-8} L${x-8} ${y+8}"/>`;
const bigOk=(x,y)=>`<circle class="f-ok" cx="${x}" cy="${y}" r="20"/><path class="lnw" d="M${x-9} ${y} l6 7 l12 -14"/>`;
function lockIco(x,y){return `<path class="ln" stroke-width="7" fill="none" d="M${x-18} ${y} v-14 a18 18 0 0 1 36 0 v14"/>${R(x-30,y,60,50,"hl",8)}<circle class="ink" cx="${x}" cy="${y+22}" r="6"/>`}
function safety(k){
  if(k==="lock") return W(lockIco(80,80)+T(220,80,"8+ ký tự",{s:22,w:800,c:"txa"})+T(220,112,"có chữ và số",{s:16,c:"txm"})+T(220,140,"không dùng ngày sinh",{s:13,c:"txm"}));
  if(k==="secret") return W(lockIco(160,60)+person(70,170,.9,"f-ok")+bigOk(100,110)+T(70,192,"Bố mẹ",{s:13,w:700})+person(250,170,.9,"f-mute")+bigX(280,110)+T(250,192,"Bạn bè",{s:13,w:700}));
  if(k==="link") return browser("em-trung-thuong.xyz",{hl:false,body:R(40,84,240,70,"hl",8)+T(160,112,"Em đã trúng thưởng!",{s:15,w:800,c:"txk"})+T(160,136,"Bấm vào đây",{s:11,c:"txk"})+bigX(270,90)});
  if(k==="home") return W(`<path class="card" d="M60 100 L110 56 L160 100 V160 H60Z"/><rect class="hl" x="98" y="122" width="24" height="38"/>`+R(190,50,110,46,"card",12)+T(245,78,"Nhà bạn ở đâu?",{s:12,w:700})+bigX(110,100)+T(245,130,"Không gửi:",{s:13,w:800,c:"txbad"})+T(245,150,"địa chỉ, trường, ảnh",{s:12,c:"txm"}));
  if(k==="talk") return W(person(90,170,.8,"f-scratch")+person(210,170,1.3,"f-tim")+R(110,26,100,40,"card",12)+T(160,52,"Bố ơi…",{s:15,w:800})+T(160,196,"Kể ngay với người lớn",{s:13,w:800,c:"txa"}));
}

/* Scratch */
const PAL=[["Chuyển động",MOV],["Hiển thị",LOOK],["Âm thanh",SND],["Sự kiện",EVT],["Điều khiển",CTL],["Cảm biến",SENS],["Các phép toán",OP],["Các biến",VAR]];
function spriteBall(x,y,r=20,fill="spr",pose){
  let s="";
  if(pose===1) s+=`<path class="ln" d="M${x-8} ${y+r-4} l-6 12 M${x+8} ${y+r-4} l6 12"/>`;
  if(pose===2) s+=`<path class="ln" d="M${x-6} ${y+r-4} l2 13 M${x+6} ${y+r-4} l-2 13"/>`;
  s+=`<circle class="${fill}" cx="${x}" cy="${y}" r="${r}"/><circle class="eye" cx="${x-r*.32}" cy="${y-r*.15}" r="${r*.22}"/><circle class="eye" cx="${x+r*.32}" cy="${y-r*.15}" r="${r*.22}"/><circle class="ink" cx="${x-r*.28}" cy="${y-r*.12}" r="${r*.1}"/><circle class="ink" cx="${x+r*.36}" cy="${y-r*.12}" r="${r*.1}"/><path class="ln" fill="none" d="M${x-r*.35} ${y+r*.3} q${r*.35} ${r*.3} ${r*.7} 0"/>`;
  return s;
}
const apple=(x,y)=>`<circle class="f-apple" cx="${x}" cy="${y}" r="13"/><path class="f-ok" d="M${x} ${y-12} q6 -10 12 -6 q-4 6 -12 6z"/>`;
const flagIco=(x,y,hl)=>`<line class="ln" x1="${x+4}" y1="${y+2}" x2="${x+4}" y2="${y+22}"/><path class="f-flag" d="M${x+5} ${y+3} q8 -4 16 1 v11 q-8 -5 -16 -1z"/>`+(hl?ring(x+12,y+12,16):"");
const stopIco=(x,y,hl)=>`<polygon class="f-stop" points="${x+6},${y+2} ${x+16},${y+2} ${x+22},${y+8} ${x+22},${y+18} ${x+16},${y+24} ${x+6},${y+24} ${x},${y+18} ${x},${y+8}"/>`+(hl?ring(x+11,y+13,16):"");
function stage(o={}){
  let s=R(14,36,292,154,"stagebg",8)+flagIco(234,8,o.flag)+stopIco(270,9,o.stop);
  if(o.flag) s+=cur(248,20);
  if(o.stop) s+=cur(282,22)+T(150,26,"Nút dừng",{s:13,w:800,c:"txa"});
  if(o.score!==undefined) s+=R(22,44,74,22,"soft",4)+T(30,60,"Điểm",{a:"start",s:11,w:700})+`<rect x="64" y="47" width="26" height="16" rx="8" class="f-var"/>`+T(77,59,o.score,{s:11,w:800,c:"txw"});
  if(o.coords){s+=arrow(30,124,296,124)+arrow(160,182,160,46)+T(290,142,"x",{s:15,w:800,c:"txa"})+T(176,58,"y",{s:15,w:800,c:"txa"})+T(236,116,"x lớn → phải",{s:11,c:"txm"})+T(205,72,"y lớn → lên",{s:11,c:"txm"})+spriteBall(160,124,14);return W(s)}
  if(o.costumes){s+=R(40,56,90,110,"card",8)+R(190,56,90,110,"card",8)+spriteBall(85,104,22,"spr",1)+spriteBall(235,104,22,"spr",2)+T(85,156,"Hình 1",{s:12,w:700})+T(235,156,"Hình 2",{s:12,w:700})+arrow(136,96,182,96)+arrow(182,124,136,124);return W(s)}
  const sx=o.sx||90, sy=o.sy||130;
  if(o.move==="right") s+=`<g opacity=".3">${spriteBall(sx-50,sy)}</g>`+arrow(sx-24,sy+32,sx+26,sy+32);
  if(o.move==="off") s+=arrow(150,sy,300,sy)+T(150,sy-30,"Đi mất!",{s:14,w:800,c:"txbad"});
  if(o.bounce) s+=`<path class="arr" fill="none" d="M${sx+28} ${sy-6} H290 q10 0 10 10 q0 10 -10 10 H${sx+60}"/><polygon class="arrh" points="${sx+50},${sy+14} ${sx+61},${sy+8} ${sx+61},${sy+20}"/>`;
  if(o.fall) s+=apple(200,60)+arrow(200,78,200,140,true);
  if(o.apple) s+=apple(o.apple[0],o.apple[1]);
  if(o.two) s+=`<rect class="spr2" x="206" y="112" width="40" height="40" rx="10"/><circle class="eye" cx="218" cy="126" r="5"/><circle class="eye" cx="234" cy="126" r="5"/><circle class="ink" cx="219" cy="127" r="2.4"/><circle class="ink" cx="235" cy="127" r="2.4"/>`;
  if(o.move!=="off") s+=spriteBall(sx,sy,20,"spr",o.run?1:0); else s+=spriteBall(282,sy);
  if(o.run) s+=`<g opacity=".3">${spriteBall(sx-46,sy,20,"spr",2)}</g>`;
  if(o.say){const w=Math.max(70,o.say.length*7.4+20);s+=R(sx+18,sy-74,w,34,"card",14)+`<path class="card" d="M${sx+30} ${sy-41} l-8 14 l18 -14z"/>`+T(sx+18+w/2,sy-52,o.say,{s:12,w:700})}
  if(o.label) s+=T(o.label[0],o.label[1],o.label[2],{s:14,w:800,c:"txa"});
  return W(s);
}
function scratchSite(){return browser("scratch.mit.edu",{hl:false,body:`<rect x="12" y="72" width="296" height="26" class="f-sbar"/>`+T(40,90,"Scratch",{s:12,w:800,c:"txw"})+T(110,90,"Tạo",{s:12,w:800,c:"txw"})+T(160,90,"Khám phá",{s:11,c:"txw"})+T(220,90,"Ý tưởng",{s:11,c:"txw"})+ringR(96,76,28,18)+cur(112,88)+R(22,112,276,60,"soft",6)})}
function scratchUI(o={}){
  let s=R(6,6,308,188,"card",6)+`<rect x="7" y="7" width="306" height="22" class="f-sbar" rx="5"/>`;
  s+=`<circle class="lnw" fill="none" cx="22" cy="18" r="7"/><path class="lnw" fill="none" d="M15 18h14M22 11q-5 7 0 14q5 -7 0 -14"/>`+T(40,22,"Tệp",{a:"start",s:10,c:"txw"})+T(66,22,"Chỉnh sửa",{a:"start",s:10,c:"txw"});
  ["Code","Trang phục","Âm thanh"].forEach((t,i)=>{const x=12+i*62;s+=`<rect x="${x}" y="32" width="58" height="16" rx="4" class="${i===0?"card":"soft"}"/>`+T(x+29,44,t,{s:9,w:700})});
  PAL.forEach((p,i)=>{const y=60+i*16;s+=`<circle cx="20" cy="${y}" r="6" fill="${p[1]}"/>`;if(o.cat===p[0]||(o.labels))s+=T(30,y+4,p[0],{a:"start",s:8,w:700})});
  s+=`<line class="ln1" x1="56" y1="50" x2="56" y2="192"/><line class="ln1" x1="190" y1="30" x2="190" y2="192"/>`;
  [0,1,2,3].forEach(i=>s+=`<rect x="62" y="${58+i*22}" width="${50+i%2*14}" height="14" rx="4" fill="${o.catColor||MOV}" opacity=".85"/>`);
  s+=R(194,32,116,82,"stagebg",4)+spriteBall(230,80,14)+R(194,118,116,74,"soft",4)+R(200,124,30,30,"card",4)+spriteBall(215,139,9);
  if(o.two) s+=R(236,124,30,30,"card",4)+`<rect class="spr2" x="243" y="131" width="16" height="16" rx="4"/>`;
  s+=`<circle class="f-tim" cx="270" cy="174" r="11"/>${T(270,178,"+",{s:14,w:800,c:"txw"})}<circle class="f-tim" cx="298" cy="174" r="9"/>${T(298,178,"+",{s:11,w:800,c:"txw"})}`;
  if(o.zones) s+=`<rect x="8" y="50" width="176" height="140" class="zone1" rx="4"/><rect x="194" y="32" width="116" height="82" class="zone2" rx="4"/>`+lbl(96,160,"Khối lệnh",13)+lbl(252,104,"Sân khấu",13);
  if(o.hl==="globe") s+=ring(22,18,13)+cur(24,20)+arrow(110,124,32,30)+lbl(120,142,"Chọn Tiếng Việt");
  if(o.hl==="sprite") s+=ring(270,174,16)+cur(272,176)+arrow(150,150,252,172)+lbl(110,142,"Chọn nhân vật");
  if(o.hl==="backdrop") s+=ring(298,174,14)+cur(300,176)+arrow(150,150,282,172)+lbl(110,142,"Chọn phông nền");
  if(o.hl==="list") s+=ringR(236,124,30,30)+cur(252,140)+arrow(170,160,234,146)+lbl(110,166,"Nhấp vào bạn mới",13);
  if(o.hl==="costume") s+=ringR(74,32,58,16)+cur(110,42)+arrow(110,124,104,54)+lbl(118,142,"Tab Trang phục");
  if(o.cat) {const i=PAL.findIndex(p=>p[0]===o.cat);s+=ring(20,60+i*16,10)}
  return W(s);
}
/* Khối lệnh Scratch */
function toks(t){return t.split(/(\[[^\]]*\]|\{[^}]*\})/).filter(Boolean).map(x=>x[0]==="["?{k:"in",t:x.slice(1,-1)}:x[0]==="{"?{k:"hex",t:x.slice(1,-1)}:{k:"tx",t:x.trim()}).filter(x=>x.t!==""||x.k!=="tx")}
const tw=t=>t.length*6.5;
function measure(t){return toks(t).reduce((a,k)=>a+(k.k==="tx"?tw(k.t):tw(k.t)+(k.k==="hex"?24:16))+6,14)}
function blkText(t,x,mid){let s="",cx=x+10;
  toks(t).forEach(k=>{
    if(k.k==="tx"){s+=`<text x="${cx}" y="${mid+4}" class="txw" font-size="11" font-weight="700">${k.t}</text>`;cx+=tw(k.t)+6}
    else if(k.k==="in"){const w=tw(k.t)+16;s+=`<rect x="${cx}" y="${mid-9}" width="${w}" height="18" rx="9" class="bin"/><text x="${cx+w/2}" y="${mid+4}" class="tx" font-size="11" font-weight="600" text-anchor="middle">${k.t}</text>`;cx+=w+6}
    else {const w=tw(k.t)+24;s+=`<path d="M${cx} ${mid} l9 -10 h${w-18} l9 10 l-9 10 h-${w-18}z" fill="${SENS}" stroke="rgba(0,0,0,.2)"/><text x="${cx+w/2}" y="${mid+4}" class="txw" font-size="10.5" font-weight="700" text-anchor="middle">${k.t}</text>`;cx+=w+6}
  });return s}
function drawBlock(b,x,y){
  const w=Math.max(b.k==="hat"?110:84,measure(b.t)+(b.k==="c"?10:0));
  let s="",h, maxW=w;
  if(b.k==="hat"){s+=`<path fill="${b.c}" class="bstroke${b.nw?" nw":""}" d="M${x} ${y+16} c16 -18 54 -18 70 -6 h${w-74} q4 0 4 4 v18 q0 4 -4 4 h-${w-36} l-4 4 h-12 l-4 -4 h-8 q-4 0 -4 -4z"/>`+blkText(b.t,x,y+24);h=36}
  else if(b.k==="c"){
    let inner="",ih=0;(b.in||[]).forEach(c=>{const r=drawBlock(c,x+16,y+32+ih);inner+=r.s;ih+=r.h;maxW=Math.max(maxW,r.w+16)});
    const IH=Math.max(24,ih);
    s+=`<path fill="${b.c}" class="bstroke${b.nw?" nw":""}" d="M${x} ${y+4} q0 -4 4 -4 h8 l4 4 h12 l4 -4 h${w-36} q4 0 4 4 v24 q0 4 -4 4 H${x+48} l-4 4 h-12 l-4 -4 h-8 q-4 0 -4 4 v${IH-8} q0 4 4 4 h8 l4 4 h12 l4 -4 H${x+w-4} q4 0 4 4 v16 q0 4 -4 4 H${x+32} l-4 4 h-12 l-4 -4 h-8 q-4 0 -4 -4z"/>`+blkText(b.t,x,y+16)+inner;
    if(!ih) s+=T(x+60,y+48,"(trống)",{s:10,c:"txm"});
    h=32+IH+24}
  else {s+=`<path fill="${b.c}" class="bstroke${b.nw?" nw":""}" d="M${x} ${y+4} q0 -4 4 -4 h8 l4 4 h12 l4 -4 h${w-36} q4 0 4 4 v24 q0 4 -4 4 h-${w-36} l-4 4 h-12 l-4 -4 h-8 q-4 0 -4 -4z"/>`+blkText(b.t,x,y+16);h=32}
  if(b.nw){const by=y+(b.k==="hat"?14:6);s+=`<rect x="${x+w+8}" y="${by}" width="40" height="20" rx="10" class="hl pulse"/>`+T(x+w+28,by+14,"MỚI",{s:10,w:800,c:"txk"});maxW=Math.max(maxW,w+52)}
  return {s,h,w:maxW};
}
function blocks(list,cap){let y=16,s="",w=0;list.forEach(b=>{const r=drawBlock(b,18,y);s+=r.s;y+=r.h;w=Math.max(w,r.w)});
  const W_=Math.max(320,w+40), H=Math.max(140,y+(cap?44:24));
  if(cap) s+=T(W_/2,H-14,cap,{s:13,w:800,c:"txa"});
  return W(s,W_,H)}
function pick(cat,blk){
  const i=PAL.findIndex(p=>p[0]===cat);let s=R(6,6,308,188,"card",6);
  PAL.forEach((p,j)=>{const y=24+j*21;s+=`<circle cx="22" cy="${y}" r="7" fill="${p[1]}"/>`+T(34,y+4,p[0],{a:"start",s:9,w:j===i?800:500})});
  s+=ring(22,24+i*21,11)+`<line class="ln1" x1="100" y1="10" x2="100" y2="190"/>`;
  const r=drawBlock(blk,112,22);s+=r.s;
  s+=`<rect x="108" y="102" width="200" height="86" rx="6" class="dash"/>`+T(208,182,"Vùng lập trình",{s:10,c:"txm"});
  s+=`<g opacity=".5">${drawBlock(Object.assign({},blk,{nw:false}),118,120).s}</g>`+arrow(150,60,150,116,true)+cur(170,130);
  return W(s);
}
function varDialog(){return W(R(40,20,240,160,"card",10)+T(160,48,"Biến mới",{s:14,w:800})+T(64,80,"Tên biến:",{a:"start",s:11,c:"txm"})+R(60,88,200,28,"soft",6)+T(72,107,"Điểm",{a:"start",s:14,w:700})+ringR(60,88,200,28)
  +`<rect class="hl pulse" x="190" y="134" width="70" height="28" rx="14"/>`+T(225,153,"OK",{s:13,w:800,c:"txk"}))}

/* Biểu tượng môn học */
const ICON={
 pc:`<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>`,
 scratch:`<path d="M4 7h4l1 1.5h3L13 7h7v6H13l-1 1.5H9L8 13H4z"/><path d="M4 15h9v4H4z"/>`,
 typing:`<rect x="2" y="6" width="20" height="12" rx="2"/><path d="M6 10h.01M10 10h.01M14 10h.01M18 10h.01M7 14h10"/>`,
 word:`<path d="M6 3h9l4 4v14H6z"/><path d="M9 11h7M9 14h7M9 17h4"/>`,
 excel:`<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18M3 15h18M9 4v16M15 4v16"/>`,
 python:`<path d="M9 4c-2 0-3 1-3 3v2c0 1-1 2-2 2 1 0 2 1 2 2v2c0 2 1 3 3 3M15 4c2 0 3 1 3 3v2c0 1 1 2 2 2-1 0-2 1-2 2v2c0 2-1 3-3 3"/>`,
 web:`<path d="M8 8l-4 4 4 4M16 8l4 4-4 4M14 5l-4 14"/>`,
 exam:`<circle cx="12" cy="9" r="5"/><path d="M9 13l-2 8 5-3 5 3-2-8"/>`,
 /* v5 (E8): biểu tượng khóa Tin kỹ năng — ppt/ai/ct định nghĩa ở js/45-subjects-exam.js */
 life:`<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-5h4v5"/>`
};
const ico=(id,c)=>`<svg class="sico" viewBox="0 0 24 24" fill="none" stroke="${c||"currentColor"}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[id]||""}</svg>`;


const HAT_FLAG={k:"hat",t:"khi bấm vào lá cờ xanh",c:EVT};
const MOVE={t:"di chuyển [10] bước",c:MOV};
const LESSONS = [
/* ---------- KỸ NĂNG MÁY TÍNH ---------- */
{id:"pc1",subj:"pc",lvl:"mam",title:"Bật và tắt máy đúng cách",min:3,
 intro:{young:"Máy tính cũng cần được chào buổi sáng và chúc ngủ ngon. Mình học cách đánh thức máy và cho máy đi ngủ nhé!",
        old:"Rút điện hay giữ nút nguồn để tắt máy có thể làm hỏng bài đang làm dở. Bài này chỉ cách bật và tắt Windows đúng quy trình."},
 steps:[
  {v:power(),t:"Nhấn nút nguồn <b>1 lần</b>. Chờ màn hình sáng."},
  {v:login(),t:"Gõ mật khẩu, nhấn <kbd>Enter</kbd>."},
  {v:startMenu("start"),t:"Muốn tắt máy: nhấn nút <b>Start</b> ở góc dưới bên trái."},
  {v:startMenu("shut"),t:"Nhấn nút nguồn, chọn <b>Shut down</b>.",tip:"Lưu bài và đóng chương trình trước khi tắt."}],
 check:{q:"Cách tắt máy đúng là gì?",o:["Rút dây điện","Start → Nguồn → Shut down","Giữ nút nguồn thật lâu"],a:1}},
{id:"pc2",subj:"pc",lvl:"mam",title:"Chuột: nhấp và nhấp đúp",min:4,
 intro:{young:"Con chuột là bàn tay của em trong máy tính. Nhấp 1 cái là chạm, nhấp 2 cái thật nhanh là mở cửa!",
        old:"Chuột có ba thao tác chính: nhấp trái để chọn, nhấp đúp để mở, nhấp phải để xem menu."},
 steps:[
  {v:mouse({fingers:true}),t:"Ngón trỏ đặt lên nút trái, ngón giữa đặt lên nút phải."},
  {v:[mouse({btn:"left",n:1}),desktop({sel:true})],t:"Nhấp trái <b>1 lần</b> vào Thùng rác: nó được tô màu."},
  {v:[mouse({btn:"left",n:2}),desktop({dbl:true})],t:"Nhấp trái <b>2 lần thật nhanh</b>: cửa sổ mở ra.",tip:"Chưa mở được? Giữ chuột thật yên và nhấp nhanh hơn."},
  {v:desktop({window:true,hlX:true}),t:"Nhấn dấu <b>X</b> để đóng cửa sổ."},
  {v:[mouse({btn:"right",n:1}),desktop({menu:true})],t:"Nhấp nút <b>phải</b>: menu hiện ra. Nhấn <kbd>Esc</kbd> để tắt menu."}],
 check:{q:"Muốn mở một thư mục, em làm gì?",o:["Nhấp phải 1 lần","Nhấp trái 2 lần nhanh","Lắc chuột thật mạnh"],a:1}},
{id:"pc3",subj:"pc",lvl:"mam",title:"Kéo và thả",min:3,
 intro:{young:"Kéo thả giống như nhấc đồ chơi lên rồi đặt sang chỗ khác. Mình thử nhé!",
        old:"Kéo thả dùng rất nhiều: di chuyển file, sắp xếp cửa sổ, và cả lập trình Scratch."},
 steps:[
  {v:desktop({hover:true}),t:"Đưa chuột tới thư mục."},
  {v:[mouse({btn:"left",hold:true}),desktop({hold:true})],t:"<b>Nhấn giữ</b> nút trái. Chưa buông tay."},
  {v:desktop({drag:true}),t:"Vẫn giữ nút, di chuột sang chỗ khác."},
  {v:desktop({dropped:true}),t:"<b>Buông tay</b>. Xong rồi!",tip:"Kéo nhầm? Kéo về chỗ cũ là được."}],
 check:{q:"Khi kéo, nút chuột trái phải thế nào?",o:["Nhấp liên tục","Nhấn giữ trong lúc di chuột","Không cần bấm"],a:1}},
{id:"pc4",subj:"pc",lvl:"mam",title:"Làm quen bàn phím",min:5,
 intro:{young:"Bàn phím có rất nhiều nút. Hôm nay mình làm quen với những người bạn quan trọng nhất!",
        old:"Năm phím dùng nhiều nhất khi gõ: phím chữ, phím cách, Enter, Backspace và Shift."},
 steps:[
  {v:startMenu("search"),t:"Nhấn Start, gõ <b>notepad</b>, nhấn <kbd>Enter</kbd>."},
  {v:notepad({lines:["An"]}),t:"Gõ tên của em."},
  {v:[keys(["Phím cách"],"Phím dài nhất"),notepad({lines:["An "]})],t:"Nhấn <kbd>Phím cách</kbd> để cách chữ ra."},
  {v:[keys(["Backspace"],"Xóa chữ đứng trước"),notepad({lines:["Ann"],bad:1})],t:"Gõ sai? Nhấn <kbd>Backspace</kbd> để xóa."},
  {v:[keys(["Shift","A"],"Giữ Shift, nhấn chữ"),notepad({lines:["A"]})],t:"Giữ <kbd>Shift</kbd> rồi nhấn chữ để viết HOA."}],
 check:{q:"Phím nào xóa chữ vừa gõ?",o:["Enter","Backspace","Phím cách"],a:1}},
{id:"pc5",subj:"pc",lvl:"choi",title:"Gõ tiếng Việt kiểu Telex",min:5,
 intro:{young:"Muốn viết 'mẹ', 'bố', 'đi học' có dấu thì phải bật tiếng Việt. Mình học bí kíp Telex nhé!",
        old:"Telex là kiểu gõ tiếng Việt phổ biến nhất: gõ chữ cái, rồi thêm một phím để tạo dấu."},
 steps:[
  {v:ime(),t:"Nhấn chữ <b>ENG</b> ở góc phải dưới, chọn <b>Tiếng Việt – Telex</b>."},
  {v:telex([["aa","â"],["aw","ă"],["ee","ê"],["oo","ô"],["ow","ơ"],["uw","ư"],["dd","đ"]],4),t:"Gõ 2 phím để có chữ có mũ, có râu."},
  {v:telex([["as","á","sắc"],["af","à","huyền"],["ar","ả","hỏi"],["ax","ã","ngã"],["aj","ạ","nặng"]],3),t:"Gõ thêm 1 phím sau chữ để có dấu."},
  {v:telex([["Vieejt Nam","Việt Nam"]]),t:"Thử gõ <b>Vieejt Nam</b> trong Notepad."}],
 check:{q:"Gõ 'ddi hocj' sẽ ra chữ gì?",o:["đi học","di hoc","đi hoc"],a:0},
 links:[{t:"Trang chính thức của Unikey",u:"https://www.unikey.org"}]},
{id:"pc6",subj:"pc",lvl:"choi",title:"Tạo thư mục của em",min:4,
 intro:{young:"Thư mục giống cái hộp đựng đồ. Mình làm một cái hộp riêng để cất bài của em nhé!",
        old:"Thư mục giúp sắp xếp file gọn gàng. Ai cũng nên có một thư mục riêng cho bài tập."},
 steps:[
  {v:keys(["Windows","E"],"Mở File Explorer"),t:"Nhấn <kbd>Windows</kbd> + <kbd>E</kbd>."},
  {v:explorer({side:"Documents",ringSide:true}),t:"Nhấp vào <b>Documents</b>."},
  {v:explorer({side:"Documents",menu:true}),t:"Nhấp phải chỗ trống → <b>New</b> → <b>Folder</b>."},
  {v:[explorer({side:"Documents",folders:[{name:"Bai tap cua An",edit:true}],hint:"Gõ tên"}),keys(["Enter"])],t:"Gõ tên thư mục, nhấn <kbd>Enter</kbd>.",tip:"Đặt sai tên? Nhấp vào thư mục, nhấn F2 để đổi."}],
 check:{q:"Phím tắt nào mở nhanh File Explorer?",o:["Windows + E","Ctrl + E","Alt + F4"],a:0}},
{id:"pc7",subj:"pc",lvl:"choi",title:"Lưu bài và tìm lại bài",min:5,
 intro:{young:"Làm bài xong mà không cất đi thì bài sẽ biến mất! Mình học cách cất bài vào hộp của em.",
        old:"Lưu file đúng chỗ, đặt tên rõ ràng, sau này mới tìm lại được."},
 steps:[
  {v:notepad({lines:["Hôm nay em học tin."]}),t:"Mở Notepad, gõ một câu."},
  {v:keys(["Ctrl","S"],"Lưu bài"),t:"Nhấn <kbd>Ctrl</kbd> + <kbd>S</kbd>."},
  {v:saveDlg({step:"folder"}),t:"Vào <b>Documents</b>, nhấp đúp thư mục của em."},
  {v:saveDlg({step:"name"}),t:"Gõ tên file, nhấn <b>Save</b>."},
  {v:explorer({side:"Documents",title:"Bai tap cua An",file:"bai-dau-tien"}),t:"Đóng Notepad. Vào thư mục, nhấp đúp file để mở lại.",tip:"Làm một lúc lại nhấn Ctrl + S cho chắc."}],
 check:{q:"Phím tắt để lưu bài là gì?",o:["Ctrl + P","Ctrl + S","Ctrl + Z"],a:1}},
{id:"pc8",subj:"pc",lvl:"choi",title:"Ba phím tắt thần kỳ",min:4,
 intro:{young:"Có ba câu thần chú giúp em làm nhanh như phù thủy: sao chép, dán và quay lại!",
        old:"Ctrl+C, Ctrl+V, Ctrl+Z dùng được ở gần như mọi chương trình, từ Word, Excel tới trình duyệt."},
 steps:[
  {v:notepad({lines:["Em thích tin học"]}),t:"Gõ: <b>Em thích tin học</b>."},
  {v:notepad({lines:["Em thích tin học"],sel:0,caret:false,note:"Kéo chuột qua cả câu"}),t:"Kéo chuột để <b>bôi đen</b> cả câu."},
  {v:keys(["Ctrl","C"],"Sao chép"),t:"Nhấn <kbd>Ctrl</kbd> + <kbd>C</kbd>."},
  {v:[keys(["Ctrl","V"],"Dán"),notepad({lines:["Em thích tin học","Em thích tin học"]})],t:"Xuống dòng, nhấn <kbd>Ctrl</kbd> + <kbd>V</kbd>."},
  {v:[keys(["Ctrl","Z"],"Quay lại"),notepad({lines:["Em thích tin học"]})],t:"Nhấn <kbd>Ctrl</kbd> + <kbd>Z</kbd> để quay lại.",tip:"Lỡ xóa nhầm? Ctrl + Z cứu em."}],
 check:{q:"Lỡ xóa nhầm một đoạn, em nhấn gì?",o:["Ctrl + Z","Ctrl + C","Ctrl + V"],a:0}},
{id:"pc9",subj:"pc",lvl:"cay",title:"Làm việc với nhiều cửa sổ",min:4,
 intro:{young:"Mở nhiều cửa sổ cùng lúc mà không bị rối, mình có mẹo đây!",
        old:"Chuyển nhanh giữa các cửa sổ và chia đôi màn hình giúp em vừa xem hướng dẫn vừa thực hành."},
 steps:[
  {v:twoWin(),t:"Mở trình duyệt và Notepad."},
  {v:[keys(["Alt","Tab"]),altTab()],t:"Giữ <kbd>Alt</kbd>, nhấn <kbd>Tab</kbd> để chọn cửa sổ."},
  {v:[keys(["Windows","←"]),snap(false)],t:"Nhấn <kbd>Windows</kbd> + <kbd>←</kbd>: cửa sổ sang nửa trái."},
  {v:snap(true),t:"Chọn Notepad cho nửa phải. Vừa xem vừa làm!",tip:"Windows + D để về màn hình nền."}],
 check:{q:"Phím tắt nào chuyển giữa các cửa sổ?",o:["Alt + Tab","Ctrl + Tab + Del","Shift + Enter"],a:0}},
{id:"pc10",subj:"pc",lvl:"cay",title:"Mật khẩu và an toàn trên mạng",min:5,
 intro:{young:"Trên mạng có bạn tốt và có cả người xấu giả làm bạn tốt. Mình học năm luật vàng nhé!",
        old:"Thông tin cá nhân và mật khẩu là tài sản. Năm quy tắc dưới đây giúp em tự bảo vệ mình."},
 steps:[
  {v:safety("lock"),t:"Mật khẩu tốt: dài, có chữ và số."},
  {v:safety("secret"),t:"Chỉ bố mẹ được biết mật khẩu."},
  {v:safety("link"),t:"Không bấm link lạ, nhất là link 'trúng thưởng'."},
  {v:safety("home"),t:"Không gửi địa chỉ nhà, tên trường, ảnh cho người lạ."},
  {v:safety("talk"),t:"Thấy lạ hoặc sợ: <b>kể ngay với người lớn</b>.",tip:"Kể với bố mẹ là cách thông minh nhất."}],
 check:{q:"Người lạ trên mạng xin địa chỉ nhà em. Em làm gì?",o:["Gửi luôn cho lịch sự","Không trả lời, kể với bố mẹ","Gửi địa chỉ trường"],a:1},
 links:[{t:"Be Internet Awesome: an toàn mạng cho trẻ (Google)",u:"https://beinternetawesome.withgoogle.com"}]},

/* ---------- SCRATCH ---------- */
{id:"sc1",subj:"scratch",lvl:"mam",title:"Chào Scratch!",min:3,
 intro:{young:"Scratch là nơi em làm phim hoạt hình và trò chơi bằng cách ghép khối lệnh như xếp Lego!",
        old:"Scratch là ngôn ngữ lập trình kéo thả của Đại học MIT. Em ghép khối thay vì gõ code, nhưng tư duy giống lập trình thật."},
 steps:[
  {v:browser("scratch.mit.edu"),t:"Mở trình duyệt, gõ <b>scratch.mit.edu</b>."},
  {v:scratchSite(),t:"Nhấn <b>Tạo</b>."},
  {v:scratchUI({hl:"globe"}),t:"Nhấn hình quả địa cầu, chọn <b>Tiếng Việt</b>."},
  {v:scratchUI({zones:true}),t:"Bên trái: khối lệnh. Bên phải: sân khấu.",tip:"Nhờ bố mẹ tạo tài khoản Scratch để lưu bài."}],
 check:{q:"Nhân vật đứng ở vùng nào?",o:["Sân khấu","Vùng khối lệnh","Thanh menu"],a:0},
 links:[{t:"Scratch (trang chính thức)",u:"https://scratch.mit.edu"}]},
{id:"sc2",subj:"scratch",lvl:"mam",title:"Nhân vật đi bộ",min:4,
 intro:{young:"Nhân vật đang đứng yên buồn quá. Mình ra lệnh cho bạn ấy đi bộ nào!",
        old:"Chương trình đầu tiên: một sự kiện (bấm cờ xanh) kích hoạt một hành động (di chuyển)."},
 steps:[
  {v:pick("Chuyển động",Object.assign({nw:true},MOVE)),t:`Nhóm <b>Chuyển động</b> (xanh dương): kéo khối ${B("di chuyển 10 bước",MOV)} vào giữa.`},
  {v:[blocks([Object.assign({nw:true},MOVE)],"Nhấp vào khối"),stage({move:"right",sx:150})],t:"Nhấp vào khối: nhân vật bước một chút!"},
  {v:blocks([Object.assign({nw:true},HAT_FLAG),MOVE],"Gắn lên trên, nghe 'tách'"),t:`Nhóm <b>Sự kiện</b> (vàng): gắn ${B("khi bấm vào lá cờ xanh",EVT)} lên trên.`},
  {v:stage({flag:true,move:"right",sx:150}),t:"Nhấn <b>lá cờ xanh</b>. Nhân vật đi!",tip:"Đổi số 10 thành 50 xem sao."}],
 check:{q:"Khối nào làm chương trình chạy khi bấm cờ xanh?",o:["di chuyển 10 bước","khi bấm vào lá cờ xanh","nói Xin chào"],a:1}},
{id:"sc3",subj:"scratch",lvl:"mam",title:"Nhân vật biết nói",min:4,
 intro:{young:"Nhân vật biết đi rồi, giờ mình dạy bạn ấy nói tên của em!",
        old:"Thêm khối thứ hai: các khối chạy lần lượt từ trên xuống dưới."},
 steps:[
  {v:blocks([HAT_FLAG,MOVE,{t:"nói [Xin chào!] trong [2] giây",c:LOOK,nw:true}]),t:`Nhóm <b>Hiển thị</b> (tím): gắn ${B("nói Xin chào! trong 2 giây",LOOK)} xuống dưới.`},
  {v:blocks([HAT_FLAG,MOVE,{t:"nói [Mình là An!] trong [2] giây",c:LOOK,nw:true}],"Nhấp vào chữ trắng để sửa"),t:"Nhấp vào chữ <b>Xin chào!</b>, gõ tên của em."},
  {v:stage({flag:true,say:"Mình là An!",sx:110}),t:"Nhấn cờ xanh. Nhân vật đi rồi nói!"},
  {v:blocks([HAT_FLAG,{t:"nói [Mình là An!] trong [2] giây",c:LOOK,nw:true},MOVE],"Khối trên chạy trước"),t:"Đổi chỗ hai khối. Thứ tự có khác không?"}],
 check:{q:"Các khối gắn với nhau chạy theo thứ tự nào?",o:["Từ dưới lên","Từ trên xuống","Ngẫu nhiên"],a:1}},
{id:"sc4",subj:"scratch",lvl:"choi",title:"Vòng lặp mãi mãi",min:5,
 intro:{young:"Muốn nhân vật đi mãi thì phải bấm cờ hoài à? Không cần đâu, có khối thần kỳ!",
        old:"Vòng lặp lặp lại một việc nhiều lần. Đây là ý tưởng quan trọng bậc nhất của lập trình."},
 steps:[
  {v:blocks([HAT_FLAG,{k:"c",t:"liên tục",c:CTL,nw:true,in:[]}]),t:`Nhóm <b>Điều khiển</b> (cam): gắn khối ${B("liên tục",CTL)}.`},
  {v:blocks([HAT_FLAG,{k:"c",t:"liên tục",c:CTL,in:[Object.assign({nw:true},MOVE)]}],"Thả vào bên trong"),t:"Kéo khối di chuyển vào <b>bên trong</b>."},
  {v:stage({flag:true,move:"off"}),t:"Nhấn cờ. Nhân vật đi mất khỏi màn hình!"},
  {v:[blocks([HAT_FLAG,{k:"c",t:"liên tục",c:CTL,in:[MOVE,{t:"nếu ở cạnh, bật lại",c:MOV,nw:true}]}]),stage({bounce:true})],t:`Thêm ${B("nếu ở cạnh, bật lại",MOV)}: chạm tường là quay lại.`},
  {v:stage({stop:true,sx:150}),t:"Nhấn nút đỏ để dừng."}],
 check:{q:"Khối 'liên tục' dùng để làm gì?",o:["Chạy một lần","Lặp lại mãi các khối bên trong","Dừng chương trình"],a:1}},
{id:"sc5",subj:"scratch",lvl:"choi",title:"Nhân vật chạy thật",min:4,
 intro:{young:"Nhân vật đang trượt như đi patin. Mình làm cho bạn ấy bước chân thật nhé!",
        old:"Hoạt hình là chuỗi hình đổi nhanh. Ở Scratch, mỗi hình gọi là một trang phục."},
 steps:[
  {v:[scratchUI({hl:"costume"}),stage({costumes:true})],t:"Mở tab <b>Trang phục</b>: có 2 hình khác chân."},
  {v:blocks([HAT_FLAG,{k:"c",t:"liên tục",c:CTL,in:[MOVE,{t:"trang phục kế tiếp",c:LOOK,nw:true}]}]),t:`Quay lại tab Code, thêm ${B("trang phục kế tiếp",LOOK)}.`},
  {v:blocks([HAT_FLAG,{k:"c",t:"liên tục",c:CTL,in:[MOVE,{t:"trang phục kế tiếp",c:LOOK},{t:"đợi [0.2] giây",c:CTL,nw:true}]}]),t:`Thêm ${B("đợi 0.2 giây",CTL)} để hình đổi chậm lại.`},
  {v:stage({flag:true,run:true,move:"right",sx:160}),t:"Nhấn cờ. Nhân vật bước chân thật rồi!",tip:"Thử 0.05 hoặc 1 giây xem khác thế nào."}],
 check:{q:"Vì sao cần khối 'đợi'?",o:["Để hình đổi chậm, mắt kịp nhìn","Để nhân vật to hơn","Để lưu bài"],a:0}},
{id:"sc6",subj:"scratch",lvl:"choi",title:"Sân khấu và bạn mới",min:4,
 intro:{young:"Nhân vật cô đơn quá. Mình đưa bạn ấy ra cảnh đẹp và tìm thêm bạn nhé!",
        old:"Một dự án có phông nền và nhiều nhân vật, mỗi nhân vật có chương trình riêng."},
 steps:[
  {v:scratchUI({hl:"backdrop"}),t:"Nhấn nút tròn nhỏ ở góc phải dưới: chọn <b>phông nền</b>."},
  {v:scratchUI({hl:"sprite"}),t:"Nhấn nút tròn lớn: chọn <b>nhân vật mới</b>."},
  {v:scratchUI({hl:"list",two:true}),t:"Nhấp vào bạn mới để lập trình cho bạn ấy."},
  {v:stage({two:true,flag:true,say:"Chào bạn!",sx:110}),t:"Cho bạn mới nói một câu khi bấm cờ."}],
 check:{q:"Mỗi nhân vật có chương trình riêng không?",o:["Có","Không, dùng chung"],a:0}},
{id:"sc7",subj:"scratch",lvl:"choi",title:"Điều khiển bằng phím mũi tên",min:5,
 intro:{young:"Giờ em là người lái! Bấm mũi tên là nhân vật chạy theo hướng đó.",
        old:"Sân khấu là mặt phẳng tọa độ: x là trái phải, y là lên xuống."},
 steps:[
  {v:stage({coords:true}),t:"<b>x</b> là trái – phải. <b>y</b> là lên – xuống."},
  {v:[keys(["→"]),blocks([{k:"hat",t:"khi bấm phím [mũi tên phải]",c:EVT},{t:"thay đổi x một lượng [10]",c:MOV,nw:true}])],t:"Phím → : x tăng 10."},
  {v:[keys(["←"]),blocks([{k:"hat",t:"khi bấm phím [mũi tên trái]",c:EVT},{t:"thay đổi x một lượng [-10]",c:MOV,nw:true}])],t:"Phím ← : x giảm 10 (số âm)."},
  {v:[keys(["↑"]),blocks([{k:"hat",t:"khi bấm phím [mũi tên lên]",c:EVT},{t:"thay đổi y một lượng [10]",c:MOV,nw:true}])],t:"Phím ↑ ↓ : đổi <b>y</b>. Làm nốt phím ↓ nhé."}],
 check:{q:"Muốn nhân vật đi lên, em thay đổi gì?",o:["x tăng","y tăng","y giảm"],a:1}},
{id:"sc8",subj:"scratch",lvl:"cay",title:"Biến: đếm điểm",min:5,
 intro:{young:"Trò chơi nào cũng có điểm. Mình làm cái bảng đếm điểm nhé!",
        old:"Biến là chiếc hộp có tên, chứa một giá trị thay đổi được: điểm số, mạng sống, thời gian."},
 steps:[
  {v:varDialog(),t:"Nhóm <b>Các biến</b> → <b>Tạo một biến</b> → đặt tên <b>Điểm</b>."},
  {v:blocks([HAT_FLAG,{t:"đặt [Điểm] thành [0]",c:VAR,nw:true}],"Ván mới bắt đầu từ 0"),t:`Gắn ${B("đặt Điểm thành 0",VAR)} dưới lá cờ.`},
  {v:blocks([{k:"hat",t:"khi bấm phím [phím trắng]",c:EVT},{t:"thay đổi [Điểm] một lượng [1]",c:VAR,nw:true}]),t:"Bấm phím cách thì cộng 1 điểm."},
  {v:stage({flag:true,score:3,sx:150}),t:"Nhấn cờ, bấm phím cách. Điểm tăng!"}],
 check:{q:"Vì sao cần 'đặt Điểm thành 0' khi bấm cờ?",o:["Để mỗi ván bắt đầu từ 0","Để xóa biến","Không cần thiết"],a:0}},
{id:"sc9",subj:"scratch",lvl:"cay",title:"Nếu… thì…",min:5,
 intro:{young:"Nhân vật chạm quả táo thì được điểm. Mình dạy máy tính biết lúc nào cần cộng điểm!",
        old:"Câu lệnh điều kiện cho chương trình ra quyết định: nếu điều gì đúng thì làm việc này."},
 steps:[
  {v:stage({apple:[220,100],sx:90,label:[220,74,"Quả táo"]}),t:"Thêm nhân vật <b>Apple</b> (quả táo). Chọn quả táo."},
  {v:blocks([HAT_FLAG,{k:"c",t:"liên tục",c:CTL,in:[{k:"c",t:"nếu {   } thì",c:CTL,nw:true,in:[]}]}]),t:`Bên trong ${B("liên tục",CTL)}, đặt khối ${B("nếu … thì",CTL)}.`},
  {v:blocks([HAT_FLAG,{k:"c",t:"liên tục",c:CTL,in:[{k:"c",t:"nếu {đang chạm Nhân vật1?} thì",c:CTL,in:[]}]}],"Khối lục giác xanh nhạt (Cảm biến)"),t:"Thả khối <b>đang chạm …?</b> vào ô của khối nếu."},
  {v:blocks([HAT_FLAG,{k:"c",t:"liên tục",c:CTL,in:[{k:"c",t:"nếu {đang chạm Nhân vật1?} thì",c:CTL,in:[{t:"thay đổi [Điểm] một lượng [1]",c:VAR,nw:true},{t:"đi tới [vị trí ngẫu nhiên]",c:MOV,nw:true}]}]}]),t:"Bên trong: cộng 1 điểm, rồi táo nhảy chỗ khác."},
  {v:stage({flag:true,apple:[200,124],sx:160,score:5}),t:"Lái nhân vật tới táo. Ăn táo, được điểm!"}],
 check:{q:"Khối 'nếu … thì' chạy phần bên trong khi nào?",o:["Luôn luôn","Khi điều kiện đúng","Khi điều kiện sai"],a:1}},
{id:"sc10",subj:"scratch",lvl:"cay",title:"Dự án: trò chơi hứng táo",min:5,
 intro:{young:"Ghép mọi thứ đã học thành trò chơi thật: táo rơi từ trời, em chạy hứng!",
        old:"Dự án tổng hợp: vòng lặp, tọa độ, biến, điều kiện và số ngẫu nhiên."},
 steps:[
  {v:blocks([HAT_FLAG,{t:"đi tới x: [ngẫu nhiên] y: [170]",c:MOV,nw:true}],"Táo xuất hiện trên cao"),t:"Quả táo: bắt đầu ở trên cùng."},
  {v:[blocks([HAT_FLAG,{t:"đi tới x: [ngẫu nhiên] y: [170]",c:MOV},{k:"c",t:"liên tục",c:CTL,in:[{t:"thay đổi y một lượng [-5]",c:MOV,nw:true}]}]),stage({fall:true,sx:120})],t:"y giảm liên tục: táo rơi xuống."},
  {v:blocks([{k:"c",t:"nếu {y < -170} thì",c:CTL,nw:true,in:[{t:"đi tới x: [ngẫu nhiên] y: [170]",c:MOV}]}],"Rơi tới đáy → lên lại"),t:"Táo rơi tới đáy thì đưa lên lại."},
  {v:blocks([{k:"c",t:"nếu {đang chạm Nhân vật1?} thì",c:CTL,in:[{t:"thay đổi [Điểm] một lượng [1]",c:VAR},{t:"đi tới x: [ngẫu nhiên] y: [170]",c:MOV,nw:true}]}],"Hứng được → cộng điểm"),t:"Hứng được táo: cộng điểm, táo lên lại."},
  {v:stage({flag:true,fall:true,sx:200,sy:150,score:7}),t:"Chơi thử! Rồi nhấn <b>Chia sẻ</b> cho bố mẹ xem.",tip:"Muốn khó hơn? Đổi -5 thành -8."}],
 check:{q:"Khối nào làm táo rơi xuống?",o:["thay đổi x một lượng -5","thay đổi y một lượng -5","đợi 1 giây"],a:1},
 links:[{t:"Ý tưởng và hướng dẫn chính thức của Scratch",u:"https://scratch.mit.edu/ideas"}]},
];



/* ===================== GIAI ĐOẠN 2: HÌNH MINH HỌA ===================== */
/* Bàn phím: màu theo ngón tay */
const FINGER={};
[["qaz1","p"],["wsx2","r"],["edc3","m"],["rfvtgb45","i"],["yhnujm67","i"],["ik,8","m"],["ol.9","r"],["p;/0-'[]","p"]].forEach(([ks,f])=>[...ks].forEach(k=>FINGER[k]=f));
FINGER[" "]="t";
const FCLASS={p:"fg-p",r:"fg-r",m:"fg-m",i:"fg-i",t:"fg-t"};
const FNAME={p:"ngón út",r:"ngón áp út",m:"ngón giữa",i:"ngón trỏ",t:"ngón cái"};
const SIDE=k=>"qwertasdfgzxcvb12345".includes(k)?"tay trái":k===" "?"":"tay phải";
function kb(o={}){
  const rows=["qwertyuiop","asdfghjkl;","zxcvbnm,./"], off=[14,22,36], S=26, G=3;
  const hl=new Set([...(o.hl||"")]), only=o.only?new Set([...o.only]):null;
  let s="";
  rows.forEach((r,ri)=>[...r].forEach((k,ci)=>{
    const x=off[ri]+ci*(S+G), y=12+ri*(S+G), on=hl.has(k), dim=only&&!only.has(k);
    s+=`<rect x="${x}" y="${y}" width="${S}" height="${S}" rx="5" class="${o.color&&!dim?FCLASS[FINGER[k]]:"kbk"}${on?" kbon pulse":""}"/>`+T(x+S/2,y+18,k.toUpperCase(),{s:12,w:700,c:"txk"});
    if(k==="f"||k==="j") s+=`<line x1="${x+9}" y1="${y+22}" x2="${x+17}" y2="${y+22}" stroke="#26214a" stroke-width="2" stroke-linecap="round"/>`;
  }));
  const on=hl.has(" ");
  s+=`<rect x="90" y="${12+3*(S+G)}" width="150" height="${S}" rx="5" class="${o.color&&!(only&&!only.has(" "))?"fg-t":"kbk"}${on?" kbon pulse":""}"/>`+T(165,12+3*(S+G)+18,"phím cách",{s:11,w:700,c:"txk"});
  let h=12+4*(S+G)+6;
  if(o.legend){const L=[["fg-p","út"],["fg-r","áp út"],["fg-m","giữa"],["fg-i","trỏ"],["fg-t","cái"]];
    L.forEach((l,i)=>{const x=20+i*62;s+=`<rect x="${x}" y="${h+2}" width="14" height="14" rx="3" class="${l[0]}"/>`+T(x+18,h+14,l[1],{a:"start",s:11,w:600})});h+=26}
  if(o.cap){s+=T(170,h+16,o.cap,{s:13,w:800,c:"txa"});h+=26}
  return W(s,340,h+6);
}
function posture(){return W(`<rect class="soft" x="10" y="150" width="300" height="6" rx="3"/>
  <rect class="card" x="170" y="96" width="120" height="8" rx="2"/><rect class="card" x="226" y="104" width="8" height="46"/>
  <rect class="card" x="236" y="40" width="54" height="40" rx="4"/><rect class="ink" x="258" y="80" width="10" height="16"/>
  <rect class="soft2" x="70" y="104" width="60" height="8" rx="3"/><rect class="soft2" x="70" y="60" width="8" height="52" rx="3"/><line class="ln" x1="80" y1="112" x2="80" y2="150"/><line class="ln" x1="124" y1="112" x2="124" y2="150"/>
  <circle class="f-scratch" cx="96" cy="46" r="14"/><path fill="none" stroke="var(--scratch)" stroke-width="12" stroke-linecap="round" stroke-linejoin="round" d="M94 64 V102 H134 V146"/><path fill="none" stroke="var(--scratch)" stroke-width="7" stroke-linecap="round" d="M96 74 L140 90 L178 92"/>
  ${arrow(112,44,232,56,true)}${T(170,40,"cách màn hình ~50cm",{s:11,w:700,c:"txa"})}
  ${T(30,90,"lưng",{s:11,w:700,c:"txa"})}${T(30,104,"thẳng",{s:11,w:700,c:"txa"})}
  ${T(150,172,"bàn chân chạm sàn",{s:11,w:700,c:"txa"})}${T(170,124,"cổ tay thả lỏng",{s:11,w:700,c:"txa"})}`)}

/* Word (biểu tượng chung, không dùng logo) */
const WP={font:[14,44,56,14],size:[74,44,22,14],B:[14,60,16,14],I:[32,60,16,14],U:[50,60,16,14],color:[70,60,16,14],alL:[112,44,16,14],alC:[130,44,16,14],alR:[148,44,16,14],bul:[112,60,16,14],num:[130,60,16,14]};
function alignIco(x,y,k){const L=k==="alL"?[0,0,0]:k==="alC"?[2,4,2]:[4,8,4];return [0,1,2].map(i=>`<line class="ln1i" x1="${x+3+L[i]}" y1="${y+3+i*4}" x2="${x+13-(k==="alL"?[0,4,2][i]:k==="alR"?0:L[i])}" y2="${y+3+i*4}"/>`).join("")}
function wordWin(o={}){
  let s=R(6,6,308,188,"card",6)+`<rect x="7" y="7" width="306" height="18" rx="5" class="f-word"/>`+T(160,20,o.title||"Tài liệu1 - Word",{s:10,w:700,c:"txw"});
  ["File","Home","Insert","Layout","View"].forEach((t,i)=>{const x=14+i*44;if((o.tab||"Home")===t)s+=`<rect x="${x-4}" y="27" width="40" height="13" rx="3" class="soft2"/>`;s+=T(x,37,t,{a:"start",s:9,w:(o.tab||"Home")===t?800:500})});
  s+=`<rect x="8" y="41" width="304" height="36" class="soft"/>`;
  if((o.tab||"Home")==="Home"){
    s+=R(...WP.font,"card",2)+T(18,55,o.font||"Calibri",{a:"start",s:9})+R(...WP.size,"card",2)+T(85,55,o.size||"11",{s:9,w:700});
    s+=R(...WP.B,"card",2)+T(22,72,"B",{s:11,w:900})+R(...WP.I,"card",2)+`<text x="40" y="72" class="tx" font-size="11" font-style="italic" font-weight="700" text-anchor="middle">I</text>`+R(...WP.U,"card",2)+`<text x="58" y="71" class="tx" font-size="11" font-weight="700" text-anchor="middle" text-decoration="underline">U</text>`;
    s+=R(...WP.color,"card",2)+T(78,70,"A",{s:10,w:900})+`<rect x="72" y="70" width="12" height="3" fill="#e5383b"/>`;
    ["alL","alC","alR"].forEach(k=>{s+=R(...WP[k],"card",2)+alignIco(WP[k][0],WP[k][1],k)});
    s+=R(...WP.bul,"card",2)+`<circle class="ink" cx="116" cy="64" r="1.5"/><circle class="ink" cx="116" cy="69" r="1.5"/><line class="ln1i" x1="119" y1="64" x2="126" y2="64"/><line class="ln1i" x1="119" y1="69" x2="126" y2="69"/>`;
    s+=R(...WP.num,"card",2)+T(134,67,"1",{s:6,w:800})+T(134,72,"2",{s:6,w:800})+`<line class="ln1i" x1="137" y1="65" x2="144" y2="65"/><line class="ln1i" x1="137" y1="70" x2="144" y2="70"/>`;
  }
  if(o.tab==="Insert"){
    s+=R(14,44,46,30,"card",3)+`<rect x="28" y="47" width="18" height="13" rx="2" class="f-ok"/><circle class="eye" cx="33" cy="51" r="2"/>`+T(37,71,"Pictures",{s:7.5,w:700});
    s+=R(64,44,46,30,"card",3)+`<circle class="soft2" cx="80" cy="54" r="5"/><rect class="soft2" x="86" y="49" width="10" height="10"/>`+T(87,71,"Shapes",{s:7.5,w:700});
    s+=R(114,44,46,30,"card",3)+`<rect class="soft2" x="128" y="47" width="18" height="13"/><line class="ln1i" x1="128" y1="53" x2="146" y2="53"/><line class="ln1i" x1="137" y1="47" x2="137" y2="60"/>`+T(137,71,"Table",{s:7.5,w:700});
  }
  s+=`<rect x="48" y="82" width="224" height="110" class="stagebg"/>`;
  const lines=o.lines||[{t:""}];
  lines.forEach((l,i)=>{
    const y=102+i*(l.sz?l.sz+8:20), sz=l.sz||11, x=l.al==="c"?160:l.al==="r"?262:58, an=l.al==="c"?"middle":l.al==="r"?"end":"start";
    if(o.sel===i){const w=l.t.length*sz*.55+6;const sx=an==="middle"?x-w/2:an==="end"?x-w:x-3;s+=`<rect class="selbg" x="${sx}" y="${y-sz}" width="${w}" height="${sz+5}" rx="2"/>`}
    s+=`<text x="${x}" y="${y}" class="tx" font-size="${sz}" text-anchor="${an}" font-weight="${l.b?800:500}" ${l.i?'font-style="italic"':""} ${l.u?'text-decoration="underline"':""} ${l.c?`style="fill:${l.c}"`:""}>${l.t}</text>`;
  });
  if(o.img) s+=`<rect x="120" y="${o.img}" width="80" height="54" rx="4" class="f-ok"/><circle class="eye" cx="140" cy="${o.img+16}" r="7"/><path class="lnw" d="M126 ${o.img+48} l24 -20 l18 14 l10 -8 l16 14"/>`;
  if(o.hl){const r=WP[o.hl]||({pictures:[14,44,46,30],file:[10,27,26,13]})[o.hl];if(r){s+=ringR(...r)+cur(r[0]+r[2]-4,r[1]+r[3]-4);
    const cx=272,cy=146,g={B:T(cx,cy+12,"B",{s:34,w:900}),I:`<text x="${cx}" y="${cy+12}" class="tx" font-size="34" font-style="italic" font-weight="800" text-anchor="middle">I</text>`,U:`<text x="${cx}" y="${cy+10}" class="tx" font-size="30" font-weight="800" text-anchor="middle" text-decoration="underline">U</text>`,
      color:T(cx,cy+8,"A",{s:30,w:900})+`<rect x="${cx-14}" y="${cy+12}" width="28" height="6" fill="#e5383b"/>`,size:T(cx,cy+10,o.size||"11",{s:28,w:900}),
      alL:`<g transform="translate(${cx-20} ${cy-14}) scale(2.5)">${alignIco(0,0,"alL")}</g>`,alC:`<g transform="translate(${cx-20} ${cy-14}) scale(2.5)">${alignIco(0,0,"alC")}</g>`,alR:`<g transform="translate(${cx-20} ${cy-14}) scale(2.5)">${alignIco(0,0,"alR")}</g>`,
      bul:T(cx,cy+10,"• ≡",{s:24,w:900}),num:T(cx,cy+10,"1 ≡",{s:24,w:900}),pictures:`<rect x="${cx-18}" y="${cy-13}" width="36" height="26" rx="3" class="f-ok"/><circle class="eye" cx="${cx-8}" cy="${cy-4}" r="4"/>`}[o.hl];
    if(g) s+=`<circle cx="${cx}" cy="${cy}" r="34" class="hl"/>`+g+T(cx,cy+46,"phóng to",{s:9,c:"txm"});}}
  if(o.note) s+=lbl(160,184,o.note,12);
  return W(s);
}
function wordStart(){return W(R(6,6,308,188,"card",6)+`<rect x="7" y="7" width="70" height="186" rx="5" class="f-word"/>`+T(42,30,"Word",{s:12,w:800,c:"txw"})+T(20,56,"Home",{a:"start",s:10,c:"txw"})+T(20,76,"New",{a:"start",s:10,c:"txw"})+T(20,96,"Open",{a:"start",s:10,c:"txw"})
  +T(92,32,"Tạo mới",{a:"start",s:13,w:800})+`<rect x="92" y="44" width="62" height="80" rx="3" class="stagebg"/>`+ringR(92,44,62,80)+cur(130,96)+T(123,140,"Blank document",{s:9,w:800})
  +`<rect x="166" y="44" width="62" height="80" rx="3" class="soft"/><rect x="176" y="56" width="42" height="6" class="soft2"/><rect x="176" y="68" width="30" height="4" class="soft2"/>`+T(197,140,"Mẫu",{s:9,c:"txm"})
  +`<rect x="240" y="44" width="62" height="80" rx="3" class="soft"/>`+T(271,140,"Mẫu",{s:9,c:"txm"})+lbl(160,176,"Chọn tài liệu trống",13))}
function fileMenu(hl){return W(R(6,6,308,188,"card",6)+`<rect x="7" y="7" width="96" height="186" rx="5" class="f-word"/>`+["← Quay lại","New","Open","Save","Save As","Print"].map((t,i)=>{const y=34+i*24;return (t===hl?`<rect x="12" y="${y-15}" width="86" height="22" rx="4" class="hl"/>`:"")+T(20,y,t,{a:"start",s:11,w:t===hl?800:500,c:t===hl?"txk":"txw"})}).join("")
  +ringR(12,34+["← Quay lại","New","Open","Save","Save As","Print"].indexOf(hl)*24-15,86,22)
  +T(120,36,"Save As",{a:"start",s:14,w:800})+R(120,50,180,24,"soft",3)+T(128,66,"Thiep-sinh-nhat",{a:"start",s:11,w:700})+T(128,96,"Lưu vào: Documents",{a:"start",s:10,c:"txm"})+`<rect x="238" y="110" width="62" height="24" rx="4" class="hl"/>`+T(269,126,"Save",{s:11,w:800,c:"txk"}))}

/* Excel */
const XC=["A","B","C","D","E"];
const xcell=a=>{const c=XC.indexOf(a[0]),r=+a.slice(1);return {x:34+c*54,y:82+(r-1)*18}};
function excelWin(o={}){
  let s=R(6,6,308,188,"card",6)+`<rect x="7" y="7" width="306" height="18" rx="5" class="f-excel"/>`+T(160,20,"Sổ tính1 - Excel",{s:10,w:700,c:"txw"});
  ["File","Home","Insert","Formulas"].forEach((t,i)=>s+=T(14+i*48,37,t,{a:"start",s:9,w:(o.tab||"Home")===t?800:500}));
  if(o.tab==="Insert"){s+=R(250,28,52,16,"card",3)+[0,1,2].map(i=>`<rect x="${256+i*7}" y="${40-[6,10,8][i]}" width="5" height="${[6,10,8][i]}" fill="#217346"/>`).join("")+T(286,40,"Chart",{s:8,w:700})}
  else s+=R(250,28,52,16,"card",3)+T(262,40,"Σ",{s:11,w:900})+T(286,40,"Sum",{s:8,w:700});
  s+=R(8,48,40,14,"card",2)+T(28,59,o.name||o.sel||"A1",{s:9,w:700})+T(58,59,"fx",{s:9,c:"txm"})+R(70,48,240,14,"card",2)+T(76,59,o.fx||"",{a:"start",s:9,w:700});
  s+=`<rect x="8" y="66" width="304" height="16" class="soft"/>`;
  XC.forEach((c,i)=>{const x=34+i*54;s+=`<rect x="${x}" y="66" width="54" height="16" class="${o.hlCol===c?"hl":"xh"}"/>`+T(x+27,78,c,{s:9,w:700,c:o.hlCol===c?"txk":"tx"})});
  for(let r=1;r<=6;r++){const y=82+(r-1)*18;s+=`<rect x="8" y="${y}" width="26" height="18" class="${o.hlRow===r?"hl":"xh"}"/>`+T(21,y+13,r,{s:9,w:700,c:o.hlRow===r?"txk":"tx"});
    XC.forEach((c,i)=>{s+=`<rect x="${34+i*54}" y="${y}" width="54" height="18" class="xc"/>`})}
  if(o.range){const [a,b]=o.range.split(":"),p=xcell(a),q=xcell(b);s+=`<rect x="${p.x}" y="${p.y}" width="${q.x-p.x+54}" height="${q.y-p.y+18}" class="xrange"/>`}
  Object.entries(o.cells||{}).forEach(([a,v])=>{const p=xcell(a),num=typeof v==="number"||/^\d/.test(v);const bold=(o.bold||[]).includes(a);
    s+=T(num?p.x+50:p.x+4,p.y+13,v,{a:num?"end":"start",s:9.5,w:bold?800:500,c:(o.red||[]).includes(a)?"txa":"tx"})});
  if(o.sel){const p=xcell(o.sel);s+=`<rect x="${p.x}" y="${p.y}" width="54" height="18" class="xsel"/><rect x="${p.x+50}" y="${p.y+14}" width="6" height="6" class="xhandle"/>`}
  if(o.fill){const p=xcell(o.sel),q=xcell(o.fill);s+=`<rect x="${p.x}" y="${p.y}" width="54" height="${q.y-p.y+18}" class="xdash"/>`+cur(p.x+52,q.y+12)+arrow(p.x+62,p.y+20,p.x+62,q.y+14)}
  if(o.handle){const p=xcell(o.sel);s+=ring(p.x+53,p.y+17,9)}
  if(o.resize) s+=ring(88,74,10)+`<path class="ln" d="M80 74 h16 M80 74 l4 -3 M80 74 l4 3 M96 74 l-4 -3 M96 74 l-4 3"/>`;
  if(o.hl==="sum") s+=ringR(250,28,52,16)+cur(290,40);
  if(o.hl==="chart") s+=ringR(250,28,52,16)+cur(290,40);
  if(o.chart){const v=o.chart,mx=Math.max(...v);s+=R(150,96,150,92,"card",4)+`<line class="ln1" x1="164" y1="176" x2="292" y2="176"/>`+v.map((n,i)=>{const h=n/mx*66;return `<rect x="${172+i*28}" y="${176-h}" width="18" height="${h}" rx="2" fill="#217346"/>`}).join("")}
  if(o.note) s+=lbl(160,186,o.note,12);
  return W(s);
}

