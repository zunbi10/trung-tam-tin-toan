/* Tài khoản mẫu — CHỈ dùng ở chế độ local (demo). Mật khẩu để dạng chữ thường vì đây là bản chạy trên máy, không có máy chủ.
   Trường: id, code (mã đăng nhập), name, role (admin|principal|teacher|student|parent), password, classIds, childIds, birthYear, mode (kid|adult), mathGrade, program */
window.SEED_USERS=[
 {id:"admin",code:"admin",name:"Quản trị viên",role:"admin",password:"admin123"},
 {id:"ht01",code:"ht01",name:"Thầy Hiệu trưởng",role:"principal",password:"ht123"},
 {id:"gv01",code:"gv01",name:"Nguyễn Thu Hà",role:"teacher",password:"gv123",classIds:["L6A"]},
 {id:"gv02",code:"gv02",name:"Trần Minh Quân",role:"teacher",password:"gv123",classIds:["L8A"]},
 {id:"gv07",code:"gv07",name:"Phạm Thị Lan Anh",role:"teacher",password:"gv123",classIds:["L7A"]},
 {id:"gv09",code:"gv09",name:"Lê Hoàng Nam",role:"teacher",password:"gv123",classIds:["L9A"]},
 {id:"hs001",code:"hs001",name:"Nguyễn Văn An",role:"student",password:"hs123",classIds:["L6A"],birthYear:2018,mode:"kid",mathGrade:6},
 {id:"hs002",code:"hs002",name:"Trần Thị Bình",role:"student",password:"hs123",classIds:["L6A"],birthYear:2017,mode:"kid",mathGrade:6},
 {id:"hs003",code:"hs003",name:"Lê Minh Chi",role:"student",password:"hs123",classIds:["L6A"],birthYear:2016,mode:"kid",mathGrade:6},
 {id:"hs004",code:"hs004",name:"Phạm Quốc Dũng",role:"student",password:"hs123",classIds:["L6A"],birthYear:2015,mode:"kid",mathGrade:6},
 {id:"hs005",code:"hs005",name:"Hoàng Ngọc Em",role:"student",password:"hs123",classIds:["L6A"],birthYear:2015,mode:"kid",mathGrade:6},
 {id:"hs006",code:"hs006",name:"Vũ Thị Mai",role:"student",password:"hs123",classIds:["L8A"],birthYear:2013,mode:"kid",mathGrade:8},
 {id:"hs007",code:"hs007",name:"Đặng Gia Huy",role:"student",password:"hs123",classIds:["L8A"],birthYear:2013,mode:"kid",mathGrade:8},
 {id:"hs008",code:"hs008",name:"Bùi Khánh Linh",role:"student",password:"hs123",classIds:["L8A"],birthYear:2014,mode:"kid",mathGrade:8},
 {id:"hs009",code:"hs009",name:"Đỗ Tuấn Kiệt",role:"student",password:"hs123",classIds:["L8A"],birthYear:2014,mode:"kid",mathGrade:8},
 {id:"hs010",code:"hs010",name:"Ngô Phương Thảo",role:"student",password:"hs123",classIds:["L8A"],birthYear:2014,mode:"kid",mathGrade:8},
 {id:"hs071",code:"hs071",name:"Võ Minh Khang",role:"student",password:"hs123",classIds:["L7A"],birthYear:2014,mode:"kid",mathGrade:7},
 {id:"hs072",code:"hs072",name:"Đinh Ngọc Hân",role:"student",password:"hs123",classIds:["L7A"],birthYear:2014,mode:"kid",mathGrade:7},
 {id:"hs073",code:"hs073",name:"Trương Gia Bảo",role:"student",password:"hs123",classIds:["L7A"],birthYear:2014,mode:"kid",mathGrade:7},
 {id:"hs091",code:"hs091",name:"Trịnh Bảo Ngọc",role:"student",password:"hs123",classIds:["L9A"],birthYear:2012,mode:"kid",mathGrade:9},
 {id:"hs092",code:"hs092",name:"Phan Đức Minh",role:"student",password:"hs123",classIds:["L9A"],birthYear:2012,mode:"kid",mathGrade:9},
 {id:"hs093",code:"hs093",name:"Lý Thu Trang",role:"student",password:"hs123",classIds:["L9A"],birthYear:2011,mode:"kid",mathGrade:9},
 {id:"ph001",code:"ph001",name:"Nguyễn Văn Bình",role:"parent",password:"ph123",childIds:["hs001","hs003"]},
 {id:"ph002",code:"ph002",name:"Vũ Thị Hương",role:"parent",password:"ph123",childIds:["hs006"]},
 {id:"nl001",code:"nl001",name:"Bác Lan",role:"student",password:"nl123",birthYear:1960,mode:"adult"}
];
window.SEED_CLASSES=[
 {id:"L6A",name:"Lớp 6A",grade:6,programs:["toan","tin"],tracks:["scratch"],teacherIds:["gv01"],studentIds:["hs001","hs002","hs003","hs004","hs005"]},
 {id:"L8A",name:"Lớp 8A",grade:8,programs:["toan","tin"],tracks:["python"],teacherIds:["gv02"],studentIds:["hs006","hs007","hs008","hs009","hs010"]},
 {id:"L7A",name:"Lớp 7A",grade:7,programs:["toan"],tracks:["scratch"],teacherIds:["gv07"],studentIds:["hs071","hs072","hs073"]},
 {id:"L9A",name:"Lớp 9A",grade:9,programs:["toan"],tracks:["excel"],teacherIds:["gv09"],studentIds:["hs091","hs092","hs093"]}
];
