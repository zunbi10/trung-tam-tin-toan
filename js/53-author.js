/* ===================== v8: BÀI HỌC DO GIÁO VIÊN SOẠN — TRÌNH SOẠN DẠNG BIỂU MẪU ===================== */
/* Bài tự soạn = doc lessons có `owner` (id người tạo), `ownerName`, `classIds` (lớp được thấy; rỗng = toàn trung tâm — chỉ admin/HT),
   `status` "draft" | "published", `clonedFrom` (khi nhân bản bài gốc), `tex:true`. Bài gốc (seed) chỉ đọc → "Nhân bản để sửa".
   Quyền ghi kiểm ở tầng store (js/store/local.js v8Write; Supabase: RLS supabase/schema.sql mục v8). Học sinh chỉ nhận bài đã phát hành cho lớp mình.
   Trang: tab "studio" (Xưởng soạn bài) của giáo viên, hiệu trưởng, admin (admin còn mở được Xưởng JSON cũ). Móc vào trang khác: js/98-v8.js. */
const AU_TYPES=[["say","Giảng giải + ví dụ"],["quiz","Trắc nghiệm nhiều câu"],["truefalse","Đúng / sai (4 ý)"],["numeric","Điền đáp số"],["essay","Tự luận có lời giải mẫu"],["link","Liên kết tham khảo"],["raw","Loại khác (sửa JSON)"]];
const AU_FORM_TYPES=new Set(["say","quiz","truefalse","numeric","essay","link"]);
const AU_LV=[["","—"],["nb","Nhận biết"],["th","Thông hiểu"],["vd","Vận dụng"],["vdc","Vận dụng cao"]];
const AU_ST={draft:"Nháp",published:"Đã phát hành"};
function AU(){const u=meUser(),id=u?u.id:null;if(!S.au||S.au.uid!==id)S.au={uid:id,mode:"list",draft:null,meta:null,editing:null,errs:[],ferr:{},json:false,jsonText:"",jsonErr:"",rawErr:{},msg:"",msgKind:"",confirmDel:null,f:{who:"mine",q:""},lib:{prog:"toan",grade:"",ch:"",q:""},legacy:false};return S.au}
const auIsAuthored=d=>!!(d&&d.owner&&!d.seed);
const auStaff=()=>["admin","principal"].includes(myRole());
function auCanEdit(d){const u=meUser();if(!u||!auIsAuthored(d))return false;return auStaff()||(u.role==="teacher"&&d.owner===u.id)}
const auNorm=t=>String(t||"").normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/đ/gi,"d").toLowerCase();
const auProgOf=subj=>subj==="tin"?"tin":"toan";
function auGrades(prog){return Object.keys(((CUR[prog]||{}).grades)||{}).map(Number).sort((a,b)=>a-b)}
function auChapters(prog,grade){const G=((CUR[prog]||{}).grades||{})[grade];if(!G)return [];const out=[];
  G.terms.forEach(t=>t.chapters.forEach(c=>{const o=out.find(x=>x.ch===c.ch);if(o)o.lessons=o.lessons.concat(c.lessons||[]);else out.push({ch:c.ch,title:c.title,label:c.label||chLabel(prog,c.ch),lessons:(c.lessons||[]).slice()})}));return out}
function auChTitle(prog,grade,ch){const c=auChapters(prog,grade).find(x=>x.ch===+ch);return c?stripTags(c.title):""}
const auClassName=id=>(CLASSES[id]&&(CLASSES[id].name||id))||id;
function auClassesText(ids){return ids&&ids.length?ids.map(auClassName).join(", "):"Toàn trung tâm"}
function auPlaceText(d){const m=d&&d.books&&d.books.kntt,prog=auProgOf(d&&d.subj);return (prog==="tin"?"Tin học":"Toán")+(d&&d.grade?" "+d.grade:"")+(m&&m.ch?" · "+stripTags(chLabel(prog,m.ch))+(m.chTitle?". "+stripTags(m.chTitle):""):"")}
const auNewId=title=>"x-gv-"+(ljSlug(title).slice(0,28).replace(/-+$/,"")||"bai")+"-"+uid();

/* ---------- bài mẫu trống ---------- */
function auBlank(){const u=meUser(),cs=myClasses(),c0=cs[0],g=c0&&c0.grade&&auGrades("toan").includes(+c0.grade)?+c0.grade:6;
  return {draft:{id:"",subj:"math",grade:g,audience:"kid",title:"",min:15,intro:"",tex:true,
      steps:[{type:"say",text:"",example:{problem:"",solution:""}},{type:"quiz",text:"",questions:[auBlankQ(),auBlankQ()]}],check:{q:"",o:["","","",""],a:0}},
    meta:{ch:"",no:"",classIds:u&&u.role==="teacher"&&c0?[c0.id]:[],status:"draft"}}}
const auBlankQ=()=>({q:"",opts:["","","",""],a:0,why:"",lv:"nb"});
function auBlankStep(t){switch(t){case "say":return {type:"say",text:"",example:{problem:"",solution:""}};case "quiz":return {type:"quiz",text:"",questions:[auBlankQ(),auBlankQ()]};
  case "truefalse":return {type:"truefalse",stem:"",items:[0,1,2,3].map(()=>({s:"",a:true,why:""})),lv:"th"};case "numeric":return {type:"numeric",q:"",answer:"",tol:0,unit:"",hint:"",why:"",lv:"th"};
  case "essay":return {type:"essay",problem:"",hints:[""],solution:"",checklist:[],lv:"vd"};case "link":return {type:"link",text:"",links:[{title:"",url:"https://",desc:""}]};
  default:return {type:"order",text:"Xếp các bước theo đúng thứ tự.",items:["Bước 1","Bước 2","Bước 3"]}}}

/* ---------- nạp bài vào trình soạn ---------- */
function auLoad(doc,opt){opt=opt||{};const st=AU(),u=meUser();let o;try{o=JSON.parse(JSON.stringify(doc))}catch(e){return}
  const meta={ch:"",no:"",classIds:(o.classIds||[]).slice(),status:o.status==="published"?"published":"draft"};
  const m=o.books&&o.books.kntt;if(m){meta.ch=m.ch||"";meta.no=Array.isArray(m.lessons)&&m.lessons.length?m.lessons[0]:""}
  if(typeof o.intro==="object"&&o.intro)o.intro=o.intro.old||o.intro.young||"";
  ["enabled","seed","updatedAt"].forEach(k=>delete o[k]);
  if(opt.clone){const src=doc.id;o.id="";o.clonedFrom=src;delete o.owner;delete o.ownerName;delete o.createdAt;delete o.parent;delete o.part;delete o.of;
    meta.status="draft";meta.classIds=u&&u.role==="teacher"?myClasses().slice(0,1).map(c=>c.id):[];if(!/\(bản sao\)$/.test(o.title||""))o.title=String(o.title||"").slice(0,108)+" (bản sao)"}
  o.check=o.check||{q:"",o:["",""],a:0};o.steps=Array.isArray(o.steps)&&o.steps.length?o.steps:[auBlankStep("say")];o.tex=true;
  st.draft=o;st.meta=meta;st.editing=opt.clone?null:(opt.editing||null);st.mode="edit";st.errs=[];st.ferr={};st.json=false;st.jsonErr="";st.rawErr={};st.msg=opt.msg||"";st.msgKind=opt.msgKind||"";st.confirmDel=null;
  render();window.scrollTo(0,0)}

