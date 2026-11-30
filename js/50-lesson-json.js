/* ===================== ĐỢT 11: BÀI HỌC DẠNG DỮ LIỆU (LESSON JSON v1) & XƯỞNG SOẠN BÀI ===================== */
/* Bài ngoài (từ cơ sở dữ liệu hoặc gói JSON) chỉ là DỮ LIỆU: không có code, không có HTML thô.
   Mọi chuỗi được thoát ký tự; chỉ cho phép <b>, <i>, <kbd>, <code> (không thuộc tính) trong ô "text". */
const LJ_FORMAT="lop-tin-nha-minh/v1";
const LJ_TYPES={say:"Giảng giải (chữ + hình)",link:"Liên kết tham khảo",choice:"Tình huống chọn đáp án",order:"Xếp đúng thứ tự",typing:"Luyện gõ phím",python:"Viết code Python",web:"Viết HTML / JavaScript",word:"Thực hành Word ảo",excel:"Thực hành Excel ảo",quiz:"Trắc nghiệm nhiều câu",numeric:"Điền đáp số",essay:"Tự luận có hướng dẫn",truefalse:"Đúng / sai (4 ý)"};
const LJ_LVLS=["mam","choi","cay","rung"];
const LJ_AUD={kid:"Trẻ em",adult:"Người lớn",all:"Cả trẻ em và người lớn"};
const LJ_COLORS={orange:"Cam",red:"Đỏ",pink:"Hồng",purple:"Tím",blue:"Xanh dương",teal:"Xanh ngọc",green:"Xanh lá",brown:"Nâu"};
const LJ_PICS=[["","Biểu tượng mặc định"],["emoji","Biểu tượng + nhãn"],["keys","Phím tắt"],["browser","Trình duyệt"],["notepad","Notepad"],["explorer","Thư mục File Explorer"],["desktop","Màn hình máy tính"],["mouse","Con chuột"],["power","Nút nguồn"],["safety","An toàn trên mạng"],["word","Cửa sổ Word"],["excel","Cửa sổ Excel"],["scratch","Sân khấu Scratch"],["code","Đoạn code"]];
const LJ_PICHINT={emoji:"Ví dụ: 🖨️|Máy in",keys:"Ví dụ: Ctrl+P",browser:"Ví dụ: google.com",notepad:"Dòng chữ, cách dòng bằng |",mouse:"left, right hoặc double",safety:"link, lock, home, talk hoặc secret",word:"Dòng chữ trong trang",code:"Ví dụ: print(\"Xin chào\")"};
const LJ_WORD_GOALS={
 bold:["Làm chữ đậm",/<(b|strong)[\s>]/i,"Bôi đen chữ rồi nhấn nút B.","Chữ đậm rồi!"],
 italic:["Làm chữ nghiêng",/<(i|em)[\s>]/i,"Bôi đen chữ rồi nhấn nút I.","Chữ nghiêng rồi!"],
 underline:["Gạch chân",/<u[\s>]/i,"Bôi đen chữ rồi nhấn nút U.","Có gạch chân rồi!"],
 center:["Căn giữa",/text-align:\s*center|<center|align="?center/i,"Nhấp vào dòng chữ rồi nhấn nút Giữa.","Chữ ra giữa rồi!"],
 right:["Căn phải",/text-align:\s*right|align="?right/i,"Nhấp vào dòng chữ rồi nhấn nút Phải.","Chữ sang phải rồi!"],
 bullets:["Danh sách chấm tròn",/<ul/i,"Nhấp vào dòng chữ rồi nhấn nút • Chấm.","Có chấm tròn rồi!"],
 numbers:["Danh sách đánh số",/<ol/i,"Bôi đen các dòng rồi nhấn nút 1. Số.","Đã đánh số!"],
 big:["Chữ to",/<font[^>]*size="?[5-7]/i,"Bôi đen chữ, mở ô Cỡ chữ và chọn To.","Chữ to rồi!"],
 color:["Đổi màu chữ",/<font[^>]*color=/i,"Bôi đen chữ rồi nhấn một ô màu.","Chữ có màu rồi!"]};
let PREVIEW_KID={id:"__preview",name:"Bé",age:10,color:"#5a3db5"};
const PREVIEW_ID="__preview", PREVIEW_LES="x-xem-truoc";

/* ---------- tiện ích an toàn ---------- */
const plainTxt=(s,n)=>String(s==null?"":s).replace(/[<>]/g,"").slice(0,n||300);
function sanInline(t){
  let s=esc(String(t==null?"":t).slice(0,1500));
  s=s.replace(/&lt;(\/?)(b|i|kbd|code)&gt;/gi,(m,c,tag)=>"<"+c+tag.toLowerCase()+">");
  const st=[];
  s=s.replace(/<(\/?)(b|i|kbd|code)>/g,(m,c,tag)=>{
    if(!c){st.push(tag);return m}
    const j=st.lastIndexOf(tag); if(j<0) return "";
    return st.splice(j).reverse().map(x=>"</"+x+">").join("");
  });
  return s+st.reverse().map(x=>"</"+x+">").join("");
}
function safeRe(s){if(s==null||s==="")return null;s=String(s);if(s.length>300)return null;try{return new RegExp(s,"i")}catch(e){return null}}
const ljSlug=t=>String(t||"").normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/đ/gi,"d").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"").slice(0,40);
function emojiCard(icon,label){const ic=[...String(icon||"💡").trim()].slice(0,4).join("")||"💡";
  return W(`<rect x="20" y="14" width="280" height="172" rx="22" class="soft"/>`+T(160,label?108:122,esc(ic),{s:68,w:400})+(label?lbl(160,164,esc(String(label).slice(0,28)),15):""))}
function picFor(spec){
  spec=String(spec||"").slice(0,600);const i=spec.indexOf(":"),k=i<0?spec:spec.slice(0,i),p=i<0?"":spec.slice(i+1);
  try{switch(k){
    case "emoji":{const a=p.split("|");return emojiCard(a[0],a[1])}
    case "keys":{const ks=p.split("+").map(x=>x.trim()).filter(Boolean).slice(0,4).map(x=>esc(x.slice(0,10)));return ks.length?keys(ks):emojiCard("⌨️","Phím tắt")}
    case "browser":return browser(esc(p.trim().slice(0,40)||"google.com"),{hl:false});
    case "notepad":return notepad({lines:(p||"").split("|").slice(0,4).map(x=>esc(x.slice(0,34)))});
    case "explorer":return explorer({side:"Documents"});
    case "desktop":return desktop({});
    case "mouse":return mouse({left:{btn:"left",n:1},right:{btn:"right",n:1},double:{btn:"left",n:2}}[p.trim()]||{btn:"left",n:1});
    case "power":return power();
    case "safety":return safety(["link","lock","home","talk","secret"].includes(p.trim())?p.trim():"lock");
    case "word":return wordWin({lines:[{t:esc((p||"Văn bản của em").slice(0,40))}]});
    case "excel":return excelWin({});
    case "scratch":return stage({});
    case "code":return codePic(p.slice(0,600)||'print("Xin chào")',null);
  }}catch(e){}
  return emojiCard("💡");
}
const LJ_PIC_KINDS=LJ_PICS.map(x=>x[0]).filter(Boolean);

/* ---------- thẻ liên kết dùng chung ---------- */
const LK_SITES={"scratch.mit.edu":["Scratch","#e8940c","S"],"mitscratch.freshdesk.com":["Trợ giúp Scratch","#e8940c","S"],"youtube.com":["YouTube","#e5383b","▶"],"youtubekids.com":["YouTube Kids","#e5383b","▶"],
 "w3schools.com":["W3Schools","#04aa6d","W3"],"khanacademy.org":["Khan Academy","#14a37f","K"],"code.org":["Code.org","#00a3b4","C"],"support.google.com":["Google Hỗ trợ","#4285f4","G"],"google.com":["Google","#4285f4","G"],
 "support.microsoft.com":["Microsoft Hỗ trợ","#2b6cd4","M"],"microsoft.com":["Microsoft","#2b6cd4","M"],"wikipedia.org":["Wikipedia","#5c5d66","W"],"codepen.io":["CodePen","#26214a","CP"],"pythontutor.com":["Python Tutor","#2f6db5","Py"],
 "typingclub.com":["TypingClub","#c8374f","T"],"beinternetawesome.withgoogle.com":["Be Internet Awesome","#4285f4","★"],"unikey.org":["Unikey","#1e7a46","U"],"iigvietnam.com":["IIG Việt Nam","#9b4dd8","IIG"],"certiport.com":["Certiport","#2b6cd4","C"]};
function linkHost(u){try{return new URL(u).hostname.replace(/^www\./,"")}catch(e){return ""}}
function siteOf(host){if(LK_SITES[host])return LK_SITES[host];const k=Object.keys(LK_SITES).find(d=>host.endsWith("."+d));if(k)return LK_SITES[k];
  let h=0;for(const c of host)h=(h*31+c.charCodeAt(0))>>>0;const pal=["#5a3db5","#2f6db5","#1e7a46","#c8374f","#d0571b","#0f8273","#9b4dd8"];
  return [host||"Trang web",pal[h%pal.length],(host[0]||"?").toUpperCase()]}
function normLinks(arr){return (Array.isArray(arr)?arr:[]).map(x=>{if(!x||typeof x!=="object")return null;const o={title:String(x.title||x.t||""),url:String(x.url||x.u||""),desc:String(x.desc||x.d||"")};
    if(typeof x.kind==="string"&&/^(tutorial|video|practice|game|reference|official)$/.test(x.kind))o.kind=x.kind;if(x.lang==="vi"||x.lang==="en")o.lang=x.lang;
    if(typeof x.ages==="string"&&/^\d{1,2}\s*[-–]\s*\d{1,2}$/.test(x.ages))o.ages=x.ages;if(x.account===true)o.account=true;return o}).filter(x=>x&&/^https?:\/\/[^\s"'<>]+$/i.test(x.url)).slice(0,12)}
function linkCards(arr){const L=normLinks(arr);if(!L.length)return "";
  return `<div class="lkgrid">${L.map(x=>{const host=linkHost(x.url),s=siteOf(host),nm=s[0];
    return `<a class="lkcard" href="${esc(x.url)}" target="_blank" rel="noopener noreferrer"><span class="lkico" style="background:${s[1]}" aria-hidden="true">${esc(s[2])}</span><span class="lkbody"><b>${esc(x.title||nm)}</b><small>${esc(nm)}${host&&nm!==host?" · "+esc(host):""}</small>${x.desc?`<span class="lkdesc">${esc(x.desc)}</span>`:""}${lkMeta(x)}</span><span class="lkgo">Mở trang mới ↗</span></a>`}).join("")}</div>`}
function lkMeta(x){const K={tutorial:"Hướng dẫn",video:"Video",practice:"Luyện tập",game:"Trò chơi",reference:"Tham khảo",official:"Chính thức"};const m=[];
  if(x.lang)m.push(`<i class="lkl ${x.lang}">${x.lang==="vi"?"Tiếng Việt":"Tiếng Anh"}</i>`);
  if(x.ages){const r=String(x.ages).match(/^(\d{1,2})\s*[-–]\s*(\d{1,2})$/);if(r)m.push(`<i>${+r[2]>=60?r[1]+"+ tuổi":r[1]+"–"+r[2]+" tuổi"}</i>`)}
  if(x.kind&&K[x.kind])m.push(`<i>${K[x.kind]}</i>`);
  if(x.account)m.push(`<i class="lkacc">Cần tài khoản</i>`);
  return m.length?`<span class="lkmeta">${m.join("")}</span>`:""}

/* ---------- kiểm tra định dạng ---------- */
let LJ_BUILTIN=null;
function ljBuiltin(){if(!LJ_BUILTIN)LJ_BUILTIN={les:new Set(LESSONS.filter(l=>!l.ext).map(l=>l.id)),sub:new Set(SUBJECTS.filter(s=>!s.ext).map(s=>s.id)),icons:Object.keys(ICON).filter(k=>!k.startsWith("x-"))};return LJ_BUILTIN}
const isStr=(v,min,max)=>typeof v==="string"&&v.trim().length>=(min||1)&&v.length<=(max||1500);
function validateSubjectJSON(o){const e=[];
  if(!o||typeof o!=="object"||Array.isArray(o))return ["Môn học phải là một đối tượng JSON { … }."];
  if(typeof o.id!=="string"||!/^x-[a-z0-9][a-z0-9-]{1,40}$/.test(o.id))e.push("Mã môn (id) phải bắt đầu bằng “x-”, chỉ gồm chữ thường không dấu, số và gạch ngang (ví dụ x-doi-song-so).");
  else if(ljBuiltin().sub.has(o.id))e.push("Mã môn “"+o.id+"” trùng môn có sẵn.");
  if(!isStr(o.name,1,40))e.push("Thiếu tên môn (name), tối đa 40 ký tự.");
  if(o.desc!=null&&!isStr(o.desc,0,240))e.push("Mô tả môn (desc) tối đa 240 ký tự.");
  if(!(o.color in LJ_COLORS))e.push("Màu (color) phải là một trong: "+Object.keys(LJ_COLORS).join(", ")+".");
  if(o.icon!=null&&!ljBuiltin().icons.includes(o.icon))e.push("Biểu tượng (icon) phải là một trong: "+ljBuiltin().icons.join(", ")+".");
  return e}
function validateLessonJSON(o,ctx){ctx=ctx||{};const e=[];
  if(!o||typeof o!=="object"||Array.isArray(o))return ["Bài học phải là một đối tượng JSON { … }."];
  if(!ctx.preview){
    if(typeof o.id!=="string"||!/^x-[a-z0-9][a-z0-9-]{1,60}$/.test(o.id))e.push("Mã bài (id) phải bắt đầu bằng “x-”, chỉ gồm chữ thường không dấu, số và gạch ngang (ví dụ x-may-in).");
    else if(ljBuiltin().les.has(o.id))e.push("Mã bài “"+o.id+"” trùng bài có sẵn.");}
  const subjOK=typeof o.subj==="string"&&(ljBuiltin().sub.has(o.subj)||SUBJECTS.some(s=>s.id===o.subj)||(ctx.subjects&&ctx.subjects.has(o.subj)));
  if(!subjOK)e.push(o.subj?"Môn “"+plainTxt(o.subj,40)+"” không tồn tại. Tạo môn đó trước hoặc chọn môn có sẵn.":"Thiếu môn (subj).");
  if(!(ljBookSubj(o.subj)&&o.lvl==null)&&!LJ_LVLS.includes(o.lvl))e.push("Tầng (lvl) phải là mam, choi, cay hoặc rung"+(ljBookSubj(o.subj)?" — hoặc bỏ trống với bài Toán/Tin SGK (tự suy ra từ lớp).":"."));
  if(!isStr(o.title,2,120))e.push("Thiếu tiêu đề bài (title), từ 2 đến 120 ký tự.");
  if(o.min!=null&&!(Number.isFinite(o.min)&&o.min>=1&&o.min<=60))e.push("Thời lượng (min) phải là số phút từ 1 đến 60.");
  if(o.audience!=null&&!(o.audience in LJ_AUD))e.push("Đối tượng (audience) phải là kid, adult hoặc all.");
  if(o.enabled!=null&&typeof o.enabled!=="boolean")e.push("enabled phải là true hoặc false.");
  if(typeof o.intro==="string"){if(!isStr(o.intro,1,1500))e.push("Lời mở đầu (intro) đang trống.")}
  else if(!o.intro||typeof o.intro!=="object"||!(isStr(o.intro.young||"",1)||isStr(o.intro.old||"",1)))e.push("Thiếu lời mở đầu (intro): một chuỗi, hoặc { young, old }.");
  if(!Array.isArray(o.steps)||!o.steps.length)e.push("Bài cần ít nhất 1 bước (steps).");
  else{if(o.steps.length>20)e.push("Tối đa 20 bước mỗi bài.");
    o.steps.slice(0,20).forEach((s,i)=>{const P="Bước "+(i+1)+": ";
      if(!s||typeof s!=="object"){e.push(P+"phải là một đối tượng.");return}
      if(!(s.type in LJ_TYPES)){e.push(P+"loại bước (type) “"+plainTxt(s.type,20)+"” không hỗ trợ. Dùng: "+Object.keys(LJ_TYPES).join(", ")+".");return}
      if(s.pic!=null){const k=String(s.pic).split(":")[0];if(s.pic!==""&&!LJ_PIC_KINDS.includes(k))e.push(P+"hình (pic) “"+plainTxt(k,20)+"” không có. Dùng: "+LJ_PIC_KINDS.join(", ")+".")}
      const needText=!["choice","quiz","numeric","essay","truefalse"].includes(s.type);
      if(needText&&!isStr(s.text,1,1500))e.push(P+"thiếu nội dung (text).");
      if(s.type==="link"&&!normLinks(s.links).length)e.push(P+"cần ít nhất 1 liên kết hợp lệ (links: [{title, url bắt đầu bằng https://}]).");
      if(s.type==="choice"){
        if(!isStr(s.q,2,300))e.push(P+"thiếu câu hỏi tình huống (q).");
        if(!Array.isArray(s.opts)||s.opts.length<2||s.opts.length>6||!s.opts.every(x=>isStr(x,1,200)))e.push(P+"cần 2 đến 6 lựa chọn (opts), mỗi lựa chọn không để trống.");
        else if(!Number.isInteger(s.a)||s.a<0||s.a>=s.opts.length)e.push(P+"đáp án đúng (a) phải là số thứ tự từ 0 đến "+(s.opts.length-1)+" (0 là lựa chọn đầu tiên).");
        if(!isStr(s.why,1,400))e.push(P+"thiếu lời giải thích khi chọn đúng (why).");}
      if(s.type==="order"&&(!Array.isArray(s.items)||s.items.length<3||s.items.length>8||!s.items.every(x=>isStr(x,1,120))||new Set(s.items).size!==s.items.length))e.push(P+"cần 3 đến 8 thẻ (items) khác nhau, viết theo ĐÚNG thứ tự.");
      if(s.type==="typing"&&!(typeof s.practice==="string"&&/^[a-z ;,.\/']{3,200}$/.test(s.practice)))e.push(P+"đoạn luyện gõ (practice) dài 3–200 ký tự, chỉ chữ thường không dấu, dấu cách và ; , . /");
      if(s.type==="python"||s.type==="web"){
        if(!(typeof s.code==="string"&&s.code.length<=4000))e.push(P+"thiếu code mẫu (code), tối đa 4000 ký tự.");
        ["expect","expectCode"].forEach(f=>{if(s[f]!=null&&s[f]!==""&&!safeRe(s[f]))e.push(P+f+" không phải biểu thức tìm kiếm hợp lệ (hoặc dài quá 300 ký tự).")});
        if(s.type==="web"&&s.expect)e.push(P+"bước web chỉ dùng expectCode, không dùng expect.");}
      if(s.type==="word"&&!(s.goal in LJ_WORD_GOALS))e.push(P+"mục tiêu Word (goal) phải là một trong: "+Object.keys(LJ_WORD_GOALS).join(", ")+".");
      if(s.type==="excel"){const g=s.goal;
        if(!g||typeof g!=="object"||typeof g.cell!=="string"||!/^[A-Ha-h](1[0-2]|[1-9])$/.test(g.cell))e.push(P+"mục tiêu Excel cần ô (goal.cell) từ A1 đến H12.");
        else if(g.equals==null&&!isStr(g.formulaHas||"",1,60))e.push(P+"mục tiêu Excel cần goal.equals (giá trị đúng) hoặc goal.formulaHas (ví dụ SUM).");
        if(s.init!=null&&(typeof s.init!=="object"||Array.isArray(s.init)||!Object.keys(s.init).every(k=>/^[A-H](1[0-2]|[1-9])$/.test(k))))e.push(P+"dữ liệu ban đầu (init) dạng { \"A1\": \"Tên\", \"B2\": 5 }, ô từ A1 đến H12.");}
      validateStepV11(s,P,e,ctx);
    })}
  if(!o.check||typeof o.check!=="object")e.push("Thiếu câu đố cuối bài (check: { q, o, a }).");
  else{if(!isStr(o.check.q,2,300))e.push("Câu đố cuối: thiếu câu hỏi (check.q).");
    if(!Array.isArray(o.check.o)||o.check.o.length<2||o.check.o.length>6||!o.check.o.every(x=>isStr(x,1,150)))e.push("Câu đố cuối: cần 2 đến 6 đáp án (check.o).");
    else if(!Number.isInteger(o.check.a)||o.check.a<0||o.check.a>=o.check.o.length)e.push("Câu đố cuối: đáp án đúng (check.a) phải từ 0 đến "+(o.check.o.length-1)+".");}
  if(o.links!=null&&(!Array.isArray(o.links)||normLinks(o.links).length!==o.links.length))e.push("Liên kết tham khảo (links): mỗi mục cần title và url bắt đầu bằng http:// hoặc https://.");
  validateV11(o,e);
  return e}

/* ---------- chuyển JSON → bài học của engine ---------- */
const xlEq=(a,b)=>{const na=typeof a==="number"?a:parseFloat(a),nb=typeof b==="number"?b:parseFloat(b);
  if(Number.isFinite(na)&&Number.isFinite(nb)&&String(b).trim()!==""&&!isNaN(Number(String(b).trim())))return Math.abs(na-nb)<1e-9;
  return String(a).trim().toLowerCase()===String(b).trim().toLowerCase()};
function ljStep(s,tex){
  const T=tex?(x=>texInline(x,{br:true})):sanInline, t=T(s.text||""), tip=s.tip?T(s.tip):undefined, base={t,tip};
  const v11=ljStepV11(s,T); if(v11) return v11;
  switch(s.type){
    case "say":return Object.assign(base,{v:(s.fig&&figSVG(s.fig))||picFor(s.pic),example:s.example&&typeof s.example==="object"&&s.example.problem?{problem:T(s.example.problem),solution:T(s.example.solution||""),fig:figBox(s.example.fig)||undefined}:undefined});
    case "link":return Object.assign(base,{v:picFor(s.pic||"emoji:🔗|Tìm hiểu thêm"),linkstep:normLinks(s.links)});
    case "choice":return {t:T(s.text||s.q),tip,v:picFor(s.pic||"emoji:🤔|Em chọn gì?"),
      choice:{q:plainTxt(s.q),opts:s.opts.map(o=>T(o)),a:s.a,why:T(s.why),no:s.no?T(s.no):undefined}};
    case "order":return Object.assign(base,{v:picFor(s.pic||"emoji:🔢|Xếp thứ tự"),puzzle:{kind:"order",items:s.items.map(x=>String(x).slice(0,120)),hint:plainTxt(s.hint,200),ok:plainTxt(s.ok||"Đúng thứ tự rồi!",120)}});
    case "typing":return Object.assign(base,{v:kb({color:true}),practice:String(s.practice)});
    case "python":return Object.assign(base,{code:String(s.code||""),expect:safeRe(s.expect)||undefined,expectCode:safeRe(s.expectCode)||undefined,need:s.need?plainTxt(s.need,200):undefined});
    case "web":return Object.assign(base,{web:String(s.code||""),expectCode:safeRe(s.expectCode)||undefined,need:s.need?plainTxt(s.need,200):undefined});
    case "word":{const g=LJ_WORD_GOALS[s.goal],lines=String(s.init||"").split("\n");
      return Object.assign(base,{v:s.pic?picFor(s.pic):wordWin({lines:[{t:esc((lines[0]||"Văn bản của em").slice(0,40))}]}),
        wordlab:{init:lines.map((x,i)=>i?"<div>"+(esc(x)||"<br>")+"</div>":esc(x)).join(""),goal:h=>g[1].test(h),hint:plainTxt(s.hint||g[2],200),ok:plainTxt(s.ok||g[3],120)}})}
    case "excel":{const g=s.goal,cell=g.cell.toUpperCase(),fh=g.formulaHas?String(g.formulaHas).toUpperCase().replace(/\s/g,""):"";
      const init={};Object.entries(s.init||{}).forEach(([k,v])=>{init[k]=typeof v==="number"?v:String(v).slice(0,60)});
      const prev={};Object.entries(init).forEach(([k,v])=>{if(/^[A-E][1-6]$/.test(k))prev[k]=typeof v==="number"?v:esc(v)});
      return Object.assign(base,{v:s.pic?picFor(s.pic):excelWin({cells:prev,sel:cell<="E6"&&/^[A-E][1-6]$/.test(cell)?cell:undefined}),
        excellab:{init,sel:"A1",hint:plainTxt(s.hint||"Chọn ô "+cell+" rồi gõ vào thanh công thức, nhấn Enter.",200),ok:plainTxt(s.ok||"Ô "+cell+" đúng rồi!",120),
          goal:api=>{const raw=api.raw(cell).trim();if(fh&&!(raw[0]==="="&&raw.toUpperCase().replace(/\s/g,"").includes(fh)))return false;return g.equals==null?true:xlEq(api.v(cell),g.equals)}}})}
  }
  return Object.assign(base,{v:emojiCard("💡")});
}
function fromSubjectJSON(o){const c=LJ_COLORS[o.color]?o.color:"blue";
  return {id:o.id,name:esc(o.name),desc:esc(o.desc||""),color:`var(--c-${c})`,soft:`var(--c-${c}-soft)`,open:true,ext:true,icon:ljBuiltin().icons.includes(o.icon)?o.icon:"pc"}}
function fromJSON(o){
  const intro=typeof o.intro==="string"?{young:o.intro,old:o.intro}:{young:o.intro.young||o.intro.old,old:o.intro.old||o.intro.young};
  const aud=o.audience in LJ_AUD?o.audience:"kid";
  const tex=ljTex(o);
  const bk=o.books&&o.books.kntt,opt=o.optional==="a"||o.optional==="b"?o.optional:bk&&(bk.optional==="a"||bk.optional==="b")?bk.optional:undefined;
  return {id:o.id,subj:o.subj,lvl:LJ_LVLS.includes(o.lvl)?o.lvl:lvlFromGrade(o.grade),optional:opt,kind:typeof o.kind==="string"?plainTxt(o.kind,30):undefined,
    track:o.track&&typeof o.track==="object"&&typeof o.track.id==="string"?{id:plainTxt(o.track.id,40),level:Math.round(+o.track.level||1),session:Math.round(+o.track.session||1)}:undefined,grade:Number.isInteger(o.grade)?o.grade:undefined,strand:o.strand?plainTxt(o.strand,60):undefined,
    books:o.books&&typeof o.books==="object"?ljBooks(o.books,tex):undefined,tex,
    parent:typeof o.parent==="string"?o.parent:undefined,part:Number.isInteger(o.part)?o.part:undefined,of:Number.isInteger(o.of)?o.of:undefined,
    /* v5: theo tài liệu trường — dạng bài, nguồn, đề ôn tập chương */
    dangs:Array.isArray(o.dangs)?o.dangs.filter(x=>Number.isInteger(x)&&x>=1&&x<=30):undefined,
    school:o.school&&typeof o.school==="object"?{doc:o.school.doc?plainTxt(o.school.doc,80):undefined,unit:o.school.unit?plainTxt(o.school.unit,80):undefined}:undefined,
    de:o.de&&typeof o.de==="object"&&!Array.isArray(o.de)?{phut:Number.isFinite(o.de.phut)?o.de.phut:undefined,thangDiem:Number.isFinite(o.de.thangDiem)?o.de.thangDiem:undefined,
      diem:o.de.diem&&typeof o.de.diem==="object"?Object.assign({},o.de.diem):undefined,format:o.de.format?plainTxt(o.de.format,600):undefined}:undefined,
    goal:typeof o.goal==="string"&&o.goal.trim()?(tex?texInline(o.goal.trim().slice(0,300)):esc(o.goal.trim().slice(0,300))):undefined,title:tex?texInline(o.title.trim()):esc(o.title.trim()),min:Math.round(o.min||5),intro:{young:String(intro.young).slice(0,1500),old:String(intro.old).slice(0,1500)},
    steps:o.steps.slice(0,20).map(st=>ljStep(st,tex)),check:{q:String(o.check.q).slice(0,300),o:o.check.o.map(x=>String(x).slice(0,150)),a:o.check.a},
    links:o.links&&o.links.length?normLinks(o.links):undefined,ext:true,aud,adultOnly:aud==="adult"}}

/* ---------- nguồn nội dung: cơ sở dữ liệu ---------- */
const EXT={ldocs:{},sdocs:{},errors:[],status:"off"};
function applyExt(){
  ljBuiltin(); const errs=[];
  for(let i=SUBJECTS.length-1;i>=0;i--) if(SUBJECTS[i].ext) SUBJECTS.splice(i,1);
  Object.keys(ICON).forEach(k=>{if(k.startsWith("x-"))delete ICON[k]});
  const subs=[], offSub=new Set();
  Object.values(EXT.sdocs).sort((a,b)=>String(a.name||"").localeCompare(String(b.name||""),"vi")).forEach(o=>{
    const e=validateSubjectJSON(o); if(e.length){errs.push({kind:"môn",id:o&&o.id||"?",title:o&&o.name,errs:e});return}
    if(o.enabled===false){offSub.add(o.id);return}
    subs.push(fromSubjectJSON(o))});
  const ei=SUBJECTS.findIndex(s=>s.id==="exam"); SUBJECTS.splice(ei<0?SUBJECTS.length:ei,0,...subs);
  subs.forEach(s=>{ICON[s.id]=ICON[s.icon]||ICON.pc});
  for(let i=LESSONS.length-1;i>=0;i--) if(LESSONS[i].ext&&!LESSONS[i].preview) LESSONS.splice(i,1);
  const add=[];
  Object.values(EXT.ldocs).sort((a,b)=>((a.order||0)-(b.order||0))||String(a.title||"").localeCompare(String(b.title||""),"vi")).forEach(o=>{
    if(o&&offSub.has(o.subj)) return;
    const e=validateLessonJSON(o,{figSoft:true}); /* v7: hình lỗi không làm mất bài — bộ dựng bỏ qua hình đó (console.warn) */ if(e.length){errs.push({kind:"bài",id:o&&o.id||"?",title:o&&o.title,errs:e});return}
    if(o.enabled===false) return;
    try{add.push(fromJSON(o))}catch(x){errs.push({kind:"bài",id:o.id,title:o.title,errs:["Không chuyển đổi được: "+(x&&x.message||x)]})}});
  LESSONS.push(...add);
  let g=ADULT_PATH.find(x=>x.extra); if(!g){g={name:"Bài thêm",d:"Bài mới trung tâm soạn thêm",ids:[],extra:true};ADULT_PATH.push(g)}
  g.ids=add.filter(l=>l.aud==="adult"||l.aud==="all").map(l=>l.id);
  EXT.errors=errs;
}
/* M5: nhập gói lớn (278 bài) ghi liên tiếp → mỗi lần ghi kho báo một snapshot. Gộp: lần đầu áp dụng ngay,
   các snapshot dồn dập (< 150 ms) chỉ áp dụng một lần ở cuối, để trang không đơ khi lưu cả gói. */
let ljApT=null,ljApLast=0;
function ljApplySoon(){if(ljApT)return;const now=Date.now();
  if(now-ljApLast>150){ljApLast=now;applyExt();render();return}
  ljApT=setTimeout(()=>{ljApT=null;ljApLast=Date.now();applyExt();render()},150)}
function ljSubscribe(){
  if(!db) return; EXT.status="loading"; let first={l:false,s:false};
  const t=setTimeout(()=>{if(EXT.status==="loading"){EXT.status="timeout";render()}},10000);
  const done=k=>{first[k]=true;if(first.l&&first.s){clearTimeout(t);EXT.status="ok"}};
  const sub=(col,key,store)=>db.collection(col).onSnapshot(snap=>{
      const n={}; snap.docs.forEach(d=>{const v=d.data();if(v&&typeof v==="object")n[d.id]=Object.assign({},v,{id:v.id||d.id})});
      EXT[store]=n; if(!snap.metadata||!snap.metadata.fromCache) done(key); ljApplySoon();
    },()=>{clearTimeout(t);EXT.status="error";render()});
  sub("subjects","s","sdocs"); sub("lessons","l","ldocs");
}
let ljChain=Promise.resolve();
function ljQueue(fn){const p=ljChain.then(fn);ljChain=p.catch(()=>{});return p}
function ljPut(col,id,obj){if(!db)return Promise.reject({code:"nodb"});return ljQueue(()=>db.doc(col+"/"+id).set(obj))}
function ljDel(col,id){if(!db)return Promise.reject({code:"nodb"});return ljQueue(()=>db.doc(col+"/"+id).delete())}
function ljErrMsg(e){const c=e&&e.code;
  return c==="nodb"?"Chưa kết nối được cơ sở dữ liệu. Bài vẫn xem trước và xuất JSON được; hãy thử lại khi đã kết nối kho dữ liệu."
   :(c==="invalid_argument"||c==="permission-denied")?"Tài khoản này không có quyền lưu bài. Hãy đăng nhập bằng tài khoản quản trị của trung tâm."
   :c==="quota_exceeded"?"Kho dữ liệu đã đầy. Hãy xóa bớt bài cũ rồi lưu lại."
   :c==="resource_exhausted"?"Lưu nhanh quá, đợi vài giây rồi thử lại."
   :"Chưa lưu được, thử lại sau."}

/* ---------- xem trước & mở bài ---------- */
function openLesson(id){const LL=lesById(id);if(!LL)return;
  if(S.who&&!S.who.preview&&!isAdult(curKid())){S.prog=S.from==="track"?"tracks":LL.subj==="math"?"toan":LL.subj==="tin"?"tin":S.from==="tin"||S.from==="tracks"?S.from:"skills"; /* v5: phần x-tin… mở từ khóa → giữ Tin kỹ năng */S.lesFrom=S.from||null;S.from=null}
  S.sim=LL.simInit?newSim(LL.simInit,kidById(S.who.kid).name):null;if(S.sim&&LL.simSetup)LL.simSetup(S.sim);
  S.simDone={};S.mq={};S.mn={};S.simSetup={};S.choiceAns={};S.simMiss=0;S.lab={};S.blab={};S.puz={};S.tf={};S.mqBest={};S.examSaved=false;S.ic3=null;if(IC3T){clearInterval(IC3T);IC3T=null}
  go("lesson",{les:id,step:0,picked:null,voiceOverride:null,prac:{i:0,err:0},quizWrong:false})}
function startPreview(L){
  for(let i=LESSONS.length-1;i>=0;i--) if(LESSONS[i].preview) LESSONS.splice(i,1);
  L.preview=true; L.id=PREVIEW_LES; LESSONS.push(L);
  PREVIEW_KID=L.aud==="adult"?{id:PREVIEW_ID,name:"Người lớn",age:60,color:"#1e7a46",mode:"adult",call:"bạn"}:{id:PREVIEW_ID,name:"Bé",age:10,color:"#5a3db5"};
  if(!(S.who&&S.who.preview)) S.previewBack=S.who;
  S.who={kid:PREVIEW_ID,parent:true,preview:true}; delete S.progress[PREVIEW_ID];
  openLesson(L.id)}
function exitPreview(){
  for(let i=LESSONS.length-1;i>=0;i--) if(LESSONS[i].preview) LESSONS.splice(i,1);
  delete S.progress[PREVIEW_ID]; S.who=S.previewBack||{parent:true}; S.previewBack=null; S.ptab="studio"; ST().mode=ST().draft?"lesson":"list"; go("parent")}

