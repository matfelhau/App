// node verktoy/mutasjon394.js kopi|utkast|flytt [før]
// Én liten Node-prøve om gangen, uten app. Bare kopien under os.tmpdir() endres.
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),a=require('node:assert/strict');
const rot=path.resolve(__dirname,'..');
function lag(s,[fra,til]){
  a.notEqual(fra,til);
  a.equal(s.split(fra).length,2,'Ventet ett treff for '+fra);
  const ny=s.replace(fra,()=>til);
  new (require('node:vm').Script)(ny);
  return ny;
}
module.exports={lag};
function kjør(navn,før){
  const kart={kopi:['kopi','kopirunde','kopislett'],utkast:['utkast'],flytt:['mappeflytt']};
  a.ok(Object.hasOwn(kart,navn),'Velg kopi, utkast eller flytt');
  const kilde='program/src/'+kart[navn][0]+'.js',s=fs.readFileSync(path.join(rot,kilde),'utf8').replaceAll('\r\n','\n');
  const prøver=kart[navn].map(n=>'program/'+n+'-test.js');
  if(!før)prøver.push('verktoy/'+navn+'394-test.js');
  const feil=require('./'+navn+'394-feil.js'),mappe=fs.mkdtempSync(path.join(os.tmpdir(),'maya394-'));
  try{
    for(const f of ['program/src','verktoy'])fs.mkdirSync(path.join(mappe,f),{recursive:true});
    for(const f of prøver)fs.copyFileSync(path.join(rot,f),path.join(mappe,f));
    // kopi-test leser også opptaksmodulen uendret.
    if(navn==='kopi')fs.writeFileSync(path.join(mappe,'program/src/opptak.js'),'module.exports=require('+JSON.stringify(path.join(rot,'program/src/opptak.js'))+')');
    function prøv(id,kode){
      fs.writeFileSync(path.join(mappe,kilde),kode);
      const røde=[];
      for(const fil of prøver){
        const r=require('node:child_process').spawnSync(process.execPath,[fil],{cwd:mappe,encoding:'utf8',timeout:30000,
          env:{...process.env,TEMP:mappe,TMP:mappe,TMPDIR:mappe}});
        if(r.error)throw r.error;
        a.notEqual(r.status,null,'Avbrutt '+fil);
        if(r.status!==0){
          if(!id||/MODULE_NOT_FOUND/.test(r.stderr)||r.status!==1)throw Error(fil+' '+(r.stdout+r.stderr).slice(-600));
          røde.push(path.basename(fil,'-test.js'));
        }
      }
      if(id)console.log(id,røde.join(',')||'INGEN');
      return røde.length;
    }
    prøv('',s);
    let ant=0,fanget=0;
    for(const [funksjon,liste] of Object.entries(feil)){
      a.equal(liste.length,5);
      for(const par of liste){ant++;if(prøv(funksjon+'-'+(liste.indexOf(par)+1),lag(s,par)))fanget++}
    }
    console.log(navn,fanget,'av',ant);
    if(ant!==fanget)process.exitCode=1;
  }finally{fs.rmSync(mappe,{recursive:true,force:true,maxRetries:3})}
}
if(require.main===module)kjør(process.argv[2],process.argv[3]==='før');
