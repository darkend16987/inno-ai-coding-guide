# Ngân sách context — giữ tài liệu dự án không phình

Mọi KB trong file tự nạp bị trả lại ở **mọi phiên sau**. Một dự án thật của INNO đã phình tới mức làm đúng chỉ dẫn
"đọc đầu tiên" tốn ước 150–200k token trước khi bắt đầu việc (CLAUDE.md 127 KB, handoff 215 KB, sổ việc mở 156 KB).
Gốc không phải tiếng Việt có dấu, mà là **ghi chồng thay vì thay**: mỗi chu kỳ thêm một khối số liệu vào file tự nạp,
mỗi phiên thêm một khối handoff, sổ việc giữ cả mục đã đóng, và chỉ dẫn đọc trỏ vào cả file. Chia lại theo tầng (mục 6)
đưa về 41 KB / 70 KB mà không mất dòng nào.

Mục tiêu không phải "càng ngắn càng tốt": phần bị cắt phải **còn tra được**, và AI phải **biết khi nào phải tra**.
Ngắn mà mất "vì sao" hay mất đường tới chi tiết thì phiên sau lặp lại lỗi cũ — đó là regression, không phải tiết kiệm.

**Claude Code nạp gì** (theo `code.claude.com/docs/en/memory.md`, `skills.md`, đọc 2026-12-07 — tài liệu, chưa thử hành vi):
- `CLAUDE.md` của thư mục làm việc và thư mục cha: nạp đầu phiên. Khuyến nghị dưới 200 dòng / file.
- `@đường/dẫn` trong CLAUDE.md: **nạp ngay** cùng CLAUDE.md (sâu tối đa 4 bậc). `@` **không** phải cách "trỏ để đọc sau".
- `CLAUDE.md` ở thư mục **con**, và `.claude/rules/*.md` có `paths:`: chỉ nạp khi Claude đọc / sửa file khớp. Rule không có
  `paths:` nạp mọi phiên.
- `MEMORY.md`: chỉ **200 dòng đầu hoặc 25 KB** được nạp; phần sau bị bỏ.
- Skill: chỉ `description` nạp đầu phiên; thân SKILL.md khi gọi; `references/` khi cần.
Codex đọc `AGENTS.md`; không dựa vào cơ chế riêng của Claude Code cho luật mà mọi agent cần biết.

## 1. Bốn tầng

| Tầng | Nạp khi | Chứa | Trần mặc định |
|---|---|---|---|
| **0 · tự nạp** | mọi phiên | `CLAUDE.md` + `AGENTS.md` + mọi file chúng `@` nhập; dòng index `MEMORY.md` | **≤ 200 dòng và ≤ 24 KB** cộng cả nhóm |
| **1 · đọc đầu phiên** | theo chỉ dẫn ở tầng 0 | khối handoff mới nhất, kế hoạch `docs/plans/active/` đang làm, phần *đang mở* của sổ việc | handoff **≤ 3 khối và ≤ 20 KB** (chạm mức nào trước thì dời) |
| **2 · mở khi cần** | theo bảng "mở khi nào" hoặc theo mã | chi tiết bẫy, sổ bất biến, quyết định, SCOPE, tài liệu module | không trần; file lớn thì đọc theo đoạn (mục 3) |
| **3 · lưu trữ** | chỉ khi tra theo mã | handoff cũ, việc đã đóng, số liệu cũ — **nguyên văn** | không trần; git là lưu trữ cuối |

Trần là mặc định, repo đổi được: ghi trần của repo và lý do vào mục *Giữ file này nhỏ* của `AGENTS.md`. Đo bằng
[`templates/context-check.js`](../templates/context-check.js) (chép vào `scripts/`; trần nhận qua tham số, cộng cả file `@` nhập, đếm khối handoff,
kiểm tham chiếu và chỉ mục ↔ chi tiết — mục 7) hoặc `wc -l` / `wc -c` (byte; tiếng Việt có dấu 2–3 byte một ký tự). Vượt trần ⇒ **báo và đề xuất** dời theo mục 2 / mục 6, không tự
chia file lớn khi chưa được giao.

## 2. Luật ghi — chống phình từ gốc

1. **Ảnh chụp thì thay, không chồng.** Thông tin dạng "hiện tại là…" (số đo nền, phiên bản đang chạy, trạng thái deploy, bộ số
   của chu kỳ) có **một** khối. Chu kỳ mới **thay** khối đó; khối cũ dời nguyên văn sang `docs/archive/`.
2. **Handoff xoay vòng.** `docs/HANDOFF.md` giữ tối đa 3 khối mới nhất và ≤ 20 KB (khối mới ở trên). Khối cũ hơn **cắt nguyên văn** sang
   cuối `docs/archive/HANDOFF-YYYY.md`; không tóm tắt khi dời. Việc còn mở trong khối cũ phải đã nằm ở sổ việc mở trước khi dời.
