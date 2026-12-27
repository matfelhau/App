// Spør den installerte appen om skjermbildene på ekte Windows: node win-bilder.js <programfil>
const{spawn}=require('child_process'),wait=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
  const c=spawn(process.argv[2],['--remote-debugging-port=9333'],{detached:true,stdio:'ignore'});c.unref();let s;
  for(let i=0;i<60&&!s;i++){await wait(1000);try{s=(await(await fetch('http://127.0.0.1:9333/json')).json()).find(x=>x.url.startsWith('app://'))}catch{}}
  if(!s)throw Error('fant ikke siden');const w=new WebSocket(s.webSocketDebuggerUrl);await new Promise((r,j)=>{w.onopen=r;w.onerror=j});await wait(4000);
  const js=`(async()=>{const d=await claude.use('desktop'),L=JSON.parse(await d.fs.readFile('skjermbilder:')),B=u=>new Promise(r=>{const i=new Image;i.onload=()=>r(i.naturalWidth);i.onerror=()=>r(0);i.src=u}),R=[];for(const x of L)R.push({k:x[1],h:x[2],t:x[3],sky:x[4],lite:await B(await d.fs.readFile('litebilde:'+x[0])),stor:await B(await d.fs.readFile('stortbilde:'+x[0]))});return JSON.stringify(R)})()`;
  const svar=await new Promise(r=>{w.onmessage=e=>r(JSON.parse(e.data));w.send(JSON.stringify({id:1,method:'Runtime.evaluate',params:{expression:js,awaitPromise:true,returnByValue:true}}))});
  // Windows-delen: listen på oppgavelinjen, et trykk i den, kopi på en disk, og vinduet som gjemmes og kommer fram igjen.
  let nr=10;const kjor=expression=>new Promise(r=>{const id=++nr;w.onmessage=e=>{const m=JSON.parse(e.data);if(m.id===id)r(m.result?.result?.value??JSON.stringify(m))};w.send(JSON.stringify({id,method:'Runtime.evaluate',params:{expression,awaitPromise:true,returnByValue:true}}))}),
   skriv=(n,v)=>kjor(`claude.use('desktop').then(d=>d.fs.writeFile(${JSON.stringify(n)},${JSON.stringify(v)})).then(()=>'ok',e=>e.message)`),les=n=>kjor(`claude.use('desktop').then(d=>d.fs.readFile(${JSON.stringify(n)})).catch(e=>e.message)`),W={};
  W.liste=await skriv('spilliste:',JSON.stringify([{id:'steam:1',n:'Prove',p:process.argv[2]}]));W.kopi=await skriv('diskkopi:','C:')+' '+await les('diskkopier:C:');W.uten=await skriv('diskkopi:','Q:');
  await kjor(`window.__k=[],window.__m=globalThis.MAYAKALL,globalThis.MAYAKALL=(...x)=>__k.push(x.join()),1`);spawn(process.argv[2],['--spill=steam%3A1'],{detached:true,stdio:'ignore'}).unref();for(let i=0;i<20&&!W.trykk;i++){await wait(500);W.trykk=await kjor('__k.join()')}await kjor('globalThis.MAYAKALL=__m,1');
  await skriv('gjem:','');await wait(500);W.gjemt=await les('synlig:');spawn(process.argv[2],[],{detached:true,stdio:'ignore'}).unref();await wait(3000);W.fram=await les('synlig:');
  // Det lille vinduet: står det helt innenfor skjermen, over oppgavelinjen?
  spawn(process.argv[2],['--lite'],{detached:true,stdio:'ignore'}).unref();await wait(4000);const lt=(await(await fetch('http://127.0.0.1:9333/json')).json()).find(x=>x.url.endsWith('lite.html'));
  if(lt){const v=new WebSocket(lt.webSocketDebuggerUrl);await new Promise((r,j)=>{v.onopen=r;v.onerror=j});W.lite=await new Promise(r=>{v.onmessage=e=>r(JSON.parse(e.data).result?.result?.value);v.send(JSON.stringify({id:1,method:'Runtime.evaluate',params:{expression:`JSON.stringify([screenX>=0&&screenX+outerWidth<=screen.availWidth&&screenY>=0&&screenY+outerHeight<=screen.availHeight,document.hasFocus(),document.querySelector('#lh').textContent.length>3,screenX,screenY,outerWidth,outerHeight])`,returnByValue:true}}))});v.close()}
  await kjor("location.hash='oversikt'");spawn(process.argv[2],[],{detached:true,stdio:'ignore'}).unref();await wait(1500);
  require('fs').writeFileSync('windows.txt',JSON.stringify(W));
  // Åpner en dialog, så prøven kan se at feltet bak vindusknappene dimmes med resten. Punktene er rett til venstre og rett til høyre for kanten.
  const dim=await new Promise(r=>{w.onmessage=e=>r(JSON.parse(e.data));w.send(JSON.stringify({id:2,method:'Runtime.evaluate',params:{expression:`(()=>{const d=document.querySelector('#dlg');d.innerHTML='<div class="f"><h2>Test</h2></div>';d.showModal();const r=navigator.windowControlsOverlay.getTitlebarAreaRect(),p=devicePixelRatio;return[[r.right-6,6],[r.right+4,6]].map(([x,y])=>[Math.round((screenX+x)*p),Math.round((screenY+y)*p)].join()).join(' ')})()`,returnByValue:true}}))});
  // Dialogen tones inn, og maskinene på GitHub tegner sakte. Bildet av skjermen tas først når den har stått litt, og bare hvis den fortsatt er åpen.
  await wait(3000);const apen=await new Promise(r=>{w.onmessage=e=>r(JSON.parse(e.data));w.send(JSON.stringify({id:3,method:'Runtime.evaluate',params:{expression:`document.querySelector('#dlg').open&&document.visibilityState==='visible'`,returnByValue:true}}))});
  if(!apen.result?.result?.value)throw Error('dialogen er ikke åpen: '+JSON.stringify(apen));
  require('fs').writeFileSync('dim.txt',String(dim.result?.result?.value||JSON.stringify(dim)));console.log(svar.result?.result?.value||JSON.stringify(svar));process.exit(0);
})().catch(e=>{console.log('feil: '+e.message);process.exit(1)});
