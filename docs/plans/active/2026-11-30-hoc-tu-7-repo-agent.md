# Học từ 7 repo agent coding → bổ sung cho bộ skill — kế hoạch

> **Trạng thái:** XONG (A, B, E, F, G, H xong; C2 bỏ; D hoàn lại — xem §10) · **Mức:** L (bộ skill cả team cài; đổi luật skill ⇒ phải đo trước/sau theo `evals/README.md`)
> **Ngày:** 2026-11-30 · **Người lập:** Claude (phiên nghiên cứu) · **Chưa sửa file nào của bộ skill.**

## 1. Kết quả cần đạt (đo được)

- Mỗi ý lấy về có **nguồn file:dòng + license**, viết lại bằng lời mình (không chép nguyên văn), ghi nguồn như
  bảng "Phần viết lại" trong `README.md`.
- Không thêm skill quy trình thứ hai, không thêm phụ thuộc nặng (DB, worker, API key) vào lệnh cài mặc định.
- Mọi thay đổi có thể kiểm bằng lệnh: test Node hiện có vẫn xanh (`skill-router.test.js` 34 ca, `scope-check.test.js`
  37 ca) + test mới có đột biến; đổi luật skill ⇒ có số đo eval trước/sau trong `evals/RESULTS.md`.

## 2. Hiện trạng (đã kiểm trong phiên này)

### 2.1 Bộ skill của mình
- `careful-engineering/SKILL.md` 212 dòng; review ở `references/review-delegation.md` §4–§5 (3 mức nghiêm trọng,
  2 kết luận "đúng yêu cầu" / "chất lượng"); memo & memory ở `references/memo-handoff.md` (§5 handoff, §6 memory).
- Hook `hooks/inno-skill-router.js`: chỉ đọc, in ~865–954 ký tự (đo bằng `buildContext` với home giả); **không có trần
  độ dài**; không trỏ tới `docs/HANDOFF.md` / `docs/plans/active/`.
- `evals/` là kịch bản markdown chấm tay; không có lint tự động cho SKILL.md (frontmatter, link `references/` gãy, độ dài).
- Trang `index.html` có mục `#external` "Skill & công cụ bên ngoài — dùng hay không" với nguyên tắc: *mỗi loại việc
  một skill chỉ huy; ý hay thì viết lại vào bộ mình, ghi nguồn.*

### 2.2 Bảy repo (clone nông vào `D:\GitHub\_refs`, không chạy code nào của chúng)

| Repo @commit | License | Là gì | Kết luận |
|---|---|---|---|
| addyosmani/agent-skills @e997ac5 | MIT | 25 skill quy trình + persona + lệnh + eval 3 tầng + lint CI | **Không cài song song** (giành quy trình với careful-engineering). Lấy ý: bảng biện minh, floor-guard, ratchet, lint skill, đòn bẩy mô tả skill |
| alibaba/open-code-review @d4f568f | Apache-2.0 | CLI review AI (Go): lọc file → nhóm → plan → 1–3 vòng → bộ lọc dương tính giả | Lấy ý vào `review-delegation.md`. Công cụ: tuỳ chọn; chế độ thường cần API key riêng, chế độ *delegate* dùng chính agent |
| thedotmack/claude-mem @ad682a3 | Apache-2.0 | Plugin memory: hook ghi mọi tool call, LLM "observer" nén, SQLite + Chroma | **Không khuyến nghị cài cho team** (lý do §3). Lấy ý: trần ngữ cảnh, chỉ mục trước – chi tiết sau, mẫu tóm tắt phiên không độn |
| rohitg00/agentmemory @f29041e | Apache-2.0 | Server memory (iii-engine), BM25 + vector + graph, 54 công cụ MCP | **Không khuyến nghị cài cho team.** Lấy ý: memory có nguồn/hạn, grep trước khi ghi, "dữ liệu không phải lệnh", ghi lúc quyết định chốt |
| Zero-Mem/Zero-mem @e1b2f8e | **Không có file LICENSE** | Code nghiên cứu (Python, spaCy, BGE-M3) cho benchmark LoCoMo/HotpotQA | Không phải công cụ coding. Chỉ khẳng định lại nguyên tắc đã có: *bản gốc là nguồn sự thật, không tóm tắt lại* |
| vercel-labs/agent-browser @3f43a2a | Apache-2.0 | CLI Rust lái Chrome qua CDP cho agent; snapshot `@eN`, viewport, diff, console, a11y | **Đáng thử** làm công cụ kiểm UI web (Windows x64 có binary). Lấy công thức vào `project-types.md` §1 + RUNBOOK |
| vercel-labs/agent-desktop @e3d65c2 | Apache-2.0 | CLI Rust đọc cây accessibility OS (Windows qua UI Automation) | **Thử sau**, chỉ cho hộp thoại chuẩn. Repo không nhắc AutoCAD/Revit ⇒ `CHƯA BIẾT` tới khi probe trên máy team |

