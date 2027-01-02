// node program/kopirunde-test.js. Avbrudd ved lesing, navnebytte og opprydding.
const fs=require('node:fs'),os=require('node:os'),path=require('node:path'),crypto=require('node:crypto'),a=require('node:assert/strict');
const rot=fs.mkdtempSync(path.join(os.tmpdir(),'maya-kopi-')),DATA=path.join(rot,'app'),M=path.join(rot,'kopi');
const state={inst:'123456',kopimapper:[M]},lag=(over={})=>require('./src/kopi.js')({fs:{promises:{...fs.promises,...over}},path,crypto,state,DATA,DIR:rot,HOME:rot}).SKRIV['diskkopi:'](M);
const skriv=m=>fs.writeFileSync(path.join(DATA,'data.json'),JSON.stringify({days:{'2026-12-23':{a:{Test:m}}}}));
(async()=>{
  try{
    fs.mkdirSync(DATA);skriv(25);await lag();
    const fil=path.join(M,fs.readdirSync(M)[0]),før=fs.readFileSync(fil,'utf8');
    skriv(50);
    await a.rejects(lag({async readFile(f,...args){const t=await fs.promises.readFile(f,...args);return f.startsWith(fil)&&f.endsWith('.tmp')?t.slice(0,-5):t}}),/EIO/);
    a.equal(fs.readFileSync(fil,'utf8'),før);
    await a.rejects(lag({async rename(){throw Error('EBUSY')}}),/EBUSY/);
    a.equal(fs.readFileSync(fil,'utf8'),før);
    const annen=path.join(M,'MAYA 2001-01-01 abcdef.json.tmp');
    fs.writeFileSync(annen,'annen');
    for(let i=1;i<=7;i++)fs.writeFileSync(path.join(M,'MAYA 2001-01-0'+i+' 123456.json'),før);
    // Dagens kopi er hel og på plass, så den meldes ikke som mislykket. De gamle står til neste gang.
    a.equal(await lag({async rm(f,...args){if(f.endsWith('.json'))throw Error('EACCES');return fs.promises.rm(f,...args)}}),true);a.equal(fs.readdirSync(M).length,9);
    a.equal(JSON.parse(fs.readFileSync(fil)).days['2026-12-23'].a.Test,50);
    await lag();a.equal(fs.readdirSync(M).length,8);a.equal(fs.readFileSync(annen,'utf8'),'annen');
    console.log('OK: avkortet lesing, opptatt fil, opprydding og nytt forsøk');
  }finally{fs.rmSync(rot,{recursive:true,force:true})}
})();
