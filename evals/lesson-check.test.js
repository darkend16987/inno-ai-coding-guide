// Test cho skills/contribute-lessons/templates/lesson-check.js — chạy: node evals/lesson-check.test.js
// In "N/M" và thoát 1 nếu có ca đỏ. Cần Node 18+, không cần mạng, không cần agent.
// Gồm: ca dương / ca âm cho từng quy tắc nhạy cảm (dữ liệu giả, tự đặt), ca cấu trúc, mã thoát của dòng lệnh,
// và phần ĐỘT BIẾN: làm hỏng bản sao của script một chỗ rồi đòi bộ ca CLI phải đỏ — chứng minh test bắt được lỗi.
"use strict";
const assert = require("assert");
const fs = require("fs");
const os = require("os");
const path = require("path");
const { spawnSync } = require("child_process");

const SCRIPT = path.join(__dirname, "..", "skills", "contribute-lessons", "templates", "lesson-check.js");
const TEMPLATE = path.join(__dirname, "..", "skills", "contribute-lessons", "templates", "lesson.md");
const { check, scanSensitive } = require(SCRIPT);

// Bài học hợp lệ, không lỗi, không cảnh báo (nội dung giả, chung chung).
const GOOD = `---
title: Đổi đơn vị ở ranh giới đọc dữ liệu
kind: bẫy
domain: revit, calc
host: Revit 2025
evidence: đã-đo
date: 2026-12
contributor: ẩn danh
status: mới
---

## 1. Chuyện đã xảy ra

Tool tính diện tích sàn cho kết quả lớn hơn đáp án tính tay khoảng mười lần, chỉ trên model xuất từ Revit.

## 2. Nguyên nhân

Revit trả độ dài bằng feet. Đã loại trừ lỗi làm tròn bằng cách in giá trị thô trước và sau khi đổi đơn vị.

## 3. Luật rút ra

Đổi feet sang mét ngay tại nơi đọc dữ liệu; mọi hàm bên trong chỉ nhận mét.

## 4. Cách kiểm

Trước khi sửa: 1076 m2. Sau khi sửa: 100 m2. Đáp án tính tay: 100 m2 trên cùng một sàn hình chữ nhật.

## 5. Khi nào không áp dụng

Chỉ với API trả đơn vị nội bộ của Revit; dữ liệu đã xuất ra file có đơn vị khai báo rõ thì đọc theo khai báo.

## 7. Xác nhận ẩn danh

- [x] Không có tên khách hàng, chủ đầu tư, công ty, dự án
- [x] Không có tên, email, số điện thoại của người thật
- [x] Không có số tiền thật
- [x] Không có đường dẫn máy chủ, khoá, mật khẩu
`;

let pass = 0, fail = 0;
function t(name, fn) {
  try { fn(); pass++; } catch (e) { fail++; console.log(`ĐỎ  ${name}\n    ${String(e.message).split("\n").join("\n    ")}`); }
}
const ids = (r, level) => r[level].map((f) => f.rule);
const mut = (text, from, to) => { assert.ok(text.includes(from), "đột biến không tìm thấy: " + from); return text.replace(from, to); };
const withLine = (line) => mut(GOOD, "Đổi feet sang mét", line + "\nĐổi feet sang mét");

// ---- nền
t("bài hợp lệ: không lỗi, không cảnh báo", () => {
  const r = check(GOOD);
  assert.deepStrictEqual(r.errors, [], JSON.stringify(r.errors));
  assert.deepStrictEqual(r.warnings, [], JSON.stringify(r.warnings));
  assert.ok(r.ok);
});