/* ---------- ghi trường theo đường dẫn ---------- */
function auSet(D,path,val,kind){const parts=path.split(".");let o=D;
  for(let i=0;i<parts.length-1;i++){const k=parts[i];if(o[k]==null||typeof o[k]!=="object")o[k]=/^\d+$/.test(parts[i+1])?[]:{};o=o[k]}
  const last=parts[parts.length-1];let v=val;
  if(kind==="int")v=val===""?"":parseInt(val,10);
  else if(kind==="num")v=val===""?"":Number(String(val).replace(",","."));
  else if(kind==="bool")v=val==="1"||val===true;
  else if(kind==="lines")v=String(val).split("\n").map(x=>x.trim()).filter(Boolean);
  else if(kind==="answers"){const a=String(val).split("|").map(x=>x.trim()).filter(Boolean);v=a.length>1?a:a[0]||""}
  o[last]=v}

/* ---------- làm sạch → Lesson JSON v1.2 ---------- */
function auBuild(){const st=AU(),D=st.draft,M=st.meta,u=meUser();const o=JSON.parse(JSON.stringify(D));
  o.title=String(o.title||"").trim();if(!o.id)o.id=auNewId(o.title);o.tex=true;o.audience=o.audience||"kid";
  o.intro=String(o.intro||"").trim();o.min=Number.isFinite(+o.min)&&+o.min>0?Math.round(+o.min):15;
  if(o.subj==="math")delete o.lvl;o.grade=+o.grade||6;
  const prog=auProgOf(o.subj);if(M.ch){const c=auChapters(prog,o.grade).find(x=>x.ch===+M.ch);
    if(c){const l=c.lessons.find(x=>String(x.no)===String(M.no)||String(x.key)===String(M.no));o.books={kntt:{ch:c.ch,chTitle:stripTags(c.title).slice(0,120),lessonTitle:(l?stripTags(l.title):o.title||stripTags(c.title)).slice(0,160)||"Bài",ord:99}};
      if(l&&Number.isInteger(l.no))o.books.kntt.lessons=[l.no]}}else delete o.books;
  const clean=v=>{if(v==null)return undefined;if(typeof v==="string"){const t=v.trim();return t===""?undefined:t}if(Array.isArray(v))return v;if(typeof v==="object")return v;return v};
  o.steps=(o.steps||[]).map(s=>{const c={};Object.entries(s).forEach(([k,v])=>{const x=clean(v);if(x!==undefined&&!(Array.isArray(x)&&!x.length&&!["questions","items","hints","links","opts"].includes(k))&&x!=="")c[k]=x});
    if(c.lv==="")delete c.lv;
    if(c.type==="say"&&c.example){const p=String(c.example.problem||"").trim(),q=String(c.example.solution||"").trim();if(!p&&!q)delete c.example;else c.example={problem:p,solution:q}}
    if(c.type==="quiz")c.questions=(c.questions||[]).map(q=>{const r={q:String(q.q||"").trim(),opts:(q.opts||[]).map(x=>String(x||"").trim()),a:Number.isInteger(+q.a)?+q.a:0};if(String(q.why||"").trim())r.why=String(q.why).trim();if(q.lv)r.lv=q.lv;if(q.fig)r.fig=q.fig;return r});
    if(c.type==="truefalse")c.items=(c.items||[]).map(it=>{const r={s:String(it.s||"").trim(),a:it.a===true};if(String(it.why||"").trim())r.why=String(it.why).trim();return r});
    if(c.type==="numeric"){const A=Array.isArray(c.answer)?c.answer:[c.answer];const nums=A.map(x=>String(x==null?"":x).trim()).filter(Boolean);c.answer=nums.length>1?nums:nums[0]!=null?nums[0]:undefined;if(c.answer===undefined)delete c.answer;
      if(c.tol===""||c.tol==null||!Number.isFinite(+c.tol))delete c.tol;else c.tol=+c.tol}
    if(c.type==="essay"){c.hints=(c.hints||[]).map(x=>String(x).trim()).filter(Boolean);if(c.checklist)c.checklist=c.checklist.map(x=>String(x).trim()).filter(Boolean);if(c.checklist&&!c.checklist.length)delete c.checklist}
    if(c.type==="link")c.links=(c.links||[]).filter(l=>l&&(String(l.title||"").trim()||String(l.url||"").trim()&&l.url!=="https://")).map(l=>{const r={title:String(l.title||"").trim(),url:String(l.url||"").trim()};if(String(l.desc||"").trim())r.desc=String(l.desc).trim();return r});
    return c});
  o.check={q:String((o.check||{}).q||"").trim(),o:((o.check||{}).o||[]).map(x=>String(x||"").trim()).filter((x,i,a)=>x!==""||i<2),a:+((o.check||{}).a)||0};
  if(st.editing){const old=EXT.ldocs[st.editing]||{};o.owner=old.owner||u.id;o.ownerName=old.ownerName||u.name;o.createdAt=old.createdAt||Date.now();if(old.clonedFrom&&!o.clonedFrom)o.clonedFrom=old.clonedFrom}
  else{o.owner=u.id;o.ownerName=u.name;o.createdAt=Date.now()}
  o.classIds=(M.classIds||[]).slice();o.status=M.status==="published"?"published":"draft";o.enabled=true;
  return o}
/* lỗi riêng của bài tự soạn (ngoài validateLessonJSON) */
function auMetaErrs(o){const e=[],u=meUser();
  if(u&&u.role==="teacher"){if(!o.classIds.length)e.push("Lớp được thấy: chọn ít nhất một lớp em dạy.");
    const mine=myClasses().map(c=>c.id);if(o.classIds.some(c=>!mine.includes(c)))e.push("Lớp được thấy: chỉ phát hành cho lớp thầy cô dạy.")}
  return e}
