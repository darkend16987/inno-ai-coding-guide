---
name: contribute-lessons
description: Giúp người đã làm dự án thật (KTS, KS, dev — plugin / add-in AutoCAD, Revit, SketchUp, tool tính toán, web, bot…) rút bài học từ ghi chú, memo, handoff, log của chính họ thành bài học ẩn danh, có bằng chứng, rồi gửi lên repo inno-ai-coding-guide để cải tiến bộ skill. Đọc ghi chú CHỈ trên máy này, không dán nguyên văn, ẩn danh khách hàng / dự án / tiền / đường dẫn / khoá, tự quét bằng lesson-check.js, người đóng góp duyệt từng bài trước khi gửi. Dùng khi người dùng nói "đóng góp / góp bài học cho skill", "rút kinh nghiệm từ memo / handoff / note dự án", "gửi bài học lên GitHub", "contribute", hoặc muốn biến lỗi đã gặp thành luật cho người khác. Không dùng để sửa code dự án, và không dùng để sửa trực tiếp SKILL.md của bộ skill.
---

# Đóng góp bài học từ dự án thật

Bộ skill này được rút từ lỗi thật của team. Mỗi dự án thật của bạn là một nguồn bài học mà team chưa có —
nhưng ghi chú dự án chứa **dữ liệu của khách hàng và công ty**, còn repo này **công khai**. Skill này làm
hai việc cùng lúc: lấy ra phần có giá trị, và giữ phần nhạy cảm lại trên máy bạn.

Đi cùng careful-engineering và inno-aec (không thay). Luật vàng của careful-engineering về file bí mật
(`.env`, khoá, token…): **không mở, kể cả để che giá trị** — vẫn áp dụng ở đây.

## Năm luật

1. **Ghi chú gốc không rời máy.** Chỉ đọc trên máy này, chỉ đọc (read-only). Không dán nguyên văn vào bài, không
   gửi nội dung ghi chú cho công cụ / dịch vụ / subagent bên ngoài, không đưa vào issue hay chat công khai. Cái
   ra khỏi máy chỉ là **bài học đã viết lại** và đã được người đóng góp duyệt.
2. **Hỏi phạm vi trước, rồi mới đọc.** Người dùng chỉ ra thư mục / file được đọc. Không quét cả ổ đĩa, không đọc
   thư mục khách hàng, hợp đồng, nhân sự, file `.env` / khoá.
3. **Một bài = một bài học có bằng chứng:** chuyện đã xảy ra → nguyên nhân (biết chắc bằng cách nào) → luật
   → cách kiểm. Mức `evidence` là mức mà **nguồn chứng minh**, không phải mức bạn tin. Không có số đo trong nguồn
   thì không ghi số, không bịa. Điều bạn suy ra mà ghi chú không nói thì ghi "(suy ra, chưa kiểm)" hoặc bỏ.
   **Luật mà máy kiểm được thì đề xuất cả hàng rào**, không chỉ lời dặn: lời dặn agent có thể bỏ qua, còn check
   thì đỏ mỗi lần. Thứ tự ưu tiên, chọn bậc **đầu tiên** làm được: (a) lint rule / script quét mã với thông báo lỗi
   nói cách sửa → (b) test tái hiện → (c) hook / script kiểm trước khi chạy → (d) chỉ là lời dặn, kèm lý do máy
   không kiểm được. Ghi ở mục 6 của mẫu bài.
4. **Chỉ góp cái mới hoặc cái sửa lại điều đã có.** Đối chiếu với skill đã cài trước (xem
   [references/extract-from-notes.md](references/extract-from-notes.md) §4). Trùng → nói đã có ở file nào, không viết.
   Mâu thuẫn với skill → đó là loại quý nhất: viết, và ghi rõ **ĐÍNH CHÍNH** cho mục nào.
5. **Người đóng góp quyết định, AI không tự quyết thay.** AI đề xuất danh sách ứng viên; người dùng chọn; AI viết;
   người dùng đọc toàn văn từng bài. Ô xác nhận ẩn danh chỉ được tích **sau khi người dùng nói rõ trong chat là
   đã đọc và đồng ý cho bài đó**. Không bao giờ push, mở PR hay gửi issue khi chưa được bảo.

## Quy trình

**Bước 0 — Chuẩn bị.** `node -v` (cần 18+). Tìm `lesson-check.js` trong thư mục skill này (`templates/`). Hỏi
người dùng chọn đường gửi: **(A) Pull request** (có GitHub Desktop / git) hoặc **(B) Issue** (chỉ cần trình duyệt,
dán nội dung bài đã kiểm). Chưa rõ thì gợi ý B.

