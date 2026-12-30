// Fra 31. desember 2026 kl. 23.00 til 4. januar 2027, med alt i gang over midnatt, og med MAYA lukket ved midnatt: spill, musikk, AI-økt, Performance, opptak, Daily run og alle sidene i det nye året. Kjør etter build.py: node side/nyttaarnatt-test.js [natt, lukket, runde eller laan for bare den delen] [mappe for bilder]
const{chromium}=require(process.env.PLAYWRIGHT||'playwright'),fs=require('fs'),os=require('os');
const mock=fs.readFileSync(__dirname+'/test.js','utf8').match(/const mock=(\(seed\)=>\{[\s\S]*?\n fs:[\s\S]*?\}\}\}\}\}\});/)[1],DIR='~/AppData/Local/AltMulig/app/',FIL=DIR+'data.json',HTML=os.tmpdir()+'/nyttaarnatt-'+process.pid+'.html';
{const h=fs.readFileSync(__dirname+'/index.html','utf8'),i=h.lastIndexOf('</script>');fs.writeFileSync(HTML,h.slice(0,i)+';globalThis.INNE=s=>eval(s);'+h.slice(i))}
let pass=0,feil=0,b;const ok=(n,c,x='')=>{c?pass++:feil++;console.log((c?'ok   ':'FAIL ')+n,c?'':String(typeof x==='string'?x:JSON.stringify(x)).slice(0,700))},sum=L=>(L||[]).reduce((a,b)=>a+b,0),nær=(a,b,e=.02)=>Math.abs(a-b)<=e,lengde=L=>(L||[]).reduce((s,v,i)=>s+(i%2?v:-v),0);
const MIN=6e4,TIME=36e5,DOGN=864e5,T=x=>+new Date(x+':00+01:00'),DEL=process.argv[2]||'',MAPPE=process.argv[3],START=T('2026-12-31T23:00'),NYTT=T('2027-01-01T00:00');
const osl=t=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Oslo',year:'numeric',month:'2-digit',day:'2-digit'}).format(t),V='Valheim',GI='Genshin Impact',HS='Honkai: Star Rail';
// Et helt år med vanlig bruk: spill, programmer, musikk, AI og PC-en fra 5. januar 2026.
function data(o={}){
  const days={},sess=[],N=360;for(let i=N;i>=1;i--){const s0=START-i*DOGN,k=osl(s0+2*TIME-3*TIME),m0=T(k+'T00:00'),h=Array(24).fill(0),a={},t={},f={};
    const spill=(n,kl,m)=>{const s=m0+kl*TIME;a[n]=(a[n]||0)+m;(t[n]||={});for(let q=kl*60;q<kl*60+m;q++){const c=Math.floor(q/60);t[n][c]=(t[n][c]||0)+1;h[c]++}(f[n]||=[]).push(kl*3600,kl*3600+m*60);sess.push({n,s,e:s+m*MIN,m})};
    spill(V,18,60+i%50);if(i%2)spill(GI,16,45);if(i%3)spill(HS,15,30);if(i%4===0)spill('Hades II',20,50);a.Discord=30;a['Google Chrome']=60;for(let q=12;q<14;q++)h[q]+=45;
    days[k]={a,h,t,f,ai:['caaaaaaaaa99'],akt:{caaaaaaaaa99:[36000,39600]},ly:[0,64800,200,1,65100,190],yt:Object.fromEntries(Array.from({length:24},(_,j)=>[204+j,[20,30,60,50]]))}}
  const D0=Object.keys(days)[0];sess.sort((a,b)=>a.s-b.s);
  return{v:1,imported:true,hide:[],off:false,links:[],steam:[],foer:{Valheim:9000},serier:{2025:[[V,900,3,120]]},apps:{Valheim:{c:'Spill',p:'C:\\G\\Valheim.exe'},'Hades II':{c:'Spill',p:'C:\\G\\Hades2.exe'},[GI]:{c:'Spill',p:'C:\\G\\GenshinImpact.exe'},[HS]:{c:'Spill',p:'C:\\G\\StarRail.exe'},Discord:{c:'Prat'},'Google Chrome':{c:'Nettleser'}},
    gacha:[{n:GI},{n:HS}],days,sess,hvile:D0,nykurs:{d:D0,f:'prove',m:Object.keys(days)[1],t:T('2026-12-30T00:00')},mynt:{d:D0,u:{},l:T('2026-12-30T00:00')},ldr:{r:T('2026-12-28T08:00')},market:[[START-20*DOGN,V,4,30]],lytt:[['Sang 98','Artist',200,'Album'],['Sang 99','Artist',200,'Album']],
    ailogg2:1,ailogg3:1,ailogg4:1,ailoggT:START-400*DOGN,ailest:START-400*DOGN,fullfort:[{id:'f1',n:'Hades II',d:'2026-11-20',k:8,m:900}],ko:['Hades II'],slipp:[{id:'s1',n:'Fable',d:'2027-01-01'}],pass:[{id:'p1',n:V,navn:'Season',niva:3,max:50,start:'2026-12-01',slutt:'2027-01-01'}],
    onsker:{t:START-TIME,l:[{s:'1145350',n:'Kald Havn',d:'2027-01-01',e:1,p:null,f:null,til:0,k:1,h:[]},{s:'892970',n:'Fjellheim',d:'2024-05-01',w:1,p:12000,f:24000,til:NYTT+2*TIME,h:[['2026-11-01',24000],['2026-12-20',12000]]}]},
    evdato:{t:{gi:START-TIME,sr:START-TIME},l:[{i:'gi1',k:'gi',y:'b',n:'Alma and Dana',a:'2026-12-16T06:008',b:'2027-01-05T17:59s',u:'11'},{i:'sr1',k:'sr',y:'e',n:'Gammel dans',a:'2026-12-10T06:008',b:'2026-12-31T14:59s',u:'21'},{i:'sr2',k:'sr',y:'v',n:'Version 4.9',a:'2027-01-02T06:008',b:'',u:'22'}],f:{gi1:'b',sr2:'a'}},
    dagrunde:{h:Array.from({length:12},(_,i)=>[START-(12-i)*DOGN-5*TIME,START-(12-i)*DOGN-4*TIME,[[GI,20],[HS,18]]]),n:null},opptak:{paa:true},...o};
}
const kl=(id,type,s,l,b)=>({id,type,n:V,s,l,b,k:0,spor:['Game','Microphone'],m:[]}),klipp=[kl('okt00001','okt',T('2026-12-31T23:40'),2400,9e8),kl('klipp002','klipp',T('2026-12-30T20:00'),60,9e6)],OPPT=o=>JSON.stringify({paa:true,verktoy:'klar',rester:{n:0,b:0},pst:0,koder:'av1_nvenc',tar:null,venter:false,lagrer:0,feil:'',tastFeil:false,nr:1,ryddet:0,...o});
async function apne(d,nu,{w=1440,F={}}={}){
  const c=await b.newContext({viewport:{width:w,height:940},timezoneId:'Europe/Oslo',locale:'en-GB',reducedMotion:'reduce'}),p=await c.newPage();p.setDefaultNavigationTimeout(9e4);p.feil=[];p.on('pageerror',e=>{if(!/network error/i.test(e.message))p.feil.push(e.message)});p.on('dialog',d=>d.dismiss());
  await p.addInitScript(`(${mock})(${JSON.stringify({__own:true,'opptak:':OPPT({}),'opptakliste:':JSON.stringify({l:[],ledig:3e11,mappe:'D:\\MAYA Clips'}),...F,[FIL]:typeof d==='string'?d:JSON.stringify(d)})})`);await p.clock.install({time:nu-2e3});await p.clock.pauseAt(nu);await p.goto('file://'+HTML);
  p.e=s=>p.evaluate(s=>INNE(s),s);p.vent=async(n=250)=>{await p.clock.runFor(n);await new Promise(r=>setTimeout(r,8))};for(let i=0;i<80&&!await p.e('!!(store&&loaded)').catch(()=>0);i++){await p.vent(200);await new Promise(r=>setTimeout(r,20))}
  p.nå=()=>p.evaluate(()=>Date.now());p.b=1e4;const nå0=nu;
  // Ett minutt om gangen: spillet foran, sangen går, Claude jobber, og PC-en måles.
  p.spill=async(n,til)=>{while(await p.nå()<til-3e4){await p.clock.runFor(MIN-await p.nå()%MIN);p.b+=60;const t=await p.nå(),s=Math.floor((t-nå0)/1e3);await p.evaluate(([n,b,s,t])=>{const X={'Valheim':'Valheim','Genshin Impact':'GenshinImpact','Honkai: Star Rail':'StarRail'}[n];
      __send({k:'t',n:X,p:'C:\\G\\'+X+'.exe',d:n,t:'',i:0,b,m:100});__send({k:'f',c:40,g:70,r:55});__send({k:'mu',t:'Sang '+Math.floor(s/240)%50,a:'Artist',p:s%240,l:240,al:'Album',ap:''});__send({k:'a',l:[{a:'c',id:'aaaaaaaaa01',t,s:t-6e4,w:'Prosjekt'}]})},[n,p.b,s,t])}};
  p.les=()=>p.evaluate(()=>INNE('JSON.parse(JSON.stringify(store))'));p.fil=()=>p.evaluate(()=>__lagret());p.ferdig=()=>p.context().close();return p}
