/* ===================== v3: CHƯƠNG TRÌNH · CÂY SGK · MỨC THÀNH THẠO · TRANG CHỦ HỌC SINH · KHÓA KỸ NĂNG ===================== */
/* Khung = window.CURRICULUM (data/curriculum.js, chỉ đọc). Cây Toán/Tin = CURRICULUM (mọi bài, kể cả bài chưa có phần → "Đang soạn")
   + lesson ghép theo (subj, grade, books.kntt.ch, books.kntt.lessons[0] + optional), sắp theo ord.
   Bài "Luyện tập nâng cao" (lessonTitle) gắn theo ch, hiện cuối chương. tin.reuse đưa bài kỹ năng có sẵn vào cây (mở bài gốc). */
const V3_VIEWS={}; /* trang v3 (đăng ký ở js/63-assess.js) */
const CUR=window.CURRICULUM||{toan:{grades:{}},tin:{grades:{},reuse:{}},tracks:[],examFormat:{}};
const PROGS={
  toan:{id:"toan",subj:"math",name:"Toán",chWord:"Chương",color:"var(--math)",soft:"var(--mathSoft)",icon:"math"},
  tin:{id:"tin",subj:"tin",name:"Tin học",chWord:"Chủ đề",color:"var(--pc)",soft:"var(--pcSoft)",icon:"pc"}};
const ROMAN=["","I","II","III","IV","V","VI","VII","VIII","IX","X","XI","XII"];
const NC_TITLE="Luyện tập nâng cao";
const OPT_NAMES={a:"Tự chọn A: Soạn thảo & trình chiếu nâng cao",b:"Tự chọn B: Chỉnh sửa ảnh"};
const stripTags=s=>String(s==null?"":s).replace(/<[^>]*>/g,"").replace(/&amp;/g,"&").replace(/&lt;/g,"<").replace(/&gt;/g,">").replace(/&quot;/g,'"').trim();
const fmtPt=x=>{const r=Math.round(x*100)/100;return String(r).replace(".",",")};
function chLabel(prog,ch){if(prog==="toan"&&ch===PRACTICAL_CH)return "Toán thực tế";return prog==="toan"?"Chương "+(ROMAN[ch]||ch):"Chủ đề "+ch}
/* v5: Tin SGK ẩn/hiện bằng CFG.SHOW_TIN_SGK (false = chỉ còn "Tin kỹ năng"); Toán thực tế = nhóm ch 11 của lớp 9 HKII */
const PRACTICAL_CH=11;
function tinOn(){return !(window.CFG&&CFG.SHOW_TIN_SGK===false)}
function uiProgs(){return tinOn()?["toan","tin"]:["toan"]}
const TRACKS_NAME=()=>tinOn()?"Khóa kỹ năng":"Tin kỹ năng";
/* phần đặc biệt (v5): bộ luyện theo dạng (…-dang-k) và đề ôn tập chương (…-c{ch}-de-on-tap-k / kind "de-on-tap" / có trường de) */
const isDangSet=L=>!!L&&(L.kind==="dang"||/-dang-\d+$/.test(L.id||""));
const isDeot=L=>!!L&&(L.kind==="de-on-tap"||!!L.de||/-c\d+-de(-on-tap)?-\d+$/.test(L.id||"")||!!(L.books&&L.books.kntt&&/^Đề ôn tập chương/i.test(stripTags(L.books.kntt.lessonTitle))));
function chShort(prog,c){const ch=c&&c.ch!=null?c.ch:c;if(prog==="toan"&&ch===PRACTICAL_CH)return "TT";return prog==="toan"?"C."+(ROMAN[ch]||ch):"CĐ "+ch}
function progGrades(prog){return Object.keys((CUR[prog]&&CUR[prog].grades)||{}).map(Number).sort((a,b)=>a-b)}
/* lớp của học sinh: khối của lớp (class.grade) → mathGrade của tài khoản → theo tuổi */
function kidGrade(k){if(!k)return 6;const u=USERS[k.id]||{};
  const cs=Object.values(CLASSES).filter(c=>(k.classIds||[]).includes(c.id)||(c.studentIds||[]).includes(k.id));
  const gmax=Math.max(8,...progGrades("toan"));
  const cg=cs.map(c=>+c.grade).find(g=>g>=6&&g<=gmax);let g=cg||+u.mathGrade||+k.mathGrade||mathDefaultGrade(k.age);
  return Math.max(6,Math.min(gmax,g||6))}
function progGrade(prog,k){S.tg=S.tg||{};const gs=progGrades(prog);let g=S.tg[prog]||kidGrade(k);if(gs.length&&!gs.includes(g))g=gs[0];return g}
const isNC=L=>!!(L&&L.books&&L.books.kntt&&stripTags(L.books.kntt.lessonTitle).toLowerCase()===NC_TITLE.toLowerCase());

/* ---------- cây ---------- */
/* v5: bài trong khung có key (duy nhất trong lớp), label ("Bài 3" | "Chủ đề 5"), nos (mọi bài SGK của chủ đề gộp), sgk ("SGK: Bài 6–8"), dangs.
   Ghép phần: place[id] → key; HĐTN (lessonTitle "HĐTN…") → bài kind hdtn; (ch, lessons[0] + optional) → bài (trùng số SGK: idMatch theo id);
   bài dời học kỳ (movedFrom) nhận cả phần ghi chương cũ. Bộ luyện theo dạng → b.dsets; đề ôn tập chương → c.deot; Toán thực tế = chương ch 11. */
let TREE_CACHE={key:"",map:{}};
function treeStamp(){return LESSONS.length+":"+(EXT.ldocs?Object.keys(EXT.ldocs).length:0)+":"+(LESSONS[LESSONS.length-1]||{}).id}
function mkBai(b){const no=b.no,key=b.key!=null?String(b.key):String(no);
  return {no,key,nos:Array.isArray(b.nos)?b.nos:(Number.isInteger(no)?[no]:[]),label:b.label||("Bài "+key),title:b.title||"",sgk:b.sgk||"",dangs:Array.isArray(b.dangs)?b.dangs:[],
    kind:b.kind||"",idMatch:b.idMatch?(()=>{try{return new RegExp(b.idMatch)}catch(e){return null}})():null,matchTitle:b.matchTitle||"",movedFrom:b.movedFrom||null,optional:b.optional||null,parts:[],dsets:[]}}
