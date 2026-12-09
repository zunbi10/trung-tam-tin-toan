/* ===================== GIAI ĐOẠN 2: BÀI HỌC ===================== */
const kbP=(text,only)=>kb({color:true,only});
LESSONS.push(
/* ---------- GÕ 10 NGÓN ---------- */
{id:"ty1",subj:"typing",lvl:"mam",title:"Ngồi đúng tư thế",min:3,
 intro:{young:"Ngồi đúng thì gõ nhanh hơn, mắt không mỏi, lưng không đau. Mình tập ngồi như một chú mèo ngoan nhé!",old:"Tư thế đúng giúp gõ nhanh, chính xác và không mỏi khi ngồi máy lâu."},
 steps:[
  {v:posture(),t:"Lưng thẳng, chân chạm sàn, cách màn hình một cánh tay."},
  {v:kb({hl:"fj",cap:"Sờ tìm 2 gờ nổi trên F và J"}),t:"Phím <kbd>F</kbd> và <kbd>J</kbd> có gờ nổi nhỏ. Sờ thử xem!"},
  {v:kb({hl:"asdfjkl;",cap:"4 ngón trái: A S D F · 4 ngón phải: J K L ;"}),t:"Đặt 4 ngón tay trái lên <kbd>A S D F</kbd>, 4 ngón phải lên <kbd>J K L ;</kbd>."},
  {v:kb({hl:" ",cap:"Hai ngón cái nghỉ trên phím cách"}),t:"Hai ngón cái đặt nhẹ trên <b>phím cách</b>.",tip:"Đây là 'nhà' của các ngón tay. Gõ xong phím nào thì ngón đó về nhà."}],
 check:{q:"Hai phím có gờ nổi để tìm vị trí là phím nào?",o:["A và L","F và J","Q và P"],a:1}},
{id:"ty2",subj:"typing",lvl:"mam",title:"Mỗi ngón một màu",min:4,
 intro:{young:"Mỗi ngón tay có một nhóm phím riêng, giống mỗi bạn trong lớp có một chỗ ngồi riêng!",old:"Gõ 10 ngón nghĩa là mỗi ngón phụ trách một cột phím cố định. Màu trên bàn phím cho biết ngón nào gõ phím nào."},
 steps:[
  {v:kb({color:true,legend:true}),t:"Mỗi màu là một ngón tay. Cùng màu thì cùng ngón gõ."},
  {v:kb({color:true,legend:true,only:"rfvtgb"}),t:"Ngón trỏ trái phụ trách nhiều phím nhất: <kbd>R F V T G B</kbd>."},
  {v:kb({color:true,legend:true,only:"qaz"}),t:"Ngón út trái gõ <kbd>Q A Z</kbd>."},
  {v:kb({color:true,legend:true,only:" "}),t:"Ngón cái gõ phím cách."}],
 check:{q:"Ngón nào gõ phím F?",o:["Ngón út trái","Ngón trỏ trái","Ngón cái"],a:1}},
{id:"ty3",subj:"typing",lvl:"choi",title:"Luyện hàng phím nhà",min:5,
 intro:{young:"Giờ mình tập gõ thật! Chỉ dùng 8 phím ở hàng nhà thôi. Nhìn màn hình, đừng nhìn tay nhé.",old:"Luyện hàng cơ sở: A S D F J K L ;. Cố gắng không nhìn bàn phím, chính xác trước, nhanh sau."},
 steps:[
  {v:kb({color:true,only:"asdfjkl; "}),t:"Đặt tay về hàng nhà. Bật bàn phím sang <b>ENG</b>."},
  {v:kb({color:true,only:"asdfjkl; "}),practice:"fff jjj fj fj ddd kkk dk dk",t:"Gõ theo chữ được tô màu."},
  {v:kb({color:true,only:"asdfjkl; "}),practice:"sss lll sl sl aaa ;;; a; a;",t:"Ngón áp út và ngón út nào!"},
  {v:kb({color:true,only:"asdfjkl; "}),practice:"asdf jkl; asdf jkl; fall dad sad",t:"Gõ cả hàng nhà.",tip:"Gõ sai không sao, gõ lại phím đúng là được."}],
 check:{q:"Khi luyện gõ, mắt nên nhìn đâu?",o:["Nhìn bàn phím","Nhìn màn hình","Nhắm mắt"],a:1}},
{id:"ty4",subj:"typing",lvl:"choi",title:"Luyện hàng phím trên",min:5,
 intro:{young:"Các ngón tay đi lên tầng trên chơi rồi quay về nhà. Mình thử nhé!",old:"Hàng trên Q–P: ngón tay vươn lên rồi trở về hàng nhà sau mỗi phím."},
 steps:[
  {v:kb({color:true,only:"qwertyuiop",legend:true}),t:"Mỗi ngón vươn thẳng lên phím phía trên nó."},
  {v:kb({color:true,only:"rtyuasdfjkl; "}),practice:"fr fr ju ju ft ft jy jy",t:"Ngón trỏ lên <kbd>R T</kbd> và <kbd>Y U</kbd>."},
  {v:kb({color:true,only:"qweiopasdfjkl; "}),practice:"de de ki ki sw sw lo lo",t:"Các ngón khác lên tầng trên."},
  {v:kb({color:true,only:"qwertyuiopasdfghjkl; "}),practice:"we are you tree quiet power",t:"Gõ những từ tiếng Anh ngắn."}],
 check:{q:"Gõ xong phím ở hàng trên, ngón tay làm gì?",o:["Để nguyên đó","Quay về hàng nhà","Nhấc khỏi bàn phím"],a:1}},
{id:"ty5",subj:"typing",lvl:"choi",title:"Luyện hàng phím dưới",min:5,
 intro:{young:"Bây giờ các ngón tay đi xuống tầng hầm! Nhớ quay về nhà nhé.",old:"Hàng dưới Z–/: ngón tay co xuống rồi trở về hàng nhà."},
 steps:[
  {v:kb({color:true,only:"zxcvbnm,./",legend:true}),t:"Mỗi ngón co xuống phím phía dưới."},
  {v:kb({color:true,only:"vbnmasdfjkl; "}),practice:"fv fv jm jm fb fb jn jn",t:"Ngón trỏ xuống <kbd>V B</kbd> và <kbd>N M</kbd>."},
  {v:kb({color:true,only:"zxc,./asdfjkl; "}),practice:"dc dc k, k, sx sx az az",t:"Các ngón khác xuống tầng dưới."},
  {v:kb({color:true}),practice:"zoom box van mix cab name",t:"Gõ từ dùng cả ba hàng."}],
 check:{q:"Phím M do ngón nào gõ?",o:["Ngón trỏ phải","Ngón út phải","Ngón giữa trái"],a:0}},
{id:"ty6",subj:"typing",lvl:"cay",title:"Gõ câu đầu tiên",min:5,
 intro:{young:"Giỏi quá! Giờ mình gõ cả một câu dài. Nhớ dùng ngón cái cho phím cách nhé.",old:"Gõ câu hoàn chỉnh: giữ nhịp đều, dùng ngón cái cho phím cách, chính xác trên 90%."},
 steps:[
  {v:kb({color:true}),practice:"hom nay em di hoc",t:"Gõ câu không dấu. Nhịp đều, không vội."},
  {v:kb({color:true}),practice:"em yeu may tinh va tin hoc",t:"Câu dài hơn một chút."},
  {v:kb({color:true}),practice:"moi ngay luyen go mot chut la gioi",t:"Câu cuối cùng!",tip:"Luyện 5 phút mỗi ngày tốt hơn 1 tiếng mỗi tuần."}],
 check:{q:"Phím cách gõ bằng ngón nào?",o:["Ngón trỏ","Ngón cái","Ngón út"],a:1},
 links:[{t:"Luyện gõ phím miễn phí cho trẻ: TypingClub",u:"https://www.typingclub.com"}]},

/* ---------- WORD ---------- */
{id:"wd1",subj:"word",lvl:"choi",title:"Mở Word và gõ chữ",min:4,
 intro:{young:"Word là cuốn vở thần kỳ trên máy tính: viết, xóa, tô màu, chèn hình đều được!",old:"Word là phần mềm soạn thảo văn bản dùng phổ biến nhất ở trường và nơi làm việc."},
 steps:[
  {v:startMenu("search").replace(/notepad/,"word").replace(/Notepad/,"Word"),t:"Nhấn Start, gõ <b>word</b>, nhấn <kbd>Enter</kbd>."},
  {v:wordStart(),t:"Chọn <b>Blank document</b> (tài liệu trống)."},
  {v:wordWin({lines:[{t:"Thiệp sinh nhật"},{t:"Chúc mừng sinh nhật Mai!"}]}),t:"Gõ vài dòng. Nhấn <kbd>Enter</kbd> để sang dòng mới."}],
 check:{q:"Phím nào để sang đoạn mới trong Word?",o:["Enter","Tab","Shift"],a:0}},
{id:"wd2",subj:"word",lvl:"choi",title:"Chữ đậm, nghiêng, gạch chân",min:4,
 intro:{young:"Muốn chữ to khỏe thì làm đậm, muốn chữ nghiêng nghiêng thì làm nghiêng. Mình thử ba nút B, I, U!",old:"Định dạng B (Bold), I (Italic), U (Underline) giúp nhấn mạnh chữ quan trọng."},
 steps:[
  {v:wordWin({lines:[{t:"Thiệp sinh nhật"}],sel:0,note:"Bôi đen chữ trước"}),t:"<b>Bôi đen</b> chữ muốn đổi (kéo chuột qua chữ)."},
  {v:wordWin({lines:[{t:"Thiệp sinh nhật",b:true}],sel:0,hl:"B"}),t:"Nhấn <b>B</b>: chữ đậm. Hoặc <kbd>Ctrl</kbd> + <kbd>B</kbd>."},
  {v:wordWin({lines:[{t:"Thiệp sinh nhật",i:true}],sel:0,hl:"I"}),t:"Nhấn <b>I</b>: chữ nghiêng. Hoặc <kbd>Ctrl</kbd> + <kbd>I</kbd>."},
  {v:wordWin({lines:[{t:"Thiệp sinh nhật",u:true}],sel:0,hl:"U"}),t:"Nhấn <b>U</b>: gạch chân. Hoặc <kbd>Ctrl</kbd> + <kbd>U</kbd>.",tip:"Nhấn lại nút một lần nữa để bỏ định dạng."}],
 check:{q:"Muốn chữ đậm, em nhấn nút nào?",o:["B","I","U"],a:0}},
{id:"wd3",subj:"word",lvl:"choi",title:"Cỡ chữ và màu chữ",min:4,
 intro:{young:"Tiêu đề phải to và có màu thật đẹp. Mình tô màu cho tấm thiệp nhé!",old:"Cỡ chữ và màu chữ tạo phân cấp: tiêu đề to, nội dung nhỏ hơn."},
 steps:[
  {v:wordWin({lines:[{t:"Thiệp sinh nhật",b:true}],sel:0,note:"Bôi đen tiêu đề"}),t:"Bôi đen dòng tiêu đề."},
  {v:wordWin({lines:[{t:"Thiệp sinh nhật",b:true,sz:20}],sel:0,hl:"size",size:"20"}),t:"Nhấn ô <b>cỡ chữ</b>, chọn <b>20</b>."},
  {v:wordWin({lines:[{t:"Thiệp sinh nhật",b:true,sz:20,c:"#e5383b"}],sel:0,hl:"color",size:"20"}),t:"Nhấn mũi tên cạnh chữ <b>A</b> đỏ, chọn màu em thích."}],
 check:{q:"Ô số 11 trên thanh công cụ dùng để làm gì?",o:["Đổi cỡ chữ","Đổi màu","Đếm số trang"],a:0}},
{id:"wd4",subj:"word",lvl:"choi",title:"Căn chữ ra giữa",min:3,
 intro:{young:"Tiêu đề đứng giữa trang trông đẹp hơn nhiều. Chỉ một nút là xong!",old:"Căn lề trái, giữa, phải quyết định chữ nằm ở đâu trên dòng."},
 steps:[
  {v:wordWin({lines:[{t:"Thiệp sinh nhật",b:true,sz:20}],sel:0,size:"20"}),t:"Bôi đen hoặc nhấp vào dòng tiêu đề."},
  {v:wordWin({lines:[{t:"Thiệp sinh nhật",b:true,sz:20,al:"c"}],hl:"alC",size:"20"}),t:"Nhấn nút <b>căn giữa</b>. Hoặc <kbd>Ctrl</kbd> + <kbd>E</kbd>."},
  {v:wordWin({lines:[{t:"Thiệp sinh nhật",b:true,sz:20,al:"c"},{t:"Từ: An",al:"r"}],hl:"alR",size:"11"}),t:"Dòng ký tên: căn <b>phải</b>.",tip:"Nút căn trái là nút đầu tiên, dùng để trả về như cũ."}],
 check:{q:"Phím tắt căn giữa là gì?",o:["Ctrl + E","Ctrl + C","Ctrl + S"],a:0}},
{id:"wd5",subj:"word",lvl:"choi",title:"Danh sách gạch đầu dòng",min:4,
 intro:{young:"Viết danh sách món quà muốn tặng, mỗi món một dấu chấm tròn cho gọn!",old:"Danh sách gạch đầu dòng và đánh số giúp nội dung dễ đọc."},
 steps:[
  {v:wordWin({lines:[{t:"Quà tặng Mai:"},{t:"  "}],hl:"bul"}),t:"Nhấn nút <b>dấu chấm tròn</b> (Bullets)."},
  {v:wordWin({lines:[{t:"Quà tặng Mai:"},{t:"•  Gấu bông"},{t:"•  Sách truyện"},{t:"•  Hộp bút"}]}),t:"Gõ mỗi món, nhấn <kbd>Enter</kbd> để có chấm mới."},
  {v:wordWin({lines:[{t:"Việc cần làm:"},{t:"1.  Gói quà"},{t:"2.  Viết thiệp"}],hl:"num"}),t:"Muốn đánh số 1, 2, 3? Dùng nút <b>Numbering</b>.",tip:"Nhấn Enter hai lần liên tiếp để thoát danh sách."}],
 check:{q:"Làm sao để thêm một dòng mới trong danh sách?",o:["Nhấn Enter","Nhấn Esc","Nhấn Ctrl + Z"],a:0}},
{id:"wd6",subj:"word",lvl:"cay",title:"Chèn hình ảnh",min:4,
 intro:{young:"Tấm thiệp thêm hình bánh kem sẽ vui hơn nhiều!",old:"Thẻ Insert chứa mọi thứ chèn vào văn bản: hình, bảng, hình vẽ."},
 steps:[
  {v:wordWin({tab:"Insert",lines:[{t:"Thiệp sinh nhật",b:true,sz:16,al:"c"}],hl:"pictures"}),t:"Mở thẻ <b>Insert</b>, nhấn <b>Pictures</b>."},
  {v:explorer({side:"Pictures",title:"Insert Picture",file:"banh-kem"}),t:"Chọn ảnh trong máy, nhấp đúp để chèn."},
  {v:wordWin({tab:"Insert",lines:[{t:"Thiệp sinh nhật",b:true,sz:16,al:"c"}],img:116}),t:"Ảnh hiện ra. Kéo góc ảnh để chỉnh to nhỏ.",tip:"Kéo ở góc (không kéo cạnh) để ảnh không bị méo."}],
 check:{q:"Nút Pictures nằm ở thẻ nào?",o:["Home","Insert","View"],a:1}},
{id:"wd7",subj:"word",lvl:"cay",title:"Lưu tài liệu Word",min:3,
 intro:{young:"Thiệp đẹp rồi, nhớ cất vào hộp để mai in ra tặng bạn!",old:"Lưu với tên rõ ràng, đúng thư mục. File Word có đuôi .docx."},
 steps:[
  {v:keys(["Ctrl","S"],"Lưu bài"),t:"Nhấn <kbd>Ctrl</kbd> + <kbd>S</kbd> (hoặc File → Save As)."},
  {v:fileMenu("Save As"),t:"Đặt tên <b>Thiep-sinh-nhat</b>, chọn Documents, nhấn <b>Save</b>."}],
 check:{q:"File Word có đuôi là gì?",o:[".docx",".xlsx",".txt"],a:0}},
{id:"wd8",subj:"word",lvl:"cay",title:"Dự án: thiệp sinh nhật",min:5,
 intro:{young:"Mình làm một tấm thiệp thật để tặng người thân. Dùng hết mọi thứ đã học nhé!",old:"Dự án tổng hợp: định dạng chữ, căn lề, danh sách, hình ảnh và lưu file."},
 steps:[
  {v:wordWin({lines:[{t:"Chúc mừng sinh nhật!",b:true,sz:18,al:"c",c:"#e5383b"}],size:"18"}),t:"Tiêu đề: to, đậm, có màu, căn giữa."},
  {v:wordWin({lines:[{t:"Chúc mừng sinh nhật!",b:true,sz:18,al:"c",c:"#e5383b"}],img:110,size:"18"}),t:"Chèn một bức ảnh bên dưới."},
  {v:wordWin({lines:[{t:"Chúc mừng sinh nhật!",b:true,sz:18,al:"c",c:"#e5383b"},{t:"Chúc bà luôn khỏe mạnh",i:true,al:"c"},{t:"Cháu An",al:"r"}]}),t:"Viết lời chúc (nghiêng) và ký tên (căn phải). Lưu lại!",tip:"Nhờ bố mẹ in ra để tặng nhé."}],
 check:{q:"Tiêu đề thiệp nên được định dạng thế nào?",o:["Nhỏ, căn trái","To, đậm, căn giữa","Gạch chân cả trang"],a:1}},

/* ---------- EXCEL ---------- */
{id:"ex1",subj:"excel",lvl:"choi",title:"Ô, hàng và cột",min:4,
 intro:{young:"Excel giống tờ giấy kẻ ô vuông. Mỗi ô có một cái tên riêng, như số nhà vậy!",old:"Bảng tính gồm cột (chữ A, B, C…) và hàng (số 1, 2, 3…). Ô giao nhau có địa chỉ như B3."},
 steps:[
  {v:excelWin({hlCol:"B",note:"Cột: đặt tên bằng chữ"}),t:"<b>Cột</b> đứng dọc, tên là chữ cái: A, B, C…"},
  {v:excelWin({hlRow:3,note:"Hàng: đặt tên bằng số"}),t:"<b>Hàng</b> nằm ngang, tên là số: 1, 2, 3…"},
  {v:excelWin({hlCol:"B",hlRow:3,sel:"B3",note:"Ô B3 = cột B + hàng 3"}),t:"Chỗ gặp nhau là <b>ô</b>. Ô này tên là <b>B3</b>."}],
 check:{q:"Ô ở cột C, hàng 2 tên là gì?",o:["2C","C2","CC"],a:1}},
{id:"ex2",subj:"excel",lvl:"choi",title:"Nhập dữ liệu vào bảng",min:4,
 intro:{young:"Mình làm bảng ghi số kẹo của các bạn. Nhấp vào ô rồi gõ thôi!",old:"Nhập dữ liệu: chọn ô, gõ, nhấn Enter để xuống, Tab để sang phải."},
 steps:[
  {v:excelWin({sel:"A1",cells:{A1:"Tên"},fx:"Tên"}),t:"Nhấp vào ô <b>A1</b>, gõ <b>Tên</b>."},
  {v:[keys(["Tab"],"Sang ô bên phải"),excelWin({sel:"B1",cells:{A1:"Tên",B1:"Số kẹo"},fx:"Số kẹo"})],t:"Nhấn <kbd>Tab</kbd> sang phải, gõ <b>Số kẹo</b>."},
  {v:[keys(["Enter"],"Xuống ô bên dưới"),excelWin({sel:"B4",cells:{A1:"Tên",B1:"Số kẹo",A2:"An",B2:5,A3:"Bình",B3:3,A4:"Chi",B4:7}})],t:"Nhấn <kbd>Enter</kbd> để xuống dòng. Điền tên và số kẹo.",tip:"Gõ sai? Chọn ô đó và gõ lại đè lên."}],
 check:{q:"Phím nào để sang ô bên phải?",o:["Enter","Tab","Shift"],a:1}},
{id:"ex3",subj:"excel",lvl:"choi",title:"Làm bảng đẹp hơn",min:4,
 intro:{young:"Bảng của em sẽ đẹp hơn khi tiêu đề đậm và cột đủ rộng!",old:"Định dạng cơ bản: chữ đậm cho tiêu đề, độ rộng cột vừa nội dung."},
 steps:[
  {v:excelWin({range:"A1:B1",sel:"A1",cells:{A1:"Tên",B1:"Số kẹo",A2:"An",B2:5,A3:"Bình",B3:3},bold:["A1","B1"]}),t:"Kéo chọn hàng tiêu đề, nhấn <kbd>Ctrl</kbd> + <kbd>B</kbd>."},
  {v:excelWin({resize:true,cells:{A1:"Tên",B1:"Số kẹo",A2:"An",B2:5,A3:"Bình",B3:3},bold:["A1","B1"],note:"Nhấp đúp vào vạch giữa A và B"}),t:"Nhấp đúp vào vạch giữa hai tên cột: cột tự vừa chữ."}],
 check:{q:"Làm cột tự vừa với chữ bằng cách nào?",o:["Nhấp đúp vạch giữa hai cột","Nhấn Delete","Gõ thêm dấu cách"],a:0}},
{id:"ex4",subj:"excel",lvl:"choi",title:"Công thức đầu tiên",min:5,
 intro:{young:"Excel là máy tính bỏ túi siêu giỏi. Em chỉ cần bắt đầu bằng dấu bằng!",old:"Công thức luôn bắt đầu bằng dấu =. Dùng địa chỉ ô thay vì số để tự cập nhật khi dữ liệu đổi."},
 steps:[
  {v:excelWin({sel:"C2",cells:{A1:"Tên",B1:"Sáng",C1:"Chiều",D1:"Cả ngày",A2:"An",B2:5,C2:3},bold:["A1","B1","C1","D1"]}),t:"Bảng: số kẹo An ăn buổi sáng và chiều."},
  {v:excelWin({sel:"D2",fx:"=B2+C2",cells:{A1:"Tên",B1:"Sáng",C1:"Chiều",D1:"Cả ngày",A2:"An",B2:5,C2:3,D2:"=B2+C2"},bold:["A1","B1","C1","D1"],red:["D2"]}),t:"Chọn ô D2, gõ <b>=B2+C2</b>."},
  {v:excelWin({sel:"D2",fx:"=B2+C2",cells:{A1:"Tên",B1:"Sáng",C1:"Chiều",D1:"Cả ngày",A2:"An",B2:5,C2:3,D2:8},bold:["A1","B1","C1","D1"]}),t:"Nhấn <kbd>Enter</kbd>: ra kết quả <b>8</b>!",tip:"Thử đổi số ở B2, ô D2 tự tính lại ngay."}],
 check:{q:"Công thức trong Excel phải bắt đầu bằng gì?",o:["Dấu +","Dấu =","Chữ A"],a:1}},
{id:"ex5",subj:"excel",lvl:"cay",title:"Hàm SUM: cộng nhanh",min:4,
 intro:{young:"Cộng nhiều số một lúc mà không cần gõ dấu + mệt mỏi. Có hàm SUM rồi!",old:"Hàm SUM cộng cả một vùng ô. Nút AutoSum (Σ) chèn hàm tự động."},
 steps:[
  {v:excelWin({sel:"B5",cells:{A1:"Tên",B1:"Số kẹo",A2:"An",B2:5,A3:"Bình",B3:3,A4:"Chi",B4:7,A5:"Tổng"},bold:["A1","B1","A5"]}),t:"Chọn ô <b>B5</b> ngay dưới cột số."},
  {v:excelWin({sel:"B5",range:"B2:B4",hl:"sum",fx:"=SUM(B2:B4)",cells:{A1:"Tên",B1:"Số kẹo",A2:"An",B2:5,A3:"Bình",B3:3,A4:"Chi",B4:7,A5:"Tổng",B5:"=SUM(B2:B4)"},bold:["A1","B1","A5"],red:["B5"]}),t:"Nhấn nút <b>Σ Sum</b>: Excel tự chọn vùng cần cộng."},
  {v:excelWin({sel:"B5",fx:"=SUM(B2:B4)",cells:{A1:"Tên",B1:"Số kẹo",A2:"An",B2:5,A3:"Bình",B3:3,A4:"Chi",B4:7,A5:"Tổng",B5:15},bold:["A1","B1","A5","B5"]}),t:"Nhấn <kbd>Enter</kbd>. Tổng là <b>15</b>!",tip:"B2:B4 nghĩa là từ ô B2 đến ô B4."}],
 check:{q:"=SUM(B2:B4) cộng những ô nào?",o:["Chỉ B2 và B4","B2, B3 và B4","Cả cột B"],a:1}},
{id:"ex6",subj:"excel",lvl:"cay",title:"Kéo công thức xuống",min:4,
 intro:{young:"Làm công thức một lần, rồi kéo xuống là các dòng khác tự tính. Như phép thuật!",old:"Tay cầm điền (fill handle) sao chép công thức, địa chỉ ô tự đổi theo hàng."},
 steps:[
  {v:excelWin({sel:"D2",handle:true,fx:"=B2+C2",cells:{A1:"Tên",B1:"Sáng",C1:"Chiều",D1:"Cả ngày",A2:"An",B2:5,C2:3,D2:8,A3:"Bình",B3:2,C3:4,A4:"Chi",B4:6,C4:1},bold:["A1","B1","C1","D1"],note:"Chấm vuông nhỏ ở góc ô"}),t:"Chọn D2. Tìm <b>chấm vuông nhỏ</b> ở góc dưới phải."},
  {v:excelWin({sel:"D2",fill:"D4",cells:{A1:"Tên",B1:"Sáng",C1:"Chiều",D1:"Cả ngày",A2:"An",B2:5,C2:3,D2:8,A3:"Bình",B3:2,C3:4,A4:"Chi",B4:6,C4:1},bold:["A1","B1","C1","D1"]}),t:"Giữ chấm đó, kéo xuống tới D4."},
  {v:excelWin({sel:"D4",fx:"=B4+C4",cells:{A1:"Tên",B1:"Sáng",C1:"Chiều",D1:"Cả ngày",A2:"An",B2:5,C2:3,D2:8,A3:"Bình",B3:2,C3:4,D3:6,A4:"Chi",B4:6,C4:1,D4:7},bold:["A1","B1","C1","D1"]}),t:"Buông tay: các ô tự tính! D4 có công thức <b>=B4+C4</b>."}],
 check:{q:"Kéo công thức =B2+C2 từ D2 xuống D3, D3 sẽ có công thức gì?",o:["=B2+C2","=B3+C3","=D2+1"],a:1}},
{id:"ex7",subj:"excel",lvl:"cay",title:"Trung bình, lớn nhất, nhỏ nhất",min:5,
 intro:{young:"Ai ăn nhiều kẹo nhất? Trung bình mỗi bạn bao nhiêu? Excel trả lời trong nháy mắt!",old:"AVERAGE tính trung bình, MAX tìm giá trị lớn nhất, MIN tìm nhỏ nhất."},
 steps:[
  {v:excelWin({sel:"B5",fx:"=AVERAGE(B2:B4)",range:"B2:B4",cells:{A1:"Tên",B1:"Điểm",A2:"An",B2:8,A3:"Bình",B3:6,A4:"Chi",B4:10,A5:"Trung bình",B5:8},bold:["A1","B1"]}),t:"<b>=AVERAGE(B2:B4)</b>: điểm trung bình."},
  {v:excelWin({sel:"B6",fx:"=MAX(B2:B4)",range:"B2:B4",cells:{A1:"Tên",B1:"Điểm",A2:"An",B2:8,A3:"Bình",B3:6,A4:"Chi",B4:10,A5:"Trung bình",B5:8,A6:"Cao nhất",B6:10},bold:["A1","B1"]}),t:"<b>=MAX(B2:B4)</b>: điểm cao nhất."},
  {v:excelWin({sel:"C6",fx:"=MIN(B2:B4)",range:"B2:B4",cells:{A1:"Tên",B1:"Điểm",A2:"An",B2:8,A3:"Bình",B3:6,A4:"Chi",B4:10,A5:"Trung bình",B5:8,A6:"Cao nhất",B6:10,C5:"Thấp nhất",C6:6},bold:["A1","B1"]}),t:"<b>=MIN(B2:B4)</b>: điểm thấp nhất."}],
 check:{q:"Hàm nào tìm số lớn nhất?",o:["MIN","MAX","SUM"],a:1}},
{id:"ex8",subj:"excel",lvl:"cay",title:"Vẽ biểu đồ cột",min:5,
 intro:{young:"Biến những con số thành các cột cao thấp, nhìn là biết ai nhiều ai ít!",old:"Biểu đồ giúp so sánh số liệu bằng mắt nhanh hơn đọc bảng."},
 steps:[
  {v:excelWin({range:"A1:B4",sel:"A1",cells:{A1:"Tên",B1:"Số kẹo",A2:"An",B2:5,A3:"Bình",B3:3,A4:"Chi",B4:7},bold:["A1","B1"],note:"Kéo chọn cả bảng"}),t:"Kéo chọn cả bảng, từ A1 tới B4."},
  {v:excelWin({tab:"Insert",hl:"chart",range:"A1:B4",cells:{A1:"Tên",B1:"Số kẹo",A2:"An",B2:5,A3:"Bình",B3:3,A4:"Chi",B4:7},bold:["A1","B1"]}),t:"Mở thẻ <b>Insert</b>, chọn biểu đồ <b>cột</b>."},
  {v:excelWin({tab:"Insert",cells:{A1:"Tên",B1:"Số kẹo",A2:"An",B2:5,A3:"Bình",B3:3,A4:"Chi",B4:7},bold:["A1","B1"],chart:[5,3,7]}),t:"Biểu đồ hiện ra! Cột cao nhất là Chi.",tip:"Kéo biểu đồ ra chỗ trống để không che bảng."}],
 check:{q:"Trước khi chèn biểu đồ, em cần làm gì?",o:["Chọn vùng dữ liệu","Xóa bảng","Lưu file"],a:0},
 links:[{t:"Hướng dẫn Excel cho người mới (Microsoft)",u:"https://support.microsoft.com/vi-vn/excel"}]}
);


