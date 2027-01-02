// #250. Oppdater Steam to ganger når det gamle navnet nå brukes av et nettspill.
const h=require('./testhjelp.js'),AsyncF=Object.getPrototypeOf(async()=>{}).constructor;
async function test(){
  const a=require('node:assert/strict'),n='Torn (Steam)',spill=[['557520','Torn',120]];
  for(const type of ['eldre','begge','motsatt','egen','uten']){
    const x={apps:{Torn:{c:'Spill'}},foer:{Torn:150},haand:{Torn:30},steam:['Torn'],steamda:{d:'2026-12-20',m:{Torn:0}},days:{'2026-12-19':{a:{Torn:75},h:Array(24).fill(0),ai:[]}}};
    if(type==='begge'||type==='motsatt'){
      x.apps[n]={c:'Spill'};x.foer[n]=120;x.steam.push(n);x.steamda.m[n]=0;
      if(type==='motsatt')x.steam.reverse();
    }
    if(type==='egen'){x.apps[n]={c:'Spill'};x.foer[n]=60}
    if(type==='uten'){x.foer.Torn=120;delete x.haand}
    const p=await apne(x,{'steamnokkel:':'1','steamtimer:':JSON.stringify({spill})});
    await p.til('innstillinger');
    const oppdater=async()=>{for(const k of ['[data-do=steamtimer]','#sg','#sj'])await p.trykk(k);return p.data()};
    await oppdater();await p.trykk('#undo');
    const angret=await p.data();
    for(const k of ['foer','steam','steamda','haand'])a.deepEqual(angret[k],x[k]);
    for(let i=0;i<2;i++){
      const d=await oppdater();
      a.deepEqual(d.steam,[n]);a.deepEqual(d.foer,{...(type==='uten'?{}:{Torn:30}),[n]:type==='egen'?180:120});a.deepEqual(d.steamda.m,{[n]:0});
      a.equal(d.haand?.[n]||0,type==='egen'?60:0);a.equal(d.days['2026-12-19'].a.Torn,75);
    }
    await p.trykk('#undo');a.deepEqual((await p.data()).steam,[n]);await p.close();
  }
  // Timer for hånd på et nytt spill. Er spillet målt før du trykker Undo, blir det stående.
  for(const maalt of [false,true]){
    const p=await apne({apps:{},days:{}},{});await p.til('innstillinger');
    await p.trykk('[data-do=timerhand]');await p.fill('#hn','Nytt');await p.fill('#ht','2');await p.trykk('#hf .bk');
    if(maalt)await p.i('Nytt','D:\\\\spill\\\\nytt.exe',2);
    await p.trykk('#undo');const d=await p.data(),tid=Object.values(d.days).some(x=>x.a.Nytt>0);a.deepEqual([!!d.apps.Nytt,tid,d.foer?.Nytt||0],[maalt,maalt,0]);await p.close();
  }
}
new AsyncF('require','__dirname',h.start()+new Function('return`'+h.hode()+'`')()+'\ntry{await ('+test.toString()+')();console.log("OK #250")}finally{await b.close()}')(require,__dirname).catch(e=>{console.error(e);process.exitCode=1});
