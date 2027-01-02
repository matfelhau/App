// #359. Kjør node side/tallhull-test.js. Ingen nettleser eller lagrede brukerdata.
const a=require('node:assert/strict'),fs=require('node:fs'),les=n=>fs.readFileSync(__dirname+'/'+n+'.js','utf8');
function del(n,fra,til){
  const t=les(n),i=t.indexOf(fra),j=t.indexOf(til,i+1);
  a.ok(i>=0&&j>i,n);return t.slice(i,j)
}
const add=L=>L.reduce((s,x)=>s+x,0),timer=(x=0)=>[x,...Array(23).fill(0)];
{
  const {tolk,tilbakeNr,KOPIER,helDag,reddDager}=new Function('add',
    del('lagring','const tolk=','// Hovedprogrammet')+del('lagring','const erObj=','const helOkt=')+
    'return {tolk,tilbakeNr,KOPIER,helDag,reddDager}')(add);
  for(const days of [[],5,null])a.equal(tolk(JSON.stringify({days})),null);
  a.equal(tilbakeNr({tilbakeNr:1}),1);
  for(const n of ['6','u12','m11'])a.ok(KOPIER.includes('/data-kopi-'+n+'.json'));
  const god={a:{A:3},h:timer(3),t:{A:{0:3}},ai:['x','y']};
  for(const feil of [{a:{A:-1}},{h:[...timer(),0]},{h:timer(NaN)},{t:{A:['feil']}},{ai:[1]}])a.equal(helDag({...god,...feil}),false);
  const D={a:null,b:null,c:{a:{A:'',B:false},h:[],ai:['x',3]},d:{a:[],h:timer(3)},e:{a:{A:3},t:god.t}};
  reddDager(D,{a:god,c:god,d:god});
  a.deepEqual(D,{a:god,c:{a:god.a,h:god.h,ai:god.ai},d:{a:god.a,h:god.h},e:{a:god.a,t:god.t,h:god.h}})
}
{
  const tom=new Function('bareSkjult','tilbakeNr',les('sletting')+';return tomStore')(()=>null,()=>7);
  const valg=Object.fromEntries('theme farge ramme hjorne storetall looks tekst tidsform tidstor meny menyrekke faner rad oppsett oktrute oktpc utf fold hide linje'.split(' ').map((k,i)=>[k,i]));
  const s=tom({...valg,days:{a:1},sess:[1],nytt:1},42);
  for(const [k,v] of Object.entries(valg))a.equal(s[k],v,k);
  a.deepEqual(s.days,{});a.deepEqual(s.sess,[]);a.equal(s.nytt,undefined);a.equal(s.tilbakeNr,7)
}
{
  const who=new Function('has','VERKTOY','likt','spsSti','spsMaalt','spsSkjul',del('program','const GAMES=','const catOf=')+';return who')(Object.hasOwn,new Set,x=>x.toLowerCase(),n=>n,n=>n,()=>{});
  const spill={cs2:'Counter-Strike 2',rocketleague:'Rocket League',gta5:'Grand Theft Auto V',gta5_enhanced:'Grand Theft Auto V',r5apex:'Apex Legends',overwatch:'Overwatch 2',wow:'World of Warcraft',cod:'Call of Duty',dota2:'Dota 2',genshinimpact:'Genshin Impact',starrail:'Honkai: Star Rail',zenlesszonezero:'Zenless Zone Zero',bh3:'Honkai Impact 3rd',yuanshen:'Genshin Impact',hearthstone:'Hearthstone',sc2:'StarCraft II',wowclassic:'World of Warcraft',rdr2:'Red Dead Redemption 2',nikke:'NIKKE',pgr:'Punishing: Gray Raven'};
  for(const [n,navn] of Object.entries(spill))a.deepEqual(who({n:n.toUpperCase()}),[navn,'Spill'])
}
{
  const store={days:{0:{a:{A:4,B:3,C:9}},1:{a:{A:8}},2:{a:{A:6}}},sess:[{s:1,m:1,n:'A'},{s:2,m:3,n:'B'}]},buf={A:3};
  const R=new Function('store','bibBuf','Date',`
    const key=String,dagNk=String,HIDE='skjult',catOf=n=>n==='C'?HIDE:'Spill',pcMed=()=>true,pcPaa=false,
      uten=new Set(['A']),lagMed=n=>n==='B';
    ${les('regning')}
    return {maalteDager,gameSess,mins,span,group,rank,week,unitK}`)(store,buf,{now:()=>1});
  a.deepEqual(R.maalteDager(),['0','1']);a.deepEqual(R.gameSess(),[store.sess[0]]);
  for(const [f,m] of Object.entries({'':7,'c:Spill':7,'s:Spill|AI':7,'a:A':4,'v:Spill':3,'l:1':3}))a.equal(R.mins(0,f),m,f);
  a.equal(R.span(1,0,''),15);a.deepEqual([...R.group(1,0,'','c')],[['Spill',15]]);
  a.deepEqual(R.rank(R.group(1,0,'','n')),[['A',12],['B',3]]);
  a.equal(R.unitK(),'t');buf.A=20;a.equal(R.unitK(),'d');
  const uke=new Function('Date',les('regning')+';return week')(Date);
  a.equal(uke(new Date(2027,0,1)),53)
}

