// Kjør med node side/startlukk-test.js. Bruk den virkelige sluttmeldingen og klokken i måleskriptet.
const fs=require('node:fs'),a=require('node:assert/strict'),{chromium}=require(process.env.PLAYWRIGHT||'playwright'),{rolig,til}=require('./testhjelp');
const les=n=>fs.readFileSync(__dirname+'/'+n,'utf8'),mock=les('test.js').split('const mock=')[1].split('const D=')[0].trim().replace(/;$/,'').replace('onQuit(){}','onQuit(f){window.slutt=f}');
const F='~/AppData/Local/AltMulig/app/data.json',K=F.replace('data.json','data-kopi.json'),adr='https://maya.invalid/';
const fil=JSON.stringify({days:{},sess:[],apps:{},imported:true,v:1,utg:'0.6.3',planfl:{d:'2026-12-31',f:{}}});
const html=les('index.html').replaceAll("location.protocol==='app:'","location.protocol=='https:'").replace('if(!t&&fast&&!undo)',"if(t?.startsWith?.('Updated to '))window.oppdatert=t;if(!t&&fast&&!undo)").replace('</script></body>',()=>`
window.klar=()=>loaded&&!!child;
window.mål=()=>__send({k:'t',n:'notepad',d:'Notepad',p:'C:/notepad.exe',t:'',i:0,m:0});
window.vent=()=>saving;
window.les=()=>litenLes(__F[FILE],JSON.parse(__F[FILE]));
window.minutter=()=>store.days[key(Date.now())]?.a?.Notepad;
</script></body>`);
(async()=>{
 const b=await chromium.launch();
 try{
   for(const ms of [500,2000,5000,60000]){
     const p=await b.newPage({timezoneId:'Europe/Oslo'}),feil=[];
     p.on('pageerror',e=>feil.push(e.message));
     await p.route('**/*',r=>r.request().url()===adr?r.fulfill({contentType:'text/html; charset=utf-8',body:html}):r.request().url()===adr+'program/src/web/geist.woff2'?r.fulfill({path:__dirname+'/../program/src/web/geist.woff2'}):r.abort());
     await p.addInitScript('('+mock+')('+JSON.stringify({__own:1,[F]:fil})+');localStorage.setItem("altmulig-versjon","0.6.3")');
     rolig(p);await p.clock.install({time:new Date('2027-01-01T12:00:00+01:00')});
     await p.goto(adr);
     a.ok(await til(p,()=>p.evaluate(()=>window.klar?.())));
     a.equal(await p.evaluate(k=>__F[k],K),fil);
     a.match(await p.evaluate(()=>window.oppdatert),/^Updated to 0\.6\.4$/);
     await p.evaluate(()=>mål());
     if(ms===60000){
       // Brå stopp uten onQuit. Første minutt skal allerede være på disken.
       // Som i minutttakt-test: ingen ekstra lagringer fra tegning mens vi måler.
       await p.evaluate(()=>Object.defineProperty(document,'hidden',{value:true})&&true);
       for(let j=0;j<12;j++){await p.clock.fastForward(5000);await p.evaluate(()=>{mål();return vent()})}
       const d=await p.evaluate(()=>les());await p.close();
       a.equal(d.days['2027-01-01'].a.Notepad,1);a.deepEqual(feil,[]);
       console.log('OK: første minutt på disk uten sluttmelding');continue
     }
     await p.clock.fastForward(ms);
     const [min,d,ok]=await p.evaluate(async f=>{mål();const min=minutter();await slutt();return [min,JSON.parse(__F[f]),__F['lagret:']]},F);
     a.equal(ok,'1');a.equal(d.utg,'0.6.4');a.ok(min>0);a.equal(d.days['2027-01-01'].a.Notepad,Math.round(min*100)/100);
     a.deepEqual(feil,[]);await p.close();
     console.log('OK: kopi, oppdatering og avslutning etter',ms,'ms, minutter',min)
   }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
