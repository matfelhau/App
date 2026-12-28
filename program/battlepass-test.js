// Prøver lesingen av Battle Pass. Uten mappe prøves bare reglene, på tekst som er skrevet av for hånd.
// Med mappe leses også bilder: node program/battlepass-test.js <verktøy> [bilder]
// verktøy: PP-OCRv6_det_small.onnx og PP-OCRv6_rec_small.onnx fra pakken rapidocr 3.10.1 på PyPI, og node_modules med onnxruntime-web 1.20.1. Bildene som tegnes her, er laget for prøven.
// bilder: en mappe med egne skjermbilder, der filnavnet begynner med genshin-<nivå> eller starrail-<nivå>, eller ingen-. Bilder fra andre skal aldri inn i lageret, for det er offentlig.
const fs=require('fs'),path=require('path'),{battlepass,vurder}=require('./src/battlepass.js');
let ok=0,feil=0;const prov=(n,v,mer)=>{v?ok++:feil++;console.log(v?'ok  ':'FAIL',n,v?'':JSON.stringify(mer)??'')};
const l=(t,x,y,b,h)=>({t,x,y,b,h});
const G=(...mer)=>[l('Battle Pass',114,37,185,44),l('BEP 780/1000',475,155,165,32),l('Weekly Limit: 3400/10000',694,153,240,30),l('Time Remaining: 12 day(s) 5 hr(s)',1395,155,310,30),l('UID: 700000001',1779,1049,124,22),l('28',300,500,40,24),...mer];
const S=(...mer)=>[l('Nameless Honor',100,30,220,40),l('Ends in 20d 3h',300,150,180,26),l('440/800',300,190,110,26),l('Weekly EXP Limit',900,190,210,26),l('5,600/8,000',1130,190,130,26),l('21',300,600,30,22),...mer];
const gn=x=>battlepass(x)?.nivaa??null;

prov('Genshin, nivået i samme linje',gn(G(l('BP Level 27',170,141,215,51)))===27);
prov('Genshin, nivået som egen linje ved siden av',gn(G(l('BP Level',170,150,130,36),l('27',330,141,50,51)))===27);
prov('Genshin, uten mellomrom',gn(G(l('BPLevel0',170,141,215,51)))===0);
prov('Genshin, poeng, uke og tid igjen',JSON.stringify(battlepass(G(l('BP Level 27',170,141,215,51))))===JSON.stringify({spill:'Genshin Impact',nivaa:27,maks:50,poeng:780,avPoeng:1000,uke:3400,avUke:10000,igjenMin:12*1440+300}),battlepass(G(l('BP Level 27',170,141,215,51))));
prov('Genshin, «reaching BP Level 30» på Story er ikke nivået',gn(G(l('Unlocked by reaching BP Level 30',170,141,400,40)))===null);
prov('Genshin, «BP Level 30 required» er heller ikke det',gn(G(l('BP Level 30 required',170,141,400,40)))===null);
prov('Genshin, Story sammen med det ekte nivået',gn(G(l('BP Level 27',170,141,215,51),l('Unlocked by reaching BP Level 30',170,700,400,40)))===27);
prov('Genshin, uten BEP sies ingenting',gn([l('BP Level 27',170,141,215,51)])===null);
prov('Genshin, tallet ble ikke lest',gn(G(l('BP Level',170,150,130,36)))===null);
prov('Genshin, over høyeste nivå',gn(G(l('BP Level 72',170,141,215,51)))===null);
prov('Genshin, to nivåer på samme side',gn(G(l('BP Level 27',170,141,215,51),l('BP Level 28',170,241,215,51)))===null);
prov('Star Rail, tallet til venstre for Ends in',gn(S(l('29',200,140,70,70)))===29);
prov('Star Rail, poeng, uke og tid igjen',JSON.stringify(battlepass(S(l('29',200,140,70,70))))===JSON.stringify({spill:'Honkai: Star Rail',nivaa:29,maks:70,poeng:440,avPoeng:800,uke:5600,avUke:8000,igjenMin:20*1440+180}),battlepass(S(l('29',200,140,70,70))));
prov('Star Rail, tallet i belønningsraden er ikke nivået',gn(S())===null);
prov('Star Rail, uten Weekly EXP Limit',gn(S(l('29',200,140,70,70)).filter(x=>!/Weekly/.test(x.t)))===null);
prov('Star Rail, 5600/8000 er ikke poengene',gn([...S(l('29',200,140,70,70)).filter(x=>x.t!=='440/800'),l('5600/8000',1130,190,130,26)])===null);
prov('Star Rail, to like store tall',gn(S(l('29',200,140,70,70),l('30',100,140,70,70)))===null);
prov('et vanlig bilde fra et spill',gn([l('27',10,10,30,30),l('Quest completed',100,10,200,30)])===null);
prov('ingen tekst',gn([])===null&&gn(null)===null);
prov('UID er aldri med',!JSON.stringify(battlepass(G(l('BP Level 27',170,141,215,51)))).includes('700000001'));
const D=864e5,nå=1e12,sv=(nivaa,igjenMin=10*1440)=>({nivaa,igjenMin}),hva=(s,f)=>vurder(s,f,nå)?.hva;
prov('første gang foreslås det',hva(sv(15),null)==='foreslaa');
prov('høyere nivå foreslås',hva(sv(15),{nivaa:14,slutt:nå+10*D})==='foreslaa');
prov('samme nivå endrer ingenting',hva(sv(15),{nivaa:15,slutt:nå+10*D})==='likt');
prov('lavere nivå i samme pass må sees over',hva(sv(5),{nivaa:15,slutt:nå+10*D})==='spor');
prov('lavere nivå i et nytt pass er greit',hva(sv(2,40*1440),{nivaa:45,slutt:nå+D})==='nytt'&&hva(sv(2,null),{nivaa:45,slutt:nå-D})==='nytt');
prov('over det som er skrevet inn som høyeste',hva(sv(60),{nivaa:49,maks:50})==='spor');
prov('sluttdatoen følger av tiden som er igjen',vurder(sv(15),null,nå).slutt===nå+10*D);

