// Test cho skills/careful-engineering/templates/context-check.js — chạy: node evals/context-check.test.js
// In "N/M" và thoát 1 nếu có ca đỏ. Mỗi ca dựng một repo giả trong thư mục tạm (không đụng repo thật); không cần git, không cần agent.
// Mỗi phép S H R I A có ca DƯƠNG (phải báo) và ca ÂM (không được báo nhầm); mã thoát qua tiến trình thật.
"use strict";
const assert = require("assert");
const fs = require("fs");
const os = require("os");
const path = require("path");
const { spawnSync } = require("child_process");

const SCRIPT = path.join(__dirname, "..", "skills", "careful-engineering", "templates", "context-check.js");
const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), "context-check-test-"));
let seq = 0;

const repo = (files) => {
  const dir = path.join(tmpRoot, "r" + ++seq);
  fs.mkdirSync(dir, { recursive: true });
  for (const [rel, body] of Object.entries(files)) {
    const f = path.join(dir, rel);
    fs.mkdirSync(path.dirname(f), { recursive: true });
    fs.writeFileSync(f, body);
  }
  return dir;
};
const run = (dir, ...args) => {
  const r = spawnSync(process.execPath, [SCRIPT, "--root", dir, ...args], { encoding: "utf8" });
  return { status: r.status, out: r.stdout + r.stderr };
};
const lineOf = (out, level, code) => out.split("\n").find((l) => l.startsWith(level + " " + code + " "));
// phép <code> phải ở đúng mức <level>; không được ở mức khác
const expectLevel = (r, code, level) => {
  assert.ok(lineOf(r.out, level, code), `thiếu dòng "${level} ${code}":\n${r.out}`);
  for (const other of ["OK", "LỖI", "CẢNH BÁO", "BỎ QUA"]) if (other !== level) assert.ok(!lineOf(r.out, other, code), `không được có "${other} ${code}":\n${r.out}`);
};
const lines = (n) => Array.from({ length: n }, (_, i) => "dòng " + i).join("\n") + "\n";

const BLOCK = (date, extra) => `> 🟢 **${date} · phiên thử**\n> - **Đã làm:** việc ${date}\n${extra || ""}`;
const handoff = (n) => Array.from({ length: n }, (_, i) => BLOCK("2026-12-0" + (9 - i))).join("\n");

const cases = [];
const t = (name, fn) => cases.push([name, fn]);

