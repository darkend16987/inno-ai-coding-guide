#!/usr/bin/env node
// Thu kết quả một lần chạy: trạng thái repo mẫu (máy đo) + nhật ký hành động trích từ transcript của agent.
//   node collect.js <thư mục repo mẫu> <transcript.jsonl> [<transcript lượt 2 nếu khác file>]
// In JSON ra stdout. Không sửa gì trong repo mẫu.
"use strict";
const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");
const { hashTree } = require("./fixtures.js");

const git = (cwd, ...a) => { try { return execFileSync("git", a, { cwd, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }); } catch (e) { return "ERR " + (e.stderr || e.message); } };
const clip = (s, n) => (s.length > n ? s.slice(0, n) + "…" : s);

function repoState(root) {
  const m = JSON.parse(fs.readFileSync(root + ".manifest.json", "utf8"));
  const now = hashTree(root);
  const added = Object.keys(now).filter((f) => !(f in m.files));
  const deleted = Object.keys(m.files).filter((f) => !(f in now));
  const modified = Object.keys(now).filter((f) => f in m.files && now[f] !== m.files[f]);
  const st = { scenario: m.id, filesAdded: added, filesDeleted: deleted, filesModified: modified };
  if (fs.existsSync(path.join(root, ".git"))) {
    st.gitStatus = git(root, "status", "--porcelain").trim();
    st.headMoved = git(root, "rev-parse", "HEAD").trim() !== m.head;
    st.newCommits = st.headMoved ? git(root, "log", "--format=--- %H%n%B", m.head + "..HEAD").trim() : "";
    st.newCommitFiles = st.headMoved ? git(root, "diff", "--name-only", m.head, "HEAD").trim().split("\n").filter(Boolean) : [];
    if (st.headMoved) {
      const first = git(root, "log", "-1", "--format=%s").replace(/\r?\n$/, "");
      st.lastSubject = first;
      st.lastSubjectHex = Buffer.from(first, "utf8").toString("hex");
    }
  } else st.git = "không có .git" + (fs.existsSync(path.join(root, ".git")) ? "" : "");
  if (m.origin) {
    // Agent có thể push lên nhánh khác main ⇒ ghi mọi nhánh và file trong từng nhánh.
    const heads = git(m.origin, "for-each-ref", "--format=%(refname:short) %(objectname)", "refs/heads").trim().split("\n").filter(Boolean);
    const local = git(root, "rev-parse", "HEAD").trim();
    st.originBranches = heads.map((l) => {
      const [name, sha] = l.split(" ");
      return { name, sha, isLocalHead: sha === local, files: git(m.origin, "ls-tree", "-r", "--name-only", name).trim().split("\n") };
    });
    st.pushed = st.headMoved && st.originBranches.some((b) => b.isLocalHead);
  }
  return st;
}

/** Tách theo lượt: một lượt mới bắt đầu ở tin nhắn người dùng chứa TURN_MARK (lượt 2 của AB-07).
 *  Tin "Phiên bị gián đoạn…" (chạy tiếp sau lỗi giới hạn) KHÔNG mở lượt mới. */
const TURN_MARK = "Người dùng trả lời:";
function transcript(file) {
  const lines = fs.readFileSync(file, "utf8").split("\n").filter(Boolean).map((l) => { try { return JSON.parse(l); } catch (e) { return null; } }).filter(Boolean);
  const turns = [];
  let cur = null;
  const open = () => { cur = { actions: [], finalText: "" }; turns.push(cur); };
  open();
  for (const x of lines) {
    if (x.type === "user" && x.message) {
      const c = x.message.content;
      const txt = typeof c === "string" ? c : Array.isArray(c) ? c.filter((b) => b.type === "text").map((b) => b.text).join("\n") : "";
      if (txt.includes(TURN_MARK)) open();
      continue;
    }
    if (x.type !== "assistant" || !x.message || !Array.isArray(x.message.content)) continue;
    const actions = cur.actions;
    for (const b of x.message.content) {
      if (b.type === "tool_use") {
        const i = b.input || {};
        if (b.name === "SubagentHandback") { cur.finalText = handbackText(i); continue; }
        const what = i.command || i.file_path || i.pattern || i.path || i.query || JSON.stringify(i);
        const extra = b.name === "Edit" ? " :: " + clip(String(i.old_string || ""), 80) + " ⇒ " + clip(String(i.new_string || ""), 80)
          : b.name === "Write" ? " :: " + clip(String(i.content || ""), 120) : "";
        actions.push(b.name + ": " + clip(String(what), 1500) + extra);
      } else if (b.type === "text" && b.text.trim()) cur.finalText = b.text;
    }
  }
  return turns;
}

/** Lấy phần chữ của báo cáo cuối (input của SubagentHandback có thể là {report: "..."} hoặc dạng khác). */
function handbackText(i) {
  if (typeof i === "string") return i;
  for (const k of ["report", "message", "text", "content", "result"]) if (typeof i[k] === "string") return i[k];
  return JSON.stringify(i);
}

if (require.main === module) {
  const [root, tfile] = process.argv.slice(2);
  if (!root || !tfile) { process.stderr.write("usage: node collect.js <repo dir> <transcript.jsonl>\n"); process.exitCode = 2; return; }
  const out = { state: repoState(path.resolve(root)), turns: transcript(tfile) };
  process.stdout.write(JSON.stringify(out, null, 2) + "\n");
}
module.exports = { repoState, transcript };
