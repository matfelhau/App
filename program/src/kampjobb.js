// Jobben som henter kampene fra ferdige opptak av Honkai: Star Rail. Den går etter at de andre tallene i opptaket er lest, i den samme køen, og stopper når et spill starter.
// Lesingene ligger i opptak/kamper/<id>.json, slik de sto på skjermen. Ingen bilder lagres. Tallene regnes ut av kamper.js når noen spør.
const VERSJON=2,SPILL=/star ?rail/i,tall=Number.isFinite,erO=x=>x&&typeof x==='object'&&!Array.isArray(x);
module.exports=({fs,path,ROT,opptak,KM,SR,klar,kjor,les,skriv,iro,slettet,dekket,paa,logg})=>{
  const MAPPE=path.join(ROT,'kamper'),fil=(id,del)=>path.join(MAPPE,id+(del?'.del':'')+'.json');let cache=null,skadet=new Set;
  const alle=()=>{if(cache)return cache;const M=new Map;let N;try{N=iro(()=>fs.readdirSync(MAPPE))}catch(e){if(e.code!=='ENOENT')throw e;N=[]}
    for(const n of N){const m=/^([0-9a-z]{6,24})\.json$/.exec(n);if(!m)continue;const t=iro(()=>fs.readFileSync(path.join(MAPPE,n),'utf8'));try{const o=JSON.parse(t);if(!gyldig(o))throw 0;M.set(m[1],vask(o))}catch{skadet.add(m[1]);logg(`${n} is damaged`)}}return cache=M};
  // Er et resultat skadet, utelates det, og resten av kampen står.
  const erRes=r=>erO(r)&&tall(r.t)&&(r.noder===undefined||Array.isArray(r.noder)&&r.noder.every(tall))&&['poeng','grad'].every(n=>r[n]===undefined||tall(r[n]))&&['runde','modus'].every(n=>r[n]===undefined||typeof r[n]==='string'),vask=o=>({...o,k:o.k.map(k=>k.res===undefined?k:{...k,res:k.res.filter(erRes)})});
  const gyldig=o=>erO(o)&&tall(o.v)&&tall(o.s)&&tall(o.l)&&typeof o.n==='string'&&Array.isArray(o.k)&&o.k.every(k=>erO(k)&&tall(k.t0)&&k.fps>0&&k.fps<=30&&Number.isInteger(k.n)&&k.n>=0&&k.n<1e6&&erO(k.f)&&Object.values(k.f).every(L=>Array.isArray(L)&&L.every(x=>Array.isArray(x)&&x.length===3&&Number.isInteger(x[0])&&x[0]>=0&&Number.isInteger(x[1])&&typeof x[2]==='string'))&&(k.lag===undefined||Array.isArray(k.lag)&&k.lag.every(t=>typeof t==='string'))&&(k.side===undefined||Array.isArray(k.side)&&k.side.every(erO))&&(k.sted===undefined||erO(k.sted))&&(k.res===undefined||Array.isArray(k.res)));
  const ugjort=()=>{if(!paa())return[];let L;try{L=opptak.liste()}catch{return[]}/* En økt som er lest og så slettet, dekker fortsatt klippene fra den. */const A=[...L,...alle().values()];return L.filter(x=>SPILL.test(x.n)&&!x.ku&&!x.bi&&fs.existsSync(x.f)&&!slettet(x.id)&&!((alle().get(x.id)?.v||0)>=VERSJON)&&!dekket(x,A)).sort((a,b)=>b.s-a.s)};
  const jobb={navn:'kamp',flere:true,etter:['les'],finn:()=>ugjort().map(x=>({for:x.id,v:VERSJON,...(alle().get(x.id)?.v?{omigjen:1}:{}),vis:{n:x.n,s:x.s}})),
    async kjor(j,{stopp,pst}){
      await klar(stopp);await opptak.klar();const x=opptak.liste().find(x=>x.id===j.for);if(!x)return;let A=les(fil(x.id,1));if(A?.v!==VERSJON||!Array.isArray(A.k))A={v:VERSJON,V:null,nr:0,k:[]};
      await kjor({gjor:'kamper',ff:opptak.exe,fil:x.f,l:x.l,V:A.V,fra:A.nr},stopp,m=>{if(m.V)A.V=m.V;if(m.nr!==undefined){A.nr=m.nr+1;if(m.K)A.k.push(m.K)}if(m.pst!==undefined)pst(m.pst);if(m.V||m.nr!==undefined)skriv(fil(x.id,1),A)});
      // Slettes opptaket eller tallene mens det leses, blir ingenting liggende.
      if(!opptak.liste().some(y=>y.id===x.id)||slettet(x.id))return void fs.rmSync(fil(x.id,1),{force:true});
      const gml=alle().get(x.id)?.rett,o={v:VERSJON,n:x.n,type:x.type,s:x.s,l:x.l,k:A.k,...(gml?{rett:gml}:{})};skriv(fil(x.id),o);alle().set(x.id,o);fs.rmSync(fil(x.id,1),{force:true});logg(`fights in ${x.id}: ${KM_antall(o)}`)}};
  const KM_antall=o=>o.k.reduce((a,k)=>a+KM.kamper(KM.utvid(k)).length,0);
  // Hver kamp for seg, eldste først, med når den var. Er den med i to opptak, telles den én gang.
  const NV=SR?KM.navneverk(SR):null;
  // Hvilket slag det var, når navnet ikke kunne leses: «karakter|navnet på slaget». Sto det en tekst der MAYA ikke kjente, er den med, og da kjennes den samme teksten igjen i alle kampene.
  const slagAv=v=>{const i=typeof v==='string'?v.indexOf('|'):-1,hvem=i>0?v.slice(0,i):'',navn=v?.slice?.(i+1);if(i<1||!SR||!Object.hasOwn(SR,hvem))return null;for(const[type,L]of Object.entries(SR[hvem][4]||{}))if(L.includes(navn))return{hvem,navn,type};return null},
    nok=t=>String(t||'').toLowerCase().replace(/[^\p{L}]/gu,''),erRett=r=>erO(r)&&tall(r.t)&&(r.felt==='slag'?!!slagAv(r.v)&&(r.lest===undefined||typeof r.lest==='string'&&r.lest.length<80):['skade','poeng'].includes(r.felt)&&Number.isInteger(r.v)&&r.v>=0),
    laerte=()=>{const M=new Map;for(const o of alle().values())for(const r of Array.isArray(o.rett)?o.rett:[])if(r.felt==='slag'&&nok(r.lest).length>4){const s=slagAv(r.v);if(s)M.set(nok(r.lest),s)}return M};
  // Det Mathias har rettet: skaden i ett angrep, eller poengene etter kampen. Lesingen selv blir stående.
  const finnRett=(o,felt,t)=>(Array.isArray(o.rett)?o.rett:[]).filter(r=>r?.felt===felt&&Number.isInteger(r.v)&&Math.abs(r.t-t)<.05).at(-1),rettPoeng=(o,r)=>{const q=finnRett(o,'poeng',r.t);if(!q)return r;const{noder,...x}=r;return{...x,poeng:q.v,rettet:1}};
  const rettet=(o,x)=>{if(!o.rett?.length)return x;const angrep=x.angrep.map(a=>{const q=finnRett(o,'skade',a.t),n=o.rett.filter(r=>r?.felt==='slag'&&Math.abs(r.t-a.t)<.05).at(-1),s=n&&slagAv(n.v);if(s){const{lest,...b}=a;a={...b,...s,valgt:1}}return q?{...a,v:q.v,rettet:1}:a});return{...x,angrep,skade:angrep.reduce((s,a)=>s+a.v,0)}};
  const rett=(id,felt,t,v)=>{const o=alle().get(id);if(!o||!['skade','poeng','slag'].includes(felt)||!tall(t))throw Error('ENOENT: no such reading');let lest;if(felt==='slag'){if(!slagAv(v))throw Error('EINVAL: move');const a=kamper().filter(k=>k.id===id).flatMap(k=>k.angrep).find(a=>Math.abs(a.t-t)<.05);if(!a)throw Error('ENOENT: no such reading');lest=a.lest}else if(!Number.isInteger(v)||v<0||v>1e10)throw Error('EINVAL: number');o.rett=[...(o.rett||[]).filter(r=>!(r.felt===felt&&Math.abs(r.t-t)<.05)),{felt,t,v,...(lest?{lest}:{})}];skriv(fil(id),o)};
  // Laget fra siden før kampen må stemme med angrepene i den. Angrep noen som ikke er med der, ble laget byttet etterpå, og da vises det ikke.
  const lagAv=(k,x)=>{const L=(k.lag||[]).map(n=>({n,id:NV?.karakter(n)||null}));return k.side&&L.every(l=>l.id)&&x.angrep.some(a=>a.hvem&&!L.some(l=>l.id===a.hvem))?[]:L};
  const kamper=()=>{const L=laerte(),finn=NV&&(L.size?t=>NV.angrep(t)||L.get(nok(t))||null:NV.angrep);return KM.uten([...alle()].flatMap(([id,o])=>o.k.flatMap(k=>KM.kamper(KM.utvid(k),finn||undefined).map(x=>rettet(o,x)).map(({t,til,...x},i,A)=>({id,n:o.n,s:Math.round(o.s+t*1e3),e:Math.round(o.s+til*1e3),t,lag:lagAv(k,x),...(k.sted||{}),res:(k.res||[]).filter(r=>r.t>=t&&r.t<(A[i+1]?.t??1/0)).map(r=>rettPoeng(o,r)).at(-1)||null,...x})))))};
  const kopi=(id,felt,t)=>{const o=alle().get(id);if(!o)return null;const s=JSON.stringify((o.rett||[]).filter(r=>r.felt===felt&&Math.abs(r.t-t)<.05));return()=>{const o=alle().get(id);if(!o)throw Error('ENOENT: no such reading');o.rett=[...(o.rett||[]).filter(r=>!(r.felt===felt&&Math.abs(r.t-t)<.05)),...JSON.parse(s)];skriv(fil(id),o)}};
  return{jobb,VERSJON,kamper,leser:n=>SPILL.test(n),
    // Slagene til dem som var med i kamper med et slag uten navn, til knappene på siden.
    slagene:K=>{const S={};if(SR)for(const k of K)if(k.angrep.some(a=>!a.hvem))for(const id of[...k.lag.map(x=>x.id),...k.angrep.map(a=>a.hvem)])if(id&&!S[id]&&Object.hasOwn(SR,id))S[id]=Object.entries(SR[id][4]||{}).flatMap(([type,L])=>L.map(n=>[n,type]));return S},rett,kopi,har:id=>alle().get(id)?.v>0,ferdig:x=>!SPILL.test(x.n)||!!x.ku||!!x.bi||(alle().get(x.id)?.v||0)>=VERSJON,ugjort:id=>ugjort().some(x=>x.id===id),
    alt:()=>Object.fromEntries(alle()),
    glem:id=>fs.rmSync(fil(id,1),{force:true}),
    // Når tallene til spillet slettes, går kampene også.
    slett:(med,helt)=>{
      // En skadet fil sier ikke hvilket spill den er fra. Den går når alt slettes, eller når opptaket den hører til, er fra spillet som slettes.
      alle();const V=opptak.liste();for(const id of[...skadet]){const x=V.find(x=>x.id===id);if(helt||x&&med(x)){fs.rmSync(fil(id,1),{force:true});fs.rmSync(fil(id),{force:true});skadet.delete(id)}}
      for(const[id,o]of[...alle()])if(med(o)){fs.rmSync(fil(id),{force:true});alle().delete(id)}let N;try{N=fs.readdirSync(MAPPE)}catch{N=[]}for(const n of N)if(n.endsWith('.del.json')){const x=opptak.liste().find(x=>x.id===n.slice(0,-9));if(!x||med(x))fs.rmSync(path.join(MAPPE,n),{force:true})}},
    // Fra en sikkerhetskopi, eller når du angrer. Det som er her, står.
    hent:K=>{for(const[id,o]of Object.entries(erO(K)?K:{}))if(/^[0-9a-z]{6,24}$/.test(id)&&SPILL.test(o?.n)&&gyldig(o)&&!alle().has(id)){const x={v:o.v,n:o.n,type:o.type==='klipp'?'klipp':'okt',s:o.s,l:o.l,k:vask(o).k,...(Array.isArray(o.rett)?{rett:o.rett.filter(erRett).map(({felt,t,v,lest})=>({felt,t,v,...(lest?{lest}:{})}))}:{})};skadet.delete(id);skriv(fil(id),x);alle().set(id,x)}}};
};
