// Siden for én AI-økt: de som jobber øverst, de ferdige på én rad per dag, filer og tokens. Alt er oppdiktet. Kjør etter build.py: node side/aiokt-test.js
const fs=require('fs'),S=fs.readFileSync(__dirname+'/aisiden-test.js','utf8');
const kode=S.slice(S.indexOf('const{chromium}'),S.indexOf('await Promise.all([')).replaceAll('__dirname',JSON.stringify(__dirname)).replace("'/ai-'","'/okt-'");
const K=`
const{utenGlid}=require('./testhjelp.js');
const N='Volta Sagan James Beauvoir Pauli Fermat Noether Wegener Averroes Lovelace Hubble Ampere'.split(' '),O=['Read how saving works today','Find every place that saves the game','Write the new save file format','Test old saves from before summer','Save every five minutes','Go through the changes and look for mistakes'],G=T(9)-864e5;
// 12 i går og 5 i dag, der én stoppet. Tre jobber nå.
const A=[...Array.from({length:12},(_,i)=>ag(O[i%6]+(i>5?' again':''),'ferdig',G+i*30*MIN,20+i)),...Array.from({length:4},(_,i)=>ag('Today '+O[i],'ferdig',T(18,i*14),10,null,i?'Explore':'')),ag('Broken <i>one</i>','stoppet',T(20),2),ag('Test the new path finding','jobber',NU-6.3*MIN,6.3,['kjor','']),ag('Look for slow code','jobber',NU-4.8*MIN,4.8,['les','world.js']),ag('Write what is new for the players in this version, with one line for every change','jobber',NU-2*MIN,2,['endre','news.md'])];
const hend=Array.from({length:14},(_,i)=>[NU-i*4e5-3e3,['endre','kjor','les'][i%3],i%3===1?'':'file'+i+'.js']),F=Array.from({length:14},(_,i)=>['file'+i+'.js',20-i]),en=o=>({...L[1],naa:null,A,hend,F,filer:14,...o});
const okt=(o={},x={})=>apne({hash:'ai/'+id('c',2),svar:{st:'ok',L:L.map(r=>r.id===id('c',2)?en(o):r)},en:en(o),...x});
const rader=(p,s='')=>p.$$eval('.aiov '+s+'.aior b',E=>E.map(e=>e.textContent)),grupper=p=>p.$$eval('.aiog',E=>E.map(e=>e.innerText.replace(/\\s+/g,' ').trim()));
await Promise.all([
async()=>{const p=await okt(),t=()=>p.t('#view');
 ok('bare hovedøkten og de som jobber vises',(await rader(p)).join('|')==='Main session|Test the new path finding|Look for slow code|'+A.at(-1).n,await rader(p));ok('hovedøkten venter på agentene',/Main sessionWaits for 3 agents/.test(await t()),await t());
 ok('hva agentene gjør nå, og ringen',/Running a command.*Reading world\\.js.*Editing news\\.md/.test(await t())&&await p.locator('.aior .aysp').count()===3);
 const g=await grupper(p);ok('én rad per dag, den siste øverst',g.length===2&&/^Today 5 agents, 1 stopped 42 min$/.test(g[0])&&/^Yesterday 12 agents 5 h 6 min$/.test(g[1]),g);
 ok('fem steg, tre filer, tokens til høyre',await p.locator('.aihd li').count()===5&&(await p.t('.r>section:last-child')).match(/file\\d+\\.js\\d+ change/g).length===3&&/Tokens/.test(await p.t('.r>section:last-child')));
 await p.trykk('.aiog >> nth=0'.split(' >>')[0]);let r=await rader(p,'.aiof ');ok('dagen folder seg ut, den siste øverst',r.length===5&&r[0]==='Broken <i>one</i>'&&r[4]==='Today '+O[0],r);ok('den stoppede sier det',/Broken <i>one<\\/i>Stopped/.test(await p.t('.aiof')),await p.t('.aiof'));ok('fokus blir på raden',await p.evaluate(()=>document.activeElement===document.body||document.activeElement.matches('.aiog')));
 await p.vent(15000);ok('og står åpen når siden tegnes på nytt',(await rader(p,'.aiof ')).length===5);
 await p.evaluate(()=>document.querySelectorAll('.aiog')[1].click());await p.vent(500);r=await rader(p,'.aiogr:last-child ');ok('høyst åtte om gangen',r.length===8&&/Show 4 more/.test(await p.t('.aiogr:last-child .aiof')),r);await p.trykk('.aiogr:last-child .aiof>.bt');ok('og resten på et trykk',(await rader(p,'.aiogr:last-child ')).length===12&&/Show fewer/.test(await p.t('.aiogr:last-child .aiof')));
 await p.trykk('.aitk+.bt');ok('alle filene',/file13\\.js/.test(await t()));ok('navn med tegn er tekst',!await p.locator('.aiov b i').count());await utenGlid(p);await bilde(p,'apen');await p.context().close()},
...[[1440,0,'bredt'],[1440,1,'morkt'],[420,0,'smalt'],[1000,0,'middels'],[360,1,'smalest']].map(([w,mork,n])=>async()=>{const p=await okt({},{w,h:w<500?900:900,mork:!!mork});await utenGlid(p);await bilde(p,n,w<500);await p.trykk('.aiog');await utenGlid(p);
 const r=await p.evaluate(()=>{const o=[...document.querySelectorAll('.aiov .aior,.aiov .aiog')].map(e=>{const K=[...e.children].filter(x=>x.offsetWidth||x.getBoundingClientRect().width).map(x=>x.getBoundingClientRect());return K.some((k,i)=>i&&k.left<K[i-1].right-.5)}),t=[...document.querySelectorAll('.aior>span,.aiog>u')].filter(e=>e.scrollWidth>e.clientWidth+1).length,b=[...document.querySelectorAll('.aior b')].map(e=>e.offsetWidth);return{over:o.filter(Boolean).length,t,min:Math.min(...b)}});ok('ingenting ligger oppå hverandre ved '+w,await rett(p)&&!r.over&&!r.t&&r.min>=100,r);await bilde(p,n+'-apen',w<500);await p.context().close()}),
async()=>{ // Uten agenter, uten filer, ferdig, og Codex med bare kallenavn
 let p=await okt({A:[],F:[],hend:[],filer:0,siste:''});ok('uten agenter: ingen tom overskrift',!/Done|Files$/.test((await p.$$eval('#view h2',E=>E.map(e=>e.textContent))).join())&&(await rader(p)).join()==='Main session',await p.t('#view'));await p.context().close();
 p=await okt({A:A.filter(a=>a.st!=='jobber'),status:'idle',ferdig:true,ny:false});ok('ferdig økt: ikke «Working now»',/Who did what/.test(await p.t('.aiov'))&&!/Working now|Waits for/.test(await p.t('.aiov')),await p.t('.aiov'));await utenGlid(p);await bilde(p,'ferdig');await p.context().close();
 const X=N.map((n,i)=>ag(n,i>9?'jobber':'ferdig',T(18,i*3),3,null,'worker'));p=await okt({A:X});ok('Codex: kallenavnet, aldri en gjettet oppgave',(await rader(p)).join()==='Main session,Hubble,Ampere',await rader(p));await p.context().close();
 p=await okt({F:F.slice(0,3),filer:3});ok('tre filer trenger ingen knapp',!await p.locator('.aitk+.bt').count());await p.context().close()},
].map(f=>f().catch(e=>ok('prøven gikk',false,e.stack))));
ok('ingen feil på siden',!errs.length,errs);await b.close();console.log(pass+' ok, '+feil+' feil');process.exit(feil?1:0)})();`;
const f=require('path').join(__dirname,'.aiokt-kjor-'+process.pid+'.js');process.on('exit',()=>{try{fs.unlinkSync(f)}catch{}});fs.writeFileSync(f,kode+K);require(f);
