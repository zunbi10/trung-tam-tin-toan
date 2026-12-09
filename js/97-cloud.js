/* ===================== v9: MÓC GIAO DIỆN CHO KHO CLOUD + LƯU TRỮ NĂM HỌC (nạp sau js/96-navgroups.js) =====================
   Không sửa logic file cũ, bọc hàm như js/98-v8.js:
   1. Màn hình đăng nhập (chế độ cloud, DB trống): khung "Khởi tạo dữ liệu" (tạo admin + lớp/tài khoản mẫu) — chỉ chạy được khi máy chủ chưa có người dùng.
   2. Cài đặt (admin): chế độ kho; "Lưu trữ năm học": Xuất & dọn dữ liệu năm học cũ (tải file JSON → xác nhận → xoá bản ghi chi tiết), Nhập lại từ file (xem + khôi phục).
      Chạy được cả local lẫn cloud (STORE.archive; logic chung StoreRules.buildArchive).
   3. Trạng thái lưu: rớt mạng → "Chưa có mạng — đã lưu tạm trên máy, sẽ gửi khi có mạng". */
(function(){
  const V9={seeded:null,setupMsg:"",setupErr:"",busy:false,cut:"",year:"",msg:"",msgKind:"",file:null,confirm:false,imp:null};
  window.V9=V9;
  const cloud=()=>window.STORE&&STORE.kind==="cloud";
  /* hỏi "DB đã khởi tạo chưa" chỉ khi đang ở màn hình đăng nhập (đỡ 1 request mỗi lần mở trang khi đã đăng nhập) */
  let asked=false;const askSeeded=()=>{if(asked||!cloud()||!STORE.setup)return;asked=true;
    STORE.setup.status().then(j=>{V9.seeded=!!(j&&j.seeded);if(!V9.seeded&&typeof render==="function")render()}).catch(()=>{asked=false})};
  if(cloud()&&STORE.onOffline)STORE.onOffline(()=>{try{paintSync()}catch(e){}});
  if(cloud()&&STORE.onError)STORE.onError(e=>{try{S.sync=e&&e.code==="permission-denied"?"readonly":"error";paintSync()}catch(x){}});

  /* ---------- 3. trạng thái lưu ---------- */
  const _syncText=syncText;
  syncText=function(){if(cloud()&&STORE.offline()&&STORE.pending())return "Chưa có mạng — đã lưu tạm trên máy, sẽ gửi khi có mạng";return _syncText()};

  /* ---------- 1. khởi tạo dữ liệu ---------- */
  const _vLogin=vLogin;
  vLogin=function(){const h=_vLogin();if(!cloud())return h;askSeeded();
    if(V9.seeded!==false)return V9.setupMsg?h.replace('<div class="lbox">',`<p class="stmsg ok v9done" role="status">${esc(V9.setupMsg)}</p><div class="lbox">`):h;
    const box=`<div class="stbox v9setup" role="region" aria-label="Khởi tạo dữ liệu"><h2>Khởi tạo dữ liệu lần đầu</h2>
      <p>Máy chủ chưa có tài khoản nào. Đặt mật khẩu cho tài khoản quản trị <b>admin</b> (ít nhất 6 ký tự). Bước này chỉ chạy được một lần, khi cơ sở dữ liệu còn trống.</p>
      <label class="sf"><span>Mật khẩu admin</span><input id="v9-adminpw" type="password" autocomplete="new-password" minlength="6"></label>
      <label class="sf"><span><input type="checkbox" id="v9-sample" checked> Kèm lớp và tài khoản mẫu (giáo viên gv…, học sinh hs…, mật khẩu như bản demo)</span></label>
      ${V9.setupErr?`<p class="err" role="alert">${esc(V9.setupErr)}</p>`:""}${V9.setupMsg?`<p class="stmsg ok" role="status">${esc(V9.setupMsg)}</p>`:""}
      <div class="stactions"><button class="btn" data-act="v9-setup" ${V9.busy?"disabled":""}>Khởi tạo dữ liệu</button></div></div>`;
    return h.replace('<div class="lbox">',box+'<div class="lbox">')};

  /* ---------- 2. cài đặt: chế độ kho + lưu trữ năm học ---------- */
  function defaults(){const d=new Date(),y=d.getMonth()>=7?d.getFullYear():d.getFullYear()-1;/* năm học bắt đầu 1/8 */
    if(!V9.cut)V9.cut=y+"-08-01";if(!V9.year)V9.year=(y-1)+"–"+y}
  const KIND={local:"local (dữ liệu trong trình duyệt này)",cloud:"cloud (máy chủ Cloudflare D1, dùng chung mọi máy)",supabase:"supabase"};
  const _vAdminSettings=vAdminSettings;
  vAdminSettings=function(){defaults();let h=_vAdminSettings();const k=(window.STORE&&STORE.kind)||"local";
    h=h.replace(/Chế độ: <b>[^<]*<\/b>/,"Chế độ: <b>"+esc(KIND[k]||k)+"</b>");
    if(!window.STORE||!STORE.archive)return h; /* SupabaseStore chưa có lưu trữ năm học */
    const I=V9.imp;
    const cnt=o=>Object.entries(o||{}).map(([c,n])=>`${esc(c)}: ${n}`).join(" · ");
    const impHTML=I?`<div class="note"><b>File lưu trữ năm học ${esc(I.year||"")}</b> (trước ngày ${esc(new Date(I.before).toLocaleDateString("vi-VN"))}, xuất lúc ${esc(new Date(I.exportedAt).toLocaleString("vi-VN"))})<br>
      <small>${cnt(Object.fromEntries(Object.entries(I.collections||{}).map(([c,o])=>[c,Object.keys(o).length])))}</small>
      ${(()=>{const sub=(I.collections||{}).submissions||{},att=(I.collections||{}).attendance||{},users=(I.collections||{}).users||{};const by={};
        Object.values(sub).forEach(v=>{const d=v.d||{};if(!d.uid)return;const o=by[d.uid]||(by[d.uid]={n:0,s:0,k:0,att:0});o.n++;if(d.score10!=null){o.s+=+d.score10;o.k++}});
        Object.values(att).forEach(v=>{const d=v.d||{};if(!d.uid)return;const o=by[d.uid]||(by[d.uid]={n:0,s:0,k:0,att:0});if(d.s==="p"||d.s==="l")o.att++});
        const rows=Object.entries(by).slice(0,300);if(!rows.length)return "";
        return `<table class="tbl v9imp"><thead><tr><th>Học sinh</th><th>Bài nộp</th><th>TB bài tự chấm</th><th>Buổi có mặt</th></tr></thead><tbody>${rows.map(([u,o])=>`<tr><td>${esc(((users[u]||{}).d||{}).name||u)}</td><td>${o.n}</td><td>${o.k?Math.round(o.s/o.k*100)/100:"—"}</td><td>${o.att}</td></tr>`).join("")}</tbody></table>`})()}
      <div class="stactions"><button class="btn" data-act="v9-restore">Khôi phục vào kho</button><button class="btn ghost" data-act="v9-imp-close">Đóng</button></div></div>`:"";
    const box=`<div class="stbox v9arch" role="region" aria-label="Lưu trữ năm học"><h2>Lưu trữ năm học</h2>
      <p>Cuối năm: tải về <b>một file JSON</b> chứa toàn bộ dữ liệu chi tiết của năm học cũ (bài nộp, điểm chấm, điểm danh, buổi học, nhận xét, thông báo, học phí, tuyển sinh) — đủ để đọc lại hoặc khôi phục —
        rồi xoá các bản ghi chi tiết đó khỏi ${k==="cloud"?"máy chủ":"kho"}. Giữ lại: tài khoản và lịch sử lớp, lớp, sổ điểm, phiếu báo, tiến độ học (bỏ câu sai cũ), và một bản điểm tổng kết theo học sinh.</p>
      <div class="frow"><label class="sf"><span>Năm học</span><input id="v9-year" value="${esc(V9.year)}" maxlength="20"></label>
        <label class="sf"><span>Dọn dữ liệu trước ngày</span><input id="v9-cut" type="date" value="${esc(V9.cut)}"></label></div>
      ${V9.msg?`<p class="stmsg ${V9.msgKind||""}" role="status">${esc(V9.msg)}</p>`:""}
      ${V9.confirm&&V9.file?`<div class="note warn" role="alert"><b>Xác nhận xoá.</b> File đã tải về (${V9.fileN} bản ghi chi tiết). Hãy kiểm tra file đã nằm trong thư mục Tải về trước khi xoá.
        Gõ <b>XOA</b> vào ô dưới rồi bấm “Xoá dữ liệu chi tiết”.<label class="sf"><span>Gõ XOA</span><input id="v9-confirm" autocomplete="off" value="${esc(V9.ctext||"")}"></label>
        <div class="stactions"><button class="btn danger" data-act="v9-purge" ${V9.busy?"disabled":""}>Xoá dữ liệu chi tiết</button><button class="btn ghost" data-act="v9-cancel">Huỷ</button></div></div>`:""}
      <div class="stactions"><button class="btn" data-act="v9-export" ${V9.busy?"disabled":""}>Xuất &amp; dọn dữ liệu năm học cũ</button>
        <label class="btn ghost v9file">Nhập lại từ file<input type="file" id="v9-import" accept="application/json,.json" hidden></label></div>${impHTML}</div>`;
    return h+box};

  function download(name,obj){const blob=new Blob([JSON.stringify(obj)],{type:"application/json"});const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();
    setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},2000)}
  const readOpt=()=>{const y=document.getElementById("v9-year"),c=document.getElementById("v9-cut");if(y)V9.year=y.value.trim();if(c)V9.cut=c.value;
    const t=V9.cut?new Date(V9.cut+"T00:00:00").getTime():0;return {before:t,year:V9.year}};
  const say=(m,k)=>{V9.msg=m;V9.msgKind=k||"";V9.busy=false;render()};

  document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest('[data-act^="v9-"]');if(!b)return;const a=b.dataset.act;
    if(a==="v9-setup"){const pw=(document.getElementById("v9-adminpw")||{}).value||"",sample=!!(document.getElementById("v9-sample")||{}).checked;
      if(pw.length<6){V9.setupErr="Mật khẩu admin cần ít nhất 6 ký tự.";render();return}
      V9.busy=true;V9.setupErr="";render();
      STORE.setup.run({adminPassword:pw,sample}).then(r=>{V9.busy=false;V9.seeded=true;S.lastUser="admin";S.err="";
        V9.setupMsg="Đã khởi tạo dữ liệu ("+r.users+" tài khoản, "+r.classes+" lớp). Đăng nhập bằng mã admin và mật khẩu vừa đặt.";render()})
        .catch(err=>{V9.busy=false;V9.setupErr=errText(err);render()});return}
    if(a==="v9-export"){const o=readOpt();if(!o.before){say("Chọn ngày mốc trước khi xuất.","err");return}V9.busy=true;V9.msg="Đang xuất dữ liệu…";render();
      STORE.archive.build(o).then(file=>{const n=Object.entries(file.collections||{}).filter(([c])=>(window.StoreRules.DETAIL_COLS||[]).includes(c)).reduce((s,[,v])=>s+Object.keys(v).length,0);
        download("luu-tru-nam-hoc-"+String(o.year||"").replace(/[^\w-]+/g,"-")+".json",file);V9.file=file;V9.fileN=n;V9.confirm=true;
        say("Đã tải file lưu trữ ("+n+" bản ghi chi tiết). Kiểm tra file rồi xác nhận để xoá khỏi "+(cloud()?"máy chủ":"kho")+".","ok")}).catch(err=>say(errText(err),"err"));return}
    if(a==="v9-cancel"){V9.confirm=false;V9.file=null;say("Đã huỷ — chưa xoá dữ liệu nào.");return}
    if(a==="v9-purge"){const c=(document.getElementById("v9-confirm")||{}).value||V9.ctext||"";if(c.trim().toUpperCase()!=="XOA"){say("Chưa xoá: hãy gõ đúng chữ XOA để xác nhận.","err");return}
      const o=readOpt();V9.busy=true;render();
      STORE.archive.purge(o).then(r=>{V9.confirm=false;V9.file=null;V9.ctext="";say("Đã dọn "+(r.deleted||0)+" bản ghi chi tiết của năm học "+o.year+". Điểm tổng kết lưu ở mục lưu trữ “"+o.year+"”.","ok")}).catch(err=>say(errText(err),"err"));return}
    if(a==="v9-imp-close"){V9.imp=null;render();return}
    if(a==="v9-restore"){if(!V9.imp)return;V9.busy=true;render();
      STORE.archive.restore(V9.imp).then(r=>{V9.imp=null;say("Đã khôi phục "+(r.restored||0)+" bản ghi từ file (bản ghi đang có không bị ghi đè).","ok")}).catch(err=>say(errText(err),"err"));return}
  });
  document.addEventListener("input",e=>{const t=e.target;if(!t)return;if(t.id==="v9-cut")V9.cut=t.value;else if(t.id==="v9-year")V9.year=t.value;else if(t.id==="v9-confirm")V9.ctext=t.value});
  document.addEventListener("change",e=>{const t=e.target;if(t&&t.id==="v9-cut")V9.cut=t.value;if(!t||t.id!=="v9-import"||!t.files||!t.files[0])return;const f=t.files[0];
    f.text().then(txt=>{let o=null;try{o=JSON.parse(txt)}catch(err){}
      if(!o||o.format!=="trung-tam-archive"){say("File không phải file lưu trữ năm học.","err");return}V9.imp=o;say("Đã mở file lưu trữ năm học "+(o.year||"")+".","ok")})});
})();
