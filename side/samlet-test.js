// Det ett team ikke ser alene: klokka som stilles tilbake mens musikken og sakene venter på nettet, og servere og verktøy som er åpne. Alt er oppdiktet. Kjør etter build.py: node side/samlet-test.js
const fs=require('fs'),K=fs.readFileSync(__dirname+'/veiene-test.js','utf8'),slutt=K.indexOf('\n',K.indexOf('const lukk='))+1,AsyncF=Object.getPrototypeOf(async()=>{}).constructor;
// Noen få navn må kunne byttes ut i prøven.
const hode=K.slice(0,slutt).replace("'/index.html','utf8')","'/index.html','utf8').replace(/const (skAlle|skVises|skRep)=/g,'let $1=')");if(!hode.includes("skVises"))throw Error('veiene-test.js er endret');
const NY=String.raw`
const TIME=36e5,NU=NÅ;b=await chromium.launch();
{const p=await apne(data({lytt:[[NU-9e5,'Ember Row','Slow Lights','Harbour'],[NU-6e5,'Ember Row','North','Harbour']],lister:[{id:'l1',n:'Mix',s:[['Slow Lights','Ember Row','Harbour']]}]}),{hash:'musikk',w:1280});await p.vent(500);
  await p.e('(()=>{window.__N=[];const r=desk.fs.readFile;desk.fs.readFile=async(f,...x)=>{if(/^(artist|album|sangomslag|omslag|sjanger|aisaker)/.test(f)){__N.push(f);throw Error("NETT: nett")}return r(f,...x)};artNeste=()=>"Ember Row";albNeste=()=>["Ember Row","Harbour"];albLes=async()=>{__N.push("album");throw Error("NETT: nett")};sjNeste=()=>({k:"ember row",a:"Ember Row",m:1,A:new Set})})()');
  const kall=(f,t)=>p.e('(async t=>{__N.length=0;'+f+';for(let i=0;i<30;i++)await null;return __N.length})('+t+')');
  // Først venter det som det skal rett etter en feil. Så er klokka stilt en time (eller sju) tilbake, og tidspunktet ligger for langt fram.
  for(const[n,f,nær,fjern]of[
    ['bildet av artisten','artGang=false;artVent=t;await hentArtist()',6e4,TIME],['albumet','albGang=false;albVent=t;await hentAlbum()',6e4,TIME],['sjangeren','sjGang=false;sjVent=t;await hentSjanger()',6e4,TIME],
    ['sakene på GitHub','skBaker=false;SKBAK.clear();skVelg=()=>({r:"eksempel/lager"});skAlle=()=>[];skRep=async()=>{};skBakT=t;await skBak()',18e5,2*TIME],['ett lager på GitHub','skBaker=false;skBakT=0;SKBAK.clear();SKBAK.set("eksempel/lager",t);await skBak()',6e5,30*TIME]]){
    const a=await p.vent(0).then(()=>kall(f,NU+nær)).catch(e=>e.message),c=await kall(f,NU+fjern).catch(e=>e.message);ok('klokka stilt tilbake, hentes igjen: '+n,a===0&&c>0,[a,c])}
  // Et lager som ikke finnes (404), spørres det om én gang i døgnet, ikke hver gang runden går. En time fram i tid er fortsatt innenfor.
  const D4=await p.e('(async()=>{const r=desk.fs.readFile;let n=0;desk.fs.readFile=async(f,...x)=>{if(f.startsWith("aisaker:")){n++;throw Error("NETT: 404")}return r(f,...x)};skBaker=false;skBakT=0;SKBAK.clear();for(let i=0;i<5;i++){await skBak();skBakT=0}desk.fs.readFile=r;return n})()');ok('et lager som ikke finnes, spørres det om bare én gang',D4===1,D4);
  const K=await p.e('(()=>{const M=new Map([["a",[Date.now()+3e6,1]],["b",[Date.now()+7*36e5,1]],["c",[Date.now()-1,1]]]);return["a","b","c","d"].map(k=>koVenter(M,k))})()');ok('den som feilet, venter for seg, men ikke for alltid',K.join()==='true,false,false,false',K);
  // Servere og verktøy er ikke spill, heller ikke mens de er åpne.
  await p.e('bibSett('+JSON.stringify([{b:'Steam',id:'1',n:'Valheim',d:'D:\\S\\steamapps\\common\\Valheim'},{b:'Steam',id:'2',n:'Valheim Dedicated Server',d:'D:\\S\\steamapps\\common\\Valheim dedicated server'},{b:'Steam',id:'3',n:'Palworld Dedicated Server',d:'D:\\S\\steamapps\\common\\PalServer'},{b:'Steam',id:'4',n:'Glasshouse Dedicated Server',d:'E:\\Egen\\Glass'},{b:'Steam',id:'5',n:'Lantern',d:'D:\\S\\steamapps\\common\\Lantern'},{b:'Steam',id:'6',n:'Lantern Dedicated Server',d:'D:\\S\\steamapps\\common\\Lantern'},{b:'Steam',id:'7',n:'Hollow Bay Soundtrack',d:'D:\\S\\steamapps\\common\\Hollow Bay'}])+')');
  const W=async(n,p1)=>(await p.e('whoProg('+JSON.stringify({n,p:p1,d:'',u:true})+')')).join('|'),R='D:\\S\\steamapps\\common\\';
  for(const[navn,n,f,vil]of[['server med navnet i mappen','valheim_server',R+'Valheim dedicated server\\valheim_server.exe','Annet'],['server der bare Steam vet navnet','PalServer-Win64-Shipping-Cmd',R+'PalServer\\Pal\\Binaries\\Win64\\PalServer-Win64-Shipping-Cmd.exe','Annet'],['server i en egen mappe','glass','E:\\Egen\\Glass\\glass.exe','Annet'],['spillet selv','valheim',R+'Valheim\\valheim.exe','Spill'],['spill som deler mappe med serveren','lantern',R+'Lantern\\lantern.exe','Spill'],['spill der bare musikken er i listen','hollow',R+'Hollow Bay\\hollow.exe','Spill']]){const v=await W(n,f);ok(navn+': '+vil,v.endsWith('|'+vil),v)}
  ok('ingen feil på siden',!p.feil.length,p.feil);
  await b.close();console.log(pass,'ok',feil,'feil');process.exit(feil?1:0)}
`;
new AsyncF('require','__dirname','process',hode+NY)(require,__dirname,process).catch(e=>{console.log('FAIL',e.stack.slice(0,900));process.exit(1)});
