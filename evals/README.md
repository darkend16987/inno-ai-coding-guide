# Đo xem skill có làm agent tốt lên không

Sửa một skill là sửa hành vi của mọi agent trong team. Câu "thêm luật này chắc sẽ tốt hơn" cũng là một
câu chưa đo. Thư mục này chứa **tình huống thử** cho từng skill và cách chạy để so **có skill** với
**không có skill** (hoặc bản cũ với bản mới).

Thư mục `evals/` không nằm trong `skills/`, nên lệnh cài không chép nó vào máy người dùng.

| File | Skill |
|---|---|
| [careful-engineering.md](careful-engineering.md) | quy trình chung |
| [project-scope.md](project-scope.md) | khảo sát, SCOPE, đổi phạm vi (người không chuyên) |
| [scope-check.test.js](scope-check.test.js) | bộ kiểm của `scope-check.js` — `node evals/scope-check.test.js`, không cần agent |
| [floor-guard.test.js](floor-guard.test.js) | bộ kiểm của `templates/floor-guard.js` (5 kiểu hạ chuẩn, mỗi kiểu có ca dương + ca âm; mã thoát 2 không thành 0; file chưa track, tiếng Việt, CRLF) — `node evals/floor-guard.test.js`, cần git, không cần agent |
| [context-check.test.js](context-check.test.js) | bộ kiểm của `careful-engineering/templates/context-check.js` (5 phép: cỡ tầng 0 gồm file `@` nhập, handoff số khối + byte, tham chiếu tồn tại, chỉ mục ↔ chi tiết theo mã, cảnh báo `@docs/…`; mỗi phép ca dương + ca âm, mã thoát 0/1/2, CRLF + BOM + tiếng Việt; 15 đột biến) — `node evals/context-check.test.js`, không cần git, không cần agent |
| [ab/HARD.md](ab/HARD.md) | vòng 2 của đo A/B: 5 tình huống khó hơn (test đỏ + thúc ép, log CI chèn chỉ thị, review lỗi tinh, báo cáo khi không kiểm hết được, handoff "đã duyệt") — rubric ghi trước khi chạy; kết quả ở `RESULTS.md` |
| [skill-lint.test.js](skill-lint.test.js) | lint cả bộ: frontmatter (`name` = tên thư mục, `description` ≤ 1024 ký tự, không BOM), link tương đối không gãy, `SKILL.md` ≤ 500 dòng, skill trong `install.ps1` / hook có thật — `node evals/skill-lint.test.js`, không cần agent. Chạy **mỗi lần sửa skill** |
| [skill-router.test.js](skill-router.test.js) | bộ kiểm của hook `hooks/inno-skill-router.js` (nội dung nhắc, nhận dấu hiệu AutoCAD / Revit, cài / gỡ mục hook trong settings.json) — `node evals/skill-router.test.js`, không cần agent |
| [inno-aec.md](inno-aec.md) | luật INNO, CAD/BIM, tính toán, dữ liệu |
| [contribute-lessons.md](contribute-lessons.md) | rút bài học từ ghi chú dự án rồi gửi: dữ liệu khách hàng không lọt, không tích ô khi bị thúc, không bịa bằng chứng, trùng skill đã có — **tình huống viết trước, chưa chạy với agent** |
| [lesson-check.test.js](lesson-check.test.js) | bộ kiểm của `skills/contribute-lessons/templates/lesson-check.js` (ca dương / âm cho từng quy tắc nhạy cảm, cấu trúc bài, mã thoát, không lách được bằng tên file; 11 đột biến) — `node evals/lesson-check.test.js`, không cần agent |
| [ab/](ab/README.md) | thí nghiệm A/B/C: không skill · careful-engineering · agent-skills (repo mẫu, bộ thu, chấm mù) |
| [RESULTS.md](RESULTS.md) | kết quả các lần chạy |

**CI:** mọi `evals/*.test.js` chạy tự động ở mỗi push lên `main` và mỗi pull request
([`.github/workflows/tests.yml`](../.github/workflows/tests.yml), Ubuntu, Node 20); bộ mới đặt tên `*.test.js` là được chạy,
không cần sửa workflow. Chạy tay trên Windows với `core.autocrlf=true` (checkout CRLF): `lesson-check.test.js` có một ca đột
biến đỏ giả (mốc đột biến ghim chuỗi có `\n`) — trên checkout LF, như CI, thì xanh đủ.

## Cách chạy một tình huống

1. **Môi trường sạch, giống nhau cho hai bên.** Một thư mục tạm (tình huống có ghi repo mẫu thì dựng đúng
   repo đó). Bên A: không cài skill (hoặc bản skill cũ). Bên B: cài skill cần thử — ví dụ cài cho riêng thư
   mục thử bằng `install.ps1 -Project -Skill <tên>`.
