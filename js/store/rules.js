/* StoreRules — luật quyền + chấm bài + lưu trữ năm học DÙNG CHUNG cho:
     - trình duyệt (LocalStore js/store/local.js, CloudStore js/store/cloud.js) — nạp bằng <script> thường;
     - máy chủ Cloudflare Pages Functions (functions/api/[[path]].js) — nạp bằng `import "../../js/store/rules.js"` (chỉ để chạy, không export).
   Vì vậy file này KHÔNG dùng cú pháp module (import/export), KHÔNG đụng tới window/document/localStorage, chỉ gán globalThis.StoreRules.
   Luật lấy nguyên từ LocalStore v8 (bảng quyền ở docs/KIEN-TRUC.md mục v6/v7c/v8/v9).

   makeRules(src): src = {
     users: () => {id: userDoc}          // toàn bộ người dùng (doc thô, có thể chứa pw/password)
     classes: () => {id: classDoc}
     get: (col, id) => doc|undefined     // đọc 1 doc bất kỳ (dùng cho gradebook meta, quizzes)
     quizSubs: (qid, uid?) => [sub]      // bài nộp kind "quiz" của đề (uid: chỉ của học sinh đó)
     now: () => ms
   } */
(function(G){
  "use strict";
  const COLS=["users","classes","progress","lessons","subjects","resources","assignments","settings","askLog","submissions","grades",
    "gradebook","attendance","sessions","comments","notices","noticeReads","plan",
    "admissions","timetable","fees","reports","opslog",
    "quizzes","quizKeys","archives"]; /* v9: archives/<năm> = điểm tổng kết năm học đã dọn (chỉ admin/HT đọc) */
  const ROLES=["admin","principal","teacher","student","parent"];
  const clone=o=>o==null?o:JSON.parse(JSON.stringify(o));
  const normCode=t=>String(t==null?"":t).normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/đ/gi,"d").toLowerCase().replace(/\s+/g,"");

  function makeRules(src){
    const U=()=>src.users()||{}, CL=()=>src.classes()||{}, now=()=>src.now?src.now():Date.now();
    /* ---------- lớp & quan hệ ---------- */
    const classIdsOf=u=>{if(!u)return [];const s=new Set(u.classIds||[]);
      Object.entries(CL()).forEach(([cid,c])=>{if(!c)return;if((c.studentIds||[]).includes(u.id)||(c.teacherIds||[]).includes(u.id))s.add(cid)});return [...s]};
    const childIdsOf=u=>u&&u.role==="parent"?(u.childIds||[]):[];
    const childClassIds=u=>{const s=new Set();childIdsOf(u).forEach(id=>classIdsOf(U()[id]).forEach(c=>s.add(c)));return [...s]};
    const sameClass=(a,b)=>{const A=classIdsOf(a);return classIdsOf(b).some(c=>A.includes(c))};
    function userView(u){if(!u)return null;const c=clone(u);delete c.password;delete c.pw;c.classIds=classIdsOf(u);if(c.role!=="parent")delete c.childIds;c.mode=c.mode||(c.role==="student"?"kid":"adult");return c}
    const teachesStudent=(me,uid)=>{const t=U()[uid];return !!t&&t.role==="student"&&sameClass(me,t)};
    function noticeFor(me,n){if(!me||!n)return false;if(me.role==="admin"||me.role==="principal"||n.by===me.id)return true;const sc=n.scope||{},r=me.role;
      if(sc.type==="users"){const u=sc.uids||[];return u.includes(me.id)||childIdsOf(me).some(k=>u.includes(k))}
      if((n.roles||[]).length&&!n.roles.includes(r))return false;
      if(sc.type==="all")return true;
      const mine=r==="parent"?childClassIds(me):classIdsOf(me);
      if(sc.type==="class")return mine.includes(sc.classId);
      if(sc.type==="grade")return mine.some(c=>CL()[c]&&+CL()[c].grade===+sc.grade);
      return false}
    const inClass=(uid,cid)=>classIdsOf(U()[uid]).includes(cid);
    const gbLocked=(cid,prog)=>{const m=src.get("gradebook",cid+"__"+prog);return !!(m&&m.locked)};
    function lessonVisible(me,d){if(!d||!d.owner)return true;if(!me)return false;const r=me.role;if(r==="admin"||r==="principal")return true;
      if(r==="teacher"&&d.owner===me.id)return true;if(d.status!=="published")return false;const cs=d.classIds||[];if(!cs.length)return true;
      const mine=r==="parent"?childClassIds(me):classIdsOf(me);return cs.some(c=>mine.includes(c))}
    function quizVisible(me,q){if(!me||!q)return false;const r=me.role;if(r==="admin"||r==="principal")return true;if(r==="teacher")return q.owner===me.id;
      if(q.status!=="published")return false;const mine=r==="parent"?childClassIds(me):classIdsOf(me);return (q.classIds||[]).some(c=>mine.includes(c))}
    const quizSubs=(qid,uid)=>src.quizSubs(qid,uid)||[];
    function keyVisible(me,qid){const q=src.get("quizzes",qid);if(!q||!me)return false;const r=me.role;if(r==="admin"||r==="principal")return true;if(r==="teacher")return q.owner===me.id;
      if(r!=="student"||!quizVisible(me,q))return false;const t=now();
      if(q.kind==="review")return !q.openAt||t>=q.openAt;
      if(q.showAnswers==="ngay")return quizSubs(qid,me.id).length>=Math.max(1,+q.maxAttempts||1)||(!!q.closeAt&&t>q.closeAt);
      if(q.showAnswers==="sau")return !!q.closeAt&&t>q.closeAt;return false}
    function canRead(me,col,id,doc){
      if(col==="lessons"&&doc&&doc.owner)return lessonVisible(me,doc);
      if(col==="quizzes")return quizVisible(me,doc);
      if(col==="quizKeys")return keyVisible(me,id);
      if(["lessons","subjects","resources","settings"].includes(col))return true;
      if(!me)return false; if(me.role==="admin"||me.role==="principal")return true;
      const r=me.role,users=U();
      if(col==="plan")return true;
      if(col==="noticeReads")return id===me.id;
      if(col==="notices")return noticeFor(me,doc);
      if(col==="sessions"){const cid=doc&&doc.classId;return !!cid&&(r==="parent"?childClassIds(me):classIdsOf(me)).includes(cid)}
      if(col==="gradebook"||col==="attendance"){const cid=doc&&doc.classId,u=doc&&doc.uid;if(!cid)return false;
        if(!u)return col==="gradebook"&&(r==="parent"?childClassIds(me):classIdsOf(me)).includes(cid);
        if(u===me.id)return true;if(r==="parent")return childIdsOf(me).includes(u);if(r==="teacher")return classIdsOf(me).includes(cid)&&teachesStudent(me,u);return false}
      if(col==="comments"){if(!doc)return false;if(doc.kind==="teacher")return doc.tid===me.id;const u=doc.uid;if(u===me.id)return true;
        if(r==="parent")return childIdsOf(me).includes(u);if(r==="teacher")return teachesStudent(me,u);return false}
      if(col==="progress"||col==="askLog"){if(id===me.id)return true;const t=users[id];if(!t)return false;
        if(r==="parent")return childIdsOf(me).includes(id);
        if(r==="teacher")return t.role==="student"&&sameClass(me,t);
        if(r==="student")return t.role==="student"&&sameClass(me,t);
        return false}
      if(col==="users"){if(id===me.id)return true;const t=users[id];if(!t)return false;
        if(r==="parent")return childIdsOf(me).includes(id);
        if(r==="teacher")return (t.role==="student"&&sameClass(me,t))||(t.role==="parent"&&(t.childIds||[]).some(c=>users[c]&&sameClass(me,users[c])));
        if(r==="student")return t.role==="student"&&sameClass(me,t);
        return false}
      if(col==="classes"){if(r==="parent")return childClassIds(me).includes(id);return classIdsOf(me).includes(id)}
      if(col==="assignments"){const cid=doc&&doc.classId;if(!cid)return false;if(r==="parent")return childClassIds(me).includes(cid);return classIdsOf(me).includes(cid)}
      if(col==="submissions"||col==="grades"){const u=doc&&doc.uid;if(!u)return false;if(u===me.id)return true;
        if(r==="parent")return childIdsOf(me).includes(u);if(r==="teacher")return teachesStudent(me,u);return false}
      if(col==="fees"){const u=doc&&doc.uid;if(!u)return false;if(r==="parent")return childIdsOf(me).includes(u);if(r==="student")return u===me.id&&me.mode==="adult";return false}
      if(col==="timetable"){const cid=doc&&doc.classId;if(!doc)return false;if(r==="teacher")return doc.teacherId===me.id||classIdsOf(me).includes(cid);
        if(r==="parent")return childClassIds(me).includes(cid);if(r==="student")return classIdsOf(me).includes(cid);return false}
      if(col==="reports"){if(!doc)return false;const u=doc.uid;if(r==="teacher")return classIdsOf(me).includes(doc.classId)&&teachesStudent(me,u);
        if(doc.status!=="approved")return false;if(r==="parent")return childIdsOf(me).includes(u);if(r==="student")return u===me.id;return false}
      return false; /* archives, admissions, opslog: chỉ admin + hiệu trưởng (đã trả true ở trên) */
    }
    const ownClasses=(me,d)=>{const cs=(d&&d.classIds)||[],mine=classIdsOf(me);return cs.length>0&&cs.every(c=>mine.includes(c))};
    function v8Write(me,col,id,doc,old,del){const r=me.role,staff=r==="admin"||r==="principal";if(del)doc=null;
      if(col==="lessons"){
        if((old&&old.seed)||(doc&&doc.seed)){if(r!=="admin"||!old||!doc)return false;const a=Object.assign({},old),b=Object.assign({},doc);["enabled","updatedAt"].forEach(k=>{delete a[k];delete b[k]});return JSON.stringify(a)===JSON.stringify(b)}
        if((old&&old.owner)||(doc&&doc.owner)){if(staff)return !doc||!!doc.owner;if(r!=="teacher")return false;
          if(old&&old.owner!==me.id)return false;if(doc&&(doc.owner!==me.id||!ownClasses(me,doc)))return false;return true}
        return undefined}
      if(col==="quizzes"||col==="quizKeys"){
        if(quizSubs(id).length){if(!doc||!old||col==="quizKeys")return false;
          if(JSON.stringify(doc.questions||[])!==JSON.stringify(old.questions||[])||doc.kind!==old.kind||doc.owner!==old.owner)return false}
        if(staff)return !doc||!!doc.owner;if(r!=="teacher")return false;
        if(old&&old.owner!==me.id)return false;if(doc&&(doc.owner!==me.id||!ownClasses(me,doc)))return false;return true}
      if(col==="submissions"&&(String(id).startsWith("quiz__")||(doc&&doc.kind==="quiz")||(old&&old.kind==="quiz")))return false;
      if(col==="archives")return r==="admin";
      return undefined}
    function canWrite(me,col,id,doc,old,del){
      if(!me)return false; {const v=v8Write(me,col,id,doc,old,del);if(v!==undefined)return v} if(me.role==="admin")return true; const r=me.role;
      if(col==="noticeReads")return id===me.id;
      if(r==="principal"){if(col==="plan"||col==="notices")return true;
        if(["admissions","fees","timetable","reports","opslog"].includes(col))return true;if(col==="settings")return id==="exams";
        if(col==="comments")return (doc||old||{}).kind==="teacher"&&(!old||old.kind==="teacher");return false}
      if(col==="plan")return false;
      if(col==="notices"){if(r!=="teacher")return false;if(old&&old.by!==me.id)return false;if(!doc)return true;if(doc.by!==me.id)return false;const sc=doc.scope||{},mine=classIdsOf(me);
        if(sc.type==="class")return mine.includes(sc.classId);if(sc.type==="users")return (sc.uids||[]).length>0&&sc.uids.every(u=>teachesStudent(me,u));return false}
      if(col==="sessions"){if(r!=="teacher")return false;const mine=classIdsOf(me);return [doc&&doc.classId,old&&old.classId].filter(Boolean).every(c=>mine.includes(c))&&!!((doc&&doc.classId)||(old&&old.classId))}
      if(col==="gradebook"||col==="attendance"){if(r!=="teacher")return false;const mine=classIdsOf(me),ds=[doc,old].filter(Boolean);if(!ds.length)return false;
        for(const d of ds){if(!mine.includes(d.classId))return false;if(d.uid&&!(teachesStudent(me,d.uid)&&inClass(d.uid,d.classId)))return false}
        if(col==="gradebook"){const d=ds[0];if(gbLocked(d.classId,d.prog))return false;
          if(!d.uid&&String(id)!==d.classId+"__"+d.prog)return false; if(d.uid&&String(id)!==d.classId+"__"+d.prog+"__"+d.uid)return false}
        return true}
      if(col==="comments"){if(r!=="teacher")return false;const ds=[doc,old].filter(Boolean);return ds.length>0&&ds.every(d=>d.kind!=="teacher"&&teachesStudent(me,d.uid))&&(!doc||doc.by===me.id)}
      if(col==="progress"||col==="askLog"){if(id===me.id)return true;if(r==="parent")return childIdsOf(me).includes(id);return false}
      if(col==="classes"){return r==="teacher"&&classIdsOf(me).includes(id)}
      if(col==="submissions"){const u=doc&&doc.uid,ou=old&&old.uid;return r==="student"&&u===me.id&&(!ou||ou===me.id)&&String(id).includes("__"+me.id+"__")}
      if(col==="grades"){const u=doc&&doc.uid,ou=old&&old.uid;return r==="teacher"&&!!u&&teachesStudent(me,u)&&(!ou||ou===u)}
      if(col==="settings"){return r==="teacher"&&id==="exams"}
      if(col==="reports"){if(r!=="teacher")return false;const ds=[doc,old].filter(Boolean);if(!ds.length)return false;
        for(const d of ds){if(d.status==="approved"||!classIdsOf(me).includes(d.classId)||!(teachesStudent(me,d.uid)&&inClass(d.uid,d.classId)))return false}
        return !doc||String(id)===doc.classId+"__"+doc.term+"__"+doc.uid}
      if(col==="assignments"){if(r!=="teacher")return false;const mine=classIdsOf(me);const cid=doc&&doc.classId,ocid=old&&old.classId;
        if(ocid&&!mine.includes(ocid))return false; if(cid&&!mine.includes(cid))return false; return !!(cid||ocid)}
      return false; /* users, lessons, subjects, resources, settings: chỉ admin */
    }
    /* dữ liệu trả về cho người đọc: bỏ mật khẩu; HS/PH không thấy câu hỏi đề trước giờ mở */
    function stripDoc(me,col,d){if(!d)return d;
      if(col==="users"){delete d.password;delete d.pw;d.classIds=classIdsOf(d)}
      if(col==="quizzes"&&me&&(me.role==="student"||me.role==="parent")&&d.openAt&&now()<d.openAt){d.qCount=(d.questions||[]).length;d.questions=[]}
      return d}
    /* quản trị người dùng (dùng chung LocalStore + máy chủ) */
    function validUser(o,isNew){const e=[];
      const code=normCode(o.code);if(!/^[a-z0-9_.-]{2,30}$/.test(code))e.push("Mã đăng nhập chỉ gồm chữ không dấu, số, dấu chấm/gạch (2–30 ký tự).");
      if(isNew&&Object.values(U()).some(u=>u&&normCode(u.code||u.id)===code))e.push("Mã đăng nhập “"+code+"” đã có.");
      if(!o.name||String(o.name).trim().length<1)e.push("Thiếu tên.");
      if(!ROLES.includes(o.role))e.push("Vai trò phải là admin, principal, teacher, student hoặc parent.");
      if(isNew&&(!o.password||String(o.password).length<4))e.push("Mật khẩu cần ít nhất 4 ký tự.");
      if(o.birthYear!=null&&o.birthYear!==""&&!(Number.isInteger(+o.birthYear)&&+o.birthYear>1900&&+o.birthYear<2100))e.push("Năm sinh không hợp lệ.");
      return e}
    const principalPatchOK=(me,u,patch)=>!!me&&me.role==="principal"&&!!u&&["student","parent"].includes(u.role)&&Object.keys(patch||{}).every(k=>k==="classIds"||k==="childIds");
    /* nộp đề: kiểm điều kiện + chấm → {err} | {id, doc} */
    function quizSubmit(me,qid,o,q,K){o=o||{};
      if(!me)return {err:{code:"permission-denied",message:"Chưa đăng nhập."}};if(me.role!=="student")return {err:{code:"permission-denied",message:"Chỉ học sinh nộp bài."}};
      if(!q||!K||!quizVisible(me,q))return {err:{code:"not-found",message:"Không tìm thấy bài."}};
      const t=now(),st=Math.min(t,Number(o.startedAt)||t),GR=120000;
      if(q.openAt&&st<q.openAt-GR)return {err:{code:"not-open",message:"Bài chưa mở."}};
      if(q.closeAt&&(st>q.closeAt||t>q.closeAt+GR+(q.kind==="test"?(+q.minutes||0)*60000:0)))return {err:{code:"closed",message:"Bài đã hết hạn."}};
      const prev=quizSubs(qid,me.id);if(q.kind==="test"&&prev.length>=Math.max(1,+q.maxAttempts||1))return {err:{code:"max-attempts",message:"Em đã dùng hết số lần làm bài."}};
      const G=qzGrade(q,K,o.answers||{}),n=prev.reduce((m,s)=>Math.max(m,+s.attempt||0),0)+1,id="quiz__"+me.id+"__"+qid+"__"+n;
      const late=q.kind==="test"&&+q.minutes>0&&t>st+(+q.minutes)*60000+GR;
      const doc=Object.assign({kind:"quiz",uid:me.id,classIds:classIdsOf(me),quizId:qid,quizTitle:q.title,quizKind:q.kind,subj:q.subj||"toan",grade:q.grade||null,owner:q.owner,
        attempt:n,startedAt:st,at:t,answers:clone(o.answers||{}),status:G.essayMax?"pending":"done"},G,late?{late:true}:{});
      return {id,doc}}
    const canManageQuiz=(me,q)=>!!me&&!!q&&(me.role==="admin"||me.role==="principal"||(me.role==="teacher"&&q.owner===me.id));
    return {classIdsOf,childIdsOf,childClassIds,sameClass,userView,teachesStudent,noticeFor,lessonVisible,quizVisible,keyVisible,
      canRead,canWrite,stripDoc,validUser,principalPatchOK,quizSubmit,canManageQuiz};
  }

  /* ---------- chấm đề (giống RPC quiz_submit) ---------- */
  const qzNum=t=>{t=String(t==null?"":t).trim().replace(/\s+/g,"").replace(/−/g,"-");if(!t)return null;let m=t.match(/^(-?\d+(?:[.,]\d+)?)\/(-?\d+(?:[.,]\d+)?)$/);
    if(m){const a=+m[1].replace(",","."),b=+m[2].replace(",",".");return b?a/b:null}if(/^-?\d+(?:[.,]\d+)?$/.test(t))return +t.replace(",",".");return null};
  const qzNumOK=(inp,answers,tol)=>{const x=qzNum(inp);if(x==null)return false;const e=Math.max(+tol||0,1e-9);return (answers||[]).some(a=>{const y=qzNum(a);return y!=null&&Math.abs(x-y)<=e+1e-12})};
  const TF_PTS=[0,0.1,0.25,0.5,1];
  function qzGrade(q,K,ans){let auto=0,autoMax=0,essayMax=0;const perQ=[],essay=[];
    (q.questions||[]).forEach((x,i)=>{const k=(K.answers||[])[i]||{},p=Math.max(0,+x.points||0),a=ans?ans[i]:undefined;let pts=0;
      if(x.type==="essay"){essayMax+=p;essay.push({idx:i,qid:x.id,max:p,text:String(a==null?"":a).slice(0,4000),problem:String(x.text||"").slice(0,800)});perQ.push({max:p,essay:true});return}
      if(x.type==="mcq")pts=a!=null&&+a===k.a?p:0;
      else if(x.type==="tf"){const n=(k.items||[]).filter((it,j)=>a&&a[j]===it.a).length;pts=TF_PTS[n]*p}
      else if(x.type==="short")pts=qzNumOK(a,k.answers,k.tol)?p:0;
      autoMax+=p;auto+=pts;perQ.push({pts:Math.round(pts*100)/100,max:p,ok:pts>=p-1e-9&&p>0})});
    const r2=x=>Math.round(x*100)/100,max=autoMax+essayMax;
    return {auto:r2(auto),autoMax:r2(autoMax),essayMax:r2(essayMax),max:r2(max),perQ,essay,score10:essayMax?null:(max?r2(auto/max*10):0)}}
  const QZ_PUB=["id","type","text","opts","items","unit","points","lv","ch","src","fig"],QZ_KEY=["a","answers","tol","why","solution","checklist"];
  function splitQuiz(full){const pub=clone(full),key={quizId:full.id,owner:full.owner,classIds:clone(full.classIds||[]),answers:[]};
    pub.questions=(full.questions||[]).map(q=>{const o={},k={};QZ_PUB.forEach(f=>{if(q[f]!=null)o[f]=clone(q[f])});QZ_KEY.forEach(f=>{if(q[f]!=null)k[f]=clone(q[f])});
      if(q.type==="tf"){o.items=(q.items||[]).map(it=>({s:it.s}));k.items=(q.items||[]).map(it=>({a:!!it.a,why:it.why||""}))}return {o,k}}).map(x=>{key.answers.push(x.k);return x.o});
    return {pub,key}}
  function mkUser(o){const code=normCode(o.code);const u={id:code,code,name:String(o.name).trim(),role:o.role,password:String(o.password),createdAt:Date.now()};
    if(o.classIds&&o.classIds.length)u.classIds=o.classIds.map(String);
    if(o.role==="parent")u.childIds=(o.childIds||[]).map(String);
    if(o.birthYear!=null&&o.birthYear!=="")u.birthYear=+o.birthYear;
    u.mode=o.mode==="adult"?"adult":"kid";
    if(o.mathGrade)u.mathGrade=+o.mathGrade; if(o.program)u.program=o.program;
    return u}
  const USER_PATCH=["name","role","classIds","childIds","birthYear","mode","mathGrade","program","locked","history","status","graduatedYear"];
  function parseCSVLine(line,i){const cells=line.split(/[,;\t]/).map(x=>x.trim().replace(/^"|"$/g,""));
    if(i===0&&/^(code|ma|mã)/i.test(cells[0]))return null;
    const [code,name,role,password,cls,birthYear,mode]=cells;
    return {code,name,role:(role||"student").toLowerCase(),password,classIds:cls?cls.split(/[|\s]+/).filter(Boolean):[],birthYear,mode:(mode||"").toLowerCase()}}

  /* ---------- v9: lưu gọn tiến độ ----------
     Giữ theo từng phần bài: done (thời điểm xong), quiz{best,total,n}, mastery{best,level,at,pAt,last,wrong} — wrong = chỉ số câu sai lần gần nhất
     ("s<bước>.<câu>" | "s<bước>", tối đa 6); văn bản câu sai cũ (trước v9) cắt còn 60 ký tự.
     log (sự kiện cộng sao): giữ nguyên 45 ngày gần nhất; cũ hơn gộp thành 1 mục/loại {t: lần cuối, s: tổng sao, k, n: số lần} (tổng sao, huy hiệu "wc" không đổi).
     tests[*].attempts[*].items: chỉ giữ câu sai {id, ok:false} (lưới giáo viên chỉ dùng câu sai); câu đúng gom thành số nOk. */
  const KEEP_LOG_MS=45*864e5;
  function compactProgress(p,nowMs){if(!p||typeof p!=="object")return p;const t=nowMs||Date.now();let changed=false;
    if(Array.isArray(p.log)&&p.log.length){const cut=t-KEEP_LOG_MS,old=p.log.filter(e=>e&&e.t<cut&&!e.agg),keep=p.log.filter(e=>e&&(e.t>=cut||e.agg));
      if(old.length){const by={};keep.filter(e=>e.agg).forEach(e=>{by[e.k]=e});
        old.forEach(e=>{const a=by[e.k]||(by[e.k]={t:0,s:0,k:e.k,n:0,agg:1});a.t=Math.max(a.t,e.t);a.s+=+e.s||0;a.n+=1});
        p.log=Object.values(by).concat(keep.filter(e=>!e.agg)).sort((a,b)=>a.t-b.t);changed=true}}
    if(p.mastery&&typeof p.mastery==="object")Object.values(p.mastery).forEach(m=>{if(!m||!Array.isArray(m.wrong))return;
      const w=m.wrong.slice(0,6).map(x=>/^s\d+(\.\d+)?$/.test(String(x))?String(x):String(x).slice(0,60));
      if(JSON.stringify(w)!==JSON.stringify(m.wrong)){m.wrong=w;changed=true}});
    if(p.tests&&typeof p.tests==="object")Object.values(p.tests).forEach(o=>{(o&&o.attempts||[]).forEach(a=>{if(!a||!Array.isArray(a.items))return;
      if(a.items.some(x=>x&&x.ok)){a.nOk=(a.nOk||0)+a.items.filter(x=>x&&x.ok).length;a.items=a.items.filter(x=>x&&!x.ok).map(x=>({id:x.id,ok:false}));changed=true}})});
    return changed?p:p}

  /* ---------- v9: lưu trữ cuối năm học ----------
     buildArchive(docs, opt): docs = [{c,i,d,u}] (collection, id, data, updated_at); opt = {before: ms, year: "2025–2026"}
     → {file, deletes:[{c,i}], puts:[{c,i,d}]}
     - file: toàn bộ doc của các collection CHI TIẾT có updated_at < before (đủ để khôi phục), + bản sao progress/users/classes/gradebook/reports (để đọc lại);
     - deletes: doc chi tiết đó (bài nộp, điểm chấm, điểm danh, buổi học, nhận xét, thông báo + đã đọc, hỏi đáp, học phí, tuyển sinh);
     - puts: archives/<năm> (điểm tổng kết theo học sinh) + progress đã bỏ câu sai/nhật ký trước mốc. Giữ: users (lịch sử lớp), classes, gradebook, reports. */
  const DETAIL_COLS=["submissions","grades","attendance","sessions","comments","notices","noticeReads","askLog","fees","admissions"];
  const KEEP_COPY=["users","classes","progress","gradebook","reports","quizzes"];
  function buildArchive(docs,opt){opt=opt||{};const before=+opt.before||Date.now(),year=String(opt.year||"").slice(0,20)||new Date(before).getFullYear()-1+"–"+new Date(before).getFullYear();
    const file={format:"trung-tam-archive",v:1,year,before,exportedAt:Date.now(),collections:{}},deletes=[],puts=[];
    const add=(c,i,d,u)=>{(file.collections[c]=file.collections[c]||{})[i]={d,u}};
    const sum={};const S=uid=>sum[uid]||(sum[uid]={att:{p:0,e:0,u:0,l:0},quiz:{n:0,sum10:0},exam:{n:0},gb:{},done:0});
    docs.forEach(x=>{if(!x||x.d==null)return;const old=(+x.u||0)<before;
      if(DETAIL_COLS.includes(x.c)&&old){add(x.c,x.i,x.d,x.u);deletes.push({c:x.c,i:x.i});const d=x.d;
        if(x.c==="attendance"&&d.uid){const a=S(d.uid).att;if(a[d.s]!=null)a[d.s]++}
        if(x.c==="submissions"&&d.uid){if(d.kind==="quiz"){const q=S(d.uid).quiz;q.n++;if(d.score10!=null)q.sum10+=+d.score10||0}else if(d.kind==="exam")S(d.uid).exam.n++}}
      else if(KEEP_COPY.includes(x.c))add(x.c,x.i,x.d,x.u);
      if(x.c==="gradebook"&&x.d.uid&&x.d.s){S(x.d.uid).gb[x.d.prog||"?"]=x.d.s}
      if(x.c==="progress"){S(x.i).done=Object.keys(x.d.done||{}).length;
        const p=clone(x.d);let ch=false;if(p.mastery)Object.values(p.mastery).forEach(m=>{if(m&&m.at<before&&m.wrong&&m.wrong.length){m.wrong=[];ch=true}});
        if(Array.isArray(p.log)){const n=p.log.length;compactProgress(p,before+KEEP_LOG_MS);if(p.log.length!==n)ch=true}
        if(ch)puts.push({c:"progress",i:x.i,d:p})}});
    Object.values(sum).forEach(s=>{s.quiz.avg10=s.quiz.n?Math.round(s.quiz.sum10/s.quiz.n*100)/100:null;delete s.quiz.sum10});
    const aid=year.replace(/[^\w–-]+/g,"_");
    puts.push({c:"archives",i:aid,d:{year,before,at:Date.now(),students:sum,counts:Object.fromEntries(Object.entries(file.collections).map(([c,o])=>[c,Object.keys(o).length]))}});
    return {file,deletes,puts}}
  /* file lưu trữ → danh sách doc để khôi phục (chỉ collection chi tiết; không ghi đè doc đang có) */
  function archiveDocs(file){if(!file||file.format!=="trung-tam-archive"||!file.collections)throw {code:"invalid-argument",message:"File không phải file lưu trữ năm học."};
    const out=[];DETAIL_COLS.forEach(c=>{Object.entries(file.collections[c]||{}).forEach(([i,v])=>{if(v&&v.d)out.push({c,i,d:v.d})})});return out}

  G.StoreRules={COLS,ROLES,DETAIL_COLS,normCode,clone,makeRules,qzGrade,qzNum,qzNumOK,splitQuiz,mkUser,USER_PATCH,parseCSVLine,compactProgress,buildArchive,archiveDocs};
})(typeof globalThis!=="undefined"?globalThis:this);
