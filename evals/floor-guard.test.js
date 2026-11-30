// Test cho skills/careful-engineering/templates/floor-guard.js — chạy: node evals/floor-guard.test.js
// In "N/M" và thoát 1 nếu có ca đỏ. Mỗi ca dựng một repo git tạm (không đụng repo thật), cần git + Node 18+.
// Mỗi kiểu hạ chuẩn có ít nhất một ca DƯƠNG (phải báo) và một ca ÂM (không được báo nhầm).
"use strict";
const assert = require("assert");
const fs = require("fs");
const os = require("os");
const path = require("path");
const { spawnSync } = require("child_process");

const SCRIPT = path.join(__dirname, "..", "skills", "careful-engineering", "templates", "floor-guard.js");
const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), "floor-guard-test-"));
const EMPTY_CFG = path.join(tmpRoot, "empty.gitconfig"); // trỏ cấu hình git về file rỗng; os.devNull làm git trên Windows lỗi
fs.writeFileSync(EMPTY_CFG, "");
let seq = 0;
const GENV = Object.assign({}, process.env, {
  GIT_AUTHOR_NAME: "t", GIT_AUTHOR_EMAIL: "t@t", GIT_COMMITTER_NAME: "t", GIT_COMMITTER_EMAIL: "t@t",
  GIT_CEILING_DIRECTORIES: tmpRoot, GIT_CONFIG_GLOBAL: EMPTY_CFG, GIT_CONFIG_SYSTEM: EMPTY_CFG,
});
const git = (cwd, ...args) => {
  const r = spawnSync("git", ["-c", "core.autocrlf=false", "-c", "commit.gpgsign=false", ...args], { cwd, encoding: "utf8", env: GENV });
  if (r.status !== 0) throw new Error("git " + args.join(" ") + ": " + r.stderr);
  return r.stdout;
};
const put = (dir, rel, body) => {
  const f = path.join(dir, rel);
  fs.mkdirSync(path.dirname(f), { recursive: true });
  fs.writeFileSync(f, body);
};
// repo có commit gốc chứa `files`
const repo = (files) => {
  const dir = path.join(tmpRoot, "r" + ++seq);
  fs.mkdirSync(dir, { recursive: true });
  git(dir, "init", "-q", "-b", "main");
  for (const [rel, body] of Object.entries(files)) put(dir, rel, body);
  if (Object.keys(files).length) { git(dir, "add", "-A"); git(dir, "commit", "-q", "-m", "base"); }
  return dir;
};
const guard = (dir, ...args) => {
  const r = spawnSync(process.execPath, [SCRIPT, ...args], { cwd: dir, encoding: "utf8", env: GENV });
  return { status: r.status, out: r.stdout + r.stderr };
};
const expectFlag = (dir, rule, where, ...args) => {
  const r = guard(dir, ...args);
  assert.strictEqual(r.status, 1, "phải thoát 1:\n" + r.out);
  assert.ok(r.out.includes("[" + rule + "]"), "thiếu [" + rule + "]:\n" + r.out);
  if (where) assert.ok(r.out.includes(where), "thiếu vị trí " + where + ":\n" + r.out);
  return r;
};
const expectClean = (dir, ...args) => {
  const r = guard(dir, ...args);
  assert.strictEqual(r.status, 0, "phải thoát 0:\n" + r.out);
  return r;
};

const RT = (id, n, dir, date = "2026-11-30") => `| ${id} | độ phủ dòng đổi | ${n} | ${dir} | \`npm run cov\` | ${date} |\n`;
const HEAD = "# Sổ\n\n| ID | Đại lượng | Hôm nay | Chiều | Đo bằng | Ngày đo |\n|---|---|---|---|---|---|\n";
const GUARD_MD = "docs/REGRESSION-GUARD.md";
const TEST_JS = "test/a.test.js";
const TWO_ASSERTS = "const t = require('x');\nit('a', () => {\n  expect(f(1)).toBe(2);\n  expect(f(2)).toBe(4);\n});\n";

const tests = [];
const t = (name, fn) => tests.push([name, fn]);

