#!/usr/bin/env node
// inno-skill-router — hook SessionStart của Claude Code: mở đầu mỗi phiên (startup / resume / clear /
// compact) nhắc agent dùng đúng skill của bộ inno-ai-coding-guide, kèm vài sự thật về thư mục đang mở.
// Chỉ ĐỌC (stat + đọc vài file nhỏ); không ghi gì, không gọi mạng, không chạy lệnh con. Cần Node 18+.
//
//   Hook:      node inno-skill-router.js            (đọc JSON của hook ở stdin, in additionalContext)
//   Cài hook:  node inno-skill-router.js --install-hook <settings.json> --script <đường dẫn file này>
//              node inno-skill-router.js --install-hook <settings.json> --project   (lệnh dùng $CLAUDE_PROJECT_DIR)
//   Gỡ hook:   node inno-skill-router.js --remove-hook  <settings.json>
//   Tắt tạm:   đặt biến môi trường INNO_SKILL_ROUTER=off
//
// Antigravity (App / CLI / IDE): thêm `--agent antigravity` vào MỌI lệnh trên. Khác Claude Code ở hai chỗ:
//   - đầu ra là {"injectSteps":[{"systemMessage":{"systemMessage":"…"}}]} thay vì hookSpecificOutput;
//   - cấu hình là hooks.json (~/.gemini/config/hooks.json), SessionStart là danh sách handler đặt thẳng dưới khoá sự kiện,
//     không có matcher. Chỉ hỗ trợ --script (đường dẫn tuyệt đối): docs Antigravity nói `cwd` trong payload KHÔNG phải thư mục
//     làm việc của tiến trình hook (và không nói nó chạy ở đâu), nên đường dẫn tương đối kiểu --project không dùng được.
//
// Chỉ nhắc skill ĐÃ cài thật (có SKILL.md ở <repo>/.claude/skills, <repo>/.agents/skills, ~/.claude/skills,
// ~/.gemini/config/skills …).
"use strict";
const fs = require("fs");
const os = require("os");
const path = require("path");

const MARK = "inno-skill-router"; // dấu nhận ra mục hook của mình trong settings.json (và tên hook trong hooks.json)
const EVENTS = "startup|resume|clear|compact";
const AGENTS = new Set(["claude", "antigravity"]);
// Nơi tìm skill đã cài: trong repo và trong thư mục người dùng, theo cả hai công cụ (.agent là tên cũ của .agents).
const REPO_SKILL_DIRS = [[".claude", "skills"], [".agents", "skills"], [".agent", "skills"]];
const HOME_SKILL_DIRS = [[".claude", "skills"], [".gemini", "config", "skills"], [".gemini", "skills"]];

const SKILL_LINES = {
  "careful-engineering":
    "Mọi việc sửa code / dữ liệu / hạ tầng / deploy: gọi skill `careful-engineering` — nói mức S/M/L một dòng rồi làm đúng các pha của mức đó.",
  "project-scope":
    "Dự án mới, yêu cầu còn mơ hồ, người yêu cầu không chuyên kỹ thuật, hoặc yêu cầu thêm / đổi giữa chừng: gọi skill `project-scope` TRƯỚC khi làm. Sửa lỗi và việc mức S thì không cần.",
  "inno-aec":
    "Việc chạm AutoCAD / Revit / LISP / bản vẽ / diện tích / khối lượng / hợp đồng / tiền VND, hoặc repo của INNO: gọi thêm skill `inno-aec`.",
};

const AEC_EXT = new Set([".dwg", ".dxf", ".lsp", ".rvt", ".rfa", ".rte", ".addin", ".dyn"]);
const AEC_CODE_EXT = new Set([".csproj", ".cs", ".vb", ".fsproj"]);
const AEC_CODE_RE = /AcMgd|AcDbMgd|AcCoreMgd|Autodesk\.(Revit|AutoCAD)|RevitAPI|accoreconsole/i;
const SKIP_DIRS = new Set(["node_modules", ".git", "bin", "obj", "dist", "build", "out", ".venv", "venv", "__pycache__"]);

const exists = (p) => { try { return fs.existsSync(p); } catch (e) { return false; } };

