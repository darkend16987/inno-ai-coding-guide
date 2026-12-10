---
title: Đổi feet sang mét ở ranh giới đọc dữ liệu Revit, không để rải khắp mã
kind: bẫy
domain: revit, calc
host: Revit 2025
evidence: đã-đo
date: 2026-12
contributor: ẩn danh
status: mới
---

> **VÍ DỤ MINH HOẠ ĐỊNH DẠNG — tình huống và số liệu là giả định, không phải sự cố thật.** Đừng sao chép nội dung;
> chỉ xem cách chia mục và độ dài. File bắt đầu bằng `_` nên không bị đếm là bài học.

## 1. Chuyện đã xảy ra

Một tool tính diện tích sàn cho kết quả lớn hơn đáp án tính tay khoảng mười lần, chỉ khi chạy trên model xuất từ
Revit. Cùng công thức, cùng tool, chạy trên bản vẽ AutoCAD thì đúng.

## 2. Nguyên nhân

Revit API trả độ dài bằng feet (đơn vị nội bộ), không phải đơn vị hiển thị của dự án. Một hàm đọc cạnh sàn đã đổi
sang mét, hàm khác thì không — công thức diện tích nhận lẫn hai loại. Biết chắc vì in giá trị thô trước và sau khi đổi:
tỉ số giữa hai kết quả đúng bằng 10,764 (= 3,2808²).

## 3. Luật rút ra

Đổi feet → mét **một lần**, ngay tại hàm đọc dữ liệu từ Revit; mọi hàm bên trong chỉ nhận và trả mét, và tên tham số
mang đơn vị (`lengthM`).

## 4. Cách kiểm

Sàn mẫu hình chữ nhật 10 m × 10 m tự dựng. Trước khi sửa: tool báo 1076,4 m². Sau khi sửa: 100,0 m². Đáp án tính tay:
100 m². Thêm test: nạp sàn mẫu, đòi kết quả 100,0 ± 0,01.

## 5. Khi nào không áp dụng

Chỉ với giá trị đọc trực tiếp từ API (độ dài, diện tích, thể tích dạng nội bộ). Dữ liệu đã xuất ra file có khai báo đơn
vị (IFC, bảng xuất) thì đọc theo khai báo đó, không đổi thêm.

## 6. Hàng rào và nơi đặt (tuỳ chọn)

Hàng rào (a): script quét mã — ngoài file đọc dữ liệu Revit, không file nào được gọi thẳng API trả độ dài / diện tích;
vi phạm thì báo "đọc qua hàm đọc dữ liệu Revit (đã đổi sang mét), không gọi API trực tiếp". Test ở mục 4 giữ làm lớp (b).

Nơi đặt: `inno-aec/references/revit.md` — mục đơn vị; kèm gợi ý "đo tỉ số 10,764 để nhận ra lỗi này".

## 7. Xác nhận ẩn danh

- [x] Không có tên khách hàng, chủ đầu tư, công ty, dự án, địa chỉ công trình (kể cả tên viết tắt hay mã nội bộ)
- [x] Không có tên, email, số điện thoại của người thật
- [x] Không có số tiền, đơn giá, giá trị hợp đồng, số liệu tài chính thật
- [x] Không có đường dẫn máy chủ / thư mục mạng, tên file bản vẽ hoặc model thật, IP, khoá, token, mật khẩu
- [x] Tôi tự viết lại nội dung (không dán nguyên văn từ tài liệu nội bộ) và có quyền chia sẻ nó công khai
- [x] Tôi đã chạy `lesson-check.js` và đọc lại từng dòng một lần nữa