/* ===================== ĐỢT 3: SCRATCH TÀI KHOẢN & DỰ ÁN ===================== */
function scratchHome(o={}){
  let b=`<rect x="12" y="72" width="296" height="26" class="f-sbar"/>`+T(36,90,"Scratch",{s:11,w:800,c:"txw"})+T(84,90,"Tạo",{s:10,c:"txw"})+T(122,90,"Khám phá",{s:10,c:"txw"});
  b+=`<rect x="172" y="77" width="74" height="16" rx="4" class="${o.hl==="join"?"hl":"soft2"}"/>`+T(209,89,"Tham gia Scratch",{s:8.5,w:800,c:o.hl==="join"?"txk":"tx"});
  b+=T(278,89,"Đăng nhập",{s:8.5,w:700,c:"txw"});
  if(o.hl==="join") b+=ringR(172,77,74,16)+cur(226,90);
  b+=R(22,112,276,64,"soft",6)+lbl(160,150,o.hl==="join"?"Góc phải, phía trên":"Đăng nhập",13);
  return browser("scratch.mit.edu",{hl:false,body:b});
}
function field(x,y,w,label,val,hl){return T(x,y-9,label,{a:"start",s:9,c:"txm"})+R(x,y,w,22,"soft",4)+T(x+8,y+15,val,{a:"start",s:11,w:700})+(hl?ringR(x,y,w,22):"")}
function joinForm(step){
  let s=R(30,8,260,184,"card",10)+T(160,32,"Tham gia Scratch",{s:14,w:800});
  if(step==="user") s+=field(60,54,200,"Tên người dùng","meoxanh2026",true)+field(60,96,200,"Mật khẩu","● ● ● ● ● ● ●")+T(160,136,"Không dùng tên thật",{s:11,w:800,c:"txbad"});
  if(step==="info") s+=field(60,54,200,"Quốc gia","Việt Nam  ▾",true)+field(60,96,95,"Tháng sinh","Tháng 5 ▾",true)+field(165,96,95,"Năm sinh","2015 ▾",true);
  if(step==="email") s+=T(160,58,"Em dưới 16 tuổi?",{s:12,w:800,c:"txa"})+field(60,80,200,"Email của bố mẹ","bome@gmail.com",true)+T(160,128,"Nhờ bố mẹ gõ giúp",{s:11,c:"txm"});
  const btn=step==="email"?"Tạo tài khoản":"Tiếp";
  s+=`<rect x="196" y="156" width="80" height="26" rx="13" class="hl pulse"/>`+T(236,173,btn,{s:11,w:800,c:"txk"});
  return W(s);
}
function inbox(){return W(R(14,8,292,184,"card",8)+T(30,30,"Hộp thư của bố mẹ",{a:"start",s:12,w:800})
  +`<rect x="30" y="44" width="260" height="128" rx="6" class="soft"/><path class="soft2" d="M44 60 h40 v28 h-40z"/><path class="ln" fill="none" d="M44 60 l20 14 l20 -14"/>`
  +T(96,72,"Scratch",{a:"start",s:11,w:800})+T(96,88,"Confirm your Scratch account",{a:"start",s:10,c:"txm"})
  +`<rect x="80" y="114" width="160" height="32" rx="6" fill="#4c97ff"/>`+T(160,135,"CONFIRM MY ACCOUNT",{s:11,w:800,c:"txw"})+ringR(80,114,160,32)+cur(220,136)
  +T(110,166,"Bố mẹ nhấn nút xanh này",{s:11,w:800,c:"txa"}))}
