import { createServer } from 'node:http';
import { readFileSync, existsSync, statSync } from 'node:fs';
import { join, extname, normalize } from 'node:path';
const T = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.txt': 'text/plain; charset=utf-8', '.xml': 'application/xml' };
export function serve(port, root = 'docs') {
  return new Promise((res) => {
    const s = createServer((req, rsp) => {
      let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
      let f = normalize(join(root, p));
      if (!f.startsWith(root)) { rsp.writeHead(403).end(); return; }
      if (existsSync(f) && statSync(f).isDirectory()) f = join(f, 'index.html');
      if (!existsSync(f)) { rsp.writeHead(404, { 'content-type': T['.html'] }).end(readFileSync(join(root, '404.html'))); return; }
      rsp.writeHead(200, { 'content-type': T[extname(f)] || 'application/octet-stream' }).end(readFileSync(f));
    }).listen(port, () => res(s));
  });
}
