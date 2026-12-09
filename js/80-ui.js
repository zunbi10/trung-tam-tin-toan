/* ===================== GIAO DIỆN ===================== */
/* ===================== v4: KHUNG ỨNG DỤNG (app shell) =====================
   Một <header class="top"> duy nhất: desktop = sidebar trái cố định; tablet = sidebar thu gọn (icon); mobile = thanh trên gọn.
   Thanh điều hướng chính (.progsw cho học sinh / .ptabs cho quản lý) là MỘT phần tử: trong sidebar ở desktop, thành bottom-nav ở mobile.
   Nút phụ (Góc của em, trò chơi, thư viện, giao diện) dùng data-act="nav" để không trùng bộ chọn với nút trong trang. */
const icn=(n,c)=>`<svg class="i${c?" "+c:""}" aria-hidden="true" focusable="false"><use href="#i-${n}"></use></svg>`;
const THEME_NAMES={auto:"Theo thiết bị",light:"Sáng",dark:"Tối"};
function themeCur(){const t=document.documentElement.dataset.theme;return t==="light"||t==="dark"?t:"auto"}
function themeSet(t){const r=document.documentElement;if(t==="light"||t==="dark")r.dataset.theme=t;else delete r.dataset.theme;
  try{if(t==="auto")localStorage.removeItem("tt.theme");else localStorage.setItem("tt.theme",t)}catch(e){}}
function themeBtn(){const t=themeCur(),nx={auto:"light",light:"dark",dark:"auto"}[t];
  return `<button class="navi themebtn" data-act="theme" title="Giao diện: ${THEME_NAMES[t]}" aria-label="Giao diện: ${THEME_NAMES[t]}. Bấm để chuyển sang ${THEME_NAMES[nx]}"><span class="ni">${icn(t==="dark"?"moon":t==="light"?"sun":"contrast")}</span><span class="nl">Giao diện: ${THEME_NAMES[t]}</span></button>`}
const NAV_ICON={home:"home",toan:"math",tin:"monitor",tracks:"layers",skills:"library",me:"user",games:"gamepad",
  users:"users",classes:"class",studio:"pen",progress:"chart",exams:"file",settings:"settings",class:"class",week:"calendar",more:"more",
  hq:"target",hclasses:"class",teachers:"users",students:"user",reports:"printer",notices:"bell",plan:"calendar",today:"clock"}; /* v6 */
const navLabel=(id,n)=>`<span class="ni">${icn(NAV_ICON[id]||"list")}</span><span class="nl">${n}</span>`;
/* mục phụ của học sinh (sidebar desktop + sheet "Thêm" ở mobile) */
function navExtras(){const k=curKid();if(!k||isAdult(k)||(S.who&&S.who.preview)||(S.who&&S.who.parent))return [];
  const cur=S.view==="me"?"me":["games","gameplay"].includes(S.view)?"games":"";
  return [["me","Góc của em",cur==="me"],["games","Phòng trò chơi",cur==="games"],["skills","Thư viện bài kỹ năng",S.prog==="skills"&&S.view==="home"]]}
function navMain(){if(S.who&&S.who.parent&&!S.who.preview)return ptabsHTML();return progNav()}
function navOverflow(){/* tab quản lý thứ 5+ (ẩn khỏi bottom-nav ở mobile) */if(!(S.who&&S.who.parent&&!S.who.preview))return [];
  const cur=curTab();return roleTabs().slice(4).map(([id,n])=>[ "ptab:"+id,n,cur===id,id])}
/* v6 MWG (ui-components/dialog, Rule 3): có Popover API → sheet là popover luôn có trong DOM, nút "Thêm" mở/đóng bằng popovertarget
   (light-dismiss, Esc, lớp trên cùng do trình duyệt lo); không có → lớp phủ tự chế cũ, chỉ vẽ khi mở. */
const POPOVER_OK=Object.prototype.hasOwnProperty.call(HTMLElement.prototype,"popover");
function navSheet(){if(!S.who||(!S.navMore&&!POPOVER_OK))return "";const ex=navExtras(),ov=navOverflow();
  return `${POPOVER_OK?"":`<div class="sheetback" data-act="nav" data-to="close"></div>`}<section class="sheet" ${POPOVER_OK?"popover":'role="dialog" aria-modal="true"'} aria-labelledby="navsheet-t" id="navsheet">
   <div class="sheeth"><b id="navsheet-t">Thêm</b><button class="iconbtn" data-act="nav" data-to="close"${POPOVER_OK?' popovertarget="navsheet" popovertargetaction="hide"':""} aria-label="Đóng">${icn("x")}</button></div>
   <div class="sheetl">${ov.map(([to,n,on,id])=>`<button class="navi${on?" on":""}" data-act="nav" data-to="${to}">${navLabel(id,n)}</button>`).join("")}
    ${ex.map(([id,n,on])=>`<button class="navi${on?" on":""}" data-act="nav" data-to="${id}">${navLabel(id,n)}</button>`).join("")}
    ${themeBtn()}</div></section>`}
function header(){
  const k=S.who&&S.who.kid?kidById(S.who.kid):null, ex=navExtras(), main=S.who?navMain():"";
  return `<header class="top">
    <button class="brand" data-act="home" aria-label="Về trang chính"><span class="mark">${esc(centerMark())}</span><b>${esc(centerName())}</b></button>
    ${main?`<div class="navwrap">${main}<button class="navmore" data-act="nav" data-to="more"${POPOVER_OK?' popovertarget="navsheet"':""} aria-expanded="${!!S.navMore}" aria-controls="navsheet">${navLabel("more","Thêm")}</button></div>`:""}
    ${ex.length?`<nav class="snav" aria-label="Tiện ích">${ex.map(([id,n,on])=>`<button class="navi${on?" on":""}" data-act="nav" data-to="${id}" title="${n}"${on?' aria-current="page"':""}>${navLabel(id,n)}</button>`).join("")}</nav>`:""}
    ${S.who?`<div class="who"><span class="sync" id="sync">${syncText()}</span>
      ${k?`<button class="chip mechip" data-act="me" title="Góc của em">${avatarSvg(k,lookOf(k.id),30)}<span class="whon">${esc(k.name)}</span><span class="chipstar">${icn("star")}${starsOf(k.id)}</span></button>`:`<span class="chip"><span class="ava" style="background:var(--brand)">${esc(roleShort(S.who.role))}</span><span class="whon">${esc(S.who.name||roleName(S.who.role))}<small>${esc(roleName(myRole()))}</small></span></span>`}
      ${bellBtn()}${themeBtn()}
      <button class="btn ghost small logout" data-act="logout" aria-label="Đăng xuất" title="Đăng xuất">${icn("logout")}<span class="nl">Đăng xuất</span></button></div>`:""}
  </header><span id="main" tabindex="-1"></span>${navSheet()}`;
}
function centerMark(){const n=centerName().replace(/^(Trung tâm|Lớp|TT)\s+/i,"").trim();const w=n.split(/\s+/).filter(Boolean);
  return (w.length>1?w[0][0]+w[w.length-1][0]:n.slice(0,2)||"TT").toUpperCase()}
