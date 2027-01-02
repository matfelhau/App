// Sessions, All: filteret med ukedag, lengde, tid på døgnet og klipp, og tallene ved siden av. Oppdiktede økter. Kjør etter build.py: node side/oktfilter-test.js [mappe for bilder]
const kilde=require('fs').readFileSync(__dirname+'/veiene-test.js','utf8').replace(/\r/g,''),slutt=kilde.indexOf('\n',kilde.indexOf('const lukk='))+1,AsyncF=Object.getPrototypeOf(async()=>{}).constructor;
const kode=kilde.slice(0,slutt)+`
const A='Honkai: Star Rail',G='Genshin Impact',V='Valheim',H='Hemmelig Spill';
const S=(n,k,t,m,x={})=>({n,s:kl(k,t),e:kl(k,t)+m*6e4,m,...x});
const lag=(L,x={})=>{const days={};for(let k=40;k>=0;k--)days[dag(k)]={a:{Discord:40,Code:95},h:Array(24).fill(0),ai:[]};for(const s of L){const d=days[dag(Math.round((NÅ-s.s)/864e5))]||days[dag(0)];d.a[s.n]=(d.a[s.n]||0)+s.m}return data({days,sess:[...L].sort((a,b)=>a.s-b.s),ko:[],fullfort:[],gacha:[],pass:[],slipp:[],foer:{},apps:{Discord:{c:'Prat'},Code:{c:'Lage'},...Object.fromEntries([A,G,V,H].map(n=>[n,{c:'Spill',p:'C:\\\\g\\\\'+n.replace(/\\W/g,'')+'.exe'}]))},...x})};
const til=async(p,v)=>{await p.e("(DO.oktvis2('"+v+"'),1)");await p.vent(300)},T=(p,s)=>p.locator(s).innerText().then(t=>t.replace(/\\s+/g,' ').trim()),ut=s=>process.argv[2]&&process.argv[2]!=='alt'?process.argv[2]+'/'+s+'.png':'';
const B=async(p,s,w=1400)=>{if(ut(s)){await p.mouse.move(3,3);await p.addStyleTag({content:'#msg{display:none!important}'});await p.screenshot({path:ut(s)})}};
const plass=(p)=>p.evaluate(()=>{const M=document.querySelector('#main');return M.scrollWidth-M.clientWidth});
const synlig=p=>p.evaluate(()=>document.querySelector('#view').innerText+[...document.querySelectorAll('#view *')].map(e=>[e.ariaLabel,e.title,e.dataset.tip,e.getAttribute('alt')].join(' ')).join(' '));
b=await chromium.launch();
// 28. desember 2026 er en mandag, så 1 og 2 dager før er søndag og lørdag.
{const L=[S(V,0,'18:00',20),S(A,1,'18:00',100),S(A,2,'12:00',45),S(G,2,'20:00',200),S(G,5,'13:00',30),S(V,7,'19:00',95)],KL=[{id:'klipp001',n:A,s:kl(1,'18:30'),l:40,b:1e6,type:'klipp',m:[],e:[]},{id:'okt00001',n:V,s:kl(0,'18:00'),l:1200,b:1e6,type:'okt',m:[],e:[]}];
 const p=await apne(lag(L),{hash:'okter',w:1400,F:{'opptakliste:':JSON.stringify({l:KL,ledig:1e12,mappe:'D:/x'})}});await til(p,'alle');
 const velg=async(k,t)=>{await p.click('.ofl [data-id='+k+']');await p.vent();await p.locator('#smeny button').filter({hasText:t}).first().click();await p.vent()},bort=async k=>{await p.click('.ofl [data-do=offjern][data-id='+k+']');await p.vent()},n=()=>T(p,'.ofn'),rader=()=>p.locator('.oat tr[data-okt]').count();
 ok('alle øktene er med fra start',await n()==='6 sessions 8 h'&&await rader()===6,await n());
 await velg('dag','Weekends');ok('bare helgen',await n()==='3 sessions 5 h'&&await rader()===3,await n());ok('fokus står på valget',await p.evaluate(()=>document.activeElement.dataset.id)==='dag');
 await velg('lengde','Over 90 min');ok('helg og over 90 min',await n()==='2 sessions 5 h'&&await rader()===2,await n());await B(p,'sokokt');
 await velg('klipp','With clips');ok('bare den med klipp, hele opptak teller ikke',await n()==='1 session 1 h'&&/Honkai/.test(await T(p,'.oat tbody')),await n());
 await p.locator('.oat tr[data-okt] button').first().dblclick();await p.vent(500);if(!(await p.evaluate(()=>location.hash)).startsWith('#okt/'))await p.e("(eoGaa(gameSess().find(x=>x.m===100)),1)");await p.vent(500);ok('inne på økta',(await p.evaluate(()=>location.hash)).startsWith('#okt/'));await p.evaluate(()=>history.back());await p.vent(600);ok('valgene står når du går tilbake',await p.locator('.ofl .ofpa').count()===3&&await n()==='1 session 1 h',await T(p,'.ofl'));
 await bort('klipp');await velg('klipp','Without clips');ok('uten klipp',await n()==='1 session 3 h',await n());await bort('klipp');await bort('dag');
 await bort('lengde');await velg('lengde','Under 30 min');ok('30 min er ikke under 30',await rader()===1,await n());await bort('lengde');await velg('lengde','30 to 90 min');ok('30 til 90',await rader()===2,await n());
 await velg('dag','Mondays');ok('ingen passer: det sies, og alt kan hentes tilbake',/No sessions match/.test(await T(p,'#view'))&&await p.locator('.ofl').count()===1,await T(p,'#view'));await p.click('[data-do=ofalle]');await p.vent();ok('alt er tilbake',await rader()===6&&!await p.locator('.ofpa').count());
 await velg('tid','Evening');ok('tiden på døgnet er den samme som i menyen med spillene',await p.e('delV')==='18'&&/Evening/.test(await T(p,'#gvelg')),await T(p,'#gvelg'));await til(p,'');await til(p,'alle');await bort('tid');
 await velg('dag','Weekends');await til(p,'lengst');ok('filteret gjelder bare All',await p.e("maneder(gameSess(),gameSess().slice().reverse()).includes('Valheim')"));await til(p,'alle');
 await p.e("(valgteS=['"+A+"'],draw(),1)");await p.vent();ok('søylene over listen følger filteret',await p.locator('.asb>*').count()===2,await p.locator('.asb>*').count());ok('ingen feil',!p.feil.length,p.feil);await p.context().close()}
{const p=await apne(lag([S(V,0,'18:00',20)]),{hash:'okter',w:420});await til(p,'alle');ok('uten klipp er valget av og sier hvorfor',await p.locator('.ofl [data-id=klipp][aria-disabled=true][data-tip="No clips yet"]').count()===1);
 for(const w of[420,760,1000,1400]){await p.setViewportSize({width:w,height:900});await p.vent();ok('plass på '+w,await plass(p)<=0&&await p.evaluate(()=>{const r=document.querySelector('.okv2').getBoundingClientRect();return[...document.querySelectorAll('.ofl>*')].every(e=>{const q=e.getBoundingClientRect();return q.left>=r.left-1&&q.right<=r.right+1})}))}ok('ingen feil på smalt',!p.feil.length,p.feil);await p.context().close()}
await b.close();fs.unlinkSync(HTML);console.log(pass+' ok '+feil+' feil');process.exit(feil?1:0);
`;new AsyncF('require','__dirname','process',kode)(require,__dirname,process).catch(e=>{console.error(e);process.exit(1)});
