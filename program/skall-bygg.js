// Kjøres av makensis. Kontrollen gjelder alle filene, også de som ligger under resources.
const fs=require('node:fs'),path=require('node:path');
const versjon=require('./package-lock.json').packages['node_modules/electron'].version;
if(!/^\d+\.\d+\.\d+$/.test(versjon))throw Error('Ukjent Electron-versjon');
const rot='ut/win-unpacked',filer=fs.readdirSync(rot,{recursive:true}).filter(n=>fs.statSync(path.join(rot,n)).isFile());
if(!filer.includes('Alt mulig.exe'))throw Error('Mangler programfil');
const linjer=filer.map(n=>{
  if(/["$\r\n]/.test(n))throw Error(n);
  return '  !insertmacro Fil "'+n.replaceAll('/','\\')+'" '+fs.statSync(path.join(rot,n)).size;
});
fs.writeFileSync('ut/skall.nsh',['!define MOTOR "'+versjon+'"','!macro Sjekkliste',...linjer,'!macroend',''].join('\n'));
