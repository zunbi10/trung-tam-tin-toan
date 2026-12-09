/* ===================== v7: HÌNH VẼ KHAI BÁO `fig` → SVG (FORMATS §1) ===================== */
/* Không phụ thuộc gì khác của trang: chạy được trong trình duyệt (classic script, hàm toàn cục) và trong node
   (require → module.exports) cho tools/fig-preview.mjs, scratchpad/math/validate-pack.js và kiểm thử.
   - figSVG(fig, {standalone}) → chuỗi <svg class="fig" role="img" aria-label=alt>; fig lỗi → "" + console.warn (không vỡ trang).
   - figCheck(fig) → {errors, warnings}: kiểm cấu trúc (điểm tham chiếu tồn tại, alt có, fn an toàn, khoá lạ).
   - figGeomCheck(fig) → [{level:"error"|"warn", msg}]: hình khớp ràng buộc khai báo (góc vuông, gạch bằng nhau, song song, số đo góc ghi trên hình).
   Toạ độ toán học (y hướng lên); trang tự co giãn đều hai trục (giữ đúng góc/tỉ lệ) và lật trục.
   Màu theo token qua lớp CSS (.fig .fg-*) trong css/app.css → tự đổi theo dark mode; bản độc lập (standalone) nhúng <style> riêng. */
