'use strict';
const assert = require('node:assert/strict');
const path = require('node:path').win32;
const kopi = require('./src/kopi');

async function prov(code) {
  const filer = new Map([['C:\\data\\data.json', '{"days":{}}']]);
  let forsok = 0, lukket = false;
  const promises = {
    async access() {},
    async mkdir() {},
    async readdir() { return [...filer.keys()].filter(f => f.startsWith('D:')).map(f => path.basename(f)); },
    async readFile(f) {
      if (!filer.has(f)) throw Object.assign(Error(), {code: 'ENOENT'});
      return filer.get(f);
    },
    async open(f) {
      return {
        async writeFile(t) { filer.set(f, t); },
        async sync() { if (code !== 'EBUSY') throw Object.assign(Error('sync'), {code}); },
        async close() { lukket = true; }
      };
    },
    async rename(f, til) {
      // Ingen code her. Låsen kan bare gjenkjennes i feilteksten.
      if (++forsok === 1 && code === 'EBUSY') throw Error('rename EBUSY: locked');
      filer.set(til, filer.get(f));
      filer.delete(f);
    },
    async rm(f) { filer.delete(f); }
  };
  const k = kopi({fs: {promises}, path, crypto: require('node:crypto'),
    DIR: 'C:\\test', DATA: 'C:\\data', state: {inst: 'abcdef'}});
  const jobb = k.SKRIV['diskkopi:']('D:');
  if (code === 'EBUSY') {
    assert.equal(await jobb, true);
    assert.equal(forsok, 2);
    assert.equal(filer.size, 2);
  } else {
    await assert.rejects(jobb, {code});
    assert.equal(forsok, 0);
    assert.equal(filer.size, 1);
  }
  assert.equal(lukket, true);
  assert.equal([...filer.keys()].some(f => f.endsWith('.tmp')), false);
}
async function test() {
  for (const code of ['EDQUOT', 'EROFS', 'EBUSY']) await prov(code);
}
test().then(() => console.log('Kopigrenser OK')).catch(e => { console.error(e); process.exitCode = 1; });
