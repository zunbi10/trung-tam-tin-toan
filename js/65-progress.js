/* ===================== LƯU TIẾN ĐỘ & KẾT NỐI KHO (STORE) ===================== */
const LS_SESSION="ltnm.session", LS_PROG="ltnm.progress";
const ls = {
  get(k,d){try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}},
  set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
};
/* phiên: lấy từ STORE.auth (localStorage "tt.session"); S.who = {kid:<id>} với học sinh, {parent:true,role,uid} với phụ huynh/giáo viên/quản trị */
function whoFromUser(u){if(!u)return null;if(u.role==="student")return {kid:u.id,role:"student",uid:u.id};return {parent:true,role:u.role,uid:u.id,name:u.name}}
const S = {
  view:"login", sel:null, err:"", who:whoFromUser(window.STORE&&STORE.auth.current()),
  subj:null, les:null, step:0, picked:null, voiceOverride:null,
  progress: {}, sync:"local", confirmReset:null, code:{}, pass:{}, sim:null, simDone:{}, simSetup:{}, choiceAns:{}, simMiss:0, lab:{}, blab:{}, game:null, slab:{}, puz:{}
};
let db=null; const writeChain={};
function progOf(id){return S.progress[id]||{done:{}}}
function saveProg(id){
  if(id===PREVIEW_ID) return;
  const doc=progOf(id);
  if(window.StoreRules)StoreRules.compactProgress(doc); /* v9: lưu gọn tiến độ (js/store/rules.js) — áp dụng cho mọi kho (local/cloud/supabase) */
  ls.set(LS_PROG,S.progress);
  if(!db) return;
  S.sync="saving"; paintSync();
  writeChain[id]=(writeChain[id]||Promise.resolve()).then(()=>db.doc("progress/"+id).set(doc))
    .then(()=>{S.sync="cloud";paintSync()})
    .catch(e=>{S.sync=(e&&(e.code==="invalid_argument"||e.code==="permission-denied"))?"readonly":"error";paintSync()});
}
function paintSync(){const el=document.getElementById("sync");if(el)el.textContent=syncText()}
function syncText(){return {local:"Đang lưu trên máy này",loading:"Đang kết nối…",cloud:db&&db.__local?"Đã lưu trên máy này":"Đã lưu lên mây",saving:"Đang lưu…",error:"Chưa lưu được, thử lại sau",readonly:"Chỉ xem: tài khoản này không lưu được"}[S.sync]}

/* người dùng → ACCOUNTS (người học) + USERS */
function applyUsers(snap){
  Object.keys(USERS).forEach(k=>delete USERS[k]); ACCOUNTS.length=0;
  snap.docs.forEach(d=>{const u=d.data();if(!u||!u.id)return;USERS[u.id]=u;if(u.role==="student")ACCOUNTS.push(kidFromUser(u))});
  ACCOUNTS.sort((a,b)=>(a.mode?1:0)-(b.mode?1:0)||String(a.name).localeCompare(String(b.name),"vi"));
}
function connect(){
  /* hook kiểm thử cũ: window.__testDb; artifact cũ: window.claude.use("db") không dùng nữa — kho là STORE.db */
  const d=window.__testDb||(window.STORE&&STORE.db); if(!d) return;
  db=d; if(!window.__testDb)db.__local=STORE.kind==="local";
  S.sync="loading"; paintSync();
  const t=setTimeout(()=>{if(S.sync==="loading"){S.sync="error";paintSync()}},10000);
  const safe=(col,fn)=>{try{return db.collection(col).onSnapshot(fn,e=>{console.warn(col,e)})}catch(e){console.warn(col,e)}};
  safe("progress",snap=>{
    const next={};
    snap.docs.forEach(doc=>{const v=doc.data();if(v)next[doc.id]=v});
    if(!snap.metadata||!snap.metadata.fromCache){clearTimeout(t); if(S.sync==="loading"||S.sync==="error")S.sync="cloud"}
    S.progress=next; ls.set(LS_PROG,next); render();
  });
  if(window.STORE){ /* người dùng, lớp, bài giao, cài đặt luôn lấy từ STORE.db (hook __testDb chỉ thay bài/tiến độ/tài nguyên) */
    const sd=STORE.db;
    sd.collection("users").onSnapshot(snap=>{applyUsers(snap);render()});
    sd.collection("classes").onSnapshot(snap=>{Object.keys(CLASSES).forEach(k=>delete CLASSES[k]);snap.docs.forEach(d=>{const v=d.data();if(v)CLASSES[d.id]=Object.assign({id:d.id},v)});render()});
    sd.collection("assignments").onSnapshot(snap=>{Object.keys(ASSIGNMENTS).forEach(k=>delete ASSIGNMENTS[k]);snap.docs.forEach(d=>{const v=d.data();if(v)ASSIGNMENTS[d.id]=Object.assign({id:d.id},v)});render()});
    sd.collection("settings").onSnapshot(snap=>{Object.keys(SETTINGS).forEach(k=>delete SETTINGS[k]);snap.docs.forEach(d=>{const v=d.data();if(v)SETTINGS[d.id]=v});try{document.title=centerName()}catch(e){}render()});
  }
  ljSubscribe(); rsSubscribe(); subsSubscribe(); v6Subscribe();
}
