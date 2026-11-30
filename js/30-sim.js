/* ===================== ĐỢT 6: MÁY TÍNH ẢO TƯƠNG TÁC ===================== */
const SW=640, SH=400, TB=34;
function newSim(init,kidName){
  const s={power:"on",start:false,pmenu:false,q:"",menu:null,sel:null,ime:"ENG",z:2,clip:"",mods:{},alttab:false,
    icons:[{id:"folder",name:"Bài tập",x:24,y:18,ico:"folder"},{id:"trash",name:"Thùng rác",x:24,y:100,ico:"trash"}],
    wins:[],note:{text:"",raw:""},fs:{Desktop:[],Documents:[],Pictures:[{name:"banh-kem.png",type:"img"}]},kid:kidName||"An"};
  if(init==="off") s.power="off";
  if(init==="adult") s.icons.push({id:"browser",name:"Trình duyệt",x:24,y:180,ico:"browser"},{id:"chat",name:"Zalo",x:24,y:260,ico:"chat"});
  return s;
}
const winOf=(s,type)=>s.wins.find(w=>w.type===type);
function openWin(s,type,extra){let w=winOf(s,type);
  const def={trash:[150,40,300,200,"Thùng rác"],notepad:[120,30,380,260,"Notepad"],explorer:[90,24,440,290,"File Explorer"],browser:[40,12,520,330,"Trình duyệt"],chat:[50,14,520,330,"Zalo"],save:[140,50,360,260,"Save As"]}[type];
  if(!w){w={id:type,type,x:def[0],y:def[1],w:def[2],h:def[3],title:def[4],loc:"Documents"};s.wins.push(w)}
  Object.assign(w,extra||{});w.z=++s.z;s.start=false;s.menu=null;return w}
const topWin=s=>s.wins.slice().sort((a,b)=>b.z-a.z)[0];

/* ---------- Telex đơn giản cho máy ảo ---------- */
const TONES={s:"́",f:"̀",r:"̉",x:"̃",j:"̣"};
function telexWord(raw){
  let w="";
  for(const ch of raw){const lc=ch.toLowerCase(),last=w.slice(-1),ll=last.toLowerCase(),up=ch!==lc;
    const base=w.normalize("NFD").replace(/[̣̀́̃̉]/g,"");
    if(lc==="d"&&ll==="d"){w=w.slice(0,-1)+(last==="D"?"Đ":"đ");continue}
    if("aeo".includes(lc)&&ll===lc&&base.slice(-1).toLowerCase()===lc){w=w.slice(0,-1)+({a:"â",e:"ê",o:"ô"}[lc])[last===last.toUpperCase()?"toUpperCase":"toLowerCase"]();continue}
    if(lc==="w"){const m=base.match(/(uo|a|o|u)$/i);if(m){const map={a:"ă",o:"ơ",u:"ư",uo:"ươ"};const k=m[1].toLowerCase();const rep=map[k];w=w.slice(0,w.length-m[1].length)+(m[1][0]===m[1][0].toUpperCase()?rep[0].toUpperCase()+rep.slice(1):rep);continue}}
    if(TONES[lc]&&/[aăâeêioôơuưy]/i.test(base)){ // đặt dấu thanh
      let nf=w.normalize("NFD").replace(/[̣̀́̃̉]/g,"").normalize("NFC");
      const chars=[...nf];const vi=[];chars.forEach((c,i)=>{if(/[aăâeêioôơuưy]/i.test(c))vi.push(i)});
      if(!vi.length){w+=ch;continue}
      let t=vi.find(i=>/[ăâêôơư]/i.test(chars[i]));
      if(nf.toLowerCase().includes("ươ")) t=chars.findIndex((c,i)=>/ơ/i.test(c));
      if(t===undefined){const cl=vi.length,end=vi[vi.length-1]<chars.length-1;const pair=vi.length>=2?(chars[vi[0]]+chars[vi[1]]).toLowerCase():"";
        t=(cl>=3||(cl===2&&end)||["oa","oe","uy"].includes(pair))?vi[1]:vi[0];if(cl===2&&/^(qu|gi)$/i.test(chars.slice(vi[0]-1,vi[0]+1).join(""))&&vi[0]>0)t=vi[1]}
      chars[t]=(chars[t].normalize("NFD")+TONES[lc]).normalize("NFC");w=chars.join("");continue}
    w+=ch;
  }
  return w;
}
function telexText(raw){return raw.split(/(\s+)/).map(p=>/\s/.test(p)?p:telexWord(p)).join("")}