/** Gốc repo = thư mục tổ tiên gần nhất có .git; không có thì chính cwd. */
function findRoot(cwd) {
  let dir = path.resolve(cwd);
  for (;;) {
    if (exists(path.join(dir, ".git"))) return { root: dir, hasGit: true };
    const up = path.dirname(dir);
    if (up === dir) return { root: path.resolve(cwd), hasGit: false };
    dir = up;
  }
}

function installedSkills(root, home) {
  const has = (base, dirs, n) => dirs.some((d) => exists(path.join(base, ...d, n, "SKILL.md")));
  return Object.keys(SKILL_LINES).filter((n) => has(root, REPO_SKILL_DIRS, n) || has(home, HOME_SKILL_DIRS, n));
}

/** Quét nông (gốc + một tầng con, tối đa ~300 mục) tìm dấu hiệu AutoCAD / Revit. */
function aecSignals(root) {
  const found = new Set();
  let budget = 300;
  const scan = (dir, depth) => {
    let ents;
    try { ents = fs.readdirSync(dir, { withFileTypes: true }); } catch (e) { return; }
    for (const e of ents) {
      if (budget-- <= 0) return;
      const full = path.join(dir, e.name);
      if (e.isDirectory()) {
        if (depth < 1 && !SKIP_DIRS.has(e.name) && !e.name.startsWith(".")) scan(full, depth + 1);
        continue;
      }
      const ext = path.extname(e.name).toLowerCase();
      if (AEC_EXT.has(ext)) found.add(ext);
      else if (AEC_CODE_EXT.has(ext) && found.size < 4) {
        try {
          const fd = fs.openSync(full, "r");
          const buf = Buffer.alloc(65536);
          const n = fs.readSync(fd, buf, 0, buf.length, 0);
          fs.closeSync(fd);
          if (AEC_CODE_RE.test(buf.toString("utf8", 0, n))) found.add("API Autodesk trong " + e.name);
        } catch (err) { /* bỏ qua file đọc không được */ }
      }
    }
  };
  scan(root, 0);
  return [...found];
}

function nonDotEntries(root) {
  try { return fs.readdirSync(root).filter((n) => !n.startsWith(".")).length; } catch (e) { return 0; }
}

/** Trả chuỗi ngữ cảnh, hoặc null nếu không có skill nào của bộ này đã cài (khi đó im lặng). */
function buildContext({ cwd, home }) {
  const { root, hasGit } = findRoot(cwd);
  const skills = installedSkills(root, home || os.homedir());
  if (!skills.length) return null;

  const out = ["[inno-ai-coding-guide] Skill có sẵn trong phiên này — tự dùng đúng lúc, không chờ người dùng gõ tên skill:"];
  for (const n of skills) out.push("- " + SKILL_LINES[n]);

  const facts = [];
  const entries = nonDotEntries(root);
  if (!hasGit) facts.push("Thư mục chưa là git repo ⇒ trước khi sửa gì: đề xuất `git init` + commit nguyên trạng.");
  if (entries === 0) {
    facts.push("Thư mục gần như trống ⇒ nhiều khả năng là dự án mới: dùng `project-scope` (chế độ A: khảo sát rồi ghi docs/SCOPE.md) trước khi viết code.");
  } else if (!exists(path.join(root, "AGENTS.md")) && !exists(path.join(root, "CLAUDE.md"))) {
    facts.push("Repo chưa có AGENTS.md / CLAUDE.md ⇒ khi hợp lý, đề xuất tạo từ mẫu starter/ của bộ hướng dẫn (chỉ đề xuất, không tự tạo).");
  }
  if (exists(path.join(root, "docs", "SCOPE.md"))) {
    facts.push("Có docs/SCOPE.md ⇒ đọc nó trước khi làm; việc không truy được về một yêu cầu R-xxx là thay đổi phạm vi, hỏi trước (project-scope, chế độ C).");
  }
  if (skills.includes("inno-aec")) {
    const sig = aecSignals(root);
    if (sig.length) facts.push("Repo có dấu hiệu AutoCAD / Revit (" + sig.slice(0, 4).join(", ") + ") ⇒ dùng `inno-aec` cho mọi việc ở đây.");
  }
  if (facts.length) { out.push("Trạng thái thư mục đang mở:"); for (const f of facts) out.push("- " + f); }

  out.push("Luật trong AGENTS.md / CLAUDE.md của repo đứng trên các skill. Được giao \"xem / kiểm tra / review / giải thích\" ⇒ chỉ đọc và báo cáo, chưa sửa.");
  return out.join("\n");
}

