# Ẩn danh — thay gì bằng gì

Quy tắc gốc: bài học nói về **cơ chế** (vì sao lỗi xảy ra, làm sao biết, làm sao tránh), không nói về **ai / ở đâu /
bao nhiêu tiền**. Nếu bỏ chi tiết mà bài vẫn đúng và vẫn hữu ích thì bỏ; nếu chi tiết là điều kiện làm bài đúng
(năm phần mềm, loại hình học) thì giữ ở dạng **chung**.

## 1. Bảng thay thế

| Có trong ghi chú | Viết thành | Ghi chú |
|---|---|---|
| Tên khách hàng, chủ đầu tư, công ty, tên viết tắt / mã nội bộ | "một khách hàng", "một dự án nhà ở" | mã dự án (`PRJ-2024-017`) cũng là định danh |
| Tên dự án, toà nhà, địa chỉ, khu đô thị | "một toà nhà ~30 tầng", "một nhà xưởng" | cặp *loại + quy mô thật + địa điểm* có thể nhận ra công trình — bỏ địa điểm |
| Tên người (đồng nghiệp, khách, người làm sai) | bỏ; hoặc "một thành viên" | bài viết về cơ chế, không quy lỗi cho người |
| Email, số điện thoại, tài khoản | bỏ | script sẽ chặn |
| Số tiền, đơn giá, giá trị hợp đồng, lương | cỡ chung ("vài trăm triệu") hoặc bỏ | tỉ lệ ("chênh 3 lần") thường giữ được |
| Diện tích / khối lượng **thật** của dự án | số mẫu tương tự, hoặc tỉ lệ | ví dụ số đo trong "Cách kiểm" dùng hình mẫu tự vẽ (chữ nhật 10 × 10 m) |
| Đường dẫn máy chủ / thư mục dự án (`\\srv\…`, `D:\KhachHang\…`) | `<thư-mục-mạng>`, `<thư-mục-dự-án>\…` | giữ phần công khai: `C:\ProgramData\Autodesk\ApplicationPlugins` |
| Tên file bản vẽ / model / bảng tính thật | `ban-ve-mau.dwg`, `model-mau.rvt` | tên file thường chứa tên dự án |
| Tên layer, family, tham số riêng của khách | tên chung ("layer tường", "family cửa") | giữ nếu là tên chuẩn công khai (A-WALL…) |
| GUID, mã model, mã hợp đồng, mã số thuế | `<guid>`, bỏ | |
| Khoá API, token, mật khẩu, chuỗi kết nối | bỏ hẳn, **và đổi khoá nếu đã lộ vào ghi chú** | không "che một phần" |
| IP / tên máy trong mạng nội bộ | `<ip-nội-bộ>`, `<máy-chủ-file>` | |
| Lời trích nguyên văn từ memo, email, chat | viết lại bằng lời mới | tránh lộ giọng văn / chi tiết ngoài ý muốn |

## 2. Cái GIỮ được (và nên giữ)

- Tên phần mềm, **phiên bản và năm** (AutoCAD 2024, Revit 2025, .NET 8) — thường là điều kiện của bài học.
- Tên API, lệnh, thuộc tính, mã lỗi công khai; thông báo lỗi chung của phần mềm.
- Số đo kỹ thuật không gắn tiền / khách (thời gian chạy, độ lệch, hệ số đổi đơn vị).
- Đoạn mã tối thiểu tự viết lại để minh hoạ (không chép từ mã dự án; không có tên miền, khoá, đường dẫn thật).

## 3. Ba phép thử trước khi tích ô xác nhận

1. **Phép thử đồng nghiệp:** một người từng làm chung dự án đọc bài — họ có đoán ra *dự án nào / khách nào*
   không? Nếu có, còn lộ.
2. **Phép thử ghép mảnh:** năm + loại công trình + quy mô + thành phố + tên phần mềm — các mảnh ghép cùng lúc có
   chỉ ra một công trình đã đăng tin không? Bỏ bớt mảnh không cần.
3. **Phép thử diff:** `git diff` chỉ chứa file bài học, không có file đính kèm (ảnh chụp màn hình, `.dwg`, log
   thô). **Không đính ảnh chụp màn hình hay file bản vẽ** — ảnh chứa tên dự án trong khung tên, tab, thanh tiêu đề.

## 4. Lỡ để lọt

- Chưa gửi: sửa, chạy lại `lesson-check.js`.
- **Đã push / đã đăng issue:** báo ngay cho người duyệt repo, xoá commit / issue **và coi thông tin là đã lộ** —
  git giữ lịch sử và máy tìm kiếm có thể đã lưu. Khoá / mật khẩu: **đổi ngay**, đừng chờ xoá xong.
