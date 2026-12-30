// Klokka på PC-en var feil da noe ble hentet, og er rettet siden. Alt som venter på neste henting, skal hentes likevel. Også: ett spill som ikke svarer, holder ikke igjen de andre. Alt er oppdiktet. Kjør etter build.py: node side/nettklokke-test.js
const fs=require('fs'),K=fs.readFileSync(__dirname+'/veiene-test.js','utf8'),slutt=K.indexOf('\n',K.indexOf('const lukk='))+1,AsyncF=Object.getPrototypeOf(async()=>{}).constructor;
// Noen få navn må kunne byttes ut i prøven.
const hode=K.slice(0,slutt).replace("'/index.html','utf8')","'/index.html','utf8').replace(/const (inSteam|synlige|prId|gkAlle)=/g,'let $1=')");if(!hode.includes('gkAlle'))throw Error('veiene-test.js er endret');
const NY=String.raw`
const AAR=365*864e5,NU=NÅ;b=await chromium.launch();
{const p=await apne(data({onsker:{t:NU,l:[{s:'10',n:'Ember Crown',d:'',e:1,p:9900,f:9900,til:0,h:[]}]},slipp:[{id:'a1',n:'Ember Two',q:'',s:'11',d:'2028-01-01',f:'',fd:''}],slippT:NU}),{hash:'oversikt',w:1280});const kj=f=>p.e('('+f+')()');await kj(()=>{window.__N=[];window.__F={};const r=desk.fs.readFile;desk.fs.readFile=async(f,...x)=>{const k=Object.keys(__F).find(k=>f.startsWith(k));if(/^(steam(pris|navn|pr|prsum|type|eide|vare)|slipp|spillnytt|gratis|hoyobilde):/.test(f)){__N.push(f);const v=k&&__F[k];if(typeof v==='function')return v(f);if(k)return v;throw Error('NETT: nett')}return r(f,...x)};
    window.__spill={id:'g',n:'Ember Crown',m:'',k:[{b:'Steam',id:'10',s:'ok'}],v:null,s:'ok',gb:0,min:60,sist:0}});
  const kall=(f,k,t)=>p.e('(async t=>{__N.length=0;'+f+';await new Promise(r=>queueMicrotask(r));return __N.filter(x=>x.startsWith("'+k+'")).length})('+t+')');
  // Først: like etter en henting skal det ikke spørres på nytt. Så: tidspunktet ligger et år fram.
  for(const[n,k,f]of[
    ['prisene på Wishlist','steampris:','store.onsker.t=t;olnProvd=0;await olnHent()'],['prisene, prøvd uten svar','steampris:','store.onsker.t=0;olnProvd=t;await olnHent()'],['datoene på spill du følger','slipp:','store.slippT=t;slippProvd=0;await hentSlipp()'],
    ['datoene på Events','spillnytt:','gqSpill=()=>["Genshin Impact"];store.evdato={t:{gi:t},l:[],f:{}};evlProvd={};await evlHent()'],['merkene fra Steam','steamtype:','store.steamtype={};inSteam=()=>"12";inVent=t+(t>Date.now()?0:6e5);await inHent()'],['spillene du eier','steameide:','harNokkel=true;eideT=t;await hentEide()'],
    ['gratis spill','gratis:','gratisT=t+(t>Date.now()?0:6e5);await hentGratis()'],['bakgrunnen til HoYoPlay','hoyobilde:','synlige=()=>[{id:"h",n:"Genshin Impact",m:"",k:[{b:"HoYoPlay",id:"hk4e_global",s:"ok"}]}];hoyoVent=0;hoyoSett={hk4e_global:t};await hentHoyo()'],
    ['prestasjonene til ett spill','steampr:','PR={10:{t,st:t,p:[],s:[["a","A","",0,""]],n:[],tall:[],h:[]}};prPaa=true;PRTID.clear();prId=()=>"10";prSe(__spill);await prKo'],['stripene i Library','steamprsum:','PR={};prPaa=true;prId=()=>"10";prSumSist=0;prSumT=t;prSum([__spill])'],
    ['et navn som ikke fantes på Steam','steamnavn:','bildeSteam=()=>undefined;bnLes();bnTell=0;bnVent=0;BNFEIL.clear();BNAVN.set("Ukjent spill",["",t]);await bnFinn({n:"Ukjent spill",k:[]})']]){
    const nyss=await kall(f,k,NU-6e4).catch(e=>e.message),fram=await kall(f,k,NU+AAR).catch(e=>e.message);ok('klokka rettet, hentes igjen: '+n,nyss===0&&fram===1,[nyss,fram])}
  // Steam svarer uten noen priser: da er de gamle ikke nye.
  const t=await kj(async()=>{__F['steampris:']='[]';store.onsker.t=5;olnProvd=0;await olnHent();return store.onsker.t});ok('et svar uten priser regnes ikke som hentet',t===5,t);
  // Størrelsen på spill i køen: ett svar som mangler, skal ikke stoppe resten.
  const S=await kj(async()=>{__F['steamvare:']=f=>{if(f.endsWith(':21'))throw Error('NETT: svar');return'{"gb":7}'};steamId=x=>x.sid;vareGaar=false;delete store.vgb;await hentVare(['21','22','23'].map(sid=>({sid,s:'ikke'})));return store.vgb});ok('ett spill uten svar holder ikke igjen de andre',S?.['22']===7&&S?.['23']===7&&!('21'in S),S);
  const M=await kj(async()=>{__N.length=0;__F['steamvare:']=()=>{throw Error('NETT: nett')};vareGaar=false;delete store.vgb;await hentVare(Array.from({length:15},(_,i)=>({sid:String(30+i),s:'ikke'})));return __N.length});ok('er Steam nede, prøves det bare tre ganger',M<=3,M);
  // Bildene av karakterene: nede nå, men ikke for alltid.
  const B=await kj(async()=>{let n=0;const r=desk.fs.readFile;desk.fs.readFile=async(f,...x)=>{if(f.startsWith('srbilde:')){n++;throw Error('NETT: nett')}return r(f,...x)};svM={P:[{id:'1001'}]};gkAlle=()=>[];await svBHent();const a=n;await svBHent();const b=n;const d=Date.now;Date.now=()=>d()+36e5;await svBHent();Date.now=d;return[a,b,n]});ok('et bilde som ikke kom, prøves igjen, men ikke med en gang',B.join()==='1,1,2',B);
  await b.close();console.log(pass,'ok',feil,'feil');process.exit(feil?1:0)}
`;
new AsyncF('require','__dirname','process',hode+NY)(require,__dirname,process).catch(e=>{console.log('FAIL',e.stack.slice(0,900));process.exit(1)});
