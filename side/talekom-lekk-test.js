// Talekommandoene i søkefeltet (side/talekom.js), med en liksom-mikrofon i nettleseren og en liksom-utgave av program/src/tale.js. Alt er oppdiktet. Kjør etter build.py: node side/talekom-test.js
const fs=require('fs'),V=fs.readFileSync(__dirname+'/veiene-test.js','utf8'),slutt=V.indexOf('\n',V.indexOf('const lukk='))+1,AsyncF=Object.getPrototypeOf(async()=>{}).constructor;
const UR='await p.clock.install({time:NÅ})',GAA="await p.goto('file://'";if(!V.includes(UR)||!V.includes(GAA))throw Error('klokka eller goto i veiene-test er flyttet');
const kjerne=()=>{const bruk=claude.use,st=(k,pst=0,feil='')=>JSON.stringify({v:'norsk',hv:'kommando',pst,feil,st:'klar',mb:1100,M:{norsk:{st:'klar',mb:1100},nordlyd:{st:'mangler',mb:2200},kommando:{st:k,mb:183}}});window.__st=st;window.__tale=st('klar');window.__kall=[];window.__start='ok';window.__strom=[];claude.use=async n=>{const d=await bruk(n);if(n!=='desktop'||!d||d.__tk)return d;d.__tk=1;const les=d.fs.readFile,skriv=d.fs.writeFile;
 d.fs.readFile=(f,...x)=>f==='tale:'?Promise.resolve(window.__tale):les.call(d.fs,f,...x);
 d.fs.writeFile=(f,t,...x)=>{if(/^(kom|tale|opptak|sangko|musikk)/.test(f))window.__kall.push([f,t]);if(f==='komstart:')return Promise.resolve(window.__start);if(f==='komlyd:')return Promise.resolve(JSON.stringify(window.__hort));if(f==='komavbryt:')return Promise.resolve('ok');if(f==='talehent:')return Promise.resolve(window.__tale=st('henter'));if(f==='taleslett:')return Promise.resolve(window.__tale=st('mangler'));if(f==='musikk:'||f==='sangko:')return Promise.resolve(true);if(f==='opptakslett:'&&window.__sfeil)return Promise.reject(Error(window.__sfeil));return skriv.call(d.fs,f,t,...x)};return d};
 const g=navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);navigator.mediaDevices.getUserMedia=async o=>{if(window.__nei)throw new DOMException('nei',window.__nei);const s=await g(o);window.__strom.push(s);return s}};
const kode=V.slice(0,slutt).replace('newContext({','newContext({deviceScaleFactor:+process.env.TETT||1,').replace(UR,"require('./testhjelp.js').rolig(p);"+UR).replace(GAA,"await p.addInitScript(KJERNE);"+GAA)+`
b=await chromium.launch({args:['--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream']});
const S=[['Salt and Timber','Low Harbour',200,'First Light'],['Clear Fruit','Glass Orchard',208,'Orchard Nights'],['Paper Boats','Low Harbour',190,'First Light'],['Lamplighter','Low Harbour',180,'First Light']],ekte=ms=>new Promise(r=>setTimeout(r,ms));
const KL=[{id:'okt00001',type:'okt',n:'Valheim',s:NÅ-36e5,l:3600,b:1e9,m:[]},{id:'klipp002',type:'klipp',n:'Valheim',navn:'First try',s:NÅ-72e5,l:42,b:5e7,m:[]},{id:'klipp001',type:'klipp',n:'Valheim',s:NÅ-9e6,l:20,b:5e7,m:[]}];
const D=(o={})=>{const d=data({lytt:S,lister:[{id:'l1',n:'Late night',at:2,s:S.map(([t,a,m,al])=>[t,a,al,m])}],...o});for(let k=0;k<6;k++){const x=d.days[dag(k)];x.ly=[];let t=20000;S.forEach((_,i)=>{x.ly.push(i,t,170);t+=300})}return d};
const mus=(i,s='spiller')=>JSON.stringify({s,t:S[i][0],a:S[i][1],al:S[i][3],p:20,d:200,k:[true,true,true,true,false,false],sh:false,re:'None',nr:0,v:50,vm:false,at:NÅ});
const ny=async(o={},w=1280,x={})=>{const p=await apne(D(o),{hash:'oversikt',w,F:{'musikk:':mus(0),'sangko:':'{"s":""}','opptakliste:':JSON.stringify({l:KL,ledig:3e11,mappe:'D:\\\\\\\\Clips'}),...x}});await p.vent(500);await p.e('MUS='+mus(0));
  p.pille=()=>p.evaluate(()=>{const e=document.getElementById('tlk');return!e||e.hidden?'':e.innerText.replace(/\\s+/g,' ').trim()});p.kall=f=>p.evaluate(f=>window.__kall.filter(k=>k[0]===f).map(k=>k[1]),f);p.paa=()=>p.evaluate(()=>window.__strom.some(s=>s.getTracks().some(t=>t.readyState==='live')));
  p.til=async re=>{for(let i=0;i<500&&!re.test(await p.pille());i++){await p.vent(60);await ekte(20)}return p.pille()};
  // Liksom-mikrofonen piper i ekte tid. MAYA stopper selv når den har hørt noe og det blir stille, eller etter tolv sekunder.
  p.si=async(no,en='',tast=false)=>{await p.evaluate(h=>{window.__hort=h},no||en?{st:'ok',no,en}:{st:'tomt'});const n=(await p.kall('komlyd:')).length;tast?await p.keyboard.press('Control+m'):await p.click('#tlkm');for(let i=0;i<600&&(await p.kall('komlyd:')).length===n;i++){await p.vent(60);await ekte(20)}await p.vent(600);return p.pille()};p.bi=n=>process.env.BILDER?p.screenshot({path:process.env.BILDER+'/'+n+'.png'}):0;return p};
await require('./testhjelp.js').itur([
async()=>{const p=await ny();
 // treg disk mens et klipp beholdes, og mikrofonen trykkes på nytt
 await p.evaluate(()=>{const g=claude.use;window.__slipp=null;claude.use=g});
 await p.e("(()=>{const o=desk.fs.writeFile;desk.fs.writeFile=function(f,...a){if(f==='opptakhold:')return new Promise(r=>{window.__slipp=()=>r(true)});return o.call(this,f,...a)}})()");
 await p.e("tlkUtfor({no:'Ta vare på det siste klippet',en:''},'x')");await p.vent(300);await p.click('#tlkm');await p.til(/Listening/);ok('A lytter på nytt',await p.paa(),await p.pille());
 await p.evaluate(()=>window.__slipp());await p.vent(300);const t=await p.pille();await p.vent(15000);await ekte(500);ok('A mikrofonen er av når pillen sier noe annet',!await p.paa(),[t,await p.pille()]);await p.context().close()},
async()=>{const p=await ny();
 await p.e("(()=>{window.OfflineAudioContext=class{constructor(){throw Error('x')}}})()");
 await p.click('#tlkm');await p.til(/didn.t work|hear/);ok('B lyden kan ikke leses: motoren stoppes',(await p.kall('komavbryt:')).length>0&&!await p.paa(),[await p.pille(),(await p.kall('komavbryt:')).length]);await p.context().close()}
].map(f=>()=>f().catch(e=>ok('prøven kjørte ferdig',false,e.message.slice(0,500)))));
ok('ingen feil på siden',!errs.length,errs);console.log(pass+' ok '+feil+' feil');await b.close();fs.rmSync(HTML,{force:true});process.exit(feil?1:0)`;
new AsyncF('require','process','__dirname','KJERNE',kode)(require,process,__dirname,`(${kjerne})()`);
