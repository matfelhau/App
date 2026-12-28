const{contextBridge,ipcRenderer:ipc}=require('electron');
const call=async(n,...a)=>{const r=await ipc.invoke('kall',n,...a);if(r.err)throw new Error(r.err);return r.ok};
let id=0;const kids=new Map;ipc.on('barn',(e,i,k,d)=>(kids.get(i)?.[k]||[]).forEach(f=>f(d)));
const spawn=(c,a)=>{const i=++id,h={};kids.set(i,h);const on=k=>(e,f)=>{(h[k||e]||=[]).push(f)};call('spawn',i,c,a).catch(e=>(h.error||[]).forEach(f=>f(e)));return{stdout:{on:on('data')},stderr:{on:on('feil')},on:on(''),kill:()=>call('kill',i)}};
const info=ipc.sendSync('info');
const desk={own:{version:info.v,news:info.news,packaged:info.packaged,ready:()=>call('ready'),login:v=>call('login',v),check:()=>call('check'),apply:()=>call('apply'),onUpdate:f=>{ipc.on('oppdatering',(e,v)=>f(v))},onQuit:f=>{ipc.on('avslutt',async()=>{try{await f()}finally{ipc.send('avsluttet')}})}},
  os:{platform:async()=>info.platform},permissions:{state:async()=>'granted'},app:{dock:{setIcon:async()=>{}}},
  window:{setOptions:async()=>{},show:()=>call('show')},tray:{set:o=>call('tray',o.toolTip),remove:async()=>{}},notification:{show:o=>call('note',o.body)},shell:{openPath:()=>call('dir')},
  fs:{readFile:p=>call('read',p),writeFile:(p,d)=>call('write',p,d),copyFile:(a,b)=>call('copy',a,b),rename:(a,b)=>call('rename',a,b),mkdir:async()=>{}},childProcess:{spawn}};
contextBridge.exposeInMainWorld('claude',{use:async n=>n==='desktop'?desk:null});
