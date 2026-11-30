/* ===================== CHẾ ĐỘ NGƯỜI LỚN ===================== */
/* Người lớn: user có mode "adult" (xưng hô trung tính "bạn") */
const isAdult=k=>k&&k.mode==="adult";
const curKid=()=>S.who&&S.who.kid?kidById(S.who.kid):null;
const KIDS=()=>ACCOUNTS.filter(a=>!a.mode&&a.role!=="adult");
function addr(t,k){if(!t||!isAdult(k))return t;const c=k.call,C=c[0].toUpperCase()+c.slice(1);
  return String(t).replace(/(^|[^A-Za-zÀ-ỹ])(Em|em)(?=[^A-Za-zÀ-ỹ]|$)/g,(m,p,w)=>p+(w==="Em"?C:c)).replace(/các bạn/g,"mọi người")}
/* đọc to bằng giọng tiếng Việt của trình duyệt */
function speak(text){try{const u=new SpeechSynthesisUtterance(String(text).replace(/<[^>]+>/g," ").replace(/\s+/g," "));u.lang="vi-VN";u.rate=.9;
  const v=speechSynthesis.getVoices().find(x=>/^vi/i.test(x.lang));if(v)u.voice=v;speechSynthesis.cancel();speechSynthesis.speak(u)}catch(e){}}
const SPK=`<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16 8a5 5 0 0 1 0 8M18.5 5.5a8.5 8.5 0 0 1 0 13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>`;
const speakBtn=t=>`<button class="spk" data-act="speak" data-t="${esc(String(t).replace(/<[^>]+>/g," "))}">${SPK}<span>Đọc to</span></button>`;

SUBJECTS.push({id:"life",name:"Kỹ năng hằng ngày",color:"var(--pc)",soft:"var(--pcSoft)",open:true,hidden:true,desc:"Trình duyệt, video, nhắn tin, ảnh, phòng tránh lừa đảo."});
const ADULT_PATH=[
 {name:"Làm quen máy tính",d:"Bật tắt máy, dùng chuột, bàn phím, gõ tiếng Việt",ids:["pc1","pc2","pc3","pc4","pc5"]},
 {name:"Lên mạng",d:"Mở trang web, tìm kiếm, xem video, phóng to chữ",ids:["ad1","ad2","ad3","ad10"]},
 {name:"Liên lạc với người thân",d:"Nhắn tin, gửi ảnh, gọi video trên Zalo máy tính",ids:["ad4","ad5","ad6"]},
 {name:"Phòng tránh lừa đảo",d:"Nhận biết cuộc gọi, tin nhắn, đường link lừa đảo",ids:["ad7","ad8","pc10"]},
 {name:"Ảnh và tài liệu",d:"Xem, tải ảnh người thân gửi trên Google Drive, lưu file",ids:["ad9","pc6","pc7"]},
 {name:"Word và Excel (nếu muốn)",d:"Soạn văn bản, làm bảng tính đơn giản",ids:["wd1","wd2","wd3","ex1","ex2","ex4"]}];
const adultIds=()=>ADULT_PATH.flatMap(g=>g.ids);

