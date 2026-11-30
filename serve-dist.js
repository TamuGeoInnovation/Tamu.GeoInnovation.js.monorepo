// Serves a built Angular app with an index.html fallback, so deep routes resolve.
const http = require('http');
const fs = require('fs');
const path = require('path');

const root = path.resolve(process.argv[2]);
const types = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.wasm': 'application/wasm',
  '.map': 'application/json'
};

http
  .createServer((req, res) => {
    const requested = path.resolve(root, '.' + decodeURIComponent(req.url.split('?')[0]));

    // Only files inside the build: `root + sep`, so a sibling folder whose name starts with the build's is not. The path
    // is resolved, then checked, then used, which is the order CodeQL recognises (#3776). Anything else gets index.html.
    const file =
      requested.startsWith(root + path.sep) && fs.existsSync(requested) && fs.statSync(requested).isFile()
        ? requested
        : path.join(root, 'index.html');

    res.writeHead(200, { 'Content-Type': types[path.extname(file)] || 'application/octet-stream' });
    fs.createReadStream(file).pipe(res);
  })
  .listen(4300, '0.0.0.0', () => console.log('serving', root, 'on 4300'));