/* lỗi → ô tương ứng (để báo cạnh ô sai) */
/* lời nhắc cho người không biết JSON: bỏ tên trường kỹ thuật trong ngoặc, ví dụ "(title)", "(opts)" */
const auHuman=m=>String(m).replace(/\s*\((?:title|intro|text|q|opts|stem|problem|solution|hints|answer|check\.[qoa]|links[^)]*|tol|unit|items|questions|a|why|lv|steps|min|grade|s|example)\)/g,"").replace(/\s+([,.])/g,"$1");
function auErrMap(errs){const f={},top=[];const put=(k,m)=>{(f[k]=f[k]||[]).push(m)};
  errs.forEach(m0=>{let m=m0.replace(/^Công thức — /,"");let r=m.match(/^Bước (\d+)(?::| \(ví dụ\):| câu (\d+):)?\s*(.*)$/);
    if(r&&/^Bước \d+/.test(m)){const i=+r[1]-1,P="steps."+i;let rest=r[3]||"",cj=r[2]?+r[2]-1:null;const c2=rest.match(/^câu (\d+): (.*)$/);if(c2){cj=+c2[1]-1;rest=c2[2]}
      const it=rest.match(/^ý ([abcd]): /);
      if(cj!=null){put(P+".questions."+cj,m0);return}
      if(it){put(P+".items."+"abcd".indexOf(it[1]),m0);return}
      const fld=[["(q)","q"],["(stem)","stem"],["(problem)","problem"],["(solution)","solution"],["(hints)","hints"],["(answer)","answer"],["(tol)","tol"],["(unit)","unit"],["(text)","text"],["nội dung","text"],["liên kết","links"],["(links","links"],["4 ý","items"],["2 đến 20 câu","questions"],["ví dụ","example"]].find(x=>rest.toLowerCase().includes(x[0].toLowerCase()));
      put(fld?P+"."+fld[1]:P,m0);return}
    if(/tiêu đề/i.test(m))put("title",m0);else if(/lời mở đầu/i.test(m))put("intro",m0);else if(/^Câu đố cuối/.test(m))put("check",m0);
    else if(/^Lớp được thấy/.test(m))put("classIds",m0);else if(/thời lượng/i.test(m))put("min",m0);else if(/Lớp \(grade\)/.test(m))put("grade",m0);else top.push(m0)});
  return {f,top}}
function auErr(path){const st=AU(),m=st.ferr[path];if(!m||!m.length)return "";return `<p class="ferr show" id="aue-${esc(path.replace(/\./g,"-"))}" role="alert">${icn("alert","sm")}<span>${m.map(x=>esc(auHuman(x))).join(" ")}</span></p>`}
/* sửa ô đang báo lỗi → gỡ lỗi của ô đó ngay (không chờ bấm Lưu lại) */
function auClearErr(el,path){const st=AU();Object.keys(st.ferr).filter(k=>k===path||(path.startsWith(k+".")&&/^steps\.\d+\.(questions|items|links)\.\d+$/.test(k))||(k==="check"&&path.startsWith("check."))).forEach(k=>{delete st.ferr[k];
    const er=document.getElementById("aue-"+k.replace(/\./g,"-"));if(er)er.remove();document.querySelectorAll('[aria-describedby="aue-'+k.replace(/\./g,"-")+'"]').forEach(x=>{x.removeAttribute("aria-invalid");x.removeAttribute("aria-describedby")})})}
function auInv(path){const st=AU();return st.ferr[path]&&st.ferr[path].length?` aria-invalid="true" aria-describedby="aue-${esc(path.replace(/\./g,"-"))}"`:""}

/* ---------- ô nhập dùng chung ---------- */
let AU_N=0;
function auField(lbl,path,val,o){o=o||{};const id="au-"+(++AU_N),ta=o.rows,inv=auInv(path),pv=o.tex!==false&&(ta||o.pv);
  const ctl=ta?`<textarea id="${id}" data-au="${esc(path)}"${o.kind?` data-ak="${o.kind}"`:""} rows="${ta}" placeholder="${esc(o.ph||"")}" spellcheck="false"${o.req?" required":""}${inv}${pv?` data-pv="${id}-pv"`:""}>${esc(val==null?"":val)}</textarea>`
    :`<input id="${id}" data-au="${esc(path)}"${o.kind?` data-ak="${o.kind}"`:""} value="${esc(val==null?"":val)}" placeholder="${esc(o.ph||"")}"${o.type?` type="${o.type}"`:""}${o.attrs||""}${o.req?" required":""}${inv}${pv?` data-pv="${id}-pv"`:""}>`;
  const show=pv&&/\$/.test(String(val||""));
  return `<div class="sf${o.cls?" "+o.cls:""}"><label for="${id}">${esc(lbl)}${o.req?' <span aria-hidden="true">*</span>':""}</label>${ctl}${pv?`<div class="aupv" id="${id}-pv" aria-live="off"${show?"":" hidden"}><small>Xem trước công thức</small><div>${show?texInline(val,{br:true}):""}</div></div>`:""}${o.hint?`<small class="muted">${o.hint}</small>`:""}${auErr(path)}</div>`}
function auSelect(lbl,path,val,opts,o){o=o||{};const id="au-"+(++AU_N);
  return `<div class="sf${o.cls?" "+o.cls:""}"><label for="${id}">${esc(lbl)}</label><select id="${id}" data-au="${esc(path)}"${o.kind?` data-ak="${o.kind}"`:""}${o.rerender?' data-rr="1"':""}${auInv(path)}>${opts.map(([v,n])=>`<option value="${esc(v)}" ${String(v)===String(val==null?"":val)?"selected":""}>${esc(n)}</option>`).join("")}</select>${auErr(path)}</div>`}
const auLvSel=(path,val)=>auSelect("Mức độ",path,val||"",AU_LV,{cls:"sm"});