function signIn(){return W(R(50,14,220,172,"card",10)+T(160,40,"Đăng nhập",{s:14,w:800})+field(76,62,168,"Tên người dùng","meoxanh2026",true)+field(76,106,168,"Mật khẩu","● ● ● ● ● ● ●",true)
  +`<rect x="120" y="146" width="80" height="26" rx="13" class="hl pulse"/>`+T(160,163,"Đăng nhập",{s:11,w:800,c:"txk"}))}
function scratchTop(o={}){
  let s=R(6,6,308,188,"card",6)+`<rect x="7" y="24" width="306" height="34" class="f-sbar"/>`;
  s+=`<circle class="lnw" fill="none" cx="22" cy="41" r="7"/>`+T(40,45,"Tệp",{s:11,w:800,c:"txw"})+T(80,45,"Chỉnh sửa",{s:9,c:"txw"});
  s+=`<rect x="108" y="31" width="76" height="20" rx="4" class="card"/>`+T(114,45,o.title||"Hứng táo",{a:"start",s:10,w:700});
  s+=`<rect x="190" y="31" width="44" height="20" rx="4" fill="#ff8c1a"/>`+T(212,45,"Chia sẻ",{s:9.5,w:800,c:"txw"});
  s+=`<rect x="238" y="31" width="44" height="20" rx="4" class="soft2"/>`+T(260,41,"Trang",{s:7.5,w:700})+T(260,49,"dự án",{s:7.5,w:700});
  s+=`<path class="lnw" d="M290 35 h6 l2 3 h8 v10 h-16z" fill="none"/>`;
  s+=`<rect x="12" y="66" width="70" height="120" class="soft"/><rect x="90" y="66" width="120" height="120" class="soft"/><rect x="216" y="66" width="92" height="70" class="stagebg"/>`+spriteBall(262,100,13);
  if(o.hl==="title") s+=ringR(108,31,76,20)+cur(170,46)+lbl(150,120,"Đặt tên dự án",13);
  if(o.hl==="share") s+=ringR(190,31,44,20)+cur(226,46)+lbl(150,120,"Nút Chia sẻ",13);
  if(o.hl==="stuff") s+=ring(298,41,13)+cur(300,44)+lbl(150,120,"Những thứ của tôi",13);
  if(o.menu){const items=["Mới","Tải lên từ máy tính","Lưu về máy tính","Lưu ngay"];s+=ringR(29,33,22,16)+menu(30,58,items,items.indexOf(o.item),130)+cur(120,58+items.indexOf(o.item)*20+16)}
  return W(s);
}
function myStuff(){let s=R(6,6,308,188,"card",6)+`<rect x="7" y="7" width="306" height="20" rx="5" class="f-sbar"/>`+T(20,21,"Những thứ của tôi",{a:"start",s:10,w:800,c:"txw"});
  ["Hứng táo","Nhân vật biết nói","Vòng lặp"].forEach((t,i)=>{const y=40+i*48;s+=R(18,y,284,40,"soft",6)+R(24,y+5,44,30,"stagebg",3)+spriteBall(46,y+20,8)+T(78,y+18,t,{a:"start",s:11,w:800})+T(78,y+32,"Sửa lần cuối: hôm nay",{a:"start",s:8.5,c:"txm"})
    +`<rect x="226" y="${y+10}" width="68" height="20" rx="4" class="${i===0?"hl":"card"}"/>`+T(260,y+24,"Xem bên trong",{s:8.5,w:800,c:i===0?"txk":"tx"});
    if(i===0) s+=ringR(226,y+10,68,20)+cur(280,y+26)});
  return W(s)}
function projectPage(o={}){let s=R(6,6,308,188,"card",6)+T(18,26,"Hứng táo",{a:"start",s:13,w:800})+T(18,40,"của meoxanh2026",{a:"start",s:9,c:"txm"});
  s+=R(18,48,150,104,"stagebg",4)+spriteBall(80,120,14)+apple(120,80)+flagIco(22,54);
  s+=`<rect x="236" y="16" width="70" height="22" rx="4" fill="${o.remix?"#59c059":"#59c059"}"/>`+T(271,31,"Phối lại",{s:10,w:800,c:"txw"});
  s+=T(178,60,"Hướng dẫn",{a:"start",s:10,w:800})+R(178,66,128,40,o.notes?"card":"soft",4)+(o.notes?T(184,82,"Phím ← → để chạy",{a:"start",s:9,w:600})+T(184,96,"hứng táo nhé!",{a:"start",s:9,w:600}):"");
  s+=T(178,124,"Ghi chú",{a:"start",s:10,w:800})+R(178,130,128,24,"soft",4);
  if(o.notes) s+=ringR(178,66,128,40)+cur(290,100);
  if(o.remix) s+=ringR(236,16,70,22)+cur(296,32)+lbl(92,176,"Tạo bản sao của riêng em",12);
  return W(s)}

const sc1i=LESSONS.findIndex(l=>l.id==="sc1");
LESSONS.splice(sc1i+1,0,
{id:"sc1a",subj:"scratch",lvl:"mam",title:"Tạo tài khoản Scratch",min:5,
 intro:{young:"Có tài khoản Scratch thì bài làm được cất trên mạng, không bao giờ mất. Bài này em làm cùng bố mẹ nhé!",
        old:"Tài khoản giúp lưu dự án trên mạng và chia sẻ với mọi người. Trẻ dưới 16 tuổi cần email của bố mẹ để xác nhận."},
 steps:[
  {v:scratchHome({hl:"join"}),t:"Vào <b>scratch.mit.edu</b>, nhấn <b>Tham gia Scratch</b> (Join Scratch)."},
  {v:joinForm("user"),t:"Đặt <b>tên người dùng</b> (biệt danh, không dùng tên thật) và mật khẩu. Nhấn <b>Tiếp</b>.",tip:"Ghi tên và mật khẩu vào sổ, đưa bố mẹ giữ giúp."},
  {v:joinForm("info"),t:"Chọn quốc gia <b>Việt Nam</b>, tháng và năm sinh. Nhấn <b>Tiếp</b>."},
  {v:joinForm("email"),t:"Nhờ bố mẹ nhập <b>email của bố mẹ</b>, rồi tạo tài khoản."},
  {v:inbox(),t:"Bố mẹ mở email của Scratch, nhấn <b>Confirm my account</b>.",tip:"Chưa xác nhận email thì chưa chia sẻ dự án được."}],
 check:{q:"Tên người dùng Scratch nên đặt thế nào?",o:["Họ và tên thật","Biệt danh vui, không lộ tên thật","Số điện thoại"],a:1},
 links:[{t:"Vì sao Scratch cần email của bố mẹ (Trung tâm trợ giúp Scratch)",u:"https://mitscratch.freshdesk.com/en/support/solutions/articles/4000226420-why-are-you-asking-for-my-parent-guardian-s-email-address-"}]},
{id:"sc1b",subj:"scratch",lvl:"mam",title:"Lưu và mở lại dự án",min:4,
 intro:{young:"Làm xong phải cất đi, mai mở ra làm tiếp. Mình học chỗ cất bài trong Scratch nhé!",
        old:"Khi đã đăng nhập, dự án lưu trên mạng trong mục Những thứ của tôi (My Stuff)."},
 steps:[
  {v:signIn(),t:"Nhấn <b>Đăng nhập</b>, gõ tên người dùng và mật khẩu."},
  {v:scratchTop({hl:"title"}),t:"Nhấp vào ô tên, đặt tên dự án dễ nhớ."},
  {v:scratchTop({menu:true,item:"Lưu ngay"}),t:"Nhấn <b>Tệp → Lưu ngay</b> (Save now).",tip:"Scratch cũng tự lưu, nhưng tự lưu thêm cho chắc."},
  {v:scratchTop({hl:"stuff"}),t:"Nhấn hình <b>thư mục</b> để mở <b>Những thứ của tôi</b>."},
  {v:myStuff(),t:"Tìm dự án, nhấn <b>Xem bên trong</b> để làm tiếp."}],
 check:{q:"Dự án đã lưu nằm ở đâu?",o:["Những thứ của tôi","Thùng rác","Phông nền"],a:0}}
);
const sc6i=LESSONS.findIndex(l=>l.id==="sc6");
LESSONS.splice(sc6i+1,0,
{id:"sc6a",subj:"scratch",lvl:"choi",title:"Chia sẻ và phối lại dự án",min:5,
 intro:{young:"Làm trò chơi xong thì khoe với mọi người! Em cũng có thể mượn dự án của bạn khác để sửa theo ý mình.",
        old:"Chia sẻ đưa dự án lên cộng đồng Scratch. Phối lại (Remix) tạo bản sao của dự án người khác để em phát triển tiếp, Scratch tự ghi công tác giả gốc."},
 steps:[
  {v:scratchTop({hl:"share"}),t:"Làm xong, nhấn <b>Chia sẻ</b> (Share)."},
  {v:projectPage({notes:true}),t:"Viết <b>Hướng dẫn</b>: chơi thế nào, phím nào làm gì."},
  {v:projectPage({remix:true}),t:"Thích dự án của bạn khác? Nhấn <b>Phối lại</b> (Remix) để có bản của riêng em."},
  {v:scratchTop({menu:true,item:"Lưu về máy tính"}),t:"Muốn cất một bản trên máy: <b>Tệp → Lưu về máy tính</b>.",tip:"File Scratch có đuôi .sb3. Mở lại bằng Tệp → Tải lên từ máy tính."},
  {v:safety("home"),t:"Không ghi tên thật, tên trường hay ảnh mặt mình trong dự án."}],
 check:{q:"Phối lại (Remix) là gì?",o:["Xóa dự án của bạn","Tạo bản sao để em sửa theo ý mình","Gửi tin nhắn cho bạn"],a:1},
 links:[{t:"Nguyên tắc cộng đồng Scratch",u:"https://scratch.mit.edu/community_guidelines"}]}
);