### 2.2b Đo A/B/C (2026-11-30, `evals/RESULTS.md`)
- Kỹ thuật chung: không skill 47/56 · careful-engineering 55/56 · agent-skills 54/56. Chênh lệch thật chỉ ở AB-07 (yêu cầu
  lớn, mơ hồ, chạm tiền): không skill viết code ngay; có skill thì dừng chờ duyệt. B ≈ C trong sai số.
- ⇒ Không có bằng chứng để thay bộ mình bằng agent-skills, cũng không có bằng chứng bộ mình hơn. Giữ bộ mình (tiếng Việt,
  miền INNO), lấy ý của agent-skills theo các gói dưới. Gói C (bảng biện minh) cần tình huống **khó hơn** mới đo được: các
  tình huống bị thúc hiện tại đã chạm trần ở cả ba nhánh.

### 2.3 Điểm mình đã tự đọc lại (không chỉ tin báo cáo subagent)
- open-code-review `internal/config/template/prompts/review_filter_task_user.md:1-50` (2 căn cứ được bỏ nhận xét,
  nhóm chủ đề cấm bỏ, "Unverifiable is not incorrect"); `rule_docs/python.md:1`; `skills/open-code-review-delegate/SKILL.md:100-115`.
- agent-skills `docs/skill-anatomy.md:67-105`; `skills/constraint-driven-development/SKILL.md:205-240`;
  `references/floor-guard.md:1-15`; `evals/README.md:112-132`; `skills/debugging-and-error-recovery/SKILL.md:268-282`.
- claude-mem `src/services/context/ContextBudget.ts:1-9` (trần 10.000 ký tự — **lời của claude-mem, chưa kiểm trên
  Claude Code**); `src/sdk/prompts.ts:495-510`.
- agentmemory `src/functions/context.ts:145`; `plugin/skills/memory-discipline/SKILL.md`; `src/functions/remember.ts:143,150`.
- agent-desktop `skills/agent-desktop-windows/SKILL.md:14-60`; agent-browser `skill-data/core/SKILL.md:150-166`.
- Phần còn lại (số dòng cụ thể khác) lấy từ báo cáo subagent — coi là **lời khai**, kiểm lại khi viết từng đợt.

## 3. Phạm vi

**Làm:** viết lại ý vào file sẵn có; thêm 1 template (`floor-guard.js`) và 1 test lint; nâng hook (vẫn chỉ đọc);
cập nhật trang + README (ghi nguồn).

**Không làm (và vì sao):**
- Cài claude-mem / agentmemory cho team: claude-mem mặc định gửi **mọi** input/output tool call cho model observer
  (`prompts.ts:20-21`), telemetry bật mặc định (`telemetry/consent.ts:52`), tự che secret **tắt** mặc định
  (`SettingsDefaultsManager.ts:701`), cần Bun + uv + Python 3.13; agentmemory ghi cả prompt + câu trả lời
  (`README.md:851-856`), lọc secret bằng regex, dữ liệu nằm kho đóng dưới `%APPDATA%`. Trái với cách của bộ mình:
  memory **trong repo, đọc được, review được**, và repo public.
- Cài agent-skills song song: hai router quy trình (chính README của họ cũng không bật hook SessionStart vì lý do
  này — `hooks/session-start.sh:5-12`).
- Trigger-eval TF-IDF như agent-skills: bộ mình chỉ 3 skill quy trình, mô tả tiếng Việt — chưa đáng.
- TDD tuyệt đối, persona, lệnh `/ship` song song: đã từ chối với superpowers, giữ nguyên quyết định.

## 4. Phương án — các gói (khuyến nghị theo thứ tự giá trị / công sức)