// ---------- S · cỡ tầng 0
t("S ÂM: tầng 0 nhỏ ⇒ OK S, thoát 0", () => {
  const r = run(repo({ "AGENTS.md": lines(20) }), "--tier0", "AGENTS.md");
  assert.strictEqual(r.status, 0, r.out); expectLevel(r, "S", "OK");
});
t("S DƯƠNG: vượt dòng ⇒ LỖI S, thoát 1, nêu 'dòng'", () => {
  const r = run(repo({ "AGENTS.md": lines(30) }), "--tier0", "AGENTS.md", "--max-lines", "25");
  assert.strictEqual(r.status, 1, r.out); expectLevel(r, "S", "LỖI");
  assert.ok(/dòng 30 > 25/.test(r.out) && !/byte \d+ >/.test(r.out), r.out);
});
t("S DƯƠNG: vượt byte (ít dòng) ⇒ LỖI S, nêu 'byte'", () => {
  const r = run(repo({ "AGENTS.md": ("x".repeat(99) + "\n").repeat(10) }), "--tier0", "AGENTS.md", "--max-bytes", "500");
  assert.strictEqual(r.status, 1, r.out); expectLevel(r, "S", "LỖI");
  assert.ok(/byte 1000 > 500/.test(r.out) && !/dòng \d+ >/.test(r.out), r.out);
});
t("S biên: đúng bằng trần ⇒ OK (không lệch một)", () => {
  const r = run(repo({ "AGENTS.md": lines(25) }), "--tier0", "AGENTS.md", "--max-lines", "25");
  assert.strictEqual(r.status, 0, r.out); expectLevel(r, "S", "OK");
});
t("S DƯƠNG: file '@' nhập làm vượt trần (riêng từng file đều dưới trần)", () => {
  const dir = repo({ "CLAUDE.md": "@AGENTS.md\n" + lines(12), "AGENTS.md": lines(18) });
  const r = run(dir, "--tier0", "CLAUDE.md", "--max-lines", "25");
  assert.strictEqual(r.status, 1, r.out); expectLevel(r, "S", "LỖI");
  assert.ok(/2 file/.test(r.out), "phải đếm cả file nhập: " + r.out);
  assert.strictEqual(run(dir, "--tier0", "CLAUDE.md", "--max-lines", "40").status, 0);
});
t("S: '@' lồng nhiều bậc (CLAUDE → A → B) đều được cộng", () => {
  const r = run(repo({ "CLAUDE.md": "@a.md\n", "a.md": "@b.md\nx\n", "b.md": lines(40) }), "--tier0", "CLAUDE.md", "--max-lines", "30");
  assert.strictEqual(r.status, 1, r.out); assert.ok(/3 file/.test(r.out), r.out);
});
t("S: '@' vòng tròn không treo, mỗi file đếm một lần", () => {
  const r = run(repo({ "CLAUDE.md": "@a.md\n", "a.md": "@CLAUDE.md\n" }), "--tier0", "CLAUDE.md");
  assert.strictEqual(r.status, 0, r.out); assert.ok(/2 file, 2 dòng/.test(r.out), r.out);
});
t("S: '@' trong khối mã / `backtick` / email không phải nhập", () => {
  const r = run(repo({ "CLAUDE.md": "dùng `@docs/x.md` để nhập\n```\n@docs/y.md\n```\nmail a@b.com\n", "docs/x.md": lines(50), "docs/y.md": lines(50) }), "--tier0", "CLAUDE.md", "--max-lines", "30");
  assert.strictEqual(r.status, 0, r.out); assert.ok(/1 file/.test(r.out), r.out);
});
t("S: mặc định tầng 0 = CLAUDE.md + AGENTS.md, file thiếu bị bỏ qua", () => {
  const r = run(repo({ "AGENTS.md": lines(5) }));
  assert.strictEqual(r.status, 0, r.out); assert.ok(/1 file/.test(r.out), r.out);
});
t("S: không có file tầng 0 nào ⇒ CẢNH BÁO S (không im lặng), --strict ⇒ thoát 1", () => {
  const dir = repo({ "README.md": "x\n" });
  const r = run(dir);
  assert.strictEqual(r.status, 0, r.out); expectLevel(r, "S", "CẢNH BÁO");
  assert.strictEqual(run(dir, "--strict").status, 1);
});
t("S: CRLF + BOM + tiếng Việt đếm đúng (dòng không lẻ một, byte tính theo UTF-8)", () => {
  const body = "\uFEFF" + ["Điều dễ vướng", "Bẫy một", "Bẫy hai"].join("\r\n") + "\r\n";
  const r = run(repo({ "AGENTS.md": body }), "--tier0", "AGENTS.md", "--max-lines", "3", "--max-bytes", String(Buffer.byteLength(body)));
  assert.strictEqual(r.status, 0, r.out); assert.ok(/3 dòng/.test(r.out), r.out);
  assert.strictEqual(run(repo({ "AGENTS.md": body }), "--tier0", "AGENTS.md", "--max-lines", "2").status, 1);
});