LESSONS.push(
{id:"ad1",subj:"life",lvl:"choi",title:"Mở trình duyệt, vào trang web",min:4,simInit:"adult",
 intro:{young:"",old:"Trình duyệt là cửa sổ để vào mạng internet. Gõ địa chỉ trang web vào thanh địa chỉ ở trên cùng rồi nhấn Enter."},
 steps:[
  {v:browser("google.com"),t:"Nhấp đúp vào biểu tượng <b>Trình duyệt</b> trên màn hình (hình quả địa cầu).",sim:{goal:"open:browser",hint:"Biểu tượng quả địa cầu xanh ở bên trái màn hình. Nhấp 2 lần thật nhanh."}},
  {v:browser("vnexpress.net",{ringQ:true}),t:"Nhấp vào <b>thanh địa chỉ</b> trên cùng, gõ <b>vnexpress.net</b> rồi nhấn <kbd>Enter</kbd>.",sim:{goal:(ev,d)=>ev==="nav-url"&&/\.\w/.test(d.url),hint:"Thanh địa chỉ là ô dài ngay dưới tên cửa sổ. Gõ xong nhấn phím Enter.",setup:s=>{if(!winOf(s,"browser"))openWin(s,"browser")}}},
  {v:browser("vnexpress.net"),t:"Muốn quay lại trang trước: nhấn nút <b>←</b> ở góc trên bên trái.",sim:{goal:"back",hint:"Nút mũi tên ← nằm bên trái thanh địa chỉ.",ok:"Bạn đã biết đi lại giữa các trang!",setup:s=>{const w=openWin(s,"browser");if(!(w.hist||[]).length)navUrl(w,"vnexpress.net")}}}],
 check:{q:"Địa chỉ trang web gõ vào đâu?",o:["Thanh địa chỉ trên cùng","Giữa trang web","Thanh tác vụ dưới cùng"],a:0}},
{id:"ad2",subj:"life",lvl:"choi",title:"Tìm kiếm trên Google",min:4,simInit:"adult",
 intro:{young:"",old:"Muốn biết điều gì, chỉ cần gõ vài chữ vào ô tìm kiếm. Ví dụ: cách nấu canh chua, thời tiết Hà Nội, giá vàng hôm nay."},
 steps:[
  {v:search("thời tiết hôm nay",{ringQ:true}),t:"Gõ điều cần tìm vào ô giữa trang, ví dụ <b>thời tiết hôm nay</b>, rồi nhấn <kbd>Enter</kbd>.",sim:{goal:"search",hint:"Nhấp vào ô trắng có chữ 'Gõ điều cần tìm', gõ vài chữ rồi nhấn Enter.",setup:s=>{const w=openWin(s,"browser");w.page={kind:"newtab",url:"google.com"}}}},
  {v:search("thời tiết hôm nay",{ringUrl:true}),t:"Nhấp vào <b>dòng chữ xanh</b> của một kết quả để mở trang đó.",sim:{goal:"open-result",hint:"Các dòng chữ màu xanh là đường dẫn. Nhấp vào một dòng.",ok:"Tìm kiếm giỏi quá!",setup:s=>{const w=openWin(s,"browser");if(!w.page||w.page.kind!=="results")go2(w,{kind:"results",q:"thời tiết hôm nay",url:"google.com/search"})}}}],
 check:{q:"Muốn biết cách nấu một món, em làm gì?",o:["Gõ tên món vào ô tìm kiếm","Gọi điện cho máy tính","Tắt máy"],a:0}},
{id:"ad3",subj:"life",lvl:"choi",title:"Xem video, nghe nhạc trên YouTube",min:5,simInit:"adult",
 intro:{young:"",old:"YouTube có rất nhiều video: cải lương, ca nhạc, thời sự, nấu ăn. Gõ tên bài hát hoặc chương trình muốn xem vào ô tìm kiếm."},
 steps:[
  {v:browser("youtube.com"),t:"Gõ <b>youtube.com</b> vào thanh địa chỉ, nhấn <kbd>Enter</kbd>.",sim:{goal:(ev,d)=>ev==="nav-url"&&/youtube/i.test(d.url),hint:"Nhấp vào thanh địa chỉ, gõ youtube.com, nhấn Enter.",setup:s=>{const w=openWin(s,"browser");w.page={kind:"newtab",url:"google.com"}}}},
  {v:browser("youtube.com"),t:"Gõ tên bài hát muốn nghe vào ô tìm video, ví dụ <b>cải lương</b>, nhấn <kbd>Enter</kbd>.",sim:{goal:"vsearch",hint:"Ô tìm video nằm trên cùng trang video.",setup:s=>{const w=openWin(s,"browser");if(!w.page||w.page.kind!=="video")go2(w,{kind:"video",url:"youtube.com"})}}},
  {v:browser("youtube.com"),t:"Nhấp vào một video để mở.",sim:{goal:"open-video",hint:"Nhấp vào hình chữ nhật màu của một video.",setup:s=>{const w=openWin(s,"browser");if(!w.page||w.page.kind!=="video")go2(w,{kind:"video",url:"youtube.com",q:"cải lương"})}}},
  {v:browser("youtube.com"),t:"Nhấn nút <b>▶</b> để phát. Nhấn lại để tạm dừng.",sim:{goal:"play",hint:"Nút tam giác ▶ to ở giữa khung video.",setup:s=>{const w=openWin(s,"browser");if(!w.page||w.page.kind!=="watch")go2(w,{kind:"watch",q:"cải lương",i:0,url:"youtube.com/watch"})}}},
  {v:browser("youtube.com"),t:"Nhấn nút <b>⛶</b> để xem toàn màn hình. Nhấn <kbd>Esc</kbd> để thoát.",sim:{goal:"exit-full",hint:"Nút ⛶ ở góc phải thanh dưới video. Xem xong nhấn phím Esc.",ok:"Bạn đã xem video thành thạo!",setup:s=>{const w=openWin(s,"browser");if(!w.page||w.page.kind!=="watch")go2(w,{kind:"watch",q:"cải lương",i:0,url:"youtube.com/watch",playing:true})}}}],
 check:{q:"Muốn xem video to hết màn hình, nhấn nút nào?",o:["⛶ Toàn màn hình","Tắt tiếng","←"],a:0}},
{id:"ad10",subj:"life",lvl:"choi",title:"Phóng to chữ cho dễ đọc",min:3,simInit:"adult",
 intro:{young:"",old:"Chữ trên trang web nhỏ quá? Giữ phím Ctrl rồi nhấn dấu + là chữ to lên. Ctrl và dấu - để nhỏ lại, Ctrl và số 0 để trở về như cũ."},
 steps:[
  {v:keys(["Ctrl","+"],"Phóng to"),t:"Giữ <kbd>Ctrl</kbd> rồi nhấn <kbd>+</kbd> hai lần để chữ to hơn.",sim:{goal:(ev,d)=>ev==="zoom-in"&&d.z>=1.5,vkeys:["Ctrl","+","-","0"],hint:"Trên bàn phím ảo: nhấn Ctrl, rồi nhấn +. Làm 2 lần.",setup:s=>{const w=openWin(s,"browser");if(!w.page||w.page.kind!=="site")go2(w,{kind:"site",url:"vnexpress.net",title:"Tin tức hôm nay"})}}},
  {v:keys(["Ctrl","0"],"Trở về cỡ cũ"),t:"Giữ <kbd>Ctrl</kbd> rồi nhấn <kbd>0</kbd> để trở về cỡ chữ ban đầu.",sim:{goal:"zoom-reset",vkeys:["Ctrl","+","-","0"],hint:"Bàn phím ảo: nhấn Ctrl, rồi nhấn 0.",ok:"Chữ đã về như cũ!",setup:s=>{const w=openWin(s,"browser");if(!w.page||w.page.kind!=="site")go2(w,{kind:"site",url:"vnexpress.net",title:"Tin tức hôm nay"});w.zoom=w.zoom||1.5}}}],
 check:{q:"Phím tắt phóng to chữ là gì?",o:["Ctrl và +","Ctrl và S","Alt và F4"],a:0}},
{id:"ad4",subj:"life",lvl:"choi",title:"Nhắn tin Zalo trên máy tính",min:5,simInit:"adult",
 intro:{young:"",old:"Zalo trên máy tính giống Zalo trên điện thoại nhưng màn hình to, bàn phím dễ gõ hơn. Bên trái là danh sách người quen, bên phải là khung trò chuyện."},
 steps:[
  {v:email({hl:"compose"}),t:"Nhấp đúp vào biểu tượng <b>Zalo</b> trên màn hình để mở.",sim:{goal:"open:chat",hint:"Biểu tượng Zalo màu xanh ở bên trái màn hình. Nhấp 2 lần thật nhanh."}},
  {v:email({compose:true,hl:"to"}),t:"Nhấp vào tên <b>Con trai</b> ở cột bên trái.",sim:{goal:ev=>ev.startsWith("chat:"),hint:"Các tên người quen nằm ở cột bên trái. Nhấp vào một tên.",setup:s=>{if(!winOf(s,"chat"))openWin(s,"chat")}}},
  {v:email({compose:true,hl:"send"}),t:"Nhấp vào ô <b>Nhập tin nhắn</b> ở dưới, gõ lời chào rồi nhấn <kbd>Enter</kbd>.",sim:{goal:"sent",hint:"Ô nhập tin nhắn nằm ở dưới cùng khung bên phải. Gõ xong nhấn Enter hoặc nút Gửi.",ok:"Tin nhắn đã gửi đi! Xem người thân trả lời kìa.",setup:s=>{openWin(s,"chat");if(!s.chat)s.chat="Con trai"}}}],
 check:{q:"Gõ tin nhắn xong, nhấn phím nào để gửi?",o:["Enter","Esc","Delete"],a:0}},
{id:"ad5",subj:"life",lvl:"choi",title:"Gửi ảnh cho người thân",min:4,simInit:"adult",
 intro:{young:"",old:"Gửi ảnh qua Zalo: nhấn nút hình ảnh cạnh ô nhập tin, chọn ảnh trong máy là xong."},
 steps:[
  {v:email({compose:true,hl:"attach"}),t:"Nhấp vào tên <b>Cháu An</b>, rồi nhấn nút <b>hình ảnh</b> 🖼 cạnh ô nhập tin.",sim:{goal:"picker",hint:"Nút hình ảnh nằm ở góc dưới bên trái khung trò chuyện, cạnh ô nhập tin.",setup:s=>{openWin(s,"chat");s.chat=s.chat||"Cháu An"}}},
  {v:email({compose:true,hl:"send"}),t:"Nhấp vào một bức ảnh để gửi.",sim:{goal:"sent-img",hint:"Nhấp vào một ô ảnh có màu trong bảng chọn ảnh.",ok:"Ảnh đã gửi tới cháu!",setup:s=>{openWin(s,"chat");s.chat=s.chat||"Cháu An";s.picker=true}}}],
 check:{q:"Nút nào dùng để gửi ảnh?",o:["Nút hình ảnh cạnh ô nhập tin","Nút ✕ đóng cửa sổ","Nút Start"],a:0}},
{id:"ad6",subj:"life",lvl:"choi",title:"Gọi video cho người thân",min:3,simInit:"adult",
 intro:{young:"",old:"Gọi video là vừa nói chuyện vừa nhìn thấy mặt nhau. Máy tính cần có camera (thường ở mép trên màn hình)."},
 steps:[
  {v:email({compose:true}),t:"Mở trò chuyện với <b>Con gái</b>, nhấn nút <b>camera</b> 📹 ở góc trên bên phải.",sim:{goal:"call",hint:"Nút camera nằm ở bên phải, ngang hàng với tên người đang trò chuyện.",setup:s=>{openWin(s,"chat");s.chat="Con gái"}}},
  {v:email({compose:true}),t:"Nói chuyện xong, nhấn nút đỏ <b>Kết thúc</b>.",sim:{goal:"end-call",hint:"Nút màu đỏ ở dưới màn hình cuộc gọi.",ok:"Bạn đã gọi video thành công!",setup:s=>{openWin(s,"chat");s.chat="Con gái";if(!s.call)s.call="on"}}}],
 check:{q:"Kết thúc cuộc gọi video bằng cách nào?",o:["Nhấn nút đỏ Kết thúc","Tắt máy tính","Rút dây camera"],a:0}},
{id:"ad7",subj:"life",lvl:"choi",title:"Cuộc gọi lừa đảo thường gặp",min:5,
 intro:{young:"",old:"Kẻ lừa đảo hay giả làm công an, nhân viên ngân hàng, hoặc báo tin người thân gặp nạn để mình hoảng mà chuyển tiền. Nhớ quy tắc vàng: không vội, không chuyển tiền, không đọc mã, gọi lại cho người thân để hỏi."},
 steps:[
  {v:safety("talk"),t:"",choice:{q:"Có người gọi xưng là công an, nói bạn liên quan vụ án, yêu cầu chuyển tiền vào tài khoản “tạm giữ”. Bạn làm gì?",opts:["Chuyển tiền ngay để khỏi rắc rối","Cúp máy, gọi cho người thân hoặc đến đồn công an gần nhà hỏi"],a:1,why:"Đúng! Công an không bao giờ gọi điện yêu cầu chuyển tiền.",no:"Đây là chiêu lừa phổ biến nhất. Công an thật không làm việc qua điện thoại và không bắt chuyển tiền."}},
  {v:safety("lock"),t:"",choice:{q:"Người gọi xưng nhân viên ngân hàng, xin mã OTP vừa gửi về điện thoại để “hoàn tiền”. Bạn làm gì?",opts:["Đọc mã cho họ","Không đọc mã cho bất kỳ ai, cúp máy"],a:1,why:"Chính xác! Mã OTP như chìa khóa két tiền, không đưa cho ai cả, kể cả người xưng là ngân hàng.",no:"Có mã OTP là họ rút được tiền trong tài khoản. Ngân hàng không bao giờ xin mã này."}},
  {v:safety("talk"),t:"",choice:{q:"Có người gọi: “Con trai bác bị tai nạn đang cấp cứu, chuyển ngay 30 triệu”. Bạn làm gì?",opts:["Chuyển tiền ngay","Bình tĩnh, gọi thẳng cho con hoặc người nhà để kiểm tra"],a:1,why:"Đúng! Gọi lại số quen của con là biết ngay thật hay giả.",no:"Kẻ gian cố làm mình hoảng để không kịp suy nghĩ. Hãy gọi cho con trước."}},
  {v:safety("link"),t:"",choice:{q:"Người gọi bảo bạn cài một ứng dụng lạ “để cập nhật thông tin căn cước”. Bạn làm gì?",opts:["Không cài, nhờ người thân kiểm tra","Cài theo hướng dẫn của họ"],a:0,why:"Đúng! Ứng dụng lạ có thể chiếm điện thoại và lấy hết tiền.",no:"Cài ứng dụng theo người lạ chỉ dẫn là rất nguy hiểm, họ có thể điều khiển máy và rút tiền."}}],
 check:{q:"Quy tắc vàng khi có người lạ gọi đòi tiền?",o:["Làm theo cho nhanh","Không vội, không chuyển tiền, gọi hỏi người thân","Đọc mã OTP"],a:1}},
{id:"ad8",subj:"life",lvl:"choi",title:"Tin nhắn, đường link và video giả",min:5,
 intro:{young:"",old:"Tin nhắn lạ thường dụ bấm vào đường link: trúng thưởng, khóa tài khoản, nhận quà. Ngày nay kẻ gian còn giả cả giọng nói và hình ảnh người thân khi gọi video."},
 steps:[
  {v:safety("link"),t:"",choice:{q:"Tin nhắn: “Tài khoản của bạn bị khóa, bấm vào link để mở khóa”. Bạn làm gì?",opts:["Bấm vào link","Không bấm, gọi số tổng đài in sau thẻ ngân hàng để hỏi"],a:1,why:"Đúng! Link lạ thường dẫn tới trang giả để lấy mật khẩu.",no:"Ngân hàng không gửi link qua tin nhắn để mở khóa. Đó là trang giả."}},
  {v:safety("link"),t:"",choice:{q:"Tin nhắn báo trúng xe máy, chỉ cần đóng phí 2 triệu nhận giải.",opts:["Đóng phí để nhận xe","Bỏ qua, đây là lừa đảo"],a:1,why:"Chính xác! Không có giải thưởng nào bắt đóng phí trước.",no:"Trúng thưởng mà phải đóng tiền trước là dấu hiệu lừa đảo rõ nhất."}},
  {v:safety("talk"),t:"",choice:{q:"Con gọi video, hình hơi mờ, giọng hơi lạ, nói đang cần tiền gấp.",opts:["Chuyển tiền vì đã thấy mặt con","Cúp máy, gọi lại số điện thoại quen của con để hỏi"],a:1,why:"Rất đúng! Kẻ gian có thể giả mặt và giọng người thân. Gọi lại số quen là chắc nhất.",no:"Hình và giọng có thể bị làm giả bằng máy. Luôn gọi lại số quen để kiểm tra."}},
  {v:safety("home"),t:"",choice:{q:"Người lạ trên Zalo kết bạn, nói chuyện thân mật rồi rủ đầu tư “lãi cao”.",opts:["Đầu tư thử ít tiền","Không trả lời, chặn và kể với người thân"],a:1,why:"Đúng! Lời mời đầu tư lãi cao từ người lạ hầu như luôn là lừa đảo.",no:"Họ thường cho lãi lần đầu để mình tin, rồi lừa số tiền lớn hơn."}}],
 check:{q:"Nhận được link lạ trong tin nhắn, việc đầu tiên nên làm?",o:["Bấm thử xem","Không bấm, hỏi người thân","Gửi cho bạn bè"],a:1}},
{id:"ad9",subj:"life",lvl:"choi",title:"Xem và tải ảnh trên Google Drive",min:5,simInit:"adult",
 intro:{young:"",old:"Google Drive là kho cất ảnh và giấy tờ trên mạng. Người thân có thể cất ảnh vào đó, bạn mở xem và tải về máy lúc nào cũng được."},
 steps:[
  {v:browser("drive.google.com"),t:"Mở trình duyệt, gõ <b>drive.google.com</b> vào thanh địa chỉ, nhấn <kbd>Enter</kbd>.",sim:{goal:(ev,d)=>ev==="nav-url"&&/drive/i.test(d.url),hint:"Nhấp vào thanh địa chỉ, gõ drive.google.com rồi nhấn Enter.",setup:s=>{const w=openWin(s,"browser");w.page={kind:"newtab",url:"google.com"}}}},
  {v:browser("drive.google.com"),t:"Nhấp đúp vào thư mục <b>Ảnh gia đình</b>.",sim:{goal:"drive-folder",hint:"Nhấp 2 lần thật nhanh vào hình thư mục vàng có chữ Ảnh gia đình.",setup:s=>{const w=openWin(s,"browser");if(!w.page||w.page.kind!=="drive")go2(w,{kind:"drive",url:"drive.google.com"})}}},
  {v:browser("drive.google.com"),t:"Nhấp đúp vào một tấm ảnh để xem to.",sim:{goal:"photo-open",hint:"Nhấp 2 lần thật nhanh vào một tấm ảnh.",setup:s=>{const w=openWin(s,"browser");if(!w.page||w.page.kind!=="drive")go2(w,{kind:"drive",url:"drive.google.com"});w.page.folder=w.page.folder||"Ảnh gia đình"}}},
  {v:browser("drive.google.com"),t:"Nhấn <b>⬇ Tải xuống</b> để lưu ảnh vào máy (thư mục Downloads).",sim:{goal:"download",hint:"Nút Tải xuống ở góc trên bên phải khi đang xem ảnh.",ok:"Ảnh đã được lưu vào máy!",setup:s=>{const w=openWin(s,"browser");if(!w.page||w.page.kind!=="drive")go2(w,{kind:"drive",url:"drive.google.com"});w.page.folder=w.page.folder||"Ảnh gia đình";if(w.page.preview===undefined)w.page.preview=0}}}],
 check:{q:"Ảnh tải về máy nằm ở thư mục nào?",o:["Downloads","Thùng rác","Desktop luôn luôn"],a:0}}
);
/* hình hướng dẫn cho ứng dụng nhắn tin */
function chatPic(hl){let s=R(6,6,308,188,"card",6)+`<rect x="7" y="7" width="306" height="20" rx="5" fill="#2f6db5"/>`+T(18,21,"Zalo",{a:"start",s:10,w:800,c:"txw"})+`<line class="ln1" x1="100" y1="28" x2="100" y2="192"/>`;
  CONTACTS.forEach((c,i)=>{const y=40+i*30;s+=`<rect x="10" y="${y}" width="86" height="26" rx="4" class="${hl==="contact"&&i===0?"hl":"soft"}"/><circle cx="24" cy="${y+13}" r="8" fill="#2f6db5"/>`+T(36,y+17,c,{a:"start",s:9,w:700})});
  s+=`<rect x="190" y="44" width="110" height="20" rx="10" fill="#2f6db5"/>`+T(245,58,"Con chào bố mẹ ạ!",{s:9,c:"txw"})+`<rect x="110" y="72" width="100" height="20" rx="10" class="soft2"/>`+T(160,86,"Bác khỏe không?",{s:9})
    +`<rect x="110" y="164" width="150" height="22" rx="11" class="${hl==="input"?"hl":"soft"}"/>`+T(118,179,"Nhập tin nhắn…",{a:"start",s:9,c:"txm"})+`<rect x="266" y="164" width="40" height="22" rx="11" fill="#2f6db5"/>`+T(286,179,"Gửi",{s:9,w:800,c:"txw"})
    +`<rect x="106" y="34" width="24" height="18" rx="4" class="${hl==="img"?"hl":"soft2"}"/><rect x="276" y="32" width="26" height="20" rx="4" class="${hl==="cam"?"hl":"soft2"}"/>`+T(289,46,"cam",{s:8,w:800});
  if(hl==="contact")s+=ringR(10,40,86,26)+cur(80,58);if(hl==="input")s+=ringR(110,164,150,22)+cur(200,180);if(hl==="cam")s+=ringR(276,32,26,20)+cur(296,48);
  return W(s)}
