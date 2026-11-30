import http from "node:http";
import {watch,createReadStream} from "node:fs";
import {stat,readFile} from "node:fs/promises";
import path from "node:path";
import os from "node:os";
import {fileURLToPath} from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)),"../web");
const args = process.argv.slice(2);
function argument(name,fallback) {
  const index = args.indexOf(name);
  if (index === -1) return fallback;
  if (!args[index + 1]) throw new Error("Missing value for " + name);
  return args[index + 1];
}
const port = Number(argument("--port",process.env.PORT || "5173"));
const host = argument("--host","0.0.0.0");
if (!Number.isInteger(port) || port < 0 || port > 65535) throw new Error("Invalid port");
const clients = new Set();
const mime = {".html":"text/html; charset=utf-8",".js":"text/javascript; charset=utf-8",
  ".css":"text/css; charset=utf-8",".svg":"image/svg+xml",".webp":"image/webp",".png":"image/png"};
const clientCode = `
(() => {
  let pending = false;
  const reload = () => {
    if (document.querySelector("dialog[open]")) {
      pending = true;
      return;
    }
    location.reload();
  };
  document.addEventListener("close",() => { if (pending) reload(); },true);
  const events = new EventSource("/__dev/events");
  events.addEventListener("change",reload);
})();
`;
const server = http.createServer(async (request,response) => {
  let pathname;
  try { pathname = decodeURIComponent(new URL(request.url,"http://localhost").pathname); } catch {
    response.writeHead(400).end();
    return;
  }
  if (pathname === "/__dev/events") {
    response.writeHead(200,{"Content-Type":"text/event-stream","Cache-Control":"no-store",
      "Connection":"keep-alive","X-Accel-Buffering":"no"});
    response.write(": connected\n\n");
    clients.add(response);
    request.on("close",() => clients.delete(response));
    return;
  }
  if (pathname === "/__dev/client.js") {
    response.writeHead(200,{"Content-Type":"text/javascript; charset=utf-8","Cache-Control":"no-store"});
    response.end(clientCode);
    return;
  }
  if (!["GET","HEAD"].includes(request.method)) { response.writeHead(405).end(); return; }
  const filename = path.resolve(root,"." + (pathname === "/" ? "/index.html" : pathname));
  if (!filename.startsWith(root + path.sep)) { response.writeHead(403).end(); return; }
  try {
    const info = await stat(filename);
    if (!info.isFile()) throw new Error("Not a file");
    response.writeHead(200,{"Content-Type":mime[path.extname(filename)] || "application/octet-stream","Cache-Control":"no-store"});
    if (request.method === "HEAD") { response.end(); return; }
    if (filename.endsWith(".html")) {
      const html = await readFile(filename,"utf8");
      response.end(html.replace("</body>",'<script src="/__dev/client.js"></script></body>'));
    } else {
      const stream = createReadStream(filename);
      stream.on("error",() => response.destroy());
      stream.pipe(response);
    }
  } catch { if (!response.headersSent) response.writeHead(404).end("Not found"); }
});
let timer;
const watcher = watch(root,{recursive:true},() => {
  clearTimeout(timer);
  timer = setTimeout(() => clients.forEach(client => client.write("event: change\ndata: reload\n\n")),150);
});
const keepalive = setInterval(() => clients.forEach(client => client.write(": heartbeat\n\n")),15000);
server.listen(port,host,() => {
  const selectedPort = server.address().port;
  console.log("Chagonote development server");
  console.log("PC    http://localhost:" + selectedPort);
  let interfaces = {};
  try { interfaces = os.networkInterfaces(); } catch {
    console.log("Phone http://<PC-LAN-IP>:" + selectedPort);
  }
  for (const group of Object.values(interfaces)) {
    for (const item of group || []) {
      if (item.family === "IPv4" && !item.internal) console.log("Phone http://" + item.address + ":" + selectedPort);
    }
  }
});
server.on("error",error => { console.error(error.message); process.exit(1); });
function stop() {
  clearInterval(keepalive);
  clearTimeout(timer);
  watcher.close();
  clients.forEach(client => client.end());
  server.close(() => process.exit(0));
}
process.on("SIGINT",stop);
process.on("SIGTERM",stop);
