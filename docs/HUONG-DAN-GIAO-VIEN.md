# Hướng dẫn nhanh cho giáo viên

Đăng nhập bằng mã giáo viên (ví dụ `gv01`). Trên thanh điều hướng có hai mục mới: **Xưởng soạn bài** và **Bài kiểm tra**.
Thầy cô chỉ sửa/xoá bài và đề mình tạo, chỉ giao cho lớp mình dạy. Hiệu trưởng và quản trị xem, sửa, xoá được mọi bài và đề.

## 1. Soạn bài học
1. **Xưởng soạn bài → ＋ Soạn bài mới.**
2. **Thông tin bài:** tiêu đề, môn (Toán / Tin học), lớp, *gắn vào chương* (không bắt buộc — gắn chương thì bài hiện trong cây chương trình
   của học sinh, dưới chương đó, có nhãn "Thầy cô soạn"), thời lượng, lời mở đầu.
3. **Các bước:** chọn loại bước rồi bấm **＋ Thêm bước**. Mỗi loại có ô riêng:
   - *Giảng giải + ví dụ*: nội dung, đề và lời giải ví dụ, mẹo.
   - *Trắc nghiệm*: nhiều câu; mỗi câu 4 phương án (thêm/bớt được), **bấm nút tròn trước phương án đúng**, giải thích, mức độ (Nhận biết… Vận dụng cao).
   - *Đúng/sai*: phần dẫn + 4 ý, chọn Đúng hoặc Sai cho từng ý.
   - *Điền đáp số*: câu hỏi, đáp số (12 · 0,75 · 3/4; nhiều đáp số cách nhau bằng `|`), sai số, đơn vị.
   - *Tự luận*: đề, gợi ý (mỗi dòng một gợi ý), lời giải mẫu, tiêu chí tự kiểm tra.
   - *Liên kết*: tiêu đề + địa chỉ trang web.
   Nút ▲ ▼ đổi thứ tự, ✕ xoá bước.
4. **Công thức:** gõ trong dấu đô la, ví dụ `$\frac{3}{4}$`, `$x^2$`, `$2^5 = 32$` — ô bên dưới hiện ngay công thức sẽ trông thế nào.
5. **Câu hỏi chốt cuối bài:** câu hỏi + các đáp án, chọn đáp án đúng.
6. **Phát hành:** tích lớp được thấy bài; chọn *Nháp* (chỉ thầy cô thấy) hoặc *Đã phát hành* (học sinh các lớp đã chọn thấy ngay).
7. **▶ Xem trước** để chạy thử như học sinh (không lưu điểm), xong bấm "Về Xưởng soạn bài". Rồi **Lưu**. Ô nào sai sẽ đỏ, có lời nhắc ngay dưới ô.

Mẹo:
- Không muốn soạn từ đầu? Ở **Kho bài gốc của trung tâm** (cuối trang Xưởng), lọc theo lớp/chương, bấm **Nhân bản để sửa** — thầy cô có bản riêng để chỉnh, bài gốc không đổi.
- Người rành kỹ thuật có thể bấm **Sửa JSON (nâng cao)**. Bước không có biểu mẫu (ví dụ "Xếp thứ tự") hiện dưới dạng khối JSON, sửa trực tiếp được.
- Cột **Đã học** trong danh sách cho biết bao nhiêu học sinh đã học xong bài. Nút *Thu về nháp* ẩn bài với học sinh. *Xoá* luôn hỏi xác nhận.

## 2. Tạo bài kiểm tra / bài ôn tập
**Bài kiểm tra → ＋ Bài kiểm tra** (tính giờ, giới hạn số lần, có điểm vào sổ điểm) hoặc **＋ Bài ôn tập** (không tính giờ, làm lại thoải mái, xem giải thích ngay sau mỗi câu, không vào sổ điểm).
1. **Thông tin đề:** tiêu đề, môn, khối, mở lúc / đóng lúc, thời gian (phút), số lần làm tối đa, lớp được giao, khi nào hiện đáp án cho học sinh
   (*ngay sau khi nộp* — khi các em đã dùng hết số lần làm; *sau khi đóng đề*; *không hiện*), xáo trộn câu, trạng thái Nháp / Đã phát hành.
2. **Thêm câu** bằng một trong ba cách:
   - **Chọn từ ngân hàng:** lọc lớp, chương, bài, mức độ, loại câu, từ khoá; bấm *Xem trước*; tích nhiều câu → *Thêm N câu đã chọn*.
   - **Tự viết câu mới:** Trắc nghiệm (4 phương án), Đúng/sai 4 ý, Trả lời ngắn (đáp số), Tự luận (kèm lời giải / hướng dẫn chấm).
   - **Sinh nhanh theo ma trận:** chọn chương, số câu Nhận biết / Thông hiểu / Vận dụng / Vận dụng cao → hệ thống lấy ngẫu nhiên, thầy cô sửa tay sau.
3. Mỗi câu có ô **Điểm**; tổng bao nhiêu cũng được — điểm luôn được quy về **thang 10** (nút *Chia đều 10 điểm*). Câu nào cũng sửa, ⧉ nhân bản, ▲▼ đổi chỗ, ✕ xoá được.
4. **▶ Xem trước** để làm thử như học sinh, rồi **Lưu đề**.

Học sinh thấy đề trong mục **Bài được giao** ở trang chủ với trạng thái *Chưa mở / Đang mở / Hết hạn / Đã làm · điểm*. Ngoài khoảng mở–đóng các em không làm được;
hết giờ bài tự nộp; rời trang giữa chừng thì bài được lưu, quay lại làm tiếp.

## 3. Chấm tự luận
Phần trắc nghiệm, đúng/sai, trả lời ngắn được chấm tự động. Phần tự luận vào hàng **Chờ chấm**:
- **Bài kiểm tra → Kết quả** (cuối trang), hoặc **Lớp của tôi** (mục chấm bài).
- Đọc bài làm, mở *Hướng dẫn chấm*, nhập điểm từng câu + nhận xét → **Lưu điểm**. Điểm của học sinh cập nhật ngay và vào **sổ điểm lớp**
  (mỗi bài kiểm tra là một cột, lấy điểm cao nhất đã chấm). Phụ huynh thấy điểm và nhận xét ở trang "Tuần này của con".

## 4. Xem kết quả
**Bài kiểm tra → Kết quả** của từng đề:
- Bảng **từng học sinh**: số lần làm, điểm lần cuối, điểm cao nhất, giờ nộp (có ghi "nộp muộn"), nút *Xem bài* (bài làm kèm đáp án).
- **Thống kê từng câu**: tỉ lệ học sinh làm đúng — câu nào tỉ lệ thấp là chỗ cần dạy lại.
- **Xuất CSV** (mở bằng Excel, đủ dấu tiếng Việt), **In đề** và **In đáp án** (khổ A4).

## 5. Sửa, nhân bản, xoá đề
- Đề **chưa có bài nộp**: sửa thoải mái. Đề **đã có bài nộp**: chỉ sửa được tiêu đề, hạn, thời gian, số lần, trạng thái (để điểm của các em không bị sai);
  muốn đổi câu hỏi hãy bấm **Nhân bản** để tạo đề mới.
- **Xoá**: luôn hỏi xác nhận. Đề đã có bài nộp thì nên bấm **Đóng đề** (giữ kết quả); nếu vẫn muốn xoá, trang hỏi thêm lần nữa rồi xoá cả bài nộp và điểm.