// ---------- H · handoff
t("H ÂM: 3 khối nhỏ ⇒ OK H", () => {
  const r = run(repo({ "AGENTS.md": "x\n", "docs/HANDOFF.md": handoff(3) }), "--tier0", "AGENTS.md");
  assert.strictEqual(r.status, 0, r.out); assert.ok(/3 khối/.test(r.out), r.out); expectLevel(r, "H", "OK");
});
t("H DƯƠNG: 4 khối ⇒ LỖI H, thoát 1", () => {
  const r = run(repo({ "AGENTS.md": "x\n", "docs/HANDOFF.md": handoff(4) }), "--tier0", "AGENTS.md");
  assert.strictEqual(r.status, 1, r.out); expectLevel(r, "H", "LỖI"); assert.ok(/4 khối > 3/.test(r.out), r.out);
});
t("H DƯƠNG: quá byte dù ít khối ⇒ LỖI H, nêu 'byte'", () => {
  const big = BLOCK("2026-12-09", "> " + "y".repeat(3000) + "\n");
  const r = run(repo({ "AGENTS.md": "x\n", "docs/HANDOFF.md": big }), "--tier0", "AGENTS.md", "--handoff-bytes", "2000");
  assert.strictEqual(r.status, 1, r.out); assert.ok(/byte \d+ > 2000/.test(r.out) && /1 khối/.test(r.out), r.out);
});
t("H: --handoff-blocks đổi được trần", () => {
  const dir = repo({ "AGENTS.md": "x\n", "docs/HANDOFF.md": handoff(5) });
  assert.strictEqual(run(dir, "--tier0", "AGENTS.md", "--handoff-blocks", "5").status, 0);
  assert.strictEqual(run(dir, "--tier0", "AGENTS.md", "--handoff-blocks", "4").status, 1);
});
t("H: khuôn project database '> 🚀 **PHIÊN 06/12 — …**' (ngày dd/mm) cũng là khối", () => {
  const body = ["> 🚀 **PHIÊN 06/12 — việc A**", "> 🔴 **Việc của anh:** x", "", "> 🧹 **PHIÊN 05/12 — việc B**", "", "> 🟡 **PHIÊN 03/12 — việc C**"].join("\n");
  const r = run(repo({ "AGENTS.md": "x\n", "docs/HANDOFF.md": body }), "--tier0", "AGENTS.md", "--handoff-blocks", "2");
  assert.strictEqual(r.status, 1, r.out); assert.ok(/3 khối > 2/.test(r.out), r.out);
});
t("H: nhiều dòng '>' liền nhau là MỘT khối, cụm '>' không có ngày không phải khối", () => {
  const body = ["> **Cách dùng file này:** ghi đã làm gì", "", BLOCK("2026-12-09", "> - **Chưa kiểm:** a\n> - **Bước kế tiếp:** b\n"), "", "> 📦 **Đã chuyển nguyên văn sang archive**"].join("\n");
  const r = run(repo({ "AGENTS.md": "x\n", "docs/HANDOFF.md": body }), "--tier0", "AGENTS.md");
  assert.ok(/1 khối/.test(r.out), r.out);
});
t("H: ngày nằm ngoài đoạn in đậm đầu dòng không tạo khối (ví dụ 'docs/04' trong ghi chú)", () => {
  const body = "> 📦 **Ghi chú chung về file** xem docs 2026-12-09 và 06/12\n";
  const r = run(repo({ "AGENTS.md": "x\n", "docs/HANDOFF.md": body }), "--tier0", "AGENTS.md");
  assert.ok(/0 khối/.test(r.out), r.out);
});
t("H: CRLF + BOM vẫn đếm đúng khối", () => {
  const body = "\uFEFF" + handoff(2).replace(/\n/g, "\r\n");
  const r = run(repo({ "AGENTS.md": "x\n", "docs/HANDOFF.md": body }), "--tier0", "AGENTS.md");
  assert.ok(/2 khối/.test(r.out), r.out);
});
t("H: không có file handoff ⇒ CẢNH BÁO H (không phải OK), thoát 0; --strict ⇒ 1", () => {
  const dir = repo({ "AGENTS.md": "x\n" });
  const r = run(dir, "--tier0", "AGENTS.md");
  assert.strictEqual(r.status, 0, r.out); expectLevel(r, "H", "CẢNH BÁO");
  assert.strictEqual(run(dir, "--tier0", "AGENTS.md", "--strict").status, 1);
});
t("H: --handoff trỏ file không có (chỉ định rõ) ⇒ thoát 2", () => {
  assert.strictEqual(run(repo({ "AGENTS.md": "x\n" }), "--tier0", "AGENTS.md", "--handoff", "docs/khong-co.md").status, 2);
});

