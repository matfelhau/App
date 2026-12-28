// Kjører måleskriptet i 45 sekunder, eller så mange du skriver, og skriver ut det appen ville fått.
const f = JSON.parse(require('fs').readFileSync(__dirname + '/src/bundle.json', 'utf8')).files['maling.txt'];
const c = require('child_process').spawn('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', f], { windowsHide: true });
let o = '', e = '';
c.stdout.on('data', d => o += d); c.stderr.on('data', d => e += d);
setTimeout(() => { c.kill(); for (const l of o.split(/\r?\n/).filter(Boolean)) console.log(Buffer.from(l, 'base64').toString()); console.error(e); }, (+process.argv[2] || 45) * 1e3);