// ---- cấu trúc
t("thiếu khối khoá đầu file", () => assert.ok(ids(check(GOOD.replace(/^---[\s\S]*?\n---\n/, "")), "errors").includes("frontmatter")));
for (const key of ["title", "kind", "domain", "host", "evidence", "date", "contributor", "status"]) {
  t(`thiếu khoá ${key}`, () => assert.ok(check(GOOD.replace(new RegExp(`^${key}:.*\\n`, "m"), "")).errors.some((e) => e.rule === "frontmatter" && e.msg.includes(`"${key}"`))));
}
t("kind lạ", () => assert.ok(check(mut(GOOD, "kind: bẫy", "kind: chuyện-vui")).errors.some((e) => e.msg.startsWith("kind:"))));
t("evidence lạ", () => assert.ok(check(mut(GOOD, "evidence: đã-đo", "evidence: chắc-chắn")).errors.some((e) => e.msg.startsWith("evidence:"))));
t("domain không có trong danh sách", () => assert.ok(check(mut(GOOD, "domain: revit, calc", "domain: revit, blender")).errors.some((e) => e.msg.includes("blender"))));
t("date sai dạng", () => assert.ok(check(mut(GOOD, "date: 2026-12", "date: 12/2026")).errors.some((e) => e.msg.startsWith("date:"))));
t("giá trị không dấu vẫn nhận (da-do, bay)", () => assert.strictEqual(check(mut(mut(GOOD, "evidence: đã-đo", "evidence: da-do"), "kind: bẫy", "kind: bay")).errors.length, 0));
t("ghi chú # sau giá trị khoá được bỏ qua", () => assert.strictEqual(check(mut(GOOD, "kind: bẫy", "kind: bẫy   # bẫy | luật")).errors.length, 0));
for (const heading of ["Chuyện đã xảy ra", "Nguyên nhân", "Luật rút ra", "Cách kiểm", "Khi nào không áp dụng", "Xác nhận ẩn danh"]) {
  t(`thiếu mục ${heading}`, () => assert.ok(check(GOOD.replace(new RegExp(`^## \\d+\\. ${heading}$`, "m"), "## Mục khác")).errors.some((e) => e.rule === "section" && e.msg.includes(heading))));
}
t("mục quá ngắn", () => assert.ok(check(mut(GOOD, "Revit trả độ dài bằng feet. Đã loại trừ lỗi làm tròn bằng cách in giá trị thô trước và sau khi đổi đơn vị.", "Do feet.")).errors.some((e) => e.msg.includes("quá ngắn"))));
t("còn chỗ giữ chỗ <ĐIỀN…>", () => assert.ok(ids(check(mut(GOOD, "Đổi đơn vị ở ranh giới đọc dữ liệu", "<ĐIỀN: tiêu đề>")), "errors").includes("placeholder")));
t("còn ô xác nhận ẩn danh chưa tích", () => assert.ok(ids(check(mut(GOOD, "- [x] Không có số tiền thật", "- [ ] Không có số tiền thật")), "errors").includes("anonymity")));
t("mục xác nhận không có ô tích nào", () => assert.ok(check(GOOD.replace(/- \[x\] .*\n/g, "")).errors.some((e) => e.msg.includes("ô tích"))));
t('evidence "đã-đo" mà Cách kiểm không có số', () => {
  const g = mut(GOOD, "Trước khi sửa: 1076 m2. Sau khi sửa: 100 m2. Đáp án tính tay: 100 m2 trên cùng một sàn hình chữ nhật.", "Đã thử lại trên vài sàn thì thấy kết quả đúng và khớp với bản tính tay của người làm.");
  assert.ok(ids(check(g), "errors").includes("evidence"));
  assert.ok(!ids(check(mut(g, "evidence: đã-đo", "evidence: gặp-1-lần")), "errors").includes("evidence"));
});
t('evidence "nghe-nói" cảnh báo', () => assert.ok(ids(check(mut(GOOD, "evidence: đã-đo", "evidence: nghe-nói")), "warnings").includes("evidence")));
t("khối chú thích HTML không tính vào nội dung mục", () => assert.ok(check(mut(GOOD, "Đổi feet sang mét ngay tại nơi đọc dữ liệu; mọi hàm bên trong chỉ nhận mét.", "<!-- gợi ý dài dài dài dài dài dài dài dài -->")).errors.some((e) => e.msg.includes("Luật rút ra"))));
t("bài quá dài cảnh báo", () => assert.ok(ids(check(GOOD + "\n".repeat(160)), "warnings").includes("length")));

// ---- nhạy cảm: mỗi quy tắc có ca dương và ca âm
const pos = (rule, sample, level = "errors") => t(`+ ${rule}: bắt "${sample.slice(0, 40)}"`, () => assert.ok(ids(check(withLine(sample)), level).includes(rule), JSON.stringify(check(withLine(sample))[level])));
const neg = (rule, sample, level = "errors") => t(`- ${rule}: bỏ qua "${sample.slice(0, 40)}"`, () => assert.ok(!ids(check(withLine(sample)), level).includes(rule), JSON.stringify(check(withLine(sample))[level])));

