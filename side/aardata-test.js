// Tallene som samles til 2027. Kjør etter build.py: node side/aardata-test.js
const{chromium}=require(process.env.PLAYWRIGHT||'playwright'),fs=require('fs');const mock=fs.readFileSync(__dirname+'/test.js','utf8').match(/const mock=(\(seed\)=>\{[\s\S]*?\n fs:[\s\S]*?\}\}\}\}\}\});/)[1],A='~/AppData/Local/AltMulig/app/',FIL=A+'data.json';
const T=36e5,N27=+new Date('2027-01-01T12:00:00+01:00'),D26=+new Date('2026-12-28T20:00:00+01:00');let pass=0,feil=0;const ok=(n,c,x='')=>{c?pass++:feil++;console.log((c?'ok   ':'FAIL ')+n,c?'':String(typeof x==='string'?x:JSON.stringify(x)).slice(0,700))},errs=[];
const dag=t=>new Date(t+T).toISOString().slice(0,10),data=(nu,x={})=>({v:1,imported:true,hide:[],off:false,links:[],apps:{Alfa:{c:'Spill',p:'C:\\s\\alfa.exe'},Discord:{c:'Prat',p:'C:\\d\\discord.exe'},Chrome:{c:'Nett',p:'C:\\c\\chrome.exe'},Privat:{c:'Ikke mål',p:'C:\\p\\privat.exe'}},sess:[],days:Object.fromEntries([0,1,2,3].map(k=>[dag(nu-k*24*T),{a:{Alfa:60},h:Array(24).fill(0),ai:[]}])),...x});
// Samme minutt går til dagens mikrofontid, men bare tiden utenfor spillpausen til økta.
{
 const les=n=>fs.readFileSync(__dirname+'/'+n+'.js','utf8'),kode=les('aardata'),p=les('pctall');
 const kjør=new Function('store','day',`
 const has=Object.hasOwn,add=L=>L.reduce((a,b)=>a+b,0),catOf=()=> 'Spill',pauseMerk=()=>{},loggNavn=()=>new Map,utenPause=(a,b)=>[[a,b]],HIDE='Ikke mål',pxBruktT={},pxBrukt=new Map;let dirty=false;
 ${les('rette').split('\n').find(x=>x.startsWith('const aktiv='))}
 ${kode.slice(kode.indexOf('function adPrat'),kode.indexOf('/* ---------- Formuen'))}
 ${p.slice(p.indexOf('function pxBruk'),p.indexOf('\n}',p.indexOf('function pxBruk'))+2)}
 return pxBruk`);
 const t=+new Date('2025-04-01T12:00:00+02:00'),m=60000;
 for(const [navn,b,ventet]of [['hel',[[t+2*m,t+3*m]],0],['delvis',[[t+2.5*m,t+3.5*m]],.5],['ingen',undefined,1]]){
   const d={},s={n:'Alfa',s:t,e:t+5*m,...(b?{b}:{})},bruk=kjør({sess:[s]},()=>d);
   bruk('mic',[],t+2*m);bruk('mic',[{n:'Discord.exe',s:t+2*m,e:t+3*m}],t+6*m);
   ok('Discord, '+navn+' pause',(s.mi||0)===ventet&&d.mic['Discord.exe']===1,[s.mi,d.mic]);
 }
}
(async()=>{const b=await chromium.launch(),apne=async(nu,d,filer={})=>{const p=await(await b.newContext({viewport:{width:1200,height:800},locale:'nb-NO',timezoneId:'Europe/Oslo'})).newPage();p.on('pageerror',e=>errs.push(e.message));await p.addInitScript(`(${mock})(${JSON.stringify({__own:1,...filer,[FIL]:JSON.stringify(d)})})`);require('./testhjelp.js').rolig(p);await p.clock.install({time:nu});await p.goto('file://'+__dirname+'/index.html');await p.clock.runFor(400);
 p.frem=async s=>{for(let i=0;i<s;i+=5){await p.clock.runFor(5e3);await new Promise(r=>setTimeout(r,3))}};p.send=o=>p.evaluate(o=>window.__send(o),o);p.data=async()=>{for(const s of[62,5]){await p.frem(s);await p.send({k:'t',n:'explorer',p:'',d:'',t:'',i:999})}await p.frem(5);return p.evaluate(async f=>JSON.parse(await __lagret(f)),FIL)};return p};
const KL=(nr,l)=>({'opptak:':JSON.stringify({nr,feil:''}),'opptakliste:':JSON.stringify({l,ledig:1,mappe:''})}),k=(id,t,x={})=>({id,n:'Alfa',s:t,l:30,type:'klipp',b:1,m:[],...x});
await Promise.all([
async()=>{const PR=JSON.stringify({sum:{10:[4,9],20:[2,5]},spill:{10:{t:5,p:[['a',1],['b',2]],tall:[['kills',50]],s:[],n:[],h:[]}}}),MC=JSON.stringify({t:5,mapper:{},v:{w1:{n:'Hjem',t:5,l:5,tall:{b:10,m:1}}}});
 const F={'steamauto:':'1','minecraft:paa':'1',[A+'prestasjoner.json']:PR,[A+'verdener.json']:MC,'steamtimer:':JSON.stringify({spill:[['10','Alfa',600],['20','Beta',0]]})};
 let p=await apne(D26,data(D26,{sess:[{n:'Minecraft',s:D26-2*T,e:D26-T,m:60}]}),F);await p.frem(60);let d=await p.data();ok('ingenting merkes i 2026',d.merke===undefined,d.merke);
 p=await apne(N27,data(N27,{sess:[{n:'Minecraft',s:N27-2*T,e:N27-T,m:60}],market:[[N27-9e7,'Alfa',3,10]]}),F);await p.frem(130);d=await p.data();const M=d.merke?.['2027']||{};ok('Steam-timene',M.st?.[0]>=N27&&JSON.stringify(M.st[1])==='{"10":600}',M);ok('prestasjoner og tall fra spillene',JSON.stringify(M.pr?.[1])==='{"10":2,"20":2}'&&M.tall[1]['10'].kills===50,M);ok('Minecraft',M.mc?.[1].w1.b===10,M);ok('mynter og andeler',M.my?.length===4&&M.my[3].Alfa===3,M);
 const før=JSON.stringify(M);await p.evaluate(()=>{window.__F['steamtimer:']='{"spill":[["10","Alfa",999]]}'});d=await p.data();ok('hver del tas bare én gang',JSON.stringify(d.merke['2027'])===før,d.merke);ok('formuen hver dag',d.formue?.['2027-01-01']?.length===2,d.formue)},
async()=>{const p=await apne(N27,data(N27,{merke:{2027:{st:'tull',my:[1,2,3,{}]},x:1},formue:{a:1,'2027-01-01':[1,'x']},klsett:[],klspilt:{a:-1,b:2}}),{'steamauto:':'0','steamtimer:':'{"spill":[["10","Alfa",600]]}'});await p.frem(130);const d=await p.data(),M=d.merke['2027'];ok('ødelagte felt ryddes, og det som er bra, beholdes',!M.st&&M.my[1]===2&&!d.merke.x&&!d.klspilt.a&&d.klspilt.b===2,d.merke);ok('uten ja til Steam hentes ingenting',!M.st&&!M.pr,M)},
async()=>{const t=D26-T,p=await apne(D26,data(D26,{opptak:{paa:true}}),KL(1,[k('a1',t),k('o1',t,{type:'okt',l:3600}),k('gml',D26-90*24*T),k('pr',t,{n:'Privat'})]));await p.frem(70);let d=await p.data(),r=d.days[dag(D26)].kl;ok('klipp, økt og sekunder, med når klippet begynte',JSON.stringify(r)===JSON.stringify({Alfa:[1,1,3630,0,[19*3600]]}),r);ok('en dag uten tall lages ikke',Object.keys(d.days).length===4);
 const q=await apne(D26,{...d},KL(2,[k('a2',t+6e4),k('o1',t,{type:'okt',l:3600})]));await q.frem(70);d=await q.data();r=d.days[dag(D26)].kl.Alfa;ok('nytt telles én gang, og det som er slettet, er fortsatt talt',JSON.stringify(r)===JSON.stringify([2,1,3660,0,[19*3600,19*3600+60]]),r)},
async()=>{const p=await apne(D26,data(D26)),f=(g,top)=>({k:'f',c:10,g,r:50,top,w:[]});for(let i=0;i<9;i++){await p.send(f(95,[{n:'chrome',m:i===4?14000:9000},{n:'privat',m:20000},{n:'alfa',m:3000}]));await p.frem(15)}await p.send(f(50,[]));let d=await p.data(),x=d.days[dag(D26)].px;ok('minutter over 90 %',x.t>=2&&x.t<=2.5,x);ok('det som brukte mest minne, uten det skjulte',JSON.stringify(x.r)==='["Chrome",14000]',x);
 await p.evaluate(()=>location.hash='pc-tid');await p.frem(5);await p.fill('#q','hemmelig');await p.frem(5);await p.fill('#q','');d=await p.data();const m=d.days[dag(D26)].my;ok('åpnet, sider og søk, aldri teksten',m.a===1&&m.s['pc-tid']===1&&m.q===1&&!/hemmelig/.test(JSON.stringify(d)),m)},
async()=>{const p=await apne(D26,data(D26));for(let i=0;i<14;i++){await p.send({k:'t',n:'alfa',p:'C:\\s\\alfa.exe',d:'Alfa',t:'',i:0});if(i%6===0)await p.send({k:'i',cpu:'',gpu:'',ram:16,up:1,disks:[],mic:[{n:'Discord.exe',s:D26-T,e:0}]});await p.frem(10)}const d=await p.data(),s=d.sess.at(-1);ok('praten i Discord mens spillet går',s?.n==='Alfa'&&s.mi>=1&&s.mi===d.days[dag(D26)].mic['Discord.exe'],[s,d.days[dag(D26)].mic])}].map(f=>f()));
ok('ingen feil',!errs.length,errs);await b.close();console.log(`${pass} ok ${feil} feil`);process.exit(feil?1:0)})();