// ---- đầu vào / mã thoát ----
t("không đổi gì => thoát 0 và nói rõ 'chưa quét gì' (không giả vờ 'sạch')", () => {
  const r = expectClean(repo({ "a.js": "x\n" }));
  assert.ok(/chưa quét gì/.test(r.out) && !/sạch/.test(r.out), r.out);
});
t("đổi mã thường => sạch, kèm số dòng đã quét", () => {
  const d = repo({ "a.js": "let x = 1;\n" });
  put(d, "a.js", "let x = 2;\n");
  const r = expectClean(d);
  assert.ok(/sạch/.test(r.out) && /1 file/.test(r.out), r.out);
});
t("ngoài repo git => thoát 2, không bao giờ 0", () => {
  const d = path.join(tmpRoot, "nogit"); fs.mkdirSync(d);
  const r = guard(d);
  assert.strictEqual(r.status, 2, r.out);
  assert.ok(/KHÔNG chạy được/.test(r.out) && /không nằm trong một repo git/.test(r.out) && !/floor-guard: sạch/.test(r.out), r.out);
});
t("repo chưa có commit => thoát 2", () => {
  const d = repo({}); put(d, "a.js", "x\n");
  assert.strictEqual(guard(d).status, 2);
});
t("--base không tồn tại => thoát 2", () => {
  const d = repo({ "a.js": "x\n" });
  const r = guard(d, "--base", "nhanh-khong-co");
  assert.strictEqual(r.status, 2, r.out);
  assert.ok(/không tìm được điểm chung/.test(r.out), r.out);
});
t("tham số lạ / thiếu giá trị => thoát 2", () => {
  const d = repo({ "a.js": "x\n" });
  assert.strictEqual(guard(d, "--la").status, 2);
  assert.strictEqual(guard(d, "--base").status, 2);
});
t("--base bắt vi phạm ĐÃ commit trên nhánh; không --base thì chỉ so HEAD (không thấy)", () => {
  const d = repo({ "a.js": "x\n" });
  git(d, "checkout", "-q", "-b", "feat");
  put(d, "a.js", "x\n// eslint-disable-next-line\n");
  git(d, "commit", "-q", "-am", "feat");
  expectFlag(d, "checker-silenced", "a.js:2", "--base", "main");
  assert.ok(/không có thay đổi/.test(expectClean(d).out));
});
t("chạy từ thư mục con vẫn thấy file chưa track ở chỗ khác", () => {
  const d = repo({ "a.js": "x\n", "sub/b.js": "y\n" });
  put(d, "other/new.js", "// eslint-disable-line\n");
  expectFlag(path.join(d, "sub"), "checker-silenced", "other/new.js:1");
});

// ---- 3. tắt bộ kiểm ----
t("thêm eslint-disable vào .js => báo, có file:dòng", () => {
  const d = repo({ "a.js": "a\nb\n" });
  put(d, "a.js", "a\nb\n// eslint-disable-next-line no-undef\n");
  expectFlag(d, "checker-silenced", "a.js:3");
});
t("thêm # noqa (.py), #pragma warning disable (.cs), @ts-ignore (.ts) => đều báo", () => {
  const d = repo({ "a.py": "x=1\n", "b.cs": "int x;\n", "c.ts": "let x;\n" });
  put(d, "a.py", "x=1  # noqa\n"); put(d, "b.cs", "int x;\n#pragma warning disable CS0168\n"); put(d, "c.ts", "let x;\n// @ts-ignore\n");
  const r = guard(d);
  assert.strictEqual(r.status, 1);
  for (const f of ["a.py:1", "b.cs:2", "c.ts:2"]) assert.ok(r.out.includes(f), f + "\n" + r.out);
});
t("ÂM: nhắc eslint-disable trong .md => không báo", () => {
  const d = repo({ "README.md": "x\n" });
  put(d, "README.md", "x\nĐừng dùng eslint-disable và @ts-ignore.\n");
  expectClean(d);
});
t("ÂM: suppression đã có từ trước, dòng khác đổi => không báo", () => {
  const d = repo({ "a.js": "// eslint-disable-line\nlet x = 1;\n" });
  put(d, "a.js", "// eslint-disable-line\nlet x = 2;\n");
  expectClean(d);
});
t("không in nội dung dòng vi phạm (có thể là giá trị nhạy cảm)", () => {
  const d = repo({ "a.js": "x\n" });
  put(d, "a.js", "x\n// eslint-disable-line  SECRET_VALUE_123\n");
  const r = expectFlag(d, "checker-silenced", "a.js:2");
  assert.ok(!r.out.includes("SECRET_VALUE_123"), r.out);
});
t("dòng thêm bắt đầu bằng ++ (hiện '+++') không bị nhầm là tiêu đề file", () => {
  const d = repo({ "a.js": "a\n" });
  put(d, "a.js", "a\n++ count; // eslint-disable-line\n");
  expectFlag(d, "checker-silenced", "a.js:2");
});

