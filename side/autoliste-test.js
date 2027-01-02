// Music, Playlists: listene MAYA fyller selv (side/autoliste.js). Alt er oppdiktet. Kjør etter build.py: node side/autoliste-test.js
const fs=require('fs'),K=fs.readFileSync(__dirname+'/veiene-test.js','utf8'),slutt=K.indexOf('\n',K.indexOf('const lukk='))+1,AsyncF=Object.getPrototypeOf(async()=>{}).constructor;
const UR='await p.clock.install({time:NÅ})';if(!K.includes(UR))throw Error('klokka i veiene-test er flyttet');
const kode=K.slice(0,slutt).replace(UR,"require('./testhjelp.js').rolig(p);"+UR)+String.raw`
b=await chromium.launch();
const mappe=process.env.BILDER,bilde=async(p,n)=>{if(mappe)await p.screenshot({path:mappe+'/'+n+'.png'})};
// 0-9 går hver dag, 10-17 er nye, 18 er ny i dag, 20-29 er glemt, 30-34 er nesten glemt, 40-46 går i spill, 50-56 under koding, 57 i begge, 60 er for kort i spill.
const S=Array.from({length:61},(_,i)=>['Tune '+i,'Band '+i%7,180+i,'Record '+i%9]),T=(n,t)=>[n,t];
const D=(o={},fra=100)=>{const d=data({lytt:S,lister:[{id:'l1',n:'Late night',at:2,s:S.slice(0,4).map(([t,a,m,al])=>[t,a,al,m])}],...o});for(let k=fra;k>=0;k--){const x=d.days[dag(k)]||={a:{},h:Array(24).fill(0),ai:[]},L=[];
  if(k>=75&&k<=95)for(let i=20;i<35;i++)if(i<30||k<94)L.push([i,(i-20)*100,60]);if(k<20&&k>0)for(let i=0;i<10;i++)if(k<20-i)L.push([i,32400+i*200,180]);
  if(k>=4&&k<12)L.push([21-k,40000,170]);if(k===0)for(let j=0;j<3;j++)L.push([18,2000+j*200,180]);if(k===100)L.push([35,3,60]);
  if(k>31&&k<40){for(let i=40;i<47;i++)if(k<47-i+33)L.push([i,15*3600+(i-40)*200,180]);L.push([57,15*3600+1500,180],[60,15*3600-170,180]);for(let i=50;i<57;i++)L.push([i,7200+(i-50)*200,180]);x.ai=['q1'];x.ak={q1:['c','App',+new Date(dag(k)+'T02:00'),+new Date(dag(k)+'T15:30')]};x.akt={q1:[7200,9000,15*3600+1400,15*3600+1800]}}
  x.ly=L.sort((a,b)=>a[1]-b[1]).flat()}return d};
const ny=async(w=1400,o={},hash='musikk',fra)=>{const p=await apne(D(o,fra),{hash,w,F:{'musikk:':'{"s":"ingen"}','sangko:':'{"s":""}'}});await p.vent(400);if(hash==='musikk'){await p.e("muFane='mulister';draw()");await p.vent(300)}p.sendt=()=>p.evaluate(()=>{const x=window.__F['sangko:'];try{return JSON.parse(x)}catch{return x}});p.L=()=>p.e("JSON.stringify(Object.fromEntries(alLister().map(l=>[l.n,l.s.map(x=>x[0].slice(5)).join()])))").then(JSON.parse);return p};
await Promise.all([
async()=>{const p=await ny(),L=await p.L();await bilde(p,'auto');
  ok('fem lister',Object.keys(L).join()==='On repeat,New to you,Not heard lately,Heard in games,Heard while coding',Object.keys(L));
  ok('On repeat: de siste 30 dagene, mest først',L['On repeat']==='0,1,2,3,4,5,6,7,8,9',L['On repeat']);ok('New to you: nyest først, uten dem du hørte fra starten',L['New to you'].startsWith('17,16,15'),L['New to you']);
  ok('dagen i dag er med fra i morgen',!L['New to you'].split(',').includes('18')&&!L['On repeat'].split(',').includes('18'));ok('Not heard lately: minst 20 ganger',L['Not heard lately'].split(',').sort().join()==='20,21,22,23,24,25,26,27,28,29',L['Not heard lately']);
  ok('Heard in games: minst 30 sekunder, og spill foran kode',L['Heard in games'].split(',').sort().join()==='40,41,42,43,44,45,46,57',L['Heard in games']);ok('Heard while coding',(L['Heard while coding']||'').split(',').sort().join()==='50,51,52,53,54,55,56',L['Heard while coding']);
  ok('over dine egne',await p.evaluate(()=>[...document.querySelectorAll('#view h2')].map(e=>e.textContent).join('|'))==='Made from what you hear|Your playlists');ok('antall sanger står under',(await p.locator('.alg>div').first().innerText()).includes('10 songs'));
  await p.locator('.alg [data-l=autogames] .lstp').click();await p.vent(300);let s=await p.sendt();ok('Play på coveret spiller lista',s?.id==='autogames'&&s.L.length===8&&s.i===0&&s.L[0][1],s);
  await p.e("LSTS={s:'spiller',i:0,n:10,id:'autorepeat',t:'Tune 1',a:'Band 1',paa:true,hopp:0,liste:'autorepeat',nx:[['Tune 2','Band 2','Record 2']]};draw()");await p.vent(60);ok('From On repeat i køen',/From|Next/.test(await p.e("lstNeste()"))&&(await p.e("kviApen=true,kviTegn(),$('kobo').textContent")).startsWith('NextPlayedNext from On repeat'));
  await p.context().close()},
async()=>{const p=await ny(1400,{},'musikk//autorepeat');await bilde(p,'auto-side');ok('siden for lista',await p.locator('#view .mql>li').count()===10&&(await p.evaluate(()=>document.title+document.querySelector('#head h1')?.textContent)).includes('On repeat'));ok('ingenting å endre',!await p.locator('#view .lstd,#view .lstx,#view [data-do=lstflere],#view [data-do=lstmer],#view [data-do=lstny]').count());
  await p.hover('#view .mql>li:nth-child(4)');await p.locator('#view .mql>li:nth-child(4) .lspk').click();await p.vent(300);const s=await p.sendt();ok('Play fra en rad',s?.i===3&&s.id==='autorepeat'&&s.L[3][0]==='Tune 3',s);ok('menyen til venstre står på Playlists',await p.e("UNDER.musikk.naa()")==='mulister');
  await p.keyboard.press('Control+v');await p.e("lstHer()===null")===true?ok('kan ikke limes inn i',true):ok('kan ikke limes inn i',false);ok('lagres ikke',!/auto(repeat|new)/.test(await p.e("JSON.stringify(store.lister)")));
  await p.reload();for(let i=0;i<60&&!await p.e('!!(store&&loaded)').catch(()=>0);i++)await p.vent(200);await p.vent(400);ok('står der etter omstart',await p.locator('#view .mql>li').count()===10);await p.context().close()},
async()=>{const p=await ny(1400,{lister:[]},'musikk',5),L=await p.L();ok('de første dagene: ikke alt er nytt',!L['New to you']&&!L['Not heard lately'],L);ok('og uten egne lister kan du lage en',await p.locator('#view [data-do=lstny]').count()===1);await p.e("for(const k in store.days)delete store.days[k].ly;store.lytt=[];draw()");await p.vent(100);ok('uten musikk er delen borte',!await p.locator('.alg').count());await p.e("location.hash='musikk//autorepeat'");await p.vent(300);ok('og adressen gir ikke en tom side',(await p.evaluate(()=>document.getElementById('view').innerText.length))>20);ok('ingen feil',!p.feil.length,p.feil);await p.context().close()},
async()=>{for(const w of[420,760,1000]){const p=await ny(w);ok('ingenting stikker ut ved '+w,await p.evaluate(()=>{const v=document.getElementById('view').getBoundingClientRect();return[...document.querySelectorAll('.alg>div')].every(e=>{const r=e.getBoundingClientRect();return r.left>=v.left&&r.right<=v.right+1})}));await bilde(p,'auto-'+w);await p.context().close()}},
].map(f=>f().catch(e=>{feil++;console.log('FAIL krasj '+e.stack.slice(0,600))})));
ok('ingen feil på siden',!errs.length,errs);await b.close();fs.rmSync(HTML,{force:true});console.log(pass,'ok',feil,'feil');process.exit(feil?1:0)`+'`;'.slice(1)+String.raw`
`;
new AsyncF('require','__dirname','process','globalThis',kode)(require,__dirname,process,globalThis).catch(e=>{console.error(e);process.exit(1)});