{
  const d={a:{A:6,B:3},h:[5,4],t:{A:{0:2},B:{0:1}}},store={days:{0:d}};
  const D=new Function('store','add',`
    const key=String,dayAt=k=>k,HIDE='skjult',catOf=n=>n==='A'?'Spill':HIDE,mins=()=>6,
      age=()=>1,Date=class{getHours(){return 2}},gameSess=()=>[{s:0,e:7200000,m:100}],
      dagPunkt=(k,i)=>(i-24*k)*3600000,aktiv=(_,a,b)=>Math.max(0,b-a),
      $=()=>({clientWidth:900}),near=String,p2=String,dagNaa=()=>{},plot=B=>B;
    ${les("dager")}
    return {hver,timeplott}`)(store,add);
  a.deepEqual(D.hver(1),timer());
  a.deepEqual(D.hver(0),[2+2*4/6,4*4/6]);
  store.days[1]={a:{A:6,B:3},h:[6,3],t:{A:{0:6},B:{1:3}}};
  a.deepEqual(D.hver(1),[6,0]);
  d.h=[...d.h,...Array(22).fill(0)];
  const pc=D.timeplott(false),spill=D.timeplott(true);
  a.equal(pc.length,27);a.equal(pc[24].m,2+2*4/6);a.equal(pc[26].no,false);
  a.deepEqual(spill.slice(-3).map(x=>x.m),[50,50,0])
}
{
  const d={a:{A:12},h:[6,6,...Array(22).fill(0)],t:{A:{0:6,1:6}}},store={days:{d}};
  const R=new Function('store','add',`
    const bibGlemTid=()=>{},key=()=>'d',from=()=>0,day=()=>store.days.d,has=Object.hasOwn;
    ${del("rette","function fordel","function rettSlutt")}
    return {fordel,trekk,leggTilbake,lesKlokke}`)(store,add);
  a.deepEqual(R.fordel(6,[2,1,0],[1,2,9]),[1,2,3]);a.deepEqual(R.fordel(1,[1],[1]),[1]);
  for(const [s,v] of [['0 am',null],['12 pm',[12,0]],['23:60',null]])a.deepEqual(R.lesKlokke(s),v);
  const t=+new Date(2027,0,5,0,55),m=60000;
  const r=R.trekk('A',t,t+10*m,7,[[t,t+3*m]]);
  a.ok(store.tilbake);a.equal(d.a.A,5);a.deepEqual(d.h.slice(0,2),[4,1]);a.deepEqual(d.t.A,{0:4,1:1});
  d.a.A++;d.h[1]++;d.t.A[1]++;R.leggTilbake('A',r);
  a.equal(d.a.A,13);a.deepEqual(d.h.slice(0,2),[6,7]);a.deepEqual(d.t.A,{0:6,1:7});
  R.trekk('A',t,t+10*m,12,[]);a.equal(d.a.A,1)
}
console.log('1 ok 0 feil');
