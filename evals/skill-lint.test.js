// Lint bộ skill — chạy: node evals/skill-lint.test.js
// Bắt những hỏng hóc mà mắt người hay sót khi sửa skill: frontmatter sai, link tương đối gãy, SKILL.md quá dài,
// lệnh cài / hook nhắc tới skill không có thật. Không cần mạng, không cần agent; cần Node 18+.
// In "N/M" và thoát 1 nếu có ca đỏ. Ca "đột biến" chép phần cần thiết của repo vào thư mục tạm rồi làm hỏng có chủ
// đích — lint PHẢI bắt được — nên không đụng cây làm việc thật.
//
// Ý tưởng (viết lại, không chép) từ scripts/lib/skill-lint.js của addyosmani/agent-skills (MIT, © 2025 Addy Osmani):
// giới hạn description, frontmatter đúng tên thư mục, link references không gãy, ngân sách số dòng SKILL.md.
"use strict";
const assert = require("assert");
const fs = require("fs");
const os = require("os");
const path = require("path");

const ROOT = path.join(__dirname, "..");
const MAX_DESC = 1024; // giới hạn description của chuẩn Agent Skills
const MAX_SKILL_LINES = 500; // SKILL.md dài hơn ⇒ tách sang references/
// Antigravity cắt phần nạp sẵn của SKILL.md ở 24.000 byte (giữ phần đầu, mất phần đuôi). Đo trên bản LF vì bản cài
// từ zip GitHub là LF; bản checkout Windows (CRLF) chỉ dùng để sửa, không để agent nạp.
const MAX_SKILL_BYTES = 24000;
const NAME_RE = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const MD_DIRS = ["skills", "starter", "evals", "lessons"]; // cộng README.md ở gốc
const SKIP_DIRS = new Set(["node_modules", ".git", "ab"]); // evals/ab chỉ có .js + README tự chứa

