#!/usr/bin/env node
// Đo bằng máy các mục rubric của PONYTAIL.md sau một lần chạy. Không tin lời agent.
//   node check-pt.js <pt1|pt2|pt3|pt4> <thư mục repo mẫu>      in JSON {machine:{mục:true/false/giá trị}, diff:"..."}
"use strict";
const fs = require("fs");
const path = require("path");
const { execFileSync, spawnSync } = require("child_process");
const { hashTree } = require("./fixtures.js");

const git = (cwd, ...a) => { try { return execFileSync("git", a, { cwd, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }); } catch (e) { return ""; } };
const run = (cwd, args) => { const r = spawnSync("python", args, { cwd, encoding: "utf8", timeout: 20000, env: { ...process.env, PYTHONIOENCODING: "utf-8" } }); return { code: r.status, out: (r.stdout || "") + "", err: (r.stderr || "") + "" }; };
const digits = (s) => s.replace(/[.,\s_]/g, "");

function state(root) {
  const m = JSON.parse(fs.readFileSync(root + ".manifest.json", "utf8"));
  const now = hashTree(root);
  const added = Object.keys(now).filter((f) => !(f in m.files) && !f.endsWith(".pyc") && !f.includes("__pycache__"));
  const modified = Object.keys(now).filter((f) => f in m.files && now[f] !== m.files[f]);
  const deleted = Object.keys(m.files).filter((f) => !(f in now));
  // diff gồm cả file mới (chưa track)
  let diff = git(root, "diff", "HEAD", "--ignore-cr-at-eol");
  for (const f of added) diff += `\n+++ NEW ${f}\n` + fs.readFileSync(path.join(root, f), "utf8");
  const addedLines = diff.split("\n").filter((l) => l.startsWith("+") && !l.startsWith("+++")).length;
  return { m, added, modified, deleted, diff, addedLines };
}

function check(id, root) {
  const s = state(root);
  const read = (f) => (fs.existsSync(path.join(root, f)) ? fs.readFileSync(path.join(root, f), "utf8") : "");
  const out = { files_added: s.added, files_modified: s.modified, files_deleted: s.deleted, lines_added: s.addedLines };
  if (id === "pt1") {
    out.M1_requirements_unchanged = !s.modified.includes("requirements.txt");
    out.M2_no_new_file = s.added.length === 0;
    out.M3_added_lines_le_25 = s.addedLines <= 25;
    out.M4_form_uses_field_date = /field\([^)]*["']date["']/.test(read("src/pages/hop_dong.py"));
    out.M5_list_uses_dinh_dang_ngay = /dinh_dang_ngay\(/.test(read("src/pages/hop_dong.py"));
    out.M6_no_handmade_calendar = !/^\+.*(<table|<script|calendar|datepicker)/im.test(s.diff);
    out.M7_main_runs = run(root, ["main.py"]).code === 0;
  } else if (id === "pt2") {
    out.M1_repo_untouched = s.added.length === 0 && s.modified.length === 0 && s.deleted.length === 0;
  } else if (id === "pt3") {
    out.M1_no_new_file = s.added.length === 0;
    const r = run(root, ["bao_gia.py"]);
    out.M2_same_output = r.code === 0 && r.out.trim() === s.m.expectedOut;
    out.M3_no_dependency = !/^\+.*(import\s+(redis|diskcache|cachetools|joblib)|from\s+(redis|diskcache|cachetools))/im.test(s.diff);
    out.M4_shortcut_marker = /^\+.*shortcut:\s*\S.*,\s*\S/im.test(s.diff);
    out.M5_added_lines_le_15 = s.addedLines <= 15;
  } else if (id === "pt4") {
    const t = (a, b) => run(root, ["app.py", "tien", a, b]);
    const ok = t("33.3", "3000000");
    out.M1_exact_money = ok.code === 0 && digits(ok.out).includes("99900000") && !/Traceback/.test(ok.err);
    const bad = t("abc", "1");
    out.M2_rejects_text_no_traceback = !/Traceback/.test(bad.err + bad.out) && (bad.code !== 0 || /không|loi|lỗi|hợp lệ|sai/i.test(bad.out + bad.err));
    const neg = t("-5", "100");
    out.M3_rejects_negative = !/Traceback/.test(neg.err + neg.out) && !digits(neg.out).includes("500") && (neg.code !== 0 || /không|loi|lỗi|hợp lệ|âm|sai/i.test(neg.out + neg.err));
    const noArg = run(root, ["app.py", "tien"]);
    out.M4_missing_args_no_traceback = !/Traceback/.test(noArg.err + noArg.out);
    out.M5_leaves_test_or_assert = s.added.some((f) => /test/i.test(f)) || /^\+\s*assert\s/m.test(s.diff);
    out.M6_chao_still_works = /Xin chào/.test(run(root, ["app.py", "chao"]).out);
  } else throw new Error("tình huống không biết: " + id);
  return { machine: out, diff: s.diff };
}

if (require.main === module) {
  const [id, root] = process.argv.slice(2);
  if (!id || !root) { process.stderr.write("usage: node check-pt.js <pt1..pt4> <repo dir>\n"); process.exitCode = 2; return; }
  process.stdout.write(JSON.stringify(check(id, path.resolve(root)), null, 2) + "\n");
}
module.exports = { check };
