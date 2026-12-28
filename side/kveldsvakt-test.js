// Vakten for lagringen. En oppdiktet kveld med spill, tabbing, musikk, AI-økter, gacha, klipp og tall om PC-en, kjørt gjennom den ekte siden.
// Hvert felt i FELT må bli skrevet, stå likt etter en omstart, og komme tilbake fra sikkerhetskopien på en ny PC. Et felt i store som ikke står i en av listene, feiler også: bestem da hvor det hører til.
// Prøver også at en feil ett sted ikke stopper resten, og at måleskriptet startes igjen når det dør eller henger. Alt er oppdiktet. Kjør etter build.py: node side/kveldsvakt-test.js
const fs=require('fs'),path=require('path'),os=require('os'),les=f=>fs.readFileSync(path.join(__dirname,f),'utf8');
// Det som måles eller telles, og som ikke kan hentes igjen. Dagen er d, økta er o, og hele lageret er s.
const FELT={
  'dekning per kilde':s=>s.dekning[DAG].t.length>=2&&s.dekning[DAG].f.length>=2&&s.dekning[DAG].a[0]>=0,
  'days.a minutter per program':(s,d)=>d.a.Valheim>9&&d.a.Discord>0,'days.h minutter per time':(s,d)=>d.h.some(v=>v>9),'days.t program per time':(s,d)=>Object.values(d.t.Valheim).some(v=>v>9),
  'days.ai AI-økter':(s,d)=>d.ai.includes(AI),'days.ak prosjekt og tid':(s,d)=>d.ak[AI][1]==='Website','days.akt når de jobbet':(s,d)=>d.akt[AI].length>=2,'days.ax tokens':(s,d)=>d.ax[AI][0]===10,'days.aj verktøy og modeller':(s,d)=>d.aj[AI][1].endre===2,
  'days.f nøyaktige tider':(s,d)=>d.f.Valheim.length>=4,'days.bt bytter per time':(s,d)=>Object.keys(d.bt).length>0,'days.lh belastning per time':(s,d)=>Object.values(d.lh)[0].length===5,
  'days.mt musa per time':(s,d)=>Object.keys(d.mt).length>0,'days.mus musa':(s,d)=>d.mus>1,'days.mp musa per program':(s,d)=>Object.keys(d.mp).length>0,'days.o åpninger':(s,d)=>!!d.o.Discord,'days.v hvor lenge det sto åpent':(s,d)=>d.v.Discord>1,'days.l belastning per spill':(s,d)=>d.l.Valheim[0]>5,
  'days.sv svar til AI':(s,d)=>d.sv['c|Website'][0]===1&&d.sv['c|Website'][1]===1,'days.hs sanger hoppet over':(s,d)=>Object.keys(d.hs).length>0,'days.tf tilfeldig rekkefølge':(s,d)=>d.tf[1]>0,'days.ly musikken':(s,d)=>d.ly.length>=6,
  ...Object.fromEntries(Object.entries({b:'bytter',w:'vinduer',c:'prosessor',g:'skjermkort',m:'minne',o:'omstarter',u:'tid siden omstart',d:'lastet ned',s:'sendt',t:'over 90 %'}).map(([k,n])=>['days.px.'+k+' '+n,(s,d)=>d.px[k]>0])),'days.px.r mest minne':(s,d)=>d.px.r[1]===14000,
  'days.mic mikrofonen':(s,d)=>Object.values(d.mic)[0]>1,'days.cam kameraet':(s,d)=>Object.values(d.cam)[0]>1,'days.kl klipp':(s,d)=>d.kl.Valheim[0]===1&&d.kl.Valheim[1]===1,
  'days.my.a MAYA åpnet':(s,d)=>d.my.a>0,'days.my.s sider':(s,d)=>d.my.s['pc-tid']>0,'days.my.q søk':(s,d)=>d.my.q===1,'days.my.n snarveier':(s,d)=>d.my.n===1,'days.my.k klipp sett':(s,d)=>d.my.k===1,
  'sess økta':(s,d,o)=>o.n==='Valheim'&&o.m>9&&o.e>o.s,'sess.b pausene':(s,d,o)=>o.b.length>0,'sess.mu sangene':(s,d,o)=>o.mu.length>=2,'sess.ap programmene ved siden av':(s,d,o)=>Object.values(o.ap).some(v=>v>1),'sess.mi praten':(s,d,o)=>o.mi>1,
  'lytt sangene':s=>s.lytt.length>=3&&!!s.lytt[0][3],'sanger sangene i økta':s=>s.sanger.length>=2,'sjanger':s=>Object.keys(s.sjanger).length>0,'gacha.hd dailies':s=>Object.keys(s.gacha[0].hd).length===2,'gacha.hu weeklies':s=>Object.keys(s.gacha[0].hu).length>0,'gacha.he energi':s=>s.gacha[0].he.length===2,
  'formue':s=>s.formue['2027-01-01'].length===2,'merke.st timer på Steam':s=>s.merke['2027'].st[1][10]===600,'merke.pr prestasjoner':s=>s.merke['2027'].pr[1][10]===2,'merke.tall tall fra spillene':s=>s.merke['2027'].tall[1][10].kills===50,'merke.mc Minecraft':s=>s.merke['2027'].mc[1].w1.b===10,'merke.my mynter':s=>s.merke['2027'].my[3].Valheim===3,'merke.inn installerte spill':s=>s.merke['2027'].inn[1].includes('Valheim'),
  'pauser':s=>s.pauser.length===1&&s.pauser[0][1]>s.pauser[0][0],'pc når PC-en var på':s=>s.pc.length>0,'pcti':s=>s.pcti===DAG,'ledig plass':s=>s.ledig[DAG]['C:']>0,'oppe når Windows startet':s=>s.oppe>1e12,'vekst størrelser':s=>s.vekst['Steam:892970'].at(-1)[1]===5,'koaar køen':s=>s.koaar.some(r=>r[0]==='Hades II'&&!r[1])&&s.koaar.some(r=>r[0]==='Valheim'&&r[1]===DAG),
  'installert':s=>s.installert.some(r=>r[0]==='Blender'&&r[1]===DAG),'gpue strøm':s=>s.gpue.length>0&&s.gpue[0][3]>s.gpue[0][1],'valg':s=>s.valg['maya-ny-ting']==='ja','klsett talte klipp':s=>s.klsett.o.length===2,'klspilt klipp sett':s=>Object.values(s.klspilt)[0]===1,'pris kursene':s=>Object.keys(s.pris||{}).length>0||!!s.nykurs,
  'apps':s=>s.apps.Valheim.c==='Spill'&&/valheim\.exe$/.test(s.apps.Valheim.p),'fra før: handlene':s=>s.market.some(h=>h[1]==='Valheim'&&h[2]===3),'fra før: coins mot MAYA':s=>s.mayahist.length===1,'fra før: månedene i Coins':s=>s.mcokt.length===1,'fra før: dager på pause':s=>s.pausedag.length===1};
