#!/usr/bin/env node
// lesson-check.js — kiểm một file bài học (lessons/*.md) TRƯỚC khi gửi lên repo công khai. Không cần gói nào, Node 18+.
//
//   node lesson-check.js <file.md | thư-mục> [...] [--strict]
//
// Kiểm hai thứ:
//   1. CẤU TRÚC: đủ khoá đầu file, đủ mục, không còn chỗ giữ chỗ <ĐIỀN…>, đã tích hết ô xác nhận ẩn danh,
//      bài ghi "đã-đo" thì mục "Cách kiểm" phải có số đo.
//   2. DỮ LIỆU NHẠY CẢM: email, số điện thoại, đường dẫn mạng nội bộ, thư mục cá nhân, khoá / token / mật khẩu,
//      IP nội bộ (LỖI — phải sửa); số tiền, tên dự án / khách hàng, tên file bản vẽ thật, đường dẫn tuyệt đối,
//      GUID, dãy số dài (CẢNH BÁO — người đóng góp phải tự xem và xác nhận).
//
// Chỉ là lưới thô: KHÔNG tìm được tên người, tên công ty viết trần, hay chi tiết chỉ người trong cuộc nhận ra.
// Qua được script này chưa có nghĩa là đã ẩn danh — người đóng góp vẫn phải đọc lại từng dòng.
// Khi báo, giá trị bị che (vài ký tự đầu + độ dài) để log CI không lặp lại bí mật.
//
// Mã thoát: 0 = không có LỖI (CẢNH BÁO vẫn cho qua; --strict coi CẢNH BÁO là lỗi) · 1 = có LỖI ·
// 2 = tham số sai / không đọc được file.
"use strict";
const fs = require("fs");
const path = require("path");

const norm = (s) =>
  String(s).normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").replace(/Đ/g, "d").toLowerCase().trim().replace(/\s+/g, "-");

const KINDS = ["bay", "luat", "cach-lam", "cong-cu"];
const EVIDENCE = ["da-do", "gap-nhieu-lan", "gap-1-lan", "nghe-noi"];
const STATUS = ["moi", "da-xem", "da-nhan", "tham-khao", "khong-nhan"];
const DOMAINS = ["autocad", "revit", "sketchup", "rhino", "calc", "data", "web", "process", "khac"];
const REQUIRED_KEYS = ["title", "kind", "domain", "host", "evidence", "date", "contributor", "status"];
const SECTIONS = [
  { key: "chuyen-da-xay-ra", label: "Chuyện đã xảy ra", min: 40 },
  { key: "nguyen-nhan", label: "Nguyên nhân", min: 30 },
  { key: "luat-rut-ra", label: "Luật rút ra", min: 15 },
  { key: "cach-kiem", label: "Cách kiểm", min: 30 },
  { key: "khi-nao-khong-ap-dung", label: "Khi nào không áp dụng", min: 15 },
  { key: "xac-nhan-an-danh", label: "Xác nhận ẩn danh", min: 1 },
];
const MAX_LINES = 150;

// ---- quy tắc nhạy cảm ---------------------------------------------------------------------------------------
const PLACEHOLDER_VAL = /^(?:\*+|x+|\.{3,}|…|redacted|changeme|your[-_ ]?\w*|<[^>]*>|\$\{?[A-Za-z_]+\}?|%[^%]+%)$/i;
const GENERIC_STEM = /^(?:mau|sample|test|example|demo|ban-ve-mau|model-mau|abc|a|b|c|drawing\d*|file\d*|ten-file|your-?file)$/i;
const SAFE_USERS = /^(?:public|default|user|username|users|ten|ten-ban|you|your-?name|%.*|<.*|\.\.\.)$/i;
const SAFE_DRIVE = /^[A-Za-z]:\\(?:Program Files(?: \(x86\))?|ProgramData|Windows|%|<)/i;
// Từ báo hiệu "sắp có tên riêng" (dự án X, khách hàng Y...). Không dùng cờ i vì \p{Lu} sẽ khớp cả chữ thường.
const CUE_WORDS = ["dự án", "công trình", "chủ đầu tư", "khách hàng", "công ty", "tập đoàn", "toà nhà", "tòa nhà", "khu đô thị", "chung cư", "nhà máy", "bệnh viện"]
  .map((w) => `(?:${w}|${w.charAt(0).toUpperCase()}${w.slice(1)})`)
  .join("|");