/* ---------- Vẽ máy tính ảo (HTML) ---------- */
const ICO={
 folder:`<svg viewBox="0 0 40 34"><path d="M0 6q0-4 4-4h10l4 4h18q4 0 4 4v20q0 4-4 4H4q-4 0-4-4z" fill="#f4b942" stroke="#c98a1a"/></svg>`,
 trash:`<svg viewBox="0 0 36 36"><rect x="6" y="8" width="24" height="26" rx="3" fill="#fff" stroke="#26214a" stroke-width="2"/><rect x="2" y="3" width="32" height="5" rx="2" fill="#26214a"/><path d="M13 14v14M18 14v14M23 14v14" stroke="#26214a" stroke-width="2"/></svg>`,
 file:`<svg viewBox="0 0 30 36"><path d="M1 1h20l8 8v26H1z" fill="#fff" stroke="#26214a" stroke-width="2"/><path d="M6 16h18M6 22h18" stroke="#9a97b3" stroke-width="2"/></svg>`,
 img:`<svg viewBox="0 0 36 30"><rect x="1" y="1" width="34" height="28" rx="3" fill="#2fb24c"/><circle cx="10" cy="9" r="4" fill="#fff"/><path d="M3 26l10-9 7 6 5-4 9 7" stroke="#fff" stroke-width="2" fill="none"/></svg>`,
 note:`<svg viewBox="0 0 30 30"><rect x="3" y="2" width="24" height="26" rx="3" fill="#8cc2ff" stroke="#26214a" stroke-width="2"/><path d="M8 10h14M8 15h14M8 20h9" stroke="#26214a" stroke-width="2"/></svg>`,
 explorer:`<svg viewBox="0 0 40 34"><path d="M0 6q0-4 4-4h10l4 4h18q4 0 4 4v20q0 4-4 4H4q-4 0-4-4z" fill="#ffd23f" stroke="#c98a1a"/><rect x="4" y="12" width="32" height="18" rx="2" fill="#4c97ff"/></svg>`,
 chat:`<svg viewBox="0 0 36 36"><rect x="2" y="2" width="32" height="32" rx="9" fill="#2f6db5"/><path d="M9 12h18v10H15l-5 4v-4H9z" fill="#fff"/></svg>`,
 browser:`<svg viewBox="0 0 30 30"><circle cx="15" cy="15" r="13" fill="#4c97ff" stroke="#26214a" stroke-width="2"/><path d="M2 15h26M15 2q-8 13 0 26q8-13 0-26" stroke="#fff" stroke-width="2" fill="none"/></svg>`
};
const startSq=`<svg viewBox="0 0 16 16" width="16" height="16"><rect width="7" height="7" fill="#5a3db5"/><rect x="9" width="7" height="7" fill="#5a3db5"/><rect y="9" width="7" height="7" fill="#5a3db5"/><rect x="9" y="9" width="7" height="7" fill="#5a3db5"/></svg>`;
const powerIco=`<svg viewBox="0 0 24 24" width="18" height="18"><path d="M7 6a8 8 0 1 0 10 0" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/><path d="M12 3v9" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/></svg>`;
function simList(s,loc){return s.fs[loc]||[]}
function simWinHTML(s,w){
  const st=w.snap==="left"?`left:0;top:0;width:${SW/2}px;height:${SH-TB}px`:w.snap==="right"?`left:${SW/2}px;top:0;width:${SW/2}px;height:${SH-TB}px`:`left:${w.x}px;top:${w.y}px;width:${w.w}px;height:${w.h}px`;
  let body="";
  if(w.type==="trash") body=`<div class="sw-empty">Thùng rác đang trống</div>`;
  if(w.type==="browser") body=browserBody(s,w);
  if(w.type==="chat") body=chatBody(s,w);
  if(w.type==="notepad") body=`<div class="sw-menu">File&nbsp;&nbsp;&nbsp;Edit&nbsp;&nbsp;&nbsp;View</div><textarea id="simnote" spellcheck="false" aria-label="Notepad">${esc(s.note.text)}</textarea>`;
  if(w.type==="explorer"||w.type==="save"){
    const items=simList(s,w.loc);
    body=`<div class="sw-ex"><div class="sw-side">${["Desktop","Documents","Downloads","Pictures"].map(l=>`<button data-s="nav" data-w="${w.type}" data-v="${l}" class="${w.loc===l?"on":""}">${l}</button>`).join("")}</div>
      <div class="sw-main" data-s="exmain" data-w="${w.type}"><div class="sw-path">${w.loc.replace(/\//g," › ")}</div><div class="sw-grid">${items.map((it,i)=>`<div class="sw-it${s.cut&&s.cut.loc===w.loc&&s.cut.i===i?" cutting":""}" data-s="item" data-w="${w.type}" data-i="${i}">${ICO[it.type==="folder"?"folder":it.type==="img"?"img":"file"]}${it.renaming?`<input id="simren" value="${esc(it.name)}" aria-label="Tên thư mục">`:`<span>${esc(it.name)}</span>`}</div>`).join("")||`<p class="sw-empty">Thư mục trống</p>`}</div></div></div>`;
    if(w.type==="save") body+=`<div class="sw-save"><label>File name: <input id="simfname" value="${esc(w.fname||"")}" placeholder="dat-ten-file"></label><button data-s="dosave" class="sw-btn">Save</button></div>`;
  }
  return `<div class="sw${s.wins.length&&topWin(s)===w?" swtop":""}" style="${st};z-index:${w.z}" data-s="win" data-w="${w.type}">
   <div class="sw-title" data-s="wtitle" data-w="${w.type}"><span>${w.title}</span><button class="sw-x" data-s="close" data-w="${w.type}" aria-label="Đóng">✕</button></div><div class="sw-body">${body}</div></div>`;
}
function simHTML(s){
  if(s.power==="off") return `<div class="s-off"><button class="s-pwr" data-s="power" aria-label="Nút nguồn">${powerIco}</button><p>Máy đang tắt</p></div>`;
  if(s.power==="boot") return `<div class="s-off s-boot"><div class="s-spin"></div><p>Đang khởi động…</p></div>`;
  if(s.power==="shut") return `<div class="s-off s-boot"><div class="s-spin"></div><p>Đang tắt máy…</p></div>`;
  if(s.power==="login"||s.power==="lock") return `<div class="s-login"><div class="s-ava">${s.kid[0]}</div><b>${s.kid}</b><input id="simpw" type="password" placeholder="Mật khẩu" aria-label="Mật khẩu"><small>Gõ mật khẩu bất kỳ rồi nhấn Enter</small></div>`;
  let h=`<div class="s-desk" data-s="desk">`;
  s.icons.forEach(ic=>{h+=`<div class="s-ic${s.sel===ic.id?" sel":""}" style="left:${ic.x}px;top:${ic.y}px" data-s="icon" data-id="${ic.id}">${ICO[ic.ico]}<span>${ic.name}</span></div>`});
  s.fs.Desktop.forEach((it,i)=>{h+=`<div class="s-ic" style="left:${100}px;top:${18+i*80}px">${ICO.file}<span>${esc(it.name)}</span></div>`});
  h+=`</div>`;
  s.wins.forEach(w=>h+=simWinHTML(s,w));
  if(s.menu){const m=s.menu;h+=`<div class="s-menu" style="left:${m.x}px;top:${m.y}px">${m.items.map((it,i)=>`<button data-s="mi" data-v="${it}" class="${m.sub&&it.startsWith("New")?"on":""}">${it}</button>`).join("")}</div>`;
    if(m.sub) h+=`<div class="s-menu" style="left:${m.x+128}px;top:${m.y+m.items.findIndex(x=>x.startsWith("New"))*26}px">${["Folder","Text Document"].map(it=>`<button data-s="mi" data-v="${it}">${it}</button>`).join("")}</div>`}
  if(s.start){h+=`<div class="s-start"><input id="simq" placeholder="Gõ để tìm…" value="${esc(s.q)}" aria-label="Tìm kiếm"><div class="s-pins">${[["notepad","Notepad","note"],["explorer","File Explorer","explorer"],["browser","Trình duyệt","browser"]].concat(s.icons.some(i=>i.id==="chat")?[["chat","Zalo","chat"]]:[]).map(p=>`<button data-s="pin" data-v="${p[0]}">${ICO[p[2]]}<span>${p[1]}</span></button>`).join("")}</div>
     <div class="s-sfoot"><span class="s-user">${s.kid}</span><button class="s-pw" data-s="pmenu" aria-label="Nguồn">${powerIco}</button></div>
     ${s.pmenu?`<div class="s-pmenu">${["Sleep","Shut down","Restart"].map(x=>`<button data-s="pw" data-v="${x}">${x}</button>`).join("")}</div>`:""}</div>`}
  if(s.alttab){const ws=s.wins.slice().sort((a,b)=>b.z-a.z);h+=`<div class="s-alttab">${ws.map((w,i)=>`<div class="${i===0?"on":""}"><b>${w.title}</b></div>`).join("")}</div>`}
  if(s.snapAssist){const others=s.wins.filter(w=>w.snap!=="left");h+=`<div class="s-assist">${others.map(w=>`<button data-s="assist" data-w="${w.type}"><b>${w.title}</b></button>`).join("")||"<p>Không còn cửa sổ nào</p>"}</div>`}
  if(s.imeMenu) h+=`<div class="s-menu" style="left:440px;top:${SH-TB-64}px">${["ENG  English","VI  Tiếng Việt – Telex"].map(x=>`<button data-s="ime" data-v="${x.slice(0,3).trim()}">${x}</button>`).join("")}</div>`;
  if(s.toastDl) h+=`<div class="s-toast">Đã tải xuống: ${esc((s.fs.Downloads||[]).slice(-1)[0].name)}<br><small>Nằm trong thư mục Downloads</small></div>`;
  h+=`<div class="s-task"><button class="s-startbtn${s.start?" on":""}" data-s="start" aria-label="Start">${startSq}</button>${s.wins.map(w=>`<button class="s-tbw${topWin(s)===w?" on":""}" data-s="focus" data-w="${w.type}">${w.title}</button>`).join("")}
    <span class="s-tray"><button data-s="imebtn" class="s-ime">${s.ime}</button><span>10:00</span></span></div>`;
  return h;
}

/* ---------- Bộ điều khiển ---------- */
let SIMEL=null;
function simRender(){
  const root=document.getElementById("simroot"); if(!root||!S.sim) return;
  const ae=document.activeElement, id=ae&&ae.id, ss=ae&&ae.selectionStart, se=ae&&ae.selectionEnd;
  root.innerHTML=simHTML(S.sim);
  const n=id&&document.getElementById(id);
  if(n&&root.contains(n)){n.focus();try{n.setSelectionRange(ss,se)}catch(e){}}
  ["simren","simpw","simq","simdrname"].forEach(k=>{const e=document.getElementById(k);if(e&&!(n&&root.contains(n))){e.focus();if(k==="simren")e.select()}});
  simScale();
}
function simScale(){const box=document.getElementById("simbox"),root=document.getElementById("simroot");if(!box||!root)return;const k=Math.min(1.6,box.clientWidth/SW);root.style.transform=`scale(${k})`;box.style.height=(SH*k)+"px"}
window.addEventListener("resize",simScale);
function simStep(){if(S.view!=="lesson"||!S.les||S.step<1)return null;const st=lesById(S.les).steps[S.step-1];return st&&st.sim?st:null}
function simEmit(ev,data,act){
  const st=simStep(); if(!st) return;
  const key=S.les+"-"+S.step; if(S.simDone[key]) return;
  const g=st.sim.goal, ok=typeof g==="function"?g(ev,data,S.sim):(Array.isArray(g)?g.includes(ev):g===ev);
  if(ok){S.simDone[key]=true;simSuccess(st);return}
  if(act){S.simMiss=(S.simMiss||0)+1;simNudge(st)}
}
function simSuccess(st){
  const okT=addr(st.sim.ok||"Đúng rồi!",curKid());const fx=document.getElementById("simfx");if(fx){fx.className="simfx ok";fx.innerHTML=`<span>✓</span><b>${okT}</b>`}
  const m=document.getElementById("simmsg");if(m){m.className="simmsg ok";m.textContent=okT+" Nhấn “Xong bước này” để đi tiếp."}
  const n=document.getElementById("nextbtn");if(n){n.disabled=false;n.classList.add("pop")}
  chime(true);
}
function simNudge(st){
  if(S.simMiss>=2){const m=document.getElementById("simmsg");if(m){m.className="simmsg warn";m.innerHTML="Gợi ý: "+addr(st.sim.hint||st.t,curKid())}}
  const box=document.getElementById("simbox");if(box){box.classList.remove("shake");void box.offsetWidth;box.classList.add("shake")}
}
let AC=null;
function chime(good){try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();const t=AC.currentTime;
  (good?[660,880,1320]:[300]).forEach((f,i)=>{const o=AC.createOscillator(),g=AC.createGain();o.frequency.value=f;o.type="sine";g.gain.setValueAtTime(0,t+i*.09);g.gain.linearRampToValueAtTime(.12,t+i*.09+.02);g.gain.exponentialRampToValueAtTime(.001,t+i*.09+.25);o.connect(g).connect(AC.destination);o.start(t+i*.09);o.stop(t+i*.09+.3)})}catch(e){}}

