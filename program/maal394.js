if(process.env.GITHUB_ACTIONS!=='true'||process.platform!=='win32')throw Error('Bare på Windows hos GitHub');
const fs=require('node:fs'),assert=require('node:assert/strict');
const fil='laas-app-test.js',s=fs.readFileSync(fil,'utf8');
const t=s.replace(",x=start(),s=await prov(async()=>x.SKRIV['lestslett:']",`,x=start(),les=await prov(()=>fs.readFileSync(path.join(m,'opptak2.json'),'utf8')),s=await prov(async()=>x.SKRIV['lestslett:']`)
  .replace("console.log('     svaret var'","console.log('Direkte lesing',del,les);console.log('     svaret var'");
assert.notEqual(s,t);
const r=require('node:child_process').spawnSync(process.execPath,['-e',t,__dirname, __dirname],{stdio:'inherit'});
if(r.error)throw r.error;
process.exitCode=r.status??1;