pos("email", "Hỏi bạn Lan qua lan.nguyen@congty-abc.com.vn nhé.");
neg("email", "Gửi lệnh qua <email> theo mẫu.");
neg("email", "Cài agent-browser@0.45.0 bằng npm.");
pos("phone", "Gọi 0912345678 để hỏi.");
pos("phone", "Gọi +84 912 345 678 để hỏi.");
pos("phone", "Số bàn 024-3825-1234 trong file.");
neg("phone", "Sai số 0.5 mm trên Revit 2025 và 12345 điểm.");
pos("unc-path", "Mở \\\\fileserver01\\duan\\ban-ve.");
neg("unc-path", "Dùng ký tự \\\\ để thoát chuỗi.");
pos("user-path", "Log ở C:\\Users\\nguyenvana\\AppData\\Local\\x.log");
neg("user-path", "Log ở C:\\Users\\<ten>\\AppData\\Local\\x.log");
neg("user-path", "Log ở %USERPROFILE%\\AppData\\Local\\x.log");
pos("unix-home", "Chạy ở /home/lanpham/du-an.");
neg("unix-home", "Chạy ở ~/du-an.");
pos("private-ip", "Server ở 192.168.1.20 và 10.0.5.7.");
neg("private-ip", "Revit 2025.3.1.10 và IP ví dụ 8.8.8.8.");
pos("secret-token", "Key AIzaSyA1234567890abcdefghijklmnopqrstuvw dùng cho Gemini.");
pos("secret-token", "Token ghp_abcdefghijklmnopqrstuvwxyz0123456789AB bị lộ.");
neg("secret-token", "Khoá bắt đầu bằng sk- rồi tới chuỗi ngẫu nhiên.");
pos("jwt", "Header eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiIxMjM0NTY3ODkwIn0.abcdefghij dán nhầm.");
pos("private-key", "-----BEGIN RSA PRIVATE KEY-----");
pos("secret-assign", "Đặt password = Matkhau@2024 trong cấu hình.");
pos("secret-assign", "api_key: abcdef123456 trong file .env");
neg("secret-assign", "Đặt password = <mật-khẩu> trong cấu hình.");
neg("secret-assign", "Đặt token=*** rồi chạy.");
neg("secret-assign", "Đặt API_KEY=%GEMINI_KEY% trong môi trường.");
pos("url-cred", "Clone từ https://user:p4ssw0rd@git.noi-bo.vn/repo.git");
pos("url-token", "Tải từ https://x.vn/file?token=abcdef1234567890");
neg("url-token", "Tải từ https://x.vn/file?page=2");
pos("money", "Hợp đồng khoảng 2,5 tỷ đồng.", "warnings");
pos("money", "Đơn giá 350.000 VND mỗi m2.", "warnings");
neg("money", "Tên hàm trục chính có 2 trục.", "warnings");
pos("project-name", "Trong dự án Vinaxyz thì xảy ra.", "warnings");
pos("project-name", "Khách hàng Hòa Bình yêu cầu.", "warnings");
neg("project-name", "Trong một dự án nhà cao tầng thì xảy ra.", "warnings");
neg("project-name", "Dự án này dùng Revit 2025.", "warnings");
neg("project-name", "Có dự án Revit và dự án ETL; chủ đầu tư A tính khác chủ đầu tư B.", "warnings");
pos("drawing-file", "Mở file TOA-NHA-B-A3-final.dwg lên.", "warnings");
neg("drawing-file", "Mở file ban-ve-mau.dwg lên.", "warnings");
neg("drawing-file", "Mở file sample.rvt lên.", "warnings");
pos("abs-path", "Đặt ở D:\\DuAn\\KhachHangX\\CAD\\ban-ve", "warnings");
neg("abs-path", "Bundle ở C:\\ProgramData\\Autodesk\\ApplicationPlugins", "warnings");
pos("guid", "Model 3f2504e0-4f89-11d3-9a0c-0305e82c3301 bị lỗi.", "warnings");
pos("long-number", "Mã số thuế 0101234567 trong hồ sơ.", "warnings");
neg("long-number", "Có 12345 điểm và 98,5 phần trăm.", "warnings");

t("che giá trị khi báo (không lặp lại bí mật trong log)", () => {
  const secret = "AIzaSyA1234567890abcdefghijklmnopqrstuvw";
  const r = check(withLine(`Key ${secret} dùng cho Gemini.`));
  const text = JSON.stringify(r);
  assert.ok(!text.includes(secret.slice(4)), text);
  assert.ok(r.errors.some((e) => e.rule === "secret-token"));
});
t("số dòng báo đúng", () => {
  const lines = withLine("Gọi 0912345678 để hỏi.").split("\n");
  const want = lines.findIndex((l) => l.includes("0912345678")) + 1;
  assert.strictEqual(scanSensitive(withLine("Gọi 0912345678 để hỏi.")).find((f) => f.rule === "phone").line, want);
});
t("lỗi nhạy cảm nằm trong khối code vẫn bị bắt", () => assert.ok(ids(check(withLine("```\nconst k = 'AIzaSyA1234567890abcdefghijklmnopqrstuvw';\n```")), "errors").includes("secret-token")));
t("CRLF không làm hỏng việc kiểm", () => assert.deepStrictEqual(check(GOOD.replace(/\n/g, "\r\n")).errors, []));