(function(root){
"use strict";
const FIG_KEYS=["w","h","points","labels","segments","lines","rays","circles","polygons","angles","ticks","parallel","texts","axes","plots","bars","pie","line","alt","dots"];
const LBL_POS=["top","below","left","right","tl","tr","bl","br","none","above","bottom"];
const SEG_STY=["dash","bold","arrow"];
const FILLS=["brand","warm","ok","none"];
const SIDES=["top","above","below","bottom","left","right"];
const fesc=s=>String(s==null?"":s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
const isNum=v=>typeof v==="number"&&Number.isFinite(v);
const isPt=v=>Array.isArray(v)&&v.length===2&&isNum(v[0])&&isNum(v[1]);
const r1=v=>Math.round(v*10)/10;

/* ---------- biểu thức hàm an toàn: số, x, + - * / ^, ngoặc (nhân ngầm 2x, 3(x+1) được chấp nhận) ---------- */
function figFn(src){
  const s=String(src==null?"":src);
  if(!s.trim()||s.length>120)throw new Error("biểu thức rỗng hoặc dài quá 120 ký tự");
  if(!/^[0-9x.+\-*/^()\s,]+$/.test(s))throw new Error("chỉ được dùng số, x, + - * / ^ và ngoặc");
  const tk=[];let i=0;
  while(i<s.length){const c=s[i];
    if(/\s/.test(c)){i++;continue}
    if(/[0-9.,]/.test(c)){let j=i;while(j<s.length&&/[0-9.,]/.test(s[j]))j++;const t=s.slice(i,j).replace(",",".");if(!/^(\d+\.?\d*|\.\d+)$/.test(t))throw new Error("số không hợp lệ: "+s.slice(i,j));tk.push({t:"n",v:parseFloat(t)});i=j;continue}
    tk.push({t:c});i++}
  let p=0;const peek=()=>tk[p],eat=t=>{if(tk[p]&&tk[p].t===t){p++;return true}return false};
  function expr(){let a=term();for(;;){if(eat("+")){const l=a,r=term();a=x=>l(x)+r(x)}else if(eat("-")){const l=a,r=term();a=x=>l(x)-r(x)}else return a}}
  function term(){let a=unary();for(;;){if(eat("*")){const l=a,r=unary();a=x=>l(x)*r(x)}else if(eat("/")){const l=a,r=unary();a=x=>l(x)/r(x)}
      else if(peek()&&(peek().t==="n"||peek().t==="x"||peek().t==="(")){const l=a,r=pow();a=x=>l(x)*r(x)}else return a}}
  function unary(){if(eat("-")){const a=unary();return x=>-a(x)}if(eat("+"))return unary();return pow()}
  function pow(){const b=atom();if(eat("^")){const e=unary();return x=>Math.pow(b(x),e(x))}return b}
  function atom(){const t=peek();if(!t)throw new Error("biểu thức chưa hết");
    if(t.t==="n"){p++;const v=t.v;return ()=>v}
    if(t.t==="x"){p++;return x=>x}
    if(eat("(")){const a=expr();if(!eat(")"))throw new Error("thiếu dấu ngoặc đóng");return a}
    throw new Error("ký tự không mong đợi: "+t.t)}
  const f=expr();if(p<tk.length)throw new Error("ký tự thừa: "+tk[p].t);
  return f}

/* ---------- kiểm tra cấu trúc ---------- */
function figCheck(fig){const E=[],Wn=[];
  if(!fig||typeof fig!=="object"||Array.isArray(fig))return {errors:["fig phải là một đối tượng { … }."],warnings:Wn};
  Object.keys(fig).forEach(k=>{if(!FIG_KEYS.includes(k))Wn.push("khoá lạ “"+k+"” (bị bỏ qua).")});
  if(typeof fig.alt!=="string"||fig.alt.trim().length<3)E.push("thiếu alt (mô tả hình cho trình đọc màn hình) — bắt buộc.");
  else if(fig.alt.length>400)E.push("alt tối đa 400 ký tự.");
  ["w","h"].forEach(k=>{if(fig[k]!=null&&!(isNum(fig[k])&&fig[k]>=80&&fig[k]<=1000))E.push(k+" là số từ 80 đến 1000.")});
  const P=fig.points==null?{}:fig.points;
  if(fig.points!=null&&(typeof P!=="object"||Array.isArray(P)))E.push("points dạng {\"A\":[x,y], …}.");
  else Object.entries(P).forEach(([k,v])=>{if(!isPt(v))E.push("điểm “"+k+"” cần toạ độ [x, y] là hai số.");if(k.length>6)E.push("tên điểm “"+k.slice(0,10)+"” dài quá 6 ký tự.")});
  const has=n=>typeof n==="string"&&Object.prototype.hasOwnProperty.call(P,n)&&isPt(P[n]);
  const ref=(n,where)=>{if(!has(n))E.push(where+": điểm “"+String(n).slice(0,12)+"” chưa khai báo trong points.")};
  const arr=(k,fn)=>{if(fig[k]==null)return;if(!Array.isArray(fig[k])){E.push(k+" phải là mảng.");return}fig[k].forEach((x,i)=>fn(x,k+"["+i+"]"))};
  if(fig.labels!=null){if(typeof fig.labels!=="object"||Array.isArray(fig.labels))E.push("labels dạng {\"A\":\"top\"}.");
    else Object.entries(fig.labels).forEach(([k,v])=>{ref(k,"labels");if(!LBL_POS.includes(v))E.push("labels."+k+": vị trí phải là "+LBL_POS.join("|")+".")})}
  arr("segments",(s,w)=>{if(!Array.isArray(s)||s.length<2||s.length>3){E.push(w+": dạng [\"A\",\"B\"] hoặc [\"A\",\"B\",\"dash\"].");return}ref(s[0],w);ref(s[1],w);if(s[0]===s[1])E.push(w+": hai đầu mút trùng nhau.");
    if(s.length===3&&!SEG_STY.includes(s[2]))E.push(w+": kiểu nét phải là "+SEG_STY.join("|")+".")});
  ["lines","rays"].forEach(k=>arr(k,(s,w)=>{if(!Array.isArray(s)||s.length<2||s.length>3){E.push(w+": dạng [\"A\",\"B\"].");return}ref(s[0],w);ref(s[1],w);
    if(has(s[0])&&has(s[1])&&P[s[0]][0]===P[s[1]][0]&&P[s[0]][1]===P[s[1]][1])E.push(w+": hai điểm trùng nhau.");if(s.length===3&&!SEG_STY.includes(s[2]))E.push(w+": kiểu nét phải là "+SEG_STY.join("|")+".")}));
  arr("circles",(c,w)=>{if(!c||typeof c!=="object"){E.push(w+": dạng {\"c\":\"O\",\"r\":2}.");return}ref(c.c,w+".c");
    if(c.through!=null)ref(c.through,w+".through");else if(!(isNum(c.r)&&c.r>0))E.push(w+": cần bán kính r > 0 hoặc through.");
    if(c.arc!=null){if(!Array.isArray(c.arc)||c.arc.length!==2)E.push(w+".arc dạng [\"A\",\"B\"].");else c.arc.forEach(n=>ref(n,w+".arc"))}
    if(c.style!=null&&!SEG_STY.includes(c.style))E.push(w+".style phải là "+SEG_STY.join("|")+".")});
  arr("polygons",(g,w)=>{if(!g||!Array.isArray(g.pts)||g.pts.length<3){E.push(w+": cần pts ≥ 3 điểm.");return}g.pts.forEach(n=>ref(n,w));if(g.fill!=null&&!FILLS.includes(g.fill))E.push(w+".fill phải là "+FILLS.join("|")+".")});
  arr("angles",(a,w)=>{if(!a||typeof a!=="object"){E.push(w+": dạng {\"at\",\"from\",\"to\"}.");return}["at","from","to"].forEach(k=>ref(a[k],w+"."+k));
    if(a.arcs!=null&&!(Number.isInteger(a.arcs)&&a.arcs>=1&&a.arcs<=3))E.push(w+".arcs là 1, 2 hoặc 3.");
    if(a.label!=null&&(typeof a.label!=="string"||a.label.length>12))E.push(w+".label là chuỗi ngắn (≤ 12 ký tự).");
    if(a.right!=null&&typeof a.right!=="boolean")E.push(w+".right là true/false.")});
  arr("ticks",(t,w)=>{if(!Array.isArray(t)||t.length<2||t.length>3){E.push(w+": dạng [\"A\",\"B\",1].");return}ref(t[0],w);ref(t[1],w);if(t.length===3&&!(Number.isInteger(t[2])&&t[2]>=1&&t[2]<=4))E.push(w+": số gạch là 1–4.")});
  arr("parallel",(t,w)=>{if(!Array.isArray(t)||t.length<2||t.length>3){E.push(w+": dạng [\"A\",\"B\"] (tuỳ chọn số mũi tên thứ ba).");return}ref(t[0],w);ref(t[1],w);if(t.length===3&&!(Number.isInteger(t[2])&&t[2]>=1&&t[2]<=3))E.push(w+": số mũi tên là 1–3.")});
  arr("texts",(t,w)=>{if(!t||typeof t!=="object"){E.push(w+": dạng {\"at\":[x,y],\"t\":\"…\"}.");return}
    if(typeof t.t!=="string"||!t.t.length||t.t.length>40)E.push(w+".t là chữ 1–40 ký tự.");
    if(t.mid!=null){if(!Array.isArray(t.mid)||t.mid.length!==2)E.push(w+".mid dạng [\"B\",\"C\"].");else t.mid.forEach(n=>ref(n,w+".mid"))}
    else if(typeof t.at==="string")ref(t.at,w+".at");else if(!isPt(t.at))E.push(w+": cần at:[x,y] (hoặc tên điểm) hoặc mid:[\"A\",\"B\"].");
    if(t.side!=null&&!SIDES.includes(t.side)&&!LBL_POS.includes(t.side))E.push(w+".side phải là top|below|left|right.")});
  if(fig.axes!=null){const A=fig.axes;if(!A||typeof A!=="object")E.push("axes dạng {\"x\":[-4,4],\"y\":[-2,6]}.");
    else ["x","y"].forEach(k=>{const r=A[k];if(!(Array.isArray(r)&&r.length===2&&isNum(r[0])&&isNum(r[1])&&r[0]<r[1]&&r[1]-r[0]<=1000))E.push("axes."+k+" dạng [nhỏ, lớn].")})}
  arr("plots",(p,w)=>{if(!p||typeof p!=="object"){E.push(w+": dạng {\"fn\":\"x^2\"}.");return}
    try{figFn(p.fn)}catch(x){E.push(w+".fn không an toàn/không hợp lệ: "+x.message+".")}
    ["from","to"].forEach(k=>{if(p[k]!=null&&!isNum(p[k]))E.push(w+"."+k+" là số.")});if(isNum(p.from)&&isNum(p.to)&&p.from>=p.to)E.push(w+": from phải nhỏ hơn to.");
    if(fig.axes==null&&!(isNum(p.from)&&isNum(p.to)))E.push(w+": cần axes hoặc from/to.")});
  const chart=["bars","pie","line"].filter(k=>fig[k]!=null);
  if(chart.length>1)E.push("chỉ dùng một loại biểu đồ (bars | pie | line) trong một hình.");
  if(chart.length&&(fig.points||fig.segments||fig.axes||fig.plots))E.push("biểu đồ "+chart[0]+" dùng riêng, không trộn với points/segments/axes/plots.");
  chart.forEach(k=>{const C=fig[k];if(!C||typeof C!=="object"){E.push(k+" dạng {labels:[…], values:[…]}.");return}
    if(!Array.isArray(C.labels)||!C.labels.length||C.labels.length>16||!C.labels.every(x=>typeof x==="string"&&x.length<=24))E.push(k+".labels: 1–16 nhãn chữ (≤ 24 ký tự).");
    if(!Array.isArray(C.values)||!C.values.every(isNum))E.push(k+".values: mảng số.");
    else if(Array.isArray(C.labels)&&C.values.length!==C.labels.length)E.push(k+": số nhãn và số giá trị phải bằng nhau.");
    else if(k==="pie"&&(C.values.some(v=>v<0)||C.values.reduce((a,b)=>a+b,0)<=0))E.push("pie.values không âm và tổng > 0.");
    else if(k==="bars"&&C.values.some(v=>v<0))E.push("bars.values không âm.");
    if(C.unit!=null&&(typeof C.unit!=="string"||C.unit.length>16))E.push(k+".unit tối đa 16 ký tự.")});
  if(!chart.length&&!Object.keys(P).length&&!fig.axes)E.push("hình trống: cần points, axes hoặc một biểu đồ.");
  return {errors:E,warnings:Wn}}
const figValidate=fig=>figCheck(fig).errors;

/* ---------- kiểm hình khớp ràng buộc (dùng chung với tools/fig-check.py) ---------- */
function figGeomCheck(fig){const out=[];if(figCheck(fig).errors.length)return out;const P=fig.points||{};
  const ang=(at,a,b)=>{const u=[P[a][0]-P[at][0],P[a][1]-P[at][1]],v=[P[b][0]-P[at][0],P[b][1]-P[at][1]];
    const c=(u[0]*v[0]+u[1]*v[1])/(Math.hypot(...u)*Math.hypot(...v)||1);return Math.acos(Math.max(-1,Math.min(1,c)))*180/Math.PI};
  const len=(a,b)=>Math.hypot(P[a][0]-P[b][0],P[a][1]-P[b][1]);
  (fig.angles||[]).forEach((a,i)=>{const d=ang(a.at,a.from,a.to);
    if(a.right&&Math.abs(d-90)>1)out.push({level:"error",msg:"angles["+i+"] đánh dấu vuông tại "+a.at+" nhưng góc thật là "+d.toFixed(1)+"°."});
    const m=typeof a.label==="string"&&a.label.replace(",",".").match(/^\s*(\d+(?:\.\d+)?)\s*°\s*$/);
    if(m&&Math.abs(d-parseFloat(m[1]))>1)out.push({level:"error",msg:"angles["+i+"] ghi "+a.label+" nhưng góc vẽ là "+d.toFixed(1)+"°."})});
  const tg={};(fig.ticks||[]).forEach(t=>{const n=t[2]||1;(tg[n]=tg[n]||[]).push(t)});
  Object.entries(tg).forEach(([n,g])=>{if(g.length<2)return;const L=g.map(t=>len(t[0],t[1])),mx=Math.max(...L),mn=Math.min(...L);
    if(mn<=0||(mx-mn)/mx>0.02)out.push({level:"error",msg:"ticks "+n+" gạch: "+g.map((t,i)=>t[0]+t[1]+"="+L[i].toFixed(2)).join(", ")+" không bằng nhau (±2%)."})});
  const pg={};(fig.parallel||[]).forEach(t=>{const n=t[2]||1;(pg[n]=pg[n]||[]).push(t)});
  Object.entries(pg).forEach(([n,g])=>{if(g.length<2){out.push({level:"warn",msg:"parallel nhóm "+n+" chỉ có 1 đoạn."});return}
    const dir=t=>{const a=Math.atan2(P[t[1]][1]-P[t[0]][1],P[t[1]][0]-P[t[0]][0])*180/Math.PI;return ((a%180)+180)%180};
    const d0=dir(g[0]);g.slice(1).forEach(t=>{let d=Math.abs(dir(t)-d0);d=Math.min(d,180-d);
      if(d>1)out.push({level:"error",msg:"parallel: "+g[0][0]+g[0][1]+" và "+t[0]+t[1]+" lệch "+d.toFixed(1)+"° (không song song)."})})});
  /* tỉ lệ độ dài ghi trên đoạn (chỉ cảnh báo): các số ở texts.mid phải cùng tỉ lệ với độ dài vẽ */
  const rs=(fig.texts||[]).filter(t=>Array.isArray(t.mid)).map(t=>{const m=String(t.t).replace(",",".").match(/^\s*(\d+(?:\.\d+)?)\s*(cm|m|mm|dm|km)?\s*$/);return m?{t,v:parseFloat(m[1]),u:m[2]||"",L:len(t.mid[0],t.mid[1])}:null}).filter(x=>x&&x.v>0);
  const byU={};rs.forEach(x=>(byU[x.u]=byU[x.u]||[]).push(x));
  Object.values(byU).forEach(g=>{if(g.length<2)return;const k=g.map(x=>x.L/x.v),mx=Math.max(...k),mn=Math.min(...k);
    if((mx-mn)/mx>0.03)out.push({level:"warn",msg:"độ dài ghi trên hình không cùng tỉ lệ với hình vẽ: "+g.map(x=>x.t.mid.join("")+"="+x.t.t+" (vẽ "+x.L.toFixed(2)+")").join(", ")+"."})});
  return out}

/* ---------- hình học điểm/đoạn trong toạ độ màn hình ---------- */
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1]],add=(a,b)=>[a[0]+b[0],a[1]+b[1]],mul=(a,k)=>[a[0]*k,a[1]*k],nrm=a=>{const l=Math.hypot(a[0],a[1])||1;return [a[0]/l,a[1]/l]};
function segDist(p,a,b){const ab=sub(b,a),t=Math.max(0,Math.min(1,((p[0]-a[0])*ab[0]+(p[1]-a[1])*ab[1])/((ab[0]*ab[0]+ab[1]*ab[1])||1)));return Math.hypot(p[0]-a[0]-ab[0]*t,p[1]-a[1]-ab[1]*t)}
function segsCross(a,b,c,d){const o=(p,q,r)=>Math.sign((q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0]));return o(a,b,c)!==o(a,b,d)&&o(c,d,a)!==o(c,d,b)}
function boxSegGap(bx,a,b){/* khoảng cách từ đoạn ab tới hộp (0 nếu cắt) */
  const [x0,y0,x1,y1]=bx;const inside=p=>p[0]>=x0&&p[0]<=x1&&p[1]>=y0&&p[1]<=y1;if(inside(a)||inside(b))return 0;
  const C=[[x0,y0],[x1,y0],[x1,y1],[x0,y1]];for(let i=0;i<4;i++)if(segsCross(a,b,C[i],C[(i+1)%4]))return 0;
  const ptGap=p=>Math.hypot(Math.max(x0-p[0],0,p[0]-x1),Math.max(y0-p[1],0,p[1]-y1));
  return Math.min(...C.map(c=>segDist(c,a,b)),ptGap(a),ptGap(b))}
