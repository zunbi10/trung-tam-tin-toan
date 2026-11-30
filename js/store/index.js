/* Chọn adapter dữ liệu theo CFG.BACKEND → window.STORE (giao diện trong docs/KIEN-TRUC.md). */
(function(){
  const cfg=window.CFG||{};
  if(cfg.BACKEND==="supabase"&&window.SupabaseStore){window.STORE=window.SupabaseStore;return}
  if(cfg.BACKEND==="supabase")console.warn("CFG.BACKEND = supabase nhưng js/store/supabase.js chưa được nạp (kiểm tra thẻ <script> trong index.html) — dùng LocalStore.");
  window.STORE=window.LocalStore;
})();
