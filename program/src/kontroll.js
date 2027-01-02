// Kontrollsiden: hva MAYA leste i hvert opptak, og et lite utsnitt av bildet der hvert tall sto, så du kan se at det stemmer.
// Utsnittene lages av opptaket når du åpner raden, bare når ingen spill er åpne. De ligger i minnet, aldri i en fil, og sendes aldri ut.
const tall=Number.isFinite,ID=/^[0-9a-z]{6,24}$/;
// Feltet med tallet, for sidene i spillet. Alle andre har det i v. Det som bare er navn eller tid, er ikke med.
const FELT={karakter:'niva',vaapen:'niva',talenter:'nivaer',kort:'igjen',utforsk:'pst'},MED=new Set(['karakter','vaapen','talenter','constellation','affinitiv','kort','utforsk','valuta','dag','uke','oppdrag','lager','rang','garanti','pass','kafe','samling']);
const verdi=e=>e.d[FELT[e.type]||'v'],gyldig=v=>tall(v)&&v>=0||Array.isArray(v)&&v.length>0&&v.every(tall);
// Det nyeste av hvert tall. Et usikkert tall er bare med når det ikke finnes et sikkert etter det.
const nyest=(L,k)=>{const M=new Map;for(const e of[...L].sort((a,b)=>a.til-b.til||(a.sikker?1:0)-(b.sikker?1:0)))M.set(k(e),e);return[...M.values()]};
// Det andre tallet på samme sted, når lesingen ikke ble enig med seg selv: den andre måten å lese på, eller bildene rett før og etter.
const andre=(e,L,v)=>{const U=[];for(const a of[e.alt,...L.filter(x=>x!==e&&x.til>=e.t-30&&x.t<=e.til+30).map(v)])if(gyldig(a)&&Array.isArray(a)===Array.isArray(v(e))&&![v(e),...U].some(b=>String(b)===String(a)))U.push(a);return U.length?{andre:U.slice(0,2)}:{}};
module.exports=({opptak,O,SD,funn,sider,kamper,feilet,ugjort,klar,kjor,ledig,logg})=>{
  const finn=id=>{const x=ID.test(id)&&opptak.liste().find(x=>x.id===id);if(!x)throw Error('ENOENT: no such recording');return x};
  // Tallene i ett opptak: {nr, slag, felt, k, v, tak, t, sikker, rettet}. nr er det siden viser til når noe rettes, og endres ikke når opptaket er lest.
  function kort(id){
    const ut=[],F=funn(id)||[],S=sider(id)||[];
    for(const e of nyest(F,e=>e.felt))ut.push({nr:`f|${e.felt}|${e.t}`,felt:e.felt,v:e.v,...(e.tak?{tak:e.tak}:{}),t:e.t,til:e.til,sikker:!!e.sikker,...(e.sikker?{}:andre(e,F.filter(x=>x.felt===e.felt),x=>x.v)),...(e.rettet?{rettet:1}:{})});
    // Sidene: et tall som bare ble sett én gang, er bare med når det samme ikke er lest sikkert noe sted i opptaket.
    const N=S.filter(e=>MED.has(e.type)&&gyldig(verdi(e))),sikre=new Set(N.filter(e=>e.sikker).map(e=>e.type+'|'+e.k));
    for(const e of nyest(N.filter(e=>e.sikker||!sikre.has(e.type+'|'+e.k)),e=>e.type+'|'+e.k))ut.push({nr:`s|${e.type}|${e.k}|${e.t}`,felt:e.type,k:e.k,v:verdi(e),...(e.d.tak||e.d.maks?{tak:e.d.tak||e.d.maks}:{}),t:e.t,til:e.til,sikker:!!e.sikker,...(e.sikker?{}:andre(e,N.filter(x=>x.type===e.type&&x.k===e.k),verdi)),...(e.rettet&&!(e.rf&&e.feil===undefined)?{rettet:1}:{})});
    for(const k of kamper(id)){const s=k.angrep.reduce((a,b)=>b.v>(a?.v||0)?b:a,null);if(s)ut.push({nr:`k|skade|${s.t}`,felt:'skade',v:s.v,t:s.t,til:s.til,sikker:true,...(s.rettet?{rettet:1}:{})});if(tall(k.res?.poeng))ut.push({nr:`k|poeng|${k.res.t}`,felt:'poeng',k:[k.res.modus,k.res.runde].filter(Boolean).join(': '),v:k.res.poeng,t:k.res.t,til:k.res.t+2,sikker:true,...(k.res.rettet?{rettet:1}:{})})}
    return ut.sort((a,b)=>(a.sikker?1:0)-(b.sikker?1:0)||a.t-b.t)}
  const liste=()=>opptak.liste().map(x=>{const K=kort(x.id);return{id:x.id,n:x.n,s:x.s,l:x.l,type:x.type,st:feilet(x.id)?'stopp':ugjort(x)?'venter':K.some(k=>!k.sikker)?'sjekk':K.length?'ferdig':'tomt',K}}).sort((a,b)=>b.s-a.s);
  /* ---------- Utsnittene ---------- */
  // Slik tallet kan ha stått på skjermen: med og uten skille mellom tusenene, og med taket bak.
  const skrevet=k=>{const s=v=>[...new Set([String(v),v.toLocaleString('en-US')])];if(Array.isArray(k.v))return k.v.flatMap(s);return[...(k.tak?s(k.v).flatMap(a=>s(k.tak).map(b=>a+'/'+b)):[]),...s(k.v)]};
  let nå=null;const HUSK=new Map;
  async function hent(id){
    const x=finn(id),K=kort(id),mangler=K.filter(k=>!HUSK.has(id+'|'+k.nr));if(!mangler.length)return;if(!await ledig())throw Error('EBUSY: a game is open');
    await klar(new AbortController().signal);await opptak.klar();const A=new AbortController,vakt=setInterval(()=>ledig().then(l=>{if(!l)A.abort()}),3e3);
    try{await kjor({gjor:'utklipp',ff:opptak.exe,fil:x.f,P:mangler.map(k=>({nr:k.nr,T:[(k.t+k.til)/2,k.til,k.t,k.t+.5,Math.max(0,k.t-.5)],S:[k.v,...(k.andre||[])].flatMap(v=>skrevet({...k,v}))}))},A.signal,m=>{if(m.nr===undefined)return;HUSK.set(id+'|'+m.nr,m.b||null);if(HUSK.size>400)HUSK.delete(HUSK.keys().next().value)})}
    catch(e){logg('pictures of the numbers: '+e.message);throw e}finally{clearInterval(vakt)}}
  // Ett tall på siden til en karakter: det samme utsnittet, men bare for det ene. Er tallet rettet, letes det etter det som ble lest. Tallet skal stå på linjen med navnet sitt, så det ikke merkes et annet sted der det samme tallet står.
  // Constellation leses av ikonene, ikke av et tall, så den har ikke noe utsnitt.
  const NAVNET={hp:'\\bhp\\b',atk:'\\batk\\b',def:'\\bdef\\b',em:'elemental\\s*mastery',spd:'\\bspd\\b|speed',krit:'crit\\s*rate',kritskade:'crit\\s*dmg',dmg:'dmg\\s*bonus',vennskap:'friendship'};
  async function etTall(q){
    const{id,type,k,t,felt,i}=q,x=finn(id),e=(sider(id)||[]).find(e=>e.type===type&&e.k===k&&e.t===t);if(!e)throw Error('ENOENT: no such reading');const nr=`t|${type}|${k}|${t}|${felt}|${i??''}`,husk=HUSK.get(id+'|'+nr);if(husk!==undefined)return husk;
    const hoved=felt===(FELT[type]||'v'),lest=hoved?e.feil??verdi(e):e.rf?.[felt]??e.d[felt],v=Array.isArray(lest)?lest[i]:lest;if(type==='constellation'||!tall(v))return null;if(!await ledig())throw Error('EBUSY: a game is open');
    const s=[...new Set([String(v),v.toLocaleString('en-US'),v.toFixed(1)])],S=type==='talenter'?[`Lv.${v}`,`Lv. ${v}`,`Level ${v}`]:hoved?[...(e.d.maks?[`Level ${v}/${e.d.maks}`,`Lv.${v}/${e.d.maks}`,`${v}/${e.d.maks}`]:[]),`Level ${v}`,`Lv.${v}`,String(v)]:/^(krit|kritskade|dmg)$/.test(felt)?[...s.map(a=>a+'%'),...s]:s;
    await klar(new AbortController().signal);await opptak.klar();const A=new AbortController,vakt=setInterval(()=>ledig().then(l=>{if(!l)A.abort()}),3e3);let b=null;
    try{await kjor({gjor:'utklipp',ff:opptak.exe,fil:x.f,P:[{nr,T:[(e.t+e.til)/2,e.til,e.t],S,...(NAVNET[felt]?{N:NAVNET[felt]}:{}),en:type==='talenter'?1:0}]},A.signal,m=>{if(m.nr!==undefined)b=m.b||null})}finally{clearInterval(vakt)}
    HUSK.set(id+'|'+nr,b);return b}
  // Ett opptak om gangen. Et nytt som åpnes, venter på det forrige.
  const utsnitt=id=>{const p=(nå||Promise.resolve()).catch(()=>{}).then(()=>hent(id));nå=p;return p.finally(()=>{if(nå===p)nå=null})};
  const ettTall=t=>{const q=JSON.parse(t),p=(nå||Promise.resolve()).catch(()=>{}).then(()=>etTall(q));nå=p;return p.finally(()=>{if(nå===p)nå=null})};
  return{kort,liste,
    LES:{'lesttall:':async t=>JSON.stringify(await ettTall(t)),'lestkontroll:':()=>JSON.stringify(liste()),'lestutsnitt:':async id=>{await utsnitt(id);const ut={};for(const k of kort(id))ut[k.nr]=HUSK.get(id+'|'+k.nr)||null;return JSON.stringify(ut)}},
    glem:id=>{for(const k of HUSK.keys())if(k.startsWith(id+'|'))HUSK.delete(k)}};
};
