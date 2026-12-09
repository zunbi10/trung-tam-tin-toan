/* CloudStore (v9) — kho dữ liệu dùng chung qua máy chủ Cloudflare Pages Functions + D1 (functions/api/[[path]].js).
   Giao diện GIỐNG HỆT LocalStore (docs/KIEN-TRUC.md "Giao diện STORE"): auth / db (kiểu Firestore, có onSnapshot) / admin / quiz / archive.
   Cách tiết kiệm lượt đọc/ghi D1 (gói miễn phí):
     - bộ nhớ đệm trong trình duyệt (IndexedDB) + con trỏ `since` → mở trang chỉ tốn 1 request /api/sync (chỉ lấy phần thay đổi);
     - thăm dò /api/sync thưa (POLL_MS, chỉ khi tab đang hiển thị; tab ẩn thì dừng);
     - ghi lạc quan (giao diện đổi ngay) + hàng đợi ghi gộp: nhiều lần ghi cùng 1 doc trong DEBOUNCE_MS gộp thành 1, cả hàng đợi gửi 1 request /api/write (D1 batch);
     - hàng đợi ghi lưu trong localStorage (tt.cloud.queue) → rớt mạng/đóng tab không mất bài làm; có mạng lại tự gửi (thử lại lùi dần).
   Bài học gốc (data/*.js) KHÔNG nằm trên máy chủ: collection "lessons" = bài gốc trong bộ nhớ (bật/tắt theo settings/lessonsOff) + bài tự soạn từ máy chủ. */