3. **Việc đã đóng dời theo HÀNG, không theo mục.** Mỗi việc mở là một hàng có mã riêng. Chỉ hàng đã đóng hết (ghi ngày + commit
   / bằng chứng) mới dời sang `docs/archive/OPEN-ISSUES-DONE.md`; nơi khác còn trích mã thì để lại một dòng stub giữ mã. Mục
   còn **một** hàng mở thì không dời. **Không** phân loại theo emoji hay tiêu đề — đọc nội dung từng hàng (dự án thật: tra 108 hàng
   thì 55 còn mở dù nhiều mục mang dấu "đã lên production").
4. **Chỉ mục ở tầng 0, chi tiết ở tầng 2.** Bẫy: mỗi bẫy **một dòng** ở `AGENTS.md` mục *Điều dễ vướng* —
   `Tnn · triệu chứng → cách tránh` — đủ để nhận ra *lúc nào* phải mở chi tiết. Bẫy cần hơn một dòng (bối cảnh, số đo, cách tái
   hiện) ⇒ viết đầy đủ ở `docs/TRAPS.md` mục `### Tnn`, dòng chỉ mục thêm `→ docs/TRAPS.md Tnn`. Luật `BI-n` cũng vậy: một
   dòng ở `AGENTS.md`, mục đầy đủ ở `docs/REGRESSION-GUARD.md`.
5. **Mục mang tính thời điểm có ngày ở tiêu đề** (`## Việc tiếp theo (2026-08-20)`). Mục đã lỗi thời mà nơi khác còn trích ⇒
   thêm dòng `⚠️ Lỗi thời từ <ngày> — việc hiện hành ở <nơi>` ngay dưới tiêu đề, không xoá tiêu đề (giữ neo).
6. **Trỏ, không chép.** Nội dung đã có ở file khác ⇒ ghi đường dẫn + mã, không chép lại (hai bản sẽ lệch). Trong tầng 0 viết
   đường dẫn trong backtick, **không dùng `@`** cho tài liệu chi tiết (`@` nạp ngay).
7. **Dòng index `MEMORY.md` ≤ ~150 ký tự**: tên + một mệnh đề để nhận ra lúc nào cần mở. Nội dung, lý do, số đo nằm trong file
   memory riêng.

## 3. Luật đọc — pha 0

1. Đọc tầng 0, rồi **đúng phần** tầng 1 mà tầng 0 chỉ tới. Phần còn lại mở theo bảng "mở khi nào" hoặc tra theo mã khi việc
   cần tới.
2. File > ~30 KB (hoặc không rõ cỡ thì `wc -c` trước): `grep -n` tiêu đề (`^## `, `^### `) hoặc mã (`BI-`, `T07`, `RR-`, `R-`)
   rồi đọc đúng đoạn bằng offset / limit. Không đọc trọn — kể cả khi chỉ dẫn của repo ghi "đọc file X đầu tiên": chỉ dẫn đó nghĩa là đọc
   **phần đầu** của X (khối / mục mới nhất), không phải cả file. Đo cỡ **trước** khi Read, không phải sau (đo thử ở CE-10 2026-12-07: cả 4 lần đọc trọn handoff 125 KB).
3. Chỉ dẫn "đọc mục X" / mục tên "bắt đầu từ đây" ⇒ **kiểm ngày của mục X** (ngày ở tiêu đề, ngày trong mục, `git log -1 -- <file>`)
   trước khi coi là việc hiện hành. Mục cũ hơn khối handoff mới nhất mà không có ngày ⇒ nghi là lỗi thời, nói ra.
4. Dòng chỉ mục là **rút gọn, không thay mục đầy đủ**: sắp sửa vùng mà một dòng bẫy / `BI-` nói tới ⇒ mở mục chi tiết trước khi
   sửa.

## 4. Bản đồ tài liệu — "mở khi nào"

Sơ đồ file cho AI là **một bảng ở tầng 0**, không phải hình. Điều AI cần là *khi nào mở cái gì*; Mermaid / JSON không mang điều
kiện đó mà vẫn tốn token (sơ đồ hình cho **người** thì để ở README / `docs/`, tầng 2).

```markdown
## Mở khi nào
| File / mục | Mở khi |
|---|---|
| `docs/HANDOFF.md` — 1–3 khối đầu | đầu mỗi phiên |
| `docs/OPEN-ISSUES.md` — mục *Đang mở* | đầu phiên; khi chọn việc kế tiếp |
| `docs/REGRESSION-GUARD.md` `BI-n` | sắp sửa file nằm trong ma trận "đụng gì → test gì" |
| `docs/TRAPS.md` `Tnn` | việc chạm vùng một dòng bẫy nói tới |
| `docs/DECISIONS.md` `QĐ-x` | định đổi kiến trúc / thư viện / định dạng dữ liệu |
| `docs/archive/` | chỉ tra theo mã khi file khác trỏ tới |
```

Ba loại liên kết, đều viết bằng chữ: **mở khi** (việc → file, bảng trên), **chi tiết ở** (dòng chỉ mục → mục đầy đủ),
**thay bằng** (mục cũ → mục mới: dòng ⚠️ ở luật ghi 5, `THAY BẰNG QĐ-y` trong sổ quyết định). Bản đồ phải đúng với file thật:
sửa / dời / đổi tên tài liệu ⇒ sửa bảng trong cùng commit; đường dẫn gãy là lỗi như link gãy.