function simKey(combo){
  const s=S.sim; if(!s) return;
  const tw=topWin(s);
  if(simZoom(combo)) return;
  if(combo==="esc"&&s.full){s.full=false;simRender();simEmit("exit-full",null,true);return}
  if(combo==="esc"){if(s.menu||s.start||s.imeMenu){s.menu=null;s.start=false;s.imeMenu=false;s.pmenu=false;simRender();simEmit("menu-close",null,true)}return}
  if(combo==="win+e"){openWin(s,"explorer");simRender();simEmit("open:explorer",null,true);return}
  if(combo==="win+l"){s.power="lock";simRender();simEmit("lock",null,true);return}
  if(combo==="win+d"){s.wins.forEach(w=>w.z=0);simRender();simEmit("desktop",null,true);return}
  if(combo==="alt+tab"){if(s.wins.length<2){simEmit("alttab-none",null,true);return}const ws=s.wins.slice().sort((a,b)=>b.z-a.z);ws[1].z=++s.z;s.alttab=true;simRender();setTimeout(()=>{s.alttab=false;simRender()},700);simEmit("alttab",null,true);return}
  if(combo==="win+left"&&tw){s.wins.forEach(w=>{if(w.snap==="left")w.snap=null});tw.snap="left";s.snapAssist=true;simRender();simEmit("snap-left",null,true);return}
  if(combo==="win+right"&&tw){tw.snap="right";simRender();simEmit("snap-right",null,true);return}
  if(combo==="ctrl+s"){if(tw&&tw.type==="notepad"){openWin(s,"save",{loc:"Documents",fname:""});simRender();simEmit("save-dialog",null,true)}return}
  if(combo==="win"){s.start=!s.start;simRender();simEmit(s.start?"start-open":"start-close",null,true);return}
  simEmit("key:"+combo,null,true);
}
function simAct(el,e){
  if(simAct2(el)) return;
  const s=S.sim,a=el.dataset.s,w=el.dataset.w;
  if(a==="power"){s.power="boot";simRender();simEmit("power",null,true);setTimeout(()=>{s.power="login";simRender()},900);return}
  if(a==="start"){s.start=!s.start;s.pmenu=false;s.menu=null;s.q="";simRender();simEmit(s.start?"start-open":"start-close",null,true);return}
  if(a==="pmenu"){s.pmenu=!s.pmenu;simRender();simEmit("power-menu",null,true);return}
  if(a==="pw"){const v=el.dataset.v;s.start=false;s.pmenu=false;if(v==="Shut down"){s.power="shut";simRender();setTimeout(()=>{s.power="off";s.wins=[];simRender()},1100)}else simRender();simEmit(v==="Shut down"?"shutdown":"pw:"+v,null,true);return}
  if(a==="pin"){const pw=openWin(s,el.dataset.v);if(el.dataset.v==="browser"&&!pw.page)pw.page={kind:"newtab",url:"google.com"};simRender();simEmit("open:"+el.dataset.v,null,true);return}
  if(a==="close"){s.wins=s.wins.filter(x=>x.type!==w);if(w==="save")s.saveOpen=false;s.snapAssist=false;simRender();simEmit("close:"+w,null,true);return}
  if(a==="focus"){const x=winOf(s,w);if(x){x.z=++s.z;simRender();simEmit("focus:"+w,null,true)}return}
  if(a==="assist"){const x=winOf(s,w);x.snap="right";x.z=++s.z;s.snapAssist=false;simRender();simEmit("snap-both",null,true);return}
  if(a==="imebtn"){s.imeMenu=!s.imeMenu;simRender();simEmit("ime-menu",null,true);return}
  if(a==="ime"){s.ime=el.dataset.v;s.imeMenu=false;simRender();simEmit("ime:"+s.ime.toLowerCase(),null,true);return}
  if(a==="nav"){const x=winOf(s,w);x.loc=el.dataset.v;simRender();simEmit("nav:"+x.loc,{w},true);return}
  if(a==="mi"){const v=el.dataset.v;
    if(v.startsWith("New")){s.menu.sub=true;simRender();return}
    const ctx=s.menu.ctx,info=s.menu.item;s.menu=null;
    if(info&&["Open","Cut","Rename","Delete"].includes(v)){const list=s.fs[info.loc]||[],it=list[info.i];if(!it){simRender();return}
      if(v==="Cut"){s.cut={loc:info.loc,i:info.i};simRender();simEmit("cut",{name:it.name,type:it.type},true);return}
      if(v==="Rename"){list.forEach(x=>x.renaming=false);it.renaming=true;simRender();simEmit("rename-start",{name:it.name},true);return}
      if(v==="Delete"){list.splice(info.i,1);if(s.cut&&s.cut.loc===info.loc)s.cut=null;simRender();simEmit("delete-file",{name:it.name,type:it.type},true);return}
      if(v==="Open"){if(/\.exe$/i.test(it.name)){simRender();simEmit("open-exe",{name:it.name},true);return}
        if(it.type==="folder"){const ex=winOf(s,ctx);if(ex){const pth=ex.loc+"/"+it.name;s.fs[pth]=s.fs[pth]||[];ex.loc=pth}simRender();simEmit("open-folder",{name:it.name},true);return}
        s.note.text=it.text||"";s.note.raw="";openWin(s,"notepad");simRender();simEmit("open:file",{name:it.name},true);return}}
    if(v==="Paste"&&ctx&&s.cut){const ex=winOf(s,ctx);const src=s.fs[s.cut.loc]||[];const it=src[s.cut.i];
      if(it&&ex){src.splice(s.cut.i,1);(s.fs[ex.loc]=s.fs[ex.loc]||[]).push(it)}s.cut=null;simRender();simEmit("paste-file",{name:it&&it.name,loc:ex?ex.loc:""},true);return}
    if(v==="Folder"&&ctx){const ex=winOf(s,ctx);const list=s.fs[ex.loc]||(s.fs[ex.loc]=[]);list.forEach(i=>i.renaming=false);list.push({name:"New folder",type:"folder",renaming:true});simRender();simEmit("newfolder",null,true);return}
    simRender();simEmit("menu:"+v,null,true);return}
  if(a==="dosave"){const x=winOf(s,"save");const nm=(document.getElementById("simfname").value||"").trim();if(!nm){simNudge(simStep()||{sim:{}});return}
    const list=s.fs[x.loc]||(s.fs[x.loc]=[]);if(!list.find(i=>i.name===nm+".txt"))list.push({name:nm+".txt",type:"file",text:s.note.text});
    s.wins=s.wins.filter(q=>q.type!=="save");simRender();simEmit("saved",{name:nm,loc:x.loc},true);return}
  if(a==="win"||a==="wtitle"){const x=winOf(s,w);if(x&&topWin(s)!==x){x.z=++s.z;simRender()}return}
}
/* sự kiện chuột trong máy ảo */
let simDrag=null, simHold=null;
document.addEventListener("click",e=>{const el=e.target.closest("#simroot [data-s]");if(!el)return;const a=el.dataset.s;
  if(a==="icon"){if(simDrag&&simDrag.moved)return;const now=Date.now();
    if(S.lastClick&&S.lastClick.id===el.dataset.id&&now-S.lastClick.t<500){S.lastClick=null;simDbl(el);return}
    S.lastClick={id:el.dataset.id,t:now};if(S.sim.sel===el.dataset.id){simEmit("select:"+el.dataset.id,null,false);return}S.sim.sel=el.dataset.id;S.sim.menu=null;S.sim.start=false;simRender();simEmit("select:"+el.dataset.id,null,true);return}
  if(a==="desk"){if(S.sim.menu||S.sim.start||S.sim.imeMenu){S.sim.menu=null;S.sim.start=false;S.sim.imeMenu=false;simRender()}else if(S.sim.sel){S.sim.sel=null;simRender()}return}
  if(["item","exmain"].includes(a))return;
  simAct(el,e)});
document.addEventListener("dblclick",e=>{const el=e.target.closest("#simroot [data-s]");if(!el||el.dataset.s==="icon")return;simDbl(el)});
function simDbl(el){const s=S.sim;
  if(el.dataset.s==="icon"){const id=el.dataset.id;if(id==="trash"){openWin(s,"trash");simRender();simEmit("open:trash",null,true)}if(id==="folder"){openWin(s,"explorer",{loc:"Documents"});simRender();simEmit("open:folder",null,true)}
    if(id==="browser"||id==="chat"){const w=openWin(s,id);if(id==="browser"&&!w.page)w.page={kind:"newtab",url:"google.com"};simRender();simEmit("open:"+id,null,true)}return}
  if(el.dataset.s==="item"){const w=winOf(s,el.dataset.w),it=simList(s,w.loc)[+el.dataset.i];if(!it||it.renaming)return;
    if(it.type==="folder"){const p=w.loc+"/"+it.name;s.fs[p]=s.fs[p]||[];w.loc=p;simRender();simEmit(el.dataset.w==="save"?"dlg-folder":"open-folder",{name:it.name},true);return}
    if(it.type==="file"){s.note.text=it.text||"";s.note.raw="";openWin(s,"notepad");simRender();simEmit("open:file",{name:it.name},true)}}}
