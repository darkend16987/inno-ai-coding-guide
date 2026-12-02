# Đóng góp bài học từ dự án thật

Bộ skill này tốt lên nhờ **lỗi thật đã gặp khi làm dự án thật**. Nếu bạn đã build tool (plugin / add-in AutoCAD,
Revit, SketchUp, tool tính toán, web…) và có note, memo, handoff trên máy — trong đó gần như chắc chắn có vài điều
người khác sẽ mất vài giờ mới tự tìm ra. Hãy biến chúng thành **bài học ẩn danh** và gửi lên đây.

Hướng dẫn từng bước có kèm prompt sao chép: mục **Đóng góp** trên
[trang hướng dẫn](https://darkend16987.github.io/inno-ai-coding-guide/#contribute).

## Thứ tự ưu tiên: an toàn dữ liệu trước

Repo này **công khai**. Ghi chú dự án chứa dữ liệu của khách hàng và công ty. Vì vậy:

- Ghi chú gốc **không rời khỏi máy bạn**. Chỉ **bài học đã viết lại** mới được gửi.
- Không có tên khách hàng / chủ đầu tư / dự án / người; không có số tiền; không có đường dẫn máy chủ, tên file bản
  vẽ thật, khoá, mật khẩu; **không đính ảnh chụp màn hình hay file bản vẽ** (khung tên và thanh tiêu đề lộ tên dự án).
- Bạn cần có quyền chia sẻ nội dung này công khai. Chưa chắc ⇒ hỏi người có thẩm quyền ở công ty / cơ quan của bạn
  **trước**; chưa được đồng ý thì đừng gửi.
- Gửi bài tức là bạn xác nhận điều trên và đồng ý để bài được dùng, sửa, ghi công trong bộ skill.

## Cách làm — để AI của bạn làm phần nặng

1. Cài bộ skill mới nhất (có `contribute-lessons`): `irm https://darkend16987.github.io/inno-ai-coding-guide/install.ps1 | iex`
2. Mở Claude Code **trong thư mục dự án có ghi chú**, dán prompt "Đóng góp bài học" từ trang hướng dẫn. Skill sẽ:
   hỏi phạm vi được đọc → đọc ghi chú **chỉ trên máy bạn** → đưa bảng ứng viên → bạn chọn → viết bài ẩn danh →
   chạy `lesson-check.js` → bạn đọc từng bài rồi mới gửi.
3. Chọn một trong hai đường gửi:
   - **Issue** (chỉ cần trình duyệt, dễ nhất): dán bài vào [form "Bài học từ dự án thật"](https://github.com/darkend16987/inno-ai-coding-guide/issues/new?template=bai-hoc.yml).
   - **Pull request** (quen GitHub Desktop): fork repo → nhánh `lesson/<tên-ngắn>` → thêm đúng **một file**
     `lessons/YYYY-MM-<tên-không-dấu>.md` → Create Pull Request. CI sẽ tự chạy bộ kiểm dữ liệu nhạy cảm.

Một bài = một bài học, vừa một trang. Mẫu: [`lessons/_EXAMPLE.md`](lessons/_EXAMPLE.md) (nội dung giả định, chỉ để xem
cách viết). Không có ghi chú sẵn cũng được: tự viết theo [`templates/lesson.md`](skills/contribute-lessons/templates/lesson.md).

## Bài học tốt trông thế nào

- **Cơ chế, không phải người.** "Vì sao lỗi xảy ra, làm sao biết, làm sao tránh" — không "ai làm sai".
- **Có bằng chứng.** Số trước / sau, đáp án tay, log; hoặc nói thẳng "gặp một lần, chưa kiểm sâu".
- **Đúng cho người khác.** Nêu rõ phiên bản (AutoCAD 2024, Revit 2025…) và khi nào luật **không** đúng.
- **Mới hoặc đính chính.** Điều skill đang dặn mà thực tế sai / thiếu điều kiện là loại quý nhất.

## Sau khi gửi

Bài vào `lessons/` với `status: mới` (Issue được gắn nhãn `bai-hoc`). Người duyệt — chủ repo, darkend16987 — đọc, đối chiếu với skill, và chỉ đưa vào skill khi có cách kiểm
tái hiện được hoặc ≥ 2 nguồn độc lập — bạn **được ghi công**. Chưa đủ thì giữ ở `tham-khảo`; không nhận thì có lý do.
Chi tiết tiêu chí và vòng đời: [`lessons/README.md`](lessons/README.md). Bạn có thể được hỏi thêm; hãy trả lời
trong issue / PR bằng cách nói chung, không dán lại chi tiết dự án.

## Lỡ để lọt thông tin nhạy cảm?

Báo ngay cho người duyệt (darkend16987, chủ repo; nhắn riêng, đừng nhắc lại chi tiết công khai), xoá issue / PR / commit, **đổi ngay
mọi khoá / mật khẩu** nếu có — và coi thông tin đó là đã lộ: lịch sử git và máy tìm kiếm có thể đã lưu bản sao.

## Muốn sửa skill, tài liệu hay trang web?

Sửa `skills/*` trực tiếp: mở issue trước. Đổi luật của skill phải có số đo (xem [`evals/README.md`](evals/README.md)).
Bài học ở `lessons/` là đường nhanh nhất để đề xuất đổi luật có bằng chứng.
