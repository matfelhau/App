// node side/boss-test.js. Bare oppdiktede målinger, ingen app eller filer med personlige tall.
process.env.TZ='Europe/Oslo';
const fs=require('node:fs'),assert=require('node:assert/strict'),les=n=>fs.readFileSync(__dirname+'/'+n+'.js','utf8');
const del=(n,fra,til)=>{const s=les(n),i=s.indexOf(fra),j=s.indexOf(til,i);assert(i>=0&&j>i);return s.slice(i,j)};
const p2=n=>String(n).padStart(2,'0'),key=t=>{const d=new Date(t);return[d.getFullYear(),p2(d.getMonth()+1),p2(d.getDate())].join('-')};
const from=k=>new Date(k+'T00:00:00'),pluss=(k,n)=>{const d=from(k);return key(d.setDate(d.getDate()+n))};
const mandag=t=>pluss(key(t),-((new Date(t).getDay()+6)%7)),tid=(k,h=12,m=0)=>from(k).setHours(h,m,0,0);
const lesKilde=del('logg','function loggSlaaI','// Øktene i Claude')+del('musai','const maKutt=','// En sang hører')+
  del('musai','const maBiter=','function maLedig')+require('./testhjelp.js').setning(les('lytt'),'const lyDag=')+'\n'+les('boss');