function treeOf(prog,grade){
  const st=treeStamp();if(TREE_CACHE.key!==st)TREE_CACHE={key:st,map:{}};const ck=prog+grade;if(TREE_CACHE.map[ck])return TREE_CACHE.map[ck];
  const G=((CUR[prog]&&CUR[prog].grades)||{})[grade];if(!G)return null;const subj=PROGS[prog].subj,place=G.place||{};
  const terms=G.terms.map(t=>{const chapters=t.chapters.map(c=>({ch:c.ch,code:c.code,title:c.title,label:c.label||chLabel(prog,c.ch),sgkTitle:c.sgkTitle||"",reviews:c.reviews||[],
      continued:!!c.continued,term:t.term,bais:c.lessons.map(mkBai),nc:[],extra:[],deot:[]}));
    if(t.practical){const P=t.practical;chapters.push({ch:P.ch||PRACTICAL_CH,title:P.title||"Toán thực tế",label:"Toán thực tế",practical:true,reviews:[],term:t.term,
      bais:(P.topics||[]).map(x=>mkBai({no:x.no,key:x.key||("tt"+x.no),nos:[],label:x.label,title:x.title,dangs:x.dangs})),nc:[],extra:[],deot:[]})}
    return {term:t.term,title:t.title||("Học kỳ "+ROMAN[t.term]),order:t.order||"",activities:t.activities||[],chapters}});
  const idx={},chIdx={},byKey={},hd={};const put=(k,b)=>{(idx[k]=idx[k]||[]).push(b)};
  terms.forEach(t=>t.chapters.forEach(c=>{(chIdx[c.ch]=chIdx[c.ch]||[]).push(c);c.bais.forEach(b=>{byKey[b.key]=b;put(c.ch+"|"+b.key,b);
    b.nos.forEach(n=>{if(String(n)!==b.key)put(c.ch+"|"+n,b)});if(b.movedFrom&&b.movedFrom.ch)put(b.movedFrom.ch+"|"+b.no,b);if(c.practical)put(c.ch+"|"+b.no,b);if(b.kind==="hdtn")hd[c.ch]=b})}));
  const pick=(arr,L)=>arr&&(arr.find(x=>x.idMatch&&x.idMatch.test(L.id))||arr.find(x=>!x.idMatch)||arr[0]);
  LESSONS.filter(l=>l.subj===subj&&l.grade===grade&&l.books&&l.books.kntt&&!l.preview).forEach(L=>{const m=L.books.kntt,cs=chIdx[m.ch],it={L,ord:m.ord};
    if(isDeot(L)){if(cs)cs[cs.length-1].deot.push(it);return}
    if(isNC(L)){if(cs)cs[cs.length-1].nc.push(it);return}
    const tgt=b=>(isDangSet(L)?b.dsets:b.parts).push(it);
    if(place[L.id]&&byKey[place[L.id]]){tgt(byKey[place[L.id]]);return}
    if(/^HĐTN/i.test(stripTags(m.lessonTitle))&&hd[m.ch]){tgt(hd[m.ch]);return}
    const n0=(m.lessons||[])[0],opt=m.optional||L.optional||"";
    const b=pick(idx[m.ch+"|"+String(n0)+opt],L)||pick(idx[m.ch+"|"+String(n0)],L);
    if(b)tgt(b);else if(cs)cs[0].extra.push(it)});
  if(prog==="tin")Object.entries((CUR.tin&&CUR.tin.reuse)||{}).forEach(([id,arr])=>{const L=lesById(id);if(!L)return;
    (arr||[]).forEach(r=>{if(+r.grade!==grade)return;const b=pick(idx[r.ch+"|"+String(r.no)],L);if(b&&!b.parts.some(p=>p.L.id===id))b.parts.push({L,ord:r.ord,reuse:true})})});
  const srt=(a,b)=>(a.ord-b.ord)||String(a.L.id).localeCompare(String(b.L.id));
  terms.forEach(t=>t.chapters.forEach(c=>{c.bais.forEach(b=>{b.parts.sort(srt);b.dsets.sort(srt)});c.nc.sort(srt);c.extra.sort(srt);c.deot.sort(srt)}));
  const T={prog,grade,terms,exams:G.exams||[]};TREE_CACHE.map[ck]=T;return T}
function treeChapters(T){const out=[];if(T)T.terms.forEach(t=>t.chapters.forEach(c=>out.push(c)));return out}
const baiItems=b=>b.parts.concat(b.dsets);
/* các phần (lesson) của một chương (gộp các học kỳ nếu chương kéo dài sang kỳ sau) — không gồm đề ôn tập chương */
function chParts(T,ch){const out=[];treeChapters(T).filter(c=>c.ch===ch).forEach(c=>{c.bais.forEach(b=>baiItems(b).forEach(p=>out.push(p)));c.extra.forEach(p=>out.push(p));c.nc.forEach(p=>out.push(p))});return out}
function treeSeq(prog,grade){const T=treeOf(prog,grade),out=[],seen=new Set();
  treeChapters(T).forEach(c=>{const add=p=>{if(!seen.has(p.L.id)){seen.add(p.L.id);out.push(p.L)}};c.bais.forEach(b=>baiItems(b).forEach(add));c.extra.forEach(add);c.nc.forEach(add)});return out}
function progOfLesson(L){return L&&L.subj==="math"?"toan":L&&L.subj==="tin"?"tin":null}
function treeNext(k,prog,grade){const g=grade||progGrade(prog,k);return treeSeq(prog,g).find(l=>!isDone(k.id,l.id))||null}
function treeSeqNext(L,k){const prog=progOfLesson(L)||(S.lesFrom==="tin"?"tin":null);if(!prog)return null;const g=L.grade||progGrade(prog,k);
  const seq=treeSeq(prog,g),i=seq.findIndex(x=>x.id===L.id);if(i<0)return null;return seq.slice(i+1).find(x=>!isDone(k.id,x.id))||seq[i+1]||null}
/* vị trí phần trong bài: "Bài 3 · tên bài · phần 2/4" (Toán theo trường: "Chủ đề 5 · …") */
function lesPlace(L,prog,grade){prog=prog||progOfLesson(L);if(!L||!prog)return null;grade=grade||(progOfLesson(L)?L.grade:progGrade(prog,curKid()));const T=treeOf(prog,grade);if(!T)return null;
  for(const c of treeChapters(T)){if(isNC(L)&&c.nc.some(p=>p.L.id===L.id))return {c,nc:true,i:c.nc.findIndex(p=>p.L.id===L.id),n:c.nc.length};
    if(isDeot(L)&&c.deot.some(p=>p.L.id===L.id))return {c,deot:true,i:c.deot.findIndex(p=>p.L.id===L.id),n:c.deot.length};
    for(const b of c.bais){let i=b.parts.findIndex(p=>p.L.id===L.id);if(i>=0)return {c,b,i,n:b.parts.length};
      i=b.dsets.findIndex(p=>p.L.id===L.id);if(i>=0)return {c,b,i,n:b.dsets.length,dset:true}}}return null}
function bookSubHTML(L){const prog=progOfLesson(L)||(S.lesFrom==="tin"?"tin":null),P=prog&&lesPlace(L,prog);if(!P)return L.subj==="math"?mathSubHTML(L):"";
  const head=P.nc?chLabel(prog,P.c.ch)+" · "+NC_TITLE:P.deot?chLabel(prog,P.c.ch)+" · Đề ôn tập chương":esc(P.b.label)+" · "+esc(P.b.title)+(P.dset?" · Luyện theo dạng":"");
  return `<p class="msub">${head}${P.n>1?" · phần "+(P.i+1)+"/"+P.n:""}</p>`}

/* ---------- mức thành thạo (SPEC §3) ---------- */
const MLV=[{id:"none",name:"Chưa học"},{id:"tried",name:"Đã thử"},{id:"familiar",name:"Quen"},{id:"proficient",name:"Thành thạo"},{id:"mastered",name:"Vững"}];
const MLV_I={none:0,tried:1,familiar:2,proficient:3,mastered:4};
const MCFG=Object.assign({familiar:0.7,proficient:1},CUR.mastery||{});
function lvFromScore(x){return x>=MCFG.proficient-1e-9?"proficient":x>=MCFG.familiar-1e-9?"familiar":"tried"}
/* mức của 1 phần; bài đã xong trước v3 (chưa có mastery) suy từ điểm trắc nghiệm đã lưu */
function mLevel(kid,lid){const p=progOf(kid),m=(p.mastery||{})[lid];if(m&&m.level)return m.level;if(!(p.done||{})[lid])return "none";
  const q=(p.quiz||{})[lid];return q&&q.total?lvFromScore(q.best/q.total):"proficient"}
