# Tìm bài học trong ghi chú của chính bạn

Mục tiêu: từ vài chục trang memo / handoff, chọn ra **vài** điều đáng để người khác biết. Ít mà chắc hơn nhiều mà
loãng — người duyệt đọc từng bài, và mỗi bài không có bằng chứng là một bài bị loại.

## 1. Đọc ở đâu (chỉ trong phạm vi người dùng cho phép)

| Nguồn | Hay có gì |
|---|---|
| `docs/HANDOFF.md`, memo bàn giao | "lỗi của chính tôi trong phiên + luật rút ra", quyết định bị đảo, phần chưa kiểm |
| `docs/plans/` (cả `done/`) | mục "rủi ro", "thất bại dù đúng kỹ thuật", chỗ kế hoạch đổi giữa chừng |
| `docs/REGRESSION-GUARD.md`, sổ bất biến | mỗi mục là một lỗi đã xảy ra + căn cứ + cách chặn |
| `docs/RUNBOOK.md` | mục CHƯA BIẾT đã được xác minh, bẫy khi chạy / cài |
| `CHANGELOG`, `git log` | `git log --grep="fix\|sửa\|lỗi\|hồi quy" --oneline`; đọc **thân** commit, không chỉ tiêu đề |
| Ghi chú phiên của AI agent (memo trong repo) | "hoá ra…", "nguyên nhân là…" — nhưng đây là **lời AI**: kiểm có số đo đi kèm không |

Không đọc: thư mục khách hàng, hợp đồng, nhân sự, bảng lương, file `.env` / khoá, dữ liệu mẫu thật.

## 2. Dấu hiệu của một bài học

Tìm các cụm sau (tiếng Việt và Anh), rồi đọc ~10 dòng quanh chúng:

`hoá ra` · `nguyên nhân` · `root cause` · `lỗi do` · `mất … giờ` · `bẫy` · `không ngờ` · `thử … không được` ·
`đã sai` · `hồi quy` · `regression` · `workaround` · `chỉ xảy ra khi` · `chỉ trên … <năm>` · `bài học` ·
`luật` · `lần sau` · `đừng` · `không dùng … vì`

Loại ứng viên **đáng giá nhất**, theo thứ tự:
1. **Đính chính** — điều skill đang dặn mà thực tế sai / thiếu điều kiện.
2. **Bẫy theo phiên bản** — chỉ đúng với AutoCAD / Revit / SketchUp năm X, API đổi hành vi giữa các năm.
3. **Lỗi im lặng** — kết quả sai mà không báo lỗi (đơn vị, làm tròn, thứ tự, mã hoá, múi giờ).
4. **Cách kiểm** làm được việc mà trước đó tưởng không kiểm được (test ngoài host, golden, đối chiếu chéo).
5. **Cách làm việc với AI agent** thất bại theo kiểu lặp lại (agent bỏ qua bước nào, cách chặn có đo được).

## 3. Cái nào KHÔNG nên gửi

- Quyết định riêng của dự án (đặt tên, bố cục thư mục, thư viện đã chọn) — không tổng quát.
- Sở thích, quy ước cá nhân; "nên dùng tool X" không có so sánh đo được.
- Lỗi chính tả, lỗi gõ, lỗi do thiếu đọc tài liệu mà tài liệu hãng đã nói rõ (trừ khi tài liệu sai).
- Mọi thứ chỉ hiểu được khi biết khách hàng / dự án cụ thể.
- Điều bạn **chưa tự kiểm** mà chỉ nghe nói → ghi `nghe-nói` hoặc bỏ.

## 4. Đối chiếu với skill đã cài (trước khi đề xuất)

Skill cài ở `%USERPROFILE%\.claude\skills\` (hoặc `.claude\skills\` của repo). Với mỗi ứng viên, tìm 2–3 từ khoá:

```powershell
Select-String -Path "$HOME\.claude\skills\inno-aec\*\*.md","$HOME\.claude\skills\careful-engineering\references\*.md" -Pattern "feet","Transaction" -SimpleMatch | Select-Object -First 10
```

- Có và **khớp** → bỏ, báo "đã có ở `file §mục`".
- Có nhưng **thiếu điều kiện / sai** → viết bài, kind `bẫy` hoặc `luật`, và nêu rõ mục nào cần **ĐÍNH CHÍNH**.
- Không thấy → ứng viên mới. Chưa có skill cho chủ đề (ví dụ SketchUp, Rhino) vẫn nhận: bài sẽ nằm ở `lessons/`
  cho tới khi đủ bài cùng chủ đề để mở file mới.

## 5. Chấm mức bằng chứng — theo NGUỒN

| `evidence` | Điều kiện (nguồn phải cho thấy) |
|---|---|
| `đã-đo` | có số hoặc ca tái hiện cụ thể: trước / sau, đáp án tay, log pass / fail |
| `gặp-nhiều-lần` | ghi chú nói rõ ≥ 2 lần xảy ra, ở 2 việc khác nhau |
| `gặp-1-lần` | một lần, có nguyên nhân gốc được giải thích |
| `nghe-nói` | không có trong ghi chú của chính bạn, hoặc chỉ là phỏng đoán |

Ghi chú chỉ nói "đã sửa, giờ chạy đúng" mà không nói **vì sao** và **đo gì** → tối đa `gặp-1-lần`, và mục
"Nguyên nhân" phải ghi "chưa rõ" thay vì bịa.

## 6. Bảng ứng viên trả lại người dùng

```
| # | Bài học (đã ẩn danh) | Bằng chứng nguồn có | Đã có trong skill? | evidence |
|---|---|---|---|---|
| 1 | accoreconsole nạp DLL im lặng khi thiếu TRUSTEDPATHS: log trống, mã thoát 0 | HANDOFF.md:84 có log trước/sau | một phần (autocad.md §3 có TRUSTEDPATHS; chưa nêu triệu chứng im lặng) | đã-đo |
Bỏ: ① "đặt tên lớp theo mã dự án" (riêng dự án) · ② "SketchUp lag" (chưa có nguyên nhân) …
```
