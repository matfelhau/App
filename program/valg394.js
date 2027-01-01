// Bare på prøvegrenen. Arbeidsflyten tillater ikke stier som argumenter.
function kommando(del,p,e){
  if(del==='laas')return [process.execPath,'laas-app-test.js',p];
  if(del==='kopisjekk')return [process.execPath,'kopisjekk-app-test.js',p,'steder'];
  if(del==='slettlaas')return [e,'slettlaas-app-test.js',require('node:path').join(p,'src','opptak.js')];
  throw Error('Ukjent del');
}
module.exports={kommando};
if(require.main===module){
  if(process.env.GITHUB_ACTIONS!=='true'||process.platform!=='win32')throw Error('Bare på Windows hos GitHub');
  const [exe,...args]=kommando(process.argv[2],__dirname,require('electron'));
  const r=require('node:child_process').spawnSync(exe,args,{stdio:'inherit'});
  if(r.error)throw r.error;
  process.exitCode=r.status??1;
}
