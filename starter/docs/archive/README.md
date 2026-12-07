# Lưu trữ — nguyên văn, chỉ tra theo mã

Nơi dời **nguyên văn** những gì không còn cần nạp mỗi phiên: khối handoff cũ, việc đã đóng, số liệu của chu kỳ cũ. Không ai đọc cả
thư mục này đầu phiên; chỉ mở khi file khác (hoặc một mã như `T07`, `BI-3`) trỏ tới. Git là lưu trữ cuối.

| File | Chứa |
|---|---|
| `HANDOFF-YYYY.md` | khối handoff cũ của năm đó, khối mới dời sang ở **cuối** file |
| `OPEN-ISSUES-DONE.md` | các **hàng** việc đã đóng hết (ngày + commit / bằng chứng) |

Cách dời (không tóm tắt, không sửa chữ):
1. Handoff quá 3 khối hoặc 20 KB ⇒ cắt khối cũ nhất theo số dòng, dán vào cuối `HANDOFF-YYYY.md`. Việc còn mở trong khối đó phải đã nằm ở
   `docs/OPEN-ISSUES.md` trước khi dời.
2. Việc đã đóng ⇒ dời theo **hàng** (mỗi hàng một mã), không theo mục; nơi khác còn trích mã thì để lại một dòng stub giữ mã. Mục còn một
   hàng mở thì không dời.
3. Sau khi dời: chạy `node scripts/context-check.js`, và kiểm không mất dòng nào (đếm dòng nguồn = dòng đích + dòng còn lại).
