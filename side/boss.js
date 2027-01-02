/* Ukas boss. Bare regning og lagring. bossSjekk kalles fra målingen, aldri fra tegningen.
   fra er mandagen i siste aktive uke, igjen er livet ved inngangen til den uka.
   Treffene denne uka regnes ut på nytt. En seier står når den først er vunnet, og livet går aldri opp:
   naa er livet ved forrige regning, og gitt er skaden som ble borte da et spill eller en økt ble slettet, skjult eller fikk en annen type.
   Kommer den tilbake, går gitt ned igjen, så den samme skaden ikke teller to ganger.
   Er bossen slått, kommer den neste med en gang. Da er start tidspunktet for det siste slaget, og bare det du gjør etterpå, treffer den nye.
   dager er dagene før uka i fra. Begynte kampen midt i en uke, regnes de fra start. */
const BOSSER=[['lag','Lag'],['bug','The Bug'],['queue','The Queue'],['loop','The Loop'],['patch','The Patch'],['heat','Overheat'],
  ['idle','The Idle One'],['cool','Cooldown'],['static','Static'],['spam','Pop-up'],['grind','The Grind'],['black','Blackout']];
const BOSSSV=['kode','musikk','favoritt','ny','kveld'];
const bossNavn=n=>typeof n==='string'&&!!n.trim(),bossLag=L=>Array.isArray(L)?[...new Set(L.filter(bossNavn))].slice(0,3):[];
function renskBoss(s){
  if(s.boss===undefined)return;
  const b=s.boss,id=n=>BOSSER.some(x=>x[0]===n),uke=u=>typeof u==='string'&&/^\d{4}-\d\d-\d\d$/.test(u)&&mandag(+from(u))===u;
  const sett=new Set,hist=[];
  for(const x of Array.isArray(b?.hist)?b.hist:[]){
    if(!id(x?.id)||!uke(x.u)||sett.has(x.u+x.id)||!Number.isSafeInteger(x.dager)||x.dager<1||x.slag!==null&&(!Array.isArray(x.slag)||!bossNavn(x.slag[0])||!Number.isFinite(x.slag[1])))continue;
    sett.add(x.u+x.id);hist.push({id:x.id,u:x.u,dager:x.dager,slag:x.slag?.slice(0,2)??null,sjelden:x.sjelden===true});
  }
  hist.sort((a,b)=>a.u.localeCompare(b.u));
  if(!id(b?.id)||!uke(b.fra)||!Number.isFinite(b.liv)||b.liv<240||!Number.isFinite(b.igjen)||b.igjen<=0||b.igjen>b.liv){
    if(hist.length)s.boss={hist};else delete s.boss;return;
  }
  b.hist=hist;b.nr=Number.isSafeInteger(b.nr)&&b.nr>0?b.nr:hist.length+1;b.valgt=b.valgt===true;
  b.fro=Number.isSafeInteger(b.fro)?b.fro:1;b.dager=Number.isSafeInteger(b.dager)&&b.dager>=0?b.dager:0;
  if(!(Number.isFinite(b.start)&&mandag(b.start)===b.fra))delete b.start;
  for(const k of['naa','gitt'])if(!(Number.isFinite(b[k])&&b[k]>=0))delete b[k];
  b.sv=[0,1].map(i=>BOSSSV.includes(b.sv?.[i])?b.sv[i]:'');b.lag=bossLag(b.lag);b.topp=bossLag(b.topp);
  b.bytter=(Array.isArray(b.bytter)?b.bytter:[]).filter(x=>Number.isFinite(x?.t)&&mandag(x.t)===b.fra&&Array.isArray(x.lag))
    .map(x=>({t:x.t,lag:bossLag(x.lag)})).sort((a,b)=>a.t-b.t);
}
// Ved sletting beholdes seieren, men ikke navnet eller tidspunktet for siste slag.
function bossSlett(s,S){
  const b=s.boss;if(!b)return;
  bossSist=null;
  const fjern=(x,f)=>{if(Array.isArray(x?.[f]))x[f]=x[f].filter(n=>!S.has(n))};
  fjern(b,'lag');fjern(b,'topp');
  if(Array.isArray(b.bytter))for(const x of b.bytter)fjern(x,'lag');
  if(Array.isArray(b.hist))for(const x of b.hist)if(x?.slag&&S.has(x.slag[0]))x.slag=null;
}
// Ved sammenslåing. Et rent visningsnavn slås i stedet opp med vis() når siden tegnes.
function bossFlytt(s,fra,til){
  const b=s.boss;if(!b)return;bossSist=null;
  const flytt=L=>bossLag(L?.map(n=>n===fra?til:n));
  if(b.id){b.lag=flytt(b.lag);b.topp=flytt(b.topp);for(const x of b.bytter)x.lag=flytt(x.lag)}
  for(const x of b.hist)if(x.slag?.[0]===fra)x.slag[0]=til;
}
const bossSynlig=(n,skj)=>catOf(n)==='Spill'&&!skj.has(likt(n));
// Arbeid med kode. Slå sammen samtidige agenter og redigeringsprogrammer.
// t setter tak per klokktime, f avgrenser til faktisk PC-bruk der den finnes.
function bossKode(d,start,slutt,legg,skj){
  const kode=n=>/^(Visual Studio Code|VS Code|Visual Studio|Cursor|IntelliJ IDEA|Rider|PyCharm|WebStorm|Android Studio|Zed)$/i.test(n);
  const arbeid=maBiter(Object.values(d.akt||{}).filter(Array.isArray).flat()),timer=new Map,F=[],K=[];
  for(const[n,T]of Object.entries(d.t||{})){
    if(catOf(n)===HIDE||skj.has(likt(n)))continue;
    if(d.f?.[n]){F.push(...d.f[n]);if(kode(n))K.push(...d.f[n])}
    for(const[h,m]of Object.entries(T)){
      if(!(m>0))continue;const o=timer.get(+h)||{pc:0,kode:0};timer.set(+h,o);
      o.pc+=m;if(kode(n))o.kode+=m;
    }
  }
  const foran=maBiter(F),redigering=maBiter(K);
  for(let t=start;t<slutt;t+=3600){
    const o=timer.get(new Date(t*1000).getHours());if(!o||!o.pc)continue;
    const x={s:t-start,e:Math.min(t+3600,slutt)-start},L=[];
    if(foran.length){
      maKutt(x,foran,(s,e)=>maKutt({s,e},arbeid,(a,b)=>L.push(a,b)));
      maKutt(x,redigering,(s,e)=>L.push(s,e));
    }else maKutt(x,arbeid,(a,b)=>L.push(a,b));
    // Uten eksakte bytter er timetallet det beste anslaget.
    let brukt=0;
    for(const[a,b]of maBiter(L)){const m=Math.min(b-a,o.pc*60-brukt);if(m>0){legg('kode','Coding',start+a,start+a+m,.6);brukt+=m}}
    const rest=Math.min(3600-brukt,o.kode*60-brukt,o.pc*60-brukt);
    if(rest>0){legg('kode','Coding',t,t+rest,.6);brukt+=rest}
    o.pc-=brukt/60;o.kode=Math.max(0,o.kode-brukt/60);
  }
}
// Tidsrom i sekunder, avgrenset ved lokal midnatt og kl. 20. En sang kan begynne dagen før.
function bossUke(u,X,skj,naa){
  const L=[];let pc=0;
  for(let i=0;i<7;i++){
    const k=pluss(u,i),start=+from(k)/1000,midnatt=+from(pluss(k,1))/1000,slutt=Math.min(naa/1000,midnatt);if(start>=slutt)break;
    const d=store.days[k]||{},kveld=from(k).setHours(20,0,0,0)/1000;
    const legg=(type,n,s,e,p)=>{
      const a=Math.max(start,s),b=Math.min(slutt,e);if(!(b>a))return;
      if(a<kveld)L.push({type,n,s:a,e:Math.min(b,kveld),p,kveld:false});
      if(b>kveld)L.push({type,n,s:Math.max(kveld,a),e:b,p,kveld:true});
    };
    const tid=new Map;
    for(const[n,m]of Object.entries(d.a||{}))if(m>0&&catOf(n)!==HIDE&&!skj.has(likt(n))){
      pc+=m;if(bossSynlig(n,skj))tid.set(n,m*60);
    }
    // Bruk de faktiske øktene med pausene trukket fra. Dagens rettede minutter bestemmer summen.
    const spill=[];maKutt({s:start,e:midnatt},X,(a,b,n)=>{
      const m=Math.min(tid.get(n)||0,b-a);if(m>0){spill.push([a,a+m,n]);tid.set(n,tid.get(n)-m)}
    });
    for(const[n,m]of tid)if(m>0){
      let rest=m;
      for(const[h,v]of Object.entries(d.t?.[n]||{})){
        if(rest<=0)break;const a=from(k).setHours(+h,0,0,0)/1000,r=Math.min(v*60,rest);
        if(r>0){spill.push([a,a+r,n]);rest-=r}
      }
      if(rest>0)spill.push([start,start+rest,n]);
    }
    const blokk=[];
    for(const[a,b,n]of spill){legg('spill',n,a,b,1);blokk.push(a,b)}
    const U=maBiter(blokk),musikk=[];
    for(const dag of[pluss(k,-1),k])for(const x of lyDag(dag,slutt))if(x.s<slutt&&x.e>start)musikk.push(Math.max(start,x.s),Math.min(slutt,x.e));
    for(const[a,e]of maBiter(musikk)){
      let s=a;
      maKutt({s,e},U,(a,b)=>{legg('musikk','Music',s,a,.25);s=b});legg('musikk','Music',s,e,.25);
    }
    bossKode(d,start,slutt,legg,skj);
  }
  return {u,pc,L};
}