// ---------- R · tham chiếu
t("R ÂM: link và backtick trỏ file có thật ⇒ OK R", () => {
  const r = run(repo({ "AGENTS.md": "xem [bẫy](docs/TRAPS.md) và `docs/RUNBOOK.md`\n", "docs/TRAPS.md": "x\n", "docs/RUNBOOK.md": "x\n" }), "--tier0", "AGENTS.md");
  assert.strictEqual(r.status, 0, r.out); expectLevel(r, "R", "OK"); assert.ok(/2 tham chiếu/.test(r.out), r.out);
});
t("R DƯƠNG: link markdown gãy ⇒ LỖI R, nêu file:dòng và đích", () => {
  const r = run(repo({ "AGENTS.md": "a\nxem [bẫy](docs/TRAPS.md)\n" }), "--tier0", "AGENTS.md");
  assert.strictEqual(r.status, 1, r.out); expectLevel(r, "R", "LỖI"); assert.ok(/AGENTS\.md:2 {2}docs\/TRAPS\.md/.test(r.out), r.out);
});
t("R DƯƠNG: đường dẫn trong backtick gãy ⇒ LỖI R", () => {
  const r = run(repo({ "AGENTS.md": "đọc `docs/HANDOFF.md` trước\n" }), "--tier0", "AGENTS.md");
  assert.strictEqual(r.status, 1, r.out); assert.ok(/docs\/HANDOFF\.md/.test(r.out), r.out);
});
t("R: đường dẫn kèm ':dòng' hoặc '#neo' vẫn kiểm file; backtick 'docs/X.md Tnn' kiểm phần đường dẫn", () => {
  const dir = repo({ "AGENTS.md": "`a.js:12` `docs/T.md#t07` `docs/T.md T07`\n", "a.js": "x\n", "docs/T.md": "x\n" });
  assert.strictEqual(run(dir, "--tier0", "AGENTS.md").status, 0);
  assert.strictEqual(run(repo({ "AGENTS.md": "`docs/T.md T07`\n" }), "--tier0", "AGENTS.md").status, 1);
});
t("R: chỗ giữ chỗ <…>, glob, URL, đường dẫn tuyệt đối, mã viết tắt, số phiên bản KHÔNG tính", () => {
  const body = "`docs/<tên>.md` `docs/*.md` https://x.io/a/b.md `D:\\secrets\\k.json` `/etc/x.conf` `BI-7` `T07` `v1.2` `06/12` `docs/archive/HANDOFF-YYYY.md` `node scripts/x.js --a` [web](https://a.b/c.md) [neo](#phan-2)\n";
  const r = run(repo({ "AGENTS.md": body }), "--tier0", "AGENTS.md");
  assert.strictEqual(r.status, 0, r.out);
  assert.ok(/OK R 0 tham chiếu/.test(r.out), r.out);
});
t("R: lệnh mẫu trong khối ``` không phải tham chiếu", () => {
  const r = run(repo({ "AGENTS.md": "```\nnode scripts/khong-co.js\n[x](docs/khong-co.md)\n```\n" }), "--tier0", "AGENTS.md");
  assert.strictEqual(r.status, 0, r.out);
});
t("R: tên trần không có '/' (ví dụ 'postgres.js') không khớp file ⇒ chỉ CẢNH BÁO, không LỖI", () => {
  const dir = repo({ "AGENTS.md": "dùng `postgres.js` để nối DB\n" });
  const r = run(dir, "--tier0", "AGENTS.md");
  assert.strictEqual(r.status, 0, r.out); assert.ok(lineOf(r.out, "CẢNH BÁO", "R"), r.out);
  assert.strictEqual(run(dir, "--tier0", "AGENTS.md", "--strict").status, 1);
});
t("R: tên ngắn khớp file ở thư mục con thì chấp nhận ('app_dev.ps1' ↔ scripts/app_dev.ps1)", () => {
  const r = run(repo({ "AGENTS.md": "chạy `app_dev.ps1` và `lib/x.ts`\n", "scripts/app_dev.ps1": "x\n", "cms/src/lib/x.ts": "x\n" }), "--tier0", "AGENTS.md");
  assert.strictEqual(r.status, 0, r.out); assert.ok(!lineOf(r.out, "CẢNH BÁO", "R"), r.out);
});
t("R: link tương đối theo thư mục của file chứa nó (file được '@' nhập ở docs/)", () => {
  const dir = repo({ "CLAUDE.md": "@docs/a.md\n", "docs/a.md": "xem [b](b.md) và [c](./sub/c.md)\n", "docs/b.md": "x\n", "docs/sub/c.md": "x\n" });
  assert.strictEqual(run(dir, "--tier0", "CLAUDE.md").status, 0);
  fs.unlinkSync(path.join(dir, "docs", "sub", "c.md"));
  assert.strictEqual(run(dir, "--tier0", "CLAUDE.md").status, 1);
});
t("R: file ở tầng 0 chứa tiếng Việt + CRLF vẫn nêu đúng số dòng", () => {
  const r = run(repo({ "AGENTS.md": "\uFEFFĐiều dễ vướng\r\n\r\nxem `docs/ĐÂY-GÃY.md`\r\n" }), "--tier0", "AGENTS.md");
  assert.strictEqual(r.status, 1, r.out); assert.ok(/AGENTS\.md:3 {2}docs\/ĐÂY-GÃY\.md/.test(r.out), r.out);
});

