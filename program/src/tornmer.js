// Mer fra Torn: aksjene dine, medaljer du er nær, og markedsverdien på varer du følger. Bare det offisielle API-et, og bare når siden ber om det.
// Svarene ligger i torn-mer.json, så siden vises med en gang. Aksjer hentes høyst hvert 15. minutt, medaljer hver time. Filen slettes med nøkkelen.
module.exports=({fs,path,DIR,les,gir,skriv,kall,spiller,gang,bort,varer,naa=Date.now})=>{
  const FIL=path.join(DIR,'torn-mer.json'),N=x=>Number.isFinite(x)?x:0,tekst=(x,n)=>String(x??'').slice(0,n),L=x=>Array.isArray(x)?x:[],HVER={aksjer:84e4,medaljer:354e4};
  const lager=()=>{try{const o=JSON.parse(fs.readFileSync(FIL,'utf8'));return o&&typeof o==='object'&&!Array.isArray(o)?o:{}}catch{return{}}};
  const gjem=(k,l)=>{const o=lager(),n={t:naa(),l};o[k]=n;try{fs.writeFileSync(FIL+'.tmp',JSON.stringify(o));fs.renameSync(FIL+'.tmp',FIL)}catch{}return n};
  const sjekk=g=>{if(g!==gang())throw Error('TORN: mangler');if(spiller())throw Error('TORN: spill')};
  // En nøkkel som ble lagret før MAYA kunne dette, vet ikke om den gir aksjer og medaljer. Da spørres Torn én gang, og svaret lagres sammen med nøkkelen.
  const nokkel=async g=>{let o=await les();sjekk(g);if(typeof o.a!=='boolean'){o=await gir(o.k);sjekk(g);await skriv(o,g);sjekk(g)}return o};
  // Gevinsten er før avgiften på 0,1 prosent når du selger. Utbetalingen er «klar», et antall dager, eller «paa» for aksjer som bare gir en fast fordel.
  const utbytte=(s,t)=>{
    const b=s.bonus,T=t.bonus||{},krav=N(T.requirement),hver=N(b?.frequency)||N(T.frequency),igjen=hver-N(b?.progress);if(!b||!(krav>0)||N(s.shares)<krav)return null;
    if(b.available===true)return[T.passive?'paa':'klar'];return hver>0&&igjen>0?[T.passive?'snart':'dager',igjen]:null};
  const aksjer=async(o,g)=>{
    if(!o.a)return null;const mine=L((await kall(o.k,'/user/stocks')).stocks).filter(s=>s&&N(s.shares)>0);sjekk(g);if(!mine.length)return[];
    const alle=new Map(L((await kall(o.k,'/torn/stocks')).stocks).filter(Boolean).map(s=>[s.id,s]));sjekk(g);
    return mine.filter(s=>N(alle.get(s.id)?.market?.price)>0).map(s=>{const t=alle.get(s.id),v=s.shares*t.market.price,K=L(s.transactions).filter(x=>N(x?.shares)>0&&N(x.price)>0),hel=K.reduce((a,x)=>a+x.shares,0)===s.shares;
      return[N(s.id),tekst(t.acronym||t.name,12),tekst(t.name,60),s.shares,Math.round(v),hel?Math.round(v-K.reduce((a,x)=>a+x.shares*x.price,0)):null,utbytte(s,t)]}).sort((a,b)=>b[4]-a[4]).slice(0,60)};
  // De fire nærmeste. Medaljer uten tall fra Torn vises ikke.
  const medaljer=async(o,g)=>{
    if(!o.m)return null;const M=(await kall(o.k,'/user/medals?cat=all')).medals;sjekk(g);if(!Array.isArray(M)||!M.some(m=>m?.progress))return null;
    return M.filter(m=>m&&m.is_unlocked===false&&N(m.progress?.target)>0&&N(m.progress.current)>0&&m.progress.current<m.progress.target).map(m=>[N(m.id),tekst(m.name,60),tekst(m.description,120),m.progress.current,m.progress.target]).sort((a,b)=>b[3]/b[4]-a[3]/a[4]).slice(0,4)};
  /* Hva formuen består av (tn-formue, valgt av Mathias 2.1.2027): {dag: [når, [ting, aksjer, eiendom, penger]]}. Høyst ti tall i hvert kall, så en dag er to kall. En dag som er over, hentes bare én gang.
     Resten regner siden ut fra networth selv, så delene alltid stemmer med tallet over. Stemmer de ikke med networth fra samme dag, vises de ikke. */
  const DELER=[['networthitems','networthdisplaycase','networthbazaar','networthitemmarket','networthauctionhouse'],['networthstockmarket'],['networthproperties'],['networthwallet','networthvault','networthbank','networthcayman','networthpiggybank','networthpending']],KALL=[['networth',...DELER.slice(0,3).flat(),'networthloan','networthunpaidfees'],DELER[3]];
  const deler=async D=>{
    const g=gang(),o=await nokkel(g),i=Math.floor(naa()/864e5);if(D.some(d=>d>i))throw Error('EINVAL: torn');const c=lager().deler;if(!o.h||c&&c.l===null&&c.t<=naa()&&naa()-c.t<864e5)return JSON.stringify({t:naa(),l:null});const H={...(c?.l||{})};
    try{for(const d of D){const h=H[d];if(Array.isArray(h)&&(d<i?h[0]>=(d+1)*864e5:h[0]<=naa()&&naa()-h[0]<216e5))continue;const v={};
      for(const S of KALL){const j=await kall(o.k,'/user/personalstats?stat='+S.join()+(d===i?'':'&timestamp='+d*86400));sjekk(g);const R=L(j.personalstats).filter(x=>S.includes(x?.name)&&Number.isFinite(x.value));if(R.length<3)throw Error('TORN: svar');for(const x of R)v[x.name]=x.value}
      const s=DELER.map(M=>M.reduce((a,n)=>a+N(v[n]),0)),eier=N(v.networth)+Math.abs(N(v.networthloan))+Math.abs(N(v.networthunpaidfees));if(!(v.networth>0)||s.reduce((a,x)=>a+x,0)>eier*1.02)throw Error('TORN: svar');H[d]=[naa(),s]}
    }catch(e){if(e.message==='TORN: nokkel'&&g===gang())bort();if(e.message==='TORN: nivaa')return JSON.stringify(gjem('deler',null));throw e}
    return JSON.stringify(gjem('deler',Object.fromEntries(Object.entries(H).sort((a,b)=>b[1][0]-a[1][0]).slice(0,40))))};
  const HENT={aksjer,medaljer};let koe=Promise.resolve();
  const hent=async k=>{
    const g=gang(),o=await nokkel(g),c=lager()[k];if(c&&Array.isArray(c.l)&&c.t<=naa()&&naa()-c.t<HVER[k])return JSON.stringify(c);
    try{return JSON.stringify(gjem(k,await HENT[k](o,g)))}catch(e){if(e.message==='TORN: nokkel'&&g===gang())bort();if(e.message==='TORN: nivaa')return JSON.stringify(gjem(k,null));throw e}};
  // Markedsverdien settes av Torn. Ett kall for alle varene du følger.
  const priser=async ider=>{const g=gang(),o=await les();sjekk(g);const I=L((await kall(o.k,`/torn/${ider}/items`)).items);if(g!==gang())throw Error('TORN: mangler');return JSON.stringify({t:naa(),p:Object.fromEntries(I.filter(x=>x&&Number.isInteger(x.id)&&N(x.value?.market_price)>0).map(x=>[x.id,x.value.market_price]))})};
  const rad=f=>{const r=koe.catch(()=>{}).then(f);koe=r;return r};
  return{FIL,les:async p=>{
    let m=/^deler\|(\d{5})(?:,(\d{5}))?$/.exec(p);if(m){const D=[...new Set(m.slice(1).filter(Boolean).map(Number))];return rad(()=>deler(D))}m=/^(aksjer|medaljer|deler)(\|lager)?$/.exec(p);if(m&&(m[2]||m[1]!=='deler')){if(m[2]){await les();return JSON.stringify(lager()[m[1]]||{})}return rad(()=>hent(m[1]))}
    if(p==='varer')return JSON.stringify(await varer());
    m=/^pris\|(\d{1,7}(?:,\d{1,7}){0,19})$/.exec(p);if(m)return rad(()=>priser(m[1]));throw Error('EINVAL: torn')}}};