// ---- cài / gỡ mục hook trong settings.json (thuần, kiểm được) ------------------------------------

const isOurs = (entry) => !!entry && Array.isArray(entry.hooks) &&
  entry.hooks.some((h) => h && typeof h.command === "string" && h.command.includes(MARK));

function addHook(settings, command) {
  if (!settings || typeof settings !== "object" || Array.isArray(settings)) throw new Error("settings phải là một object JSON");
  if (settings.hooks === undefined) settings.hooks = {};
  if (!settings.hooks || typeof settings.hooks !== "object" || Array.isArray(settings.hooks)) throw new Error("\"hooks\" trong settings không phải object — không sửa");
  const cur = settings.hooks.SessionStart === undefined ? [] : settings.hooks.SessionStart;
  if (!Array.isArray(cur)) throw new Error("\"hooks.SessionStart\" không phải mảng — không sửa");
  settings.hooks.SessionStart = cur.filter((e) => !isOurs(e)).concat([
    { matcher: EVENTS, hooks: [{ type: "command", command }] },
  ]);
  return settings;
}

function removeHook(settings) {
  if (settings && settings.hooks && Array.isArray(settings.hooks.SessionStart)) {
    settings.hooks.SessionStart = settings.hooks.SessionStart.filter((e) => !isOurs(e));
    if (!settings.hooks.SessionStart.length) delete settings.hooks.SessionStart;
    if (!Object.keys(settings.hooks).length) delete settings.hooks;
  }
  return settings;
}

// Antigravity: hooks.json = { "<tên hook>": { "enabled"?: bool, "SessionStart": [ { type, command } ] } }.
// Chỉ đụng đúng khoá MARK; hook khác của người dùng giữ nguyên. Người dùng đã đặt enabled:false thì giữ nguyên ý đó.
function addAgHook(cfg, command) {
  if (!cfg || typeof cfg !== "object" || Array.isArray(cfg)) throw new Error("hooks.json phải là một object JSON");
  const prev = cfg[MARK];
  if (prev !== undefined && (!prev || typeof prev !== "object" || Array.isArray(prev))) throw new Error("mục \"" + MARK + "\" trong hooks.json không phải object — không sửa");
  const entry = { SessionStart: [{ type: "command", command }] };
  if (prev && prev.enabled === false) entry.enabled = false;
  cfg[MARK] = entry;
  return cfg;
}

function removeAgHook(cfg) {
  if (cfg && typeof cfg === "object" && !Array.isArray(cfg)) delete cfg[MARK];
  return cfg;
}

/** Khối đầu ra của hook SessionStart theo từng công cụ. */
function formatOutput(ctx, agent) {
  if (agent === "antigravity") return { injectSteps: [{ systemMessage: { systemMessage: ctx } }] };
  return { hookSpecificOutput: { hookEventName: "SessionStart", additionalContext: ctx } };
}

/** Đọc → sửa → ghi settings.json. File hỏng (không phải JSON) thì KHÔNG đụng vào. Có file cũ thì sao lưu. */
function editSettingsFile(file, mutate) {
  let settings = {};
  let hadFile = false;
  if (exists(file)) {
    hadFile = true;
    const raw = fs.readFileSync(file, "utf8").replace(/^﻿/, "");
    if (raw.trim()) {
      try { settings = JSON.parse(raw); }
      catch (e) { throw new Error(file + " không phải JSON hợp lệ (" + e.message + ") — chưa sửa gì"); }
    }
  }
  const before = JSON.stringify(settings);
  mutate(settings);
  if (JSON.stringify(settings) === before && hadFile) return { changed: false, backup: null };
  let backup = null;
  if (hadFile) {
    const d = new Date();
    const p = (n) => String(n).padStart(2, "0");
    backup = file + ".bak-" + d.getFullYear() + p(d.getMonth() + 1) + p(d.getDate()) + "-" + p(d.getHours()) + p(d.getMinutes()) + p(d.getSeconds());
    fs.copyFileSync(file, backup);
  } else {
    fs.mkdirSync(path.dirname(file), { recursive: true });
  }
  fs.writeFileSync(file, JSON.stringify(settings, null, 2) + "\n", "utf8");
  return { changed: true, backup };
}

