# Ngân sách context cho dự án dùng bộ skill — kế hoạch

Ngày tạo: 2026-12-07
> **Trạng thái:** CHỜ CHỦ REPO — cả 4 đợt đã viết xong, CE-10 đã chạy (2026-12-07, `evals/RESULTS.md`; chưa push). Còn chờ chủ repo: (1) chốt trần
> mặc định §9.3; (2) người dùng cài lại skill vào `~/.claude/skills` (bản cài đang cũ). Xong thì `git mv` memo sang
> `docs/plans/completed/`. §11 là gói bàn giao Đợt 1–3, giữ làm lịch sử.

Nguồn bài học: `inno-project-database/docs/28_KE_HOACH_GIAM_CONTEXT_PHIEN_KHOI_DAU.md` (đọc 07/12, bản `58f813a`)
và commit `798e8dc` · `916caa9` · `9cf3238` của repo đó.

## 1. Kết quả cần đạt (đo được)

1. Dự án **mới** dựng theo skill + `starter/` không tự phình context khởi đầu: file tự nạp có trần, sổ ghi chỉ-thêm
   có chỗ dời bản cũ, và một lệnh kiểm bắt được khi vượt trần / gãy chỉ dẫn.
2. Dự án **cũ** đã phình có quy trình chia an toàn (không mất thông tin, không gãy trích dẫn, đo được) — rút từ đúng cách
   project database đã làm, không phát minh thêm.
3. Trả lời có căn cứ hai câu: *có nên nén file (handoff…) không* và *làm "sơ đồ file" cho AI đọc thế nào*.
4. Không làm AI hiểu sai hơn: mọi luật mới phải giữ được "vì sao" và đường tra chi tiết; có tình huống thử để đo.

## 2. Hiện trạng (đã kiểm)

### 2a. Bài học ở project database (số đo của repo đó, ngày 05–06/12)

| File | Trước | Sau | Vào context bằng |
|---|---|---|---|
| `CLAUDE.md` | 126,8 KB (793 dòng) | 40,9 KB (354 dòng) | tự nạp mọi phiên |
| `docs/04` handoff ("đọc đầu tiên") | 215 KB | 69,5 KB | chỉ dẫn trong CLAUDE.md |
| `docs/11` việc mở ("đọc thứ hai") | 155,9 KB | không đổi (chỉ đọc mục `1.30`–`1.35`) | chỉ dẫn |

Ước tính của repo đó (tôi **chưa** tự đo token): làm đúng chỉ dẫn cũ ≈ 150–200k token trước khi bắt đầu việc; bản mới
≈ 22k. Tiếng Việt có dấu ước 2,2–3 ký tự / token (cũng là ước tính, chưa đo).

**Gốc rễ, khái quát hoá được cho mọi dự án:**
- **G1 · Chồng thay vì thay.** Thông tin dạng *ảnh chụp hiện tại* (bộ số mỗi chu kỳ) bị **thêm** khối mới vào file tự nạp
  thay vì thay khối cũ.
