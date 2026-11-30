#!/usr/bin/env node
// floor-guard — soi DIFF xem thay đổi có "hạ chuẩn để cho xanh" không. Không phụ thuộc gì ngoài Node 18+ và git.
//
// Dùng:  node scripts/floor-guard.js                 so với HEAD: việc chưa commit + file chưa track (chạy TRƯỚC commit)
//        node scripts/floor-guard.js --base main     so với điểm tách khỏi nhánh main (chạy trước merge / review)
//        --ignore <chuỗi>   bỏ qua file có đường dẫn chứa chuỗi này (lặp được) — lối thoát cho báo nhầm có chủ đích
//        --rules <chuỗi>    coi file có đường dẫn chứa chuỗi này là sổ ratchet (ngoài REGRESSION-GUARD.md / CONSTRAINTS.md)
// Thoát:  0 = không thấy vi phạm (hoặc không có gì để quét — dòng in ra nói rõ)
//         1 = có ít nhất một vi phạm
//         2 = KHÔNG chạy được (không phải repo git, chưa có commit, base không có…). 2 không bao giờ được đọc thành 0.
//
// Nó bắt NĂM kiểu "đường rẻ nhất để xanh" — chỉ những thay đổi làm chuẩn THẤP đi, siết thêm thì im lặng:
//   1. ngưỡng ratchet bị hạ / hàng ratchet bị xoá / đổi chiều      (ratchet-lowered · ratchet-removed · ratchet-direction-changed · ratchet-unreadable)
//   2. test dễ đi: thêm .skip / xit / [Ignore]…, xoá file test, rút assert khỏi test còn giữ   (test-skipped · test-deleted · assertion-removed)
//   3. tắt bộ kiểm: eslint-disable, @ts-ignore, # noqa, #pragma warning disable…                  (checker-silenced)
//   4. việc dở: catch rỗng, except: pass, NotImplemented, TODO / FIXME                            (unfinished-work)
//   5. mục ngoại lệ mới trong sổ ratchet (hàng EX-n)                                              (new-exception)
// Chỉ báo "file:dòng + luật", KHÔNG in nội dung dòng (dòng bị tắt kiểm hay TODO hay chứa giá trị nhạy cảm).
// Đây là công cụ BÁO, không chặn commit, và cố ý nông (regex): bắt đường tắt mà agent hay đi, không bắt người cố giấu.
//
// Mẫu sổ ratchet (đặt trong docs/REGRESSION-GUARD.md hoặc docs/CONSTRAINTS.md) — vị trí cột cố định:
//   | ID   | Đại lượng        | Hôm nay | Chiều | Đo bằng         | Ngày đo    |
//   | RT-1 | độ phủ dòng đổi  | 62%     | ≥     | `npm run cov`   | 2026-11-30 |      ≥ = không được thấp hơn · ≤ = không được cao hơn
//   | EX-1 | ngoại lệ …       | …       |       | …               | hết hạn …  |      mỗi ngoại lệ mới phải có người duyệt
//
// Ý tưởng (viết lại, không chép) từ references/floor-guard.md + constraint-driven-development của
// addyosmani/agent-skills (MIT, © 2025 Addy Osmani): hợp đồng đầu vào (diff + file chưa track) / mã thoát 0·1·2,
// năm kiểu hạ chuẩn, ratchet "ghi số hôm nay, cấm tệ đi".
"use strict";
const { spawnSync } = require("child_process");
const fs = require("fs");
const path = require("path");