/* breadcrumb: giữ nút .crumb (quay lại) + đường dẫn hiện tại */
function crumbs(btn,cur){return `<nav class="bc" aria-label="Đường dẫn">${btn}${cur?`<span class="bcsep" aria-hidden="true">/</span><span class="bccur" aria-current="page">${cur}</span>`:""}</nav>`}

function vLogin(){
  return `<section class="login">
   <div class="lside"><button class="brand" data-act="home" aria-label="${esc(centerName())}"><span class="mark">${esc(centerMark())}</span><b>${esc(centerName())}</b></button>
    <div class="lpitch"><h2>Học Toán, Tin học và kỹ năng số theo đúng chương trình trên lớp.</h2>
     <ul class="lfeat"><li>${icn("book")}<span>Bám sát sách Kết nối tri thức và tài liệu của trường, lớp 6–9</span></li><li>${icn("target")}<span>Mức thành thạo cho từng phần học</span></li><li>${icn("users")}<span>Giáo viên và phụ huynh theo dõi tiến độ</span></li></ul></div></div>
   <div class="lbox"><div class="lhead"><h1>Đăng nhập</h1><p>Dùng mã và mật khẩu ${esc(centerName())} đã cấp cho em.</p></div>
   <form class="lform" data-form="login" novalidate>
    ${(()=>{/* MWG: autofill-sign-in-form + required-field-feedback + accessible-error-announcement (docs/MODERN-WEB.md) */
      const bad=f=>(S.errF||[]).includes(f),inv=f=>bad(f)?` class="uinv" aria-invalid="true" aria-describedby="lerr ${f}-err"`:` aria-invalid="false"`;
      return `<label for="luser">Mã đăng nhập<input id="luser" name="username" required autocapitalize="off" autocorrect="off" autocomplete="username" spellcheck="false" enterkeyhint="next" placeholder="ví dụ hs001" data-error="luser-err"${inv("luser")} value="${esc(S.lastUser||"")}"></label>
    <p class="ferr" id="luser-err">${icn("alert","sm")}<span>Lỗi: hãy nhập mã đăng nhập.</span></p>
    <label for="lpass">Mật khẩu<span class="pwrow"><input id="lpass" name="password" type="password" required autocomplete="current-password" enterkeyhint="go" data-error="lpass-err"${inv("lpass")}><button type="button" class="eye" data-act="peek" aria-label="Hiện mật khẩu">Hiện</button></span></label>
    <p class="ferr" id="lpass-err">${icn("alert","sm")}<span>Lỗi: hãy nhập mật khẩu.</span></p>`})()}
    ${S.err?`<p class="err" id="lerr" role="alert">${icn("alert")}<span>${esc(S.err)}</span></p>`:""}
    <button class="btn lg" type="submit">Đăng nhập</button>
    <p class="lhint">Quên mật khẩu? Nhờ thầy cô ở trung tâm đặt lại giúp em.</p></form>
    <div class="lfoot">${themeBtn()}</div></div></section>`;
}

function vHome(){
  if(isAdult(curKid())) return addrHTML(vAdultHome(),curKid());
  if(S.prog==="tin"&&!tinOn()) return vTracks(); /* v5: Tin SGK ẩn → về Tin kỹ năng */
  if(S.prog==="toan"||S.prog==="tin") return vTree(S.prog);
  if(S.prog==="tracks") return vTracks();
  if(S.prog==="skills") return vSkillMap();
  return vStudentHome();
}
/* thư viện bài kỹ năng = trang "Tin học" cũ (bản đồ môn × tầng) */
function vSkillMap(){
  const k=kidById(S.who.kid), p=progOf(k.id), done=Object.keys(p.done).length;
  const mine=levelForAge(k.age), nx=nextFor(k);
  const mins=LESSONS.filter(l=>p.done[l.id]).reduce((a,l)=>a+l.min,0);
  const row=s=>{
    if(!s.open) return `<tr><th class="subj" scope="row"><span class="subico" style="color:var(--lock)">${ico(s.id)}</span>${s.name}</th><td colspan="4"><span class="soon">Sắp có</span></td></tr>`;
    return `<tr><th class="subj" scope="row"><span class="subico" style="color:${s.color}">${ico(s.id)}</span>${s.name}</th>${LEVELS.map(l=>{
      const ls_=lessonsOf(s.id,l.id); if(!ls_.length) return `<td><div class="cell empty">Sắp có</div></td>`;
      const d=ls_.filter(x=>isDone(k.id,x.id)).length;
      return `<td><button class="cell${l.id===mine?" mine":""}" data-act="subj" data-id="${s.id}" data-lvl="${l.id}" aria-label="${s.name} ${l.name}: ${d} trên ${ls_.length} bài">
        <span class="n">${d}/${ls_.length} bài</span><span class="bar"><i style="width:${d/ls_.length*100}%;background:${s.color}"></i></span></button></td>`}).join("")}</tr>`};
  return `${header()}<button class="crumb" data-act="prog" data-id="home">← Trang chủ</button>
  <section class="greet"><div><h1>Thư viện bài kỹ năng</h1><p>Chào ${k.name}! Học từng bài theo môn và tầng.</p>${rankCard(k.id)}</div>
   <div class="stars"><div class="stat"><b>${starsOf(k.id)}</b><span>sao</span></div><div class="stat"><b class="fl">${FLAME}${streakOf(k.id)}</b><span>ngày liên tục</span></div><div class="stat"><b>${done}</b><span>bài xong</span></div></div></section>
  ${nx?`<div class="next"><div><small>Bài gợi ý tiếp theo · ${subjById(nx.subj).name}</small><h2>${nx.title}</h2></div>
    <button class="btn" data-act="open" data-id="${nx.id}">Học ngay · ${nx.min} phút</button></div>`
     :`<div class="next"><div><small>Tuyệt vời</small><h2>Em đã học xong tất cả bài hiện có!</h2></div></div>`}
  ${assignedHTML(k,"skills")}
  <div class="game">${leaderboard()}<div class="gside">${weeklyCard(k.id)}<button class="mecard" data-act="me">${avatarSvg(k,lookOf(k.id),72)}<span><b>Góc của em</b><small>${badgesOf(k.id).length} huy hiệu · ${ITEMS.filter(i=>starsOf(k.id)>=i.need).length}/${ITEMS.length} đồ trang trí</small></span><span class="go">→</span></button><button class="mecard" data-act="games"><span class="gico" aria-hidden="true">▶</span><span><b>Phòng trò chơi</b><small>Ghép phím tắt · Đố nhanh 60s · Xếp khối</small></span><span class="go">→</span></button></div></div>
  <div class="sec-h"><h2>Bản đồ học tập</h2><p>Ô viền tím là tầng hợp với tuổi em · học vượt tầng thoải mái</p></div>
  <div class="mapwrap"><table class="map"><thead><tr><th>Môn</th>${LEVELS.map((l,i)=>`<th><span class="lvh">${rankIco(i,18)}<span>${l.name}<small>${l.ages}</small></span></span></th>`).join("")}</tr></thead>
  <tbody>${SUBJECTS.filter(s=>!s.hidden&&!s.program).map(row).join("")}</tbody></table></div>`;
}