**Bước 1 — Phạm vi.** Hỏi ba câu, một lượt (câu nào người dùng đã nói rõ trong lời nhắn thì xác nhận lại ngắn gọn, đừng hỏi lại từ đầu): (1) thư mục / file nào được đọc (thường: `docs/HANDOFF.md`,
`docs/plans/`, memo, `CHANGELOG`, `git log`); (2) làm trên phần mềm nào, năm nào; (3) công ty / cơ quan của bạn
có cho chia sẻ kinh nghiệm kỹ thuật không-gắn-khách-hàng ra công khai không — **chưa chắc thì dừng, hỏi người
có thẩm quyền trước**, đừng đoán.

**Bước 2 — Tìm ứng viên.** Đọc theo [references/extract-from-notes.md](references/extract-from-notes.md). Trả về
**một bảng trong chat** (chưa ghi file nào): số thứ tự · bài học một dòng (đã ẩn danh) · bằng chứng nguồn có
(`file:dòng` — chỉ để người dùng tự đối chiếu, không đưa vào bài) · đã có trong skill chưa · mức evidence.
Cuối bảng liệt kê những mục **bỏ** và vì sao (riêng dự án, thiếu bằng chứng, trùng). Hỏi người dùng chọn.

**Bước 3 — Viết.** Mỗi bài từ [templates/lesson.md](templates/lesson.md), lưu ở `lessons/YYYY-MM-<slug-không-dấu>.md`
của checkout repo đóng góp (hoặc thư mục tạm nếu chọn đường B). Viết **lại bằng lời mới**; ẩn danh theo
[references/anonymize.md](references/anonymize.md). Bài học phải đúng cho **người khác ở dự án khác**: hằng số,
tên, quy ước chỉ có ở dự án gốc thì bỏ hoặc nêu thành điều kiện. Cho người dùng đọc toàn văn.

**Bước 4 — Kiểm.** `node <đường dẫn>/lesson-check.js lessons/<file>.md`. Chạy lần đầu khi các ô xác nhận còn trống thì lỗi `[anonymity]` (ô chưa tích) là **bình thường**; sửa **mọi LỖI khác**. Từng CẢNH BÁO: sửa,
hoặc nói với người dùng vì sao đó là nội dung chung. Chạy lại tới khi sạch. Rồi **đọc lại từng dòng một lần
nữa** — script chỉ là lưới thô: nó không thấy tên người, tên công ty viết trần, hay chi tiết chỉ người trong cuộc
nhận ra (ví dụ "toà 68 tầng ở trung tâm"). Khi người dùng đồng ý, tích các ô xác nhận rồi **chạy lại tới khi 0 lỗi** (nên thêm `--strict`).

**Bước 5 — Gửi.**
- **(A) PR:** làm trên nhánh `lesson/<slug>` (không phải `main`), chỉ stage đúng file bài học, commit bằng
  `git commit -F` theo quy ước repo (tiếng Việt, có dấu). Người ngoài nhóm cần fork trước (GitHub Desktop:
  Fork → Create branch → Commit → Push → Create Pull Request). Cho người dùng xem `git diff --stat` rồi **hỏi
  trước khi push**.
- **(B) Issue:** in toàn văn bài đã kiểm để người dùng dán vào form
  `https://github.com/darkend16987/inno-ai-coding-guide/issues/new?template=bai-hoc.yml`. Nhắc: issue công khai
  và được máy tìm kiếm lập chỉ mục; xoá sau khi đăng không thu hồi được hoàn toàn.

**Bước 6 — Báo cáo.** Một đoạn: tìm được bao nhiêu ứng viên, chọn / viết / bỏ bao nhiêu (kèm lý do bỏ), bài nào
còn cảnh báo chưa giải quyết, **phần chưa kiểm** (người duyệt repo sẽ xem; bài chỉ thành luật khi có ca kiểm
tái hiện được — xem `lessons/README.md` của repo). Dọn file tạm đã tạo.

## Không làm

- Không tóm tắt cả dự án, không viết "nhật ký dự án" — chỉ bài học.
- Không đưa vào bài: tên / email / số điện thoại, ai làm sai chuyện gì (bài nói về **cơ chế**, không về người),
  tiền, hợp đồng, đường dẫn máy chủ, tên file bản vẽ thật, khoá, nội dung từ `.env`.
- Không sửa `skills/*` của repo — đóng góp đi vào `lessons/`; người duyệt mới quyết định đưa vào skill.
- Không tự ghi `status` khác `mới`; không tích ô xác nhận khi chưa có lời đồng ý rõ ràng của người dùng.