document.addEventListener("contextmenu",e=>{const root=document.getElementById("simroot");if(!root||!root.contains(e.target))return;e.preventDefault();
  const s=S.sim,r=root.getBoundingClientRect(),k=r.width/SW,x=(e.clientX-r.left)/k,y=(e.clientY-r.top)/k;
  const itEl=e.target.closest('[data-s="item"]');
  if(itEl){const wtype=itEl.dataset.w,win=winOf(s,wtype),it=simList(s,win.loc)[+itEl.dataset.i];
    if(it&&!it.renaming){s.menu={x:Math.min(x,SW-150),y:Math.min(y,SH-150),items:["Open","Cut","Rename","Delete"],ctx:wtype,item:{loc:win.loc,i:+itEl.dataset.i}};simRender();simEmit("contextmenu-item",{name:it.name},true);return}}
  const ex=e.target.closest('[data-s="exmain"]');
  if(ex){s.menu={x:Math.min(x,SW-260),y:Math.min(y,SH-150),items:(s.cut?["Paste"]:[]).concat(["View","Sort by","New ▸","Properties"]),ctx:ex.dataset.w};simRender();simEmit("contextmenu-ex",null,true);return}
  if(e.target.closest(".s-desk")||e.target.classList.contains("s-desk")){s.menu={x:Math.min(x,SW-140),y:Math.min(y,SH-170),items:["View","Sort by","Refresh","New ▸","Display settings"],ctx:null};s.start=false;simRender();simEmit("contextmenu",null,true);return}
  simEmit("rclick",null,true)});
document.addEventListener("mouseover",e=>{const el=e.target.closest('#simroot [data-s="icon"]');if(el&&!simDrag)simEmit("hover:"+el.dataset.id)});
document.addEventListener("pointerdown",e=>{const el=e.target.closest('#simroot [data-s="icon"]');if(!el||e.button!==0)return;
  const ic=S.sim.icons.find(i=>i.id===el.dataset.id);simDrag={id:ic.id,sx:e.clientX,sy:e.clientY,ox:ic.x,oy:ic.y,moved:false,el};
  simHold=setTimeout(()=>simEmit("hold:"+ic.id,null,true),450)});
document.addEventListener("pointermove",e=>{if(!simDrag)return;const r=document.getElementById("simroot").getBoundingClientRect(),k=r.width/SW;
  const dx=(e.clientX-simDrag.sx)/k,dy=(e.clientY-simDrag.sy)/k;if(Math.hypot(dx,dy)>6){if(!simDrag.moved){simDrag.moved=true;clearTimeout(simHold);simEmit("drag:"+simDrag.id,null,true)}
  simDrag.el.style.left=Math.max(0,Math.min(SW-70,simDrag.ox+dx))+"px";simDrag.el.style.top=Math.max(0,Math.min(SH-TB-80,simDrag.oy+dy))+"px";simDrag.el.classList.add("drag")}});
document.addEventListener("pointerup",e=>{clearTimeout(simHold);if(!simDrag)return;const d=simDrag;
  if(d.moved){const ic=S.sim.icons.find(i=>i.id===d.id);ic.x=parseFloat(d.el.style.left);ic.y=parseFloat(d.el.style.top);const dist=Math.hypot(ic.x-d.ox,ic.y-d.oy);setTimeout(()=>{simDrag=null},0);simRender();if(dist>40)simEmit("drop:"+d.id,null,true);return}
  simDrag=null});
/* bàn phím trong máy ảo */
document.addEventListener("keydown",e=>{
  if(!S.sim||!document.getElementById("simroot")||!simStep()&&!(S.view==="lesson")) return;
  const t=e.target, s=S.sim;
  if(simKey2(e)) return;
  if(t.id==="simpw"&&e.key==="Enter"){e.preventDefault();if(!t.value){simNudge(simStep()||{sim:{}});return}s.power="on";simRender();simEmit("login",null,true);return}
  if(t.id==="simq"&&e.key==="Enter"){e.preventDefault();const q=t.value.trim().toLowerCase();const m=q.includes("note")?"notepad":q.includes("explorer")||q.includes("file")?"explorer":q.includes("word")?"word":"";
    if(m&&m!=="word"){openWin(s,m);simRender();simEmit("open:"+m,{q},true)}else simEmit("search:"+q,null,true);return}
  if(t.id==="simren"&&e.key==="Enter"){e.preventDefault();const w=s.wins.find(x=>(s.fs[x.loc]||[]).some(i=>i.renaming));if(w){const it=s.fs[w.loc].find(i=>i.renaming);it.name=t.value.trim()||"New folder";it.renaming=false;simRender();simEmit("rename",{name:it.name,type:it.type},true)}return}
  if(t.id==="simnote"){
    const mod=e.ctrlKey||e.metaKey;
    if(mod&&e.key.toLowerCase()==="s"){e.preventDefault();simKey("ctrl+s");return}
    if(mod&&e.key.toLowerCase()==="c"){s.clip=t.value.slice(t.selectionStart,t.selectionEnd);setTimeout(()=>simEmit("copy",{text:s.clip},true));return}
    if(mod&&e.key.toLowerCase()==="v"){setTimeout(()=>{s.note.text=t.value;simEmit("paste",{text:t.value},true)},0);return}
    if(mod&&e.key.toLowerCase()==="z"){setTimeout(()=>{s.note.text=t.value;simEmit("undo",{text:t.value},true)},0);return}
    if(e.key==="Backspace") setTimeout(()=>simEmit("backspace",{text:t.value},true),0);
    if(s.ime==="VI"&&!mod&&e.key.length===1&&t.selectionStart===t.value.length&&t.selectionEnd===t.value.length){
      e.preventDefault();if(!s.note.raw)s.note.base=t.value;s.note.raw+=e.key;const base=s.note.base!==undefined?s.note.base:"";s.note.text=base+telexText(s.note.raw);t.value=s.note.text;t.setSelectionRange(t.value.length,t.value.length);simEmit("type",{text:t.value,shift:e.shiftKey});return}
    return}
  if(t.tagName==="INPUT"||t.tagName==="TEXTAREA") return;
  if(!simStep()) return;
  if(e.key==="Escape"){simKey("esc");return}
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="s"){e.preventDefault();simKey("ctrl+s")}
});
document.addEventListener("input",e=>{const t=e.target;if(!S.sim)return;
  if(t.id==="simnote"){S.sim.note.text=t.value;S.sim.note.raw="";S.sim.note.base=t.value;simEmit("type",{text:t.value})}
  if(t.id==="simq"){S.sim.q=t.value}
  if(t.id==="simfname"){const w=winOf(S.sim,"save");if(w)w.fname=t.value}
  if(t.id==="simdrname"){const w=winOf(S.sim,"browser");if(w&&w.page)w.page.dname=t.value}});
document.addEventListener("select",e=>{if(e.target.id!=="simnote")return;const t=e.target;simEmit("select-text",{text:t.value.slice(t.selectionStart,t.selectionEnd),all:t.value},true)},true);
document.addEventListener("mouseup",e=>{const t=document.getElementById("simnote");if(t&&e.target===t&&t.selectionEnd>t.selectionStart)simEmit("select-text",{text:t.value.slice(t.selectionStart,t.selectionEnd),all:t.value})});

/* bàn phím ảo cho phím tắt hệ điều hành (Windows giữ lại khi bấm thật) */
function vkeysHTML(keys){return `<div class="vkeys"><span>Bàn phím ảo: nhấn phím giữ (Windows, Ctrl, Alt, Shift) rồi nhấn phím còn lại</span><div>${keys.map(k=>`<button data-vk="${k}" class="${(S.vmods||{})[k]?"on":""}">${k==="left"?"←":k}</button>`).join("")}</div></div>`}
document.addEventListener("click",e=>{const b=e.target.closest("[data-vk]");if(!b)return;const k=b.dataset.vk;S.vmods=S.vmods||{};
  if(["Windows","Ctrl","Alt","Shift"].includes(k)){S.vmods[k]=!S.vmods[k];b.classList.toggle("on");return}
  const mods=["Windows","Ctrl","Alt","Shift"].filter(m=>S.vmods[m]).map(m=>m==="Windows"?"win":m.toLowerCase());
  const combo=mods.concat([k==="left"?"left":k.toLowerCase()]).join("+");S.vmods={};document.querySelectorAll("[data-vk].on").forEach(x=>x.classList.remove("on"));
  simKey(combo==="windows"?"win":combo)});