window.CloudStore=(function(){
  const SR=window.StoreRules, CFG=window.CFG||{};
  const API=String(CFG.API_BASE||"/api").replace(/\/+$/,"");
  const POLL_MS=+CFG.CLOUD_POLL_MS||+window.__TT_POLL_MS||120000, DEBOUNCE_MS=+CFG.CLOUD_DEBOUNCE_MS||1500, MAX_WAIT_MS=6000, OVERLAP_MS=15000;
  const K_TOK="tt.cloud.token",K_USER="tt.cloud.user",K_Q="tt.cloud.queue";
  const COLS=SR.COLS, clone=SR.clone;
  const lsGet=(k,d)=>{try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}};
  const lsSet=(k,v)=>{try{if(v==null)localStorage.removeItem(k);else localStorage.setItem(k,JSON.stringify(v));return true}catch(e){return false}};
  const C={};COLS.forEach(c=>C[c]={});
  let TOKEN=lsGet(K_TOK,null),CUR=lsGet(K_USER,null),cursor={since:0,epoch:"",uid:null},ready=false,offline=false;
  const STATS={requests:0,writeRequests:0,opsSent:0,syncs:0};
  const denied=m=>({code:"permission-denied",message:m||"Tài khoản này không có quyền thực hiện thao tác."});
  const netErr=()=>({code:"network",message:"Không kết nối được máy chủ. Kiểm tra mạng rồi thử lại."});

  /* ---------- gọi API ---------- */
  async function call(method,path,body,opt){STATS.requests++;opt=opt||{};
    const h={"content-type":"application/json"};if(TOKEN)h.authorization="Bearer "+TOKEN;
    let r;try{r=await fetch(API+path,{method,headers:h,body:body==null?undefined:JSON.stringify(body),keepalive:!!opt.keepalive,cache:"no-store"})}catch(e){setOffline(true);throw netErr()}
    if(r.status>=500&&r.status!==503){setOffline(true);throw netErr()}
    let j=null;try{j=await r.json()}catch(e){}
    setOffline(false);
    if(!r.ok){const e=(j&&j.error)||{code:"http-"+r.status,message:"Lỗi máy chủ ("+r.status+")."};e.status=r.status;
      if(r.status===401&&path!=="/login"){expire()}throw e}
    return j}
  const offCbs=[];function setOffline(v){if(offline===v)return;offline=v;offCbs.forEach(f=>{try{f(v)}catch(e){}})}

  /* ---------- bộ nhớ đệm IndexedDB (1 bản ghi: dữ liệu + con trỏ) ---------- */
  const IDB={db:null,
    open(){if(this.db)return Promise.resolve(this.db);return new Promise(ok=>{try{const q=indexedDB.open("tt-cloud",1);q.onupgradeneeded=()=>q.result.createObjectStore("kv");
      q.onsuccess=()=>{this.db=q.result;ok(this.db)};q.onerror=()=>ok(null)}catch(e){ok(null)}})},
    async get(k){const d=await this.open();if(!d)return null;return new Promise(ok=>{try{const r=d.transaction("kv").objectStore("kv").get(k);r.onsuccess=()=>ok(r.result||null);r.onerror=()=>ok(null)}catch(e){ok(null)}})},
    async put(k,v){const d=await this.open();if(!d)return;return new Promise(ok=>{try{const t=d.transaction("kv","readwrite");t.objectStore("kv").put(v,k);t.oncomplete=()=>ok();t.onerror=()=>ok()}catch(e){ok()}})},
    async del(k){const d=await this.open();if(!d)return;return new Promise(ok=>{try{const t=d.transaction("kv","readwrite");t.objectStore("kv").delete(k);t.oncomplete=()=>ok();t.onerror=()=>ok()}catch(e){ok()}})}};
  let saveT=null;function saveCache(){if(saveT)return;saveT=setTimeout(()=>{saveT=null;if(!CUR)return;IDB.put("snap",{uid:CUR.id,cursor,C})},1500)}

  /* ---------- hàng đợi ghi ---------- */
  let Q=lsGet(K_Q,[]);if(!Array.isArray(Q))Q=[];let seq=Q.reduce((m,x)=>Math.max(m,x.seq||0),0);
  const waiters={},ackAt={};let flushT=null,firstQ=0,flushing=null,backoff=0,retryT=null;
  const pendingKey=k=>Q.some(x=>x.k===k);
  function saveQ(){lsSet(K_Q,Q.map(x=>({k:x.k,col:x.col,id:x.id,op:x.op,data:x.data,seq:x.seq})))}
  function enqueue(col,id,op,data){const k=col+"/"+id;let e=Q.find(x=>x.k===k&&!x.sent);
    if(e){if(op==="merge"&&e.op!=="delete")e.data=Object.assign({},e.data,clone(data));else{e.op=op;e.data=op==="delete"?null:clone(data)}e.seq=++seq}
    else{e={k,col,id,op,data:op==="delete"?null:clone(data),seq:++seq};Q.push(e)}
    saveQ();if(!firstQ)firstQ=Date.now();schedule();
    /* Lời hứa xong NGAY sau khi ghi lạc quan (giống LocalStore) — app cũ nối chuỗi ghi theo lời hứa, chờ máy chủ sẽ làm chậm và đảo thứ tự.
       Máy chủ từ chối → trả lại bản máy chủ (refetch) + báo qua STORE.onError. */
    (waiters[k]=waiters[k]||[]).push({ok:()=>{},bad:e2=>errCbs.forEach(f=>{try{f(e2,k)}catch(x){}}),seq:e.seq});
    return Promise.resolve()}
  const errCbs=[];
  function schedule(){if(flushT)clearTimeout(flushT);const wait=Math.max(0,Math.min(DEBOUNCE_MS,MAX_WAIT_MS-(Date.now()-firstQ)));flushT=setTimeout(()=>{flushT=null;flush()},wait)}
  function settle(k,upto,err){const w=waiters[k]||[];waiters[k]=w.filter(x=>x.seq>upto);w.filter(x=>x.seq<=upto).forEach(x=>err?x.bad(err):x.ok())}
  async function flush(opt){if(!TOKEN||!Q.length)return;if(flushing)return flushing;
    flushing=(async()=>{const batch=Q.filter(x=>!x.sent).slice(0,200);if(!batch.length)return;batch.forEach(x=>x.sent=true);firstQ=0;
      try{STATS.writeRequests++;STATS.opsSent+=batch.length;
        const r=await call("POST","/write",{ops:batch.map(x=>({op:x.op,col:x.col,id:x.id,data:x.data||undefined}))},opt);backoff=0;
        batch.forEach((x,i)=>{Q.splice(Q.indexOf(x),1);const res=(r.results||[])[i]||{};
          if(res.error){settle(x.k,x.seq,res.error);refetch(x.col,x.id)}else{ackAt[x.k]=r.now;settle(x.k,x.seq,null)}});saveQ()}
      catch(e){batch.forEach(x=>x.sent=false);
        if(e.code==="network"){/* giữ trong hàng đợi (đã lưu localStorage); báo xong cho giao diện để không treo — dữ liệu sẽ lên khi có mạng */
          batch.forEach(x=>settle(x.k,x.seq,null));backoff=Math.min(30000,backoff?backoff*2:2000);clearTimeout(retryT);retryT=setTimeout(()=>flush(),backoff)}
        else if(e.status===401){/* phiên hết hạn: giữ hàng đợi, đăng nhập lại sẽ gửi */batch.forEach(x=>settle(x.k,x.seq,null))}
        else{batch.forEach(x=>{Q.splice(Q.indexOf(x),1);settle(x.k,x.seq,e);refetch(x.col,x.id)});saveQ()}}})();
    try{await flushing}finally{flushing=null}
    if(Q.some(x=>!x.sent)&&!offline)schedule()}
  async function refetch(col,id){try{const r=await call("GET","/doc/"+col+"/"+encodeURIComponent(id));if(r.doc)C[col][id]=r.doc;else delete C[col][id];notify(col);saveCache()}catch(e){}}

  /* ---------- đồng bộ ---------- */
  let syncing=null,lastSync=0,pollT=null,refreshed={};
  function refreshIds(){const t=Date.now(),out=[];if(!CUR||CUR.role==="admin"||CUR.role==="principal")return out;
    Object.entries(C.quizzes).forEach(([id,q])=>{if(!q)return;const due=[q.openAt,q.closeAt].filter(x=>x&&x<=t);if(!due.length)return;const last=Math.max(...due);
      const need=(q.qCount&&q.openAt<=t)||(CUR.role==="student"&&!C.quizKeys[id]);if(need&&(refreshed[id]||0)<last){refreshed[id]=t;out.push(id)}});return out.slice(0,50)}
  function sync(){if(!TOKEN)return Promise.resolve();if(syncing)return syncing;
    syncing=(async()=>{try{await flush();STATS.syncs++;
      const since=cursor.since&&cursor.uid===(CUR&&CUR.id)?Math.max(1,cursor.since-OVERLAP_MS):0,ref=refreshIds();
      const r=await call("GET","/sync?since="+since+"&epoch="+encodeURIComponent(since?cursor.epoch:"")+(ref.length?"&refresh="+ref.map(encodeURIComponent).join(","):""));
      const changed=new Set();
      if(r.full){COLS.forEach(c=>{Object.keys(C[c]).forEach(id=>{const k=c+"/"+id;if(!pendingKey(k)&&!(ackAt[k]&&Date.now()-ackAt[k]<OVERLAP_MS)){delete C[c][id];changed.add(c)}})})}
      /* bỏ qua bản máy chủ cũ hơn lần ghi của chính máy này (phản hồi sync đọc trước khi lượt ghi vừa xác nhận tới máy chủ) */
      (r.docs||[]).forEach(([c,i,d,u])=>{const k=c+"/"+i;if(!C[c]||pendingKey(k)||(u>0&&ackAt[k]&&u<ackAt[k]))return;if(d==null){if(C[c][i]!==undefined){delete C[c][i];changed.add(c)}}else{C[c][i]=d;changed.add(c)}});
      if(r.me){const before=JSON.stringify(CUR);CUR=r.me;lsSet(K_USER,CUR);if(before!==JSON.stringify(CUR))authCbs.forEach(cb=>{try{cb(clone(CUR))}catch(e){}})}
      cursor={since:r.now,epoch:r.epoch,uid:CUR&&CUR.id};lastSync=Date.now();
      const wasReady=ready;ready=true;if(!wasReady||r.full)COLS.forEach(c=>changed.add(c));
      changed.forEach(c=>notify(c));if(changed.has("settings"))notify("lessons");saveCache()}
      catch(e){if(!ready&&e.code==="network"){ready=true;COLS.forEach(notify)}}
      finally{syncing=null}})();
    return syncing}
  function startPoll(){stopPoll();pollT=setInterval(()=>{if(TOKEN&&document.visibilityState==="visible")sync()},POLL_MS)}
  function stopPoll(){if(pollT){clearInterval(pollT);pollT=null}}
  document.addEventListener("visibilitychange",()=>{if(!TOKEN)return;if(document.visibilityState==="visible"){startPoll();if(bootP||syncing||!lastSync)return;if(Date.now()-lastSync>15000)sync();else flush()}else{stopPoll();flush({keepalive:true})}});
  window.addEventListener("online",()=>{if(TOKEN){backoff=0;flush();sync()}});
  window.addEventListener("pagehide",()=>{if(TOKEN&&Q.length)flush({keepalive:true})});

  /* ---------- bài gốc (data/*.js) trong bộ nhớ ---------- */
  let SEED_L=null,SEED_R=null;
  function seedLessons(){if(!SEED_L){SEED_L={};[].concat(window.SEED_LESSONS_MATH||[],window.SEED_LESSONS_TIN||[],window.SEED_LESSONS_KN||[]).forEach(o=>{if(o&&o.id)SEED_L[o.id]=o})}return SEED_L}
  function seedResources(){if(!SEED_R){SEED_R={};(window.SEED_RESOURCES||[]).forEach(o=>{if(o&&o.id)SEED_R[o.id]=o})}return SEED_R}
  const lessonsOff=()=>((C.settings.lessonsOff||{}).ids)||{};
  function view(col){if(col==="lessons"){const out={},off=lessonsOff();Object.entries(seedLessons()).forEach(([id,o])=>{out[id]=Object.assign({},o,{enabled:!off[id],seed:true})});
      Object.entries(C.lessons).forEach(([id,d])=>{if(!SEED_L[id])out[id]=d});return out}
    if(col==="resources"){const out={};Object.entries(seedResources()).forEach(([id,o])=>{out[id]=Object.assign({},o,{seed:true})});Object.assign(out,C.resources);return out}
    return C[col]}

  /* ---------- db kiểu Firestore ---------- */
  const subs=[],pend=new Set();let nT=null;
  const docSnap=(col,id,d)=>({id,exists:d!=null,data:()=>d!=null?clone(d):undefined,metadata:{fromCache:!ready,hasPendingWrites:pendingKey(col+"/"+id)}});
  function snapOf(col){const V=view(col)||{};const docs=Object.keys(V).map(id=>docSnap(col,id,V[id]));return {docs,size:docs.length,empty:!docs.length,docChanges:()=>[],metadata:{fromCache:!ready,hasPendingWrites:false}}}
  function notify(col){pend.add(col);if(nT)return;nT=setTimeout(()=>{nT=null;const cols=[...pend];pend.clear();cols.forEach(c=>subs.slice().forEach(s=>{if(s.col===c){try{s.cb(snapOf(c))}catch(e){console.error(e)}}}))},0)}
  function splitPath(p){const a=String(p||"").split("/").filter(Boolean);if(a.length!==2||!COLS.includes(a[0]))throw {code:"invalid-argument",message:"Đường dẫn không hợp lệ: "+p};return a}
  function write(col,id,op,d){if(!CUR||!TOKEN)return Promise.reject(denied("Chưa đăng nhập."));
    if(op!=="delete"&&(!d||typeof d!=="object"))return Promise.reject({code:"invalid-argument",message:"Dữ liệu phải là một đối tượng."});
    if(col==="lessons"&&seedLessons()[id]){/* bài gốc: chỉ admin bật/tắt → settings/lessonsOff */
      if(op==="delete"||CUR.role!=="admin")return Promise.reject(denied());const off=clone(C.settings.lessonsOff||{ids:{}});off.ids=off.ids||{};
      const en=op==="merge"?(d.enabled!==false):(d.enabled!==false);if(en)delete off.ids[id];else off.ids[id]=true;C.settings.lessonsOff=off;notify("settings");notify("lessons");
      return enqueue("settings","lessonsOff","set",off)}
    if(op==="delete")delete C[col][id];else if(op==="merge")C[col][id]=Object.assign({},C[col][id]||{},clone(d));else C[col][id]=clone(d);
    notify(col);saveCache();return enqueue(col,id,op,d)}
  function docRef(col,id){return {id,
    get(){const V=view(col)||{};if(V[id]!=null||ready)return Promise.resolve(docSnap(col,id,V[id]));
      return call("GET","/doc/"+col+"/"+encodeURIComponent(id)).then(r=>{if(r.doc)C[col][id]=r.doc;return docSnap(col,id,r.doc)}).catch(()=>docSnap(col,id,undefined))},
    set(d){return write(col,id,"set",d)},update(d){return write(col,id,"merge",d)},delete(){return write(col,id,"delete")}}}
  const db={doc(path){const [col,id]=splitPath(path);return docRef(col,id)},
    collection(col){if(!COLS.includes(col))throw {code:"invalid-argument",message:"Không có collection "+col};
      return {get(){return (ready?Promise.resolve():(bootP||sync())).then(()=>snapOf(col))},
        onSnapshot(cb,err){const s={col,cb};subs.push(s);try{cb(snapOf(col))}catch(e){console.error(e);if(err)err(e)}return()=>{const i=subs.indexOf(s);if(i>=0)subs.splice(i,1)}},
        doc(id){return docRef(col,id)}}}};

  /* ---------- phiên ---------- */
  const authCbs=[];
  function setUser(u,tok){CUR=u;TOKEN=tok;lsSet(K_USER,u);lsSet(K_TOK,tok);authCbs.forEach(cb=>{try{cb(u?clone(u):null)}catch(e){}});COLS.forEach(notify)}
  function clearCache(){COLS.forEach(c=>C[c]={});cursor={since:0,epoch:"",uid:null};ready=false;IDB.del("snap")}
  function expire(){if(!TOKEN)return;stopPoll();TOKEN=null;lsSet(K_TOK,null);CUR=null;lsSet(K_USER,null);authCbs.forEach(cb=>{try{cb(null)}catch(e){}});COLS.forEach(notify)}
  const auth={
    async signIn(code,pass){let r;try{r=await call("POST","/login",{code:String(code==null?"":code),password:String(pass==null?"":pass)})}
      catch(e){if(e.code==="bad-credentials"||e.code==="invalid-argument")return null;throw e}
      const prevUid=cursor.uid||(CUR&&CUR.id);if(prevUid&&prevUid!==r.user.id){clearCache();Q=[];saveQ()}
      TOKEN=r.token;CUR=r.user;lsSet(K_TOK,TOKEN);lsSet(K_USER,CUR);C.users[CUR.id]=clone(CUR);
      if(!ready||cursor.uid!==CUR.id){const snap=await IDB.get("snap");if(snap&&snap.uid===CUR.id&&snap.C){COLS.forEach(c=>C[c]=snap.C[c]||{});cursor=snap.cursor||cursor}}
      await sync();startPoll();setUser(CUR,TOKEN);return clone(CUR)},
    async signOut(){try{await flush()}catch(e){}if(TOKEN){try{await call("POST","/logout",{})}catch(e){}}stopPoll();clearCache();Q=[];saveQ();setUser(null,null)},
    current(){return CUR&&TOKEN?clone(CUR):null},
    onChange(cb){authCbs.push(cb);return()=>{const i=authCbs.indexOf(cb);if(i>=0)authCbs.splice(i,1)}},
    async setPassword(np){np=String(np||"");if(np.length<4)throw {code:"invalid-argument",message:"Mật khẩu cần ít nhất 4 ký tự."};await call("POST","/password",{password:np})}
  };

  /* ---------- đề: nộp / xoá (chấm phía máy chủ) ---------- */
  const quiz={
    async submit(qid,o){o=o||{};let r;try{r=await call("POST","/quiz/submit",{qid,answers:o.answers||{},startedAt:o.startedAt})}
      catch(e){if(e.code==="network")throw {code:"network",message:"Chưa có mạng nên chưa nộp được bài. Bài làm vẫn còn trên màn hình — em bấm Nộp bài lại khi có mạng."};throw e}
      C.submissions[r.id]=r.doc;if(r.key)C.quizKeys[qid]=r.key;notify("submissions");notify("quizKeys");saveCache();return {id:r.id,doc:clone(r.doc),key:r.key?clone(r.key):null}},
    async remove(qid,o){const r=await call("POST","/quiz/remove",{qid,withSubs:!!(o&&o.withSubs)});
      delete C.quizzes[qid];delete C.quizKeys[qid];Object.keys(C.submissions).forEach(id=>{const s=C.submissions[id];if(s&&s.kind==="quiz"&&s.quizId===qid){delete C.submissions[id];delete C.grades[id]}});
      ["quizzes","quizKeys","submissions","grades"].forEach(notify);sync();return {removed:r.removed}}
  };

  /* ---------- quản trị ---------- */
  async function adm(body){const r=await call("POST","/admin/users",body);await sync();return r}
  const admin={
    createUser(o){return adm({action:"create",user:o}).then(r=>r.user)},
    updateUser(id,patch){return adm({action:"update",id,patch}).then(r=>r.user)},
    resetPassword(id,np){return adm({action:"resetPassword",id,password:np}).then(()=>{})},
    setLocked(id,locked){return adm({action:"setLocked",id,locked:!!locked}).then(()=>{})},
    deleteUser(id){return adm({action:"delete",id}).then(()=>{})},
    importCSV(text){return adm({action:"importCSV",text}).then(r=>({created:r.created||[],errors:r.errors||[]}))},
    listUsers(){if(!CUR)return Promise.reject(denied());return Promise.resolve(Object.values(C.users).map(clone))}
  };
  const archive={
    build(opt){return call("POST","/admin/archive",Object.assign({action:"export"},opt||{})).then(r=>r.file)},
    purge(opt){return call("POST","/admin/archive",Object.assign({action:"purge",confirm:"XOA"},opt||{})).then(async r=>{cursor.since=0;await sync();return r})},
    restore(file){return call("POST","/admin/archive",{action:"restore",file}).then(async r=>{cursor.since=0;await sync();return r})}
  };
  /* ---------- khởi tạo lần đầu (DB trống) ---------- */
  const setup={
    status(){return fetch(API+"/config?seeded=1",{cache:"no-store"}).then(r=>r.json())},
    run(o){o=o||{};const body={adminPassword:o.adminPassword};
      if(o.sample){body.users=(window.SEED_USERS||[]).filter(u=>u.id!=="admin");body.classes=window.SEED_CLASSES||[];
        const S8=window.SEED_V8,T0=Date.now(),D=864e5,docs=[];
        if(S8){(S8.lessons||[]).forEach(l=>docs.push({c:"lessons",i:l.id,d:Object.assign(clone(l),{createdAt:T0,updatedAt:T0})}));
          (S8.quizzes||[]).forEach(q=>{const sp=SR.splitQuiz(Object.assign(clone(q),{openAt:T0-D,closeAt:T0+30*D,createdAt:T0,updatedAt:T0}));docs.push({c:"quizzes",i:q.id,d:sp.pub},{c:"quizKeys",i:q.id,d:sp.key})})}
        body.docs=docs}
      return call("POST","/admin/seed",body)}
  };

  /* ---------- khởi động: có phiên cũ → nạp đệm IndexedDB rồi đồng bộ phần thay đổi ---------- */
  let bootP=null;
  if(TOKEN&&CUR){C.users[CUR.id]=clone(CUR); /* trang vẽ ngay được tên người dùng trước khi đồng bộ xong */bootP=IDB.get("snap").then(snap=>{if(snap&&snap.uid===CUR.id&&snap.C&&!ready){COLS.forEach(c=>{C[c]=Object.assign(snap.C[c]||{},C[c])});cursor=snap.cursor||cursor;COLS.forEach(notify)}
    return sync()}).then(()=>{bootP=null;if(TOKEN)startPoll()})}
  /* không có phiên mà còn hàng đợi (phiên hết hạn khi đang rớt mạng): giữ lại, đăng nhập lại đúng tài khoản sẽ gửi tiếp */

  return {kind:"cloud",auth,db,admin,quiz,archive,setup,
    offline:()=>offline,pending:()=>Q.length,onOffline(cb){offCbs.push(cb)},onError(cb){errCbs.push(cb)},
    sync,flush,_stats:STATS,_cache:C,_normCode:SR.normCode,_splitQuiz:SR.splitQuiz};
})();