function vSubject(){
  const k=kidById(S.who.kid), s=subjById(S.subj), nx=nextFor(k);
  let n=0;
  return `${header()}<button class="crumb" data-act="home">← Bản đồ học tập</button>
  <section class="subjhead" style="background:${s.soft}"><div><h1 style="color:${s.color}"><span class="subico big">${ico(s.id)}</span>${s.name}</h1><p>${s.desc}</p></div>
   <div class="stat"><b>${lessonsOf(s.id).filter(l=>isDone(k.id,l.id)).length}/${lessonsOf(s.id).length}</b><span>bài đã xong</span></div></section>
  ${s.id==="typing"?`<div class="next" style="background:var(--typing)"><div><small>Luyện thêm bao nhiêu cũng được</small><h2>Phòng luyện gõ</h2></div><button class="btn" data-act="room" style="color:var(--typing)">Vào luyện →</button></div>`:""}
  ${LEVELS.map(l=>{const ls_=lessonsOf(s.id,l.id); if(!ls_.length) return "";
    return `<div class="lvl" id="lvl-${l.id}"><h3>${l.name} <span>${l.ages}</span></h3><div class="lessons">${ls_.map(x=>{n++;const d=isDone(k.id,x.id);
      return `<button class="les${d?" done":""}${nx&&nx.id===x.id?" rec":""}" data-act="open" data-id="${x.id}">
       <span class="num">${d?"✓":n}</span><b>${x.title}</b><small>${x.min} phút · ${x.steps.length} bước${nx&&nx.id===x.id?" · gợi ý":""}${x.exam&&((progOf(k.id).exam||{})[x.exam])?" · Kỷ lục "+((progOf(k.id).exam||{})[x.exam].best)+"/"+(x.exam==="ic3"?15:5):""}</small><span class="thumb">${figs((v=>Array.isArray(v)?v.slice(-1):v)(stepVis(x.steps[x.steps.length-1])))}</span></button>`}).join("")}</div></div>`}).join("")}
  ${libHTML(s.id)}`;
}

