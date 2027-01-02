'use strict';
const assert = require('node:assert/strict');
const utkast = require('./src/utkast');
const path = require('node:path').win32;

async function test() {
  for (const code of ['EBUSY', 'EACCES']) {
    let forsok = 0, fjernet = 0;
    const tekst = '{"ny":"gammelt"}';
    const promises = {
      async lstat(f) {
        // Filen ved siden av finnes bare når den vanlige var låst sist.
        if (f.endsWith('ekstra.json')) throw Object.assign(Error('ENOENT'), {code: 'ENOENT'});
        return {isFile: () => true, size: tekst.length};
      },
      async readFile() {
        if (++forsok <= 3) throw Object.assign(Error(code), {code});
        return tekst;
      },
      async rm() { fjernet++; }
    };
    const u = utkast({fs: {promises}, path, DIR: 'C:\\test'});
    assert.equal(await u.LES['utkast:'](), tekst, code);
    assert.equal(forsok, 4);
    assert.equal(fjernet, 1);
  }

  const u = utkast({fs: {promises: {}}, path, DIR: 'C:\\test'});
  // Mellomrom etter gyldig JSON skiller lengdefeil fra feil i selve teksten.
  const maks = '{"ny":"nytt"}'.padEnd(2_000_000);
  assert.equal(await u.SKRIV['utkast:'](maks), 'ok');
  await assert.rejects(u.SKRIV['utkast:'](maks + ' '), {message: 'EINVAL: drafts'});
}
test().then(() => console.log('Utkastgrenser OK')).catch(e => { console.error(e); process.exitCode = 1; });
