// Hvilket spill på Steam et navn er, og det store bildet til samlekortet. Ligger i utgaven og lastes av core.js.
// Butikken lister ikke spill som er tatt ut av salg eller har byttet navn, men bildene deres finnes fortsatt under id-en. Wikidata vet id-en til dem.
module.exports=d=>{
  const{nettJson,likn,tekst}=d;
  // Utgave, år og merke som butikken og biblioteket skriver ulikt. Tall som skiller to spill (2, 2042, IV), røres aldri.
  const HALE=/\s*(?:[-–—:|]\s*)?(?:\((?:19|20)\d\d\)|(?:open |closed )?beta|playtest|legacy|enhanced|remastered|(?:19|20)\d\d edition|(?:the )?(?:\d+th )?(?:definitive|complete|enhanced|anniversary|ultimate|gold|goty|game of the year|special|standard|deluxe|legendary|royal|final|director[’']s cut)(?: edition)?|gold pack|steam edition|director[’']s cut)\s*$/i,FORAN=/^(?:tom clancy[’']?s|sid meier[’']?s|marvel[’']?s|disney[’']?s|the elder scrolls [ivx]+:|nte:|ea sports)\s+/i;
  const rot=n=>{let s=String(n).replace(/[™®©]|\((?:tm|r|c)\)/gi,'').normalize('NFKC').trim(),f;do{f=s;s=s.replace(HALE,'').trim()||s}while(s!==f);return s.replace(FORAN,'').trim()||s};
  const lik=(a,b)=>likn(a)===likn(b),nesten=(a,b)=>lik(rot(a),rot(b));
  const vare=x=>x?.type==='app'&&Number.isSafeInteger(x.id)&&x.id>0&&typeof x.name==='string';
  const butikk=async q=>{const I=(await nettJson('store.steampowered.com','/api/storesearch/?'+new URLSearchParams({cc:'no',l:'english',term:q}))).items;if(!Array.isArray(I))throw Error('NETT: svar');return I.filter(vare).map(x=>[String(x.id),x.name])};
  // Et søk kan gi tillegg, lydspor og demoer med nesten samme navn. Bare selve spill og modder er med, med hvor mange som har anmeldt dem.
  const spill=async L=>{if(!L.length)return[];const S=(await nettJson('api.steampowered.com','/IStoreBrowseService/GetItems/v1/?input_json='+encodeURIComponent(JSON.stringify({ids:L.slice(0,10).map(x=>({appid:+x[0]})),context:{language:'english',country_code:'NO'},data_request:{include_reviews:true}})))).response?.store_items||[],M=new Map(S.map(x=>[String(x?.appid),x]));
    return L.slice(0,10).map(([id,n])=>[id,n,M.get(id)]).filter(([,,x])=>x&&(!x.type||x.type===2)).map(([id,n,x])=>[id,n,Number(x.reviews?.summary_filtered?.review_count)||0])};
  // Er det flere med samme navn, tas det nesten alle spiller. Er det ikke klart hvilket det er, tas ingen, for et feil bilde er verre enn ikke noe bilde.
  const klart=L=>{const S=[...L].sort((a,b)=>b[2]-a[2]);return!S.length?'':S.length===1||S[0][2]>=500&&S[0][2]>=S[1][2]*10?S[0][0]:''};
  // Wikidata svarer med «for mange kall» når spørsmålene kommer tett, så de går ett om gangen med litt pause. Adressen til lageret følger med (ja fra Mathias 2.1.2027).
  // Ber tjenesten om å vente (e.vent i sekunder), venter hele køen så lenge, og det samme kallet prøves én gang til. Er det over ett minutt, gir vi opp, og MAYA prøver igjen senere.
  let wKo=Promise.resolve(),wNeste=0;const wVent=()=>{const v=wNeste-performance.now();return v>0?new Promise(r=>setTimeout(r,v)):null},w=p=>{const kall=async()=>{await wVent();wNeste=performance.now()+(d.takt??1500);return nettJson('www.wikidata.org','/w/api.php?'+new URLSearchParams({format:'json',...p}),d.ADRESSE)},
    en=async()=>{try{return await kall()}catch(e){if(!(e?.vent>0))throw e;wNeste=performance.now()+e.vent*(d.sek??1e3);if(e.vent>60)throw e;return kall()}},s=wKo.then(en);wKo=s.catch(()=>{});return s};
  // Bare oppføringer med en id på Steam: [[navnene, id]].
  const wiki=async q=>{const I=((await w({action:'query',list:'search',srsearch:rot(q).replace(/["\\:]/g,' ').trim()+' haswbstatement:P1733',srlimit:'8'})).query?.search||[]).map(x=>x.title).filter(x=>/^Q\d+$/.test(x));if(!I.length)return[];
    const E=(await w({action:'wbgetentities',ids:I.join('|'),props:'claims|labels|aliases',languages:'en|mul'})).entities||{},id=e=>(e.claims?.P1733||[]).filter(x=>x.rank!=='deprecated').sort((a,b)=>(b.rank==='preferred')-(a.rank==='preferred')).map(x=>String(x.mainsnak?.datavalue?.value||'')).find(x=>/^\d{1,10}$/.test(x));
    return I.map(i=>E[i]).filter(Boolean).map(e=>[['en','mul'].flatMap(l=>[e.labels?.[l]?.value,...(e.aliases?.[l]||[]).map(a=>a.value)]).filter(Boolean),id(e)]).filter(x=>x[1])};
  const en=L=>L.length===1?L[0][1]:'';
  // Butikken finner ikke alltid navn med strek i («shapez 2 - Factory»), men finner det foran streken.
  const sokeord=q=>[...new Set([q,rot(q),q.split(/\s+[-–—]\s+/)[0]].map(x=>x.trim()).filter(x=>likn(x).length>1))];
  // Helt likt navn går alltid foran nesten likt, uansett hvem som har det. Er to like, går det med samme store og små bokstaver foran.
  const steamnavn=async t=>{const q=tekst(t,100).trim(),M=new Map;if(!likn(q))return'';let tvil=false;
    for(const s of sokeord(q)){const L=await butikk(s);for(const[id,n]of L)M.set(id,n);const E=L.filter(x=>lik(x[1],q)),S=E.filter(x=>x[1]===q);if(E.length===1)return E[0][0];if(S.length===1)return S[0][0];if(E.length){const id=klart(await spill(E));if(id)return id;tvil=true;break}}
    let W=[],feil=null;try{W=await wiki(q)}catch(e){feil=e}const e=en(W.filter(x=>x[0].some(n=>lik(n,q))));if(e)return e;
    const N=tvil?'':klart(await spill([...M].filter(x=>nesten(x[1],q))));if(N)return N;if(feil)throw feil;return en(W.filter(x=>x[0].some(n=>nesten(n,q))))};
  return{steamnavn,rot};
};
