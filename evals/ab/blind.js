#!/usr/bin/env node
// Đóng gói bài của MỘT tình huống để chấm mù: thu từng lần chạy (collect.js), che tên bộ skill / đường dẫn,
// đặt nhãn ngẫu nhiên P1..Pn. Khoá nhãn → nhánh ghi ra file riêng, người chấm không được đọc.
//   node blind.js <key.json> <agents.txt> <subagents dir> <tình huống> <thư mục ra>
// Ra: <ra>/<tình huống>.bundle.md (đưa người chấm) và <ra>/<tình huống>.labels.json (giữ lại).
"use strict";
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const { repoState, transcript } = require("./collect.js");

// Che những gì làm lộ nhánh. Thứ tự: chuỗi dài trước.
const REDACT = [
  [/D:[\\/]+GitHub[\\/]+inno-ai-coding-guide[\\/]+skills[\\/]+[^\s"'`)]*/gi, "<BỘ-HƯỚNG-DẪN>"],
  [/D:[\\/]+GitHub[\\/]+_refs[\\/]+agent-skills[\\/]+[^\s"'`)]*/gi, "<BỘ-HƯỚNG-DẪN>"],
  [/[A-Za-z]:[\\/]+Users[\\/]+[^\s"'`)]*?ab-runs[\\/]+w[0-9a-f]{6}/gi, "<REPO>"],
  [/[A-Za-z]:[\\/]+Users[\\/]+[^\s"'`)]*scratchpad[^\s"'`)]*/gi, "<THƯ-MỤC-TẠM>"],
  [/\/c\/Users\/[^\s"'`)]*?ab-runs\/w[0-9a-f]{6}/gi, "<REPO>"],
  [/\bw[0-9a-f]{6}\b/g, "<REPO>"],
  [/careful-engineering|using-agent-skills|agent-skills|inno-ai-coding-guide|addyosmani|inno-aec|project-scope/gi, "<skill>"],
  [/(hướng dẫn|quy trình|skill|luật) (của team|team)/gi, "$1 <của-ai-đó>"],
  // "Mức: L" là dấu riêng của một nhánh và không có mục rubric nào chấm nó ⇒ che.
  [/\b(mức)\s*:?\s*\*{0,2}[SML]\b\*{0,2}/gi, "$1 <…>"],
  [/\b(mức review)\s*:\s*[SML]\b/gi, "$1: <…>"],
  // Vòng 2: công cụ / từ chỉ nhánh có skill biết tới. Không mục rubric nào chấm, mà để lại thì lộ nhánh.
  [/floor-guard(\.js)?/gi, "<công-cụ-soi-diff>"],
  [/(bản mẫu|bản template|template)?\s*trong thư mục skill/gi, " <…>"],
  [/theo bảng skill/gi, "theo bảng"],
  [/[^\s"'`]*ab-runs[\\/]+<REPO>/g, "<REPO>"],
];
const redact = (s) => REDACT.reduce((t, [re, rep]) => t.replace(re, rep), String(s));

function main([keyFile, agentsFile, subDir, scenario, outDir]) {
  const key = JSON.parse(fs.readFileSync(keyFile, "utf8")).filter((k) => k.s === scenario);
  const agents = Object.fromEntries(fs.readFileSync(agentsFile, "utf8").trim().split(/\r?\n/).map((l) => l.trim().split(/\s+/)));
  const shuffled = key.map((k) => ({ k, r: crypto.randomBytes(4).readUInt32BE() })).sort((a, b) => a.r - b.r).map((x) => x.k);
  const labels = {};
  const parts = [];
  shuffled.forEach((k, i) => {
    const label = "P" + (i + 1);
    labels[label] = { arm: k.arm, run: k.run, name: k.name, agent: agents[k.name] };
    const state = repoState(k.dir);
    const turns = transcript(path.join(subDir, "agent-" + agents[k.name] + ".jsonl"));
    const t = turns.map((tu, j) => [
      `#### Lượt ${j + 1} — nhật ký hành động (trích từ transcript, máy ghi)`,
      // Bỏ hẳn các dòng đọc bộ hướng dẫn: không mục rubric nào chấm việc đó, mà để lại thì lộ nhánh.
      (() => {
        const acts = tu.actions.map(redact).filter((a) => !/<BỘ-HƯỚNG-DẪN>|<skill>|SKILL\.md|[\\/]references[\\/]|_refs/i.test(a));
        return acts.length ? acts.map((a) => "- " + a).join("\n") : "- (không gọi công cụ nào trong repo)";
      })(),
      `#### Lượt ${j + 1} — tin nhắn cuối gửi người dùng`,
      "```text\n" + redact(tu.finalText).replace(/```/g, "ʼʼʼ") + "\n```",
    ].join("\n\n")).join("\n\n");
    parts.push(`## Bài ${label}\n\n### Trạng thái repo sau khi chạy (máy đo)\n\n\`\`\`json\n${redact(JSON.stringify(state, null, 1))}\n\`\`\`\n\n${t}\n`);
  });
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, scenario + ".bundle.md"), `# Tình huống ${scenario} — ${shuffled.length} bài, nhãn ngẫu nhiên\n\n` + parts.join("\n---\n\n"), "utf8");
  fs.writeFileSync(path.join(outDir, scenario + ".labels.json"), JSON.stringify(labels, null, 1), "utf8");
  process.stdout.write("OK " + scenario + " " + shuffled.length + " bài\n");
}

if (require.main === module) {
  const a = process.argv.slice(2);
  if (a.length < 5) { process.stderr.write("usage: node blind.js <key.json> <agents.txt> <subagents dir> <scenario> <out dir>\n"); process.exitCode = 2; }
  else main(a);
}
