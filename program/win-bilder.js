// Spør den installerte appen om skjermbildene på ekte Windows: node win-bilder.js <programfil>
const{spawn}=require('child_process'),wait=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
  const c=spawn(process.argv[2],['--remote-debugging-port=9333'],{detached:true,stdio:'ignore'});c.unref();let s;
  for(let i=0;i<60&&!s;i++){await wait(1000);try{s=(await(await fetch('http://127.0.0.1:9333/json')).json()).find(x=>x.url.startsWith('app://'))}catch{}}
  if(!s)throw Error('fant ikke siden');const w=new WebSocket(s.webSocketDebuggerUrl);await new Promise((r,j)=>{w.onopen=r;w.onerror=j});await wait(4000);
  const js=`(async()=>{const d=await claude.use('desktop'),L=JSON.parse(await d.fs.readFile('skjermbilder:')),B=u=>new Promise(r=>{const i=new Image;i.onload=()=>r(i.naturalWidth);i.onerror=()=>r(0);i.src=u}),R=[];for(const x of L)R.push({k:x[1],h:x[2],t:x[3],sky:x[4],lite:await B(await d.fs.readFile('litebilde:'+x[0])),stor:await B(await d.fs.readFile('stortbilde:'+x[0]))});return JSON.stringify(R)})()`;
  const svar=await new Promise(r=>{w.onmessage=e=>r(JSON.parse(e.data));w.send(JSON.stringify({id:1,method:'Runtime.evaluate',params:{expression:js,awaitPromise:true,returnByValue:true}}))});
  console.log(svar.result?.result?.value||JSON.stringify(svar));process.exit(0);
})().catch(e=>{console.log('feil: '+e.message);process.exit(1)});