/* Bài dạng chọn đáp án tình huống */
function choiceHTML(st,key){const c=st.choice,p=S.choiceAns[key];
  return `<div class="choice">${c.opts.map((o,i)=>`<button class="ch${p!==undefined&&i===p?(i===c.a?" right":" wrong"):""}${p===c.a&&i===c.a?" right":""}" data-act="choice" data-i="${i}" ${S.simDone[key]?"disabled":""}>${o}</button>`).join("")}</div>
   <p id="simmsg" class="simmsg${S.simDone[key]?" ok":p!==undefined?" warn":""}">${S.simDone[key]?c.why:p!==undefined?(c.no||"Chưa đúng, em nghĩ lại nhé."):"Chọn một đáp án."}</p>`}

/* ===================== ĐỢT 6: GẮN THỰC HÀNH VÀO BÀI KỸ NĂNG MÁY TÍNH ===================== */
const hasT=(re)=>(ev,d)=>ev==="type"&&d&&re.test(d.text);
const ensureNote=(s,text)=>{if(!winOf(s,"notepad")){s.note.text=text||"";s.note.raw="";openWin(s,"notepad")}};
const SIMPATCH={
 pc1:{init:"off",steps:[
  {goal:"power",hint:"Nhấn vào nút tròn có biểu tượng nguồn ở giữa màn hình.",ok:"Máy đang khởi động!"},
  {goal:"login",hint:"Nhấp vào ô mật khẩu, gõ vài chữ rồi nhấn phím Enter.",ok:"Vào được máy rồi!"},
  {goal:"start-open",hint:"Nút Start là ô vuông tím ở góc dưới bên trái."},
  {goal:"shutdown",hint:"Trong menu Start, nhấn biểu tượng nguồn ở góc dưới bên phải, chọn Shut down.",ok:"Máy đã tắt đúng cách!"}]},
 pc2:{init:"desktop",steps:[null,
  {goal:"select:trash",hint:"Nhấp chuột trái 1 lần vào biểu tượng Thùng rác."},
  {goal:"open:trash",hint:"Nhấp 2 lần thật nhanh vào Thùng rác, giữ chuột yên.",ok:"Mở được cửa sổ rồi!"},
  {goal:"close:trash",hint:"Nút ✕ ở góc trên bên phải cửa sổ Thùng rác.",setup:s=>{if(!winOf(s,"trash"))openWin(s,"trash")}},
  {goal:"menu-close",hint:"Nhấp chuột phải vào chỗ trống, menu hiện ra, rồi nhấn phím Esc.",ok:"Mở menu và đóng menu thành công!"}]},
 pc3:{init:"desktop",steps:[
  {goal:"hover:folder",hint:"Di chuột tới thư mục Bài tập."},
  {goal:"hold:folder",hint:"Nhấn và giữ chuột trái trên thư mục, đừng buông."},
  {goal:"drag:folder",hint:"Giữ nút trái và di chuột đi chỗ khác."},
  {goal:"drop:folder",hint:"Kéo thư mục sang chỗ trống thật xa rồi buông tay.",ok:"Kéo thả giỏi lắm!"}]},
 pc4:{init:"desktop",steps:[
  {goal:"open:notepad",hint:"Nhấn Start, gõ notepad vào ô tìm kiếm rồi nhấn Enter. (Hoặc nhấn biểu tượng Notepad.)"},
  {goal:hasT(/[a-zA-ZÀ-ỹ]{2,}/),hint:"Nhấp vào vùng trắng của Notepad rồi gõ tên em.",setup:s=>ensureNote(s)},
  {goal:hasT(/\S+ \S*/),hint:"Nhấn phím cách (phím dài nhất) rồi gõ tiếp.",setup:s=>ensureNote(s,"An")},
  {goal:"backspace",hint:"Nhấp vào cuối dòng chữ, nhấn phím Backspace.",setup:s=>ensureNote(s,"An Nguyenn")},
  {goal:hasT(/[A-Z]/),hint:"Giữ phím Shift rồi nhấn một chữ cái.",setup:s=>ensureNote(s)}]},
 pc5:{init:"desktop",steps:[
  {goal:"ime:vi",hint:"Nhấn chữ ENG ở góc phải thanh dưới, chọn VI Tiếng Việt – Telex.",ok:"Đã bật tiếng Việt!"},
  {goal:hasT(/[âăêôơưđ]/i),hint:"Gõ hai chữ a liền nhau (aa) hoặc dd vào Notepad.",setup:s=>{s.ime="VI";ensureNote(s);s.note.base=s.note.text;s.note.raw=""}},
  {goal:hasT(/[áàảãạấầẩẫậắằẳẵặéèẻẽẹếềểễệíìỉĩịóòỏõọốồổỗộớờởỡợúùủũụứừửữựýỳỷỹỵ]/i),hint:"Gõ một chữ rồi thêm s, f, r, x hoặc j. Ví dụ: as → á.",setup:s=>{s.ime="VI";ensureNote(s)}},
  {goal:hasT(/Việt Nam/),hint:"Gõ đúng: Vieejt Nam (chữ V và N viết hoa bằng Shift).",setup:s=>{s.ime="VI";ensureNote(s);s.note.text+=s.note.text?"\n":"";s.note.base=s.note.text;s.note.raw=""},ok:"Ra chữ Việt Nam rồi!"}]},
 pc6:{init:"desktop",steps:[
  {goal:"open:explorer",vkeys:["Windows","E"],hint:"Trên bàn phím ảo: nhấn Windows, rồi nhấn E."},
  {goal:"nav:Documents",hint:"Nhấp vào chữ Documents ở cột bên trái.",setup:s=>openWin(s,"explorer",{loc:"Desktop"})},
  {goal:"newfolder",hint:"Nhấp phải vào vùng trống bên phải, chọn New ▸ rồi Folder.",setup:s=>openWin(s,"explorer",{loc:"Documents"})},
  {goal:(ev,d)=>ev==="rename"&&d.name!=="New folder",hint:"Gõ tên mới cho thư mục rồi nhấn Enter.",setup:s=>{const w=openWin(s,"explorer",{loc:"Documents"});const l=s.fs.Documents;if(!l.some(i=>i.renaming))l.push({name:"New folder",type:"folder",renaming:true})},ok:"Em đã có thư mục riêng!"}]},
 pc7:{init:"desktop",setup:s=>{s.fs.Documents.push({name:"Bai tap cua "+s.kid,type:"folder"})},steps:[
  {goal:hasT(/\S{2,}.*\S/),hint:"Gõ một câu vào Notepad.",setup:s=>ensureNote(s)},
  {goal:"save-dialog",hint:"Nhấp vào Notepad, giữ Ctrl rồi nhấn S.",setup:s=>{ensureNote(s,s.note.text||"Hôm nay em học tin.");winOf(s,"notepad").z=++s.z}},
  {goal:"dlg-folder",hint:"Trong cửa sổ Save As, nhấp đúp vào thư mục của em.",setup:s=>{if(!winOf(s,"save")){ensureNote(s,s.note.text||"Hôm nay em học tin.");openWin(s,"save",{loc:"Documents"})}}},
  {goal:"saved",hint:"Gõ tên file vào ô File name, rồi nhấn Save.",setup:s=>{if(!winOf(s,"save"))openWin(s,"save",{loc:"Documents/Bai tap cua "+s.kid})}},
  {goal:"open:file",hint:"Mở File Explorer (Start → File Explorer), vào Documents → thư mục của em, nhấp đúp vào file.",setup:s=>{s.wins=s.wins.filter(w=>w.type!=="notepad"&&w.type!=="save");const p="Documents/Bai tap cua "+s.kid;s.fs[p]=s.fs[p]||[];if(!s.fs[p].length)s.fs[p].push({name:"bai-dau-tien.txt",type:"file",text:"Hôm nay em học tin."})},ok:"Tìm lại được bài rồi!"}]},
 pc8:{init:"desktop",steps:[
  {goal:hasT(/tin học/i),hint:"Gõ: Em thích tin học",setup:s=>ensureNote(s)},
  {goal:(ev,d)=>ev==="select-text"&&d.text.trim().length>=8,hint:"Đặt chuột ở đầu câu, giữ nút trái và kéo tới cuối câu.",setup:s=>ensureNote(s,"Em thích tin học")},
  {goal:"copy",hint:"Giữ Ctrl rồi nhấn C (sau khi đã bôi đen).",setup:s=>ensureNote(s,"Em thích tin học")},
  {goal:(ev,d)=>(ev==="paste"||ev==="type")&&d&&(d.text.match(/tin học/gi)||[]).length>=2,hint:"Nhấn Enter xuống dòng, rồi giữ Ctrl nhấn V.",setup:s=>ensureNote(s,"Em thích tin học")},
  {goal:"undo",hint:"Giữ Ctrl rồi nhấn Z.",setup:s=>ensureNote(s,"Em thích tin học\nEm thích tin học"),ok:"Quay lại được rồi!"}]},
 pc9:{init:"desktop",setup:s=>{openWin(s,"browser");openWin(s,"notepad")},steps:[
  {goal:"focus:browser",hint:"Nhấp vào nút Trình duyệt trên thanh dưới cùng, hoặc nhấp vào cửa sổ Trình duyệt."},
  {goal:"alttab",vkeys:["Alt","Tab"],hint:"Bàn phím ảo: nhấn Alt, rồi nhấn Tab."},
  {goal:"snap-left",vkeys:["Windows","left"],hint:"Bàn phím ảo: nhấn Windows, rồi nhấn ←."},
  {goal:"snap-both",vkeys:["Windows","left"],hint:"Sau khi một cửa sổ sang trái, nhấp vào cửa sổ còn lại ở nửa phải.",ok:"Màn hình chia đôi rồi!"}]},
 pc10:{choice:[
  {q:"Mật khẩu nào an toàn nhất?",opts:["123456","an2015","MeoXanh#Bay2026"],a:2,why:"Đúng! Dài, có chữ hoa, chữ thường, số và ký tự đặc biệt.",no:"Mật khẩu này quá dễ đoán. Mật khẩu tốt phải dài và trộn nhiều loại ký tự."},
  {q:"Bạn thân hỏi mật khẩu Scratch của em. Em làm gì?",opts:["Cho bạn biết, vì là bạn thân","Không nói, chỉ bố mẹ được biết"],a:1,why:"Chính xác! Mật khẩu chỉ của riêng em và bố mẹ.",no:"Kể cả bạn thân cũng không nên biết mật khẩu của em."},
  {q:"Một trang hiện: “Em đã trúng iPad! Bấm vào đây”. Em làm gì?",opts:["Bấm ngay kẻo hết","Không bấm, đóng trang và báo bố mẹ"],a:1,why:"Đúng rồi! Đó thường là trò lừa đảo.",no:"Những quảng cáo trúng thưởng như vậy hầu như luôn là lừa đảo."},
  {q:"Người lạ trên mạng hỏi: “Em học trường nào? Nhà ở đâu?”",opts:["Trả lời cho lịch sự","Không trả lời và kể với bố mẹ"],a:1,why:"Rất tốt! Không chia sẻ thông tin cá nhân với người lạ.",no:"Tên trường, địa chỉ là thông tin riêng tư, không gửi cho người lạ."},
  {q:"Em thấy một tin nhắn làm em sợ hoặc khó chịu. Em làm gì?",opts:["Giấu đi, không kể ai","Kể ngay với bố mẹ hoặc thầy cô"],a:1,why:"Đúng! Kể với người lớn là cách thông minh và dũng cảm nhất.",no:"Đừng giữ một mình. Người lớn luôn sẵn sàng giúp em."}]}
};
Object.entries(SIMPATCH).forEach(([id,P])=>{const L=LESSONS.find(l=>l.id===id);if(!L)return;
  if(P.choice){P.choice.forEach((c,i)=>{if(L.steps[i])L.steps[i].choice=c});return}
  L.simInit=P.init;L.simSetup=P.setup;P.steps.forEach((sp,i)=>{if(sp&&L.steps[i])L.steps[i].sim=sp})});
