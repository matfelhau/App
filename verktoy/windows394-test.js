// Én prøve per Windows-jobb på GitHub. Bare egne filer og en kunstig profil.
const a=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {execFileSync}=require('node:child_process'),kopi=require('../program/src/kopi.js');

// GitHubs administrator kan skrive forbi en vanlig mappesperre.
// Slå av særrettigheter bare i denne kortlivede Node-prøven.
function utenSærrettigheter(){
  execFileSync('powershell.exe',['-NoProfile','-NonInteractive','-Command',`
    $ErrorActionPreference='Stop'
    Add-Type -Name Rettigheter -Namespace Prove -MemberDefinition @'
      [System.Runtime.InteropServices.DllImport("advapi32.dll")]
      public static extern bool OpenProcessToken(IntPtr process, uint access, out IntPtr token);
      [System.Runtime.InteropServices.DllImport("advapi32.dll")]
      public static extern bool AdjustTokenPrivileges(IntPtr token, bool disableAll, IntPtr changes,
        uint size, IntPtr previous, IntPtr length);
'@
    $p=Get-Process -Id ${process.pid}
    $t=[IntPtr]::Zero
    if(![Prove.Rettigheter]::OpenProcessToken($p.Handle,32,[ref]$t)){throw 'Mangler tilgang til egen prøve'}
    if(![Prove.Rettigheter]::AdjustTokenPrivileges($t,$true,0,0,0,0)){throw 'Kunne ikke slå av særrettigheter'}
  `]);
}

async function prøv(sak){
  a.equal(process.platform,'win32');
  a.equal(process.env.GITHUB_ACTIONS,'true','Kjøres bare på GitHub');
  a.ok(['navn','sky','lang','disk','nektet'].includes(sak));
  const rot=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'win394-'));
  try{
    const HOME=path.join(rot,'Users',sak==='navn'?'Åse Ødegård æøå':'Test');
    const DIR=path.join(HOME,'AppData','Local','MAYA'),DATA=path.join(DIR,'app');
    const env=sak==='sky'?{OneDriveConsumer:path.join(HOME,'OneDrive')}:{};
    const dokumenter=path.join(env.OneDriveConsumer||HOME,'Dokumenter');
    let mål=path.join(dokumenter,'Kopier'),fil;
    if(sak==='lang')while(mål.length<=270)mål=path.join(mål,'lang undermappe');
    fs.mkdirSync(DATA,{recursive:true});
    const kilde=path.join(DATA,'data.json'),data={days:{},tekst:'blåbær og øyer'};
    fs.writeFileSync(kilde,JSON.stringify(data));
    const {LES,SKRIV}=kopi({fs,path,crypto:require('node:crypto'),DIR,DATA,HOME,env,
      win32:true,dev:false,state:{inst:'123456'},saveState(){},disker:()=>[],
      velgMappe:async()=>mål,velgFil:async()=>fil});
    const lag=SKRIV['diskkopi:'];
    if(sak==='disk'){
      const disk=[...'ZYXWVUTSRQPONMLKJIHG'].map(x=>x+':').find(x=>!fs.existsSync(x+'\\'));
      a.ok(disk,'Trenger en ledig diskbokstav');
      a.throws(()=>fs.statSync(disk+'\\'),{code:'ENOENT'});
      await a.rejects(lag(disk),/ENOENT: disk/);
      a.equal(fs.existsSync(dokumenter),false);
    }else{
      fs.mkdirSync(mål,{recursive:true});
      a.deepEqual(JSON.parse(await LES['kopimappe:']()),{sti:mål,sky:sak==='sky'?'OneDrive':''});
      if(sak==='nektet'){
        utenSærrettigheter();
        const tilgang=(...args)=>execFileSync('icacls.exe',[mål,...args]);
        const nektet=e=>['EPERM','EACCES'].includes(e.code);
        tilgang('/deny','*S-1-1-0:(WD,AD)');
        try{
          a.deepEqual(fs.readdirSync(mål),[]);
          a.throws(()=>fs.writeFileSync(path.join(mål,'kontroll'),'x'),nektet);
          await a.rejects(lag(mål),nektet);
          a.deepEqual(fs.readdirSync(mål),[]);
        }finally{tilgang('/remove:d','*S-1-1-0')}
      }else{
        a.equal(await lag(mål),true);
        const filer=fs.readdirSync(mål);
        a.equal(filer.length,1);
        a.match(filer[0],/^MAYA \d{4}-\d\d-\d\d 123456\.json$/);
        fil=path.join(mål,filer[0]);
        if(sak==='lang')a.ok(fil.length>260);
        if(sak==='sky')a.equal(fs.existsSync(path.join(HOME,'Dokumenter')),false);
        a.deepEqual(JSON.parse(await LES['kopifil:']('')).d,data);
      }
    }
    a.equal(fs.readFileSync(kilde,'utf8'),JSON.stringify(data));
    console.log('OK',sak);
  }finally{fs.rmSync(rot,{recursive:true,force:true,maxRetries:3})}
}
module.exports={prøv};
if(require.main===module)prøv(process.argv[2]).catch(e=>{console.error(e);process.exitCode=1});
