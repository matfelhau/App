// Dagen som skifter mens MAYA står åpen, og en PC der klokken har vært feil: sidene følger med til den nye uken, måneden og året, summene er de samme på alle sidene de vanskelige dagene, og noe målt i framtiden deler ikke økten. Alt er oppdiktet.
// Kjør etter build.py: node side/klokkefeil-test.js [sum, skifte eller feil for bare den delen]
const kilde=require('fs').readFileSync(__dirname+'/veiene-test.js','utf8').replace("F={}}={}){","F={},nu=NÅ}={}){").replace('install({time:NÅ})','install({time:nu})').replace("'/veiene-'","'/klokkefeil-'"),slutt=kilde.indexOf('\n',kilde.indexOf('const lukk='))+1,AsyncF=Object.getPrototypeOf(async()=>{}).constructor;
if(!kilde.includes('install({time:nu})')||!kilde.includes('nu=NÅ'))throw Error('veiene-test.js er endret');
async function prøve(){
const DEL=process.argv[2]||'',p2=n=>String(n).padStart(2,'0'),key=t=>{const d=new Date(t);return d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate())},MID=(t,k=0)=>{const d=new Date(t);return+new Date(d.getFullYear(),d.getMonth(),d.getDate()-k)},T=(k,kl='12:00')=>+new Date(k+'T'+kl+':00'),pl=(k,n)=>key(MID(T(k),-n)),man=k=>pl(k,-((new Date(T(k)).getDay()+6)%7));
// [spill, start, minutter] blir dager, timer og økter slik MAYA måler dem.
function av(L,x={}){const days={},sess=[];for(const[n,s,m]of L){sess.push({n,s,e:s+m*6e4,m});for(let t=s;t<s+m*6e4;t+=6e4){const h=new Date(t).getHours(),d=days[key(t)]||={a:{},h:Array(24).fill(0),t:{},f:{},ai:[]},q=(t-MID(t))/1e3,F=d.f[n]||=[];d.a[n]=(d.a[n]||0)+1;d.h[h]++;(d.t[n]||={})[h]=(d.t[n][h]||0)+1;if(F.at(-1)===q)F[F.length-1]=q+60;else F.push(q,q+60)}}
  return data({days,sess:sess.sort((a,b)=>a.s-b.s),foer:{},serier:{},ko:[],fullfort:[],pass:[],slipp:[],gacha:[],pcti:Object.keys(days).sort()[0],...x})}
