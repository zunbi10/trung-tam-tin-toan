/* LocalStore — chế độ demo/local: dữ liệu trong localStorage, seed từ data/*.js.
   Giao diện giống hệt SupabaseStore (xem docs/KIEN-TRUC.md):
     STORE.auth.signIn(code,pass) / signOut() / current() / onChange(cb) / setPassword(p)
     STORE.db.doc("col/id").get()/set()/update()/delete()
     STORE.db.collection("col").get()/onSnapshot(cb,err)/doc(id)
     STORE.admin.createUser / resetPassword / listUsers / importCSV / setLocked / updateUser / deleteUser
   Khóa localStorage: "tt.db" (meta) + "tt.db.<collection>" (từng collection) + "tt.session" (phiên). */
window.LocalStore=(function(){
  const KEY="tt.db", KEY_SESS="tt.session", SEED_V=3; /* v5: 2 = thêm lớp mẫu L9A + đổi id khóa kỹ năng (K2); v6: 3 = hiệu trưởng + dữ liệu quản lý mẫu */
  /* v6: gradebook (sổ điểm: meta <lớp>__<ct> + điểm <lớp>__<ct>__<hs>), attendance (<lớp>__<ngày>__<hs>), sessions (buổi học), comments (nhận xét),
     notices (thông báo) + noticeReads/<uid> (đã đọc), plan/current (kế hoạch năm học) */
  const COLS=["users","classes","progress","lessons","subjects","resources","assignments","settings","askLog","submissions","grades",
    "gradebook","attendance","sessions","comments","notices","noticeReads","plan",
    "admissions","timetable","fees","reports","opslog"]; /* v7c: vận hành — tuyển sinh, thời khoá biểu, sổ học phí, phiếu báo kết quả, nhật ký thao tác (số phiếu thu, ảnh chụp lên lớp) */
  const clone=o=>o==null?o:JSON.parse(JSON.stringify(o));
  const now=()=>Date.now();
  const normCode=t=>String(t==null?"":t).normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/đ/gi,"d").toLowerCase().replace(/\s+/g,"");
  const ROLES=["admin","principal","teacher","student","parent"];
  const lsGet=(k,d)=>{try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}};
  const lsSet=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){return false}};

  /* ---------- dữ liệu ---------- */
  const DB={}; let META=null;
  function load(){
    META=lsGet(KEY,null)||{v:0};
    COLS.forEach(c=>{DB[c]=lsGet(KEY+"."+c,null)||{}});
    seed();
  }
  function seed(){
    let changed=false;
    const addMissing=(col,arr,fix)=>{(arr||[]).forEach(o=>{if(!o||!o.id||DB[col][o.id])return;DB[col][o.id]=Object.assign(clone(o),fix||{});changed=true})};
    if(!Object.keys(DB.users).length){addMissing("users",window.SEED_USERS);addMissing("classes",window.SEED_CLASSES)}
    addMissing("lessons",window.SEED_LESSONS_MATH,{enabled:true,seed:true});
    addMissing("lessons",window.SEED_LESSONS_TIN,{enabled:true,seed:true});
    addMissing("lessons",window.SEED_LESSONS_KN,{enabled:true,seed:true}); /* v5: Tin kỹ năng (x-kn-…) */
    /* v5: kho demo đã có từ trước (users không rỗng) → thêm lớp mẫu L9A + học sinh lớp 9 nếu còn thiếu (một lần) */
    if((META.v||0)<2&&DB.users.admin&&window.SEED_CLASSES){const c9=window.SEED_CLASSES.find(c=>c.id==="L9A");
      if(c9&&!DB.classes.L9A){DB.classes.L9A=clone(c9);(window.SEED_USERS||[]).filter(u=>(u.classIds||[]).includes("L9A")).forEach(u=>{if(!DB.users[u.id])DB.users[u.id]=clone(u)});changed=true}}
    /* v5.1: thêm lớp mẫu L7A + giáo viên, học sinh lớp 7 nếu kho demo cũ chưa có */
    if(DB.users.admin&&window.SEED_CLASSES){const c7=window.SEED_CLASSES.find(c=>c.id==="L7A");
      if(c7&&!DB.classes.L7A){DB.classes.L7A=clone(c7);(window.SEED_USERS||[]).filter(u=>(u.classIds||[]).includes("L7A")).forEach(u=>{if(!DB.users[u.id])DB.users[u.id]=clone(u)});changed=true}}
    if(migrateTracks())changed=true;
    /* v6: tài khoản hiệu trưởng mẫu (kho demo cũ chưa có) + dữ liệu quản lý mẫu — một lần (META.v6) */
    if(DB.users.admin&&!DB.users.ht01&&!(META.v6)){const h=(window.SEED_USERS||[]).find(u=>u.id==="ht01");if(h){DB.users.ht01=clone(h);changed=true}}
    if(DB.users.admin&&!META.v6){seedV6();META.v6=1;changed=true}
    /* v7c: dữ liệu vận hành mẫu (thời khoá biểu, học phí, hồ sơ tuyển sinh) — một lần (META.v7c), cả kho cũ lẫn kho mới; chỉ thêm doc còn thiếu */
    if(DB.users.admin&&!META.v7c){seedV7c();META.v7c=1;changed=true}
    /* v3 (chỉ KNTT): doc bài seed đã có trong kho mà khác bản seed mới (ví dụ còn books.ctst, nội dung đã thẩm định lại) → thay bằng bản seed
       (giữ cờ enabled). Doc id dạng x-toan{6,7,8}-… / x-tin{6,7,8}-… không còn trong seed mà là doc seed cũ (seed:true) hoặc còn books.ctst → xóa
       (bài lớn M4, bài chỉ có ở CTST). Bài Xưởng soạn (không có cờ seed, không có ctst) giữ nguyên; tiến độ không bị đụng tới. */
    const seedAll=[].concat(window.SEED_LESSONS_MATH||[],window.SEED_LESSONS_TIN||[],window.SEED_LESSONS_KN||[]).filter(o=>o&&o.id);
    if(seedAll.length){const byId={};seedAll.forEach(o=>byId[o.id]=o);
      Object.keys(DB.lessons).forEach(id=>{const d=DB.lessons[id],o=byId[id];
        if(o){const cur=Object.assign({},d);delete cur.enabled;delete cur.seed;if(JSON.stringify(cur)!==JSON.stringify(o)){DB.lessons[id]=Object.assign(clone(o),{enabled:d&&d.enabled===false?false:true,seed:true});changed=true}return}
        if(/^x-(toan|tin)[6789]-|^x-kn-/.test(id)&&d&&(d.seed||(d.books&&d.books.ctst))){delete DB.lessons[id];changed=true}})}
    /* M5 (bài Toán lớn → bài nhỏ): seed mới có 278 bài nhỏ, mỗi bài ghi `parent` = id bài lớn cũ (96 id).
       Khi nạp seed mà kho localStorage còn doc lessons của bài lớn cũ thì XÓA doc đó, để trang không hiện song song bài cũ.
       Chỉ xóa khi đủ cả 3 điều kiện: id dạng x-toan{6,7,8}-…, id KHÔNG có trong seed, và id là `parent` của một bài trong seed
       (đúng 96 id bài lớn cũ) — bài khác do Xưởng soạn (kể cả id x-toan6-…) giữ nguyên. Tiến độ (progress) không bị đụng tới. */
    const seedM=Array.isArray(window.SEED_LESSONS_MATH)?window.SEED_LESSONS_MATH:[];
    if(seedM.length){const ids=new Set(seedM.map(o=>o&&o.id)),parents=new Set(seedM.map(o=>o&&o.parent).filter(Boolean));
      Object.keys(DB.lessons).forEach(id=>{if(/^x-toan[678]-/.test(id)&&!ids.has(id)&&parents.has(id)){delete DB.lessons[id];changed=true}})}
    addMissing("resources",window.SEED_RESOURCES,{seed:true});
    if(changed||META.v!==SEED_V){META={v:SEED_V,seededAt:META.seededAt||now(),trk:META.trk,v6:META.v6,v7c:META.v7c};lsSet(KEY,META);COLS.forEach(c=>lsSet(KEY+"."+c,DB[c]))}
  }
  const persist=col=>lsSet(KEY+"."+col,DB[col]);
  /* v6: dữ liệu quản lý mẫu, sinh XÁC ĐỊNH (băm theo mã học sinh + chỉ số buổi, không Math.random): điểm danh 2 tuần (2 buổi/tuần/lớp),
     vài cột điểm Toán, buổi học sắp tới, 2 thông báo, kế hoạch năm học. Ngày tính từ ngày nạp seed (00:00). Chỉ thêm doc còn thiếu. */
  function seedV6(){const hash=s=>{let h=2166136261;for(const c of String(s)){h^=c.charCodeAt(0);h=Math.imul(h,16777619)>>>0}return h};
    const d0=new Date();d0.setHours(0,0,0,0);const iso=d=>{const x=new Date(d);return x.getFullYear()+"-"+String(x.getMonth()+1).padStart(2,"0")+"-"+String(x.getDate()).padStart(2,"0")};
    const day=n=>{const x=new Date(d0);x.setDate(x.getDate()+n);return x};const put=(col,id,v)=>{if(!DB[col][id])DB[col][id]=v};
    const T0=d0.getTime();const kids=c=>{const s=new Set(c.studentIds||[]);Object.values(DB.users).forEach(u=>{if(u&&u.role==="student"&&(u.classIds||[]).includes(c.id))s.add(u.id)});return [...s]};
    Object.keys(DB.classes).sort().forEach((cid,ci)=>{const c=DB.classes[cid];if(!c)return;const tid=(c.teacherIds||[])[0]||null,ks=kids(c);
      /* 2 buổi/tuần: thứ 3 + thứ 7 (lệch theo lớp) — 4 buổi đã qua trong 14 ngày + 2 buổi sắp tới */
      const wd=[2+(ci%2),6];const past=[],fut=[];for(let n=-14;n<0;n++){if(wd.includes(day(n).getDay()))past.push(n)}for(let n=0;n<=9&&fut.length<2;n++){if(wd.includes(day(n).getDay()))fut.push(n)}
      past.slice(-4).forEach((n,i)=>{const date=iso(day(n)),sid="s-"+cid+"-"+date;
        put("sessions",sid,{classId:cid,date,start:"18:00",end:"19:30",prog:"toan",title:"Buổi "+(i+1)+": ôn tập và luyện đề",status:"taught",review:"Lớp học tập trung, hoàn thành bài luyện trên lớp.",by:tid,createdAt:T0-864e5*20,taughtAt:day(n).getTime()+20*36e5});
        ks.forEach(u=>{const h=hash(u+"|"+date)%20,st=h<15?"p":h<17?"l":h<19?"e":"u";
          put("attendance",cid+"__"+date+"__"+u,{classId:cid,date,uid:u,s:st,note:st==="e"?"Gia đình xin phép":"",session:sid,by:tid,at:day(n).getTime()+19*36e5})})});
      fut.forEach((n,i)=>{const date=iso(day(n));put("sessions","s-"+cid+"-"+date,{classId:cid,date,start:"18:00",end:"19:30",prog:"toan",title:"Buổi "+(5+i)+": học bài mới theo kế hoạch",status:"planned",by:tid,createdAt:T0-864e5*2})});
      /* sổ điểm Toán: 2 cột tự nhập (miệng hệ số 1, 15 phút hệ số 1) */
      const gid=cid+"__toan";put("gradebook",gid,{classId:cid,prog:"toan",cols:[{id:"m1",name:"Miệng 1",kind:"mieng",w:1,date:iso(day(-10))},{id:"p1",name:"15 phút 1",kind:"p15",w:1,date:iso(day(-6))}],locked:false,by:tid,updatedAt:T0-864e5*6});
      ks.forEach(u=>{const a=5+hash(u+"m1")%6,b=4+hash(u+"p1")%7;put("gradebook",gid+"__"+u,{classId:cid,prog:"toan",uid:u,s:{m1:a,p1:b},by:tid,at:T0-864e5*6})})});
    const y=d0.getMonth()>=7?d0.getFullYear():d0.getFullYear()-1,Y=m=>(m>=8?y:y+1),D=(m,dd)=>Y(m)+"-"+String(m).padStart(2,"0")+"-"+String(dd).padStart(2,"0");
    put("plan","current",{year:y+"–"+(y+1),terms:[{id:"hk1",name:"Học kỳ I",start:D(9,5),end:D(1,16)},{id:"hk2",name:"Học kỳ II",start:D(1,19),end:D(5,29)}],
      exams:[6,7,8,9].flatMap(g=>[{id:"gk1-"+g,grade:g,kind:"gk1",title:"Kiểm tra giữa kỳ I",date:D(11,2+g)},{id:"ck1-"+g,grade:g,kind:"ck1",title:"Kiểm tra cuối kỳ I",date:D(12,14+g)},
        {id:"gk2-"+g,grade:g,kind:"gk2",title:"Kiểm tra giữa kỳ II",date:D(3,9+g)},{id:"ck2-"+g,grade:g,kind:"ck2",title:"Kiểm tra cuối kỳ II",date:D(5,4+g)}]),
      holidays:[{id:"h1",name:"Ngày Nhà giáo Việt Nam",from:D(11,20),to:D(11,20)},{id:"h2",name:"Tết Dương lịch",from:D(1,1),to:D(1,1)},{id:"h3",name:"Nghỉ Tết Nguyên đán",from:D(2,9),to:D(2,21)},{id:"h4",name:"Giải phóng miền Nam và Quốc tế Lao động",from:D(4,30),to:D(5,1)}],
      by:"ht01",updatedAt:T0});
    put("notices","n-demo-1",{title:"Chào mừng năm học mới",body:"Trung tâm đã cập nhật kế hoạch năm học, lịch kiểm tra và ngày nghỉ. Học sinh và phụ huynh xem mục “Sắp tới” trên trang chủ.",scope:{type:"all"},roles:[],by:"ht01",byName:"Thầy Hiệu trưởng",byRole:"principal",at:T0-864e5*3});
    if(DB.classes.L6A)put("notices","n-demo-2",{title:"Lớp 6A: mang thước đo góc",body:"Buổi học tới lớp 6A học về góc, các em mang thước đo góc và compa.",scope:{type:"class",classId:"L6A"},roles:["student","parent"],by:"gv01",byName:(DB.users.gv01||{}).name||"Giáo viên",byRole:"teacher",at:T0-864e5});
    ["sessions","attendance","gradebook","plan","notices"].forEach(persist)}
  /* v7c: thời khoá biểu tuần mẫu cho L6A/L7A/L8A/L9A (không trùng giáo viên/phòng/lớp), vài khoản học phí tháng này (có khoản đã thu),
     3 hồ sơ tuyển sinh tên hư cấu. Số tiền là số mẫu, không phải biểu phí thật. */
  function seedV7c(){const put=(col,id,v)=>{if(!DB[col][id])DB[col][id]=v};const T0=now(),d=new Date(),per=d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0"),
      mm=String(d.getMonth()+1).padStart(2,"0")+"/"+d.getFullYear(),day=d.getFullYear()+"-"+per.slice(5)+"-"+String(Math.min(d.getDate(),5)).padStart(2,"0");
    const TT=[["L6A",2,"18:00","19:30","Toán","gv01","P101"],["L6A",6,"18:00","19:30","Tin học","gv01","P201"],
      ["L7A",1,"18:00","19:30","Toán","gv07","P102"],["L7A",4,"18:00","19:30","Toán","gv07","P102"],
      ["L8A",3,"18:00","19:30","Toán","gv02","P101"],["L8A",6,"09:45","11:15","Tin học","gv02","P201"],
      ["L9A",2,"19:45","21:15","Toán","gv09","P102"],["L9A",5,"18:00","19:30","Toán","gv09","P102"]];
    TT.forEach((r,i)=>{if(!DB.classes[r[0]])return;put("timetable","tt-demo-"+(i+1),{classId:r[0],dow:r[1],start:r[2],end:r[3],subject:r[4],teacherId:DB.users[r[5]]?r[5]:null,teacherName:(DB.users[r[5]]||{}).name||"",room:r[6],note:"",by:"admin",at:T0})});
    const fee=(uid,amt,disc,paid,no)=>{const u=DB.users[uid];if(!u)return;const cid=(u.classIds||[])[0]||"";
      put("fees","fee-demo-"+uid,{uid,classId:cid,period:per,item:"Học phí tháng "+mm,amount:amt,discount:disc,paid,payments:paid?[{no,amount:paid,date:day,by:"admin",byName:"Quản trị viên",note:"",at:T0}]:[],note:disc?"Giảm 10% anh chị em cùng học":"",by:"admin",createdAt:T0})};
    fee("hs001",1200000,0,1200000,1);fee("hs003",1200000,120000,0,0);fee("hs002",1200000,0,600000,2);fee("hs006",1500000,0,0,0);fee("hs071",1300000,0,1300000,3);fee("nl001",800000,0,0,0);
    if(!DB.opslog.receiptSeq)DB.opslog.receiptSeq={n:3,at:T0};
    [["Nguyễn Hữu Phúc",6,"Toán","Lê Thị Sen","0900 000 101","new","Muốn học buổi tối thứ 3"],["Trần Bảo Châu",7,"Toán","Trần Văn Lộc","0900 000 102","consulted","Đã làm thử bài kiểm tra đầu vào"],
     ["Phạm Gia Hưng",8,"Lập trình Python","Phạm Thu Trà","0900 000 103","new",""]].forEach((a,i)=>put("admissions","adm-demo-"+(i+1),{name:a[0],grade:a[1],program:a[2],parentName:a[3],parentPhone:a[4],status:a[5],note:a[6],by:"admin",createdAt:T0-864e5*(3-i)}));
    ["timetable","fees","admissions","opslog"].forEach(persist)}
  /* v5 (K2): đổi id khóa kỹ năng — van-phong → word/excel, ai-tu-duy → tu-duy/ai-an-toan, may-tinh L2 → go-phim L2.
     Chuyển một lần (cờ META.trk): bài nộp dự án submissions/proj__<uid>__<khóa>__L<level> + điểm grades cùng id (đổi id, track, level),
     mục "buổi khóa" trong assignments, và classes.tracks. Bảng đổi: CURRICULUM.trackIdMap ("khóa:level" → "khóa mới:level mới").
     Supabase: chạy lệnh SQL tương đương — xem docs/SETUP-SUPABASE.md mục "v5 — đổi id khóa". */
  const TRACK_CLASS_MAP={"van-phong":["word","excel"],"ai-tu-duy":["tu-duy","ai-an-toan"]};
  function migrateTracks(){const M=(window.CURRICULUM||{}).trackIdMap;if(!M||(META&&META.trk>=1))return false;let n=0;
    const map=(t,l)=>{const v=M[t+":"+l];if(!v)return null;const i=v.lastIndexOf(":");return {track:v.slice(0,i),level:+v.slice(i+1)}};
    Object.keys(DB.submissions).forEach(id=>{const s=DB.submissions[id];if(!s||s.kind!=="project")return;const to=map(s.track,s.level);if(!to)return;
      const nid="proj__"+s.uid+"__"+to.track+"__L"+to.level;const g=DB.grades[id];
      if(!DB.submissions[nid])DB.submissions[nid]=Object.assign(clone(s),{track:to.track,level:to.level,movedFrom:id});
      if(g&&!DB.grades[nid])DB.grades[nid]=Object.assign(clone(g),{sub:nid});
      delete DB.submissions[id];delete DB.grades[id];n++});
    Object.values(DB.assignments).forEach(a=>{(a&&a.items||[]).forEach(it=>{if(it.type!=="session")return;const to=map(it.track,it.level);if(to){it.track=to.track;it.level=to.level;n++}})});
    Object.values(DB.classes).forEach(c=>{if(!c||!Array.isArray(c.tracks))return;const nt=[];c.tracks.forEach(t=>(TRACK_CLASS_MAP[t]||[t]).forEach(x=>{if(!nt.includes(x))nt.push(x)}));
      if(nt.join()!==c.tracks.join()){c.tracks=nt;n++}});
    META=Object.assign({},META,{trk:1});return true}

  /* ---------- lớp & quan hệ ---------- */
  const classIdsOf=u=>{if(!u)return [];const s=new Set(u.classIds||[]);
    Object.entries(DB.classes).forEach(([cid,c])=>{if(!c)return;if((c.studentIds||[]).includes(u.id)||(c.teacherIds||[]).includes(u.id))s.add(cid)});return [...s]}; /* v7c: khoá doc (doc lớp ghi qua set() không có trường id) */
  const childIdsOf=u=>u&&u.role==="parent"?(u.childIds||[]):[];
  const childClassIds=u=>{const s=new Set();childIdsOf(u).forEach(id=>classIdsOf(DB.users[id]).forEach(c=>s.add(c)));return [...s]};
  const sameClass=(a,b)=>{const A=classIdsOf(a);return classIdsOf(b).some(c=>A.includes(c))};
  function userView(u){if(!u)return null;const c=clone(u);delete c.password;c.classIds=classIdsOf(u);if(c.role!=="parent")delete c.childIds;c.mode=c.mode||(c.role==="student"?"kid":"adult");return c}

  /* ---------- phiên đăng nhập ---------- */
  let CUR=null; const authCbs=[];
  function setCur(u){CUR=u?userView(u):null;lsSet(KEY_SESS,u?u.id:null);authCbs.forEach(cb=>{try{cb(CUR)}catch(e){}});renotifyAll()}
  const auth={
    signIn(code,pass){return new Promise((ok,bad)=>{
      const c=normCode(code),p=String(pass==null?"":pass);
      const u=Object.values(DB.users).find(x=>x&&normCode(x.code||x.id)===c);
      if(!u||String(u.password)!==p||!p){ok(null);return}
      if(u.locked){bad({code:"user-locked",message:"Tài khoản đã bị khóa."});return}
      setCur(u);ok(clone(CUR))})},
    signOut(){setCur(null);return Promise.resolve()},
    current(){if(CUR)return clone(CUR);const id=lsGet(KEY_SESS,null);const u=id&&DB.users[id];if(u&&!u.locked){CUR=userView(u);return clone(CUR)}return null},
    onChange(cb){authCbs.push(cb);return()=>{const i=authCbs.indexOf(cb);if(i>=0)authCbs.splice(i,1)}},
    setPassword(np){if(!CUR)return Promise.reject(denied("Chưa đăng nhập."));np=String(np||"");if(np.length<4)return Promise.reject({code:"invalid-argument",message:"Mật khẩu cần ít nhất 4 ký tự."});
      DB.users[CUR.id].password=np;persist("users");return Promise.resolve()}
  };
  const denied=m=>({code:"permission-denied",message:m||"Tài khoản này không có quyền thực hiện thao tác."});
  const curUser=()=>{if(!CUR)auth.current();return CUR?DB.users[CUR.id]||null:null};

  /* ---------- quyền ---------- */
  /* v3: bài nộp (submissions) và điểm chấm (grades): doc.uid = học sinh */
  const teachesStudent=(me,uid)=>{const t=DB.users[uid];return !!t&&t.role==="student"&&sameClass(me,t)};
  /* v6: người nhận thông báo (giống hàm SQL notice_for_me) */
  function noticeFor(me,n){if(!me||!n)return false;if(me.role==="admin"||me.role==="principal"||n.by===me.id)return true;const sc=n.scope||{},r=me.role;
    if(sc.type==="users"){const u=sc.uids||[];return u.includes(me.id)||childIdsOf(me).some(k=>u.includes(k))}
    if((n.roles||[]).length&&!n.roles.includes(r))return false;
    if(sc.type==="all")return true;
    const mine=r==="parent"?childClassIds(me):classIdsOf(me);
    if(sc.type==="class")return mine.includes(sc.classId);
    if(sc.type==="grade")return mine.some(c=>DB.classes[c]&&+DB.classes[c].grade===+sc.grade);
    return false}
  const inClass=(uid,cid)=>classIdsOf(DB.users[uid]).includes(cid);
  const gbLocked=(cid,prog)=>{const m=DB.gradebook[cid+"__"+prog];return !!(m&&m.locked)};
  function canRead(col,id,doc){
    const me=curUser();
    if(["lessons","subjects","resources","settings"].includes(col))return true;
    if(!me)return false; if(me.role==="admin"||me.role==="principal")return true; /* v6: hiệu trưởng đọc toàn trung tâm */
    const r=me.role;
    if(col==="plan")return true;
    if(col==="noticeReads")return id===me.id;
    if(col==="notices")return noticeFor(me,doc);
    if(col==="sessions"){const cid=doc&&doc.classId;return !!cid&&(r==="parent"?childClassIds(me):classIdsOf(me)).includes(cid)}
    if(col==="gradebook"||col==="attendance"){const cid=doc&&doc.classId,u=doc&&doc.uid;if(!cid)return false;
      if(!u)return col==="gradebook"&&(r==="parent"?childClassIds(me):classIdsOf(me)).includes(cid); /* meta sổ điểm: thành viên lớp */
      if(u===me.id)return true;if(r==="parent")return childIdsOf(me).includes(u);if(r==="teacher")return classIdsOf(me).includes(cid)&&teachesStudent(me,u);return false}
    if(col==="comments"){if(!doc)return false;if(doc.kind==="teacher")return doc.tid===me.id;const u=doc.uid;if(u===me.id)return true;
      if(r==="parent")return childIdsOf(me).includes(u);if(r==="teacher")return teachesStudent(me,u);return false}
    if(col==="progress"||col==="askLog"){if(id===me.id)return true;const t=DB.users[id];if(!t)return false;
      if(r==="parent")return childIdsOf(me).includes(id);
      if(r==="teacher")return t.role==="student"&&sameClass(me,t);
      if(r==="student")return t.role==="student"&&sameClass(me,t); /* bảng xếp hạng trong lớp */
      return false}
    if(col==="users"){if(id===me.id)return true;const t=DB.users[id];if(!t)return false;
      if(r==="parent")return childIdsOf(me).includes(id);
      if(r==="teacher")return (t.role==="student"&&sameClass(me,t))||(t.role==="parent"&&(t.childIds||[]).some(c=>DB.users[c]&&sameClass(me,DB.users[c])));
      if(r==="student")return t.role==="student"&&sameClass(me,t);
      return false}
    if(col==="classes"){if(r==="parent")return childClassIds(me).includes(id);return classIdsOf(me).includes(id)}
    if(col==="assignments"){const cid=doc&&doc.classId;if(!cid)return false;if(r==="parent")return childClassIds(me).includes(cid);return classIdsOf(me).includes(cid)}
    if(col==="submissions"||col==="grades"){const u=doc&&doc.uid;if(!u)return false;if(u===me.id)return true;
      if(r==="parent")return childIdsOf(me).includes(u);if(r==="teacher")return teachesStudent(me,u);return false}
    /* v7c: học phí — phụ huynh đọc khoản của con, học sinh người lớn đọc khoản của mình; giáo viên/học sinh nhỏ không đọc.
       thời khoá biểu — thành viên lớp, giáo viên dạy buổi đó, phụ huynh của học sinh trong lớp. phiếu báo — giáo viên lớp; PH/HS chỉ khi đã duyệt.
       admissions, opslog: chỉ admin + hiệu trưởng (đã trả true ở trên). */
    if(col==="fees"){const u=doc&&doc.uid;if(!u)return false;if(r==="parent")return childIdsOf(me).includes(u);if(r==="student")return u===me.id&&me.mode==="adult";return false}
    if(col==="timetable"){const cid=doc&&doc.classId;if(!doc)return false;if(r==="teacher")return doc.teacherId===me.id||classIdsOf(me).includes(cid);
      if(r==="parent")return childClassIds(me).includes(cid);if(r==="student")return classIdsOf(me).includes(cid);return false}
    if(col==="reports"){if(!doc)return false;const u=doc.uid;if(r==="teacher")return classIdsOf(me).includes(doc.classId)&&teachesStudent(me,u);
      if(doc.status!=="approved")return false;if(r==="parent")return childIdsOf(me).includes(u);if(r==="student")return u===me.id;return false}
    return false;
  }
  function canWrite(col,id,doc,old){
    const me=curUser(); if(!me)return false; if(me.role==="admin")return true; const r=me.role;
    if(col==="noticeReads")return id===me.id;
    /* v6: hiệu trưởng chỉ ghi thông báo, kế hoạch, nhận xét giáo viên, phạm vi đề */
    if(r==="principal"){if(col==="plan"||col==="notices")return true;
      if(["admissions","fees","timetable","reports","opslog"].includes(col))return true; /* v7c: vận hành */if(col==="settings")return id==="exams";
      if(col==="comments")return (doc||old||{}).kind==="teacher"&&(!old||old.kind==="teacher");return false}
    if(col==="plan")return false;
    if(col==="notices"){if(r!=="teacher")return false;if(old&&old.by!==me.id)return false;if(!doc)return true;if(doc.by!==me.id)return false;const sc=doc.scope||{},mine=classIdsOf(me);
      if(sc.type==="class")return mine.includes(sc.classId);if(sc.type==="users")return (sc.uids||[]).length>0&&sc.uids.every(u=>teachesStudent(me,u));return false}
    if(col==="sessions"){if(r!=="teacher")return false;const mine=classIdsOf(me);return [doc&&doc.classId,old&&old.classId].filter(Boolean).every(c=>mine.includes(c))&&!!((doc&&doc.classId)||(old&&old.classId))}
    if(col==="gradebook"||col==="attendance"){if(r!=="teacher")return false;const mine=classIdsOf(me),ds=[doc,old].filter(Boolean);if(!ds.length)return false;
      for(const d of ds){if(!mine.includes(d.classId))return false;if(d.uid&&!(teachesStudent(me,d.uid)&&inClass(d.uid,d.classId)))return false}
      if(col==="gradebook"){const d=ds[0];if(gbLocked(d.classId,d.prog))return false; /* sổ đã khóa: chỉ quản trị mở */
        if(!d.uid&&String(id)!==d.classId+"__"+d.prog)return false; if(d.uid&&String(id)!==d.classId+"__"+d.prog+"__"+d.uid)return false}
      return true}
    if(col==="comments"){if(r!=="teacher")return false;const ds=[doc,old].filter(Boolean);return ds.length>0&&ds.every(d=>d.kind!=="teacher"&&teachesStudent(me,d.uid))&&(!doc||doc.by===me.id)}
    if(col==="progress"||col==="askLog"){if(id===me.id)return true;if(r==="parent")return childIdsOf(me).includes(id);return false}
    if(col==="classes"){return r==="teacher"&&classIdsOf(me).includes(id)}
    if(col==="submissions"){const u=doc&&doc.uid,ou=old&&old.uid;return r==="student"&&u===me.id&&(!ou||ou===me.id)&&String(id).includes("__"+me.id+"__")}
    if(col==="grades"){const u=doc&&doc.uid,ou=old&&old.uid;return r==="teacher"&&!!u&&teachesStudent(me,u)&&(!ou||ou===u)}
    if(col==="settings"){return r==="teacher"&&id==="exams"} /* giáo viên chỉnh phạm vi đề */
    /* v7c: giáo viên ghi phiếu báo của học sinh lớp mình (id <lớp>__<kỳ>__<hs>), không ghi/sửa phiếu đã duyệt */
    if(col==="reports"){if(r!=="teacher")return false;const ds=[doc,old].filter(Boolean);if(!ds.length)return false;
      for(const d of ds){if(d.status==="approved"||!classIdsOf(me).includes(d.classId)||!(teachesStudent(me,d.uid)&&inClass(d.uid,d.classId)))return false}
      return !doc||String(id)===doc.classId+"__"+doc.term+"__"+doc.uid}
    if(col==="assignments"){if(r!=="teacher")return false;const mine=classIdsOf(me);const cid=doc&&doc.classId,ocid=old&&old.classId;
      if(ocid&&!mine.includes(ocid))return false; if(cid&&!mine.includes(cid))return false; return !!(cid||ocid)}
    return false; /* users, lessons, subjects, resources, settings: chỉ admin */
  }

  /* ---------- db kiểu Firestore ---------- */
  const subs=[]; const pending=new Set(); let flushT=null;
  function snapOf(col){const docs=Object.keys(DB[col]||{}).filter(id=>canRead(col,id,DB[col][id])).map(id=>docSnap(col,id));
    return {docs,size:docs.length,empty:!docs.length,docChanges:()=>[],metadata:{fromCache:false,hasPendingWrites:false}}}
  const docSnap=(col,id)=>{const d=DB[col]&&DB[col][id];return {id,exists:!!d,data:()=>d?stripDoc(col,clone(d)):undefined,metadata:{fromCache:false,hasPendingWrites:false}}};
  function stripDoc(col,d){if(col==="users"&&d){delete d.password;d.classIds=classIdsOf(d)}return d}
  function notify(col){pending.add(col);if(flushT)return;flushT=setTimeout(()=>{flushT=null;const cols=[...pending];pending.clear();
    cols.forEach(c=>subs.slice().forEach(s=>{if(s.col===c){try{s.cb(snapOf(c))}catch(e){console.error(e)}}}))},0)}
  function renotifyAll(){COLS.forEach(notify)}
  function splitPath(p){const a=String(p||"").split("/").filter(Boolean);if(a.length!==2||!COLS.includes(a[0]))throw {code:"invalid-argument",message:"Đường dẫn không hợp lệ: "+p};return a}
  function docRef(col,id){
    return {id,
      get(){return canRead(col,id,DB[col][id])?Promise.resolve(docSnap(col,id)):Promise.resolve({id,exists:false,data:()=>undefined,metadata:{fromCache:false}})},
      set(d){if(!d||typeof d!=="object")return Promise.reject({code:"invalid-argument",message:"Dữ liệu phải là một đối tượng."});
        const old=DB[col][id];if(!canWrite(col,id,d,old))return Promise.reject(denied());
        const v=clone(d);if(col==="users"&&old&&v.password==null)v.password=old.password;DB[col][id]=v;if(!persist(col))return Promise.reject({code:"quota_exceeded",message:"Bộ nhớ đầy."});notify(col);return Promise.resolve()},
      update(d){if(!d||typeof d!=="object")return Promise.reject({code:"invalid-argument",message:"Dữ liệu phải là một đối tượng."});
        const old=DB[col][id];const v=Object.assign({},old||{},clone(d));if(!canWrite(col,id,v,old))return Promise.reject(denied());
        DB[col][id]=v;if(!persist(col))return Promise.reject({code:"quota_exceeded",message:"Bộ nhớ đầy."});notify(col);return Promise.resolve()},
      delete(){const old=DB[col][id];if(!canWrite(col,id,old,old))return Promise.reject(denied());delete DB[col][id];persist(col);notify(col);return Promise.resolve()}
    }}
  const db={
    doc(path){const [col,id]=splitPath(path);return docRef(col,id)},
    collection(col){if(!COLS.includes(col))throw {code:"invalid-argument",message:"Không có collection "+col};
      return {get(){return Promise.resolve(snapOf(col))},
        onSnapshot(cb,err){const s={col,cb};subs.push(s);try{cb(snapOf(col))}catch(e){console.error(e);if(err)err(e)}return()=>{const i=subs.indexOf(s);if(i>=0)subs.splice(i,1)}},
        doc(id){return docRef(col,id)}}}
  };

  /* ---------- quản trị ---------- */
  const isAdmin=()=>{const m=curUser();return !!m&&m.role==="admin"};
  /* v7c: hiệu trưởng xếp lớp từ hồ sơ tuyển sinh — tạo tài khoản học sinh/phụ huynh; sửa lớp (classIds) của học sinh, danh sách con (childIds) của phụ huynh */
  const isPrincipal=()=>{const m=curUser();return !!m&&m.role==="principal"};
  const principalPatchOK=(u,patch)=>isPrincipal()&&!!u&&["student","parent"].includes(u.role)&&Object.keys(patch||{}).every(k=>k==="classIds"||k==="childIds");
  function validUser(o,isNew){const e=[];
    const code=normCode(o.code);if(!/^[a-z0-9_.-]{2,30}$/.test(code))e.push("Mã đăng nhập chỉ gồm chữ không dấu, số, dấu chấm/gạch (2–30 ký tự).");
    if(isNew&&Object.values(DB.users).some(u=>u&&normCode(u.code||u.id)===code))e.push("Mã đăng nhập “"+code+"” đã có.");
    if(!o.name||String(o.name).trim().length<1)e.push("Thiếu tên.");
    if(!ROLES.includes(o.role))e.push("Vai trò phải là admin, principal, teacher, student hoặc parent.");
    if(isNew&&(!o.password||String(o.password).length<4))e.push("Mật khẩu cần ít nhất 4 ký tự.");
    if(o.birthYear!=null&&o.birthYear!==""&&!(Number.isInteger(+o.birthYear)&&+o.birthYear>1900&&+o.birthYear<2100))e.push("Năm sinh không hợp lệ.");
    return e}
  function mkUser(o){const code=normCode(o.code);const u={id:code,code,name:String(o.name).trim(),role:o.role,password:String(o.password),createdAt:now()};
    if(o.classIds&&o.classIds.length)u.classIds=o.classIds.map(String);
    if(o.role==="parent")u.childIds=(o.childIds||[]).map(String);
    if(o.birthYear!=null&&o.birthYear!=="")u.birthYear=+o.birthYear;
    u.mode=o.mode==="adult"?"adult":"kid";
    if(o.mathGrade)u.mathGrade=+o.mathGrade; if(o.program)u.program=o.program;
    return u}
  function linkClasses(u){(u.classIds||[]).forEach(cid=>{const c=DB.classes[cid];if(!c)return;const k=u.role==="teacher"?"teacherIds":"studentIds";c[k]=c[k]||[];if(!c[k].includes(u.id)){c[k].push(u.id)}});persist("classes");notify("classes")}
  const admin={
    createUser(o){o=o||{};if(!isAdmin()&&!(isPrincipal()&&["student","parent"].includes(o.role)))return Promise.reject(denied());const e=validUser(o,true);if(e.length)return Promise.reject({code:"invalid-argument",message:e.join(" ")});
      const u=mkUser(o);DB.users[u.id]=u;persist("users");linkClasses(u);notify("users");return Promise.resolve(userView(u))},
    updateUser(id,patch){const u=DB.users[id];if(!isAdmin()&&!principalPatchOK(u,patch))return Promise.reject(denied());if(!u)return Promise.reject({code:"not-found",message:"Không có người dùng."});
      const o=Object.assign({},u,patch||{},{code:u.code});const e=validUser(o,false);if(e.length)return Promise.reject({code:"invalid-argument",message:e.join(" ")});
      ["name","role","classIds","childIds","birthYear","mode","mathGrade","program","locked","history","status","graduatedYear"].forEach(k=>{if(patch&&k in patch){if(patch[k]==null||patch[k]==="")delete u[k];else u[k]=patch[k]}});
      persist("users");linkClasses(u);notify("users");return Promise.resolve(userView(u))},
    resetPassword(id,np){if(!isAdmin())return Promise.reject(denied());const u=DB.users[id];if(!u)return Promise.reject({code:"not-found",message:"Không có người dùng."});
      np=String(np||"");if(np.length<4)return Promise.reject({code:"invalid-argument",message:"Mật khẩu cần ít nhất 4 ký tự."});u.password=np;persist("users");return Promise.resolve()},
    setLocked(id,locked){if(!isAdmin())return Promise.reject(denied());const u=DB.users[id];if(!u)return Promise.reject({code:"not-found",message:"Không có người dùng."});
      if(u.role==="admin"&&locked)return Promise.reject({code:"invalid-argument",message:"Không khóa tài khoản quản trị."});
      u.locked=!!locked;persist("users");notify("users");return Promise.resolve()},
    deleteUser(id){if(!isAdmin())return Promise.reject(denied());const u=DB.users[id];if(!u)return Promise.resolve();if(u.role==="admin")return Promise.reject({code:"invalid-argument",message:"Không xóa tài khoản quản trị."});
      delete DB.users[id];Object.values(DB.classes).forEach(c=>{["studentIds","teacherIds"].forEach(k=>{if(c[k])c[k]=c[k].filter(x=>x!==id)})});
      persist("users");persist("classes");notify("users");notify("classes");return Promise.resolve()},
    listUsers(){const me=curUser();if(!me)return Promise.reject(denied());
      return Promise.resolve(Object.keys(DB.users).filter(id=>canRead("users",id,DB.users[id])).map(id=>userView(DB.users[id])))},
    importCSV(text){if(!isAdmin())return Promise.reject(denied());
      const lines=String(text||"").split(/\r?\n/).map(l=>l.trim()).filter(Boolean);const created=[],errors=[];
      lines.forEach((line,i)=>{const cells=line.split(/[,;\t]/).map(x=>x.trim().replace(/^"|"$/g,""));
        if(i===0&&/^(code|ma|mã)/i.test(cells[0]))return;
        const [code,name,role,password,cls,birthYear,mode]=cells;
        const o={code,name,role:(role||"student").toLowerCase(),password,classIds:cls?cls.split(/[|\s]+/).filter(Boolean):[],birthYear,mode:(mode||"").toLowerCase()};
        const e=validUser(o,true);const badCls=o.classIds.filter(c=>!DB.classes[c]);if(badCls.length)e.push("Lớp không tồn tại: "+badCls.join(", ")+".");
        if(e.length){errors.push({line:i+1,text:line,msg:e.join(" ")});return}
        const u=mkUser(o);DB.users[u.id]=u;linkClasses(u);created.push(userView(u))});
      persist("users");notify("users");return Promise.resolve({created,errors})},
    /* tiện ích demo */
    resetAll(){try{Object.keys(localStorage).filter(k=>k===KEY||k.startsWith(KEY+".")||k===KEY_SESS).forEach(k=>localStorage.removeItem(k))}catch(e){}CUR=null;COLS.forEach(c=>DB[c]={});META={v:0};seed();renotifyAll()}
  };
  load();
  return {kind:"local",auth,db,admin,_normCode:normCode};
})();