// ---- dòng lệnh
const dir = fs.mkdtempSync(path.join(os.tmpdir(), "lesson-check-"));
const lessons = path.join(dir, "lessons");
fs.mkdirSync(lessons);
const cli = (args, script = SCRIPT) => spawnSync(process.execPath, [script].concat(args), { encoding: "utf8" });
const put = (name, text) => { const f = path.join(lessons, name); fs.writeFileSync(f, text, "utf8"); return f; };
const BAD_PHONE = withLine("Gọi 0912345678 để hỏi.");
const WARN_ONLY = withLine("Hợp đồng khoảng 2,5 tỷ đồng.");

// Bộ ca CLI dùng cho cả bản thật lẫn bản đột biến. Trả về danh sách ca đỏ.
function battery(script) {
  const red = [];
  const c = (name, fn) => { try { fn(); } catch (e) { red.push(name); } };
  const good = put("tot.md", GOOD), bad = put("xau.md", BAD_PHONE), warn = put("canh-bao.md", WARN_ONLY);
  c("tốt thoát 0", () => assert.strictEqual(cli([good], script).status, 0));
  c("lỗi thoát 1", () => assert.strictEqual(cli([bad], script).status, 1));
  c("lỗi báo đúng file", () => assert.ok(cli([bad], script).stdout.includes("xau.md")));
  c("không in số điện thoại thật", () => assert.ok(!cli([bad], script).stdout.includes("0912345678")));
  c("cảnh báo thoát 0", () => assert.strictEqual(cli([warn], script).status, 0));
  c("cảnh báo --strict thoát 1", () => assert.strictEqual(cli([warn, "--strict"], script).status, 1));
  c("không có tham số thoát 2", () => assert.strictEqual(cli([], script).status, 2));
  c("file không có thoát 2", () => assert.strictEqual(cli([path.join(dir, "khong-co.md")], script).status, 2));
  c("tham số lạ thoát 2", () => assert.strictEqual(cli([good, "--bay-ba"], script).status, 2));
  c("thư mục: một file xấu làm cả thư mục đỏ", () => assert.strictEqual(cli([lessons], script).status, 1));
  fs.rmSync(good); fs.rmSync(bad); fs.rmSync(warn);
  // Cổng kiểm không được lách bằng tên file: chỉ README.md và _EXAMPLE.md được miễn, và chỉ khi duyệt thư mục.
  const solo = path.join(dir, "solo");
  fs.mkdirSync(solo, { recursive: true });
  const lach = path.join(solo, "_lach.md");
  fs.writeFileSync(lach, BAD_PHONE, "utf8");
  c("tên bắt đầu bằng _ không lách được cổng", () => assert.strictEqual(cli([solo], script).status, 1));
  fs.rmSync(lach);
  const readme = path.join(solo, "README.md");
  fs.writeFileSync(readme, BAD_PHONE, "utf8");
  c("README.md trong thư mục được miễn", () => assert.strictEqual(cli([solo], script).status, 0));
  c("README.md chỉ đích danh vẫn bị kiểm", () => assert.strictEqual(cli([readme], script).status, 1));
  fs.rmSync(readme);
  const txt = path.join(solo, "bai.txt");
  fs.writeFileSync(txt, GOOD, "utf8");
  c("file không phải .md chỉ đích danh thoát 2", () => assert.strictEqual(cli([txt], script).status, 2));
  fs.rmSync(solo, { recursive: true, force: true });
  return red;
}
t("CLI: bộ ca CLI xanh hết trên bản thật", () => assert.deepStrictEqual(battery(SCRIPT), []));
t("CLI: thư mục chỉ bỏ qua README.md và _EXAMPLE.md", () => {
  put("README.md", "# không phải bài học " + "0912345678");
  put("_EXAMPLE.md", "<ĐIỀN: mẫu> 0912345678");
  const good = put("tot.md", GOOD);
  const r = cli([lessons]);
  fs.rmSync(path.join(lessons, "README.md")); fs.rmSync(path.join(lessons, "_EXAMPLE.md")); fs.rmSync(good);
  assert.strictEqual(r.status, 0, r.stdout);
  assert.ok(r.stdout.includes("1 file"), r.stdout);
});
t("CLI: tên bắt đầu bằng _ KHÔNG được miễn trong thư mục (không lách cổng được)", () => {
  const evil = put("_lach.md", BAD_PHONE);
  const r = cli([lessons]);
  fs.rmSync(evil);
  assert.strictEqual(r.status, 1, r.stdout);
  assert.ok(r.stdout.includes("_lach.md"), r.stdout);
});
t("CLI: file chỉ đích danh luôn được kiểm, kể cả README.md / _EXAMPLE.md", () => {
  const f = put("README.md", BAD_PHONE);
  const r = cli([f]);
  fs.rmSync(f);
  assert.strictEqual(r.status, 1, r.stdout);
  assert.ok(r.stdout.includes("1 file"), r.stdout);
});
t("CLI: file chỉ đích danh không phải .md thoát 2", () => {
  const f = path.join(dir, "bai.txt"); fs.writeFileSync(f, GOOD, "utf8");
  assert.strictEqual(cli([f]).status, 2);
});
t("bài mẫu lessons/_EXAMPLE.md hợp lệ ở mức --strict", () => {
  const r = cli([path.join(__dirname, "..", "lessons", "_EXAMPLE.md"), "--strict"]);
  assert.strictEqual(r.status, 0, r.stdout);
  assert.ok(r.stdout.includes("1 file"), r.stdout);
});
t("bản mẫu lesson.md bị chặn (còn giữ chỗ, chưa tích)", () => {
  const r = cli([TEMPLATE]);
  assert.strictEqual(r.status, 1, r.stdout);
  assert.ok(r.stdout.includes("placeholder") && r.stdout.includes("anonymity"), r.stdout);
});
t("bản mẫu lesson.md: khoá đầu file hợp lệ (chỉ còn giữ chỗ và ô chưa tích là lỗi)", () => {
  const r = cli([TEMPLATE]);
  const bad = r.stdout.split("\n").filter((l) => l.startsWith("LỖI") && !/\[(placeholder|anonymity|section)\]/.test(l));
  assert.deepStrictEqual(bad, [], bad.join("\n"));
});

