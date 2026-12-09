/* v8: dữ liệu mẫu — bài học, bài kiểm tra 15 phút và bài ôn tập do giáo viên gv01 soạn cho lớp L6A (Toán 6, nội dung tự viết).
   LocalStore nạp một lần (META.v8, chỉ thêm doc còn thiếu); openAt/closeAt tính theo lúc nạp (mở từ hôm qua, đóng sau 30 ngày).
   Câu hỏi đề ghi đầy đủ ở đây; khi nạp được tách thành quizzes (không đáp án) + quizKeys (đáp án). */
window.SEED_V8={
 lessons:[{
  id:"x-gv-luy-thua-luyen-them-gv01",subj:"math",grade:6,audience:"kid",tex:true,min:15,
  title:"Lũy thừa với số mũ tự nhiên — luyện thêm",
  books:{kntt:{ch:1,chTitle:"Tập hợp các số tự nhiên",lessonTitle:"Lũy thừa với số mũ tự nhiên",ord:99,lessons:[6]}},
  intro:"Ôn nhanh lũy thừa với số mũ tự nhiên: cách tính, nhân và chia hai lũy thừa cùng cơ số. Làm hết các bước để thầy biết em đã nắm bài nhé!",
  steps:[
   {type:"say",text:"Lũy thừa bậc $n$ của $a$ là tích của $n$ thừa số bằng nhau, mỗi thừa số bằng $a$: $a^n = a \\cdot a \\cdots a$ ($n \\neq 0$).\n$a$ là <b>cơ số</b>, $n$ là <b>số mũ</b>. Quy ước $a^1 = a$.",
    example:{problem:"Tính $2^5$.",solution:"$2^5 = 2 \\cdot 2 \\cdot 2 \\cdot 2 \\cdot 2 = 32$."}},
   {type:"say",text:"Nhân hai lũy thừa cùng cơ số: giữ nguyên cơ số, <b>cộng</b> các số mũ: $a^m \\cdot a^n = a^{m+n}$.\nChia hai lũy thừa cùng cơ số: giữ nguyên cơ số, <b>trừ</b> các số mũ: $a^m : a^n = a^{m-n}$ ($a \\neq 0$, $m \\geq n$). Quy ước $a^0 = 1$ ($a \\neq 0$).",
    example:{problem:"Viết $3^4 \\cdot 3^2$ dưới dạng một lũy thừa.",solution:"$3^4 \\cdot 3^2 = 3^{4+2} = 3^6$."}},
   {type:"quiz",text:"Chọn đáp án đúng cho từng câu.",questions:[
    {q:"$5^3$ bằng",opts:["125","15","25","53"],a:0,why:"$5^3 = 5 \\cdot 5 \\cdot 5 = 125$.",lv:"nb"},
    {q:"$7^5 \\cdot 7^3$ bằng",opts:["$7^8$","$7^{15}$","$49^8$","$7^2$"],a:0,why:"Nhân hai lũy thừa cùng cơ số: cộng số mũ, $5 + 3 = 8$.",lv:"th"},
    {q:"$2^{10} : 2^4$ bằng",opts:["$2^6$","$2^{14}$","$1^6$","$2^{40}$"],a:0,why:"Chia hai lũy thừa cùng cơ số: trừ số mũ, $10 - 4 = 6$.",lv:"th"},
    {q:"Số nào là bình phương của một số tự nhiên?",opts:["49","50","27","8"],a:0,why:"$49 = 7^2$; các số còn lại không viết được thành bình phương của số tự nhiên.",lv:"th"}]},
   {type:"truefalse",stem:"Xét các khẳng định về lũy thừa.",lv:"th",items:[
    {s:"a) $2^3 = 8$.",a:true,why:"$2 \\cdot 2 \\cdot 2 = 8$."},
    {s:"b) $3^2 = 6$.",a:false,why:"$3^2 = 3 \\cdot 3 = 9$."},
    {s:"c) $10^0 = 1$.",a:true,why:"Quy ước $a^0 = 1$ với $a \\neq 0$."},
    {s:"d) $4^2 \\cdot 4 = 4^2$.",a:false,why:"$4^2 \\cdot 4 = 4^{2+1} = 4^3$."}]},
   {type:"numeric",q:"Tính $2^3 + 3^2$.",answer:17,lv:"th",hint:"Tính từng lũy thừa trước: $2^3$ và $3^2$.",why:"$2^3 + 3^2 = 8 + 9 = 17$."},
   {type:"essay",lv:"vd",problem:"Tìm số tự nhiên $x$, biết $2^x = 32$. Trình bày cách làm.",hints:["Viết 32 thành lũy thừa của 2.","$32 = 2 \\cdot 2 \\cdot 2 \\cdot 2 \\cdot 2$."],
    solution:"Ta có $32 = 2 \\cdot 2 \\cdot 2 \\cdot 2 \\cdot 2 = 2^5$.\nDo đó $2^x = 2^5$, suy ra $x = 5$.",checklist:["Viết được $32 = 2^5$","Kết luận $x = 5$"]},
   {type:"link",text:"Muốn luyện thêm, em xem bài giảng và làm bài tập ở trang này.",links:[{title:"Khan Academy — Lũy thừa",url:"https://www.khanacademy.org/math/pre-algebra/pre-algebra-exponents-radicals",desc:"Video và bài tập về số mũ (tiếng Anh)"}]}],
  check:{q:"$a^m \\cdot a^n$ bằng",o:["$a^{m+n}$","$a^{m \\cdot n}$","$a^{m-n}$"],a:0},
  owner:"gv01",ownerName:"Nguyễn Thu Hà",classIds:["L6A"],status:"published",enabled:true}],
 quizzes:[{
  id:"qz-demo-kt15-luythua",kind:"test",title:"Kiểm tra 15 phút — Lũy thừa và thứ tự thực hiện phép tính",owner:"gv01",ownerName:"Nguyễn Thu Hà",classIds:["L6A"],grade:6,subj:"toan",
  status:"published",minutes:15,maxAttempts:2,shuffle:false,showAnswers:"ngay",thangDiem:10,
  questions:[
   {id:"q1",type:"mcq",text:"Giá trị của $3^4$ là",opts:["81","12","64","27"],a:0,why:"$3^4 = 3 \\cdot 3 \\cdot 3 \\cdot 3 = 81$.",points:1,lv:"nb",ch:1},
   {id:"q2",type:"mcq",text:"Với $a \\neq 0$, $a^5 \\cdot a^2$ bằng",opts:["$a^7$","$a^{10}$","$a^3$","$2a^7$"],a:0,why:"Cộng số mũ: $5 + 2 = 7$.",points:1,lv:"th",ch:1},
   {id:"q3",type:"mcq",text:"Kết quả của phép tính $20 - 2 \\cdot 3^2$ là",opts:["2","162","324","14"],a:0,why:"Lũy thừa trước: $3^2 = 9$; nhân: $2 \\cdot 9 = 18$; trừ: $20 - 18 = 2$.",points:1,lv:"th",ch:1},
   {id:"q4",type:"tf",text:"Cho biểu thức $A = 4 + 2 \\cdot 5$.",items:[{s:"a) $A = 14$.",a:true,why:"$2 \\cdot 5 = 10$, $4 + 10 = 14$."},{s:"b) $A = 30$.",a:false,why:"Không cộng trước rồi mới nhân."},{s:"c) Trong $A$, phép nhân được thực hiện trước phép cộng.",a:true,why:"Nhân, chia trước; cộng, trừ sau."},{s:"d) $A$ là số lẻ.",a:false,why:"$A = 14$ là số chẵn."}],points:2,lv:"th",ch:1},
   {id:"q5",type:"short",text:"Tính $5^2 - 2^4$.",answers:["9"],tol:0,why:"$25 - 16 = 9$.",points:2,lv:"th",ch:1},
   {id:"q6",type:"essay",text:"Tính giá trị của biểu thức $B = 2^3 \\cdot 5 - 60 : 2^2$. Trình bày các bước.",solution:"$2^3 = 8$ và $2^2 = 4$.\n$B = 8 \\cdot 5 - 60 : 4 = 40 - 15 = 25$.",checklist:["Tính lũy thừa trước: $2^3 = 8$, $2^2 = 4$ (1 điểm)","Nhân, chia trước; trừ sau (1 điểm)","Kết quả $B = 25$ (1 điểm)"],points:3,lv:"vd",ch:1}]},
 {
  id:"qz-demo-on-chia-het",kind:"review",title:"Ôn tập: Tính chia hết và số nguyên tố",owner:"gv01",ownerName:"Nguyễn Thu Hà",classIds:["L6A"],grade:6,subj:"toan",
  status:"published",minutes:null,maxAttempts:null,shuffle:false,showAnswers:"ngay",thangDiem:10,
  questions:[
   {id:"r1",type:"mcq",text:"Số nào chia hết cho cả 2 và 5?",opts:["40","25","32","15"],a:0,why:"Số chia hết cho cả 2 và 5 có chữ số tận cùng là 0.",points:1,lv:"nb",ch:2},
   {id:"r2",type:"mcq",text:"Số nào là số nguyên tố?",opts:["13","15","21","1"],a:0,why:"13 chỉ có hai ước là 1 và 13. Số 1 không phải số nguyên tố.",points:1,lv:"nb",ch:2},
   {id:"r3",type:"short",text:"Tìm ƯCLN(12, 18).",answers:["6"],tol:0,why:"Ư(12) = {1; 2; 3; 4; 6; 12}, Ư(18) = {1; 2; 3; 6; 9; 18}, ước chung lớn nhất là 6.",points:1,lv:"th",ch:2},
   {id:"r4",type:"tf",text:"Xét số 120.",items:[{s:"a) 120 chia hết cho 3.",a:true,why:"Tổng các chữ số $1 + 2 + 0 = 3$ chia hết cho 3."},{s:"b) 120 chia hết cho 9.",a:false,why:"Tổng các chữ số bằng 3, không chia hết cho 9."},{s:"c) 120 chia hết cho 5.",a:true,why:"Chữ số tận cùng là 0."},{s:"d) 120 là số nguyên tố.",a:false,why:"120 có nhiều hơn hai ước, ví dụ 2, 3, 5."}],points:1,lv:"th",ch:2}]}]
};