/* chỉnh lại lời dẫn cho khớp với thực hành */
(()=>{const L=id=>LESSONS.find(l=>l.id===id);
  L("pc1").steps[1].t="Nhấp vào ô mật khẩu, gõ mật khẩu rồi nhấn <kbd>Enter</kbd>.";
  L("pc2").steps[4].t="Nhấp <b>chuột phải</b> vào chỗ trống: menu hiện ra. Rồi nhấn <kbd>Esc</kbd> để đóng menu.";
  L("pc6").steps[0].t="Mở File Explorer bằng phím tắt <kbd>Windows</kbd> + <kbd>E</kbd>. Ở đây dùng bàn phím ảo bên dưới.";
  L("pc9").steps[1].t="Giữ <kbd>Alt</kbd> rồi nhấn <kbd>Tab</kbd> để đổi cửa sổ. Ở đây dùng bàn phím ảo.";
  L("pc9").steps[2].t="<kbd>Windows</kbd> + <kbd>←</kbd>: cửa sổ đang chọn sang nửa trái.";
  L("pc9").steps[3].t="Chọn cửa sổ còn lại cho nửa bên phải.";
  L("pc10").steps.forEach((s,i)=>{if(s.choice)s.t="Tình huống "+(i+1)+": "+s.choice.q});
})();