(()=>{const L=id=>LESSONS.find(l=>l.id===id);
  L("ad4").steps[0].v=chatPic();L("ad4").steps[1].v=chatPic("contact");L("ad4").steps[2].v=chatPic("input");
  L("ad5").steps[0].v=chatPic("input");L("ad5").steps[1].v=chatPic();L("ad6").steps[0].v=chatPic("cam");L("ad6").steps[1].v=chatPic("cam");
  ["ad7","ad8"].forEach(id=>L(id).steps.forEach((s,i)=>s.t="Tình huống "+(i+1)+": "+s.choice.q));
  LESSONS.filter(l=>l.subj==="life").forEach(l=>{l.intro.young=l.intro.old});
})();
function vAdultHome(){
  const k=curKid(), nx=nextFor(k), done=id=>isDone(k.id,id);
  const total=adultIds().length, dn=adultIds().filter(done).length;
  return `${header()}<section class="greet"><div><h1>Chào ${k.name}!</h1><p>Mỗi bài chỉ vài phút. ${k.name} cứ làm từ từ, sai thì làm lại, không sao cả.</p></div>
   <div class="stars"><div class="stat"><b>${dn}/${total}</b><span>bài đã học</span></div></div></section>
  ${nx?`<div class="next"><div><small>Bài tiếp theo</small><h2>${nx.title}</h2></div><button class="btn" data-act="open" data-id="${nx.id}">Bắt đầu học</button></div>`:`<div class="next"><div><h2>${k.name} đã học xong tất cả các bài!</h2></div></div>`}
  ${scamBanner()}
  ${ADULT_PATH.filter(g=>g.ids.length).map((g,gi)=>{const d=g.ids.filter(done).length;return `<section class="apath"><div class="anum${d===g.ids.length?" full":""}">${d===g.ids.length?"✓":gi+1}</div><div class="abody"><h2>${g.name}</h2><p>${g.d} · ${d}/${g.ids.length} bài</p>
    <div class="alist">${g.ids.map(id=>{const L=lesById(id);return `<button class="ales${done(id)?" done":""}${nx&&nx.id===id?" rec":""}" data-act="open" data-id="${id}"><span class="adot">${done(id)?"✓":""}</span><b>${L.title}</b><small>${L.min} phút</small></button>`}).join("")}</div></div></section>`}).join("")}
  ${libHTML("life",{title:"Thư viện",sub:"Các trang chính thức, hữu ích · mở trong tab mới"})}`;
}