// Rå skade før bonus fra lag og svakhet. Svakheter velges blant de fire siste kalenderukene.
function bossTall(L){
  const G=new Map;let sum=0,kode=0,musikk=0,kveld=0;
  for(const x of L){const m=(x.e-x.s)*x.p/60;sum+=m;if(x.kveld)kveld+=m;
    if(x.type==='spill')G.set(x.n,(G.get(x.n)||0)+m);else if(x.type==='kode')kode+=m;else musikk+=m}
  return{sum,G,kode,musikk,kveld};
}
function bossLiv(uker,sist){
  const U=uker.slice(-4),liv=U.length?Math.max(240,Math.round(U.reduce((a,b)=>a+b,0)/U.length)):600;
  return sist?Math.max(240,Math.min(Math.floor(sist*1.25),Math.max(Math.ceil(sist*.75),liv))):liv;
}
function bossSvak(U,topp,forrige,fro){
  const m={kode:0,musikk:0,kveld:0,favoritt:0,ny:0};let sum=0;
  for(const x of U){sum+=x.sum;m.kode+=x.kode;m.musikk+=x.musikk;m.kveld+=x.kveld;
    for(const[n,v]of x.G)if(n===topp[0])m.favoritt+=v;else if(!topp.includes(n))m.ny+=v}
  const V=BOSSSV.filter(k=>sum>0&&m[k]>=sum*.1);
  const velg=(s,t)=>{const L=V.length>1?V.filter(k=>k!==s):V;return L[t%L.length]||''};
  const a=velg(forrige,fro);return[a,velg(a,fro>>>8)];
}
// Splitt ved bytter og halv helse, også når flere ting gir skade samtidig.
function bossKamp(b,L){
  const punkt=new Map,aktive=new Set,treff=new Set,siste=new Map;
  function legg(t){if(!punkt.has(t))punkt.set(t,{inn:[],ut:[]});return punkt.get(t)}
  for(const x of L){legg(x.s).inn.push(x);legg(x.e).ut.push(x)}
  for(const x of b.bytter)legg(x.t/1000).lag=x.lag;
  let lag=b.lag,igjen=b.igjen,fra=0,slag=null;
  for(const[t,o]of [...punkt].sort((a,b)=>a[0]-b[0])){
    while(aktive.size&&fra<t&&igjen>0){
      const halv=igjen>b.liv/2,sv=b.sv[halv?0:1],grense=halv?b.liv/2:0;
      let sum=0,best=0,navn='',svak=false;
      for(const x of aktive){
        const spill=x.type==='spill',treffer=sv==='kveld'?x.kveld:sv===x.type||spill&&(sv==='favoritt'?x.n===b.topp[0]:sv==='ny'&&!b.topp.includes(x.n));
        const p=x.p*(spill&&lag.includes(x.n)?1.2:1)*(treffer?sv==='kveld'?1.5:2:1);
        sum+=p;if(p>best){best=p;navn=x.n;svak=treffer}
      }
      const skade=(t-fra)*sum/60,rom=igjen-grense,treffTid=skade>=rom?Math.min(t,fra+rom*60/sum):t;
      igjen=skade>=rom?grense:igjen-skade;
      // Flytt et samlet treff sist, også når andre aktiviteter kom imellom.
      const sist=siste.get(navn),del=sist&&fra-sist.til<1800?sist.del:{skade:0,svak:false};
      slag=[navn,Math.round(treffTid*1000)];
      del.slag=slag;del.skade+=Math.min(rom,skade);del.svak||=svak;
      treff.delete(del);treff.add(del);siste.set(navn,{til:treffTid,del});
      if(halv&&igjen===grense)siste.clear();
      fra=treffTid;
    }
    if(!igjen)break;
    for(const x of o.ut)aktive.delete(x);for(const x of o.inn)aktive.add(x);
    if(o.lag)lag=o.lag;fra=t;
  }
  return{igjen,slag,treff:[...treff].reverse()};
}
// Frøet følger uka. Omstart eller ny beregning gir ikke et nytt kast på kortet.
const bossFro=f=>(Math.imul(f,1664525)+1013904223)>>>0;
// Hele dager fra kampen begynte til mandagen i fra. Negativt når den begynte senere i den uka.
const bossDager=b=>b.start?-((new Date(b.start).getDay()+6)%7):b.dager;
function bossSeier(b,slag){
  const hist=b.hist,sjelden=bossFro(b.fro)%5===0||hist.length>=4&&!hist.slice(-4).some(x=>x.sjelden);
  let dager=1;while(dager<7&&+from(pluss(b.fra,dager))<slag[1])dager++;
  return{id:b.id,u:b.fra,dager:Math.max(1,bossDager(b)+dager),slag,sjelden};
}
// Spilltiden fram til forrige regning. Er den større nå enn da, er noe slettet kommet tilbake.
const bossEtter=(L,ms)=>{const t=ms/1000;return L.filter(x=>x.e>t).map(x=>x.s<t?{...x,s:t}:x)};
const bossFram=(L,t)=>L.filter(x=>x.s<t).map(x=>x.e>t?{...x,e:t}:x),bossSpilt=L=>L.reduce((s,x)=>x.type==='spill'?s+x.e-x.s:s,0);
// sist er forrige regning i samme lagring. Etter en omstart finnes den ikke, og da står tallene som er lagret.
function bossRegn(naa,sist=null,skjult=''){
  const u=mandag(naa),skj=skjulteNavn(),synlig=n=>bossSynlig(n,skj);
  let b=store.boss;
  if(b?.fra>u)return null;
  // En skadet aktiv rad skal ikke ta med seg et intakt kort fra samme uke.
  if(!b?.id&&b?.hist.some(x=>x.u===u))return null;
  // Også en økt som avsluttes på mandag, kan ha avgjort forrige uke.
  const start=+from(u),forrige=pluss(u,-7),fra=b?.fra||(store.sess.some(x=>x.s<start&&x.e>=start)?forrige:u);
  const uker=new Set([fra,u]),idag=key(naa);
  for(const k of Object.keys(store.days))if(k<=idag)uker.add(mandag(+from(k)));
  const alle=[...uker].sort(),X=maAktive(store.sess.filter(x=>synlig(x.n))),cache=new Map;
  const uke=k=>{if(!cache.has(k))cache.set(k,bossUke(k,X,skj,naa));return cache.get(k)};
  // Det du vanligvis har gjort de siste fire aktive ukene, og det som avgjør svakhetene. fraT er tiden inne i uka.
  const vanlig=(k,fraT=0)=>{
    const norm=[],siste=[],grense=pluss(k,-28);
    for(let i=alle.indexOf(k)-1;i>=0&&(norm.length<4||alle[i]>=grense);i--){
      const U=uke(alle[i]),T=bossTall(U.L);if(U.pc>=60&&norm.length<4)norm.unshift(fraT?bossTall(bossEtter(U.L,+from(alle[i])+fraT)).sum:T.sum);
      if(U.u>=grense)siste.push(T);
    }
    const spill=new Map,neste=pluss(k,7);
    for(const[d,x]of Object.entries(store.days))if(d<=idag&&d<neste)for(const[n,m]of Object.entries(x.a||{}))
      if(m>0&&synlig(n))spill.set(n,(spill.get(n)||0)+m);
    return{norm,siste,topp:[...spill].sort((a,b)=>b[1]-a[1]).slice(0,3).map(x=>x[0])};
  };
  // Den neste bossen, fra det siste slaget. Livet følger det du pleier å gjøre i den delen av uka som er igjen. Laget og svakheten gir mer skade enn minuttene,
  // så livet økes like mye. Uten det ga to timer om dagen tre kort i uka. Nå er det ett i en vanlig uke, og flere i en god.
  const nesteBoss=(b,t,hist)=>{
    t=Math.min(t,+from(pluss(b.fra,7))-1);
    const{norm,siste,topp}=vanlig(b.fra,t-from(b.fra)),nr=b.nr+1,fro=bossFro(b.fro),igjen=(+from(pluss(b.fra,7))-t)/6048e5;
    const liv=norm.length?Math.max(240,Math.round(1.6*norm.reduce((a,b)=>a+b,0)/norm.length)):Math.max(240,Math.round(600*igjen)),sist=b.bytter.filter(x=>x.t<=t).at(-1);
    return{nr,id:BOSSER[(nr-1)%BOSSER.length][0],fro,liv,igjen:liv,fra:b.fra,start:t,sv:bossSvak(siste,topp,b.sv[1],fro),
      lag:b.valgt?bossLag([...(sist?.lag||b.lag).filter(synlig),...topp]):topp,valgt:b.valgt,topp,bytter:b.bytter.filter(x=>x.t>t),dager:0,hist};
  };
  let svar=null,lagres=b;
  for(const k of alle){
    if(k<fra||k>u)continue;
    const D=uke(k);if(D.pc<60&&k!==b?.fra)continue;
    if(k!==b?.fra){
      const{norm,siste,topp}=vanlig(k);
      const ny=!b?.id||!b.igjen,nr=ny?(b?.nr??b?.hist.length??0)+1:b.nr,fro=bossFro(b?.fro??naa);
      const liv=ny?bossLiv(norm,b?.liv):b.liv,lag=b?.bytter?.at(-1)?.lag||b?.lag,valgt=!!b?.valgt;
      const sv=bossSvak(siste,topp,b?.sv?.[b.igjen>b.liv/2?0:1],fro);
      b={nr,id:ny?BOSSER[(nr-1)%BOSSER.length][0]:b.id,fro,liv,igjen:ny?liv:b.igjen,fra:k,sv:!ny&&b.igjen<=liv/2?[sv[1],sv[0]]:sv,
        lag:valgt?bossLag([...lag.filter(synlig),...topp]):topp,valgt,topp,bytter:[],dager:ny?0:bossDager(b)+7,hist:b?.hist||[]};
    }
    // En seier fra før den neste bossen kom med en gang.
    const vant=b.naa===0&&b.hist.find(x=>x.u===k&&x.id===b.id);
    if(vant)b=nesteBoss(b,vant.slag?.[1]??naa,b.hist);
    let r,L;
    for(;;){
      L=b.start?bossEtter(D.L,b.start):D.L;
      if(!b.valgt&&b.lag.length<3){
        const neste=bossLag([...b.lag,...[...bossTall(L).G].sort((a,b)=>b[1]-a[1]).map(x=>x[0])]);
        if(neste.length>b.lag.length)b={...b,lag:neste};
      }
      const kamp=(M=L)=>bossKamp({...b,igjen:Math.max(.01,b.igjen-(b.gitt||0))},M);r=kamp();
      // Flere runder, for svakheten byttes ved halvt liv.
      const jevn=M=>{for(let i=0;i<4;i++)b={...b,gitt:Math.max(0,Math.round(((b.gitt||0)+kamp(M).igjen-b.naa)*100)/100)};r=kamp()};
      if(b.naa>0&&r.igjen>b.naa+.01)jevn(L);
      // Bare skaden fra før forrige regning kan være kommet tilbake. Det du har gjort siden, teller som vanlig.
      else if(b.naa>0&&b.gitt>0&&sist?.u===k&&sist.nr===b.nr){
        const F=bossFram(L,sist.t/1000);if((sist.skjult!==skjult||bossSpilt(F)>sist.spilt+1)&&kamp(F).igjen<b.naa-.01)jevn(F);
      }
      if(b.naa>0&&r.igjen>b.naa)r.igjen=b.naa;
      if(r.igjen||!r.slag)break;
      b=nesteBoss(b,r.slag[1],[...b.hist,bossSeier(b,r.slag)]);
    }
    // Ingen aktiv uke etter denne? Behold utgangspunktet, så samme skade ikke trekkes fra igjen.
    lagres=b={...b,naa:Math.ceil(r.igjen*100-1e-6)/100};
    if(k!==u){b={...b,igjen:Math.max(.01,Math.round(r.igjen*100)/100)};continue}
    const lag=(b.bytter.at(-1)?.lag||b.lag).filter(synlig);
    svar={...r,nr:b.nr,start:b.start,dager:bossDager(b),spilt:bossSpilt(L),id:b.id,liv:b.liv,sv:b.sv[r.igjen>b.liv/2?0:1],lag,hist:b.hist.map(x=>x.slag&&skj.has(likt(x.slag[0]))?{...x,slag:['Hidden game',x.slag[1]]}:x)};
  }
  if(lagres&&JSON.stringify(store.boss)!==JSON.stringify(lagres)){store.boss=lagres;dirty=true}
  return svar;
}
let bossSist=null;
// Det som er skjult, og programmene som ikke skal måles.
const bossSkjult=()=>JSON.stringify([...skjulteNavn(),...Object.keys(store.apps||{}).filter(n=>catOf(n)===HIDE)]);
function bossSjekk(naa=Date.now()){
  if(playing()){
    if(bossSist?.s!==store)return null;
    bossSist.pause=true;
    return bossSist.skjult===bossSkjult()?bossSist.r:null;
  }
  const skjult=bossSkjult();
  if(bossSist?.s===store&&!bossSist.pause&&bossSist.skjult===skjult&&naa>=bossSist.t&&naa-bossSist.t<3e5&&mandag(naa)===bossSist.u)return bossSist.r;
  const r=bossRegn(naa,bossSist?.s===store?bossSist:null,skjult);bossSist={s:store,skjult,t:naa,u:mandag(naa),r,nr:r?.nr,spilt:r?.spilt||0};return r;
}
function bossBytt(lag,naa=Date.now()){
  if(playing())return false;
  const L=bossLag(lag),skj=skjulteNavn(),b=store.boss;
  if(!b||mandag(naa)!==b.fra||!L.length||!L.every(n=>bossSynlig(n,skj)))return false;
  const sist=b.bytter.at(-1);
  if(sist?.t>naa)return false;
  if(JSON.stringify(sist?.lag||b.lag)===JSON.stringify(L))return true;
  if(sist?.t===naa)b.bytter.pop();
  b.bytter.push({t:naa,lag:L});b.valgt=true;bossSist=null;dirty=true;return true;
}