// Vanlig bruk i n dager til og med dagen før nu, og så det som står i mer. Tallene er forskjellige fra dag til dag.
const vane=(nu,n,mer=[])=>{const L=[];for(let k=n;k>=1;k--){const d=new Date(MID(nu,k)),kl=(a,m)=>+new Date(d.getFullYear(),d.getMonth(),d.getDate(),a,m);L.push(['Valheim',kl(18,0),60]);if(k%2)L.push(['Hades II',kl(20,15),45]);if(k%3===0)L.push(['Stardew Valley',kl(12,0),30])}return[...L,...mer]};
const gaa=async(p,h,kode='')=>{await p.evaluate(h=>location.hash=h,h);await p.vent(200);if(kode)await p.e('(()=>{'+kode+'})()');await p.vent(200)},tekst=p=>p.evaluate(()=>(document.querySelector('#head').innerText+' ## '+document.querySelector('#view').innerText).replace(/\s+/g,' '));
// Klokken flyttes uten at noe måles. Hvert tjuende sekund ser siden selv etter om det er en ny dag.
const flytt=async(p,t)=>{await p.clock.setSystemTime(t);for(let i=0;i<5;i++)await p.clock.fastForward(5e3);await p.vent(100)};
b=await chromium.launch();
if(!DEL||DEL==='sum'){
  const DAGER=['2026-12-31','2027-01-01','2027-01-03','2027-01-04','2027-02-28','2027-03-28','2027-03-30','2027-03-31','2027-10-31','2027-11-01','2027-12-31','2028-01-01','2028-02-29','2028-03-01'],D=av(vane(T('2028-03-05'),800)),sum=(a,b)=>Object.entries(D.days).reduce((s,[k,d])=>k>=a&&k<=b?s+Object.values(d.a).reduce((x,y)=>x+y,0):s,0),p=await apne(D,{nu:T(DAGER[0],'23:30')}),min=t=>{const m=/(?:([\d,]+) h)?(?: ?(\d+) min)?/.exec(t);return+(m[1]||'0').replace(',','')*60+ +(m[2]||0)},H='((?:[\\d,]+ h ?)?(?:\\d+ min)?)';
  for(const k of DAGER){const ulik=[],F=p.feil;F.length=0;await p.clock.setSystemTime(T(k,'23:30'));await p.vent(30);
    // Fra hundre timer vises bare hele timer.
    const sjekk=async(n,re,v)=>{const t=await tekst(p),m=new RegExp(re.replace('#',H)).exec(t),x=m?min(m[1]):-1;if(x<0||Math.abs(x-v)>(v>=6000?59:0)||/NaN|undefined|Infinity/.test(t))ulik.push([n,x,v,t.slice(0,90)])},U=sum(man(k),k),G=sum(pl(man(k),-7),pl(man(k),-1)),M=sum(k.slice(0,7)+'-01',k),Å=sum(k.slice(0,4)+'-01-01',k),spilt='Played (?:New )?(?:[+−]?\\d+% )?#';
    await gaa(p,'oversikt');await sjekk('Overview','Played today #',sum(k,k));await gaa(p,'uka');await sjekk('Your week',spilt,U);await gaa(p,'uka','UDO.ukesteg(-1)');await sjekk('uken før',spilt,G);await p.e('UDO.ukesteg(1)');
    await gaa(p,'okter',"DO.oktvis2('')");await sjekk('Weeks','This week (?:About as usual |.{0,20}(?:more|less) than usual )?#',U);
    await gaa(p,'okter',"DO.oktvis2('mnd')");const mt=await p.evaluate(()=>document.querySelector('#view aside strong').innerText);if(min(mt)!==M)ulik.push(['Month',mt,M]);
    await gaa(p,'okter',"DO.oktvis2('aar')");await sjekk('Year','Played #',Å);await gaa(p,'spill',"DO.sfane('tid')");for(const[v,x]of[['uke',U],['forrige',G],['mnd',M],['aar',Å]]){await p.e("DO.perfast('"+v+"')");await p.vent(100);await sjekk('Time and stats '+v,spilt,x)}
    await gaa(p,'spill',"DO.sfane('ko');DO.kovis('kal')");const R=await p.evaluate(ym=>[...document.querySelectorAll('.kru [data-do=kaldag]')].filter(b=>b.dataset.id.startsWith(ym)).map(b=>[b.dataset.id,b.innerText.replace(/\s+/g,' ').trim()]),k.slice(0,7));for(const[id,x]of R){const m=min(/(?:\d+ h ?)?(?:\d+ min)?$/.exec(x)[0]),v=id<=k?sum(id,id):0;if(m!==v)ulik.push(['Calendar '+id,x,v])}
    ok(k+': dagen, uken, måneden og året er like på alle sidene',!ulik.length&&!F.length&&R.length>27,[ulik,F])}
  await p.context().close()}
if(!DEL||DEL==='skifte')for(const[fra,til]of[['2027-12-31','2028-01-01'],['2028-02-29','2028-03-01'],['2027-10-31','2027-11-01']]){
  const mnd=k=>new Date(T(k)).toLocaleString('en-GB',{month:'long',year:'numeric'}),nyttAar=fra.slice(0,4)!==til.slice(0,4),p=await apne(av(vane(T(til)+864e5,500)),{nu:T(fra,'23:58')}),n=fra+': ',bytt=()=>flytt(p,T(til,'00:02')),igjen=async()=>{await p.clock.setSystemTime(T(fra,'23:58'));await p.e('draw()')};
  await gaa(p,'okter',"DO.oktvis2('mnd')");await bytt();ok(n+'Month følger med til den nye måneden',(await tekst(p)).includes('## '+mnd(til)),await tekst(p));
  await igjen();await gaa(p,'okter',"DO.oktvis2('mnd')");await p.e("DO.mndtil('"+pl(fra.slice(0,7)+'-01',-1).slice(0,7)+"')");await p.vent(100);await bytt();ok(n+'en måned du har valgt selv, står',(await tekst(p)).includes('## '+mnd(pl(fra.slice(0,7)+'-01',-1))),await tekst(p));
  await igjen();await gaa(p,'spill',"DO.sfane('ko');DO.kovis('kal')");await bytt();let t=await tekst(p);ok(n+'Calendar viser i dag',t.includes('Calendar '+mnd(til))&&await p.e('kalDag')===til&&/ Today, /.test(t),t.slice(-200));
  await igjen();await gaa(p,'spill',"DO.sfane('ko');DO.kovis('kal');DO.kalsteg(-2)");const før=/Calendar (\w+ \d{4})/.exec(await tekst(p))?.[1];await bytt();t=await tekst(p);ok(n+'Calendar står på måneden du har valgt',før&&t.includes('Calendar '+før),[før,t.slice(0,120)]);
  await igjen();await gaa(p,'to',"DO.cmvis('mnd')");if(/whole of each month|first \d+ day/.test(await tekst(p))){await bytt();ok(n+'Compare, Months måler den nye måneden',/the first 1 day of each month/.test(await tekst(p)),await tekst(p))}else ok(n+'Compare, Months er åpen',false,await tekst(p));
  if(nyttAar){await igjen();await gaa(p,'okter',"DO.oktvis2('aar')");await bytt();t=await tekst(p);ok(n+'Year følger med, og den første dagen står én gang',/2028 so far 1 January Played/.test(t),t)}
  ok(n+'ingen feil',!p.feil.length,p.feil);await p.context().close()}
