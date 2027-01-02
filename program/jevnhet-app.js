// Måler hvor jevne bevegelsene er i hele MAYA: bilder i sekundet, det lengste bildet og prosessoren. Tre år med oppdiktede tall. Ingen prøve, bare tall.
// Kjør i program: node jevnhet-app.js   (Linux: xvfb-run -a node jevnhet-app.js)
const fs=require('fs'),path=require('path'),os=require('os'),{execFileSync}=require('child_process'),{_electron}=require(process.env.PLAYWRIGHT||'playwright'),{byggSrc,byggExe,musOgForan,win32}=require('./winhjelp.js'),vent=ms=>new Promise(r=>setTimeout(r,ms));
// Navn, siden den starter på, det som gjøres klart, og trykket.
const S=[
 ['Sessions, Month','okter',"DO.oktvis2('mnd')","[...document.querySelectorAll('.mdv button,.mdv ~ * button')].find(b=>/before|previous|earlier/i.test(b.ariaLabel||b.title)).click()"],
 ['Sessions, Year','okter',"DO.oktvis2('aar')","document.querySelector('[data-do=oabla][data-id=\"-1\"]').click()"],
 ['Sessions, All, grupper','okter',"DO.oktvis2('alle');DO.oasam('')","DO.oasam('mnd')"],
 ['PC time, sorter','pc-tid',"document.querySelector('#pgl').scrollIntoView()","[...document.querySelectorAll('#pgl th button,#pgl [data-do]')][0].click()"],
 ['PC time, grupper','pc-tid',"document.querySelector('#pgl').scrollIntoView()","DO.pcgrp()"],
 ['Library, liste','spill',"DO.bform('kort')","DO.bform('liste')"],
 ['Stats, velg spill','stats/games',"","[...document.querySelectorAll('.sttli .alsj')][2].click()"],
 ['Spending, aar','spending',"","DO.pzaar(String(new Date().getFullYear()-1))"],
 ['Music, periode','musikk',"MSDO.msper('alt')","MSDO.msper('aar')"],
 ['Ny side','oversikt',"","location.hash='spill'"],
 ['Soeket','oversikt',"","sokStort(true)"],
 ['Panelet til hoeyre','oversikt',"","document.querySelector('[data-do=mute],#bell,[aria-label*=otif]').click()"],
];
const SRC=byggSrc('src-jevnhet',`loaded:()=>loaded,kl:[${S.map(s=>`()=>{${s[2]}}`)}],gj:[${S.map(s=>`()=>{glTid=performance.now();${s[3]}}`)}],rolig:x=>document.body.classList.toggle('lesinn',x)`);
const M=fs.mkdtempSync(path.join(fs.realpathSync.native(os.tmpdir()),'jevnhet-')),D=path.join(M,'AppData','Local','AltMulig','app');fs.mkdirSync(D,{recursive:true});fs.writeFileSync(path.join(M,'ps.sh'),'#!/bin/sh\nsleep 9999\n',{mode:0o755});execFileSync(process.execPath,[path.join(__dirname,'ytelse-data.js'),path.join(D,'data.json')]);
(async()=>{let spill=null,mus=null;const a=await _electron.launch({executablePath:path.join(__dirname,'node_modules','electron','dist',win32?'electron.exe':'electron'),args:['--no-sandbox',path.resolve(__dirname,SRC,'main.js')],cwd:__dirname,env:{...process.env,ALTMULIG_HOME:M,CLAUDE_CONFIG_DIR:'',CODEX_HOME:'',...(win32?{}:{ALTMULIG_PS:M+'/ps.sh'}),ALTMULIG_URL:'http://127.0.0.1:9/x',ALTMULIG_NETT:'http://127.0.0.1:9',ALTMULIG_STEAMAPI:'http://127.0.0.1:9',ALTMULIG_TORNAPI:'http://127.0.0.1:9'}}),p=await a.firstWindow();
 await p.waitForFunction(()=>window.__p?.loaded()&&document.querySelector('#view')?.childElementCount>0,null,{timeout:12e4,polling:50});await vent(win32?15e3:6e3);
 const cpu=()=>a.evaluate(({app})=>Object.fromEntries(app.getAppMetrics().map(m=>[m.type+m.pid,m.cpu.percentCPUUsage]))),sum=o=>Math.round(Object.values(o).reduce((s,x)=>s+x,0)*10)/10;
 const maal=async(i,rolig)=>{await p.evaluate(h=>{location.hash='oversikt';location.hash=h},S[i][1]);await vent(700);const klar=await p.evaluate(i=>{try{window.__p.kl[i]();return''}catch(e){return e.message}},i);await vent(700);if(rolig)await p.evaluate(()=>window.__p.rolig(true));
  await cpu();const r=await p.evaluate(i=>new Promise(res=>{const T=[],t0=performance.now();let n=0,feil='';const f=t=>{T.push(t);n=Math.max(n,document.getAnimations().filter(a=>a.id==='glid').length);if(performance.now()-t0<700)requestAnimationFrame(f);else{const D=T.slice(1).map((x,j)=>x-T[j]);res({n,feil,foerste:Math.round(Math.max(...D.slice(0,3))),lengst:Math.round(Math.max(...D.slice(3))),fps:Math.round((D.length-3)/(T.at(-1)-T[3])*1e3),over:D.slice(3).filter(d=>d>34).length})}};requestAnimationFrame(t=>{T.push(t);const a=performance.now();try{window.__p.gj[i]()}catch(e){feil=e.message}requestAnimationFrame(f)})}),i);r.cpu=sum(await cpu());if(klar)r.klar=klar;if(rolig)await p.evaluate(()=>window.__p.rolig(false));return r};
 for(const[hva,rolig]of[['vanlig',0],['rolig',1]])for(let i=0;i<S.length;i++){const R=[];for(let k=0;k<2;k++)R.push(await maal(i,rolig));const r=R.sort((x,y)=>x.lengst-y.lengst)[0];console.log((process.env.GITHUB_ACTIONS?'::notice title=Jevnhet::':'')+hva+' | '+S[i][0]+' | '+JSON.stringify(r))}
 // Stille i fem sekunder, og så med et annet vindu foran, slik det er når du spiller.
 await p.evaluate(()=>{location.hash='oversikt'});await vent(3e3);await cpu();await vent(5e3);console.log('::notice title=Jevnhet::i ro | '+sum(await cpu()));
 if(win32){const exe=byggExe(M,'Spillet'),{spawn}=require('child_process');spill=spawn(exe,[],{stdio:'ignore'});await vent(3e3);fs.writeFileSync(path.join(M,'foran.txt'),String(spill.pid));mus=musOgForan(M);await vent(8e3);console.log('fokus',await p.evaluate(()=>document.hasFocus()));await cpu();await vent(1e4);console.log('::notice title=Jevnhet::et annet vindu foran | '+sum(await cpu()));
  for(const i of[3,9])console.log('::notice title=Jevnhet::foran | '+S[i][0]+' | '+JSON.stringify(await maal(i,0)))}
 spill?.kill();mus?.kill();const pr=a.process();a.evaluate(({app})=>app.quit()).catch(()=>{});await vent(6e3);pr.kill();
})().catch(e=>{console.log('krasj',e.stack);process.exitCode=1}).finally(()=>{try{fs.rmSync(M,{recursive:true,force:true,maxRetries:5,retryDelay:300});fs.rmSync(path.join(__dirname,SRC),{recursive:true,force:true})}catch{}process.exit()});