function lag(){
  const store={days:{},sess:[],apps:{A:'Spill',B:'Spill',C:'Spill',D:'Spill'},skjulte:[],lytt:[['Tune','Band']]};
  let spiller=false;
  const hjelp={store,key,from,pluss,mandag,playing:()=>spiller,skjulteNavn:()=>new Set(store.skjulte),likt:n=>n,
    catOf:n=>store.apps[n]||'Annet',HIDE:'Ikke mål',lyKan:(S,i)=>i};
  const f=new Function(...Object.keys(hjelp),'let dirty=false;'+lesKilde+
    ';return {bossSjekk,bossBytt,bossKamp,bossSvak,bossLiv,bossSeier,bossTall,renskBoss,bossFlytt,uke:(u,t)=>bossUke(u,maAktive(store.sess),skjulteNavn(),t)}')(...Object.values(hjelp));
  function spill(k,m,n='A',h=8){
    const d=store.days[k]||={a:{}};d.a[n]=(d.a[n]||0)+m;
    const s=tid(k,h);store.sess.push({s,e:s+m*60000,n,m});
  }
  return{...f,store,spill,foran:x=>spiller=x};
}
const u='2026-12-28',uke=n=>pluss(u,n*7),nær=(a,b)=>assert(Math.abs(a-b)<1e-6,a+' ≠ '+b);
{
  const {bossSjekk,store,spill,foran}=lag();
  assert.equal(bossSjekk(tid(u,7)),null);assert.equal(store.boss,undefined);
  spill(u,59);assert.equal(bossSjekk(tid(u,9)),null);
  store.days[u].a.Editor=1;foran(true);assert.equal(bossSjekk(tid(u,10)),null);assert.equal(store.boss,undefined);
  foran(false);const r=bossSjekk(tid(u,10));assert.equal(r.liv,600);nær(r.igjen,600-59*1.2);
  store.days[u].a.A=20;assert.equal(bossSjekk(tid(u,10,4)),r);nær(bossSjekk(tid(u,10,5)).igjen,529.2); // livet går aldri opp når en dag rettes
  assert.equal(store.boss.igjen,600);assert.equal(store.boss.gitt,46.8);assert.equal(bossSjekk(tid(uke(1))),null);assert.equal(bossSjekk(tid(uke(2))),null);
  spill(uke(3),60);const neste=bossSjekk(tid(uke(3)));assert.equal(neste.id,r.id);assert.equal(store.boss.igjen,529.2);assert.equal(store.boss.gitt,undefined);nær(neste.igjen,385.2);
}
{
  const {bossSjekk,store,spill,bossBytt,bossFlytt}=lag();spill(u,180);
  assert.equal(bossSjekk(tid(u,9)).igjen,528);assert(bossBytt(['B','B'],tid(u,9)));
  assert(bossBytt(['B'],tid(u,9,1)));assert.equal(store.boss.bytter.length,1);
  nær(bossSjekk(tid(u,11)).igjen,600-60*1.2-120);assert.deepEqual(store.boss.bytter[0].lag,['B']);
  bossFlytt(store,'B','C');assert.deepEqual(store.boss.bytter[0].lag,['C']);
  assert.deepEqual(bossSjekk(tid(u,11,1)).lag,['C']);
  store.skjulte=['C'];assert.deepEqual(bossSjekk(tid(u,11,2)).lag,[]);assert(!bossBytt(['C'],tid(u,12)));
}
{
  const {bossLiv,bossSvak,bossKamp,bossSeier}=lag();
  assert.equal(bossLiv([],0),600);assert.equal(bossLiv([10],0),240);assert.equal(bossLiv([1500,300,400,500,600]),450);
  assert.equal(bossLiv([1000],400),500);assert.equal(bossLiv([250],400),300);
  const tall={sum:100,kode:10,musikk:9,kveld:9,G:new Map([['A',72],['D',9]])};
  assert.deepEqual(bossSvak([tall],['A','B','C'],'favoritt',1),['kode','favoritt']);
  const b={liv:240,igjen:240,lag:[],topp:['A'],bytter:[],sv:['favoritt','kveld']};
  const r=bossKamp(b,[{s:0,e:12000,type:'spill',p:1,kveld:true,n:'A'}]);
  assert.equal(r.igjen,0);assert.deepEqual(r.slag,['A',140*60000]); // 60 min dobbelt, så 80 min med kveldsbonus
  assert.deepEqual(r.treff.map(x=>x.skade),[120,120]);
  const del=(n,s,e,p=1)=>({n,s:s*60,e:e*60,p,type:'kode'});
  const kamp=bossKamp(b,[del('Coding',0,40),del('Musikk',5,15,.2),del('B',40,45),
    del('Coding',69,70),del('Coding',100,101),del('C',102,103),del('D',104,105),del('E',106,107)]);
  assert.deepEqual(kamp.treff.map(x=>[...x.slag,x.skade]),[
    ['E',107*60000,1],['D',105*60000,1],['C',103*60000,1],
    ['Coding',101*60000,1],['Coding',70*60000,43],['B',45*60000,5]]);
  assert.equal(kamp.treff.reduce((sum,x)=>sum+x.skade,0),b.igjen-kamp.igjen);
  const hist=[1,2,3,4].map(i=>({u:uke(-i),sjelden:false}));
  assert(bossSeier({hist,fra:u,id:'lag',fro:1,dager:0},['A',tid(u)]).sjelden);
}
{
  const {store,bossSjekk,bossTall,uke:hent}=lag();
  store.days[u]={a:{Editor:60},t:{Editor:{9:60}},f:{Editor:[32400,36000]},akt:{c:[0,36000],x:[32700,34500]}};
  assert.equal(bossSjekk(tid(u)).igjen,564); // en time aktiv, uansett nattarbeid og parallelle agenter
  store.days[u].akt={c:[0,3600]};assert.equal(bossTall(hent(u,tid(u)).L).kode,0);
  delete store.boss;store.days[u].ly=[0,32400,3600,0,32400,3600];assert.equal(bossSjekk(tid(u,13)).igjen,585);
  store.days[u].f={Editor:[32400,34200]};store.days[u].akt={c:[34200,36000]};
  assert.equal(bossTall(hent(u,tid(u)).L).kode,0);
  store.days[u].akt={c:[32400,36000]};assert.equal(bossTall(hent(u,tid(u)).L).kode,18);
}
{
  const {store,spill,bossSjekk,renskBoss}=lag();
  spill(u,540);store.skjulte=['A'];assert.equal(bossSjekk(tid(u,18)),null);
  store.skjulte=[];const r=bossSjekk(tid(u,19));assert.equal(r.hist.length,1);assert.equal(r.id,'bug');nær(r.igjen,r.liv-40*1.2);assert.equal(r.start,tid(u,8)+500*6e4);
  const kopi=JSON.parse(JSON.stringify(store.boss));renskBoss(store);assert.deepEqual(store.boss,kopi);
  assert.deepEqual(bossSjekk(tid(u,20)).hist,r.hist);
  store.days[u].a.A=60;const s=bossSjekk(tid(u,21));assert.deepEqual(s.hist,r.hist);nær(s.igjen,r.igjen); // en seier står, og den nye bossen får ikke livet tilbake
  store.boss={...kopi,igjen:0};renskBoss(store);assert.deepEqual(store.boss,{hist:kopi.hist});
  assert.doesNotThrow(()=>bossSjekk(tid(u,22)));assert.deepEqual(store.boss.hist,kopi.hist);
}
{ // Slettes eller skjules et spill midt i uka, går livet verken opp eller ned, og videre spill teller som før
  for(const slett of [true,false]){
    const {store,spill,bossSjekk,renskBoss}=lag();spill(u,100);spill(u,100,'B',10);
    const r=bossSjekk(tid(u,12)).igjen;
    if(slett){delete store.days[u].a.A;store.sess=store.sess.filter(x=>x.n!=='A')}else store.skjulte=['A'];
    nær(bossSjekk(tid(u,12,6)).igjen,r);renskBoss(store);
    if(!slett){store.skjulte=[];nær(bossSjekk(tid(u,12,7)).igjen,r);assert.equal(store.boss.gitt,0)}
    spill(u,50,'B',13);nær(bossSjekk(tid(u,15)).igjen,r-60);
  }
}
{ // Det samme spillet borte og tilbake, runde etter runde: skaden telles én gang, også når det er spilt imellom
  for(const måte of ['økt','type','skjul','mål']){
    const {store,spill,bossSjekk,renskBoss,foran}=lag();spill(u,100);spill(u,100,'B',10);
    let t=tid(u,12),r=bossSjekk(t).igjen;const sjekk=()=>bossSjekk(t+=360000).igjen;
    for(let i=0;i<4;i++){
      const S=store.sess,a=store.days[u].a.A;
      if(måte==='økt'){store.sess=S.filter(x=>x.n!=='A');delete store.days[u].a.A}else if(måte==='skjul')store.skjulte=['A'];else store.apps.A=måte==='type'?'Video':'Ikke mål';
      nær(sjekk(),r);assert(store.boss.gitt>0);renskBoss(store);
      // Spilles det mens spillet er borte, teller den nye tiden, og den gamle er fortsatt telt.
      if(i%2){const k=Math.round((t-from(u))/6e4)+1;foran(true);sjekk();foran(false);store.sess=[...store.sess,{s:+from(u)+k*6e4,e:+from(u)+(k+10)*6e4,n:'B',m:10}];store.days[u].a.B+=10;t+=9e5;r-=12;if(måte==='økt')S.push(store.sess.at(-1))}
      // Den nye tiden kan også komme i samme regning som det gamle spillet.
      if(i===3){nær(sjekk(),r);const k=Math.round((t-from(u))/6e4)+1,x={s:+from(u)+k*6e4,e:+from(u)+(k+5)*6e4,n:'B',m:5};store.sess=[...store.sess,x];S.push(x);store.days[u].a.B+=5;t+=6e5;r-=6}
      if(måte==='økt'){store.sess=S.sort((a,b)=>a.s-b.s);store.days[u].a.A=a}else if(måte==='skjul')store.skjulte=[];else store.apps.A='Spill';
      nær(sjekk(),r);nær(store.boss.gitt,0);
    }
  }
}
{ // Tall som alt er lagret, står når rettelsen kommer, og etter en omstart
  const {store,spill,bossSjekk}=lag();spill(u,100);bossSjekk(tid(u,12));Object.assign(store.boss,{gitt:60,naa:420});
  nær(bossSjekk(tid(u,12,6)).igjen,420);assert.equal(store.boss.gitt,60);
  store.boss=JSON.parse(JSON.stringify(store.boss));spill(u,10,'A',13);nær(bossSjekk(tid(u,14)).igjen,408);assert.equal(store.boss.gitt,60);
}
for(const k of ['2026-03-29','2026-10-25','2026-12-31']){
  const {store,spill,bossTall,uke:hent}=lag();spill(k,60,'A',20);
  const t=tid(k,20);store.days[k].ly=[0,(t-from(k))/1000,7200];
  const T=bossTall(hent(mandag(t),tid(k,23)).L);nær(T.sum,75);nær(T.kveld,75);nær(T.musikk,15);
  store.sess[0].b=[[t+6e5,t+18e5]];store.days[k].a.A=40;
  nær(bossTall(hent(mandag(t),tid(k,23)).L).musikk,20);
}
{
  const {store,bossSjekk,renskBoss}=lag(),s=tid(pluss(u,6),14),e=tid(uke(1),0,30);
  store.sess=[{s,e,m:630,n:'A'}];store.days[pluss(u,6)]={a:{A:600}};store.days[uke(1)]={a:{A:30}};
  assert.equal(bossSjekk(e),null);assert.equal(store.boss.hist.length,1);
  assert.deepEqual(store.boss.hist[0].slag,['A',s+500*60000]);assert.equal(store.boss.hist[0].u,u);
  store.boss.hist.push(null,{id:'bad'},store.boss.hist[0]);store.boss.bytter.push({t:'?'});renskBoss(store);
  assert.equal(store.boss.hist.length,1);assert.deepEqual(store.boss.bytter,[]);
  store.days[uke(1)].a.Editor=30;assert.equal(bossSjekk(e+6e5).id,'bug');assert.equal(store.boss.hist.length,1);
}
{
  const {store,spill,bossSjekk}=lag();for(let i=1095;i>=0;i--)spill(pluss(u,-i),60);
  const r=bossSjekk(tid(u));assert.equal(r.liv,420);assert.equal(r.igjen,276);assert.equal(bossSjekk(tid(u,12,1)),r);
  assert.equal(store.boss.hist.length,0);
}
{ // Den neste bossen kommer fra det siste slaget. Livet følger det du pleier i dagene som er igjen, og kampen fortsetter mandag
  const {store,spill,bossSjekk,renskBoss,bossBytt}=lag();
  for(let w=-4;w<0;w++){spill(pluss(uke(w),1),100);spill(pluss(uke(w),5),300,'B');} // 400 i uka, 300 av dem på lørdag
  const fre=pluss(u,4),lør=pluss(u,5);spill(fre,400);const r=bossSjekk(tid(fre,18));
  assert.equal(r.hist.length,1);assert.equal(r.hist[0].id,'lag');assert.equal(r.id,'bug');assert.equal(r.liv,480);assert.equal(r.start,r.hist[0].slag[1]);
  assert.equal(r.dager+1+4,1); // første dag for den nye
  const før=r.igjen;spill(lør,30,'B');const t=bossSjekk(tid(lør,12));assert(t.igjen<før);
  const kopi=JSON.parse(JSON.stringify(store.boss));renskBoss(store);assert.deepEqual(store.boss,kopi);nær(bossSjekk(tid(lør,13)).igjen,t.igjen);
  // Øktene før det siste slaget slettes: den nye bossen merker det ikke.
  store.sess=store.sess.filter(x=>x.s!==tid(fre,8));delete store.days[fre];nær(bossSjekk(tid(lør,14)).igjen,t.igjen);assert.equal(store.boss.hist.length,1);
  spill(uke(1),60);const m=bossSjekk(tid(uke(1),12));assert.equal(m.id,'bug');assert.equal(m.start,undefined);assert.equal(m.dager,3);assert(m.igjen<t.igjen);
  renskBoss(store);assert.equal(store.boss.id,'bug');
}
{ // Spiller du jevnt, er det omtrent ett kort i uka. Flere kommer bare i en god uke.
  const {store,spill,bossSjekk}=lag();for(let d=0;d<140;d++){const k=pluss(u,d);spill(k,70,'ABCD'[d%4],18);spill(k,50,'ABCD'[d%3],20);bossSjekk(tid(k,23,50))}
  const n=store.boss.hist.length;assert(n>=18&&n<=26,n+' kort på 20 uker');
}
{ // To seire i samme uke gir to kort, også etter en omstart
  const {store,spill,bossSjekk,renskBoss}=lag();for(let d=0;d<4;d++)spill(pluss(u,d),600,'A',8);
  const r=bossSjekk(tid(pluss(u,3),20));assert(r.hist.length>=3,r.hist.length);assert(r.hist.every(x=>x.u===u));assert.equal(new Set(r.hist.map(x=>x.id)).size,r.hist.length);
  for(let i=1;i<r.hist.length;i++)assert(r.hist[i].slag[1]>r.hist[i-1].slag[1]);
  const kopi=JSON.parse(JSON.stringify(store.boss));renskBoss(store);assert.deepEqual(store.boss,kopi);assert.deepEqual(bossSjekk(tid(pluss(u,3),21)).hist,r.hist);
}
{ // En boss som var slått da den nye måten kom: den neste begynner der den forrige sluttet
  const {store,spill,bossSjekk,renskBoss}=lag();spill(u,500);const slag=['A',tid(u,16,20)];spill(pluss(u,1),60,'B');
  store.boss={nr:1,id:'lag',fro:5,liv:600,igjen:600,fra:u,sv:['',''],lag:['A'],valgt:false,topp:['A'],bytter:[],dager:0,naa:0,hist:[{id:'lag',u,dager:1,slag,sjelden:false}]};
  renskBoss(store);const r=bossSjekk(tid(pluss(u,1),12));assert.equal(r.hist.length,1);assert.equal(r.id,'bug');assert.equal(r.start,slag[1]);assert(r.igjen<r.liv);
}
console.log('OK: ukeskifte, sommertid, årsskifte, tre år, lagbytte, skade, aktivitet, retting, kort og opprydding.');
