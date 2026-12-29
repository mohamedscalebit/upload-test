const http = require('http');
const crypto = require('crypto');

const page = `<!doctype html><html lang="ar" dir="rtl"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>upload-test</title>
<style>body{font:20px sans-serif;max-width:640px;margin:40px auto;padding:0 16px}
button{font-size:20px;padding:12px 20px;margin:6px}pre{direction:ltr;text-align:left;background:#eee;color:#111;padding:16px;white-space:pre-wrap}</style>
<h1>upload-test</h1><p>اختار حجم الملف:</p>
<button data-mb="10">10 MB</button><button data-mb="27">27 MB</button><button data-mb="30">30 MB</button>
<pre id="out">-</pre>
<script>
const out = document.getElementById('out');
const buttons = document.querySelectorAll('button');
buttons.forEach(b => b.onclick = () => {
  const size = b.dataset.mb * 1000 * 1000;
  const x = new XMLHttpRequest();
  const start = Date.now();
  const secs = () => ((Date.now() - start) / 1000).toFixed(1) + ' s';
  const end = text => { out.textContent = text; buttons.forEach(e => e.disabled = false); };
  buttons.forEach(e => e.disabled = true);
  x.upload.onprogress = e => out.textContent = 'Sending ' + Math.round(100 * e.loaded / size) + '%  ' + secs();
  x.onload = () => end('Sent: ' + size + ' bytes\\nCode: ' + x.status + '\\nTime: ' + secs() + '\\nAnswer: ' + x.responseText.slice(0, 300));
  x.onerror = () => end('Sent: ' + size + ' bytes\\nNo answer (connection closed)\\nTime: ' + secs());
  x.open('POST', '/upload');
  x.send(new Blob([new Uint8Array(size)], { type: 'application/octet-stream' }));
});
</script></html>`;

http.createServer((req, res) => {
  if (req.method !== 'POST') {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' });
    return res.end(page);
  }
  let bytes = 0;
  const hash = crypto.createHash('sha256');
  req.on('data', part => { bytes += part.length; hash.update(part); });
  req.on('end', () => {
    res.writeHead(200, { 'Content-Type': 'text/plain' });
    res.end('received ' + bytes + ' bytes, sha256 ' + hash.digest('hex').slice(0, 12) + '\n');
  });
}).listen(process.env.PORT || 3000, () => console.log('upload-test is listening'));
