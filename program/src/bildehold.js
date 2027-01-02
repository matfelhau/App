// Bildene MAYA har hentet fra nettet og lagt på PC-en: hvilke som er i bruk, og hvilken adresse de kom fra. Ligger i utgaven og lastes av core.js.
// Et bilde som ikke er vist på et halvt år, ryddes. Det telles i dager MAYA har vært åpen, så en lang ferie eller en klokke som er stilt feil, ikke tømmer noe. Trengs bildet igjen, hentes det én gang.
// Dagen et bilde sist ble vist, står som lesetiden på filen. Tiden filen ble endret, røres ikke, for den sier når MAYA sist så etter et nytt bilde.
module.exports=d=>{
  const{fs,path,DIR,spiller}=d,P=fs.promises,FIL=path.join(DIR,'bildebruk.json'),DAG=864e5,naa=d.naa||Date.now;
  const LENGE=180,KORT=30; // dager i bruk. Bildene i Windows-varslene trengs bare så lenge varselet ligger der
  const STED=[['varebilder',/^[\w-]{1,80}\.(jpg|png|jpg\.uten)$/,LENGE],['omspill',/^\d{1,10}-[0-9a-f]{40}\.jpg$/,LENGE],['artister',/^[0-9a-f-]{36}-stor\.jpg$/,LENGE],['varselbilder',/^[0-9a-f]{16}\.(jpg|png)$/,KORT]];
  // {D: [de siste dagene MAYA var åpen], A: {filen i varebilder: adressen bildet kom fra}}
  let H=null;const les=()=>{if(H)return H;let x;try{x=JSON.parse(fs.readFileSync(FIL,'utf8'))}catch{}H={D:(Array.isArray(x?.D)?x.D:[]).filter(Number.isSafeInteger).slice(-LENGE),A:new Map(Object.entries(x?.A&&typeof x.A==='object'?x.A:{}).filter(([,v])=>typeof v==='string'))};return H};
  let skrivT=0;const skriv=()=>{clearTimeout(skrivT);skrivT=0;if(!H)return;try{fs.writeFileSync(FIL+'.tmp',JSON.stringify({D:H.D,A:Object.fromEntries(H.A)}));fs.renameSync(FIL+'.tmp',FIL)}catch{}};
  const sett=new Set;
  // Merker at bildet er vist, høyst én gang i hver økt.
  const brukt=async f=>{if(sett.has(f)||spiller())return;sett.add(f);try{const s=await P.stat(f);await P.utimes(f,new Date(naa()),s.mtime)}catch{}};
  // Er en del av adressen laget av innholdet i bildet, sier resten ingenting. Ellers gjelder hele, med tallet butikken endrer når noe er nytt.
  const merke=v=>/\/[0-9a-f]{40}\//.test(v)?v.replace(/\?.*$/,''):v;
  const lik=(f,v)=>!!v&&les().A.get(path.basename(f))===merke(v);
  const fra=(f,v)=>{const A=les().A,n=path.basename(f),m=v?merke(v):'';if((A.get(n)||'')===m)return;if(m)A.set(n,m);else A.delete(n);skrivT||=setTimeout(skriv,d.vent??3e3)};
  let gaar=false;
  async function rydd(){
    if(gaar||spiller())return 0;const h=les(),dag=Math.floor(naa()/DAG);if(h.D.at(-1)===dag)return 0;gaar=true;let n=0;
    // Grensen er den tidligste av dagene, så en dag klokka sto feil fram i tid, aldri blir den.
    try{for(const[m,er,dager]of STED){if(h.D.length<dager)continue;const gr=Math.min(...h.D.slice(-dager))*DAG;
        for(const f of await P.readdir(path.join(DIR,m)).catch(()=>[])){if(spiller())return n;const p=path.join(DIR,m,f);
          if(/\.(tmp|ny)$/.test(f)||er.test(f))try{const s=await P.stat(p);if(s.isFile()&&Math.max(s.atimeMs,s.mtimeMs)<gr){await P.rm(p,{force:true});h.A.delete(f);n++}}catch{}}}
      // Dagen telles til slutt. Kom et spill i veien, fortsetter den senere i dag.
      h.D.push(dag);h.D.splice(0,h.D.length-LENGE);skriv();return n}finally{gaar=false}}
  const tom=()=>{clearTimeout(skrivT);skrivT=0;H={D:les().D,A:new Map};sett.clear();skriv()};
  return{brukt,lik,fra,rydd,tom,skriv:()=>skrivT&&skriv()};
};
