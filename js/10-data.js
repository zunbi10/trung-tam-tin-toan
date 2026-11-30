/* ===================== DỮ LIỆU CỨNG (giai đoạn 1) ===================== */
/* Người học (ACCOUNTS) không còn ghi cứng: được nạp từ STORE (collection users, role student) — xem js/65-progress.js.
   Mỗi phần tử: {id, code, name, age, color, mode:"kid"|"adult", call, role, classIds, mathGrade, program} */
const ACCOUNTS = [];
const USERS = {};      /* mọi người dùng mà tài khoản hiện tại được phép thấy: id → user */
const CLASSES = {};    /* classes/<id> → {id,name,grade,teacherIds,studentIds} */
const ASSIGNMENTS = {};/* assignments/<id> → {classId,lessonIds,due,note,by,createdAt} */
const SETTINGS = {};   /* settings/center → {name} */
const USER_COLORS=["#e8940c","#0f8273","#c8374f","#3a6fd8","#5a3db5","#1e7a46","#d0571b","#9b4dd8"];
function userColor(id){let h=0;for(const c of String(id))h=(h*31+c.charCodeAt(0))>>>0;return USER_COLORS[h%USER_COLORS.length]}
function ageOf(u){const y=new Date().getFullYear();if(u&&u.mode==="adult")return 60;const a=u&&u.birthYear?y-u.birthYear:10;return Math.max(5,Math.min(17,a))}
/* user (từ STORE) → "kid" cho engine cũ */
function kidFromUser(u){return {id:u.id,code:u.code,name:u.name,age:ageOf(u),color:userColor(u.id),mode:u.mode==="adult"?"adult":undefined,call:u.mode==="adult"?"bạn":undefined,
  role:u.role,classIds:u.classIds||[],mathGrade:u.mathGrade,program:u.program,locked:!!u.locked}}
function centerName(){return (SETTINGS.center&&SETTINGS.center.name)||(window.CFG&&CFG.CENTER_NAME)||"Trung tâm"}

const LEVELS = [
  {id:"mam",  name:"Thực tập sinh ngó sao", short:"Ngó sao",   ages:"6–8 tuổi"},
  {id:"choi", name:"Kẻ nắm giữ ngôi sao",   short:"Giữ sao",   ages:"8–11 tuổi"},
  {id:"cay",  name:"Nhà chiêm tinh",        short:"Chiêm tinh", ages:"11–14 tuổi"},
  {id:"rung", name:"Kẻ nắm giữ tinh hà",    short:"Tinh hà",   ages:"14+ tuổi"},
];
function levelForAge(a){return a<=8?"mam":a<=11?"choi":"cay"}
function voiceForAge(a){return a<=9?"young":"old"}

const SUBJECTS = [
  {id:"pc", name:"Kỹ năng máy tính", color:"var(--pc)", soft:"var(--pcSoft)", open:true,
   desc:"Dùng chuột, bàn phím, gõ tiếng Việt, quản lý thư mục và an toàn trên mạng."},
  {id:"scratch", name:"Scratch", color:"var(--scratch)", soft:"var(--scratchSoft)", open:true,
   desc:"Lập trình bằng cách kéo thả khối lệnh, làm hoạt hình và trò chơi nhỏ."},
  {id:"typing", name:"Gõ 10 ngón", color:"var(--typing)", soft:"var(--typingSoft)", open:true,
   desc:"Gõ phím không cần nhìn, mỗi ngón một nhóm phím. Có ô luyện gõ ngay trên trang."},
  {id:"word",   name:"Word", color:"var(--word)", soft:"var(--wordSoft)", open:true,
   desc:"Soạn văn bản: định dạng chữ, căn lề, danh sách, chèn hình, lưu file."},
  {id:"excel",  name:"Excel", color:"var(--excel)", soft:"var(--excelSoft)", open:true,
   desc:"Bảng tính: nhập số liệu, công thức, hàm SUM/AVERAGE, biểu đồ."},
  {id:"python", name:"Python",     open:false},
  {id:"web",    name:"Làm web (HTML/CSS)", open:false},
  {id:"exam",   name:"Luyện thi MOS / IC3", open:false},
];