/* ===================== ĐỢT 7: MÁY ẢO MỞ RỘNG — TRÌNH DUYỆT & NHẮN TIN ===================== */
const PHOTOS=[["Cháu An sinh nhật","#ff9d2e"],["Cả nhà đi biển","#4c97ff"],["Vườn hoa","#2fb24c"],["Tết năm nay","#e5383b"]];
const photoSvg=(c,label)=>`<svg viewBox="0 0 80 60"><rect width="80" height="60" rx="4" fill="${c}"/><circle cx="20" cy="18" r="8" fill="#fff" opacity=".85"/><path d="M4 56l22-20 14 12 10-8 26 16z" fill="#fff" opacity=".6"/></svg>`;
const VIDEOS=q=>[["Cải lương hay nhất – "+(q||"tuyển chọn"),"#c8374f","45:12"],["Bài hát quê hương – "+(q||"nhạc trữ tình"),"#2f6db5","12:30"],["Hướng dẫn nấu ăn ngon","#1e7a46","08:05"]];
function browserBody(s,w){
  const p=w.page||{kind:"newtab"}, z=w.zoom||1;
  let c="";
  if(p.kind==="newtab") c=`<div class="bw-home"><div class="bw-logo">Tìm kiếm</div><input id="simsearch" placeholder="Gõ điều cần tìm rồi nhấn Enter" value="${esc(p.q||"")}" aria-label="Ô tìm kiếm"></div>`;
  if(p.kind==="results") c=`<div class="bw-res"><div class="bw-q">${esc(p.q)}</div>${[["Trang thông tin chính thức về "+p.q,"vi.wikipedia.org"],[p.q+" – hướng dẫn chi tiết","vnexpress.net"],[p.q+" – hình ảnh và video","youtube.com"]].map((r,i)=>`<div class="bw-r"><a data-s="res" data-i="${i}">${esc(r[0])}</a><small>${r[1]}</small><p>Thông tin hữu ích, dễ hiểu về ${esc(p.q)}.</p></div>`).join("")}</div>`;
  if(p.kind==="site") c=`<div class="bw-site"><h3>${esc(p.title||p.url)}</h3><p>Đây là nội dung của trang web. Chữ nhỏ quá thì nhấn Ctrl và dấu + để phóng to cho dễ đọc.</p><p>Muốn quay lại trang trước, nhấn nút ← ở góc trên bên trái.</p></div>`;
  if(p.kind==="video") c=`<div class="bw-vid"><div class="bw-vbar"><b>Trang video</b><input id="simvsearch" placeholder="Tìm video, bài hát…" value="${esc(p.q||"")}" aria-label="Tìm video"></div><div class="bw-vgrid">${VIDEOS(p.q).map((v,i)=>`<div class="bw-vc" data-s="vid" data-i="${i}"><div class="bw-th" style="background:${v[1]}"><span>${v[2]}</span></div><b>${esc(v[0])}</b></div>`).join("")}</div></div>`;
  if(p.kind==="watch"){const v=VIDEOS(p.q)[p.i||0];c=`<div class="bw-watch"><div class="bw-player${s.full?" full":""}" style="background:${v[1]}"><button data-s="play" class="bw-play" aria-label="${p.playing?"Tạm dừng":"Phát"}">${p.playing?"❚❚":"▶"}</button><div class="bw-ctrl"><button data-s="play">${p.playing?"Tạm dừng":"Phát"}</button><span class="bw-prog"><i style="width:${p.playing?35:0}%"></i></span><button data-s="vol">${p.muted?"Bật tiếng":"Tắt tiếng"}</button><button data-s="full" aria-label="Toàn màn hình">⛶</button></div></div><b>${esc(v[0])}</b></div>`}
  if(p.kind==="drive"){const my=p.my||[], shf=p.sel!==undefined&&my[p.sel];
    c=`<div class="bw-drive"><div class="bw-dside"><button class="bw-new" data-s="dnew">＋ Mới</button><b>Drive của tôi</b><span>Được chia sẻ với tôi</span><span>Gần đây</span></div><div class="bw-dmain"><div class="bw-dpath">${p.folder?`<a data-s="dback">Drive của tôi</a> › ${esc(p.folder)}`:"Drive của tôi"}${shf?`<button class="bw-share" data-s="dshare">Chia sẻ “${esc(shf.name)}”</button>`:""}</div><div class="bw-dgrid">${(p.folder?PHOTOS.map((ph,i)=>`<div class="bw-di" data-s="ditem" data-k="photo" data-i="${i}">${photoSvg(ph[1])}<span>${ph[0]}.jpg</span></div>`):[["Ảnh gia đình","folder"],["Giấy tờ","folder"]].map((f,i)=>`<div class="bw-di" data-s="ditem" data-k="folder" data-v="${f[0]}">${ICO.folder}<span>${f[0]}</span></div>`).concat(my.map((it,i)=>`<div class="bw-di${p.sel===i?" sel":""}" data-s="dmy" data-i="${i}">${it.type==="folder"?ICO.folder:ICO.file}<span>${esc(it.name)}</span></div>`))).join("")}</div></div>
    ${p.menuNew?`<div class="bw-menu"><button data-s="dnewitem" data-v="folder">📁 Thư mục mới</button><button data-s="dnewitem" data-v="upload">⬆ Tải tệp lên</button></div>`:""}
    ${p.dialog==="newfolder"?`<div class="bw-dlg"><b>Thư mục mới</b><input id="simdrname" value="${esc(p.dname||"")}" placeholder="Tên thư mục" aria-label="Tên thư mục"><div class="row"><button class="bw-cbtn" data-s="ddlgclose">Hủy</button><button class="bw-cbtn on" data-s="dmakefolder">Tạo</button></div></div>`:""}
    ${p.dialog==="upload"?`<div class="bw-dlg"><b>Chọn tệp trong máy để tải lên</b><div class="bw-files">${[...(S.sim.fs.Documents||[]),...(S.sim.fs.Pictures||[])].filter(f=>f.type!=="folder").map(f=>`<button data-s="dupfile" data-n="${esc(f.name)}">${f.type==="img"?ICO.img:ICO.file}<span>${esc(f.name)}</span></button>`).join("")||"<p>Máy chưa có tệp nào</p>"}</div><div class="row"><button class="bw-cbtn" data-s="ddlgclose">Hủy</button></div></div>`:""}
    ${p.share?`<div class="bw-dlg"><b>Chia sẻ “${esc(shf?shf.name:"")}”</b><small>Gửi cho ai?</small><div class="bw-chips">${["Cô giáo","Bạn Lan","Anh Dũng"].map(x=>`<button class="bw-chip${p.share.who===x?" on":""}" data-s="dwho" data-v="${x}">${x}</button>`).join("")}</div><small>Họ được làm gì?</small><div class="bw-chips">${["Người xem","Người nhận xét","Người chỉnh sửa"].map(x=>`<button class="bw-chip${p.share.perm===x?" on":""}" data-s="dperm" data-v="${x}">${x}</button>`).join("")}</div><label class="bw-anyone"><input type="checkbox" data-s="danyone" ${p.share.anyone?"checked":""} aria-label="Bất kỳ ai có đường liên kết"> Bất kỳ ai có đường liên kết</label><div class="row"><button class="bw-cbtn" data-s="ddlgclose">Hủy</button><button class="bw-cbtn on" data-s="dsharesend">Gửi</button></div></div>`:""}
    ${p.toast?`<div class="bw-toastup">${esc(p.toast)}</div>`:""}
    ${p.preview!==undefined?`<div class="bw-prev"><div class="bw-ptop"><button data-s="pclose">✕ Đóng</button><b>${PHOTOS[p.preview][0]}.jpg</b><button data-s="dl" class="bw-dl">⬇ Tải xuống</button></div>${photoSvg(PHOTOS[p.preview][1])}</div>`:""}</div>`}
  if(p.kind==="dlpage"){const round=p.round||0;
    const FAKES=[["⬇ DOWNLOAD NOW ⬇","#e5383b"],["TẢI NGAY — TỐC ĐỘ CAO","#ff8c1a"],["FREE DOWNLOAD ✨","#9b4dd8"],["▶ PLAY & DOWNLOAD HD","#2f9bd6"]];
    const real=`<div class="dlreal">${ICO.file}<span><b>bai-giang-toan.pdf</b> · 2 MB</span><button data-s="realdl">Tải xuống</button></div>`;
    const order=[[0,1,-1,2,3],[2,-1,0,3,1],[1,3,0,-1,2]][round%3];
    c=`<div class="dlp"><h4>tai-lieu-sieu-nhanh.xyz — vòng ${round+1}/3</h4><p>Em cần tải tài liệu <b>bai-giang-toan.pdf</b>. Trên trang có rất nhiều nút giả. Tìm đúng nút thật!</p>
     ${order.map(i=>i<0?real:`<button class="dlbanner" data-s="fakedl" style="background:${FAKES[i][1]}">${FAKES[i][0]}</button>`).join("")}
     ${p.ad?`<div class="dlad"><button class="x" data-s="adclose" aria-label="Đóng quảng cáo">✕</button><b>🎰 CHÚC MỪNG!!!</b><p>Bạn là người may mắn thứ 1.000.000! Nhấn nhận iPhone miễn phí!</p><small>…Đây chính là quảng cáo lừa. Đóng nó lại và tìm nút tải thật nhé.</small></div>`:""}</div>`}
  return `<div class="bw-bar"><button data-s="back" aria-label="Quay lại">←</button><input id="simurl" value="${esc(p.url||"")}" placeholder="Gõ địa chỉ trang web" aria-label="Thanh địa chỉ"></div><div class="bw-page" style="font-size:${12*z}px">${c}</div>`;
}
const CONTACTS=["Con trai","Con gái","Cháu An"];
function chatBody(s,w){
  const cur=s.chat||null, msgs=(s.msgs||{})[cur]||[];
  return `<div class="ch-app"><div class="ch-list"><div class="ch-search">Tìm kiếm</div>${CONTACTS.map(c=>`<div class="ch-c${cur===c?" on":""}" data-s="contact" data-v="${c}"><span class="ch-av">${c.split(" ").pop()[0].toUpperCase()}</span><b>${c}</b></div>`).join("")}</div>
   <div class="ch-main">${cur?`<div class="ch-head"><span class="ch-av">${cur.split(" ").pop()[0].toUpperCase()}</span><b>${cur}</b><button data-s="vcall" class="ch-cam" aria-label="Gọi video">📹</button></div>
    <div class="ch-msgs">${msgs.map(m=>m.img!==undefined?`<div class="ch-m ${m.me?"me":""}">${photoSvg(PHOTOS[m.img][1])}</div>`:`<div class="ch-m ${m.me?"me":""}">${esc(m.t)}</div>`).join("")||`<p class="ch-empty">Chưa có tin nhắn. Gõ lời chào ở ô bên dưới.</p>`}</div>
    <div class="ch-in"><button data-s="pickimg" aria-label="Gửi ảnh" class="ch-img">🖼</button><input id="simchat" placeholder="Nhập tin nhắn rồi nhấn Enter" aria-label="Nhập tin nhắn"><button data-s="send" class="ch-send">Gửi</button></div>`
    :`<p class="ch-empty">Nhấp vào tên một người bên trái để nhắn tin.</p>`}
    ${s.picker?`<div class="ch-pick"><b>Chọn ảnh trong máy (Pictures)</b><div>${PHOTOS.map((ph,i)=>`<button data-s="pimg" data-i="${i}">${photoSvg(ph[1])}<span>${ph[0]}</span></button>`).join("")}</div><button data-s="pickclose">Hủy</button></div>`:""}
    ${s.call?`<div class="ch-call"><span class="ch-av big">${cur.split(" ").pop()[0].toUpperCase()}</span><b>${cur}</b><small>${s.call==="ring"?"Đang gọi…":"Đã kết nối · 00:05"}</small><button data-s="endcall" class="ch-end" aria-label="Kết thúc cuộc gọi">Kết thúc</button></div>`:""}</div></div>`;
}
function simAct2(el){
  const s=S.sim,a=el.dataset.s,bw=winOf(s,"browser");
  const R_=()=>{simRender()};
  if(a==="back"&&bw){const h=bw.hist||[];if(h.length){bw.page=h.pop();R_();simEmit("back",null,true)}return true}
  if(a==="res"){go2(bw,{kind:"site",url:["vi.wikipedia.org","vnexpress.net","youtube.com"][+el.dataset.i],title:bw.page.q});R_();simEmit("open-result",null,true);return true}
  if(a==="vid"){go2(bw,{kind:"watch",q:bw.page.q,i:+el.dataset.i,url:"youtube.com/watch",playing:false});R_();simEmit("open-video",null,true);return true}
  if(a==="play"){bw.page.playing=!bw.page.playing;R_();simEmit(bw.page.playing?"play":"pause",null,true);return true}
  if(a==="vol"){bw.page.muted=!bw.page.muted;R_();simEmit(bw.page.muted?"mute":"unmute",null,true);return true}
  if(a==="full"){s.full=!s.full;R_();simEmit(s.full?"fullscreen":"exit-full",null,true);return true}
  if(a==="ditem"){const now=Date.now(),k=el.dataset.k+(el.dataset.v||el.dataset.i);
    if(S.lastD&&S.lastD.k===k&&now-S.lastD.t<500){S.lastD=null;
      if(el.dataset.k==="folder"){bw.page.folder=el.dataset.v;R_();simEmit("drive-folder",{name:el.dataset.v},true)}
      else{bw.page.preview=+el.dataset.i;R_();simEmit("photo-open",null,true)}}
    else{S.lastD={k,t:now};document.querySelectorAll(".bw-di.sel").forEach(x=>x.classList.remove("sel"));el.classList.add("sel")}return true}
  if(a==="dback"){bw.page.folder=null;R_();return true}
  if(a==="pclose"){bw.page.preview=undefined;R_();simEmit("photo-close",null,true);return true}
  if(a==="dl"){s.fs.Downloads=(s.fs.Downloads||[]);s.fs.Downloads.push({name:PHOTOS[bw.page.preview][0]+".jpg",type:"img"});s.toastDl=true;R_();setTimeout(()=>{s.toastDl=false;simRender()},1800);simEmit("download",null,true);return true}
  if(a==="dnew"&&bw){bw.page.menuNew=!bw.page.menuNew;R_();simEmit("drive-newmenu",null,true);return true}
  if(a==="dnewitem"&&bw){const v=el.dataset.v;bw.page.menuNew=false;bw.page.dialog=v==="folder"?"newfolder":"upload";bw.page.dname="";R_();simEmit("drive-dialog:"+v,null,true);return true}
  if(a==="ddlgclose"&&bw){bw.page.dialog=null;bw.page.share=null;bw.page.menuNew=false;R_();return true}
  if(a==="dmakefolder"&&bw){driveMakeFolder(bw);return true}
  if(a==="dupfile"&&bw){const n=el.dataset.n;bw.page.my=bw.page.my||[];if(!bw.page.my.some(x=>x.name===n))bw.page.my.push({name:n,type:/\.(png|jpg)$/i.test(n)?"img":"file"});bw.page.dialog=null;driveToast(bw,"Đã tải lên: "+n);simEmit("drive-upload",{name:n},true);return true}
  if(a==="dmy"&&bw){bw.page.sel=+el.dataset.i;R_();simEmit("drive-select",{name:(bw.page.my[bw.page.sel]||{}).name},true);return true}
  if(a==="dshare"&&bw){if(bw.page.sel===undefined){simNudge(simStep()||{sim:{}});return true}bw.page.share={who:null,perm:null,anyone:false};R_();simEmit("dshare-open",null,true);return true}
  if(a==="dwho"&&bw){bw.page.share.who=el.dataset.v;R_();return true}
  if(a==="dperm"&&bw){bw.page.share.perm=el.dataset.v;R_();return true}
  if(a==="danyone"&&bw){bw.page.share.anyone=!bw.page.share.anyone;R_();simEmit("share-anyone",{on:bw.page.share.anyone},true);return true}
  if(a==="dsharesend"&&bw){const sh=bw.page.share;if(!sh.who||!sh.perm){simNudge(simStep()||{sim:{}});return true}const d={who:sh.who,perm:sh.perm,anyone:sh.anyone};bw.page.share=null;bw.page.sel=undefined;driveToast(bw,"Đã chia sẻ cho "+d.who+" ("+d.perm+")");simEmit("dshared",d,true);return true}
  if(a==="fakedl"&&bw){bw.page.ad=true;R_();simEmit("fake-dl",null,true);return true}
  if(a==="adclose"&&bw){bw.page.ad=false;R_();simEmit("ad-close",null,false);return true}
  if(a==="realdl"&&bw){const s2=S.sim;s2.fs.Downloads=s2.fs.Downloads||[];if(!s2.fs.Downloads.some(x=>x.name==="bai-giang-toan.pdf"))s2.fs.Downloads.push({name:"bai-giang-toan.pdf",type:"file"});s2.toastDl=true;R_();setTimeout(()=>{s2.toastDl=false;simRender()},1500);simEmit("real-dl",{round:bw.page.round||0},true);return true}
  if(a==="contact"){s.chat=el.dataset.v;s.picker=false;R_();simEmit("chat:"+s.chat,null,true);return true}
  if(a==="send"){chatSend();return true}
  if(a==="pickimg"){s.picker=true;R_();simEmit("picker",null,true);return true}
  if(a==="pickclose"){s.picker=false;R_();return true}
  if(a==="pimg"){s.picker=false;pushMsg({img:+el.dataset.i,me:true});R_();simEmit("sent-img",null,true);autoReply("Ảnh đẹp quá ạ!");return true}
  if(a==="vcall"){s.call="ring";R_();simEmit("call",null,true);setTimeout(()=>{if(s.call){s.call="on";simRender()}},1500);return true}
  if(a==="endcall"){s.call=null;R_();simEmit("end-call",null,true);return true}
  return false;
}
function go2(bw,page){bw.hist=(bw.hist||[]).concat([bw.page||{kind:"newtab"}]);bw.page=page}
function driveToast(bw,msg){bw.page.toast=msg;simRender();setTimeout(()=>{if(bw.page){bw.page.toast=null;simRender()}},1800)}
function driveMakeFolder(bw){const inp=document.getElementById("simdrname");const nm=((inp&&inp.value)||bw.page.dname||"").trim();
  if(!nm){simNudge(simStep()||{sim:{}});return}
  bw.page.my=bw.page.my||[];bw.page.my.push({name:nm,type:"folder"});bw.page.dialog=null;bw.page.dname="";
  driveToast(bw,"Đã tạo thư mục: "+nm);simEmit("drive-newfolder",{name:nm},true)}
