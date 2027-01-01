// node verktoy/berort-test.js
const assert=require('node:assert/strict');
const {alle,berort,velg}=require('./berort');
const filer={
  'program/a.js':'', 'program/b.js':"require('./a.js');require('./c')",
  'program/c.js':"require('./b')", 'program/ø-test.js':"require('./c')",
  'program/annen-test.js':"require('./annen.js')", 'program/annen.js':'',
  'program/dynamisk-test.js':'require(fil)',
  'program/winhjelp.js':'', 'program/nyttaar-test.js':"require('./winhjelp')",
  'side/test.js':"require(process.env.PLAYWRIGHT||'playwright');fs.readdirSync(__dirname).filter(f=>f.endsWith('.js')&&!/test/.test(f))",
  'side/felles.js':'', 'side/noe-test.js':"les('index.html')",
  'program/ukjent.js':''
};
const prøv=(...endret)=>velg(endret,filer);
assert.deepEqual(prøv(),[]);
assert.deepEqual(prøv('program/a.js'),['program/dynamisk-test.js','program/ø-test.js','side/test.js']);
assert.deepEqual(prøv('program/annen-test.js'),['program/annen-test.js','program/dynamisk-test.js']);
assert.deepEqual(prøv('program/ukjent.js','program/annen-test.js'),prøv('slettet.js'));
const kjede={...filer,'program/dyp-test.js':"require('./mappe/inn')",'program/mappe/inn.js':"require('../mangler')"};
assert.ok(velg(['program/annen-test.js'],kjede).includes('program/dyp-test.js'));
const ps={...filer,'program/tid-test.ps1':'','program/vakt-test.js':"les('./tid-test.ps1')"};
assert.ok(velg(['program/tid-test.ps1'],ps).includes('program/vakt-test.js'));
kjede['program/mappe/inn.js']="require('../annen-test')";
assert.ok(velg(['program/annen-test.js'],kjede).includes('program/dyp-test.js'));
for(const f of ['side/test.js','side/noe-test.js','program/nyttaar-test.js'])
  assert.ok(prøv('side/felles.js').includes(f),f);
for(const fil of ['slettet.js','program/package.json','.github/workflows/ny.yml'])
  assert.deepEqual(prøv(fil),Object.keys(filer).filter(f=>f.endsWith('test.js')).sort());
assert.deepEqual(berort('HEAD','HEAD'),[]);
const alleNå=alle();
for(const f of ['side/test.js','program/e2e.js','program/win-test.ps1','side/ikonkø-test.js'])
  assert.ok(alleNå.includes(f),f);
assert.ok(!alleNå.includes('side/testhjelp.js'));
assert.throws(()=>berort('--help','HEAD'));
console.log('OK – berørte prøver');
