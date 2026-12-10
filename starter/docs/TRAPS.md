# Bẫy đã gặp — chi tiết

Mỗi bẫy cần hơn một dòng có một mục `### Tnn` ở đây; dòng chỉ mục một dòng nằm ở `AGENTS.md` mục *Điều dễ vướng* và
trỏ về mã. Mã không đổi, không dùng lại (bẫy hết đúng ⇒ ghi "Hết hiệu lực từ <ngày>" dưới tiêu đề, giữ neo). Chỉ ghi bẫy đã
gây lỗi thật, kèm cách đo / tái hiện — không ghi điều code hay README đã nói.

Khuôn một mục (xoá khối này khi đã có mục thật; khối mã không tính là mục):

```markdown
### T01 · <triệu chứng người ta thấy>
- **Bối cảnh:** <khi nào xảy ra, ở đâu>
- **Tái hiện / số đo:** <lệnh hoặc bước + kết quả đã thấy, ngày đo>
- **Cách tránh:** <việc phải làm / không làm>
- **Vì sao:** <nguyên nhân gốc, để biết khi nào được đảo>
- **Hàng rào:** <lệnh check đỏ khi bẫy quay lại — `npm run lint` rule X, `tests/…`, `scripts/…` | chưa: <vì sao máy không kiểm được>>
```

Lời dặn ở đây agent có thể đọc rồi vẫn quên; check thì đỏ mỗi lần. Gặp bẫy ⇒ chọn bậc **đầu tiên** làm được: (a) lint rule /
script quét mã, thông báo lỗi nói luôn cách sửa → (b) test tái hiện → (c) hook / script kiểm trước khi chạy → (d) chỉ ghi chữ,
kèm lý do. Cách viết check đỏ đúng lúc và chứng minh hai chiều: skill careful-engineering, file *invariants.md* trong
`references/` của skill đó, §2–4. Bẫy đã có hàng rào thì mục này chỉ cần đủ để hiểu thông báo lỗi.

Chỉ mục ↔ chi tiết phải khớp hai chiều và không lặp mã: kiểm bằng `node scripts/context-check.js` (xem `AGENTS.md` mục *Giữ file này nhỏ*).