// ---- đột biến: sửa hỏng bản sao của script, bộ ca CLI PHẢI đỏ
const MUTANTS = [
  ["lỗi không còn làm thoát 1", "return nErr > 0 || (strict && nWarn > 0) ? 1 : 0;", "return 0;"],
  ["--strict không còn tính", "return nErr > 0 || (strict && nWarn > 0) ? 1 : 0;", "return nErr > 0 ? 1 : 0;"],
  ["không còn che giá trị", "return t.length <= 4 ? \"****\" : `${t.slice(0, 2)}…(${t.length} ký tự)`;", "return t;"],
  ["không còn báo mã thoát 2 khi thiếu tham số", "return 2;\n  }\n  const files", "return 0;\n  }\n  const files"],
  ["không còn báo file không đọc được", "console.error(`Không đọc được ${t}: ${e.message}`); return 2;", "continue;"],
  ["quy tắc phone bị tắt", "{ id: \"phone\", level: \"error\"", "{ id: \"phone\", level: \"off\""],
  ["bỏ qua mọi file khi duyệt thư mục", "if (!explicit && SKIP_IN_DIR.has(path.basename(target).toLowerCase())) return;", "if (!explicit) return;"],
  ["lại miễn mọi file bắt đầu bằng _", "if (!explicit && SKIP_IN_DIR.has(path.basename(target).toLowerCase())) return;", "if (path.basename(target).startsWith(\"_\")) return;"],
  ["file chỉ đích danh cũng bị miễn", "if (!explicit && SKIP_IN_DIR.has(path.basename(target).toLowerCase())) return;", "if (SKIP_IN_DIR.has(path.basename(target).toLowerCase())) return;"],
  ["file không phải .md không còn bị từ chối", "throw new Error(\"không phải file .md\");", "return acc;"],
  ["cờ lạ không còn bị từ chối", "if (unknown.length) {", "if (false) {"],
];
// Chuẩn hoá về LF: mốc đột biến ghim chuỗi có "\n", mà checkout Windows (core.autocrlf=true) cho ra CRLF.
const src = fs.readFileSync(SCRIPT, "utf8").replace(/\r\n/g, "\n");
for (const [name, from, to] of MUTANTS) {
  t(`đột biến: ${name} ⇒ bộ ca phải đỏ`, () => {
    assert.ok(src.includes(from), "đột biến không tìm thấy mã gốc: " + from);
    const f = path.join(dir, "mutant.js");
    fs.writeFileSync(f, src.replace(from, to), "utf8");
    assert.ok(battery(f).length > 0, "bộ ca vẫn xanh trên bản đã hỏng");
  });
}
fs.rmSync(dir, { recursive: true, force: true });

console.log(`lesson-check: ${pass}/${pass + fail}`);
process.exit(fail ? 1 : 0);
