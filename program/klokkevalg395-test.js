// node program/klokkevalg395-test.js. Bare en midlertidig mappe, ingen klienter, prosesser eller nett.
const test=require('node:test'),a=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path'),crypto=require('node:crypto');
const time=36e5,id='c0123456789ab',start=Date.parse('2027-03-28T00:30Z');
function lag(t){
  const DIR=fs.mkdtempSync(path.join(os.tmpdir(),'klokke395-')),fil=(...v)=>path.join(DIR,...v),sone=process.env.TZ;
  t.after(()=>{if(sone===undefined)delete process.env.TZ;else process.env.TZ=sone;fs.rmSync(DIR,{recursive:true,force:true})});
  process.env.TZ='Europe/Oslo';
  let nå=start,takt=0;
  class Tid extends Date{constructor(...v){super(...(v.length?v:[nå]))}static now(){return nå}}
  const tom=()=>{},ur=()=>({unref:tom}),d={fs,DIR,path,crypto,HOME:DIR,ARTDIR:DIR,DATA:DIR,dev:true,env:{},state:{inst:'abcdef'},
    spiller:()=>false,opptatt:()=>false,tekst:(s,n)=>String(s).slice(0,n),finnProgram:()=>'',erMappe:m=>m===DIR,mappeTil:async()=>DIR,
    spawn(){throw Error('ingen start')},saveState:tom};
  // For korte interne tidsregler eksponeres bare den aktuelle funksjonen i prøveeksemplaret.
  const last=(n,o={},fra='',ut='')=>{
    const m={},s=fs.readFileSync(path.join(__dirname,'src',n+'.js'),'utf8');
    if(fra)a.ok(s.includes(fra),n);
    new Function('module','require','process','Date','performance','setTimeout','setInterval','clearTimeout','clearInterval',
      fra?s.replace(fra,'return '+ut+';'+fra):s)(m,require,{env:{}},Tid,{now:()=>takt},ur,ur,tom,tom);
    return m.exports({...d,...o})
  };
  const skriv=(n,o)=>{const f=fil(n);fs.mkdirSync(path.dirname(f),{recursive:true});fs.writeFileSync(f,JSON.stringify(o))};
  return{last,fil,skriv,tid:(t,ms=0)=>{nå=t;takt+=ms}}
}
test('Kopi av hver lokal dag gjennom dvale, begge klokkesprang og ny tidssone',async t=>{
  const {last,fil,skriv,tid}=lag(t),K=last('kopi'),M=fil('disk-Q');
  skriv('data.json',{days:{}});const dager=new Set;
  for(const [dato,dag] of [['2027-03-27T22:30Z','2027-03-27'],['2027-03-28T06:30Z','2027-03-28'],['2027-03-28T00:30Z','2027-03-28'],
    ['2027-03-28T01:30Z','2027-03-28'],['2027-10-31T00:30Z','2027-10-31'],['2027-10-31T01:30Z','2027-10-31'],['2027-10-31T23:30Z','2027-11-01'],['2027-10-31T23:30Z','2027-10-31']]){
    if(dager.size===4)process.env.TZ='America/New_York';
    tid(Date.parse(dato));await K.SKRIV['diskkopi:']('Q:');dager.add(dag);
    a.deepEqual(fs.readdirSync(M).sort(),[...dager].sort().map(x=>'MAYA '+x+' abcdef.json'));
    a.equal(JSON.parse(fs.readFileSync(path.join(M,'MAYA '+dag+' abcdef.json')))._med.laget,Date.parse(dato))
  }
});
test('Kø og sky våkner etter åtte timer uten å starte samme jobb to ganger',async t=>{
  const {last,fil,skriv,tid}=lag(t),K=last('jobber',{venter:{start:6e4,tikk:6e4,feil:[6e4]}});let n=0;
  K.type({navn:'prøve',finn:()=>n?[]:[{for:'x'}],kjor:()=>n++});t.after(()=>K.slutt());
  skriv('opptak/sky.json',{neste:start+time,lest:start});skriv('sky.bin',{});skriv('klipp',{});
  const S=last('sky',{opptak:{liste:()=>[{type:'klipp',id:'klipp',f:fil('klipp')}],logg(){}}});
  await K.runde();a.equal(n,0);a.equal((await S.jobb.finn()).length,0);
  tid(start+8*time,8*time);await K.runde();a.equal(n,1);a.equal((await S.jobb.finn()).length,1);
  tid(start-8*time);await K.runde();a.equal(n,1);a.equal((await S.jobb.finn()).length,1)
});
test('Lagrede valg og lokale frister ved gjentatt klokkeslett',async t=>{
  const {last,skriv,tid,fil}=lag(t),høst=Date.parse('2027-10-31T00:30Z');tid(høst);
  skriv('sjef.json',{P:[],B:{dag:'2027-10-31',N:{c:3,x:1}}});const J=last('sjef',{A:{krok:{}}}),bruk=()=>JSON.parse(J.LES['sjefbruk:']()).N.c;
  skriv('lenker.json',{'artist|sang':{i:[],d:høst,m:2}});const S=last('sangko'),sang=()=>JSON.parse(S.LES['sanglenker:']('[["Sang","Artist"]]'))[0];
  const U=last('utkast');await U.SKRIV['utkast:']('{"ny":"test"}');
  const felt=last('aichat')._.linje,m={S:[]};
  for(let i=0;i<2;i++){
    tid(høst+i*time,i*time);a.equal(bruk(),3);a.ok(U.venter());a.equal(sang(),'');
    felt(m,JSON.stringify({timestamp:'2027-10-31T02:30:00+0'+(2-i)+':00',type:'event_msg',payload:{type:'user_message',message:'test '+i}}),'x')
  }
  a.deepEqual(m.S.map(x=>x[2]),[høst,høst+time]);
  tid(høst+8*time,7*time);a.ok(!U.venter());await U.slutt();a.equal(JSON.parse(fs.readFileSync(fil('utkast.json'))).ny,'test');
  tid(høst+24*time,16*time);a.equal(bruk(),0);a.equal(sang(),null)
});
test('Idéer, oppslag og utløp etter dvale',async t=>{
  const {last,fil,skriv,tid}=lag(t);
  skriv('.maya/ideas/a.json',{title:'A',created:'2027-03-28T01:30:00+01:00'});skriv('.maya/ideas/b.json',{title:'B',created:'2027-03-28T03:30:00+02:00'});
  const I=last('ideer');a.deepEqual(JSON.parse(await I.LES['ideer:'](id)).L.map(x=>x.t),[start,start+time]);
  skriv('grokfunn.json',[{bt:start+time}]);const G=last('grokfunn',{mappe:async()=>fil('prosjekt')}),antall=async()=>JSON.parse(await G.LES['grokfunn:']()).F.length;
  a.equal(await antall(),1);
  const N=last('minide');fs.mkdirSync(fil('minliste','.maya','.git'),{recursive:true});
  a.equal(await N.SKRIV['minegen:']('{"id":"a","n":"A"}'),'ok');a.equal(Date.parse(JSON.parse(fs.readFileSync(fil('minliste','.maya','own','a.json'))).at),start);
  skriv('srnye.json',{t:start,N:{}});const ikon=last('typeikon',{hentJs:()=>({})});
  const T=last('twitch',{laas:{les:async f=>f.endsWith('svar.bin')?JSON.stringify({folk:[['test',{t:start,x:{plan:[],for:[]},b:''}]]}):'{"a":true}',slett(){}}});
  const folk=async()=>Object.keys(JSON.parse(await T.LES['twitchsist:']('test')).folk);
  const A=last('aisok',{filer:async()=>[],linje(){}});a.equal(JSON.parse(await A.LES['aisok:']('{"q":"test"}')).st,'ok');
  tid(start+8*time,8*time);a.equal(await antall(),0);a.deepEqual(await folk(),['test']);a.equal(await ikon.LES['srnye:'](),'0');
  tid(start+25*time,17*time);a.deepEqual(await folk(),[])
});
test('Frister ved dvale og tilbakestilling',async t=>{
  const {last,tid}=lag(t);
  const vent=last('skall',{PROG:'.',state:{skallBytte:{v:'1',t:start}}},'function vent(x)','vent');
  const frist=last('skysjef',{},'const PROV=new Map,start=async(p,id,ja)','frist');
  const {VERN,vernet}=last('prosjektkopi',{},'const lagKopi=async','{VERN,vernet}');VERN.set('1',start+time);a.ok(vernet('1'));
  const {vist,slett}=last('slettmappe',{},'return{LES:', '{vist,slett}');vist.set('x',{t:start});
  a.ok(vent({electron:'1'}));a.ok(!frist({til:start+time}));
  tid(start+8*time,8*time);a.ok(frist({til:start+time}));a.ok(vent({electron:'1'}));
  a.equal(await slett('x'),'gammel');a.ok(!vernet('1'));
  tid(start-time);a.ok(vent({electron:'1'}))
});
test('Takt og gamle svar etter at klokken er stilt tilbake',async t=>{
  const {last,tid,fil}=lag(t),svar=async()=>({v:1,teams:[],1:{success:false}});
  const wiki=last('bildekilde',{nettJson:svar},'const wiki=async','w'),om=last('omspill',{mappe:fil('spill'),nettJson:svar});
  const S=last('saker',{nettJson:svar}),P=last('prosjekt',{navn:()=>'',skriv(){}});
  const startNy=()=>P.SKRIV['prosjekt:']('{"sted":"claude","tekst":"test"}');
  let n=0,m=0;const E=last('endringer',{finnProgram:()=>{n++;return''}}),F=last('mappeflytt',{disk:()=>{m++;return false}});
  const les=async()=>{await wiki({});await E.LES['aiendringer:'](id);await F.let([fil('test')]);
    return[JSON.parse(await om.om('1')).t,JSON.parse(await S.LES['aisaker:']('test/test|1')).t,JSON.parse(await S.LES['aiteam:']()).lest,JSON.parse(await P.LES['aigrense:']()).t,await startNy(),n,m]};
  a.deepEqual(await les(),[start,start,start,start,'uten',1,1]);
  const før=start-8*time;tid(før,8*time);a.deepEqual(await les(),[før,før,før,før,'uten',2,2])
});

test('Gamle frister gjelder ikke når klokken går bakover',async t=>{
  const {last,tid,skriv}=lag(t);
  const {vist,slett}=last('slettmappe',{},'return{LES:', '{vist,slett}');vist.set('x',{t:start,id});
  skriv('lenker.json',{'artist|sang':{i:[],d:start,m:2}});
  const S=last('sangko'),U=last('utkast');await U.SKRIV['utkast:']('{"ny":"test"}');
  tid(start-8*time,8*time);
  a.deepEqual([U.venter(),JSON.parse(S.LES['sanglenker:']('[["Sang","Artist"]]'))[0],await slett('x')],[false,null,'gammel']);
  await U.slutt()
});
