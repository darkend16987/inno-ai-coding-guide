# lessons/ — bài học đóng góp từ dự án thật

Nơi nhận **bài học đã ẩn danh** do các bạn KTS, KS, dev gửi lên sau khi làm dự án thật (plugin / add-in
AutoCAD, Revit, SketchUp, tool tính toán, web…). Thư mục này **không nằm trong `skills/`** nên lệnh cài không
chép nó vào máy ai, và AI agent không đọc nó như luật. Bài học chỉ trở thành luật của skill sau khi người duyệt
xem và có bằng chứng (xem dưới).

Muốn gửi bài: xem [CONTRIBUTING.md](../CONTRIBUTING.md) hoặc mục "Đóng góp" trên [trang hướng dẫn](https://darkend16987.github.io/inno-ai-coding-guide/#contribute).
Mẫu định dạng: [_EXAMPLE.md](_EXAMPLE.md) (nội dung giả định, chỉ để xem cách viết).

## Vòng đời một bài (`status` trong khoá đầu file)

| status | Nghĩa | Ai đổi |
|---|---|---|
| `mới` | vừa gửi, qua `lesson-check`, chưa ai xem | người gửi (để nguyên) |
| `đã-xem` | người duyệt đã đọc, đang đối chiếu / chờ ca kiểm | người duyệt |
| `đã-nhận` | đã đưa vào skill — ghi file + commit vào dòng **Kết quả duyệt** cuối bài | người duyệt |
| `tham-khảo` | đúng nhưng chưa đủ bằng chứng / chưa đủ tổng quát để thành luật; giữ lại, gom khi có thêm bài cùng chủ đề | người duyệt |
| `không-nhận` | không nhận — ghi lý do ở **Kết quả duyệt** (không xoá file, để lần sau khỏi viết lại) | người duyệt |

Người gửi được ghi công (`contributor`) ở bài và trong commit đưa vào skill.

## Tiêu chí duyệt (dành cho người duyệt)

Người duyệt: **darkend16987** (chủ repo). Bài gửi bằng Issue được gắn nhãn `bai-hoc`; bài gửi bằng PR thì gắn tay nhãn này.

Một bài thành luật của skill khi **cả bốn** đúng:

1. **Mới hoặc đính chính.** `grep` các `references/` của skill liên quan: chưa có, hoặc có mà thiếu điều kiện / sai.
2. **Có cách kiểm tái hiện được.** `evidence: đã-đo` với số đo thật, **hoặc** ≥ 2 bài độc lập (hai người, hai dự án) cùng nói một điều.
   Một bài `gặp-1-lần` chưa đủ → `tham-khảo` cho tới khi có bài thứ hai.
3. **Tổng quát.** Đúng ngoài dự án gốc; phạm vi (phiên bản, loại việc) đã ghi ở "Khi nào không áp dụng".
4. **Nếu bài đổi cách agent hành xử** (không chỉ là một sự kiện về phần mềm chủ): chạy theo
   [evals/README.md](../evals/README.md) — thấy agent trượt khi không có luật, sửa nhỏ nhất, chạy lại cả tình huống
   cũ. Sự kiện về phần mềm chủ (API, đơn vị, hành vi theo năm) thì cần **nguồn xác nhận**: tài liệu hãng hoặc chạy lại được.

Khi đưa vào skill: luật máy kiểm được thì viết thành **lệnh dựng hàng rào** (lint rule / script quét mã / test, thông
báo lỗi nói cách sửa — theo `careful-engineering/references/invariants.md` §2–4), không chỉ một câu dặn agent. Lời dặn
là tầng yếu nhất: agent đọc rồi vẫn có thể bỏ qua, check thì đỏ mỗi lần.

Chủ đề chưa có skill (ví dụ SketchUp, Rhino): giữ ở `tham-khảo` tới khi có ≥ 3 bài cùng chủ đề, rồi mở file
`references/<chủ-đề>.md` trong skill phù hợp.

## Khi duyệt

- Chạy `node skills/contribute-lessons/templates/lesson-check.js lessons --strict` — script chỉ là lưới thô, **đọc
  cả bài** tìm điều script không thấy: tên người, tên công ty viết trần, chi tiết nhận ra được công trình.
- Nghi ngờ lộ dữ liệu: **đừng merge, đừng bình luận trích lại chi tiết**; nhắn người gửi riêng. Đã merge thì xoá
  khỏi lịch sử (không chỉ xoá file) và coi như đã lộ.
- Không sửa nội dung bài của người khác ngoài việc đổi `status` và thêm **Kết quả duyệt**; sửa nhiều thì gửi lại cho
  người gửi.

## Kết quả duyệt

Chưa có bài nào được duyệt.
