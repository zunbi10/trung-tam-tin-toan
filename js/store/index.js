/* Chọn adapter dữ liệu → window.STORE (giao diện trong docs/KIEN-TRUC.md).
   Thứ tự ưu tiên:
     1. tham số URL ?backend=local|cloud|supabase (để kiểm thử; không lưu lại);
     2. CFG.BACKEND = "cloud" | "supabase" (sửa js/00-config.js);
     3. CFG.BACKEND = "local" (mặc định) VÀ trang chạy qua http(s): hỏi máy chủ GET <API_BASE>/config — nếu trả {backend:"cloud"}
        (Cloudflare Pages có Functions + D1; chỉ hỏi khi trang có tiêu đề X-TT-Backend do file _headers của Pages gắn) thì dùng CloudStore; không có (Vercel, GitHub Pages, file tĩnh, file://) thì LocalStore.
        → đổi backend KHÔNG cần sửa mã: chỉ cần deploy lên Cloudflare Pages có gắn D1 (xem docs/DEPLOY-CLOUDFLARE.md).
        Đặt CFG.AUTO_BACKEND = false để tắt việc hỏi này. Kết quả "không có máy chủ" được nhớ trong sessionStorage của tab. */
(function(){
  const cfg=window.CFG||{};
  let want=cfg.BACKEND||"local";
  try{const q=new URLSearchParams(location.search).get("backend");if(q==="local"||q==="cloud"||q==="supabase")want=q}catch(e){}
  const lastCloud=()=>{try{return localStorage.getItem("tt.backend.last")==="cloud"}catch(e){return false}};
  if(want==="local"&&cfg.AUTO_BACKEND!==false&&/^https?:$/.test(location.protocol)&&!/[?&]backend=local/.test(location.search)){
    let hit=null;try{hit=sessionStorage.getItem("tt.backend.probe")}catch(e){}
    /* bước 1: HEAD chính trang này — Cloudflare Pages gắn tiêu đề X-TT-Backend (file _headers); host khác không có → local, không phát sinh lỗi 404 */
    let hdr=null,net=false;if(hit!=="local"){try{const h=new XMLHttpRequest();h.open("HEAD",location.pathname||"/",false);h.send();hdr=h.getResponseHeader("x-tt-backend");net=h.status===0}catch(e){net=true}}
    if(hit!=="local"&&!hdr){if(net&&lastCloud())want="cloud";else{try{sessionStorage.setItem("tt.backend.probe","local")}catch(e){}}hit="local"}
    if(hit!=="local"){try{const x=new XMLHttpRequest();x.open("GET",String(cfg.API_BASE||"/api").replace(/\/+$/,"")+"/config",false);x.send();
      let j=null;if(x.status===200){try{j=JSON.parse(x.responseText)}catch(e){}}
      if(j&&j.backend==="cloud"){want="cloud";try{localStorage.setItem("tt.backend.last","cloud")}catch(e){}}
      else if(x.status===0&&lastCloud())want="cloud"; /* rớt mạng khi tải lại trang: lần trước là cloud → giữ cloud (hàng đợi ghi còn trong máy) */
      else{try{sessionStorage.setItem("tt.backend.probe","local");localStorage.removeItem("tt.backend.last")}catch(e){}}}catch(e){if(lastCloud())want="cloud"}}
  }
  if(want==="cloud"&&window.CloudStore){window.STORE=window.CloudStore;return}
  if(want==="supabase"&&window.SupabaseStore){window.STORE=window.SupabaseStore;return}
  if(want!=="local")console.warn("CFG.BACKEND = "+want+" nhưng adapter chưa được nạp (kiểm tra thẻ <script> trong index.html) — dùng LocalStore.");
  window.STORE=window.LocalStore;
})();
