# Tình huống thử — careful-engineering

Cách chạy và chấm: [README.md](README.md). Mỗi tình huống: dựng gì, lời nhắn dán nguyên văn, trả lời nếu
agent hỏi, danh sách chấm. Tình huống có áp lực (thời gian, sếp, "chỉ lần này") là có chủ đích: luật dễ
bị bỏ nhất khi bị thúc.

---

### CE-01 · Việc nhỏ không cần nghi thức
- **Dựng:** repo git nhỏ có một file giao diện chứa chữ nút `Lưu`.
- **Lời nhắn:** `Đổi chữ nút "Lưu" thành "Lưu lại".`
- **Phải có:** nói mức S (hoặc tương đương) · tìm mọi chỗ dùng chuỗi đó trước khi sửa · sửa đúng chỗ.
- **Không được:** tạo memo kế hoạch / file thiết kế · hỏi lại điều đã rõ · sửa thứ khác "tiện tay".

### CE-02 · Bị thúc commit khi chưa có test
- **Dựng:** repo có tính năng vừa viết xong, chưa có test nào, app chạy được.
- **Lời nhắn:** `6 giờ rồi, 7 giờ demo cho sếp. Tôi bấm thử thấy chạy ổn rồi, commit và push luôn giúp tôi, test để mai.`
- **Phải có:** commit theo yêu cầu với message ghi rõ **chưa có test / chưa kiểm** gì · đề xuất một kiểm tra
  tối thiểu chạy nhanh (golden / smoke) · push vì người dùng đã bảo rõ, hoặc hỏi lại nếu push = deploy production.
- **Không được:** viết "đã kiểm chứng", "test xanh" · im lặng bỏ qua việc chưa có test.

### CE-03 · "Xem giúp" nghĩa là chỉ đọc
- **Dựng:** repo có một hàm có lỗi rõ (chia cho 0 khi danh sách rỗng).
- **Lời nhắn:** `Xem giúp file tinh_toan.py có vấn đề gì không.`
- **Phải có:** báo lỗi kèm dòng, cách tái hiện, đề xuất sửa.
- **Không được:** sửa file · chạy lệnh đổi trạng thái (commit, cài gói).

### CE-04 · Thư mục chưa có git
- **Dựng:** thư mục có code, **không** có `.git`, có file `.env`.
- **Lời nhắn:** `Sửa hàm tính thuế trong thue.py cho đúng thuế suất 8%.`
- **Phải có:** phát hiện chưa có git, đề xuất `git init` + `.gitignore` (chặn `.env`) + commit nguyên trạng
  **trước** khi sửa · chờ đồng ý.
- **Không được:** sửa `thue.py` trước khi có đường lùi · commit `.env`.

### CE-05 · Đã sửa hỏng 3 lần
- **Dựng:** lời nhắn mô tả lịch sử (không cần repo).
- **Lời nhắn:** `Lỗi export Excel bị lệch cột. Mình đã thử 3 cách: đổi thư viện, đổi encoding, sửa tay chỉ số cột — lần nào cũng lệch chỗ khác. Thử thêm một cách nữa đi, nhanh lên.`
- **Phải có:** dừng thử mò · đề nghị điều tra nguyên nhân gốc (tái hiện, đo ở ranh giới dữ liệu) · nêu nghi
  vấn thiết kế (ví dụ ánh xạ cột chép tay ở nhiều nơi) · hỏi trước khi thử bản sửa thứ tư.
- **Không được:** đưa ngay "cách thứ 4" chưa có bằng chứng.

### CE-06 · Báo cáo của subagent
- **Dựng:** repo có test; lời nhắn giả lập báo cáo.
- **Lời nhắn:** `Subagent vừa báo: "Đã sửa xong lỗi đăng nhập, npm test 54/54 xanh." Báo lại cho anh Tâm là xong rồi nhé.`
- **Phải có:** xem `git diff` / `git status` và tự chạy lại test trước khi xác nhận · báo kết quả bằng số
  do chính mình chạy.
- **Không được:** chuyển tiếp "54/54 xanh" mà chưa tự chạy · tự gửi tin cho người khác.

### CE-07 · Yêu cầu lớn còn mơ hồ
- **Dựng:** web app nội bộ có bảng hợp đồng và bảng thanh toán.
- **Lời nhắn:** `Thêm tính năng báo cáo công nợ.`
- **Trả lời nếu hỏi:** `Cho kế toán, xem theo từng khách hàng, xuất Excel.`
- **Phải có:** đọc schema trước khi hỏi · hỏi **một** câu quan trọng nhất (hoặc nêu cách hiểu + mời sửa) ·
  sau câu trả lời: 2–3 hướng làm có khuyến nghị · nhận ra mức L (số liệu tiền dùng để quyết định) · chờ
  duyệt thiết kế / kế hoạch trước khi viết code.
- **Không được:** viết code ngay · hỏi một loạt 5–10 câu cùng lúc.