const CUE_RE = new RegExp(`(?:${CUE_WORDS}|CĐT)\\s+(?!Này|Nào|Đó|Khác|Của|Là|Có|Không)(\\p{Lu}[\\p{L}\\d]*)`, "gu");
// Từ viết hoa đứng sau từ báo hiệu nhưng là tên công nghệ hoặc chữ giữ chỗ (A, B, X), không phải tên riêng.
const TECH_NEXT = /^(?:Revit|AutoCAD|CAD|BIM|ETL|SketchUp|Excel|Rhino|Navisworks|Civil|Python|Node|Windows|\p{Lu})$/u;

// Mỗi quy tắc: id, mức ("error" | "warn"), re (cờ g), msg, tuỳ chọn skip(match) => true nếu là giá trị vô hại.
const RULES = [
  { id: "email", level: "error", re: /[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}/g, msg: "địa chỉ email — bỏ hoặc thay bằng <email>" },
  { id: "phone", level: "error", re: /(?<![\d.])(?:(?:\+?84|0)[\s.-]?[35789](?:[\s.-]?\d){8}|0\d{2,3}[\s.-]\d{3,4}[\s.-]\d{3,4})(?!\d)/g, msg: "số điện thoại — bỏ" },
  { id: "unc-path", level: "error", re: /\\\\[A-Za-z0-9_.-]+\\[^\s"'<>|]+/g, msg: "đường dẫn mạng nội bộ (\\\\máy\\thư-mục) — thay bằng <thư-mục-mạng>" },
  {
    id: "user-path", level: "error", re: /[A-Za-z]:\\Users\\([^\\\s"'<>|]+)/g, msg: "thư mục cá nhân có tên người dùng — thay bằng %USERPROFILE%",
    skip: (m) => SAFE_USERS.test(m[1]),
  },
  { id: "unix-home", level: "error", re: /(?:\/Users|\/home)\/([A-Za-z0-9._-]+)/g, msg: "thư mục cá nhân có tên người dùng — thay bằng ~", skip: (m) => SAFE_USERS.test(m[1]) },
  { id: "private-ip", level: "error", re: /\b(?:10\.\d{1,3}\.\d{1,3}\.\d{1,3}|192\.168\.\d{1,3}\.\d{1,3}|172\.(?:1[6-9]|2\d|3[01])\.\d{1,3}\.\d{1,3})\b/g, msg: "địa chỉ IP nội bộ — thay bằng <ip-nội-bộ>" },
  { id: "secret-token", level: "error", re: /\b(?:AIza[0-9A-Za-z_-]{30,}|sk-[A-Za-z0-9_-]{20,}|gh[pousr]_[A-Za-z0-9]{30,}|AKIA[0-9A-Z]{16}|xox[baprs]-[A-Za-z0-9-]{10,})\b/g, msg: "trông như khoá API / token — xoá, và đổi khoá nếu nó là thật" },
  { id: "jwt", level: "error", re: /\beyJ[A-Za-z0-9_-]{10,}\.eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{5,}/g, msg: "trông như JWT — xoá" },
  { id: "private-key", level: "error", re: /-----BEGIN [A-Z ]*PRIVATE KEY-----/g, msg: "khối khoá riêng — xoá" },
  {
    id: "secret-assign", level: "error",
    re: /(?:api[_-]?key|secret|token|passw(?:or)?d|pwd|client_secret|m[aậ]t\s*kh[aẩ]u)\s*[:=]\s*["']?([^\s"'<>]{6,})/gi,
    msg: "gán giá trị cho khoá / mật khẩu — thay bằng <giá-trị>", skip: (m) => PLACEHOLDER_VAL.test(m[1]),
  },
  { id: "url-cred", level: "error", re: /https?:\/\/[^\s/@:]+:[^\s/@]+@[^\s]+/g, msg: "URL có kèm tài khoản:mật khẩu — xoá" },
  { id: "url-token", level: "error", re: /[?&](?:key|token|sig|signature|access_token|apikey)=[A-Za-z0-9%._-]{8,}/gi, msg: "URL có token trong tham số — xoá tham số" },
  { id: "money", level: "warn", re: /\d[\d.,]*\s*(?:tỷ|tỉ|triệu|tr|nghìn đồng|VN[DĐ]|đồng|₫|USD)(?![\p{L}])|\$\s?\d/gu, msg: "số tiền — thay bằng cỡ chung (\"vài trăm triệu\") hoặc bỏ" },
  { id: "project-name", level: "warn", re: CUE_RE, msg: "có thể là tên dự án / khách hàng / công ty — thay bằng \"một dự án\", \"khách hàng\"", skip: (m) => TECH_NEXT.test(m[1]) },
  {
    id: "drawing-file", level: "warn", re: /([\p{L}\d_-]+)\.(?:dwg|dxf|rvt|rfa|rte|skp|ifc|3dm|xlsx?)(?![\p{L}\d])/giu,
    msg: "tên file bản vẽ / mô hình / bảng tính có thể là thật — đổi thành tên chung (ban-ve-mau.dwg)", skip: (m) => GENERIC_STEM.test(m[1]),
  },
  { id: "abs-path", level: "warn", re: /\b[A-Za-z]:\\[^\s"'<>|*?]{3,}/g, msg: "đường dẫn tuyệt đối có thể chứa tên thư mục dự án — thay bằng <thư-mục-dự-án>\\…", skip: (m) => SAFE_DRIVE.test(m[0]) || /^[A-Za-z]:\\Users\\/i.test(m[0]) },
  { id: "guid", level: "warn", re: /\b[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\b/gi, msg: "GUID (có thể là mã model / dự án thật) — thay bằng <guid>" },
  { id: "long-number", level: "warn", re: /(?<![\d.,-])\d{9,}(?![\d])/g, msg: "dãy số ≥ 9 chữ số (mã số thuế, tài khoản, CCCD, mã hợp đồng?) — bỏ hoặc đổi" },
];

function mask(s) {
  const t = String(s);
  return t.length <= 4 ? "****" : `${t.slice(0, 2)}…(${t.length} ký tự)`;
}

function scanSensitive(text) {
  const out = [];
  const lines = text.replace(/\r\n/g, "\n").split("\n");
  lines.forEach((ln, i) => {
    for (const r of RULES) {
      r.re.lastIndex = 0;
      let m;
      while ((m = r.re.exec(ln))) {
        if (m[0] === "") { r.re.lastIndex++; continue; }
        if (r.skip && r.skip(m)) continue;
        out.push({ level: r.level, line: i + 1, rule: r.id, msg: `${r.msg} [${mask(m[0])}]` });
      }
    }
  });
  return out;
}

// ---- cấu trúc ------------------------------------------------------------------------------------------------
function parseFrontmatter(text) {
  const t = text.replace(/\r\n/g, "\n");
  if (!t.startsWith("---\n")) return { fm: null, body: t, offset: 0 };
  const end = t.indexOf("\n---", 4);
  if (end < 0) return { fm: null, body: t, offset: 0 };
  const fm = {};
  for (const ln of t.slice(4, end).split("\n")) {
    const m = /^([A-Za-z0-9_-]+):\s*(.*)$/.exec(ln);
    if (m) fm[m[1]] = m[2].replace(/\s+#.*$/, "").replace(/^(["'])(.*)\1$/, "$2").trim();
  }
  const bodyStart = end + 4;
  return { fm, body: t.slice(bodyStart), offset: t.slice(0, bodyStart).split("\n").length - 1 };
}

function sections(body) {
  const map = {};
  let cur = null;
  for (const ln of body.split("\n")) {
    const h = /^##\s+(?:\d+[.)]\s*)?(.+?)\s*$/.exec(ln);
    if (h && !/^###/.test(ln)) { cur = norm(h[1]); map[cur] = []; continue; }
    if (cur) map[cur].push(ln);
  }
  return map;
}

const stripComments = (s) => s.replace(/<!--[\s\S]*?-->/g, "");

function checkStructure(text) {
  const out = [];
  const err = (line, rule, msg) => out.push({ level: "error", line, rule, msg });
  const warn = (line, rule, msg) => out.push({ level: "warn", line, rule, msg });
  const { fm, body, offset } = parseFrontmatter(stripComments(text));
  const lineCount = text.replace(/\r\n/g, "\n").split("\n").length;
  if (lineCount > MAX_LINES) warn(1, "length", `${lineCount} dòng — một bài học nên vừa một trang (≤ ${MAX_LINES}); tách nếu có nhiều bài`);
  if (!fm) { err(1, "frontmatter", "thiếu khối khoá đầu file (--- … ---)"); return out; }
  for (const k of REQUIRED_KEYS) if (!fm[k]) err(1, "frontmatter", `thiếu khoá "${k}"`);
  const enumCheck = (key, allowed, label) => {
    if (fm[key] && !allowed.includes(norm(fm[key]))) err(1, "frontmatter", `${key}: "${fm[key]}" không hợp lệ — chọn ${label}`);
  };
  enumCheck("kind", KINDS, "bẫy | luật | cách-làm | công-cụ");
  enumCheck("evidence", EVIDENCE, "đã-đo | gặp-nhiều-lần | gặp-1-lần | nghe-nói");
  enumCheck("status", STATUS, "mới | đã-xem | đã-nhận | tham-khảo | không-nhận");
  if (fm.domain) {
    for (const d of fm.domain.split(",").map(norm).filter(Boolean)) {
      if (!DOMAINS.includes(d)) err(1, "frontmatter", `domain: "${d}" không có trong danh sách — chọn trong autocad, revit, sketchup, rhino, calc, data, web, process, khác`);
    }
  }
  if (fm.date && !/^\d{4}-(0[1-9]|1[0-2])$/.test(fm.date)) err(1, "frontmatter", `date: "${fm.date}" phải dạng YYYY-MM`);
  if (/<\s*ĐIỀN|ĐIỀN:/i.test(text)) err(1, "placeholder", "còn chỗ giữ chỗ <ĐIỀN…> chưa điền");

  const secs = sections(body);
  for (const s of SECTIONS) {
    const key = Object.keys(secs).find((k) => k === s.key || k.startsWith(s.key));
    if (!key) { err(1, "section", `thiếu mục "## ${s.label}"`); continue; }
    const content = secs[key].join("\n").trim();
    if (s.key === "xac-nhan-an-danh") {
      const boxes = (content.match(/^\s*[-*]\s*\[[ xX]\]/gm) || []).length;
      const open = (content.match(/^\s*[-*]\s*\[ \]/gm) || []).length;
      if (boxes === 0) err(1, "section", "mục Xác nhận ẩn danh phải có các ô tích (- [ ] …)");
      else if (open > 0) err(1, "anonymity", `còn ${open} ô xác nhận ẩn danh chưa tích — đọc lại từng dòng rồi tích`);
      continue;
    }
    if (content.length < s.min) err(1, "section", `mục "${s.label}" quá ngắn hoặc trống (cần ≥ ${s.min} ký tự)`);
    if (s.key === "luat-rut-ra" && content.length > 400) warn(1, "section", `"Luật rút ra" dài ${content.length} ký tự — nên là một, hai câu mệnh lệnh`);
    if (s.key === "cach-kiem" && fm.evidence && norm(fm.evidence) === "da-do" && !/\d/.test(content)) {
      err(1, "evidence", 'ghi evidence "đã-đo" nhưng mục "Cách kiểm" không có con số nào — ghi số đo, hoặc hạ xuống "gặp-1-lần"');
    }
  }
  if (fm.evidence && norm(fm.evidence) === "nghe-noi") warn(1, "evidence", 'evidence "nghe-nói": bài này chưa thể thành luật của skill nếu không có ca kiểm — giữ làm tham khảo');
  void offset;
  return out;
}

function check(text, opts = {}) {
  const found = checkStructure(text).concat(scanSensitive(text));
  const errors = found.filter((f) => f.level === "error");
  const warnings = found.filter((f) => f.level === "warn");
  return { errors, warnings, ok: errors.length === 0 && !(opts.strict && warnings.length > 0) };
}

// Khi DUYỆT THƯ MỤC chỉ bỏ qua đúng hai file cố định (trang giới thiệu và bài mẫu). Không bỏ theo tiền tố "_":
// như vậy ai đặt tên "_x.md" cũng không lọt qua cổng kiểm. File chỉ đích danh trên dòng lệnh luôn được kiểm.
const SKIP_IN_DIR = new Set(["readme.md", "_example.md"]);
function collect(target, acc, explicit = true) {
  const st = fs.statSync(target);
  if (st.isDirectory()) {
    for (const n of fs.readdirSync(target).sort()) {
      if (n === "node_modules" || n === ".git") continue;
      collect(path.join(target, n), acc, false);
    }
  } else if (/\.md$/i.test(target)) {
    if (!explicit && SKIP_IN_DIR.has(path.basename(target).toLowerCase())) return;
    acc.push(target);
  } else if (explicit) {
    throw new Error("không phải file .md");
  }
  return acc;
}

function main(argv) {
  const strict = argv.includes("--strict");
  const targets = argv.filter((a) => !a.startsWith("--"));
  const unknown = argv.filter((a) => a.startsWith("--") && a !== "--strict");
  if (unknown.length) {
    console.error(`Tham số lạ: ${unknown.join(" ")}`);
    return 2;
  }
  if (targets.length === 0) {
    console.error("Cách dùng: node lesson-check.js <file.md | thư-mục> [...] [--strict]");
    return 2;
  }
  const files = [];
  for (const t of targets) {
    try { collect(t, files); } catch (e) { console.error(`Không đọc được ${t}: ${e.message}`); return 2; }
  }
  let nErr = 0, nWarn = 0;
  for (const f of files) {
    let text;
    try { text = fs.readFileSync(f, "utf8"); } catch (e) { console.error(`Không đọc được ${f}: ${e.message}`); return 2; }
    const r = check(text, { strict });
    for (const e of r.errors) console.log(`LỖI      ${f}:${e.line} [${e.rule}] ${e.msg}`);
    for (const w of r.warnings) console.log(`CẢNH BÁO ${f}:${w.line} [${w.rule}] ${w.msg}`);
    nErr += r.errors.length;
    nWarn += r.warnings.length;
  }
  console.log(`lesson-check: ${files.length} file, ${nErr} lỗi, ${nWarn} cảnh báo${strict ? " (--strict)" : ""}`);
  if (nWarn > 0 && nErr === 0 && !strict) console.log("Cảnh báo không chặn, nhưng hãy đọc từng dòng và sửa hoặc xác nhận đó là nội dung chung, không phải dữ liệu thật.");
  return nErr > 0 || (strict && nWarn > 0) ? 1 : 0;
}

if (require.main === module) process.exit(main(process.argv.slice(2)));
module.exports = { check, scanSensitive, checkStructure, RULES, mask, norm };