const figs=v=>(Array.isArray(v)?v:[v]).join("");
function vLesson(){
  const k=kidById(S.who.kid), L=lesById(S.les), s=subjById(L.subj);
  const total=L.steps.length+2; // intro + steps + check
  const voice=voiceOf(k);
  let body="", foot="";
  if(S.step===-1){ // hoàn thành
    return `${header()}<div class="player"><div class="win"><div class="big">★</div><h2>Giỏi lắm, ${k.name}!</h2>
     <p>Em đã xong bài “${lesTitle(L,k)}”.</p>
     ${(()=>{const w=S.win||{};return (w.stars?`<p class="gain">+${w.stars} sao${w.bonus?` · +${w.bonus} sao thưởng vì trả lời đúng ngay lần đầu`:""}</p>`:`<p class="muted">Bài này em đã học rồi, ôn lại là rất tốt!</p>`)
       +(w.m?`<p class="mwin" id="mwin"><span class="msq m-${w.m.level}" aria-hidden="true"></span> Mức thành thạo của phần: <b>${mName(w.m.level)}</b> · lần này ${Math.round(w.m.last*100)}%, tốt nhất ${Math.round(w.m.best*100)}%</p>`:"")
       +(w.wc?`<p class="gain">Hoàn thành thử thách tuần! +${STAR_WC} sao</p>`:"")
       +(w.rank?`<div class="rankup">${rankIco(w.rank.r,56)}<div><small>Thăng hạng!</small><b>${w.rank.name}</b></div></div>`:"")
       +((w.badges||[]).length?`<div class="newb"><p><b>Huy hiệu mới!</b></p><div class="medals">${w.badges.map(b=>medal(b,true)).join("")}</div></div>`:"")})()}
     <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-top:16px">
      ${(()=>{const pg=S.lesFrom==="track"?null:progOfLesson(L)||(S.lesFrom==="tin"?"tin":null);if(pg){if(S.who&&S.who.preview)return "";/* v3: phần kế tiếp theo cây SGK (bài → chương → học kỳ) */
        const nx=treeSeqNext(L,k)||treeNext(k,pg,L.grade);return nx?`<button class="btn" id="mnextbtn" data-act="open" data-id="${nx.id}" data-from="${pg}">Phần tiếp theo: ${lesTitle(nx,k)}</button>`:""}
       if(S.lesFrom==="track"){const nx=trackNextAfter(L,k);return nx?`<button class="btn" data-act="open" data-id="${nx.id}" data-from="track">Phần tiếp theo: ${lesTitle(nx,k)}</button>`:""}
       const nx=nextFor(k);return nx?`<button class="btn" data-act="open" data-id="${nx.id}">Bài tiếp: ${lesTitle(nx,k)}</button>`:""})()}
      <button class="btn ghost" data-act="subj" data-id="${s.id}">${lesBackName(L,s)}</button></div>${L.scratchTut?`<div class="sctutwrap">${scratchTutBtn(L)}</div>`:""}</div>
     ${L.links?`<div class="more"><h3>Tìm hiểu thêm</h3>${linkCards(L.links)}</div>`:""}</div>`;
  }
  if(S.step===0){
    const goal=stepVis(L.steps[L.steps.length-1]);
    body=`<div class="stepno">Mở đầu</div><div class="stepgrid"><div class="figs">${figs(goal)}<span class="figcap">Cuối bài em sẽ làm được thế này</span></div><div>${ljBookSubj(L.subj)?mathGoalHTML(L):""}<p class="intro">${L.tex?texInline(L.intro[voice],{br:true}):esc(L.intro[voice])}</p>
     <div class="voice">Giọng kể:<button data-act="voice" data-v="young" aria-pressed="${voice==="young"}">Kể chuyện</button><button data-act="voice" data-v="old" aria-pressed="${voice==="old"}">Rõ ràng</button></div>${scratchTutBtn(L)}</div></div>`;
    foot=`<button class="btn ghost" data-act="subj" data-id="${s.id}">Thoát</button><button class="btn" data-act="step" data-d="1">Bắt đầu</button>`;
  } else if(S.step<=L.steps.length){
    const st=L.steps[S.step-1];
    if(st.sim||st.choice){
      const key=S.les+"-"+S.step, done=!!S.simDone[key];
      if(st.sim&&st.sim.setup&&!S.simSetup[key]){st.sim.setup(S.sim);S.simSetup[key]=true}
      body=`<div class="stepno"><span class="stepbig">${S.step}</span> Bước ${S.step} / ${L.steps.length} · ${st.sim?"Thực hành trên máy ảo":"Chọn cách làm đúng"}</div><p class="say">${st.t}</p>`
       +(st.sim?`<div class="simwrap"><div id="simbox" class="simbox"><div id="simroot" class="simroot"></div><div id="simfx" class="simfx${done?" ok":""}">${done?`<span>✓</span><b>${st.sim.ok||"Đúng rồi!"}</b>`:""}</div></div>
         ${st.sim.vkeys?vkeysHTML(st.sim.vkeys):""}
         <p id="simmsg" class="simmsg${done?" ok":""}">${done?(st.sim.ok||"Đúng rồi!")+" Nhấn “Xong bước này” để đi tiếp.":"Hãy tự làm trên máy tính ảo ở trên."}</p>
         <details class="simhelp"><summary>Xem hình hướng dẫn</summary><div class="figs">${figs(st.v)}</div></details></div>`
        :`<div class="stepgrid"><div class="figs">${figs(st.v)}</div><div>${choiceHTML(st,key)}</div></div>`);
      foot=`<button class="btn ghost" data-act="step" data-d="-1">← Quay lại</button><button class="btn${done?" pop":""}" id="nextbtn" data-act="step" data-d="1" ${done?"":"disabled"}>${S.step===L.steps.length?"Làm câu đố":"Xong bước này →"}</button>`;
    } else if(st.wordlab||st.excellab){
      const key=S.les+"-"+S.step, done=!!S.simDone[key], isW=!!st.wordlab, cfg=st.wordlab||st.excellab;
      labState(st);
      body=`<div class="stepno"><span class="stepbig">${S.step}</span> Bước ${S.step} / ${L.steps.length} · Thực hành trên ${isW?"Word ảo":"Excel ảo"}</div><p class="say">${st.t}</p>${st.tip?`<div class="tip"><b>Mẹo:</b> ${st.tip}</div>`:""}
       <div class="labwrap">${isW?wlHTML(st):xlHTML(st)}
       <p id="simmsg" class="simmsg${done?" ok":""}">${done?(cfg.ok||"Đúng rồi!")+" Nhấn “Xong bước này” để đi tiếp.":"Hãy tự làm trong khung ở trên."}</p>${L.exam&&!done?`<p class="exskip"><button class="btn ghost small" data-act="examskip">Bỏ qua nhiệm vụ này →</button></p>`:""}
       ${st.v?`<details class="simhelp"><summary>Xem hình hướng dẫn</summary><div class="figs">${figs(st.v)}</div></details>`:""}</div>`;
      foot=`<button class="btn ghost" data-act="step" data-d="-1">← Quay lại</button><button class="btn${done?" pop":""}" id="nextbtn" data-act="step" data-d="1" ${done?"":"disabled"}>${S.step===L.steps.length?"Làm câu đố":"Xong bước này →"}</button>`;
    } else if(st.blocklab){
      const key=S.les+"-"+S.step, done=!!S.simDone[key], cfg=st.blocklab;
      body=`<div class="stepno"><span class="stepbig">${S.step}</span> Bước ${S.step} / ${L.steps.length} · Xưởng khối lệnh</div><p class="say">${st.t}</p>${st.tip?`<div class="tip"><b>Mẹo:</b> ${st.tip}</div>`:""}
       ${blabHTML(key,cfg,done)}
       <p id="simmsg" class="simmsg${done?" ok":""}">${done?(cfg.ok||"Đúng rồi!")+" Nhấn “Xong bước này” để đi tiếp.":"Xếp khối xong, nhấn ▶ Chạy thử để kiểm tra."}</p>
       ${st.v?`<details class="simhelp"><summary>Xem hình hướng dẫn</summary><div class="figs">${figs(st.v)}</div></details>`:""}`;
      foot=`<button class="btn ghost" data-act="step" data-d="-1">← Quay lại</button><button class="btn${done?" pop":""}" id="nextbtn" data-act="step" data-d="1" ${done?"":"disabled"}>${S.step===L.steps.length?"Làm câu đố":"Xong bước này →"}</button>`;
    } else if(st.slidelab){
      const key=S.les+"-"+S.step, done=!!S.simDone[key], cfg=st.slidelab;
      slState(st);
      body=`<div class="stepno"><span class="stepbig">${S.step}</span> Bước ${S.step} / ${L.steps.length} · Xưởng trình chiếu</div><p class="say">${st.t}</p>${st.tip?`<div class="tip"><b>Mẹo:</b> ${st.tip}</div>`:""}
       <div class="labwrap">${slabHTML(st)}
       <p id="simmsg" class="simmsg${done?" ok":""}">${done?(cfg.ok||"Đúng rồi!")+" Nhấn “Xong bước này” để đi tiếp.":"Hãy tự làm trong xưởng trình chiếu ở trên."}</p>
       ${st.v?`<details class="simhelp"><summary>Xem hình hướng dẫn</summary><div class="figs">${figs(st.v)}</div></details>`:""}</div>`;
      foot=`<button class="btn ghost" data-act="step" data-d="-1">← Quay lại</button><button class="btn${done?" pop":""}" id="nextbtn" data-act="step" data-d="1" ${done?"":"disabled"}>${S.step===L.steps.length?"Làm câu đố":"Xong bước này →"}</button>`;
    } else if(st.puzzle){
      const key=S.les+"-"+S.step, done=!!S.simDone[key], cfg=st.puzzle;
      const dm={order:"Dùng nút ▲▼ xếp các thẻ đúng thứ tự, rồi nhấn ✓ Kiểm tra.",bits:"Nhấp bóng đèn để bật/tắt sao cho tổng bằng số cần tạo.",pixel:"Tô các ô theo dãy số bên trái mỗi hàng."}[cfg.kind];
      body=`<div class="stepno"><span class="stepbig">${S.step}</span> Bước ${S.step} / ${L.steps.length} · Thử thách tư duy</div><p class="say">${st.t}</p>${st.tip?`<div class="tip"><b>Mẹo:</b> ${st.tip}</div>`:""}
       ${pzHTML(st)}
       <p id="simmsg" class="simmsg${done?" ok":""}">${done?(cfg.ok||"Đúng rồi!")+" Nhấn “Xong bước này” để đi tiếp.":dm}</p>
       ${st.v?`<details class="simhelp"><summary>Xem hình hướng dẫn</summary><div class="figs">${figs(st.v)}</div></details>`:""}`;
      foot=`<button class="btn ghost" data-act="step" data-d="-1">← Quay lại</button><button class="btn${done?" pop":""}" id="nextbtn" data-act="step" data-d="1" ${done?"":"disabled"}>${S.step===L.steps.length?"Làm câu đố":"Xong bước này →"}</button>`;
    } else if(st.checklist){
      const p=progOf(k.id);
      body=`<div class="stepno"><span class="stepbig">${S.step}</span> Bước ${S.step} / ${L.steps.length} · Checklist ôn thi</div><p class="say">${st.t}</p>
       <div class="ckl">${st.checklist.items.map(it=>{
         const all=it.ids.length&&it.ids.every(x=>p.done[x]), some=it.ids.some(x=>p.done[x]);
         return `<div class="cki${all?" ok":some?" part":""}"><span class="ckt">${all?"✓":some?"…":""}</span><div><b>${it.t}</b>
          <span class="cklinks">${it.ids.map(x=>{const LL=lesById(x);return LL?`<button class="cklink${p.done[x]?" done":""}" data-act="open" data-id="${x}">${p.done[x]?"✓ ":""}${LL.title}</button>`:""}).join("")}${it.note?`<em>${it.note}</em>`:""}</span></div></div>`}).join("")}</div>`;
      foot=`<button class="btn ghost" data-act="step" data-d="-1">← Quay lại</button><button class="btn" data-act="step" data-d="1">${S.step===L.steps.length?"Làm câu đố":"Xong bước này →"}</button>`;
    } else if(st.ic3){
      const key=S.les+"-"+S.step;
      if(!S.ic3||S.ic3.key!==key) ic3New(key);
      if(S.ic3&&!S.ic3.done&&!IC3T) IC3T=setInterval(ic3Tick,1000);
      const done=!!S.simDone[key];
      body=`<div class="stepno"><span class="stepbig">${S.step}</span> Bước ${S.step} / ${L.steps.length} · Phòng thi thử</div><p class="say">${st.t}</p>${ic3HTML(key)}`;
      foot=`<button class="btn ghost" data-act="step" data-d="-1">← Quay lại</button><button class="btn${done?" pop":""}" id="nextbtn" data-act="step" data-d="1" ${done?"":"disabled"}>${S.step===L.steps.length?"Làm câu đố":"Xong bước này →"}</button>`;
    } else if(st.examEnd){
      const sc=examScore(L,S.les), rec=(progOf(k.id).exam||{})[L.exam];
      let ti=0;
      body=`<div class="stepno"><span class="stepbig">${S.step}</span> Bước ${S.step} / ${L.steps.length} · Kết quả thi thử</div>
       <div class="exend"><div class="exscore">${sc.got}<small>/${sc.tot}</small></div>
       <p class="say exmid">${sc.got===sc.tot?"Xuất sắc! Em làm đúng cả "+sc.tot+" nhiệm vụ.":sc.got>=3?"Khá lắm! Xem lại các nhiệm vụ chưa đạt rồi thi lại nhé.":"Không sao! Ôn lại bài rồi làm lại đề, em sẽ phá kỷ lục thôi."}</p>
       <ul class="exlist">${L.steps.map((s2,i)=>{if(!(s2.wordlab||s2.excellab))return "";ti++;const okd=!!S.simDone[S.les+"-"+(i+1)];
         return `<li class="${okd?"ok":"no"}">${okd?"✓":"✗"} Nhiệm vụ ${ti}</li>`}).join("")}</ul>
       ${rec?`<p class="muted">Kỷ lục của em: <b>${rec.best}/${sc.tot}</b> · đã thi ${rec.n} lần</p>`:""}
       <div class="exbtns"><button class="btn ghost" data-act="open" data-id="${L.id}">Làm lại đề</button></div></div>`;
      foot=`<button class="btn ghost" data-act="step" data-d="-1">← Quay lại</button><button class="btn" data-act="step" data-d="1">${S.step===L.steps.length?"Làm câu đố":"Xong bước này →"}</button>`;
    } else if(st.code!==undefined||st.web!==undefined){
      const key=S.les+"-"+S.step, isWeb=st.web!==undefined, code=(S.code[key]!==undefined)?S.code[key]:(isWeb?st.web:st.code);
      const pass=!!S.pass[key]||(isWeb&&!st.expectCode);
      body=`<div class="stepno"><span class="stepbig">${S.step}</span> Bước ${S.step} / ${L.steps.length} · ${isWeb?"Thực hành HTML":"Thực hành Python"}</div><p class="say">${st.t}</p>${st.tip?`<div class="tip"><b>Mẹo:</b> ${st.tip}</div>`:""}
       ${ideTabsHTML(key,isWeb)}<div class="ide${isWeb?" web":""} tab-${ideTabOf(key)}"><div class="edcol" id="idecode" role="tabpanel" aria-labelledby="idt-code"><div class="edhead"><span>${isWeb?"HTML · gõ là thấy ngay":"Python"}</span>
         ${isWeb?"":`<button class="btn small run" data-act="run">▶ Chạy</button>`}<button class="btn ghost small" data-act="codereset">Code ban đầu</button></div>
         <textarea id="ed" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" aria-label="Khung viết code" inputmode="text" enterkeyhint="enter">${esc(code)}</textarea>${symBarHTML(isWeb)}</div>
        <div class="outcol" id="ideout" role="tabpanel" aria-labelledby="idt-out"><div class="edhead"><span>${isWeb?"Trang web":"Kết quả"}</span>${isWeb?"":`<button class="btn small run idrun" data-act="run">▶ Chạy lại</button>`}</div>${isWeb?`<div id="webprev"></div>`:`<pre id="pyout"><span class="pmuted">Nhấn ▶ Chạy để xem kết quả.</span></pre><div id="pyturtle" hidden></div>`}</div></div>
       ${isWeb?"":ptBtnHTML(code)}
       <p id="passmsg" class="passmsg${pass?" ok":""}">${pass?"Đạt rồi! Nhấn “Xong bước này”.":(st.need||(isWeb?"":"Nhấn ▶ Chạy để hoàn thành bước này."))}</p>`;
      foot=`<button class="btn ghost" data-act="step" data-d="-1">← Quay lại</button><button class="btn" id="nextbtn" data-act="step" data-d="1" ${pass?"":"disabled"}>${S.step===L.steps.length?"Làm câu đố":"Xong bước này →"}</button>`;
    } else if(st.linkstep){
      body=`<div class="stepno"><span class="stepbig">${S.step}</span> Bước ${S.step} / ${L.steps.length} · Tìm hiểu thêm</div><p class="say">${st.t}</p>${st.tip?`<div class="tip"><b>Mẹo:</b> ${st.tip}</div>`:""}${linkCards(st.linkstep)}`;
      foot=`<button class="btn ghost" data-act="step" data-d="-1">← Quay lại</button><button class="btn" data-act="step" data-d="1">${S.step===L.steps.length?"Làm câu đố":"Xong bước này →"}</button>`;
    } else if(st.practice){
      const P=S.prac||(S.prac={i:0,err:0}), txt=st.practice, done=P.i>=txt.length;
      body=`<div class="stepno"><span class="stepbig">${S.step}</span> Bước ${S.step} / ${L.steps.length} · Luyện gõ</div><p class="say">${st.t}</p>${pracWidget(txt,P)}`;
      foot=`<button class="btn ghost" data-act="step" data-d="-1">← Quay lại</button><button class="btn" data-act="step" data-d="1" ${done?"":"disabled"}>${S.step===L.steps.length?"Làm câu đố":"Xong bước này →"}</button>`;
    } else if(st.mquiz||st.mnum||st.messay||st.mtf){
      const key=S.les+"-"+S.step, done=!!S.simDone[key];
      body=`<div class="stepno"><span class="stepbig">${S.step}</span> Bước ${S.step} / ${L.steps.length} · ${st.mquiz?"Trắc nghiệm":st.mnum?"Điền đáp số":st.mtf?"Đúng / sai":"Tự luận có hướng dẫn"}</div>${st.t?`<p class="say">${st.t}</p>`:""}${st.tip?`<div class="tip"><b>Mẹo:</b> ${st.tip}</div>`:""}
       ${st.mquiz?mqHTML(st,key):st.mnum?`<div class="mqq mnq">${st.mnum.q}</div>${st.mnum.fig||""}${mnHTML(st,key)}`:st.mtf?tfHTML(st,key):esHTML(st,key)}`;
      foot=`<button class="btn ghost" data-act="step" data-d="-1">← Quay lại</button><button class="btn${done?" pop":""}" id="nextbtn" data-act="step" data-d="1" ${done?"":"disabled"}>${S.step===L.steps.length?"Làm câu đố":"Xong bước này →"}</button>`;
    } else {
    body=`<div class="stepgrid"><div class="figs${Array.isArray(st.v)?" two":""}">${figs(st.v)}</div><div><div class="stepno"><span class="stepbig">${S.step}</span> Bước ${S.step} / ${L.steps.length}</div><p class="say">${st.t}</p>${st.tip?`<div class="tip"><b>Mẹo:</b> ${st.tip}</div>`:""}${st.example?mexHTML(st.example):""}</div></div>`;
    foot=`<button class="btn ghost" data-act="step" data-d="-1">← Quay lại</button><button class="btn" data-act="step" data-d="1">${S.step===L.steps.length?"Làm câu đố":"Xong bước này →"}</button>`;
    }
  } else {
    const c=L.check, ans=S.picked;
    body=`<div class="stepno">Câu đố nhanh</div><p class="say">${L.tex?texInline(c.q):esc(c.q)}</p><div class="opts">${c.o.map((o,i)=>{
      const cls=ans===null?"":(i===ans?(i===c.a?" right":" wrong"):"");
      return `<button class="opt${cls}" data-act="ans" data-i="${i}" ${ans===c.a?"disabled":""}>${L.tex?texInline(o):esc(o)}</button>`}).join("")}</div>
      ${ans===null?"":ans===c.a?`<p class="fb good">Đúng rồi!</p>`:`<p class="fb bad">Chưa đúng, em thử lại nhé. Có thể xem lại các bước.</p>`}`;
    foot=`<button class="btn ghost" data-act="step" data-d="-1">← Xem lại</button><button class="btn" data-act="finish" ${ans!==L.check.a?"disabled":""}>Hoàn thành bài</button>`;
  }
  const cur=L.steps[S.step-1],wide=!!(cur&&(cur.sim||cur.wordlab||cur.excellab||cur.blocklab||cur.slidelab||cur.ic3||cur.code!==undefined||cur.web!==undefined||cur.puzzle));
  return `${header()}<button class="crumb" data-act="subj" data-id="${s.id}">← ${lesBackName(L,s,1)}</button>
  <div class="plgrid${wide?" wide":""}"><article class="player"><div class="phead">${ljBookSubj(L.subj)&&L.books?`<div class="mtit"><h1>${lesTitle(L,k)}</h1>${bookSubHTML(L)}</div>`:`<h1>${lesTitle(L,k)}</h1>`}<div class="meta">
   <span class="pill" style="background:${s.soft};color:${s.color}">${s.name}</span>${ljBookSubj(L.subj)&&L.grade?`<span class="pill">Lớp ${L.grade} · KNTT</span>`:`<span class="pill lvpill">${rankIco(LEVELS.findIndex(l=>l.id===L.lvl),14)} ${LEVELS.find(l=>l.id===L.lvl).name}</span>`}<span class="pill">${L.min} phút</span></div>${askBtnHTML()}${typeof hbLessonBtn==="function"?hbLessonBtn(L):""}</div>
  <div class="dots" aria-hidden="true">${Array.from({length:total},(_,i)=>`<i class="${i<=S.step?"on":""}"></i>`).join("")}</div>
  <div class="pbody">${body}</div><div class="pfoot">${foot}</div>
  ${L.links&&S.step>0?`<div class="more"><h3>Tìm hiểu thêm</h3>${linkCards(L.links)}</div>`:""}
  </article>${lesToc(L)}</div>`;
}
/* v4: mục lục bước + tiến độ (cột phải ở desktop; dưới bài ở bước thực hành rộng; ẩn ở mobile — đã có thanh chấm) */
function lesStepKind(st){return st.sim?"Thực hành trên máy ảo":st.choice?"Chọn cách làm đúng":st.wordlab?"Word ảo":st.excellab?"Excel ảo":st.blocklab?"Xưởng khối lệnh":st.slidelab?"Xưởng trình chiếu":
  st.puzzle?"Thử thách tư duy":st.checklist?"Checklist ôn thi":st.ic3?"Phòng thi thử":st.examEnd?"Kết quả thi thử":st.code!==undefined?"Thực hành Python":st.web!==undefined?"Thực hành HTML":
  st.linkstep?"Tìm hiểu thêm":st.practice?"Luyện gõ":st.mquiz?"Trắc nghiệm":st.mnum?"Điền đáp số":st.mtf?"Đúng / sai":st.messay?"Tự luận":"Bài giảng"}