/* ===================== ĐỢT C: DRIVE & TẢI FILE AN TOÀN (TRẺ EM) ===================== */
function drvPic(mode){
  let b=`<rect x="22" y="78" width="54" height="20" rx="10" class="card"/>`+T(49,92,"＋ Mới",{s:10,w:800})
   +fold(100,84)+T(120,134,"Ảnh gia đình",{s:9})+fold(180,84)+T(200,134,"Giấy tờ",{s:9});
  if(mode==="new") b+=ringR(22,78,54,20)+cur(66,96)+menu(26,104,["Thư mục mới","Tải tệp lên"],mode==="new"?0:-1,110)+lbl(220,170,"Nhấn ＋ Mới",13);
  if(mode==="up") b+=menu(26,104,["Thư mục mới","Tải tệp lên"],1,110)+cur(120,148)+lbl(224,170,"Chọn Tải tệp lên",12);
  if(mode==="share") b+=fileIco(252,84)+T(266,134,"bai-van.docx",{s:8.5})+ringR(244,78,44,46)+R(60,146,200,28,"hl",8)+T(160,165,"Chia sẻ: Người xem ▾",{s:11,w:800,c:"txk"});
  if(mode==="cloud") b+=`<path class="card" d="M210 168 q-18 0 -18 -15 q0 -14 14 -14 q4 -12 18 -12 q15 0 18 13 q13 1 13 14 q0 14 -16 14z"/>`+arrow(130,160,196,150)+lbl(100,170,"Bài được cất trên mây",12);
  return browser("drive.google.com",{hl:false,body:b});
}
function dlPic(){return W(R(14,8,292,184,"card",8)+T(28,28,"trang-tai-lieu.xyz",{a:"start",s:10,c:"txm"})
 +R(28,40,264,34,"f-bad",6)+T(160,62,"⬇ DOWNLOAD NOW ⬇",{s:14,w:900,c:"txw"})+bigX(282,46)
 +R(28,82,264,34,"f-scratch",6)+T(160,104,"TẢI NGAY TỐC ĐỘ CAO",{s:13,w:900,c:"txw"})+bigX(282,88)
 +R(28,124,264,26,"soft",4)+fileIco(36,127)+T(70,141,"bai-giang-toan.pdf · 2 MB — Tải xuống",{a:"start",s:10,w:700})+bigOk(282,130)
 +lbl(160,180,"Nút thật thường nhỏ, ghi rõ tên và cỡ file",12))}
