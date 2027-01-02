// Clips med tusen klipp og en nesten full disk: farten, ryddingen etter plassgrensen, og at ingenting slettes før det er lest. Tomme, oppdiktede filer og ingen ekte video. Kjør: node program/mangeklipp-test.js
const fs = require('fs'), path = require('path'), os = require('os'), crypto = require('crypto');
let feil = 0; const ok = (n, c, x = '') => { if (!c) feil++; console.log((c ? 'ok   ' : 'FEIL ') + n, c ? '' : JSON.stringify(x)?.slice(0, 600)); };
const vent = ms => new Promise(r => setTimeout(r, ms)), GB = 1e9;
(async () => {
  // Hvert spørsmål til disken teller, og tar to millisekunder, som på en treg disk.
  let kall = 0; const treg = f => async (...a) => { kall++; await vent(2); return f(...a); }, P = fs.promises, tregFs = { ...fs, promises: { ...P, access: treg(P.access), stat: treg(P.stat), readdir: treg(P.readdir) } };
  const rigg = (L, x = {}) => {
    const DIR = fs.mkdtempSync(path.join(os.tmpdir(), 'mange-')), VID = path.join(DIR, 'Videos'), U = [], fil = (n, id) => path.join(VID, 'MAYA Clips', n, id + '.mp4');
    const rader = L.map(([id, type, n, s, b, y]) => { const f = fil(n, id); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, ''); return { id, type, n, s, l: 60, b, f, spor: [], m: [], ...y }; });
    fs.mkdirSync(path.join(DIR, 'opptak'), { recursive: true }); fs.writeFileSync(path.join(DIR, 'opptak', 'liste.json'), JSON.stringify(rader));
    const o = require('./src/opptak.js')({ fs: tregFs, path, crypto, DIR, HOME: DIR, videoer: () => VID, venter: () => false, si() {}, taster() {}, pip() {}, papirkurv: async f => { U.push(f); fs.rmSync(f); }, win32: false, ffmpeg: path.join(DIR, 'finnes-ikke'), kodere: ['x'], spawn: () => { throw Error('ingen programmer her'); }, ...x });
    return { o, DIR, U, fil, liste: async () => JSON.parse(await o.LES['opptakliste:']()).l, valg: v => o.SKRIV['opptakvalg:'](JSON.stringify(v)), slutt: () => fs.rmSync(DIR, { recursive: true, force: true }) };
  };
  const T0 = 1.79e12, klipp = Array.from({ length: 1500 }, (_, i) => ['klipp' + String(i).padStart(5, '0'), 'klipp', 'Spill ' + i % 20, T0 + i * 6e4, 5e7]), okter = Array.from({ length: 40 }, (_, i) => ['okter' + String(i).padStart(5, '0'), 'okt', 'Spill ' + i % 20, T0 + i * 36e5, 5 * GB]);
  // Styr rekkefølgen med løfter. Ingen venting på at en bestemt disk skal være treg nok.
  for (const punkt of ['stat', 'kamera', 'hovedfil', 'lesing', 'feil', 'navn']) {
    let slipp, nådd, venter = false, kamera, hovedfil;
    const port = new Promise(r => slipp = r), fremme = new Promise(r => nådd = r);
    const disk = { ...fs, promises: { ...P,
      stat: async f => { if (f === kamera && ['stat', 'navn'].includes(punkt)) { nådd(); await port; } return P.stat(f); },
      rm: async (f, o) => {
        if (f === kamera && punkt === 'kamera' || f === hovedfil && punkt === 'hovedfil') { nådd(); await port; }
        if (f === kamera && punkt === 'lesing') venter = true;
        if (f === kamera && punkt === 'feil') throw Error('EBUSY');
        return P.rm(f, o);
      }
    } };
    const r = rigg([['aaaaaa','okt','A',T0,80*GB],['bbbbbb','okt','A',T0+6e4,80*GB]], { fs: disk, venter: () => venter });
    const x = r.o.liste()[0]; hovedfil = x.f; kamera = x.k = x.f + '.kamera'; fs.writeFileSync(kamera, 'cam');
    const behold = () => r.o.SKRIV['opptakhold:']('aaaaaa|1'), navn = () => r.o.SKRIV['opptaknavn:']('aaaaaa|A');
    const jobb = r.o.rydd();
    try {
      if (!['lesing', 'feil'].includes(punkt)) {
        await Promise.race([fremme, jobb.then(() => { throw Error('kom ikke til ' + punkt); })]);
        if (punkt === 'stat') ok('Keep godtas før kameraet slettes', behold() === true);
        else if (punkt === 'navn') ok('nytt navn før sletting godtas', navn() === true);
        else for (const f of [behold, navn]) {
          let svar; try { svar = f(); } catch (e) { svar = e.message; }
          ok('Keep og navn avvises under sletting av ' + punkt, svar === 'This recording is being deleted.', svar);
        }
      }
    } finally { slipp(); await jobb; }
    const y = r.o.liste().find(x => x.id === 'aaaaaa');
    if (punkt === 'stat') ok('Keep bevarer begge filer', y?.hold === 1 && fs.existsSync(kamera) && fs.existsSync(hovedfil));
    else if (punkt === 'lesing') ok('venter etter kameraet, beholder hovedfilen', y && !y.k && fs.existsSync(hovedfil) && !fs.existsSync(kamera));
    else if (punkt === 'feil') ok('Keep kan brukes igjen etter diskfeil', behold() === true && fs.existsSync(kamera) && fs.existsSync(hovedfil));
    else ok('ingen gammel rad etter ' + punkt, !y && !fs.existsSync(kamera) && !fs.existsSync(hovedfil));
    r.slutt();
  }
  { // 1500 klipp (75 GB) og 40 økter (200 GB), med 200 GB som grense
    const venter = new Set(['okter00000', 'okter00003']), r = rigg([...klipp, ...okter]); r.o.kobl({ venter: x => venter.has(x.id), glem() {}, funn: () => [] }); await r.valg({ paa: false, plass: 200 });
    kall = 0; let t = Date.now(); let L = await r.liste(); const ms = Date.now() - t; ok('listen med 1540 opptak er klar på under halvannet sekund', L.length === 1540 && ms < 1500, [L.length, ms, kall]); ok('og spør disken få ganger', kall < 60, kall); console.log(`     ${ms} ms, ${kall} spørsmål til disken`);
    kall = 0; t = Date.now(); await r.o.rydd(); console.log(`     ryddet på ${Date.now() - t} ms, ${kall} spørsmål til disken`); L = await r.liste(); const O = L.filter(x => x.type === 'okt').map(x => x.id);
    ok('ingen klipp er borte', L.filter(x => x.type === 'klipp').length === 1500); ok('de ventende øktene er der fortsatt', [...venter].every(id => O.includes(id) && fs.existsSync(r.fil('Spill ' + +id.slice(5) % 20, id))), O);
    ok('bare de eldste er slettet, og ingen nyere i stedet for dem som venter', O.length === 27 && O.slice(2).join() === okter.slice(15).map(x => x[0]).join(), O); ok('filene på disken er de samme som i listen', okter.every(([id, , n]) => fs.existsSync(r.fil(n, id)) === O.includes(id)));
    venter.clear(); await r.o.rydd(); L = await r.liste(); ok('lest: da går de også', !L.some(x => x.id === 'okter00000' || x.id === 'okter00003') && L.reduce((a, x) => a + x.b, 0) <= 200 * GB && L.filter(x => x.type === 'okt').length === 25, L.filter(x => x.type === 'okt').length);
    fs.rmSync(r.fil('Spill 7', 'klipp00007')); L = await r.liste(); ok('et klipp slettet i Filutforsker går ut av listen, og bare det', L.length === 1524 && !L.some(x => x.id === 'klipp00007'), L.length);
    kall = 0; await r.o.SKRIV['opptaknavn:']('klipp00100|Nytt navn'); await r.o.SKRIV['opptakslett:'](klipp.slice(200, 260).map(x => x[0]).join()); ok('nytt navn og sletting av seksti klipp spør bare etter de filene', kall < 300 && r.U.length === 60 && (await r.liste()).length === 1464, kall); r.slutt(); }
  { // Startet ikke delen som leser opptakene, er kobl aldri kalt. Da slettes ingenting av seg selv, heller ikke kameraet
    const r = rigg(okter.slice(0, 10).map(x => { const y = [...x]; y[4] = 30 * GB; return y; }), { venter: undefined }); await r.valg({ paa: false, plass: 100 }); await r.o.rydd(); await vent(100); const L = await r.liste();
    ok('uten lesingen slettes ingenting når plassen er full', L.length === 10 && okter.slice(0, 10).every(([id, , n]) => fs.existsSync(r.fil(n, id))), L.map(x => x.id)); r.o.kobl({ venter: () => false, glem() {}, funn: () => [] }); await r.o.rydd(); ok('og når den er i gang, ryddes det som før', (await r.liste()).length === 3, (await r.liste()).length); r.slutt(); }
  { // To ryddinger på én gang, etter et klipp og etter en lesing
    const r = rigg(okter.slice(0, 10).map(x => { const y = [...x]; y[4] = 30 * GB; return y; })); await r.valg({ paa: false, plass: 200 }); await Promise.all([0, 12, 25].map(async ms => { await vent(ms); await r.o.rydd(); })); const O = (await r.liste()).map(x => x.id);
    ok('tre ryddinger samtidig sletter ikke mer enn én', O.join() === okter.slice(4, 10).map(x => x[0]).join(), O); r.slutt(); }
  { // Bare klipp og valgte økter over grensen
    const r = rigg([...klipp.slice(0, 30).map(x => { const y = [...x]; y[4] = 10 * GB; return y; }), ...okter.slice(0, 3).map(x => [...x, { hold: 1 }]), okter[5]]); await r.valg({ paa: false, plass: 100 }); await r.o.rydd(); ok('klipp, økter du beholder og den nyeste økta slettes aldri, selv langt over grensen', (await r.liste()).length === 34); r.slutt(); }
  { // Nesten full disk når et spill starter: det som skulle vært slettet, slettes først
    let plass = 4 * GB, st = {}; const venter = new Set(okter.slice(0, 30).map(x => x[0])), r = rigg(okter.slice(0, 30), { si: t => st = JSON.parse(t), ledig: async () => plass, fs: { ...tregFs, promises: { ...tregFs.promises, rm: async (f, ...a) => { if (/okter\d+\.mp4$/.test(f) && fs.existsSync(f)) plass += 5 * GB; return P.rm(f, ...a); } } }, kodere: ['x'], spawn: (p, a) => { const E = require('events'), c = new E; c.stdin = Object.assign(new E, { write() {} }); c.stdout = Object.assign(new E, { setEncoding() {} }); c.stderr = new E; c.kill = () => c.emit('close', 0); if (!a.includes('-stats_period')) setTimeout(() => c.emit('close', 0), 5); return c; }, hjelper: () => { const E = require('events'), c = new E; c.stdin = Object.assign(new E, { write() {} }); c.stdout = Object.assign(new E, { setEncoding() {} }); c.stderr = new E; c.kill = () => c.emit('close', 0); return c; } });
    r.o.kobl({ venter: x => venter.has(x.id), glem() {}, funn: () => [] }); await r.valg({ paa: true, plass: 100 }); await vent(200); const start = () => r.o.SKRIV['opptakspill:'](JSON.stringify({ n: 'Spill 1', exe: 'spill' }));
    start(); for (let t = 0; t < 1e4 && st.feil !== 'DISK'; t += 50) await vent(50); await vent(200); ok('ulest på full disk: ingenting slettes, og opptaket venter', st.feil === 'DISK' && (await r.liste()).length === 30, st);
    venter.clear(); await r.valg({ paa: true, plass: 100 }); start(); await vent(1500); const n = (await r.liste()).length; ok('lest: det over grensen slettes, og opptaket begynner av seg selv', n === 20 && st.feil !== 'DISK' && (st.venter || !!st.tar), [n, st]); await Promise.race([r.o.slutt(), vent(9e3)]); r.slutt(); }
  console.log(feil + ' feil'); process.exit(feil ? 1 : 0);
})();
