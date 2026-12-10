# <Tên dự án> — hướng dẫn cho AI agent

> Mẫu từ https://darkend16987.github.io/inno-ai-coding-guide/ — chép vào gốc repo, điền các chỗ `<…>`,
> xoá dòng này. Đây là **nguồn hướng dẫn duy nhất** cho mọi agent: Codex và Antigravity đọc thẳng file này,
> Claude Code đọc qua dòng `@AGENTS.md` trong `CLAUDE.md`. Giữ NGẮN (dưới ~200 dòng): tri thức dài
> để ở `docs/` và chỉ trỏ tới.

Ngôn ngữ giao tiếp & tài liệu: **tiếng Việt**. Commit message: <tiếng Việt có dấu qua `git commit -F` |
tiếng Việt KHÔNG dấu> (chọn một, ghi rõ).

## Quy trình làm việc

Dùng skill **careful-engineering** (chọn mức S/M/L theo rủi ro; pha 0 → 7: đọc, hiểu, kế hoạch, làm,
kiểm chứng, ghi sổ, commit, deploy). <Repo của INNO / plugin CAD-BIM / tool tính toán / dữ liệu hợp đồng:
dùng thêm skill **inno-aec**, và thêm mục "Host & phiên bản" theo mẫu trong skill đó. Không phải thì xoá câu này.>
- Claude Code: skill đã cài ở `~/.claude/skills/` hoặc `.claude/skills/` của repo.
- Antigravity: skill đã cài ở `~/.gemini/config/skills/` hoặc thư mục `.agents/skills` của repo (gọi bằng `/careful-engineering`…).
- Codex / agent khác: đọc `skills/careful-engineering/SKILL.md` (chép thư mục đó từ
  https://github.com/darkend16987/inno-ai-coding-guide vào repo), mở file trong `references/` khi pha
  tương ứng cần.

Tối thiểu bắt buộc, kể cả khi không có skill:
- Không bịa tên hàm / file / lệnh / số liệu — chỉ nói điều đã đọc hoặc đã đo trong phiên. Không chạy
  được cái gì thì nói rõ, đừng bịa lệnh thay thế.
- Được giao "xem / kiểm tra / review" ⇒ chỉ đọc và báo cáo. Yêu cầu mơ hồ thật ⇒ hỏi, kèm phương án khuyến nghị.
- Chạy toàn bộ test trước và sau thay đổi; test mới phải đỏ được; thay đổi giao diện / tích hợp thì
  chạy thử app thật theo `docs/RUNBOOK.md`.
- Mỗi việc một commit; message viết ra file rồi `git commit -F`; kiểm lại tiếng Việt sau khi commit.
- <Repo có `docs/SCOPE.md` (tạo bằng skill **project-scope**): việc không truy được về một yêu cầu `R-` là thay đổi
  phạm vi — hỏi trước, ghi `CR-`, đừng làm trong im lặng. Repo chưa có SCOPE: xoá dòng này.>
- Không push / deploy / xoá dữ liệu / đổi CI khi chưa được yêu cầu. Không commit secret / `.env` / build output.
- Cuối phiên: cập nhật `docs/HANDOFF.md` (đã làm, số đo, chưa kiểm + vì sao, bước kế tiếp) và **xoay vòng**: quá 3 khối
  hoặc 20 KB thì cắt nguyên văn khối cũ nhất sang `docs/archive/` (xem `docs/archive/README.md`).

## Bản đồ repo

| Thư mục / file | Là gì |
|---|---|
| `<src/>` | <…> |
| `<tests/>` | <…> |
| `docs/` | sổ ghi (xem bên dưới) |

## Chạy & test (làm TRƯỚC và SAU mỗi thay đổi)

```bash
<lệnh cài đặt>
<lệnh chạy toàn bộ test>      # xanh = <câu chữ runner in ra khi đạt>
```
Trước khi báo xong / commit: `<node scripts/floor-guard.js>` — soi diff xem có hạ chuẩn để xanh (skip / xoá test,
tắt bộ kiểm, nới ngưỡng) không; chưa chép guard vào repo thì xoá dòng này.
Chạy app, biết app đã sẵn sàng, dữ liệu thử, lấy log, dọn dẹp: `docs/RUNBOOK.md`.

## Sổ ghi — mỗi loại thông tin một nơi

| Thông tin | File |
|---|---|
| Phiên này đã làm gì + bước kế tiếp (khối mới nhất ở trên) | `docs/HANDOFF.md` |
| Kế hoạch việc lớn đang làm / đã xong | `docs/plans/active/` → `docs/plans/completed/` |
| Việc còn mở (chờ quyết, chưa rõ, nợ kỹ thuật) | `docs/OPEN-ISSUES.md` |
| Quyết định kiến trúc + đường thoát nếu sai | `docs/DECISIONS.md` |
| Bất biến chống hồi quy + ma trận "đụng gì → test gì" | `docs/REGRESSION-GUARD.md` |
| Cách chạy & quan sát app | `docs/RUNBOOK.md` |
| <Phạm vi: yêu cầu `R-`, không làm `NG-`, ví dụ nghiệm thu `E-`, giả định, câu hỏi mở, nhật ký đổi> | <`docs/SCOPE.md` — kiểm: `node scripts/scope-check.js docs/SCOPE.md`; không dùng thì xoá dòng này> |

Code, test và git là nguồn sự thật về cái đang chạy; sổ ghi chỉ giữ ý định, lý do, quyết định, trạng thái.

## Mở khi nào

Đầu phiên đọc file này và đúng phần đầu của `docs/HANDOFF.md`; mọi thứ khác mở khi việc cần tới. Sửa / dời / đổi tên tài liệu
⇒ sửa bảng này trong cùng commit.

| File / mục | Mở khi |
|---|---|
| `docs/HANDOFF.md` — 1–3 khối đầu | đầu mỗi phiên |
| `docs/OPEN-ISSUES.md` — mục *Đang mở* | đầu phiên; khi chọn việc kế tiếp |
| `docs/REGRESSION-GUARD.md` `BI-n` | sắp sửa file nằm trong ma trận "đụng gì → test gì" |
| `docs/TRAPS.md` `Tnn` | việc chạm vùng một dòng bẫy ở dưới nói tới |
| `docs/DECISIONS.md` `QĐ-x` | định đổi kiến trúc / thư viện / định dạng dữ liệu |
| `docs/archive/` | chỉ tra theo mã khi file khác trỏ tới |

## Giữ file này nhỏ

Mọi KB ở đây (và file `CLAUDE.md` / `@` nhập) bị nạp lại ở **mọi phiên**. Trần: file tự nạp **≤ 200 dòng và ≤ 24 KB**; handoff
**≤ 3 khối và ≤ 20 KB**. <Repo đổi trần: ghi con số + lý do ở đây.> Chi tiết dài dời sang `docs/` và để lại một dòng chỉ mục; mục đã
đóng / khối cũ dời **nguyên văn** sang `docs/archive/`, không tóm tắt. Luật đầy đủ: skill careful-engineering,
file *context-budget.md* trong `references/` của skill đó. Kiểm (chép file *context-check.js* từ thư mục templates của skill vào
thư mục scripts của repo; chưa có bẫy nào thì cảnh báo phép I là bình thường):
```bash
node scripts/context-check.js --tier0 CLAUDE.md,AGENTS.md --index-file AGENTS.md --detail-file docs/TRAPS.md --allow-index-only
```

## Luật không được phá

- <BI-1: … (căn cứ: …)>  ← thêm mỗi khi sửa một lỗi có thể tái diễn; chi tiết ở `docs/REGRESSION-GUARD.md`

## Điều dễ vướng (bẫy đã gặp thật)

- <T01 · triệu chứng → cách tránh>  ← MỘT dòng mỗi bẫy, đủ để nhận ra lúc nào phải mở chi tiết. Bẫy cần hơn một dòng
  (bối cảnh, số đo, cách tái hiện) ⇒ viết ở `docs/TRAPS.md` mục `### T01`, dòng này thêm `(→ docs/TRAPS.md T01)`.
  Chỉ thêm dòng đã gây lỗi thật; dòng không còn đúng thì xoá. Sắp sửa vùng một dòng bẫy nói tới ⇒ mở chi tiết trước.
  Bẫy máy kiểm được ⇒ thêm check (lint rule / test, thông báo lỗi nói cách sửa) **trước**, rồi mới viết dòng này — xem ô
  *Hàng rào* trong `docs/TRAPS.md`.