function boxOverlap(a,b){const w=Math.min(a[2],b[2])-Math.max(a[0],b[0]),h=Math.min(a[3],b[3])-Math.max(a[1],b[1]);return w>0&&h>0?w*h:0}
function clipLine(p,d,x0,y0,x1,y1,tmin){/* Liang–Barsky: đường p + t·d, t ∈ [tmin, ∞) hoặc (−∞, ∞) */
  let t0=tmin==null?-1e9:tmin,t1=1e9;const ck=(q,r)=>{if(Math.abs(q)<1e-12)return r>=0;const t=r/q;if(q<0){if(t>t1)return false;if(t>t0)t0=t}else{if(t<t0)return false;if(t<t1)t1=t}return true};
  if(!(ck(-d[0],p[0]-x0)&&ck(d[0],x1-p[0])&&ck(-d[1],p[1]-y0)&&ck(d[1],y1-p[1])))return null;return [add(p,mul(d,t0)),add(p,mul(d,t1))]}
const tw=(t,fs)=>{let w=0;for(const ch of String(t))w+=/[A-ZĐ0-9]/.test(ch)?0.64:/[il.,'’|:;!]/.test(ch)?0.3:/[mwMW]/.test(ch)?0.85:/\s/.test(ch)?0.3:0.56;return w*fs};

const PALETTE=6;
const STYLE_STANDALONE=`<style>
.fig{--fg-ink:#16213A;--fg-muted:#5B6880;--fg-grid:#DCE2EB;--fg-bg:#FFFFFF;--fg-brand:#1F4E9E;--fg-brand-soft:#E8EFFA;--fg-warm:#F2A516;--fg-warm-soft:#FFF3D6;--fg-ok:#1D8348;--fg-ok-soft:#E2F3E8;--fg-c0:#1F4E9E;--fg-c1:#F2A516;--fg-c2:#1D8348;--fg-c3:#7A3FC4;--fg-c4:#0F8273;--fg-c5:#C2362B;font-family:"Be Vietnam Pro",system-ui,sans-serif}
@media (prefers-color-scheme:dark){.fig{--fg-ink:#E7ECF5;--fg-muted:#9BA7BE;--fg-grid:#2A3550;--fg-bg:#151D30;--fg-brand:#8DB3F6;--fg-brand-soft:#1C2A46;--fg-warm:#F5B53A;--fg-warm-soft:#3A2C10;--fg-ok:#5CCB8C;--fg-ok-soft:#12301F;--fg-c0:#8DB3F6;--fg-c1:#F5B53A;--fg-c2:#5CCB8C;--fg-c3:#C4A0FF;--fg-c4:#43C4B1;--fg-c5:#FF8D80}}
${figCSS()}</style>`;
function figCSS(){return `.fig .fg-ln{stroke:var(--fg-ink);stroke-width:1.8;fill:none;stroke-linecap:round;stroke-linejoin:round}
.fig .fg-dash{stroke-dasharray:5 4;stroke-width:1.4}.fig .fg-bold{stroke-width:3}
.fig .fg-mk{stroke:var(--fg-ink);stroke-width:1.3;fill:none}.fig .fg-ah{fill:var(--fg-ink);stroke:none}
.fig .fg-pt{fill:var(--fg-ink)}.fig .fg-grid{stroke:var(--fg-grid);stroke-width:1}.fig .fg-ax{stroke:var(--fg-muted);stroke-width:1.3;fill:none}
.fig .fg-axh{fill:var(--fg-muted)}.fig .fg-plot{stroke:var(--fg-brand);stroke-width:2.2;fill:none;stroke-linejoin:round}
.fig .fg-f-brand{fill:var(--fg-brand-soft)}.fig .fg-f-warm{fill:var(--fg-warm-soft)}.fig .fg-f-ok{fill:var(--fg-ok-soft)}
.fig text{fill:var(--fg-ink);font-size:14px;font-weight:600;paint-order:stroke;stroke:var(--fg-bg);stroke-width:3px;stroke-linejoin:round}
.fig text.fg-sm{font-size:12px;font-weight:500}.fig text.fg-mu{fill:var(--fg-muted)}.fig text.fg-in{stroke:none;fill:#fff}
${[...Array(PALETTE).keys()].map(i=>`.fig .fg-c${i}{fill:var(--fg-c${i})}`).join("")}
.fig .fg-line{stroke:var(--fg-brand);stroke-width:2.4;fill:none}.fig .fg-slice{stroke:var(--fg-bg);stroke-width:2}`}

/* ---------- dựng SVG ---------- */
const WARNED=new Set();
let K=1; /* v8.2: hệ số phóng cỡ chữ trong viewBox (figSVG(fig,{k})) để chữ hiển thị ≥12px khi hình bị co trên điện thoại */
const FIGREG={}; /* v8.2: fig theo mã băm → dựng lại với k khác ở trình duyệt */
function figHash(o){const s=JSON.stringify(o);let h=5381;for(let i=0;i<s.length;i++)h=((h<<5)+h+s.charCodeAt(i))|0;return "f"+(h>>>0).toString(36)}
function figWarn(msg){if(WARNED.has(msg)||!root.console)return;WARNED.add(msg);console.warn(msg)}
function figSVG(fig,opt){opt=opt||{};K=Math.max(1,Math.min(2.2,+opt.k||1));
  try{const c=figCheck(fig);if(c.errors.length){figWarn("[fig] bỏ qua hình lỗi: "+c.errors.slice(0,3).join(" | ")+" — "+(fig&&fig.alt||""));return ""}
    fig0=fig;return (fig.bars||fig.pie||fig.line)?chartSVG(fig,opt):geoSVG(fig,opt)}
  catch(e){figWarn("[fig] không dựng được hình: "+(e&&e.message));return ""}
  finally{K=1}}
let fig0=null;
function wrap(W,H,alt,inner,opt,vb){const a=fesc(String(alt).trim());vb=vb||[0,0,W,H];W=vb[2];H=vb[3];
  let id="";if(!opt.standalone&&root.document&&fig0){const h=figHash(fig0);FIGREG[h]=fig0;id=` data-fid="${h}"${K>1?` data-k="${Math.round(K*100)/100}"`:""}`}
  return `<svg class="fig"${id} viewBox="${r1(vb[0])} ${r1(vb[1])} ${r1(W)} ${r1(H)}" width="${Math.round(W)}" height="${Math.round(H)}" style="max-width:${Math.round(W)}px" role="img" aria-label="${a}" xmlns="http://www.w3.org/2000/svg">${opt.standalone?STYLE_STANDALONE:""}<title>${a}</title>${inner}</svg>`}
const txt=(x,y,t,cls,anchor)=>`<text x="${r1(x)}" y="${r1(y)}"${cls?` class="${cls}"`:""}${K>1?` style="font-size:${r1((cls&&/fg-sm/.test(cls)?12:14)*K)}px"`:""}${anchor&&anchor!=="middle"?` text-anchor="${anchor}"`:` text-anchor="middle"`}>${fesc(t)}</text>`;
function arrowHead(tip,dir,size){const d=nrm(dir),n=[-d[1],d[0]],s=size||8,b=sub(tip,mul(d,s));
  return `<polygon class="fg-ah" points="${[tip,add(b,mul(n,s*0.42)),sub(b,mul(n,s*0.42))].map(p=>r1(p[0])+","+r1(p[1])).join(" ")}"/>`}

function geoSVG(fig,opt){
  const P=fig.points||{},names=Object.keys(P),W0=fig.w||320,H0=fig.h||220,pad=22;
  const A=fig.axes;
  /* khung toạ độ thế giới */
  let xs=[],ys=[];
  const radiusOf=c=>c.through!=null?Math.hypot(P[c.through][0]-P[c.c][0],P[c.through][1]-P[c.c][1]):c.r;
  if(A){xs.push(A.x[0],A.x[1]);ys.push(A.y[0],A.y[1])}
  names.forEach(n=>{xs.push(P[n][0]);ys.push(P[n][1])});
  (fig.circles||[]).forEach(c=>{const r=radiusOf(c),o=P[c.c];if(c.arc){xs.push(o[0]);ys.push(o[1])}else{xs.push(o[0]-r,o[0]+r);ys.push(o[1]-r,o[1]+r)}});
  (fig.texts||[]).forEach(t=>{if(isPt(t.at)){xs.push(t.at[0]);ys.push(t.at[1])}});
  (fig.plots||[]).forEach(p=>{if(!A&&isNum(p.from)){xs.push(p.from,p.to);try{const f=figFn(p.fn);for(let i=0;i<=40;i++){const x=p.from+(p.to-p.from)*i/40,y=f(x);if(Number.isFinite(y))ys.push(y)}}catch(e){}}});
  let mnx=Math.min(...xs),mxx=Math.max(...xs),mny=Math.min(...ys),mxy=Math.max(...ys);
  if(!(mxx-mnx>1e-9)){mnx-=1;mxx+=1}if(!(mxy-mny>1e-9)){mny-=1;mxy+=1}
  const bw=mxx-mnx,bh=mxy-mny,s=Math.min((W0-2*pad)/bw,(H0-2*pad)/bh);
  /* cắt bớt khoảng trống: kích thước thật vừa nội dung (không lớn hơn w×h khai báo) */
  const W=Math.min(W0,Math.max(120,bw*s+2*pad)),H=Math.min(H0,Math.max(80,bh*s+2*pad));
  const ox=(W-bw*s)/2,oy=(H-bh*s)/2;
  const X=p=>[ox+(p[0]-mnx)*s,oy+(mxy-p[1])*s];
  const Q={};names.forEach(n=>Q[n]=X(P[n]));
  const obst=[]; /* các đoạn đã vẽ (toạ độ màn hình) — để đặt nhãn tránh nét */
  const boxes=[]; /* hộp chữ đã đặt */
  const parts={grid:"",fill:"",ax:"",plot:"",ln:"",mk:"",pt:"",tx:""};
  const segStr=(a,b,sty)=>{obst.push([a,b]);const cl="fg-ln"+(sty==="dash"?" fg-dash":sty==="bold"?" fg-bold":"");
    return `<line class="${cl}" x1="${r1(a[0])}" y1="${r1(a[1])}" x2="${r1(b[0])}" y2="${r1(b[1])}"/>`+(sty==="arrow"?arrowHead(b,sub(b,a),9):"")};
  /* hệ trục */
  if(A){const step=(lo,hi)=>{const r=hi-lo;return r<=12?1:r<=24?2:r<=60?5:r<=120?10:Math.pow(10,Math.floor(Math.log10(r/6)))};
    const sx=step(A.x[0],A.x[1]),sy=step(A.y[0],A.y[1]);
    if(A.grid){for(let x=Math.ceil(A.x[0]/sx)*sx;x<=A.x[1]+1e-9;x+=sx){const a=X([x,A.y[0]]),b=X([x,A.y[1]]);parts.grid+=`<line class="fg-grid" x1="${r1(a[0])}" y1="${r1(a[1])}" x2="${r1(b[0])}" y2="${r1(b[1])}"/>`}
      for(let y=Math.ceil(A.y[0]/sy)*sy;y<=A.y[1]+1e-9;y+=sy){const a=X([A.x[0],y]),b=X([A.x[1],y]);parts.grid+=`<line class="fg-grid" x1="${r1(a[0])}" y1="${r1(a[1])}" x2="${r1(b[0])}" y2="${r1(b[1])}"/>`}}
    const y0=Math.min(Math.max(0,A.y[0]),A.y[1]),x0=Math.min(Math.max(0,A.x[0]),A.x[1]);
    const xa=X([A.x[0],y0]),xb=add(X([A.x[1],y0]),[10,0]),ya=X([x0,A.y[0]]),yb=add(X([x0,A.y[1]]),[0,-10]);
    parts.ax+=`<line class="fg-ax" x1="${r1(xa[0])}" y1="${r1(xa[1])}" x2="${r1(xb[0])}" y2="${r1(xb[1])}"/><line class="fg-ax" x1="${r1(ya[0])}" y1="${r1(ya[1])}" x2="${r1(yb[0])}" y2="${r1(yb[1])}"/>`;
    parts.ax+=`<polygon class="fg-axh" points="${r1(xb[0])},${r1(xb[1])} ${r1(xb[0]-8)},${r1(xb[1]-4)} ${r1(xb[0]-8)},${r1(xb[1]+4)}"/><polygon class="fg-axh" points="${r1(yb[0])},${r1(yb[1])} ${r1(yb[0]-4)},${r1(yb[1]+8)} ${r1(yb[0]+4)},${r1(yb[1]+8)}"/>`;
    obst.push([xa,xb],[ya,yb]);
    const put=(x,y,t,cls,an,skip)=>{const w=tw(t,12*K),hu=11*K,hd=3*K;const bx=an==="end"?[x-w-1,y-hu,x+1,y+hd]:an==="start"?[x-1,y-hu,x+w+1,y+hd]:[x-w/2-1,y-hu,x+w/2+1,y+hd];
      if(skip&&boxes.some(b=>boxOverlap([bx[0]-3,bx[1],bx[2]+3,bx[3]],b)>0))return;boxes.push(bx);parts.tx+=txt(x,y,t,cls,an)};
    if(x0===0&&y0===0){const o=X([0,0]);put(o[0]-5,o[1]+3+12*K,"O","fg-sm fg-mu","end")}
    put(xb[0]-3,xb[1]-8,"x","fg-sm fg-mu");put(yb[0]+10,yb[1]+10*K,"y","fg-sm fg-mu","start");
    const fmt=v=>String(Math.round(v*100)/100).replace(".",",").replace("-","−");
    for(let x=Math.ceil(A.x[0]/sx)*sx;x<=A.x[1]+1e-9;x+=sx){if(Math.abs(x)<1e-9)continue;const p=X([x,y0]);parts.ax+=`<line class="fg-ax" x1="${r1(p[0])}" y1="${r1(p[1]-3)}" x2="${r1(p[0])}" y2="${r1(p[1]+3)}"/>`;put(p[0],p[1]+3+12*K,fmt(x),"fg-sm fg-mu","middle",1)}
    for(let y=Math.ceil(A.y[0]/sy)*sy;y<=A.y[1]+1e-9;y+=sy){if(Math.abs(y)<1e-9)continue;const p=X([x0,y]);parts.ax+=`<line class="fg-ax" x1="${r1(p[0]-3)}" y1="${r1(p[1])}" x2="${r1(p[0]+3)}" y2="${r1(p[1])}"/>`;put(p[0]-6,p[1]+4*K,fmt(y),"fg-sm fg-mu","end",1)}}
  /* đa giác tô */
  (fig.polygons||[]).forEach(g=>{const pts=g.pts.map(n=>Q[n]),ps=pts.map(p=>r1(p[0])+","+r1(p[1])).join(" ");
    if(g.fill&&g.fill!=="none")parts.fill+=`<polygon class="fg-f-${g.fill}" points="${ps}"/>`;
    else{parts.ln+=`<polygon class="fg-ln" points="${ps}"/>`;pts.forEach((p,i)=>obst.push([p,pts[(i+1)%pts.length]]))}});
  /* đồ thị hàm */
  (fig.plots||[]).forEach(p=>{const f=figFn(p.fn),lo=isNum(p.from)?p.from:A.x[0],hi=isNum(p.to)?p.to:A.x[1];
    const ylo=A?A.y[0]-(A.y[1]-A.y[0])*0.02:-1e9,yhi=A?A.y[1]+(A.y[1]-A.y[0])*0.02:1e9;let path="",pen=false,prev=null;
    for(let i=0;i<=240;i++){const x=lo+(hi-lo)*i/240,y=f(x);if(!Number.isFinite(y)||y<ylo||y>yhi){pen=false;prev=null;continue}
      const q=X([x,y]);path+=(pen?"L":"M")+r1(q[0])+" "+r1(q[1]);if(prev&&i%6===0)obst.push([prev,q]);if(!prev||i%6===0)prev=q;pen=true}
    if(path)parts.plot+=`<path class="fg-plot" d="${path}"/>`});
  /* đường tròn / cung */
  (fig.circles||[]).forEach(c=>{const o=Q[c.c],r=radiusOf(c)*s,cl="fg-ln"+(c.style==="dash"?" fg-dash":c.style==="bold"?" fg-bold":"");
    if(c.arc){const a=P[c.arc[0]],b=P[c.arc[1]],O=P[c.c];let t1=Math.atan2(a[1]-O[1],a[0]-O[0]),t2=Math.atan2(b[1]-O[1],b[0]-O[0]);let sp=t2-t1;while(sp<=0)sp+=2*Math.PI;
      const p1=X([O[0]+radiusOf(c)*Math.cos(t1),O[1]+radiusOf(c)*Math.sin(t1)]),p2=X([O[0]+radiusOf(c)*Math.cos(t2),O[1]+radiusOf(c)*Math.sin(t2)]);
      parts.ln+=`<path class="${cl}" d="M${r1(p1[0])} ${r1(p1[1])}A${r1(r)} ${r1(r)} 0 ${sp>Math.PI?1:0} 0 ${r1(p2[0])} ${r1(p2[1])}"/>`;
      for(let i=0;i<24;i++){const u=t1+sp*i/24,v=t1+sp*(i+1)/24;obst.push([X([O[0]+radiusOf(c)*Math.cos(u),O[1]+radiusOf(c)*Math.sin(u)]),X([O[0]+radiusOf(c)*Math.cos(v),O[1]+radiusOf(c)*Math.sin(v)])])}}
    else{parts.ln+=`<circle class="${cl}" cx="${r1(o[0])}" cy="${r1(o[1])}" r="${r1(r)}"/>`;
      for(let i=0;i<48;i++){const u=2*Math.PI*i/48,v=2*Math.PI*(i+1)/48;obst.push([[o[0]+r*Math.cos(u),o[1]+r*Math.sin(u)],[o[0]+r*Math.cos(v),o[1]+r*Math.sin(v)]])}}});
  /* đường thẳng, tia (kéo tới mép) */
  const E0=[4,4,W-4,H-4];
  (fig.lines||[]).forEach(l=>{const a=Q[l[0]],b=Q[l[1]],c=clipLine(a,nrm(sub(b,a)),...E0,null);if(c)parts.ln+=segStr(c[0],c[1],l[2]==="arrow"?"":l[2])});
  (fig.rays||[]).forEach(l=>{const a=Q[l[0]],b=Q[l[1]],c=clipLine(a,nrm(sub(b,a)),...E0,0);if(c)parts.ln+=segStr(a,c[1],l[2])});
  (fig.segments||[]).forEach(sg=>{parts.ln+=segStr(Q[sg[0]],Q[sg[1]],sg[2])});
  /* góc */
  const angLabels=[];
  (fig.angles||[]).forEach(a=>{const o=Q[a.at],u=nrm(sub(Q[a.from],o)),v=nrm(sub(Q[a.to],o));
    const arm=Math.min(Math.hypot(...sub(Q[a.from],o)),Math.hypot(...sub(Q[a.to],o)));
    if(a.right){const k=Math.min(10,arm*0.35),p1=add(o,mul(u,k)),p2=add(p1,mul(v,k)),p3=add(o,mul(v,k));
      parts.mk+=`<path class="fg-mk" d="M${r1(p1[0])} ${r1(p1[1])}L${r1(p2[0])} ${r1(p2[1])}L${r1(p3[0])} ${r1(p3[1])}"/>`;obst.push([p1,p2],[p2,p3])}
    let t1=Math.atan2(u[1],u[0]),t2=Math.atan2(v[1],v[0]),d=t2-t1;while(d>Math.PI)d-=2*Math.PI;while(d<=-Math.PI)d+=2*Math.PI;
    const R0=Math.max(9,Math.min(17,arm*0.4)),n=a.right?0:(a.arcs||1);
    for(let i=0;i<n;i++){const r=R0+i*4,p1=add(o,[r*Math.cos(t1),r*Math.sin(t1)]),p2=add(o,[r*Math.cos(t1+d),r*Math.sin(t1+d)]);
      parts.mk+=`<path class="fg-mk" d="M${r1(p1[0])} ${r1(p1[1])}A${r1(r)} ${r1(r)} 0 0 ${d>0?1:0} ${r1(p2[0])} ${r1(p2[1])}"/>`;
      for(let j=0;j<6;j++){const q1=add(o,[r*Math.cos(t1+d*j/6),r*Math.sin(t1+d*j/6)]),q2=add(o,[r*Math.cos(t1+d*(j+1)/6),r*Math.sin(t1+d*(j+1)/6)]);obst.push([q1,q2])}}
    if(a.label){const bis=t1+d/2;angLabels.push({t:a.label,o,bis,R:(a.right?12:R0+(n-1)*4)+4})}});
  /* gạch bằng nhau, mũi tên song song */
  const tickOn={};
  (fig.ticks||[]).forEach(t=>{const a=Q[t[0]],b=Q[t[1]],n=t[2]||1,d=nrm(sub(b,a)),nn=[-d[1],d[0]],m=mul(add(a,b),0.5);tickOn[[t[0],t[1]].sort().join("|")]=1;
    for(let i=0;i<n;i++){const c=add(m,mul(d,(i-(n-1)/2)*4.5)),p1=add(c,mul(nn,5.5)),p2=sub(c,mul(nn,5.5));parts.mk+=`<line class="fg-mk" x1="${r1(p1[0])}" y1="${r1(p1[1])}" x2="${r1(p2[0])}" y2="${r1(p2[1])}"/>`;obst.push([p1,p2])}});
  (fig.parallel||[]).forEach(t=>{const a=Q[t[0]],b=Q[t[1]],n=t[2]||1,d=nrm(sub(b,a)),nn=[-d[1],d[0]],m=add(a,mul(sub(b,a),tickOn[[t[0],t[1]].sort().join("|")]?0.66:0.5));
    for(let i=0;i<n;i++){const c=add(m,mul(d,(i-(n-1)/2)*5+3)),p1=add(sub(c,mul(d,5)),mul(nn,4.5)),p2=sub(sub(c,mul(d,5)),mul(nn,4.5));
      parts.mk+=`<path class="fg-mk" d="M${r1(p1[0])} ${r1(p1[1])}L${r1(c[0])} ${r1(c[1])}L${r1(p2[0])} ${r1(p2[1])}"/>`}});
  /* điểm */
  const dotted=fig.dots===false?[]:names.filter(n=>{if(/^_/.test(n))return false;return !(/^[a-z]$/.test(n)&&!((fig.segments||[]).some(s=>s.includes(n))||(fig.circles||[]).some(c=>c.c===n)))});
  dotted.forEach(n=>{const q=Q[n];parts.pt+=`<circle class="fg-pt" cx="${r1(q[0])}" cy="${r1(q[1])}" r="2.6"/>`;boxes.push([q[0]-3,q[1]-3,q[0]+3,q[1]+3])});
  /* ---- đặt nhãn: thử nhiều vị trí, chọn vị trí ít đè nét/chữ nhất ---- */
  const FS=14*K;
  const cost=bx=>{let c=0;for(const sg of obst){const g=boxSegGap(bx,sg[0],sg[1]);if(g<3)c+=(3-g)*40+(g===0?120:0)}
    for(const b of boxes){const o=boxOverlap(bx,b);if(o>0)c+=o*6+150}
    if(bx[0]<1||bx[1]<1||bx[2]>W-1||bx[3]>H-1)c+=400;return c};
  const place=(cands,t,fs,cls)=>{let best=null;const w=tw(t,fs),h=fs*0.78;
    cands.forEach(cd=>{const cx=cd.x,cy=cd.y,bx=[cx-w/2-1,cy-h/2-1,cx+w/2+1,cy+h/2+1],c=cost(bx)+(cd.pen||0);if(!best||c<best.c)best={c,bx,cx,cy}});
    boxes.push(best.bx);parts.tx+=txt(best.cx,best.cy+fs*0.36,t,cls);return best};
  const DIRS={top:[0,-1],below:[0,1],bottom:[0,1],above:[0,-1],left:[-1,0],right:[1,0],tl:[-.72,-.72],tr:[.72,-.72],bl:[-.72,.72],br:[.72,.72]};
  const Lb=fig.labels||{};
  const nb={};const link=(a,b)=>{(nb[a]=nb[a]||[]).push(b);(nb[b]=nb[b]||[]).push(a)};
  (fig.segments||[]).concat(fig.lines||[],fig.rays||[]).forEach(s=>link(s[0],s[1]));(fig.polygons||[]).forEach(g=>g.pts.forEach((n,i)=>link(n,g.pts[(i+1)%g.pts.length])));
  const cen=names.length?mul(names.reduce((acc,n)=>add(acc,Q[n]),[0,0]),1/names.length):[W/2,H/2];
  const ptCands=(n,w,h)=>{const q=Q[n];let pref=[0,0];(nb[n]||[]).forEach(m=>{if(Q[m])pref=add(pref,nrm(sub(q,Q[m])))});
    if(Math.hypot(...pref)<0.3)pref=sub(q,cen);if(Math.hypot(...pref)<0.3)pref=[0.6,-0.8];pref=nrm(pref);
    const out=[];for(let k=0;k<16;k++){const t=k*Math.PI/8,d=[Math.cos(t),Math.sin(t)];[9,14,20].forEach((r,ri)=>{
      const ex=Math.abs(d[0])*w/2+Math.abs(d[1])*h/2; /* đẩy hộp ra khỏi điểm theo hướng d */
      out.push({x:q[0]+d[0]*(r+ex),y:q[1]+d[1]*(r+ex),pen:(1-(d[0]*pref[0]+d[1]*pref[1]))*14+ri*10})})}return out};
  names.forEach(n=>{const pos=Lb[n];if(pos==="none")return;if(/^_/.test(n))return;const w=tw(n,FS),h=FS*0.78,q=Q[n];
    if(pos&&DIRS[pos]){const d=DIRS[pos],ex=Math.abs(d[0])*w/2+Math.abs(d[1])*h/2;const r=10+ex;place([{x:q[0]+d[0]*r,y:q[1]+d[1]*r},{x:q[0]+d[0]*(r+5),y:q[1]+d[1]*(r+5),pen:20}],n,FS);return}
    place(ptCands(n,w,h),n,FS)});
  angLabels.forEach(L=>{const w=tw(L.t,12*K),c=[];[0,1,2,3,4,5,6].forEach(i=>[0,-0.25,0.25,-0.45,0.45].forEach(dt=>{const r=L.R+w/2+i*5,b=L.bis+dt;c.push({x:L.o[0]+r*Math.cos(b),y:L.o[1]+r*Math.sin(b),pen:i*8+Math.abs(dt)*30})}));place(c,L.t,12*K,"fg-sm")});
  (fig.texts||[]).forEach(t=>{const w=tw(t.t,13*K),c=[];
    if(Array.isArray(t.mid)){const a=Q[t.mid[0]],b=Q[t.mid[1]],m=mul(add(a,b),0.5),d=nrm(sub(b,a));let nn=[-d[1],d[0]];
      const sd=t.side&&DIRS[t.side];if(sd){if(nn[0]*sd[0]+nn[1]*sd[1]<0)nn=mul(nn,-1)}else if((m[0]-cen[0])*nn[0]+(m[1]-cen[1])*nn[1]<0)nn=mul(nn,-1);
      const ex=Math.abs(nn[0])*w/2+Math.abs(nn[1])*13*K*0.4;
      [0,1,2,3,4].forEach(i=>[0,-0.18,0.18].forEach(sh=>{const r=8+ex+i*5,base=add(m,mul(sub(b,a),sh));c.push({x:base[0]+nn[0]*r,y:base[1]+nn[1]*r,pen:i*9+Math.abs(sh)*60})}));
      if(!sd)[0,1,2].forEach(i=>{const r=8+ex+i*5;c.push({x:m[0]-nn[0]*r,y:m[1]-nn[1]*r,pen:45+i*9})})}
    else{const q=typeof t.at==="string"?Q[t.at]:X(t.at),sd=t.side&&DIRS[t.side];const base=sd?add(q,mul(sd,12+w/2*Math.abs(sd[0]))):q;
      c.push({x:base[0],y:base[1]});for(let k=0;k<8;k++){const a=k*Math.PI/4;[6,11,17,w/2+8,w/2+16].forEach((r,i)=>c.push({x:base[0]+r*Math.cos(a),y:base[1]+r*Math.sin(a),pen:12+i*10}))}}
    place(c,t.t,13*K,"fg-sm")});
  const inner=parts.grid+parts.fill+parts.ax+parts.plot+parts.ln+parts.mk+parts.pt+parts.tx;
  /* nhãn nằm sát mép → nới khung nhìn để chữ không bị cắt */
  let x0=0,y0=0,x1=W,y1=H;boxes.forEach(b=>{x0=Math.min(x0,b[0]-2);y0=Math.min(y0,b[1]-2);x1=Math.max(x1,b[2]+2);y1=Math.max(y1,b[3]+2)});
  return wrap(W,H,fig.alt,inner,opt,[x0,y0,x1-x0,y1-y0])}

/* ---------- biểu đồ: cột · đoạn thẳng · quạt ---------- */
function niceMax(v){if(v<=0)return 1;const e=Math.pow(10,Math.floor(Math.log10(v))),m=v/e;return (m<=1?1:m<=2?2:m<=2.5?2.5:m<=5?5:10)*e}
const fmtN=v=>String(Math.round(v*100)/100).replace(".",",");
function chartSVG(fig,opt){const W=fig.w||320,H=fig.h||220;let g="";
  if(fig.pie){const C=fig.pie,tot=C.values.reduce((a,b)=>a+b,0),cx=Math.min(W*0.32,H/2),cy=H/2,R=Math.min(cx,cy)-12;let a0=-Math.PI/2;
    C.values.forEach((v,i)=>{const sp=v/tot*2*Math.PI,a1=a0+sp,cls="fg-slice fg-c"+(i%PALETTE);
      if(sp>=2*Math.PI-1e-9)g+=`<circle class="${cls}" cx="${r1(cx+12)}" cy="${r1(cy)}" r="${r1(R)}"/>`;
      else if(sp>0)g+=`<path class="${cls}" d="M${r1(cx+12)} ${r1(cy)}L${r1(cx+12+R*Math.cos(a0))} ${r1(cy+R*Math.sin(a0))}A${r1(R)} ${r1(R)} 0 ${sp>Math.PI?1:0} 1 ${r1(cx+12+R*Math.cos(a1))} ${r1(cy+R*Math.sin(a1))}Z"/>`;
      const pct=Math.round(v/tot*1000)/10;if(sp>0.45){const m=a0+sp/2;g+=txt(cx+12+R*0.62*Math.cos(m),cy+R*0.62*Math.sin(m)+4,fmtN(pct)+"%","fg-sm")}
      a0=a1});
    const lx=cx*2+30,lh=Math.max(Math.min(22,(H-20)/C.labels.length),15*K);
    C.labels.forEach((l,i)=>{const y=H/2-(C.labels.length*lh)/2+i*lh+lh/2;g+=`<rect class="fg-c${i%PALETTE}" x="${r1(lx)}" y="${r1(y-6*K)}" width="${r1(12*K)}" height="${r1(12*K)}" rx="3"/>`+txt(lx+6+12*K,y+4*K,l+" — "+fmtN(Math.round(C.values[i]/tot*1000)/10)+"%","fg-sm","start")});
    return wrap(W,H,fig.alt,g,opt)}
  const C=fig.bars||fig.line,isBar=!!fig.bars,n=C.values.length,mx=niceMax(Math.max(...C.values,0)),mn=isBar?0:Math.min(0,Math.min(...C.values));
  const L=Math.max(40,6+tw(fmtN(mx),12*K)+4),Rr=10,T=(C.unit?24:14)*K,B=16+14*K,pw=W-L-Rr,ph=H-T-B,Y=v=>T+ph*(1-(v-mn)/(mx-mn||1)),slot=pw/n;
  for(let i=0;i<=4;i++){const v=mn+(mx-mn)*i/4,y=Y(v);g+=`<line class="fg-grid" x1="${L}" y1="${r1(y)}" x2="${W-Rr}" y2="${r1(y)}"/>`+txt(L-6,y+4,fmtN(v),"fg-sm fg-mu","end")}
  g+=`<line class="fg-ax" x1="${L}" y1="${r1(Y(mn))}" x2="${W-Rr}" y2="${r1(Y(mn))}"/><line class="fg-ax" x1="${L}" y1="${T-6}" x2="${L}" y2="${r1(Y(mn))}"/>`;
  if(C.unit)g+=txt(L-6,12*K,"("+C.unit+")","fg-sm fg-mu","start");
  const pts=[];
  C.values.forEach((v,i)=>{const cx=L+slot*(i+0.5),y=Y(v);
    if(isBar){const bw=Math.min(36,slot*0.6);g+=`<rect class="fg-c0" x="${r1(cx-bw/2)}" y="${r1(y)}" width="${r1(bw)}" height="${r1(Math.max(0,Y(mn)-y))}" rx="3"/>`}
    pts.push([cx,y]);g+=txt(cx,y-6,fmtN(v),"fg-sm");g+=txt(cx,H-B+5+12*K,C.labels[i],"fg-sm fg-mu")});
  if(!isBar){g+=`<polyline class="fg-line" points="${pts.map(p=>r1(p[0])+","+r1(p[1])).join(" ")}"/>`+pts.map(p=>`<circle class="fg-c0" cx="${r1(p[0])}" cy="${r1(p[1])}" r="3.5"/>`).join("")}
  return wrap(W,H,fig.alt,g,opt)}

/* ---------- tìm mọi fig trong một gói / sổ tay / đề (dùng cho công cụ) ---------- */
function figCollect(obj){const out=[];
  const walk=(o,path,ctx)=>{if(Array.isArray(o)){o.forEach((x,i)=>walk(x,path+"["+i+"]",ctx));return}if(!o||typeof o!=="object")return;
    const c2=Object.assign({},ctx);if(typeof o.id==="string")c2.id=o.id;if(typeof o.title==="string")c2.title=o.title;
    Object.entries(o).forEach(([k,v])=>{const p=path?path+"."+k:k;if(k==="fig"&&v&&typeof v==="object"&&!Array.isArray(v))out.push({path:p,fig:v,ctx:c2});else walk(v,p,c2)})};
  walk(obj,"",{});return out}

function figBox(fig){if(fig==null)return "";const h=figSVG(fig);return h?'<div class="figbox">'+h+'</div>':""}
const API={FIGREG,figBox,figSVG,figCheck,figValidate,figGeomCheck,figFn,figCollect,figCSS,FIG_KEYS};
if(typeof module!=="undefined"&&module.exports)module.exports=API;
Object.assign(root,API);
})(typeof window!=="undefined"?window:globalThis);
