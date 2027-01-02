// node side/dagklokke-test.js etter build.py. Samme lokale klokkeslett i korte, lange og vanlige døgn.
const a=require('node:assert/strict'),les=f=>require('node:fs').readFileSync(__dirname+'/'+f,'utf8');
const html=les('index.html'),sl=html.lastIndexOf('</script>'),mock=les('test.js').split('const mock=')[1].split('const D=')[0].trim().replace(/;$/,'');
function prøve(){
 const feil=[],sjekk=(k,t,v)=>{if(!v)feil.push(k+' '+t)};
 store.apps={Example:{c:'Spill'}};store.fra=+from('2026-01-01');store.pcti='2026-01-01';
 for(const dato of ['2026-03-29','2026-10-25','2026-10-26']){
   const k=-until(dato),h=Array(24).fill(0);h[8]=5;h[12]=60;h[15]=10;
   const a=+new Date(dato+'T12:00:00'),f=(a-from(dato))/1000;
   store.days[dato]={h,a:{Example:75},t:{Example:{8:5,12:60,15:10}},f:{Example:[f,f+3600]}};
   store.pc=[[a,a+36e5]];store.sess=[-1,0,1].map(i=>({n:'Example',s:a+i*36e5,e:a+i*36e5+18e5,m:30}));
   const x=document.createElement('div');x.innerHTML=dagSoyler(k,[]);
   const L=[...x.querySelectorAll('.col')].filter(e=>e.dataset.tip.includes('Without a break')),b=x.querySelector(`.dsyo[data-s="${a}"]`),y=document.createElement('div'),tv=L[0],midt=(parseFloat(tv.style.left)-parseFloat(tv.style.width)/2).toFixed(3);y.innerHTML=dgBand(k,t=>t/24*100);const bb=y.querySelector('.tmb');
   sjekk(dato,'strekk',L.length===1&&L[0].dataset.t==='12');
   sjekk(dato,'bånd',bb?.dataset.tip.includes('12:00 to 13:00')&&bb.style.left==='50%'&&+bb.dataset.s===a);
   sjekk(dato,'stripe',b?.dataset.tip.includes('12:00 to 12:30')&&b.getAttribute('style').includes(midt+'cqw'));
   const pl=x.querySelector('#plot');x.className='dgr';pl.getBoundingClientRect=()=>({left:0,width:800});
   const før=oktBoks;let valgt;dagV=dato;
   try{oktBoks=(_,o)=>valgt=o;dsyOkt({target:b,type:'click',clientX:420,stopPropagation(){},preventDefault(){}})}finally{oktBoks=før}
   sjekk(dato,'trykk',valgt?.s===a);
   if(dato!=='2026-10-26'){
     const vår=dato==='2026-03-29',t=+from(dato)+9000000;
     store.days[dato].f.Example=[5400,12600];
     const L=zbKlokke(k);
     sjekk(dato,'delt bånd',L.length===2&&L[0].e===L[1].s&&L[1].a===(vår?3:2)*3600&&L[0].m+L[1].m===120);
     sjekk(dato,'time 02',dagTreff(k,2,[t,t+36e5])===!vår);
     if(!vår)sjekk(dato,'andre 02:30',dagPunkt(k,2.5,t+36e5)===t+36e5)
   }
   sjekk(dato,'hele døgnet',dagSek(k,24)===(+dayAt(k-1)-dayAt(k))/1000)
 }
 // Fire helgedager fra før, lørdagen medregnet. Bare fra 05.00 blir det en femte.
 const klokke=Date.now;
 try{
   for(const dato of ['2026-03-29','2026-10-25','2026-10-18']){
     Date.now=()=>+from(pluss(dato,1));
     const økt=(j,h)=>({s:+new Date(pluss(dato,-j)+'T'+h+':00')});
     for(const h of ['04:30','04:59','05:00','05:30']){
       const L=[1,7,8,14].map(j=>økt(j,'18:30')),p=pleierBegynne([...L,økt(0,h)]);
       sjekk(dato,'første økt '+h,h<'05:00'?p===null:p?.m===1110&&p.h===1110&&p.u===null)
     }
     const U=pleierBegynne([1,2,3,4,5].map(j=>økt(j,'18:30')).concat(økt(6,'04:59')));
     sjekk(dato,'søndag før mandag',U?.u===null)
   }
 }finally{Date.now=klokke}
 return feil
}
(async()=>{
 const b=await require(process.env.PLAYWRIGHT||'playwright').chromium.launch();
 try{
  const p=await b.newPage({timezoneId:'Europe/Oslo'});
  await p.addInitScript('('+mock+')('+JSON.stringify({__own:1,'~/AppData/Local/AltMulig/app/data.json':JSON.stringify({days:{},sess:[],apps:{},imported:true})})+')');
  await p.clock.install({time:new Date('2026-12-28T12:00:00Z')});
  await p.route('**/*',r=>r.request().url()==='https://maya.invalid/'?r.fulfill({contentType:'text/html',body:html.slice(0,sl)+'\nglobalThis.klar=()=>loaded;globalThis.prøve='+prøve.toString()+';\n'+html.slice(sl)}):r.abort());
  await p.goto('https://maya.invalid/',{timeout:90000});await p.waitForFunction(()=>globalThis.klar?.());
  a.deepEqual(await p.evaluate(()=>globalThis.prøve()),[]);console.log('OK: strekk, bånd, klikk og døgnlengde i tre døgn')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
