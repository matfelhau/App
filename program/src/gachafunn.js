// Achievements du fikk i gacha-spillene, lest fra dine egne ferdige opptak (ar-gachafunn, ja fra Mathias 2.1.2027). Tallene fra Steam ligger i prestasjoner.json og røres aldri herfra.
// Denne filen leser ingen bilder. Den får linjene fra skiltet, og når de sto der, av den samme jobben som leser sidene i spillene (sidejobb.js, type «skilt»), og avgjør hvilken achievement det er.
// I Star Rail og Genshin må navnet stå på listen over alle. De andre spillene har ingen liste, så der spør MAYA. Det som ikke er avgjort, vises bare på «Is everything read right?».
// opptak/gachafunn.json: {nr, e: [{i, id, n, spill, kl, t, til, lest, antall, navn, besk, svar}]}. lest er det som sto, navn er fra listen, og svar er ditt: et navn, eller null når det ikke var en achievement.
// opptak/gachalister.json: {spill: {t: hentet, feil: første gang det ikke gikk, L: [[navn, hva du må gjøre, skjult]]}}. Bare på denne PC-en.
const zlib=require('zlib'),RAW='raw.githubusercontent.com',UKE=6048e5,erO=x=>!!x&&typeof x==='object'&&!Array.isArray(x),tall=Number.isFinite,ren=t=>String(t??'').replace(/\s+/g,' ').trim();
// Noen navn har navnet ditt i seg ({NICKNAME}). De kan ikke kontrolleres, så der spør MAYA.
const rad=(n,b,s)=>typeof n==='string'&&ren(n)&&n.length<=80&&!/[{}<>]/.test(n)?[ren(n),typeof b==='string'&&b.length<=240&&!/[{}<>#]/.test(b)?ren(b):'',s?1:0]:null;
const LISTER={
  'Honkai: Star Rail':{vei:'/Mar-7th/StarRailRes/master/index_min/en/achievements.json',les:b=>Object.values(JSON.parse(b.toString('utf8'))).map(x=>rad(x?.title,x?.desc,x?.hide))},
  // Den samme listen som i genshin-db, slik de legger den ut samlet. Der står det også hvilke som er skjult.
  'Genshin Impact':{vei:'/theBowja/genshin-db-dist/main/data/gzips/english-achievements.min.json.gzip',les:b=>Object.values(JSON.parse(zlib.gunzipSync(b,{maxOutputLength:2e7}).toString('utf8')).data.English.achievements).flatMap(x=>Object.keys(x||{}).filter(k=>/^stage\d+$/.test(k)).map(k=>rad(x[k]?.title,x[k]?.description,x.isHidden)))}};
// Det samme navnet med en annen apostrof, tankestrek eller mellomrom.
const lik=t=>ren(String(t).normalize('NFKC').replace(/[\u2018\u2019\u201b\u2032\u00b4\u0060]/g,"'").replace(/[\u201c\u201d\u201e\u2033]/g,'"').replace(/[\u2010-\u2015\u2212]/g,'-').replace(/\u2026/g,'...').replace(/\s*-\s*/g,'-')).toLowerCase(),
  fold=t=>String(t).normalize('NFD').replace(/[^\p{L}\p{N}]/gu,'').toLowerCase(),
  // (I) og (II) er to forskjellige. Der er ett tegn aldri bare en lesefeil.
  numre=t=>(String(t).match(/\d+|(?<!\p{L})[IVX]+(?!\p{L})/gu)||[]).join();
const avstand=(a,b,tak)=>{if(Math.abs(a.length-b.length)>tak)return tak+1;let p=Array.from({length:b.length+1},(_,i)=>i);for(let i=1;i<=a.length;i++){const q=[i];let min=i;for(let j=1;j<=b.length;j++){q[j]=Math.min(p[j]+1,q[j-1]+1,p[j-1]+(a[i-1]!==b[j-1]));if(q[j]<min)min=q[j]}if(min>tak)return tak+1;p=q}return p.at(-1)},taal=n=>n>=14?2:n>=7?1:0;
// Navnet på listen som er det som ble lest. To som passer like godt, blir aldri gjettet. Da er svaret forslagene, uten de skjulte, for navnet på en skjult achievement vises ikke før du har den.
// helt: navnet sto der uten en eneste lesefeil.
function finn(L,lest){
  const a=lik(lest),f=fold(lest),en=(T,helt)=>{const N=new Map(T.map(x=>[x.n,x]));return N.size===1?{navn:T[0].n,besk:T[0].b,helt}:{forslag:[...N.values()].filter(x=>!x.s).slice(0,2).map(x=>x.n)}};if(!a)return{forslag:[]};
  let T=L.filter(x=>x.a===a);if(T.length)return en(T,true);if(!f)return{forslag:[]};T=L.filter(x=>x.f===f);if(T.length)return en(T,true);
  const tak=taal(f.length),D=L.map(x=>[avstand(f,x.f,tak+1),x]).filter(q=>q[0]<=tak+1).sort((p,q)=>p[0]-q[0]);if(!D.length)return{forslag:[]};
  const best=D.filter(q=>q[0]===D[0][0]).map(q=>q[1]);if(D[0][0]<=tak&&new Set(best.map(x=>x.n)).size===1&&numre(best[0].n)===numre(lest))return en(best,false);
  return{forslag:[...new Set(D.map(q=>q[1]).filter(x=>!x.s).map(x=>x.n))].slice(0,2)}}
// Det samme skiltet i flere bilder, lest litt forskjellig.
const samme=(a,b)=>{const p=fold(a),q=fold(b);return p===q||numre(a)===numre(b)&&avstand(p,q,2)<=Math.min(2,taal(Math.min(p.length,q.length)))};
module.exports=({fs,path,ROT,les,skriv,logg,SD,nett,ledig=async()=>true,si,naa=()=>Date.now()})=>{
  const FIL=path.join(ROT,'gachafunn.json'),LFIL=path.join(ROT,'gachalister.json'),spillet=n=>SD.finnSpill(n)?.navn||'';
  const gyldig=x=>erO(x)&&Number.isInteger(x.i)&&typeof x.id==='string'&&typeof x.n==='string'&&typeof x.spill==='string'&&tall(x.kl)&&tall(x.t)&&tall(x.til)&&typeof x.lest==='string'&&x.lest.length<=80&&(x.navn===undefined||typeof x.navn==='string')&&(x.svar===undefined||x.svar===null||typeof x.svar==='string');
  let S=null,LI=null,ORD=null;const KL=new Map,HUSK=new Map;
  const data=()=>{if(!S){const o=les(FIL),e=(Array.isArray(o?.e)?o.e:[]).filter(gyldig);S={nr:Math.max(0,tall(o?.nr)?o.nr:0,...e.map(x=>x.i)),e}}return S},
    // Lar det seg ikke lagre, skal det heller ikke ligge i minnet.
    lagre=()=>{ORD=null;try{skriv(FIL,S)}catch(e){S=null;throw e}};
  const lister=()=>{if(!LI){const o=les(LFIL);LI=erO(o)?o:{}}return LI},listen=s=>{const o=lister()[s];if(!Array.isArray(o?.L))return null;if(KL.get(s)?.o!==o){KL.set(s,{o,L:o.L.filter(Array.isArray).map(([n,b,h])=>({n,b,s:h,a:lik(n),f:fold(n)}))});for(const k of HUSK.keys())if(k.startsWith(s+'|'))HUSK.delete(k)}return KL.get(s).L};
  const slaa=(s,t)=>{const L=listen(s);if(!L)return{forslag:[]};const k=s+'|'+t;if(!HUSK.has(k)){if(HUSK.size>2000)HUSK.clear();HUSK.set(k,finn(L,t))}return HUSK.get(k)};
  // Navnet fra listen gjelder når det sto i to bilder, eller sto helt riktig i ett og ikke er så kort at det kan være noe annet. Det som først er funnet, blir stående selv om listen endres.
  const godta=()=>{let n=0;for(const x of data().e)if(x.navn===undefined&&x.svar===undefined){const r=slaa(x.spill,x.lest);if(r.navn&&(x.antall>1||r.helt&&fold(x.lest).length>=6)){x.navn=r.navn;if(r.besk)x.besk=r.besk;n++}}return n};
  // Hva som gjelder: svaret ditt, så listen, så det du har svart om den samme teksten i det samme spillet, så du aldri får det samme spørsmålet to ganger.
  const ordnet=()=>{if(!ORD){const P=new Map;for(const x of data().e)P.has(x.id)?P.get(x.id).push(x):P.set(x.id,[x]);ORD={P,M:svarte()}}return ORD};
  const svarte=()=>{const M=new Map;for(const x of data().e)if(x.svar!==undefined){M.set(x.spill+'|'+lik(x.lest),x.svar);if(x.svar)M.set(x.spill+'|'+lik(x.svar),x.svar)}return M},
    stand=(x,M)=>{const s=x.svar!==undefined?x.svar:x.navn??M.get(x.spill+'|'+lik(x.lest));return s===undefined?{sikker:false}:s===null?{nei:1}:{sikker:true,navn:s}};
  // Linjene fra skiltet i ett opptak: {t, til, k: teksten, n: antall bilder}. Leses opptaket på nytt, byttes det som ikke er avgjort. Resten står.
  function ta(o,R){
    const spill=spillet(o.n);if(!spill)return;const G=[];for(const r of[...R].sort((a,b)=>a.t-b.t)){const k=ren(r.k).slice(0,80);if(!fold(k)&&!/\d/.test(k))continue;const g=G.find(g=>r.t-g.til<=15&&samme(g.k,k));if(!g){G.push({t:r.t,til:r.til,k,n:r.n||1,m:r.n||1});continue}
      g.til=Math.max(g.til,r.til);g.n+=r.n||1;/* Den måten som ble lest oftest. */if((r.n||1)>g.m){g.k=k;g.m=r.n||1}}
    const D=data(),egne=D.e.filter(x=>x.id===o.id),fast=egne.filter(x=>x.navn!==undefined||x.svar!==undefined),ny=G.filter(g=>!fast.some(x=>Math.abs(x.t-g.t)<20&&(samme(x.lest,g.k)||x.navn&&samme(x.navn,g.k))));if(!ny.length&&egne.length===fast.length)return;
    D.e=[...D.e.filter(x=>x.id!==o.id||fast.includes(x)),...ny.map(g=>({i:++D.nr,id:o.id,n:o.n,spill,kl:Math.round(o.s+g.t*1e3),t:g.t,til:g.til,lest:g.k,antall:g.n}))];godta();lagre();if(ny.length)logg(`achievements in ${o.id}: ${ny.length} seen`);hent()}
  /* ---------- Listene ---------- */
  // Høyst én gang i uka, bare for spill der MAYA har sett et skilt, og aldri når et spill er åpent. Går det ikke, prøves det igjen etter en halvtime.
  let henter=null,prøvd=0;const gammel=s=>Math.abs(naa()-(lister()[s]?.t||0))>=UKE,mangler=()=>Object.keys(LISTER).filter(s=>gammel(s)&&data().e.some(x=>x.spill===s));
  const hent=()=>henter||=(async()=>{
    if(!nett||Math.abs(naa()-prøvd)<18e5)return;const M=mangler();if(!M.length||!await ledig())return;prøvd=naa();let ny=0;
    for(const s of M){if(!await ledig()){prøvd=0;break}let L=null;try{const b=Buffer.from(await(await nett(RAW,LISTER[s].vei)).arrayBuffer());L=LISTER[s].les(b).filter(Boolean);/* En halv fil er ikke en liste. */if(L.length<100)throw Error('NETT: svar')}catch(e){L=null;logg(`the list of achievements in ${s}: ${e.message}`)}
      if(L)ny++;LI={...lister(),[s]:L?{t:naa(),L}:{...lister()[s],feil:lister()[s]?.feil||naa()}};skriv(LFIL,LI)}
    if(ny){if(godta())lagre();si?.()}
  })().catch(e=>logg('the lists of achievements: '+e.message)).finally(()=>{henter=null});
  // Før listen er hentet, er det for tidlig å spørre. Går det ikke på tre dager, spør MAYA likevel.
  const venter=s=>!!LISTER[s]&&!listen(s)&&!(naa()-(lister()[s]?.feil||naa())>2592e5);
  const finnE=(id,i)=>{const x=data().e.find(x=>x.id===id&&x.i===i);if(!x)throw Error('ENOENT: no such reading');return x};
  return{ta,hentLister:hent,
    // Til siden: det som er avgjort, én gang hver, med den første tiden. Ingenting om det som gjenstår.
    vis:()=>{hent();const M=svarte(),U=new Map;for(const x of[...data().e].sort((a,b)=>a.kl-b.kl)){const s=stand(x,M),k=s.sikker&&x.spill+'|'+lik(s.navn);if(!k||U.has(k))continue;const b=x.navn===s.navn?x.besk:slaa(x.spill,s.navn).navn===s.navn?slaa(x.spill,s.navn).besk:'';U.set(k,{i:x.i,n:x.n,spill:x.spill,navn:s.navn,...(b?{besk:b}:{}),kl:x.kl,id:x.id,t:x.t})}return[...U.values()].reverse()},
    // Til kontrollsiden. Det du har sagt ikke er en achievement, er ikke med.
    kort:id=>{const{P,M}=ordnet(),E=P.get(id);if(!E)return[];return E.flatMap(x=>{const s=stand(x,M);if(s.nei||!s.sikker&&venter(x.spill))return[];const F=s.sikker?[]:slaa(x.spill,x.lest),A=s.sikker?[]:[...(F.navn?[F.navn]:[]),...(F.forslag||[])].filter(n=>n!==x.lest).slice(0,2);
      return[{nr:`a|skilt|${x.i}|${x.t}`,felt:'funn',v:s.navn||x.lest,lest:x.lest,t:x.t,til:x.til,sikker:!!s.sikker,...(A.length?{andre:A}:{}),...(x.svar!==undefined?{rettet:1}:{})}]})},
    rett:(id,i,v)=>{const x=finnE(id,i);let s=null;if(v!==null){s=typeof v==='string'?ren(v):'';if(!s||s.length>80||!fold(s))throw Error('EINVAL: name');const r=slaa(x.spill,s);if(r.navn&&r.helt)s=r.navn}x.svar=s;lagre();si?.();return true},
    // Legger det ene funnet tilbake slik det var.
    kopi:(id,i)=>{const s=JSON.stringify(finnE(id,i));return()=>{const D=data(),j=D.e.findIndex(x=>x.id===id&&x.i===i);if(j<0)throw Error('ENOENT: no such reading');D.e[j]=JSON.parse(s);lagre();si?.()}},
    alt:()=>data().e,
    slett:(med,helt)=>{const D=data(),e=helt?[]:D.e.filter(x=>!med(x));if(e.length!==D.e.length){D.e=e;lagre()}},
    // Fra en sikkerhetskopi, eller når du angrer. Det som er her, står.
    hent:K=>{const D=data(),H=new Set(D.e.map(x=>x.id+'|'+x.t+'|'+x.lest)),ny=(Array.isArray(K)?K:[]).filter(x=>gyldig(x)&&spillet(x.n)&&!H.has(x.id+'|'+x.t+'|'+x.lest)).map(({id,n,spill,kl,t,til,lest,antall,navn,besk,svar})=>({i:++D.nr,id,n,spill,kl,t,til,lest,antall:tall(antall)?antall:1,...(navn!==undefined?{navn}:{}),...(typeof besk==='string'?{besk}:{}),...(svar!==undefined?{svar}:{})}));if(ny.length){D.e=[...D.e,...ny];lagre()}}};
};
Object.assign(module.exports,{finn:(L,t)=>finn(L.map(([n,b,s])=>({n,b,s,a:lik(n),f:fold(n)})),t),LISTER,samme});
