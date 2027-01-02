// Fra navn på et spill til id-en på Steam (src/bildekilde.js), mot liksom-svar. Ingenting hentes fra nettet. Kjør: node program/bildekilde-test.js
let pass=0,fail=0;const ok=(n,v,x='')=>{v?pass++:fail++;console.log(v?'ok  ':'FEIL',n,v?'':JSON.stringify(x))};
const BUTIKK={'Rust':[[252490,'Rust'],[1,'Rusty Lake']],'FORTIFY':[[505040,'FORTIFY'],[378260,'Fortify']],'Late Shift':[[584980,'Late  Shift'],[2890610,'Late-Shift']],'Tvilling':[[21,'Tvil ling'],[22,'Tvil-ling']],'Sea of Thieves':[[1172620,'Sea of Thieves: 2026 Edition'],[4373290,'Sea of Thieves Original Soundtrack – 2026 Edition']],
  'shapez 2':[[2162800,'shapez 2 - Factory'],[3008500,'shapez 2 Extended Soundtrack']],'The Crew':[[646910,'The Crew™ 2']],'Battlefield 6':[[2807960,'Battlefield™ 6'],[9,'Battlefield™ 6 Beta']],'Lyd':[[31,'Lyd - Deluxe Edition']],'Football Manager 2021':[[1275920,'Football Manager 2021 In-game Editor']]};
const TYPE={9:1,31:11},ANT={584980:9000,2890610:12,21:900,22:800};
const WIKI={'Football Manager 2021':[['Q1',['Football Manager 2021'],'1263850']],'The Crew':[['Q2',['The Crew'],'241560'],['Q3',['The Crew 2'],'646910']],'Dobbel':[['Q4',['Dobbel'],'41'],['Q5',['Dobbel'],'42']]};
let wVentS=0,wGanger=0,wTid=[];let kall=[],wikiNede=false,nede=false;const E={};for(const L of Object.values(WIKI))for(const[q,N,id]of L)E[q]={labels:{en:{value:N[0]}},aliases:{},claims:{P1733:[{rank:'normal',mainsnak:{datavalue:{value:id}}}]}};
let medAdr=[];const nettJson=async(v,vei,ua)=>{kall.push(v);medAdr.push([v,ua||'']);const u=new URL('https://x'+vei).searchParams;if(nede)throw Error('NETT: nett');
  if(v==='store.steampowered.com')return{items:(BUTIKK[u.get('term')]||[]).map(([id,name])=>({type:'app',id,name}))};
  if(v==='api.steampowered.com')return{response:{store_items:JSON.parse(u.get('input_json')).ids.map(({appid})=>({appid,type:TYPE[appid]||0,reviews:{summary_filtered:{review_count:ANT[appid]||0}}}))}};
  wTid.push(performance.now());if(wGanger>0){wGanger--;throw Object.assign(Error('NETT: svar'),{kode:429,vent:wVentS})}
  if(wikiNede)throw Error('NETT: svar');if(u.get('list')==='search'){const s=u.get('srsearch');if(!/ haswbstatement:P1733$/.test(s))throw Error('uten filter');return{query:{search:(WIKI[s.replace(/ haswb.*/,'')]||[]).map(x=>({title:x[0]}))}}}return{entities:E}};
const K=require('./src/bildekilde.js')({nettJson,likn:n=>String(n).toLowerCase().replace(/[™®©]/g,'').replace(/[^\p{L}\p{N}]+/gu,''),tekst:(x,n=120)=>String(x??'').slice(0,n),takt:0,sek:20,ADRESSE:' ( adresse )'}),f=K.steamnavn;
(async()=>{
  kall=[];ok('helt likt navn: ett kall',await f('Rust')==='252490'&&kall.length===1,kall);
  ok('to like: samme store og små bokstaver',await f('FORTIFY')==='505040');ok('to like: den nesten alle spiller',await f('Late Shift')==='584980');ok('to like, og ikke klart: ingen',await f('Tvilling')==='');
  ok('ny undertittel hos butikken, ikke lydsporet',await f('Sea of Thieves')==='1172620');ok('navn med strek',await f('shapez 2 - Factory')==='2162800');ok('beta viser spillet, også med ™',await f('Battlefield™ 6 Open Beta')==='2807960',await f('Battlefield™ 6 Open Beta'));
  ok('tatt ut av salg: Wikidata vet id-en',await f('Football Manager 2021')==='1263850');ok('aldri toeren når du spiller eneren',await f('The Crew')==='241560');ok('bare lydsporet finnes: ingen',await f('Lyd')==='');ok('to like hos Wikidata: ingen',await f('Dobbel')==='');ok('finnes ikke',await f('Finnes ikke')==='');
  kall=[];ok('tomt navn spør ikke',await f(' ™ ')===''&&!kall.length);
  wikiNede=true;ok('Wikidata nede: butikken holder når den har svaret',await f('Sea of Thieves')==='1172620');ok('Wikidata nede og ikke funnet: feil, så det prøves igjen',await f('Football Manager 2021').catch(e=>e.message)==='NETT: svar');wikiNede=false;
  // Ber Wikidata om å vente, venter hele køen, og det samme kallet prøves én gang til.
  wGanger=1;wVentS=10;wTid=[];const[a1,a2]=await Promise.all([f('Football Manager 2021'),f('The Crew')]);ok('for mange kall: venter så lenge tjenesten ber om, og prøver igjen',a1==='1263850'&&a2==='241560'&&wTid.length===5&&wTid[1]-wTid[0]>=195,[a1,a2,wTid]);
  wGanger=2;wVentS=1;wTid=[];ok('bare én gang til',await f('Football Manager 2021').catch(e=>e.message)==='NETT: svar'&&wTid.length===2,wTid);
  wGanger=1;wVentS=61;wTid=[];ok('over ett minutt: prøves igjen senere',await f('Football Manager 2021').catch(e=>e.message)==='NETT: svar'&&wTid.length===1,wTid);
  nede=true;ok('uten nett: feil, ikke «finnes ikke»',await f('Rust').catch(e=>e.message)==='NETT: nett');
  for(const[a,b]of[['Football Manager 2024','Football Manager 2024'],['Battlefield™ 2042','Battlefield 2042'],['Hades II','Hades II'],['Microsoft Flight Simulator (2020) 40th Anniversary Edition','Microsoft Flight Simulator'],['Legacy','Legacy']])ok('kortform: '+a,K.rot(a)===b,K.rot(a));
  ok('adressen til lageret går til Wikidata, aldri til Steam',medAdr.some(x=>x[0]==='www.wikidata.org')&&medAdr.every(([v,a])=>(v==='www.wikidata.org')===(a===' ( adresse )')),medAdr.slice(0,4));
  console.log(pass,'ok',fail,'feil');process.exit(fail?1:0)})();