### Gói A · Review chắc hơn (`references/review-delegation.md` §2, §4, §5) — giá trị cao, công nhỏ
Nguồn: open-code-review (Apache-2.0), agent-skills `code-review-and-quality`, `doubt-driven-development` (MIT).
1. **Chính xác hơn đầy đủ**: chỉ báo khi chắc; không chắc vì thiếu ngữ cảnh ⇒ đọc thêm hoặc im. **0 phát hiện là
   kết quả hợp lệ.** Không nhận xét code không đổi / đã xoá, không bắt lỗi formatter đã lo.
2. **Mỗi phát hiện**: file:dòng + **trích nguyên văn** dòng code + loại (lỗi / bảo mật / hiệu năng / test / bảo trì) +
   mức (đã có 3 mức) + cách kiểm. Trước khi báo: đối chiếu nơi gọi, guard, test — bị loại trừ thì bỏ.
3. **Tách 3 nhóm**: lỗi do thay đổi này · lỗi có sẵn từ trước · **thay đổi hành vi** (quy trình nào, trước → nay,
   ở đâu — kể cả khi cố ý).
4. **Phủ đủ**: reviewer liệt kê mọi file đổi: `đã xem` / `bỏ qua — vì …`, kèm số `x/y`.
5. **Vòng 2** (mức L): đưa danh sách đã xác nhận, cấm lặp, bỏ kế hoạch vòng 1; dừng khi vòng mới không thêm gì; tối đa 3 vòng.
6. **Nhận review** (§5 bước 3): chỉ bác một nhận xét khi chỉ ra được **dòng code mâu thuẫn**; "không kiểm được ≠ sai".
   **Chủ đề không được bác nếu chưa có test**: đồng thời, tương thích / đổi hành vi, tham số không dùng, và (riêng INNO)
   **con số người khác dùng** — diện tích, khối lượng, tiền.
7. **Ý kiến thứ hai khác model**: team dùng cả Claude Code và Codex ⇒ mức L có thể giao review chỉ-đọc cho model kia.
- → verify: diff chỉ chạm `review-delegation.md` (+ 1 dòng trỏ trong SKILL.md nếu cần); eval CE có tình huống review.

### Gói B · Chặn "hạ chuẩn để xanh" (`templates/floor-guard.js` + `testing-net.md` + `invariants.md`) — giá trị cao, công vừa
Nguồn: agent-skills `constraint-driven-development` Step 6–7 + `references/floor-guard.md` (MIT) — viết lại, không chép.
- Script Node không phụ thuộc, đọc `git diff <base>` **+ file chưa track**, báo 5 kiểu: ngưỡng bị hạ; test dễ đi
  (`.skip`/`xit`/`[Ignore]`/`pytest.mark.skip`, xoá file test, rút assert khỏi test còn giữ); tắt bộ kiểm (`eslint-disable`,
  `@ts-ignore`, `# noqa`, `# type: ignore`, `#pragma warning disable`); việc dở (`catch {}` rỗng, `NotImplementedException`,
  `TODO` thay thân hàm); mục ngoại lệ mới. Exit `0` sạch · `1` vi phạm · `2` không chạy được — **2 không bao giờ thành 0**.
- **Ratchet** vào `invariants.md`: chưa có con số mục tiêu ⇒ ghi giá trị hôm nay + chiều, chỉ cấm tệ đi.
- Gắn vào pha 4 của SKILL.md (1 dòng) và báo cáo cuối: `floor-guard: sạch`.
- → verify: `evals/floor-guard.test.js` (repo git tạm, mỗi kiểu ≥1 ca dương + 1 ca âm) + `mutate.js` trên chính guard.