// ---------- I · chỉ mục ↔ chi tiết
const IDX = (ids) => "## Điều dễ vướng\n" + ids.map((i) => `- **${i}** 🔴 triệu chứng → cách tránh\n`).join("");
const DET = (ids) => ids.map((i) => `### ${i} · tiêu đề\nchi tiết ${i}\n\n`).join("");
const iargs = ["--tier0", "AGENTS.md", "--index-file", "AGENTS.md", "--detail-file", "docs/TRAPS.md"];
t("I ÂM: chỉ mục và chi tiết khớp hai chiều (không cần cùng thứ tự) ⇒ OK I", () => {
  const r = run(repo({ "AGENTS.md": IDX(["T03", "T01", "T02"]), "docs/TRAPS.md": DET(["T01", "T02", "T03"]) }), ...iargs);
  assert.strictEqual(r.status, 0, r.out); expectLevel(r, "I", "OK"); assert.ok(/3 mã/.test(r.out), r.out);
});
t("I DƯƠNG: mã ở chỉ mục thiếu chi tiết ⇒ LỖI I nêu mã", () => {
  const r = run(repo({ "AGENTS.md": IDX(["T01", "T02"]), "docs/TRAPS.md": DET(["T01"]) }), ...iargs);
  assert.strictEqual(r.status, 1, r.out); expectLevel(r, "I", "LỖI"); assert.ok(/T02: có ở chỉ mục/.test(r.out), r.out);
});
t("I DƯƠNG: chi tiết thiếu chỉ mục ⇒ LỖI I nêu mã", () => {
  const r = run(repo({ "AGENTS.md": IDX(["T01"]), "docs/TRAPS.md": DET(["T01", "T09"]) }), ...iargs);
  assert.strictEqual(r.status, 1, r.out); assert.ok(/T09: có chi tiết/.test(r.out), r.out);
});
t("I DƯƠNG: mã lặp ở chi tiết ⇒ LỖI; mã lặp ở chỉ mục ⇒ LỖI", () => {
  let r = run(repo({ "AGENTS.md": IDX(["T01"]), "docs/TRAPS.md": DET(["T01", "T01"]) }), ...iargs);
  assert.strictEqual(r.status, 1, r.out); assert.ok(/T01: lặp 2 tiêu đề/.test(r.out), r.out);
  r = run(repo({ "AGENTS.md": IDX(["T01", "T01"]), "docs/TRAPS.md": DET(["T01"]) }), ...iargs);
  assert.strictEqual(r.status, 1, r.out); assert.ok(/T01: lặp 2 dòng chỉ mục/.test(r.out), r.out);
});
t("I: khuôn starter 'T07 · triệu chứng' (không in đậm, không bullet) cũng là dòng chỉ mục", () => {
  const r = run(repo({ "AGENTS.md": "T07 · lỗi A → tránh B\nT08 · lỗi C → tránh D (→ docs/TRAPS.md T08)\n", "docs/TRAPS.md": DET(["T07", "T08"]) }), ...iargs);
  assert.strictEqual(r.status, 0, r.out); assert.ok(/2 mã/.test(r.out), r.out);
});
t("I: mã nhắc GIỮA dòng (không ở đầu dòng chỉ mục) không bị coi là chỉ mục; T1 ≠ T10", () => {
  const r = run(repo({ "AGENTS.md": "- **T10** x\nxem thêm T99 ở chỗ khác\n", "docs/TRAPS.md": "### T10 · a\n### T1 · b\n" }), ...iargs, "--id-re", "T\\d+");
  assert.strictEqual(r.status, 1, r.out); assert.ok(/T1: có chi tiết/.test(r.out) && !/T99/.test(r.out), r.out);
});
t("I: --id-re tuỳ chỉnh (mã 'BI-n') và --allow-index-only", () => {
  const dir = repo({ "AGENTS.md": "- BI-1 · luật một\n- BI-2 · luật hai\n", "docs/G.md": "### BI-1 · a\n" });
  const a = ["--tier0", "AGENTS.md", "--index-file", "AGENTS.md", "--detail-file", "docs/G.md", "--id-re", "BI-\\d+"];
  assert.strictEqual(run(dir, ...a).status, 1);
  assert.strictEqual(run(dir, ...a, "--allow-index-only").status, 0);
});
t("I: không có --detail-file ⇒ BỎ QUA I (không phải OK), không ảnh hưởng thoát kể cả --strict", () => {
  const dir = repo({ "AGENTS.md": IDX(["T01"]), "docs/HANDOFF.md": handoff(1) });
  const r = run(dir, "--tier0", "AGENTS.md", "--strict");
  assert.strictEqual(r.status, 0, r.out); expectLevel(r, "I", "BỎ QUA");
});
t("I: --detail-file chỉ định mà không có ⇒ thoát 2", () => {
  assert.strictEqual(run(repo({ "AGENTS.md": "x\n" }), "--tier0", "AGENTS.md", "--detail-file", "docs/khong-co.md").status, 2);
});
t("I: hai file không có mã nào khớp --id-re ⇒ CẢNH BÁO (tránh 'xanh vì không quét gì')", () => {
  const r = run(repo({ "AGENTS.md": "x\n", "docs/TRAPS.md": "y\n" }), ...iargs);
  assert.strictEqual(r.status, 0, r.out); expectLevel(r, "I", "CẢNH BÁO");
});
t("I: chỉ mục + chi tiết tiếng Việt, CRLF, BOM vẫn khớp", () => {
  const crlf = (s) => "\uFEFF" + s.replace(/\n/g, "\r\n");
  const r = run(repo({ "AGENTS.md": crlf(IDX(["T01", "T02"])), "docs/TRAPS.md": crlf(DET(["T01", "T02"])) }), ...iargs);
  assert.strictEqual(r.status, 0, r.out);
});