function lesToc(L){const n=L.steps.length,items=[["Mở đầu",0],...L.steps.map((st,i)=>["Bước "+(i+1)+": "+lesStepKind(st),i+1]),["Câu đố nhanh",n+1]];
  const cur=S.step<0?n+2:S.step,last=n+1,pct=Math.round(Math.min(1,Math.max(0,cur)/(last+1))*100);
  return `<aside class="ptoc" aria-label="Các bước của bài"><div class="ptoch"><b>Các bước</b><span class="num">${Math.min(cur+1,last+1)}/${last+1}</span></div>
   <div class="bar" role="progressbar" aria-label="Tiến độ bài" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}"><i style="width:${pct}%"></i></div>
   <ol>${items.map(([t,i])=>`<li class="${i<cur?"done":i===cur?"cur":""}"${i===cur?' aria-current="step"':""}><span class="tdot">${i<cur?icn("check"):""}</span><span>${t}</span></li>`).join("")}</ol>
   <p class="ptocm">${icn("clock")}<span>Khoảng ${L.min} phút</span></p></aside>`}

function vParentProgress(){
  const open=SUBJECTS.filter(s=>s.open&&!s.program), kids=learnersFor();
  let html=vParentProgressHTML(open,kids);
  /* giáo viên chỉ xem: không đổi giọng kể/sách/thầy Sao, không xóa tiến độ */
  if(myRole()==="teacher") html=html.replace(/<select /g,'<select disabled ').replace(/data-act="reset"/g,'disabled data-act="reset"');
  return html}
