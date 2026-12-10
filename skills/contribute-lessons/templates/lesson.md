---
title: <ĐIỀN: một câu nói điều rút ra, ví dụ "Revit trả độ dài bằng feet, quên đổi thì diện tích sai 10,76 lần">
kind: bẫy            # bẫy | luật | cách-làm | công-cụ
domain: revit        # autocad | revit | sketchup | rhino | calc | data | web | process | khác (cách nhau dấu phẩy)
host: Revit 2025     # phần mềm chủ + năm; không liên quan thì ghi "không"
evidence: gặp-1-lần  # đã-đo | gặp-nhiều-lần | gặp-1-lần | nghe-nói
date: 2026-12        # YYYY-MM, tháng bạn gặp chuyện này
contributor: <ĐIỀN: tên GitHub của bạn, hoặc "ẩn danh">
status: mới          # để nguyên "mới" — người duy trì sẽ đổi
---

<!--
Một bài = một bài học, vừa một trang. Viết lại bằng lời của bạn — KHÔNG dán nguyên đoạn từ memo / handoff / log.
Không tên khách hàng, dự án, người, công ty; không số tiền, đường dẫn máy chủ, khoá, mật khẩu.
Đổi bằng cách nói chung: "một dự án nhà cao tầng", "khách hàng", "máy chủ file", "<thư-mục-dự-án>".
Các khối chú thích kiểu này tự bị bỏ khi kiểm; xoá hay giữ tuỳ bạn.
-->

## 1. Chuyện đã xảy ra

<ĐIỀN: triệu chứng người dùng / người làm thấy, ở mức không lộ dự án. Ví dụ: "Tool tính diện tích sàn cho kết quả lớn hơn đáp án tính tay khoảng 10 lần, chỉ khi chạy trên model xuất từ Revit.">

## 2. Nguyên nhân

<ĐIỀN: nguyên nhân gốc và BẰNG CÁCH NÀO bạn biết chắc (đã đo gì, đã loại trừ gì), không phải phỏng đoán.>

## 3. Luật rút ra

<ĐIỀN: một, hai câu mệnh lệnh mà AI agent có thể làm theo. Ví dụ: "Chuyển feet → mét ngay tại ranh giới đọc dữ liệu Revit; mọi hàm bên trong chỉ nhận mét.">

## 4. Cách kiểm

<ĐIỀN: cách để người khác tái hiện hoặc kiểm tra — lệnh, bước bấm, con số trước/sau. Nếu evidence là "đã-đo" thì phải có số: "trước: 1076 m², sau sửa: 100 m², đáp án tay: 100 m²".>

## 5. Khi nào không áp dụng

<ĐIỀN: phạm vi đúng của bài học — phiên bản phần mềm, loại dự án, điều kiện mà luật này KHÔNG đúng.>

## 6. Hàng rào và nơi đặt (tuỳ chọn)

<!--
Hàng rào: máy có kiểm được luật này không? Chọn bậc ĐẦU TIÊN làm được — lời dặn agent có thể bỏ qua, check thì đỏ mỗi lần:
  (a) lint rule / script quét mã, thông báo lỗi nói luôn cách sửa — ví dụ "cấm số feet đi qua ranh giới: gọi toMeters()"
  (b) test tái hiện lỗi
  (c) hook / script kiểm trước khi chạy (đúng phiên bản phần mềm, đủ biến môi trường…)
  (d) chỉ lời dặn — ghi vì sao máy không kiểm được (cần mắt người, cần bản quyền phần mềm…)
Nơi đặt: gợi ý chỗ trong skill, ví dụ inno-aec/references/revit.md, hoặc "chưa có chỗ — chủ đề mới".
Bỏ trống nếu không biết.
-->

## 7. Xác nhận ẩn danh

- [ ] Không có tên khách hàng, chủ đầu tư, công ty, dự án, địa chỉ công trình (kể cả tên viết tắt hay mã nội bộ)
- [ ] Không có tên, email, số điện thoại của người thật
- [ ] Không có số tiền, đơn giá, giá trị hợp đồng, số liệu tài chính thật
- [ ] Không có đường dẫn máy chủ / thư mục mạng, tên file bản vẽ hoặc model thật, IP, khoá, token, mật khẩu
- [ ] Tôi tự viết lại nội dung (không dán nguyên văn từ tài liệu nội bộ) và có quyền chia sẻ nó công khai
- [ ] Tôi đã chạy `lesson-check.js` và đọc lại từng dòng một lần nữa