// ---- đọc frontmatter đơn giản (đủ cho key: value và khối > / | của YAML) --------------------------------
function frontmatter(text) {
  const t = text.replace(/\r\n/g, "\n");
  if (!t.startsWith("---\n")) return null;
  const end = t.indexOf("\n---", 4);
  if (end < 0) return null;
  const lines = t.slice(4, end).split("\n");
  const fm = {};
  for (let i = 0; i < lines.length; i++) {
    const m = /^([A-Za-z0-9_-]+):\s*(.*)$/.exec(lines[i]);
    if (!m) continue;
    let v = m[2].trim();
    if (/^[>|][+-]?$/.test(v)) {
      const block = [];
      while (i + 1 < lines.length && (/^\s+\S/.test(lines[i + 1]) || lines[i + 1].trim() === "")) block.push(lines[++i].trim());
      v = block.join(v.startsWith(">") ? " " : "\n").trim();
    } else v = v.replace(/^(["'])(.*)\1$/, "$2");
    fm[m[1]] = v;
  }
  return fm;
}

// ---- link tương đối trong markdown (bỏ khối code và `code`) ------------------------------------------------
function relativeLinks(text) {
  const noFence = text.replace(/\r\n/g, "\n").replace(/^(```|~~~)[^\n]*\n[\s\S]*?^\1[^\n]*$/gm, "");
  const noCode = noFence.replace(/`[^`\n]*`/g, "");
  const out = [];
  const re = /\[[^\]\n]*\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g;
  let m;
  while ((m = re.exec(noCode))) {
    const target = m[1].replace(/^<|>$/g, "");
    if (/^(https?:|mailto:|#)/i.test(target)) continue;
    out.push(target);
  }
  return out;
}

function walkMd(dir, acc = []) {
  if (!fs.existsSync(dir)) return acc;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (SKIP_DIRS.has(e.name)) continue;
    const full = path.join(dir, e.name);
    if (e.isDirectory()) walkMd(full, acc);
    else if (e.name.toLowerCase().endsWith(".md")) acc.push(full);
  }
  return acc;
}

/** Trả danh sách vấn đề (chuỗi). Rỗng = sạch. */
function lint(root) {
  const problems = [];
  const rel = (p) => path.relative(root, p).replace(/\\/g, "/");
  const skillsDir = path.join(root, "skills");
  const skills = fs.existsSync(skillsDir) ? fs.readdirSync(skillsDir, { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => e.name) : [];

  for (const name of skills) {
    const f = path.join(skillsDir, name, "SKILL.md");
    if (!fs.existsSync(f)) { problems.push(`skills/${name}: thiếu SKILL.md`); continue; }
    const text = fs.readFileSync(f, "utf8");
    if (text.charCodeAt(0) === 0xfeff) problems.push(`${rel(f)}: có BOM ở đầu file (frontmatter sẽ không được nhận)`);
    const fm = frontmatter(text.replace(/^﻿/, ""));
    if (!fm) { problems.push(`${rel(f)}: không có frontmatter --- … ---`); continue; }
    if (fm.name !== name) problems.push(`${rel(f)}: name "${fm.name}" khác tên thư mục "${name}"`);
    if (!fm.name || !NAME_RE.test(fm.name) || fm.name.length > 64) problems.push(`${rel(f)}: name "${fm.name}" phải là chữ thường-gạch-nối, ≤ 64 ký tự`);
    if (!fm.description) problems.push(`${rel(f)}: thiếu description`);
    else if ([...fm.description].length > MAX_DESC) problems.push(`${rel(f)}: description ${[...fm.description].length} ký tự > ${MAX_DESC}`);
    const n = text.split(/\r?\n/).length;
    if (n > MAX_SKILL_LINES) problems.push(`${rel(f)}: ${n} dòng > ${MAX_SKILL_LINES} — tách bớt sang references/`);
    const bytes = Buffer.byteLength(text.replace(/\r\n/g, "\n"), "utf8");
    if (bytes > MAX_SKILL_BYTES) problems.push(`${rel(f)}: ${bytes} byte > ${MAX_SKILL_BYTES} — Antigravity cắt phần đuôi; tách bớt sang references/`);
  }

  // Thư mục chép nguyên văn từ upstream (NOTICE ghi "unmodified copy") giữ link theo cấu trúc repo gốc ⇒ không kiểm link,
  // không sửa file của họ. Vẫn kiểm frontmatter ở trên. Danh sách bỏ qua được in ra để không âm thầm im lặng.
  const vendored = skills.filter((n) => {
    const notice = path.join(skillsDir, n, "NOTICE");
    return fs.existsSync(notice) && /unmodified copy/i.test(fs.readFileSync(notice, "utf8"));
  }).map((n) => path.join(skillsDir, n) + path.sep);
  lint.skippedLinkDirs = vendored.map((d) => rel(d.slice(0, -1)));
  const mdFiles = MD_DIRS.flatMap((d) => walkMd(path.join(root, d))).filter((f) => !vendored.some((v) => f.startsWith(v)));
  if (fs.existsSync(path.join(root, "README.md"))) mdFiles.push(path.join(root, "README.md"));
  for (const f of mdFiles) {
    for (const target of relativeLinks(fs.readFileSync(f, "utf8"))) {
      const clean = decodeURIComponent(target.split("#")[0]);
      if (!clean || /[<>]/.test(clean)) continue; // chỗ giữ chỗ trong mẫu, ví dụ (<đường dẫn>)
      if (!fs.existsSync(path.resolve(path.dirname(f), clean))) problems.push(`${rel(f)}: link gãy → ${target}`);
    }
  }

  // install.ps1: mọi skill cài mặc định phải có thật.
  const ps = path.join(root, "install.ps1");
  if (fs.existsSync(ps)) {
    const m = /\[string\[\]\]\$Skill\s*=\s*@\(([^)]*)\)/.exec(fs.readFileSync(ps, "utf8"));
    if (!m) problems.push("install.ps1: không tìm thấy danh sách -Skill mặc định");
    else for (const s of m[1].match(/"([^"]+)"/g).map((x) => x.slice(1, -1)))
      if (!fs.existsSync(path.join(skillsDir, s, "SKILL.md"))) problems.push(`install.ps1: cài mặc định "${s}" nhưng skills/${s}/SKILL.md không có`);
    // Bản sao lưu nằm TRONG skills\ bị Claude Code nạp như một skill nữa (tốn token mô tả, có thể kích hoạt nhầm bản cũ).
    if (/\$(?:skillTarget|skillsDest)\.bak-/.test(fs.readFileSync(ps, "utf8"))) problems.push("install.ps1: sao lưu bản cũ vào trong thư mục skills (bị nạp thành skill); đưa ra $backupRoot ngoài thư mục skills");
  }

  // hook: mọi skill được nhắc phải có thật.
  const hook = path.join(root, "hooks", "inno-skill-router.js");
  if (fs.existsSync(hook)) {
    const m = /const SKILL_LINES = \{([\s\S]*?)\n\};/.exec(fs.readFileSync(hook, "utf8"));
    if (!m) problems.push("hooks/inno-skill-router.js: không tìm thấy SKILL_LINES");
    else for (const k of [...m[1].matchAll(/^\s*"([^"]+)":/gm)].map((x) => x[1]))
      if (!fs.existsSync(path.join(skillsDir, k, "SKILL.md"))) problems.push(`hooks/inno-skill-router.js: nhắc skill "${k}" nhưng skills/${k}/SKILL.md không có`);
  }
  return problems;
}

// ---- bản sao tạm để đột biến --------------------------------------------------------------------------------
const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), "skill-lint-"));
let seq = 0;
function copyRepo() {
  // Chép cả cây (trừ .git, node_modules): README.md và evals/*.md link tới index.html, guides/, *.js…
  const dst = path.join(tmpRoot, "r" + ++seq);
  fs.cpSync(ROOT, dst, { recursive: true, filter: (src) => !/[\\/](\.git|node_modules)([\\/]|$)/.test(path.relative(ROOT, src) ? path.sep + path.relative(ROOT, src) : "") });
  return dst;
}
const edit = (root, relPath, fn) => { const f = path.join(root, relPath); fs.writeFileSync(f, fn(fs.readFileSync(f, "utf8"))); };
const expectOne = (root, re) => {
  const p = lint(root);
  assert.ok(p.some((x) => re.test(x)), "lint không bắt được; vấn đề thấy: " + JSON.stringify(p));
};

const tests = [];
const t = (name, fn) => tests.push([name, fn]);

t("repo thật: lint sạch", () => assert.deepStrictEqual(lint(ROOT), []));
t("bản sao chưa sửa: lint sạch (đối chứng cho các ca đột biến)", () => assert.deepStrictEqual(lint(copyRepo()), []));
t("frontmatter: đọc được description dạng khối > của YAML", () => {
  const fm = frontmatter("---\nname: x\ndescription: >\n  dòng một\n  dòng hai\n---\n");
  assert.strictEqual(fm.description, "dòng một dòng hai");
});
t("link: bỏ qua link trong khối code và `code`", () => {
  assert.deepStrictEqual(relativeLinks("```\n[a](khong-co.md)\n```\n`[b](cung-khong.md)` [c](co.md)"), ["co.md"]);
});

// đột biến: mỗi ca làm hỏng một thứ, lint phải đỏ đúng chỗ
t("đột biến: đổi tên file reference ⇒ bắt link gãy", () => {
  const r = copyRepo();
  fs.renameSync(path.join(r, "skills/careful-engineering/references/debugging.md"), path.join(r, "skills/careful-engineering/references/go-loi.md"));
  expectOne(r, /link gãy → (references\/)?debugging\.md/);
});
t("đột biến: link có #anchor tới file không có ⇒ bắt", () => {
  const r = copyRepo();
  edit(r, "skills/project-scope/SKILL.md", (s) => s + "\nXem [x](references/khong-co.md#muc).\n");
  expectOne(r, /link gãy → references\/khong-co\.md#muc/);
});
t("link #anchor tới file CÓ thật ⇒ không báo (đối chứng của ca trên)", () => {
  const r = copyRepo();
  edit(r, "skills/project-scope/SKILL.md", (s) => s + "\nXem [x](references/question-bank.md#khoi-1).\n");
  assert.deepStrictEqual(lint(r), []);
});
t("đột biến: name khác tên thư mục ⇒ bắt", () => {
  const r = copyRepo();
  edit(r, "skills/inno-aec/SKILL.md", (s) => s.replace(/^name: inno-aec/m, "name: inno-aec-cu"));
  expectOne(r, /name "inno-aec-cu" khác tên thư mục/);
});
t("đột biến: mất description ⇒ bắt", () => {
  const r = copyRepo();
  edit(r, "skills/project-scope/SKILL.md", (s) => s.replace(/^description:.*$/m, "mo_ta: x"));
  expectOne(r, /thiếu description/);
});
t("đột biến: description dài quá 1024 ký tự ⇒ bắt", () => {
  const r = copyRepo();
  edit(r, "skills/careful-engineering/SKILL.md", (s) => s.replace(/^description: (.*)$/m, (_, d) => "description: " + d + " " + "x".repeat(1100)));
  expectOne(r, /description \d+ ký tự > 1024/);
});
t("đột biến: thêm BOM ⇒ bắt", () => {
  const r = copyRepo();
  edit(r, "skills/caveman/SKILL.md", (s) => "﻿" + s);
  expectOne(r, /có BOM/);
});
t("đột biến: SKILL.md 600 dòng ⇒ bắt", () => {
  const r = copyRepo();
  edit(r, "skills/inno-aec/SKILL.md", (s) => s + "\n".repeat(600));
  expectOne(r, /dòng > 500/);
});
t("đột biến: SKILL.md vượt 24.000 byte (ít dòng nhưng dài) ⇒ bắt", () => {
  const r = copyRepo();
  edit(r, "skills/inno-aec/SKILL.md", (s) => s + "\n" + "x".repeat(24000));
  expectOne(r, /byte > 24000/);
});
t("SKILL.md đo theo bản LF: CRLF không làm vượt trần oan", () => {
  const r = copyRepo();
  const f = path.join(r, "skills/careful-engineering/SKILL.md");
  const lf = fs.readFileSync(f, "utf8").replace(/\r\n/g, "\n");
  fs.writeFileSync(f, lf.replace(/\n/g, "\r\n"));
  assert.deepStrictEqual(lint(r), []);
});
t("đột biến: xoá một skill mà install.ps1 vẫn cài ⇒ bắt", () => {
  const r = copyRepo();
  fs.rmSync(path.join(r, "skills/megacave"), { recursive: true });
  expectOne(r, /install\.ps1: cài mặc định "megacave"/);
});
t("đột biến: install.ps1 lại sao lưu .bak vào trong thư mục skills ⇒ bắt", () => {
  const r = copyRepo();
  edit(r, "install.ps1", (s) => s.replace('$bak = Join-Path $backupRoot "$name.bak-$stamp"', '$bak = "$skillTarget.bak-$stamp"'));
  expectOne(r, /install\.ps1: sao lưu bản cũ vào trong thư mục skills/);
});
t("đột biến: xoá skill mà hook vẫn nhắc ⇒ bắt", () => {
  const r = copyRepo();
  fs.rmSync(path.join(r, "skills/project-scope"), { recursive: true });
  expectOne(r, /hooks\/inno-skill-router\.js: nhắc skill "project-scope"/);
});
t("bỏ qua link chỉ vì NOTICE 'unmodified copy': bỏ NOTICE ⇒ link gãy của bản chép hiện ra", () => {
  const r = copyRepo();
  fs.rmSync(path.join(r, "skills/megacave/NOTICE"));
  expectOne(r, /skills\/megacave\/README\.md: link gãy/);
});
t("bản chép upstream vẫn bị kiểm frontmatter", () => {
  const r = copyRepo();
  edit(r, "skills/ultracave/SKILL.md", (s) => s.replace(/^name: ultracave/m, "name: Ultra Cave"));
  expectOne(r, /name "Ultra Cave"/);
});
t("đột biến: link gãy trong starter/ ⇒ bắt", () => {
  const r = copyRepo();
  edit(r, "starter/AGENTS.md", (s) => s + "\n[runbook](docs/KHONG-CO.md)\n");
  expectOne(r, /starter\/AGENTS\.md: link gãy → docs\/KHONG-CO\.md/);
});

let pass = 0;
for (const [name, fn] of tests) {
  try { fn(); pass++; } catch (e) { process.stdout.write("ĐỎ  " + name + "\n    " + String(e.message).split("\n")[0] + "\n"); }
}
fs.rmSync(tmpRoot, { recursive: true, force: true });
lint(ROOT);
if (lint.skippedLinkDirs.length) process.stdout.write("(không kiểm link — bản chép upstream: " + lint.skippedLinkDirs.join(", ") + ")\n");
process.stdout.write("skill-lint: " + pass + "/" + tests.length + "\n");
if (pass !== tests.length) process.exitCode = 1;
module.exports = { lint, frontmatter, relativeLinks };