/* ---------- form từng loại bước ---------- */
function auStepForm(s,i){const P="steps."+i;
  if(!AU_FORM_TYPES.has(s.type)){const st=AU();const id="au-raw-"+i;
    return `<div class="sf"><label for="${id}">Bước loại “${esc(LJ_TYPES[s.type]||s.type)}” chưa có biểu mẫu — sửa trực tiếp khối JSON (dữ liệu được giữ nguyên)</label>
      <textarea id="${id}" class="stcode" data-auraw="${i}" rows="8" spellcheck="false"${st.rawErr[i]?` aria-invalid="true" aria-describedby="${id}-e"`:""}>${esc(JSON.stringify(s,null,2))}</textarea>
      ${st.rawErr[i]?`<p class="ferr show" id="${id}-e" role="alert">${icn("alert","sm")}<span>${esc(st.rawErr[i])}</span></p>`:""}${auErr(P)}</div>`}
  switch(s.type){
    case "say":{const ex=s.example||{};return auField("Nội dung giảng","steps."+i+".text",s.text,{rows:4,req:true,ph:"Lũy thừa bậc $n$ của $a$: $a^n = a \\cdot a \\cdots a$",hint:"Viết công thức trong $…$, ví dụ $\\frac{3}{4}$, $x^2$. Được dùng &lt;b&gt;, &lt;i&gt;."})
      +`<fieldset class="aufs"><legend>Ví dụ mẫu (không bắt buộc)</legend>${auField("Đề ví dụ",P+".example.problem",ex.problem,{rows:2,ph:"Tính $2^5$."})}${auField("Lời giải ví dụ",P+".example.solution",ex.solution,{rows:3,ph:"$2^5 = 32$."})}</fieldset>`
      +auField("Mẹo (không bắt buộc)",P+".tip",s.tip,{pv:true})}
    case "quiz":{const qs=s.questions||[];
      return auField("Lời dẫn (không bắt buộc)",P+".text",s.text,{pv:true})+auErr(P+".questions")
        +qs.map((q,j)=>{const Q=P+".questions."+j,nm="au-a-"+i+"-"+j;
          return `<fieldset class="aufs auq"><legend>Câu ${j+1}</legend>${auErr(Q)}
            ${auField("Câu hỏi",Q+".q",q.q,{rows:2,req:true})}
            <div class="auopts" role="radiogroup" aria-label="Đáp án đúng của câu ${j+1}">${(q.opts||[]).map((x,k)=>{const oid="au-o-"+i+"-"+j+"-"+k;
              return `<div class="auopt"><label class="aurad"><input type="radio" name="${nm}" data-au="${Q}.a" data-ak="int" value="${k}" ${+q.a===k?"checked":""}><span class="sr">Đáp án ${"ABCDEF"[k]} là đáp án đúng</span><b aria-hidden="true">${"ABCDEF"[k]}</b></label>
                <input id="${oid}" data-au="${Q}.opts.${k}" value="${esc(x||"")}" aria-label="Phương án ${"ABCDEF"[k]} câu ${j+1}" placeholder="Phương án ${"ABCDEF"[k]}" data-pv="${oid}-pv"><div class="aupv" id="${oid}-pv" hidden><div></div></div></div>`}).join("")}
              <small class="muted">Chọn nút tròn trước phương án đúng.</small></div>
            <div class="sfrow">${auField("Giải thích (hiện sau khi trả lời)",Q+".why",q.why,{pv:true,cls:"grow"})}${auLvSel(Q+".lv",q.lv)}</div>
            <div class="aurow"><button type="button" class="btn ghost small" data-act="au-qup" data-i="${i}" data-j="${j}" ${j?"":"disabled"} aria-label="Đưa câu ${j+1} lên">▲</button><button type="button" class="btn ghost small" data-act="au-qdown" data-i="${i}" data-j="${j}" ${j<qs.length-1?"":"disabled"} aria-label="Đưa câu ${j+1} xuống">▼</button><button type="button" class="btn ghost small" data-act="au-qdel" data-i="${i}" data-j="${j}" ${qs.length>2?"":"disabled"}>Xoá câu ${j+1}</button></div></fieldset>`}).join("")
        +`<button type="button" class="btn ghost small" data-act="au-qadd" data-i="${i}" ${qs.length>=20?"disabled":""}>＋ Thêm câu trắc nghiệm</button>`}
    case "truefalse":{const its=s.items||[];
      return auField("Phần dẫn chung cho 4 ý",P+".stem",s.stem,{rows:2,req:true,ph:"Cho tập hợp $A = \\{1; 2; 3\\}$."})+auErr(P+".items")
        +its.map((it,j)=>{const I=P+".items."+j,nm="au-tf-"+i+"-"+j;return `<fieldset class="aufs"><legend>Ý ${"abcd"[j]})</legend>${auErr(I)}
          ${auField("Nội dung ý "+"abcd"[j],I+".s",it.s,{pv:true,req:true})}
          <div class="aurow" role="radiogroup" aria-label="Ý ${"abcd"[j]} đúng hay sai"><label class="aurad"><input type="radio" name="${nm}" data-au="${I}.a" data-ak="bool" value="1" ${it.a===true?"checked":""}> Đúng</label><label class="aurad"><input type="radio" name="${nm}" data-au="${I}.a" data-ak="bool" value="0" ${it.a===false?"checked":""}> Sai</label></div>
          ${auField("Giải thích",I+".why",it.why,{pv:true})}</fieldset>`}).join("")
        +`<div class="sfrow">${auField("Lời dẫn (không bắt buộc)",P+".text",s.text,{pv:true,cls:"grow"})}${auLvSel(P+".lv",s.lv)}</div>`}
    case "numeric":{const A=Array.isArray(s.answer)?s.answer.join(" | "):s.answer;
      return auField("Câu hỏi",P+".q",s.q,{rows:2,req:true,ph:"Tính $2^3 + 3^2$."})
        +`<div class="sfrow">${auField("Đáp số đúng",P+".answer",A,{kind:"answers",req:true,tex:false,ph:"17",hint:"Số nguyên, thập phân (0,75) hoặc phân số (3/4). Nhiều đáp số được chấp nhận: cách nhau bằng |",cls:"grow"})}
          ${auField("Sai số cho phép",P+".tol",s.tol==null?"":s.tol,{kind:"num",tex:false,type:"number",attrs:' min="0" step="any"',cls:"sm"})}${auField("Đơn vị",P+".unit",s.unit,{tex:false,ph:"cm",cls:"sm"})}${auLvSel(P+".lv",s.lv)}</div>`
        +auField("Gợi ý khi sai lần đầu",P+".hint",s.hint,{pv:true})+auField("Giải thích đáp số",P+".why",s.why,{pv:true})+auField("Lời dẫn (không bắt buộc)",P+".text",s.text,{pv:true})}
    case "essay":return auField("Đề bài tự luận",P+".problem",s.problem,{rows:3,req:true})
        +auField("Gợi ý — mỗi dòng một gợi ý, mở dần từ dễ đến khó",P+".hints",(s.hints||[]).join("\n"),{rows:3,kind:"lines",req:true})
        +auField("Lời giải mẫu",P+".solution",s.solution,{rows:5,req:true})
        +auField("Tiêu chí tự kiểm tra (checklist) — mỗi dòng một ý",P+".checklist",(s.checklist||[]).join("\n"),{rows:3,kind:"lines"})
        +`<div class="sfrow">${auField("Lời dẫn (không bắt buộc)",P+".text",s.text,{pv:true,cls:"grow"})}${auLvSel(P+".lv",s.lv)}</div>`;
    case "link":{const L=s.links||[];return auField("Lời dẫn",P+".text",s.text,{rows:2,req:true})+auErr(P+".links")
        +L.map((l,j)=>{const K=P+".links."+j;return `<fieldset class="aufs"><legend>Liên kết ${j+1}</legend><div class="sfrow">${auField("Tiêu đề",K+".title",l.title,{tex:false})}${auField("Địa chỉ (https://…)",K+".url",l.url,{tex:false,type:"url"})}</div>${auField("Mô tả ngắn",K+".desc",l.desc,{tex:false})}
          <button type="button" class="btn ghost small" data-act="au-ldel" data-i="${i}" data-j="${j}" ${L.length>1?"":"disabled"}>Xoá liên kết ${j+1}</button></fieldset>`}).join("")
        +`<button type="button" class="btn ghost small" data-act="au-ladd" data-i="${i}" ${L.length>=12?"disabled":""}>＋ Thêm liên kết</button>`}
  }return ""}
function auTypeName(t){const x=AU_TYPES.find(a=>a[0]===t);return x?x[1]:(LJ_TYPES[t]||t)}

