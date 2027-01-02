/* ---------- Skrivebordsappen ---------- */
(async()=>{
  desk=await window.claude?.use?.('desktop')??null;if(!desk)return;
  if(!desk.fs){inst=await desk.install?.state();return status()}
  if(desk.own){own=desk.own;try{const v=localStorage.getItem('altmulig-versjon');localStorage.setItem('altmulig-versjon',own.version);if(v&&v!==own.version){velgDel(IDOM);undone=djVis;say(`Updated to ${own.version}`,true,'What’s new',{slag:'ny'})}}catch{}document.body.classList.add('own');tlkKnapp();DIR+='/app';FILE=DIR+'/data.json';own.onUpdate(fresher);utkInn();own.onQuit(async()=>{await utkSend();if(loaded){const ok=await save();await desk.fs.writeFile('lagret:',ok?'1':'0').catch(()=>{})}});own.login().then(v=>{auto=v;if(page==='innstillinger')soft()}).catch(console.warn)}
  desk.app.dock.setIcon(icon()).catch(()=>{});desk.window.setOptions({width:1400,height:940,minWidth:420,minHeight:440}).catch(()=>{});status();
  if(await desk.permissions.state('full-access')==='granted')await run();own?.ready(); // ellers venter vi på «Kom i gang»
})().catch(e=>say('The app part didn’t load: '+grunn(e)));
