
const http = require('http');
const fs   = require('fs');
const path = require('path');

const PORT = 8080;
const ROOT = __dirname; 



const MIME_TYPES = {
    '.html': 'text/html',
    '.css':  'text/css',
    '.js':   'application/javascript',
    '.json': 'application/json',
    '.png':  'image/png',
    '.jpg':  'image/jpeg',
    '.svg':  'image/svg+xml',
    '.ico':  'image/x-icon',
};


const server = http.createServer((req, res) => {

    const urlPath = req.url.split('?')[0];

    let filePath;

    if (urlPath === '/') {
        filePath = path.join(ROOT, 'app', 'index.html');
    } else {
        filePath = path.join(ROOT, urlPath);
    }
    if (!filePath.startsWith(ROOT)) {
        res.writeHead(403, { 'Content-Type': 'text/plain' });
        res.end('403 — Forbidden');
        return;
    }

    const ext      = path.extname(filePath);
    const mimeType = MIME_TYPES[ext] || 'text/plain';

    fs.readFile(filePath, (err, data) => {
        if (err) {
            console.error(`404 → ${filePath}`);
            res.writeHead(404, { 'Content-Type': 'text/plain' });
            res.end(`404 — Not found: ${urlPath}`);
            return;
        }

        res.writeHead(200, { 'Content-Type': mimeType });
        res.end(data);
    });
});


server.listen(PORT, () => {
    console.log('  Mini Framework is running at:');
    console.log(`  http://localhost:${PORT}`);

});