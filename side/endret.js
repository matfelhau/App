/* «Changed lately» i Settings, Data: det som er slettet eller tatt bort de siste sju dagene, med Undo på hver linje (t-angre A, valgt av Mathias 2.1.2027). Settes inn foran start.js av build.py. */
// store.endret=[{id, t: når, k: slaget (ENDRSLAG), g: spillet, T: navnet du har gitt, u: navnet på det som ble tatt bort, q: litt mer til linjen, v: når linjen først var for gammel, o: [det som skal til for å angre]}], nyeste først.
// Alt kobles på der beskjeden med Undo lages (say i tegning.js). Feltene i ENDRFELT huskes når du trykker, og sammenlignes når beskjeden kommer. Det som er borte og hører til et av slagene, blir en linje.
// Undo her legger bare til det som ble tatt bort, aldri et helt felt. Passer ikke alt lenger, gjøres ingenting, og grunnen står på linjen.
// Et steg i o er ett av disse. sti er veien inn i store, og [felt, verdi] i den er raden med den verdien.
//  ['r', sti, rad, plass, den før, den etter]  raden inn i listen igjen, mellom de samme naboene
//  ['m', sti, navn, verdi]                     navnet inn igjen. Finnes det nå, er det lagt tilbake
//  ['b', sti, navn, før, etter]                verdien tilbake, bare når den fortsatt er slik slettingen gjorde den
//  ['n', sti, verdi]                           ut av listen over det som er sagt nei til
//  ['s', liste, [[plass, sang, like igjen]]]   sanger inn i en spilleliste
//  ['j', rad, plass]  kort du følger.  ['o', økt, minuttene, sangene]  en økt.  ['k', navn, start, slutt nå, minutter nå, {det som var}, minuttene, sangene]  slutten av en økt
// Sangene er {nummeret i mu: raden fra store.sanger}.
// M og B er som m og b, men er de endret, hoppes det bare over dem. Med et femte ledd [sti, navn, verdi] gjelder steget bare når det stemmer.
const ENDRDAGER=7*864e5,ENDRMAKS=50,ENDREN=6e4,ENDRALT=25e4,ENDRVIS=8;
const ENDRFELT=['ko','koi','koer','alltid','slipp','slippnei','onsker','fullfort','pass','penger','grafer','looks','par','lister','links','grp','medspill','hyller','spilldag','spilltid','plan','plannei','planlengde','norge','strom','egne','rekkepause','gacha','sider','typer','foer','haand','steam','steamda','jakt','jaktmer'];
let endrFoer=null,endrSiste='',endrAlle=false;
const endrJ=x=>JSON.stringify(x),endrUke=k=>fmt(from(k),{day:'numeric',month:'long',...(k.slice(0,4)===iAar()?{}:{year:'numeric'})});
// Radene i en spilleliste, prisene på ønskelisten og sidene for spillene kan være mange, og endres aldri inni. De kopieres bare så dypt som det trengs.
const endrKopi=(x,n)=>!n||!x||typeof x!=='object'?x:Array.isArray(x)?x.map(y=>endrKopi(y,n-1)):Object.fromEntries(Object.entries(x).map(([k,y])=>[k,endrKopi(y,n-1)]));
function endrHusk(){
  if(!loaded||demo||!store)return endrFoer=null;const F={s:store,ap:{}};for(const k of ENDRFELT)if(store[k]!==undefined)F[k]=['lister','onsker','sider'].includes(k)?endrKopi(store[k],3):structuredClone(store[k]);
  if(store.typer?.length){const E=new Set(store.typer.map(t=>t.n));for(const n in store.apps)if(E.has(store.apps[n].c))F.ap[n]=store.apps[n].c}
  endrFoer=F;
}
for(const t of['click','submit','change','drop'])addEventListener(t,endrHusk,true);
addEventListener('keydown',e=>{if(['Enter','Delete','Backspace',' '].includes(e.key)&&!e.repeat)endrHusk()},true);
/* ---------- Hva som ble tatt bort ---------- */
const endrNk=r=>r===null||typeof r!=='object'?String(r):Array.isArray(r)?String(r[0]):String(r.id??r.s??r.n??endrJ(r)),endrL=x=>Array.isArray(x)?x:[];
// Radene som er borte fra a til b, som steg, og om noe er kommet til.
function endrUt(a,b,sti,nk=endrNk){
  a=endrL(a);b=endrL(b);if(!a.length)return{r:[],o:[],til:b.length>0};const A=new Set(a.map(nk)),B=new Set(b.map(nk)),r=a.filter(x=>!B.has(nk(x)));
  return{r,til:b.some(x=>!A.has(nk(x))),o:r.map(x=>{const i=a.indexOf(x);return['r',sti,x,i,i?nk(a[i-1]):'',i+1<a.length?nk(a[i+1]):'']})};
}
// Navnene som er borte fra a til b.
const endrNavn=(a,b,sti,s='m')=>Object.keys(obj2(a)).filter(k=>obj2(b)[k]===undefined&&a[k]!==undefined).map(k=>[s,sti,k,a[k]]);
const endrEn=(x,t)=>x.length===1?{g:x[0]}:{T:fl(x.length,t)};
// Hvert slag ser på før (F) og nå (S), og gir linjen når det er nettopp det som ble tatt bort. Flyttes noe til et annet sted, er det ikke tatt bort.
const ENDRSE={
  ko:(F,S)=>{const x=endrUt(F.ko,S.ko,['ko']);if(x.r.length!==1||x.til||endrUt(F.alltid,S.alltid).til||endrUt(F.fullfort,S.fullfort).til)return;
    const n=x.r[0],l=likt(n),o=F.koi?.[l],p=o?.par&&F.koi[o.par];return{g:n,q:o?.l?'l':'',o:[...x.o,...(o?[['M',['koi'],l,o]]:[]),...(p?[['B',['koi',o.par],'par',p.par,undefined],...(p.tur?[['B',['koi',o.par],'tur',p.tur,undefined]]:[])]:[])]}},
  kob:(F,S)=>{const x=endrUt(F.koer,S.koer,['koer']),r=x.r.find(k=>k.id);if(!r||x.til)return;const G=endrL(F.ko).filter(n=>F.koi?.[likt(n)]?.q===r.id).map(likt);
    return{T:r.n,q:G.length,o:[...(S.koer?x.o.filter(o=>o[2]===r):[['m',[],'koer',F.koer]]),...G.flatMap(l=>[['B',['koi',l],'q',r.id,''],...(F.koi[l].l?[]:[['B',['koi',l],'l',undefined,1]])])]}},
  alltid:(F,S)=>{const x=endrUt(F.alltid,S.alltid,['alltid']);if(x.r.length===1&&!x.til&&!endrUt(F.ko,S.ko).til)return{g:x.r[0],o:x.o}},
  slipp:(F,S)=>{const x=endrUt(F.slipp,S.slipp,['slipp']);if(x.r.length===1&&!x.til)return{g:x.r[0].n,o:[...x.o,...endrUt(S.slippnei,F.slippnei).r.map(s=>['n',['slippnei'],s])]}},
  onske:(F,S)=>{const R=endrL(F.onsker?.l).map(a=>[a,endrL(S.onsker?.l).find(b=>b.s===a.s)]).filter(([a,b])=>b?.x&&!a.x);if(R.length!==1)return;const[a]=R[0],sti=['onsker','l',['s',a.s]];return{g:a.n,o:[['b',sti,'x',undefined,1],...(a.e?[['b',sti,'e',1,undefined]]:[])]}},
  ferdig:(F,S)=>{const x=endrUt(F.fullfort,S.fullfort,['fullfort']);if(x.r.length===1&&!x.til)return{g:x.r[0].n,q:x.r[0].d,o:x.o}},
  pass:(F,S)=>{const x=endrUt(F.pass,S.pass,['pass']);if(x.r.length===1&&!x.til)return{g:x.r[0].n,o:x.o}},
  kjop:(F,S)=>{const x=endrUt(F.penger?.kj,S.penger?.kj,['penger','kj']);if(x.r.length===1&&!x.til)return{g:x.r[0].n||'',u:x.r[0].p||'',o:x.o}},
  abo:(F,S)=>{const x=endrUt(F.penger?.ab,S.penger?.ab,['penger','ab']);if(x.r.length===1&&!x.til)return{T:x.r[0].n,o:x.o}},
  graf:(F,S)=>{const x=endrUt(F.grafer,S.grafer,['grafer']);if(x.r.length===1&&!x.til)return{T:x.r[0].navn,o:x.o}},
  look:(F,S)=>{const x=endrUt(F.looks,S.looks,['looks']);if(x.r.length===1&&!x.til)return{T:x.r[0].navn,o:x.o}},
  par:(F,S)=>{const x=endrUt(F.par,S.par,['par']);if(x.r.length===1&&!x.til)return{q:x.r[0].n,o:x.o}},
  liste:(F,S)=>{const x=endrUt(F.lister,S.lister,['lister']);if(x.r.length===1&&!x.til)return{T:x.r[0].n,q:x.r[0].s.length,o:x.o}},
  sang:(F,S)=>{
    const R=endrL(S.lister).map(b=>[endrL(F.lister).find(a=>a.id===b.id),b]).filter(([a,b])=>a&&a.s.length>b.s.length);if(R.length!==1)return;const[a,b]=R[0],N=new Map,ut=[];for(const x of b.s)N.set(endrSang(x),(N.get(endrSang(x))||0)+1);
    // Står den samme sangen flere ganger i listen, er det raden som er borte, som skal tilbake på plassen sin.
    const E=new Set(b.s);a.s.forEach((x,i)=>{if(!E.has(x))ut.push([i,x,N.get(endrSang(x))||0])});if(ut.length!==a.s.length-b.s.length)return;
    return{T:b.n,u:ut.length>1?'':ut[0][1].slice(0,2).filter(Boolean).join(', '),q:ut.length,o:[['s',b.id,ut]]}},
  snar:(F,S)=>{const x=endrUt(F.links,S.links,['links']);if(x.r.length===1&&!x.til&&!x.r[0].g)return{[/^spill:/.test(x.r[0].u)?'g':'T']:x.r[0].n,o:x.o}},
  sett:(F,S)=>{const x=endrUt(F.links,S.links,['links']),g=x.r[0]?.g;if(!g||x.til||x.r.some(l=>l.g!==g)||endrL(S.links).some(l=>l.g===g))return;return{T:g,o:[...x.o,...endrNavn(F.grp,S.grp,['grp'],'M').filter(o=>o[2]===g),...endrNavn(F.medspill,S.medspill,['medspill'],'M').filter(o=>o[2]===g)]}},
  hylle:(F,S)=>{const x=endrUt(F.hyller,S.hyller,['hyller']);if(x.r.length===1&&!x.til)return{T:x.r[0].n,q:x.r[0].s.length,o:x.o}},
  hyspill:(F,S)=>{const R=endrL(S.hyller).map(b=>[endrL(F.hyller).find(a=>a.id===b.id),b]).filter(([a,b])=>a&&endrJ(a)!==endrJ(b));if(R.length!==1||R[0][0].n!==R[0][1].n)return;const[a,b]=R[0],x=endrUt(a.s,b.s,['hyller',['id',b.id],'s']);if(x.r.length&&!x.til)return{...endrEn(x.r,'game'),u:b.n,o:x.o}},
  plan:(F,S)=>{const D=obj2(F.spilldag),E=obj2(S.spilldag),K=Object.keys({...D,...E}).map(k=>[k,endrUt(D[k],E[k],['spilldag',k])]);if(K.some(([,x])=>x.til))return;const R=K.filter(([,x])=>x.r.length);if(R.length!==1||R[0][1].r.length!==1)return;const[k,x]=R[0];
    return{g:x.r[0],q:k,o:[...x.o,...endrNavn(F.spilltid?.[k],S.spilltid?.[k],['spilltid',k],'M')]}},
  maaned:(F,S)=>{const R=Object.keys(obj2(F.plan)).flatMap(y=>endrNavn(F.plan[y],S.plan?.[y],['plan',y]));if(R.length!==1||Object.keys(obj2(S.plan)).some(y=>endrNavn(S.plan[y],F.plan?.[y]).length))return;const[,[,y],m,n]=R[0];
    return{g:n,q:y+'-'+String(m).padStart(2,'0'),o:[...R,...endrNavn(F.planlengde,S.planlengde,['planlengde'],'M'),...endrUt(S.plannei?.[y],F.plannei?.[y]).r.map(s=>['n',['plannei',y],s])]}},
  stopp:(F,S)=>{const x=endrUt(F.norge?.egne,S.norge?.egne,['norge','egne']);if(x.r.length===1&&!x.til)return{T:x.r[0].n,o:[...x.o,...endrNavn(F.norge,S.norge,['norge'],'M').filter(o=>o[2]==='maal')]}},
  strom:(F,S)=>{const x=endrUt(F.strom?.L||STFRA,S.strom?.L||STFRA,['strom','L']);if(x.r.length===1&&!x.til)return{T:stNavn(x.r[0][0]),o:x.o}},
  egne:(F,S)=>{const x=endrUt(F.egne,S.egne,['egne']);if(x.r.length&&!x.til)return{g:x.r[0],o:x.o}},
  pause:(F,S)=>{const x=endrUt(F.rekkepause,S.rekkepause,['rekkepause']);if(x.r.length&&!x.til)return{q:[x.r[0],x.r.at(-1)],o:x.o}},
  gacha:(F,S)=>{
    const R=endrL(S.gacha).map(b=>[endrL(F.gacha).find(a=>a.n===b.n)||{n:b.n},b]).filter(([a,b])=>endrJ(a)!==endrJ(b)),n=R[0]?.[1].n,sti=['gacha',['n',n]];
    const av=R.filter(([a,b])=>b.av&&!a.av);if(av.length){if(av.length!==R.length)return;return{s:'gspill',...endrEn(av.map(([,b])=>b.n),'game'),o:av.map(([,b])=>['b',['gacha',['n',b.n]],'av',undefined,true])}}
    if(R.length!==1)return;const[a,b]=R[0],e=endrUt(a.ev,b.ev,[...sti,'ev']);if(e.r.length===1&&!e.til)return{s:'hend',g:n,u:e.r[0][1],o:e.o};
    // Ble uken ferdig av at den siste tingen forsvant, kan ikke det gjøres om i ettertid uten å røre hakene.
    const u=endrUt(a.uo?.e,b.uo?.e,[...sti,'uo','e']),f=endrUt(b.uo?.b,a.uo?.b).r;if(u.til||u.r.length+f.length!==1||a.u!==b.u||endrJ(a.hu)!==endrJ(b.hu))return;const id=f[0]||u.r[0][0],navn=f.length?gqUkeFast(n).find(r=>r[0]===id)?.[1]:u.r[0][1];if(!navn)return;
    const hak=a.ul&&has(a.ul.d,id)?b.ul?[['M',[...sti,'ul','d'],id,a.ul.d[id],[[...sti,'ul'],'w',a.ul.w]]]:[['M',sti,'ul',a.ul]]:[];return{s:'uketing',g:n,u:navn,o:[...u.o,...f.map(t=>['n',[...sti,'uo','b'],t]),...hak]}},
  lenke:(F,S)=>{const R=Object.keys(obj2(F.sider)).map(n=>[n,endrUt(F.sider[n]?.lenker,S.sider?.[n]?.lenker,['sider',n,'lenker'])]).filter(([,x])=>x.r.length);if(R.length===1&&R[0][1].r.length===1&&!R[0][1].til)return{g:R[0][0],u:R[0][1].r[0].n||'Link',o:R[0][1].o}},
  type:(F,S)=>{const x=endrUt(F.typer,S.typer,['typer']);if(x.r.length!==1||x.til)return;const t=x.r[0].n,P=Object.keys(F.ap).filter(n=>F.ap[n]===t&&has(S.apps,n)&&S.apps[n].c==='Annet');return{T:t,q:P.length,o:[...x.o,...P.map(n=>['B',['apps',n],'c',t,'Annet'])]}},
  steam:(F,S)=>{if(!F.steam?.length||S.steam?.length)return;const K=Object.keys(obj2(F.foer)).filter(n=>F.foer[n]!==S.foer?.[n]);return{q:F.steam.length,o:[['b',[],'steam',F.steam,S.steam],['b',[],'steamda',F.steamda,S.steamda],...K.map(n=>['b',['foer'],n,F.foer[n],S.foer?.[n]])]}},
  // Har et annet spill fått flere timer samtidig, er timene flyttet dit, ikke slettet.
  haand:(F,S)=>{const o=endrNavn(F.foer,S.foer,['foer']);if(o.length!==1||Object.keys(obj2(S.foer)).some(n=>S.foer[n]>(obj2(F.foer)[n]||0))||endrJ(F.steam)!==endrJ(S.steam)&&endrUt(F.steam,S.steam).r.length!==1)return;return{g:o[0][2],o:[...o,...endrNavn(F.haand,S.haand,['haand'],'M'),...endrUt(F.steam,S.steam,['steam']).o]}},
  jakt:(F,S)=>{const J=s=>[s.jakt,...endrL(s.jaktmer)].filter(jGyldig),x=endrUt(J(F),J(S),[],j=>j.n);if(x.r.length===1&&!x.til)return{g:x.r[0].n,o:[['j',x.r[0],J(F).indexOf(x.r[0])]]}}
};
const endrSang=x=>x[0]?x[0]+'\n'+x[1]:'id\n'+x[4];
// Legger linjen øverst. Er slettingen for stor til å tas vare på, får den ingen linje, og Undo i beskjeden virker som før.
function endrLegg(k,x){
  const e=structuredClone({id:uid(),t:Date.now(),k,...x});for(const q in e)if(e[q]===undefined||e[q]==='')delete e[q];if(endrJ(e).length>ENDREN)return'';
  let L=[e,...endrL(store.endret)].slice(0,ENDRMAKS),sum=0;L=L.filter(y=>(sum+=endrJ(y).length)<=ENDRALT);store.endret=L;endrRydd(store);dirty=true;return e.id;
}
// Kalles av say når en beskjed kommer. Undo i den beskjeden tar bort linjen igjen (endrAngret).
function endrMeld(undo){
  const F=endrFoer;endrSiste='';if(!undo||demo||!loaded||!F||F.s!==store)return;
  for(const k in ENDRSE){let x=null;try{x=ENDRSE[k](F,store)}catch(e){console.warn(e)}if(x){const{s=k,...r}=x;endrSiste=endrLegg(s,r);break}}
  endrHusk();
}
// Det som flyttes til et annet spill, er ikke slettet. Kalles rett før beskjeden.
const endrFlyttet=()=>{endrFoer=null};
// Spillet har fått et nytt navn, så linjene og det som skal tilbake, følger med.
const ENDRRADER=new Set(['ko','alltid','slipp','ferdig','pass','kjop','egne','hyspill','plan']);
function endrNavnBytt(s,g,n){
  for(const e of endrL(s.endret)){if(e?.g===g)e.g=n;
    for(const o of endrL(e?.o)){if(!Array.isArray(o))continue;if(o[0]==='o'&&o[1]?.n===g)o[1].n=n;if(o[0]==='k'){if(o[1]===g)o[1]=n;if(o[5]?.n===g)o[5].n=n}
      if(o[0]==='r'&&ENDRRADER.has(e.k)){if(o[2]===g)o[2]=n;else if(o[2]?.n===g)o[2].n=n}}}
}
const endrBort=id=>{if(!id||!store.endret)return;const L=store.endret.filter(e=>e.id!==id);if(L.length)store.endret=L;else delete store.endret;dirty=true},endrAngret=()=>{endrBort(endrSiste);endrSiste=''};
// Slettes tiden til et spill, går også øktene og timene herfra. De skal ikke kunne hentes tilbake hver for seg.
function endrSlett(s,S){if(!Array.isArray(s.endret))return;s.endret=s.endret.filter(e=>!(['okt','kort'].includes(e?.k)&&S.has(e.g))&&!(['steam','haand'].includes(e?.k)&&endrL(e.o).some(o=>S.has(o[2])||endrL(o[3]).some?.(n=>S.has(n)))));if(!s.endret.length)delete s.endret}
// Sangene i økten følger med som rader, for sanger ingen økt bruker, går ut av store.sanger, og numrene regnes om når MAYA starter.
const endrMu=x=>Object.fromEntries((x.mu||[]).filter((_,i)=>!(i%2)).map(i=>[i,store.sanger?.[i]]).filter(([,x])=>helSang(x)&&x[0]));
function endrMuFra(x,M){
  if(!x.mu)return x;const mu=[],nk=x=>x[0]+'\n'+x[1]+'\n'+(x[4]||''),nr=s=>{const L=store.sanger||=[],i=L.findIndex(y=>y&&nk(y)===nk(s));return i<0?L.push(s)-1:i};
  for(let i=0;i+1<x.mu.length;i+=2)if(helSang(M?.[x.mu[i]]))mu.push(nr(M[x.mu[i]]),x.mu[i+1]);if(mu.length)x.mu=mu;else delete x.mu;return x;
}
// Slettes musikken, går den også ut av øktene her.
const endrUtenMus=s=>{for(const e of endrL(s.endret))for(const o of endrL(e?.o)){if(o?.[0]==='o'){delete o[1].mu;delete o[3]}if(o?.[0]==='k'){delete o[5].mu;delete o[7]}}};
const endrOkt=(x,R)=>endrLegg('okt',{g:x.n,o:[['o',x,R,endrMu(x)]]});
/* ---------- Kan det angres? ---------- */
function endrFinn(s,sti){
  let x=s;for(const q of sti){if(x===undefined||x===null)return;x=Array.isArray(q)?endrL(x).find(r=>r?.[q[0]]===q[1]):has(x,q)?x[q]:undefined}return x;
}
// Det som inneholder det, må finnes. Listen eller feltet selv kan være borte fordi det ble tomt.
const endrHar=(s,sti)=>{const i=sti.findLastIndex(Array.isArray);return i<0||endrFinn(s,sti.slice(0,i+1))!==undefined};
const ENDRINNE='You have put it back yourself',ENDRNY='It has changed since',ENDRBORTE={lister:'The playlist is gone',hyller:'The shelf is gone',onsker:'The wishlist has changed since',gacha:'The game is gone from Gacha'};
// Det samme kan være lagt inn igjen med en ny id.
const ENDRLIK={slipp:(a,b)=>!!a.s&&a.s===b.s||likt(a.n)===likt(b.n),links:(a,b)=>(a.g||'')===(b.g||'')&&snLik(a.u)===snLik(b.u),fullfort:(a,b)=>likt(a.n)===likt(b.n)&&a.d===b.d,hyller:(a,b)=>a.n.toLowerCase()===b.n.toLowerCase(),typer:(a,b)=>a.n.toLowerCase()===b.n.toLowerCase(),koer:(a,b)=>a.n.toLowerCase()===b.n.toLowerCase(),looks:(a,b)=>a.navn===b.navn,par:(a,b)=>parLikt(a.n,b.n),pass:(a,b)=>a.n===b.n&&a.slutt===b.slutt,ko:(a,b)=>endrSpill(a,b),alltid:(a,b)=>endrSpill(a,b),egne:(a,b)=>endrSpill(a,b),spilldag:(a,b)=>endrSpill(a,b)};
const endrSpill=(a,b)=>likt(a)===likt(b)||navnene(medNavn(a)).includes(likt(b));
const ENDRTAK={koer:()=>KOMAX,strom:()=>STMAKS,spilldag:()=>DAGMAKS,egne:()=>1e4,norge:()=>20,par:()=>PARMAKS,looks:()=>60};
function endrSteg(e,o){
  const[s,sti,a,b,c]=o;
  if(s==='r'){if(!endrHar(store,sti))return ENDRBORTE[sti[0]]||ENDRNY;const L=endrL(endrFinn(store,sti)),lik=sti.length<3||sti[0]==='spilldag'?ENDRLIK[sti[0]]:null,nk=endrNk(a);if(L.some(x=>endrNk(x)===nk||lik?.(a,x)))return ENDRINNE;return L.length>=(ENDRTAK[sti[0]]?.()||1e5)?'There is no room for it now':''}
  if(s==='m')return endrHar(store,sti)?endrFinn(store,[...sti,a])===undefined?'':ENDRINNE:ENDRNY;
  if(s==='b'){if(!endrHar(store,sti))return ENDRBORTE[sti[0]]||ENDRNY;const x=endrFinn(store,[...sti,a]);return endrLik(x,c)?'':endrJ(x)===endrJ(b)||e.k==='onske'||e.k==='gspill'?ENDRINNE:ENDRNY}
  if(s==='s'){const l=endrL(store.lister).find(l=>l.id===sti);if(!l)return ENDRBORTE.lister;const N=endrMangler(l,a);return!N.length?ENDRINNE:l.s.length+N.length>LSTMAKS?'There is no room for it now':''}
  if(s==='j'){const J=[store.jakt,...endrL(store.jaktmer)].filter(Boolean);return J.some(j=>j.n===sti.n)?ENDRINNE:J.length>=JMAKS?'There is no room for it now':until(sti.til)<0?'The date has passed':''}
  if(s==='o'){const x=sti;if(!has(store.apps,x.n))return'The game has changed since';if(store.sess.some(y=>y.n===x.n&&Math.abs(y.s-x.s)<1e3))return ENDRINNE;return store.sess.some(y=>y.n===x.n&&y.s<x.e-1e3&&y.e>x.s+1e3)?ENDRNY:''}
  if(s==='k'){const x=store.sess.find(y=>y.n===sti&&y.s===a);return!x?'The session is gone':Math.abs(x.e-b)>1e3||Math.abs(x.m-c)>.02||store.sess.some(y=>y!==x&&y.n===sti&&y.s<o[5].e-1e3&&y.e>b+1e3)?ENDRNY:''}
  return'';
}
const endrTom=x=>x===undefined||x===null||x===''||Array.isArray(x)&&!x.length,endrLik=(a,b)=>endrJ(a)===endrJ(b)||endrTom(a)&&endrTom(b);
const endrMangler=(l,S)=>{const N=new Map;for(const x of l.s)N.set(endrSang(x),(N.get(endrSang(x))||0)+1);return S.filter(([,x,igjen])=>{const k=endrSang(x),n=N.get(k)||0;if(n>igjen){N.set(k,n-1);return false}return true})};
// Grunnen til at linjen ikke har Undo, eller ''.
function endrHvorfor(e){try{if(e.k==='kjop'||e.k==='abo'){if(!store.penger)return ENDRNY}for(const o of e.o){const g=endrSteg(e,o);if(g)return g}return''}catch(x){console.warn(x);return ENDRNY}}
/* ---------- Undo ---------- */
// Lager det som mangler på veien inn, for en tom liste eller et tomt felt tas ofte helt bort.
function endrInn(sti,liste){let x=store;sti.forEach((q,i)=>{if(Array.isArray(q)){x=x.find(r=>r?.[q[0]]===q[1]);return}if(!has(x,q)||x[q]===undefined||x[q]===null)x[q]=i===sti.length-1?liste?[]:{}:Array.isArray(sti[i+1])?[]:{};x=x[q]});return x}
function endrPlass(L,i,f,n,nk=endrNk){const a=f?L.findIndex(x=>nk(x)===f):-1,b=n?L.findIndex(x=>nk(x)===n):-1;return a>=0?a+1:b>=0?b:Math.min(i,L.length)}
function endrGjor(o){
  const[s,sti,a,b,c,d]=o;
  if(s==='r'){if(sti[0]==='strom'&&!store.strom?.L)store.strom={...store.strom,L:STFRA.map(x=>[...x])};const L=endrInn(sti,true),N=[...L];N.splice(endrPlass(N,b,c,d),0,a);L.splice(0,L.length,...N)}
  else if('mM'.includes(s)){if(c&&endrFinn(store,[...c[0],c[1]])!==c[2])return;if(s==='M'&&(!endrHar(store,sti)||endrFinn(store,[...sti,a])!==undefined))return;endrInn(sti)[a]=b}
  else if('bB'.includes(s)){if(s==='B'&&(endrFinn(store,sti)===undefined||!endrLik(endrFinn(store,[...sti,a]),c)))return;const x=endrInn(sti);if(b===undefined||b===null)delete x[a];else x[a]=b}
  else if(s==='n'){const L=endrFinn(store,sti);if(!Array.isArray(L))return;const i=L.lastIndexOf(a);if(i>=0)L.splice(i,1);if(!L.length){for(let j=sti.length-1;j>0;j--){const x=endrFinn(store,sti.slice(0,j));if(Object.keys(x[sti[j]]).length||!['b','uo'].includes(sti[j]))break;delete x[sti[j]]}}}
  else if(s==='s'){const l=store.lister.find(l=>l.id===sti),S=[...l.s];for(const[i,x]of endrMangler(l,a))S.splice(Math.min(i,S.length),0,x);l.s=S}
  else if(s==='j'){const J=[store.jakt,...endrL(store.jaktmer)].filter(Boolean);J.splice(Math.min(a,J.length),0,sti);store.jakt=J[0];store.jaktmer=J.length>1?J.slice(1):undefined}
  else if(s==='o')settInnOkt(endrMuFra(sti,b),a);
  else if(s==='k'){const x=store.sess.find(y=>y.n===sti&&y.s===a);Object.assign(x,endrMuFra(d,o[7]));leggTilbake(x.n,o[6])}
}
// Merket tilbake sier hvilke kopier som er eldre enn en sletting. Når økten er her igjen, settes det fram, så verken kopiene fra før slettingen eller de uten økten tar over.
function endrTilbake(id){
  if(venterPåFil())return;const e=store.endret?.find(e=>e.id===id);if(!e)return;if(endrHvorfor(e))return draw();
  const felt=[...new Set(e.o.map(o=>o[0]==='s'?'lister':Array.isArray(o[1])?o[1][0]??o[2]:''))].filter(Boolean),foer=Object.fromEntries([...felt,'endret'].map(k=>[k,structuredClone(store[k])]));
  const q=e.k==='ko'&&!e.q&&!koRom(endrL(store.koer).some(k=>k.id===e.o[1]?.[3]?.q)?e.o[1][3].q:''),o=structuredClone(e.o);
  try{
    for(const x of o)endrGjor(x);if(q)koInfoFor(e.g).l=1;if(['ko','kob','alltid'].includes(e.k))koTid();
    if(['okt','kort'].includes(e.k))store.tilbake=Math.max(Date.now(),(store.tilbake||0)+1);
  }catch(x){console.warn(x);for(const k in foer)if(foer[k]===undefined)delete store[k];else store[k]=foer[k];return say('Nothing was brought back: '+grunn(x))}
  if(endrSiste===id){endrSiste='';undone=null}if(slettet?.e===id)slettet=null;
  const[T]=endrTekst(e),L=[...document.querySelectorAll('[data-do=endrangre]')],i=L.findIndex(b=>b.dataset.id===id);
  endrBort(id);bibGlemTid();glBort();if(e.k==='strom')stNytt();if(e.k==='type')bibGlemTid();endrHusk();save();draw();say(`${T} is back.`);
  const N=[...document.querySelectorAll('[data-do=endrangre]')];(N[Math.min(Math.max(i,0),N.length-1)]||$('endrh'))?.focus({preventScroll:true});
}
/* ---------- Linjene ---------- */
const endrSkj=n=>skjultSpill(n)||skjultNavnX(medNavn(n))||nevnerSkjult(n)||has(store.apps,n)&&catOf(n)===HIDE,endrG=e=>!e.g?'':endrSkj(e.g)?SKJULTNAVN:visX(medNavn(e.g)),endrDold=e=>!!e.g&&endrSkj(e.g),endrTrygg=t=>t&&!nevnerSkjult(t)?t:'';
// [ikon, linjen, det under]. Skjulte spill har aldri navn, og heller ikke navnet på det du kjøpte i dem. Beløp står aldri her.
const ENDRSLAG={
  okt:['history',(g,e)=>`Session in ${g}`,e=>`${dur(e.o[0][1].m)} on ${endrUke(key(e.o[0][1].s))}`],kort:['history',g=>`End of a session in ${g}`,e=>`${dur(e.o[0][5].m-e.o[0][4])} on ${endrUke(key(e.o[0][2]))}`],
  ko:['list',(g,e)=>`${g} in ${e.q?'Later':'the queue'}`],kob:['list',(g,e)=>e.T,()=>'Queue'],alltid:['list',g=>`${g} in Always playing`],slipp:['calendar-days',g=>`${g} in Coming soon`],onske:['heart',g=>`${g} on the wishlist`],ferdig:['layers',g=>`Finished card for ${g}`,e=>endrUke(e.q)],
  pass:['ticket',g=>`Battle pass in ${g}`],kjop:['coins',g=>g?`Purchase in ${g}`:'Purchase',e=>e.u],abo:['coins',(g,e)=>e.T,()=>'Subscription'],graf:['chart-line',(g,e)=>e.T,()=>'Graph'],look:['sun',(g,e)=>e.T,()=>'Look'],par:['chart-line',(g,e)=>e.q.some(endrSkj)?SKJULTNAVN:parNavn(e.q),()=>'Comparison'],
  liste:['music',(g,e)=>e.T,e=>`Playlist, ${fl(e.q,'song')}`],sang:['music',(g,e)=>`${e.q>1?fl(e.q,'song'):'Song'} in ${e.T}`,e=>e.u],snar:['zap',(g,e)=>`${g||e.T} in Shortcuts`],sett:['zap',(g,e)=>e.T,()=>'Set in Shortcuts'],hylle:['layers',(g,e)=>e.T,e=>`Shelf, ${fl(e.q,'game')}`],hyspill:['layers',(g,e)=>`${g||e.T} on ${endrTrygg(e.u)||'a shelf'}`],
  plan:['calendar',g=>`${g} in the plan`,e=>endrUke(e.q)],maaned:['calendar',g=>`${g} in the plan`,e=>fmt(from(e.q+'-01'),{month:'long',year:'numeric'})],stopp:['map-pin',(g,e)=>e.T,()=>'Stop on the road'],strom:['video',(g,e)=>`${e.T} in Streamers`],egne:['gamepad-2',g=>`${g} in Library`],pause:['pause','Pause in your streak',e=>e.q[0]===e.q[1]?endrUke(e.q[0]):`${endrUke(e.q[0])} to ${endrUke(e.q[1])}`],
  hend:['calendar-days',g=>`Event in ${g}`,e=>e.u],uketing:['check',g=>`Weekly task in ${g}`,e=>e.u],gspill:['gamepad-2',(g,e)=>`${g||e.T} on Gacha`],lenke:['arrow-up-right',g=>`Link for ${g}`,e=>e.u],type:['layers',(g,e)=>e.T,e=>`Type, ${fl(e.q,'program')}`],
  steam:['history','Steam hours from before MAYA',e=>fl(e.q,'game')],haand:['history',g=>`Hours from before MAYA in ${g}`],jakt:['layers',g=>`${g} in Frames`]
};
function endrTekst(e){const[,T,u]=ENDRSLAG[e.k],g=endrG(e),t=typeof T==='string'?T:T(g,e),d=endrDold(e);return[endrTrygg(t)||(d&&t.includes(SKJULTNAVN)?t:SKJULTNAVN),d&&['kjop','hend','uketing','lenke'].includes(e.k)?'':endrTrygg(u?.(e)||'')]}
const endrNaar=t=>{const d=key(t);return`${d===key(Date.now())?'Today':d===key(dayAt(1))?'Yesterday':fmt(new Date(t),{day:'numeric',month:'short',...(d.slice(0,4)===iAar()||Math.abs(Date.now()-t)<300*864e5?{}:{year:'numeric'})})}, ${klok(t)}`};
const endrNaa=()=>endrL(store.endret).filter(e=>Date.now()-e.t<ENDRDAGER);
function endrDel(){
  if(demo||!loaded||!own)return'';const L=endrNaa(),V=endrAlle?L:L.slice(0,ENDRVIS);
  return`<section class="set endr" data-ord="changed lately undo restore bring back deleted removed angre slettet"><div><h2 id="endrh" tabindex="-1">Changed lately</h2><p class="m">${L.length?'What you removed the last 7 days':'Nothing removed the last 7 days'}</p></div>${L.length?`<div class="bx">${medBuf(()=>V.map(e=>{
    const[t,u]=endrTekst(e),nei=endrHvorfor(e),s=nei||u,d=endrDold(e);return`<div class="endrr"><span class="endri">${d?skjultIko():e.g&&e.k!=='onske'?spillIko(medNavn(e.g)):`<i>${ic(ENDRSLAG[e.k][0])}</i>`}</span><div class="endrt"><b title="${esc(t)}">${esc(t)}</b>${s?`<p class="m" title="${esc(s)}">${esc(s)}</p>`:''}</div><div class="ctl"><span class="m">${endrNaar(e.t)}</span>${nei?'<span class="endru"></span>':`<button class="bt endru" data-do="endrangre" data-id="${esc(e.id)}" aria-label="Undo, ${esc(t)}">${ic('undo-2')}Undo</button>`}</div></div>`}).join(''))}${L.length>ENDRVIS?`<div class="endra" data-alltid><button class="bt" data-do="endralle" aria-expanded="${endrAlle}">${endrAlle?'Show fewer':`Show all ${L.length}`}</button></div>`:''}</div>`:''}</section>`;
}
const ENDRDO={endrangre:endrTilbake,endralle:()=>{endrAlle=!endrAlle;draw()}};
/* ---------- Rydding ---------- */
// Klokken kan stå feil en stund. En linje som ser for gammel ut, eller ligger mer enn et døgn fram i tid, blir derfor liggende et døgn til før noe gjøres med den.
function endrRydd(s,nå=Date.now()){
  const L=endrL(s.endret).filter(e=>{const gml=nå-e.t>=ENDRDAGER,fram=e.t-nå>864e5;if(!gml&&!fram){delete e.v;return true}if(!(e.v<=nå)){e.v=nå;return true}if(nå-e.v<864e5)return true;if(gml)return false;e.t=e.v;delete e.v;return true});
  if(L.length)s.endret=L;else delete s.endret;
}
const endrSti=p=>Array.isArray(p)&&p.length<7&&p.every(q=>typeof q==='string'&&!['__proto__','constructor','prototype'].includes(q)||Array.isArray(q)&&q.length===2&&/^(n|s|id)$/.test(q[0])&&typeof q[1]==='string')&&(!p.length||ENDRFELT.includes(p[0])||p[0]==='apps'&&p.length===2);
const endrMin=R=>Array.isArray(R)&&R.every(r=>Array.isArray(r)&&/^\d{4}-\d\d-\d\d$/.test(r[0])&&r[1]>0&&(r[2]===null||Array.isArray(r[2])&&r[2].length===24&&r[2].every(Number.isFinite))&&Array.isArray(r[3])&&r[3].length===24&&r[3].every(Number.isFinite));
const endrOk=o=>{if(!Array.isArray(o))return false;const[s,p,a,b]=o;return s==='r'?endrSti(p)&&p.length>0&&a!==null&&a!==undefined&&Number.isInteger(b):/^[mMbB]$/.test(s)?(!/m/i.test(s)||o[4]==null||Array.isArray(o[4])&&endrSti(o[4][0]))&&endrSti(p)&&typeof a==='string'&&!['__proto__','constructor'].includes(a)&&(p.length>0||ENDRFELT.includes(a)):s==='n'?endrSti(p)&&p.length>0:s==='s'?typeof p==='string'&&Array.isArray(a)&&a.length>0&&a.every(r=>Array.isArray(r)&&Number.isInteger(r[0])&&helSang(r[1])):s==='j'?erObj(p)&&typeof p.n==='string'&&dekDato(p.til)&&Number.isInteger(a):s==='o'?helOkt(p)&&p.m>0&&endrMin(a):s==='k'?typeof p==='string'&&Number.isFinite(a)&&Number.isFinite(b)&&Number.isFinite(o[4])&&erObj(o[5])&&o[5].e>b&&o[5].m>o[4]&&endrMin(o[6]):false};
// En skadet linje tas bort. De andre står.
function renskEndret(s){
  if(s.endret===undefined)return;const S=new Set;s.endret=endrL(s.endret).filter(e=>erObj(e)&&typeof e.id==='string'&&!S.has(e.id)&&S.add(e.id)&&Number.isFinite(e.t)&&e.t>0&&has(ENDRSLAG,e.k)&&['g','T','u'].every(k=>e[k]===undefined||typeof e[k]==='string')&&Array.isArray(e.o)&&e.o.length>0&&e.o.every(endrOk)&&(e.k!=='okt'||e.o[0][0]==='o')&&(e.k!=='kort'||e.o[0][0]==='k')&&(!['pause','par'].includes(e.k)||Array.isArray(e.q)&&e.q.every(q=>typeof q==='string')&&e.q.length>1)&&(!['plan','maaned','ferdig'].includes(e.k)||/^\d{4}-\d\d(-\d\d)?$/.test(e.q))&&(!['hyspill','sang','graf','look','abo','liste','sett','hylle','stopp','strom','type','kob'].includes(e.k)||!!(e.T||e.g))).slice(0,ENDRMAKS);endrRydd(s);
}