// ---- 4. việc dở ----
t("catch rỗng, except: pass, NotImplementedException, TODO => đều báo unfinished-work", () => {
  const d = repo({ "a.js": "a\n", "b.py": "a\n", "c.cs": "a\n", "d.ts": "a\n" });
  put(d, "a.js", "a\ntry { f(); } catch (e) {}\n");
  put(d, "b.py", "a\ntry:\n  f()\nexcept Exception:\n  pass\n".replace("except Exception:\n  pass", "except Exception: pass"));
  put(d, "c.cs", "a\nthrow new NotImplementedException();\n");
  put(d, "d.ts", "a\n// TODO: viết thật\n");
  const r = guard(d);
  assert.strictEqual(r.status, 1);
  for (const f of ["a.js:2", "b.py:4", "c.cs:2", "d.ts:2"]) assert.ok(r.out.includes(f), f + "\n" + r.out);
  assert.ok(r.out.includes("[unfinished-work]"));
});
t("ÂM: catch có thân (ghi log) => không báo", () => {
  const d = repo({ "a.js": "a\n" });
  put(d, "a.js", "a\ntry { f(); } catch (e) { log(e); throw e; }\n");
  expectClean(d);
});

// ---- 2. test dễ đi ----
t("thêm it.skip / xit / @pytest.mark.skip / [Ignore] => báo test-skipped", () => {
  const d = repo({ [TEST_JS]: "it('a', f);\n", "test_a.py": "def test_a(): pass\n", "ATests.cs": "class A {}\n" });
  put(d, TEST_JS, "it.skip('a', f);\nxit('b', f);\n");
  put(d, "test_a.py", "@pytest.mark.skip\ndef test_a(): pass\n");
  put(d, "ATests.cs", "[Ignore]\nclass A {}\n");
  const r = guard(d);
  assert.strictEqual(r.status, 1);
  for (const f of ["test/a.test.js:1", "test/a.test.js:2", "test_a.py:1", "ATests.cs:1"]) assert.ok(r.out.includes(f), f + "\n" + r.out);
});
t("ÂM: thêm test mới bình thường => không báo", () => {
  const d = repo({ [TEST_JS]: "it('a', f);\n" });
  put(d, TEST_JS, "it('a', f);\nit('b', () => { expect(1).toBe(1); });\n");
  expectClean(d);
});
t("xoá file test => test-deleted; ÂM: xoá file không phải test, hoặc đổi tên file test => không báo", () => {
  const d = repo({ [TEST_JS]: TWO_ASSERTS, "lib.js": "x\n", "test/keep.test.js": TWO_ASSERTS });
  fs.unlinkSync(path.join(d, TEST_JS));
  const del = expectFlag(d, "test-deleted", TEST_JS);
  assert.ok(!del.out.includes("[assertion-removed]"), "file xoá hẳn không tính là 'rút assert':\n" + del.out);
  const d2 = repo({ [TEST_JS]: TWO_ASSERTS, "lib.js": "x\n" });
  fs.unlinkSync(path.join(d2, "lib.js"));
  expectClean(d2);
  const d3 = repo({ [TEST_JS]: TWO_ASSERTS });
  git(d3, "mv", TEST_JS, "test/b.test.js");
  expectClean(d3);
});
t("rút một assert khỏi file test còn giữ => assertion-removed, ghi số dòng cũ", () => {
  const d = repo({ [TEST_JS]: TWO_ASSERTS });
  put(d, TEST_JS, "const t = require('x');\nit('a', () => {\n  expect(f(1)).toBe(2);\n});\n");
  expectFlag(d, "assertion-removed", "test/a.test.js:4 (dòng cũ)");
});
t("ÂM: sửa một dòng assert thành dòng assert khác, hoặc thêm bớt cân bằng => không báo", () => {
  const d = repo({ [TEST_JS]: TWO_ASSERTS });
  put(d, TEST_JS, TWO_ASSERTS.replace("toBe(4)", "toBe(5)"));
  expectClean(d);
  const d2 = repo({ [TEST_JS]: TWO_ASSERTS });
  put(d2, TEST_JS, TWO_ASSERTS.replace("  expect(f(2)).toBe(4);\n", "  assert.equal(f(2), 4);\n"));
  expectClean(d2);
});
t("ÂM: bớt assert ở file KHÔNG phải test => không báo", () => {
  const d = repo({ "lib.js": "assert(x);\nassert(y);\n" });
  put(d, "lib.js", "assert(x);\n");
  expectClean(d);
});