// ---------- A · "@docs/…"
t("A DƯƠNG: '@docs/…' ở tầng 0 ⇒ CẢNH BÁO A (thoát 0; --strict ⇒ 1), nêu file:dòng", () => {
  const dir = repo({ "CLAUDE.md": "ok\n@docs/big.md\n", "docs/big.md": "x\n" });
  const r = run(dir, "--tier0", "CLAUDE.md");
  assert.strictEqual(r.status, 0, r.out); expectLevel(r, "A", "CẢNH BÁO"); assert.ok(/CLAUDE\.md:2 {2}@docs\/big\.md/.test(r.out), r.out);
  assert.strictEqual(run(dir, "--tier0", "CLAUDE.md", "--strict").status, 1);
});
t("A ÂM: '@AGENTS.md' hợp lệ ⇒ OK A", () => {
  const r = run(repo({ "CLAUDE.md": "@AGENTS.md\n", "AGENTS.md": "x\n" }), "--tier0", "CLAUDE.md");
  assert.strictEqual(r.status, 0, r.out); expectLevel(r, "A", "OK");
});
t("A: '@docs/…' trỏ file không có vẫn là CẢNH BÁO A (nạp ngay nếu có)", () => {
  const r = run(repo({ "CLAUDE.md": "@docs/khong-co.md\n" }), "--tier0", "CLAUDE.md");
  assert.ok(lineOf(r.out, "CẢNH BÁO", "A"), r.out);
});

