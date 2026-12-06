import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../dist', import.meta.url));
const port = Number(process.env.PORT ?? 4177);
const types = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.jpg': 'image/jpeg',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
};

createServer(async (request, response) => {
  let path;
  try {
    const { pathname } = new URL(request.url, 'http://127.0.0.1');
    const decoded = decodeURIComponent(pathname);
    path = resolve(root, `.${decoded.endsWith('/') ? `${decoded}index.html` : decoded}`);
    if (!path.startsWith(root + sep) || !(await stat(path)).isFile()) throw new Error();
  } catch {
    response.writeHead(404).end('Soubor nebyl nalezen.');
    return;
  }

  if (!['GET', 'HEAD'].includes(request.method)) {
    response.writeHead(405, { Allow: 'GET, HEAD' }).end();
    return;
  }

  response.writeHead(200, {
    'Content-Type': types[extname(path)] ?? 'application/octet-stream',
    'X-Content-Type-Options': 'nosniff',
  });
  if (request.method === 'HEAD') {
    response.end();
    return;
  }
  createReadStream(path).on('error', () => response.destroy()).pipe(response);
}).listen(port, '127.0.0.1', () => console.log(`MoraWeb běží na http://127.0.0.1:${port}/`));
