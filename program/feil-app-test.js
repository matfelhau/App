const fs=require('fs'),cp=require('child_process'),assert=require('assert/strict');
if(process.env.GITHUB_ACTIONS!=='true')throw Error('Bare på GitHub');
const faults={
nychat:[["!await linje(),await linje()","!!await linje(),await linje()"],["await p.isChecked('#ncpaa')","!await p.isChecked('#ncpaa')"],["!!fil&&","!fil&&"],["!paa().length","paa().length"],["!/hemmelig|Playlists/","/hemmelig|Playlists/"]],
'nychat-grense':[["v==='kvote'","v==='feil'"],["s1==='spill'","s1==='feil'"],["s3==='spill'","s3==='feil'"],["v==='brukt'","v==='feil'"],["S.L.length===1","S.L.length===2"]],
flyttet:[[",ok1,await N()",",!ok1,await N()"],["F.length===1","F.length===2"],["!await p.evaluate(()=>document.getElementById('main')","await p.evaluate(()=>document.getElementById('main')"],["==='b.html,src'","==='a.html,src'"],["'Borte')).length===0","'Borte')).length===1"]],
aisok:[["T.length===2","T.length===3"],["r[0]&&","!r[0]&&"],["/Line 899/","/Line 919/"],["!paa().length","paa().length"],["!/hemmeligord/i.test(ut)","/hemmeligord/i.test(ut)"]],
utkast:[["!fs.existsSync(F)&&","fs.existsSync(F)&&"],["inputValue('#nyf')===T","inputValue('#nyf')==='feil'"],["join()==='utkast.json'","join()==='x.json'"],["inputValue('#npn')==='Kladdenavn'","inputValue('#npn')==='annet'"],["inputValue('#acf')==='Halv","inputValue('#acf')==='hel"]],
idemapper:[["/A quiet idea/:/Ideas for/","/Wrong title/:/Ideas for/"],["!lagret().length","lagret().length"],["q[1]==='feil'","q[1]==='ok'"],["v[0]==='ok'","v[0]==='feil'"],["length===6","length===16"]]
};
for(const name of process.argv.slice(2)){
 const src=fs.readFileSync(name+'-app-test.js','utf8');
 assert.doesNotMatch(src.match(/await p.waitForSelector\('h1'\);await vent\(\d+\)/)?.[0]||'',/await vent/);
 for(const [i,mut] of [null,...faults[name]].entries()){
  const s=mut?src.replace(...mut):src;if(mut)assert.notEqual(s,src);
  let r=cp.spawnSync(process.execPath,['-e',s],{encoding:'utf8',timeout:180000});
  console.log(name,i,r.status,r.stdout.trim().split('\n').at(-1));if(r.status!==+!!mut||!r.stdout.includes(' ok ')||mut&&(!r.stdout.includes('FEIL ')||!r.stdout.trim().endsWith('1 feil'))){console.error(r.stdout.slice(-350),r.stderr.slice(-350));process.exitCode=1;break}
 }
}
