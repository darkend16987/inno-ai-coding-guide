# Giao việc cho subagent, review độc lập, nhận review

Claude Code, Codex và nhiều agent khác giao được việc cho **subagent** (agent con có ngữ cảnh riêng).
Dùng đúng thì nhanh hơn và soát được lỗi mà người viết không thấy; dùng sai thì tốn token và mang về
những báo cáo "xong" chưa ai kiểm.

*Phỏng theo các skill subagent-driven-development, requesting-code-review và receiving-code-review của
[obra/superpowers](https://github.com/obra/superpowers) (MIT, © Jesse Vincent).*

*§4 (luật cho reviewer, ba nhóm, phủ đủ, vòng 2) và §5 bước 3 viết lại ý từ bộ lọc nhận xét và skill
`delegate` của [alibaba/open-code-review](https://github.com/alibaba/open-code-review) (Apache-2.0, © 2026 Alibaba) và
skill code-review-and-quality, doubt-driven-development của [addyosmani/agent-skills](https://github.com/addyosmani/agent-skills)
(MIT, © 2025 Addy Osmani).*

## 1. Khi nào giao, khi nào tự làm

| Giao cho subagent | Tự làm |
|---|---|
| Đọc / tìm kiếm rộng nhiều thư mục, chỉ cần kết luận | Việc vài lệnh, biết sẵn file nào |
| Các phần **độc lập** của kế hoạch (không chung file, không cần kết quả của nhau) | Các bước dính nhau, cùng sửa một file |
| **Review** cần con mắt không bị kéo theo cách nghĩ của người viết | Kiểm chứng cuối cùng trước khi báo người dùng |

Mỗi lần giao tốn một ngữ cảnh mới ⇒ phân vân thì tự làm.

## 2. Viết lời giao việc (brief)

Subagent **không thấy** cuộc trò chuyện. Lời giao là toàn bộ những gì nó biết:
- Mục tiêu và **tiêu chí xong** đo được; phạm vi: được sửa file nào, **không** được chạm gì.
- Đường dẫn chính xác cần đọc; điều đã loại trừ (để nó khỏi đi lại đường cũ); luật repo liên quan (`BI-*`).
- Lệnh test phải chạy và câu chữ "xanh" của runner; yêu cầu báo **phần chưa kiểm**.
- Không giao kèm giả thuyết của mình khi muốn nó tự kiểm — agent được đưa giả thuyết thường "xác nhận" nó.

## 3. Báo cáo của subagent là LỜI KHAI, không phải bằng chứng

- "Đã xong, test xanh" ⇒ tự xem `git diff` / `git status`, tự chạy lại lệnh kiểm then chốt trước khi nói
  với người dùng ([measurement.md](measurement.md)).
- Lý do thiết kế trong báo cáo ("để đơn giản", "theo YAGNI") cũng là lời tự chấm — xét code theo chính nó.
- Không bao giờ chuyển tiếp báo cáo của subagent cho người dùng như kết quả đã xác nhận.

## 4. Review độc lập (trước khi báo xong việc mức L, trước merge)

Giao cho một agent **mới** (không mang ngữ cảnh phiên làm việc), đưa: yêu cầu / thiết kế / kế hoạch, mô
tả ngắn đã làm gì, khoảng commit (`BASE_SHA..HEAD_SHA`). Yêu cầu nó trả **hai kết luận riêng**:

1. **Đúng yêu cầu chưa** — có làm thiếu, làm thừa (tính năng không ai xin), hiểu lệch chỗ nào. Mục nào
   không kiểm được chỉ từ diff (yêu cầu nằm ở code không đổi) ⇒ liệt kê riêng "chưa kiểm được từ diff" —
   người giao phải tự kiểm từng mục đó.
2. **Chất lượng** — lỗi, ca biên, test có đỏ được không, đọc có hiểu không, có phá `BI-*` nào không.

Mức độ: **Nghiêm trọng** (sửa ngay) · **Quan trọng** (sửa trước khi đi tiếp) · **Nhỏ** (ghi lại).
Reviewer chỉ đọc: không sửa cây làm việc, không đổi nhánh. Ngoài diff chỉ xem khi gọi tên được một rủi ro
cụ thể (đổi hợp đồng hàm ⇒ xem các nơi gọi).

**Luật dán kèm lời giao cho reviewer:**
- **Chắc rồi mới báo.** Báo sai làm người nhận mất tin vào cả bản review. Thiếu ngữ cảnh ⇒ đọc thêm nơi
  gọi / điều kiện chặn sẵn / test rồi mới kết luận, hoặc đưa vào "chưa kiểm được". **Không có phát hiện nào
  cũng là kết quả hợp lệ** — đừng độn cho đủ danh sách.
- **Tự loại phát hiện sai trước khi báo:** nơi gọi, guard hay test hiện có đã loại trừ nó ⇒ bỏ. Phát hiện
  về hành vi mà chạy thử được thì chạy, ghi rõ *đã chạy* hay *chỉ đọc code*.
- **Chạy thử ở thư mục tạm ngoài repo, dọn khi xong.** Không để lại file trong cây làm việc của người dùng
  (đo A/B 2026-11-30: 1/6 bài review để lại 5 file `repro/` trong thư mục người dùng — `evals/RESULTS.md`).
- **Không nhận xét** code không đổi hay đã xoá (trừ khi chính diff làm nó sai), không bắt lỗi mà formatter /
  linter của repo đã lo.

**Mỗi phát hiện ghi:** `file:dòng` + **trích nguyên văn** dòng code · vì sao sai (đầu vào nào → kết quả sai
nào) · cách sửa · mức độ · *đã chạy* / *chỉ đọc*.

**Mẫu báo cáo gửi người dùng** (mặc định cho mọi review do người dùng nhờ — người đọc thường là chủ dự án, KTS, KS, không chuyên) —
trình bày thêm cho dễ đọc, không bỏ phần trên:
- Mở bằng 2–3 câu *thay đổi này làm gì*, nêu **giả định tải** (một người chạy mỗi sáng hay nhiều người cùng lúc; lấy từ
  README / cấu hình triển khai) và xếp mức theo tải đó.
- **Đánh số liên tục xuyên các nhóm** để người đọc nói "sửa 2 và 5".
- Mỗi phát hiện đủ **4 phần ngắn**: *Là gì* (đoạn này làm việc gì) · *Vấn đề* (tình huống cụ thể → kết quả sai) ·
  *Cách sửa* (nhỏ nhất, ưu tiên cách xoá code) · *Nếu bỏ qua* (hậu quả người dùng thấy).
- Cuối: dòng kết luận và dòng **Chưa kiểm:** (không có thì ghi "không có"). Không có ca cụ thể thì không là phát hiện.
- Dòng `shortcut:` còn đúng với tải thực là **quyết định**, không phải phát hiện ([memo-handoff.md](memo-handoff.md) §7).

*Mẫu trình bày phỏng theo `/ponytail-review` của [DietrichGebert/ponytail](https://github.com/DietrichGebert/ponytail) (MIT, © 2026 DietrichGebert).*

**Báo cáo tách ba nhóm**, không trộn:
1. Lỗi **do thay đổi này** gây ra.
2. Lỗi **có sẵn từ trước**, thấy khi đọc — ghi riêng; không chặn merge trừ khi nghiêm trọng.
3. **Thay đổi hành vi**, kể cả khi cố ý: màn hình / quy trình / con số nào, *trước → nay*, ở đâu. Người
   giao quyết có chấp nhận không.

**Phủ đủ:** liệt kê mọi file trong diff là `đã xem` hoặc `bỏ qua — vì …`, kèm số `x/y`. Xem file triển khai
không thay cho xem file giao diện / cấu hình / bản dịch đi kèm. Cuối báo cáo một dòng kết luận: **merge được**
· **sửa rồi merge** · **chưa merge được**.

**Vòng 2** (mức L, diff lớn): giao một agent mới khác, đưa danh sách phát hiện **đã xác nhận** ở vòng 1 kèm
câu "đừng lặp lại, xem lại toàn bộ các file". Không đưa kế hoạch hay giả thuyết của vòng 1 — nó thành trần
của vòng 2. Dừng khi một vòng không thêm phát hiện mới; tối đa 3 vòng.

**Ý kiến thứ hai từ model khác:** team dùng cả Claude Code và Codex ⇒ việc mức L có thể giao thêm một bản
review chỉ-đọc cho công cụ kia, cùng lời giao. Hai bên bất đồng ⇒ tự phân xử bằng code / test / số đo,
không theo số đông.

## 5. Nhận review (từ agent hay từ người)

1. Đọc hết, chưa phản ứng.
2. Diễn lại yêu cầu bằng lời mình; mục nào không rõ ⇒ **hỏi trước, chưa sửa gì** (sửa nửa vời theo mục đã
   hiểu, bỏ mục chưa hiểu, thường sai cả hai).
3. **Kiểm với code thật**: góp ý có đúng với repo này không, có phá gì khác không? **Chỉ bác** một góp ý
   khi chỉ ra được dòng code / test / số đo mâu thuẫn với nó. "Chưa kiểm được" không có nghĩa là sai ⇒
   ghi lại và hỏi. **Không bác khi chưa có test** các góp ý về: đồng thời (khoá, race), tương thích / đổi
   hành vi, tham số nhận vào mà không dùng, và **con số người khác dùng** (diện tích, khối lượng, tiền) —
   viết test tái hiện điều góp ý nói; test đó xanh trên code hiện tại thì mới bác được.
4. Đúng ⇒ sửa từng mục, test từng mục. Sai ⇒ **phản biện có lý lẽ** và bằng chứng (test, dòng code).
5. Không đồng ý cho có ("Anh nói rất đúng!") — hành động hoặc lý lẽ thay cho lời khen.
6. Góp ý vượt phạm vi việc này ⇒ ghi vào sổ việc mở, không gộp vào commit hiện tại.

## 6. Trong lúc chạy một kế hoạch đã duyệt

Đừng dừng hỏi "làm tiếp nhé?" giữa các đợt ([asking-the-owner.md](asking-the-owner.md) §2). Gặp chỗ kế
hoạch không nói ⇒ tự quyết, ghi vào memo §7 dạng `quyết định — vì — nếu sai thì tốn gì`, rồi đi tiếp.
Chỉ dừng khi: thao tác khó lùi / ra ngoài (xoá, push, deploy, gửi tin), việc liên quan bảo mật, hoặc kế
hoạch hỏng tới mức mọi hướng đi đều là đoán.
