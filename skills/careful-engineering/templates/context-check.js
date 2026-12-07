#!/usr/bin/env node
// context-check.js — giữ tài liệu tự nạp của repo không phình. Không cần gói nào, Node 18+.
//
//   node scripts/context-check.js [--root .] [--tier0 CLAUDE.md,AGENTS.md] [--max-lines 200] [--max-bytes 24000]
//        [--handoff docs/HANDOFF.md] [--handoff-blocks 3] [--handoff-bytes 20000]
//        [--index-file AGENTS.md] [--detail-file docs/TRAPS.md] [--id-re "T\d+"] [--allow-index-only] [--strict]
//
// Mã thoát: 0 = không có LỖI (CẢNH BÁO vẫn cho qua; --strict coi CẢNH BÁO là lỗi) · 1 = có LỖI ·
// 2 = tham số sai / không đọc được file được chỉ định. Chép file này vào scripts/ của repo dự án.
// Luật nền: skills/careful-engineering/references/context-budget.md. Trần là MẶC ĐỊNH — repo đổi bằng tham số.
//
// Năm phép (mỗi phép in một dòng OK | LỖI | CẢNH BÁO | BỎ QUA, dòng "->" nói việc phải làm):
//   S  cỡ tầng 0: dòng + byte của các file --tier0 CỘNG mọi file chúng "@" nhập (Claude Code nạp "@" ngay, sâu tối đa 4 bậc)
//   H  handoff: số khối và byte. KHỐI = một cụm dòng liền nhau bắt đầu bằng ">" mà dòng ĐẦU của cụm có ngày
//      (YYYY-MM-DD hoặc dd/mm) ngay trong đoạn in đậm mở đầu: "> 🟢 **2026-12-07 · tiêu đề**" (khuôn starter) hay
//      "> 🚀 **PHIÊN 06/12 — …**" (khuôn project database). Dòng trống / dòng không bắt đầu bằng ">" kết thúc cụm;
//      cụm ">" không có ngày (ghi chú "cách dùng", con trỏ tới archive) KHÔNG phải khối.
//   R  tham chiếu: đường dẫn trong `backtick` / link markdown ở tầng 0 phải trỏ file có thật
//   I  chỉ mục <-> chi tiết: mỗi mã khớp --id-re ở dòng chỉ mục của --index-file có đúng một tiêu đề "### <mã>" ở --detail-file và ngược lại
//   A  "@docs/…" ở tầng 0: nạp ngay, mất tác dụng của tầng ⇒ CẢNH BÁO ("@AGENTS.md" hợp lệ)
// Chỉ kiểm cỡ và sự nhất quán — không kiểm nội dung đúng hay sai. Đọc UTF-8, bỏ BOM, chịu CRLF.
"use strict";
const fs = require("fs");
const path = require("path");

const MAX_IMPORT_DEPTH = 4;
const KNOWN_EXT = new Set("md json js mjs cjs ts tsx jsx py sql sh ps1 yml yaml txt html css cs csv toml xml ini cfg lisp lsp dwg dxf".split(" "));
const DATE_RE = /\d{4}-\d{2}-\d{2}|\b\d{1,2}\/\d{1,2}\b/;
const DEFAULTS = { root: ".", tier0: ["CLAUDE.md", "AGENTS.md"], maxLines: 200, maxBytes: 24000, handoff: "docs/HANDOFF.md", handoffBlocks: 3, handoffBytes: 20000, idRe: "T\\d+" };

class UsageError extends Error {}

const fmtB = (n) => (n >= 1024 ? (n / 1024).toFixed(1).replace(".", ",") + " KB" : n + " B");
const countLines = (t) => (t === "" ? 0 : t.split(/\r?\n/).length - (/\r?\n$/.test(t) ? 1 : 0));

function readFile(file) {
  let buf;
  try { buf = fs.readFileSync(file); } catch (e) { throw new UsageError("Không đọc được " + file + ": " + e.message); }
  let text = buf.toString("utf8");
  if (text.charCodeAt(0) === 0xfeff) text = text.slice(1);
  return { bytes: buf.length, text };
}