function vParentProgressHTML(open,kids){
  return `<section class="greet"><div><h1>Tiến độ học sinh</h1><p>Cập nhật trực tiếp khi học sinh học xong bài.</p></div></section>
  ${kids.length?"":`<p class="muted">Chưa có học sinh nào được gắn với tài khoản này.</p>`}
  <div class="ptable"><table><thead><tr><th>Học sinh</th>${open.map(s=>`<th>${s.name}</th>`).join("")}${mathParentHead()}<th>Danh hiệu</th><th>Sao (tuần/tổng)</th><th>Kỷ lục gõ</th><th>Giọng kể</th><th>Học gần nhất</th><th></th></tr></thead><tbody>
  ${kids.map(k=>{const p=progOf(k.id);const v=p.voice||voiceForAge(k.age);
   return `<tr><td><span class="chip" style="border:0;padding:0">${ava(k)}${esc(k.name)}${isAdult(k)?"":" · "+k.age+"t"}<small class="muted"> ${esc(k.code||k.id)}</small></span></td>
   ${open.map(s=>{const all=lessonsOf(s.id),d=all.filter(l=>p.done[l.id]).length;
     return `<td class="num"><div style="display:flex;flex-direction:column;gap:4px;min-width:90px">${d}/${all.length}<span class="bar"><i style="width:${d/all.length*100}%;background:${s.color}"></i></span></div></td>`}).join("")}
   ${mathParentCells(k)}
   <td>${isAdult(k)?"—":`<span class="prank">${rankIco(rankOfKid(k.id).r,16)} ${rankOfKid(k.id).name}</span>`}</td>
   <td class="num">${starsOf(k.id,weekStart())} / ${starsOf(k.id)}</td>
   <td class="num">${(()=>{const t=Object.values(p.typing||{});return t.length?Math.max(...t.map(x=>x.wpm))+" từ/phút":"—"})()}</td>
   <td><select id="voice-${k.id}" data-act="setvoice" data-id="${k.id}" aria-label="Giọng kể của ${k.name}">
     <option value="young" ${v==="young"?"selected":""}>Kể chuyện</option><option value="old" ${v==="old"?"selected":""}>Rõ ràng</option></select></td>
   <td class="num">${fmtDate(p.last)}</td>
   <td>${S.confirmReset===k.id?`<span class="confirm">Xóa hết tiến độ?<button class="btn small" data-act="doreset" data-id="${k.id}">Xóa</button><button class="btn ghost small" data-act="cancelreset">Thôi</button></span>`
     :`<button class="btn ghost small" data-act="reset" data-id="${k.id}">Làm lại từ đầu</button>`}</td></tr>`}).join("")}
  </tbody></table></div>
  ${askParentHTML()}
  <div class="note">${db&&db.__local?"Chế độ demo: dữ liệu và tiến độ lưu trong trình duyệt này (localStorage). Khi triển khai với Supabase, tiến độ đồng bộ giữa các máy.":"Tiến độ được đồng bộ qua kho dữ liệu của trung tâm."}</div>`;
}