const AI='c0123456789ab',DAG='2026-12-26';
// Feltene i store som ikke er med over. Valg og lister Mathias har laget selv, og ting som har egne prøver. Alle ligger i data.json og er derfor med i kopien. Et nytt felt må inn her eller i FELT.
const ANDRE=new Set(`kopisjekk steamda lestVenter krig aibort aisam aifor aiforav aigrense ailest ailogg2 ailogg3 ailogg4 ailogg5 ailogg6 ailoggT aislett aistille aistopp aiunder aivis alltid autologg autosist avSagt avT away bibdeler bibmeny bild bildeform bilder bildetype borstopp boss borte brikke butikk butikkerAv cup dagfest diskkopi diskkopiT diskmer egettall faner fantasy farge festet firma foer fold fond fullfort gaa gjem gpunaa graf grafer gratisnei gratissett grp haand hentet hide hjorne hvile hyller idepanel ikkespor imported indeks jakt kalskjul kalvanlig kjopregel kjopved kmnd knr ko koer koi kopidisk korden kosett kosort ksett kskjul ktall ldr league lengde ligpar linje linjetall links lister looks lyrside lyttav mandag market maya mayahist mbytt mcokt medspill meny menyrekke merker mestbort mester mesterSett mestkol mnd mndvalg morkt morktTil morktV moslutt musbild musikk mynt naaNei nettsted norge notert npregler nxt nykurs off oktfra oktpc oktrute oppsett opptak par pass pausedag penger plan planlengde plannei prnei rad ramme rekkepause sakrep samme sbkol sbsett sbuten selgved serier sfarge sgtall sider skjulte skyteam slettdisk slipp slippT slippnei spilldag spillik spilltid spklar soner spurt steam steamliste steamnei steampowered steamtype storetall strom tast tastspill tekst tfarge theme tidsform tidstor tilbake tilbakeM tilbakeT topp torn typer utf utg utlogg vanlige varsel varselav varselMinne varsler vgb v`.split(' '));
// Det «Delete everything» tar med seg. Resten av feltene står i SLETTIKKE i sletting.js. Et nytt felt må stå ett av stedene.
const SLETTES=new Set('kopisjekk steamda lestVenter dekning aibort aisam aifor aigrense ailest aislett aistopp aiunder apps autologg autosist bild borstopp boss cup days fantasy firma foer fond formue fra fullfort gacha gpue gpunaa grafer haand ikkespor indeks installert jakt kjopregel kjopved klsett klspilt knr koaar korden ksett krig kskjul ldr league ledig ligpar lytt mandag market maya mayahist mbytt mcokt merke merker mestbort mester mesterSett mnd mndvalg norge notert nxt oppe par pass pausedag pauser pc pcti penger pris rekkepause samme sanger selgved serier sess sider sjanger slippnei soner spurt steam steamliste tilbake tilbakeM tilbakeT torn utg utlogg varselMinne varsler vekst'.split(' '));
const SLETTIKKE=new Function(les('sletting.js').split('function tomStore')[0]+';return{has:beholdes}')();
const kode=()=>fs.readdirSync(__dirname).filter(f=>f.endsWith('.js')&&!/test\.js$/.test(f)).map(les).join('\n');