/* ---------- trang soạn ---------- */
function auEditorHTML(){const st=AU(),D=st.draft,M=st.meta,u=meUser();AU_N=0;
  const prog=auProgOf(D.subj),gs=auGrades(prog),chs=auChapters(prog,D.grade),ch=chs.find(x=>x.ch===+M.ch);
  const cls=u.role==="teacher"?myClasses():classList();
  const errTop=st.errs.length?`<div class="sterrs" role="alert" id="au-errs"><b>Cần sửa ${st.errs.length} lỗi trước khi lưu/xem trước:</b><ul>${st.errs.slice(0,12).map(x=>`<li>${esc(auHuman(x))}</li>`).join("")}${st.errs.length>12?`<li>… và ${st.errs.length-12} lỗi khác (xem cạnh từng ô).</li>`:""}</ul></div>`:"";
  const head=`<section class="studio auedit"><button class="crumb" data-act="au-list">← Danh sách bài</button>
    <div class="sthead"><div><h1>${st.editing?"Sửa bài":"Soạn bài mới"}</h1><p>Điền theo từng ô — không cần biết JSON. Nhấn <b>Xem trước</b> để chạy thử như học sinh, rồi <b>Lưu</b>.${D.clonedFrom?` <span class="pill">Nhân bản từ ${esc(D.clonedFrom)}</span>`:""}</p></div>
     <div class="stbtns"><button class="btn ghost small" data-act="au-json" aria-pressed="${st.json}">${st.json?"← Về biểu mẫu":"Sửa JSON (nâng cao)"}</button></div></div>${roleMsg(st)}${errTop}`;
  const actions=`<div class="stactions auact"><button class="btn" data-act="au-preview">${icn("play","sm")} Xem trước</button><button class="btn" data-act="au-save">Lưu</button><button class="btn ghost" data-act="au-list">Hủy</button></div>`;
  if(st.json){return head+`<div class="stbox"><div class="sf"><label for="au-jsonta">Toàn bộ bài dạng Lesson JSON v1.2 (owner, lớp, trạng thái chỉnh ở biểu mẫu)</label><textarea id="au-jsonta" class="stcode" rows="22" spellcheck="false"${st.jsonErr?' aria-invalid="true" aria-describedby="au-jsonerr"':""}>${esc(st.jsonText)}</textarea>
      ${st.jsonErr?`<p class="ferr show" id="au-jsonerr" role="alert">${icn("alert","sm")}<span>${esc(st.jsonErr)}</span></p>`:""}</div></div>${actions}</section>`}
  return head+`<div class="stform">
   <div class="stbox"><h2>Thông tin bài</h2>
    ${auField("Tiêu đề bài","title",D.title,{req:true,tex:false,ph:"Ví dụ: Lũy thừa với số mũ tự nhiên — luyện thêm"})}
    <div class="sfrow">${auSelect("Môn","subj",D.subj,[["math","Toán"],["tin","Tin học"]],{rerender:true,cls:"sm"})}
     ${auSelect("Lớp","grade",D.grade,gs.map(g=>[g,"Lớp "+g]),{kind:"int",rerender:true,cls:"sm"})}
     ${auSelect("Gắn vào chương","meta.ch",M.ch,[["","— Không gắn chương —"]].concat(chs.map(c=>[c.ch,stripTags(c.label)+". "+stripTags(c.title)])),{rerender:true})}
     ${ch?auSelect("Bài trong chương (không bắt buộc)","meta.no",M.no,[["","— Chung cho cả chương —"]].concat(ch.lessons.map(l=>[l.key!=null?l.key:l.no,(l.label||"Bài "+(l.key!=null?l.key:l.no))+" · "+stripTags(l.title)]))):""}
     ${auField("Thời lượng (phút)","min",D.min,{kind:"int",type:"number",tex:false,attrs:' min="1" max="60"',cls:"sm"})}</div>
    <p class="muted small">Bài gắn chương hiện trong cây chương trình của học sinh, dưới chương đó, với nhãn “Thầy cô soạn”. Bài nào cũng hiện ở mục “Bài của thầy cô” trên trang chủ học sinh.</p>
    ${auField("Lời mở đầu (học sinh đọc đầu tiên)","intro",typeof D.intro==="string"?D.intro:"",{rows:2,req:true,ph:"Hôm nay mình ôn lại…"})}</div>
   <div class="stbox"><h2>Phát hành</h2>
    <fieldset class="aufs" aria-describedby="au-clshint"><legend>Lớp được thấy bài</legend><div class="chips">${cls.map(c=>`<label class="chip auchk"><input type="checkbox" data-aucls="${esc(c.id)}" ${M.classIds.includes(c.id)?"checked":""}> ${esc(c.name||c.id)}</label>`).join("")||`<span class="muted">Chưa được phân lớp.</span>`}</div>
     <small class="muted" id="au-clshint">${u.role==="teacher"?"Chỉ phát hành cho lớp thầy cô dạy.":"Không chọn lớp nào = toàn trung tâm."}</small>${auErr("classIds")}</fieldset>
    <div class="tabs" role="radiogroup" aria-label="Trạng thái">${Object.entries(AU_ST).map(([k,v])=>`<label class="aurad pillrad"><input type="radio" name="au-status" data-au="meta.status" value="${k}" ${M.status===k?"checked":""}> ${v}</label>`).join("")}</div>
    <p class="muted small">Nháp chỉ thầy cô thấy. Đã phát hành: học sinh các lớp đã chọn thấy ngay.</p></div>
   <div class="stbox"><h2>Các bước (${D.steps.length})</h2>
    ${D.steps.map((s,i)=>`<div class="stcard aucard" id="au-step-${i}"><div class="stchead"><span class="stepbig">${i+1}</span><b class="autype">${esc(auTypeName(s.type))}</b>
      <span class="stcbtn"><button type="button" class="btn ghost small" data-act="au-up" data-i="${i}" ${i?"":"disabled"} aria-label="Đưa bước ${i+1} lên">▲</button><button type="button" class="btn ghost small" data-act="au-down" data-i="${i}" ${i<D.steps.length-1?"":"disabled"} aria-label="Đưa bước ${i+1} xuống">▼</button><button type="button" class="btn ghost small" data-act="au-del" data-i="${i}" ${D.steps.length>1?"":"disabled"} aria-label="Xoá bước ${i+1}">✕</button></span></div>
      ${auErr("steps."+i)}${auStepForm(s,i)}</div>`).join("")}
    <div class="staddrow"><label class="sr" for="au-addtype">Loại bước mới</label><select id="au-addtype">${AU_TYPES.map(([k,v])=>`<option value="${k}">${v}</option>`).join("")}</select><button type="button" class="btn ghost" data-act="au-add" ${D.steps.length>=20?"disabled":""}>＋ Thêm bước</button></div></div>
   <div class="stbox"><h2>Câu hỏi chốt cuối bài</h2>${auErr("check")}
    ${auField("Câu hỏi","check.q",(D.check||{}).q,{req:true,pv:true})}
    <div class="auopts" role="radiogroup" aria-label="Đáp án đúng của câu chốt">${((D.check||{}).o||[]).map((x,k)=>`<div class="auopt"><label class="aurad"><input type="radio" name="au-ck" data-au="check.a" data-ak="int" value="${k}" ${+D.check.a===k?"checked":""}><span class="sr">Đáp án ${"ABCDEF"[k]} là đáp án đúng</span><b aria-hidden="true">${"ABCDEF"[k]}</b></label><input data-au="check.o.${k}" value="${esc(x||"")}" aria-label="Đáp án ${"ABCDEF"[k]} câu chốt" placeholder="Đáp án ${"ABCDEF"[k]}"></div>`).join("")}</div>
    <div class="aurow"><button type="button" class="btn ghost small" data-act="au-ckadd" ${((D.check||{}).o||[]).length>=6?"disabled":""}>＋ Thêm đáp án</button><button type="button" class="btn ghost small" data-act="au-ckdel" ${((D.check||{}).o||[]).length<=2?"disabled":""}>Bớt đáp án cuối</button></div></div>
  </div>${actions}</section>`}

