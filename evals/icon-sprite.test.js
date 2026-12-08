// Canh bộ icon chuẩn của site — chạy: node evals/icon-sprite.test.js
// Chuẩn: landing (index.html) giữ sprite SVG <symbol id="i-*"> nét 24x24; trang con chép NGUYÊN symbol cần dùng.
// Bắt: (1) <use href="#i-x"> không có symbol; (2) symbol dùng chung giữa hai trang bị lệch; (3) emoji lọt lại.
"use strict";
const fs = require("fs");
const path = require("path");
const ROOT = path.join(__dirname, "..");
const PAGES = ["index.html", "guides/github-desktop-claude-code-codex.html"];
const EMOJI = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}\u{FE0F}]/u; // ✓ (U+2713) nằm trong 2700 — cho phép riêng bên dưới

function symbols(t) {
  const m = new Map();
  for (const x of t.matchAll(/<symbol id="(i-[a-z0-9-]+)"[^>]*>[\s\S]*?<\/symbol>/g)) m.set(x[1], x[0]);
  return m;
}
function check(pages) {
  const errs = [];
  const sp = pages.map((p) => symbols(p.t));
  pages.forEach((p, i) => {
    for (const u of p.t.matchAll(/<use href="#(i-[a-z0-9-]+)"/g))
      if (!sp[i].has(u[1])) errs.push(`${p.f}: <use #${u[1]}> không có symbol`);
    for (const [line, s] of p.t.split("\n").entries()) {
      const bad = [...s].filter((c) => EMOJI.test(c) && c !== "✓" && c !== "✔");
      if (bad.length) errs.push(`${p.f}:${line + 1}: emoji ${bad.join("")}`);
    }
  });
  for (const [id, def] of sp[0]) for (let i = 1; i < pages.length; i++)
    if (sp[i].has(id) && sp[i].get(id) !== def) errs.push(`${pages[i].f}: symbol ${id} lệch landing`);
  return errs;
}
const load = () => PAGES.map((f) => ({ f, t: fs.readFileSync(path.join(ROOT, f), "utf8").replace(/\r\n/g, "\n") }));

let pass = 0, total = 0;
function ok(name, cond) { total++; if (cond) pass++; else console.log("ĐỎ:", name); }

const pages = load();
const errs = check(pages);
errs.forEach((e) => console.log(" -", e));
ok("trang thật sạch", errs.length === 0);
ok("landing có >= 20 symbol", symbols(pages[0].t).size >= 20);
// đột biến: mỗi lỗi phải bị bắt
const mut = (f) => check(pages.map((p, i) => (i === 1 ? { ...p, t: f(p.t) } : p)));
ok("bắt <use> mồ côi", mut((t) => t.replace('href="#i-folder"', 'href="#i-nope"')).length > 0);
ok("bắt symbol lệch", mut((t) => t.replace('id="i-cloud" viewBox="0 0 24 24"><path d="M7', 'id="i-cloud" viewBox="0 0 24 24"><path d="M8')).length > 0);
ok("bắt emoji", mut((t) => t.replace("DỰ ÁN", "\u{1F4C1} DỰ ÁN")).length > 0);
console.log(`icon-sprite ${pass}/${total}`);
process.exit(pass === total ? 0 : 1);