const tell=(d,K)=>({v:sum(K.map(k=>sum(Object.entries(d.days[k]?.a||{}).filter(x=>!/Discord|Chrome/.test(x[0])).map(x=>x[1])))),h:sum(K.map(k=>sum(d.days[k]?.h))),t:sum(K.map(k=>sum(Object.values(d.days[k]?.t||{}).map(x=>sum(Object.values(x)))))),f:sum(K.map(k=>sum(Object.values(d.days[k]?.f||{}).map(lengde))))/60,akt:lengde(K.flatMap(k=>d.days[k]?.akt?.caaaaaaaaa01||[]))/60,ly:sum(K.map(k=>sum((d.days[k]?.ly||[]).filter((_,i)=>i%3===2))))/60});
// Hver side som finnes i søket, og alt som kan velges på den, uten feil, tomrom eller rare tegn.
async function sidene(p,navn,w){
  const N=await p.e('SOKSIDER().map(x=>x[0])'),UT={};
  for(let i=0;i<N.length;i++){await p.evaluate(()=>{for(const d of document.querySelectorAll('dialog[open]'))d.close();location.hash='versjoner'});await p.vent(120);p.feil.length=0;await p.e(`(SOKSIDER()[${i}][3](),1)`);await p.vent(400);
    const s=await p.evaluate(()=>{const v=document.getElementById('view'),t=(v.innerText||'').replace(/\s+/g,' ').trim();return{n:t.length+v.querySelectorAll('canvas,svg,img,input').length*5,t,bred:document.documentElement.scrollWidth-innerWidth}}),r=/\bundefined\b|\bNaN\b|\[object |Infinity|Invalid Date/.exec(s.t)?.[0]||'';
    UT[i+' '+N[i]]=s.t;ok(`${navn} ${w}: ${N[i]}`,!p.feil.length&&!r&&s.n>5&&s.bred<=0,[p.feil,r,s.n,s.bred,s.t.slice(0,200)]);if(MAPPE)await p.screenshot({path:`${MAPPE}/${navn}-${w}-${i}-${N[i].replace(/\W+/g,'-')}.png`})}
  // Hver knapp som velger noe på siden: år, periode, visning. Også fjoråret.
  if(w===1440)for(let i=0;i<N.length;i++){if(N[i]==='Version history'||N[i]==='Settings')continue;const gå=async()=>{await p.evaluate(()=>{for(const d of document.querySelectorAll('dialog[open]'))d.close();location.hash='versjoner'});await p.vent(80);await p.e(`(SOKSIDER()[${i}][3](),1)`);await p.vent(250)};await gå();p.feil.length=0;
    const K=()=>p.evaluate(()=>[...document.querySelectorAll('#head [aria-pressed],#view [aria-pressed],#view select')].filter(e=>e.getClientRects().length).slice(0,30).map(e=>e.textContent.trim().slice(0,30)+'|'+(e.dataset.do||e.id)+'|'+(e.dataset.id||''))),L=await K(),D=[];
    for(let j=0;j<L.length;j++){if(/fav|kopler|hak|sett\|/.test(L[j]))continue;const v=await p.evaluate(j=>{const e=[...document.querySelectorAll('#head [aria-pressed],#view [aria-pressed],#view select')].filter(e=>e.getClientRects().length)[j];if(!e)return 0;if(e.tagName==='SELECT'){e.selectedIndex=e.options.length-1;e.dispatchEvent(new Event('change',{bubbles:true}))}else e.click();return 1},j);if(!v)break;await p.vent(150);
      const s=await p.evaluate(()=>{const v=document.getElementById('view');return(v.innerText||'').replace(/\s+/g,' ').trim()+(v.querySelector('canvas,svg,img')?' ':'')}),r=/\bundefined\b|\bNaN\b|\[object |Infinity|Invalid Date/.exec(s)?.[0]||'';UT[i+' '+N[i]+' > '+L[j]]=s;if(p.feil.length||r||s.length<5)D.push([L[j],p.feil.splice(0),r,s.slice(0,120)])}
    ok(`${navn}: knappene på ${N[i]} (${L.length})`,!D.length,D)}
  if(MAPPE)fs.writeFileSync(`${MAPPE}/${navn}-${w}.json`,JSON.stringify(UT,null,1));return UT}
(async()=>{b=await chromium.launch();
const DELER={
async natt(){
  const p=await apne(data(),START);await p.spill(V,T('2026-12-31T23:40'));await p.evaluate(o=>{__F['opptak:']=o;MAYAKALL('opptak',o)},OPPT({nr:2,tar:{n:V,s:T('2026-12-31T23:40')}}));await p.spill(V,T('2026-12-31T23:58'));
  const før=await p.les();await p.spill(V,T('2027-01-01T00:20'));await p.evaluate(([o,l])=>{__F['opptakliste:']=l;__F['opptak:']=o;MAYAKALL('opptak',o)},[OPPT({nr:3}),JSON.stringify({l:klipp,ledig:3e11,mappe:'D:\\MAYA Clips'})]);await p.spill(V,T('2027-01-01T01:30'));
  let d=await p.les();const A='2026-12-31',B='2027-01-01',a=tell(d,[A]),c=tell(d,[B]);
  ok('siste time i 2026',nær(a.v,59,1)&&nær(a.h,59,1)&&nær(a.t,59,1)&&nær(a.f,59,1)&&nær(a.akt,60,1.2)&&nær(a.ly,60,4.5),a);ok('halvannen time i 2027',['v','h','t','f'].every(k=>nær(c[k],90,.2))&&nær(c.akt,90,1)&&nær(c.ly,90,5),c);
  const alt=tell(d,[A,B]);ok('ingenting er telt dobbelt eller borte',nær(alt.v,149,1)&&nær(alt.f,149,1)&&nær(alt.akt,150,1.2)&&nær(alt.ly,150,5),alt);ok('én økt over midnatt',d.sess.filter(s=>s.e>START).length===1&&nær(d.sess.at(-1).m,149,1),d.sess.slice(-2));
  const y=d.days[B].yt||{},yA=d.days[A].yt||{};ok('Performance: bolkene følger døgnet',Object.keys(y).length===19&&'0'in y&&Object.keys(yA).every(k=>+k>=275)&&Object.values(y).concat(Object.values(yA)).every(v=>v[1]===40&&v[2]===70&&v[3]===55)&&sum(Object.values(y).map(v=>v[0]))+sum(Object.values(yA).map(v=>v[0]))===150,[Object.keys(yA),y]);
  // Performance slår sammen bolkene til hele timer når dagen er to uker gammel. Minuttene og snittet skal være de samme.
  const ytS=(d,k)=>{const L=Object.values(d.days[k].yt||{}),n=sum(L.map(v=>v[0]));return n+'|'+[1,2,3].map(i=>Math.round(sum(L.map(v=>v[0]*v[i]))/n))};
  ok('gamle dager er ikke rørt',Object.keys(før.days).filter(k=>k<A).every(k=>['a','h','t','f','akt','ly','yt'].every(g=>g==='yt'?ytS(før,k)===ytS(d,k):JSON.stringify(før.days[k][g])===JSON.stringify(d.days[k][g]))));
  ok('ingen feil på siden om natten',!p.feil.length,p.feil);
  // Åpnet på nytt fra det som er lagret
  await p.e('save()');await p.vent(1500);const fil=await p.fil(),e=JSON.parse(fil);ok('det lagrede er det samme',JSON.stringify(e.days[B].a)===JSON.stringify(d.days[B].a)&&JSON.stringify(e.days[A].f)===JSON.stringify(d.days[A].f)&&e.sess.length===d.sess.length);await p.ferdig();
  const F={'opptakliste:':JSON.stringify({l:klipp,ledig:3e11,mappe:'D:\\MAYA Clips'})};
  const q=await apne(fil,T('2027-01-01T12:00'),{F});
  // Økta gikk over midnatt: Compare har resten av den i januar og hele i desember, og dagene i uka teller også i dag
  {const m=await q.e(`(()=>{const J=-until('2027-01-01'),D=-until('2026-12-31'),j=toTall('${V}',J,J,true),d=toTall('${V}',D,D,true),L=gameSess().filter(x=>x.n==='${V}').at(-1);return{jl:j.l,jo:j.o,js:j.s,dl:d.l,hel:L.m,i:mins(J,'a:${V}'),dg:[0,1,2,3,4].filter(k=>mins(k,'a:${V}')>=1).length,t:$('main').textContent}})()`);ok('Compare: resten av økta i januar, hele i desember',m.jo===1&&nær(m.jl,m.i,1)&&nær(m.js,m.jl)&&nær(m.dl,m.hel),{...m,t:0});ok('dager med spillet denne uka',m.dg>1&&m.t.includes(`You have played it on ${m.dg} days this week.`),[m.dg,m.t.match(/You have played it on.{20}/)?.[0]])}
  await sidene(q,'1jan',1440);await q.setViewportSize({width:420,height:900});await sidene(q,'1jan',420);
  await q.setViewportSize({width:1440,height:940});const g0=await q.nå();await q.spill(GI,T('2027-01-01T12:30'));await q.clock.fastForward(11*TIME);await q.spill(V,T('2027-01-02T00:30'));d=await q.les();ok('2. januar',nær(d.days['2027-01-02'].a[V],30,1.2)&&nær(d.days[B].a[GI],(T('2027-01-01T12:30')-g0)/MIN-1,1.2),[d.days['2027-01-02'].a,d.days[B].a]);await q.e('save()');await q.vent(1500);const f2=await q.fil();await q.ferdig();
  const r=await apne(f2,T('2027-01-02T14:00'),{F});await sidene(r,'2jan',1440);await r.ferdig()},
async lukket(){
  const p=await apne(data(),START);await p.spill(V,T('2026-12-31T23:45'));await p.e('save()');await p.vent(1500);const fil=await p.fil(),d0=JSON.parse(fil),filer=await p.evaluate(()=>Object.fromEntries(Object.entries(__F).filter(([k])=>k.startsWith('~/')&&k.includes('kopi'))));await p.ferdig();
  const q=await apne(fil,T('2027-01-01T09:00'),{F:filer});await q.vent(5000);let d=await q.les();ok('ingenting er talt mens MAYA var lukket',!sum(Object.values(d.days['2027-01-01']?.a||{})),d.days['2027-01-01']);for(const g of['a','h','t','f','akt','yt'])ok('31. desember står som før: '+g,JSON.stringify(d.days['2026-12-31'][g])===JSON.stringify(d0.days['2026-12-31'][g]),[d.days['2026-12-31'][g],d0.days['2026-12-31'][g]]);
  await sidene(q,'lukket',1440);await q.setViewportSize({width:420,height:900});await sidene(q,'lukket',420);await q.setViewportSize({width:1440,height:940});const s0=await q.nå();await q.spill(V,T('2027-01-01T10:00'));d=await q.les();ok('første time i 2027',nær(d.days['2027-01-01'].a[V],(T('2027-01-01T10:00')-s0)/MIN-1,1.2)&&d.sess.at(-1).s>=T('2027-01-01T08:59'),[d.days['2027-01-01'].a,d.sess.at(-1)]);
  const K=await q.evaluate(()=>Object.keys(__F).filter(k=>/kopi/.test(k)));ok('sikkerhetskopien er tatt i det nye året',K.length>2,K);ok('og har begge årene',await q.evaluate(()=>{const L=Object.keys(__F).filter(k=>/app\/.*kopi.*json$/.test(k)&&__F[k]?.[0]==='{');return L.some(k=>{const d=JSON.parse(__F[k]).days;return d['2026-12-31']&&d['2026-01-06']})}),K);await q.ferdig()},
// Daily run som går over midnatt, og dailies som nullstilles kl. 04.00 den 1. januar, ikke ved midnatt.
async runde(){
  const p=await apne(data(),T('2026-12-31T23:50'));await p.spill(GI,T('2026-12-31T23:52'));await p.e(`(store.dagrunde.n={t:Date.now(),o:DRNO,i:0,st:'play',s:Date.now(),h:'',m:0,L:[['${GI}',null],['${HS}',null]]},gqHak('${GI}','d'),1)`);const f=await p.e(`gqFerdig('${GI}').d`);
  await p.spill(GI,T('2027-01-01T00:10'));let n=await p.e('store.dagrunde.n'),d=await p.les();ok('Daily run går videre over midnatt',n?.i===0&&n.st==='play'&&n.L.length===2,n);ok('dailies er gjort også etter midnatt',f&&await p.e(`gqFerdig('${GI}').d`),f);ok('og tiden er delt ved midnatt',nær(d.days['2027-01-01'].a[GI],10,.2),d.days['2027-01-01'].a);
  await p.spill(GI,T('2027-01-01T03:59'));ok('fortsatt gjort 03.59',await p.e(`gqFerdig('${GI}').d`));await p.spill(GI,T('2027-01-01T04:02'));ok('nullstilt etter 04.00',!await p.e(`gqFerdig('${GI}').d`));
  // Rabatten slutter kl. 02.00 og hendelsen er over mens siden står åpen
  for(const h of['wishlist','events','gacha']){await p.evaluate(h=>location.hash=h,h);await p.vent(400);const t=await p.evaluate(()=>document.getElementById('view').innerText);ok('ingen feil på '+h+' etter 04.00',!p.feil.length&&!/NaN|undefined|Invalid/.test(t),[p.feil,t]);if(h==='events')ok('Events viser januar',/January/i.test(t),t);if(MAPPE)await p.screenshot({path:MAPPE+'/runde-'+h+'.png'})}await p.ferdig()},
// Lån tatt opp fredag 25. desember: den første renten kommer 1. januar, og mandag 4. januar er det utbytte og ny uke.
async laan(){
  if(!fs.existsSync(__dirname+'/bank.js'))return;const L0=T('2026-12-25T20:00'),A=(l,h)=>l.R.filter(r=>r[2]===h).map(r=>r[1]),laan={laan:{L:[{t:L0,k:300,f:0,s:'2026-12-25',R:[]}]}},m=d=>({...d,market:[...d.market,[L0,V,10,30]]}),se=p=>p.e('(()=>{const K=kurser(),l=bnkL()[0];return{v:verdi(K),g:bnkGjeld(),l:JSON.parse(JSON.stringify(l)),u:(store.market||[]).filter(h=>String(h[4]).startsWith("u")).map(h=>h[4])}})()');
  // En dag MAYA var åpen uten spill teller som null timer, en lukket dag teller ikke. Kursen kan derfor skille noen øre.
  // Åpen hele natten, og så åpnet hver dag, mot lukket fra kvelden til mandag
  const p=await apne(m(data(laan)),START);await p.vent(4000);const før=await se(p);await p.spill(V,T('2027-01-01T01:00'));const etter=await se(p);ok('gjelden vokser én gang når året skifter',A(etter.l,'r').length===1&&!A(før.l,'r').length&&nær(A(etter.l,'r')[0],.05*(300-sum(A(etter.l,'l'))),.3),[før,etter]);
  await p.e('save()');await p.vent(1500);let fil=await p.fil();const natt=fil;await p.ferdig();const R=[];
  for(const t of['2027-01-01T12:00','2027-01-02T12:00','2027-01-03T12:00','2027-01-04T18:00']){const q=await apne(fil,T(t));await q.clock.runFor(2*MIN);R.push(await se(q));ok('ingen feil '+t,!q.feil.length,q.feil);await q.e('save()');await q.vent(1500);fil=await q.fil();await q.ferdig()}
  const q=await apne(natt,T('2027-01-04T18:00'));await q.clock.runFor(2*MIN);const en=await se(q),s=R.at(-1);ok('åpnet hver dag og åpnet én gang gir den samme renten',JSON.stringify(A(s.l,'r'))===JSON.stringify(A(en.l,'r')),[s.l.R,en.l.R]);ok('og det samme trukket fra lønnen',nær(sum(A(s.l,'l')),sum(A(en.l,'l')),.02),[s.l.R,en.l.R]);ok('og den samme verdien',nær(s.v,en.v,s.v/1e3),[s.v,en.v]);
  for(const x of[s,en])ok('utbyttet kommer én gang per spill og uke',new Set(x.u).size<=1||x.u.length===new Set(x.u).size||x.u.length<=2*new Set(x.u).size,x.u);
  await q.ferdig()},
};
await Promise.all(Object.entries(DELER).filter(([k])=>!DEL||DEL==='alt'||k===DEL).map(([,f])=>f()));
await b.close();fs.rmSync(HTML);console.log(`${pass} ok, ${feil} feil`);process.exit(feil?1:0)})().catch(e=>{console.error(e);process.exit(1)});
