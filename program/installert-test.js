// Listen over installerte programmer fra måleskriptet, på ekte Windows: et program som legges til og fjernes, og apper fra Microsoft Store. Kjør etter pakk.js: node installert-test.js
const { execFileSync } = require('child_process'), N = 'HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\MayaProve', reg = (...a) => execFileSync('reg.exe', a, { stdio: 'ignore' });
let feil = 0; const ok = (n, c, x) => { if (!c) feil++; console.log((c ? 'ok   ' : 'FEIL ') + n, c ? '' : JSON.stringify(x)?.slice(0, 1500)); };
const les = () => execFileSync('node', [__dirname + '/maling.js', '60'], { maxBuffer: 1e8 }).toString().split('\n').filter(Boolean).map(l => { try { return JSON.parse(l); } catch { return {}; } });
reg('add', N, '/v', 'DisplayName', '/d', 'Maya prøveprogram 1.2.3', '/f');
let M; try { M = les(); } finally { reg('delete', N, '/f'); }
const x = M.find(m => m.k === 'x'); ok('listen kom', Array.isArray(x?.i) && x.i.length > 5 && x.i.every(n => typeof n === 'string' && n), x);
ok('et installert program er med', x?.i?.includes('Maya prøveprogram 1.2.3'), x?.i); ok('ingen mapper eller id-er', x?.i?.every(n => !/^[a-z]:\\|!/i.test(n)), x?.i);
console.log('     ' + x?.i?.length + ' programmer'); const y = les().find(m => m.k === 'x'); ok('borte når det er fjernet', y?.i?.length > 5 && !y.i.includes('Maya prøveprogram 1.2.3'), y?.i);
console.log(feil + ' feil'); process.exit(feil ? 1 : 0);