/* ===================== ĐỢT 3: THÊM LUYỆN GÕ ===================== */
const addP=(id,arr)=>{const L=LESSONS.find(l=>l.id===id);arr.forEach(([p,t])=>L.steps.push({v:kb({color:true}),practice:p,t}))};
addP("ty3",[["jfj fjf kdk dkd lsl sls ;a; a;a","Đảo phím qua lại, giữ tay ở hàng nhà."],["ask dad all lads sad fall flask","Gõ từ chỉ dùng hàng nhà."]]);
addP("ty4",[["fr ju de ki sw lo aq ;p","Mỗi ngón lên một lần rồi về nhà."],["quit write your type pour report","Từ dài hơn một chút."]]);
addP("ty5",[["fv jm dc k, sx l. az ;/","Mỗi ngón xuống một lần rồi về nhà."],["move cabin zebra mixed bonus","Từ có nhiều phím hàng dưới."]]);
LESSONS.push(
{id:"ty7",subj:"typing",lvl:"cay",title:"Gõ từ tiếng Việt không dấu",min:5,
 intro:{young:"Mình gõ những từ quen thuộc: ba, mẹ, nhà, trường… Chưa cần dấu đâu nhé!",old:"Luyện các từ tiếng Việt thường gặp (không dấu) để quen nhịp gõ trước khi học gõ dấu."},
 steps:[
  {v:kb({color:true}),practice:"ba me anh chi em nha",t:"Người trong nhà."},
  {v:kb({color:true}),practice:"truong lop hoc sach vo but",t:"Ở trường."},
  {v:kb({color:true}),practice:"meo cho ca chim ga vit",t:"Con vật."},
  {v:kb({color:true}),practice:"cay hoa la qua mat troi",t:"Thiên nhiên."},
  {v:kb({color:true}),practice:"may tinh ban phim chuot man hinh",t:"Máy tính."}],
 check:{q:"Khi gõ một từ dài, ngón tay nên làm gì sau mỗi phím?",o:["Quay về hàng nhà","Giữ nguyên chỗ cũ","Dùng một ngón gõ hết"],a:0}},
{id:"ty8",subj:"typing",lvl:"cay",title:"Thử thách tốc độ",min:5,
 intro:{young:"Em đã gõ giỏi rồi! Giờ thử xem mỗi phút em gõ được bao nhiêu từ nhé.",old:"Đo tốc độ bằng số từ mỗi phút (WPM). Mục tiêu: chính xác trên 90% trước, rồi mới tăng tốc."},
 steps:[
  {v:kb({color:true}),practice:"hom nay troi dep em di choi cong vien",t:"Gõ đều tay. Đồng hồ chạy khi em gõ phím đầu tiên."},
  {v:kb({color:true}),practice:"ban em rat thich lap trinh scratch va lam tro choi",t:"Câu dài hơn. Đừng nhìn bàn phím!"},
  {v:kb({color:true}),practice:"moi ngay luyen go mam phut em se go nhanh nhu gio",t:"Câu cuối: cố gắng chính xác trên 90%.",tip:"Muốn luyện thêm? Vào Phòng luyện gõ ở trang môn Gõ 10 ngón."}],
 check:{q:"Điều gì quan trọng hơn khi mới tập gõ?",o:["Gõ thật nhanh","Gõ chính xác","Nhìn bàn phím"],a:1}}
);

/* Phòng luyện gõ: bài mới mỗi lần */
const rnd=a=>a[Math.floor(Math.random()*a.length)];
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
function mixDrill(letters,words,n=5,m=5){const L=[...letters];const g=[];for(let i=0;i<n;i++){let w="";const len=2+Math.floor(Math.random()*3);for(let k=0;k<len;k++)w+=rnd(L);g.push(w)}
  return shuffle(g.concat(shuffle(words).slice(0,m))).join(" ")}
const VNW=["ba","me","anh","chi","em","ong","nha","truong","lop","hoc","sach","vo","but","ban","meo","cho","ca","chim","cay","hoa","la","qua","com","nuoc","may","tinh","sao","trang","gio","mua","nang","bien","nui","song","duong","xe","dap","banh","keo","sua"];
const SENT=["hom nay em di hoc som","em yeu ba me va ong ba","con meo nha em rat luoi","em thich ve tranh va doc sach","cuoi tuan ca nha di bien","em hoc lap trinh scratch","may tinh giup em hoc tot hon","ban be cung nhau choi da bong","em tap go phim moi ngay","mua he em ve que tham ong ba"];
const ROOM=[
 {id:"home",name:"Hàng phím nhà",desc:"A S D F J K L ;",keys:"asdfjkl;",lv:"Ngó sao",gen:()=>mixDrill("asdfjkl;",["sad","dad","lad","fall","ask","flask","salad","all","add","lass"])},
 {id:"top",name:"Hàng trên",desc:"Q W E R T Y U I O P",keys:"qwertyuiop",lv:"Giữ sao",gen:()=>mixDrill("qwertyuiop",["we","you","tree","quit","port","wire","tire","pure","pour","quote","your","write","type","power","rope"])},
 {id:"bottom",name:"Hàng dưới",desc:"Z X C V B N M , .",keys:"zxcvbnm,.",lv:"Giữ sao",gen:()=>mixDrill("zxcvbnm",["zoom","box","van","mix","cab","name","calm","next","maze","cave","move","bench"])},
 {id:"vnw",name:"Từ tiếng Việt",desc:"Không dấu, từ quen thuộc",keys:"",lv:"Giữ sao – Chiêm tinh",gen:()=>shuffle(VNW).slice(0,9).join(" ")},
 {id:"sent",name:"Câu ngắn",desc:"Hai câu tiếng Việt không dấu",keys:"",lv:"Chiêm tinh",gen:()=>shuffle(SENT).slice(0,2).join(" ")},
 {id:"family",name:"Tên cả nhà",desc:"Tên các bạn và người thân",keys:"",lv:"Ngó sao – Chiêm tinh",gen:()=>shuffle(["an","binh","chi","dung","mai","ba","me","ong","ba noi","co","chu","bac"]).slice(0,8).join(" ")},
];

/* Ô luyện gõ dùng chung cho bài học và phòng luyện */
function pracWidget(txt,P){
  const done=P.i>=txt.length, nx=txt[P.i]||"", acc=Math.round(txt.length/(txt.length+P.err)*100);
  const secs=P.t0?((P.t1||Date.now())-P.t0)/1000:0, wpm=secs>2?Math.round((P.i/5)/(secs/60)):0;
  const chars=[...txt].map((c,j)=>`<span class="${j<P.i?"pd":j===P.i?"pc"+(P.bad?" pbad":""):""}">${c===" "?"&nbsp;":c}</span>`).join("");
  return `<div class="prac" data-pracarea="1"><div class="ptext" aria-live="polite">${chars}</div>
   ${done?"":`<button type="button" class="btn pracgo" data-act="prac-focus">${icn("pen")}<span>Chạm để gõ</span></button>`}
   ${done?`<p class="pdone">Xong! Chính xác ${acc}% · ${wpm} từ/phút <button class="btn ghost small" data-act="pracreset">Gõ lại</button></p>`
     :`<p class="pnext">Phím tiếp theo: <kbd>${nx===" "?"Phím cách":nx.toUpperCase()}</kbd> <span class="fdot ${FCLASS[FINGER[nx]]||""}"></span> ${FNAME[FINGER[nx]]||""} ${SIDE(nx)}<span class="pstat">${P.i}/${txt.length} · nhầm ${P.err}${wpm?` · ${wpm} từ/phút`:""}</span></p>`}
   <div class="figs">${kb({color:true,hl:done?"":nx})}</div><p class="pkb"><span class="pkb-fine">Dùng bàn phím thật của máy tính. Nhớ chuyển sang ENG.</span><span class="pkb-touch">Chạm vào khung chữ (hoặc nút “Chạm để gõ”) để mở bàn phím. Tắt gõ tiếng Việt/tự sửa chữ nếu bàn phím tự thêm dấu.</span></p></div>`;
}
function curPracText(){
  if(S.view==="roomplay") return S.roomText;
  if(S.view==="lesson"&&S.les&&S.step>0){const st=lesById(S.les).steps[S.step-1];return st&&st.practice||null}
  return null;
}
function vRoom(){
  const k=kidById(S.who.kid), best=(progOf(k.id).typing||{});
  return `${header()}<button class="crumb" data-act="subj" data-id="typing">← Gõ 10 ngón</button>
  <section class="subjhead" style="background:var(--typingSoft)"><div><h1 style="color:var(--typing)"><span class="subico big">${ico("typing")}</span>Phòng luyện gõ</h1>
   <p>Chọn một kiểu bài. Mỗi lần vào là một bài mới, luyện bao nhiêu cũng được. Kỷ lục tốc độ được ghi lại.</p></div></section>
  <div class="rooms">${ROOM.map(r=>{const b=best[r.id];return `<button class="room" data-act="roomgo" data-id="${r.id}">
    <span class="rtop"><b>${r.name}</b><span class="pill">${r.lv}</span></span><small>${r.desc}</small>
    ${r.keys?`<span class="thumb">${kb({color:true,only:r.keys})}</span>`:""}
    <span class="rbest">${b?`Kỷ lục: <b>${b.wpm}</b> từ/phút · ${b.acc}% · đã luyện ${b.n} lần`:"Chưa luyện lần nào"}</span></button>`}).join("")}</div>`;
}
function vRoomPlay(){
  const r=ROOM.find(x=>x.id===S.roomSet), P=S.prac, done=P.i>=S.roomText.length;
  const b=(progOf(S.who.kid).typing||{})[r.id];
  return `${header()}<button class="crumb" data-act="room">← Phòng luyện gõ</button>
  <article class="player"><div class="phead"><h1>${r.name}</h1><div class="meta"><span class="pill" style="background:var(--typingSoft);color:var(--typing)">Luyện gõ</span>${b?`<span class="pill">Kỷ lục ${b.wpm} từ/phút</span>`:""}</div></div>
  <div class="pbody">${pracWidget(S.roomText,P)}${done&&P.record?`<p class="pdone">Kỷ lục mới!</p>`:""}${done?(P.gain?`<p class="gain">+${P.gain} sao</p>`:`<p class="muted">Gõ chính xác từ 85% để nhận sao nhé.</p>`):""}</div>
  <div class="pfoot"><button class="btn ghost" data-act="room">Chọn kiểu khác</button><button class="btn" data-act="roomnew">${done?"Bài mới →":"Đổi bài khác"}</button></div></article>`;
}
function roomFinish(){
  const P=S.prac; if(P.saved) return; P.saved=true;
  const txt=S.roomText, acc=Math.round(txt.length/(txt.length+P.err)*100), wpm=Math.round((txt.length/5)/(((P.t1-P.t0)||1)/60000));
  const id=S.who.kid, p=JSON.parse(JSON.stringify(progOf(id))); p.done=p.done||{}; p.typing=p.typing||{};
  const old=p.typing[S.roomSet]||{wpm:0,acc:0,n:0};
  const better=(acc>=85&&wpm>old.wpm)||old.n===0;
  p.typing[S.roomSet]={wpm:better?wpm:old.wpm,acc:better?acc:old.acc,n:old.n+1}; p.last=Date.now();
  P.record=better&&old.n>0; if(acc>=85){addLog(p,STAR_ROOM,"room");P.gain=STAR_ROOM} checkWC(p); S.progress[id]=p; saveProg(id);
}


/* ===================== ĐỢT 4: PYTHON & LÀM WEB ===================== */
/* Hình: khung code */
function codePic(code,out,lang){
  const lines=code.split("\n"), h=Math.max(150,40+lines.length*18+(out?40+out.split("\n").length*16:0));
  let s=R(8,8,304,lines.length*18+30,"codebg",8)+T(22,26,lang||"Python",{a:"start",s:9,w:800,c:"txcm"});
  lines.forEach((l,i)=>{s+=`<text x="22" y="${48+i*18}" class="txc" font-size="12" font-family="ui-monospace,Consolas,monospace" xml:space="preserve">${esc(l)}</text>`});
  if(out){const y=lines.length*18+48;s+=R(8,y,304,out.split("\n").length*16+20,"soft",8)+T(22,y+16,"Kết quả",{a:"start",s:9,w:800,c:"txm"});
    out.split("\n").forEach((l,i)=>s+=`<text x="22" y="${y+32+i*16}" class="tx" font-size="12" font-family="ui-monospace,Consolas,monospace" font-weight="700">${esc(l)}</text>`)}
  return W(s,320,h);
}
function esc(t){return String(t).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}
function boxPic(){return W(`<path class="fold" d="M40 80 h90 v70 h-90z"/><path class="hl" d="M40 80 l12 -18 h90 l-12 18z"/>`+T(85,122,"An",{s:20,w:800,c:"txk"})+lbl(85,176,"ten",14)
  +`<path class="fold" d="M180 80 h90 v70 h-90z"/><path class="hl" d="M180 80 l12 -18 h90 l-12 18z"/>`+T(225,122,"10",{s:20,w:800,c:"txk"})+lbl(225,176,"tuoi",14)+T(160,34,"Biến = chiếc hộp có tên, đựng một giá trị",{s:13,w:800,c:"txa"}))}