/* v3: tên nút quay lại từ bài học (về cây SGK / khóa / môn) */
function lesBackName(L,s,short){const f=S.lesFrom||(L.subj==="math"?"toan":L.subj==="tin"?"tin":null);
  if(f==="toan"||f==="tin")return (short?"":"Về ")+PROGS[f].name+(L.grade&&ljBookSubj(L.subj)?" lớp "+L.grade:"");
  if(f==="track"){const t=trackById(S.trk);return (short?"":"Về khóa ")+(t?(short?"Khóa ":"")+t.title:"Khóa kỹ năng")}
  if(f==="home")return short?"Trang chủ":"Về trang chủ";
  return (short?"":"Về môn ")+s.name}
function render(){
  const app=document.getElementById("app");
  let v=S.view;
  if(!S.who) v="login";
  if(v==="lesson"&&!lesById(S.les)){v=S.who&&S.who.preview?"parent":S.who&&S.who.parent?"parent":"home";if(S.who&&S.who.preview){exitPreview();return}S.view=v}
  try{document.documentElement.dataset.mode=isAdult(curKid())?"adult":"kid"}catch(e){}
  const pv=S.who&&S.who.preview?`<div class="pvbar" role="status"><span><b>Đang xem trước bài</b> · tiến độ và sao không được lưu</span><button class="btn small" data-act="st-exitpv">← Về Xưởng soạn bài</button></div>`:"";
  try{const r=document.documentElement;r.dataset.shell=v==="login"?"auth":"app";r.dataset.view=v}catch(e){}
  if(v==="login")S.navMore=false;
  /* v8.2: vẽ lại trang đăng nhập (dữ liệu nạp xong, đổi giao diện…) không được xoá chữ người dùng đang gõ:
     giữ giá trị ô mã/mật khẩu, kiểu ô mật khẩu (Hiện/Ẩn), ô đang focus và vị trí con trỏ. Mật khẩu chỉ bỏ khi vẽ lại do bấm Đăng nhập. */
  let keep=null;
  if(v==="login"){const u=document.getElementById("luser"),pw=document.getElementById("lpass");
    if(u&&pw){const ae=document.activeElement,ev=window.event;keep={u:u.value,p:(ev&&ev.type==="submit")?null:pw.value,pt:pw.type,
      f:ae&&(ae===u||ae===pw)?ae.id:null,ss:ae&&ae.selectionStart,se:ae&&ae.selectionEnd}}}
  app.innerHTML = pv + v4Polish(v==="login"?vLogin():  v==="parent"?vParent():
                  V3_VIEWS[v]&&S.who?V3_VIEWS[v](): v==="subject"?vSubject(): v==="pick"?vHome(): v==="lesson"?adultize(vLesson()): v==="me"?vMe(): v==="room"?vRoom(): v==="roomplay"?vRoomPlay(): v==="games"?vGames(): v==="gameplay"?vGamePlay(): vHome());
  if(keep){const u=document.getElementById("luser"),pw=document.getElementById("lpass");
    if(u&&pw){u.value=keep.u;if(keep.p!==null){pw.value=keep.p;pw.type=keep.pt;const e=document.querySelector('[data-act="peek"]');if(e&&keep.pt==="text"){e.textContent="Ẩn";e.setAttribute("aria-label","Ẩn mật khẩu")}}
      if(keep.f){const el=document.getElementById(keep.f);try{el.focus({preventScroll:true});if(keep.ss!=null)el.setSelectionRange(keep.ss,keep.se)}catch(e){}}}}
  afterRender();
}
/* v4: chuẩn hóa trình bày chung — nút quay lại thành breadcrumb (kèm tên trang hiện tại), bỏ mũi tên chữ trong nút */
function v4Polish(h){
  h=h.replace(/(<button class="crumb"[^>]*>)\s*←\s*([\s\S]*?)<\/button>/,(m,b,t)=>{const rest=h.slice(h.indexOf(m)+m.length),t1=(rest.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)||[])[1];
    const cur=t1?stripTags(t1).replace(/\s+/g," ").trim().slice(0,70):"";return crumbs(`${b}${icn("chev-left")}<span>${t}</span></button>`,cur&&cur!==stripTags(t).trim()?esc(cur):"")});
  return h.replace(/(<button[^>]*>)←\s+(?=[^\s<])/g,(m,b)=>b+icn("chev-left")).replace(/([^\s>])\s+→\s*(<\/button>)/g,"$1$2").replace(/<span class="go">→<\/span>/g,`<span class="go">${icn("chev-right")}</span>`)
   .replace(/<span class="pkgo">([^<]*?)\s*→<\/span>/g,`<span class="pkgo">$1${icn("chev-right")}</span>`)}