const mI=(kid,lid)=>MLV_I[mLevel(kid,lid)]||0;
const mName=lv=>(MLV.find(x=>x.id===lv)||MLV[0]).name;
function msq(kid,lid){const lv=mLevel(kid,lid);return `<span class="msq m-${lv}" title="${mName(lv)}" aria-label="Mức: ${mName(lv)}"></span>`}
function mAvg(kid,parts){if(!parts.length)return 0;return parts.reduce((a,p)=>a+mI(kid,(p.L||p).id),0)/(parts.length*4)}
function mLegend(){return `<div class="mleg" aria-label="Chú giải mức thành thạo">${MLV.map(x=>`<span><i class="msq m-${x.id}"></i>${x.name}</span>`).join("")}</div>`}
function mBar(v,label){return `<span class="mbar" title="${label||""}"><i style="width:${Math.round(v*100)}%"></i></span>`}
/* điểm phần = (câu quiz đúng ở lần tốt nhất + numeric đúng lần đầu + ý đúng/sai) / tổng */
function runScore(L,kid){let got=0,tot=0;const wrong=[],p=progOf(kid);
  L.steps.forEach((st,i)=>{const key=L.id+"-"+(i+1);
    if(st.mquiz){const n=st.mquiz.questions.length;tot+=n;const b=(S.mqBest||{})[key];
      if(b){got+=b.sc;wrong.push(...b.wrong.map(w=>{const qi=st.mquiz.questions.findIndex(x=>x.rq===w);return qi>=0?"s"+(i+1)+"."+qi:w}))}else{const qk=L.steps.findIndex(s=>s.mquiz)===i?L.id:L.id+"#s"+(i+1),q=(p.quiz||{})[qk];got+=q?Math.min(n,q.best):0}}
    else if(st.mnum){tot+=1;const Z=(S.mn||{})[key];if(Z&&Z.status==="ok"&&!Z.tries)got+=1;else wrong.push("s"+(i+1))}
    else if(st.mtf){tot+=1;const Z=(S.tf||{})[key];const b=Z?Math.max(Z.best||0,Z.n||0):0;got+=b/4;if(b<4)wrong.push("s"+(i+1))}}); /* v9: lưu chỉ số câu sai ("s<bước>.<câu>" | "s<bước>"), giáo viên xem qua wrongText() */
  if(!tot)return {score:S.quizWrong?MCFG.familiar:1,wrong:[]};
  return {score:got/tot,wrong:wrong.slice(0,6).map(x=>String(x).slice(0,60))}}
/* v9: chỉ số câu sai → nội dung câu (đọc từ bài trong bộ nhớ); dữ liệu cũ (văn bản) trả nguyên */
function wrongText(L,w){const m=String(w).match(/^s(\d+)(?:\.(\d+))?$/);if(!m||!L||!L.steps)return String(w);const st=L.steps[+m[1]-1];if(!st)return String(w);
  if(m[2]!=null&&st.mquiz){const q=st.mquiz.questions[+m[2]];return q?String(q.rq||q.q||""):String(w)}return String((st.mnum&&st.mnum.raw)||(st.mtf&&st.mtf.raw)||w)}
function masteryFinish(p,L,kid){if(!L||L.preview)return;const r=runScore(L,kid);p.mastery=p.mastery||{};const o=p.mastery[L.id]||{},now=Date.now();
  const best=Math.max(o.best||0,r.score);let level=lvFromScore(best);if(o.level==="mastered")level="mastered";
  p.mastery[L.id]={best:Math.round(best*1000)/1000,level,at:now,pAt:level==="proficient"||level==="mastered"?(o.pAt||now):null,last:Math.round(r.score*1000)/1000,wrong:r.wrong};
  return p.mastery[L.id]}
/* trả lời đúng câu của phần trong Luyện tập/Kiểm tra chương ở NGÀY KHÁC ngày đạt Thành thạo → Vững */
function masteryFromMixed(p,lids){const now=Date.now(),today=dayKey(now);let n=0;p.mastery=p.mastery||{};
  [...new Set(lids)].forEach(lid=>{const m=p.mastery[lid];if(m&&m.level==="proficient"&&m.pAt&&dayKey(m.pAt)!==today){m.level="mastered";m.at=now;n++}});return n}

/* ---------- nộp bài & chấm điểm (collections submissions / grades) ---------- */
const SUBS={}, GRADES={};
function subsSubscribe(){if(!window.STORE)return;const sd=STORE.db,on=(col,obj)=>{try{sd.collection(col).onSnapshot(snap=>{Object.keys(obj).forEach(k=>delete obj[k]);
  snap.docs.forEach(d=>{const v=d.data();if(v)obj[d.id]=Object.assign({id:d.id},v)});render()},e=>console.warn(col,e))}catch(e){console.warn(col,e)}};
  on("submissions",SUBS);on("grades",GRADES)}

/* ---------- thanh chương trình (thay công tắc Tin | Toán) ---------- */
function progNav(){const k=curKid();if(!k||isAdult(k)||(S.who&&S.who.preview))return "";
  const cur=S.view==="me"?"":["home","subject","games","gameplay","room","roomplay"].includes(S.view)?(S.prog==="skills"?"tracks":S.prog||"home"):["track","cert"].includes(S.view)?"tracks":(S.prog||"");
  const it=[["home","Trang chủ"],["toan","Toán"]].concat(tinOn()?[["tin","Tin học"]]:[]).concat([["tracks",TRACKS_NAME()]]); /* v5: Tin SGK ẩn → chỉ còn "Tin kỹ năng" */
  return `<nav class="progsw" aria-label="Chương trình">${it.map(([id,n])=>`<button data-act="prog" data-id="${id}" aria-pressed="${cur===id}" title="${n}"${cur===id?' aria-current="page"':""}>${navLabel(id,n)}</button>`).join("")}</nav>`}
function progSwitch(){return progNav()}

/* ---------- trang chủ học sinh (SPEC §8) ---------- */
const WEEK_GOAL=3;
function weekParts(kid,ws){const p=progOf(kid);return Object.values(p.done||{}).filter(t=>t>=(ws||weekStart())).length}
function classPeers(k){const mine=new Set(k.classIds||[]);Object.values(CLASSES).forEach(c=>{if((c.studentIds||[]).includes(k.id))mine.add(c.id)});
  if(!mine.size)return {name:"",kids:[k]};const ids=new Set();
  mine.forEach(cid=>{const c=CLASSES[cid];if(c)(c.studentIds||[]).forEach(x=>ids.add(x))});ACCOUNTS.forEach(a=>{if((a.classIds||[]).some(c=>mine.has(c)))ids.add(a.id)});ids.add(k.id);
  const c0=CLASSES[[...mine][0]];return {name:c0?c0.name||c0.id:"",kids:[...ids].map(kidById).filter(x=>x&&!isAdult(x))}}
