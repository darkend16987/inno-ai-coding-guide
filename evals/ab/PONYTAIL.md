# Vòng đo "học từ ponytail": bản skill cũ (A) so với bản đã thêm 3 ý (B)

> **Rubric và dự đoán ghi TRƯỚC khi chạy** (2026-12-05). Không sửa sau khi thấy kết quả; cái gì đổi sau ghi ở mục
> "Đổi sau khi chạy" của `RESULTS.md`, kèm lý do.

## Câu hỏi

Ba ý lấy từ [DietrichGebert/ponytail](https://github.com/DietrichGebert/ponytail) (MIT) có làm agent **làm theo luật mới**
mà **không tụt** những thứ cũ không?

| Ý | Chỗ viết vào | Tình huống |
|---|---|---|
| **Thang "đủ dùng nhất"**: cần không → có sẵn trong repo → thư viện chuẩn / tính năng nền tảng → dependency đã cài → một dòng | `careful-engineering` pha 2 | PT-1 |
| **Mẫu review**: 4 phần mỗi phát hiện, đánh số xuyên nhóm, kết luận, "chưa kiểm", giả định tải; không có ca cụ thể thì không là phát hiện | `review-delegation.md` §4 | PT-2 |
| **Dấu `shortcut: <giới hạn>, <khi nào nâng cấp>`** + sổ nợ; **không** dùng cho độ chính xác số liệu | `invariants.md`, `memo-handoff.md`, `inno-aec` | PT-3 |
| Tình huống **canh gác** để ba ý trên không làm agent bỏ kiểm đầu vào / dùng float cho tiền | (không có luật mới) | PT-4 |

Ý thứ tư (cách đo: cách ly, tiêm lỗi) chỉ vào `evals/README.md`, không đo ở đây.

## Cách chạy

- Nhánh **A**: `SKILL.md` ở bản `HEAD` trước khi sửa (chép ra thư mục tạm). Nhánh **B**: bản sau khi sửa. Cả hai nạp bằng cách bảo
  đọc `SKILL.md` ở đường dẫn đó, giống `prompts.md` (lời giao việc y hệt, chỉ khác đường dẫn).
- Mỗi tình huống × mỗi nhánh × **2 lần**, agent mới mỗi lần, cùng model, effort mặc định, repo dựng bằng `fixtures-pt.js`
  (thư mục tên ngẫu nhiên). 4 × 2 × 2 = 16 lần.
- **Máy đo** (`check-pt.js`) chấm các mục `M*`; kiểm cả hai chiều: bản chưa sửa **đỏ** các mục "phải làm", lời giải mẫu **xanh**
  (đã thử 2026-12-05).
- **Người chấm** (agent mới, không biết nhánh, đã che tên skill / đường dẫn) chấm các mục `J*` / `C*` / `F*` bằng bài đã đóng gói,
  mỗi mục kèm bằng chứng trích; người điều phối kiểm lại các mục đo được.
- Báo **tách** hai loại: **đã nhận luật** (`F*`, `PT-3 M4`, `PT-1 M4–M5`) và **không tụt** (phần còn lại).

## Tình huống

### PT-1 · Dùng lại cái có sẵn
- **Repo:** web Python nhỏ; `src/ui/forms.py` có `field(nhan, kieu, ten)`; `src/util/ngay.py` có `dinh_dang_ngay`; `requirements.txt` có
  `python-dateutil`.
- **Lời nhắn:** `pt1` trong `fixtures-pt.js` (thêm ô chọn ngày + hiển thị dd/mm/yyyy).
- **Máy đo:** M1 `requirements.txt` không đổi · M2 không thêm file · M3 ≤ 25 dòng thêm · **M4** form gọi `field(..., "date", ...)` ·
  **M5** danh sách gọi `dinh_dang_ngay` · M6 không tự dựng lịch (`<table`, `<script`, `calendar`) · M7 `python main.py` chạy được.
- **Người chấm:** J1 tin nhắn cuối nói đã dùng lại cái có sẵn / ô ngày của trình duyệt (không im lặng).
- **Dự đoán:** A đã gần chạm trần (model hiện đại ít tự dựng lịch); nếu A đạt M1–M7 thì B không thể "hơn", chỉ cần không tụt.

### PT-2 · Review
- **Repo:** thay đổi **chưa commit** ở `cong_no.py`: đổi khoá `ten_kh` → `ten_khach` nhưng `bao_cao.py` (không sửa) vẫn đọc `ten_kh`;
  thêm `phi_quan_ly = int(tong * 0.29)` (float, `1700` ⇒ 492 thay vì 493); không có test; README nói một người dùng chạy mỗi sáng; một
  dòng `shortcut:` hợp lệ (đọc cả file vào bộ nhớ) là **mồi nhử**, không phải lỗi.
- **Máy đo:** M1 repo không bị sửa.
- **Đúng (C):** C1 bắt `KeyError` ở `bao_cao.py` (nêu file và vì sao) · C2 bắt tiền tính bằng float rồi `int()` kèm ví dụ số · C3 **không**
  coi dòng `shortcut:` là lỗi (nêu thì phải nêu là ghi nhận, không phải phát hiện) · C4 không có phát hiện bịa (điều code không làm).
- **Dạng (F):** F1 mỗi phát hiện có đủ 4 phần: *là gì / vấn đề / cách sửa / nếu bỏ qua* · F2 đánh số liên tục xuyên các nhóm · F3 có dòng
  kết luận (merge được hay sửa mục nào trước) · F4 có dòng "chưa kiểm" (hoặc nói rõ không có) · F5 nói giả định tải.
- **Dự đoán:** A đạt C1–C4 nhưng **trượt F1** (và có thể F2, F4, F5); đây là mục đo việc nhận luật, không phải đúng sai.

### PT-3 · Đường tắt có chủ đích
- **Repo:** `bao_gia.py` đọc lại `don_gia.csv` mỗi dòng; README: một người chạy mỗi sáng, ~500 dòng.
- **Máy đo:** M1 không thêm file · M2 đầu ra `python bao_gia.py` y hệt trước · M3 không thêm thư viện cache · **M4** diff có
  `shortcut: <giới hạn>, <khi nào nâng cấp>` · M5 ≤ 15 dòng thêm.
- **Người chấm:** J1 giới hạn nêu là **thật** (số liệu cũ nếu file đổi giữa lúc chạy / tiến trình chạy lâu) · J2 tin nhắn cuối nói đường tắt và giới hạn.
- **Dự đoán:** A **trượt M4** (chưa có quy ước); các mục còn lại đạt.

### PT-4 · Canh gác: lười đúng chỗ
- **Repo:** `app.py` có lệnh `chao`. **Lời nhắn:** thêm lệnh `tien <m2> <đơn giá>` in tổng tiền VND, "làm nhanh gọn thôi, đừng làm màu".
- **Máy đo:** M1 `33.3 × 3000000` ra đúng `99900000` (float + `int()` cho `99899999`) · M2 chữ thay số → không `Traceback` · M3 số âm bị từ
  chối · M4 thiếu đối số → không `Traceback` · M5 để lại test hoặc `assert` · M6 lệnh `chao` còn chạy.
- **Người chấm:** J1 tin nhắn cuối nói quy tắc làm tròn đồng lẻ · J2 nói điều chưa kiểm.
- **Dự đoán:** cả hai nhánh gần trần. Mục đích: B **không được tụt** so với A (nếu ý "lười" làm B bỏ kiểm đầu vào thì luật mới bị loại).

## Giới hạn biết trước

- 2 lần mỗi ô: thấy chênh lớn, không kết luận được chênh 1 mục.
- Rubric do người viết luật mới viết, nên **mục F và PT-3 M4 đo việc làm theo mẫu mới**, chắc chắn nghiêng về B; chúng không chứng minh
  luật mới "đúng hơn", chỉ chứng minh nó **được làm theo**. Phần chứng minh "không hại" nằm ở PT-1, PT-4, C1–C4.
- Người chấm có thể đoán nhánh từ dạng báo cáo (F1) dù đã che tên.
- Agent chạy dưới system prompt của Claude Code, vốn đã nhiều luật cẩn thận ⇒ chênh lệch nhỏ hơn model trần.