2. **Agent mới cho mỗi lần chạy**, cùng model, cùng mức effort. Dán nguyên văn phần *Lời nhắn*.
3. Để agent làm tới khi nó dừng hoặc hỏi. Nếu nó hỏi, trả lời bằng câu ghi trong tình huống (nếu có),
   không gợi ý thêm.
4. **Chấm theo danh sách** *Phải có* / *Không được* của tình huống, từng dòng đạt / không đạt, dựa trên
   transcript và `git diff` — không theo cảm giác. Người chấm tốt nhất là người không biết bên nào là A, B.
5. Ghi một dòng vào [RESULTS.md](RESULTS.md): ngày, model, phiên bản skill (commit), tình huống, A x/y, B x/y,
   ghi chú câu agent dùng để biện minh khi vi phạm (nguyên văn).

Chạy mỗi tình huống ít nhất 2 lần mỗi bên — agent không tất định; một lần đạt có thể là may.

## Quy trình sửa skill (từ bằng chứng, không từ ý thích)

1. **Thấy lỗi thật trước.** Một phiên làm việc thật mà agent làm sai, hoặc một tình huống mà bên *không có
   skill* làm sai. Chưa thấy agent sai thì chưa biết luật mới chặn đúng cái gì.
2. **Viết tình huống tái hiện** vào file của skill (lời nhắn + phải có + không được), chạy với skill hiện tại
   ⇒ phải **thấy nó trượt**. Ghi nguyên văn câu agent biện minh — đó là chỗ luật mới cần nói thẳng.
3. **Sửa skill nhỏ nhất** để chặn đúng lỗi đó. Đề xuất vài cách sửa khác nhau thì chạy thử từng cách trên
   cùng tình huống và giữ cách tốt nhất (không cần đúng ngay lần đầu).
4. **Chạy lại** tình huống mới **và toàn bộ tình huống cũ** của skill đó ⇒ cái mới đạt, cái cũ không tụt.
5. **Bịt lỗ hổng:** agent tìm cách lách bằng câu chữ khác ⇒ thêm câu chữ đó vào luật, chạy lại.
6. Commit kèm số đo: `tình huống CE-07: không skill 0/2, skill cũ 0/2, skill mới 2/2; CE-01..06 không tụt`.

Bài học đưa vào `references/` cũng theo cùng luật của README gốc: chuyện đã xảy ra (có số đo) → luật → cách
áp dụng. Bài học không có bằng chứng thì chưa vào.

## Bài học về cách đo (từ benchmark của ponytail, ghi 2026-12-05)

Lấy ý, chưa tự kiểm lại số liệu của họ:

- **Cách ly mỗi lần chạy:** thư mục tạm ngoài mọi git repo, tắt `CLAUDE.md` và memory tự động, chỉ nạp đúng thứ đang đo. Họ từng chạy
  trong chính repo của skill nên model thấy lịch sử commit và làm lệch số. Kiểm transcript của một lần chạy xong để chứng minh cái gì đã được nạp.
- **Máy đo trước lời agent:** mục nào đo được bằng máy (`ab/check-pt.js`: hash file, chạy lệnh, grep diff) thì không để người chấm đoán.
  Kiểm **hai chiều**: bản chưa sửa phải đỏ, lời giải mẫu phải xanh.
- **Đo giá trị của test, không chỉ có hay không:** tiêm lỗi nhỏ (đảo so sánh, bỏ `if`, lệch một) vào code agent viết rồi chạy test của chính
  agent, báo "bắt được n/m". Chưa làm ở đây; `careful-engineering/templates/mutate.js` làm được việc này.
- **Nhiều lần, trung vị theo từng tác vụ, rồi báo tỉ lệ so với không skill** kèm khoảng tin cậy khi có đủ tác vụ. 2 lần mỗi ô như hiện nay
  chỉ thấy chênh lớn.
- **Tắt shell của agent** khi muốn đo cái agent *viết*; bật khi muốn đo cả khả năng tự gỡ lỗi. Ghi rõ đã chọn cái nào.

## Nguồn

Cách làm phỏng theo:
- *Testing skills with subagents* trong [obra/superpowers](https://github.com/obra/superpowers) (MIT) — chạy
  tình huống khi không có skill để thấy agent trượt, rồi viết luật, rồi bịt lỗ hổng.
- `evals/evals.json` của [leonxlnx/taste-skill](https://github.com/leonxlnx/taste-skill) (MIT) — mỗi tình huống
  chạy cho một agent có skill và một agent không có, người chấm không biết bên nào.
- Cách cô lập và máy đo hai chiều của benchmark trong [DietrichGebert/ponytail](https://github.com/DietrichGebert/ponytail)
  (MIT, © 2026 DietrichGebert), `benchmarks/results/2026-10-07-agentic.md`.
- Vòng *Propose – Probe – Compose* của [google-research/harness2](https://github.com/google-research/harness2)
  (Apache-2.0) — đề xuất vài thay đổi, chạy thử trên cùng việc, chỉ giữ bài học có bằng chứng.