async function bilder(verk,mappe){
  const{chromium}=require('playwright'),ort=require(path.resolve(verk,'node_modules/onnxruntime-web'));
  const O=await require('./src/lesbilde.js')({ort,finn:fs.readFileSync(path.join(verk,'PP-OCRv6_det_small.onnx')),les:fs.readFileSync(path.join(verk,'PP-OCRv6_rec_small.onnx')),traader:4}),b=await chromium.launch(),p=await b.newPage();
  const piksler=async(fil)=>{const r=await p.evaluate(async u=>{const i=await createImageBitmap(await(await fetch(u)).blob()),c=new OffscreenCanvas(i.width,i.height),x=c.getContext('2d');x.drawImage(i,0,0);const d=x.getImageData(0,0,i.width,i.height).data;for(let k=0;k<d.length;k+=4){const r=d[k];d[k]=d[k+2];d[k+2]=r}let s='';for(let k=0;k<d.length;k+=32768)s+=String.fromCharCode(...d.subarray(k,k+32768));return{w:i.width,h:i.height,d:btoa(s)}},'data:image/png;base64,'+fil.toString('base64'));return{...r,d:Buffer.from(r.d,'base64')}};
  const T=(t,x,y,s)=>`<div style="left:${x}px;top:${y}px;font-size:${s}px">${t}</div>`;
  const tegn=async(w,h,inn)=>{await p.setViewportSize({width:w,height:h});await p.setContent(`<style>body{margin:0;overflow:hidden;background:linear-gradient(#2b3350,#59607a);color:#fff;font-family:sans-serif}main{width:1920px;height:1080px;position:relative;transform-origin:0 0;transform:scale(${w/1920})}div{position:absolute;white-space:nowrap}</style><main>${inn}</main>`);return piksler(await p.screenshot())};
  const uid=T('UID: 700000001',1770,1045,16),gen=n=>T('Battle Pass',120,40,34)+T('BP Level',180,150,30)+T(n,330,140,46)+T('BEP 780/1000',480,158,24)+T('Weekly Limit: 3400/10000',700,158,20)+T('Time Remaining: 12 day(s) 5 hr(s)',1400,158,20)+uid,hsr=n=>T('Nameless Honor',120,40,34)+T(n,180,130,72)+T('Ends in 20d 3h',300,140,22)+T('440/800',300,180,22)+T('Weekly EXP Limit',900,180,22)+T('5600/8000',1130,180,22)+[1,2,3,4].map(i=>T(i+20,300*i,600,22)).join('')+uid;
  for(const[w,h]of[[1280,720],[2560,1440]])for(const[navn,lag,N]of[['Genshin',gen,[0,8,27,50]],['Star Rail',hsr,[5,20,29,70]]])for(const n of N){const L=await O.les(await tegn(w,h,lag(n)));prov(`tegnet ${navn}, nivå ${n}, ${w}x${h}`,gn(L)===n,L.map(x=>x.t))}
  prov('tegnet Story-side gir ingenting',gn(await O.les(await tegn(1920,1080,T('BEP 780/1000',480,158,24)+T('Unlocked by reaching BP Level 30',400,500,30))))===null);
  const L=await O.les(await tegn(1920,1080,gen(27)),[0,100,1920,100]);prov('et utsnitt gir plassen i hele bildet',L.length>3&&L.every(x=>x.y>=100&&x.y<200)&&!L.some(x=>/UID/.test(x.t)),L);
  for(const f of mappe?fs.readdirSync(mappe).filter(f=>/\.(png|jpe?g|webp)$/i.test(f)).sort():[]){const m=/^(genshin|starrail)-(\d+)|^ingen-/.exec(f);if(!m)continue;const t=Date.now(),L=await O.les(await piksler(fs.readFileSync(path.join(mappe,f)))),s=battlepass(L),v=m[1]?s?.nivaa===+m[2]&&s.spill===(m[1]==='genshin'?'Genshin Impact':'Honkai: Star Rail'):!s;prov(`${f} (${Date.now()-t} ms)`,v,[s,L.filter(x=>!/UID/i.test(x.t)).map(x=>[x.t,x.x,x.y,x.b,x.h])]);if(v&&s)console.log('     ',JSON.stringify(s))}
  await b.close();await O.slutt();
}
(async()=>{if(process.argv[2])await bilder(process.argv[2],process.argv[3]);console.log(ok,'ok',feil,'feil');process.exit(feil?1:0)})().catch(e=>{console.error(e);process.exit(1)});
