// Ikonene til elementer, veier og våpen i gacha-spill, som data-adresser, og karakterer i Honkai: Star Rail som er nyere enn listen i srnavn.js.
// Ikonene er spillenes egne. De hentes når de trengs og ligger aldri i MAYA. Listen over elementer og Paths i Star Rail leses fra kilden, så en ny Path kommer med av seg selv.
module.exports=({fs,DIR,path,nett,hentJs})=>{
  const RAW='raw.githubusercontent.com',SR='/Mar-7th/StarRailRes/master/',GI='/frzyc/genshin-optimizer/master/libs/gi/',NTE='/Waifus-Grace/NTE_Assets/main/UI/',BD='/bruhnn/BD2ModManager/main/',FIL=path.join(DIR,'srnye.json'),erO=x=>!!x&&typeof x==='object'&&!Array.isArray(x);
  const bufr=async p=>Buffer.from(await(await nett(RAW,p)).arrayBuffer()),png=async p=>{const b=await bufr(p);return b.length<24||b.length>3e6||b.readUInt32BE(0)!==0x89504e47?'':`data:image/png;base64,${b.toString('base64')}`};
  const json=async f=>{const o=JSON.parse((await bufr(`${SR}index_new/en/${f}.json`)).toString('utf8'));if(!erO(o)||!Object.keys(o).length)throw Error('NETT: svar');return o};
  // Finnes ikke adressen, er svaret tomt. Alt annet er en feil, og da spør siden igjen senere.
  const eller=async f=>{try{return await f()}catch(e){if(/\b404\b/.test(String(e?.message)))return'';throw e}};
  const liste={},indeks=f=>liste[f]??=json(f).catch(e=>{delete liste[f];throw e});
  const GIEL={Pyro:'#ef7938',Hydro:'#3fb3ea',Electro:'#af75d8',Cryo:'#6cc5dd',Anemo:'#4fb99f',Geo:'#e5a52c',Dendro:'#8fb52b'},NTEL={Cosmos:1,Chaos:2,Anima:3,Psyche:4,Incantation:5,Lakshana:6},
    // Hvilken Arc som har hvilket ikon, står i spillets egen tabell (DT_ForkTypeData). Der heter Condensate boson.
    NTEA={Solid:'solid',Liquid:'liquid',Plasma:'plasma',Gas:'gas',Condensate:'boson'},eier=(o,n)=>Object.hasOwn(o,n)?o[n]:'';
  const HENT={
    // De små utgavene av Path-ikonene er laget for å være små. En ny Path kan mangle den.
    'sr|path':n=>srIkon('paths',n,async i=>await eller(()=>png(SR+i.replace(/\.png$/,'Middle.png')))||await eller(()=>png(SR+i))),
    'sr|element':n=>srIkon('elements',n,i=>eller(()=>png(SR+i))),
    'sr|egenskap':n=>srIkon('properties',n,i=>eller(()=>png(SR+i))),
    // Light cones og relics finnes på navnet, der bare bokstavene teller, for tegnene leses av og til feil i opptakene.
    'sr|lys':n=>srIkon('light_cones',n,i=>eller(()=>png(SR+i)),bokst),
    // Selve bildet på et Light Cone, stort. Siden krymper det før det lagres.
    'sr|kort':async n=>{const x=n&&Object.values(await indeks('light_cones')).find(x=>x?.name&&bokst(x.name)===n);return x&&/^\d{5}$/.test(x.id)?eller(()=>png(`${SR}image/light_cone_portrait/${x.id}.png`)):''},
    'sr|relikk':n=>srIkon('relics',n,i=>eller(()=>png(SR+i)),bokst),
    'sr|sett':n=>srIkon('relic_sets',n,i=>eller(()=>png(SR+i)),bokst),
    // Det kodene gir. Navnene kommer uten store bokstaver, tegn og s til slutt.
    'sr|ting':async n=>{const i=(await ting())[n];return i?eller(()=>png(`${SR}icon/item/${i}.png`)):''},
    'nte|element':n=>eier(NTEL,n)&&png(`${NTE}yisefanying/YH_UI_yisefanying_icon_${NTEL[n]}.png`),
    'nte|arc':n=>eier(NTEA,n)&&png(`${NTE}Player/YH_UI_icon_${NTEA[n]}.png`),
    'bd|element':n=>/^(Fire|Water|Wind|Light|Dark)$/.test(n)?png(`${BD}public/characters/elements/${n.toLowerCase()}-crystal.png`):'',
    'gi|vaapen':n=>/^(Bow|Catalyst|Claymore|Polearm|Sword)$/.test(n)?png(`${GI}assets/src/assets/icon_${n.toLowerCase()}.png`):'',
    // Våpenet selv og blomsten i settet finnes på navnet, slik som i Star Rail. Skill og Burst finnes på mappen til karakteren.
    'gi|vaapenet':async n=>giIkon('weapons',await giNavn('weapon',n),['awakenIcon','icon']),
    'gi|sett':async n=>giIkon('artifacts',await giNavn('artifact',n),['flower','circlet']),
    'gi|artifakt':async n=>{const m=/^([a-z]+) (flower|plume|sands|goblet|circlet)$/.exec(n);return m?giIkon('artifacts',await giNavn('artifact',m[1]),[m[2]]):''},
    'gi|trekk':n=>{const m=/^([A-Za-z]{2,38}) (skill|burst)$/.exec(n);return m?giIkon('chars',m[1],[m[2]]):''},
    // Tegningen ligger som kode. Bare selve strekene brukes.
    'gi|element':async n=>{if(!Object.hasOwn(GIEL,n))return'';const t=(await bufr(`${GI}svgicons/src/icons/Element/${n}Icon.tsx`)).toString('utf8'),D=[...t.matchAll(/\sd="([MmLlHhVvCcSsQqTtAaZz0-9\s.,+-]{20,60000})"/g)].map(m=>m[1]);return D.length?`data:image/svg+xml;base64,${Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><g fill="${GIEL[n]}">${D.map(d=>`<path d="${d.replace(/\s+/g,' ')}"/>`).join('')}</g></svg>`).toString('base64')}`:''}};
  const bokst=t=>String(t).toLowerCase().replace(/[^a-z]/g,''),srIkon=async(f,n,hent,lik=x=>x)=>{const x=Object.values(await indeks(f)).find(x=>n&&[x?.text,x?.name].some(t=>t&&lik(t)===n)),i=x?.icon;return typeof i==='string'&&/^icon\/[a-z_]+\/[A-Za-z0-9_]+\.png$/.test(i)?hent(i):''};
  // Listen over alle ting i Star Rail er 0,8 MB, så den hentes høyst én gang i uka, og bare navnet og nummeret til bildet blir liggende.
  const TFIL=path.join(DIR,'srting.json'),tnavn=t=>bokst(t).replace(/s$/,'');let tingN=null;
  const ting=()=>tingN??=(async()=>{let g={};try{g=JSON.parse(fs.readFileSync(TFIL,'utf8'))}catch{}if(erO(g?.N)&&Number.isFinite(g.t)&&Math.abs(Date.now()-g.t)<6048e5)return Object.assign(Object.create(null),g.N);
    try{const N=Object.create(null);for(const x of Object.values(JSON.parse((await bufr(`${SR}index_min/en/items.json`)).toString('utf8')))){const m=/^icon\/item\/([A-Za-z0-9_]+)\.png$/.exec(x?.icon),n=typeof x?.name==='string'?tnavn(x.name):'';if(m&&n.length>1&&!N[n])N[n]=m[1]}
      if(!Object.keys(N).length)throw Error('NETT: svar');fs.writeFileSync(TFIL+'.ny',JSON.stringify({t:Date.now(),N}));fs.renameSync(TFIL+'.ny',TFIL);return N}catch(e){if(erO(g?.N))return Object.assign(Object.create(null),g.N);throw e}})().catch(e=>{tingN=null;throw e});
  const giListe={},giNavn=async(f,n)=>{const o=await(giListe[f]??=bufr(`${GI}dm-localization/assets/locales/en/${f}Names_gen.json`).then(b=>{const o=JSON.parse(b.toString('utf8'));if(!erO(o)||!Object.keys(o).length)throw Error('NETT: svar');return o}).catch(e=>{delete giListe[f];throw e}));return Object.keys(o).find(k=>n&&typeof o[k]==='string'&&bokst(o[k])===n)||''};
  // Hver mappe har en liste over hvilken fil som er hva.
  const giIkon=async(slag,mappe,felt)=>{if(!/^[A-Za-z0-9]{2,60}$/.test(mappe))return'';const p=`${GI}assets/src/gen/${slag}/${mappe}/`,t=await eller(async()=>(await bufr(p+'index.ts')).toString('utf8'));for(const f of felt){const m=new RegExp(`import ${f} from '\\./([A-Za-z0-9_]+\\.png)'`).exec(t);if(m)return eller(()=>png(p+m[1]))}return''};
  const typeikon=async t=>{const s=/^sr\|trekk\|(\d{4}) (basic_atk|skill|ultimate|talent)$/.exec(t);if(s)return eller(()=>png(`${SR}icon/skill/${s[1]}_${s[2]}.png`));const m=/^([a-z]+\|[a-z]+)\|([A-Za-z][A-Za-z' -]{1,80})$/.exec(t);if(!m||!Object.hasOwn(HENT,m[1]))throw Error('EINVAL: icon');return HENT[m[1]](m[2])};

  // Nye karakterer i Star Rail. Lagres på PC-en og brukes fra neste gang MAYA starter. Det som står i MAYA, vinner alltid.
  const FAST=hentJs('srnavn.js'),ord=(x,l=60)=>typeof x==='string'&&x.length>1&&x.length<=l&&!/[<>{}]/.test(x),TREKK=new Set(Object.values(FAST).flatMap(x=>Object.keys(x[4]))),likt=n=>n.toLowerCase().replace(/[^a-z0-9]/g,'');
  const gyldig=([id,x])=>/^\d{4}$/.test(id)&&!Object.hasOwn(FAST,id)&&Array.isArray(x)&&ord(x[0])&&ord(x[1],20)&&ord(x[2],30)&&(x[3]===4||x[3]===5)&&erO(x[4])&&Object.values(x[4]).every(L=>Array.isArray(L)&&L.every(n=>ord(n,90)));
  // To med samme navn kan ikke skilles, så ingen av dem tas med.
  const rens=N=>{const tatt=new Map;for(const x of Object.values(FAST))tatt.set(likt(x[0]),2);const L=Object.entries(erO(N)?N:{}).filter(gyldig);for(const[,x]of L)tatt.set(likt(x[0]),(tatt.get(likt(x[0]))||0)+1);return Object.fromEntries(L.filter(([,x])=>tatt.get(likt(x[0]))===1))};
  const lest=()=>{try{const o=JSON.parse(fs.readFileSync(FIL,'utf8'));return erO(o)?o:{}}catch{return{}}};
  const srnavn=()=>({...FAST,...rens(lest().N)});
  // Én gang i uka. Den store listen med angrep hentes bare når det er kommet noen nye.
  const srnye=async()=>{
    const g=lest();if(Number.isFinite(g.t)&&Math.abs(Date.now()-g.t)<6048e5)return'0';
    const C=await json('characters'),har=srnavn(),nye=Object.entries(C).filter(([id,c])=>/^\d{4}$/.test(id)&&!Object.hasOwn(har,id)&&erO(c)&&ord(c.name));let N=rens(g.N);
    if(nye.length){const[S,P,E]=await Promise.all([json('character_skills'),indeks('paths'),indeks('elements')]),inn={};
      for(const[id,c]of nye){const A={};for(const s of(Array.isArray(c.skills)?c.skills:[]).map(s=>S[s]))if(s&&(TREKK.has(s.type_text)||/^[A-Z][A-Za-z ]{2,28}$/.test(s.type_text)&&s.type_text!=='Technique')&&ord(s.name,90)){const L=A[s.type_text]??=[];if(!L.includes(s.name))L.push(s.name)}inn[id]=[c.name,E[c.element]?.name,P[c.path]?.text||P[c.path]?.name,c.rarity,A]}
      N=rens({...N,...inn})}
    const før=Object.keys(rens(g.N)).length;fs.writeFileSync(FIL+'.ny',JSON.stringify({t:Date.now(),N}));fs.renameSync(FIL+'.ny',FIL);return String(Object.keys(N).length-før)};

  // Karakterene og draktene i Brown Dust 2, slik spillet selv skriver dem: {navn: [[drakten, id, element, stjerner], …]}, den eldste drakten først. Lagres på PC-en, så nye kommer med uten en ny utgave av MAYA.
  const BDFIL=path.join(DIR,'bdnavn.json'),bdRad=x=>Array.isArray(x)&&ord(x[0],80)&&/^\d{6}$/.test(x[1])&&/^(Fire|Water|Wind|Light|Dark|)$/.test(x[2])&&(x[3]===0||x[3]>=3&&x[3]<=5);
  const bdRens=N=>Object.fromEntries(Object.entries(erO(N)?N:{}).filter(([n,L])=>ord(n,40)&&Array.isArray(L)).map(([n,L])=>[n,L.filter(bdRad)]).filter(x=>x[1].length));
  const bdLest=()=>{try{const o=JSON.parse(fs.readFileSync(BDFIL,'utf8'));return erO(o)?o:{}}catch{return{}}};
  const bdnye=async()=>{
    const g=bdLest();if(Number.isFinite(g.t)&&Math.abs(Date.now()-g.t)<6048e5)return'0';
    const o=JSON.parse((await bufr(BD+'src-tauri/data/characters.json')).toString('utf8')),M=new Map;if(!Array.isArray(o?.characters))throw Error('NETT: svar');
    // Noen har to id-er. Bildene ligger på den første. Spesielle utgaver av en drakt har høye tall og kommer sist.
    for(const c of o.characters)if(erO(c)&&ord(c.character,40)){const id=String([c.id].flat()[0]),e=String(c.element||''),x=[c.costume,id,e.slice(0,1).toUpperCase()+e.slice(1),[3,4,5].includes(c.grade)?c.grade:0];if(bdRad(x))(M.get(c.character)||M.set(c.character,[]).get(c.character)).push(x)}
    const N=bdRens(Object.fromEntries([...M].sort((a,b)=>a[0]<b[0]?-1:1).map(([n,L])=>[n,L.sort((a,b)=>a[1]<b[1]?-1:1)])));if(!Object.keys(N).length)throw Error('NETT: svar');
    const ny=JSON.stringify(N)!==JSON.stringify(bdRens(g.N));fs.writeFileSync(BDFIL+'.ny',JSON.stringify({t:Date.now(),N}));fs.renameSync(BDFIL+'.ny',BDFIL);return ny?'1':'0'};
  const bdbilde=async id=>{if(!/^\d{6}$/.test(id))throw Error('EINVAL: costume');const b=await eller(()=>bufr(`${BD}public/characters/standing/${id}.webp`));return b.length<30||b.length>5e6||b.toString('latin1',0,4)!=='RIFF'||b.toString('latin1',8,12)!=='WEBP'?'':`data:image/webp;base64,${b.toString('base64')}`};
  // Hva et våpen, en Light Cone eller et sett gjør, med spillets egne ord: {t: teksten for hvert nivå av Superimposition eller Refinement, eller for 2 og 4 deler, stj}. Tallene som endres, står i krøllparentes. Lagres på PC-en og hentes på nytt etter en måned.
  const BTFIL=path.join(DIR,'byggtekst.json'),tall=(v,f)=>{const n=f==='i'?Math.round(v):+Number(v).toFixed(+f.slice(1)||1);return String(n)},ren=t=>String(t).replace(/<([a-z]+)>([^<]*\d[^<]*)<\/\1>/g,'{$2}').replace(/<[^>]*>/g,'').replace(/\s*\n\s*/g,' ').trim();let btLager;
  const fet=t=>/\{/.test(t)?t:t.replace(/\b(by|ignores|equal to|an additional) (\d+(?:\.\d+)?%)/g,'$1 {$2}'),btOk=x=>erO(x)&&Array.isArray(x.t)&&x.t.length<6&&x.t.every(t=>typeof t==='string'&&t.length<4000);
  const srFinn=async(f,n)=>Object.values(await indeks(f)).find(x=>n&&x?.name&&bokst(x.name)===n),giTekst=async(f,n)=>{const k=await giNavn(f,n);return/^[A-Za-z0-9]{2,60}$/.test(k)?JSON.parse((await bufr(`${GI}dm-localization/assets/locales/en/${f}_${k}_gen.json`)).toString('utf8')):null};
  const BT={
    'sr|lys':async n=>{const x=await srFinn('light_cones',n),r=x&&(await indeks('light_cone_ranks'))[x.id];if(!r||!Array.isArray(r.params))return null;return{stj:x.rarity,t:r.params.slice(0,5).map(P=>ren(String(r.desc).replace(/#(\d+)\[(i|f\d)\](%?)/g,(_,i,f,p)=>{const v=P[i-1];return Number.isFinite(v)?p?`{${tall(v*100,f)}%}`:tall(v,f):''})))}},
    'sr|sett':async n=>{const x=await srFinn('relic_sets',n);return x&&{t:[x.desc].flat().slice(0,2).map(t=>fet(ren(t)))}},
    'gi|vaapenet':async n=>{const o=await giTekst('weapon',n),p=o?.passiveDescription;return p&&{t:Object.keys(p).sort().slice(0,5).map(k=>ren(Object.values(typeof p[k]==='object'&&p[k]?p[k]:[p[k]]).join(' ')))}},
    'gi|sett':async n=>{const o=await giTekst('artifact',n),s=o?.setEffects;return s&&{t:['2','4'].map(k=>s[k]?fet(ren(s[k])):'')}}};
  const byggtekst=async k=>{const m=/^([a-z]+\|[a-z]+)\|([a-z]{2,80})$/.exec(k);if(!m||!Object.hasOwn(BT,m[1]))throw Error('EINVAL: text');
    if(!btLager){btLager={};try{const o=JSON.parse(fs.readFileSync(BTFIL,'utf8'));if(erO(o))btLager=o}catch{}}const g=Object.hasOwn(btLager,k)?btLager[k]:null;if(g&&btOk(g.x)&&Math.abs(Date.now()-g.kl)<30*864e5)return JSON.stringify(g.x);
    let x;try{x=await BT[m[1]](m[2])}catch(e){if(g&&btOk(g.x))return JSON.stringify(g.x);if(!/\b404\b/.test(String(e?.message)))throw e}if(!btOk(x)||!x.t.some(Boolean))return'';
    btLager[k]={kl:Date.now(),x};try{fs.writeFileSync(BTFIL+'.ny',JSON.stringify(btLager));fs.renameSync(BTFIL+'.ny',BTFIL)}catch{}return JSON.stringify(x)};
  // Hvilke substats som er gode for hver karakter (st-godesub og st-godegen, 2.1.2027): halvparten av full vekt eller mer. Filene hentes til PC-en én gang i uka og ligger aldri i MAYA.
  // Star Rail: {id: [egenskaper]}, fra StarRailScore. Genshin: {navn: [egenskaper]}, fra miao-plugin (MIT, Copyright (c) 2023 Yoimiya). Den er kode, så tallene leses med et mønster, og den kjøres aldri. De kinesiske navnene kobles til de engelske med genshin-db.
  const GODSR=Object.entries({BreakDamageAddedRatioBase:'Break Effect',SpeedDelta:'SPD',AttackAddedRatio:'ATK',CriticalChanceBase:'CRIT Rate',CriticalDamageBase:'CRIT DMG',HPAddedRatio:'HP',DefenceAddedRatio:'DEF',StatusProbabilityBase:'Effect Hit Rate',StatusResistanceBase:'Effect RES'}),GODGI=Object.entries({hp:'HP',cpct:'CRIT Rate',cdmg:'CRIT DMG',recharge:'Energy Recharge',atk:'ATK',def:'DEF',mastery:'Elemental Mastery'});
  const godOk=o=>erO(o)&&Object.keys(o).length>40&&Object.values(o).every(L=>Array.isArray(L)&&L.every(x=>typeof x==='string')),gjson=async p=>JSON.parse((await bufr(p)).toString('utf8'));
  const GODE={
    sr:async()=>{const S=await gjson('/Mar-7th/StarRailScore/master/score.json');if(!erO(S))throw Error('NETT: svar');return Object.fromEntries(Object.entries(S).filter(([id,x])=>/^\d{4}$/.test(id)&&erO(x?.weight)).map(([id,x])=>[id,GODSR.filter(([k])=>x.weight[k]>=.5).map(k=>k[1])]))},
    gi:async()=>{const DB='/theBowja/genshin-db/main/src/data/index/',[t,C,E]=await Promise.all([bufr('/yoimiya-kokomi/miao-plugin/master/resources/meta-gs/artifact/artis-mark.js').then(b=>b.toString('utf8')),gjson(DB+'ChineseSimplified/characters.json'),gjson(DB+'English/characters.json')]),navn=new Map(Object.entries(E?.names||{}).map(([n,f])=>[f,n])),ut={};
      for(const m of t.matchAll(/^\s*['"]?([\u4e00-\u9fff·]{1,12})['"]?\s*:\s*\{([^{}]{20,300})\}/gm)){const n=m[1]==='旅行者'?'Traveler':navn.get(C?.names?.[m[1]]);if(!n)continue;const v=Object.fromEntries([...m[2].matchAll(/([a-z]+)\s*:\s*(\d{1,3})/g)].map(x=>[x[1],+x[2]]));ut[n]=GODGI.filter(([k])=>v[k]>=50).map(k=>k[1])}return ut}};
  const godestats=async s=>{if(!Object.hasOwn(GODE,s))throw Error('EINVAL: game');const F=path.join(DIR,`godestats-${s}.json`);let g={};try{const o=JSON.parse(fs.readFileSync(F,'utf8'));if(erO(o)&&godOk(o.G))g=o}catch{}
    if(g.G&&Math.abs(Date.now()-g.t)<6048e5)return JSON.stringify(g.G);let G;try{G=await GODE[s]();if(!godOk(G))throw Error('NETT: svar');
      // Har den nye færre karakterer, er noe galt med den, og den gamle blir stående.
      if(g.G&&Object.keys(G).length<Object.keys(g.G).length)G=g.G}catch(e){if(g.G)return JSON.stringify(g.G);throw e}
    fs.writeFileSync(F+'.ny',JSON.stringify({t:Date.now(),G}));fs.renameSync(F+'.ny',F);return JSON.stringify(G)};
  return{srnavn,LES:{'godestats:':godestats,'byggtekst:':byggtekst,'typeikon:':typeikon,'srnye:':srnye,'bdnavn:':()=>JSON.stringify(bdRens(bdLest().N)),'bdnye:':bdnye,'bdbilde:':bdbilde}};
};
