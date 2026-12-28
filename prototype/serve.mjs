// Serves ONLY this prototype folder on the home Wi-Fi so tablets can open it. No dependencies.
// Run: node prototype/serve.mjs   Stop: Ctrl+C
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { networkInterfaces } from 'node:os';
import { extname, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('.', import.meta.url));
const port = Number(process.env.PORT || 4321);
const types = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.png': 'image/png' };

createServer(async (req, res) => {
  try {
    const path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    const file = normalize(join(root, path === '/' ? 'index.html' : path));
    if (!file.startsWith(root.endsWith(sep) ? root : root + sep) || !types[extname(file)]) throw new Error('not allowed');
    const body = await readFile(file);
    res.writeHead(200, { 'content-type': types[extname(file)] === 'image/png' ? 'image/png' : `${types[extname(file)]}; charset=utf-8`, 'cache-control': 'no-store' }).end(body);
  } catch { res.writeHead(404).end('Not found'); }
}).listen(port, () => {
  console.log(`Trên máy này:        http://localhost:${port}`);
  for (const list of Object.values(networkInterfaces())) for (const n of list) if (n.family === 'IPv4' && !n.internal) console.log(`Trên máy tính bảng:  http://${n.address}:${port}`);
});