function extPic(){let b="",rows=[["phim-tap-1.mp4","Phim thật",1],["bai-tho.docx","Tài liệu Word",1],["anh-lop.jpg","Hình ảnh",1],["phim-hay.mp4.exe","Chương trình lạ — NGUY HIỂM",0]];
 rows.forEach((r,i)=>{const y=26+i*40;b+=R(24,y,272,32,r[2]?"soft":"badSoftR",6)+fileIco(32,y+2)+T(68,y+14,r[0],{a:"start",s:10.5,w:800})+T(68,y+27,r[1],{a:"start",s:9,c:r[2]?"txm":"txbad"})+(r[2]?bigOk(282,y+16):bigX(282,y+16))});
 return W(b+lbl(160,192,"Nhìn ĐUÔI CUỐI CÙNG của tên file",12))}

SUBJECTS.find(x=>x.id==="pc").desc="Dùng chuột, bàn phím, gõ tiếng Việt, quản lý thư mục, Google Drive, tải file an toàn và an toàn trên mạng.";
LESSONS.push(
{id:"pc17",subj:"pc",lvl:"cay",title:"Google Drive: kho bài trên mây",min:5,simInit:"desktop",
 intro:{young:"Drive là chiếc tủ thần kỳ trên trời: bài cất vào đó thì máy hỏng, máy mất cũng không bao giờ mất bài!",
        old:"Google Drive lưu file trên internet (đám mây). Bài nằm trên Drive thì mở được từ bất kỳ máy nào khi đăng nhập tài khoản Google."},
 steps:[
  {v:browser("drive.google.com"),t:"Mở trình duyệt, gõ <b>drive.google.com</b> vào thanh địa chỉ, nhấn <kbd>Enter</kbd>.",
   sim:{goal:(ev,d)=>ev==="nav-url"&&/drive/i.test(d.url),hint:"Nhấp vào thanh địa chỉ trên cùng, gõ drive.google.com rồi nhấn Enter.",setup:s=>{const w=openWin(s,"browser");w.page={kind:"newtab",url:"google.com"}}}},
  {v:drvPic("new"),t:"Nhấn nút <b>＋ Mới</b> → <b>Thư mục mới</b>, đặt tên <b>Bai tap lop 5</b> rồi nhấn <b>Tạo</b>.",
   sim:{goal:"drive-newfolder",hint:"Nút ＋ Mới nằm trên cùng cột bên trái. Chọn Thư mục mới, gõ tên, nhấn Tạo.",ok:"Đã có thư mục trên mây!",setup:s=>{const w=openWin(s,"browser");if(!w.page||w.page.kind!=="drive")w.page={kind:"drive",url:"drive.google.com"}}}},
  {v:drvPic("up"),t:"Nhấn <b>＋ Mới</b> → <b>Tải tệp lên</b>, chọn một file trong máy.",
   sim:{goal:"drive-upload",hint:"＋ Mới → Tải tệp lên, rồi nhấp vào một file trong hộp hiện ra.",ok:"File đã bay lên mây!",setup:s=>{const w=openWin(s,"browser");if(!w.page||w.page.kind!=="drive")w.page={kind:"drive",url:"drive.google.com"};const d=s.fs.Documents=s.fs.Documents||[];if(!d.some(f=>f.type!=="folder"))d.push({name:"bai-van.docx",type:"file"})}}},
  {v:drvPic("cloud"),t:"Từ nay, bài trên Drive mở được ở <b>mọi máy tính</b>: ở nhà, ở trường, nhà ông bà — chỉ cần đăng nhập Google.",tip:"Bài quan trọng nên có 2 bản: một trong máy, một trên Drive."}],
 check:{q:"Vì sao nên cất bài lên Google Drive?",o:["Để máy chạy nhanh hơn","Máy hỏng vẫn còn bài, mở được ở mọi máy","Để bài tự làm xong"],a:1},
 links:[{t:"Trợ giúp Google Drive (chính thức)",u:"https://support.google.com/drive"}]},
{id:"pc18",subj:"pc",lvl:"cay",title:"Chia sẻ file đúng cách",min:5,simInit:"desktop",
 intro:{young:"Chia sẻ file giống như cho bạn mượn vở: cho xem, cho ghi chú, hay cho sửa hẳn — em là người quyết định!",
        old:"Khi chia sẻ trên Drive, em chọn quyền: Người xem (chỉ đọc), Người nhận xét (đọc + góp ý), Người chỉnh sửa (sửa được nội dung)."},
 steps:[
  {v:drvPic("share"),t:"Nhấp vào file <b>bai-van-ta-me.docx</b> để chọn, rồi nhấn nút <b>Chia sẻ</b> hiện ra ở trên.",
   sim:{goal:"dshare-open",hint:"Nhấp 1 lần vào file cho nó sáng lên, rồi nhấn nút Chia sẻ ở hàng trên.",setup:s=>{const w=openWin(s,"browser");if(!w.page||w.page.kind!=="drive")w.page={kind:"drive",url:"drive.google.com"};w.page.my=(w.page.my&&w.page.my.length)?w.page.my:[{name:"bai-van-ta-me.docx",type:"file"}]}}},
  {v:drvPic("share"),t:"Gửi cho <b>Cô giáo</b> với quyền <b>Người xem</b> (cô chỉ cần đọc, không cần sửa), rồi nhấn <b>Gửi</b>.",
   sim:{goal:(ev,d)=>ev==="dshared"&&d.perm==="Người xem"&&!d.anyone,hint:"Trong hộp chia sẻ: chọn Cô giáo, chọn Người xem, rồi nhấn Gửi. Không bật “Bất kỳ ai có đường liên kết”.",ok:"Chia sẻ đúng quyền rồi!",setup:s=>{const w=openWin(s,"browser");if(!w.page||w.page.kind!=="drive")w.page={kind:"drive",url:"drive.google.com"};w.page.my=(w.page.my&&w.page.my.length)?w.page.my:[{name:"bai-van-ta-me.docx",type:"file"}];if(w.page.sel===undefined)w.page.sel=0}}},
  {v:drvPic("share"),t:"Tình huống: cả nhóm 4 bạn cùng soạn một bài thuyết trình chung. Nên cho các bạn quyền gì?",
   choice:{q:"Cả nhóm cùng soạn một bài chung. Nên cho các bạn quyền gì?",opts:["Người xem","Người nhận xét","Người chỉnh sửa"],a:2,why:"Đúng! Cùng soạn bài thì các bạn cần sửa được nội dung — quyền Người chỉnh sửa.",no:"Quyền này các bạn không sửa bài được. Cùng soạn chung thì cần Người chỉnh sửa."}},
  {v:drvPic("share"),t:"Tình huống: bài văn kể chuyện riêng của gia đình em. Có nên bật “Bất kỳ ai có đường liên kết”?",
   choice:{q:"Bài riêng tư của em, có nên bật “Bất kỳ ai có đường liên kết”?",opts:["Nên, cho tiện gửi","Không — chỉ chia sẻ đúng người cần xem"],a:1,why:"Chính xác! Bật lên thì ai có link đều mở được, link lại dễ bị chuyển tiếp lung tung. Bài riêng tư chỉ chia sẻ đúng người.",no:"Bật lên thì AI CÓ LINK cũng đọc được bài của em, kể cả người lạ. Bài riêng tư chỉ nên chia sẻ đúng người."}}],
 check:{q:"Muốn bạn chỉ đọc mà không sửa được bài, em chọn quyền gì?",o:["Người xem","Người chỉnh sửa","Chủ sở hữu"],a:0}},
{id:"pc19",subj:"pc",lvl:"rung",title:"Nút tải thật, nút tải giả",min:5,simInit:"desktop",
 intro:{young:"Trên nhiều trang web, nút DOWNLOAD to đùng nhấp nháy lại là… quảng cáo lừa! Nút thật thường bé xíu. Em làm thợ săn nút thật nhé!",
        old:"Trang chia sẻ file thường gài nút tải giả (quảng cáo). Nút thật thường nhỏ, ghi rõ tên file và dung lượng. Trò chơi này luyện mắt nhận ra nút thật."},
 steps:[
  {v:dlPic(),t:"<b>Vòng 1:</b> tìm và nhấn <b>nút tải thật</b>. Bấm nhầm nút giả sẽ bị quảng cáo nhảy ra đấy!",
   sim:{goal:(ev,d)=>ev==="real-dl"&&d.round===0,hint:"Nút thật là dòng chữ nhỏ có tên file bai-giang-toan.pdf và cỡ 2 MB. Mấy nút màu mè nhấp nháy đều là giả.",setup:s=>{const w=openWin(s,"browser");w.page={kind:"dlpage",url:"tai-lieu-sieu-nhanh.xyz",round:0}}}},
  {v:dlPic(),t:"<b>Vòng 2:</b> trang đổi chỗ các nút rồi. Tìm lại nút thật!",
   sim:{goal:(ev,d)=>ev==="real-dl"&&d.round===1,hint:"Đừng nhìn màu sắc. Nhìn dòng nào ghi đúng TÊN FILE và CỠ FILE.",setup:s=>{const w=openWin(s,"browser");w.page={kind:"dlpage",url:"tai-lieu-sieu-nhanh.xyz",round:1}}}},
  {v:dlPic(),t:"<b>Vòng 3:</b> vòng cuối. Nhanh và chính xác nào!",
   sim:{goal:(ev,d)=>ev==="real-dl"&&d.round===2,hint:"Vẫn mẹo cũ: nút thật nhỏ, có tên file bai-giang-toan.pdf · 2 MB.",ok:"Em đã thành thợ săn nút tải thật!",setup:s=>{const w=openWin(s,"browser");w.page={kind:"dlpage",url:"tai-lieu-sieu-nhanh.xyz",round:2}}}},
  {v:dlPic(),t:"Tình huống: em bấm nhầm và một trang lạ mở ra đòi “Cài đặt trình tăng tốc”. Em làm gì?",
   choice:{q:"Bấm nhầm nút giả, trang lạ đòi cài phần mềm. Em làm gì?",opts:["Cài cho nhanh","Đóng ngay trang đó, không cài gì cả","Nhập email của mẹ vào"],a:1,why:"Đúng! Đóng ngay và không cài. Phần mềm từ nút giả thường chứa virus.",no:"Đừng! Phần mềm từ nút tải giả thường là virus. Đóng ngay trang đó."}}],
 check:{q:"Dấu hiệu nào thường là NÚT TẢI THẬT?",o:["To nhất, nhấp nháy nhiều màu","Ghi rõ tên file và dung lượng","Có chữ FREE thật to"],a:1}},
{id:"pc20",subj:"pc",lvl:"rung",title:"Đuôi file nói lên điều gì",min:5,simInit:"desktop",
 intro:{young:"Mỗi file có một cái đuôi: .mp4 là phim, .jpg là ảnh. Kẻ xấu hay đeo mặt nạ cho virus: phim-hay.mp4<b>.exe</b> — đuôi cuối mới là thật!",
        old:"Phần mở rộng (.docx, .mp4, .exe…) cho biết loại file. File .exe là chương trình chạy được — virus thường giả dạng phim/ảnh bằng tên kép như phim.mp4.exe."},
 steps:[
  {v:extPic(),t:"Nhìn bảng đuôi file. Đâu mới là <b>phim thật</b>?",
   choice:{q:"File nào là PHIM thật?",opts:["phim-hay.mp4.exe","phim-tap-1.mp4","phim.docx"],a:1,why:"Đúng! Đuôi cuối cùng là .mp4 — đúng là phim. Còn .mp4.exe thực chất là chương trình .exe đội lốt phim.",no:"Nhìn đuôi CUỐI CÙNG: .exe là chương trình (có thể là virus), .docx là văn bản. Phim thật đuôi .mp4."}},
  {v:extPic(),t:"Tình huống: trang lạ mời “Tải phim chiếu rạp miễn phí, mới ra hôm qua”. Em làm gì?",
   choice:{q:"Trang lạ mời tải phim chiếu rạp miễn phí. Em làm gì?",opts:["Tải ngay kẻo hết","Không tải — xem trên YouTube, ứng dụng có bản quyền","Gửi link cho cả lớp"],a:1,why:"Chuẩn! Phim “miễn phí” ở trang lạ thường là phim lậu kèm virus, quảng cáo xấu. Xem ở kênh chính thức an toàn hơn nhiều.",no:"Trang phim lậu là nơi dễ dính virus và quảng cáo xấu nhất. Hãy xem ở YouTube hoặc ứng dụng có bản quyền."}},
  {v:zipPic("select"),t:"Trong <b>Downloads</b> có một file lạ <b>phim-hay.mp4.exe</b>. Nhấp <b>chuột phải</b> vào nó và chọn <b>Delete</b> để xóa.",
   sim:{goal:(ev,d)=>ev==="delete-file"&&/\.exe$/i.test(d.name),hint:"Mở File Explorer → Downloads, nhấp chuột phải vào file phim-hay.mp4.exe, chọn Delete. Tuyệt đối không chọn Open!",ok:"Đã xóa file nguy hiểm!",setup:s=>{s.fs.Downloads=s.fs.Downloads&&s.fs.Downloads.length?s.fs.Downloads:[{name:"anh-lop.jpg",type:"img"},{name:"phim-hay.mp4.exe",type:"file"},{name:"bai-tho.docx",type:"file"}];if(!s.fs.Downloads.some(f=>/exe$/.test(f.name)))s.fs.Downloads.push({name:"phim-hay.mp4.exe",type:"file"});openWin(s,"explorer",{loc:"Downloads"})}}},
  {v:safety("talk"),t:"Tình huống: em lỡ mở file .exe lạ, máy bỗng chạy chậm hẳn. Em làm gì?",
   choice:{q:"Lỡ mở file .exe lạ, máy chạy chậm hẳn. Em làm gì?",opts:["Giấu đi kẻo bị mắng","Nói ngay với bố mẹ để quét virus","Tắt máy và coi như không có gì"],a:1,why:"Đúng! Nói ngay với người lớn để quét virus càng sớm càng tốt. Nói thật không bao giờ bị mắng đâu.",no:"Giấu đi thì virus càng phá. Nói ngay với bố mẹ để quét virus là cách dũng cảm và đúng nhất."}}],
 check:{q:"File phim-hay.mp4.exe thực chất là gì?",o:["Phim chất lượng cao","Chương trình .exe giả dạng phim","Ảnh chụp màn hình"],a:1}},
{id:"pc21",subj:"pc",lvl:"rung",title:"Dọn dẹp thư mục Downloads",min:5,simInit:"desktop",
 intro:{young:"Thư mục Downloads giống ngăn bàn: lâu lâu phải dọn, xếp đồ vào đúng hộp thì cần gì tìm được ngay!",
        old:"File tải về dồn hết vào Downloads. Dọn định kỳ: tạo thư mục con, chuyển file vào (Cut/Paste), đổi tên cho dễ tìm."},
 steps:[
  {v:explorer({side:"Downloads",hint:"Downloads ở cột trái"}),t:"Mở <b>File Explorer</b> và nhấp vào <b>Downloads</b> ở cột bên trái.",
   sim:{goal:"nav:Downloads",hint:"Mở File Explorer (Windows + E hoặc Start), rồi nhấp chữ Downloads ở cột trái.",setup:s=>{s.fs.Downloads=s.fs.Downloads&&s.fs.Downloads.length?s.fs.Downloads:[{name:"anh-123.jpg",type:"img"},{name:"IMG_0456.png",type:"img"},{name:"bai-tap-toan.docx",type:"file"}];openWin(s,"explorer",{loc:"Desktop"})}}},
  {v:explorer({side:"Downloads",menu:true}),t:"Nhấp phải chỗ trống → <b>New ▸ Folder</b>, đặt tên thư mục là <b>Anh dep</b>.",
   sim:{goal:(ev,d)=>ev==="rename"&&d.type==="folder"&&d.name!=="New folder",hint:"Nhấp chuột phải vào vùng trống bên phải → New ▸ → Folder, gõ tên rồi nhấn Enter.",setup:s=>{const w=openWin(s,"explorer");w.loc="Downloads"}}},
  {v:explorer({side:"Downloads",folders:[{name:"Anh dep"}]}),t:"Nhấp <b>chuột phải</b> vào một file <b>ảnh</b> → chọn <b>Cut</b> (cắt).",
   sim:{goal:(ev,d)=>ev==="cut"&&d.type==="img",hint:"Nhấp chuột phải vào file ảnh (anh-123.jpg hoặc IMG_0456.png), chọn Cut.",setup:s=>{const w=openWin(s,"explorer");w.loc="Downloads";const l=s.fs.Downloads;if(!l.some(f=>f.type==="folder"))l.push({name:"Anh dep",type:"folder"})}}},
  {v:explorer({side:"Downloads",folders:[{name:"Anh dep",ring:true}]}),t:"Mở thư mục <b>Anh dep</b> (nhấp đúp), rồi nhấp phải chỗ trống → <b>Paste</b> (dán).",
   sim:{goal:(ev,d)=>ev==="paste-file"&&/^Downloads\//.test(d.loc),hint:"Nhấp đúp vào thư mục Anh dep, rồi nhấp chuột phải vào chỗ trống và chọn Paste.",ok:"Ảnh đã về đúng nhà!",setup:s=>{const w=openWin(s,"explorer");const l=s.fs.Downloads=s.fs.Downloads||[];if(!l.some(f=>f.type==="folder"))l.push({name:"Anh dep",type:"folder"});if(!s.cut){const i=l.findIndex(f=>f.type==="img");if(i>=0)s.cut={loc:"Downloads",i}}}}},
  {v:explorer({side:"Downloads",file:"IMG_0456"}),t:"Tên <b>IMG_0456.png</b> khó nhớ quá. Nhấp phải vào một file → <b>Rename</b>, đặt tên dễ hiểu hơn rồi nhấn <kbd>Enter</kbd>.",
   sim:{goal:(ev,d)=>ev==="rename"&&d.type!=="folder",hint:"Nhấp chuột phải vào file → Rename → gõ tên mới (ví dụ: anh-di-bien) → Enter.",ok:"Thư mục gọn gàng hẳn rồi!",setup:s=>{const w=openWin(s,"explorer");w.loc="Downloads";const l=s.fs.Downloads=s.fs.Downloads||[];if(!l.some(f=>f.type!=="folder"))l.push({name:"IMG_0456.png",type:"img"})}}}],
 check:{q:"Muốn chuyển file sang thư mục khác bằng menu chuột phải, em dùng cặp lệnh nào?",o:["Cut rồi Paste","Copy rồi Delete","Rename rồi Open"],a:0}}
);

/* ===================== RANK THIÊN VĂN ===================== */
const RANK_TIERS=["I","II","III"];
const RANK_STEPS=[0,20,45, 80,120,170, 230,300,380, 470,570,700, 900];
const RANK_TOP="Tinh hà chí tôn";
const RANK_COL=["#8a7fd4","#e8a20c","#2f9bd6","#9b4dd8","#e5383b"];
function rankIco(i,sz=20){const c=RANK_COL[i]||RANK_COL[0];const P=[
 `<path d="M4 15l10-6 2 3-10 6z" fill="${c}"/><path d="M14 9l4-2.4 2 3.4-4 2.4z" fill="${c}" opacity=".7"/><path d="M9 17l-3 5M9 17l3 5" stroke="${c}" stroke-width="1.8" stroke-linecap="round"/><circle cx="20" cy="3.5" r="1.4" fill="${c}"/>`,
 `<path d="M12 2l2.9 6.2 6.6.8-4.9 4.6 1.3 6.6L12 17l-5.9 3.2 1.3-6.6L2.5 9l6.6-.8z" fill="${c}"/>`,
 `<circle cx="12" cy="12" r="9" fill="none" stroke="${c}" stroke-width="2"/><ellipse cx="12" cy="12" rx="9" ry="3.6" fill="none" stroke="${c}" stroke-width="1.5" transform="rotate(-30 12 12)"/><path d="M12 7.5l1.3 2.9 3.1.3-2.3 2.1.7 3.1L12 14.3l-2.8 1.6.7-3.1-2.3-2.1 3.1-.3z" fill="${c}"/>`,
 `<path d="M12 12c0-3 3-5 6-3.5s2.5 6-1 8.5-9 2-11-2.5S7 4 12 3.5" fill="none" stroke="${c}" stroke-width="2.2" stroke-linecap="round"/><circle cx="12" cy="12" r="2" fill="${c}"/><circle cx="20" cy="4" r="1.2" fill="${c}"/><circle cx="4" cy="20" r="1" fill="${c}"/>`,
 `<path d="M4 17l1.5-9 4.5 4 2-7 2 7 4.5-4 1.5 9z" fill="${c}"/><rect x="4" y="18" width="16" height="2.5" rx="1" fill="${c}"/><circle cx="12" cy="3" r="1.4" fill="${c}"/>`][i]||"";
 return `<svg class="rico" viewBox="0 0 24 24" width="${sz}" height="${sz}" aria-hidden="true">${P}</svg>`}
function rankOf(stars){let i=0;for(let k=0;k<RANK_STEPS.length;k++)if(stars>=RANK_STEPS[k])i=k;
  const top=i>=12, r=top?4:Math.floor(i/3), name=top?RANK_TOP:LEVELS[r].name+" "+RANK_TIERS[i%3];
  const next=RANK_STEPS[i+1], prev=RANK_STEPS[i];
  const nextName=next===undefined?null:(i+1>=12?RANK_TOP:LEVELS[Math.floor((i+1)/3)].name+" "+RANK_TIERS[(i+1)%3]);
  return {i,r,name,next,prev,nextName,pct:next===undefined?100:Math.round((stars-prev)/(next-prev)*100)}}
const rankOfKid=id=>rankOf(starsOf(id));
function rankCard(id){const st=starsOf(id),R=rankOf(st);
  return `<div class="rankcard r${R.r}">${rankIco(R.r,44)}<div><small>Danh hiệu</small><b>${R.name}</b>
   ${R.next!==undefined?`<div class="bar"><i style="width:${R.pct}%;background:${RANK_COL[R.r]}"></i></div><span>Còn ${R.next-st} sao nữa lên <b>${R.nextName}</b></span>`:`<span>Em đã đạt danh hiệu cao nhất!</span>`}</div></div>`}
function rankLadder(id){const R=rankOfKid(id);const names=LEVELS.map(l=>l.name).concat([RANK_TOP]);
  return `<div class="ladder">${names.map((n,i)=>{const from=i<4?RANK_STEPS[i*3]:RANK_STEPS[12];const got=R.r>i||(R.r===i);
    return `<div class="rung${R.r===i?" cur":""}${got?" got":""}">${rankIco(i,30)}<b>${n}</b><small>${i<4?"Bậc I · II · III":"Đỉnh cao"} · từ ${from} sao</small></div>`}).join("")}</div>`}


