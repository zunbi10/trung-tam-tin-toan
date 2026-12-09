/* ===================== SỰ KIỆN ===================== */
function go(view,extra){Object.assign(S,{view},extra||{});render();window.scrollTo(0,0)}
document.addEventListener("click",e=>{
  const b=e.target.closest("[data-act]"); if(!b||b.tagName==="SELECT") return;
  const a=b.dataset.act, id=b.dataset.id;
  /* v4: điều hướng khung ứng dụng (mục phụ, sheet "Thêm", đổi giao diện) */
  if(a==="theme"){themeSet({auto:"light",light:"dark",dark:"auto"}[themeCur()]);render();const t=document.querySelector('[data-act="theme"]');t&&t.focus();return}
  if(a==="nav"){const to=b.dataset.to||"";
    if(to==="more"){if(POPOVER_OK)return; /* v6: popovertarget tự mở/đóng; sự kiện toggle cập nhật S.navMore (js/95-modern.js) */
      S.navMore=!S.navMore;render();if(S.navMore)setTimeout(()=>{const f=document.querySelector("#navsheet .navi");f&&f.focus()},0);return}
    S.navMore=false;if(to==="close"){render();const m=document.querySelector(".navmore");m&&m.focus();return}
    if(to.startsWith("ptab:")){S.ptab=to.slice(5);go("parent");return}
    if(to==="me"){go("me");return} if(to==="games"){if(isAdult(curKid()))return;go("games");return}
    if(to==="skills"){S.prog="skills";go("home");return} if(to==="home"){S.prog=null;go("home");return}
    render();return}
  if(S.navMore&&(a==="prog"||a==="home"||a==="logout"||a==="me"))S.navMore=false;
  if(a==="pick"){S.sel=id;S.err="";render();setTimeout(()=>{const i=document.getElementById("kpass");i&&i.focus()},0)}
  else if(a==="parentlogin"){S.err="";go("login")}
  else if(a==="peek"){const x=document.getElementById("lpass");if(x){const show=x.type==="password";x.type=show?"text":"password";b.textContent=show?"Ẩn":"Hiện";b.setAttribute("aria-label",show?"Ẩn mật khẩu":"Hiện mật khẩu")}}
  else if(a==="tologin"){S.err="";go("login")}
  else if(a==="logout"){if(S.who&&S.who.preview){for(let i=LESSONS.length-1;i>=0;i--)if(LESSONS[i].preview)LESSONS.splice(i,1);delete S.progress[PREVIEW_ID]}S.who=null;S.sel=null;S.prog=null;S.ptab=null;S.studio=null;S.tc=null;S.ad=null;S.hq=null;S.ntOpen=null;S.ntBack=null;S.tg=null;S.topen=null;S.cp=null;S.ct=null;S.ex=null;S.lesFrom=null;S.pv=null;ls.set(LS_SESSION,null);if(window.STORE)STORE.auth.signOut();go("login")}
  else if(a==="home"&&S.who&&S.who.preview){exitPreview()}
  else if(a==="home"){if(!S.who)go("login");else{if(!S.who.parent)S.prog=null;go(S.who.parent?"parent":"home")}}
  else if(a==="subj"&&isAdult(curKid())){go("home")}
  else if(a==="subj"&&S.view==="lesson"&&S.lesFrom&&!(S.who&&S.who.preview)){const f=S.lesFrom;S.lesFrom=null;if(f==="track"){go("track");return}S.prog=f==="home"?null:f;go("home")}
  else if(a==="subj"&&(id==="math"||id==="tin")){if(S.who&&S.who.preview){exitPreview();return}S.prog=id==="math"?"toan":"tin";go("home")}
  else if(a==="prog"){if(isAdult(curKid()))return;if(id==="home"){S.prog=null;go("home");return}if(id==="skills"||id==="tracks"){S.prog=id;go("home");return}setProgram(id);go("home")}
  else if(a==="tgrade"){S.tg=S.tg||{};S.tg[b.dataset.prog]=+id;S.topen={};render()}
  else if(a==="tf-pick"||a==="tf-check"||a==="tf-retry"){tfAct(a,b)}
  else if(a==="mother"){S.mOther=!S.mOther;render()}
  else if(a==="mq-ans"||a==="mq-next"||a==="mq-retry"){const L=lesById(S.les),st=L&&L.steps[S.step-1];if(!st||!st.mquiz)return;const key=S.les+"-"+S.step;
    if(a==="mq-retry"){const old=S.mq&&S.mq[key];S.mq[key]=mqNew(st,(old?old.attempt:1)+1);render();window.scrollTo(0,0);return}
    const Z=mqState(key,st);if(Z.fin)return;const q=Z.order[Z.i];
    if(a==="mq-ans"){if(Z.ans[q]!=null)return;Z.ans[q]=+b.dataset.o;chime(Z.ans[q]===st.mquiz.questions[q].a);render();setTimeout(()=>{const n=document.querySelector('[data-act="mq-next"]');n&&n.focus()},0);return}
    if(Z.ans[q]==null)return;if(Z.i+1<Z.order.length)Z.i++;else mqFinish(L,st,key,Z);render()}
  else if(a==="mn-check"){mnCheck()}
  else if(a==="es-hint"){const L=lesById(S.les),st=L&&L.steps[S.step-1];if(!st||!st.messay)return;const Z=esState();if(Z.hints<st.messay.hints.length)Z.hints++;render()}
  else if(a==="es-sol"){const Z=esState();if(!esCanSol(Z))return;Z.sol=true;render()}
  else if(a==="es-ck"){const Z=esState();Z.ck[+b.dataset.i]=b.checked;render()}
  else if(a==="es-done"){const L=lesById(S.les),st=L&&L.steps[S.step-1];if(!st||!st.messay)return;const Z=esState();
    if(!st.messay.checklist.every((_,i)=>Z.ck[i]))return;S.simDone[S.les+"-"+S.step]=true;chime(true);render()}
  else if(a==="speak"){speak(b.dataset.t)}
  else if(a==="subj"){go("subject",{subj:id});const l=b.dataset.lvl;if(l)setTimeout(()=>{const el=document.getElementById("lvl-"+l);el&&el.scrollIntoView({block:"start"})},0)}
  else if(a==="open"){S.from=b.dataset.from||(S.view==="home"&&!S.prog?"home":null);openLesson(id)}
  else if(a==="pracreset"){S.prac={i:0,err:0};render()}
  else if(a==="room"){go("room")}
  else if(a==="games"){if(isAdult(curKid()))return;go("games")}
  else if(a==="gamego"){if(isAdult(curKid()))return;initGame(id);go("gameplay")}
  else if(a==="blrun"){blRun(b.dataset.key)}
  else if(a==="blreset"){blState(b.dataset.key).placed=[];render()}
  else if(a==="qstart"){const g=S.game;if(g&&g.id==="quiz"&&!g.started){g.started=true;g.t0=Date.now();clearInterval(QTIMER);QTIMER=setInterval(qTick,300);render()}}
  else if(a==="qans"){const g=S.game;if(!g||g.id!=="quiz"||!g.started||g.end)return;
    if(+b.dataset.i===g.qs[g.i].a)g.ok++;g.i++;if(g.i>=g.qs.length)qEnd();else render()}
  else if(a==="mcard"){const g=S.game;if(!g||g.id!=="matching"||g.lock||g.fin)return;const i=+b.dataset.i;
    if(g.m[i]||g.open.includes(i))return;
    if(!g.t0)g.t0=Date.now();
    g.open.push(i);
    if(g.open.length===2){const [x,y]=g.open,cx=g.cards[x],cy=g.cards[y];
      if(cx.p===cy.p&&cx.k!==cy.k){g.m[x]=g.m[y]=true;g.open=[];chime(true);
        if(Object.keys(g.m).length===g.cards.length){g.fin=Math.max(1,Math.round((Date.now()-g.t0)/1000));
          saveGameRec("matching",e=>{e.n=(e.n||0)+1;if(!e.best||g.fin<e.best)e.best=g.fin})}}
      else{g.lock=true;g.wrongIdx=[x,y];chime(false);render();setTimeout(()=>{g.open=[];g.lock=false;g.wrongIdx=null;render()},650);return}}
    render()}
  else if(a==="ic3ans"){const Z=S.ic3;if(!Z||Z.done)return;Z.ans[Z.i]=+b.dataset.i;Z.i++;if(Z.i>=Z.qs.length)ic3Finish();render()}
  else if(a==="ic3new"){const key=S.les+"-"+S.step;delete S.simDone[key];ic3New(key);render()}
  else if(a==="examskip"){const L2=lesById(S.les);S.step=Math.min(L2.steps.length+1,S.step+1);S.simMiss=0;S.picked=null;examMaybeSave();render();window.scrollTo(0,0)}
  else if(a==="choice"){const st=lesById(S.les).steps[S.step-1],key=S.les+"-"+S.step,i=+b.dataset.i;S.choiceAns[key]=i;if(i===st.choice.a){S.simDone[key]=true;chime(true)}else chime(false);render()}
  else if(a==="me"){go("me")}
  else if(a==="lb"){S.lbTab=id;render()}
  else if(a==="wear"){const kid=S.who.kid,p=JSON.parse(JSON.stringify(progOf(kid)));p.done=p.done||{};const L=new Set(p.look||[]);L.has(id)?L.delete(id):L.add(id);p.look=[...L];S.progress[kid]=p;saveProg(kid);render()}
  else if(a==="run"){const st=curCodeStep(),ed=document.getElementById("ed");if(!st||!ed)return;b.disabled=true;
    const code=ed.value;S.code[S.les+"-"+S.step]=code;
    runPython(code,(ok,text)=>{b.disabled=false;if(ok===null){setPass(false,"Chưa tải được Python. Kiểm tra mạng rồi thử lại.");return}if(!ok){setPass(false,"Chưa chạy được. Đọc gợi ý màu cam rồi sửa nhé.");return}
      if(st.expect&&!st.expect.test(text)){setPass(false,st.need);return}
      if(st.expectCode&&!st.expectCode.test(code)){setPass(false,st.need);return}
      setPass(true)})}
  else if(a==="codereset"){delete S.code[S.les+"-"+S.step];render()}
  else if(a==="roomgo"){const r=ROOM.find(x=>x.id===id);go("roomplay",{roomSet:id,roomText:r.gen(),prac:{i:0,err:0}})}
  else if(a==="roomnew"){const r=ROOM.find(x=>x.id===S.roomSet);S.roomText=r.gen();S.prac={i:0,err:0};render()}
  else if(a==="step"){const L=lesById(S.les);S.step=Math.max(0,Math.min(L.steps.length+1,S.step+Number(b.dataset.d)));S.prac={i:0,err:0};S.simMiss=0;if(S.step<=L.steps.length)S.picked=null;examMaybeSave();(typeof vtRender==="function"?vtRender('[data-act=step][data-d="'+b.dataset.d+'"]'):render())} /* v6 MWG: view transition giữa các bước */
  else if(a==="voice"){S.voiceOverride=b.dataset.v;render()}
  else if(a==="ans"){S.picked=Number(b.dataset.i);if(S.picked!==lesById(S.les).check.a)S.quizWrong=true;render()}
  else if(a==="finish"){
    const kid=S.who.kid,L=lesById(S.les),p=JSON.parse(JSON.stringify(progOf(kid)));
    p.done=p.done||{}; const before=new Set(badgesOf(kid).map(b=>b.id)); const first=!p.done[L.id]; const r0=rankOfKid(kid);
    const win={stars:0,bonus:0,wc:false};
    if(first){p.done[L.id]=Date.now();win.stars=STAR_LESSON;if(!S.quizWrong){addLog(p,STAR_QUIZ,"quiz");win.bonus=STAR_QUIZ}}
    p.last=Date.now(); p.lastSubj=L.subj; p.lastLes=L.id; win.wc=checkWC(p); win.m=masteryFinish(p,L,kid);
    S.progress[kid]=p; saveProg(kid); win.badges=badgesOf(kid).filter(b=>!before.has(b.id)); {const r1=rankOfKid(kid);if(r1.i>r0.i)win.rank=r1;} S.win=win; S.step=-1; render();
  }
  else if(a==="reset"){S.confirmReset=id;render()}
  else if(a==="cancelreset"){S.confirmReset=null;render()}
  else if(a==="doreset"){const p=progOf(id);S.progress[id]={done:{},voice:p.voice||null,last:Date.now()};S.confirmReset=null;saveProg(id);render()}
});
document.addEventListener("keydown",e=>{
  const txt=curPracText(); if(!txt) return;
  if(e.ctrlKey||e.metaKey||e.altKey||e.key.length!==1) return;
  if(e.target&&/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) return;
  const P=S.prac||(S.prac={i:0,err:0}); if(P.i>=txt.length) return;
  e.preventDefault(); pracFeed(e.key);
});
/* Nhận một ký tự gõ vào bài luyện gõ (bàn phím thật hoặc ô nhập cho bàn phím ảo, xem js/97-mobile.js) */
function pracFeed(chs,noRender){
  const txt=curPracText(); if(!txt) return false;
  const P=S.prac||(S.prac={i:0,err:0}); let n=0;
  for(const ch of String(chs)){ if(P.i>=txt.length) break;
    if(!P.t0) P.t0=Date.now();
    const c=ch==="\u00a0"?" ":ch.toLowerCase();
    if(c===txt[P.i]){P.i++;P.bad=false}else{P.err++;P.bad=true} n++;
    if(P.i>=txt.length){P.t1=Date.now(); if(S.view==="roomplay") roomFinish();} }
  if(n&&!noRender) render();
  return n>0;
}
document.addEventListener("input",e=>{
  if(e.target.id!=="ed")return;S.code[S.les+"-"+S.step]=e.target.value;checkWeb();
});
document.addEventListener("keydown",e=>{
  const t=e.target;if(t.id!=="ed")return;
  if(e.key==="Tab"){e.preventDefault();t.setRangeText("    ",t.selectionStart,t.selectionEnd,"end");t.dispatchEvent(new Event("input",{bubbles:true}))}
  else if(e.key==="Enter"&&!e.shiftKey){const v=t.value,p=t.selectionStart,ls=v.lastIndexOf("\n",p-1)+1,line=v.slice(ls,p),ind=(line.match(/^ */)||[""])[0]+(/:\s*$/.test(line)?"    ":"");
    if(ind){e.preventDefault();t.setRangeText("\n"+ind,p,t.selectionEnd,"end");t.dispatchEvent(new Event("input",{bubbles:true}))}}
});
document.addEventListener("change",e=>{
  const t=e.target; if(t.dataset.act!=="setvoice") return;
  const p=JSON.parse(JSON.stringify(progOf(t.dataset.id))); p.done=p.done||{}; p.voice=t.value;
  S.progress[t.dataset.id]=p; saveProg(t.dataset.id);
});
document.addEventListener("submit",e=>{
  e.preventDefault(); const f=e.target.dataset.form;
  if(f==="login"){
    const raw=document.getElementById("luser").value, p=document.getElementById("lpass").value.trim();
    S.lastUser=raw;
    S.errF=[];if(!raw.trim()||!p){S.err="Nhập đủ mã đăng nhập và mật khẩu nhé.";S.errF=[!raw.trim()&&"luser",!p&&"lpass"].filter(Boolean);render();
      /* form novalidate: tự đưa focus tới ô lỗi đầu tiên để trình đọc màn hình đọc lỗi (MWG accessible-error-announcement) */
      const f=document.getElementById(S.errF[0]);f&&f.focus();return}
    const btn=e.target.querySelector('button[type=submit]'); if(btn)btn.disabled=true;
    STORE.auth.signIn(raw,p).then(u=>{
      if(!u){S.err="Mã đăng nhập hoặc mật khẩu chưa đúng. Thử lại nhé.";render();setTimeout(()=>{const x=document.getElementById("lpass");x&&x.focus()},0);return}
      afterSignIn(u);
    }).catch(err=>{S.err=err&&err.code==="user-locked"?"Tài khoản này đã bị khóa. Em hỏi thầy cô ở trung tâm nhé.":"Không đăng nhập được: "+(err&&err.message||"lỗi không rõ");render()})}
});
/* sau đăng nhập: rẽ theo vai trò */
function afterSignIn(u){
  S.err="";S.errF=[];S.lastUser="";S.who=whoFromUser(u);S.prog=null;S.mbookOpen=false;S.mOther=false;S.ptab=null;S.studio=null;S.tc=null;S.ad=null;S.hq=null;S.ntOpen=null;
  /* nạp ngay danh sách người dùng theo quyền mới (các collection khác tự cập nhật qua onSnapshot) */
  STORE.db.collection("users").get().then(snap=>{applyUsers(snap);
    if(u.role==="student"){S.prog=null;go("home");return}
    go("parent")});
}
connect();
if(S.who) S.view=S.who.parent?"parent":"home";
if(S.who&&S.who.kid&&!S.who.parent){S.prog=null} /* v3: luôn mở trang chủ học sinh (3 thẻ chương trình) */
document.addEventListener("input",e=>{const t=e.target;
  if(t.id==="esdraft"){const Z=esState();Z.draft=t.value;const ok=esCanSol(Z),b=document.getElementById("essolbtn"),n=document.getElementById("essolnote");if(b)b.disabled=!ok;if(n)n.textContent=ok?"":"Hãy tự làm trước: viết vài dòng nháp hoặc mở ít nhất 1 gợi ý thì mới xem được lời giải mẫu.";return}
  if(t.id==="mnin"){const Z=S.mn&&S.mn[S.les+"-"+S.step];if(Z)Z.val=t.value}});
document.addEventListener("keydown",e=>{if(e.target.id==="mnin"&&e.key==="Enter"){e.preventDefault();mnCheck()}
  if(e.key==="Escape"&&S.navMore){S.navMore=false;render();const m=document.querySelector(".navmore");m&&m.focus()}});
/* v3: nhớ chương nào đang mở/đóng trong cây */
document.addEventListener("toggle",e=>{const t=e.target;if(!t||!t.classList||!t.classList.contains("tch"))return;S.topen=S.topen||{};S.topen[t.dataset.key]=t.open},true);
/* v5: nhớ trạng thái gập/mở danh sách dạng bài trong thẻ Bài */
document.addEventListener("toggle",e=>{const t=e.target;if(!t||!t.classList||!t.classList.contains("dangs"))return;S.dopen=S.dopen||{};S.dopen[t.dataset.dkey]=t.open},true);
render();
