// Server tĩnh siêu nhỏ (không cần thư viện) để chạy trang trên Render / hosting Node.
// Chạy local: node server.js  rồi mở http://localhost:3000
const http = require("http");
const fs = require("fs");
const path = require("path");

const ROOT = __dirname;
const PORT = process.env.PORT || 3000;

const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".gif": "image/gif",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
};

function send(res, status, text) {
  res.writeHead(status, { "Content-Type": "text/plain; charset=utf-8" });
  res.end(text);
}

http
  .createServer((req, res) => {
    if (req.method !== "GET" && req.method !== "HEAD") return send(res, 405, "Method Not Allowed");

    let urlPath;
    try {
      urlPath = decodeURIComponent(new URL(req.url, "http://localhost").pathname);
    } catch {
      return send(res, 400, "Bad Request");
    }
    if (urlPath.endsWith("/")) urlPath += "index.html";

    const file = path.join(ROOT, path.normalize(urlPath));
    const rel = path.relative(ROOT, file);
    // chặn đi ra ngoài thư mục và chặn file ẩn (.git, .env...)
    if (rel.startsWith("..") || path.isAbsolute(rel) || rel.split(path.sep).some((p) => p.startsWith("."))) {
      return send(res, 403, "Forbidden");
    }

    fs.stat(file, (err, stat) => {
      if (err || !stat.isFile()) return send(res, 404, "Không tìm thấy");
      const ext = path.extname(file).toLowerCase();
      res.writeHead(200, {
        "Content-Type": TYPES[ext] || "application/octet-stream",
        "Content-Length": stat.size,
        "Cache-Control": ext === ".html" ? "no-cache" : "public, max-age=3600",
      });
      if (req.method === "HEAD") return res.end();
      fs.createReadStream(file).pipe(res);
    });
  })
  .listen(PORT, () => console.log(`Hôm nay ăn gì? đang chạy tại http://localhost:${PORT}`));