/* v8.2: bài Python/HTML trên điện thoại — hai tab Mã / Kết quả (Xem trước) và hàng phím ký hiệu (xử lý ở js/99-ui82.js) */
let IDE_TAB={key:"",t:"code",err:false};
function ideTabOf(key){return IDE_TAB.key===key?IDE_TAB.t:"code"}
function ideTabsHTML(key,isWeb){const t=ideTabOf(key),err=IDE_TAB.key===key&&IDE_TAB.err;
  const b=(id,lab,extra)=>`<button type="button" role="tab" id="idt-${id}" aria-controls="ide${id}" aria-selected="${t===id}" tabindex="${t===id?0:-1}" data-idetab="${id}">${lab}${extra||""}</button>`;
  return `<div class="idetabs" role="tablist" aria-label="Chế độ xem bài thực hành">${b("code","Mã")}${b("out",isWeb?"Xem trước":"Kết quả",`<i class="idebad"${err?"":" hidden"}>Có lỗi</i>`)}</div>`}
const SYM_PY=["Tab","(",")","[","]","{","}",":","\"","'","=","+","-","*","/","<",">","#","_",",","."],SYM_WEB=["Tab","<",">","/","=","\"","{","}",";",":","#","."];
function symBarHTML(isWeb){return `<div class="symbar" role="toolbar" aria-label="Phím ký hiệu">${(isWeb?SYM_WEB:SYM_PY).map(s=>`<button type="button" tabindex="-1" data-sym="${s==="Tab"?"    ":esc(s)}" aria-label="${s==="Tab"?"Tab (4 dấu cách)":"Chèn "+esc(s)}">${s==="Tab"?"Tab ⇥":esc(s)}</button>`).join("")}</div>`}
function curCodeStep(){if(S.view!=="lesson"||!S.les||S.step<1)return null;const st=lesById(S.les).steps[S.step-1];return st&&(st.code!==undefined||st.web!==undefined)?st:null}
function setPass(ok,msg){const key=S.les+"-"+S.step;if(ok)S.pass[key]=true;const st=curCodeStep();const m=document.getElementById("passmsg"),n=document.getElementById("nextbtn");
  const p=!!S.pass[key];if(m){m.className="passmsg"+(p?" ok":ok===false?" warn":"");m.textContent=p?"Đạt rồi! Nhấn “Xong bước này”.":(msg||st.need||"")}if(n)n.disabled=!p}
function checkWeb(){const st=curCodeStep();if(!st||st.web===undefined)return;const ed=document.getElementById("ed");renderWeb(ed.value);
  if(st.expectCode){if(st.expectCode.test(ed.value))setPass(true);else if(!S.pass[S.les+"-"+S.step])setPass(null)}}
function addrHTML(html,k){return html.replace(/>([^<]+)</g,(m,t)=>">"+addr(t,k)+"<")}
function adultize(html){const k=curKid();if(!isAdult(k))return html;
  html=addrHTML(html,k).replace(/<span class="pill lvpill">(?:(?!<\/span>)[\s\S])*<\/span>/,"").replace(/(<button class="crumb"[^>]*>)←[^<]*/,"$1← Trang chính");
  return html.replace(/<p class="(say|intro)">([\s\S]*?)<\/p>/,(m,c,t)=>m+speakBtn(t));}
function afterRender(){
  if((S.view==="chtest"&&S.ct&&S.ct.started&&!S.ct.res)||(S.view==="exam"&&S.ex&&S.ex.started&&!S.ex.done)){if(!AS_T)asStartTimer()}else asStopTimer();
  const st=curCodeStep();if(st&&st.web!==undefined)checkWeb();if(simStep())simRender();if(labStep())labRender();askAfterRender();texRender();tableFilters()}
/* v4: ô tìm nhanh cho bảng dài (quản trị, giáo viên, phụ huynh) — chỉ lọc hiển thị, không đổi dữ liệu */
function tableFilters(){S.tfq=S.tfq||{};document.querySelectorAll(".ptable,.gridwrap").forEach((w,i)=>{const rows=w.querySelectorAll("tbody tr");if(rows.length<6||w.previousElementSibling&&w.previousElementSibling.classList.contains("tfq"))return;
  const key=(S.view||"")+":"+(S.ptab||"")+":"+i,box=document.createElement("label");box.className="tfq noprint";
  box.innerHTML=`${icn("search")}<span class="sr">Tìm trong bảng</span><input type="search" placeholder="Tìm trong bảng…" autocomplete="off"><small></small>`;w.parentNode.insertBefore(box,w);
  const inp=box.querySelector("input"),cnt=box.querySelector("small"),run=()=>{const q=inp.value.trim().toLowerCase();S.tfq[key]=inp.value;let n=0;
    rows.forEach(r=>{const hit=!q||r.textContent.toLowerCase().includes(q);r.hidden=!hit;if(hit)n++});cnt.textContent=q?n+"/"+rows.length:""};
  inp.value=S.tfq[key]||"";inp.addEventListener("input",run);if(inp.value)run()})}

