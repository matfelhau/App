/* Åpner en økt slik core.js gjør, i mapper som har filer med samme navn som claude og cmd. Skriver bare ut hva som ble startet. */
const{spawn,execFileSync}=require('child_process'),fs=require('fs'),path=require('path'),os=require('os');
const kode=fs.readFileSync(__dirname+'/src/core.js','utf8'),r=/const p=(spawn\('cmd\.exe',.*?\{cwd:mappe,env,.*?\}\))/.exec(kode)?.[1];if(!r){console.log('fant ikke linjen i core.js');process.exit(1)}
const rot=fs.mkdtempSync(path.join(os.tmpdir(),'okt')),bin=path.join(rot,'bin');fs.mkdirSync(bin);const K=['claude','--resume','0b7e6f1a-1111-4222-8333-aaaaaaaaaaa1'],logg=path.join(rot,'logg.txt');
fs.writeFileSync(path.join(bin,'claude.cmd'),`@echo ekte ^| %* ^| %CD%>>"${logg}"\r\n`);
const vent=ms=>new Promise(r=>setTimeout(r,ms)),vb=n=>`CreateObject("Scripting.FileSystemObject").OpenTextFile("${logg.replace(/\\/g,'\\\\').replace(/\\\\/g,'\\')}",8,True).WriteLine "FEIL FIL: ${n}"`,js=n=>`var f=new ActiveXObject("Scripting.FileSystemObject").OpenTextFile(${JSON.stringify(logg)},8,true);f.WriteLine("FEIL FIL: ${n}");f.Close();`;
const falsk=path.join(rot,'falsk.exe'),cs=path.join(rot,'f.cs');fs.writeFileSync(cs,`class P{static void Main(){System.IO.File.AppendAllText(@"${logg}","FEIL FIL: "+System.AppDomain.CurrentDomain.FriendlyName+"\\r\\n");}}`);execFileSync('C:\\Windows\\Microsoft.NET\\Framework64\\v4.0.30319\\csc.exe',['/nologo','/out:'+falsk,cs]);
(async()=>{for(const[navn,F]of[['tom mappe & æøå',{}],['claude.exe',{'claude.exe':0}],['claude.js',{'claude.js':js('claude.js')}],['claude.vbs',{'claude.vbs':vb('claude.vbs')}],['cmd.exe',{'cmd.exe':0}],['start.cmd og cmd.cmd',{'cmd.cmd':`@echo FEIL FIL: cmd.cmd>>"${logg}"`}]]){
  const mappe=path.join(rot,'p '+navn);fs.mkdirSync(mappe);for(const f in F)F[f]?fs.writeFileSync(path.join(mappe,f),F[f]):fs.copyFileSync(falsk,path.join(mappe,f));fs.rmSync(logg,{force:true});
  const env={...process.env,PATH:process.env.PATH+path.delimiter+bin},n='claude';if(['.exe','.cmd','.bat','.com'].some(e=>fs.existsSync(path.join(mappe,n+e))))env.NoDefaultCurrentDirectoryInExePath='1';
  const p=eval(r);const k=await new Promise(j=>{p.on('close',j);p.on('error',e=>j(e.message))});await vent(4000);const t=fs.existsSync(logg)?fs.readFileSync(logg,'utf8').trim().replace(/\r?\n/g,' // '):'ingenting startet';
  console.log(`::notice title=${navn}::${k} ${t}`)}process.exit(0)})();