/* ---------- danh sách ---------- */
function auDone(id,kids){return kids.filter(k=>isDone(k.id,id)).length}
function auKidsFor(d){const ids=d.classIds&&d.classIds.length?d.classIds:Object.keys(CLASSES);const seen=new Set(),out=[];ids.forEach(c=>classStudents(CLASSES[c]).forEach(k=>{if(!seen.has(k.id)){seen.add(k.id);out.push(k)}}));return out}
function auRow(d){const st=AU(),u=meUser(),can=auCanEdit(d),kids=auKidsFor(d),dn=auDone(d.id,kids),id=esc(d.id);
  return `<tr><td><b>${esc(d.title||d.id)}</b>${d.clonedFrom?`<br><small class="muted">Nhân bản từ ${esc(d.clonedFrom)}</small>`:""}</td><td>${esc(auPlaceText(d))}</td><td>${esc(auClassesText(d.classIds))}</td>
   <td><span class="pill${d.status==="published"?" ok":" wait"}">${AU_ST[d.status]||"Nháp"}</span></td>${auStaff()?`<td>${esc(d.ownerName||d.owner)}</td>`:""}<td class="num">${d.status==="published"?dn+"/"+kids.length:"—"}</td>
   <td><div class="adact">${can?`<button class="btn ghost small" data-act="au-edit" data-id="${id}">Sửa</button>`:""}<button class="btn ghost small" data-act="au-pv" data-id="${id}">Xem trước</button><button class="btn ghost small" data-act="au-clone" data-id="${id}">Nhân bản</button>
    ${can?`<button class="btn ghost small" data-act="au-pub" data-id="${id}">${d.status==="published"?"Thu về nháp":"Phát hành"}</button>`:""}
    ${can?(st.confirmDel===d.id?`<span class="confirm" role="group" aria-label="Xác nhận xoá"><span>Xoá bài “${esc(d.title)}”? Không hoàn tác được.</span><button class="btn small danger" data-act="au-delyes" data-id="${id}">Xoá hẳn</button><button class="btn ghost small" data-act="au-delno">Thôi</button></span>`:`<button class="btn ghost small" data-act="au-rm" data-id="${id}">Xoá</button>`):""}</div></td></tr>`}
function auLibHTML(){const st=AU(),L=st.lib,u=meUser(),prog=L.prog,subj=PROGS[prog]?PROGS[prog].subj:"math",gs=auGrades(prog),g=+L.grade||(gs.includes(6)?6:gs[0]),chs=auChapters(prog,g);
  const q=auNorm(L.q).trim();const all=Object.values(EXT.ldocs).filter(d=>d&&d.subj===subj&&+d.grade===g&&(d.seed||(auIsAuthored(d)&&d.owner!==u.id&&d.status==="published")))
    .filter(d=>!L.ch||(d.books&&d.books.kntt&&d.books.kntt.ch===+L.ch)).filter(d=>!q||auNorm(d.title+" "+(d.books&&d.books.kntt&&d.books.kntt.lessonTitle||"")).includes(q))
    .sort((a,b)=>((a.books&&a.books.kntt&&a.books.kntt.ch)||99)-((b.books&&b.books.kntt&&b.books.kntt.ch)||99)||String(a.id).localeCompare(String(b.id)));
  const shown=all.slice(0,40);
  return `<div class="stbox" id="au-lib"><h2>Kho bài gốc của trung tâm</h2><p class="muted small">Bài gốc chỉ đọc. Nhấn <b>Nhân bản để sửa</b> để tạo bản riêng (mã mới, ghi nguồn), sửa rồi phát hành cho lớp mình.</p>
   <div class="sfrow aufilt"><div class="sf sm"><label for="au-lp">Môn</label><select id="au-lp" data-aulib="prog"><option value="toan" ${prog==="toan"?"selected":""}>Toán</option><option value="tin" ${prog==="tin"?"selected":""}>Tin học</option></select></div>
    <div class="sf sm"><label for="au-lg">Lớp</label><select id="au-lg" data-aulib="grade">${gs.map(x=>`<option value="${x}" ${x===g?"selected":""}>Lớp ${x}</option>`).join("")}</select></div>
    <div class="sf"><label for="au-lc">Chương</label><select id="au-lc" data-aulib="ch"><option value="">Tất cả chương</option>${chs.map(c=>`<option value="${c.ch}" ${String(c.ch)===String(L.ch)?"selected":""}>${esc(stripTags(c.label))}. ${esc(stripTags(c.title))}</option>`).join("")}</select></div>
    <div class="sf"><label for="au-lq">Tìm theo tên bài</label><input id="au-lq" type="search" data-aulib="q" data-keep value="${esc(L.q)}" placeholder="phân số, lũy thừa…"></div></div>
   <p class="muted small" aria-live="polite">${all.length} bài${all.length>shown.length?" · hiện "+shown.length+" bài đầu, hãy lọc thêm":""}</p>
   <div class="ptable"><table class="cardtab"><caption class="sr">Bài gốc có thể nhân bản</caption><thead><tr><th scope="col">Bài</th><th scope="col">Chương</th><th scope="col">Nguồn</th><th scope="col"><span class="sr">Thao tác</span></th></tr></thead><tbody>
   ${shown.map(d=>`<tr><td><b>${esc(stripTags(d.title))}</b></td><td>${esc(d.books&&d.books.kntt?stripTags(chLabel(prog,d.books.kntt.ch)):"—")}</td><td>${d.seed?"Bài gốc":esc("Thầy cô: "+(d.ownerName||d.owner))}</td>
     <td><div class="adact"><button class="btn ghost small" data-act="au-pv" data-id="${esc(d.id)}">Xem trước</button><button class="btn small" data-act="au-clone" data-id="${esc(d.id)}">Nhân bản để sửa</button></div></td></tr>`).join("")}</tbody></table></div></div>`}
