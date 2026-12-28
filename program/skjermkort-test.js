// Strømtelleren på skjermkortet, på ekte Windows uten skjermkort: en liksom-nvml.dll som skriver ned hver gang den blir spurt. Et liksom-spill åpnes og lukkes. Kjør etter pakk.js, som administrator: node skjermkort-test.js
const fs = require('fs'), path = require('path'), os = require('os'), { spawn, execFileSync } = require('child_process');
let feil = 0; const ok = (n, c, x) => { if (!c) feil++; console.log((c ? 'ok   ' : 'FEIL ') + n, c ? '' : JSON.stringify(x)?.slice(0, 1500)); }, vent = ms => new Promise(r => setTimeout(r, ms));
const M = fs.mkdtempSync(path.join(os.tmpdir(), 'gpu-')), LOGG = path.join(M, 'spurt.txt'), S32 = path.join(process.env.windir, 'System32'), DLL = path.join(S32, 'nvml.dll'), GPU = path.join(M, 'gpu.txt');
if (fs.existsSync(DLL)) { console.log('nvml.dll finnes her fra før, så prøven kjøres ikke'); process.exit(0); }
fs.writeFileSync(path.join(M, 'n.c'), `#include <stdio.h>
#include <string.h>
#include <windows.h>
#define E __declspec(dllexport)
static void skriv(const char*t){FILE*f=fopen(getenv("LIKSOM_NVML"),"a");FILETIME q;GetSystemTimeAsFileTime(&q);unsigned long long v=((unsigned long long)q.dwHighDateTime<<32|q.dwLowDateTime)/10000ULL-11644473600000ULL;if(f){fprintf(f,"%s %llu\\n",t,v);fclose(f);}}
E int nvmlInit_v2(void){skriv("init");return 0;} E int nvmlShutdown(void){skriv("slutt");return 0;}
E int nvmlDeviceGetCount_v2(unsigned*n){*n=1;return 0;} E int nvmlDeviceGetHandleByIndex_v2(unsigned i,void**d){*d=(void*)7;return i;}
E int nvmlDeviceGetTotalEnergyConsumption(void*d,unsigned long long*e){skriv("les");*e=123456789012ULL+GetTickCount64();return d!=(void*)7;}
E int nvmlDeviceGetEnforcedPowerLimit(void*d,unsigned*w){*w=575000;return 0;} E int nvmlSystemGetDriverVersion(char*s,unsigned n){strcpy(s,"999.99");return 0;}
`);
const PS = JSON.parse(fs.readFileSync(__dirname + '/src/bundle.json', 'utf8')).files['maling.txt'], L = [];
const start = () => { const c = spawn('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', PS], { windowsHide: true, env: { ...process.env, ALTMULIG_MUS: path.join(M, 'mus.txt'), LIKSOM_NVML: LOGG } }); let o = ''; c.stderr.on('data', d => console.error(String(d))); c.stdout.on('data', d => { o += d; const D = o.split(/\r?\n/); o = D.pop(); for (const l of D) try { L.push({ t: Date.now(), ...JSON.parse(Buffer.from(l, 'base64').toString()) }); } catch { } }); return c; };
const spurt = () => { try { return fs.readFileSync(LOGG, 'utf8').trim().split('\n').filter(l => l.startsWith('les')).map(l => +l.split(' ')[1]); } catch { return []; } }, til = async (f, ms) => { for (const s = Date.now(); Date.now() - s < ms;) { if (f()) return true; await vent(500); } return false; };
// Målingene kommer hvert 15. sekund. Skriptet er ferdig med en runde når det har sendt k=f.
const runder = async n => { const fra = L.length; return til(() => L.slice(fra).filter(m => m.k === 'f').length >= n, 9e4); };
(async () => {
  execFileSync('gcc', ['-shared', '-o', DLL, path.join(M, 'n.c')], { stdio: 'inherit' }); const spill = path.join(M, 'testspill.exe'); fs.copyFileSync(path.join(S32, 'PING.EXE'), spill); let c, s;
  try {
    c = start(); await runder(2); ok('uten listen over spill leses ingenting', !spurt().length, spurt()); fs.writeFileSync(GPU, '|javaw|testspill|');
    ok('telleren leses når ingen spill er åpne', await til(() => L.some(m => m.k === 'w'), 6e4), L.map(m => m.k)); const w = L.find(m => m.k === 'w');
    ok('tallene er hele', w?.e > 123456789012 && w.e < 123456789012 + 1e11 && w.w === 575000 && w.d === '999.99' && w.b > 0, w); const n1 = spurt().length; await runder(2); ok('høyst én gang i minuttet', spurt().length - n1 <= 1, spurt());
    s = spawn(spill, ['-t', '127.0.0.1'], { stdio: 'ignore' }); await vent(1500); const fra = Date.now(); await runder(6); const slutt = Date.now(); ok('ingenting leses i halvannet minutt med spillet åpent', slutt - fra > 6e4 && !spurt().some(t => t >= fra && t <= slutt), [fra, slutt, spurt()]);
    s.kill(); s = null; ok('leses rett etter at spillet er lukket', await til(() => spurt().some(t => t > slutt), 35e3), [slutt, spurt()]); await runder(1); ok('driveren slippes hver gang', (t => t.split('init').length === t.split('slutt').length)(fs.readFileSync(LOGG, 'utf8')));
  } finally { s?.kill(); c?.kill(); await vent(2500); for (let i = 0; i < 5; i++) try { fs.rmSync(DLL, { force: true }); break; } catch { await vent(2e3); } }
  const n = L.length; c = start(); ok('uten kortet går målingen som før', await til(() => L.slice(n).some(m => m.k === 'f'), 6e4) && !L.slice(n).some(m => m.k === 'w' || m.k === 'e'), L.slice(n).map(m => m.k)); c.kill();
  console.log(feil + ' feil'); process.exit(feil ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