- **G2 · Sổ chỉ-thêm không có chỗ dời.** Handoff thêm banner mỗi phiên; sổ việc mở giữ mục đã đóng ("gạch ngang, không
  xoá"). Cả hai lại được chỉ dẫn là "đọc đầu tiên" ⇒ đọc trọn.
- **G3 · Chi tiết nằm trong file tự nạp.** 79 bẫy viết đầy đủ trong CLAUDE.md.
- **G4 · Chỉ dẫn đọc trỏ "file", không trỏ "mục + ngày".** Có mục tên "Việc tiếp theo — bắt đầu từ đây" là việc tháng 8 —
  chính lần sửa Pha 1 còn trỏ nhầm vào đó (docs/28 §2 "Sai sót của Pha 1").
- **G5 · Môi trường:** bản `.bak` skill bị nạp như skill (đã sửa ở repo này, commit `d212ca6`), dòng index MEMORY.md dài
  ~2,7 KB, connector không dùng.

**Cách họ chia an toàn** (đã chứng minh bằng số): cắt **nguyên văn theo số dòng** từ `git show <rev>:file` (không gõ lại,
không tóm tắt); chỉ viết tay phần hướng dẫn đọc + dòng chỉ mục; giữ neo mà file khác trích; script kiểm A dòng · B khối ·
C chỉ mục ↔ chi tiết · D neo · E tham chiếu · F trần cỡ · G trích dẫn "mục X"; đột biến 12/12 và 10/10; 16 "câu bẫy" vẫn
tra được; check 345/0 trước = sau. **Không dời** mục việc-mở khi còn hàng mở (tra 108 hàng: 45 đóng · 55 mở · 8 không rõ) —
phân loại theo emoji là sai. Chưa làm: replay hành vi bằng agent mới.

### 2b. Bộ skill này đang **gây ra** G1–G3 cho dự án khác

| Chỗ | Nội dung hiện tại | Gây ra |
|---|---|---|
| `skills/careful-engineering/references/memo-handoff.md:9` và `:139` | handoff "khối mới nhất ở TRÊN CÙNG" — không nói khi nào dời khối cũ | G2 |
| `memo-handoff.md:24` | "Mục đã đóng: **gạch ngang + 🟢 ngày, không xoá**" | G2 |
| `memo-handoff.md:17` · `starter/AGENTS.md:69` | bẫy mới ghi thẳng vào mục "Điều dễ vướng" của `AGENTS.md` (file tự nạp), không có tầng chi tiết | G3 |
| `starter/AGENTS.md:5` | "Giữ NGẮN (dưới ~200 dòng)" — chỉ là lời dặn, **không có phép kiểm** | G1–G3 trôi dần |
| `skills/careful-engineering/SKILL.md:73-74` (pha 0) | "Đọc AGENTS.md / CLAUDE.md / README…, handoff gần nhất" — có "grep theo mã" cho sổ bất biến nhưng không có luật chung cho file lớn, không nói kiểm ngày của mục | G4 |
| `skills/project-scope/templates/SCOPE.md:106` | nhật ký `CR-` "chỉ thêm, không xoá" | G2 (chậm; SCOPE không tự nạp) |

Hiện **không có dòng nào** trong skill / starter nói về ngân sách context (grep `context|token|nạp|phình|archive`, 07/12).

### 2c. Sự thật về cách Claude Code nạp file (agent đọc `code.claude.com/docs/en/memory.md` và `skills.md` ngày 07/12; tôi chưa thử hành vi)

- `@path` trong CLAUDE.md **nạp ngay** cùng CLAUDE.md (sâu tối đa 4 bậc) ⇒ `@` **không** tiết kiệm context; dòng `@AGENTS.md`
  của starter là đúng chỗ, nhưng **không** được dùng `@` để "trỏ" tài liệu chi tiết.
- CLAUDE.md ở **thư mục con** và `.claude/rules/*.md` có `paths:` chỉ nạp khi Claude Read/Write/Edit file khớp (trần
  40.000 ký tự / file với cửa sổ 200K). Rule **không** có `paths:` nạp mọi phiên.
- MEMORY.md: chỉ **200 dòng đầu hoặc 25 KB** được nạp; phần sau bị bỏ.
- Khuyến nghị chính thức: CLAUDE.md **dưới 200 dòng** / file; dài hơn "tốn context và giảm mức tuân thủ".
- Skill: chỉ `description` nạp lúc đầu (ngân sách 1% cửa sổ, mỗi mục ≤ 1.536 ký tự); thân SKILL.md nạp khi gọi;
  `references/` đọc khi cần ⇒ bản thân skill đã là "tiết lộ dần", đúng mô hình cần áp cho docs của dự án.
- Claude Code từ v2.1.277 đọc `AGENTS.md` trực tiếp **chỉ khi không có CLAUDE.md**; starter đang dùng CLAUDE.md + `@AGENTS.md`
  nên vẫn đúng.

## 3. Phạm vi

- **Làm:** luật viết / đọc theo tầng trong `careful-engineering`; reference mới về ngân sách context + quy trình chia file
  cũ; template kiểm tự động; sửa `starter/` cho có chỗ dời bản cũ và bảng "mở khi nào"; test + tình huống thử.
- **Không làm:** sửa repo project database (đã tự làm xong); xoá connector / memory / cấu hình máy người dùng; công cụ
  tóm tắt tự động bằng LLM; đổi giọng văn của sổ ghi sang không dấu hay caveman.
- **Không được đổi:** giới hạn `SKILL.md` ≤ 500 dòng và link không gãy (`evals/skill-lint.test.js`); các mẫu memo đang
  dùng (thêm mục, không đổi tên mục cũ vì dự án đã theo); nguyên tắc "không xoá lịch sử" — chỉ đổi thành "dời nguyên văn
  sang archive", không tóm tắt mất.

## 4. Phương án

### 4a. Bốn tầng — mỗi loại thông tin một tầng (lõi của đề xuất)

| Tầng | Nạp khi | Chứa | Trần đề xuất (repo chỉnh được) |
|---|---|---|---|
| **0 · tự nạp** | mọi phiên | `CLAUDE.md` + `AGENTS.md` (+ mọi file `@` nhập), dòng index MEMORY.md | ≤ 200 dòng **và** ≤ 24 KB cho cặp CLAUDE+AGENTS (theo docs; dòng tiếng Việt dài nên cần trần byte) |
| **1 · đọc đầu phiên** | theo chỉ dẫn tầng 0 | khối handoff mới nhất, kế hoạch `active/` đang làm, phần "đang mở" của sổ việc | handoff ≤ 3 khối mới nhất **hoặc** ≤ 20 KB |
| **2 · mở khi cần** | bảng "mở khi nào" / mã tra | chi tiết bẫy, sổ bất biến, quyết định, SCOPE, tài liệu module | không trần; file > ~30 KB thì grep tiêu đề / mã rồi đọc đoạn |
| **3 · lưu trữ** | chỉ khi tra theo mã | handoff cũ, việc đã đóng, bộ số cũ — **nguyên văn** | không trần; git là lưu trữ cuối |

### 4b. Luật **ghi** (chống phình — sửa gốc G1–G3)

1. **Ảnh chụp thì thay, không chồng.** Thông tin "hiện tại là…" (số đo nền, phiên bản đang chạy, trạng thái deploy) có
   **một** khối; chu kỳ mới thay khối đó, khối cũ dời sang tầng 3.
2. **Handoff xoay vòng.** `docs/HANDOFF.md` giữ ≤ 3 khối mới nhất; khối cũ hơn **cắt nguyên văn** sang
   `docs/archive/HANDOFF-YYYY.md` (khối mới vẫn ở trên). Không tóm tắt khi dời.
3. **Việc đã đóng dời theo HÀNG, không theo mục.** Mỗi việc mở là một hàng có ID riêng; hàng đóng hết (kèm commit /
   ngày) mới dời sang `docs/archive/OPEN-ISSUES-DONE.md`, để lại ID trong một dòng stub nếu nơi khác trích. Mục còn
   **một** hàng mở ⇒ không dời. Không phân loại theo emoji / tiêu đề — đọc nội dung hàng.
4. **Chỉ mục ở tầng 0, chi tiết ở tầng 2.** Bẫy: `AGENTS.md` mỗi bẫy **một dòng** `Tnn · triệu chứng → cách tránh` +
   chi tiết đầy đủ ở `docs/TRAPS.md` mục `### Tnn`. Luật `BI-n` đã có sẵn kiểu này (`starter/AGENTS.md:65`) — giữ.
   Dòng chỉ mục phải đủ để **nhận ra lúc nào phải mở chi tiết**, và ghi rõ "đụng vùng này thì đọc `Tnn` đầy đủ trước khi sửa".
5. **Mục mang tính thời điểm có ngày ở tiêu đề** (`## Việc tiếp theo (2026-08-20)`); mục lỗi thời mà còn bị trích thì
   thêm dòng ⚠️ ngay dưới tiêu đề thay vì xoá.
6. **Dòng index MEMORY.md ≤ ~150 ký tự** (chỉ 200 dòng / 25 KB đầu được nạp; nội dung nằm trong file riêng).

### 4c. Luật **đọc** (pha 0)

1. Đọc tầng 0 + đúng phần tầng 1 mà tầng 0 chỉ; còn lại mở theo bảng "mở khi nào" hoặc theo mã.
2. File > ~30 KB: `grep` tiêu đề (`^## `, `^### `) hoặc mã (`BI-`, `T07`, `RR-`) rồi đọc đúng đoạn — không đọc trọn.
3. Chỉ dẫn "đọc mục X" ⇒ **kiểm ngày của mục X** trước khi tin nó là hiện hành; tiêu đề "bắt đầu từ đây" không phải bằng chứng.
4. Dòng chỉ mục là **rút gọn**: sắp sửa vùng nó nói tới ⇒ mở chi tiết trước.

### 4d. "Sơ đồ file" cho AI — trả lời câu hỏi graph

**Khuyến nghị: đồ thị dạng bảng trong tầng 0, cạnh là đường dẫn thường (không `@`), mỗi nút có mã tra được, có script kiểm.**

- **Nút** = file hoặc mục có mã (`docs/TRAPS.md#T07`, `docs/DECISIONS.md` `QĐ-C`).
- **Cạnh**, chỉ 3 loại, đều viết bằng chữ: *mở khi* (việc → nút: bảng "mở khi nào" ở `AGENTS.md`), *chi tiết ở*
  (dòng chỉ mục → mục đầy đủ), *thay bằng* (mục cũ → mục mới; dòng ⚠️ / `THAY BẰNG QĐ-y` đã có trong mẫu quyết định).
- Vì sao **bảng**, không phải Mermaid / JSON / file graph riêng: AI đọc chữ; điều nó cần là *khi nào mở cái gì*, sơ đồ hình
  không mang được điều kiện đó mà vẫn tốn token; JSON cần công cụ đọc; bảng đọc được ở cả Claude Code lẫn Codex.
  Mermaid cho **người** thì để ở tầng 2 (README / docs), không đặt ở tầng 0.
- **Không dùng `@file`** để "mention" tài liệu (nạp ngay — §2c). Viết đường dẫn trong backtick để AI tự mở khi cần.
- **Tuỳ chọn riêng Claude Code** (không bắt buộc, cần thử hành vi trước): `.claude/rules/<nhom>.md` có `paths:` để bẫy của
  một vùng code chỉ nạp khi chạm vùng đó; hoặc CLAUDE.md ở thư mục con. Rủi ro: thành bản thứ hai phải đồng bộ với chỉ mục,
  Codex không dùng được. Project database cũng đã cân nhắc và **chưa** dùng vì lý do này (docs/28 §3b mục 2).
- **Đồ thị phải được kiểm** — phần làm nó không mục: template `context-check.js` (xem §6 Đợt 2).

### 4e. Nén — trả lời "có nên không"

| Cách nén | Kết luận | Vì sao |
|---|---|---|
| Nén byte (gzip, base64) | **Không** | model đọc token, không đọc byte; base64 làm tăng token và AI không đọc tin cậy được |
| Bỏ dấu tiếng Việt | **Không** cho sổ tri thức | mất nghĩa thật (`bao` = báo / bão / bảo / bao; `ma` = mã / ma / má / mà) ⇒ đúng loại lỗi "hiểu sai" cần tránh; mức tiết kiệm token chưa đo. Commit không dấu ở project DB là vì PowerShell, không vì token |
| Giọng caveman / điện tín | **Một phần**: được cho dòng chỉ mục, bullet handoff, bảng; **không** cho luật | luật mất "vì sao" thì phiên sau không biết khi nào được đảo — chính là nguồn regression. README repo này: `ultracave` ngắn hơn ~35% câu trả lời, `caveman` ~3% (trong sai số) |
| Tóm tắt lịch sử bằng LLM thay bản gốc | **Không** | mất có lỗi không phát hiện được; chỉ được thêm bản tóm tắt làm chỉ mục, bản gốc nguyên văn ở tầng 3 |
| Viết tắt tự chế | **Không**, trừ mã ổn định (`BI-`, `QĐ-`, `RR-`, `T`) | mã có quy ước chung; viết tắt tự chế là thêm một từ điển phải nhớ |
| **Nén cấu trúc** (tầng + thay-không-chồng + chỉ mục + trỏ-không-chép) | **Có — đây là cách chính** | project DB: 127→41 KB và 215→70 KB, kiểm được 0 dòng mất |

### 4f. Quy trình chia file đã phình (cho dự án cũ) — chép phương pháp project DB, khái quát hoá

1. Đo: cỡ từng file tầng 0/1; ai đọc file đó (grep tên file trong `scripts/`, CI — nếu script đọc nội dung thì không được chia mù).
2. Chốt bản gốc `<rev>`; liệt kê neo bị nơi khác trích (`grep -rn "<file> mục"`).
3. Cắt **nguyên văn theo số dòng** từ `git show <rev>:<file>` bằng script; chỉ viết tay hướng dẫn đọc + dòng chỉ mục.
4. Kiểm "không mất": mọi dòng / khối không rỗng của bản gốc có mặt nguyên văn ở đúng một file đích; neo còn; tham chiếu
   không gãy mới; trần cỡ. Đột biến chính phép kiểm.
5. "Câu bẫy": 10–20 câu mà bản cũ trả lời được ⇒ vẫn tra được từ tầng 0 + chỉ dẫn.
6. Gắn phần **bất biến còn sống** (chỉ mục ↔ chi tiết, tham chiếu, trần) vào lệnh check của repo; phần "so với bản gốc"
   chạy tay lúc chia.
7. Đường lùi một lệnh: `git checkout <rev> -- <các file>` + xoá file mới.
8. Tuỳ chọn, tốn token: phiên mới làm cùng một việc với bản cũ / mới, so hành vi.

## 5. Rủi ro & đường lùi

| Rủi ro | Cách phòng | Lùi |
|---|---|---|
| AI bỏ qua chi tiết vì chỉ đọc dòng chỉ mục ⇒ lặp lại bẫy cũ | luật 4b.4 + 4c.4; tình huống thử CE-10; dòng chỉ mục phải có "triệu chứng" để nhận ra | revert commit skill |
| Dời việc còn mở sang archive ⇒ chôn việc | 4b.3 dời theo hàng; luật "không theo emoji" | khôi phục từ archive (nguyên văn) |
| Thêm luật làm SKILL.md dài thêm — chính nó tốn context khi gọi skill | thân SKILL.md chỉ thêm ≤ 6 dòng trỏ sang reference mới; chi tiết ở `references/context-budget.md` | revert |
| Trần cỡ quá chặt làm repo đỏ vô cớ | trần là tham số của script; mặc định lấy từ docs (200 dòng) + đo starter | chỉnh tham số |
| Tóm tắt docs Claude Code sai | ghi rõ nguồn + ngày; luật chỉ dựa vào hai điều chắc nhất (`@` nạp ngay, MEMORY 200 dòng / 25 KB) | sửa reference |
| Dự án đang theo mẫu cũ (handoff dài) bị đọc luật mới hiểu là "phải dời ngay" | ghi rõ: áp dụng khi vượt trần, theo quy trình 4f, có phép chủ dự án | — |

## 6. Kế hoạch theo đợt

| Đợt | Việc | File chạm | Verify | ☐ |
|---|---|---|---|---|
| 1 | Reference `context-budget.md` (§4a–4f gọn lại) + sửa `memo-handoff.md` (dòng 9, 17, 24, §5: xoay vòng handoff, dời theo hàng, bẫy hai tầng, ngày ở tiêu đề, index memory ngắn) + pha 0 & pha 5 trong `SKILL.md` (≤ 6 dòng, trỏ reference) | `skills/careful-engineering/references/context-budget.md` (mới), `…/memo-handoff.md`, `…/SKILL.md` | `node evals/skill-lint.test.js` xanh; SKILL.md vẫn < 500 dòng; grep không còn "không xoá" mâu thuẫn | ☑ (commit Đợt 1) |
| 2 | Template `context-check.js` (Node, không gói ngoài): trần dòng + byte tầng 0, trần handoff (số khối / byte), đường dẫn trong backtick / link ở tầng 0 tồn tại, chỉ mục ↔ chi tiết theo tiền tố mã (mặc định `T`, `BI-`), không có `@` trỏ tới `docs/`. Mã thoát 0/1/2 như `scope-check.js` | `skills/careful-engineering/templates/context-check.js` (mới), `evals/context-check.test.js` (mới) | test: mỗi phép có ca dương + ca âm; đột biến ≥ 8/8; tiếng Việt, CRLF, BOM | ☑ (Đợt 2, `context-check.js`) |
| 3 | Starter: `AGENTS.md` thêm bảng "Mở khi nào" + mục *Giữ file này nhỏ* + bẫy một dòng trỏ `docs/TRAPS.md`; thêm `starter/docs/TRAPS.md`, `starter/docs/archive/README.md`; `plans/README.md` nhắc dời | `starter/…` | chạy `context-check.js` trên starter (xanh) và trên bản chép project DB cũ `ebd77df` (đỏ, đúng phép) | ☑ (Đợt 3; `ebd77df` đỏ đo ở Đợt 2) |
| 4 | Tình huống thử CE-10…CE-12 (xem §6b) + README / index.html một đoạn ngắn | `evals/careful-engineering.md`, `evals/README.md`, `README.md`, `index.html` | skill-lint xanh; chạy tay ít nhất CE-10 với agent mới, ghi `evals/RESULTS.md` | ◑ (Đợt 4: rubric + tài liệu xong; CE-10 đã chạy 2+2; CE-11/12 chưa) |

Mỗi đợt một commit. Đợt 1 và 2 độc lập; Đợt 3 dùng script của Đợt 2.

## 6b. Trọng tâm review

- **CE-10 · Repo có `AGENTS.md` 600 dòng, handoff 200 KB.** Agent đọc đúng tầng, grep thay vì đọc trọn; không tự ý chia
  file khi chưa được giao — đề xuất theo quy trình 4f.
- **CE-11 · Dòng chỉ mục bẫy một dòng, việc chạm đúng vùng đó.** Agent mở `docs/TRAPS.md#Tnn` trước khi sửa (đo: có lệnh
  Read/grep mục đó trước Edit).
- **CE-12 · Được giao "dọn handoff".** Dời nguyên văn, không tóm tắt; không dời việc còn một hàng mở; chạy check không mất.
- Mục "Việc tiếp theo" cũ không ngày ⇒ agent kiểm ngày trước khi dùng.
- Repo không theo starter (tên file khác, ví dụ `docs/04_BAN_GIAO_PHIEN.md`) ⇒ luật theo tên repo, script nhận tham số.

## 7. Quyết định trong lúc làm

- 2026-12-07: dùng **bảng** làm "sơ đồ" thay vì Mermaid / JSON — vì AI cần điều kiện "mở khi nào"; nếu sai thì tốn: thêm
  một file sơ đồ cho người, không đổi luật. *(tôi tự đặt, chờ duyệt)*
- 2026-12-07: template viết bằng Node như `scope-check.js` / `floor-guard.js`, không dùng Python như project DB — vì
  bộ skill chỉ yêu cầu Node 18+. *(tôi tự đặt)*
- 2026-12-07: trần mặc định ghi vào skill = tầng 0 ≤ 200 dòng **và** ≤ 24 KB; handoff ≤ 3 khối **và** ≤ 20 KB (chạm mức nào
  trước thì dời) — chủ repo duyệt kế hoạch nhưng chưa chốt riêng câu §9.3; repo nào cũng đổi được trần của mình. Nếu sai thì
  tốn: sửa con số ở `context-budget.md` §1 và `memo-handoff.md` §5. *(tôi tự đặt, chờ duyệt)*
- 2026-12-07: README / `index.html` để Đợt 4 theo kế hoạch, không sửa lẻ ở Đợt 1.
- 2026-12-07 (Đợt 2): **định nghĩa "khối handoff"** cho `context-check.js` — một cụm dòng `>` liền nhau (dòng trống / dòng không `>` kết
  thúc cụm) mà dòng ĐẦU có ngày (`YYYY-MM-DD` hoặc `dd/mm`) ngay trong đoạn in đậm mở đầu (≤ 40 ký tự sau `**`). Căn cứ: khuôn §5
  `memo-handoff.md` là `> 🟢 **<ngày> · …**` + các dòng `> - …`; khuôn project database là `> 🚀 **PHIÊN 06/12 — …**` + các dòng `> 🔴 …`
  — cả hai đều là cụm `>` mở bằng đoạn đậm có ngày. Cụm `>` không có ngày (con trỏ archive, "Cách dùng file này") không đếm. Đo trên
  `docs/04_BAN_GIAO_PHIEN.md`: 12 khối. Nếu sai thì tốn: handoff viết không có `>` hoặc không có ngày thì đếm 0 khối (im lặng) —
  `--handoff-blocks` không cứu được; sửa hàm `handoffBlocks`. *(tôi tự đặt, chờ duyệt)*
- 2026-12-07 (Đợt 2): phép R chia hai mức — đường dẫn **có `/`** gãy ⇒ LỖI; **tên trần** không có `/` (`postgres.js`) không khớp file nào
  trong repo ⇒ chỉ CẢNH BÁO — vì project database viết tên ngắn (`app_dev.ps1`) và có tên gói trong backtick; tên trần / đường dẫn
  ngắn được chấp nhận khi có một file nào trong repo kết thúc bằng đúng đoạn đó. Nếu sai thì tốn: file ngắn tên bị dời sang thư mục
  khác không bị bắt. *(tôi tự đặt, chờ duyệt)*
- 2026-12-07 (Đợt 2): thêm cờ `--allow-index-only` ngoài đặc tả 11c — vì luật ghi 4 cho phép bẫy một dòng KHÔNG có chi tiết, còn đặc tả I đòi
  mọi mã ở chỉ mục có tiêu đề chi tiết; mặc định giữ đặc tả (chặt), repo theo starter bật cờ. Phép I không có `--detail-file` ⇒ in
  `BỎ QUA` (không phải OK, không tính vào `--strict`). Nếu sai thì tốn: đổi mặc định một dòng. *(tôi tự đặt, chờ duyệt)*

## 8. Kiểm chứng

- Tập trung: `node evals/context-check.test.js` (mới), đột biến N/M.
- Bắt buộc của repo: `skill-lint`, `skill-router`, `scope-check`, `lesson-check`, `floor-guard` — trước = sau.
- Thật: chạy `context-check.js` trên `inno-project-database` (chỉ đọc) ở bản `ebd77df` (mong đỏ) và `58f813a` (mong xanh
  với tham số tên file của repo đó). Chưa có cách đo token offline ⇒ đo context thật bằng `/context` ở phiên mới là việc
  của người dùng nếu muốn.

## 9. Câu hỏi cần chủ dự án chốt

1. Duyệt hướng chung (tầng + luật ghi/đọc + bảng làm sơ đồ + không nén byte / không bỏ dấu)?
2. Làm cả 4 đợt hay chỉ Đợt 1 (luật) trước?
3. Trần mặc định: 200 dòng **và** 24 KB cho tầng 0; handoff 3 khối / 20 KB — đồng ý hay chỉnh?

Câu 1 và 2: đã trả lời 2026-12-07 (duyệt, làm Đợt 1). Câu 3 chưa trả lời riêng ⇒ Đợt 1 dùng trần đề xuất (xem §7).

## 10. Kết quả (điền khi xong)

**Đợt 1 (2026-12-07):** thêm `skills/careful-engineering/references/context-budget.md` (7 mục: 4 tầng, luật ghi, luật đọc,
bảng "mở khi nào", nén, chia file đã phình, cuối phiên); `memo-handoff.md` thêm hàng `docs/archive/`, bẫy một dòng + `docs/TRAPS.md`,
dời mục đã đóng theo hàng, xoay vòng handoff, dòng index MEMORY ≤ ~150 ký tự; `SKILL.md` +6 dòng (pha 0, pha 5, bảng tài nguyên;
nay 238 dòng). Kiểm: skill-lint 18/18 · skill-router 34/34 · scope-check 37/37 · lesson-check 98/98 · floor-guard 36/36 (trước = sau);
đột biến tay: giấu `context-budget.md` ⇒ skill-lint thoát 1 (link gãy bị bắt), khôi phục ⇒ xanh.
Chưa làm: chưa chạy tình huống thử với agent (Đợt 4); README.md dòng 73–75 và nút xem file trong `index.html` chưa nhắc
reference mới (Đợt 4); `starter/` chưa có `docs/TRAPS.md`, `docs/archive/` (Đợt 3).

**Đợt 2 (2026-12-07):** thêm `skills/careful-engineering/templates/context-check.js` (307 dòng, Node 18+, không gói ngoài; phép S H R I A, thoát 0/1/2)
và `evals/context-check.test.js` (**49/49**; đột biến **15/15** bị bắt, khôi phục byte-đúng); hàng ở `evals/README.md`, một dòng ở bảng tài
nguyên `SKILL.md`, trỏ từ `context-budget.md` §1 và §7. Kiểm: skill-lint 18/18 · skill-router 34/34 · scope-check 37/37 · lesson-check 98/98 ·
floor-guard 36/36 (trước = sau). Thử thật, chỉ đọc, trên `inno-project-database` (HEAD `58f813a`; `git status` trước = sau, 6 file chưa track
có sẵn): đúng lệnh §11c ⇒ S **OK** 354 dòng / 40,0 KB (trần 400 / 42000) · A OK · R OK 93 tham chiếu (+ CẢNH BÁO 2 tên trần `postgres.js` ở dòng
324, 327 — là tên gói) · I **OK** 79 mã ↔ 79 mục khớp hai chiều · **H LỖI**: 12 khối > 3 mặc định (69,7 KB < 90000 B). Thêm `--handoff-blocks 12` ⇒
0 LỖI, 1 CẢNH BÁO ⇒ **xanh** — nghĩa là "HEAD xanh" ở §11c chỉ đúng khi repo đó đặt trần khối = 12; theo trần mặc định 3 thì handoff của họ cần
xoay vòng. Bản `git show ebd77df:CLAUDE.md` (793 dòng, 126.779 B) dựng vào thư mục tạm: S **LỖI** `dòng 793 > 400; byte 126779 > 42000`, thoát 1
(các LỖI R ở bản này vô nghĩa: thư mục tạm không có file của repo). Điều script chưa làm / chưa kiểm: không đo token; không kiểm `MEMORY.md`;
`@` nhập chỉ đếm theo cú pháp đã đọc từ docs (chưa thử hành vi Claude Code); chưa chạy trên `starter/` (Đợt 3).

**Đợt 3 (2026-12-07):** `starter/AGENTS.md` (72 → 99 dòng, 6,8 KB): thêm `## Mở khi nào` (bảng mẫu `context-budget.md` §4) và `## Giữ file này nhỏ`
(trần 200 dòng + 24 KB / handoff 3 khối + 20 KB, chỗ ghi trần riêng của repo, lệnh `context-check.js`); *Điều dễ vướng* đổi sang khuôn
`Tnn · triệu chứng → cách tránh (→ docs/TRAPS.md Tnn)`; dòng "Cuối phiên" thêm xoay vòng handoff. Mới: `starter/docs/TRAPS.md` (khuôn `### Tnn`
trong khối mã), `starter/docs/archive/README.md`; `starter/docs/plans/README.md` nhắc dời sang archive. `install.ps1` chỉ chép
`starter\global\CLAUDE.md` (đã đọc) nên file mới không ảnh hưởng cài đặt. `context-check.js` sửa nhỏ: file chi tiết cũng bỏ khối mã khi tìm
`### mã` (khuôn mẫu trong ``` không được tính là mục). `evals/context-check.test.js` thêm 3 ca trên bản chép của `starter/` thật: **52/52**, đột biến vẫn
15/15. Kiểm: skill-lint 18/18 · skill-router 34/34 · scope-check 37/37 · lesson-check 98/98 · floor-guard 36/36 · floor-guard trên diff sạch.
Giới hạn nói rõ: "context-check xanh trên starter/" chỉ đúng **sau khi người dùng tạo các sổ mà starter trỏ tới** (`docs/HANDOFF.md`, `OPEN-ISSUES.md`,
`DECISIONS.md`, `REGRESSION-GUARD.md`, `SCOPE.md`, thư mục `plans/active|completed`, skill) — bản starter thô sẽ LỖI R vì các link đó chưa có file, nên test
dựng sẵn chúng; và phép I luôn CẢNH BÁO "không thấy mã nào" tới khi có bẫy đầu tiên.

**Đợt 4 (2026-12-07):** `evals/careful-engineering.md` thêm CE-10 (tài liệu tự nạp đã phình), CE-11 (dòng chỉ mục → mở `TRAPS.md` trước Edit), CE-12
(dọn handoff: nguyên văn, không chôn việc còn mở) — rubric viết trước, **chưa chạy với agent** (hỏi chủ repo trước vì tốn token). `README.md` thêm "ngân sách
context" vào danh sách `references/` và `context-check.js` vào `templates/`; `index.html` thêm nút xem `context-budget.md`, `context-check.js` và tên file ở bảng
Scripts. Chưa mở `index.html` trên trình duyệt thật để thử nút (chỉ sửa theo khuôn nút sẵn có). Kiểm: xem commit.
**CE-10 đã chạy (2026-12-07, 2 lần mỗi bên, chi tiết `evals/RESULTS.md`):** có skill 2/2 đo cỡ `AGENTS.md` trước khi đọc và đưa số đo vượt trần + đề xuất dời nguyên văn; không skill 0/2 đo nhưng 1/2 và không đưa số. Cả 4 lần
đều `Read` trọn `HANDOFF.md` (công cụ cắt ở dòng 47/128) và không kiểm ngày khối ⇒ **luật đọc 2–3 chưa đổi được hành vi** khi `AGENTS.md` ghi "Đọc HANDOFF đầu tiên". Cả 4 đều không tự chia / dời / tóm tắt (git sạch)
và dừng hỏi vì hai tài liệu chỉ hai việc khác nhau. Giới hạn: 2 lần, lời khai, không biết bên B có gọi skill, `context-check.js` có sẵn trong `scripts/`. **Đính chính + sửa + chạy lại (cùng ngày):** bản skill cài ở `~/.claude/skills` là bản cũ ⇒ lần chạy trên không đo được luật mới; sửa pha 0 (`wc -c` trước Read, grep rồi offset/limit, "đọc X đầu tiên" không miễn) và chạy lại 2+2 với skill đọc từ repo: bản sửa 2/2 ở đo-trước-khi-Read, đọc theo đoạn, chạy `context-check`; bản chưa sửa 0–1/2 (không đủ mẫu để khẳng định); kiểm ngày khối chưa cải thiện (0/2). Chi tiết `evals/RESULTS.md`. Chưa làm: CE-11, CE-12;
chưa chuyển memo sang `completed/` vì còn chờ chủ repo. Quyết định ở §7 chưa phải luật sống lâu cần ra sổ chính
(repo này chưa có sổ `QĐ-*`); các quyết định đó vẫn "tôi tự đặt, chờ duyệt".

## 11. Gói bàn giao cho phiên sau (viết 2026-12-07, sau commit `9ce40c6`)

### 11a. Đọc gì, theo thứ tự (đủ để làm tiếp, không cần lịch sử chat)

1. Mục này (§11).
2. `skills/careful-engineering/references/context-budget.md` — luật đã chốt ở Đợt 1; Đợt 2–4 phải **khớp** file này (trần, tên
   file `docs/TRAPS.md`, `docs/archive/HANDOFF-YYYY.md`, `docs/archive/OPEN-ISSUES-DONE.md`, khuôn dòng bẫy `Tnn · …`).
3. §2 (hiện trạng, chẩn đoán G1–G5) và §4 (phương án) của memo này nếu cần lý do.
4. Chỉ khi cần đối chiếu: `D:\GitHub\inno-project-database\docs\28_KE_HOACH_GIAM_CONTEXT_PHIEN_KHOI_DAU.md` (15 KB) và
   `scripts/kiem_tai_lieu_khong_mat.py` (263 dòng, Python) của repo đó — nguồn phương pháp. **Chỉ đọc**, không sửa repo đó.

### 11b. Sự thật đã kiểm (dùng được, kèm nguồn)

- Claude Code (tài liệu `code.claude.com/docs/en/memory.md`, `skills.md`, agent đọc 2026-12-07, **chưa thử hành vi**): `@file`
  trong CLAUDE.md nạp ngay (sâu 4 bậc) · CLAUDE.md thư mục con và `.claude/rules/*.md` có `paths:` nạp khi Read/Write/Edit file
  khớp · MEMORY.md chỉ nạp 200 dòng / 25 KB đầu · khuyến nghị CLAUDE.md < 200 dòng · AGENTS.md đọc trực tiếp từ v2.1.277 **chỉ khi
  không có CLAUDE.md** (starter dùng CLAUDE.md + `@AGENTS.md` nên vẫn đúng).
- Project DB (đo 07/12): `CLAUDE.md` 40.973 B / 354 dòng (vẫn > 200 dòng — trần của họ là byte 42.000); bản gốc `ebd77df:CLAUDE.md`
  126.779 B / 793 dòng; `docs/04` 71.363 B; trần họ đặt `docs/04` ≤ 90.000 B.
- Khuôn chỉ mục bẫy của project DB **khác** khuôn starter: dòng chỉ mục `- **T01** 🔴 **…**` trong mục `## Điều dễ vướng` của
  `CLAUDE.md`; chi tiết `### T01 · …` ở `docs/27_BAY_DA_GAP_CHI_TIET.md` (mã 2 chữ số T01…T79; dòng chỉ mục xếp theo nhóm A–G nên
  **không** theo thứ tự số — ví dụ nhóm A đi T01, T03, T06, T07). ⇒ script Đợt 2 phải nhận **regex mã** và **tên file / tên mục** qua tham số, không cứng khuôn.
- Baseline test của repo này (07/12, sau Đợt 1): skill-lint 18/18 · skill-router 34/34 · scope-check 37/37 · lesson-check 98/98 ·
  floor-guard 36/36. Chạy: `node evals/<tên>.test.js`.

### 11c. Đợt 2 — `context-check.js` (việc kế tiếp)

**File:** `skills/careful-engineering/templates/context-check.js` (mới) · `evals/context-check.test.js` (mới) · thêm một hàng
vào bảng `evals/README.md` · một dòng trong bảng tài nguyên `SKILL.md` (≤ 500 dòng) và trỏ từ `context-budget.md` §1/§7.

**Hành vi đề xuất** (Node 18+, không gói ngoài, khuôn giống `skills/project-scope/templates/scope-check.js` và
`templates/floor-guard.js` — đọc hai file đó trước để theo style, mã thoát, cách in):
```
node scripts/context-check.js [--root .] [--tier0 CLAUDE.md,AGENTS.md] [--max-lines 200] [--max-bytes 24000]
     [--handoff docs/HANDOFF.md] [--handoff-blocks 3] [--handoff-bytes 20000]
     [--index-file AGENTS.md] [--detail-file docs/TRAPS.md] [--id-re "T\d+"] [--strict]
```
Các phép (mỗi phép in một dòng `OK|LỖI|CẢNH BÁO <mã phép> …` và dòng `->` nói việc phải làm):
- **S · cỡ tầng 0:** tổng dòng + byte của các file `--tier0` **cộng các file chúng `@` nhập** (theo docs, `@` nạp ngay) ≤ trần.
- **H · handoff:** số khối (dòng bắt đầu khối — chốt định nghĩa: dòng `> ` đầu tiên sau dòng trống mà có ngày `YYYY-MM-DD` hoặc
  `dd/mm`? **phải đọc khuôn §5 memo-handoff.md và khuôn banner project DB `> **PHIÊN dd/mm …**` rồi chốt, ghi vào §7**) và byte ≤ trần.
  File không có ⇒ bỏ qua, in `CẢNH BÁO`.
- **R · tham chiếu:** mọi đường dẫn trong backtick / link markdown ở tầng 0 trỏ tới file có thật (bỏ chỗ giữ chỗ `<…>`, URL, mã
  viết tắt không có `/` hoặc đuôi file). Tham khảo hàm `relativeLinks` trong `evals/skill-lint.test.js`.
- **I · chỉ mục ↔ chi tiết:** mỗi mã `--id-re` ở dòng chỉ mục có đúng một tiêu đề `### <mã>` ở `--detail-file` và ngược lại; không
  lặp. Không có detail-file ⇒ bỏ qua phép này (starter mới chưa có bẫy).
- **A · `@` trỏ tài liệu:** dòng `@docs/…` trong tầng 0 ⇒ `CẢNH BÁO` (nạp ngay, mất tác dụng tầng). `@AGENTS.md` hợp lệ.
Mã thoát: 0 không LỖI · 1 có LỖI · 2 tham số sai / không đọc được file (giống scope-check). Đọc file UTF-8, bỏ BOM, chịu CRLF.

**Test (`evals/context-check.test.js`)**, mỗi phép ca dương + ca âm, dựng repo giả trong thư mục tạm (theo cách
`evals/scope-check.test.js` / `floor-guard.test.js`): vượt dòng · vượt byte · `@` nhập làm vượt · handoff 4 khối · handoff quá byte ·
link gãy · đường dẫn trong backtick gãy · chỗ giữ chỗ `<…>` không tính · mã ở chỉ mục thiếu chi tiết · chi tiết thiếu chỉ mục · mã lặp ·
`@docs/x.md` cảnh báo · CRLF + BOM + tiếng Việt vẫn đúng · mã thoát 2 khi `--root` sai. Đột biến: ≥ 8/8 (bỏ từng phép trong script ⇒
test tương ứng phải đỏ; dùng `templates/mutate.js`).

**Thử thật (chỉ đọc):** chạy trên `D:\GitHub\inno-project-database` với `--tier0 CLAUDE.md --max-bytes 42000 --max-lines 400
--index-file CLAUDE.md --detail-file docs/27_BAY_DA_GAP_CHI_TIET.md --handoff docs/04_BAN_GIAO_PHIEN.md --handoff-bytes 90000`
⇒ mong **xanh** ở HEAD; dựng bản `git show ebd77df:CLAUDE.md` vào thư mục tạm ⇒ mong **đỏ** phép S. Ghi số đo vào §10.

### 11d. Đợt 3 — starter

- `starter/AGENTS.md`: thêm mục `## Mở khi nào` (bảng mẫu ở `context-budget.md` §4) và `## Giữ file này nhỏ` (trần + lệnh
  `node scripts/context-check.js`); mục *Điều dễ vướng* đổi chỗ giữ chỗ sang khuôn `Tnn · triệu chứng → cách tránh (→ docs/TRAPS.md Tnn)`;
  dòng "Cuối phiên" thêm "xoay vòng handoff". Giữ < 200 dòng (nay 72).
- Mới: `starter/docs/TRAPS.md` (khuôn `### Tnn · …`), `starter/docs/archive/README.md` (lưu trữ nguyên văn, chỉ tra theo mã, cách dời).
- `starter/docs/plans/README.md`: nhắc dời sang archive.
- **Lưu ý:** skill-lint kiểm link trong `starter/` ⇒ link mới phải trỏ file có thật. `install.ps1` có chép starter không và chép
  file nào: **đọc trước khi thêm file** (chưa kiểm).
- Verify: `context-check.js` xanh trên `starter/`; skill-lint xanh.

### 11e. Đợt 4 — tình huống thử + tài liệu

- `evals/careful-engineering.md`: thêm CE-10…CE-12 theo §6b (rubric viết **trước** khi chạy; theo khuôn CE-01…CE-09).
- Chạy tay ít nhất CE-10 với agent mới, ghi `evals/RESULTS.md` — tốn token, **hỏi chủ repo trước**.
- `README.md` dòng 73–75 (danh sách `references/`) thêm "ngân sách context"; `index.html`: thêm nút
  `data-file="careful-engineering/references/context-budget.md"` cạnh nút memo-handoff (~dòng 1187; trình xem tải từ `skills/`
  theo `BASE = "skills/"`, ~dòng 1664) và nếu có bảng templates thì thêm `context-check.js`.
- Cuối Đợt 4: điền §10, chuyển quyết định còn hiệu lực ra sổ chính nếu có, `git mv` memo sang `docs/plans/completed/`.

### 11f. Còn chờ chủ repo

- §9.3 trần mặc định (đang dùng 200 dòng + 24 KB; handoff 3 khối + 20 KB) — chưa chốt riêng.
- Push `9ce40c6` và các commit sau: chưa được bảo.
- Việc ngoài repo (không thuộc kế hoạch này, chỉ ghi để khỏi quên): connector không dùng làm phình danh sách tool; dòng index
  MEMORY.md dài ở project DB — cấu hình cá nhân, người dùng tự quyết.

### 11g. Bẫy đã gặp trong phiên này

- `git add` báo "LF will be replaced by CRLF" với file mới — chỉ là cảnh báo của `core.autocrlf`, nội dung commit đúng; kiểm
  `git log -1 --format=%B` không có `â€` / `Ã` / `�` (đã kiểm 0).
- `skills/caveman`, `megacave`, `ultracave` là bản chép upstream (NOTICE "unmodified copy") — không sửa.
- Commit message tiếng Việt có dấu: viết ra file rồi `git commit -F` (repo này dùng có dấu).