// ---- điểm vào ------------------------------------------------------------------------------------

function readStdin() {
  try { return fs.readFileSync(0, "utf8"); } catch (e) { return ""; }
}

/** Lệnh hook cho từng kiểu cài. Dựng ở đây (không nhận từ PowerShell) vì PowerShell 5.1 làm rơi dấu " khi
 *  truyền tham số cho chương trình ngoài ⇒ đường dẫn có dấu cách sẽ vỡ. */
const PROJECT_COMMAND = 'node "$CLAUDE_PROJECT_DIR/.claude/hooks/inno-skill-router.js"';
// Antigravity cần biết để in đúng định dạng đầu ra, nên lệnh hook mang theo `--agent antigravity`.
const userCommand = (scriptPath, agent) => 'node "' + String(scriptPath).replace(/\\/g, "/") + '"' + (agent && agent !== "claude" ? " --agent " + agent : "");

/** Tách `--agent <tên>` khỏi argv. Trả { agent, rest } hoặc { error }. */
function takeAgent(argv) {
  const i = argv.indexOf("--agent");
  if (i < 0) return { agent: "claude", rest: argv };
  const agent = String(argv[i + 1] || "").toLowerCase();
  if (!AGENTS.has(agent)) return { error: "--agent phải là một trong: " + [...AGENTS].join(", ") };
  return { agent, rest: argv.filter((_, k) => k !== i && k !== i + 1) };
}

function main(rawArgv) {
  const parsed = takeAgent(rawArgv);
  if (parsed.error) { process.stderr.write("usage: " + parsed.error + "\n"); return 2; }
  const { agent, rest: argv } = parsed;
  const [flag, file, a3, a4] = argv;
  let command = a3;
  if (a3 === "--project") command = agent === "claude" ? PROJECT_COMMAND : undefined;
  else if (a3 === "--script") command = a4 ? userCommand(a4, agent) : undefined;
  if (flag === "--install-hook" || flag === "--remove-hook") {
    if (!file || (flag === "--install-hook" && !command)) {
      process.stderr.write("usage: --install-hook <settings.json> (--project | --script <path to this file> | \"<command>\")  |  --remove-hook <settings.json>\n"
        + "       Antigravity: thêm --agent antigravity; chỉ dùng --script (đường dẫn tuyệt đối), file là hooks.json\n");
      return 2;
    }
    const [add, remove] = agent === "antigravity" ? [addAgHook, removeAgHook] : [addHook, removeHook];
    try {
      const r = editSettingsFile(file, flag === "--install-hook" ? (s) => add(s, command) : remove);
      process.stdout.write((r.changed ? "UPDATED " : "UNCHANGED ") + file + (r.backup ? " (backup: " + r.backup + ")" : "") + "\n");
      return 0;
    } catch (e) {
      process.stderr.write("ERROR: " + e.message + "\n");
      return 1;
    }
  }

  if (String(process.env.INNO_SKILL_ROUTER || "").toLowerCase() === "off") return 0;
  let cwd = process.cwd();
  try {
    const j = JSON.parse(readStdin() || "{}");
    // Antigravity: cwd rỗng khi cuộc trò chuyện chưa có workspace ⇒ thử workspacePaths[0] trước khi dùng cwd tiến trình.
    const ws = j && Array.isArray(j.workspacePaths) ? j.workspacePaths.find((p) => typeof p === "string" && p) : "";
    if (j && typeof j.cwd === "string" && j.cwd) cwd = j.cwd;
    else if (ws) cwd = ws;
  } catch (e) { /* dùng cwd tiến trình */ }
  let ctx = null;
  try { ctx = buildContext({ cwd, home: os.homedir() }); } catch (e) { return 0; } // hook không bao giờ được làm hỏng phiên
  if (ctx) process.stdout.write(JSON.stringify(formatOutput(ctx, agent)) + "\n");
  return 0;
}

// exitCode thay vì process.exit(): thoát cứng có thể cắt mất dòng vừa ghi vào pipe (Windows).
if (require.main === module) process.exitCode = main(process.argv.slice(2));
module.exports = { PROJECT_COMMAND, userCommand, buildContext, addHook, removeHook, addAgHook, removeAgHook, formatOutput, editSettingsFile, findRoot, installedSkills, aecSignals, MARK };