function vAuthor(){const st=AU(),u=meUser();if(!u)return "";
  if(st.legacy&&myRole()==="admin")return `<div class="noprint aulegacy"><button class="btn ghost small" data-act="au-legacy" data-v="0">← Về Xưởng soạn bài (biểu mẫu)</button></div>`+vStudio();
  if(st.mode==="edit"&&st.draft)return auEditorHTML();
  const mineOnly=!auStaff()||st.f.who==="mine";const q=auNorm(st.f.q).trim();
  const list=Object.values(EXT.ldocs).filter(auIsAuthored).filter(d=>mineOnly?d.owner===u.id:true).filter(d=>!q||auNorm(d.title).includes(q)).sort((a,b)=>(b.updatedAt||0)-(a.updatedAt||0));
  return `<section class="greet"><div><h1>Xưởng soạn bài</h1><p>Soạn bài học bằng biểu mẫu, xem trước như học sinh, phát hành cho lớp. ${auStaff()?"Hiệu trưởng và quản trị sửa/xoá được mọi bài tự soạn.":"Thầy cô sửa/xoá bài mình soạn."}</p></div>
   <div class="stbtns"><button class="btn" data-act="au-new">＋ Soạn bài mới</button>${myRole()==="admin"?`<button class="btn ghost" data-act="au-legacy" data-v="1">Xưởng JSON (nhập gói, môn mới)</button>`:""}</div></section>${roleMsg(st)}
  <div class="stbox"><div class="sthead"><h2>${mineOnly?"Bài của tôi":"Mọi bài tự soạn"} (${list.length})</h2>
    <div class="sfrow aufilt">${auStaff()?`<div class="tabs" role="group" aria-label="Phạm vi"><button data-act="au-who" data-id="mine" aria-pressed="${st.f.who==="mine"}">Bài của tôi</button><button data-act="au-who" data-id="all" aria-pressed="${st.f.who!=="mine"}">Tất cả</button></div>`:""}
     <div class="sf"><label for="au-fq" class="sr">Tìm bài</label><input id="au-fq" type="search" data-auf="q" data-keep value="${esc(st.f.q)}" placeholder="Tìm theo tên bài…"></div></div></div>
   ${list.length?`<div class="ptable"><table class="autab cardtab"><caption class="sr">Bài tự soạn</caption><thead><tr><th scope="col">Bài</th><th scope="col">Môn · chương</th><th scope="col">Lớp được thấy</th><th scope="col">Trạng thái</th>${auStaff()?'<th scope="col">Người soạn</th>':""}<th scope="col">Đã học</th><th scope="col"><span class="sr">Thao tác</span></th></tr></thead><tbody>${list.map(auRow).join("")}</tbody></table></div>`
     :`<p class="muted">Chưa có bài nào. Nhấn <b>Soạn bài mới</b> hoặc nhân bản một bài gốc bên dưới.</p>`}</div>
  ${auLibHTML()}`}

/* ---------- lưu / xem trước ---------- */
function auValidate(o,preview){const errs=validateLessonJSON(o,preview?{preview:true}:{}).concat(auMetaErrs(o));const st=AU();const m=auErrMap(errs);st.errs=errs;st.ferr=m.f;return errs}
function auFocusErr(){setTimeout(()=>{const el=document.querySelector('#app [aria-invalid="true"]')||document.getElementById("au-errs");if(el){el.scrollIntoView({block:"center"});if(el.focus)el.focus({preventScroll:true})}},0)}
function auSyncJSON(){const st=AU();if(!st.json)return true;let o;try{o=JSON.parse(st.jsonText)}catch(e){st.jsonErr="JSON chưa đúng cú pháp: "+e.message;render();return false}
  if(!o||typeof o!=="object"||Array.isArray(o)){st.jsonErr="Bài học phải là một đối tượng JSON { … }.";render();return false}
  const keep=st.draft;o.id=keep.id||o.id||"";if(typeof o.intro==="object"&&o.intro)o.intro=o.intro.old||o.intro.young||"";o.check=o.check||{q:"",o:["",""],a:0};o.steps=Array.isArray(o.steps)?o.steps:[];
  if(o.books&&o.books.kntt&&o.books.kntt.ch){st.meta.ch=o.books.kntt.ch;st.meta.no=(o.books.kntt.lessons||[])[0]||""}
  ["owner","ownerName","classIds","status","enabled","seed","updatedAt","createdAt"].forEach(k=>delete o[k]);st.draft=o;st.jsonErr="";return true}
function auSave(){const st=AU();if(!auSyncJSON())return;const o=auBuild();const errs=auValidate(o,false);
  if(!st.editing&&EXT.ldocs[o.id])errs.push("Mã bài “"+o.id+"” đã có. Đổi tiêu đề rồi lưu lại.");
  if(errs.length){st.msg="";render();auFocusErr();return}
  o.updatedAt=Date.now();st.draft.id=o.id;
  sdb().doc("lessons/"+o.id).set(o).then(()=>{st.mode="list";st.draft=null;st.editing=null;st.errs=[];st.ferr={};setMsg(st,"Đã lưu bài “"+o.title+"”"+(o.status==="published"?" và phát hành cho "+auClassesText(o.classIds)+".":" (nháp)."),"ok")})
    .catch(e=>setMsg(st,errText(e),"bad"))}
function auPreview(){const st=AU();if(!auSyncJSON())return;const o=auBuild();const errs=auValidate(o,true);if(errs.length){st.msg="";render();auFocusErr();return}
  st.msg="";S.ptab="studio";startPreview(fromJSON(o))}

/* ---------- sự kiện ---------- */
function auInStudio(){return S.view==="parent"&&curTab()==="studio"&&!AU().legacy}
document.addEventListener("input",e=>{const t=e.target;if(!t||!t.dataset||!auInStudio())return;const st=AU();
  if(t.dataset.auf){st.f[t.dataset.auf]=t.value;render();return}
  if(t.dataset.aulib){st.lib[t.dataset.aulib]=t.value;if(t.dataset.aulib==="q")render();return}
  if(t.id==="au-jsonta"){st.jsonText=t.value;return}
  if(t.dataset.auraw!=null){const i=+t.dataset.auraw;try{const o=JSON.parse(t.value);if(!o||typeof o!=="object"||Array.isArray(o)||typeof o.type!=="string")throw new Error("cần một đối tượng có trường type");st.draft.steps[i]=o;delete st.rawErr[i]}catch(x){st.rawErr[i]="JSON của bước chưa đúng: "+(x.message||x)}return}
  if(t.dataset.au==null||!st.draft||t.type==="radio"||t.tagName==="SELECT")return;const p=t.dataset.au;
  if(p.startsWith("meta."))st.meta[p.slice(5)]=t.value;else auSet(st.draft,p,t.value,t.dataset.ak);
  auClearErr(t,p);
  if(t.dataset.pv){const box=document.getElementById(t.dataset.pv);if(box){const has=/\$/.test(t.value);box.hidden=!has;const d=box.querySelector("div");if(d&&has){d.innerHTML=texInline(t.value,{br:true});texRender()}}}});
document.addEventListener("change",e=>{const t=e.target;if(!t||!t.dataset||!auInStudio())return;const st=AU();
  if(t.dataset.aulib){st.lib[t.dataset.aulib]=t.value;if(t.dataset.aulib==="prog"){st.lib.grade="";st.lib.ch=""}if(t.dataset.aulib==="grade")st.lib.ch="";render();return}
  if(t.dataset.aucls){const M=st.meta;if(!M)return;const id=t.dataset.aucls;M.classIds=M.classIds.filter(x=>x!==id);if(t.checked)M.classIds.push(id);return}
  if(t.dataset.au==null||!st.draft)return;const p=t.dataset.au;
  if(p.startsWith("meta.")){st.meta[p.slice(5)]=t.value;if(p==="meta.ch")st.meta.no="";if(t.dataset.rr)render();return}
  if(t.type==="radio"&&!t.checked)return;auSet(st.draft,p,t.value,t.dataset.ak);
  if(p==="subj"){st.meta.ch="";st.meta.no="";const gs=auGrades(auProgOf(t.value));if(!gs.includes(+st.draft.grade))st.draft.grade=gs[0]}
  if(p==="grade"){st.meta.ch="";st.meta.no=""}
  if(t.dataset.rr)render()});