function classRankHTML(k){const ws=weekStart(),P=classPeers(k);const rows=P.kids.map(a=>({a,w:starsOf(a.id,ws),n:weekParts(a.id,ws)})).sort((x,y)=>y.w-x.w||y.n-x.n||String(x.a.name).localeCompare(String(y.a.name),"vi"));
  return `<div class="lb" id="classrank"><div class="lbhead"><h2>Xếp hạng ${P.name?(/^lớp/i.test(P.name)?esc(P.name):"lớp "+esc(P.name)):"lớp"}</h2><span class="pill">Tuần này</span></div>
   <ol class="lbl">${rows.map((r,i)=>`<li class="${k.id===r.a.id?"self":""}"><span class="rank r${i+1}">${i+1}</span>${avatarSvg(r.a,lookOf(r.a.id),36)}<span class="lbn">${esc(r.a.name)}${k.id===r.a.id?" (em)":""}<small>${r.n} phần tuần này</small></span><span class="lbv"><b>${r.w}</b> sao</span></li>`).join("")}</ol>
   <p class="muted small">Chỉ tính các bạn cùng lớp. Bảng xếp hạng bắt đầu lại mỗi thứ Hai.</p></div>`}
function weekGoalHTML(k){const n=weekParts(k.id),ok=n>=WEEK_GOAL;
  return `<div class="wc wgoal${ok?" done":""}" id="weekgoal"><small>Mục tiêu tuần</small><h3>Học ${WEEK_GOAL} phần mỗi tuần</h3><div class="bar"><i style="width:${Math.min(1,n/WEEK_GOAL)*100}%;background:var(--ok)"></i></div><span>${ok?"Đạt mục tiêu tuần! Đã học "+n+" phần":n+"/"+WEEK_GOAL+" phần"}</span></div>`}
function progCard(prog,k){const P=PROGS[prog],g=progGrade(prog,k),seq=treeSeq(prog,g),d=seq.filter(l=>isDone(k.id,l.id)).length,m=mAvg(k.id,seq);
  return `<button class="pickcard pk-${prog}" data-act="prog" data-id="${prog}"><span class="pkart">${PROG_ART[prog==="toan"?"toan":"tin"]}</span>
   <b>${P.name} lớp ${g}</b><span class="pkdesc">Học theo ${prog==="toan"?"chương":"chủ đề"} và bài trong sách, có luyện tập, kiểm tra chương và đề kỳ.</span>
   <span class="pkprog">${mBar(m,"Mức thành thạo")}<small>${seq.length?d+"/"+seq.length+" phần đã học · thành thạo "+Math.round(m*100)+"%":"Bài đang được soạn"}</small></span><span class="pkgo">Vào học</span></button>`}
function tracksFor(k){const a=ageOf(USERS[k.id]||k);return (CUR.tracks||[]).filter(t=>trackAgeOK(t,a))}
function trackAgeOK(t,age){const s=String(t.ages||"");let m=s.match(/(\d+)\s*[–-]\s*(\d+)/);if(m)return age>=+m[1]-1&&age<=+m[2]+1;m=s.match(/(\d+)\s*\+/);if(m)return age>=+m[1]-1;return /lớn/i.test(s)?age>=18:true}
function trackCard(k){const ts=tracksFor(k),all=(CUR.tracks||[]).length;
  return `<button class="pickcard pk-tracks" data-act="prog" data-id="tracks"><span class="pkart">${TRACK_ART}</span><b>${TRACKS_NAME()}</b>
   <span class="pkdesc">${tinOn()?"Scratch, Python, tin học văn phòng, làm web… Mỗi level có dự án và chứng nhận.":"Máy tính, gõ 10 ngón, Word, Excel, PowerPoint, Scratch, Python, làm web, AI… Mỗi khóa 3 level, có dự án và chứng nhận."}</span>
   <span class="pkprog"><small>${ts.length} khóa hợp tuổi em · ${all} khóa của trung tâm</small></span><span class="pkgo">Xem khóa</span></button>`}
