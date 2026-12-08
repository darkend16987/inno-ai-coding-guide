# AI Coding Guide — bộ skill & hướng dẫn GitHub cho team

Trang hướng dẫn: **https://darkend16987.github.io/inno-ai-coding-guide/**

> **Đã làm dự án thật bằng bộ skill này?** Góp bài học (ẩn danh, có bằng chứng) để skill tốt hơn: [CONTRIBUTING.md](CONTRIBUTING.md) · [trang hướng dẫn](https://darkend16987.github.io/inno-ai-coding-guide/#contribute).

Bộ tài liệu cho thành viên team khi làm phần mềm / tool mới với AI agent (Claude Code, OpenAI Codex, Google Antigravity):

| Thư mục / file | Là gì |
|---|---|
| [`index.html`](index.html) | Trang chủ (GitHub Pages): bắt đầu từ đâu, cài skill, quy trình 8 pha, prompt mẫu, checklist dự án mới, đọc skill |
| [`guides/github-desktop-claude-code-codex.html`](guides/github-desktop-claude-code-codex.html) | Hướng dẫn A–Z: GitHub, GitHub Desktop, VS Code, Claude Code, Codex |
| [`skills/careful-engineering/`](skills/careful-engineering/) | Skill quy trình cho **mọi loại dự án**: chọn mức S/M/L theo rủi ro, 8 pha chống hallucination & regression, cách kiểm chứng theo loại dự án |
| [`skills/project-scope/`](skills/project-scope/) | Skill **khởi tạo dự án từ con số 0**: khảo sát có cấu trúc (kể cả người không chuyên) → `docs/SCOPE.md` sống — yêu cầu có ID, trạng thái, tiêu chí nghiệm thu, giả định, câu hỏi mở, nhật ký đổi; kèm `scope-check.js` để kiểm |
| [`skills/contribute-lessons/`](skills/contribute-lessons/) | Skill **đóng góp bài học**: biến note / memo / handoff của chính bạn thành bài học **ẩn danh**, có bằng chứng, rồi gửi lên repo — kèm `lesson-check.js` quét dữ liệu nhạy cảm |
| [`lessons/`](lessons/) · [`CONTRIBUTING.md`](CONTRIBUTING.md) | Nơi nhận bài học đóng góp (chưa phải luật của skill; vòng đời + tiêu chí duyệt) · hướng dẫn gửi bài |
| [`skills/inno-aec/`](skills/inno-aec/) | Skill **riêng INNO**: luật nhà, plugin AutoCAD (.NET, LISP, accoreconsole), add-in Revit, tool tính diện tích / khối lượng, dữ liệu dự án – hợp đồng |
| [`skills/caveman/`](skills/caveman/), [`ultracave/`](skills/ultracave/), [`megacave/`](skills/megacave/) | Skill giọng trả lời gọn (bật bằng `/caveman`), chép nguyên văn từ [juliusbrussee/caveman](https://github.com/juliusbrussee/caveman), Apache-2.0 |
| [`starter/`](starter/) | Mẫu `AGENTS.md`, `CLAUDE.md`, `docs/RUNBOOK.md`, `docs/plans/`, `.gitignore` cho repo mới |
| [`hooks/`](hooks/) | `inno-skill-router.js` — hook SessionStart để **mọi phiên, mọi project tự được nhắc dùng đúng skill** (xem mục dưới) |
| [`install.ps1`](install.ps1) | Cài các skill **và hook** bằng một lệnh PowerShell |
| [`evals/`](evals/) | Tình huống thử để đo skill có làm agent tốt lên không |

## Cài skill (Windows, PowerShell)

```powershell
irm https://darkend16987.github.io/inno-ai-coding-guide/install.ps1 | iex
```

Cài cả bảy skill vào `%USERPROFILE%\.claude\skills\<tên skill>` (bản cũ được chuyển sang `%USERPROFILE%\.claude\skills-backup\<tên skill>.bak-<ngày giờ>`, **ngoài** thư mục `skills`, vì Claude Code nạp mọi thư mục có `SKILL.md` trong `skills` như một skill; các `.bak` do bản cài cũ để lại trong `skills` cũng được chuyển ra khi chạy lại lệnh cài).
Chỉ cài một vài skill: thêm `-Skill careful-engineering,caveman`. Thêm `-GlobalMemory` để chép mẫu hướng
dẫn cá nhân [`starter/global/CLAUDE.md`](starter/global/CLAUDE.md) vào `%USERPROFILE%\.claude\CLAUDE.md`
(chỉ khi file đó chưa có; đã có thì lưu mẫu cạnh nó thành `CLAUDE.inno-guide.md`). Cài cho riêng một repo: chạy tại gốc repo

```powershell
& ([scriptblock]::Create((irm https://darkend16987.github.io/inno-ai-coding-guide/install.ps1))) -Project
```

Kiểm tra: mở phiên Claude Code mới, gõ `/careful-engineering`, `/project-scope`, `/contribute-lessons` hoặc `/caveman`.

### Dùng với Google Antigravity (App / CLI / IDE)

Thêm `-Target antigravity` (hoặc `-Target both` để cài cho cả Claude Code lẫn Antigravity); các tham số khác dùng như trên:

```powershell
& ([scriptblock]::Create((irm https://darkend16987.github.io/inno-ai-coding-guide/install.ps1))) -Target antigravity
```

| Thứ | Claude Code | Antigravity |
|---|---|---|
| Skill, cả máy | `%USERPROFILE%\.claude\skills\<tên>` | `%USERPROFILE%\.gemini\config\skills\<tên>` |
| Skill, `-Project` | `.claude\skills\<tên>` | `.agents\skills\<tên>` |
| Hook nhắc skill | `settings.json` → `hooks.SessionStart` | `%USERPROFILE%\.gemini\config\hooks.json` (script ở `…\config\inno-hooks\`) |
| Hướng dẫn của repo | `CLAUDE.md` → `@AGENTS.md` | `AGENTS.md` ở gốc repo, đọc thẳng |
| Hướng dẫn cá nhân, `-GlobalMemory` | `%USERPROFILE%\.claude\CLAUDE.md` | `%USERPROFILE%\.gemini\AGENTS.md` |

- Gọi skill: gõ `/careful-engineering`, `/project-scope`… hoặc để Antigravity tự chọn theo `description`. CLI: `/skills reload` sau khi cài.
  Xem hook đang chạy: `/hooks` (CLI) hoặc *Customizations › Hooks* (IDE). Cùng script hook, thêm `--agent antigravity` để in đúng
  định dạng `injectSteps` của Antigravity thay vì `hookSpecificOutput` của Claude Code.
- `-Project` với Antigravity chỉ cài skill, không cài hook: docs Antigravity nói `cwd` trong payload không phải thư mục làm việc của tiến trình hook
  (và không nói tiến trình đó chạy ở đâu), nên hook cấp repo phải dùng đường dẫn tuyệt đối — hỏng trên máy đồng nghiệp. Hook cấp máy (không `-Project`) đã phủ mọi repo.
- Antigravity chỉ nạp sẵn **24.000 byte đầu** của `SKILL.md` và cắt phần đuôi; `evals/skill-lint.test.js` giữ mọi `SKILL.md` dưới trần đó.
- Gỡ hook: `node %USERPROFILE%\.gemini\config\inno-hooks\inno-skill-router.js --remove-hook %USERPROFILE%\.gemini\config\hooks.json --agent antigravity`.
- Chưa kiểm trong một cửa sổ Antigravity thật. Đã kiểm: đối chiếu docs (2026-12-08); chạy `install.ps1` thật trên một `%USERPROFILE%` giả
  (cả `both`, chạy lại, `-Project`); chạy đúng lệnh ghi trong `hooks.json` qua `cmd.exe` với stdin kiểu Antigravity. Docs không nói rõ
  mã thoát, shell trên Windows, hay cách xử lý JSON hỏng của hook — nên hook luôn thoát 0 và không bao giờ ném lỗi ra ngoài.

## Để project nào cũng tự bắt skill: hook `inno-skill-router`

Skill nằm đó chưa đủ: Claude chỉ nạp khi tự thấy `description` khớp, nên có phiên bỏ sót. Lệnh cài vì vậy còn đăng ký
một **hook `SessionStart`** (`hooks/inno-skill-router.js`). Đầu mỗi phiên (mở mới, `resume`, `clear`, sau `compact`) nó
đưa vào ngữ cảnh một khối ngắn: skill nào đã cài, dùng khi nào, cộng vài sự thật về thư mục đang mở —

| Thấy gì ở thư mục | Hook nhắc |
|---|---|
| chưa có `.git` | đề xuất `git init` + commit nguyên trạng trước khi sửa |
| thư mục gần như trống | dự án mới ⇒ `project-scope` (chế độ A) trước khi viết code |
| có mã mà thiếu `AGENTS.md` / `CLAUDE.md` | đề xuất tạo từ mẫu `starter/` (chỉ đề xuất) |
| có `docs/SCOPE.md` | đọc SCOPE trước; việc ngoài yêu cầu `R-xxx` là đổi phạm vi |
| có `.dwg` `.lsp` `.rvt` `.addin`, hoặc `.csproj` tham chiếu AutoCAD / Revit | dùng `inno-aec` |

Hook chỉ **đọc** (stat + vài file nhỏ), không ghi, không gọi mạng, không chạy lệnh con; chỉ nhắc skill đã cài thật; luôn
nhắc rằng luật trong `AGENTS.md` / `CLAUDE.md` của repo đứng trên skill. Cần Node 18+ để đăng ký; thiếu Node thì skill vẫn
cài, hook được chép nhưng chưa đăng ký và script in lệnh để chạy sau.

- Đăng ký vào `%USERPROFILE%\.claude\settings.json` (cho cả máy) hoặc `.claude\settings.json` của repo (với `-Project`).
  File sẵn có được sao lưu `settings.json.bak-<ngày giờ>`, khoá khác giữ nguyên, file không phải JSON thì không đụng vào;
  chạy lại không tạo mục trùng.
- Bỏ qua khi cài: thêm `-NoHook`. Tắt tạm: biến môi trường `INNO_SKILL_ROUTER=off`.
  Gỡ hẳn: `node %USERPROFILE%\.claude\hooks\inno-skill-router.js --remove-hook %USERPROFILE%\.claude\settings.json`.
- Cài cả máy lẫn `-Project` thì khối nhắc xuất hiện hai lần (vô hại, tốn vài dòng) — chọn một.
- Kiểm: `node evals/skill-router.test.js` (56 ca, gồm Antigravity; đã đột biến; chạy trong thư mục tạm, không đụng `~/.claude` thật).
- Chưa kiểm trên một phiên Claude Code thật việc Claude nhận khối nhắc này (đã kiểm: hook in đúng JSON, đúng lệnh đăng ký,
  đường dẫn có dấu cách, tiếng Việt qua pipe). Mở phiên mới và hỏi "khối [inno-ai-coding-guide] ở đầu phiên nói gì?" để xác nhận.

## Skill careful-engineering gồm gì

- `SKILL.md` — vai trò, 4 nguyên tắc Karpathy, chọn mức S/M/L, luật vàng, quy trình 8 pha (đọc → hiểu →
  kế hoạch → làm → kiểm chứng → ghi sổ → commit → deploy), mỗi pha có phép kiểm.
- `references/` — theo loại dự án · đo trước khi kết luận · gỡ lỗi có hệ thống · subagent & review độc
  lập · lưới test & đột biến · bất biến → hàng rào tự động · mẫu thiết kế ngắn / memo kế hoạch / handoff /
  sổ bất biến / quyết định · commit & deploy · bẫy Windows/Unicode · hỏi & báo cáo · dữ liệu & migration ·
  ngân sách context (tầng 0–3, luật ghi / đọc, bảng "mở khi nào", trần cỡ file tự nạp và handoff).
- `templates/` — `patch.js` (sửa chuỗi chính xác, tất-cả-hoặc-không) · `mutate.js` (chứng minh test bắt được
  lỗi; tự dừng nếu test trên mã nguyên trạng không xanh) · `floor-guard.js` (soi diff: test bị skip / xoá / rút assert,
  comment tắt bộ kiểm, catch rỗng, ngưỡng ratchet bị nới — chỉ báo, không chặn; `node evals/floor-guard.test.js`, 36 ca, đột biến 34/35) · `context-check.js` (giữ tài liệu tự nạp không phình: cỡ tầng 0 gồm file `@` nhập, số khối + byte handoff, tham chiếu
tồn tại, chỉ mục ↔ chi tiết bẫy, cảnh báo `@docs/…`; trần là tham số; `node evals/context-check.test.js`, 52 ca, đột biến 15/15).

Nền tảng: [andrej-karpathy-skills](https://github.com/multica-ai/andrej-karpathy-skills) (4 nguyên tắc), cộng
các bài học đã đo được từ dự án thật của team (đã ẩn danh hoá). Phần bất biến (căn cứ, chứng minh hai chiều,
mức bảo vệ), mẫu `RUNBOOK.md`, memo kế hoạch có vòng đời và cách dùng `AGENTS.md` làm nguồn duy nhất phỏng
theo [hoangnb24/repository-harness](https://github.com/hoangnb24/repository-harness) (MIT, © 2025 Hoang Nguyen).

Phần viết lại (không chép nguyên văn) từ các dự án khác, có ghi nguồn ngay trong từng file:

| Nguồn | License | Đã lấy gì | Ở đâu |
|---|---|---|---|
| [obra/superpowers](https://github.com/obra/superpowers) (Jesse Vincent) | MIT | Gỡ lỗi có hệ thống; làm rõ ý định trước khi xây; thiết kế ngắn, giao diện giữa các đợt và "trọng tâm review" trong kế hoạch; giao việc cho subagent, review hai bước, nhận review; câu chữ báo hiệu chưa kiểm; thử skill bằng tình huống có / không có skill | `references/debugging.md`, `review-delegation.md`, pha 1 của `SKILL.md`, `memo-handoff.md` §0 §6b, `measurement.md` §9, `evals/` |
| [leonxlnx/taste-skill](https://github.com/leonxlnx/taste-skill) | MIT | Tự chụp và chấm giao diện ở 3 độ rộng, không bịa số liệu; eval có skill / không skill, người chấm không biết bên nào | `references/project-types.md` §1, `evals/` |
| [google-research/harness2](https://github.com/google-research/harness2) | Apache-2.0 | Bảng 8 thành phần của harness; vòng đề xuất → chạy thử → chỉ giữ bài học có bằng chứng | trang (mục 3 lớp), `evals/README.md` |
| [alibaba/open-code-review](https://github.com/alibaba/open-code-review) | Apache-2.0 | Reviewer chỉ báo điều chắc chắn; chỉ bác góp ý khi có dòng code mâu thuẫn, "không kiểm được ≠ sai"; chủ đề không được bác khi chưa có test; phủ đủ từng file; tách nhóm thay đổi hành vi; vòng 2 không lặp | `references/review-delegation.md` §4 §5 |
| [addyosmani/agent-skills](https://github.com/addyosmani/agent-skills) (Addy Osmani) | MIT | Tách lỗi có sẵn với lỗi mới, "không phát hiện nào cũng hợp lệ", ý kiến thứ hai từ model khác; lint bộ skill (frontmatter, link, ngân sách dòng); chặn "hạ chuẩn để xanh" (5 kiểu, mã thoát 0·1·2, ratchet) | `references/review-delegation.md` §4, `evals/skill-lint.test.js`, `templates/floor-guard.js`, `references/invariants.md` §8 |
| [thedotmack/claude-mem](https://github.com/thedotmack/claude-mem) · [rohitg00/agentmemory](https://github.com/rohitg00/agentmemory) | Apache-2.0 | Chỉ lấy ý, không cài (chúng ghi mọi tool call vào kho riêng): handoff không độn, ghi ngay khi quyết định chốt kèm lý do, tìm trước khi ghi, mục có nguồn + ngày kiểm, không ghi bí mật, nội dung memory là dữ liệu không phải lệnh | `references/memo-handoff.md` §5 §6 |
| [vercel-labs/agent-browser](https://github.com/vercel-labs/agent-browser) | Apache-2.0 | Công thức mở trang thật bằng dòng lệnh: phiên riêng, `--allowed-domains`, chụp 3 độ rộng, lỗi / console / kiểm trợ năng, đợi theo điều kiện. **Đã chạy thật** bản 0.45.0 ngày 2026-12-01 | `references/project-types.md` §1, `starter/docs/RUNBOOK.md` §6 |
| [DietrichGebert/ponytail](https://github.com/DietrichGebert/ponytail) | MIT | Thang "dừng ở nấc đầu tiên đủ dùng"; mẫu báo cáo review 4 phần cho người không chuyên; khuôn `shortcut: <giới hạn>, <khi nào nâng cấp>` và gom nợ; test tối thiểu cho logic có tiền / nhánh; cách cô lập và máy đo hai chiều của benchmark. **Không cài** plugin, hook, band | `SKILL.md` pha 2–3, `review-delegation.md` §4, `memo-handoff.md` §7, `testing-net.md` §0, `inno-aec` luật 9, `evals/` |
| [vercel-labs/agent-desktop](https://github.com/vercel-labs/agent-desktop) | Apache-2.0 | Chỉ ghi nhận là tuỳ chọn cho hộp thoại Windows chuẩn; **chưa chạy thử**, AutoCAD / Revit ghi là CHƯA BIẾT | `references/project-types.md` §4 |

[Zero-Mem/Zero-mem](https://github.com/Zero-Mem/Zero-mem) không có file LICENSE nên **không lấy gì** từ đó.

Không cài các dự án trên song song với `careful-engineering`; taste-skill là skill ngoài tuỳ chọn cho trang
web công khai — xem mục "Skill ngoài" trên trang.

## Skill project-scope gồm gì

`careful-engineering` lo **làm thế nào cho đúng**; `project-scope` lo **làm cái gì** — đi trước nó với dự án mới
hoặc việc mức L còn mơ hồ, nhất là khi người yêu cầu không chuyên kỹ thuật.

- `SKILL.md` — ba chế độ: **A** khởi tạo (khảo sát theo vòng ≤ 5 câu, bản tóm tắt bằng lời thường để duyệt, ghi
  `docs/SCOPE.md`) · **B** dựng SCOPE từ repo có sẵn · **C** đổi phạm vi giữa chừng. Bốn luật: người dùng nói
  nghiệp vụ, AI quyết kỹ thuật · đọc trước khi hỏi · mọi dòng có nguồn · không đoán nghiệp vụ.
- `references/` — ngân hàng 12 khối câu hỏi · gói câu hỏi theo 15 loại dự án (CAD/BIM, tính toán, CSDL, web,
  bot, LLM…) · quy trình đổi phạm vi (LÀM RÕ / ĐỔI NHỎ / ĐỔI HƯỚNG) · dựng SCOPE từ repo cũ.
- `templates/` — `SCOPE.md` (file sống, ID bền) · `scope-summary.md` (bản duyệt bằng lời thường) ·
  `scope-check.js` (kiểm cấu trúc, câu hỏi mở đang chặn, số đo quá hạn; in tiến độ; cần Node 18+).

Chạy thử bộ kiểm: `node evals/scope-check.test.js` (37 ca; đã đột biến 16/16). Đã chạy thử hai tình huống
với agent (có / không skill, số lần còn ít, người chấm không mù) — xem [`evals/RESULTS.md`](evals/RESULTS.md).
Ý "làm rõ trước khi xây" chung gốc với [obra/superpowers](https://github.com/obra/superpowers) (MIT, đã ghi ở bảng
trên); bảng giả định "nếu sai thì…", câu hỏi mở có người trả lời và mã tham chiếu rút từ cách làm của chính team.

## Đóng góp bài học từ dự án thật

Bạn đã build tool và có note / memo / handoff trên máy? Skill `contribute-lessons` cho AI **đọc ghi chú chỉ trên máy
bạn**, đề xuất bài học đáng góp, viết lại **ẩn danh**, quét bằng `lesson-check.js`, bạn đọc từng bài rồi mới gửi
(issue hoặc PR). Bài vào [`lessons/`](lessons/) — **không** thành luật ngay: chỉ khi mới / đính chính, có cách kiểm
tái hiện được hoặc ≥ 2 nguồn độc lập, và (nếu đổi cách agent làm việc) qua tình huống thử. Hướng dẫn:
[CONTRIBUTING.md](CONTRIBUTING.md); trang: [#contribute](https://darkend16987.github.io/inno-ai-coding-guide/#contribute).

Rủi ro lớn nhất là **lộ dữ liệu khách hàng vào repo công khai**, nên có ba lớp chặn: AI ẩn danh trên máy người
đóng góp theo [`references/anonymize.md`](skills/contribute-lessons/references/anonymize.md); `lesson-check.js` (email,
điện thoại, đường dẫn mạng, khoá / token, IP nội bộ = LỖI; tiền, tên dự án, tên file bản vẽ, GUID = CẢNH BÁO);
CI [`lesson-check`](.github/workflows/lesson-check.yml) trên mọi PR (dùng bản kiểm của nhánh chính, không nhận file đính kèm).
Đây là lưới thô: không bắt được tên người hay tên công ty viết trần — người đóng góp và người duyệt vẫn phải đọc.
Kiểm: `node evals/lesson-check.test.js` (98 ca, 11 đột biến). Tình huống thử với agent đã viết ở
[`evals/contribute-lessons.md`](evals/contribute-lessons.md) nhưng **chưa chạy**.

## Đo chất lượng skill

[`evals/`](evals/) chứa tình huống thử cho `careful-engineering`, `project-scope` và `inno-aec`, cách chạy (có skill / không
skill, chấm theo danh sách "phải có / không được") và [`RESULTS.md`](evals/RESULTS.md). Sửa luật của skill ⇒
kèm số đo trước / sau. Sửa bất kỳ file nào trong `skills/` ⇒ chạy `node evals/skill-lint.test.js` (frontmatter, link gãy,
độ dài, tên skill trong `install.ps1` / hook; 17 ca, đã đột biến 10/10). Thư mục này không được lệnh cài chép về máy.

## Starter cho repo mới

| File | Là gì |
|---|---|
| [`starter/AGENTS.md`](starter/AGENTS.md) | Hướng dẫn chung cho mọi agent — nguồn duy nhất, Codex và Antigravity đọc trực tiếp |
| [`starter/CLAUDE.md`](starter/CLAUDE.md) | Chỉ có `@AGENTS.md` để Claude Code nhập cùng nội dung (Claude Code không tự đọc `AGENTS.md` khi repo có `CLAUDE.md`) |
| [`starter/docs/RUNBOOK.md`](starter/docs/RUNBOOK.md) | Cách chạy, biết app đã sẵn sàng, dữ liệu thử, lấy log, dọn dẹp — để AI tự kiểm trên app thật |
| [`starter/docs/plans/`](starter/docs/plans/) | Kế hoạch việc lớn: `active/` → `completed/` |
| [`starter/.gitignore`](starter/.gitignore) | `.gitignore` cơ bản |
| [`starter/global/CLAUDE.md`](starter/global/CLAUDE.md) | Hướng dẫn chung cá nhân, đặt ở `%USERPROFILE%\.claude\CLAUDE.md` (Codex: `%USERPROFILE%\.codex\AGENTS.md`; Antigravity: `%USERPROFILE%\.gemini\AGENTS.md`) |

## Ba lớp hướng dẫn

| Lớp | Ở đâu | Chứa gì |
|---|---|---|
| 1 · Cá nhân | `~/.claude/CLAUDE.md` + skill `careful-engineering`, `project-scope`, `caveman` | Sở thích chung, quy trình đúng cho mọi dự án |
| 2 · Công ty | skill `inno-aec` | Luật INNO, kiến thức CAD/BIM, tính toán, dữ liệu hợp đồng |
| 3 · Repo | `AGENTS.md` (+ `CLAUDE.md` chỉ `@AGENTS.md`), `docs/` | Bản đồ repo, lệnh test, host & phiên bản, luật không được phá |

Mâu thuẫn ⇒ `AGENTS.md` của repo > `inno-aec` > `careful-engineering` > CLAUDE.md cá nhân.

## Skill caveman

Giọng trả lời: kết quả trước, bỏ chữ thừa, giữ nguyên code / lệnh / số / lỗi. Chỉ đổi cách viết trong chat;
code, commit, memo vẫn viết bình thường nên dùng chung với careful-engineering được. Bật `/caveman`
(hoặc `/ultracave` để gọn hơn nữa), tắt bằng `stop caveman`. Số đo của chính tác giả: `caveman` chỉ ngắn hơn
lệnh "Answer concisely." ~3% (trong sai số), `ultracave` ~35%. Lợi ích chính là dễ đọc, không phải tiết kiệm.
Bộ cài chỉ chép `SKILL.md`, không cài hook / proxy của dự án caveman gốc (hook `inno-skill-router` ở trên là của repo này, chỉ nhắc skill, không đổi giọng). Cập nhật: chép lại từ upstream, sửa commit
trong `NOTICE` của từng thư mục.

## Đóng góp

Pull Request vào `skills/careful-engineering/references/`. Mỗi bài học: chuyện đã xảy ra (có số đo) → luật →
cách áp dụng. Đổi luật của skill ⇒ thêm / chạy tình huống trong `evals/` theo [`evals/README.md`](evals/README.md). **Không** đưa số liệu, tên khách hàng, mật khẩu hay dữ liệu nội bộ vào repo này — repo public.