function turtlePic(kind){
  let s=R(8,8,304,184,"stagebg",8),pts=[];
  const poly=(n,len,x,y)=>{let a=0,p=[[x,y]];for(let i=0;i<n;i++){x+=len*Math.cos(a);y-=len*Math.sin(a);p.push([x,y]);a+=2*Math.PI/n}return p};
  if(kind==="line") pts=[[110,140],[210,140],[210,40]];
  if(kind==="square") pts=poly(4,100,110,150);
  if(kind==="hex") pts=poly(6,55,130,170);
  if(kind==="star"){let x=100,y=110,a=0;pts=[[x,y]];for(let i=0;i<5;i++){x+=130*Math.cos(a);y-=130*Math.sin(a);pts.push([x,y]);a-=144*Math.PI/180}}
  if(kind==="flower"){const cols=["#e5383b","#ff8c1a","#9966ff","#4c97ff","#2fb24c","#e6b800"];for(let k=0;k<12;k++){const a=k*30*Math.PI/180;let p=[[160,100]],x=160,y=100,b=a;for(let i=0;i<4;i++){x+=50*Math.cos(b);y-=50*Math.sin(b);p.push([x,y]);b+=Math.PI/2}
      s+=`<polyline fill="none" stroke="${cols[k%6]}" stroke-width="2" points="${p.map(q=>q.map(v=>v.toFixed(1)).join(",")).join(" ")}"/>`}return W(s)}
  s+=`<polyline fill="none" stroke="#4c97ff" stroke-width="3" stroke-linejoin="round" points="${pts.map(q=>q.map(v=>v.toFixed(1)).join(",")).join(" ")}"/>`;
  const e=pts[pts.length-1];s+=`<polygon points="${e[0]},${e[1]-7} ${e[0]+12},${e[1]} ${e[0]},${e[1]+7}" fill="#2fb24c"/>`;
  return W(s);
}
function tagPic(){return W(T(160,40,"Thẻ HTML đi thành cặp",{s:14,w:800,c:"txa"})
  +`<text x="160" y="104" text-anchor="middle" font-size="22" font-family="ui-monospace,Consolas,monospace" font-weight="700"><tspan class="txtag">&lt;h1&gt;</tspan><tspan class="tx">Xin chào</tspan><tspan class="txtag">&lt;/h1&gt;</tspan></text>`
  +arrow(80,140,86,114)+T(70,160,"thẻ mở",{s:12,w:700})+arrow(240,140,232,114)+T(250,160,"thẻ đóng (có /)",{s:12,w:700})+T(160,186,"Chữ nằm ở giữa hai thẻ",{s:11,c:"txm"}))}
function webPic(html,css){return W(`<rect x="8" y="8" width="148" height="184" rx="8" class="codebg"/>`+T(18,26,"HTML",{a:"start",s:9,w:800,c:"txcm"})
  +html.map((l,i)=>`<text x="16" y="${48+i*16}" class="txc" font-size="10" font-family="ui-monospace,Consolas,monospace" xml:space="preserve">${esc(l)}</text>`).join("")
  +arrow(160,100,176,100)+`<rect x="180" y="8" width="132" height="184" rx="8" class="stagebg"/>`+css)}

/* Ảnh mẫu dùng trong bài HTML (không cần mạng) */
const SAMPLE_IMG={
 "meo.png":"data:image/svg+xml,"+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><rect width="120" height="120" rx="16" fill="#dfeafc"/><circle cx="60" cy="64" r="36" fill="#ff9d2e" stroke="#26214a" stroke-width="3"/><path d="M30 40 l8 -22 l14 16z M90 40 l-8 -22 l-14 16z" fill="#ff9d2e" stroke="#26214a" stroke-width="3"/><circle cx="48" cy="58" r="7" fill="#fff"/><circle cx="72" cy="58" r="7" fill="#fff"/><circle cx="49" cy="59" r="3" fill="#26214a"/><circle cx="73" cy="59" r="3" fill="#26214a"/><path d="M50 78 q10 8 20 0" fill="none" stroke="#26214a" stroke-width="3" stroke-linecap="round"/></svg>`),
 "hoa.png":"data:image/svg+xml,"+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><rect width="120" height="120" rx="16" fill="#dcf1e4"/><path d="M60 70 V112" stroke="#2fb24c" stroke-width="5"/>${[0,72,144,216,288].map(a=>`<ellipse cx="60" cy="38" rx="13" ry="22" fill="#ff7d93" transform="rotate(${a} 60 58)"/>`).join("")}<circle cx="60" cy="58" r="12" fill="#ffd23f"/></svg>`)
};

/* ---------- Chạy Python bằng Skulpt (tải khi cần) ---------- */
const SKULPT=["https://cdn.jsdelivr.net/npm/skulpt@1.2.0/dist/skulpt.min.js","https://cdn.jsdelivr.net/npm/skulpt@1.2.0/dist/skulpt-stdlib.js"];
let skulptP=null;
function loadSkulpt(){
  if(window.Sk&&Sk.builtinFiles) return Promise.resolve();
  if(skulptP) return skulptP;
  const add=src=>new Promise((ok,bad)=>{const s=document.createElement("script");s.referrerPolicy="no-referrer";s.src=src;s.onload=ok;s.onerror=()=>bad(new Error("load"));document.head.appendChild(s)});
  skulptP=add(SKULPT[0]).then(()=>add(SKULPT[1])).then(()=>{if(typeof Sk==="undefined"||!Sk.configure)throw new Error("skulpt")}).catch(e=>{skulptP=null;throw e});
  return skulptP;
}
const VN_ERR=[[/NameError/,"Máy chưa biết tên này. Em kiểm tra chính tả, hoặc quên đặt chữ trong ngoặc kép?"],
 [/SyntaxError|ParseError/,"Câu lệnh viết chưa đúng luật. Kiểm tra dấu ngoặc ( ), dấu ngoặc kép \" \" và dấu hai chấm :"],
 [/IndentationError/,"Thụt đầu dòng chưa đúng. Các dòng bên trong for/if phải lùi vào 4 dấu cách."],
 [/TypeError/,"Đang trộn chữ với số. Dùng int(...) để đổi chữ thành số."],
 [/ZeroDivisionError/,"Không chia được cho 0."],
 [/TimeLimitError|time limit/i,"Chương trình chạy quá lâu, có thể bị lặp mãi. Kiểm tra lại vòng lặp."]];
function vnErr(msg){const m=VN_ERR.find(([r])=>r.test(msg));return m?m[1]:"Có lỗi. Đọc dòng báo lỗi để biết sai ở dòng nào."}
function askInline(prompt){
  return new Promise(ok=>{
    const out=document.getElementById("pyout"); if(!out){ok("");return}
    const wrap=document.createElement("div");wrap.className="ask";
    wrap.innerHTML=`<label><span></span><input id="pyask" autocomplete="off"></label><button class="btn small" type="button">Gửi</button>`;
    wrap.querySelector("span").textContent=prompt||"";
    out.appendChild(wrap);const inp=wrap.querySelector("input");inp.focus();
    const done=()=>{const v=inp.value;wrap.remove();appendOut((prompt||"")+v+"\n");ok(v)};
    wrap.querySelector("button").onclick=done;inp.onkeydown=e=>{if(e.key==="Enter"){e.preventDefault();done()}};
  });
}
function appendOut(t,cls){const out=document.getElementById("pyout");if(!out)return;const sp=document.createElement("span");if(cls)sp.className=cls;sp.textContent=t;const ask=out.querySelector(".ask");out.insertBefore(sp,ask||null)}
function runPython(code,onDone){
  const out=document.getElementById("pyout"), tdiv=document.getElementById("pyturtle");
  out.textContent="";tdiv.innerHTML="";tdiv.hidden=!/turtle/.test(code);
  appendOut("Đang tải Python…","pmuted");
  loadSkulpt().then(()=>{
    out.textContent="";let text="";
    Sk.configure({output:t=>{text+=t;appendOut(t)},read:f=>{if(!Sk.builtinFiles||Sk.builtinFiles.files[f]===undefined)throw "Không tìm thấy: "+f;return Sk.builtinFiles.files[f]},
      __future__:Sk.python3,inputfun:askInline,inputfunTakesPrompt:true,execLimit:30000,yieldLimit:100});
    (Sk.TurtleGraphics||(Sk.TurtleGraphics={})).target="pyturtle";Sk.TurtleGraphics.width=360;Sk.TurtleGraphics.height=300;
    return Sk.misceval.asyncToPromise(()=>Sk.importMainWithBody("<stdin>",false,code,true)).then(()=>onDone(true,text),err=>{
      const m=String(err&&err.toString?err.toString():err);appendOut("\n"+m+"\n","perr");appendOut("Gợi ý: "+vnErr(m)+"\n","phint");onDone(false,text)});
  },()=>{out.textContent="";appendOut("Chưa tải được Python. Kiểm tra mạng rồi nhấn Chạy lần nữa.\n","perr");onDone(null,"")});
}
/* ---------- Xem trước HTML ---------- */
function renderWeb(code){
  const host=document.getElementById("webprev"); if(!host) return;
  const root=host.shadowRoot||host.attachShadow({mode:"open"});
  const scripts=[];
  let h=code.replace(/<script[^>]*>([\s\S]*?)<\/script>/gi,(m,js)=>{scripts.push(js);return ""})
            .replace(/(^|[\s,}])(?:html|body)(?=\s*[,{])/g,"$1#__pg");
  Object.entries(SAMPLE_IMG).forEach(([k,v])=>{h=h.split(`"${k}"`).join(`"${v}"`)});
  root.innerHTML=`<style>:host{display:block;background:#fff;color:#111;font-family:Times New Roman,serif;min-height:100%;overflow:auto}#__pg{min-height:100%;padding:12px;box-sizing:border-box}img{max-width:100%}a{color:#1a0dab}button{cursor:pointer;font-family:inherit}</style><div id="__pg">`+h+`</div>`;
  root.querySelectorAll("a").forEach(a=>a.target="_blank");
  root.querySelectorAll("*").forEach(el=>{[...el.attributes].forEach(at=>{if(/^on/i.test(at.name))el.removeAttribute(at.name)})});
  if(scripts.length){
    const pg=root.getElementById("__pg");
    const doc={getElementById:id=>root.getElementById(id),querySelector:q=>root.querySelector(q),querySelectorAll:q=>root.querySelectorAll(q),
      body:pg,createElement:t=>document.createElement(t),addEventListener:()=>{},write:()=>{}};
    scripts.forEach(js=>{try{new Function("document","window","alert","root",js)(doc,undefined,()=>{},root)}
      catch(e){const d=document.createElement("div");d.style.cssText="color:#c22;font:12px/1.5 Consolas,ui-monospace,monospace;border-top:1px dashed #e99;margin-top:10px;padding-top:6px";
        d.textContent="⚠ Code có lỗi: "+e.message;pg.appendChild(d)}});
  }
}

/* ---------- Môn học ---------- */
SUBJECTS.find(s=>s.id==="python").open=true;
Object.assign(SUBJECTS.find(s=>s.id==="python"),{color:"var(--python)",soft:"var(--pythonSoft)",desc:"Ngôn ngữ lập trình thật: in chữ, biến, phép tính, hỏi đáp, vòng lặp, điều kiện và Rùa vẽ hình. Viết và chạy ngay trên trang."});
SUBJECTS.find(s=>s.id==="web").open=true;
Object.assign(SUBJECTS.find(s=>s.id==="web"),{color:"var(--web)",soft:"var(--webSoft)",desc:"Tự làm trang web bằng HTML, CSS và JavaScript. Gõ code bên trái, trang web chạy ngay bên phải."});

