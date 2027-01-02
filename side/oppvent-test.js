// Kortet om en ny utgave sier hva den venter på: et spill, et opptak eller en AI. Kjør etter build.py: node side/oppvent-test.js
const a=require('node:assert/strict'),fs=require('fs');
{ // Kjernen: hva den venter på, i samme rekkefølge som ikkeNå() i core.js.
  const K=fs.readFileSync(__dirname+'/../program/src/core.js','utf8').replace(/\r/g,''),kode=/const oppVent=\(\)=>.*;/.exec(K)[0],V={next:{},quitting:false,state:{},ventAi:0,spillApent:false,spillBak:false,annenKode:()=>true,opptak:{opptatt:()=>false},aichat:{opptatt:()=>false,hvem:()=>['c']}};
  const svar=o=>{const v={...V,...o};return new Function(...Object.keys(v),kode+'return oppVent()')(...Object.values(v))},ai={opptatt:()=>true,hvem:()=>['c','x']};
  a.equal(svar({}),'');a.equal(svar({next:null,spillApent:true}),'');a.equal(svar({spillApent:true,aichat:ai}),'spill');a.equal(svar({spillBak:true}),'spill');a.equal(svar({spillBak:true,annenKode:()=>false}),'','byttes bare siden, holder et spill i bakgrunnen ikke igjen');a.equal(svar({opptak:{opptatt:()=>true},aichat:ai}),'opptak');a.equal(svar({aichat:ai}),'ai:cx');
  a.equal(svar({state:{auto:false},spillApent:true}),'','oppdaterer den ikke av seg selv, venter den ikke på noe');a.equal(svar({state:{auto:false},ventAi:5,aichat:ai}),'ai:cx','du har trykket på Update, og den venter');
  const A=fs.readFileSync(__dirname+'/../program/src/aichat.js','utf8'),hv=/hvem:(\(\)=>\['c','x'\]\.filter\(.*?\)\)\)),opptatt/.exec(A)[1],hvem=(H,Q)=>new Function('HOLDT','KOE','koeIgjen','return ('+hv+')()')(new Set(H),new Map(Q),x=>x.st!=='tilbake').join('');
  a.equal(hvem([{id:'c1'},{}],[]),'c');a.equal(hvem([{id:'x1'}],[['c2',[{st:'venter'}]]]),'cx');a.equal(hvem([],[['c2',[{st:'tilbake'}]]]),'');console.log('ok   kjernen sier hva den venter på')
}
const kilde=fs.readFileSync(__dirname+'/veiene-test.js','utf8'),slutt=kilde.indexOf('\n',kilde.indexOf('const lukk='))+1,AsyncF=Object.getPrototypeOf(async()=>{}).constructor;
const kode=kilde.slice(0,slutt)+String.raw`
b=await chromium.launch();const ta=async(p,n)=>{if(process.env.BILDER)await p.screenshot({path:process.env.BILDER+'/uv-'+n+'.png'})},T=p=>p.evaluate(()=>{const e=document.querySelector('#uc .utv');return e.hidden?'':e.textContent}),sett=async(p,g)=>{await p.evaluate(g=>{__F['oppvent:']=g},g);await p.vent(5100);await p.vent(50);return T(p)};
{const p=await apne(data({skjulte:['Stardew Valley']}),{w:1400,hash:'oversikt'});ok('ingen utgave, ikke noe kort',await p.evaluate(()=>document.getElementById('uc').hidden));await p.e('fresher("9.9.9")');await p.vent(50);
 ok('venter den ikke på noe, er kortet som før',await T(p)===''&&/^An update is readyUpdate$/.test(await p.evaluate(()=>document.getElementById('uc').textContent)));const k=()=>p.evaluate(()=>{const r=document.querySelector('#uc .bt').getBoundingClientRect();return[r.x,r.y,r.width,r.height].map(Math.round).join()}),k0=await k();
 ok('Claude',await sett(p,'ai:c')==='Starts when Claude is done'&&await p.locator('#uc .utv .app').count()===1,await T(p));ok('Update står stille',await k()===k0,[k0,await k()]);await ta(p,'claude');
 ok('Codex',await sett(p,'ai:x')==='Starts when Codex is done');ok('begge, eller en som akkurat starter',await sett(p,'ai:cx')==='Starts when your AI chats are done'&&await sett(p,'ai:')==='Starts when your AI chats are done');ok('opptaket',await sett(p,'opptak')==='Starts when the recording is saved');
 ok('et spill MAYA ikke vet navnet på',await sett(p,'spill')==='Starts when the game is closed');
 const send=n=>p.evaluate(n=>window.__send({k:'t',n,p:'',d:n,t:'',i:0}),n);await send('Valheim');await p.vent(300);ok('spillet som er foran',await p.e('playing()?.n')==='Valheim'&&(await sett(p,'spill'))==='Starts when Valheim is closed',[await T(p),await p.e('playing()?.n')]);await ta(p,'spill');
 await send('Stardew Valley');await p.vent(300);ok('et skjult spill får ikke navn eller ikon',await p.e('playing()?.n')==='Stardew Valley'&&(await sett(p,'spill'))==='Starts when the game is closed'&&await p.locator('#uc .utv .app').count()===0,await T(p));
 ok('rart svar gir ingen linje',await sett(p,'<b>x')==='');ok('og når det er over, er kortet som før',await sett(p,'')===''&&await k()===k0);
 await sett(p,'ai:c');for(const w of[900,760,420]){await p.setViewportSize({width:w,height:900});await p.vent(300);ok('plass på '+w,await p.evaluate(()=>{const u=document.getElementById('uc');return document.documentElement.scrollWidth<=innerWidth&&(!u.getClientRects().length||u.scrollWidth<=u.clientWidth+1)}));await ta(p,'b'+w)}
 ok('ingen feil',!p.feil.length,p.feil);await p.context().close()}
await b.close();console.log(pass+' ok '+feil+' feil');process.exit(feil?1:0);`;
new AsyncF('require','process','__dirname','console',kode)(require,process,__dirname,console).catch(e=>{console.error(e);process.exit(1)});
