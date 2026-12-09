/* SupabaseStore — chế độ "supabase": dữ liệu trên Supabase (gói miễn phí), trang tĩnh.
   Giao diện GIỐNG HỆT LocalStore (xem docs/KIEN-TRUC.md và js/store/local.js):
     STORE.auth.signIn(code,pass) / signOut() / current() / onChange(cb) / setPassword(p)
     STORE.db.doc("col/id").get()/set()/update()/delete()
     STORE.db.collection("col").get()/onSnapshot(cb,err)/doc(id)
     STORE.admin.createUser / resetPassword / listUsers / importCSV / setLocked / updateUser / deleteUser
   Ánh xạ:
     collection "users"  → bảng profiles (id = auth.users.id)
     các collection khác → bảng docs (collection, id, data jsonb)
     progress/<id>       → id = auth.uid() (uuid dạng chữ)
   supabase-js v2 (UMD) nạp động từ jsDelivr CHỈ khi CFG.BACKEND === "supabase".
   Quản trị (tạo user, đặt lại mật khẩu, khóa, xóa, nhập CSV) đi qua Edge Function `admin-users`.
   Lỗi RLS → {code:"permission-denied"}; tài khoản khóa → {code:"user-locked"}. Thông báo tiếng Việt. */
window.SupabaseStore=(function(){
  const CFG=window.CFG||{};
  const SDK_URL="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.js";
  const KEY_PROFILE="tt.sb.profile";          /* cache hồ sơ để current() trả đồng bộ */
  const POLL_MS=20000;                         /* fallback khi realtime lỗi */
  const PAGE=1000;                             /* PostgREST trả tối đa 1000 dòng/lần → phân trang */
  const DOC_COLS=["classes","progress","lessons","subjects","resources","assignments","settings","askLog","submissions","grades", /* v3: bài nộp + điểm chấm */
    "gradebook","attendance","sessions","comments","notices","noticeReads","plan", /* v6: quản lý (RLS ở supabase/schema.sql mục v6) */
    "admissions","timetable","fees","reports","opslog", /* v7c: vận hành (RLS ở supabase/schema.sql mục v7c) */
    "quizzes","quizKeys"]; /* v8: đề kiểm tra/ôn tập + đáp án (RLS + RPC quiz_submit/quiz_remove ở supabase/schema.sql mục v8) */
  const COLS=["users"].concat(DOC_COLS);
  const ROLES=["admin","principal","teacher","student","parent"];
  const clone=o=>o==null?o:JSON.parse(JSON.stringify(o));
  const now=()=>Date.now();
  const normCode=t=>String(t==null?"":t).normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/đ/gi,"d").toLowerCase().replace(/\s+/g,"");
  const emailOf=code=>normCode(code)+"@"+(CFG.AUTH_DOMAIN||"trungtam.local");
  const lsGet=(k,d)=>{try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}};
  const lsSet=(k,v)=>{try{if(v==null)localStorage.removeItem(k);else localStorage.setItem(k,JSON.stringify(v))}catch(e){}};

  /* ---------- lỗi ---------- */
  const denied=m=>({code:"permission-denied",message:m||"Tài khoản này không có quyền thực hiện thao tác."});
  const invalid=m=>({code:"invalid-argument",message:m});
  function mapErr(e,fallback){
    if(!e)return {code:"unknown",message:fallback||"Lỗi không rõ."};
    if(e.code&&/^(permission-denied|user-locked|invalid-argument|not-found|unavailable)$/.test(e.code))return e;
    const msg=String(e.message||e.error_description||e.details||"");
    const code=String(e.code||e.status||"");
    if(code==="42501"||code==="PGRST301"||e.status===401||e.status===403||/row-level security|permission denied|not allowed|JWT/i.test(msg))
      return denied(e.status===401||/JWT/i.test(msg)?"Phiên đăng nhập đã hết hạn, hãy đăng nhập lại.":undefined);
    if(code==="23505"||/duplicate key/i.test(msg))return invalid("Dữ liệu bị trùng (mã đã có).");
    if(/Failed to fetch|NetworkError|network|Load failed/i.test(msg))return {code:"unavailable",message:"Không kết nối được máy chủ. Kiểm tra mạng rồi thử lại."};
    return {code:code||"unknown",message:fallback||("Lỗi máy chủ: "+(msg||"không rõ"))};
  }

  /* ---------- nạp supabase-js ---------- */
  let sb=null, readyP=null;
  function loadSdk(){
    if(window.supabase&&window.supabase.createClient)return Promise.resolve();
    return new Promise((ok,bad)=>{
      if(typeof document==="undefined")return bad(new Error("Không có document để nạp SDK."));
      const s=document.createElement("script");s.src=SDK_URL;s.async=true;
      s.onload=()=>window.supabase&&window.supabase.createClient?ok():bad(new Error("SDK nạp xong nhưng không thấy window.supabase."));
      s.onerror=()=>bad(new Error("Không tải được supabase-js từ jsDelivr."));
      (document.head||document.documentElement).appendChild(s);
    });
  }
  function ready(){
    if(readyP)return readyP;
    readyP=(async()=>{
      if(!CFG.SUPABASE_URL||!CFG.SUPABASE_ANON_KEY)throw {code:"unavailable",message:"Chưa điền SUPABASE_URL / SUPABASE_ANON_KEY trong js/00-config.js."};
      await loadSdk();
      sb=window.supabase.createClient(CFG.SUPABASE_URL,CFG.SUPABASE_ANON_KEY,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:false},realtime:{params:{eventsPerSecond:5}}});
      try{sb.auth.onAuthStateChange((ev,session)=>{
        if(ev==="SIGNED_OUT"){setCur(null);return}
        if(session&&session.user&&(!CUR||CUR.id!==session.user.id))refreshProfile(session.user.id).catch(()=>{});
      })}catch(e){}
      /* làm mới hồ sơ nền nếu đã có phiên */
      sb.auth.getSession().then(r=>{const u=r&&r.data&&r.data.session&&r.data.session.user;if(u)refreshProfile(u.id).catch(()=>{});else if(CUR)setCur(null)}).catch(()=>{});
      return sb;
    })();
    readyP.catch(e=>console.error("SupabaseStore:",e));
    return readyP;
  }
  if(CFG.BACKEND==="supabase")ready().catch(()=>{});

  /* ---------- hồ sơ → User ---------- */
  function toUser(p){if(!p)return null;
    const u={id:p.id,code:p.code,name:p.name,role:p.role,classIds:(p.class_ids||[]).slice(),mode:p.mode||(p.role==="student"?"kid":"adult"),locked:!!p.locked};
    if(p.role==="parent")u.childIds=(p.child_ids||[]).slice();
    if(p.birth_year!=null)u.birthYear=p.birth_year;
    if(p.math_grade!=null)u.mathGrade=p.math_grade;
    if(p.program)u.program=p.program;
    if(Array.isArray(p.history)&&p.history.length)u.history=p.history.slice(); /* v7c: lịch sử lớp qua các năm học */
    if(p.status)u.status=p.status;if(p.graduated_year)u.graduatedYear=p.graduated_year;
    return u}
  function toRow(o){const r={};
    if("name" in o)r.name=String(o.name||"").trim();
    if("role" in o)r.role=o.role;
    if("classIds" in o)r.class_ids=(o.classIds||[]).map(String);
    if("childIds" in o)r.child_ids=(o.childIds||[]).map(String);
    if("birthYear" in o)r.birth_year=o.birthYear==null||o.birthYear===""?null:+o.birthYear;
    if("mode" in o)r.mode=o.mode==="adult"?"adult":"kid";
    if("mathGrade" in o)r.math_grade=o.mathGrade==null||o.mathGrade===""?null:+o.mathGrade;
    if("program" in o)r.program=o.program||null;
    if("history" in o)r.history=Array.isArray(o.history)?o.history:[];          /* v7c */
    if("status" in o)r.status=o.status||null;
    if("graduatedYear" in o)r.graduated_year=o.graduatedYear||null;
    if("locked" in o)r.locked=!!o.locked;
    return r}

  /* ---------- phiên ---------- */
  let CUR=lsGet(KEY_PROFILE,null); const authCbs=[];
  function setCur(u){const changed=JSON.stringify(u)!==JSON.stringify(CUR);CUR=u?clone(u):null;lsSet(KEY_PROFILE,CUR);
    if(changed){authCbs.forEach(cb=>{try{cb(clone(CUR))}catch(e){}});resubscribeAll()}}
  async function fetchProfile(uid){
    const r=await sb.from("profiles").select("*").eq("id",uid).maybeSingle();
    if(r.error)throw mapErr(r.error);
    return r.data||null}
  async function refreshProfile(uid){
    const p=await fetchProfile(uid);
    if(!p){setCur(null);return null}
    if(p.locked){try{await sb.auth.signOut()}catch(e){}setCur(null);throw {code:"user-locked",message:"Tài khoản đã bị khóa."}}
    const u=toUser(p);setCur(u);return u}
  const auth={
    signIn(code,pass){return (async()=>{
      await ready();
      const p=String(pass==null?"":pass);if(!normCode(code)||!p)return null;
      const r=await sb.auth.signInWithPassword({email:emailOf(code),password:p});
      if(r.error){const m=String(r.error.message||"");
        if(r.error.status===400||/invalid login|invalid credentials|email not confirmed/i.test(m))return null;
        throw mapErr(r.error,"Không đăng nhập được: "+m)}
      const uid=r.data&&r.data.user&&r.data.user.id;if(!uid)return null;
      const u=await refreshProfile(uid);
      if(!u){try{await sb.auth.signOut()}catch(e){}throw {code:"not-found",message:"Tài khoản chưa có hồ sơ. Hãy báo quản trị viên."}}
      return clone(u)})()},
    signOut(){return (async()=>{try{await ready();await sb.auth.signOut()}catch(e){}setCur(null)})()},
    current(){return CUR?clone(CUR):null},
    onChange(cb){authCbs.push(cb);return()=>{const i=authCbs.indexOf(cb);if(i>=0)authCbs.splice(i,1)}},
    setPassword(np){return (async()=>{
      if(!CUR)throw denied("Chưa đăng nhập.");np=String(np||"");if(np.length<6)throw invalid("Mật khẩu cần ít nhất 6 ký tự.");
      await ready();const r=await sb.auth.updateUser({password:np});if(r.error)throw mapErr(r.error,"Chưa đổi được mật khẩu.")})()}
  };
  const accessToken=async()=>{const r=await sb.auth.getSession();return r&&r.data&&r.data.session&&r.data.session.access_token||null};

  /* ---------- db kiểu Firestore ---------- */
  const snap=(col,rows,fromCache)=>{const docs=rows.map(r=>docSnap(col,r.id,r.data));return {docs,size:docs.length,empty:!docs.length,docChanges:()=>[],metadata:{fromCache:!!fromCache,hasPendingWrites:false}}};
  const docSnap=(col,id,d)=>({id,exists:d!=null,data:()=>d==null?undefined:clone(d),metadata:{fromCache:false,hasPendingWrites:false}});
  function splitPath(p){const a=String(p||"").split("/").filter(Boolean);if(a.length!==2||!COLS.includes(a[0]))throw invalid("Đường dẫn không hợp lệ: "+p);return a}

  /* đọc cả collection (phân trang 1000) → [{id,data}] */
  async function fetchAll(col){
    await ready();const out=[];
    for(let from=0;;from+=PAGE){
      let q=col==="users"?sb.from("profiles").select("*").order("code").range(from,from+PAGE-1)
                         :sb.from("docs").select("id,data").eq("collection",col).order("id").range(from,from+PAGE-1);
      const r=await q;if(r.error)throw mapErr(r.error);
      const rows=r.data||[];rows.forEach(x=>out.push(col==="users"?{id:x.id,data:toUser(x)}:{id:x.id,data:x.data}));
      if(rows.length<PAGE)break;
    }
    return out}
  async function fetchOne(col,id){
    await ready();
    const r=col==="users"?await sb.from("profiles").select("*").eq("id",id).maybeSingle()
                         :await sb.from("docs").select("id,data").eq("collection",col).eq("id",id).maybeSingle();
    if(r.error)throw mapErr(r.error);
    if(!r.data)return null;return col==="users"?toUser(r.data):r.data.data}
  async function writeDoc(col,id,d){
    await ready();
    if(col==="users"){const r=await sb.from("profiles").update(toRow(d)).eq("id",id);if(r.error)throw mapErr(r.error);return}
    const r=await sb.from("docs").upsert({collection:col,id,data:d,owner:CUR?CUR.id:null,updated_at:new Date().toISOString()},{onConflict:"collection,id"});
    if(r.error)throw mapErr(r.error)}
  function docRef(col,id){
    return {id,
      get(){return fetchOne(col,id).then(d=>docSnap(col,id,d))},
      set(d){if(!d||typeof d!=="object")return Promise.reject(invalid("Dữ liệu phải là một đối tượng."));return writeDoc(col,id,clone(d))},
      update(d){if(!d||typeof d!=="object")return Promise.reject(invalid("Dữ liệu phải là một đối tượng."));
        return fetchOne(col,id).then(old=>writeDoc(col,id,Object.assign({},old||{},clone(d))))},
      delete(){return (async()=>{await ready();
        if(col==="users")throw denied("Xóa người dùng qua STORE.admin.deleteUser.");
        const r=await sb.from("docs").delete().eq("collection",col).eq("id",id);if(r.error)throw mapErr(r.error)})()}
    }}

  /* --- onSnapshot: tải lần đầu + realtime (postgres_changes) / poll 20 s --- */
  const subs=[];
  function subscribe(col,cb,err){
    const s={col,cb,err,rows:new Map(),chan:null,pollT:null,alive:true,loaded:false};
    subs.push(s);start(s);
    return()=>{s.alive=false;stop(s);const i=subs.indexOf(s);if(i>=0)subs.splice(i,1)}}
  function emit(s,fromCache){if(!s.alive)return;const rows=[...s.rows.entries()].map(([id,data])=>({id,data}));try{s.cb(snap(s.col,rows,fromCache))}catch(e){console.error(e)}}
  async function reload(s){
    try{const rows=await fetchAll(s.col);if(!s.alive)return;s.rows=new Map(rows.map(r=>[r.id,r.data]));s.loaded=true;emit(s)}
    catch(e){if(!s.alive)return;if(!s.loaded){s.loaded=true;emit(s,true)/* chưa tải được: báo fromCache để engine giữ trạng thái "đang kết nối" */}if(s.err)try{s.err(mapErr(e))}catch(x){}}
  }
  function applyChange(s,payload){
    const ev=payload&&payload.eventType, nw=payload&&payload.new, od=payload&&payload.old;
    if(s.col==="users"){
      if(ev==="DELETE"){if(od&&od.id)s.rows.delete(od.id)}
      else if(nw&&nw.id){/* có thể không còn quyền đọc sau khi đổi lớp → vẫn đặt theo bản mới */s.rows.set(nw.id,toUser(nw))}
      else{reload(s);return}
    }else{
      if(ev==="DELETE"){if(od&&od.id!=null)s.rows.delete(od.id);else{reload(s);return}}
      else if(nw&&nw.id!=null&&"data" in nw)s.rows.set(nw.id,nw.data);
      else{reload(s);return}
    }
    emit(s)}
  function startPoll(s){if(s.pollT||!s.alive)return;s.pollT=setInterval(()=>reload(s),POLL_MS)}
  function start(s){
    if(!s.alive)return;
    reload(s);
    ready().then(()=>{if(!s.alive||!sb.channel)return startPoll(s);
      try{
        const table=s.col==="users"?"profiles":"docs";
        const spec={event:"*",schema:"public",table};if(table==="docs")spec.filter="collection=eq."+s.col;
        s.chan=sb.channel("tt:"+s.col+":"+Math.random().toString(36).slice(2,8)).on("postgres_changes",spec,p=>applyChange(s,p))
          .subscribe(status=>{
            if(status==="SUBSCRIBED"){if(s.pollT){clearInterval(s.pollT);s.pollT=null}reload(s)}
            else if(status==="CHANNEL_ERROR"||status==="TIMED_OUT"||status==="CLOSED"){startPoll(s)}
          });
      }catch(e){console.warn("realtime",e);startPoll(s)}
    }).catch(()=>startPoll(s));
  }
  function stop(s){if(s.pollT){clearInterval(s.pollT);s.pollT=null}if(s.chan){try{sb.removeChannel(s.chan)}catch(e){}s.chan=null}}
  /* đổi người đăng nhập → quyền đọc đổi → đăng ký lại mọi collection */
  function resubscribeAll(){subs.slice().forEach(s=>{stop(s);s.rows=new Map();start(s)})}

  const db={
    doc(path){const [col,id]=splitPath(path);return docRef(col,id)},
    collection(col){if(!COLS.includes(col))throw invalid("Không có collection "+col);
      return {get(){return fetchAll(col).then(rows=>snap(col,rows))},
        onSnapshot(cb,err){return subscribe(col,cb,err)},
        doc(id){return docRef(col,id)}}}
  };

  /* ---------- quản trị (Edge Function admin-users) ---------- */
  const isAdmin=()=>!!CUR&&CUR.role==="admin";
  /* v7c: hiệu trưởng được tạo tài khoản học sinh/phụ huynh và sửa classIds/childIds của họ (xếp lớp) — Edge Function kiểm tra lại cùng luật */
  const isPrincipal=()=>!!CUR&&CUR.role==="principal";
  function validUser(o,isNew){const e=[];
    const code=normCode(o.code);if(!/^[a-z0-9_.-]{2,30}$/.test(code))e.push("Mã đăng nhập chỉ gồm chữ không dấu, số, dấu chấm/gạch (2–30 ký tự).");
    if(!o.name||String(o.name).trim().length<1)e.push("Thiếu tên.");
    if(!ROLES.includes(o.role))e.push("Vai trò phải là admin, principal, teacher, student hoặc parent.");
    if(isNew&&(!o.password||String(o.password).length<6))e.push("Mật khẩu cần ít nhất 6 ký tự (quy định của Supabase).");
    if(o.birthYear!=null&&o.birthYear!==""&&!(Number.isInteger(+o.birthYear)&&+o.birthYear>1900&&+o.birthYear<2100))e.push("Năm sinh không hợp lệ.");
    return e}
  function userPayload(o){const code=normCode(o.code);const u={code,name:String(o.name).trim(),role:o.role,password:String(o.password),mode:o.mode==="adult"||o.mode==="kid"?o.mode:(o.role==="student"?"kid":"adult"),
      classIds:(o.classIds||[]).map(String),childIds:o.role==="parent"?(o.childIds||[]).map(String):[]};
    if(o.birthYear!=null&&o.birthYear!=="")u.birthYear=+o.birthYear;
    if(o.mathGrade)u.mathGrade=+o.mathGrade;if(o.program)u.program=o.program;
    return u}
  async function callFn(action,body){
    await ready();
    const token=await accessToken();if(!token)throw denied("Phiên đăng nhập đã hết hạn, hãy đăng nhập lại.");
    const url=String(CFG.SUPABASE_URL).replace(/\/$/,"")+"/functions/v1/admin-users";
    let res,json;
    try{res=await fetch(url,{method:"POST",headers:{"Content-Type":"application/json","Authorization":"Bearer "+token,"apikey":CFG.SUPABASE_ANON_KEY},body:JSON.stringify(Object.assign({action},body||{}))})}
    catch(e){throw {code:"unavailable",message:"Không gọi được Edge Function admin-users (chưa deploy hoặc mất mạng)."}}
    try{json=await res.json()}catch(e){json={}}
    if(!res.ok||json.error){const m=(json.error&&(json.error.message||json.error))||("HTTP "+res.status);
      if(res.status===401||res.status===403)throw denied(typeof m==="string"&&m!=="HTTP 403"?m:undefined);
      if(res.status===404)throw {code:"unavailable",message:"Edge Function admin-users chưa được triển khai (xem docs/SETUP-SUPABASE.md)."};
      throw {code:(json.error&&json.error.code)||"server",message:String(m)}}
    return json}
  const admin={
    createUser(o){o=o||{};if(!isAdmin()&&!(isPrincipal()&&["student","parent"].includes(o.role)))return Promise.reject(denied());const e=validUser(o,true);if(e.length)return Promise.reject(invalid(e.join(" ")));
      return callFn("create",{user:userPayload(o)}).then(r=>toUser(r.profile))},
    updateUser(id,patch){patch=patch||{};if(!isAdmin()&&!(isPrincipal()&&Object.keys(patch).every(k=>k==="classIds"||k==="childIds")))return Promise.reject(denied());
      if("role" in patch&&!ROLES.includes(patch.role))return Promise.reject(invalid("Vai trò không hợp lệ."));
      return callFn("update",{userId:id,patch:toRow(patch)}).then(r=>toUser(r.profile))},
    resetPassword(id,np){if(!isAdmin())return Promise.reject(denied());np=String(np||"");if(np.length<6)return Promise.reject(invalid("Mật khẩu cần ít nhất 6 ký tự (quy định của Supabase)."));
      return callFn("resetPassword",{userId:id,password:np}).then(()=>undefined)},
    setLocked(id,locked){if(!isAdmin())return Promise.reject(denied());return callFn("setLocked",{userId:id,locked:!!locked}).then(()=>undefined)},
    deleteUser(id){if(!isAdmin())return Promise.reject(denied());return callFn("delete",{userId:id}).then(()=>undefined)},
    listUsers(){if(!CUR)return Promise.reject(denied());
      return fetchAll("users").then(rows=>{const order={admin:0,principal:1,teacher:2,student:3,parent:4};
        return rows.map(r=>r.data).sort((a,b)=>(order[a.role]-order[b.role])||String(a.name).localeCompare(String(b.name),"vi"))})},
    /* CSV: code,name,role,password,class,birthYear,mode — phân tách bằng , ; hoặc tab; dòng đầu là tiêu đề nếu bắt đầu bằng code/ma/mã */
    parseCSV(text){const lines=String(text||"").split(/\r?\n/).map(l=>l.trim()).filter(Boolean);const rows=[],errors=[];
      lines.forEach((line,i)=>{const cells=line.split(/[,;\t]/).map(x=>x.trim().replace(/^"|"$/g,""));
        if(i===0&&/^(code|ma|mã)/i.test(cells[0]))return;
        const [code,name,role,password,cls,birthYear,mode]=cells;
        const o={code,name,role:(role||"student").toLowerCase(),password,classIds:cls?cls.split(/[|\s]+/).filter(Boolean):[],birthYear,mode:(mode||"").toLowerCase()};
        const e=validUser(o,true);if(e.length){errors.push({line:i+1,text:line,msg:e.join(" ")});return}
        rows.push({line:i+1,text:line,user:userPayload(o)})});
      return {rows,errors}},
    importCSV(text){if(!isAdmin())return Promise.reject(denied());
      const {rows,errors}=admin.parseCSV(text);if(!rows.length)return Promise.resolve({created:[],errors});
      return callFn("import",{users:rows.map(r=>r.user)}).then(r=>{
        const created=(r.created||[]).map(toUser);
        (r.errors||[]).forEach(e=>{const row=rows[e.index]||{};errors.push({line:row.line||0,text:row.text||(e.code||""),msg:String(e.message||"Lỗi.")})});
        errors.sort((a,b)=>a.line-b.line);return {created,errors}})}
  };
  /* ---------- v8: nộp / xoá đề qua RPC (chấm phía máy chủ — học sinh không đọc được quizKeys) ----------
     Giống STORE.quiz của LocalStore: submit(quizId,{answers,startedAt}) → {id, doc, key|null}; remove(quizId,{withSubs}) → {removed}.
     Chưa chạy thử trên Supabase thật; SQL đã kiểm trên PostgreSQL cục bộ có giả lập auth (tests/sql_v8.py). */
  const QZ_ERR={"not-found":"Không tìm thấy bài.","not-open":"Bài chưa mở.","closed":"Bài đã hết hạn.","max-attempts":"Em đã dùng hết số lần làm bài.","has-submissions":"Đề đã có bài nộp."};
  const qzErr=e=>{const m=String(e&&(e.message||e.details)||"");const c=Object.keys(QZ_ERR).find(k=>m.includes(k));return c?{code:c,message:QZ_ERR[c]}:mapErr(e)};
  const quiz={
    submit(qid,o){o=o||{};return (async()=>{await ready();const r=await sb.rpc("quiz_submit",{p_quiz:String(qid),p_answers:o.answers||{},p_started:Math.round(+o.startedAt||Date.now())});
      if(r.error)throw qzErr(r.error);return r.data})()},
    remove(qid,o){return (async()=>{await ready();const r=await sb.rpc("quiz_remove",{p_quiz:String(qid),p_with_subs:!!(o&&o.withSubs)});
      if(r.error)throw qzErr(r.error);return {removed:+r.data||0}})()}
  };
  return {kind:"supabase",auth,db,admin,quiz,_normCode:normCode,_ready:ready,_mapErr:mapErr,_toUser:toUser};
})();
