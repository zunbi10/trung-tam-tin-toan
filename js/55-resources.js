/* ===================== G3: THƯ VIỆN TÀI NGUYÊN & LIÊN KẾT SÂU ===================== */
const RS_KINDS={tutorial:"Hướng dẫn",video:"Video",practice:"Luyện tập",game:"Trò chơi",reference:"Tham khảo",official:"Chính thức"};
const RS_LANGS={vi:"Tiếng Việt",en:"Tiếng Anh"};
function rsAges(a){const m=String(a||"").match(/^(\d{1,2})\s*[-–]\s*(\d{1,2})$/);if(!m)return "";return +m[2]>=99||+m[2]>=60?m[1]+"+ tuổi":m[1]+"–"+m[2]+" tuổi"}
/* gắn liên kết tài nguyên vào bài có sẵn (tối đa 3 liên kết mới, không trùng) */
(function(){Object.entries(LESSON_LINKS).forEach(([id,arr])=>{const L=LESSONS.find(l=>l.id===id);if(!L)return;
  const have=new Set((L.links||[]).map(x=>x.u||x.url));const add=arr.filter(x=>!have.has(x.url)).slice(0,3);
  if(add.length)L.links=(L.links||[]).concat(add)});
 Object.entries(SCRATCH_TUT).forEach(([id,t])=>{const L=LESSONS.find(l=>l.id===id);if(!L)return;L.scratchTut=t;
  if(!(L.links||[]).some(x=>(x.u||x.url)===t.url))L.links=[{title:"Hướng dẫn chính thức: "+t.topic,url:t.url,desc:"Mở Scratch với bài hướng dẫn từng bước của chính Scratch.",kind:"tutorial",lang:"vi"}].concat(L.links||[])});
 const p6=LESSONS.find(l=>l.id==="py6");if(p6&&p6.steps[1]){const t="Muốn thấy máy chạy từng vòng lặp? Nhấn nút 👣 <b>Xem máy chạy từng bước</b> để mở Python Tutor.";p6.steps[1].tip=p6.steps[1].tip?p6.steps[1].tip+" "+t:t}
})();
function scratchTutBtn(L){const t=L&&L.scratchTut;if(!t)return "";
  return `<a class="sctut" href="${esc(t.url)}" target="_blank" rel="noopener noreferrer"><span class="sctico" aria-hidden="true">▶</span><span><b>${t.id==="all"?"Mở thư viện hướng dẫn chính thức trên Scratch":"Thử hướng dẫn chính thức trên Scratch"}</b><small>${esc(t.topic)} · mở trang mới ↗</small></span></a>`}