Riêng Claude Code, có thể nạp bẫy theo vùng code bằng `.claude/rules/<vùng>.md` có `paths:` hoặc `CLAUDE.md` ở thư mục con. Chỉ
dùng khi đã **thử hành vi** bằng phiên mới, và khi nội dung **dời hẳn** khỏi tầng 0 (không giữ hai bản phải đồng bộ); agent khác
không đọc cơ chế này.

## 5. Nén — làm gì, không làm gì

| Cách | Dùng? | Vì sao |
|---|---|---|
| Nén cấu trúc: tầng, thay-không-chồng, chỉ mục, trỏ-không-chép | **Có — cách chính** | giảm lớn mà kiểm được "không mất" |
| Câu gọn kiểu điện tín | Chỉ cho dòng chỉ mục, bullet handoff, ô bảng | luật thì giữ câu đủ, kèm **vì sao** — mất lý do thì phiên sau không biết khi nào được đảo |
| Bỏ dấu tiếng Việt | **Không** (với sổ tri thức) | mất nghĩa thật (`bao` = báo / bão / bảo / bao) — đúng loại lỗi hiểu sai cần tránh |
| Nén byte (gzip, base64) | **Không** | model đọc token, không đọc byte; base64 còn tăng token |
| Tóm tắt lịch sử thay bản gốc | **Không** | mất mà không ai phát hiện; tóm tắt chỉ được *thêm* làm chỉ mục, bản gốc nguyên văn ở tầng 3 |
| Viết tắt tự chế | **Không** | trừ mã ổn định (`BI-`, `QĐ-`, `RR-`, `T`, `R-`) có quy ước trong repo |

## 6. Chia file đã phình (dự án cũ) — chỉ khi được giao

Là việc mức **M** (chỉ tài liệu, revert được), mức **L** nếu có script / CI đọc nội dung file đó.

1. **Đo:** cỡ từng file tầng 0 / 1; ai đọc file (grep tên file trong `scripts/`, CI, hook). Có code đọc nội dung ⇒ không chia mù.
2. **Chốt bản gốc** `<rev>`; liệt kê neo bị nơi khác trích (`grep -rn "<file> mục"`, `grep -rn "<tiêu đề>"`).
3. **Cắt nguyên văn theo số dòng** từ `git show <rev>:<file>` bằng script ra file; không gõ lại, không tóm tắt. Chỉ viết tay: hướng
   dẫn đọc, bảng "mở khi nào", dòng chỉ mục (rút từ chính nội dung chi tiết).
4. **Kiểm không mất:** mọi dòng và mọi khối không rỗng của bản gốc có mặt nguyên văn ở đúng một file đích; neo còn; không có
   tham chiếu gãy **mới**; tầng 0 dưới trần. Đột biến chính phép kiểm (xoá một dòng, đổi một chữ số, xoá một dòng chỉ mục ⇒
   phải đỏ; đổi CRLF ⇒ vẫn xanh).
5. **Câu bẫy:** 10–20 câu mà bản cũ trả lời được (lệnh chạy, bẫy hay gặp, số nền) ⇒ vẫn tra được từ tầng 0 + chỉ dẫn.
6. Gắn phần **còn sống** của phép kiểm (chỉ mục ↔ chi tiết khớp hai chiều, tham chiếu tồn tại, trần cỡ) vào lệnh check của repo;
   phần "so với bản gốc" chỉ chạy lúc chia.
7. Ghi đường lùi một lệnh trong commit: `git checkout <rev> -- <các file>` + xoá file mới.
8. Tuỳ chọn, tốn token, hỏi trước: phiên mới làm cùng một việc với bản cũ và bản mới, so hành vi.

Sai đã gặp khi chia: chỉ dẫn mới trỏ vào mục tên "Việc tiếp theo — bắt đầu từ đây" mà thực ra là việc của nhiều tháng trước, đã lỗi thời ⇒ luật đọc 3.

## 7. Cuối phiên (pha 5)

Chạy `node scripts/context-check.js` (xem đầu file script: `--tier0`, `--max-lines`, `--max-bytes`, `--handoff`, `--handoff-blocks`,
`--handoff-bytes`, `--index-file`, `--detail-file`, `--id-re`). **Khối handoff** theo script = cụm dòng `>` liền nhau mà dòng đầu có ngày
trong đoạn in đậm (`**2026-12-07 · …**` hay `**PHIÊN 06/12 — …**`). Repo đặt trần khác ⇒ truyền tham số, đừng sửa script.

- Tầng 0 còn dưới trần? Vượt ⇒ dời theo mục 2, hoặc báo nếu cần chủ dự án quyết.
- Handoff quá 3 khối / 20 KB ⇒ dời khối cũ (luật ghi 2).
- Thêm / dời / đổi tên tài liệu ⇒ bảng "mở khi nào" đã sửa cùng commit.
