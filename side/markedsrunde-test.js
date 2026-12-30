// #254. Etter build.py: node side/markedsrunde-test.js. Alle filer i minnet.
// Fra 2. januar til 31. desember i et skuddår, kl. 18 i Oslo.
const {les,rolig,til}=require('./testhjelp.js'),{chromium}=require(process.env.PLAYWRIGHT||'playwright'),a=require('node:assert/strict');
const html=les('index.html'),sl=html.lastIndexOf('</script>'),mock=les('test.js').split('const mock=')[1].split('const D=')[0].trim().replace(/;$/,'');
const fil='~/AppData/Local/AltMulig/app/data.json',frø=2542028;
let fr=frø;
const trekk=n=>(fr=(Math.imul(fr,1664525)+1013904223)>>>0)%n;
function prøve(){
  const fond='fond:qa';
  function status(){
    const K=kurser(),G=['Alfa','Beta',fond];
    return {H:handler(),d:Object.values(store.mynt.u).flatMap(u=>u.d),saldo:ubrukt(),sum:verdi(K),
      priser:G.map(g=>naa(K,g)),antall:G.map(g=>eier(g)),fond:fnLev().length}
  }
  function daglig({dag,A,B,i}){
    const d=day(Date.now());d.a={...(A?{Alfa:A,Beta:B}:{}),Editor:30};d.h[13]=A+B+30;
    if(key(Date.now())!==dag)throw Error('Feil dato '+key(Date.now()));
    const timer=(+from(pluss(dag,1))-from(dag))/36e5;
    const H=handler().length;
    utbSjekk();krSjekk();
    const K=kurser(),ordre=[];
    if(!i)ordre.push(['Alfa',2],[fond,1]);
    if(i%21===8)ordre.push(['Alfa',.25]);
    if(i%21===15)ordre.push(['Alfa',-.25]);
    for(const [g,n]of ordre)if(!handle(g,n,K))throw Error('Avvist handel '+dag+' '+g);
    if(handle('Alfa',1e9,K)||handle('Alfa',-1e9,K))throw Error('Overtrekk '+dag);
    return {timer,H,ordre,etter:status()}
  }
  async function angre(){
    inValgt=fond;FNDO.fnslett();
    const borte=status();undone();undone=null;
    return {borte,etter:status()}
  }
  async function tilbake(){
    if(!await save())throw Error('Lagring');
    await kopier(store,true);
    const f=KOPIER[1+new Date().getDay()],d=JSON.parse(__F[DIR+f]);
    if(!handle('Alfa',1))throw Error('Ekstra kjøp');
    const før=handler().length;
    if(!await gaaTilbake({f,d,dag:key(Date.now())}))throw Error('Tilbake');
    return {før,etter:status()}
  }
  return {daglig,status,angre,tilbake,lagre:async()=>{if(!await save())throw Error('Kunne ikke lagre');return __F[FILE]}}
}
async function kjør(b){
  const start=Date.parse('2028-01-02T17:00:00Z'),fra='2028-01-01',feil=[];
  let p,dato='',snudd=0,ny=0,tom=0,automatisk=0,utbytte=0,angret=0,skudd=false;
  const åpne=async(t,s)=>{
    p=await b.newPage({timezoneId:'Europe/Oslo',reducedMotion:'reduce'});
    p.on('pageerror',e=>feil.push([dato,e.message]));
    await p.addInitScript('('+mock+')('+JSON.stringify({__own:1,[fil]:s})+')');
    rolig(p);await p.clock.install({time:t});
    await p.route('**/*',r=>r.request().url()==='https://maya.invalid/'?r.fulfill({contentType:'text/html',body:html.slice(0,sl)+'\nwindow.klar=()=>loaded;window.runde=('+prøve.toString()+')();\n'+html.slice(sl)}):r.request().url()==='https://maya.invalid/program/src/web/geist.woff2'?r.fulfill({path:__dirname+'/../program/src/web/geist.woff2'}):r.abort());
    await p.goto('https://maya.invalid/');a.ok(await til(p,()=>p.evaluate(()=>window.klar?.())))
  };
  const nær=(x,y)=>a.ok(Number.isFinite(x)&&x>=0&&Math.abs(x-y)<1e-6,dato+' '+x+' mot '+y);
  let historikk=[];
  function regnskap(S){
    const beholdning={Alfa:0,Beta:0,'fond:qa':0};let sum=1000;
    for(const x of S.d){a.ok(Number.isFinite(x)&&x>=0);sum+=x}
    for(const [t,g,n,k,r,c]of S.H){
      a.ok(Number.isFinite(t)&&t>0&&Number.isFinite(n)&&Number.isFinite(k)&&k>=0&&Object.hasOwn(beholdning,g));
      beholdning[g]+=n;a.ok(beholdning[g]>=-1e-9);
      if(r?.startsWith('u')){a.ok(Number.isFinite(c)&&c>0);if(!n){a.equal(k,c);sum+=c}else a.equal(k,0)}
      else sum-=n*k
    }
    nær(S.saldo,sum);a.equal(S.fond,1);
    Object.values(beholdning).forEach((n,j)=>{nær(S.antall[j],n);const pris=S.priser[j];a.ok(Number.isFinite(pris)&&pris>0);sum+=n*pris});
    nær(S.sum,sum)
  }
  await åpne(start,JSON.stringify({v:1,imported:true,apps:{Alfa:{c:'Spill'},Beta:{c:'Spill'},Editor:{c:'Annet'}},days:{},sess:[],
    nykurs:{d:fra,m:fra,o:fra,kd:fra,t:fra,f:String(frø)},mynt:{d:fra,l:fra,u:{},ug:{Alfa:'c'}},
    fond:[{id:'qa',n:'Eksempel',t:start,S:[{t:start,u:{Alfa:.3,Beta:.4}}]}],
    kjopregel:{Beta:[{e:'c',n:5,naar:'tid',dg:[2],kl:['17:00'],luk:'kjop'}]}}));
  for(let i=0;i<365;i++){
    const dag=new Date(start+i*864e5);dato=dag.toISOString().slice(0,10);const sommer=dato>='2028-03-26'&&dato<'2028-10-29',t=+dag-(sommer?36e5:0);
    if(i)await p.clock.setSystemTime(t);
    if(i%30===0)console.log('dag',i,dato);
    if(dato==='2028-02-29')skudd=true;
    const fri=i>0&&trekk(6)===0,A=fri?0:20+trekk(65),B=fri?0:10+trekk(45);
    if(fri)tom++;
    const {timer,H,ordre,etter:S}=await p.evaluate(o=>window.runde.daglig(o),{dag:dato,A,B,i});
    a.equal(timer,dato==='2028-03-26'?23:dato==='2028-10-29'?25:24);if(timer!==24)snudd++;
    a.equal(H,historikk.length,dato);a.deepEqual(S.H.slice(0,H),historikk,dato);
    const nye=S.H.slice(H),U=nye.filter(h=>h[4]?.startsWith('u')),T=nye.filter(h=>h[4]==='t17:00');
    a.equal(T.length,dag.getUTCDay()===2?1:0,dato);if(T.length){a.equal(T[0][1],'Beta');a.ok(Math.abs(T[0][2]*T[0][3]-5)<.001);automatisk++}
    a.equal(new Set(U.map(h=>h[1])).size,U.length);
    if(dag.getUTCDay()===1&&i>7)a.ok(U.length>=2,dato+' mangler utbytte');
    for(const h of U){a.equal(h[4],'u'+dato);a.equal(dag.getUTCDay(),1);utbytte++}
    a.deepEqual(nye.filter(h=>!h[4]).map(h=>h.slice(1,3)),ordre);a.equal(nye.length,ordre.length+U.length+T.length);
    historikk=S.H;regnskap(S);
    if(i%35===12){
      const {borte,etter}=await p.evaluate(()=>window.runde.angre());
      a.equal(borte.fond,0);a.equal(borte.antall[2],0);a.equal(borte.H.length,H+nye.length+1);a.deepEqual(etter,S);angret++
    }
    if(i===182){const {før,etter}=await p.evaluate(()=>window.runde.tilbake());a.equal(før,historikk.length+1);a.deepEqual(etter,S)}
    if(i%7===6||i===364){
      const s=await p.evaluate(()=>window.runde.lagre());a.deepEqual(JSON.parse(s).market,historikk);
      await p.close();await åpne(t,s);ny++;
      const etter=await p.evaluate(()=>window.runde.status());a.deepEqual(etter,S,dato+' omstart')
    }
  }
  a.equal(snudd,2);a.ok(skudd&&tom>0&&angret>0&&utbytte>0&&automatisk===52);a.deepEqual(feil,[]);
  console.log({frø,dato,tom,ny,automatisk,utbytte,angret,handler:historikk.length})
}
(async()=>{const b=await chromium.launch();try{await kjør(b)}finally{await b.close()}})().catch(e=>{console.error('Frø',frø,e);process.exitCode=1});
