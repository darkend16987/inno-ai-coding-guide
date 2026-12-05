# Học từ ponytail → bổ sung cho bộ skill — kế hoạch

> **Trạng thái:** XONG phần viết, đo và chạy lại (đã commit; còn vài việc nhỏ ở §5) — xem §5 · **Mức:** L (đổi luật skill cả team cài ⇒ đo A/B trước/sau theo `evals/README.md`)
> **Ngày:** 2026-12-05 · **Duyệt:** chủ dự án đã nói "Làm, kèm đo A/B" sau bản khảo sát trong phiên.

## 1. Kết quả cần đạt (đo được)

- Ba ý của [DietrichGebert/ponytail](https://github.com/DietrichGebert/ponytail) @ `ebd8654` (MIT) được **viết lại bằng lời mình**
  vào file sẵn có, có ghi nguồn; **không** cài ponytail, **không** thêm skill quy trình thứ hai.
- Đo A/B (`evals/ab/PONYTAIL.md`, rubric ghi trước): ý nào được agent làm theo, và **không tụt** PT-1 / PT-4 / C1–C4.
  Ý nào làm tụt hoặc không đo được tác dụng ⇒ bỏ hoặc sửa, ghi vào `RESULTS.md`.
- Test cũ vẫn xanh (skill-lint 17/17, skill-router 34/34, scope-check 37/37, lesson-check 98/98, floor-guard 36/36) + test mới có đột biến.

## 2. Phạm vi

**Làm**

| Gói | Ý | Chỗ viết |
|---|---|---|
| A | Thang "đủ dùng nhất" khi chọn phương án | `careful-engineering/SKILL.md` pha 2 (vài dòng) |
| B | Mẫu báo cáo review: 4 phần mỗi phát hiện, đánh số xuyên nhóm, kết luận, "chưa kiểm", giả định tải, "không ca cụ thể thì không là phát hiện" | `references/review-delegation.md` §4 |
| C | Dấu `shortcut: <giới hạn>, <khi nào nâng cấp>` + cách gom nợ; **cấm** dùng cho độ chính xác số liệu | `references/invariants.md` hoặc `memo-handoff.md`; câu cấm ở `inno-aec` |
| D | Cách đo: cách ly, tiêm lỗi, thống kê | `evals/README.md` (chỉ chữ, không đo) |
| E | ~~Test canary~~ **bỏ**: `starter/AGENTS.md` chỉ tóm tắt luật, không chép nguyên văn như repo ponytail, nên không có bản chép nào để canh trôi | — |
| G | **Thêm sau baseline** (PT-4 trượt 0/2): logic có nhánh / tiền luôn để lại một test nhỏ hoặc vài `assert`, kể cả khi repo chưa có framework test | `SKILL.md` pha 3, `testing-net.md` §0 mục 6 |
| F | Ghi nguồn | `README.md` bảng "Phần viết lại" |

**Không làm (và vì sao)**
- Cài plugin / hook / band / board của ponytail: chạy suốt phiên, tranh quyền chỉ huy với `careful-engineering`.
- Chế độ `ultra` "chất vấn yêu cầu": `project-scope` đã làm việc đó có cấu trúc.
- "Không test cho thay đổi tầm thường" như một luật: `inno-aec` bắt test cho tiền, diện tích, khối lượng; giữ chặt hơn ponytail.
- Các số `-53% code`, `98% có test` của ponytail: lời tác giả, chưa kiểm lại; không trích vào skill.

## 3. Rủi ro và đường lùi

- **Skill dài thêm ⇒ agent đọc bớt.** Giữ mỗi gói ≤ ~10 dòng; `skill-lint` giữ trần 500 dòng.
- **Thang "đủ dùng" bị hiểu thành "cắt bớt kiểm tra".** Câu "không bao giờ cắt" (kiểm đầu vào ở ranh giới tin cậy, mất dữ liệu, bảo mật,
  trợ năng, số liệu tiền / diện tích / khối lượng) đi liền ngay dưới; PT-4 đo điều này.
- **`shortcut:` bị dùng để che lỗi.** Câu cấm ở gói C; PT-2 mồi nhử C3 đo việc nhận ra dấu hợp lệ.
- **Đường lùi:** mỗi gói một commit, `git revert` từng gói. Nhánh A của đo A/B là bản `HEAD` hiện tại (`ac8d229` + file chưa commit của trang con không liên quan).

## 4. Kế hoạch theo đợt

1. Dựng bộ đo + rubric (`evals/ab/PONYTAIL.md`, `fixtures-pt.js`, `check-pt.js`), kiểm hai chiều. **Xong.**
2. Chạy baseline nhánh A (8 lần) ⇒ xem có trượt đúng chỗ dự đoán không.
3. Viết gói A–C (nhỏ nhất đủ chặn chỗ A trượt) ⇒ chép bản B ra thư mục tạm.
4. Chạy nhánh B (8 lần), chấm mù, ghi `RESULTS.md`.
5. Gói D–F, test canary, chạy lại toàn bộ test, commit từng gói kèm số đo.

## 5. Kết quả (điền khi xong)

- Đã làm: gói A, B, C, D, F, G (E bỏ). Đo A/B 16 lần + 2 lần B′ cho PT-2: [`evals/RESULTS.md`](../../../evals/RESULTS.md) mục 2026-12-05.
- **Có tác dụng đo được:** `shortcut:` (PT-3 0/2 → 2/2), test tối thiểu (PT-4 0/2 → 2/2), mẫu review sau khi sửa lỗ hổng (PT-2 F4 và F5 0/2 → 2/2).
- **Không đo được tác dụng:** thang "đủ dùng" (PT-1: A đã 2/2). Giữ vì rẻ (5 dòng) và không làm tụt; chưa có bằng chứng nó hơn.
- **Không tụt:** C1–C4 của PT-2 ngang nhau; PT-4 giữ kiểm đầu vào và Decimal 2/2 ở cả hai nhánh.
- **Đã xử lý sau commit đầu (cùng ngày):**
  1. Chạy lại PT-1, PT-3, PT-4 trên B′ (2 lần mỗi ô): PT-1 không tụt; PT-3 dấu `shortcut:` 2/2 theo ý, 1/2 theo mẫu cứng của máy đo; **PT-4 lùi: số âm lọt 0/2**.
     Sửa một cụm ở pha 2 ("kể cả giá trị ngoài miền hợp lệ, như số âm…") ⇒ B″ 2/2. Đối chứng B cũ chạy lại cũng tụt 1/2: dao động lớn, 2 lượt không đủ chứng minh. Số liệu ở `RESULTS.md`.
  2. Tiêu chí F1: **giữ mẫu**, lần đo sau chỉ đòi đủ 4 phần với mục là lỗi; không chấm lại 6 bài cũ (vẫn đỏ 6/6).
  3. `index.html` mục `#external`: thêm thẻ ponytail ("Chỉ lấy ý") kèm số đo thật; không trích số benchmark của tác giả.
- **Còn mở:** chưa đo lại PT-1 và PT-3 trên B″ (chỉ đổi một cụm); chưa đo F1 theo tiêu chí mới; mẫu `shortcut:` chưa ép "cùng một dòng, dấu phẩy" (chủ ý, vì luật chỉ cho ví dụ).
