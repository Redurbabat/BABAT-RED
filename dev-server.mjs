import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import {fileURLToPath} from "node:url";

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const PORT = process.env.PORT || 3000;
const MIME = {
  ".html":"text/html; charset=utf-8",
  ".js":"text/javascript; charset=utf-8",
  ".mjs":"text/javascript; charset=utf-8",
  ".json":"application/json; charset=utf-8",
  ".css":"text/css; charset=utf-8",
  ".png":"image/png", ".jpg":"image/jpeg", ".jpeg":"image/jpeg",
  ".svg":"image/svg+xml", ".ico":"image/x-icon", ".webmanifest":"application/manifest+json"
};

http.createServer((req,res)=>{
  let urlPath = decodeURIComponent(req.url.split("?")[0]);
  if(urlPath === "/") urlPath = "/index.html";
  const filePath = path.join(ROOT, urlPath);
  // prevent path traversal
  if(!filePath.startsWith(ROOT)){ res.writeHead(403); res.end("Forbidden"); return; }
  fs.readFile(filePath,(err,data)=>{
    if(err){
      // SPA fallback to index.html
      fs.readFile(path.join(ROOT,"index.html"),(e2,idx)=>{
        if(e2){ res.writeHead(404); res.end("Not found"); return; }
        res.writeHead(200,{"Content-Type":MIME[".html"]}); res.end(idx);
      });
      return;
    }
    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(200,{"Content-Type":MIME[ext]||"application/octet-stream"});
    res.end(data);
  });
}).listen(PORT,()=>{
  console.log(`BABAT RED dev server: http://localhost:${PORT}`);
});
