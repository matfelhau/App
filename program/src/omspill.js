// Det Steam skriver om et spill: teksten, hvem som laget det, datoen, sjangrene og tre bilder. Ligger i utgaven og lastes av core.js.
// Hentes bare når fanen About åpnes, aldri mens et spill er åpent. Alt lagres på PC-en, så fanen virker uten nett.
const fs=require('fs'),path=require('path'),UKE=6048e5,SPERRE='NETT: spill';
module.exports=d=>{
  const{nettJson,nett,steamvarer,tekst,spiller,mappe,brukt}=d;
  const TEGN={amp:'&',lt:'<',gt:'>',quot:'"',apos:"'",nbsp:' ',reg:'®',trade:'™',copy:'©',hellip:'…',ndash:'–',mdash:'—',lsquo:'‘',rsquo:'’',ldquo:'“',rdquo:'”'};
  const ren=t=>String(t||'').replace(/<[^>]*>/g,' ').replace(/&(?:#(\d{1,6})|#x([\da-f]{1,5})|(\w{2,6}));/gi,(m,n,h,o)=>{const k=n?+n:h?parseInt(h,16):0;return k?k>31&&k<0x110000?String.fromCodePoint(k):' ':TEGN[o]??m}).replace(/\s+/g,' ').trim();
  const L=x=>Array.isArray(x)?x:[],navn=(x,n)=>L(x).filter(y=>typeof y==='string'&&y.trim()).slice(0,n).map(y=>tekst(ren(y),80));
  const les=async f=>{try{return JSON.parse(await fs.promises.readFile(path.join(mappe,f),'utf8'))}catch{return null}};
  const lagre=async(f,b)=>{if(spiller())return;try{await fs.promises.mkdir(mappe,{recursive:true});if(spiller())return;await fs.promises.writeFile(path.join(mappe,f+'.tmp'),b);await fs.promises.rename(path.join(mappe,f+'.tmp'),path.join(mappe,f))}catch{}};
  const BILDE=/^steam\/apps\/(\d{1,10})\/(?:[0-9a-f]{40}\/)?ss_([0-9a-f]{40})\.1920x1080\.jpg$/;
  // gml: det som ble hentet sist, fordi Steam ikke svarer nå.
  // Med «|lager» svares det bare med det som ligger her fra før.
  const om=async t=>{
    const[id,lager]=t.split('|');if(!/^\d{1,10}$/.test(id))throw Error('EINVAL: app');const f=id+'.json',sist=await les(f);if(lager)return JSON.stringify(sist);if(sist&&Date.now()-sist.t<UKE&&Date.now()>=sist.t)return JSON.stringify(sist);
    if(spiller()){if(sist)return JSON.stringify(sist);throw Error(SPERRE)}
    let s;try{s=(await nettJson('store.steampowered.com',`/api/appdetails?appids=${id}&cc=no&l=english`))?.[id];if(!s||typeof s.success!=='boolean'||s.success&&(!s.data||typeof s.data!=='object'||Array.isArray(s.data)))throw Error('NETT: svar')}catch(e){if(sist)return JSON.stringify({...sist,gml:1});throw e}
    const x=s.success&&s.data;if(!x&&sist&&!sist.tom)return JSON.stringify({...sist,gml:1});
    const ut=!x?{t:Date.now(),tom:1}:{t:Date.now(),k:tekst(ren(x.short_description),600),u:navn(x.developers,3),p:navn(x.publishers,2),d:tekst(ren(x.release_date?.date),30),snart:x.release_date?.coming_soon?1:0,j:navn(L(x.genres).map(g=>g?.description),6),
      s:L(x.screenshots).map(b=>/\/store_item_assets\/([^?]+)/.exec(b?.path_full||'')?.[1]||'').filter(v=>BILDE.exec(v)?.[1]===id).slice(0,3)};
    // HoYoverse gir ikke lov til å vise bildene deres.
    if(/hoyoverse|mihoyo|cognosphere/i.test([...ut.u||[],...ut.p||[]].join()))ut.s=[];
    await lagre(f,JSON.stringify(ut));
    // Har spillet fått nye bilder i butikken, tas de gamle bort herfra. Ellers blir de liggende for alltid.
    if(!spiller()&&L(sist?.s).some(v=>!ut.s.includes(v)))for(const v of sist.s){const m=BILDE.exec(v);if(m&&!ut.s.includes(v))await fs.promises.rm(path.join(mappe,`${m[1]}-${m[2]}.jpg`),{force:true}).catch(()=>{})}
    return JSON.stringify(ut)};
  const bilde=async v=>{
    const m=BILDE.exec(v);if(!m)throw Error('EINVAL: bilde');const f=`${m[1]}-${m[2]}.jpg`,svar=b=>'data:image/jpeg;base64,'+b.toString('base64');// Går strømmen mens bildet lagres, kan filen bli tom eller ende med nuller. Da hentes det på nytt.
    try{const b=await fs.promises.readFile(path.join(mappe,f));if(b[0]===255&&b[1]===216&&b.readUInt16BE(b.length-2)){brukt?.(path.join(mappe,f));return svar(b)}}catch{}
    if(spiller())throw Error(SPERRE);const b=Buffer.from(await(await nett('shared.fastly.steamstatic.com','/store_item_assets/'+v)).arrayBuffer());if(b.length>6e6||b[0]!==255||b[1]!==216)return'';await lagre(f,b);return svar(b)};
  // Hvem som laget spillene dine, og hvilken type de er: {id: [utvikleren, [typene], [kategoriene], [tallene Steam bruker om voksent innhold]]}. Typene er merkene flest har satt, og bare de som også er sjangre i butikken.
  // Kategoriene er sjangrene slik de står på About når den er åpnet før, ellers alle merkene som svarer til en sjanger.
  const TYPE={9:'Strategy',19:'Action',21:'Adventure',122:'RPG',599:'Simulation',699:'Racing',701:'Sports'},FLERE={...TYPE,128:'Massively Multiplayer',492:'Indie',597:'Casual'};
  const lik=async t=>{
    const I=[...new Set(t.split(','))];if(I.length>1000||!I.every(x=>/^\d{1,10}$/.test(x)))throw Error('EINVAL: games');const K=await les('typer.json')||{},nå=Date.now(),M=I.filter(i=>!Array.isArray(K[i])||!Array.isArray(K[i][3])||!Array.isArray(K[i][4])||Math.abs(nå-K[i][2])>UKE*12);
    if(M.length&&!spiller())try{for(let i=0;i<M.length;i+=50){const D=M.slice(i,i+50),S=new Map((await steamvarer(D,{include_basic_info:true,include_tag_count:20})).map(x=>[String(x.appid),x]));if(spiller())return "{}";
      for(const q of D){const x=S.get(q);if(!x&&Array.isArray(K[q]))continue;const A=L(x?.tags).filter(y=>y?.weight>0).sort((a,b)=>b.weight-a.weight),T=A.slice(0,8);K[q]=[tekst(ren(x?.basic_info?.developers?.[0]?.name),80),T.map(y=>TYPE[y.tagid]).filter(Boolean),nå,[...A.map(y=>FLERE[y.tagid]).filter(Boolean),...(x?.is_free?['Free To Play']:[]),...(x?.is_early_access?['Early Access']:[])],L(x?.content_descriptorids).filter(Number.isInteger).slice(0,9)]}}await lagre('typer.json',JSON.stringify(K))}catch(e){if(!I.some(i=>Array.isArray(K[i])))throw e}
    const har=new Set(spiller()?[]:await fs.promises.readdir(mappe).catch(()=>[])),ut={};
    for(const i of I){if(!Array.isArray(K[i]))continue;const j=!spiller()&&har.has(i+'.json')?(await les(i+'.json'))?.j:null;ut[i]=[K[i][0],K[i][1],Array.isArray(j)&&j.length?j:K[i][3]||K[i][1],L(K[i][4])]}
    return JSON.stringify(ut)};
  return{om,bilde,lik,ren};
};