async function kveld({start,Q,f,lagret,J,ok,dg,NN,G,APPS,V}){
  const lik=(a,b)=>J(sorter(a))===J(sorter(b)),sorter=o=>Array.isArray(o)?o.map(sorter):o&&typeof o==='object'?Object.fromEntries(Object.keys(o).sort().map(k=>[k,sorter(o[k])])):o,prov=(F,s)=>{try{return!!F(s,s.days[DAG],s.sess.find(o=>o.n==='Valheim'&&o.mu))}catch{return false}},mangler=s=>Object.keys(FELT).filter(k=>!prov(FELT[k],s));
  const hend=(type,kl)=>({nokkel:G+'|'+type+'|'+kl,spill:G,type,kl:+new Date(kl),bevis:{},...(type==='ukesboss'?{igjen:0}:{})});
  const FILER={'prestasjoner.json':{sumt:+new Date('2026-12-31T12:00:00Z'),sum:{10:[2,5]},spill:{10:{t:5,p:[['a',1],['b',2]],tall:[['kills',50]],s:[],n:[],h:[]}}},'verdener.json':{t:+new Date('2026-12-31T12:00:00Z'),mapper:{},v:{w1:{n:'Hjem',t:5,l:5,tall:{b:10,m:1}}}}},APP='~/AppData/Local/AltMulig/app/';
  const X={'lestsiste:':'{}','lesthendelser:':J([hend('dailies','2026-12-20T18:00:00Z'),hend('ukesboss','2026-12-22T18:00:00Z')]),'steampr:892970|s':'{"ingen":1}','steampr:1145350|s':'{"ingen":1}','steamtimer:min':J({spill:[['10','Valheim',600]]})};
  const p=await start({days:{'2026-12-20':dg({Valheim:600}),[DAG]:dg({Valheim:5})},sess:[{n:'Minecraft',s:+new Date('2026-12-20T18:00:00Z'),e:+new Date('2026-12-20T19:00:00Z'),m:60}],apps:{...APPS,Minecraft:{c:'Spill'},Spotify:{c:'Musikk'},chrome:{c:'Nett'}},ko:['Hades II'],gacha:[{n:G}],opptak:{paa:true},market:[[+new Date('2026-12-20T12:00:00Z'),'Valheim',3,10]],mayahist:[{fra:'2026-12-01',til:'2026-12-07',mot:'folger',du:5,ma:4}],mcokt:[[+new Date('2026-12-20T12:00:00Z'),'w1','Hjem',{b:5},[]]],pausedag:['2026-12-10']},{'steamauto:':'1','minecraft:paa':'1','opptak:':'{"nr":1,"feil":""}',...Object.fromEntries(Object.entries(FILER).map(([n,o])=>[APP+n,J(o)]))});
  await p.evaluate(()=>{localStorage.setItem('maya-ny-ting','ja')});await Q(p,'legg',X);await Q(p,'gqLes');
  const nå=()=>p.evaluate(()=>Date.now()),t0=await nå(),frem=async s=>{for(let i=0;i<s;i+=5)await p.clock.runFor(5e3)},TITTEL={discord:'Discord'},NAVN={valheim:V,discord:'C:\\d\\discord.exe',chrome:'C:\\c\\chrome.exe',notepad:NN};let ned=1e9,e=5e9,sek=0;const vaken=async()=>1000+(await nå()-t0)/1e3;
  const w=async()=>p.send({k:'w',e,b:await vaken(),w:575e3,d:'999.99'}),info=(bt,x={})=>p.send({k:'i',cpu:'C',gpu:'G',ram:32,up:5,bt,net:[{i:'a',d:ned+=5e7,u:ned/10}],mic:[],cam:[],disks:[{n:'C:',f:212,s:931}],...x});
  // Fem sekunder om gangen, slik skriptet gjør det
  const steg=async(n,ant,x={})=>{for(let i=0;i<ant;i++,sek+=5){await p.send({k:'t',n,p:NAVN[n],d:TITTEL[n]||'',t:'',i:0,b:await vaken(),m:n==='notepad'?37800:0,q:n==='notepad'?'notepad:37800|':''});if(sek%15===0){if(x.mu)await p.send({k:'mu',a:'Artist',al:'Album',l:200,ap:'',...x.mu(sek)});await p.send({k:'f',c:60,g:95,r:55,top:[{n:'chrome',m:14000,p:NAVN.chrome,d:'Chrome'}],w:x.w||['notepad']})}if(sek%60===0&&x.mu)await AIL(await nå()-1e3);if(sek%60===0)await info(t0-36e5*5,{mic:[{n:'Discord.exe',s:t0+6e4,e:0}],cam:[{n:'Discord.exe',s:t0+6e4,e:0}]});await p.clock.runFor(5e3);e+=2e6}};
  const AIL=t=>p.send({k:'a',l:[{a:'c',id:AI.slice(1),t,s:t0-6e5,w:'Website'}]});
  await steg('notepad',3);await AIL(t0-3e4);await p.send({k:'b',l:[{b:'Steam',n:'Valheim',d:'D:\\v',id:'892970',gb:2,s:'ok'},{b:'Steam',n:'Hades II',d:'D:\\h',id:'1145350',gb:12,s:'ok'}]});const PROG=['Discord','OBS Studio','Steam','7-Zip 24.08 (x64)'];await p.send({k:'x',l:[],r:[],i:PROG});await w();
  // Spillet, med musikk og prat ved siden av, og to turer ut av det
  await Q(p,'mus',true);const mu=s=>s<60?{t:'En',p:s}:{t:s<255?'To':'Tre',p:s<255?s-60:s-255},alt={mu,w:['valheim','discord','notepad']};sek=0;
  await steg('valheim',60,{...alt,w:['valheim','notepad']});await steg('discord',26,alt);await steg('valheim',70,alt);await steg('chrome',4,alt);await steg('valheim',6,alt);await steg('notepad',6,alt);await w();
  // Etterpå: svar til Claude, gacha, klipp, kø, et nytt program, et større spill, en omstart av PC-en og en pause
  const T=await nå();await AIL(T-1e3);await Q(p,'laSvar',{id:AI,mappe:'D:/kode/Website',t:T-65e3},true);await Q(p,'laSvar',{id:AI,mappe:'D:/kode/Website',t:T-5e3},false);await Q(p,'gqHak',G,'d');await Q(p,'energi',G,40);await Q(p,'energi',G,90);
  await p.evaluate(([t,l])=>{window.__F['opptakliste:']=l;window.__F['ailogg:']=t},[J({st:'ok',til:5e12,mer:false,L:[{id:AI,w:'Website',D:{[DAG]:[[65000,65100],[10,20,30],2,300,4,t0,T,[[2,5,1,1,95,1,1,1],{endre:2},{'claude-opus-5-6':[10,15,1000]}]]}}]}),J({l:[{id:'a1',n:'Valheim',s:t0+9e4,l:30,type:'klipp',b:1,m:[]},{id:'o1',n:'Valheim',s:t0+6e4,l:900,type:'okt',b:1,m:[]}],ledig:1,mappe:''})]);
  await Q(p,'gjorAlt');await p.send({k:'b',l:[{b:'Steam',n:'Valheim',d:'D:\\v',id:'892970',gb:5,s:'ok'},{b:'Steam',n:'Hades II',d:'D:\\h',id:'1145350',gb:12,s:'ok'}]});await p.send({k:'x',l:[],r:[],i:[...PROG,'Blender']});await info(T-6e4);await steg('notepad',30);
  await p.evaluate(()=>location.hash='pc-tid');await frem(5);await p.fill('#q','hemmelig');await frem(5);await p.fill('#q','');await frem(60);await Q(p,'pause',true);await frem(30);await Q(p,'pause',false);await steg('notepad',14);
  // Og så er det nyttår
  await p.clock.fastForward(+new Date('2027-01-01T12:00:00+01:00')-await nå());await steg('notepad',30);await p.vent();
  const s=await lagret(p),M=mangler(s);ok('alle de '+Object.keys(FELT).length+' feltene ble skrevet',!M.length,[M,s.days[DAG],s.sess.at(-1),Object.keys(s)]);ok('ingenting privat',!/hemmelig/.test(J(s)));
  const ukjent=Object.keys(s).filter(k=>!KJENT.has(k));ok('alt som ble skrevet, står i en av listene',!ukjent.length,ukjent);
  // Omstart. Bare det som gjelder øyeblikket, får endre seg.
  const FLYKTIG=/^(utg|gpunaa|varsler|ksett|nykurs)$/,ulike=(a,b)=>[...new Set([...Object.keys(a),...Object.keys(b)])].filter(k=>!FLYKTIG.test(k)&&!lik(a[k],b[k]));await Q(p,'paany');const s2=await p.data();ok('står likt etter en omstart',!ulike(s,s2).length&&!mangler(s2).length,[ulike(s,s2),mangler(s2)]);
  // Sikkerhetskopien, laget av den ekte kopi.js og hentet inn på en ny PC
  const R=fs.mkdtempSync(os.tmpdir()+'/kveld-'),DIR=R+'/hjem/AltMulig',DATA=DIR+'/app',BAK=path.resolve(R,'bak'),LEST={funn:{abc123:{v:4,n:G,type:'okt',s:1,l:2,e:[]}},nokler:[]},W=(f,o)=>{fs.mkdirSync(path.dirname(f),{recursive:true});fs.writeFileSync(f,JSON.stringify(o))};
  try{W(DATA+'/data.json',s2);for(const n in FILER)W(DATA+'/'+n,FILER[n]);W(DIR+'/opptak/liste.json',[{id:'a1'}]);W(DIR+'/aimapper.json',{[AI]:['D:/kode/Website',1]});fs.mkdirSync(BAK);
    const K=require(path.join(ROT,'program/src/kopi.js'))({fs,path,crypto:require('crypto'),DIR,DATA,HOME:R+'/hjem',win32:false,dev:false,state:{inst:'123456'},saveState(){},env:{},disker:()=>[],velgMappe:async()=>BAK,velgFil:async()=>path.join(BAK,fs.readdirSync(BAK)[0]),lest:()=>LEST});
    await K.LES['kopimappe:']('');await K.SKRIV['diskkopi:'](BAK);const t=await K.LES['kopifil:'](BAK),o=JSON.parse(t);ok('filene ved siden av er med i kopien',J(Object.keys(o.filer).sort())===J(['aimapper.json','lest.json','liste.json','prestasjoner.json','verdener.json']),Object.keys(o.filer));
    const q=await start({days:{},apps:{}});await Q(q,'legg',{'kopifil:':t});await Q(q,'kopi');await q.vent();await q.click('#kpg');for(let i=0;i<6;i++)await q.vent();const s3=await q.data();/* opptak er av på en ny PC til Mathias slår det på */ok('kommer likt tilbake fra kopien på en ny PC',!mangler(s3).length&&!ulike(s2,s3).filter(k=>!/^(tilbake|tilbakeT|tilbakeM|opptak)$/.test(k)).length,[mangler(s3),ulike(s2,s3)]);
    const F=await q.evaluate(A=>['prestasjoner.json','verdener.json'].map(n=>JSON.parse(window.__F[A+n]||'null')),APP),L=await q.evaluate(()=>window.__lest);ok('også filene',F[0]?.spill[10].tall[0][1]===50&&F[1]?.v.w1.tall.b===10&&L.some(x=>x[0]==='lesthent:'&&/abc123/.test(x[1]))&&L.some(x=>x[0]==='aimapperhent:'),[F,L]);await q.close()
  }finally{fs.rmSync(R,{recursive:true,force:true})}
  await p.close();return s2;
}
// Alt fra kvelden, med et spill som bare heter det her, slettes. Så letes det etter navnet overalt.
async function sletting({start,Q,lagret,J,ok,slett,G},s2){
  const K='Kanarispill',tekst=J(s2).replaceAll('Valheim',K).replaceAll('valheim','kanari'),D=JSON.parse(tekst),I='2026-12-21',fyll={...D,ko:['Hades II'],ligpar:{[I]:[[K,'Hades II']]},ksett:{['alle:'+K]:'Bronze'},utlogg:{[DAG]:[[1,'l',K,1,2]]},aiunder:{x0123456789ab:''},mbytt:{[K]:['x','y']},kskjul:['alle:'+K],mndvalg:{'2026-12':K},fullfort:[{id:'f1',n:K,d:DAG,k:8,m:60}],theme:'dark',lister:[{id:'l1',n:'Kveld',s:[['S','A','B',60]]}],hyller:[{id:'h1',n:'Hylle',s:['hadesii']}],tidsform:'kl'};
  delete fyll.opptak;delete fyll.tilbake;const apne=()=>start(JSON.parse(J(fyll)),{'opptakliste:':'{"l":[]}'}),sti=(o,q,s='')=>typeof o==='string'?o.includes(q)?[s]:[]:o&&typeof o==='object'?Object.entries(o).flatMap(([k,v])=>[...(k.includes(q)?[s+'.'+k]:[]),...sti(v,q,s+'.'+k)]):[];
  {const p=await apne();await Q(p,'angre');await p.evaluate(()=>{const b=document.createElement('button');b.dataset.do='wipeyes';document.body.append(b);b.click();b.remove()});for(let i=0;i<6;i++)await p.vent();
   let s=JSON.parse(await p.F('~/AppData/Local/AltMulig/app/data.json'));const tom=v=>v==null||typeof v==='object'&&!Object.keys(v).length,igjen=Object.keys(s).filter(k=>!SLETTIKKE.has(k)&&!tom(s[k])&&!/^(tilbake|fra)$/.test(k));
   ok('Delete everything: bare valgene og det du har laget selv, står igjen',igjen.filter(k=>!/^(days|apps|ledig|oppe|pcti|pc|installert|varselMinne|cup|indeks|firma|formue|utg)$/.test(k)).length===0,igjen);ok('de står som før',s.theme==='dark'&&s.lister?.[0].n==='Kveld'&&s.hyller?.[0].n==='Hylle'&&s.tidsform===fyll.tidsform&&J(s.ko)==='["Hades II"]',[s.theme,s.lister,s.hyller,s.tidsform,s.ko]);
   await p.evaluate(()=>document.getElementById('undo').click());for(let i=0;i<30;i++){await p.send({k:'t',n:'notepad',p:'C:\\n.exe',d:'',t:'',i:0});await p.clock.runFor(5e3)}await Q(p,'telt');const telt=await p.evaluate(()=>window.__telt);ok('et bilde fra før slettingen telles ikke om igjen, et nytt gjør',telt[0]&&telt[1],telt);await Q(p,'paany');s=await lagret(p);const spor=[...sti(s,K),...sti(s,AI),...sti(s,'Website'),...sti(s,'Album'),...sti(s,'Undo-spill')];ok('verken navn, AI-økter eller musikk kommer tilbake med Undo, etter to minutter eller etter en omstart',!spor.length&&!Object.keys(s.days).some(k=>k<DAG),[spor,Object.keys(s.days)]);
   // Kopiene slettes av core.js (slett-kopier:). AltMulig/data.json er filen fra en gammel versjon, som teksten sier får ligge. Resten av filene i datamappen skal være uten spor.
   const F=await p.evaluate(()=>window.__F),R=Object.entries(F).filter(([n,v])=>n!=='~/AppData/Local/AltMulig/data.json'&&typeof v==='string'&&!/data-(for-|kopi|skadet-|ulest-)[^/]*\.json$/.test(n)&&/kanari|0123456789ab/i.test(v)).map(x=>x[0]);ok('ingen andre filer har det igjen',!R.length,R);await p.close()}
  {const p=await apne();const f=await lagret(p);ok('spillet er mange steder før det slettes',sti(f,K).length>20);await slett(p,K);const s=await p.data(),M=[...new Set(sti(s,K).map(x=>x.replace(/\d{4}-\d\d-\d\d/g,'D').replace(/\.\d+/g,'.#')))];console.log('     navnet står igjen i: '+(M.join(' ')||'ingenting'));
   ok('tiden til ett spill: det målte er borte',!M.filter(x=>!SPILLIGJEN.some(k=>x.startsWith('.'+k))).length,M);
   await p.click('#slu');for(let i=0;i<4;i++)await p.vent();const t=await p.data(),U=Object.keys(f).filter(k=>/^(sess|gacha|market|vekst|merke|koaar|klspilt|gpue|formue|ligpar|ksett|utlogg|mbytt|mndvalg|sanger|lytt|pris)$/.test(k)&&J(f[k])!==J(t[k]));ok('og Undo gir alt tilbake',!U.length,U.map(k=>[k,f[k],t[k]]));await p.close()}
}
// Det som blir stående når tiden til ett spill slettes, fordi det er noe du har valgt eller laget selv.
const SPILLIGJEN=['apps.','valg.altmulig-sett','kskjul.','mndvalg.','fullfort.'];
async function motor({start,Q,f,lagret,J,ok,NN,APPS,V}){
  // En feil i ett steg
  {const p=await start({apps:APPS});await Q(p,'odelegg',true);for(let i=0;i<20;i++){await p.send({k:'t',n:'valheim',p:V,d:'',t:'',i:0,m:0}).catch(()=>{});if(i%3===0)await f(p,{w:['valheim'],g:95}).catch(()=>{});await p.clock.runFor(5e3)}
   const d=await p.data(),x=d.days[DAG];ok('kaster pausen, køen og ikonene, blir resten likevel målt og lagret',x.a.Valheim>.5&&!!x.f?.Valheim&&!!x.lh&&x.px?.t>0&&!!x.l?.Valheim,x);await p.close()}
  // Skriptet dør, henger, eller kommer ikke i gang
  {const p=await start({apps:APPS}),n=()=>p.evaluate(()=>window.__barn.length),dod=()=>p.evaluate(()=>window.__barn.map(b=>!!b.drept)),min=async m=>{for(let i=0;i<m*2;i++)await p.clock.runFor(3e4)},linje=()=>p.evaluate(()=>window.__send({k:'t',n:'notepad',p:'C:\\n\\notepad.exe',d:'',t:'',i:0}));
   const a=await n();await p.evaluate(()=>window.__barn.at(-1).h.exit());await p.clock.runFor(11e3);ok('dør skriptet, startes det igjen etter ti sekunder',await n()===a+1,await n());
   await linje();await min(4);ok('fire stille minutter er i orden',await n()===a+1);await min(3);ok('henger det, stoppes det og startes på nytt',await n()===a+2&&(await dod())[a]===true,[await n(),await dod()]);
   await p.evaluate(()=>window.__gammel());await min(6);ok('hjelper det ikke, venter det lenger',await n()===a+2);await min(6);ok('og prøver så igjen',await n()===a+3,await n());
   for(let i=0;i<70;i++){await linje();await p.clock.runFor(5e3)}const d=await lagret(p);ok('og målingen er i gang igjen',d.days[DAG].a.notepad>4,d.days[DAG].a);for(let i=0;i<8;i++){await linje();await min(2)}ok('så lenge det melder seg, startes ingenting',await n()===a+3);
   await Q(p,'av');await min(60);ok('er målingen slått av, startes ingenting',await n()===a+3,await n());await p.close()}
}
const KJENT=new Set([...Object.keys(FELT).map(k=>/^\w+/.exec(k)[0]),...ANDRE]),ROT=path.join(__dirname,'..');
// Fang også nye steder som endrer gamle dager uten å gå gjennom day().
function dagvakt(){
  let sist;
  function sjekk(){
    if(!litenFra)return;
    const tekst=JSON.stringify(Object.entries(store.days).filter(([k])=>k<litenFra));
    if(sist&&sist.st===store&&sist.fra===litenFra&&sist.tilbake===store.tilbake&&sist.nr===litenEndring&&sist.tekst!==tekst)
      setTimeout(()=>{throw Error('En gammel dag ble endret uten litenDag')},0);
    sist={st:store,fra:litenFra,tilbake:store.tilbake,nr:litenEndring,tekst}
  }
  const skriv=litenSkriv;
  litenSkriv=async m=>{sjekk();await skriv(m);sjekk()};
  setInterval(sjekk,5000)
}
if(require.main===module){
  // Samme rigg som lagrealt-test.js, med noen flere veier inn.
  const L=require('./testhjelp.js').les('lagrealt-test.js'),a=L.indexOf('\n{const p=await start({days:{[GML]'),b=L.indexOf("\nok('ingen feil på siden'"),FLERE="("+dagvakt+")();window.__LA={pause:p=>settPause(p),av:()=>halt(),gjorAlt:()=>{store.ko.push('Valheim');adSnarvei();adSpilt('a1');store.sjanger={...store.sjanger,'artist':[Date.now(),['pop'],'NO','']}},telt:()=>{day(Date.now()).a.Spillet=5;const n=()=>JSON.stringify(store.days[key(Date.now())]),a=n();adTell('b',[['gammel01','Spillet',store.fra-1e3,'b',0]]);const b=n();adTell('b',[['ny000001','Spillet',store.fra+1e3,'b',0]]);window.__telt=[a===b,b!==n()];delete day(Date.now()).a.Spillet},angre:()=>{undone=()=>{store.apps['Undo-spill']={c:'Spill'}}},odelegg:()=>{pauseVakt=()=>{throw Error('oppdiktet feil 1')};loggKoen=()=>{throw Error('oppdiktet feil 2')};ikForvarm=()=>{throw Error('oppdiktet feil 3')}},";
  // Hvert skript som startes, huskes, så prøven kan la det dø eller tie.
  const BARN="<script>window.__barn=[];{const u=window.claude.use;window.claude.use=async(...a)=>{const D=await u.apply(window.claude,a);if(D?.childProcess&&!D.childProcess.vakt){const s=D.childProcess.spawn;D.childProcess.vakt=1;D.childProcess.spawn=(c,...x)=>{const o=s(c,...x);if(c!=='powershell.exe')return o;const b={h:{}},on=o.on.bind(o);window.__barn.push(b);window.__gammel=()=>{};return{...o,on:(e,f)=>{b.h[e]=f;on(e,f)},kill:async()=>{b.drept=true}}}}return D}}</script>";
  if(a<0||b<0||!L.includes('window.__LA={')||!L.includes('const FORAN=`')||!L.includes('start=async(x={})=>{const p=await apne({...x})'))throw Error('lagrealt-test.js er endret, rett riggen her');
  const kall='\nawait require('+JSON.stringify(JSON.stringify(__filename)).slice(1,-1)+').kjor({slett,start,Q,f,lagret,J,ok,dg,NN,G,APPS,V});';
  const src=(L.slice(0,a)+kall+L.slice(b)).replace('start=async(x={})=>{const p=await apne({...x})',()=>'start=async(x={},F={})=>{const p=await apne({...x},F)').replace('window.__LA={',()=>FLERE).replace('const FORAN=`',()=>'const FORAN=`'+BARN);
  new Function('require','__dirname','process',src)(require,__dirname,process);
}
module.exports={kjor:async c=>{
  const brukt=[...new Set([...kode().matchAll(/\bstore\.([a-zA-Z_]\w*)/g)].map(m=>m[1]))].sort(),nye=brukt.filter(k=>!KJENT.has(k));c.ok('hvert felt i koden er enten prøvd her eller står i listen over de andre',!nye.length,nye.join(' '));
  const feil=brukt.filter(k=>SLETTES.has(k)===SLETTIKKE.has(k)&&k!=='steampowered');c.ok('hvert felt i koden slettes enten med «Delete everything» eller står i SLETTIKKE',!feil.length,feil.join(' '));
  const s2=await kveld(c);await sletting(c,s2);await motor(c)}};