function pushMsg(m){const s=S.sim;s.msgs=s.msgs||{};(s.msgs[s.chat]=s.msgs[s.chat]||[]).push(m)}
function autoReply(t){const who=S.sim.chat;setTimeout(()=>{if(!S.sim||S.sim.chat!==who)return;pushMsg({t:t,me:false});simRender()},1200)}
function chatSend(){const s=S.sim,i=document.getElementById("simchat");if(!i||!i.value.trim()){simNudge(simStep()||{sim:{}});return}
  const t=i.value.trim();pushMsg({t,me:true});simRender();simEmit("sent",{text:t},true);autoReply(s.chat==="Cháu An"?"Cháu chào bà ạ!":"Con nhận được tin rồi ạ!")}
function navUrl(bw,v){v=v.trim().toLowerCase();
  if(!v||v.includes("google")) go2(bw,{kind:"newtab",url:"google.com"});
  else if(v.includes("youtube")) go2(bw,{kind:"video",url:"youtube.com"});
  else if(v.includes("drive")) go2(bw,{kind:"drive",url:"drive.google.com"});
  else go2(bw,{kind:"site",url:v,title:v});}
function simKey2(e){const t=e.target,s=S.sim;
  if(e.key!=="Enter"){
    if((e.ctrlKey||e.metaKey)&&["=","+","-","0"].includes(e.key)&&document.getElementById("simroot")&&simStep()){e.preventDefault();simKey(e.key==="-"?"ctrl+-":e.key==="0"?"ctrl+0":"ctrl++");return true}
    return false}
  const bw=winOf(s,"browser");
  if(t.id==="simdrname"){e.preventDefault();driveMakeFolder(bw);return true}
  if(t.id==="simurl"){e.preventDefault();navUrl(bw,t.value);simRender();simEmit("nav-url",{url:t.value},true);return true}
  if(t.id==="simsearch"){e.preventDefault();const q=t.value.trim();if(!q){simNudge(simStep()||{sim:{}});return true}go2(bw,{kind:"results",q,url:"google.com/search"});simRender();simEmit("search",{q},true);return true}
  if(t.id==="simvsearch"){e.preventDefault();const q=t.value.trim();bw.page={...bw.page,q};simRender();simEmit("vsearch",{q},true);return true}
  if(t.id==="simchat"){e.preventDefault();chatSend();return true}
  return false}
function simZoom(combo){const s=S.sim,bw=winOf(s,"browser");if(!bw)return false;
  if(combo==="ctrl++"){bw.zoom=Math.min(2,(bw.zoom||1)+.25);simRender();simEmit("zoom-in",{z:bw.zoom},true);return true}
  if(combo==="ctrl+-"){bw.zoom=Math.max(.75,(bw.zoom||1)-.25);simRender();simEmit("zoom-out",{z:bw.zoom},true);return true}
  if(combo==="ctrl+0"){bw.zoom=1;simRender();simEmit("zoom-reset",null,true);return true}
  return false}

