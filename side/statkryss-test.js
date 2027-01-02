// All stats: musikken i hvert spill, og når du setter deg ved PC-en. Regnet for hånd. Kjør etter build.py: node side/statkryss-test.js [mappe til bilder]
const kilde=require('fs').readFileSync(__dirname+'/veiene-test.js','utf8'),slutt=kilde.indexOf('\n',kilde.indexOf('const lukk='))+1,AsyncF=Object.getPrototypeOf(async()=>{}).constructor,BILDER=process.argv[2]||'';
const kode=kilde.slice(0,slutt)+`
const rader=async(p,o,v='')=>Object.fromEntries((await p.e("medBuf(()=>STATOMR."+o+".regn("+JSON.stringify(v)+").flatMap(g=>(g.rader||[]).map(r=>({...r,f:undefined,mnd:undefined,m:r.mnd?.()}))))")).map(r=>[r.id,r])),lik=(n,a,b)=>ok(n,JSON.stringify(a)===JSON.stringify(b),[a,'ventet',b]);
const t=(h,m=0)=>h*3600+m*60,H=Array(24).fill(0),D=(a,x={})=>({a,h:H.map((v,i)=>i===20?60:0),ai:[],...x}),S=(n,d,a,m)=>({n,s:kl(d,a),e:kl(d,a)+m*6e4,m});
// Dag 9: et kvarter ved PC-en, så Valheim. Dag 8: en time jobb først, så Hades II og Valheim over midnatt. Dag 2: bare jobb. Dag 1: rett i Valheim. Dag 0: et skjult spill etter fem minutter.
const X=o=>data({apps:{Valheim:{c:'Spill'},'Hades II':{c:'Spill'},Hemmelig:{c:'Spill'},Notepad:{c:'Annet'},Editor:{c:'Lage'}},skjulte:['Hemmelig'],pcti:dag(20),foer:{},ko:[],fullfort:[],lytt:[['One','Artist A',200,''],['Two','Artist B',200,'']],
  days:{[dag(9)]:D({Valheim:60},{ly:[0,t(20,20),200,1,t(20,25),200,0,t(20,30),200]}),[dag(8)]:D({Notepad:60,Valheim:60,'Hades II':30},{f:{Notepad:[t(19),t(19,40),t(19,50),t(20)],Editor:[t(20),t(20,30)],Valheim:[t(21),t(24)]},ly:[1,t(20,10),200,1,t(20,59,50),20]}),[dag(2)]:D({Notepad:60},{f:{Notepad:[t(10),t(11)]}}),[dag(1)]:D({Valheim:60},{ly:[1,t(20,10),200]}),[dag(0)]:D({Hemmelig:60},{f:{Hemmelig:[t(1),t(5)]}})},
  pc:[[kl(9,'19:45'),kl(9,'22:00')],[kl(8,'19:00'),kl(7,'01:00')],[kl(2,'10:00'),kl(2,'11:00')],[kl(1,'20:00'),kl(1,'21:00')],[kl(0,'06:00'),kl(0,'07:05')]],
  sess:[S('Valheim',9,'20:00',60),S('Hades II',8,'20:00',30),S('Valheim',8,'23:00',90),S('Valheim',1,'20:00',60),S('Hemmelig',0,'06:05',60)],...o});
b=await chromium.launch();
await Promise.all([
async()=>{
  const p=await apne(X(),{hash:'spill'}),V=await rader(p,'games','Valheim'),A=await rader(p,'games','Hades II'),P=await rader(p,'pc');
  lik('sanger og tid med musikk i Valheim',[V.hoert.v,V.musikk.v*60,V.hoert.siden],[4,800,dag(9)]);lik('sangen og artisten du spiller mest der',[V.sangen.v,V.sangen.naar,V.artisten.v],['One',{tekst:'2 plays'},'Artist A']);ok('lenkene går til musikken',/song/.test(V.sangen.gaa)&&!!V.artisten.gaa,V);
  lik('Hades II har sin egen, og bare det som gikk mens det var åpent',[A.hoert.v,A.musikk.v*60,A.artisten.v,'sangen'in A],[1,200,'Artist B',false]);
  lik('fra PC-en til et spill: midten av 15, 60, 0 og 5 minutter',[P.foerspill.v,P.foerspill.siden],[15,dag(9)]);lik('raskest',[P.raskest.v,P.raskest.naar],[0,{k:dag(1),n:'Valheim'}]);
  lik('først og sist, natten hører til kvelden før',[P.foerst.v,P.foerst.naar,P.sist.v,P.sist.naar],['Valheim',{tekst:'2 days'},'Valheim',{tekst:'3 days'}]);lik('lengst i ett program er ikke et spill',[P.lengstprog.v,P.lengstprog.naar],[60,{k:dag(2),n:'Notepad'}]);
  ok('et skjult spill nevnes aldri',!/Hemmelig/.test(JSON.stringify([P,V])));ok('ingen id to ganger',await p.e("medBuf(()=>[['pc',''],['games','Valheim']].every(([o,v])=>{const I=STATOMR[o].regn(v).flatMap(g=>(g.rader||[]).map(r=>r.id));return new Set(I).size===I.length}))"));
  for(const[h,re]of[['stats/pc',/Usual time before a game/],['stats/games/Valheim',/With music on/]])for(const w of[1300,420]){await p.setViewportSize({width:w,height:1800});await p.evaluate(h=>location.hash=h,h);await p.vent(600);await p.evaluate(()=>document.querySelector('[data-do=alshel][aria-expanded=false]')?.click());await p.vent(200);const s=await naa(p),x=await p.textContent('#view');ok(h+' ved '+w,re.test(x)&&!s.rart&&!/NaN|undefined/.test(x)&&await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),[s.rart,x.slice(0,200)]);if(${JSON.stringify(BILDER)})await p.screenshot({path:${JSON.stringify(BILDER)}+'/kryss-'+h.split('/')[1]+'-'+w+'.png'})}
  ok('ingen feil',!p.feil.length,p.feil);await p.context().close()},
async()=>{ // Korte spor teller i artistens tid, også uten én hel avspilling.
  for(const s of [30,20]){
    const a=t(20),p=await apne(X({lytt:[['One','Alfa',200,''],['Two','Beta',200,''],['Three','Beta',200,''],['Four','Beta',200,'']],days:{[dag(1)]:D({Valheim:2},{ly:[0,a,s,1,a+30,20,2,a+60,20,3,a+90,20]})},sess:[S('Valheim',1,'20:00',2)]}),{hash:'spill'}),V=await rader(p,'games','Valheim');
    lik('artist og lyttetid med første spor på '+s+' sekunder',[V.hoert?.v,Math.round(V.musikk?.v*60),V.artisten?.v,V.artisten?.naar?.tekst,'sangen'in V],[s===30?1:0,s+60,'Beta','1 min',false]);await p.context().close()
  }},
async()=>{ // Uten musikk, uten spill, og med rare tall
  const p=await apne(X({lytt:undefined,sess:[],days:{[dag(2)]:D({Notepad:60})}}),{hash:'spill'}),V=await rader(p,'games','Valheim'),P=await rader(p,'pc');ok('uten musikk og økter: ingen rader',!('hoert'in V)&&!('foerspill'in P)&&P.timer.v>0,[V.hoert,P.foerspill,P.timer]);await p.context().close();
  const q=await apne(X({pc:[[kl(1,'20:00')],null,['x','y']]}),{hash:'spill'}),Q=await rader(q,'pc');ok('ødelagte tider velter ingenting',Q.timer.v>0&&!q.feil.length,q.feil);await q.context().close()},
].map(f=>f().catch(e=>ok('krasj',false,e.stack))));
await b.close();fs.unlinkSync(HTML);console.log(pass+' ok '+feil+' feil');process.exit(feil?1:0);`;
new AsyncF('require','__dirname','process','globalThis',kode)(require,__dirname,process,globalThis).catch(e=>{console.error(e);process.exit(1)});
