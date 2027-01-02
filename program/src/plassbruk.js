// Hva MAYA bruker på disken, for stripen i Settings, Data (he-plass). Leser bare størrelser, aldri innhold, og svarer bare når siden spør. Lastes av core.js.
// Svaret er {deler: {okt, klipp, bilder, skjerm, kopier, resten}}, der hver del er {b: byte} og {b, feil: true} når noe i den ikke kunne leses. Da er tallet det MAYA fikk lest.
module.exports=d=>{
  const{fs,path,DIR}=d,P=fs.promises,DATA=path.join(DIR,'app'),SAMTIDIG=32;let gaar=null;
  // Bilder MAYA har hentet eller laget små utgaver av. De hentes på nytt når de trengs.
  const BILDER=['smaabilder','omslag','album','artister','prikoner','gratisbilder','varebilder','varselbilder'].map(n=>path.join(DIR,n)).concat(path.join(DIR,'opptak','bilder')),kopi=f=>path.dirname(f)===DATA&&/^data-(kopi|for|skadet|ulest)/.test(path.basename(f));
  const stopp=()=>{if(d.iSpill())throw Error('SPILL')},borte=e=>e?.code==='ENOENT'||e?.code==='ENOTDIR';
  const maal=async(F,ut)=>{for(let i=0;i<F.length;i+=SAMTIDIG){stopp();await Promise.all(F.slice(i,i+SAMTIDIG).map(async([f,del])=>{const x=ut[del(f)];try{const{size}=await P.stat(f);x.b+=size}catch(e){if(!borte(e))x.feil=true}}))}};
  // Går gjennom en mappe uten å følge snarveier ut av den. En mappe som ikke finnes, tar ingen plass.
  const mappe=async(rot,del,ut)=>{const ko=[rot];while(ko.length){stopp();const m=ko.pop();let L;try{L=await P.readdir(m,{withFileTypes:true})}catch(e){if(!borte(e))ut[del(m+path.sep)].feil=true;continue}const F=[];for(const x of L){if(x.isSymbolicLink())continue;const f=path.join(m,x.name);if(x.isDirectory())ko.push(f);else if(x.isFile())F.push([f,del])}await maal(F,ut)}};
  // Et opptak på en disk som er koblet fra, er ikke borte. Da kan ikke delen leses.
  const opptak=async ut=>{let L;try{L=d.liste()}catch{L=null}if(!Array.isArray(L)){ut.okt.feil=ut.klipp.feil=true;return}const R=new Map,rot=async f=>{const r=path.parse(f).root;if(!R.has(r))R.set(r,P.access(r).then(()=>true,()=>false));return R.get(r)},F=[];
    for(const x of L)for(const f of[x.f,x.k])if(typeof f==='string'&&path.isAbsolute(f)){const k=x.type==='okt'?'okt':'klipp';if(await rot(f))F.push([f,()=>k]);else ut[k].feil=true}await maal(F,ut)};
  const les=async()=>{stopp();const ut=Object.fromEntries(['okt','klipp','bilder','skjerm','kopier','resten'].map(k=>[k,{b:0}])),B=BILDER.map(m=>m+path.sep);
    await opptak(ut);let s='';try{s=d.skjerm()}catch{ut.skjerm.feil=true}if(s)await mappe(s,()=>'skjerm',ut);
    await mappe(DIR,f=>kopi(f)?'kopier':B.some(m=>f.startsWith(m))?'bilder':'resten',ut);return JSON.stringify({deler:ut})};
  return{LES:{'plassbruk:':()=>gaar||=les().finally(()=>{gaar=null})},SKRIV:{}};
};
