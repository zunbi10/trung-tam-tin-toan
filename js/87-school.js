/* ===================== v6: QUẢN LÝ TRUNG TÂM — dữ liệu chung · hiệu trưởng · hiển thị cho học sinh/phụ huynh ===================== */
/* Collection (docs/KIEN-TRUC.md mục v6): gradebook, attendance, sessions, comments, notices, noticeReads, plan.
   Mọi số liệu tổng hợp tính MỘT lần mỗi lần vẽ trang (SM(), khóa theo RV) — không đọc lại kho trong vòng lặp. */
const DAY=864e5;
const GB={},ATT={},SESS={},CMTS={},NOTICES={},NREADS={},PLANS={};
const isoD=t=>{const d=new Date(t==null?Date.now():t);return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")};
/* dmy/dm trả chuỗi đã escape: ngày lấy từ dữ liệu kho (buổi học, kế hoạch…) và luôn chèn vào HTML */
const dmy=iso=>{if(!iso)return "";const p=String(iso).split("-");return esc(p.length===3?p[2]+"/"+p[1]+"/"+p[0]:String(iso))};
const dm=iso=>{const p=String(iso||"").split("-");return p.length===3?esc(p[2]+"/"+p[1]):""};
const dowName=iso=>["Chủ nhật","Thứ Hai","Thứ Ba","Thứ Tư","Thứ Năm","Thứ Sáu","Thứ Bảy"][new Date(iso+"T00:00").getDay()];
const isoAdd=(iso,n)=>{const d=new Date(iso+"T00:00");d.setDate(d.getDate()+n);return isoD(d)};
const fmt1=x=>x==null||isNaN(x)?"—":String(Math.round(x*10)/10).replace(".",",");
const pctS=x=>x==null?"—":Math.round(x*100)+"%";
const csvQ=v=>'"'+String(v==null?"":v).replace(/"/g,'""')+'"';
function csvDownload(name,rows){const txt="﻿"+rows.map(r=>r.map(csvQ).join(",")).join("\r\n")+"\r\n";window.__lastCSV=txt;window.__lastCSVName=name;
  try{const blob=new Blob([txt],{type:"text/csv;charset=utf-8"}),a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500)}catch(e){}}
function plan(){return PLANS.current||null}

/* ---------- đăng ký nhận dữ liệu (gọi từ connect() ở js/65-progress.js) ---------- */
let DV=0;
function v6Subscribe(){if(!window.STORE)return;const sd=STORE.db;
  const on=(col,obj)=>{try{sd.collection(col).onSnapshot(snap=>{Object.keys(obj).forEach(k=>delete obj[k]);snap.docs.forEach(d=>{const v=d.data();if(v)obj[d.id]=Object.assign({id:d.id},v)});DV++;render()},e=>console.warn(col,e))}catch(e){console.warn(col,e)}};
  on("gradebook",GB);on("attendance",ATT);on("sessions",SESS);on("comments",CMTS);on("notices",NOTICES);on("noticeReads",NREADS);on("plan",PLANS)}

/* ---------- vẽ lại: đếm lượt (khóa bộ nhớ đệm SM) + giữ ô đang nhập (data-keep) ---------- */
let RV=0;
const _renderV5=render;
render=function(){RV++;const a=document.activeElement,keep=a&&a.id&&a.dataset&&a.dataset.keep!=null?{id:a.id,v:a.value,ss:a.selectionStart,se:a.selectionEnd}:null;
  _renderV5();
  if(keep){const el=document.getElementById(keep.id);if(el&&!el.disabled){if("value" in el&&el.value!==keep.v)el.value=keep.v;el.focus({preventScroll:true});try{el.setSelectionRange(keep.ss,keep.se)}catch(e){}}}};

/* ---------- người nhận thông báo (giống noticeFor trong js/store/local.js và SQL notice_for_me) ---------- */
function noticeTo(u,n){if(!u||!n)return false;if(n.by===u.id)return false;const sc=n.scope||{},r=u.role;
  if(r==="admin"||r==="principal")return sc.type==="all"&&!(n.roles||[]).length;
  if(sc.type==="users"){const ids=sc.uids||[];return ids.includes(u.id)||(u.childIds||[]).some(k=>ids.includes(k))}
  if((n.roles||[]).length&&!n.roles.includes(r))return false;
  if(sc.type==="all")return true;
  const mine=r==="parent"?[...new Set((u.childIds||[]).flatMap(k=>{const x=USERS[k];return x?x.classIds||[]:[]}).concat(Object.values(CLASSES).filter(c=>(u.childIds||[]).some(k=>(c.studentIds||[]).includes(k))).map(c=>c.id)))]
    :Object.values(CLASSES).filter(c=>(u.classIds||[]).includes(c.id)||(c.teacherIds||[]).includes(u.id)||(c.studentIds||[]).includes(u.id)).map(c=>c.id);
  if(sc.type==="class")return mine.includes(sc.classId);
  if(sc.type==="grade")return mine.some(c=>CLASSES[c]&&+CLASSES[c].grade===+sc.grade);
  return false}
function myReads(){const u=meUser();return (u&&NREADS[u.id]&&NREADS[u.id].ids)||{}}
function myNotices(){const u=meUser();if(!u)return [];return Object.values(NOTICES).filter(n=>noticeTo(u,n)).sort((a,b)=>(b.at||0)-(a.at||0))}
function unreadNotices(){const r=myReads();return myNotices().filter(n=>!r[n.id])}
function markRead(ids){const u=meUser();if(!u||!ids.length)return;const cur=Object.assign({},myReads());let ch=false;ids.forEach(i=>{if(!cur[i]){cur[i]=Date.now();ch=true}});
  if(ch)sdb().doc("noticeReads/"+u.id).set({uid:u.id,ids:cur}).catch(e=>console.warn(e))}
function ntScopeText(n){const sc=n.scope||{},R={student:"học sinh",parent:"phụ huynh",teacher:"giáo viên"};const who=(n.roles||[]).length?" · "+n.roles.map(r=>R[r]||r).join(", "):"";
  if(sc.type==="all")return "Toàn trung tâm"+who;if(sc.type==="grade")return "Khối "+sc.grade+who;if(sc.type==="class")return (CLASSES[sc.classId]?CLASSES[sc.classId].name:sc.classId)+who;
  if(sc.type==="users")return (sc.uids||[]).length+" học sinh (và phụ huynh)";return ""}

/* ---------- bell trên khung ---------- */
function bellBtn(){if(!S.who||S.who.preview)return "";const n=unreadNotices().length;
  return `<button class="navi bellbtn" data-act="nt-inbox" title="Thông báo" aria-label="Thông báo${n?": "+n+" chưa đọc":""}"><span class="ni">${icn("bell")}${n?`<b class="bdot">${n>9?"9+":n}</b>`:""}</span><span class="nl">Thông báo</span></button>`}
function noticeItem(n,read,open){const by=n.byName||(USERS[n.by]||{}).name||"";
  return `<article class="ntc${read?"":" unread"}${open?" open":""}" id="nt-${esc(n.id)}"><button class="ntc-h" data-act="nt-open" data-id="${esc(n.id)}" aria-expanded="${!!open}"><span class="ntdot" aria-hidden="true"></span><span class="ntt"><b>${esc(n.title||"Thông báo")}</b><small>${esc(by)}${by?" · ":""}${fmtDate(n.at)} · ${esc(ntScopeText(n))}</small></span>${read?"":`<span class="pill">Mới</span>`}</button>
   ${open?`<div class="ntc-b">${esc(n.body||"").replace(/\n/g,"<br>")}</div>`:""}</article>`}
function vInbox(){const list=myNotices(),r=myReads(),op=S.ntOpen||{};const un=list.filter(n=>!r[n.id]).length;
  return `${header()}<button class="crumb" data-act="nt-back">← Quay lại</button>
  <section class="greet"><div><h1>Thông báo</h1><p>${list.length?un+" chưa đọc · "+list.length+" thông báo":"Chưa có thông báo nào."}</p></div>${un?`<div class="stbtns"><button class="btn ghost" data-act="nt-readall">Đánh dấu tất cả đã đọc</button></div>`:""}</section>
  <div class="ntlist">${list.map(n=>noticeItem(n,!!r[n.id],!!op[n.id])).join("")||`<div class="mempty"><b>Chưa có thông báo.</b><p>Thông báo của trung tâm, khối và lớp sẽ hiện ở đây.</p></div>`}</div>`}
V3_VIEWS.inbox=vInbox;
/* khối thông báo chưa đọc trên trang chủ */
function noticeStrip(){const un=unreadNotices();if(!un.length)return "";
  return `<section class="ntstrip" id="notices"><div class="sec-h"><h2>${icn("bell","sm")} Thông báo mới</h2><button class="linkbtn" data-act="nt-inbox">Xem tất cả</button></div>
   <div class="ntlist">${un.slice(0,3).map(n=>noticeItem(n,false,!!(S.ntOpen||{})[n.id])).join("")}</div></section>`}

/* ---------- kế hoạch năm học → "Sắp tới" ---------- */
function planEvents(grades,from,to){const P=plan();if(!P)return [];const out=[],gs=grades&&grades.length?new Set(grades.map(Number)):null;
  (P.terms||[]).forEach(t=>{if(t.start)out.push({date:t.start,kind:"term",title:"Bắt đầu "+t.name});if(t.end)out.push({date:t.end,kind:"term",title:"Kết thúc "+t.name})});
  (P.exams||[]).forEach(e=>{if(!e.date)return;if(gs&&!gs.has(+e.grade))return;out.push({date:e.date,kind:"exam",title:e.title+" · khối "+e.grade+(e.prog&&PROGS[e.prog]?" · "+PROGS[e.prog].name:"")})});
  (P.holidays||[]).forEach(h=>{if(h.from)out.push({date:h.from,to:h.to&&h.to!==h.from?h.to:null,kind:"off",title:h.name})});
  return out.filter(e=>(!from||(e.to||e.date)>=from)&&(!to||e.date<=to)).sort((a,b)=>a.date.localeCompare(b.date))}
function nextSessions(classIds,n){const today=isoD(),ids=new Set(classIds);return Object.values(SESS).filter(s=>ids.has(s.classId)&&s.date>=today&&s.status!=="taught").sort((a,b)=>(a.date+a.start).localeCompare(b.date+b.start)).slice(0,n||3)}
const EVK={exam:"Kiểm tra",off:"Ngày nghỉ, sự kiện",term:"Học kỳ",sess:"Buổi học"};
function upcomingHTML(grades,classIds,opt){opt=opt||{};const today=isoD(),to=isoAdd(today,opt.days||45);
  const ev=planEvents(grades,today,to).map(e=>Object.assign({},e)).concat(nextSessions(classIds||[],opt.sess||2).map(s=>({date:s.date,kind:"sess",title:(CLASSES[s.classId]?CLASSES[s.classId].name+": ":"")+(s.title||"Buổi học"),time:s.start}))).sort((a,b)=>a.date.localeCompare(b.date)).slice(0,opt.max||6);
  return `<section class="upc" id="upcoming"><div class="sec-h"><h2>Sắp tới</h2>${plan()?`<p>Năm học ${esc(plan().year||"")}</p>`:""}</div>
   ${ev.length?`<ol class="upl">${ev.map(e=>{const dd=Math.round((new Date(e.date+"T00:00")-new Date(today+"T00:00"))/DAY);
     return `<li class="up-${e.kind}"><span class="upd"><b>${dm(e.date)}</b><small>${dd===0?"Hôm nay":dd===1?"Ngày mai":dd>0?dd+" ngày nữa":"Đang diễn ra"}</small></span><span class="upt"><b>${esc(e.title)}</b><small>${EVK[e.kind]}${e.time?" · "+esc(e.time):""}${e.to?" · đến "+dm(e.to):""}</small></span></li>`}).join("")}</ol>`
     :`<p class="muted small">Không có lịch trong ${opt.days||45} ngày tới.</p>`}</section>`}

/* ---------- điểm danh ---------- */
const ATS={p:"Có mặt",e:"Vắng có phép",u:"Vắng không phép",l:"Đi muộn"};
const ATS_S={p:"C",e:"P",u:"K",l:"M"};
function attOf(uid){return Object.values(ATT).filter(a=>a.uid===uid).sort((a,b)=>b.date.localeCompare(a.date))}
function attCount(list){const c={p:0,e:0,u:0,l:0,n:list.length};list.forEach(a=>{if(c[a.s]!=null)c[a.s]++});c.rate=c.n?(c.p+c.l)/c.n:null;return c}
function attSummaryHTML(uid,from){const L=attOf(uid).filter(a=>!from||a.date>=from),c=attCount(L);if(!L.length)return `<p class="muted small">Chưa có dữ liệu điểm danh.</p>`;
  return `<div class="attsum"><span class="att p"><b>${c.p}</b> có mặt</span><span class="att l"><b>${c.l}</b> muộn</span><span class="att e"><b>${c.e}</b> vắng có phép</span><span class="att u"><b>${c.u}</b> vắng không phép</span></div>
   <ul class="attlist">${L.slice(0,6).map(a=>`<li><span>${dowName(a.date)}, ${dmy(a.date)}</span><span class="attb ${a.s}">${ATS[a.s]||a.s}</span>${a.note?`<small class="muted">${esc(a.note)}</small>`:""}</li>`).join("")}</ul>`}

/* ---------- nhận xét ---------- */
function periodKey(kind,t){if(kind==="month"){const d=new Date(t==null?Date.now():t);return "M:"+d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")}return "W:"+isoD(weekStart(t==null?Date.now():t))}
function periodName(key){if(!key)return "";if(key.startsWith("M:")){const p=key.slice(2).split("-");return "tháng "+(+p[1])+"/"+p[0]}const s=key.slice(2);return "tuần "+dm(s)+" – "+dm(isoAdd(s,6))}
function commentsOf(uid){return Object.values(CMTS).filter(c=>c.kind!=="teacher"&&c.uid===uid&&c.text).sort((a,b)=>(b.at||0)-(a.at||0))}
function commentListHTML(list,max){return list.length?`<ul class="cmlist">${list.slice(0,max||4).map(c=>`<li><p>“${esc(c.text)}”</p><small class="muted">${esc(c.byName||(USERS[c.by]||{}).name||"")} · nhận xét ${esc(periodName(c.key))}</small></li>`).join("")}</ul>`:`<p class="muted small">Chưa có nhận xét.</p>`}

/* ---------- điểm số chuẩn hóa thang 10 ---------- */
function needsGrading(s){return (s.kind==="exam"&&s.essayMax&&!GRADES[s.id])||(s.kind==="project"&&(!GRADES[s.id]||(GRADES[s.id].at||0)<s.at))}
function examKind(s){return s.deot?"deot":/^gk/.test(String(s.examId))?"gk":"ck"}
/* kt: kiểm tra chương (tốt nhất); deot/gk/ck: lần nộp tốt nhất đã có điểm, quy về thang 10 (2 chữ số thập phân) */
function scoresFrom(p,subs){const out=[];
  Object.entries(p.tests||{}).forEach(([key,t])=>{const at=(t.attempts||[]);if(!at.length)return;const m=key.match(/^(toan|tin)-(\d+)-ch(\d+)$/);
    out.push({kind:"kt",key,prog:m?m[1]:"",grade:m?+m[2]:0,ch:m?+m[3]:0,title:"Kiểm tra "+(m?chLow(m[1],+m[3]):key)+(m?" · "+PROGS[m[1]].name+" "+m[2]:""),v:+t.best||0,at:at[at.length-1].at||0})});
  const best={};(subs||[]).forEach(s=>{if(s.kind!=="exam"||!s.max)return;const tot=examTotal(s),v=tot!=null?tot:(s.essayMax?null:s.auto);if(v==null)return;
    const v10=Math.round(v/s.max*1000)/100,o=best[s.examKey];if(!o||v10>o.v)best[s.examKey]={kind:examKind(s),key:s.examKey,prog:s.prog,grade:s.grade,examId:s.examId,deot:s.deot,title:(s.examTitle||s.examId)+(s.deot?"":" · "+(PROGS[s.prog]?PROGS[s.prog].name:"")+" "+s.grade),v:v10,at:Math.max(s.at||0,o?o.at:0)}});
  return out.concat(Object.values(best)).sort((a,b)=>a.at-b.at)}
const chLow=(prog,ch)=>chLabel(prog,ch).replace(/^Chương/,"chương").replace(/^Chủ đề/,"chủ đề");
const mean=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:null;

/* ---------- MÔ HÌNH TOÀN TRUNG TÂM (một lần mỗi lượt vẽ) ---------- */
let _SM=null,_SMk=-1;
function SM(){if(_SM&&_SMk===RV)return _SM;_SMk=RV;return _SM=buildSM()}
function buildSM(){const now=Date.now(),today=isoD(now),ws=weekStart(now),d7=now-7*DAY;
  const users=Object.values(USERS),studs=users.filter(u=>u.role==="student"),teachers=users.filter(u=>u.role==="teacher"),cls=classList();
  const kidCls={},clsKids={};cls.forEach(c=>{clsKids[c.id]=classStudents(c);clsKids[c.id].forEach(k=>{(kidCls[k.id]=kidCls[k.id]||[]).push(c)})});
  const subsBy={};Object.values(SUBS).forEach(s=>{(subsBy[s.uid]=subsBy[s.uid]||[]).push(s)});
  const attBy={};Object.values(ATT).forEach(a=>{(attBy[a.uid]=attBy[a.uid]||[]).push(a)});
  const seqC={},seqOf=(prog,g)=>{const k=prog+g;return seqC[k]||(seqC[k]=treeSeq(prog,g))};
  /* hoạt động 28 ngày */
  const d0=new Date(now);d0.setHours(0,0,0,0);const start=d0.getTime()-27*DAY,days=[...Array(28)].map((_,i)=>({t:start+i*DAY,n:0,act:new Set()}));
  const ST={};
  studs.forEach(u=>{const p=progOf(u.id),k=kidById(u.id)||kidFromUser(u),done=p.done||{};let wk=0,lastDone=0;
    Object.values(done).forEach(t=>{if(t>=ws)wk++;if(t>lastDone)lastDone=t;if(t>=start){const i=Math.floor((t-start)/DAY);if(days[i]){days[i].n++;days[i].act.add(u.id)}}});
    const last=Math.max(p.last||0,lastDone)||null,sc=scoresFrom(p,subsBy[u.id]),ent=asgEntries(k,"all"),over=ent.filter(x=>!x.done&&x.a.due&&x.a.due<today).length;
    const att=attCount(attBy[u.id]||[]),avg=mean(sc.map(x=>x.v)),lastSc=sc.length?sc[sc.length-1]:null,cl=kidCls[u.id]||[];
    const alerts=[];if(cl.length){if(!last||last<d7)alerts.push({id:"idle",t:last?"Không học "+Math.floor((now-last)/DAY)+" ngày":"Chưa học lần nào"});
      if(over>=2)alerts.push({id:"over",t:over+" bài quá hạn"});if(lastSc&&lastSc.v<5)alerts.push({id:"low",t:"Điểm kiểm tra gần nhất "+fmtPt(lastSc.v)});}
    const grade=(cl.find(c=>c.grade)||{}).grade||kidGrade(k);
    ST[u.id]={u,k,p,classes:cl,grade,scores:sc,avg,last,wk,ent,over,att,alerts,level:Math.min(2,alerts.length),
      pct:(progs=>{const r=progs.map(pr=>{const q=seqOf(pr,grade);return q.length?q.filter(L=>done[L.id]).length/q.length:null}).filter(x=>x!=null);return r.length?mean(r):0})(cl.length?[...new Set(cl.flatMap(c=>classProgs(c)))]:["toan"])}});
  const CL={};cls.forEach(c=>{const ks=clsKids[c.id].map(k=>ST[k.id]).filter(Boolean);let tot=0,dn=0;ks.forEach(s=>s.ent.forEach(x=>{if(x.a.classId!==c.id)return;tot++;if(x.done)dn++}));
    CL[c.id]={c,ks,teachers:(c.teacherIds||[]).map(t=>USERS[t]).filter(Boolean),pct:ks.length?mean(ks.map(s=>s.pct)):null,avg:mean(ks.map(s=>s.avg).filter(v=>v!=null)),
      rate:tot?dn/tot:null,tot,asgN:Object.values(ASSIGNMENTS).filter(a=>a.classId===c.id).length,act7:ks.filter(s=>s.last&&s.last>=d7).length}});
  const allAt=[];const TE={};
  teachers.forEach(t=>{const tc=cls.filter(c=>(c.teacherIds||[]).includes(t.id)||(t.classIds||[]).includes(c.id)),tcs=new Set(tc.map(c=>c.id));
    const asg=Object.values(ASSIGNMENTS).filter(a=>a.by===t.id||(!a.by&&tcs.has(a.classId)));
    const pend=[],seen=new Set();tc.forEach(c=>{const ids=new Set(clsKids[c.id].map(k=>k.id));Object.values(SUBS).forEach(s=>{if(ids.has(s.uid)&&!seen.has(s.id)&&needsGrading(s)){seen.add(s.id);pend.push(s)}})});
    const gs=Object.values(GRADES).filter(g=>g.by===t.id),durs=gs.map(g=>{const s=SUBS[g.sub||g.id];return s&&g.at&&s.at&&g.at>=s.at?g.at-s.at:null}).filter(x=>x!=null);
    let last=0;const bump=x=>{if(x&&x>last)last=x};asg.forEach(a=>bump(a.createdAt));gs.forEach(g=>bump(g.at));
    [SESS,ATT,CMTS,NOTICES,GB].forEach(O=>Object.values(O).forEach(d=>{if(d.by===t.id)bump(d.taughtAt||d.at||d.updatedAt||d.createdAt)}));
    TE[t.id]={t,classes:tc,asgN:asg.length,pend,old:pend.filter(s=>now-(s.at||0)>3*DAY),avgGrade:durs.length?mean(durs):null,graded:gs.length,last:last||null}});
  const allSc=[];studs.forEach(u=>ST[u.id].scores.forEach(x=>allSc.push(x.v)));
  const K={students:studs.length,teachers:teachers.length,classes:cls.length,active7:studs.filter(u=>ST[u.id].last&&ST[u.id].last>=d7).length,
    weekParts:studs.reduce((a,u)=>a+ST[u.id].wk,0),avgScore:mean(allSc),nScores:allSc.length};
  return {now,today,ws,ST,CL,TE,K,days:days.map(d=>({t:d.t,n:d.n,act:d.act.size})),
    attention:{students:studs.map(u=>ST[u.id]).filter(s=>s.alerts.length).sort((a,b)=>b.level-a.level||String(a.u.name).localeCompare(String(b.u.name),"vi")),
      classes:cls.map(c=>CL[c.id]).filter(x=>x.rate!=null&&x.rate<0.5),teachers:teachers.map(t=>TE[t.id]).filter(x=>x.old.length)}}}

/* ---------- biểu đồ hoạt động 28 ngày (SVG tự vẽ, một chuỗi, không thư viện) ---------- */
function activityChart(days){const nar=(window.innerWidth||1280)<600,W=nar?340:640,H=nar?170:180,pl=34,pr=8,pt=14,pb=34,iw=W-pl-pr,ih=H-pt-pb,n=days.length,max=Math.max(4,...days.map(d=>d.n)),
  step=max<=8?2:max<=20?5:max<=50?10:Math.ceil(max/50)*10,top=Math.ceil(max/step)*step,bw=iw/n,gap=2,y=v=>pt+ih-ih*v/top;
  const grid=[];for(let v=0;v<=top;v+=step)grid.push(`<line x1="${pl}" x2="${W-pr}" y1="${y(v)}" y2="${y(v)}" class="cg${v?"":" base"}"/><text x="${pl-6}" y="${y(v)+4}" class="cl" text-anchor="end">${v}</text>`);
  const bars=days.map((d,i)=>{const x=pl+i*bw+gap/2,h=ih*d.n/top,yy=pt+ih-h,ds=isoD(d.t),r=Math.min(4,h/2,(bw-gap)/2);
    const path=h>0?`M${x},${pt+ih}V${yy+r}Q${x},${yy} ${x+r},${yy}H${x+bw-gap-r}Q${x+bw-gap},${yy} ${x+bw-gap},${yy+r}V${pt+ih}Z`:"";
    return `<g class="cb${i===n-1?" today":""}" tabindex="-1"><rect x="${pl+i*bw}" y="${pt}" width="${bw}" height="${ih}" class="hit"/>${path?`<path d="${path}"/>`:""}<title>${dowName(ds)} ${dmy(ds)}: ${d.n} phần hoàn thành · ${d.act} học sinh học</title></g>`}).join("");
  const wl=[0,7,14,21].map(i=>`<text x="${pl+i*bw+2}" y="${H-12}" class="cl">${dm(isoD(days[i].t))}</text>${i?`<line x1="${pl+i*bw}" x2="${pl+i*bw}" y1="${pt}" y2="${pt+ih}" class="cw"/>`:""}`).join("");
  const tot=days.reduce((a,d)=>a+d.n,0),wk=[0,1,2,3].map(w=>days.slice(w*7,w*7+7).reduce((a,d)=>a+d.n,0));
  return `<figure class="actchart"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Số phần học hoàn thành mỗi ngày trong 28 ngày qua: tổng ${tot}; theo tuần ${wk.join(", ")}.">${grid.join("")}${wl}${bars}</svg>
   <figcaption><span>4 tuần: ${wk.map((v,i)=>`<b>${v}</b>${i<3?" · ":""}`).join("")} phần</span><details class="noprint"><summary>Xem dạng bảng</summary><div class="ptable"><table><thead><tr><th>Ngày</th><th>Phần hoàn thành</th><th>Học sinh học</th></tr></thead><tbody>${days.slice().reverse().map(d=>`<tr><td>${dowName(isoD(d.t))} ${dmy(isoD(d.t))}</td><td class="num">${d.n}</td><td class="num">${d.act}</td></tr>`).join("")}</tbody></table></div></details></figcaption></figure>`}

/* ---------- HIỆU TRƯỞNG ---------- */
const HQ=()=>S.hq||(S.hq={cls:null,csub:"grid",stu:null,q:"",fg:"",fc:"",fl:"",rp:{per:"week",off:0,scope:"all"},msg:"",msgKind:""});
const PRINCIPAL_TABS=[["hq","Tổng quan"],["hclasses","Lớp học"],["teachers","Giáo viên"],["students","Học sinh"],["reports","Báo cáo"],["notices","Thông báo"],["plan","Kế hoạch năm học"]];
function lvPill(l){return l>=2?`<span class="lvp hi">Cần can thiệp</span>`:l===1?`<span class="lvp mid">Cần theo dõi</span>`:`<span class="lvp ok">Ổn</span>`}
function stuLink(s){return `<button class="linkbtn" data-act="hq-stu" data-id="${esc(s.u.id)}">${esc(s.u.name)}</button>`}
function vHQ(){const M=SM(),K=M.K,A=M.attention,P=plan();
  const rank=Object.values(M.CL).sort((a,b)=>(b.pct||0)-(a.pct||0));
  return `<section class="greet"><div><h1>Tổng quan trung tâm</h1><p>${esc(centerName())}${P?" · năm học "+esc(P.year||""):""} · số liệu đến ${fmtDate(M.now)}</p></div>
    <div class="stbtns noprint"><button class="btn ghost" data-act="ptab" data-id="reports">${icn("file")}Báo cáo</button><button class="btn" data-act="ptab" data-id="notices">${icn("bell")}Gửi thông báo</button></div></section>
  <div class="kpis" id="hq-kpis">
   <div class="stat" data-k="students"><b>${K.students}</b><span>học sinh</span></div><div class="stat" data-k="teachers"><b>${K.teachers}</b><span>giáo viên</span></div>
   <div class="stat" data-k="classes"><b>${K.classes}</b><span>lớp</span></div><div class="stat" data-k="active7"><b>${K.active7}</b><span>học sinh học trong 7 ngày</span></div>
   <div class="stat" data-k="weekParts"><b>${K.weekParts}</b><span>phần hoàn thành tuần này</span></div><div class="stat" data-k="avgScore"><b>${fmt1(K.avgScore)}</b><span>điểm kiểm tra TB${K.nScores?" ("+K.nScores+" bài)":""}</span></div></div>
  <div class="hqgrid"><div class="hqmain">
   <section class="stbox hqchart"><div class="sec-h"><h2>Hoạt động 4 tuần</h2><p>Phần học hoàn thành mỗi ngày, toàn trung tâm</p></div>${activityChart(M.days)}</section>
   <section><div class="sec-h"><h2>Xếp hạng lớp</h2><p>Tiến độ = phần đã xong / phần của chương trình lớp</p></div>
    <div class="ptable"><table id="hq-rank"><thead><tr><th>#</th><th>Lớp</th><th>Sĩ số</th><th>Tiến độ</th><th>Điểm TB</th><th>Nộp bài giao</th><th>Học 7 ngày</th></tr></thead>
    <tbody>${rank.map((x,i)=>`<tr data-c="${esc(x.c.id)}"><td class="num">${i+1}</td><td><button class="linkbtn" data-act="hq-cls" data-id="${esc(x.c.id)}">${esc(x.c.name||x.c.id)}</button></td><td class="num">${x.ks.length}</td>
      <td><span class="pbar"><span class="bar"><i style="width:${Math.round((x.pct||0)*100)}%"></i></span><b>${pctS(x.pct)}</b></span></td><td class="num">${fmt1(x.avg)}</td><td class="num${x.rate!=null&&x.rate<.5?" bad":""}">${x.rate==null?"—":pctS(x.rate)}</td><td class="num">${x.act7}/${x.ks.length}</td></tr>`).join("")}</tbody></table></div></section></div>
   <aside class="hqside"><section class="stbox attn" id="hq-attn"><div class="sec-h"><h2>Cần chú ý</h2><p>${A.students.length} học sinh · ${A.classes.length} lớp · ${A.teachers.length} giáo viên</p></div>
    ${A.students.length?`<ul class="attl">${A.students.slice(0,12).map(s=>`<li>${lvPill(s.level)}<span>${stuLink(s)}<small>${esc(s.classes.map(c=>c.name||c.id).join(", "))} · ${s.alerts.map(a=>esc(a.t)).join(" · ")}</small></span></li>`).join("")}</ul>${A.students.length>12?`<button class="linkbtn" data-act="hq-attn-all">Xem cả ${A.students.length} học sinh</button>`:""}`:`<p class="muted small">Không có học sinh cần chú ý.</p>`}
    ${A.classes.length?`<h3>Lớp nộp bài giao thấp</h3><ul class="attl">${A.classes.map(x=>`<li><span class="lvp mid">${pctS(x.rate)}</span><span><button class="linkbtn" data-act="hq-cls" data-id="${esc(x.c.id)}">${esc(x.c.name||x.c.id)}</button><small>${x.tot} lượt giao · dưới 50% đã nộp</small></span></li>`).join("")}</ul>`:""}
    ${A.teachers.length?`<h3>Bài chờ chấm quá 3 ngày</h3><ul class="attl">${A.teachers.map(x=>`<li><span class="lvp hi">${x.old.length}</span><span><button class="linkbtn" data-act="ptab" data-id="teachers">${esc(x.t.name)}</button><small>${esc(x.classes.map(c=>c.name||c.id).join(", "))}</small></span></li>`).join("")}</ul>`:""}</section>
   ${upcomingHTML(null,[],{days:30,max:5})}</aside></div>`}

/* --- Lớp học --- */
function vHQClasses(){const st=HQ();if(st.cls&&CLASSES[st.cls])return vHQClass(CLASSES[st.cls]);const M=SM();
  return `<section class="greet"><div><h1>Lớp học</h1><p>${Object.keys(M.CL).length} lớp · bấm tên lớp để xem bảng thành thạo, sổ điểm và điểm danh.</p></div></section>
  <div class="ptable"><table id="hq-classes"><thead><tr><th>Lớp</th><th>Khối</th><th>Sĩ số</th><th>Giáo viên</th><th>Chương trình</th><th>Tiến độ</th><th>Điểm TB</th><th>Nộp bài giao</th></tr></thead><tbody>
  ${Object.values(M.CL).map(x=>`<tr><td><button class="linkbtn" data-act="hq-cls" data-id="${esc(x.c.id)}"><b>${esc(x.c.name||x.c.id)}</b></button></td><td class="num">${x.c.grade||"—"}</td><td class="num">${x.ks.length}</td>
   <td class="wrap">${esc(x.teachers.map(t=>t.name).join(", ")||"—")}</td><td>${classProgs(x.c).map(p=>PROGS[p].name).concat((x.c.tracks||[]).map(t=>(trackById(t)||{}).title||t)).map(esc).join(", ")}</td>
   <td><span class="pbar"><span class="bar"><i style="width:${Math.round((x.pct||0)*100)}%"></i></span><b>${pctS(x.pct)}</b></span></td><td class="num">${fmt1(x.avg)}</td><td class="num">${x.rate==null?"—":pctS(x.rate)}</td></tr>`).join("")}</tbody></table></div>`}
function vHQClass(c){const st=HQ(),M=SM(),x=M.CL[c.id],kids=classStudents(c),sub=st.csub||"grid";
  const TABS=[["grid","Bảng thành thạo"],["gb","Sổ điểm"],["att","Điểm danh"],["stu","Học sinh"]];
  return `<button class="crumb" data-act="hq-cls-back">← Lớp học</button>
  <section class="greet"><div><h1>${esc(c.name||c.id)}${c.grade?` <small class="muted">· khối ${c.grade}</small>`:""}</h1><p>${kids.length} học sinh · giáo viên: ${esc(x.teachers.map(t=>t.name).join(", ")||"chưa gán")} · tiến độ ${pctS(x.pct)} · điểm TB ${fmt1(x.avg)}</p></div><span class="pill">Chỉ xem</span></section>
  <div class="tabs subtabs noprint" role="group" aria-label="Mục của lớp">${TABS.map(([id,n])=>`<button data-act="hq-csub" data-id="${id}" aria-pressed="${sub===id}">${n}</button>`).join("")}</div>
  ${sub==="grid"?`<div class="ro">${vGrid(c,kids)}</div>`:sub==="gb"?gbView(c,null,true):sub==="att"?attStatsHTML(c,true):
    `<div class="ptable"><table><thead><tr><th>Học sinh</th><th>Tiến độ</th><th>Điểm TB</th><th>Chuyên cần</th><th>Quá hạn</th><th>Mức</th></tr></thead><tbody>${x.ks.map(s=>`<tr><td>${stuLink(s)}</td><td class="num">${pctS(s.pct)}</td><td class="num">${fmt1(s.avg)}</td><td class="num">${s.att.n?pctS(s.att.rate):"—"}</td><td class="num">${s.over}</td><td>${lvPill(s.level)}</td></tr>`).join("")}</tbody></table></div>`}`}

/* --- Giáo viên --- */
function durText(ms){if(ms==null)return "—";const h=ms/36e5;return h<1?"dưới 1 giờ":h<48?Math.round(h)+" giờ":fmt1(h/24)+" ngày"}
function vHQTeachers(){const M=SM(),st=HQ(),me=meUser();const ts=Object.values(M.TE).sort((a,b)=>String(a.t.name).localeCompare(String(b.t.name),"vi"));
  return `<section class="greet"><div><h1>Giáo viên</h1><p>${ts.length} giáo viên · lớp phụ trách, giao bài, chấm bài và nhận xét của ${myRole()==="admin"?"ban giám hiệu":"hiệu trưởng"}.</p></div></section>${roleMsg(st)}
  <div class="tclist">${ts.map(x=>{const cms=Object.values(CMTS).filter(c=>c.kind==="teacher"&&c.tid===x.t.id).sort((a,b)=>(b.at||0)-(a.at||0));
    return `<article class="stbox tcard" id="tc-${esc(x.t.id)}"><div class="sthead"><div><h2>${esc(x.t.name)} <small class="muted">${esc(x.t.code||x.t.id)}</small></h2><small class="muted">${x.classes.length?esc(x.classes.map(c=>c.name||c.id).join(", ")):"Chưa phụ trách lớp nào"}</small></div><small class="muted">Hoạt động cuối: ${x.last?fmtDate(x.last):"chưa có"}</small></div>
     <div class="tcstats"><div><b>${x.asgN}</b><span>lần giao bài</span></div><div class="${x.old.length?"bad":""}"><b>${x.pend.length}</b><span>bài chờ chấm${x.old.length?" ("+x.old.length+" quá 3 ngày)":""}</span></div><div><b>${durText(x.avgGrade)}</b><span>thời gian chấm TB</span></div><div><b>${x.graded}</b><span>bài đã chấm</span></div></div>
     ${commentListHTML(cms,3)}
     <div class="tccm"><label class="sf"><span>Nhận xét của ${myRole()==="admin"?"quản trị":"hiệu trưởng"}</span><textarea id="tcm-${esc(x.t.id)}" data-keep rows="2" maxlength="600" placeholder="Ví dụ: chấm bài đúng hạn, nên giao thêm bài luyện theo dạng cho lớp."></textarea></label>
      <button class="btn small" data-act="hq-tcm" data-id="${esc(x.t.id)}">Lưu nhận xét</button></div></article>`}).join("")||`<p class="muted">Chưa có giáo viên.</p>`}</div>`}

/* --- Học sinh: tìm kiếm + hồ sơ --- */
function vHQStudents(){const st=HQ();if(st.stu&&USERS[st.stu])return vStuProfile(st.stu,"hq-stu-back");const M=SM(),q=(st.q||"").trim().toLowerCase();
  const all=Object.values(M.ST),grades=[...new Set(all.map(s=>s.grade).filter(Boolean))].sort((a,b)=>a-b);
  const list=all.filter(s=>(!q||(String(s.u.name)+" "+(s.u.code||s.u.id)).toLowerCase().includes(q))&&(!st.fg||+s.grade===+st.fg)&&(!st.fc||s.classes.some(c=>c.id===st.fc))&&(st.fl===""||st.fl==null||s.level===+st.fl))
    .sort((a,b)=>String(a.u.name).localeCompare(String(b.u.name),"vi"));
  return `<section class="greet"><div><h1>Học sinh</h1><p>${all.length} học sinh toàn trung tâm · ${all.filter(s=>s.level).length} cần chú ý</p></div></section>
  <div class="sfrow filt noprint"><label class="sf"><span>Tìm theo tên hoặc mã</span><input type="search" id="hq-q" data-keep value="${esc(st.q||"")}" placeholder="Ví dụ: Khang, hs071" autocomplete="off"></label>
   <label class="sf"><span>Khối</span><select data-act="hq-f" data-f="fg"><option value="">Tất cả</option>${grades.map(g=>`<option value="${g}" ${+st.fg===g?"selected":""}>Khối ${g}</option>`).join("")}</select></label>
   <label class="sf"><span>Lớp</span><select data-act="hq-f" data-f="fc"><option value="">Tất cả</option>${classList().map(c=>`<option value="${esc(c.id)}" ${st.fc===c.id?"selected":""}>${esc(c.name||c.id)}</option>`).join("")}</select></label>
   <label class="sf"><span>Mức cảnh báo</span><select data-act="hq-f" data-f="fl"><option value="">Tất cả</option><option value="0" ${st.fl==="0"?"selected":""}>Ổn</option><option value="1" ${st.fl==="1"?"selected":""}>Cần theo dõi</option><option value="2" ${st.fl==="2"?"selected":""}>Cần can thiệp</option></select></label></div>
  <p class="muted small" id="hq-count">${list.length} kết quả</p>
  ${(()=>{/* v6 MWG break-up-long-tasks: 300+ học sinh → vẽ ngay 120 dòng đầu, phần còn lại nối thêm từng đợt, nhường luồng chính (scheduler.yield) */
    const row=s=>`<tr data-u="${esc(s.u.id)}"><td>${stuLink(s)} <small class="muted">${esc(s.u.code||s.u.id)}</small></td><td>${esc(s.classes.map(c=>c.name||c.id).join(", ")||"—")}</td><td class="num">${pctS(s.pct)}</td><td class="num">${fmt1(s.avg)}</td><td class="num">${s.att.n?pctS(s.att.rate):"—"}</td><td>${s.last?fmtDate(s.last):"—"}</td><td>${lvPill(s.level)}${s.alerts.length?`<small class="muted"> ${esc(s.alerts.map(a=>a.t).join(" · "))}</small>`:""}</td></tr>`;
    const lazy=typeof MWG!=="undefined",head=lazy?list.slice(0,120):list,rest=lazy?list.slice(120):[];
    const tok=(window.__rowTok=(window.__rowTok||0)+1);if(rest.length)MWG.later(()=>MWG.appendRows("hq-stus",rest,row,"hq-more",tok));
    return `<div class="ptable"><table id="hq-stus" data-tok="${tok}"><thead><tr><th>Học sinh</th><th>Lớp</th><th>Tiến độ</th><th>Điểm TB</th><th>Chuyên cần</th><th>Học gần nhất</th><th>Mức</th></tr></thead><tbody>
   ${head.map(row).join("")||`<tr><td colspan="7" class="muted">Không có học sinh phù hợp.</td></tr>`}</tbody></table></div>${rest.length?`<p class="muted small" id="hq-more" role="status">Đang hiện thêm ${rest.length} học sinh…</p>`:""}`})()}`}
/* hồ sơ học sinh: dùng chung cho hiệu trưởng, quản trị, giáo viên */
function vStuProfile(uid,backAct){const M=SM(),s=M.ST[uid];if(!s)return `<p class="muted">Không tìm thấy học sinh.</p>`;const u=s.u,k=s.k,p=s.p;
  const parents=Object.values(USERS).filter(x=>x.role==="parent"&&(x.childIds||[]).includes(uid));
  const progs=s.classes.length?[...new Set(s.classes.flatMap(c=>classProgs(c)))]:["toan"];
  const mdist=pr=>{const T=treeOf(pr,s.grade),seq=treeSeq(pr,s.grade),c={none:0,tried:0,familiar:0,proficient:0,mastered:0};seq.forEach(L=>{c[mLevel(uid,L.id)]++});
    return {T,seq,c,done:seq.filter(L=>(p.done||{})[L.id]).length}};
  return `<button class="crumb" data-act="${backAct}">← Danh sách học sinh</button>
  <section class="greet prof"><div class="profh">${ava(k)}<div><h1>${esc(u.name)}</h1><p>${esc(u.code||u.id)} · ${esc(s.classes.map(c=>c.name||c.id).join(", ")||"chưa xếp lớp")} · khối ${s.grade}${u.birthYear?" · sinh năm "+u.birthYear:""}</p></div></div>
   <div class="stars"><div class="stat"><b>${pctS(s.pct)}</b><span>tiến độ</span></div><div class="stat"><b>${fmt1(s.avg)}</b><span>điểm TB</span></div><div class="stat"><b>${s.att.n?pctS(s.att.rate):"—"}</b><span>chuyên cần</span></div><div class="stat"><b>${s.over}</b><span>bài quá hạn</span></div></div></section>
  ${s.alerts.length?`<p class="stmsg bad" role="status">${lvPill(s.level)} ${esc(s.alerts.map(a=>a.t).join(" · "))}</p>`:""}
  <div class="profgrid">
   <section class="stbox"><h2>Tiến độ từng môn</h2>${progs.map(pr=>{const D=mdist(pr),n=D.seq.length||1;
     return `<div class="profprog"><div class="pph"><b>${PROGS[pr].name} lớp ${s.grade}</b><small class="muted">${D.done}/${D.seq.length} phần · học gần nhất ${s.last?fmtDate(s.last):"—"}</small></div>
      <div class="mstack" role="img" aria-label="Mức thành thạo: ${MLV.map(m=>m.name+" "+D.c[m.id]).join(", ")}">${MLV.slice().reverse().map(m=>D.c[m.id]?`<i class="m-${m.id}" style="flex:${D.c[m.id]}" title="${m.name}: ${D.c[m.id]}"></i>`:"").join("")}</div>
      <ul class="mleg">${MLV.slice().reverse().map(m=>`<li><span class="msq m-${m.id}"></span>${m.name} <b>${D.c[m.id]}</b></li>`).join("")}</ul>
      <ul class="chm">${treeChapters(D.T).filter((c,i,a)=>a.findIndex(x=>x.ch===c.ch)===i).map(c=>{const ps=chParts(D.T,c.ch);if(!ps.length)return "";const m=mAvg(uid,ps);
        return `<li><span>${esc(chShort(pr,c))}</span><span class="mbar"><i style="width:${Math.round(m*100)}%"></i></span><small>${Math.round(m*100)}%</small></li>`}).join("")}</ul></div>`}).join("")}</section>
   <section class="stbox"><h2>Điểm kiểm tra và đề</h2>${s.scores.length?`<div class="ptable flat"><table><thead><tr><th>Bài</th><th>Ngày</th><th>Điểm</th></tr></thead><tbody>${s.scores.slice().reverse().map(x=>`<tr><td class="wrap">${esc(x.title)}</td><td>${fmtDay(x.at)}</td><td class="num${x.v<5?" bad":""}"><b>${fmtPt(x.v)}</b>/10</td></tr>`).join("")}</tbody></table></div>`:`<p class="muted small">Chưa có bài kiểm tra.</p>`}
    ${(()=>{const pend=Object.values(SUBS).filter(x=>x.uid===uid&&needsGrading(x));return pend.length?`<p class="muted small">${pend.length} bài đang chờ giáo viên chấm.</p>`:""})()}</section>
   ${typeof plProfileHTML==="function"?plProfileHTML(uid):""}
   <section class="stbox"><h2>Điểm danh</h2>${attSummaryHTML(uid)}</section>
   <section class="stbox"><h2>Nhận xét của giáo viên</h2>${commentListHTML(commentsOf(uid).concat(Object.values(GRADES).filter(g=>g.uid===uid&&g.comment).map(g=>({text:g.comment,byName:g.byName,key:"",at:g.at}))).sort((a,b)=>(b.at||0)-(a.at||0)).map(c=>Object.assign({},c,{key:c.key||""})),5)}</section>
   <section class="stbox"><h2>Phụ huynh</h2>${parents.length?`<ul class="plist">${parents.map(x=>`<li><b>${esc(x.name)}</b> <small class="muted">${esc(x.code||x.id)}</small></li>`).join("")}</ul>`:`<p class="muted small">Chưa gắn tài khoản phụ huynh.</p>`}</section>
  </div>`}

/* --- Báo cáo tuần/tháng --- */
function rpRange(per,off){const now=new Date();if(per==="month"){const a=new Date(now.getFullYear(),now.getMonth()-off,1),b=new Date(now.getFullYear(),now.getMonth()-off+1,1);return {from:a.getTime(),to:b.getTime()-1,name:"Tháng "+(a.getMonth()+1)+"/"+a.getFullYear()}}
  const ws=weekStart(Date.now()-off*7*DAY);return {from:ws,to:ws+7*DAY-1,name:"Tuần "+dmy(isoD(ws))+" – "+dmy(isoD(ws+6*DAY))}}
function rpData(){const st=HQ(),R=st.rp,M=SM(),rg=rpRange(R.per,R.off),fi=isoD(rg.from),ti=isoD(rg.to);
  const ks=(R.scope==="all"?Object.values(M.ST).filter(s=>s.classes.length):(M.CL[R.scope]?M.CL[R.scope].ks:[])).slice().sort((a,b)=>String((a.classes[0]||{}).name||"").localeCompare(String((b.classes[0]||{}).name||""),"vi")||String(a.u.name).localeCompare(String(b.u.name),"vi"));
  const rows=ks.map(s=>{const parts=Object.values(s.p.done||{}).filter(t=>t>=rg.from&&t<=rg.to).length,sc=s.scores.filter(x=>x.at>=rg.from&&x.at<=rg.to),
    att=attCount(Object.values(ATT).filter(a=>a.uid===s.u.id&&a.date>=fi&&a.date<=ti));return {s,parts,sc,avg:mean(sc.map(x=>x.v)),att}});
  return {rg,rows,R}}
function vHQReports(){const st=HQ(),D=rpData(),R=D.R,cls=classList();
  const byClass=R.scope==="all"?cls.map(c=>{const rs=D.rows.filter(r=>r.s.classes.some(x=>x.id===c.id));return {c,n:rs.length,parts:rs.reduce((a,r)=>a+r.parts,0),avg:mean(rs.map(r=>r.avg).filter(v=>v!=null)),att:attCount([]).n,
    p:rs.reduce((a,r)=>a+r.att.p+r.att.l,0),t:rs.reduce((a,r)=>a+r.att.n,0),act:rs.filter(r=>r.parts).length}}):[];
  const tot={parts:D.rows.reduce((a,r)=>a+r.parts,0),avg:mean(D.rows.map(r=>r.avg).filter(v=>v!=null)),p:D.rows.reduce((a,r)=>a+r.att.p+r.att.l,0),t:D.rows.reduce((a,r)=>a+r.att.n,0),act:D.rows.filter(r=>r.parts).length};
  const scopeName=R.scope==="all"?"Toàn trung tâm":(CLASSES[R.scope]||{}).name||R.scope;
  return `<section class="greet noprint"><div><h1>Báo cáo</h1><p>Tổng hợp tiến độ, bảng điểm và điểm danh theo tuần hoặc tháng. In trực tiếp hoặc xuất CSV (mở bằng Excel).</p></div>
   <div class="stbtns"><button class="btn ghost" data-act="hq-rp-csv">${icn("download")}Xuất CSV</button><button class="btn" data-act="print">${icn("printer")}In báo cáo</button></div></section>
  <div class="sfrow filt noprint"><div class="sf"><span>Kỳ báo cáo</span><div class="tabs" role="group" aria-label="Kỳ báo cáo"><button data-act="hq-rp" data-k="per" data-v="week" aria-pressed="${R.per==="week"}">Tuần</button><button data-act="hq-rp" data-k="per" data-v="month" aria-pressed="${R.per==="month"}">Tháng</button></div></div>
   <div class="sf"><span>Thời gian</span><div class="rpnav"><button class="btn ghost small" data-act="hq-rp" data-k="off" data-v="${R.off+1}" aria-label="Kỳ trước">${icn("chev-left")}</button><b id="rp-name">${esc(D.rg.name)}</b><button class="btn ghost small" data-act="hq-rp" data-k="off" data-v="${Math.max(0,R.off-1)}" ${R.off?"":"disabled"} aria-label="Kỳ sau">${icn("chev-right")}</button></div></div>
   <label class="sf"><span>Phạm vi</span><select data-act="hq-rp-scope"><option value="all">Toàn trung tâm</option>${cls.map(c=>`<option value="${esc(c.id)}" ${R.scope===c.id?"selected":""}>${esc(c.name||c.id)}</option>`).join("")}</select></label></div>
  <article class="report" id="report"><header class="rphead"><div><small>${esc(centerName())}</small><h2>Báo cáo ${R.per==="week"?"tuần":"tháng"} · ${esc(scopeName)}</h2><p>${esc(D.rg.name)} · lập ngày ${dmy(isoD())}</p></div></header>
   <div class="kpis rpk"><div class="stat"><b>${D.rows.length}</b><span>học sinh</span></div><div class="stat"><b>${tot.act}</b><span>có học trong kỳ</span></div><div class="stat"><b>${tot.parts}</b><span>phần hoàn thành</span></div><div class="stat"><b>${fmt1(tot.avg)}</b><span>điểm TB trong kỳ</span></div><div class="stat"><b>${tot.t?pctS(tot.p/tot.t):"—"}</b><span>chuyên cần</span></div></div>
   ${byClass.length?`<h3>Tổng hợp theo lớp</h3><div class="ptable flat"><table><thead><tr><th>Lớp</th><th>Sĩ số</th><th>Có học</th><th>Phần hoàn thành</th><th>Điểm TB</th><th>Chuyên cần</th></tr></thead><tbody>${byClass.map(x=>`<tr><td>${esc(x.c.name||x.c.id)}</td><td class="num">${x.n}</td><td class="num">${x.act}</td><td class="num">${x.parts}</td><td class="num">${fmt1(x.avg)}</td><td class="num">${x.t?pctS(x.p/x.t):"—"}</td></tr>`).join("")}</tbody></table></div>`:""}
   <h3>Tiến độ, bảng điểm và điểm danh từng học sinh</h3>
   <div class="ptable flat"><table id="rp-table"><thead><tr><th>Học sinh</th><th>Lớp</th><th>Phần hoàn thành</th><th>Bài kiểm tra</th><th>Điểm TB</th><th>Có mặt</th><th>Muộn</th><th>Vắng P</th><th>Vắng KP</th></tr></thead><tbody>
    ${D.rows.map(r=>`<tr><td>${esc(r.s.u.name)}</td><td>${esc(r.s.classes.map(c=>c.name||c.id).join(", "))}</td><td class="num">${r.parts}</td><td class="wrap">${r.sc.length?r.sc.map(x=>esc(x.title)+": <b>"+fmtPt(x.v)+"</b>").join("<br>"):"—"}</td><td class="num">${fmt1(r.avg)}</td><td class="num">${r.att.p}</td><td class="num">${r.att.l}</td><td class="num">${r.att.e}</td><td class="num">${r.att.u}</td></tr>`).join("")||`<tr><td colspan="9" class="muted">Không có học sinh.</td></tr>`}</tbody></table></div>
   <footer class="rpfoot"><span>Người lập: ${esc((meUser()||{}).name||"")}</span><span>Ký tên: ......................................</span></footer></article>`}
function rpCSV(){const D=rpData(),R=D.R;const head=["Mã","Họ tên","Lớp","Phần hoàn thành","Số bài kiểm tra","Điểm TB","Có mặt","Đi muộn","Vắng có phép","Vắng không phép","Tỉ lệ chuyên cần"];
  const rows=D.rows.map(r=>[r.s.u.code||r.s.u.id,r.s.u.name,r.s.classes.map(c=>c.name||c.id).join(" | "),r.parts,r.sc.length,r.avg==null?"":fmt1(r.avg),r.att.p,r.att.l,r.att.e,r.att.u,r.att.n?Math.round(r.att.rate*100)+"%":""]);
  csvDownload("bao-cao-"+(R.scope==="all"?"trung-tam":R.scope)+"-"+R.per+"-"+isoD(D.rg.from)+".csv",[["Báo cáo",D.rg.name,R.scope==="all"?"Toàn trung tâm":R.scope]].concat([head],rows))}

/* --- Thông báo (soạn: toàn trung tâm / khối / lớp / vai trò) --- */
function vHQNotices(){const st=HQ(),N=st.nd||(st.nd={type:"all",grade:"",classId:"",roles:[]}),me=meUser(),M=SM();
  const sent=Object.values(NOTICES).sort((a,b)=>(b.at||0)-(a.at||0)),grades=[...new Set(classList().map(c=>c.grade).filter(Boolean))].sort((a,b)=>a-b);
  const reach=n=>Object.values(USERS).filter(u=>u.role!=="admin"&&u.role!=="principal"&&noticeTo(u,n)),readBy=n=>reach(n).filter(u=>NREADS[u.id]&&NREADS[u.id].ids&&NREADS[u.id].ids[n.id]).length;
  return `<section class="greet"><div><h1>Thông báo</h1><p>Gửi tới toàn trung tâm, một khối, một lớp hoặc theo vai trò. Người nhận thấy ở chuông trên khung và trang chủ.</p></div></section>${roleMsg(st)}
  <div class="stbox ntform" id="nt-form"><h2>Soạn thông báo</h2>
   <div class="sfrow"><label class="sf"><span>Gửi tới</span><select id="nt-type" data-act="hq-nt-type"><option value="all" ${N.type==="all"?"selected":""}>Toàn trung tâm</option><option value="grade" ${N.type==="grade"?"selected":""}>Một khối</option><option value="class" ${N.type==="class"?"selected":""}>Một lớp</option></select></label>
    ${N.type==="grade"?`<label class="sf"><span>Khối</span><select id="nt-grade">${grades.map(g=>`<option value="${g}" ${+N.grade===g?"selected":""}>Khối ${g}</option>`).join("")}</select></label>`:""}
    ${N.type==="class"?`<label class="sf"><span>Lớp</span><select id="nt-class">${classList().map(c=>`<option value="${esc(c.id)}" ${N.classId===c.id?"selected":""}>${esc(c.name||c.id)}</option>`).join("")}</select></label>`:""}
    <fieldset class="sf ntroles"><legend>Vai trò (bỏ trống = tất cả)</legend><div class="chips">${[["student","Học sinh"],["parent","Phụ huynh"],["teacher","Giáo viên"]].map(([r,n])=>`<label class="chip"><input type="checkbox" class="nt-role" value="${r}" ${(N.roles||[]).includes(r)?"checked":""}> ${n}</label>`).join("")}</div></fieldset></div>
   <label class="sf"><span>Tiêu đề</span><input id="nt-title" data-keep maxlength="120" value="${esc(N.title||"")}" placeholder="Ví dụ: Lịch kiểm tra giữa kỳ I"></label>
   <label class="sf"><span>Nội dung</span><textarea id="nt-body" data-keep rows="4" maxlength="2000" placeholder="Nội dung thông báo">${esc(N.body||"")}</textarea></label>
   <div class="stactions"><button class="btn" data-act="hq-nt-send">${icn("bell")}Gửi thông báo</button></div></div>
  <div class="sec-h" style="margin-top:22px"><h2>Đã gửi (${sent.length})</h2></div>
  <div class="ptable"><table id="nt-sent"><thead><tr><th>Tiêu đề</th><th>Gửi tới</th><th>Người gửi</th><th>Ngày</th><th>Đã đọc</th><th></th></tr></thead><tbody>${sent.map(n=>{const R=reach(n).length;return `<tr><td class="wrap"><b>${esc(n.title||"")}</b></td><td>${esc(ntScopeText(n))}</td><td>${esc(n.byName||(USERS[n.by]||{}).name||"")}</td><td>${fmtDate(n.at)}</td><td class="num">${readBy(n)}/${R}</td>
   <td>${st.ntDel===n.id?`<span class="confirm">Xóa?<button class="btn small" data-act="hq-nt-delyes" data-id="${esc(n.id)}">Xóa</button><button class="btn ghost small" data-act="hq-nt-delno">Thôi</button></span>`:`<button class="btn ghost small" data-act="hq-nt-del" data-id="${esc(n.id)}">Xóa</button>`}</td></tr>`}).join("")||`<tr><td colspan="6" class="muted">Chưa gửi thông báo nào.</td></tr>`}</tbody></table></div>`}
function noticeSend(st,doc,after){const me=meUser();doc=Object.assign({by:me.id,byName:me.name,byRole:me.role,at:Date.now()},doc);
  if(!String(doc.title||"").trim()){setMsg(st,"Hãy nhập tiêu đề thông báo.","bad");return}
  sdb().doc("notices/n"+uid()).set(doc).then(()=>{after&&after();setMsg(st,"Đã gửi thông báo “"+doc.title+"” tới "+ntScopeText(doc)+".","ok")}).catch(e=>setMsg(st,errText(e),"bad"))}

/* --- Kế hoạch năm học (+ phạm vi đề kiểm tra) --- */
const EXK={gk1:"Kiểm tra giữa kỳ I",ck1:"Kiểm tra cuối kỳ I",gk2:"Kiểm tra giữa kỳ II",ck2:"Kiểm tra cuối kỳ II"};
function planDraft(){const st=HQ();if(!st.pd){const P=plan()||{};st.pd=JSON.parse(JSON.stringify({year:P.year||"",terms:P.terms&&P.terms.length?P.terms:[{id:"hk1",name:"Học kỳ I",start:"",end:""},{id:"hk2",name:"Học kỳ II",start:"",end:""}],exams:P.exams||[],holidays:P.holidays||[]}))}return st.pd}
function planRead(){const D=planDraft();const v=id=>{const el=document.getElementById(id);return el?el.value:undefined};
  const y=v("pl-year");if(y!=null)D.year=y.trim();
  D.terms.forEach((t,i)=>{["name","start","end"].forEach(f=>{const x=v("pl-t-"+i+"-"+f);if(x!=null)t[f]=x})});
  D.exams.forEach((e,i)=>{["grade","kind","prog","date"].forEach(f=>{const x=v("pl-e-"+i+"-"+f);if(x!=null)e[f]=f==="grade"?+x:x});e.title=EXK[e.kind]||e.title||"Kiểm tra"});
  D.holidays.forEach((h,i)=>{["name","from","to"].forEach(f=>{const x=v("pl-h-"+i+"-"+f);if(x!=null)h[f]=x})});return D}
function vHQPlan(){const st=HQ(),D=planDraft(),P=plan(),can=["principal","admin"].includes(myRole()),grades=[6,7,8,9];
  const dis=can?"":"disabled";
  return `<section class="greet"><div><h1>Kế hoạch năm học</h1><p>Mốc học kỳ, lịch kiểm tra từng khối và ngày nghỉ. Học sinh, phụ huynh, giáo viên thấy ở mục “Sắp tới” trên trang chủ.${P&&P.updatedAt?" Cập nhật "+fmtDate(P.updatedAt)+".":""}</p></div></section>${roleMsg(st)}
  <div class="stbox plan" id="plan-form">
   <div class="sfrow"><label class="sf" style="max-width:220px"><span>Năm học</span><input id="pl-year" data-keep value="${esc(D.year)}" placeholder="2026–2027" ${dis}></label></div>
   <h2>Học kỳ</h2><div class="plrows">${D.terms.map((t,i)=>`<div class="sfrow plrow"><label class="sf"><span>Tên</span><input id="pl-t-${i}-name" value="${esc(t.name||"")}" ${dis}></label><label class="sf"><span>Bắt đầu</span><input type="date" id="pl-t-${i}-start" value="${esc(t.start||"")}" ${dis}></label><label class="sf"><span>Kết thúc</span><input type="date" id="pl-t-${i}-end" value="${esc(t.end||"")}" ${dis}></label></div>`).join("")}</div>
   <h2>Lịch kiểm tra</h2><div class="plrows">${D.exams.map((e,i)=>`<div class="sfrow plrow"><label class="sf sm"><span>Khối</span><select id="pl-e-${i}-grade" ${dis}>${grades.map(g=>`<option value="${g}" ${+e.grade===g?"selected":""}>Khối ${g}</option>`).join("")}</select></label>
     <label class="sf"><span>Bài kiểm tra</span><select id="pl-e-${i}-kind" ${dis}>${Object.entries(EXK).map(([k,n])=>`<option value="${k}" ${e.kind===k?"selected":""}>${n}</option>`).join("")}</select></label>
     <label class="sf sm"><span>Môn</span><select id="pl-e-${i}-prog" ${dis}><option value="">Tất cả</option>${Object.keys(PROGS).map(p=>`<option value="${p}" ${e.prog===p?"selected":""}>${PROGS[p].name}</option>`).join("")}</select></label>
     <label class="sf"><span>Ngày</span><input type="date" id="pl-e-${i}-date" value="${esc(e.date||"")}" ${dis}></label>${can?`<button class="iconbtn" data-act="hq-pl-del" data-k="exams" data-i="${i}" aria-label="Xóa dòng kiểm tra">${icn("x")}</button>`:""}</div>`).join("")||`<p class="muted small">Chưa có lịch kiểm tra.</p>`}</div>
   ${can?`<button class="btn ghost small" data-act="hq-pl-add" data-k="exams">${icn("plus")}Thêm bài kiểm tra</button>`:""}
   <h2>Ngày nghỉ, sự kiện</h2><div class="plrows">${D.holidays.map((h,i)=>`<div class="sfrow plrow"><label class="sf"><span>Tên</span><input id="pl-h-${i}-name" value="${esc(h.name||"")}" ${dis}></label><label class="sf"><span>Từ ngày</span><input type="date" id="pl-h-${i}-from" value="${esc(h.from||"")}" ${dis}></label><label class="sf"><span>Đến ngày</span><input type="date" id="pl-h-${i}-to" value="${esc(h.to||"")}" ${dis}></label>${can?`<button class="iconbtn" data-act="hq-pl-del" data-k="holidays" data-i="${i}" aria-label="Xóa ngày nghỉ">${icn("x")}</button>`:""}</div>`).join("")||`<p class="muted small">Chưa có ngày nghỉ.</p>`}</div>
   ${can?`<button class="btn ghost small" data-act="hq-pl-add" data-k="holidays">${icn("plus")}Thêm ngày nghỉ</button>
   <div class="stactions"><button class="btn" data-act="hq-pl-save">Lưu kế hoạch</button><button class="btn ghost" data-act="hq-pl-reset">Bỏ thay đổi</button></div>`:""}</div>
  <div class="plprev">${upcomingHTML(null,[],{days:120,max:8,sess:0})}</div>
  <div class="sec-h" style="margin-top:22px"><h2>Phạm vi đề kiểm tra</h2><p>Bài nằm trong phạm vi đề giữa kỳ / cuối kỳ từng khối (mặc định theo khung chương trình).</p></div>
  ${vAdminExams().replace(/<section class="greet">[\s\S]*?<\/section>/,"")}`}

/* ---------- PHỤ HUYNH / HỌC SINH: khối bổ sung ---------- */
function kidClassIds(k){return Object.values(CLASSES).filter(c=>(k.classIds||[]).includes(c.id)||(c.studentIds||[]).includes(k.id)).map(c=>c.id)}
function stuSideHTML(k){const cids=kidClassIds(k),ns=nextSessions(cids,1)[0],from=isoAdd(isoD(),-30);
  return `${upcomingHTML([kidGrade(k)],cids,{days:45,max:5,sess:0})}
   <section class="stbox mini" id="mycls"><h2>Lớp của em</h2>${ns?`<p class="nextsess">${icn("clock","sm")}<span><b>Buổi học tới: ${dowName(ns.date)}, ${dmy(ns.date)}${ns.start?" lúc "+esc(ns.start):""}</b><small>${esc(ns.title||"")}${ns.note?" · "+esc(ns.note):""}</small></span></p>`:`<p class="muted small">Chưa có lịch buổi học tới.</p>`}
    <h3>Chuyên cần 30 ngày</h3>${attSummaryHTML(k.id,from)}</section>`}
function parentWeekExtra(k,W){const cids=kidClassIds(k),wsI=isoD(W.ws),weI=isoD(W.we),att=Object.values(ATT).filter(a=>a.uid===k.id&&a.date>=wsI&&a.date<=weI).sort((a,b)=>a.date.localeCompare(b.date)),
  ns=nextSessions(cids,1)[0],cms=commentsOf(k.id).filter(c=>c.at>=W.ws-31*DAY);
  return `<section class="pwatt"><h3>Điểm danh tuần này</h3>${att.length?`<ul class="attlist">${att.map(a=>`<li><span>${dowName(a.date)}, ${dmy(a.date)}</span><span class="attb ${a.s}">${ATS[a.s]}</span>${a.note?`<small class="muted">${esc(a.note)}</small>`:""}</li>`).join("")}</ul>`:`<p class="muted">Chưa có buổi điểm danh trong tuần.</p>`}
   ${ns?`<p class="nextsess">${icn("clock","sm")}<span><b>Buổi học tới: ${dowName(ns.date)}, ${dmy(ns.date)}${ns.start?" lúc "+esc(ns.start):""}</b><small>${esc(ns.title||"")}</small></span></p>`:""}</section>
   <section class="pwcm2"><h3>Nhận xét tuần / tháng</h3>${commentListHTML(cms,3)}</section>`}

/* ---------- sự kiện ---------- */
document.addEventListener("click",e=>{const b=e.target.closest("[data-act]");if(!b||b.tagName==="SELECT")return;const a=b.dataset.act,id=b.dataset.id;
  if(!/^(nt-|hq-)/.test(a))return;const st=HQ();
  if(a==="nt-inbox"){S.ntBack={view:S.view,ptab:S.ptab};S.navMore=false;go("inbox")}
  else if(a==="nt-back"){const bk=S.ntBack||{};if(bk.ptab)S.ptab=bk.ptab;go(bk.view&&bk.view!=="inbox"?bk.view:(S.who&&S.who.parent?"parent":"home"))}
  else if(a==="nt-open"){S.ntOpen=S.ntOpen||{};S.ntOpen[id]=!S.ntOpen[id];if(S.ntOpen[id])markRead([id]);render()}
  else if(a==="nt-readall"){markRead(myNotices().map(n=>n.id))}
  else if(a==="hq-cls"){S.ptab="hclasses";st.cls=id;st.csub="grid";TCG().cell=null;TCG().prog=null;TCG().grade=null;go("parent")}
  else if(a==="hq-cls-back"){st.cls=null;render()}
  else if(a==="hq-csub"){st.csub=id;render()}
  else if(a==="hq-stu"){S.hqBack=S.ptab;S.ptab=["class","today"].includes(S.ptab)?S.ptab:"students";st.stu=id;go("parent")}
  else if(a==="hq-stu-back"){st.stu=null;render()}
  else if(a==="hq-attn-all"){S.ptab="students";st.fl="";st.q="";go("parent")}
  else if(a==="hq-tcm"){const ta=document.getElementById("tcm-"+id),txt=String(ta?ta.value:"").trim(),me=meUser();if(!txt){setMsg(st,"Hãy viết nhận xét trước khi lưu.","bad");return}
    sdb().doc("comments/tc__"+id+"__"+Date.now().toString(36)).set({kind:"teacher",tid:id,text:txt.slice(0,600),by:me.id,byName:me.name,key:periodKey("month"),at:Date.now()})
      .then(()=>{if(ta)ta.value="";setMsg(st,"Đã lưu nhận xét cho "+((USERS[id]||{}).name||id)+".","ok")}).catch(err=>setMsg(st,errText(err),"bad"))}
  else if(a==="hq-rp"){st.rp[b.dataset.k]=b.dataset.k==="off"?+b.dataset.v:b.dataset.v;if(b.dataset.k==="per")st.rp.off=0;render()}
  else if(a==="hq-rp-csv"){rpCSV()}
  else if(a==="hq-nt-send"){const N=st.nd||{};N.type=(document.getElementById("nt-type")||{}).value||N.type;const sc={type:N.type};
    if(N.type==="grade")sc.grade=+((document.getElementById("nt-grade")||{}).value||0);if(N.type==="class")sc.classId=(document.getElementById("nt-class")||{}).value||"";
    const roles=[...document.querySelectorAll(".nt-role")].filter(x=>x.checked).map(x=>x.value);
    const title=String((document.getElementById("nt-title")||{}).value||"").trim().slice(0,120),body=String((document.getElementById("nt-body")||{}).value||"").trim().slice(0,2000);
    noticeSend(st,{title,body,scope:sc,roles},()=>{st.nd={type:"all",roles:[]};["nt-title","nt-body"].forEach(i=>{const el=document.getElementById(i);if(el)el.value=""})})}
  else if(a==="hq-nt-del"){st.ntDel=id;render()}
  else if(a==="hq-nt-delno"){st.ntDel=null;render()}
  else if(a==="hq-nt-delyes"){st.ntDel=null;sdb().doc("notices/"+id).delete().then(()=>setMsg(st,"Đã xóa thông báo.","ok")).catch(err=>setMsg(st,errText(err),"bad"))}
  else if(a==="hq-pl-add"){const D=planRead();if(b.dataset.k==="exams")D.exams.push({id:"e"+uid(),grade:6,kind:"gk1",title:EXK.gk1,prog:"",date:""});else D.holidays.push({id:"h"+uid(),name:"",from:"",to:""});render()}
  else if(a==="hq-pl-del"){const D=planRead();D[b.dataset.k].splice(+b.dataset.i,1);render()}
  else if(a==="hq-pl-reset"){st.pd=null;render()}
  else if(a==="hq-pl-save"){const D=planRead(),me=meUser();const bad=D.terms.some(t=>t.start&&t.end&&t.end<t.start)||D.holidays.some(h=>h.from&&h.to&&h.to<h.from);
    if(bad){setMsg(st,"Ngày kết thúc phải sau ngày bắt đầu.","bad");return}
    const doc={year:D.year,terms:D.terms,exams:D.exams.filter(e=>e.date).map(e=>Object.assign({},e,{id:e.id||"e"+uid(),title:EXK[e.kind]||e.title})),holidays:D.holidays.filter(h=>h.name&&h.from).map(h=>Object.assign({},h,{id:h.id||"h"+uid(),to:h.to||h.from})),by:me.id,updatedAt:Date.now()};
    sdb().doc("plan/current").set(doc).then(()=>{st.pd=null;setMsg(st,"Đã lưu kế hoạch năm học.","ok")}).catch(err=>setMsg(st,errText(err),"bad"))}});
document.addEventListener("change",e=>{const t=e.target,a=t.dataset&&t.dataset.act;if(!a||!/^hq-/.test(a))return;const st=HQ();
  if(a==="hq-f"){st[t.dataset.f]=t.value;render()}
  else if(a==="hq-rp-scope"){st.rp.scope=t.value;render()}
  else if(a==="hq-nt-type"){const N=st.nd||(st.nd={});N.type=t.value;N.title=(document.getElementById("nt-title")||{}).value;N.body=(document.getElementById("nt-body")||{}).value;N.roles=[...document.querySelectorAll(".nt-role")].filter(x=>x.checked).map(x=>x.value);render()}});
document.addEventListener("input",e=>{const t=e.target;if(t.id==="hq-q"){HQ().q=t.value;clearTimeout(window.__hqT);window.__hqT=setTimeout(render,160)}});