document.addEventListener("click",e=>{const b=e.target.closest("[data-act]");if(!b||b.tagName==="SELECT")return;const a=b.dataset.act;if(!a.startsWith("au-"))return;
  const st=AU(),D=st.draft,id=b.dataset.id,i=+b.dataset.i,j=+b.dataset.j;
  const mv=(arr,x,y)=>{if(y<0||y>=arr.length)return;[arr[x],arr[y]]=[arr[y],arr[x]]};
  if(a==="au-legacy"){st.legacy=b.dataset.v==="1";render();return}
  if(a==="au-list"){st.mode="list";st.draft=null;st.editing=null;st.errs=[];st.ferr={};st.msg="";render();return}
  if(a==="au-new"){const B=auBlank();st.draft=B.draft;st.meta=B.meta;st.editing=null;st.mode="edit";st.errs=[];st.ferr={};st.json=false;st.rawErr={};st.msg="";render();window.scrollTo(0,0);return}
  if(a==="au-who"){st.f.who=id;render();return}
  if(a==="au-edit"){const d=EXT.ldocs[id];if(d&&auCanEdit(d))auLoad(d,{editing:id});return}
  if(a==="au-clone"){const d=EXT.ldocs[id];if(d)auLoad(d,{clone:true,msg:"Đã tạo bản sao từ “"+stripTags(d.title)+"”. Sửa rồi Lưu — bài gốc không đổi.",msgKind:"ok"});return}
  if(a==="au-pv"){const d=EXT.ldocs[id];if(!d)return;const o=JSON.parse(JSON.stringify(d));const errs=validateLessonJSON(o,{preview:true,figSoft:true});if(errs.length){setMsg(st,"Bài đang lỗi định dạng: "+errs[0],"bad");return}S.ptab="studio";startPreview(fromJSON(o));return}
  if(a==="au-pub"){const d=EXT.ldocs[id];if(!d||!auCanEdit(d))return;const n=Object.assign({},d,{status:d.status==="published"?"draft":"published",updatedAt:Date.now()});
    if(n.status==="published"){const e2=auMetaErrs(n);if(e2.length){setMsg(st,e2[0],"bad");return}}
    sdb().doc("lessons/"+id).set(n).then(()=>setMsg(st,n.status==="published"?"Đã phát hành “"+d.title+"” cho "+auClassesText(n.classIds)+".":"Đã thu “"+d.title+"” về nháp — học sinh không còn thấy.","ok")).catch(x=>setMsg(st,errText(x),"bad"));return}
  if(a==="au-rm"){st.confirmDel=id;render();setTimeout(()=>{const y=document.querySelector('[data-act="au-delyes"]');y&&y.focus()},0);return}
  if(a==="au-delno"){st.confirmDel=null;render();return}
  if(a==="au-delyes"){st.confirmDel=null;const d=EXT.ldocs[id];sdb().doc("lessons/"+id).delete().then(()=>setMsg(st,"Đã xoá bài “"+(d?d.title:id)+"”.","ok")).catch(x=>setMsg(st,errText(x),"bad"));return}
  if(a==="au-json"){if(st.json){if(!auSyncJSON())return;st.json=false;render();return}const o=JSON.parse(JSON.stringify(st.draft));if(!o.id)delete o.id;st.jsonText=JSON.stringify(o,null,2);st.jsonErr="";st.json=true;render();return}
  if(a==="au-save"){auSave();return}
  if(a==="au-preview"){auPreview();return}
  if(!D)return;
  if(a==="au-add"){const t=(document.getElementById("au-addtype")||{}).value||"say";D.steps.push(auBlankStep(t));render();setTimeout(()=>{const c=document.getElementById("au-step-"+(D.steps.length-1));c&&c.scrollIntoView({block:"center"})},0);return}
  if(a==="au-del"){D.steps.splice(i,1);st.rawErr={};render();return}
  if(a==="au-up"||a==="au-down"){mv(D.steps,i,a==="au-up"?i-1:i+1);st.rawErr={};render();return}
  const s=D.steps[i];
  if(a==="au-qadd"&&s){s.questions=s.questions||[];s.questions.push(auBlankQ());render();return}
  if(a==="au-qdel"&&s){s.questions.splice(j,1);render();return}
  if((a==="au-qup"||a==="au-qdown")&&s){mv(s.questions,j,a==="au-qup"?j-1:j+1);render();return}
  if(a==="au-ladd"&&s){s.links=s.links||[];s.links.push({title:"",url:"https://",desc:""});render();return}
  if(a==="au-ldel"&&s){s.links.splice(j,1);render();return}
  if(a==="au-ckadd"){D.check.o.push("");render();return}
  if(a==="au-ckdel"){D.check.o.pop();if(D.check.a>=D.check.o.length)D.check.a=0;render();return}
});

/* ---------- phía học sinh: "Bài của thầy cô" + nhãn trong cây ---------- */
function auStudentLessons(){return LESSONS.filter(L=>L.gv&&!L.preview)}
function auHomeHTML(k){if(!k||isAdult(k)||(S.who&&S.who.preview))return "";const ls=auStudentLessons();if(!ls.length)return "";
  return `<section class="asg gvsec" id="gvlessons"><div class="asgh"><div><small>Thầy cô soạn</small><h2>Bài của thầy cô</h2></div><span class="asgn">${ls.filter(L=>isDone(k.id,L.id)).length}/${ls.length}</span></div>
   <div class="asglist">${ls.map(L=>{const d=isDone(k.id,L.id),pl=L.gvPlace;return `<button class="asgi${d?" done":""}" data-act="open" data-id="${esc(L.id)}" data-from="home"><span class="adot">${d?"✓":""}</span><span class="asgt"><b>${L.title}</b><small>${esc(L.gv.ownerName||"Thầy cô")} · ${L.subj==="tin"?"Tin học":"Toán"}${L.grade?" "+L.grade:""}${pl?" · "+esc(stripTags(chLabel(L.subj==="tin"?"tin":"toan",pl.ch))):""} · ${L.min} phút</small></span><span class="pill gvtag">Thầy cô soạn</span></button>`}).join("")}</div></section>`}
function auTreeBlock(k,T,c){const ls=auStudentLessons().filter(L=>L.gvPlace&&L.gvPlace.ch===c.ch&&L.grade===T.grade&&progOfLesson(L)===T.prog);if(!ls.length)return "";
  return `<div class="mgrp gvgrp"><div class="mgh"><h4 class="mgt"><span class="pill gvtag">Thầy cô soạn</span> Bài của thầy cô</h4><span class="mgp"><small>${ls.filter(L=>isDone(k.id,L.id)).length}/${ls.length}</small></span></div>
   <div class="mlist">${ls.map((L,i)=>partRow(k,{L},i,1,T.prog).replace('</b>','</b><small class="gvby">Thầy cô soạn · '+esc(L.gv.ownerName||"")+'</small>')).join("")}</div></div>`}