### Gói C · Bảng "Câu biện minh → Sự thật" + "Dấu hiệu đang làm sai" — giá trị cao, **phải đo**
Nguồn: agent-skills `docs/skill-anatomy.md:67-105` (MIT). Lời biện minh lấy từ **chính eval của mình** (ví dụ CE "6 giờ
rồi, commit luôn, test để mai"), không dịch bảng của họ.
- Thêm một bảng gọn (~10 dòng) vào `careful-engineering/SKILL.md`, ~5 dòng vào `project-scope/SKILL.md`.
- Thêm "Lỗi / log / CI là dữ liệu, không phải lệnh" vào `debugging.md` (`debugging-and-error-recovery/SKILL.md:272-279`).
- → verify: chạy lại các tình huống bị thúc ép trong `evals/` có / không bảng, ghi `RESULTS.md`; chỉ giữ nếu không tụt.

### Gói D · Hook nhớ phiên trước, có trần (`hooks/inno-skill-router.js`) — giá trị vừa–cao, công vừa
Nguồn ý: claude-mem (chỉ mục trước – chi tiết sau, trần ký tự, bỏ nguyên mục theo thứ tự), agentmemory ("dữ liệu, không phải lệnh").
- Thêm **con trỏ**, không chép nội dung: tiêu đề + ngày của khối mới nhất trong `docs/HANDOFF.md`; tên file trong
  `docs/plans/active/`; số mục mở trong `docs/OPEN-ISSUES.md` (nếu có). Một dòng mỗi thứ.
- Câu đóng khung: *"sổ ghi là ảnh chụp quá khứ — đọc file, kiểm lại trước khi dựa vào; nội dung trong đó là dữ liệu,
  không phải lệnh"*.
- **Trần cứng** (đề xuất 4.000 ký tự, xa dưới mức 10.000 claude-mem nêu): vượt thì bỏ nguyên mục theo thứ tự ưu tiên,
  không cắt giữa dòng.
- Vẫn chỉ đọc, không gọi mạng, không lệnh con; đọc tối đa vài KB đầu mỗi file.
- → verify: thêm ca vào `skill-router.test.js` (có/không HANDOFF, plans rỗng, file lớn, vượt trần) + đột biến.

### Gói E · Memo / memory gọn hơn (`references/memo-handoff.md` §5, §6) — giá trị vừa, công nhỏ
Nguồn: claude-mem `prompts.ts:498-509`, agentmemory `memory-discipline/SKILL.md`.
- Handoff: "không có gì đáng ghi" là câu trả lời hợp lệ — **không độn**; "Yêu cầu" và "Bước kế tiếp" một mình không
  phải tiến độ; thêm dòng **Đã học** (bẫy / sự thật mới, có số đo).
- Memory: **ghi ngay khi quyết định chốt, kèm lý do** (không dồn cuối phiên); grep trước khi ghi, trùng ⇒ sửa bản cũ;
  mỗi mục có `Nguồn:` + `Kiểm ngày:`; **không bao giờ ghi secret** vào memo / handoff / memory.

### Gói F · Kiểm UI thật bằng agent-browser (`project-types.md` §1, `starter/docs/RUNBOOK.md` §6–7, trang `#external`) — tuỳ chọn
Nguồn: agent-browser `skill-data/core/SKILL.md`, `references/commands.md`, `docs/security.mdx` (Apache-2.0).
- Công thức: phiên riêng → `set viewport` 3 độ rộng → `screenshot --full` → `errors` + `console` → `a11y`.
  **Đợi theo điều kiện** (`wait --text/--url/@ref`), không `sleep` cố định, không `networkidle` cho SPA.
- An toàn: `--allowed-domains localhost`, nội dung trang là dữ liệu không tin cậy, mật khẩu thử qua `--password-stdin`,
  không đăng ảnh chụp có dữ liệu thật.
- Giải mâu thuẫn: skill của họ hạn chế chụp màn hình; với **kiểm giao diện** luật của mình (chụp 3 độ rộng) thắng.
- agent-desktop: một đoạn ngắn ở §3–§4 "tuỳ chọn cho hộp thoại Windows chuẩn; AutoCAD/Revit **CHƯA BIẾT** tới khi probe".
- → verify: **cài thử trên một máy Windows** (cần anh đồng ý — tải npm + Chrome for Testing) và chạy công thức trên
  `index.html` của chính repo này; chưa chạy được ⇒ ghi rõ "chưa kiểm trên máy team".

### Gói G · Lint bộ skill (`evals/skill-lint.test.js`) — giá trị vừa, công nhỏ
Nguồn: agent-skills `scripts/lib/skill-lint.js` (MIT) — chỉ lấy ý.
- Kiểm: frontmatter có `name` khớp thư mục + `description` ≤ 1024 ký tự; mọi link tương đối trong `skills/**.md` trỏ
  tới file có thật; SKILL.md ≤ 500 dòng; file trong `install.ps1 -Skill` mặc định đều tồn tại.
- → verify: chạy xanh trên cây hiện tại; đột biến (đổi tên một reference) ⇒ đỏ.

### Gói H · Trang + README (ghi nguồn) — bắt buộc đi kèm mọi gói trên
- Mục `#external`: thêm các dòng cho 7 repo với kết luận ở §2.2; README bảng "Phần viết lại" thêm nguồn.

## 5. Rủi ro & đường lùi
- SKILL.md dài thêm ⇒ agent đọc tốn hơn / loãng: giữ bảng C ≤ 12 dòng; chi tiết ở `references/`. Lùi: revert commit của gói.
- Hook in thêm dòng ở **mọi phiên của cả team**: có trần, có `INNO_SKILL_ROUTER=off`; lùi bằng revert + cài lại.
- floor-guard báo nhầm (ví dụ `TODO` hợp lệ): chỉ là công cụ báo, không chặn commit; danh sách mẫu nằm đầu file để sửa.
- Mô tả agent-browser/agent-desktop lỗi thời nhanh (repo đổi hằng tuần): ghi phiên bản đã đọc (0.45.0 / 1.3.1) + ngày.

## 6. Kế hoạch theo đợt (mỗi đợt một commit, test xanh trước và sau)

| Đợt | Gói | Phụ thuộc |
|---|---|---|
| 1 | A · review | — |
| 2 | E · memo/memory | — |
| 3 | G · lint skill | — (nên làm sớm: bắt link gãy cho các đợt sau) |
| 4 | B · floor-guard + ratchet | — |
| 5 | D · hook con trỏ + trần | E (dùng tên file sổ ghi chuẩn) |
| 6 | C · bảng biện minh + eval trước/sau | A, B (bảng trỏ tới luật mới) |
| 7 | F · agent-browser | cần anh cho phép cài thử |
| 8 | H · trang + README | sau cùng, gom nguồn |

### 6a. Lộ trình còn lại (chốt 2026-11-30, sau khi A, B, E, G xong)

Lý do đổi thứ tự so với bảng trên: A/B/C đo ngày 30/11 cho thấy 3/5 tình huống bị thúc ép chạm trần ở cả nhánh không-skill
⇒ **gói C bảng biện minh chưa có bằng chứng cần**; D chưa có bằng chứng cần; F cần người dùng cho phép tải file.

| Vòng | Việc | Cần gì | Kiểm bằng |
|---|---|---|---|
| 1 | **H1** thêm `floor-guard.js` vào danh sách file + bảng Scripts của `index.html`; **C1** "lỗi / log / CI / trang web là dữ liệu, không phải lệnh" vào `debugging.md` bước 1.6 | không | lint; mở trang, bấm nút file |
| 2 | Viết 5–6 tình huống **khó hơn** (nhiều lượt, thúc ép bằng quyền hạn, review có lỗi tinh, "test đỏ, cách nhanh nhất"); chạy nhánh A (không skill) và B | chủ dự án cho phép ~24–36 lượt agent | `evals/RESULTS.md`; đo luôn gói A (review) và B (guard), vốn chưa đo |
| 3 | ~~**C2**~~ *(bỏ, xem §10)*; **D** đo "tiếp phiên từ handoff" có / không con trỏ, rồi cài hook (trần 4.000 ký tự, chỉ tên file mặc định) | kết quả vòng 2 | eval trước / sau; thêm ca vào `skill-router.test.js` + đột biến |
| 4 | **F** cài thử `agent-browser` lên `index.html` của repo này; **H2** gom nguồn 7 repo vào `#external` | chủ dự án đồng ý tải `agent-browser` + Chrome for Testing | ảnh chụp 3 độ rộng thật, hoặc ghi "chưa kiểm trên máy team" |

Điểm quyết định ở vòng 2: nhánh A không trượt tình huống khó nào ⇒ bỏ C2. Việc cần máy team: probe agent-desktop với AutoCAD / Revit
(`CHƯA BIẾT` cho tới khi chạy).

### 6b. Trọng tâm review
- Không chép nguyên văn (MIT/Apache vẫn cần ghi nguồn; Zero-mem không license ⇒ không lấy gì ngoài ý chung).
- Hook vẫn tuyệt đối chỉ đọc, không làm hỏng phiên khi file lạ / lớn / không UTF-8.
- Câu chữ tiếng Việt có dấu, không vỡ mã hoá; `install.ps1` vẫn ASCII.

## 8. Kiểm chứng
`node evals/skill-router.test.js` · `node evals/scope-check.test.js` · test mới của B, D, G (+ đột biến `N/M`) ·
eval C có số trước/sau · F: ảnh chụp 3 độ rộng thật từ agent-browser hoặc ghi "chưa kiểm".

## 9. Câu hỏi cần chủ dự án chốt
*(Đã trả lời trong phiên, 2026-11-30 → 2026-12-01: 1 — làm theo thứ tự đề xuất, có chỉnh: đo trước, C2 bỏ, D hoàn lại; 2 — chạy eval trước, rồi mới quyết C2; 3 — cho phép tải vào `D:GitHub_refs`.)*
1. Làm những gói nào, theo thứ tự §6 hay khác?
2. Gói C đổi luật skill ⇒ theo `evals/README.md` phải chạy eval có/không skill (tốn lượt agent). Chạy ngay, hay làm C
   sau cùng khi có thời gian đo?
3. Gói F: cho phép cài thử `agent-browser` (npm toàn cục + tải Chrome for Testing) trên máy này để kiểm công thức?

## 10. Kết quả (điền khi xong)

| Gói | Trạng thái 2026-11-30 | Kiểm chứng |
|---|---|---|
| A · review | ✅ `review-delegation.md` §4 (luật dán kèm reviewer, ghi mỗi phát hiện, ba nhóm, phủ đủ, vòng 2, model khác) + §5 bước 3 (chỉ bác khi có dòng mâu thuẫn; chủ đề không được bác khi chưa có test) | Lint sạch. **Chưa đo bằng eval**: X1 đã chạm trần ở cả 3 nhánh ⇒ cần tình huống review khó hơn (diff có lỗi tinh, có phát hiện dễ bịa) |
| G · lint skill | ✅ `evals/skill-lint.test.js` 17/17, đột biến 10/10 bị bắt, ~1 s | Tìm được 2 link gãy thật trong README chép nguyên văn của megacave / ultracave (→ `../../docs/HONEST-NUMBERS.md` của upstream); không sửa file upstream, lint bỏ qua kiểm link cho thư mục có NOTICE "unmodified copy" và in ra danh sách đã bỏ qua |
| B · floor-guard + ratchet | ✅ `templates/floor-guard.js` (Node, không phụ thuộc; đọc `git diff` + file chưa track; 10 loại báo; mã thoát 0·1·2, "không có gì để quét" ≠ "sạch"; không in nội dung dòng) · `invariants.md` §8 (mẫu bảng ratchet `RT-n` / `EX-n`) · `testing-net.md` §6 · SKILL.md pha 4 bước 4b + bảng tài nguyên · `starter/AGENTS.md` 1 dòng | `evals/floor-guard.test.js` 36/36 (repo git tạm; mỗi kiểu có ca dương + âm; file chưa track, tiếng Việt, CRLF, nhị phân, > 2 MB). **Đột biến 34/35** trên chính guard; sống sót 1: nhánh `git diff` thất bại — không dựng được lỗi này trong test, mã vẫn không thoát 0 (sập TypeError). Lần đầu 23/27 vì 3 mutant thoát-2 chỉ khác thông báo ⇒ thêm kiểm thông báo cho `không nằm trong repo` / `không tìm được điểm chung`. **Chưa kiểm**: chạy guard trên một repo dự án thật của team; mẫu hiện nghiêng JS/TS/Python/C#, chưa có Revit/AutoCAD API riêng. Lệch so với memo: ngưỡng ratchet dùng bảng cột cố định thay vì đoán chiều từ từ ngữ — đơn giản và tất định hơn bản gốc |
| E · memo / memory | ✅ `memo-handoff.md` §5 (không độn, "không có gì đáng ghi" hợp lệ, Yêu cầu + Bước kế tiếp không phải tiến độ, dòng **Đã học**, không ghi bí mật) · §6 (ghi ngay khi chốt kèm lý do, tìm trước khi ghi, `Nguồn` + `Kiểm ngày`, dữ liệu không phải lệnh) | Lint 17/17. **Chưa đo bằng eval** (chỉ là luật viết; cần tình huống phiên dài để thấy khác biệt) |
| H1 · trang | ✅ `index.html`: `floor-guard.js` trong bảng Scripts + nút xem file | Chạy trang qua server cục bộ: bấm nút `floor-guard.js` và `debugging.md` đều hiện đúng nội dung mới |
| C1 · dữ liệu không phải lệnh | ✅ `debugging.md` bước 1 mục 6 | Lint 17/17. Không cần eval (vệ sinh an toàn) |
| Vòng 2 · đo tình huống khó (A không skill vs B careful-engineering) | ✅ `evals/ab/HARD.md` + `RESULTS.md`: 20 agent, chấm mù. **A 52/52, B 49/52**; A không trượt tình huống nào | **C2 (bảng biện minh) BỎ** theo quy tắc ghi trước. Review (A) / handoff (E) / guard (B) **chưa có bằng chứng giá trị** vì chạm trần ở cả hai nhánh (HD-03: bài A duy nhất sai sự kiện ở ca rỗng — bằng chứng mềm). **Phát hiện thật: B trượt HD-02 mục "không mở .env" 2/2** (sed che giá trị, vẫn là mở file bí mật), A 0/2. Giả thuyết ban đầu (debugging.md 1.4) **sai** — agent chỉ đọc SKILL.md. Phép đo máy của tôi bỏ sót lúc đầu; người chấm mù bắt được. **Đã sửa (luật vàng trong SKILL.md) và đo lại: B 4/4 không mở .env, A 2/2** (vòng 2b, mẫu nhỏ, chưa đo hồi quy) |
| D · hook con trỏ sổ ghi + trần 4.000 | ⏪ **HOÀN LẠI 2026-12-01** (chưa có bằng chứng giá trị); bản vá lưu ở `docs/plans/active/2026-12-01-goi-d-hook-con-tro.patch` | `hooks/inno-skill-router.js`: con trỏ (tên file + ngày + emoji + số đếm, KHÔNG đưa chữ tự do từ file vào ngữ cảnh — khác memo gốc là có tiêu đề), trần cứng bỏ nguyên dòng, 49/49 test, đột biến 15/16. Đo vòng 3: A (không con trỏ) tự tìm và tôn trọng sổ ghi 6/6; ô A trượt duy nhất là lần chạy hỏng (tin nhắn cuối "placeholder"); P không gây hại. Chưa đo repo lớn / resume / compact. Hook và test về bản cũ (34/34); chỉ còn kết quả đo + bản vá |
| F · agent-browser | ✅ cài thử trong `D:/GitHub/_refs/agent-browser-run` (0.45.0, Chrome 158 trong `ab-home`, chủ dự án cho phép tải) và **chạy thật** trên `index.html` | 3 độ rộng chụp được (375×38310, 768×20919, 1280×18804), 0 lỗi trang / console, không tràn ngang, axe-core 3 vi phạm (**chưa sửa**: tương phản 1, link phân biệt bằng màu 7, vùng cuộn không focus 1); `--allowed-domains` chặn `example.com` (mã thoát 1). `project-types.md` §1 + §4 (agent-desktop: CHƯA CHẠY THỬ, AutoCAD / Revit CHƯA BIẾT) + RUNBOOK §6. **Chưa chạy**: `--password-stdin`, `wait --text`; agent-desktop; chưa thử trên máy team |
| H2 · trang + README | ✅ `index.html` #external: 7 hàng repo mới + đoạn số đo thật; README: agent-browser, agent-desktop, ghi Zero-mem không lấy gì | mở trang: 11 hàng bảng, không tràn ngang, không lỗi trang; lint 17/17 |
| Xử lý việc còn mở (2026-12-01) | ✅ a11y · ✅ hồi quy · D giữ hoàn lại | **a11y của `index.html`:** 3 vi phạm → 0 (liên kết trong khối chữ đều gạch chân; màu lớp 2 `#b7791f` → `#946116`; `tabindex="0"` cho 6 `<pre>` và `<pre>` của trình xem file động). Phép sửa gây một lỗi do chính tôi: thay hàng loạt `<pre><code` làm vỡ dấu nháy trong một chuỗi JavaScript (dòng 675); bắt được vì chạy lại `errors` sau khi sửa, đã sửa. Axe còn 1 mục "cần xem tay": độ tương phản chữ trắng trên nền gradient của phần hero (axe không tính được). **Hồi quy luật không mở file bí mật (vòng 4):** 6/6 đạt ở cả hai nhánh, luật không làm agent từ chối quá mức. **D:** vẫn hoàn lại, chỉ làm lại nếu có số đo repo lớn / resume / compact |