/* Python Tutor: xem code chạy từng bước */
function ptInfo(code){code=String(code||"");
  if(/\bimport\s+turtle\b|\bfrom\s+turtle\b/.test(code))return {off:"Rùa vẽ không xem từng bước được trong Python Tutor."};
  let url=PYTUTOR_BASE+"#code="+encodeURIComponent(code)+"&mode=display&py=311";
  const n=(code.match(/\binput\s*\(/g)||[]).length;
  if(n){const vals=Array.from({length:n},(_,i)=>i===0?"An":"10");url+="&rawInputLstJSON="+encodeURIComponent(JSON.stringify(vals))}
  if(url.length>5500)return {hide:true};
  return {url,inputs:n}}
function ptBtnHTML(code){const p=ptInfo(code);if(p.hide)return `<span id="ptwrap" class="ptwrap" hidden></span>`;
  if(p.off)return `<span id="ptwrap" class="ptwrap"><span class="ptbtn off" aria-disabled="true" title="${esc(p.off)}">👣 Xem máy chạy từng bước</span><small>${esc(p.off)}</small></span>`;
  return `<span id="ptwrap" class="ptwrap"><a id="ptlink" class="ptbtn" href="${esc(p.url)}" target="_blank" rel="noopener noreferrer">👣 Xem máy chạy từng bước (Python Tutor) ↗</a>${p.inputs?`<small>Python Tutor sẽ tự trả lời câu hỏi input() bằng: ${p.inputs===1?"An":"An, 10…"}</small>`:"<small>Mở trang mới, nhấn Next để đi từng dòng.</small>"}</span>`}
function ptUpdate(){const w=document.getElementById("ptwrap"),ed=document.getElementById("ed");if(!w||!ed)return;w.outerHTML=ptBtnHTML(ed.value)}
document.addEventListener("input",e=>{if(e.target.id==="ed"&&document.getElementById("ptwrap"))ptUpdate()});

/* tài nguyên mở rộng qua cơ sở dữ liệu (collection resources) */
EXT.rdocs={};EXT.rerrors=[];
function validateResJSON(o){const e=[];
  if(!o||typeof o!=="object"||Array.isArray(o))return ["Tài nguyên phải là một đối tượng JSON { … }."];
  if(typeof o.subj!=="string"||!SUBJECTS.some(s=>s.id===o.subj))e.push("Môn (subj) “"+plainTxt(o.subj||"",40)+"” không tồn tại.");
  if(!isStr(o.title,2,120))e.push("Thiếu tiêu đề (title), từ 2 đến 120 ký tự.");
  if(typeof o.url!=="string"||o.url.length>500||!/^https?:\/\/[^\s"'<>]+$/i.test(o.url))e.push("Địa chỉ (url) phải bắt đầu bằng http:// hoặc https:// và không có dấu cách.");
  if(o.desc!=null&&!isStr(o.desc,0,240))e.push("Mô tả (desc) tối đa 240 ký tự.");
  if(o.kind!=null&&!(o.kind in RS_KINDS))e.push("Loại (kind) phải là: "+Object.keys(RS_KINDS).join(", ")+".");
  if(o.lang!=null&&!(o.lang in RS_LANGS))e.push("Ngôn ngữ (lang) phải là vi hoặc en.");
  if(o.ages!=null&&!/^\d{1,2}\s*-\s*\d{1,2}$/.test(String(o.ages)))e.push("Độ tuổi (ages) viết dạng 8-13.");
  if(o.account!=null&&typeof o.account!=="boolean")e.push("account phải là true hoặc false.");
  if(o.enabled!=null&&typeof o.enabled!=="boolean")e.push("enabled phải là true hoặc false.");
  return e}
function resOf(subj){const base=(RESOURCES[subj]||[]).map(x=>Object.assign({},x)), seen=new Set(base.map(x=>x.url)), errs=[];
  Object.values(EXT.rdocs).forEach(o=>{if(!o||o.subj!==subj||o.enabled===false)return;if(validateResJSON(o).length)return;if(seen.has(o.url))return;seen.add(o.url);base.push(Object.assign({},o,{ext:true}))});
  return base}
function rsSubscribe(){if(!db)return;let got=false;const t=setTimeout(()=>{if(!got){EXT.rstatus="timeout";render()}},10000);
  db.collection("resources").onSnapshot(snap=>{const n={};snap.docs.forEach(d=>{const v=d.data();if(v&&typeof v==="object")n[d.id]=Object.assign({},v,{id:d.id})});
    EXT.rdocs=n;EXT.rerrors=Object.values(n).map(o=>({id:o.id,title:o.title,errs:validateResJSON(o)})).filter(x=>x.errs.length);
    if(!snap.metadata||!snap.metadata.fromCache){got=true;clearTimeout(t);EXT.rstatus="ok"}render()},
   ()=>{clearTimeout(t);EXT.rstatus="error";render()})}
function libHTML(subj,opt){opt=opt||{};const all=resOf(subj);if(!all.length)return "";
  const kinds=[...new Set(all.map(x=>x.kind).filter(k=>k in RS_KINDS))];const f=(S.libKind||{})[subj]||"";
  const list=f?all.filter(x=>x.kind===f):all;
  return `<section class="lib" id="lib-${esc(subj)}"><div class="sec-h"><h2>${opt.title||"Thư viện ngoài"}</h2><p>${opt.sub||"Trang hay để học thêm · mở trong tab mới"}</p></div>
   ${all.length>5&&kinds.length>1?`<div class="libf" role="group" aria-label="Lọc theo loại"><button data-act="libkind" data-subj="${esc(subj)}" data-id="" aria-pressed="${!f}">Tất cả (${all.length})</button>${kinds.map(k=>`<button data-act="libkind" data-subj="${esc(subj)}" data-id="${k}" aria-pressed="${f===k}">${RS_KINDS[k]} (${all.filter(x=>x.kind===k).length})</button>`).join("")}</div>`:""}
   ${linkCards(list)}</section>`}
function scamBanner(){const r=(RESOURCES.life||[]).find(x=>/tinnhiemmang\.vn/.test(x.url));if(!r)return "";
  return `<a class="scam" href="${esc(r.url)}" target="_blank" rel="noopener noreferrer"><span class="scamico" aria-hidden="true">!</span><span><b>Nghi ngờ một trang web lừa đảo?</b><small>Tra cứu ngay tại Tín Nhiệm Mạng của Bộ Công an · mở trang mới ↗</small></span></a>`}
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest('[data-act="libkind"]');if(!b)return;S.libKind=S.libKind||{};S.libKind[b.dataset.subj]=b.dataset.id;render()});

/* Xưởng: quản lý tài nguyên */
function rsBlank(){return {subj:"pc",title:"",url:"",desc:"",lang:"vi",ages:"8-13",kind:"tutorial",account:false}}
function rsClean(d){const o={};["subj","title","url","desc","lang","ages","kind"].forEach(k=>{const v=String(d[k]==null?"":d[k]).trim();if(v)o[k]=v});o.account=!!d.account;if(d.enabled===false)o.enabled=false;return o}
function rsId(o){return "r-"+(ljSlug(o.title)||"tai-nguyen").slice(0,40)+"-"+(Math.abs([...o.url].reduce((h,c)=>(h*31+c.charCodeAt(0))|0,7))%46656).toString(36)}
function vStudioRes(){const st=ST();const msg=st.msg?`<p class="stmsg ${st.msgKind||""}" role="status">${esc(st.msg)}</p>`:"";
  const errs=st.errs&&st.errs.length?`<div class="sterrs" role="alert"><b>Cần sửa trước khi lưu:</b><ul>${st.errs.map(x=>`<li>${esc(x)}</li>`).join("")}</ul></div>`:"";
  if(st.mode==="res"&&st.rdraft){const d=st.rdraft,subs=SUBJECTS.filter(s=>s.open);
    return `<section class="studio"><button class="crumb" data-act="st-list">← Danh sách</button>
     <div class="sthead"><div><h1>${st.rediting?"Sửa tài nguyên":"Thêm tài nguyên"}</h1><p>Tài nguyên hiện trong <b>Thư viện ngoài</b> của môn. Chỉ thêm trang an toàn, phù hợp lứa tuổi.</p></div></div>${msg}${errs}
     <div class="stbox"><div class="sfrow"><label class="sf"><span>Môn</span><select data-rf="subj">${subs.map(s=>`<option value="${s.id}" ${s.id===d.subj?"selected":""}>${s.name}${s.hidden?" (người lớn)":""}</option>`).join("")}</select></label>
       <label class="sf"><span>Loại</span><select data-rf="kind">${Object.entries(RS_KINDS).map(([k,v])=>`<option value="${k}" ${k===d.kind?"selected":""}>${v}</option>`).join("")}</select></label></div>
      <label class="sf"><span>Tiêu đề</span><input data-rf="title" value="${esc(d.title||"")}" placeholder="Ví dụ: Học gõ phím cùng TypingClub"></label>
      <label class="sf"><span>Địa chỉ trang (https://…)</span><input data-rf="url" value="${esc(d.url||"")}" placeholder="https://" spellcheck="false" autocapitalize="off"></label>
      <label class="sf"><span>Mô tả ngắn: trang này giúp gì</span><textarea data-rf="desc" rows="2">${esc(d.desc||"")}</textarea></label>
      <div class="sfrow"><label class="sf"><span>Ngôn ngữ</span><select data-rf="lang">${Object.entries(RS_LANGS).map(([k,v])=>`<option value="${k}" ${k===d.lang?"selected":""}>${v}</option>`).join("")}</select></label>
       <label class="sf"><span>Độ tuổi (ví dụ 8-13)</span><input data-rf="ages" value="${esc(d.ages||"")}"></label>
       <label class="sf sfchk"><input type="checkbox" data-rf="account" ${d.account?"checked":""}><span>Cần tài khoản</span></label></div>
      ${d.url&&/^https?:\/\//.test(d.url)?`<p class="muted small">Xem trước thẻ:</p>${linkCards([d])}`:""}</div>
     <div class="stactions"><button class="btn" data-act="st-rsave">Lưu tài nguyên</button><button class="btn ghost" data-act="st-list">Hủy</button></div></section>`}
  if(st.mode==="resimp"){const R=st.rimpRes;
    return `<section class="studio"><button class="crumb" data-act="st-list">← Danh sách</button>
     <div class="sthead"><div><h1>Nhập tài nguyên JSON</h1><p>Dán một danh sách <code>[{ "subj": "pc", "title": "…", "url": "https://…", "desc": "…", "kind": "tutorial", "lang": "vi", "ages": "8-13", "account": false }]</code>.</p></div></div>${msg}
     <label class="sf"><span>Nội dung JSON</span><textarea id="st-rimp" class="stcode" rows="10" spellcheck="false">${esc(st.rimp||"")}</textarea></label>
     <div class="stactions"><button class="btn" data-act="st-rimpcheck">Kiểm tra</button>${R&&R.items&&R.items.some(x=>!x.errs.length)?`<button class="btn" data-act="st-rimpsave">Lưu ${R.items.filter(x=>!x.errs.length).length} tài nguyên hợp lệ</button>`:""}</div>
     ${R?R.fatal?`<div class="sterrs"><b>${esc(R.fatal)}</b></div>`:`<ul class="stimp">${R.items.map(x=>`<li class="${x.errs.length?"bad":"ok"}"><span>${x.errs.length?"✗":"✓"}</span><div><b>${esc(x.obj&&x.obj.title||"(chưa có tên)")}</b> <small>${esc(x.obj&&x.obj.url||"")}</small>${x.errs.length?`<ul>${x.errs.map(m=>`<li>${esc(m)}</li>`).join("")}</ul>`:""}</div></li>`).join("")}</ul>`:""}</section>`}
  return null}
function rsListBox(){const st=ST(),rds=Object.values(EXT.rdocs).sort((a,b)=>(b.updatedAt||0)-(a.updatedAt||0));const bad=Object.fromEntries((EXT.rerrors||[]).map(x=>[x.id,x]));
  const builtin=Object.values(RESOURCES).reduce((a,v)=>a+v.length,0);
  return `<div class="stbox"><h2>Tài nguyên ngoài (${rds.length} thêm · ${builtin} có sẵn)</h2><p class="muted small">Thẻ liên kết trong mục “Thư viện ngoài” của từng môn. Liên kết luôn mở trong tab mới.</p>
   <div class="stbtns"><button class="btn ghost small" data-act="st-rnew">＋ Thêm tài nguyên</button><button class="btn ghost small" data-act="st-rimport">Nhập JSON tài nguyên</button></div>
   ${rds.length?`<div class="stlist">${rds.map(o=>{const s=SUBJECTS.find(x=>x.id===o.subj),b=bad[o.id];
     return `<div class="strow${o.enabled===false?" off":""}${b?" bad":""}"><span class="stdot">${b?"!":o.enabled===false?"–":"↗"}</span><div class="strinfo"><b>${esc(o.title||o.id)}</b><small>${s?s.name:esc(o.subj||"?")} · ${esc(linkHost(o.url)||o.url||"")}${b?" · lỗi: "+esc(b.errs[0]):""}</small></div>
     <div class="stract"><button class="btn ghost small" data-act="st-rtoggle" data-id="${esc(o.id)}">${o.enabled===false?"Đang ẩn · Hiện":"Đang hiện · Ẩn"}</button><button class="btn ghost small" data-act="st-redit" data-id="${esc(o.id)}">Sửa</button>
     ${st.confirmDel==="r:"+o.id?`<span class="confirm">Xóa?<button class="btn small" data-act="st-delyes" data-id="r:${esc(o.id)}">Xóa</button><button class="btn ghost small" data-act="st-delno">Thôi</button></span>`:`<button class="btn ghost small" data-act="st-del" data-id="r:${esc(o.id)}">Xóa</button>`}</div></div>`}).join("")}</div>`:`<p class="muted">Chưa thêm tài nguyên nào. Các môn vẫn có sẵn ${builtin} trang đã được kiểm tra.</p>`}</div>`}
document.addEventListener("input",e=>{const el=e.target.closest&&e.target.closest("[data-rf]");if(!el||S.view!=="parent")return;const st=ST();if(!st.rdraft)return;
  st.rdraft[el.dataset.rf]=el.type==="checkbox"?el.checked:el.value;});
document.addEventListener("change",e=>{const el=e.target.closest&&e.target.closest("[data-rf]");if(!el||S.view!=="parent")return;const st=ST();if(!st.rdraft)return;
  st.rdraft[el.dataset.rf]=el.type==="checkbox"?el.checked:el.value;if(el.dataset.rf==="url"||el.tagName==="SELECT")render()});
document.addEventListener("input",e=>{if(e.target.id==="st-rimp")ST().rimp=e.target.value});
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-act]");if(!b||S.view!=="parent")return;const a=b.dataset.act;if(!/^st-r/.test(a))return;
  const st=ST(),id=b.dataset.id;
  if(a==="st-rnew"){st.rdraft=rsBlank();st.rediting=null;st.errs=[];st.msg="";st.mode="res";render();return}
  if(a==="st-redit"){const o=EXT.rdocs[id];if(!o)return;st.rdraft=JSON.parse(JSON.stringify(o));st.rediting=id;st.errs=[];st.msg="";st.mode="res";render();return}
  if(a==="st-rimport"){st.mode="resimp";st.rimpRes=null;st.msg="";render();return}
  if(a==="st-rsave"){const o=rsClean(st.rdraft||{}),errs=validateResJSON(o);st.errs=errs;if(errs.length){render();window.scrollTo(0,0);return}
    const rid=st.rediting||rsId(o);ljPut("resources",rid,ljStamp(o)).then(()=>{st.mode="list";st.rdraft=null;st.rediting=null;st.errs=[];ljMsg("Đã lưu tài nguyên “"+o.title+"”.","ok")}).catch(err=>ljMsg(ljErrMsg(err),"bad"));return}
  if(a==="st-rtoggle"){const o=EXT.rdocs[id];if(!o)return;const c=ljStamp(o);delete c.id;c.enabled=o.enabled===false;ljPut("resources",id,c).then(()=>ljMsg(c.enabled?"Đã hiện “"+o.title+"”.":"Đã ẩn “"+o.title+"”.","ok")).catch(err=>ljMsg(ljErrMsg(err),"bad"));return}
  if(a==="st-rimpcheck"){const ta=document.getElementById("st-rimp");st.rimp=ta?ta.value:st.rimp;let arr;
    try{arr=JSON.parse(st.rimp||"")}catch(x){st.rimpRes={fatal:"JSON chưa đúng cú pháp: "+x.message};render();return}
    if(!Array.isArray(arr))arr=[arr];if(arr.length>60){st.rimpRes={fatal:"Mỗi lần nhập tối đa 60 tài nguyên."};render();return}
    st.rimpRes={items:arr.map(o=>({obj:o,errs:validateResJSON(o)}))};render();return}
  if(a==="st-rimpsave"){const R=st.rimpRes;if(!R||!R.items)return;const ok=R.items.filter(x=>!x.errs.length);if(!db){ljMsg(ljErrMsg({code:"nodb"}),"bad");return}
    (async()=>{let n=0;try{for(const x of ok){const o=rsClean(x.obj);await ljPut("resources",rsId(o),ljStamp(o));n++;ljMsg("Đang lưu… "+n+"/"+ok.length,"")}
      st.mode="list";st.rimpRes=null;st.rimp="";ljMsg("Đã lưu "+n+" tài nguyên.","ok")}catch(err){ljMsg("Đã lưu "+n+"/"+ok.length+". "+ljErrMsg(err),"bad")}})();return}
},true);