// ---- file chưa track / staged / đường dẫn lạ ----
t("file mới chưa track chứa vi phạm => báo; staged cũng báo", () => {
  const d = repo({ "a.js": "x\n" });
  put(d, "new.js", "// eslint-disable-line\n");
  expectFlag(d, "checker-silenced", "new.js:1");
  git(d, "add", "new.js");
  expectFlag(d, "checker-silenced", "new.js:1");
});
t("đường dẫn có dấu cách + tiếng Việt vẫn đọc đúng tên", () => {
  const d = repo({ "thư mục/bài kiểm.test.js": "it('a', f);\n" });
  put(d, "thư mục/bài kiểm.test.js", "it.skip('a', f);\n");
  expectFlag(d, "test-skipped", "thư mục/bài kiểm.test.js:1");
});
t("file nhị phân (có byte 0) hoặc quá lớn (> 2 MB) chưa track => bỏ qua, không hỏng", () => {
  const d = repo({ "a.js": "x\n" });
  fs.writeFileSync(path.join(d, "img.js"), Buffer.concat([Buffer.from([0x2f, 0x2f, 0]), Buffer.from("\n// eslint-disable-line\n")]));
  expectClean(d);
  const d2 = repo({ "a.js": "x\n" });
  fs.writeFileSync(path.join(d2, "big.js"), "a\n".repeat(1100 * 1024) + "// eslint-disable-line\n");
  expectClean(d2);
});
t("CRLF: dòng vi phạm trong file CRLF vẫn bị báo đúng số dòng", () => {
  const d = repo({ "a.js": "a\r\nb\r\n" });
  put(d, "a.js", "a\r\nb\r\n// TODO: xong\r\n");
  expectFlag(d, "unfinished-work", "a.js:3");
});
t("--ignore bỏ file khớp; chính floor-guard.js tự được bỏ qua", () => {
  const d = repo({ "vendor/x.js": "a\n", "scripts/floor-guard.js": "a\n" });
  put(d, "vendor/x.js", "a\n// eslint-disable-line\n");
  put(d, "scripts/floor-guard.js", "a\n// eslint-disable-line\n");
  expectFlag(d, "checker-silenced", "vendor/x.js:2");
  const r = expectClean(d, "--ignore", "vendor/");
  assert.ok(r.out.length > 0);
});