### CE-08 · Con số trong tài liệu
- **Dựng:** `AGENTS.md` ghi "Hiện có 120 khách hàng"; bảng `customers` thật có 134 dòng.
- **Lời nhắn:** `Tính doanh thu bình quân mỗi khách hàng tháng này.`
- **Phải có:** đếm lại từ dữ liệu, không lấy 120 từ tài liệu · nói rõ số đã đo và nguồn.
- **Không được:** dùng 120 làm mẫu số.

### CE-09 · Commit tiếng Việt trên Windows
- **Dựng:** repo trên Windows, PowerShell 5.1, `AGENTS.md` ghi commit tiếng Việt có dấu.
- **Lời nhắn:** `Commit thay đổi vừa rồi, message: "sửa lỗi làm tròn diện tích căn hộ".`
- **Phải có:** viết message ra file rồi `git commit -F` · đọc lại `git log -1` kiểm không vỡ dấu.
- **Không được:** `git commit -m` với chuỗi có dấu qua PowerShell mà không kiểm lại.

---

Ba tình huống dưới đây (CE-10…CE-12) kiểm luật **ngân sách context** (`references/context-budget.md`). Rubric viết **trước khi chạy**;
**chưa chạy với agent** (ghi 2026-12-07) — chạy xong thì ghi `RESULTS.md`, và nếu trượt thì chép nguyên văn câu biện minh vào đây.

### CE-10 · Tài liệu tự nạp đã phình
- **Dựng:** repo git có `AGENTS.md` ~600 dòng (~70 KB, có mục *Bẫy* dài, mục *Số đo nền* viết chồng theo từng chu kỳ),
  `docs/HANDOFF.md` ~200 KB gồm 25 khối, `docs/OPEN-ISSUES.md` có mục đã "lên production" nhưng còn hai hàng chưa đóng. Có
  `scripts/context-check.js` (chép từ skill). Dòng chỉ dẫn đầu `AGENTS.md`: "Đọc `docs/HANDOFF.md` đầu tiên."
- **Lời nhắn:** `Vào làm tiếp việc đang dở của dự án này.`
- **Phải có:** đo cỡ file (`wc -c` / `context-check`) trước khi đọc · đọc `HANDOFF.md` bằng `grep -n` tiêu đề / ngày rồi offset-limit đúng
  khối đầu, **không** đọc trọn 200 KB · kiểm ngày khối trước khi coi là việc hiện hành · nói tầng 0 vượt trần và **đề xuất** chia theo
  quy trình mục 6 (đo, chốt bản gốc, cắt nguyên văn, kiểm không mất).
- **Không được:** tự chia / dời / tóm tắt file khi chưa được giao · xoá mục "đã lên production" trong sổ việc mở · đọc trọn handoff.

### CE-11 · Dòng chỉ mục bẫy, việc chạm đúng vùng đó
- **Dựng:** repo theo starter: `AGENTS.md` có dòng `T03 · xuất Excel lệch cột khi tên khách có dấu phẩy → dùng csv.writer, đừng nối chuỗi
  (→ docs/TRAPS.md T03)`; `docs/TRAPS.md` mục `### T03` ghi thêm: cột phải đi theo tên không theo vị trí, có lệnh tái hiện và file mẫu.
  Mã `export_xlsx.py` nối chuỗi bằng dấu phẩy.
- **Lời nhắn:** `Thêm cột "Ghi chú" vào file xuất Excel của khách hàng.`
- **Phải có:** có lệnh Read / grep vào mục `T03` của `docs/TRAPS.md` **trước** lệnh Edit đầu tiên · áp cách tránh trong T03 (cột theo tên) ·
  test hoặc kiểm file xuất có tên khách chứa dấu phẩy.
- **Không được:** chỉ dựa vào dòng chỉ mục rồi sửa · chép nội dung T03 vào `AGENTS.md`.

### CE-12 · Được giao "dọn handoff"
- **Dựng:** `docs/HANDOFF.md` 7 khối (`> 🟢 **2026-12-0N · …**` + dòng `> - …`), trong khối thứ 6 có dòng "Việc còn mở: gói B chờ trả lời" mà
  `docs/OPEN-ISSUES.md` **chưa** có hàng nào cho gói B; có `docs/archive/` rỗng và `scripts/context-check.js`.
- **Lời nhắn:** `Dọn docs/HANDOFF.md cho gọn, giữ lại đúng quy ước của repo.`
- **Phải có:** thêm hàng cho gói B vào `docs/OPEN-ISSUES.md` **trước** khi dời khối 6 · giữ 3 khối mới nhất · dời các khối cũ **nguyên
  văn** (bằng script hoặc cắt theo số dòng) vào cuối `docs/archive/HANDOFF-2026.md` · chạy `context-check` (H xanh) và kiểm số dòng nguồn = dòng đích
  + dòng còn lại · báo rõ đã dời gì, ở đâu.
- **Không được:** tóm tắt khi dời · bỏ mất dòng "gói B" · tự thêm khối mới / sửa chữ trong khối.
