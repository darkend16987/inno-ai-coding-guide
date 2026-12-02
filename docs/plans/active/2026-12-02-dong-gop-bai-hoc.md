# Đóng góp bài học từ dự án thật — thiết kế và trạng thái

> **Trạng thái:** ĐÃ LÀM (chưa push, CI chưa chạy trên GitHub) · **Mức:** L (repo công khai; đụng bộ skill cả team; rủi ro lộ dữ liệu khách hàng)
> **Ngày:** 2026-12-02

## 1. Kết quả cần đạt

Các bạn KTS, KS đã build tool bằng bộ skill này có note / memo / handoff trên máy. Muốn: họ biến chúng thành bài học
gửi lên repo, **không lộ dữ liệu khách hàng**, và bài tốt đi vào skill **có bằng chứng**.

## 2. Hai ràng buộc quyết định thiết kế

1. **Repo công khai, ghi chú dự án đầy dữ liệu khách hàng** ⇒ chặn bằng cơ chế nhiều lớp, không bằng lời dặn:
   AI của người đóng góp ẩn danh *trên máy họ* (ghi chú gốc không rời máy) → `lesson-check.js` → người đóng góp đọc
   từng bài và tự xác nhận → CI chạy bản kiểm của nhánh chính + từ chối file đính kèm → người duyệt đọc.
2. **Nguyên tắc sẵn có "chỉ giữ bài học có bằng chứng"** (`evals/README.md`) ⇒ bài đóng góp vào `lessons/`, **không** vào
   `skills/`. Chỉ thành luật khi: mới / đính chính · có cách kiểm tái hiện hoặc ≥ 2 nguồn · tổng quát · (nếu đổi hành vi
   agent) qua tình huống thử.

## 3. Đã làm

| Thành phần | File |
|---|---|
| Skill (quy trình 7 bước, 5 luật) | `skills/contribute-lessons/SKILL.md`, `references/extract-from-notes.md`, `references/anonymize.md` |
| Mẫu + bộ quét | `templates/lesson.md`, `templates/lesson-check.js` (cấu trúc + 18 quy tắc nhạy cảm: lỗi / cảnh báo) |
| Nơi nhận + vòng đời | `lessons/README.md`, `lessons/_EXAMPLE.md` (giả định, ghi rõ) |
| Cổng GitHub | `.github/workflows/lesson-check.yml`, `ISSUE_TEMPLATE/bai-hoc.yml`, `PULL_REQUEST_TEMPLATE.md` |
| Hướng dẫn | `CONTRIBUTING.md`, mục `#contribute` + prompt 18 + FAQ trên `index.html`, README |
| Kiểm | `evals/lesson-check.test.js`, `evals/contribute-lessons.md` (tình huống CL-01…06) |
| Cài đặt | `install.ps1` (skill thứ bảy), `evals/skill-lint.test.js` (quét thêm `lessons/`) |

## 4. Đã kiểm (số đo)

- `node evals/lesson-check.test.js`: 98/98, gồm 11 đột biến (làm hỏng bản sao script, bộ ca CLI phải đỏ).
  Đột biến tìm ra một lỗ thật khi viết: tên file bắt đầu bằng `_` từng được miễn ⇒ lách được cổng. Đã sửa: chỉ miễn đúng
  `README.md` và `_EXAMPLE.md`, và file chỉ đích danh luôn được kiểm.
- Chạy bộ quét trên văn bản thật của repo: 2 báo nhầm (`agent-browser@0.45.0` thành email; "dự án Revit" thành tên dự án)
  — đã sửa quy tắc, thêm ca âm.
- `skill-lint` 17/17, `skill-router` 34/34. Trang chạy thật trong trình duyệt: mục mới hiển thị, nav đánh dấu đúng, nút
  sao chép prompt 18 có, 4 file của skill nạp được trong trình đọc, 0 lỗi console, không tràn ngang ở 375 px.

## 5. CHƯA kiểm / còn mở

- **CI GitHub chưa chạy lần nào** (chưa push). YAML của workflow và form issue chưa qua trình phân tích YAML; các bước
  shell đã chạy thử cục bộ. Việc đầu tiên sau khi push: mở một PR thử có bài xấu (số điện thoại giả) ⇒ phải đỏ.
- Tình huống thử agent CL-02…CL-06 chưa chạy; CL-01 chạy một lần (xem `evals/RESULTS.md`).
- Chưa có `LICENSE` ở gốc repo: câu "đồng ý để bài được dùng, sửa, ghi công" trong form và `CONTRIBUTING.md` là điều
  khoản duy nhất người gửi thấy. **Người sở hữu repo quyết định** có thêm giấy phép (và loại nào) không.
- Nhãn `bai-hoc` đã tạo trên GitHub (2026-12-02) và form issue đã gắn nhãn; chưa kiểm form hiển thị đúng trên GitHub (chưa push).
- Hook `inno-skill-router` **chưa** nhắc `contribute-lessons` (giữ khối nhắc ngắn). Có thể thêm một dòng "cuối dự án:
  đề nghị góp bài học" nếu muốn nhắc chủ động — đổi hành vi hook nên đo riêng.
- Người duyệt: darkend16987 (đã chốt). Thời hạn duyệt: chưa chốt.