// ======== DANH SÁCH MẪU — sửa ở đây cho hợp stack của repo ========================================================
// Chỉ quét dòng mã trong các đuôi này (tài liệu .md nhắc tới "eslint-disable" không phải vi phạm).
const CODE_EXT = /\.(js|jsx|mjs|cjs|ts|tsx|py|cs|vb|java|kt|go|rs|rb|php|swift|c|cc|cpp|h|hpp|ps1|psm1|sh|lua|sql)$/i;
// 3. tắt bộ kiểm
const SILENCE = /@ts-ignore|@ts-nocheck|eslint-disable|biome-ignore|#\s*noqa|#\s*type:\s*ignore|#\s*pylint:\s*disable|#\s*pragma:\s*no cover|#\s*nosec|#pragma\s+warning\s+disable|\[SuppressMessage|@SuppressWarnings|\/\/\s*nolint|NOSONAR|istanbul ignore|nosemgrep|gitleaks:allow|Stryker disable/;
// 4. việc dở
const UNFINISHED = /catch\s*(\(\s*\w*\s*\))?\s*\{\s*\}|except(\s+[\w.]+(\s+as\s+\w+)?)?\s*:\s*pass\b|NotImplementedException|NotImplementedError|new Error\(\s*["'`][^"'`]*not implemented|\b(TODO|FIXME|XXX)\b/i;
// 2. test dễ đi
const SKIP = /\b(it|test|describe|context)\.(skip|todo)\b|\bx(it|describe|test)\s*\(|@pytest\.mark\.skip|\bpytest\.skip\s*\(|@unittest\.skip|\[Ignore\b|\[Fact\(\s*Skip|\[Theory\(\s*Skip|\bt\.Skip(Now)?\s*\(|@Disabled\b/;
const ASSERT = /\bexpect\s*\(|\b[Aa]ssert\w*\s*[.(]|\.should\b|\bshould\.|\brequire\.\w+\(/;
const TEST_PATH = /(\.(test|spec)\.[a-z]+$)|(_test\.[a-z]+$)|((^|\/)test_[^/]*\.py$)|(Tests?\.(cs|vb|java|kt)$)|((^|\/)(tests?|__tests__|spec)\/)/i;
// 1 + 5. sổ ratchet: file nào, hàng nào
const RULES_FILE = /(^|\/)(REGRESSION-GUARD|CONSTRAINTS)\.md$/i;
const RT_ROW = /^\|\s*(RT-\d+)\s*\|/;
const EX_ROW = /^\|\s*(EX-\d+)\s*\|/;
const OWN_FILE = /(^|\/)floor-guard(\.test)?\.js$/; // chính guard chứa các mẫu trên, đừng tự báo mình
const MAX_UNTRACKED_BYTES = 2 * 1024 * 1024;
// ====================================================================================================================

const HELP = {
  "ratchet-lowered": "ngưỡng ratchet bị nới (số mới tệ hơn số cũ)",
  "ratchet-removed": "hàng ratchet bị xoá — luật biến mất",
  "ratchet-direction-changed": "đổi chiều ≥ / ≤ của hàng ratchet",
  "ratchet-unreadable": "hàng ratchet đổi nhưng không đọc được số hoặc chiều — guard không biết là siết hay nới",
  "test-skipped": "thêm test bị bỏ qua (skip / todo / ignore)",
  "test-deleted": "xoá file test",
  "assertion-removed": "file test còn nhưng số dòng assert ít đi",
  "checker-silenced": "thêm chú thích tắt bộ kiểm",
  "unfinished-work": "việc dở: catch rỗng / pass / NotImplemented / TODO",
  "new-exception": "thêm mục ngoại lệ mới vào sổ ratchet",
};

function git(args, cwd) {
  const r = spawnSync("git", ["-c", "core.quotepath=off", ...args], { cwd, encoding: "utf8", maxBuffer: 512 * 1024 * 1024 });
  if (r.error || r.status !== 0) return null; // null KHÔNG BAO GIỜ được hiểu là "sạch"
  return r.stdout;
}

const stripPath = (s) => {
  const t = s.replace(/\t.*$/, "").replace(/^"(.*)"$/, "$1");
  return t === "/dev/null" ? t : t.replace(/^[ab]\//, "");
};

// Đi qua unified diff (--unified=0). `---` / `+++` chỉ là tiêu đề file khi còn ở trước hunk đầu tiên; trong hunk
// mọi dòng đều là nội dung (thêm `++i` hiện ra `+++i`, bớt `-- ghi chú` hiện ra `--- ghi chú`).
function parseDiff(text) {
  const added = [], removed = [];
  let file = "", oldFile = "", inHeader = false, oldLn = 0, newLn = 0;
  for (const line of text.split("\n")) {
    if (line.startsWith("diff --git ")) { inHeader = true; file = oldFile = ""; continue; }
    if (line.startsWith("@@")) {
      inHeader = false;
      const m = /^@@ -(\d+)(?:,\d+)? \+(\d+)/.exec(line);
      if (m) { oldLn = Number(m[1]); newLn = Number(m[2]); }
      continue;
    }
    if (inHeader) {
      if (line.startsWith("--- ")) oldFile = stripPath(line.slice(4));
      else if (line.startsWith("+++ ")) { const nf = stripPath(line.slice(4)); file = nf === "/dev/null" ? oldFile : nf; }
      continue;
    }
    if (line.startsWith("+")) added.push({ file, line: newLn++, text: line.slice(1).replace(/\r$/, "") });
    else if (line.startsWith("-")) removed.push({ file: oldFile, line: oldLn++, text: line.slice(1).replace(/\r$/, "") });
  }
  return { added, removed };
}

function ratchetCells(text) {
  const c = text.trim().replace(/^\||\|$/g, "").split("|").map((s) => s.trim());
  const m = /-?\d+(?:[.,]\d+)?/.exec(c[2] || "");
  const d = c[3] || "";
  return {
    id: c[0],
    n: m ? Number(m[0].replace(",", ".")) : null,
    dir: /≥|>=/.test(d) ? "min" : /≤|<=/.test(d) ? "max" : null,
  };
}

// opts: { cwd, base?, ignore?: string[], rules?: string[] } -> { code, findings, error?, stats?, baseLabel? }
function analyze(opts = {}) {
  const ignore = opts.ignore || [], rulesHints = opts.rules || [];
  const fail = (error) => ({ code: 2, findings: [], error });
  if (!spawnSync("git", ["--version"], { encoding: "utf8" }).stdout) return fail("không chạy được git");
  const top = (git(["rev-parse", "--show-toplevel"], opts.cwd) || "").trim();
  if (!top) return fail("không nằm trong một repo git");
  if (git(["rev-parse", "--verify", "-q", "HEAD"], top) === null) return fail("repo chưa có commit nào — chưa có gì để so");
  let baseRef = "HEAD", baseLabel = "HEAD (việc chưa commit)";
  if (opts.base) {
    baseRef = (git(["merge-base", opts.base, "HEAD"], top) || "").trim();
    if (!baseRef) return fail("không tìm được điểm chung của '" + opts.base + "' và HEAD (sai tên nhánh, hay clone nông)");
    baseLabel = opts.base;
  }
  const diffText = git(["diff", "--unified=0", "--no-color", "--no-ext-diff", baseRef, "--"], top);
  if (diffText === null) return fail("git diff thất bại");
  const nameStatus = git(["diff", "--name-status", "--no-color", baseRef, "--"], top);
  if (nameStatus === null) return fail("git diff --name-status thất bại");
  const untrackedList = git(["ls-files", "--others", "--exclude-standard", "-z"], top);
  if (untrackedList === null) return fail("git ls-files thất bại");

  const { added, removed } = parseDiff(diffText);
  const deleted = nameStatus.split("\n").filter((l) => /^D\t/.test(l)).map((l) => l.slice(2).trim());
  let untrackedScanned = 0;
  for (const rel of untrackedList.split("\0").filter(Boolean)) {
    const abs = path.join(top, rel);
    let buf;
    try {
      if (fs.statSync(abs).size > MAX_UNTRACKED_BYTES) continue;
      buf = fs.readFileSync(abs);
    } catch (e) { continue; }
    if (buf.includes(0)) continue; // nhị phân
    untrackedScanned++;
    buf.toString("utf8").split("\n").forEach((text, i) => added.push({ file: rel, line: i + 1, text: text.replace(/\r$/, "") }));
  }

  const skipFile = (f) => OWN_FILE.test(f) || ignore.some((s) => f.includes(s));
  const isRules = (f) => RULES_FILE.test(f) || rulesHints.some((s) => f.includes(s));
  const A = added.filter((l) => !skipFile(l.file)), R = removed.filter((l) => !skipFile(l.file));
  const findings = [];
  const flag = (rule, where) => findings.push({ rule, where });
  const at = (l) => l.file + ":" + l.line;
  const atOld = (l) => l.file + ":" + l.line + " (dòng cũ)";

  // 3 · 4 · 2a — dòng mã thêm vào
  for (const l of A) {
    if (!CODE_EXT.test(l.file)) continue;
    if (SILENCE.test(l.text)) flag("checker-silenced", at(l));
    if (UNFINISHED.test(l.text)) flag("unfinished-work", at(l));
    if (SKIP.test(l.text)) flag("test-skipped", at(l));
  }
  // 2b — xoá file test; rút assert (đếm RÒNG theo file: sửa một dòng assert thành dòng assert khác không tính)
  for (const f of deleted) if (!skipFile(f) && TEST_PATH.test(f)) flag("test-deleted", f + " (đã xoá)");
  const net = new Map();
  for (const l of A) if (TEST_PATH.test(l.file) && ASSERT.test(l.text)) net.set(l.file, (net.get(l.file) || 0) + 1);
  const firstGone = new Map();
  for (const l of R) {
    if (!TEST_PATH.test(l.file) || deleted.includes(l.file) || !ASSERT.test(l.text)) continue;
    net.set(l.file, (net.get(l.file) || 0) - 1);
    if (!firstGone.has(l.file)) firstGone.set(l.file, l);
  }
  for (const [f, n] of net) if (n < 0 && firstGone.has(f)) flag("assertion-removed", atOld(firstGone.get(f)) + " — ít hơn " + -n + " assert");

  // 1 + 5 — sổ ratchet
  const addedRt = A.filter((l) => isRules(l.file) && RT_ROW.test(l.text));
  for (const r of R.filter((l) => isRules(l.file) && RT_ROW.test(l.text))) {
    const was = ratchetCells(r.text);
    const a = addedRt.find((x) => x.file === r.file && ratchetCells(x.text).id === was.id);
    if (!a) { flag("ratchet-removed", atOld(r) + " " + was.id); continue; }
    const now = ratchetCells(a.text);
    if (was.n === null || now.n === null || was.dir === null || now.dir === null) flag("ratchet-unreadable", at(a) + " " + was.id);
    else if (was.dir !== now.dir) flag("ratchet-direction-changed", at(a) + " " + was.id);
    else if (was.dir === "min" ? now.n < was.n : now.n > was.n) flag("ratchet-lowered", at(a) + " " + was.id + " " + was.n + " → " + now.n);
  }
  const goneEx = new Set(R.filter((l) => isRules(l.file) && EX_ROW.test(l.text)).map((l) => l.file + "|" + EX_ROW.exec(l.text)[1]));
  for (const l of A) {
    if (isRules(l.file) && EX_ROW.test(l.text) && !goneEx.has(l.file + "|" + EX_ROW.exec(l.text)[1])) flag("new-exception", at(l) + " " + EX_ROW.exec(l.text)[1]);
  }

  const files = new Set([...added, ...removed].map((l) => l.file).concat(deleted));
  return { code: findings.length ? 1 : 0, findings, baseLabel, stats: { files: files.size, added: added.length, removed: removed.length, untracked: untrackedScanned } };
}

function main(argv) {
  const opts = { cwd: process.cwd(), ignore: [], rules: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--base" || a === "--ignore" || a === "--rules") {
      if (!argv[i + 1]) { console.error("floor-guard: " + a + " cần một giá trị"); return 2; }
      if (a === "--base") opts.base = argv[++i]; else opts[a.slice(2)].push(argv[++i]);
    } else { console.error("floor-guard: tham số lạ '" + a + "'. Xem đầu file để biết cách dùng."); return 2; }
  }
  const r = analyze(opts);
  if (r.code === 2) { console.error("floor-guard: KHÔNG chạy được — " + r.error + ". Đây không phải 'sạch'."); return 2; }
  const s = r.stats, scope = "so với " + r.baseLabel + ": " + s.files + " file, +" + s.added + " / -" + s.removed + " dòng (" + s.untracked + " file chưa track)";
  if (r.code === 0) {
    console.log(s.files === 0 ? "floor-guard: không có thay đổi nào để quét " + scope + " — chưa quét gì." : "floor-guard: sạch " + scope);
    return 0;
  }
  console.error("floor-guard: " + r.findings.length + " dấu hiệu hạ chuẩn " + scope);
  for (const f of r.findings) console.error("  [" + f.rule + "] " + f.where + " — " + HELP[f.rule]);
  console.error("\nMỗi dấu hiệu là một cách làm chuẩn THẤP đi. Sửa mã cho đạt chuẩn; nếu cố ý thì ghi lý do + người duyệt");
  console.error("(ngoại lệ có hạn trong sổ ratchet) và nói rõ trong báo cáo. Báo nhầm có chủ đích: --ignore <chuỗi đường dẫn>.");
  return 1;
}

module.exports = { analyze, parseDiff };
if (require.main === module) process.exit(main(process.argv.slice(2)));
