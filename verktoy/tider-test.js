// node verktoy/tider-test.js
const assert=require('node:assert/strict'),{tider}=require('./tider');
const logg=['a-test.js OK 2.0 s','a-test.js FEIL 1.0 s','a-test.js OK 100.0 s',
  '2027-01-01T00:00:00.1234567Z a-test.js OK 4.0 s','test.js OK 3.0 s','test.js OK 4.0 s',
  '../b-test.js OK 12.0 s','program/x-test.js OK 10.0 s','b-test.js TIDSGRENSE 1000.0 s'];
assert.deepEqual(tider(logg.join('\r\n')),{'side/a-test.js':4,'side/test.js':3.5});
assert.deepEqual(tider(''),{});
console.log('OK – median av grønne prøver');