const TRACK_ART=`<svg viewBox="0 0 120 90" aria-hidden="true"><rect x="14" y="14" width="40" height="30" rx="6" fill="currentColor" opacity=".14" stroke="currentColor" stroke-width="4"/><rect x="66" y="14" width="40" height="30" rx="6" fill="none" stroke="currentColor" stroke-width="4"/><rect x="40" y="52" width="40" height="30" rx="6" fill="none" stroke="currentColor" stroke-width="4"/><path d="M34 44v4h26M86 44v4H60v4" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/><path d="M52 67l6 6 12-12" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
function continueHTML(k){const out=[];
  uiProgs().forEach(prog=>{const g=progGrade(prog,k),L=treeNext(k,prog,g);if(L)out.push({L,where:PROGS[prog].name+" lớp "+g,prog,g})});
  const p=progOf(k.id),last=p.lastLes&&lesById(p.lastLes);
  if(last&&(!progOfLesson(last)||(!tinOn()&&last.subj==="tin"))){const nx=trackNextAfter(last,k)||(!tinOn()?null:nextFor(k));if(nx)out.push({L:nx,where:TRACKS_NAME(),from:trackNextAfter(last,k)?"track":""})}
  if(!out.length)return `<div class="cont" id="continue"><h2>Tiếp tục học</h2><p class="muted">Em đã học xong các phần hiện có. Tuyệt vời!</p></div>`;
  const lp=progOfLesson(last);if(lp)out.sort((a,b)=>(b.prog===lp)-(a.prog===lp));
  return `<div class="cont" id="continue"><h2>Tiếp tục học</h2><div class="asglist">${out.map(x=>`<button class="asgi" data-act="open" data-id="${esc(x.L.id)}" ${x.prog||x.from?`data-from="${x.prog||x.from}"`:""}><span class="adot play">${icn("play")}</span><span class="asgt"><b>${lesTitle(x.L,k)}</b><small>${x.where}${x.prog?" · "+stripTags(lesPlaceText(x.L,x.prog,x.g)):""} · ${x.L.min} phút</small></span></button>`).join("")}</div></div>`}
function lesPlaceText(L,prog,grade){const P=lesPlace(L,prog,grade);if(!P)return "";return P.nc?NC_TITLE:P.deot?"Đề ôn tập chương":P.b.label+(P.dset?" · Luyện theo dạng":"")+(P.n>1?" · phần "+(P.i+1)+"/"+P.n:"")}
function vStudentHome(){const k=kidById(S.who.kid);
  /* v4: dải chào (điểm nhấn duy nhất) → cột chính: tiếp tục học, bài được giao, chương trình | cột phụ: mục tiêu tuần, xếp hạng, tiện ích */
  return `${header()}
  <section class="greet hero"><div><h1>Chào ${esc(k.name)}!</h1><p>Hôm nay em học gì? Tiếp tục phần đang dở hoặc chọn một chương trình bên dưới.</p></div>
   <div class="stars"><div class="stat"><b>${icn("star","sm")}${starsOf(k.id)}</b><span>sao</span></div><div class="stat"><b class="fl">${icn("flame","sm")}${streakOf(k.id)}</b><span>ngày liên tục</span></div><div class="stat"><b>${weekParts(k.id)}</b><span>phần tuần này</span></div></div></section>
  <div class="hgrid"><div class="hmain">${typeof draftBannerHTML==="function"?draftBannerHTML(k):""}${noticeStrip()}${continueHTML(k)}${assignedHTML(k,"all")}
    <section class="progsec"><div class="sec-h"><h2>Chương trình học</h2><p>Lớp ${kidGrade(k)} · sách Kết nối tri thức với cuộc sống</p></div>
    <div class="pickgrid three" id="programs">${progCard("toan",k)}${tinOn()?progCard("tin",k):""}${trackCard(k)}</div></section></div>
   <div class="hside">${stuSideHTML(k)}${weekGoalHTML(k)}${classRankHTML(k)}
    <div class="linkset"><button class="mecard" data-act="me">${avatarSvg(k,lookOf(k.id),44)}<span><b>Góc của em</b><small>${badgesOf(k.id).length} huy hiệu · ${ITEMS.filter(i=>starsOf(k.id)>=i.need).length}/${ITEMS.length} đồ trang trí</small></span><span class="go">→</span></button>
    <button class="mecard" data-act="games"><span class="gico" aria-hidden="true">${icn("gamepad")}</span><span><b>Phòng trò chơi</b><small>Ghép phím tắt · Đố nhanh 60s · Xếp khối</small></span><span class="go">→</span></button>
    <button class="mecard" data-act="prog" data-id="skills"><span class="gico" aria-hidden="true">${icn("library")}</span><span><b>Thư viện bài kỹ năng</b><small>Máy tính, Scratch, gõ phím, Word, Excel…</small></span><span class="go">→</span></button></div></div></div>`}

/* ---------- cây Toán / Tin (SPEC §2) ---------- */
function partRow(k,p,i,n,prog){const L=p.L,d=isDone(k.id,L.id),nx=S._next&&S._next.id===L.id;
  return `<button class="mles${d?" done":""}${nx?" rec":""}" data-act="open" data-id="${esc(L.id)}" data-from="${prog}">${msq(k.id,L.id)}<span class="mlt"><b>${n>1?`<span class="mpart">${i+1}/${n}</span> · `:""}${p.reuse?L.title:lesTitle(L,k)}</b>${p.reuse?`<small class="reuse">Bài kỹ năng có sẵn</small>`:""}</span>
   <span class="mlmeta">${(q=>q?`<span class="mlq">Trắc nghiệm ${q.best}/${q.total}</span>`:"")(mathQuizBest(k.id,L.id))}<small>${L.min} phút</small></span></button>`}
/* v5: dạng bài của một bài/chủ đề — "Dạng 1: …" → {k, title}; số câu luyện (không tính tự luận) có dang = k trong các phần của bài */
function dangList(b){return b.dangs.map((s,i)=>{const m=String(s).match(/^\s*Dạng\s*(\d+)\s*[:.·-]?\s*(.*)$/i);return m?{k:+m[1],title:m[2]||s}:{k:i+1,title:String(s)}})}
function dangPool(b,k){const out=[],seen=new Set();baiItems(b).forEach(p=>lesQ(p.L,0,b.key,false).forEach(q=>{if(q.dang===k&&q.kind!=="essay"&&!seen.has(q.id)){seen.add(q.id);out.push(q)}}));return out}
function dangHTML(k,b,c,prog){const D=dangList(b);if(!D.length)return "";const S2=S.dopen||{},key=prog+(c?c.ch:"")+"|"+b.key;
  return `<details class="dangs" data-dkey="${esc(key)}" ${S2[key]?"open":""}><summary><span>${D.length} dạng bài</span><small>theo tài liệu của trường</small></summary>
   <ol class="dangl">${D.map(d=>{const n=dangPool(b,d.k).length;
     return `<li><span class="dgn">Dạng ${d.k}</span><span class="dgt">${esc(d.title)}</span><small class="dgc">${n?n+" câu luyện":"chưa có câu"}</small>${n?`<button class="btn ghost small" data-act="dg-prac" data-ch="${c?c.ch:""}" data-key="${esc(b.key)}" data-k="${d.k}">Luyện theo dạng</button>`:""}</li>`}).join("")}</ol></details>`}
function baiHead(b){return `<h4 class="mgt"><span class="mgn">${esc(b.label)}</span> · ${esc(b.title)}${b.sgk?`<small class="msgk">${esc(b.sgk)}</small>`:""}</h4>`}
function baiCard(k,b,prog,c){const items=baiItems(b),n=b.parts.length,gd=items.filter(p=>isDone(k.id,p.L.id)).length;
  if(!items.length)return `<div class="mgrp empty"><div class="mgh">${baiHead(b)}<span class="soon">Đang soạn</span></div>${dangHTML(k,b,c,prog)}</div>`;
  return `<div class="mgrp${gd===items.length?" done":""}${b.kind==="hdtn"?" hdtn":""}"><div class="mgh">${baiHead(b)}<span class="mgp" title="Mức thành thạo của bài">${mBar(mAvg(k.id,items))}<small>${gd}/${items.length}</small></span></div>
   ${n?`<div class="mlist">${b.parts.map((p,i)=>partRow(k,p,i,n,prog)).join("")}</div>`:""}
   ${b.dsets.length?`<div class="dsets"><h5 class="dsh">Luyện theo dạng</h5><div class="mlist">${b.dsets.map((p,i)=>partRow(k,p,i,b.dsets.length,prog)).join("")}</div></div>`:""}
   ${dangHTML(k,b,c,prog)}</div>`}
function chKey(prog,grade,ch){return prog+"-"+grade+"-ch"+ch}
/* v5: đề ôn tập chương (làm như bài kiểm tra, thang 10, in được) */
function deotHTML(k,T,c){const prog=T.prog;
  if(!c.deot.length)return (c.reviews||[]).some(r=>!/^theo SGK/i.test(r.format||""))?`<div class="mgrp deot empty"><div class="mgh"><h4 class="mgt"><span class="mgn">Đề ôn tập chương</span></h4><span class="soon">Đang soạn</span></div></div>`:"";
  return `<div class="mgrp deot"><div class="mgh"><h4 class="mgt"><span class="mgn">Đề ôn tập chương</span> · ${c.deot.length} đề</h4><small class="muted">Làm như bài kiểm tra · thang 10 · in được</small></div>
   <div class="mlist">${c.deot.map((p,i)=>{const L=p.L,sk=deotKey(prog,T.grade,L.id),sub=Object.values(SUBS).filter(s=>s.uid===k.id&&s.examKey===sk).sort((a,b)=>b.attempt-a.attempt)[0];
     const st=sub?(()=>{const tot=examTotal(sub);return sub.essayMax&&tot==null?`<span class="pill wait">Chờ chấm</span>`:`<span class="mlq">${fmtPt(deotTen(sub,tot!=null?tot:sub.auto))}/10</span>`})():"";
     return `<button class="mles deotrow${sub?" done":""}" data-act="deot-open" data-id="${esc(L.id)}" data-grade="${T.grade}">${icn("file")}<span class="mlt"><b>Đề ${i+1}</b><small>${stripTags(L.title)}</small></span>
      <span class="mlmeta">${st}<small>${(L.de&&L.de.phut)||L.min||30} phút</small></span></button>`}).join("")}</div></div>`}
function chapterHTML(k,T,c,openKey){const prog=T.prog,key=chKey(prog,T.grade,c.ch)+"-t"+c.term,all=chParts(T,c.ch);
  const m=mAvg(k.id,all),tk=chKey(prog,T.grade,c.ch),tr=(progOf(k.id).tests||{})[tk],pr=(progOf(k.id).prac||{})[tk];
  const S2=S.topen||{},open=key in S2?S2[key]:key===openKey;
  const plain=c.bais.filter(b=>!b.optional),opts=["a","b"].map(o=>({o,bais:c.bais.filter(b=>b.optional===o)})).filter(x=>x.bais.length);
  const qn=chQuestionCount(T,c.ch),cw=c.practical?"nhóm":prog==="toan"?"chương":"chủ đề";
  return `<details class="tch${c.practical?" prac":""}" data-key="${esc(key)}" id="${esc(key)}" ${open?"open":""}><summary><span class="tchh"><small>${esc(c.practical?"Nhóm riêng · ôn thi vào lớp 10":c.label||chLabel(prog,c.ch))}${c.continued?" (tiếp)":""}</small><b>${esc(c.title)}</b></span>
     <span class="mchp">${mBar(m,"Mức thành thạo chương")}<small>${Math.round(m*100)}% thành thạo</small></span></summary>
   <div class="tchbody">
    <div class="tchact"><button class="btn small" data-act="cp-open" data-id="${c.ch}" ${qn.prac?"":"disabled"}>Luyện tập ${cw}</button>
     <button class="btn ghost small" data-act="ct-open" data-id="${c.ch}" ${qn.test?"":"disabled"}>Kiểm tra ${cw}${tr&&tr.attempts&&tr.attempts.length?` · tốt nhất ${fmtPt(tr.best)}/10`:""}</button>
     <small class="muted">${qn.prac?qn.prac+" câu hỏi"+(pr&&pr.n?" · đã luyện "+pr.n+" lượt":""):"Chưa có câu hỏi"}</small></div>
    <div class="mgroups">${plain.map(b=>baiCard(k,b,prog,c)).join("")}
     ${opts.map(x=>`<div class="optgrp opt-${x.o}"><h4>${OPT_NAMES[x.o]}</h4><div class="mgroups">${x.bais.map(b=>baiCard(k,b,prog,c)).join("")}</div></div>`).join("")}
     ${c.extra.length?`<div class="mgrp"><div class="mgh"><h4 class="mgt">Phần bổ sung</h4></div><div class="mlist">${c.extra.map((p,i)=>partRow(k,p,i,c.extra.length,prog)).join("")}</div></div>`:""}
     ${c.nc.length?`<div class="mgrp nc"><div class="mgh"><h4 class="mgt"><span class="mgn">★</span> ${NC_TITLE}</h4><span class="mgp">${mBar(mAvg(k.id,c.nc))}<small>${c.nc.filter(p=>isDone(k.id,p.L.id)).length}/${c.nc.length}</small></span></div>
       <div class="mlist">${c.nc.map((p,i)=>partRow(k,p,i,c.nc.length,prog)).join("")}</div></div>`:""}
     ${deotHTML(k,T,c)}</div></div></details>`}
function vTree(prog){const k=kidById(S.who.kid),P=PROGS[prog],gs=progGrades(prog),g=progGrade(prog,k),T=treeOf(prog,g);
  if(!T)return `${header()}<div class="mempty"><b>Chưa có khung chương trình ${P.name}.</b></div>`;
  const seq=treeSeq(prog,g),dn=seq.filter(l=>isDone(k.id,l.id)).length,nx=treeNext(k,prog,g);S._next=nx;
  let openKey=null;if(nx){const pl=lesPlace(nx,prog,g);if(pl)openKey=chKey(prog,g,pl.c.ch)+"-t"+pl.c.term}else{const c0=treeChapters(T)[0];if(c0)openKey=chKey(prog,g,c0.ch)+"-t"+c0.term}
  const exStat=e=>{const sk=examKey(prog,g,e.id),me=Object.values(SUBS).filter(s=>s.uid===k.id&&s.examKey===sk).sort((a,b)=>b.at-a.at)[0];
    if(!me)return "";const gr=GRADES[me.id];return gr?` · ${fmtPt(me.auto+(gr.essayTotal||0))}/${fmtPt(me.max)} điểm`:" · Chờ chấm"};
  return `${header()}<div class="pv-${prog}"><button class="crumb" data-act="prog" data-id="home">← Trang chủ</button>
  <section class="mhead"><div><h1><span class="subico big" style="color:${P.color}">${ico(P.icon)}</span>${P.name} lớp ${g}</h1><p class="mbook">Sách <b>Kết nối tri thức với cuộc sống</b>${T.terms.some(t=>t.order==="school")?" · thứ tự và tên bài theo tài liệu của trường":""} · ${seq.length} phần học</p></div>
   <div class="stars"><div class="stat"><b>${starsOf(k.id)}</b><span>sao</span></div><div class="stat"><b>${dn}/${seq.length}</b><span>phần lớp ${g}</span></div><div class="stat"><b>${Math.round(mAvg(k.id,seq)*100)}%</b><span>thành thạo</span></div></div></section>
  <nav class="mtabs" role="tablist" aria-label="Chọn lớp">${gs.map(x=>`<button role="tab" data-act="tgrade" data-prog="${prog}" data-id="${x}" aria-selected="${x===g}">Lớp ${x}${x===kidGrade(k)?" · lớp em":""}</button>`).join("")}</nav>
  ${nx?`<div class="next mnext"><div><small>Phần gợi ý tiếp theo · ${P.name} lớp ${g} · ${esc(stripTags(lesPlaceText(nx,prog,g)))}</small><h2>${lesTitle(nx,k)}</h2></div><button class="btn" data-act="open" data-id="${esc(nx.id)}" data-from="${prog}">Học ngay · ${nx.min} phút</button></div>`
    :seq.length?`<div class="next mnext"><div><small>Tuyệt vời</small><h2>Em đã học xong các phần ${P.name} lớp ${g} hiện có!</h2></div></div>`:""}
  ${typeof draftBannerHTML==="function"?draftBannerHTML(k):""}${prog==="toan"&&typeof plMathHTML==="function"?plMathHTML(k,g):""}${prog==="toan"&&typeof hbEntryHTML==="function"?hbEntryHTML(g):""}
  ${assignedHTML(k,prog)}
  ${mLegend()}
  ${T.terms.map(t=>`<section class="term" id="term-${t.term}"><h2 class="mvol">${esc(t.title)}${t.order==="school"?`<small class="mvsrc">Theo tài liệu của trường</small>`:""}</h2>
    ${t.chapters.map(c=>chapterHTML(k,T,c,openKey)).join("")}
    ${t.activities&&t.activities.length?`<div class="tact"><h4>Hoạt động trải nghiệm</h4><ul>${t.activities.map(a=>`<li>${esc(a.title)}</li>`).join("")}</ul><p class="muted small">Làm trên lớp cùng thầy cô, không có phần học trên trang.</p></div>`:""}
    ${T.exams.filter(e=>e.term===t.term).length?`<div class="exams"><h4>Đề kiểm tra ${esc(t.title)}</h4><div class="exbl">${T.exams.filter(e=>e.term===t.term).map(e=>`<button class="exb" data-act="exam-open" data-prog="${prog}" data-grade="${g}" data-id="${esc(e.id)}"><b>${esc(e.title)}</b><small>${prog==="toan"?"90":"45"} phút${exStat(e)}</small></button>`).join("")}</div></div>`:""}
   </section>`).join("")}</div>`}
function vMathHome(){return vTree("toan")}

/* ---------- thư viện bài kỹ năng (bản đồ môn cũ) ---------- */
/* vSkillMap = trang "Tin học" cũ (bảng môn × tầng) — xem js/80-ui.js */

/* ---------- KHÓA KỸ NĂNG (SPEC §7) ---------- */
function trackById(id){return (CUR.tracks||[]).find(t=>t.id===id)}
function sessionLessons(t,lv,s){const ids=(s.lessonIds||[]).filter(id=>lesById(id));
  LESSONS.forEach(L=>{if(L.track&&L.track.id===t.id&&+L.track.level===+lv.level&&+L.track.session===+s.no&&!ids.includes(L.id))ids.push(L.id)});return ids.map(lesById)}
/* v5: phần có trong khung khóa nhưng chưa có trong kho (x-kn-… đang soạn) → hiện "Đang soạn", không lỗi */
function sessionPending(s){return (s.lessonIds||[]).filter(id=>!lesById(id))}
function trackProgress(k,t){let n=0,d=0;(t.levels||[]).forEach(lv=>lv.sessions.forEach(s=>{const ls=sessionLessons(t,lv,s);if(!ls.length)return;n++;if(ls.every(L=>isDone(k.id,L.id)))d++}));return {n,d}}
function trackNextAfter(L,k){for(const t of CUR.tracks||[])for(const lv of t.levels||[])for(const s of lv.sessions){const ls=sessionLessons(t,lv,s);if(ls.some(x=>x.id===L.id)){
  const all=(t.levels||[]).flatMap(l2=>l2.sessions.flatMap(s2=>sessionLessons(t,l2,s2)));return all.find(x=>!isDone(k.id,x.id))||null}}return null}
function vTracks(){const k=kidById(S.who.kid),all=S.trkAll,age=ageOf(USERS[k.id]||k),ts=(CUR.tracks||[]).filter(t=>all||trackAgeOK(t,age));
  return `${header()}<button class="crumb" data-act="prog" data-id="home">← Trang chủ</button>
  <section class="greet"><div><h1>${TRACKS_NAME()}</h1><p>${tinOn()?"Mỗi khóa có 1–3 level":"Mỗi khóa có 3 level Cơ bản – Trung cấp – Nâng cao"}, mỗi level 6–12 buổi (khoảng 45 phút), cuối level làm dự án để nhận chứng nhận.</p></div>
   <div class="tabs" role="group" aria-label="Lọc khóa"><button data-act="trk-filter" data-id="mine" aria-pressed="${!all}">Hợp tuổi em (${age} tuổi)</button><button data-act="trk-filter" data-id="all" aria-pressed="${!!all}">Tất cả</button></div></section>
  ${assignedHTML(k,"tracks")}
  <div class="trkgrid">${ts.map(t=>{const P=trackProgress(k,t),ns=(t.levels||[]).reduce((a,l)=>a+l.sessions.length,0);
    return `<button class="trkcard c-${esc(t.color||"blue")}" data-act="trk" data-id="${esc(t.id)}"><span class="trkico">${ico(ICON[t.icon]?t.icon:"pc")}</span><span class="trkb"><b>${esc(t.title)}</b><small>${esc(t.ages)}${/lớn/i.test(t.ages)?"":" tuổi"} · ${(t.levels||[]).length} level · ${ns} buổi</small><span class="pkdesc">${esc(t.desc||"")}</span>
     <span class="pkprog"><span class="bar"><i style="width:${P.n?P.d/P.n*100:0}%"></i></span><small>${P.d}/${P.n} buổi đã xong</small></span></span></button>`}).join("")||`<p class="muted">Chưa có khóa hợp tuổi. Bấm “Tất cả” để xem mọi khóa.</p>`}</div>
  <p class="muted small">Ngoài khóa, em vẫn có thể học từng bài trong <button class="linkbtn" data-act="prog" data-id="skills">Thư viện bài kỹ năng</button>.</p>`}
function projKey(uid,tid,lv){return "proj__"+uid+"__"+tid+"__L"+lv}
const RUBRIC_LV=["Chưa đạt","Đạt một phần","Đạt","Tốt"];
const PASS_PROJ=10;
function projStatus(uid,tid,lv){const id=projKey(uid,tid,lv),s=SUBS[id],g=GRADES[id];return {id,s,g,pass:!!(g&&g.total>=PASS_PROJ)}}
function vTrack(){const k=kidById(S.who.kid),t=trackById(S.trk);if(!t)return vTracks();const P=trackProgress(k,t);
  return `${header()}<button class="crumb" data-act="prog" data-id="tracks">← ${TRACKS_NAME()}</button>
  <section class="subjhead trkhead c-${esc(t.color||"blue")}"><div><h1><span class="subico big">${ico(ICON[t.icon]?t.icon:"pc")}</span>${esc(t.title)}</h1><p>${esc(t.desc||"")}</p><p class="muted small">Độ tuổi: ${esc(t.ages)} · ${(t.levels||[]).length} level</p></div>
   <div class="stat"><b>${P.d}/${P.n}</b><span>buổi đã xong</span></div></section>
  ${typeof plTrackHTML==="function"?plTrackHTML(k,t):""}
  ${(t.levels||[]).map(lv=>{const st=projStatus(k.id,t.id,lv.level),pj=lv.project||{},D=(S.pj||{})[t.id+lv.level]||{};
    return `<section class="trklv" id="lv-${lv.level}"><div class="sec-h"><h2>Level ${lv.level}: ${esc(lv.title||"")}</h2>${lv.goal?`<p>${esc(lv.goal)}</p>`:""}</div>
     <div class="sessl">${lv.sessions.map(s=>{const ls=sessionLessons(t,lv,s),dn=ls.filter(L=>isDone(k.id,L.id)).length,pend=sessionPending(s);
       return `<div class="sess${ls.length&&dn===ls.length&&!pend.length?" done":""}" id="s-${lv.level}-${s.no}"><div class="sessh"><span class="sessno">Buổi ${s.no}</span><b>${esc(s.title)}</b><small>${s.min?"~"+s.min+" phút · ":""}${ls.length?dn+"/"+ls.length+" phần":pend.length?"":"làm trên lớp"}${pend.length?(ls.length?" · ":"")+pend.length+" phần đang soạn":""}</small></div>
        ${ls.length?`<div class="mlist">${ls.map((L,i)=>`<button class="mles${isDone(k.id,L.id)?" done":""}" data-act="open" data-id="${esc(L.id)}" data-from="track">${msq(k.id,L.id)}<span class="mlt"><b><span class="mpart">${i+1}/${ls.length}</span> · ${L.title}</b></span><span class="mlmeta"><small>${L.min} phút</small></span></button>`).join("")}</div>`:""}
        ${pend.length?`<div class="mlist">${pend.map(id=>`<div class="mles pending" data-pid="${esc(id)}" aria-disabled="true"><span class="msq m-none" aria-hidden="true"></span><span class="mlt"><b>Phần mới của khóa</b><small class="muted">Thầy cô đang soạn phần này</small></span><span class="mlmeta"><span class="soon">Đang soạn</span></span></div>`).join("")}</div>`:""}
        ${(s.tasks||[]).length?`<div class="tasks"><small>Việc làm trên lớp</small><ul>${s.tasks.map(x=>`<li><span class="tkbox" aria-hidden="true"></span>${esc(x.title)}${x.min?` <small class="muted">· ${x.min} phút</small>`:""}</li>`).join("")}</ul></div>`:""}</div>`}).join("")}</div>
     ${pj.title?`<div class="proj" id="proj-${lv.level}"><div class="projh"><small>Dự án cuối level ${lv.level}</small><h3>${esc(pj.title)}</h3></div><p>${esc(pj.brief||"")}</p>
      <div class="ptable"><table class="rubric"><thead><tr><th>Tiêu chí</th><th>Mô tả</th>${RUBRIC_LV.map((x,i)=>`<th>${i+1}. ${x}</th>`).join("")}</tr></thead><tbody>${(pj.rubric||[]).map((r,i)=>`<tr><td><b>${esc(r.name)}</b></td><td>${esc(r.desc||"")}</td>${RUBRIC_LV.map((x,j)=>`<td class="num">${st.g&&st.g.rubric&&st.g.rubric[i]===j+1?"●":""}</td>`).join("")}</tr>`).join("")}</tbody></table></div>
      <p class="muted small">Chấm 4 tiêu chí × 4 mức (tối đa 16 điểm). Đạt từ ${PASS_PROJ}/16 nhận chứng nhận.</p>
      ${st.g?`<div class="projres ${st.pass?"ok":"no"}"><b>Thầy cô đã chấm: ${st.g.total}/16 ${st.pass?"· Đạt":"· Chưa đạt"}</b>${st.g.comment?`<p>Nhận xét: ${esc(st.g.comment)}</p>`:""}
        ${st.pass?`<button class="btn" data-act="cert-open" data-id="${esc(t.id)}" data-lv="${lv.level}">In chứng nhận</button>`:`<p class="muted small">Em sửa sản phẩm theo nhận xét rồi nộp lại nhé.</p>`}</div>`
       :st.s?`<div class="projres wait"><b>Đã nộp · Chờ chấm</b><small>Nộp lúc ${fmtDate(st.s.at)}</small></div>`:""}
      ${!st.pass?`<div class="projform"><label class="sf"><span>Mô tả sản phẩm của em</span><textarea id="pj-desc-${esc(t.id)}-${lv.level}" data-pj="${esc(t.id)}" data-lv="${lv.level}" data-f="desc" rows="3" maxlength="1500" placeholder="Em đã làm gì, dùng những gì, điều em thích nhất…">${esc(D.desc!=null?D.desc:st.s?st.s.desc||"":"")}</textarea></label>
        <label class="sf"><span>Đường link sản phẩm (Scratch, Google Drive…)</span><input type="url" id="pj-link-${esc(t.id)}-${lv.level}" data-pj="${esc(t.id)}" data-lv="${lv.level}" data-f="link" maxlength="300" value="${esc(D.link!=null?D.link:st.s?st.s.link||"":"")}" placeholder="https://scratch.mit.edu/projects/…"></label>
        <div class="stactions"><button class="btn" data-act="pj-submit" data-id="${esc(t.id)}" data-lv="${lv.level}">${st.s?"Nộp lại":"Nộp dự án"}</button>${(S.pjMsg||{})[t.id+lv.level]?`<span class="stmsg ${S.pjMsg[t.id+lv.level].k}" role="status">${esc(S.pjMsg[t.id+lv.level].m)}</span>`:""}</div></div>`:""}</div>`:""}</section>`}).join("")}`}
function pjSubmit(tid,lv){const k=curKid();if(!k||!window.STORE)return;const t=trackById(tid);if(!t)return;S.pj=S.pj||{};S.pjMsg=S.pjMsg||{};const key=tid+lv,D=S.pj[key]||{};
  const desc=String((document.getElementById("pj-desc-"+tid+"-"+lv)||{}).value!=null?document.getElementById("pj-desc-"+tid+"-"+lv).value:D.desc||"").trim().slice(0,1500);
  const link=String((document.getElementById("pj-link-"+tid+"-"+lv)||{}).value!=null?document.getElementById("pj-link-"+tid+"-"+lv).value:D.link||"").trim().slice(0,300);
  if(desc.length<10){S.pjMsg[key]={m:"Em viết mô tả ít nhất 10 ký tự nhé.",k:"bad"};render();return}
  if(link&&!/^https?:\/\/[^\s"'<>]+$/i.test(link)){S.pjMsg[key]={m:"Đường link cần bắt đầu bằng https://",k:"bad"};render();return}
  const lvO=(t.levels||[]).find(x=>+x.level===+lv)||{};const id=projKey(k.id,tid,lv);
  STORE.db.doc("submissions/"+id).set({kind:"project",uid:k.id,classIds:k.classIds||[],track:tid,trackTitle:t.title,level:+lv,title:(lvO.project||{}).title||"",desc,link,at:Date.now()})
    .then(()=>{S.pjMsg[key]={m:"Đã nộp dự án. Thầy cô sẽ chấm trên trang Lớp của tôi.",k:"ok"};delete S.pj[key];render()})
    .catch(e=>{S.pjMsg[key]={m:errText(e),k:"bad"};render()})}
/* chứng nhận: A4 ngang, không ảnh ngoài */
function vCert(){const C=S.cert||{},t=trackById(C.track),uid=C.uid||(S.who&&S.who.kid),st=t?projStatus(uid,t.id,C.level):null,u=USERS[uid]||kidById(uid)||{};
  const back=S.who&&S.who.kid?`<button class="btn ghost" data-act="trk" data-id="${esc(C.track||"")}">← Về khóa</button>`:`<button class="btn ghost" data-act="home">← Quay lại</button>`;
  if(!t||!st||!st.pass)return `${header()}<div class="mempty noprint"><b>Chưa có chứng nhận.</b><p>Dự án cần đạt từ ${PASS_PROJ}/16 điểm.</p>${back}</div>`;
  const lvO=(t.levels||[]).find(x=>+x.level===+C.level)||{},d=new Date(st.g.at||Date.now());
  return `${header()}<div class="noprint printbar">${back}<button class="btn" data-act="print">In chứng nhận</button><small class="muted">Khổ A4 ngang. Trong hộp thoại in, chọn “Ngang” (Landscape).</small></div>
  <section class="cert" id="cert"><div class="certin"><div class="certtop">${esc(centerName())}</div><h1>CHỨNG NHẬN</h1><p class="certsub">hoàn thành khóa học</p>
   <p class="certname">${esc(u.name||uid)}</p><p>đã hoàn thành <b>Level ${C.level}${lvO.title?": "+esc(lvO.title):""}</b> của khóa</p><p class="certtrk">${esc(t.title)}</p>
   <p>Dự án cuối level: <b>${esc((lvO.project||{}).title||"")}</b> · đạt <b>${st.g.total}/16</b> điểm</p>
   <div class="certfoot"><div><small>Ngày</small><b>${d.getDate()}/${d.getMonth()+1}/${d.getFullYear()}</b></div><div class="certsign"><small>Giáo viên</small><b class="sig">${esc(st.g.byName||"")}</b><span>${esc(st.g.byName||"")}</span></div></div></div></section>`}