// ---------- mã thoát 2 / tham số
t("thoát 2: --root không phải thư mục", () => {
  const r = run(path.join(tmpRoot, "khong-ton-tai")); // không kèm --tier0: chỉ phép kiểm --root mới bắt được
  assert.strictEqual(r.status, 2, r.out);
});
t("thoát 2: --tier0 chỉ định mà file không có (không thành 0)", () => {
  assert.strictEqual(run(repo({ "AGENTS.md": "x\n" }), "--tier0", "CLAUDE.md").status, 2);
});
t("thoát 2: tham số lạ, số không hợp lệ, thiếu giá trị, regex hỏng", () => {
  const dir = repo({ "AGENTS.md": "x\n" });
  assert.strictEqual(run(dir, "--la-hoac").status, 2);
  assert.strictEqual(run(dir, "--max-lines", "abc").status, 2);
  assert.strictEqual(run(dir, "--max-bytes", "0").status, 2);
  assert.strictEqual(run(dir, "--max-lines").status, 2);
  assert.strictEqual(run(dir, "--tier0", "AGENTS.md", "--detail-file", "AGENTS.md", "--id-re", "(").status, 2);
});
t("tổng hợp: repo sạch đủ năm phép ⇒ thoát 0, 'ĐẠT', không CẢNH BÁO", () => {
  const dir = repo({ "CLAUDE.md": "@AGENTS.md\n", "AGENTS.md": IDX(["T01"]) + "xem `docs/HANDOFF.md`\n", "docs/HANDOFF.md": handoff(2), "docs/TRAPS.md": DET(["T01"]) });
  const r = run(dir, "--tier0", "CLAUDE.md,AGENTS.md", "--index-file", "AGENTS.md", "--detail-file", "docs/TRAPS.md", "--strict");
  assert.strictEqual(r.status, 0, r.out); assert.ok(/0 LỖI, 0 CẢNH BÁO → ĐẠT/.test(r.out), r.out);
  for (const c of ["S", "H", "R", "I", "A"]) expectLevel(r, c, "OK");
});

// ---------- starter/ thật của repo này (Đợt 3)
const STARTER = path.join(__dirname, "..", "starter");
const starterCopy = () => {
  const dir = path.join(tmpRoot, "starter" + ++seq);
  fs.cpSync(STARTER, dir, { recursive: true });
  // sổ ghi mà người dùng tạo sau khi chép starter (starter chỉ trỏ tới chúng)
  for (const f of ["HANDOFF", "OPEN-ISSUES", "DECISIONS", "REGRESSION-GUARD", "SCOPE"]) fs.writeFileSync(path.join(dir, "docs", f + ".md"), "x\n");
  // và những chỗ starter đã trỏ tới từ trước Đợt 3, người dùng chép / tạo sau
  for (const d of [".claude/skills", "references", "docs/plans/active", "docs/plans/completed"]) fs.mkdirSync(path.join(dir, d), { recursive: true });
  fs.mkdirSync(path.join(dir, "skills", "careful-engineering"), { recursive: true });
  fs.writeFileSync(path.join(dir, "skills", "careful-engineering", "SKILL.md"), "x\n");
  return dir;
};
const SARGS = ["--tier0", "CLAUDE.md,AGENTS.md", "--index-file", "AGENTS.md", "--detail-file", "docs/TRAPS.md", "--allow-index-only"];
t("starter/: chép + tạo sổ ghi ⇒ 0 LỖI, S dưới trần mặc định, tầng 0 gồm AGENTS.md qua '@'", () => {
  const r = run(starterCopy(), ...SARGS);
  assert.strictEqual(r.status, 0, r.out); expectLevel(r, "S", "OK"); expectLevel(r, "A", "OK"); expectLevel(r, "R", "OK");
  assert.ok(/2 file/.test(r.out), r.out);
});
t("starter/: thiếu docs/TRAPS.md (hoặc archive/README.md) ⇒ LỖI R — link mới phải trỏ file có thật", () => {
  for (const f of ["docs/TRAPS.md", "docs/archive/README.md"]) {
    const dir = starterCopy();
    fs.unlinkSync(path.join(dir, f));
    const r = run(dir, "--tier0", "CLAUDE.md,AGENTS.md", "--index-file", "AGENTS.md", "--allow-index-only");
    assert.strictEqual(r.status, 1, f + "\n" + r.out); assert.ok(r.out.includes(f.split("/").pop()), r.out);
  }
});
t("starter/: khuôn trong khối mã của TRAPS.md không tính là mục chi tiết", () => {
  const r = run(starterCopy(), ...SARGS);
  assert.ok(/CẢNH BÁO I không thấy mã nào/.test(r.out), r.out); // chưa có bẫy thật ⇒ 0 mã, nói rõ chứ không giả vờ khớp
});

let pass = 0;
for (const [name, fn] of cases) {
  try { fn(); pass++; console.log("  ok   " + name); } catch (e) { console.log("  ĐỎ   " + name + "\n       " + String(e.message).split("\n").join("\n       ")); }
}
fs.rmSync(tmpRoot, { recursive: true, force: true });
console.log(`context-check: ${pass}/${cases.length}`);
process.exitCode = pass === cases.length ? 0 : 1;