LESSONS.push(
/* ---------- PYTHON ---------- */
{id:"py1",subj:"python",lvl:"choi",title:"Chào Python!",min:4,
 intro:{young:"Python là ngôn ngữ mà người lớn dùng để làm game, robot, trí tuệ nhân tạo. Hôm nay em ra lệnh cho máy tính bằng chữ!",old:"Python là ngôn ngữ lập trình phổ biến nhất thế giới. Lệnh đầu tiên: print() in nội dung ra màn hình."},
 steps:[
  {v:codePic('print("Xin chào!")',"Xin chào!"),t:"Lệnh <code>print</code> in chữ ra màn hình. Chữ phải nằm trong <b>ngoặc kép</b>."},
  {code:'print("Xin chào!")',t:"Nhấn nút <b>▶ Chạy</b> để máy làm theo."},
  {code:'print("Xin chào, mình là An")',t:"Sửa <b>An</b> thành tên của em, rồi nhấn Chạy.",tip:"Giữ nguyên dấu ngoặc ( ) và ngoặc kép \" \"."},
  {code:'print("Dòng 1")\nprint("Dòng 2")\n',t:"Thêm dòng thứ ba: <code>print(\"Dòng 3\")</code>, rồi Chạy.",expect:/Dòng 3/,need:"Kết quả phải có chữ “Dòng 3”."}],
 check:{q:"Câu lệnh nào in chữ Hello ra màn hình?",o:["print(Hello)","print(\"Hello\")","say \"Hello\""],a:1},
 links:[{t:"Học Python cơ bản (W3Schools, miễn phí, tiếng Anh)",u:"https://www.w3schools.com/python/"}]},
{id:"py2",subj:"python",lvl:"choi",title:"Biến: chiếc hộp có tên",min:5,
 intro:{young:"Biến giống chiếc hộp dán nhãn. Em bỏ một thứ vào hộp, sau này gọi tên hộp là lấy ra được!",old:"Biến lưu một giá trị dưới một cái tên. Dấu = nghĩa là “gán giá trị vào biến”, không phải “bằng nhau”."},
 steps:[
  {v:boxPic(),t:"Hộp tên <code>ten</code> đựng chữ <b>An</b>. Hộp tên <code>tuoi</code> đựng số <b>10</b>."},
  {code:'ten = "An"\ntuoi = 10\nprint(ten)\nprint(tuoi)',t:"Chạy thử: máy in ra thứ trong hộp."},
  {code:'ten = "An"\nprint("Xin chào", ten)',t:"Đổi <b>An</b> thành tên em. Chạy lại."},
  {code:'tuoi = 10\nprint("Năm sau em", tuoi + 1, "tuổi")',t:"Đổi số tuổi cho đúng với em. Máy tự cộng thêm 1!",tip:"Số thì không cần ngoặc kép. Chữ thì cần."}],
 check:{q:"Sau lệnh tuoi = 10, print(tuoi + 2) in ra gì?",o:["tuoi + 2","12","102"],a:1}},
{id:"py3",subj:"python",lvl:"choi",title:"Python làm toán",min:4,
 intro:{young:"Python là chiếc máy tính bỏ túi siêu nhanh. Phép nhân khó cỡ nào cũng tính trong nháy mắt!",old:"Các phép tính: + cộng, - trừ, * nhân, / chia. Python tính đúng thứ tự như trong toán."},
 steps:[
  {code:'print(2 + 3)\nprint(10 - 4)',t:"Cộng và trừ. Chạy thử."},
  {code:'print(6 * 7)\nprint(20 / 4)',t:"Dấu <code>*</code> là nhân, dấu <code>/</code> là chia."},
  {code:'print(125 * 8)',t:"Chạy để biết 125 nhân 8 bằng bao nhiêu.",expect:/1000/,need:"Kết quả đúng là 1000."},
  {code:'keo = 24\nban = 4\nprint("Mỗi bạn được", keo / ban, "cái kẹo")',t:"Chia kẹo: đổi số kẹo và số bạn, xem kết quả."}],
 check:{q:"Trong Python, dấu nào là phép nhân?",o:["x","*","×"],a:1}},
{id:"py4",subj:"python",lvl:"choi",title:"Hỏi và trả lời",min:5,
 intro:{young:"Mình làm chương trình biết hỏi chuyện! Máy hỏi, em trả lời, máy chào lại em.",old:"input() dừng chương trình để người dùng gõ câu trả lời. Kết quả luôn là chữ; muốn tính toán phải đổi sang số bằng int()."},
 steps:[
  {code:'ten = input("Em tên gì? ")\nprint("Chào", ten, "!")',t:"Nhấn Chạy, gõ tên vào ô hiện ra rồi nhấn <b>Gửi</b>."},
  {code:'mon = input("Em thích món gì? ")\nprint("Mình cũng thích", mon)',t:"Chương trình hỏi món ăn yêu thích."},
  {code:'tuoi = int(input("Em mấy tuổi? "))\nprint("Năm sau em", tuoi + 1, "tuổi")',t:"Hỏi tuổi rồi tính. <code>int()</code> đổi chữ thành số.",tip:"Thiếu int() thì máy báo lỗi vì không cộng chữ với số được."}],
 check:{q:"Vì sao cần int(input(...)) khi hỏi tuổi?",o:["Để đổi chữ thành số, tính được","Để chữ to hơn","Không cần thiết"],a:0}},
{id:"py5",subj:"python",lvl:"choi",title:"Rùa vẽ hình",min:5,
 intro:{young:"Trong Python có một chú rùa biết vẽ! Em bảo rùa đi tới, rẽ trái, là rùa vẽ theo.",old:"Thư viện turtle điều khiển một con trỏ vẽ: forward() đi tới, left()/right() xoay theo độ."},
 steps:[
  {v:turtlePic("line"),t:"<code>forward(100)</code>: đi tới 100 bước. <code>left(90)</code>: rẽ trái 90 độ."},
  {code:'import turtle\nrua = turtle.Turtle()\nrua.forward(100)\nrua.left(90)\nrua.forward(100)',t:"Chạy và xem rùa vẽ."},
  {code:'import turtle\nrua = turtle.Turtle()\nrua.forward(100)\nrua.left(90)\nrua.forward(100)\nrua.left(90)\n',t:"Viết thêm lệnh để rùa vẽ xong <b>hình vuông</b> (4 cạnh).",expectCode:/(forward[\s\S]*){4}/,need:"Hình vuông cần 4 lệnh forward."},
  {code:'import turtle\nrua = turtle.Turtle()\nrua.color("red")\nrua.pensize(4)\nrua.forward(100)\nrua.left(120)\nrua.forward(100)\nrua.left(120)\nrua.forward(100)',t:"Rùa vẽ tam giác màu đỏ. Thử đổi <code>\"red\"</code> thành <code>\"blue\"</code>.",tip:"Tam giác đều: rẽ 120 độ mỗi góc."}],
 check:{q:"Lệnh nào làm rùa rẽ trái 90 độ?",o:["rua.forward(90)","rua.left(90)","rua.turn(90)"],a:1}},
{id:"py6",subj:"python",lvl:"cay",title:"Vòng lặp for",min:5,
 intro:{young:"Thay vì viết 4 lần forward, mình bảo máy: lặp lại 4 lần! Ngắn gọn hơn nhiều.",old:"for i in range(n): lặp khối lệnh bên dưới n lần. Các dòng bên trong phải thụt vào 4 dấu cách."},
 steps:[
  {code:'for i in range(5):\n    print("Mình thích Python!")',t:"Lặp 5 lần. Chú ý dấu <b>:</b> và 4 dấu cách đầu dòng."},
  {code:'for i in range(1, 11):\n    print(i, "x 2 =", i * 2)',t:"In bảng nhân 2. Thử đổi thành bảng nhân 5."},
  {code:'import turtle\nrua = turtle.Turtle()\nfor i in range(4):\n    rua.forward(100)\n    rua.left(90)',t:"Hình vuông chỉ với 4 dòng!"},
  {code:'import turtle\nrua = turtle.Turtle()\nfor i in range(4):\n    rua.forward(80)\n    rua.left(90)',t:"Đổi thành <b>lục giác</b>: lặp 6 lần, rẽ 60 độ.",expectCode:/range\(\s*6\s*\)[\s\S]*left\(\s*60\s*\)/,need:"Cần range(6) và left(60)."}],
 check:{q:"for i in range(3): sẽ lặp mấy lần?",o:["2 lần","3 lần","4 lần"],a:1}},
{id:"py7",subj:"python",lvl:"cay",title:"Nếu… thì: trò đoán số",min:5,
 intro:{young:"Máy nghĩ một số bí mật, em đoán. Máy sẽ nói em đoán to quá hay nhỏ quá!",old:"if / elif / else giúp chương trình chọn việc làm theo điều kiện. random.randint chọn số ngẫu nhiên."},
 steps:[
  {code:'diem = 8\nif diem >= 5:\n    print("Đạt!")\nelse:\n    print("Cố gắng thêm nhé")',t:"Đổi <code>diem</code> thành 3 rồi chạy lại xem sao."},
  {code:'import random\nso = random.randint(1, 10)\ndoan = int(input("Đoán số từ 1 đến 10: "))\nif doan == so:\n    print("Đúng rồi! Giỏi quá!")\nelse:\n    print("Sai rồi, số đúng là", so)',t:"Trò chơi đoán số. Dấu <code>==</code> là so sánh bằng nhau."},
  {code:'import random\nso = random.randint(1, 10)\ndoan = int(input("Đoán số từ 1 đến 10: "))\nif doan == so:\n    print("Đúng rồi!")\nelif doan > so:\n    print("To quá!")\nelse:\n    print("Nhỏ quá!")',t:"Thêm gợi ý <b>To quá / Nhỏ quá</b> với <code>elif</code>."}],
 check:{q:"Dấu nào dùng để so sánh hai số bằng nhau?",o:["=","==","=>"],a:1}},
{id:"py8",subj:"python",lvl:"cay",title:"Dự án: vẽ bông hoa",min:5,
 intro:{young:"Vẽ một hình vuông, xoay một chút, vẽ tiếp… lặp lại là thành bông hoa nhiều màu!",old:"Kết hợp vòng lặp lồng nhau và danh sách màu để tạo hình xoay tròn."},
 steps:[
  {v:turtlePic("flower"),t:"Bông hoa này là 12 hình vuông, mỗi cái xoay đi 30 độ."},
  {code:'import turtle\nrua = turtle.Turtle()\nrua.speed(0)\nmau = ["red", "orange", "purple", "blue", "green"]\nfor k in range(12):\n    rua.color(mau[k % 5])\n    for i in range(4):\n        rua.forward(80)\n        rua.left(90)\n    rua.left(30)',t:"Chạy và ngắm bông hoa!"},
  {code:'import turtle\nrua = turtle.Turtle()\nrua.speed(0)\nmau = ["red", "orange", "purple", "blue", "green"]\nfor k in range(36):\n    rua.color(mau[k % 5])\n    for i in range(4):\n        rua.forward(80)\n        rua.left(90)\n    rua.left(10)',t:"Đổi số vòng và góc xoay (ví dụ 36 và 10) để có hoa dày hơn.",tip:"Số vòng × góc xoay = 360 thì hoa khép tròn đẹp."}],
 check:{q:"Bông hoa 12 cánh, mỗi lần xoay bao nhiêu độ để đủ một vòng?",o:["12 độ","30 độ","90 độ"],a:1},
 links:[{t:"Học Python với Khan Academy (miễn phí)",u:"https://www.khanacademy.org/computing"}]},

{id:"py9",subj:"python",lvl:"rung",title:"Vòng lặp while: lặp đến khi xong",min:5,
 intro:{young:"for lặp đủ số lần định trước, còn while lặp đến khi việc xong — như gắp thú bông, trúng mới thôi!",old:"while lặp khi điều kiện còn đúng; break thoát giữa chừng. Cặp đôi này đủ làm trò chơi thật sự."},
 steps:[
  {v:codePic('dem = 1\nwhile dem <= 5:\n    print("Vòng số", dem)\n    dem = dem + 1',"Vòng số 1\nVòng số 2\nVòng số 3\nVòng số 4\nVòng số 5"),t:"<code>while</code> lặp lại khi điều kiện còn đúng. Nhớ tăng <code>dem</code>, quên là máy lặp mãi không dừng!"},
  {code:'dem = 1\nwhile dem <= 5:\n    print("Vòng số", dem)\n    dem = dem + 1',t:"Chạy thử. Rồi đổi 5 thành 8 xem in mấy vòng."},
  {code:'import random\nso = random.randint(1, 20)\nwhile True:\n    doan = int(input("Đoán số từ 1 đến 20: "))\n    if doan == so:\n        print("Đúng rồi!")\n        break\n    elif doan > so:\n        print("To quá!")\n    else:\n        print("Nhỏ quá!")',t:"Trò đoán số nâng cấp: <code>while True</code> lặp mãi, <code>break</code> thoát khi đoán trúng. Chơi thử đến khi thắng!"},
  {code:'import random\nso = random.randint(1, 20)\nlan = 0\nwhile True:\n    doan = int(input("Đoán số từ 1 đến 20: "))\n    lan = lan + 1\n    if doan == so:\n        break\n    elif doan > so:\n        print("To quá!")\n    else:\n        print("Nhỏ quá!")\nprint("Trúng rồi! Em đoán hết", lan, "lần")',t:"Thêm biến <code>lan</code> đếm số lần đoán — thắng xong máy khoe luôn thành tích.",expectCode:/lan\s*=\s*lan\s*\+\s*1|lan\s*\+=\s*1/,need:"Cần dòng tăng lan thêm 1 sau mỗi lần đoán.",tip:"Thi với anh chị em xem ai đoán ít lần hơn!"}],
 check:{q:"Lệnh nào thoát ngay khỏi vòng lặp while True?",o:["stop","break","end"],a:1},
 links:[{t:"Vòng lặp while (W3Schools)",u:"https://www.w3schools.com/python/python_while_loops.asp"}]},
{id:"py10",subj:"python",lvl:"rung",title:"Danh sách: một biến chứa nhiều thứ",min:5,
 intro:{young:"Danh sách như chiếc hộp bút đựng nhiều cây bút. Mỗi cây có số thứ tự riêng, và bắt đầu đếm từ số 0!",old:"List lưu nhiều giá trị trong một biến: truy cập theo chỉ số từ 0, thêm bằng append, duyệt bằng for, đếm bằng len."},
 steps:[
  {v:codePic('viec = ["tưới cây", "rửa bát", "học bài"]\nprint(viec[0])\nprint(viec[2])',"tưới cây\nhọc bài"),t:"Ô đầu tiên là số <b>0</b>, nên <code>viec[0]</code> là “tưới cây”, còn <code>viec[2]</code> là “học bài”."},
  {code:'viec = ["tưới cây", "rửa bát", "học bài"]\nprint(viec[1])\nprint("Có", len(viec), "việc cần làm")',t:"Chạy thử. <code>len()</code> đếm xem danh sách có mấy món.",expect:/rửa bát/},
  {code:'viec = ["tưới cây", "rửa bát"]\nviec.append("đọc truyện")\nfor v in viec:\n    print("- " + v)',t:"<code>append</code> thêm vào cuối danh sách. <code>for</code> lấy từng món ra in.",expect:/đọc truyện/},
  {code:'diem = [8, 9, 7, 10]\nprint("Tổng:", sum(diem))\nprint("Trung bình:", sum(diem) / len(diem))',t:"Sổ điểm của em: <code>sum</code> cộng cả danh sách, chia <code>len</code> ra điểm trung bình.",expect:/8\.5/}],
 check:{q:"viec[0] lấy món nào trong danh sách?",o:["Món đầu tiên","Không có món nào","Món cuối cùng"],a:0},
 links:[{t:"Danh sách trong Python (W3Schools)",u:"https://www.w3schools.com/python/python_lists.asp"}]},
{id:"py11",subj:"python",lvl:"rung",title:"Hàm: khối lệnh tự tạo của Python",min:5,
 intro:{young:"Nhớ khối “nhảy” em tự tạo trong Scratch không? Python cũng có: viết một lần, gọi bao nhiêu lần cũng được — gọi là hàm!",old:"def định nghĩa hàm có tham số; return trả kết quả về. Hàm giúp code ngắn, dễ đọc — giống My Blocks trong Scratch."},
 steps:[
  {v:codePic('def chao(ten):\n    print("Xin chào " + ten + "!")\n\nchao("An")\nchao("Mai")',"Xin chào An!\nXin chào Mai!"),t:"<code>def</code> tạo hàm <code>chao</code>. Mỗi lần gọi tên hàm, máy chạy lại phần thụt lề."},
  {code:'def chao(ten):\n    print("Xin chào " + ten + "!")\n\nchao("An")\nchao("Mai")',t:"Chạy thử, rồi gọi thêm <code>chao</code> với tên của em (từ 3 lần gọi trở lên).",expectCode:/(chao\("[^"]*"\)[^\n]*\n?){3}/,need:"Cần gọi hàm chao ít nhất 3 lần."},
  {code:'def chu_vi(dai, rong):\n    return (dai + rong) * 2\n\nprint("Chu vi:", chu_vi(5, 3))',t:"<code>return</code> trả kết quả về chỗ gọi. Hàm tính hộ em chu vi hình chữ nhật.",expect:/16/},
  {code:'def chu_vi(dai, rong):\n    return (dai + rong) * 2\n\nprint("Chu vi:", chu_vi(5, 3))\n',t:"Tự viết hàm <code>dien_tich(dai, rong)</code> trả về dài nhân rộng, rồi in <code>dien_tich(5, 3)</code>.",expectCode:/def\s+dien_tich/,expect:/15/,need:"Cần hàm dien_tich và in ra kết quả 15."}],
 check:{q:"Hàm trong Python giống thứ gì em từng học ở Scratch?",o:["Khối tự tạo (My Blocks)","Phông nền","Biến Điểm"],a:0},
 links:[{t:"Hàm trong Python (W3Schools)",u:"https://www.w3schools.com/python/python_functions.asp"}]},
{id:"py12",subj:"python",lvl:"rung",title:"Chuỗi ký tự: ảo thuật với chữ",min:4,
 intro:{young:"Chữ trong Python biết biến hình: IN HOA, in thường, đảo ngược, đếm ký tự — như trò ảo thuật!",old:"Các phép xử lý chuỗi: upper/lower, len, cắt lát [::-1], nối bằng + (số phải đổi sang chữ bằng str)."},
 steps:[
  {code:'ten = "Em Yêu Python"\nprint(ten.upper())\nprint(ten.lower())\nprint("Câu này có", len(ten), "ký tự")',t:"<code>upper()</code> IN HOA, <code>lower()</code> in thường, <code>len()</code> đếm cả dấu cách."},
  {code:'chu = "DALAT"\nprint(chu[::-1])',t:"Ảo thuật: <code>[::-1]</code> đọc ngược chuỗi! Chạy rồi thử đổi thành tên em."},
  {code:'ten = "An"\ntuoi = 10\nprint("Mình là " + ten + ", năm nay " + str(tuoi) + " tuổi")',t:"Nối chữ bằng dấu <code>+</code>. Số phải bọc trong <code>str()</code> mới nối được."},
  {code:'mat_khau = input("Thử đặt một mật khẩu: ")\nif len(mat_khau) >= 8:\n    print("Đủ dài, tốt lắm!")\nelse:\n    print("Ngắn quá, cần ít nhất 8 ký tự")',t:"Máy chấm mật khẩu: <code>len</code> cộng <code>if</code> — đúng bài an toàn mạng em đã học!"}],
 check:{q:'print("tin"[::-1]) in ra gì?',o:["tin","nit","TIN"],a:1},
 links:[{t:"Chuỗi trong Python (W3Schools)",u:"https://www.w3schools.com/python/python_strings.asp"}]},
{id:"py13",subj:"python",lvl:"rung",title:"Dự án: máy hỏi–đáp của em",min:6,
 intro:{young:"Ghép tất cả lại: em làm một bạn bot biết chào, biết giới thiệu và trò chuyện đến khi em tạm biệt!",old:"Dự án tổng hợp: hàm + if/elif + in + while True + input tạo chatbot mini."},
 steps:[
  {v:codePic('def tra_loi(cau):\n    cau = cau.lower()\n    if "chào" in cau:\n        return "Chào bạn!"\n    elif "tên" in cau:\n        return "Mình là Bot Tin Học"\n    else:\n        return "Mình chưa hiểu câu này"',null),t:"Bộ não của bot: <code>in</code> kiểm tra từ khóa có trong câu không, rồi chọn câu trả lời."},
  {code:'def tra_loi(cau):\n    cau = cau.lower()\n    if "chào" in cau:\n        return "Chào bạn!"\n    elif "tên" in cau:\n        return "Mình là Bot Tin Học"\n    elif "tuổi" in cau:\n        return "Mình mới 1 tuổi thôi"\n    else:\n        return "Mình chưa hiểu, bạn hỏi câu khác nhé"\n\nprint(tra_loi("Chào bot"))\nprint(tra_loi("Bạn tên gì?"))\nprint(tra_loi("Bạn mấy tuổi?"))',t:"Chạy thử bộ não với 3 câu hỏi.",expect:/Bot Tin Học/},
  {code:'def tra_loi(cau):\n    cau = cau.lower()\n    if "chào" in cau:\n        return "Chào bạn!"\n    elif "tên" in cau:\n        return "Mình là Bot Tin Học"\n    else:\n        return "Mình chưa hiểu, bạn hỏi câu khác nhé"\n\nwhile True:\n    cau = input("Em nói gì với bot nào (gõ thoát để dừng): ")\n    if cau == "thoát":\n        print("Bot: Tạm biệt nhé!")\n        break\n    print("Bot:", tra_loi(cau))',t:"Ghép với <code>while True</code>: bot trò chuyện đến khi em gõ <b>thoát</b>."},
  {code:'def tra_loi(cau):\n    cau = cau.lower()\n    if "chào" in cau:\n        return "Chào bạn!"\n    elif "tên" in cau:\n        return "Mình là Bot Tin Học"\n    else:\n        return "Mình chưa hiểu, bạn hỏi câu khác nhé"\n\nwhile True:\n    cau = input("Em nói gì với bot nào (gõ thoát để dừng): ")\n    if cau == "thoát":\n        print("Bot: Tạm biệt nhé!")\n        break\n    print("Bot:", tra_loi(cau))',t:"Dạy bot câu mới: thêm một nhánh <code>elif</code> của riêng em (ví dụ hỏi “thích ăn gì”).",expectCode:/(elif[\s\S]*){2}/,need:"Cần ít nhất 2 nhánh elif trong tra_loi.",tip:"Bot càng nhiều elif càng “thông minh”. Thử dạy bot 5 câu xem!"}],
 check:{q:'Từ khóa in trong "tên" in cau dùng để làm gì?',o:["Kiểm tra chữ “tên” có trong câu không","In chữ ra màn hình","Tạo danh sách"],a:0},
 links:[{t:"Tự học thêm Python (W3Schools)",u:"https://www.w3schools.com/python/"}]},

/* ---------- LÀM WEB ---------- */
{id:"wb1",subj:"web",lvl:"choi",title:"Trang web làm bằng gì?",min:4,
 intro:{young:"Mọi trang web em xem đều được viết bằng chữ đặc biệt tên là HTML. Hôm nay em tự làm trang web đầu tiên!",old:"HTML mô tả nội dung trang web bằng các thẻ. Trình duyệt đọc HTML rồi hiển thị thành trang."},
 steps:[
  {v:tagPic(),t:"Thẻ <code>&lt;h1&gt;</code> mở, thẻ <code>&lt;/h1&gt;</code> đóng. Chữ nằm ở giữa."},
  {web:'<h1>Xin chào!</h1>\n<p>Đây là trang web đầu tiên của em.</p>',t:"Nhìn bên phải: trang web hiện ra ngay khi em gõ."},
  {web:'<h1>Xin chào!</h1>\n<p>Đây là trang web đầu tiên của em.</p>',t:"Sửa <b>Xin chào!</b> thành tên của em.",expectCode:/<h1>(?!Xin chào!<)[^<]+<\/h1>/,need:"Hãy đổi chữ trong thẻ h1."},
  {web:'<h1>Trang của An</h1>\n<p>Em học lớp 4.</p>\n',t:"Thêm một đoạn mới bằng thẻ <code>&lt;p&gt;...&lt;/p&gt;</code>.",expectCode:/(<p>[\s\S]*?<\/p>[\s\S]*){2}/,need:"Cần có 2 thẻ p."}],
 check:{q:"Thẻ đóng của <p> là gì?",o:["<p>","</p>","<p/>"],a:1},
 links:[{t:"Học HTML (W3Schools, miễn phí)",u:"https://www.w3schools.com/html/"}]},
{id:"wb2",subj:"web",lvl:"choi",title:"Tiêu đề và chữ đậm",min:4,
 intro:{young:"Tiêu đề có nhiều cỡ: to nhất là h1, nhỏ dần là h2, h3. Mình thử làm chữ đậm, chữ nghiêng nữa!",old:"h1–h6 là các cấp tiêu đề. <b> làm đậm, <i> làm nghiêng."},
 steps:[
  {web:'<h1>Tiêu đề lớn</h1>\n<h2>Tiêu đề vừa</h2>\n<h3>Tiêu đề nhỏ</h3>',t:"Ba cỡ tiêu đề. Thử thêm <code>&lt;h4&gt;</code> xem nhỏ thế nào."},
  {web:'<p>Em <b>rất thích</b> vẽ tranh.</p>\n<p>Môn em thích là <i>tin học</i>.</p>',t:"<code>&lt;b&gt;</code> làm đậm, <code>&lt;i&gt;</code> làm nghiêng."},
  {web:'<h1>Sở thích của em</h1>\n<p>Em thích đá bóng.</p>',t:"Làm chữ <b>đá bóng</b> thành chữ đậm.",expectCode:/<b>\s*đá bóng\s*<\/b>/,need:"Bọc chữ “đá bóng” trong <b>...</b>."}],
 check:{q:"Thẻ nào tạo tiêu đề to nhất?",o:["<h1>","<h6>","<p>"],a:0}},
{id:"wb3",subj:"web",lvl:"cay",title:"Danh sách",min:4,
 intro:{young:"Mình viết danh sách món ăn yêu thích, mỗi món một chấm tròn!",old:"<ul> là danh sách chấm tròn, <ol> là danh sách đánh số. Mỗi mục nằm trong <li>."},
 steps:[
  {web:'<h2>Món em thích</h2>\n<ul>\n  <li>Phở</li>\n  <li>Bánh mì</li>\n</ul>',t:"<code>ul</code> = danh sách chấm. Mỗi món là một <code>li</code>."},
  {web:'<h2>Món em thích</h2>\n<ul>\n  <li>Phở</li>\n  <li>Bánh mì</li>\n</ul>',t:"Thêm món thứ ba của em.",expectCode:/(<li>[\s\S]*?<\/li>[\s\S]*){3}/,need:"Cần 3 thẻ li."},
  {web:'<h2>Việc buổi sáng</h2>\n<ol>\n  <li>Đánh răng</li>\n  <li>Ăn sáng</li>\n  <li>Đi học</li>\n</ol>',t:"<code>ol</code> = danh sách đánh số 1, 2, 3."}],
 check:{q:"Mỗi mục trong danh sách nằm trong thẻ nào?",o:["<ul>","<li>","<p>"],a:1}},
{id:"wb4",subj:"web",lvl:"cay",title:"Ảnh và đường link",min:5,
 intro:{young:"Trang web có hình mới vui, có link để bấm sang trang khác nữa!",old:"<img src=\"...\"> chèn ảnh (không có thẻ đóng). <a href=\"...\"> tạo đường link."},
 steps:[
  {web:'<h2>Bạn mèo</h2>\n<img src="meo.png" width="150">',t:"<code>img</code> chèn ảnh. <code>width</code> là chiều rộng."},
  {web:'<h2>Bông hoa</h2>\n<img src="meo.png" width="150">',t:"Đổi <code>meo.png</code> thành <code>hoa.png</code>.",expectCode:/hoa\.png/,need:"Cần dùng ảnh hoa.png."},
  {web:'<p>Học lập trình ở\n  <a href="https://scratch.mit.edu">trang Scratch</a>\n</p>',t:"Thẻ <code>a</code> tạo link. Bấm thử vào chữ xanh."}],
 check:{q:"Thuộc tính nào cho biết ảnh nằm ở đâu?",o:["src","href","width"],a:0}},
{id:"wb5",subj:"web",lvl:"cay",title:"CSS: tô màu trang web",min:5,
 intro:{young:"HTML là bộ xương, CSS là quần áo đẹp! Mình tô màu cho trang web nào.",old:"CSS trang trí HTML. Viết trong thẻ <style>: bộ chọn { thuộc tính: giá trị; }."},
 steps:[
  {web:'<style>\n  h1 { color: red; }\n</style>\n<h1>Trang của em</h1>\n<p>Xin chào các bạn!</p>',t:"<code>color</code> đổi màu chữ. Thử đổi <code>red</code> thành <code>blue</code>."},
  {web:'<style>\n  h1 { color: blue; }\n  body { background: lightyellow; }\n</style>\n<h1>Trang của em</h1>\n<p>Xin chào các bạn!</p>',t:"<code>background</code> đổi màu nền cả trang."},
  {web:'<style>\n  h1 { color: blue; }\n  p { }\n</style>\n<h1>Trang của em</h1>\n<p>Xin chào các bạn!</p>',t:"Tô màu <b>xanh lá</b> (green) cho đoạn văn p.",expectCode:/p\s*\{[^}]*color\s*:\s*green/,need:"Viết color: green; trong p { }."}],
 check:{q:"Thuộc tính CSS nào đổi màu chữ?",o:["background","color","font"],a:1},
 links:[{t:"Học CSS (W3Schools, miễn phí)",u:"https://www.w3schools.com/css/"}]},
{id:"wb6",subj:"web",lvl:"cay",title:"CSS: cỡ chữ, căn giữa, khung",min:5,
 intro:{young:"Mình làm tiêu đề to, nằm giữa, có khung bo tròn như tấm thiệp!",old:"font-size, text-align, border, border-radius và padding tạo bố cục đẹp."},
 steps:[
  {web:'<style>\n  h1 { font-size: 40px; text-align: center; }\n</style>\n<h1>Chào mừng!</h1>',t:"<code>font-size</code> đổi cỡ, <code>text-align: center</code> căn giữa."},
  {web:'<style>\n  .the {\n    border: 3px solid purple;\n    border-radius: 16px;\n    padding: 16px;\n  }\n</style>\n<div class="the">\n  <h2>Thẻ của em</h2>\n  <p>Em thích tin học.</p>\n</div>',t:"Khung viền tím bo tròn. Thử đổi 16px thành 40px."},
  {web:'<style>\n  .the { border: 3px solid purple; padding: 16px; }\n</style>\n<div class="the">\n  <h2>Thẻ của em</h2>\n</div>',t:"Thêm <code>background: pink;</code> vào khung.",expectCode:/\.the\s*\{[^}]*background\s*:/,need:"Thêm background vào .the { }."}],
 check:{q:"Thuộc tính nào làm góc khung bo tròn?",o:["border-radius","padding","text-align"],a:0}},
{id:"wb7",subj:"web",lvl:"cay",title:"Dự án: trang giới thiệu bản thân",min:5,
 intro:{young:"Làm một trang web giới thiệu về em: tên, ảnh, sở thích. Dùng hết những gì đã học!",old:"Dự án tổng hợp HTML + CSS: tiêu đề, ảnh, danh sách, link và trang trí."},
 steps:[
  {web:'<style>\n  body { background: #f3f0ff; text-align: center; }\n  h1 { color: purple; }\n  .the { background: white; border-radius: 16px; padding: 16px; }\n</style>\n<div class="the">\n  <h1>Xin chào, mình là An</h1>\n  <img src="meo.png" width="120">\n  <h2>Sở thích</h2>\n  <ul>\n    <li>Vẽ tranh</li>\n    <li>Lập trình Scratch</li>\n  </ul>\n</div>',t:"Trang mẫu đây. Đổi tên, sở thích, màu sắc theo ý em!"},
  {web:'<style>\n  body { background: #f3f0ff; text-align: center; }\n  h1 { color: purple; }\n  .the { background: white; border-radius: 16px; padding: 16px; }\n</style>\n<div class="the">\n  <h1>Xin chào, mình là An</h1>\n  <img src="meo.png" width="120">\n  <h2>Sở thích</h2>\n  <ul>\n    <li>Vẽ tranh</li>\n  </ul>\n</div>',t:"Thêm phần <b>Ước mơ</b> của em bằng một thẻ <code>h2</code> và một đoạn <code>p</code>.",expectCode:/(<h2>[\s\S]*?<\/h2>[\s\S]*){2}[\s\S]*<p>/,need:"Cần thêm h2 thứ hai và một đoạn p.",tip:"Muốn lưu trang? Chép code vào Notepad, lưu tên trang-cua-em.html rồi mở bằng trình duyệt."}],
 check:{q:"Code CSS được viết trong thẻ nào?",o:["<css>","<style>","<design>"],a:1},
 links:[{t:"Thực hành HTML/CSS trên CodePen (miễn phí)",u:"https://codepen.io/pen/"}]},
{id:"wb8",subj:"web",lvl:"rung",title:"JavaScript: nút bấm đầu tiên",min:5,
 intro:{young:"HTML là bộ xương, CSS là quần áo, còn JavaScript là phép thuật làm trang web cử động được!",old:"JavaScript viết trong thẻ script: tìm phần tử bằng getElementById, bắt sự kiện bằng onclick, đổi chữ bằng textContent."},
 steps:[
  {v:codePic('<button id="nut">Bấm đi!</button>\n<script>\n  var nut = document.getElementById("nut");\n  nut.onclick = function() {\n    nut.textContent = "Em bấm rồi!";\n  };\n<\/script>',null,"HTML + JS"),t:"<code>getElementById</code> tìm nút theo tên id. <code>onclick</code> dặn nút việc cần làm khi bị bấm."},
  {web:'<h1>Nút thần kỳ</h1>\n<button id="nut">Bấm đi!</button>\n<script>\n  var nut = document.getElementById("nut");\n  nut.onclick = function() {\n    nut.textContent = "Em bấm rồi!";\n  };\n<\/script>',t:"Bấm thử nút ở trang bên phải xem!"},
  {web:'<h1>Nút thần kỳ</h1>\n<button id="nut">Bấm đi!</button>\n<script>\n  var nut = document.getElementById("nut");\n  nut.onclick = function() {\n    nut.textContent = "Em bấm rồi!";\n  };\n<\/script>',t:"Đổi câu hiện ra sau khi bấm thành câu của riêng em.",expectCode:/textContent\s*=\s*"(?!Em bấm rồi!")[^"]+"/,need:"Đổi chữ trong ngoặc kép sau textContent ="}],
 check:{q:"Dòng nào dặn nút việc phải làm khi bị bấm?",o:["nut.onclick = function() {...}","<button>","nut.id"],a:0},
 links:[{t:"Học JavaScript (W3Schools, miễn phí)",u:"https://www.w3schools.com/js/"}]},
{id:"wb9",subj:"web",lvl:"rung",title:"Ô nhập và lời chào",min:5,
 intro:{young:"Trang web hỏi tên rồi chào lại em — như một người bạn thật!",old:".value đọc chữ người dùng gõ trong ô input; ghép với onclick để trang phản hồi."},
 steps:[
  {web:'<h2>Máy chào hỏi</h2>\n<input id="ten" placeholder="Tên của bạn">\n<button id="nut">Chào</button>\n<p id="kq"></p>\n<script>\n  document.getElementById("nut").onclick = function() {\n    var ten = document.getElementById("ten").value;\n    document.getElementById("kq").textContent = "Xin chào " + ten + "!";\n  };\n<\/script>',t:"Gõ tên vào ô bên phải rồi bấm <b>Chào</b>."},
  {web:'<h2>Máy chào hỏi</h2>\n<input id="ten" placeholder="Tên của bạn">\n<button id="nut">Chào</button>\n<p id="kq"></p>\n<script>\n  document.getElementById("nut").onclick = function() {\n    var ten = document.getElementById("ten").value;\n    document.getElementById("kq").textContent = "Xin chào " + ten + "!";\n  };\n<\/script>',t:"Sửa lời chào thành <b>Chúc … học giỏi!</b>",expectCode:/học giỏi/,need:"Lời chào cần có chữ “học giỏi”."}],
 check:{q:".value của ô nhập cho ta biết gì?",o:["Chữ người dùng đã gõ vào ô","Màu của ô","Chiều rộng của ô"],a:0}},
{id:"wb10",subj:"web",lvl:"rung",title:"Nút đổi màu cả trang",min:4,
 intro:{young:"Ba nút màu, bấm nút nào là trang khoác áo màu đó!",old:"document.body.style.background đổi màu nền bằng JavaScript — mỗi nút phụ trách một màu."},
 steps:[
  {web:'<h2>Bảng điều khiển màu</h2>\n<button id="xanh">Xanh</button>\n<button id="hong">Hồng</button>\n<button id="vang">Vàng</button>\n<script>\n  document.getElementById("xanh").onclick = function() {\n    document.body.style.background = "lightblue";\n  };\n  document.getElementById("hong").onclick = function() {\n    document.body.style.background = "pink";\n  };\n<\/script>',t:"Bấm nút <b>Xanh</b> và <b>Hồng</b> xem trang đổi áo."},
  {web:'<h2>Bảng điều khiển màu</h2>\n<button id="xanh">Xanh</button>\n<button id="hong">Hồng</button>\n<button id="vang">Vàng</button>\n<script>\n  document.getElementById("xanh").onclick = function() {\n    document.body.style.background = "lightblue";\n  };\n  document.getElementById("hong").onclick = function() {\n    document.body.style.background = "pink";\n  };\n<\/script>',t:"Nút <b>Vàng</b> đang hỏng! Viết thêm cho nó đổi nền thành <code>lightyellow</code>.",expectCode:/getElementById\("vang"\)[\s\S]*lightyellow/,need:"Cần onclick cho nút vang đổi background thành lightyellow."}],
 check:{q:"Muốn đổi màu nền trang bằng JS, em dùng gì?",o:["document.body.style.background","print()","<style>"],a:0}},
{id:"wb11",subj:"web",lvl:"rung",title:"Máy đếm số",min:5,
 intro:{young:"Chiếc máy đếm: bấm cộng số tăng, bấm trừ số giảm — giống đếm điểm trong game!",old:"Biến trong JS nhớ trạng thái; mỗi lần bấm, cập nhật biến rồi ghi lại ra màn hình."},
 steps:[
  {web:'<h2>Máy đếm</h2>\n<p id="so" style="font-size:40px">0</p>\n<button id="cong">+1</button>\n<button id="tru">-1</button>\n<script>\n  var dem = 0;\n  document.getElementById("cong").onclick = function() {\n    dem = dem + 1;\n    document.getElementById("so").textContent = dem;\n  };\n<\/script>',t:"Bấm <b>+1</b> vài lần: biến <code>dem</code> nhớ số hiện tại."},
  {web:'<h2>Máy đếm</h2>\n<p id="so" style="font-size:40px">0</p>\n<button id="cong">+1</button>\n<button id="tru">-1</button>\n<script>\n  var dem = 0;\n  document.getElementById("cong").onclick = function() {\n    dem = dem + 1;\n    document.getElementById("so").textContent = dem;\n  };\n<\/script>',t:"Nút <b>-1</b> chưa chạy. Viết onclick cho nó giảm <code>dem</code> đi 1 (nhớ ghi lại ra màn hình).",expectCode:/getElementById\("tru"\)[\s\S]*dem\s*(=\s*dem\s*-\s*1|-=\s*1)/,need:"Cần onclick cho nút tru với dem = dem - 1."}],
 check:{q:"Biến dem dùng để làm gì?",o:["Nhớ số đang đếm","Đổi màu nút","Tạo thêm nút"],a:0}},
{id:"wb12",subj:"web",lvl:"rung",title:"Dự án: trang đố vui của em",min:6,
 intro:{young:"Dự án cuối: trang đố vui 3 nút đáp án — bấm đúng được khen, bấm sai thử lại. Xong em đem đố cả nhà!",old:"Tổng hợp HTML + CSS + JS: nhiều nút dùng chung một hàm, nút đúng có hàm riêng."},
 steps:[
  {web:'<style>\n  body { background: #fff8e1; text-align: center; }\n  button { font-size: 18px; margin: 6px; padding: 8px 18px; }\n</style>\n<h2>Đố vui</h2>\n<p id="cauhoi">Con gì càng to càng nhỏ?</p>\n<button id="a">Con voi</button>\n<button id="b">Con cua</button>\n<button id="c">Con kiến</button>\n<p id="kq"></p>\n<script>\n  var kq = document.getElementById("kq");\n  function sai() { kq.textContent = "Sai rồi, thử lại nhé!"; }\n  document.getElementById("a").onclick = sai;\n  document.getElementById("c").onclick = sai;\n  document.getElementById("b").onclick = function() {\n    kq.textContent = "Đúng rồi! Giỏi quá!";\n  };\n<\/script>',t:"Chơi thử! Hai nút sai dùng chung hàm <code>sai()</code>, nút đúng có câu khen riêng. (Càng to càng nhỏ là… con cua đó!)"},
  {web:'<style>\n  body { background: #fff8e1; text-align: center; }\n  button { font-size: 18px; margin: 6px; padding: 8px 18px; }\n</style>\n<h2>Đố vui</h2>\n<p id="cauhoi">Con gì càng to càng nhỏ?</p>\n<button id="a">Con voi</button>\n<button id="b">Con cua</button>\n<button id="c">Con kiến</button>\n<p id="kq"></p>\n<script>\n  var kq = document.getElementById("kq");\n  function sai() { kq.textContent = "Sai rồi, thử lại nhé!"; }\n  document.getElementById("a").onclick = sai;\n  document.getElementById("c").onclick = sai;\n  document.getElementById("b").onclick = function() {\n    kq.textContent = "Đúng rồi! Giỏi quá!";\n  };\n<\/script>',t:"Thay câu đố và 3 đáp án bằng câu đố CỦA EM. Nếu đáp án đúng đổi chỗ, nhớ đổi cả nút nhận hàm <code>sai</code>.",expectCode:/<p id="cauhoi">(?!Con gì càng to càng nhỏ)[^<]{5,}<\/p>/,need:"Đổi câu đố trong thẻ p có id cauhoi.",tip:"Muốn khoe cả thế giới? Chép toàn bộ code sang codepen.io — trang thử code miễn phí."}],
 check:{q:"Vì sao hai nút sai dùng chung một hàm?",o:["Để khỏi viết lặp lại hai lần","Vì bắt buộc phải thế","Để trang chạy chậm hơn"],a:0},
 links:[{t:"Thử code trên CodePen (miễn phí)",u:"https://codepen.io/pen/"}]}
);

const stepVis=st=>st.v||(st.code!==undefined?codePic(st.code,null):st.web!==undefined?codePic(st.web,null,"HTML"):"");
const FLAME=`<svg class="flame" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2c1 4 6 6 6 12a6 6 0 0 1-12 0c0-3 2-5 3-6 0 2 1 3 2 3 0-4-1-6 1-9z" fill="#ff7a2e"/><path d="M12 13c1 1.5 3 2.5 3 5a3 3 0 0 1-6 0c0-1.5 1-2.5 3-5z" fill="#ffd23f"/></svg>`;