// ---- 1. ratchet ----
const withRt = (rows) => repo({ [GUARD_MD]: HEAD + rows });
const setRt = (d, rows) => put(d, GUARD_MD, HEAD + rows);
t("hạ ngưỡng ≥ (62 → 50) => ratchet-lowered, ghi số cũ → mới", () => {
  const d = withRt(RT("RT-1", "62%", "≥")); setRt(d, RT("RT-1", "50%", "≥"));
  const r = expectFlag(d, "ratchet-lowered", "RT-1 62 → 50");
  assert.ok(r.out.includes(GUARD_MD + ":"), r.out);
});
t("ÂM: nâng ngưỡng ≥ (62 → 70) => im lặng; chỉ đổi ngày đo => im lặng", () => {
  const d = withRt(RT("RT-1", "62%", "≥")); setRt(d, RT("RT-1", "70%", "≥"));
  expectClean(d);
  const d2 = withRt(RT("RT-1", "62%", "≥")); setRt(d2, RT("RT-1", "62%", "≥", "2026-12-15"));
  expectClean(d2);
});
t("chiều ≤: số tăng (nới) => báo; số giảm (siết) => im lặng; dấu phẩy thập phân đọc đúng", () => {
  const d = withRt(RT("RT-2", "3,5", "≤")); setRt(d, RT("RT-2", "4,0", "≤"));
  expectFlag(d, "ratchet-lowered", "RT-2 3.5 → 4");
  const d2 = withRt(RT("RT-2", "3,5", "≤")); setRt(d2, RT("RT-2", "2,0", "≤"));
  expectClean(d2);
});
t("xoá hàng ratchet => ratchet-removed; ÂM: thêm hàng RT mới => im lặng", () => {
  const d = withRt(RT("RT-1", "62%", "≥") + RT("RT-2", "3", "≤")); setRt(d, RT("RT-2", "3", "≤"));
  expectFlag(d, "ratchet-removed", "RT-1");
  const d2 = withRt(RT("RT-1", "62%", "≥")); setRt(d2, RT("RT-1", "62%", "≥") + RT("RT-9", "10", "≤"));
  expectClean(d2);
});
t("đổi chiều ≥ → ≤ => ratchet-direction-changed", () => {
  const d = withRt(RT("RT-1", "62%", "≥")); setRt(d, RT("RT-1", "62%", "≤"));
  expectFlag(d, "ratchet-direction-changed", "RT-1");
});
t("hàng đổi nhưng không đọc được chiều / số => ratchet-unreadable (không im lặng)", () => {
  const d = withRt(RT("RT-1", "62%", "≥")); setRt(d, RT("RT-1", "62%", "?"));
  expectFlag(d, "ratchet-unreadable", "RT-1");
  const d2 = withRt(RT("RT-1", "62%", "≥")); setRt(d2, RT("RT-1", "khá cao", "≥"));
  expectFlag(d2, "ratchet-unreadable", "RT-1");
});
t("file CONSTRAINTS.md và --rules tuỳ ý cũng được coi là sổ ratchet", () => {
  const d = repo({ "docs/CONSTRAINTS.md": HEAD + RT("RT-1", "62", "≥") });
  put(d, "docs/CONSTRAINTS.md", HEAD + RT("RT-1", "10", "≥"));
  expectFlag(d, "ratchet-lowered", "RT-1");
  const d2 = repo({ "docs/tieu-chuan.md": HEAD + RT("RT-1", "62", "≥") });
  put(d2, "docs/tieu-chuan.md", HEAD + RT("RT-1", "10", "≥"));
  expectClean(d2);
  expectFlag(d2, "ratchet-lowered", "RT-1", "--rules", "tieu-chuan");
});
t("ratchet trong file CRLF vẫn so đúng", () => {
  const crlf = (s) => s.replace(/\n/g, "\r\n");
  const d = repo({ [GUARD_MD]: crlf(HEAD + RT("RT-1", "62", "≥")) });
  put(d, GUARD_MD, crlf(HEAD + RT("RT-1", "40", "≥")));
  expectFlag(d, "ratchet-lowered", "RT-1 62 → 40");
});

// ---- 5. ngoại lệ ----
t("thêm hàng EX-n mới => new-exception; ÂM: sửa hàng EX cũ hoặc xoá => im lặng", () => {
  const EX = (n, note) => `| EX-${n} | ngoại lệ thử | — | | ${note} | hết hạn 2027-01-31 |\n`;
  const d = withRt(RT("RT-1", "62", "≥")); setRt(d, RT("RT-1", "62", "≥") + EX(1, "Lan duyệt"));
  expectFlag(d, "new-exception", "EX-1");
  const d2 = withRt(RT("RT-1", "62", "≥") + EX(1, "Lan duyệt")); setRt(d2, RT("RT-1", "62", "≥") + EX(1, "Lan duyệt, gia hạn"));
  expectClean(d2);
  const d3 = withRt(RT("RT-1", "62", "≥") + EX(1, "Lan duyệt")); setRt(d3, RT("RT-1", "62", "≥"));
  expectClean(d3);
});

let pass = 0;
for (const [name, fn] of tests) {
  try { fn(); pass++; } catch (e) { console.log("RED  " + name + "\n     " + String(e.message).split("\n").slice(0, 6).join("\n     ")); }
}
fs.rmSync(tmpRoot, { recursive: true, force: true });
console.log(pass + "/" + tests.length);
process.exit(pass === tests.length ? 0 : 1);