// Thay nội dung khối ``` / ~~~ bằng dòng rỗng (giữ số dòng) — lệnh mẫu trong khối mã không phải tham chiếu.
function blankFences(text) {
  let open = null;
  return text.split(/\r?\n/).map((l) => {
    const m = /^\s*(```+|~~~+)/.exec(l);
    if (m) { if (!open) open = m[1][0]; else if (m[1][0] === open) open = null; return ""; }
    return open ? "" : l;
  });
}

// "@đường/dẫn" ở đầu dòng / sau khoảng trắng, ngoài khối mã và `backtick`.
function importsOf(text) {
  const out = [];
  blankFences(text).forEach((l, i) => {
    const s = l.replace(/`[^`\n]*`/g, "");
    const re = /(?:^|[\s(])@(\.{0,2}\/?[\w][^\s)`'"<>,;]*)/g;
    let m;
    while ((m = re.exec(s))) {
      const p = m[1].replace(/[.,:;)]+$/, "");
      if (/[./]/.test(p)) out.push({ path: p, line: i + 1 });
    }
  });
  return out;
}

function refCandidate(raw) {
  let s = raw.trim();
  if (!s) return null;
  if (/\s/.test(s)) s = s.split(/\s+/)[0]; // `docs/TRAPS.md Tnn` → lấy đường dẫn
  if (/^[a-z][a-z0-9+.-]*:\/\//i.test(s) || /^mailto:/i.test(s)) return null;
  if (/[<>*{}$|?[\]=]/.test(s) || /YYYY|X{3}|\.\.\.|…/.test(s)) return null; // chỗ giữ chỗ, glob, biến
  if (/^[A-Za-z]:[\\/]/.test(s) || /^[/~@]/.test(s)) return null; // tuyệt đối / ngoài repo / "@"
  s = s.replace(/#.*$/, "").replace(/:\d+(?:[-:]\d+)?$/, "").replace(/\\/g, "/");
  if (!s) return null;
  if (/(^|\/)\.[A-Za-z0-9]+$/.test(s) && !s.includes("/")) return null; // ".ps1", ".txt": nhắc đuôi file, không phải file
  const ext = /\.([A-Za-z][A-Za-z0-9]{0,4})$/.exec(s);
  if (s.includes("/")) { if (!ext && !s.endsWith("/")) return null; }
  else if (!ext || !KNOWN_EXT.has(ext[1].toLowerCase())) return null; // "v1.2", "node.js", mã viết tắt không tính
  return s;
}

function refsOf(text) {
  const out = [];
  blankFences(text).forEach((l, i) => {
    const seen = new Set();
    const add = (raw) => { const c = refCandidate(raw); if (c && !seen.has(c)) { seen.add(c); out.push({ target: c, line: i + 1 }); } };
    for (const m of l.matchAll(/\[[^\]]*\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g)) add(m[1]);
    for (const m of l.matchAll(/`([^`\n]+)`/g)) add(m[1]);
  });
  return out;
}

// Khối handoff — định nghĩa ở đầu file.
function handoffBlocks(text) {
  const lines = text.split(/\r?\n/);
  const starts = [];
  for (let i = 0; i < lines.length; i++) {
    if (!/^>/.test(lines[i]) || (i > 0 && /^>/.test(lines[i - 1]))) continue; // chỉ xét dòng đầu của cụm ">"
    const m = /^>\s*[^*\n]{0,8}\*\*(.{0,40})/.exec(lines[i]);
    if (m && DATE_RE.test(m[1])) starts.push(i + 1);
  }
  return starts;
}

function check(opts) {
  const o = Object.assign({}, DEFAULTS, opts);
  const explicit = new Set(o.explicit || []);
  const root = path.resolve(o.root);
  if (!fs.existsSync(root) || !fs.statSync(root).isDirectory()) throw new UsageError("--root không phải thư mục: " + o.root);
  let idRe;
  try { idRe = new RegExp("(" + o.idRe + ")"); } catch (e) { throw new UsageError("--id-re không phải regex: " + e.message); }
  const rel = (f) => path.relative(root, f).split(path.sep).join("/");
  const results = [];
  const add = (level, code, msg, hints, details) => results.push({ level, code, msg, hints: hints || [], details: details || [] });

  // ---- S: gom tầng 0 + file "@" nhập
  const files = new Map(); // đường dẫn tuyệt đối -> {bytes, text, depth}
  const importHits = []; // {from, line, path, abs, exists}
  let tier0 = o.tier0.map((f) => path.resolve(root, f));
  const present = [];
  for (const f of tier0) {
    if (fs.existsSync(f) && fs.statSync(f).isFile()) present.push(f);
    else if (explicit.has("tier0")) throw new UsageError("Không đọc được file tầng 0 " + rel(f));
  }
  const load = (f, depth) => {
    if (files.has(f)) return;
    const r = readFile(f);
    files.set(f, Object.assign(r, { depth }));
    if (depth >= MAX_IMPORT_DEPTH) return;
    for (const im of importsOf(r.text)) {
      const abs = path.resolve(path.dirname(f), im.path);
      const exists = fs.existsSync(abs) && fs.statSync(abs).isFile();
      importHits.push({ from: f, line: im.line, path: im.path, abs, exists });
      if (exists) load(abs, depth + 1);
    }
  };
  for (const f of present) load(f, 0);

  if (!present.length) add("CẢNH BÁO", "S", "không có file tầng 0 nào (" + o.tier0.join(", ") + ") — chưa đo gì", ["Tạo AGENTS.md / CLAUDE.md từ starter/, hoặc chỉ --tier0 đúng tên file của repo."]);
  else {
    let lines = 0, bytes = 0, biggest = null;
    for (const [f, v] of files) {
      lines += countLines(v.text); bytes += v.bytes;
      if (!biggest || v.bytes > biggest.bytes) biggest = { f, bytes: v.bytes };
    }
    const over = [];
    if (lines > o.maxLines) over.push("dòng " + lines + " > " + o.maxLines);
    if (bytes > o.maxBytes) over.push("byte " + bytes + " > " + o.maxBytes);
    const sum = files.size + " file, " + lines + " dòng, " + fmtB(bytes) + " (trần " + o.maxLines + " dòng, " + o.maxBytes + " B)";
    if (over.length)
      add("LỖI", "S", "tầng 0 vượt trần: " + over.join("; ") + " — " + sum, [
        "Lớn nhất: " + rel(biggest.f) + " (" + fmtB(biggest.bytes) + "). Dời nguyên văn phần số liệu / bẫy dài sang docs/ (tầng 2) hoặc docs/archive/ (tầng 3), để lại dòng chỉ mục — context-budget.md mục 2 và 6.",
        "Nâng trần chỉ khi có lý do: ghi trần + lý do vào AGENTS.md mục \"Giữ file này nhỏ\".",
      ]);
    else add("OK", "S", "tầng 0 " + sum);
  }

  // ---- A: "@" trỏ tài liệu — và "@" gãy
  const aBad = importHits.filter((h) => /^docs\//.test(rel(h.abs)) || /^docs\//.test(h.path));
  if (aBad.length)
    add("CẢNH BÁO", "A", aBad.length + " dòng \"@docs/…\" ở tầng 0 (nạp ngay mọi phiên)", ["Đổi thành đường dẫn trong `backtick` + dòng trong bảng \"Mở khi nào\"; chỉ \"@AGENTS.md\" là hợp lệ."],
      aBad.map((h) => rel(h.from) + ":" + h.line + "  @" + h.path));
  else if (present.length) add("OK", "A", "không có \"@docs/…\" ở tầng 0");

  // ---- R: tham chiếu tồn tại
  // Tài liệu hay viết tên ngắn ("app_dev.ps1", "lib/x.ts") thay vì đường dẫn đủ ⇒ chấp nhận khi có MỘT file nào trong repo
  // kết thúc bằng đúng đường dẫn đó (khớp theo đoạn "/"). Đổi lại phép R không bắt được file ngắn tên bị dời sang thư mục khác.
  let repoFiles = null, walkError = "";
  const inRepo = (target) => {
    if (target.endsWith("/")) return false;
    if (!repoFiles) {
      repoFiles = [];
      const walk = (d) => {
        for (const e of fs.readdirSync(d, { withFileTypes: true })) {
          if (repoFiles.length > 100000) return;
          if (e.isDirectory()) { if (!/^(\.git|node_modules|\.next|dist|build|bin|obj|\.venv|venv|__pycache__)$/.test(e.name)) walk(path.join(d, e.name)); }
          else repoFiles.push("/" + path.relative(root, path.join(d, e.name)).split(path.sep).join("/"));
        }
      };
      try { walk(root); } catch (e) { walkError = e.message; }
    }
    const suf = "/" + target.replace(/^\.\//, "");
    return repoFiles.some((p) => p.endsWith(suf));
  };
  if (present.length) {
    const broken = [], soft = [], total = [];
    for (const [f, v] of files) {
      for (const r of refsOf(v.text)) {
        total.push(r);
        const ok = fs.existsSync(path.resolve(path.dirname(f), r.target)) || fs.existsSync(path.resolve(root, r.target)) || inRepo(r.target);
        // Tên trần không có "/" ("postgres.js") có thể là tên gói / công cụ chứ không phải file ⇒ chỉ CẢNH BÁO.
        if (!ok) (r.target.includes("/") ? broken : soft).push(rel(f) + ":" + r.line + "  " + r.target);
      }
    }
    if (soft.length) add("CẢNH BÁO", "R", soft.length + " tên trần (không có \"/\") không khớp file nào trong repo — có thể là tên gói / công cụ", ["Nếu là file: viết đường dẫn đủ. Nếu là tên gói: bỏ `backtick` hoặc bỏ qua cảnh báo này."], soft);
    const badImports = importHits.filter((h) => !h.exists && !/^docs\//.test(h.path)).map((h) => rel(h.from) + ":" + h.line + "  @" + h.path);
    if (broken.length) add("LỖI", "R", broken.length + "/" + total.length + " tham chiếu trỏ file không có", ["Sửa đường dẫn, hoặc xoá dòng nếu tài liệu đã dời — bảng \"Mở khi nào\" phải đúng với file thật."].concat(walkError ? ["Lưu ý: duyệt thư mục repo không trọn (" + walkError + ") nên khớp theo đoạn cuối có thể thiếu."] : []), broken);
    else add("OK", "R", total.length + " tham chiếu ở tầng 0 đều có file");
    if (badImports.length) add("CẢNH BÁO", "R", badImports.length + " \"@\" không trỏ tới file có thật (nhập gãy, hoặc không phải đường dẫn)", ["Sửa đường dẫn, hoặc bọc trong `backtick` nếu chỉ là tên gói / tên người."], badImports);
  }

  // ---- H: handoff
  const hFile = path.resolve(root, o.handoff);
  if (!fs.existsSync(hFile) || !fs.statSync(hFile).isFile()) {
    if (explicit.has("handoff")) throw new UsageError("Không đọc được handoff " + o.handoff);
    add("CẢNH BÁO", "H", "không có " + o.handoff + " — bỏ qua phép H", ["Repo đặt tên khác ⇒ truyền --handoff <đường dẫn>."]);
  } else {
    const h = readFile(hFile);
    const starts = handoffBlocks(h.text);
    const over = [];
    if (starts.length > o.handoffBlocks) over.push(starts.length + " khối > " + o.handoffBlocks);
    if (h.bytes > o.handoffBytes) over.push("byte " + h.bytes + " > " + o.handoffBytes);
    const sum = o.handoff + ": " + starts.length + " khối, " + fmtB(h.bytes) + " (trần " + o.handoffBlocks + " khối, " + o.handoffBytes + " B)";
    if (over.length) add("LỖI", "H", "handoff vượt trần: " + over.join("; ") + " — " + sum, ["Cắt NGUYÊN VĂN các khối cũ nhất sang cuối docs/archive/HANDOFF-YYYY.md, không tóm tắt; việc còn mở phải đã nằm ở sổ việc mở (context-budget.md mục 2, luật 2)."], starts.slice(o.handoffBlocks).map((n) => o.handoff + ":" + n + "  khối thứ " + (starts.indexOf(n) + 1)));
    else add("OK", "H", sum);
  }

  // ---- I: chỉ mục <-> chi tiết
  const dFile = o.detailFile ? path.resolve(root, o.detailFile) : null;
  const iFile = path.resolve(root, o.indexFile || (present[0] ? present[0] : "AGENTS.md"));
  if (!dFile || !fs.existsSync(dFile)) {
    if (explicit.has("detailFile")) throw new UsageError("Không đọc được file chi tiết " + o.detailFile);
    add("BỎ QUA", "I", "chưa có --detail-file (repo chưa tách chi tiết bẫy) — phép I không chạy");
  } else if (!fs.existsSync(iFile)) {
    throw new UsageError("Không đọc được file chỉ mục " + rel(iFile));
  } else {
    const idx = new Map(), det = new Map();
    const lineRe = new RegExp("^\\s*(?:[-*+]\\s+|\\|\\s*)?(?:\\*\\*)?" + idRe.source + "(?:\\*\\*)?(?=[\\s·:.|)—–-]|$)");
    const headRe = new RegExp("^#{1,6}\\s+(?:\\*\\*)?" + idRe.source + "(?![A-Za-z0-9])");
    blankFences(readFile(iFile).text).forEach((l, i) => { const m = lineRe.exec(l); if (m) (idx.get(m[1]) || idx.set(m[1], []).get(m[1])).push(i + 1); });
    readFile(dFile).text.split(/\r?\n/).forEach((l, i) => { const m = headRe.exec(l); if (m) (det.get(m[1]) || det.set(m[1], []).get(m[1])).push(i + 1); });
    const probs = [];
    for (const [id, ls] of idx) {
      if (ls.length > 1) probs.push(id + ": lặp " + ls.length + " dòng chỉ mục (" + rel(iFile) + ":" + ls.join(",") + ")");
      if (!det.has(id) && !o.allowIndexOnly) probs.push(id + ": có ở chỉ mục (" + rel(iFile) + ":" + ls[0] + ") nhưng không có tiêu đề ở " + rel(dFile));
    }
    for (const [id, ls] of det) {
      if (ls.length > 1) probs.push(id + ": lặp " + ls.length + " tiêu đề chi tiết (" + rel(dFile) + ":" + ls.join(",") + ")");
      if (!idx.has(id)) probs.push(id + ": có chi tiết (" + rel(dFile) + ":" + ls[0] + ") nhưng không có dòng chỉ mục ở " + rel(iFile));
    }
    const sum = idx.size + " mã ở chỉ mục (" + rel(iFile) + ") ↔ " + det.size + " mục chi tiết (" + rel(dFile) + ")";
    if (!idx.size && !det.size) add("CẢNH BÁO", "I", "không thấy mã nào khớp --id-re /" + o.idRe + "/ ở cả hai file — kiểm lại --id-re / --index-file");
    else if (probs.length) add("LỖI", "I", probs.length + " chỗ lệch — " + sum, ["Thêm dòng chỉ mục từ chính nội dung chi tiết (đừng bịa), hoặc thêm / xoá tiêu đề cho khớp; mã không được lặp."], probs);
    else add("OK", "I", sum + " — khớp hai chiều");
  }

  const errors = results.filter((r) => r.level === "LỖI");
  const warnings = results.filter((r) => r.level === "CẢNH BÁO");
  return { results, errors, warnings, report: render(results, errors, warnings) };
}

function render(results, errors, warnings) {
  const out = [];
  for (const r of results) {
    out.push(r.level + " " + r.code + " " + r.msg);
    r.details.slice(0, 20).forEach((d) => out.push("    " + d));
    if (r.details.length > 20) out.push("    … và " + (r.details.length - 20) + " dòng nữa");
    if (r.level === "LỖI" || r.level === "CẢNH BÁO") r.hints.forEach((h) => out.push("  -> " + h));
  }
  out.push("Kết quả: " + errors.length + " LỖI, " + warnings.length + " CẢNH BÁO → " + (errors.length ? "KHÔNG ĐẠT" : "ĐẠT"));
  return out.join("\n");
}

function parseArgs(argv) {
  const o = { explicit: [] };
  const num = (name, v) => { const n = Number(v); if (!Number.isInteger(n) || n < 1) throw new UsageError(name + " cần một số nguyên ≥ 1"); return n; };
  const args = argv.slice(2);
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    const val = () => { if (i + 1 >= args.length) throw new UsageError(a + " cần một giá trị"); return args[++i]; };
    const set = (k, v) => { o[k] = v; o.explicit.push(k); };
    if (a === "--strict") o.strict = true;
    else if (a === "--allow-index-only") o.allowIndexOnly = true;
    else if (a === "--root") set("root", val());
    else if (a === "--tier0") set("tier0", val().split(",").map((s) => s.trim()).filter(Boolean));
    else if (a === "--max-lines") set("maxLines", num(a, val()));
    else if (a === "--max-bytes") set("maxBytes", num(a, val()));
    else if (a === "--handoff") set("handoff", val());
    else if (a === "--handoff-blocks") set("handoffBlocks", num(a, val()));
    else if (a === "--handoff-bytes") set("handoffBytes", num(a, val()));
    else if (a === "--index-file") set("indexFile", val());
    else if (a === "--detail-file") set("detailFile", val());
    else if (a === "--id-re") set("idRe", val());
    else throw new UsageError("Tham số lạ: " + a);
  }
  if (o.tier0 && !o.tier0.length) throw new UsageError("--tier0 rỗng");
  return o;
}

function main(argv) {
  try {
    const o = parseArgs(argv);
    const res = check(o);
    process.stdout.write(res.report + "\n");
    process.exitCode = res.errors.length || (o.strict && res.warnings.length) ? 1 : 0;
  } catch (e) {
    if (!(e instanceof UsageError)) throw e;
    process.stderr.write(e.message + "\nCách dùng: node context-check.js [--root .] [--tier0 a,b] [--max-lines N] [--max-bytes N] [--handoff f] [--handoff-blocks N] [--handoff-bytes N] [--index-file f] [--detail-file f] [--id-re re] [--allow-index-only] [--strict]\n");
    process.exitCode = 2;
  }
}

if (require.main === module) main(process.argv);
module.exports = { check, handoffBlocks, importsOf, refsOf, refCandidate, UsageError };