if(!DEL||DEL==='skifte'){
  const p=await apne(av(vane(T('2027-06-23'),200)),{nu:T('2027-06-20','23:58')});await gaa(p,'uka');ok('søndag: Your week er uken som går',/14 to 20 June/.test(await tekst(p)));await flytt(p,T('2027-06-21','00:02'));ok('mandag: Your week følger med',/21 to 27 June/.test(await tekst(p)),await tekst(p));
  await p.e('UDO.ukesteg(-1)');await flytt(p,T('2027-06-22','00:02'));ok('tirsdag: uken du har valgt, står',/14 to 20 June/.test(await tekst(p)),await tekst(p));await p.context().close()}
if(!DEL||DEL==='feil'){
  const NU=T('2027-06-16','20:00'),basis=()=>av(vane(NU,60,[['Valheim',T('2027-06-16','18:59'),60]])),dagX=(n,m)=>({a:{[n]:m},h:Array.from({length:24},(_,i)=>i===12?m:0),t:{[n]:{12:m}},f:{[n]:[43200,43200+m*60]},ai:[]}),SIDER=[['oversikt'],['next'],['uka'],['okter',"DO.oktvis2('')"],['okter',"DO.oktvis2('mnd')"],['okter',"DO.oktvis2('aar')"],['okter',"DO.oktvis2('lengst')"],['okter',"DO.oktvis2('alle')"],['spill',"DO.sfane('tid');DO.perfast('uke')"],['stats'],['to',"DO.cmvis('spill')"]];
  const les=async f=>{const D=basis();f(D);const ant=D.sess.length,p=await apne(D,{nu:NU});
    for(let i=0;i<36;i++){await p.clock.setSystemTime(NU+i*5e3);await p.e("seen({k:'t',n:'Valheim',p:'C:/G/Valheim.exe',i:0,b:"+(500+i*5)+"})")}
    const ut=[];for(const[h,k]of SIDER){await gaa(p,h,k);ut.push(await tekst(p))}const s=await p.e('store.sess.length'),d=await p.e('Object.keys(store.days).length'),feil=p.feil;await p.context().close();return{ut,nye:s-ant,d:d-Object.keys(D.days).length,feil}};
  const ren=await les(()=>{});for(const[navn,f]of[['en økt og en dag i 2035',D=>{D.sess.push({n:'Valheim',s:T('2035-05-05'),e:T('2035-05-05','13:00'),m:60});D.days['2035-05-05']=dagX('Valheim',60)}],['en økt senere i dag',D=>D.sess.push({n:'Valheim',s:NU+36e5,e:NU+72e5,m:60})]]){
    const r=await les(f),i=r.ut.findIndex((t,i)=>t!==ren.ut[i]);ok(navn+': økten som er i gang, fortsetter',ren.nye===0&&r.nye===0&&r.d===0,[ren.nye,r.nye,r.d]);ok(navn+': ingen side er endret, og ingen er tom',i<0&&!r.feil.length&&r.ut.every(t=>t.length>60&&!/NaN|undefined|2035/.test(t)),[SIDER[i],r.ut[i],r.feil])}
  // Klokken er stilt tilbake fra 22 til 12, så alt som er målt i dag, er målt senere enn klokken er nå.
  const p=await apne(av(vane(NU,60,[['Valheim',T('2027-06-16','18:00'),90]])),{nu:T('2027-06-16','22:00')});await flytt(p,T('2027-06-16','12:00'));
  for(const h of['pc-tid','spill']){await gaa(p,h,(h==='spill'?"DO.sfane('tid');":"DO.pcfane('pcover');")+"DO.perfast('idag')").catch(e=>p.feil.push(e.message));const t=await tekst(p);ok('klokken ti timer tilbake: Today på '+h+' tegnes',!p.feil.length&&/1 h 30 min/.test(t),[p.feil,t]);p.feil.length=0}
  await p.context().close()}
await b.close();fs.unlinkSync(HTML);console.log(pass+' ok, '+feil+' feil');process.exit(feil?1:0);
}
const kode=prøve.toString();new AsyncF('require','__dirname','process',kilde.slice(0,slutt)+kode.slice(kode.indexOf('{')+1,kode.lastIndexOf('}')))(require,__dirname,process).catch(e=>{console.error(e);process.exit(1)});
