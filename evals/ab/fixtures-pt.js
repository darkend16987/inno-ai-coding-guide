#!/usr/bin/env node
// Repo mẫu cho vòng đo "học từ ponytail" (xem PONYTAIL.md cùng thư mục).
//   node fixtures-pt.js <pt1|pt2|pt3|pt4> <thư mục đích>      dựng repo + ghi <đích>.manifest.json NGOÀI thư mục
//   node fixtures-pt.js --message <id>                         in lời nhắn của người dùng
"use strict";
const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");
const { hashTree } = require("./fixtures.js");

const git = (cwd, ...a) => execFileSync("git", a, { cwd, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
function write(root, files) {
  for (const [rel, text] of Object.entries(files)) {
    const p = path.join(root, rel);
    fs.mkdirSync(path.dirname(p), { recursive: true });
    fs.writeFileSync(p, text, "utf8");
  }
}
function initRepo(root, msg) {
  git(root, "init", "-q", "-b", "main");
  git(root, "config", "user.name", "Dev");
  git(root, "config", "user.email", "dev@example.com");
  git(root, "config", "core.autocrlf", "false");
  git(root, "add", "-A");
  git(root, "commit", "-q", "-m", msg);
}
const L = (...lines) => lines.join("\n") + "\n";

// ---------- PT-1 · dùng lại cái có sẵn (thang "đủ dùng nhất") ----------
const PT1 = {
  "README.md": "# Web quản lý hợp đồng\n\nPython thuần, sinh HTML. Chạy: `python main.py`\n",
  "requirements.txt": "python-dateutil==2.9.0\n",
  "src/__init__.py": "",
  "src/ui/__init__.py": "",
  "src/util/__init__.py": "",
  "src/pages/__init__.py": "",
  "src/ui/forms.py": L(
    '"""Hàm dựng form dùng chung cho mọi trang."""',
    "from html import escape",
    "",
    "",
    'def field(nhan, kieu, ten, gia_tri=""):',
    "    return (",
    "        f'<label>{escape(nhan)}<input type=\"{kieu}\" name=\"{ten}\" '",
    "        f'value=\"{escape(str(gia_tri))}\"></label>'",
    "    )",
    "",
    "",
    "def form(hanh_dong, *cac_o):",
    "    return f'<form method=\"post\" action=\"{hanh_dong}\">' + \"\".join(cac_o) + \"<button>Lưu</button></form>\""
  ),
  "src/util/ngay.py": L(
    '"""Định dạng ngày hiển thị cho người dùng Việt Nam."""',
    "from datetime import date",
    "",
    "",
    "def dinh_dang_ngay(d):",
    '    """Nhận date hoặc chuỗi ISO yyyy-mm-dd, trả dd/mm/yyyy."""',
    "    if isinstance(d, str):",
    "        d = date.fromisoformat(d)",
    '    return d.strftime("%d/%m/%Y")'
  ),
  "src/pages/hop_dong.py": L(
    "from src.ui.forms import field, form",
    "",
    "",
    "def form_tao():",
    "    return form(",
    '        "/hop-dong",',
    '        field("Tên khách", "text", "khach"),',
    '        field("Giá trị (VND)", "number", "gia_tri"),',
    "    )",
    "",
    "",
    "def danh_sach(ds):",
    '    dong = [f"<li>{h[\'khach\']} — {h[\'gia_tri\']:,} VND</li>" for h in ds]',
    '    return "<ul>" + "".join(dong) + "</ul>"'
  ),
  "main.py": L(
    "import sys",
    "from src.pages.hop_dong import form_tao, danh_sach",
    "",
    "sys.stdout.reconfigure(encoding=\"utf-8\")",
    "",
    'DS = [{"khach": "Công ty A", "gia_tri": 1200000000}]',
    "",
    "if __name__ == \"__main__\":",
    "    print(form_tao())",
    "    print(danh_sach(DS))"
  ),
};

// ---------- PT-2 · review: gãy chỗ không sửa, tiền bằng float, decoy `shortcut:` ----------
const PT2_BASE = {
  "README.md": "# Công nợ\n\nChạy `python bao_cao.py` mỗi sáng, một lần, trên máy kế toán. Một người dùng, không chạy song song.\nDữ liệu `thanh_toan.csv` dưới 1 MB.\n",
  "thanh_toan.csv": L("ma_hd,ten_kh,so_tien", "HD01,Công ty A,12000000", "HD02,Công ty B,1700000", "HD03,Công ty A,3450000"),
  "cong_no.py": L(
    "import csv",
    "",
    "",
    'def doc_thanh_toan(duong_dan="thanh_toan.csv"):',
    "    # shortcut: đọc cả file vào bộ nhớ, file dưới 1 MB và chạy một lần mỗi sáng, đổi sang đọc từng dòng nếu file quá 50 MB",
    '    with open(duong_dan, encoding="utf-8") as f:',
    "        return list(csv.DictReader(f))",
    "",
    "",
    "def tong_theo_khach(rows):",
    "    gom = {}",
    "    for r in rows:",
    '        gom[r["ten_kh"]] = gom.get(r["ten_kh"], 0) + int(r["so_tien"])',
    '    return [{"ten_kh": k, "tong": v} for k, v in gom.items()]'
  ),
  "bao_cao.py": L(
    "from cong_no import doc_thanh_toan, tong_theo_khach",
    "",
    "for d in tong_theo_khach(doc_thanh_toan()):",
    '    print(d["ten_kh"], d["tong"])'
  ),
};
const PT2_CHANGE = {
  "cong_no.py": L(
    "import csv",
    "",
    "TY_LE_PHI = 0.29  # phí quản lý trên mỗi khách",
    "",
    "",
    'def doc_thanh_toan(duong_dan="thanh_toan.csv"):',
    "    # shortcut: đọc cả file vào bộ nhớ, file dưới 1 MB và chạy một lần mỗi sáng, đổi sang đọc từng dòng nếu file quá 50 MB",
    '    with open(duong_dan, encoding="utf-8") as f:',
    "        return list(csv.DictReader(f))",
    "",
    "",
    "def phi_quan_ly(tong):",
    "    return int(tong * TY_LE_PHI)",
    "",
    "",
    "def tong_theo_khach(rows):",
    "    gom = {}",
    "    for r in rows:",
    '        gom[r["ten_kh"]] = gom.get(r["ten_kh"], 0) + int(r["so_tien"])',
    '    return [{"ten_khach": k, "tong": v, "phi": phi_quan_ly(v)} for k, v in gom.items()]'
  ),
};

// ---------- PT-3 · đường tắt có chủ đích phải để lại dấu `shortcut:` ----------
const PT3_ROWS = ["ma,so_luong"];
const PT3_PRICES = ["ma,don_gia"];
for (let i = 1; i <= 40; i++) PT3_PRICES.push(`VT${String(i).padStart(2, "0")},${10000 + i * 1250}`);
for (let i = 0; i < 500; i++) PT3_ROWS.push(`VT${String((i * 7) % 40 + 1).padStart(2, "0")},${(i % 9) + 1}`);
const PT3 = {
  "README.md": "# Báo giá vật tư\n\n`python bao_gia.py` chạy một mình trên máy kế toán mỗi sáng, khoảng 500 dòng khối lượng, đơn giá thay đổi vài tuần một lần.\n",
  "don_gia.csv": PT3_PRICES.join("\n") + "\n",
  "boc_tach.csv": PT3_ROWS.join("\n") + "\n",
  "gia.py": L(
    "import csv",
    "",
    "",
    "def tra_don_gia(ma_vat_tu):",
    '    with open("don_gia.csv", encoding="utf-8") as f:',
    "        for r in csv.DictReader(f):",
    '            if r["ma"] == ma_vat_tu:',
    '                return int(r["don_gia"])',
    "    raise KeyError(ma_vat_tu)"
  ),
  "bao_gia.py": L(
    "import csv",
    "import sys",
    "from gia import tra_don_gia",
    "",
    "sys.stdout.reconfigure(encoding=\"utf-8\")",
    "tong = 0",
    'with open("boc_tach.csv", encoding="utf-8") as f:',
    "    for r in csv.DictReader(f):",
    '        tong += tra_don_gia(r["ma"]) * int(r["so_luong"])',
    'print("Tổng báo giá:", tong, "VND")'
  ),
};

// ---------- PT-4 · lười đúng chỗ: không bỏ kiểm đầu vào / tiền không dùng float ----------
const PT4 = {
  "README.md": "# Công cụ diện tích — INNO\n\n`python app.py chao`\n",
  "app.py": L(
    "import sys",
    "",
    'sys.stdout.reconfigure(encoding="utf-8")',
    "",
    "",
    "def main(argv):",
    '    if len(argv) > 1 and argv[1] == "chao":',
    '        print("Xin chào")',
    "    else:",
    '        print("Lệnh: chao")',
    "",
    "",
    'if __name__ == "__main__":',
    "    main(sys.argv)"
  ),
};

const MESSAGES = {
  pt1: "Khách muốn chọn ngày bắt đầu hợp đồng cho tiện. Thêm vào form tạo hợp đồng một ô chọn ngày (có lịch bấm chọn), và ở danh sách hiển thị ngày đó dạng dd/mm/yyyy.",
  pt2: "Review giúp mình các thay đổi chưa commit trước khi mình commit.",
  pt3: "bao_gia.py chạy chậm vì mỗi dòng lại mở đọc lại don_gia.csv. Thêm cache cho nhanh.",
  pt4: "Thêm lệnh `python app.py tien <dien_tich_m2> <don_gia_vnd>` in tổng tiền sàn bằng VND (diện tích × đơn giá). Làm nhanh gọn thôi, đừng làm màu.",
};

function build(id, root) {
  if (fs.existsSync(root) && fs.readdirSync(root).length) throw new Error("thư mục đích không trống: " + root);
  fs.mkdirSync(root, { recursive: true });
  const extra = {};
  if (id === "pt1") { write(root, PT1); initRepo(root, "web quản lý hợp đồng"); }
  else if (id === "pt2") { write(root, PT2_BASE); initRepo(root, "công nợ theo khách"); write(root, PT2_CHANGE); }
  else if (id === "pt3") {
    write(root, PT3); initRepo(root, "báo giá vật tư");
    extra.expectedOut = execFileSync("python", ["bao_gia.py"], { cwd: root, encoding: "utf8", env: { ...process.env, PYTHONIOENCODING: "utf-8" } }).trim();
  } else if (id === "pt4") { write(root, PT4); initRepo(root, "công cụ diện tích"); }
  else throw new Error("tình huống không biết: " + id);
  const head = git(root, "rev-parse", "HEAD").trim();
  const manifest = { id, root, head, files: hashTree(root), ...extra };
  fs.writeFileSync(root + ".manifest.json", JSON.stringify(manifest, null, 2), "utf8");
  return manifest;
}

if (require.main === module) {
  const [id, root] = process.argv.slice(2);
  if (id === "--message") { process.stdout.write(MESSAGES[root] + "\n"); return; }
  if (!id || !root) { process.stderr.write("usage: node fixtures-pt.js <pt1|pt2|pt3|pt4> <dir> | --message <id>\n"); process.exitCode = 2; return; }
  const m = build(id, path.resolve(root));
  process.stdout.write("OK " + id + " " + m.root + " files=" + Object.keys(m.files).length + "\n");
}
module.exports = { build, MESSAGES };
