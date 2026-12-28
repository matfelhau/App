// Felles for prøvene som starter hele MAYA: nyttaar-test.js og kopihent-test.js.
const fs=require('fs'),path=require('path'),{execFileSync}=require('child_process'),win32=process.platform==='win32';
const J=f=>JSON.parse(fs.readFileSync(f,'utf8'));
// En kopi av src/ med det som ligger i lageret nå, også når utgaven ikke er pakket ennå, og en liten åpning inn i siden så prøven kan se det den husker.
function byggSrc(navn,apning){
  const SRC=path.join(__dirname,navn),A=path.join(__dirname,'..','side'),les=f=>fs.readFileSync(f,'utf8').replace(/\r\n/g,'\n');fs.rmSync(SRC,{recursive:true,force:true});fs.cpSync(path.join(__dirname,'src'),SRC,{recursive:true});
  execFileSync(win32?'python':'python3',[path.join(A,'build.py')],{stdio:'inherit',env:{...process.env,PYTHONUTF8:'1'}});const b=J(path.join(SRC,'bundle.json')),F=b.files;let h=les(path.join(A,'index.html')).replace('../program/src/web/geist.woff2','app://alt/geist.woff2').replace(/<script type="application\/json"[^]*?<\/script>\n?/,'');
  if(!h.includes('let myEndret=0;'))throw Error('fant ikke stedet i siden');F['index.html']=h.replace('let myEndret=0;',()=>`window.__p={store:()=>store,${apning}};let myEndret=0;`);
  const s=les(path.join(A,'maling.js')),i=s.indexOf('const PS='),e=s.indexOf(';\nfunction take',i);F['maling.txt']=eval(s.slice(i+9,e));
  for(const n in F){const f=path.join(__dirname,'src',n);if(!fs.existsSync(f))continue;F[n]=/\.(ico|png|woff2)$/.test(n)?fs.readFileSync(f,'base64'):les(f)}
  fs.writeFileSync(path.join(SRC,'bundle.json'),JSON.stringify(b));console.log('MAYA',b.v,'bygget av det som ligger i lageret');return navn;
}
const ps=(k,o={})=>execFileSync('powershell.exe',['-NoProfile','-NonInteractive','-Command',k],{encoding:'utf8',...o});
// Et tomt vindu med navnet til et program.
const byggExe=(mappe,navn)=>{const f=path.join(mappe,navn+'.exe');ps(`Add-Type -OutputAssembly '${f}' -OutputType WindowsApplication -ReferencedAssemblies System.Windows.Forms -TypeDefinition 'using System.Windows.Forms; public class P { [System.STAThread] public static void Main(){ Form f=new Form(); f.Text="${navn}"; f.TopMost=true; f.Shown+=delegate{ f.Activate(); }; Application.Run(f); } }'`);return f};
module.exports={byggSrc,ps,byggExe,win32,J};
