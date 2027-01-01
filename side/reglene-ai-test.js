// Reglene for utseendet på AI-siden med Team og sjefen, Torn, PC time og Performance: ingenting går utenfor kanten, bare navn kan kuttes, og da står hele navnet når du peker, valgene står i ro når du bytter, og det som var der sist, står der med en gang. 1400, 1000 og 760 bredt, lyst og mørkt, med mye og nesten ingen data. Alt er oppdiktet. Kjør etter build.py: node side/reglene-ai-test.js
// Hjelperne er de samme som i aisiden-test.js (siden og chattene), torn-test.js (svarene fra Torn) og reglene-test.js (målingen).
const fs=require('fs'),les=f=>fs.readFileSync(__dirname+'/'+f,'utf8').replace(/\r\n/g,'\n'),bit=(f,a,b)=>{const s=les(f),i=s.indexOf(a),j=s.indexOf(b,i);if(i<0||j<0)throw Error(f+' er endret: '+(i<0?a:b));return s.slice(i,j)};
const hode=bit('aisiden-test.js','const{chromium}','await Promise.all(['),svar=bit('torn-test.js','const T=(t,o={})','const bar=').replace('const T=','const TORN='),maal=bit('reglene-test.js','const MAAL=()=>','const SIDENE=');
const kode=hode+`
${svar}
${maal}
const SPILL=['S.T.A.L.K.E.R. 2: Heart of Chornobyl Ultimate Edition','Valheim','Hades II','Genshin Impact'],LANGT='Adobe Premiere Pro 2026 with a very long name';
const D2=JSON.parse(JSON.stringify(days)),sess=[],pc=[];let i=0;for(const d in D2){const D=D2[d],s=+new Date(d+'T18:00:00+01:00');SPILL.forEach((n,j)=>{if((i+j)%3)D.a[n]=30+(i*7+j*13)%90});D.a.Discord=40;D.a[LANGT]=20+i%50;D.yt={};for(let k=96;k<250;k++)D.yt[k]=[20,20+k*i%50,10+(k*3+i)%80,40];D.h=D.h.map((_,h)=>h>9&&h<23?20+h*i%35:0);sess.push({n:SPILL[i%4],s,e:s+5e6,m:83});pc.push([s-2e7,s+1.2e7]);i++}
const APPS={Claude:{c:'AI'},ChatGPT:{c:'AI'},'Visual Studio Code':{c:'Arbeid'},Discord:{c:'Prat'},[LANGT]:{c:'Lage'},...Object.fromEntries(SPILL.map(n=>[n,{c:'Spill'}]))};
const C='cbbbbbbbb0001',NAVN=[...SPILL,LANGT,...L.map(r=>r.tit||r.n||'')].filter(Boolean);
const F=(lite,k)=>({'torninfo:':INFO,'torngraf:30':GRAF,'tornvarer:':'["AK-47"]','torn:':TORN(NU,lite?{o:null,bs:null,ws:null}:{p:{w:12345678901,p:212},r:{til:'United Kingdom',hvordan:'Airstrip',fra:NU/1e3-600,an:NU/1e3+9e3,igjen:9e3}}),
 'sjefbruk:':JSON.stringify({W:{c:{h:20,d:10},x:{h:5,d:25}},f:true,N:{c:3,x:1},H:{},S:{},I:[]}),'sjef:':lite?'[]':JSON.stringify([{w:'My game',k,paa:true,n:2,id:k==='s'?'':C,ser:'',vent:0,V:[],G:k==='s'?[]:[C],spor:false,grunn:'',H:[]}])});
const PILLE=()=>{const b=document.querySelector('#head [data-do=lagsjef]');if(!b)return null;const r=b.getBoundingClientRect(),K=[...b.children].map(e=>e.getBoundingClientRect()).filter(x=>x.width),pil=b.lastElementChild.getBoundingClientRect().width,h=document.querySelector('#head').getBoundingClientRect(),n=document.querySelector('#head h1').getBoundingClientRect();return{tekst:b.innerText.trim(),inni:pil>=14&&[...b.children].every(e=>e.scrollWidth<=e.clientWidth+1||e.matches('svg,.lt-kl'))&&K.every(x=>x.left>=r.left&&x.right<=r.right),fri:K.every((x,i)=>!i||x.left>=K[i-1].right),kant:[...document.querySelectorAll('#head .ctl .bt')].every(e=>e.getBoundingClientRect().right<=h.right)}};
const{framme}=require('./testhjelp.js');
await Promise.all([[1400,0,0],[1000,1,0],[760,0,0],[1400,1,1],[1000,0,1],[760,1,1]].map(async([w,m,lite])=>{
 const hva=w+(m?' mørkt':' lyst')+(lite?' nesten tomt':''),p=await apne({w,h:950,mork:!!m,...(lite?{svar:{st:'ok',L:L.slice(0,1)},data:{days:{[dag(0)]:days[dag(0)]}}}:{data:{days:D2,sess,pc,apps:APPS,skyteam:true}})});
 const se=async n=>{const x=await p.evaluate(MAAL);ok(n+' '+hva+': ingenting går utenfor kanten',x.bred<=1,x.bred);
  // Et navn kan være kuttet når hele navnet står ved peking. Tekstene Mathias har skrevet selv, er ikke på disse sidene.
  const K=x.K.filter(k=>k[3]==='UTEN'||/\\.bt\\b/.test(k[1]));ok(n+' '+hva+': alt som er kuttet, står helt når du peker',!K.length,K);ok(n+' '+hva+': det sist hentede vises, ikke bare at MAYA leter',!x.hent,x.hent);return x};
 const hopp=async h=>{await p.evaluate(h=>location.hash=h,h);await p.vent(1200)},sted=s=>p.evaluate(s=>[...document.querySelectorAll(s)].filter(e=>e.offsetWidth).map(e=>{const r=e.getBoundingClientRect();return[Math.round(r.left),Math.round(r.top),Math.round(r.width)].join()}).join(' '),s);
 // Programmet svarer først når siden er lastet, så svarene legges inn før den lastes på nytt.
 await p.addInitScript(F=>Object.assign(__F,F),F(lite,'c'));await p.reload();await p.vent(21000);
 for(const f of['ainaa','aipro','aitid']){await _th.aiTil(p,f);await p.vent(800);await se('AI '+f)}
 for(const f of['naa','ideer','saker','tid','lag']){await _th.aiPro(p,'My game',f);await p.vent(800);await se('prosjektet, '+f)}
 {const S={};for(const v of'BAC'){const k=await p.$('.lt-byt [data-id='+v+']');if(!k)break;await p.trykk('.lt-byt [data-id='+v+']');await p.vent(800);await se('Team '+v);S[v]=await sted('.lt-byt button')}ok('Circle, Wheel og Tree står i ro når du bytter '+hva,lite||S.A&&S.A===S.B&&S.B===S.C,S)}
 {const x=await p.evaluate(PILLE);ok('knappen for sjefen er hel '+hva,x&&x.inni&&x.fri&&x.kant,x);if(x&&!lite)ok('og sier hvem som er sjef '+hva,/^Claude/.test(x.tekst),x);
  await p.trykk('#head [data-do=lagsjef]');await p.vent(800);await se('panelet til sjefen');await p.keyboard.press('Escape');await p.vent(300)}
 if(!lite){await p.evaluate(s=>__F['sjef:']=s,F(0,'s')['sjef:']);await p.vent(4e4);const x=await p.evaluate(PILLE);ok('og hel med det lengste navnet '+hva,x&&/^Claude in the cloud/.test(x.tekst)&&x.inni&&x.fri&&x.kant,x)}
 if(w===760){const x=await p.evaluate(()=>[[...document.querySelectorAll('#tpt .tpk')].map(e=>e.querySelector('svg').getBoundingClientRect().left),document.querySelector('#main').getBoundingClientRect().left]);ok('tallene fra Torn øverst ligger ikke under menyen '+hva,x[0].length>2&&x[0].every(v=>v>=x[1]),x)}
 framme(hva);
 await hopp('torn');await se('Torn');ok('Torn forklarer ikke knappene i en egen linje '+hva,!/Opens Torn Exchange/.test(await p.innerText('#view')));
 await hopp('ytelse');await se('Performance');{const f=await sted('[data-do=ytdag]');await p.trykk('[data-do=ytdag][data-id="1"]');await p.vent(500);await se('Performance i går');ok('Today og Yesterday står i ro '+hva,f&&f===await sted('[data-do=ytdag]'),f)}
 await hopp('pc-tid');await se('PC time');for(const k of new Set(await p.$$eval('#nav [data-do=pcfane],#head [data-do=pcfane],#undermeny [data-do=pcfane]',L=>L.map(e=>e.dataset.id)))){await p.evaluate(k=>document.querySelector('[data-do=pcfane][data-id="'+k+'"]').click(),k);await p.vent(800);await se('PC time '+k)}
 await hopp('pc-tid/Discord');await se('PC time, ett program');
 // Tilbake til en side du har vært på: tallene står der før noe nytt er hentet.
 for(const[h,s]of[['torn','.tnst,#view section'],['ytelse','.yt4'],['pc-tid','#view section']]){await p.evaluate(h=>location.hash=h,h);await p.vent(60);const x=await p.evaluate(MAAL);ok(h+' '+hva+': klar med en gang når du kommer tilbake',!x.hent&&!!await p.$(s),x.hent)}
 ok(hva+': ingen feil på siden',!errs.length,errs.splice(0,3));await p.context().close()}));
console.log(pass+' ok '+feil+' feil');await b.close();process.exit(feil?1:0)})().catch(e=>{console.log('FAIL krasj',e);process.exit(1)});
`;
new Function('require','__dirname','process','console',kode)(require,__dirname,process,console);
