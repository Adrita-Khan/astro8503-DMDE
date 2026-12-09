// Replaces dist/index.html with a password screen that carries the page in encrypted form.
// Usage: SITE_PASSWORD='...' npm run protect   (run after npm run build)
const fs = require('fs'), path = require('path'), crypto = require('crypto');

const file = path.join(__dirname, '..', 'dist', 'index.html');
const password = process.env.SITE_PASSWORD || '';
const ITERATIONS = 600000;

if (!password) {
  console.log('SITE_PASSWORD is not set: dist/index.html is left unencrypted.');
  process.exit(0);
}
if (password.length < 10) {
  console.error('SITE_PASSWORD must have at least 10 characters.');
  process.exit(1);
}
const page = fs.readFileSync(file, 'utf8');
if (page.includes('id="locked-data"')) {
  console.error('dist/index.html is already protected. Run npm run build first.');
  process.exit(1);
}
const salt = crypto.randomBytes(16), iv = crypto.randomBytes(12);
const key = crypto.pbkdf2Sync(password, salt, ITERATIONS, 32, 'sha256');
const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
const data = Buffer.concat([cipher.update(page, 'utf8'), cipher.final(), cipher.getAuthTag()]);
const payload = JSON.stringify({ n: ITERATIONS, s: salt.toString('base64'), i: iv.toString('base64'), d: data.toString('base64') });

const lock = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>Password required</title>
<style>
:root{color-scheme:light dark}
body{margin:0;min-height:100vh;display:grid;place-items:center;font:16px system-ui,sans-serif;background:Canvas;color:CanvasText}
form{width:min(320px,86vw);display:grid;gap:12px}
h1{font-size:20px;margin:0}
input,button{font:inherit;padding:10px 12px;border-radius:8px;border:1px solid GrayText;background:Canvas;color:CanvasText}
button{cursor:pointer}
p{margin:0;min-height:1.4em;font-size:14px}
</style>
</head>
<body>
<form id="gate">
<h1>Password required</h1>
<label for="pw">This page is for private study.</label>
<input id="pw" type="password" autocomplete="current-password" required autofocus>
<button type="submit">Open</button>
<p id="msg" role="status"></p>
</form>
<noscript><p>JavaScript is needed to open this page.</p></noscript>
<script type="application/json" id="locked-data">${payload}</script>
<script>
(() => {
  const box = JSON.parse(document.getElementById('locked-data').textContent);
  const msg = document.getElementById('msg'), input = document.getElementById('pw');
  const bytes = b => Uint8Array.from(atob(b), c => c.charCodeAt(0));
  async function open(password) {
    const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveKey']);
    const key = await crypto.subtle.deriveKey({ name: 'PBKDF2', salt: bytes(box.s), iterations: box.n, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
    const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: bytes(box.i) }, key, bytes(box.d));
    // remembered for this tab only, so that a reload does not ask again
    try { sessionStorage.setItem('dmde-key', password); } catch (e) { /* storage unavailable */ }
    document.open();
    document.write(new TextDecoder().decode(plain));
    document.close();
  }
  document.getElementById('gate').addEventListener('submit', ev => {
    ev.preventDefault();
    msg.textContent = 'Checking…';
    if (!window.crypto || !crypto.subtle) { msg.textContent = 'A secure (https) address is needed.'; return; }
    open(input.value).catch(() => { msg.textContent = 'Wrong password.'; input.select(); });
  });
  let saved = null;
  try { saved = sessionStorage.getItem('dmde-key'); } catch (e) { /* storage unavailable */ }
  if (saved && window.crypto && crypto.subtle) open(saved).catch(() => { msg.textContent = ''; });
})();
</script>
</body>
</html>
`;
fs.writeFileSync(file, lock);
console.log(`dist/index.html is now password protected (${(lock.length / 1e6).toFixed(2)} MB).`);
