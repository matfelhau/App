// Musikk med lyden av eller på null i Windows teller verken tid eller avspilling (dm:1 fra måleskriptet). Oppdiktede sanger.
const fs=require('node:fs'),les=n=>fs.readFileSync(__dirname+'/'+n+'.js','utf8'),k='2026-12-26';let nok=0,feil=0;
const ok=(n,c,x)=>{c?nok++:feil++;console.log((c?'ok   ':'FEIL ')+n,c?'':JSON.stringify(x))};
const I=les('innst'),start=+new Date(k+'T12:00:00');
function side(){const store={sess:[],days:{[k]:{a:{}}}},h={store,sjNokkel:String,likt:String,moTom(){},key:()=>k,day:()=>store.days[k],from:()=>+new Date(k+'T00:00:00'),MUS:null,HIDE:'x',catOf:()=>'',pauset:false,litenDag(){}};
  const L={};globalThis.localStorage={getItem:n=>L[n]??null,setItem:(n,v)=>{L[n]=String(v)}};
  let f;const om=()=>{f=new Function(...Object.keys(h),'let dirty=false;const likN=String,setInterval=()=>0,loggPluss=(o,i,n)=>{o[i]=(o[i]||0)+n};'+les('lagrealt')+les('lytt')+';return lySett')(...Object.values(h))};om();
  return{store,om,ly:()=>{const L=store.days[k].ly||[],R=[];for(let i=0;i<L.length;i+=3)R.push([store.lytt[L[i]][0],L[i+2]]);return JSON.stringify(R)},hs:()=>store.days[k].hs,f:(t,p,sek,dm=0,x={})=>f({t,a:'A',l:180,p,dm,...x},start+sek*1e3)}}
let s=side();for(let i=0;i<=12;i++)s.f('En',i*15,i*15,1);ok('hel sang med lyden av: ingenting lagres',s.ly()==='[]'&&!s.store.lytt?.length,s.store);
s=side();for(let i=0;i<=12;i++)s.f('En',i*15,i*15);ok('med lyden på teller den som før',s.ly()==='[["En",180]]',s.ly());
s=side();for(let i=0;i<=12;i++)s.f('En',i*15,i*15,i>=4&&i<8?1:0);ok('av midt i: bare det som ble hørt, og samme avspilling',s.ly()==='[["En",120]]',s.ly());
s=side();for(let i=0;i<=12;i++)s.f('En',i*15,i*15,i<10?1:0);ok('på mot slutten: under 30 sekunder',s.ly()==='[["En",30]]'&&s.store.days[k].ly[1]===12*3600+150,s.store.days);
s=side();for(let i=0;i<=11;i++)s.f('En',i*15,i*15,i<11?1:0);ok('på helt til slutt: null sekunder',s.ly()==='[["En",0]]',s.ly());
s=side();s.f('En',30,30);s.f('En',45,45);s.f('To',5,60,1);s.f('To',20,75,1);s.f('Tre',5,90,1);s.f('Tre',20,105);s.f('Tre',35,120);
ok('ny sang med lyden av: den forrige får det den spilte, de stille lagres ikke',s.ly()==='[["En",40],["Tre",15]]',s.ly());ok('og ingen hopp telles av stille sanger',!s.hs(),s.hs());
s=side();for(let i=0;i<=12;i++)s.f('En',i*15,i*15);s.f('En',10,190,1);s.f('En',25,205,1);s.f('En',40,220);s.f('En',55,235);s.f('En',70,250);
ok('sangen om igjen mens lyden er av blir en ny avspilling når den høres',s.ly()==='[["En",180],["En",30]]',s.ly());
s=side();s.f('En',0,0);s.f('En',15,15);s.f('En',15,900,1);s.f('En',30,915,1);s.f('En',45,930);s.f('En',60,945);ok('pause og lyden av etterpå',s.ly()==='[["En",30]]',s.ly());
s=side();for(let i=0;i<=8;i++)s.f('En',600+i*15,i*15,i>3&&i<6?1:0,{ap:'TIDAL'});ok('app som oppgir plassen i listen',+JSON.parse(s.ly())[0][1]<=105&&+JSON.parse(s.ly())[0][1]>=80,s.ly());
s=side();for(let i=0;i<=4;i++)s.f('En',i*15,i*15,undefined);ok('uten svar fra Windows teller den som før',s.ly()==='[["En",60]]',s.ly());
// MAYA starter på nytt mens lyden er av: det stille legges ikke til etterpå, og sangen før regnes ikke som hoppet over.
for(const stille of[0,1]){s=side();for(let i=0;i<=8;i++)s.f('En',i*15,i*15,i<3?0:1);s.om();s.f('En',135,135,stille);s.f('En',150,150);ok('omstart med lyden av, '+(stille?'fortsatt av':'på igjen'),s.ly()===`[["En",${stille?45:60}]]`,s.ly())}
s=side();for(let i=0;i<=3;i++)s.f('En',i*15,i*15);s.f('To',45,90,1);s.om();s.f('To',60,105);s.f('To',75,120);ok('omstart i en ny sang med lyden av',JSON.parse(s.ly())[0][1]===45&&JSON.parse(s.ly())[1][1]<=30&&!s.hs(),[s.ly(),s.hs()]);
s=side();for(let i=0;i<=3;i++)s.f('En',i*15,i*15);s.om();s.f('En',60,60);s.f('En',75,75);ok('omstart med lyden på teller som før',s.ly()==='[["En",75]]',s.ly());
console.log(nok,'ok',feil,'feil');process.exit(feil?1:0);
