// node program/sangkorunde-test.js [frø]. Egen klokke, ingen Spotify, nett eller lagrede lenker.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const frø=Number(process.argv[2]||2582027)>>>0;
function tilfeldig(s){return()=>((s=(Math.imul(1664525,s)+1013904223)>>>0)/4294967296)}

// Se også låser på køer som er erstattet eller stoppet. Ingen endring av sangko.js på disk.
const kilde=fs.readFileSync(path.join(__dirname,'src/sangko.js'),'utf8');
const lås='k.åpner=true',slipp='k.åpner=false';
for(const x of [lås,slipp])assert.equal(kilde.split(x).length,2,x);
const lag=new Function('module','Date','Math','setInterval','clearInterval','setTimeout','låst',
  kilde.replace(lås,lås+';låst.add(k)').replace(slipp,slipp+';låst.delete(k)')+'\nreturn module.exports');

function klokke(){
  let nå=1800000000000;
  const L=new Set,sett=(f,ms,igjen=0)=>{const t={f,n:nå+ms,igjen};L.add(t);return t};
  return{nå:()=>nå,hver:(f,ms)=>sett(f,ms,ms),av:t=>L.delete(t),etter:(f,ms,...a)=>sett(()=>f(...a),ms),
    vent:ms=>new Promise(r=>sett(r,ms)),antall:()=>L.size,
    async gå(ms){
      const til=nå+ms;
      // La alle svar i Promise-køen slippe til før neste tidsfrist.
      for(;;){
        await new Promise(r=>setImmediate(r));
        let t;for(const x of L)if(x.n<=til&&(!t||x.n<t.n))t=x;
        if(!t)break;nå=t.n;if(t.igjen)t.n+=t.igjen;else L.delete(t);t.f()
      }
      nå=til;
    }};
}
const id=t=>t.padStart(22,'0'),navn=id=>id.replace(/^0+/,'');
async function runde(n,logg){
  const trekk=tilfeldig(frø+n),velg=m=>Math.floor(trekk()*m),tid=klokke(),låst=new Set;
  let spill=false,blind=false,m=null,valgt='',serie=0,L=[],feil=[],sist=0;
  const noter=x=>logg.push([tid.nå()-1800000000000,x]);
  const sangko=lag({}, {now:tid.nå},Object.assign(Object.create(Math),{random:tilfeldig(frø^n)}),tid.hver,tid.av,tid.etter,låst);
  const q=sangko({
    fs:{readFileSync:()=>'{}',mkdirSync(){},writeFileSync(){},renameSync(){}},path,ARTDIR:'test',tekst:String,
    spiller:()=>spill,mus:()=>spill&&blind?null:m,klar:()=>tid.vent(1+velg(130)),tid:{takt:5,lenge:2000},
    async nettJson(_,u){
      const t=new URLSearchParams(u.split('?')[1]).get('track_name');
      await tid.vent(1+velg(500));return[{spotify_track_ids:[id(t)]}]
    },
    async apne(u){
      const t=navn(u.slice('spotify:track:'.length));noter('åpne '+t);
      if(spill||t!==valgt)feil.push(['åpnet',t,'ventet',valgt,'spill',spill]);
      // Lenker tas imot i rekkefølge. Vinduet kan bruke lenger tid på å svare.
      sist=Math.max(sist+1,tid.nå()+1+velg(95));
      await tid.vent(sist-tid.nå());
      m={s:'spiller',t,a:'Eksempel',at:tid.nå(),d:240,p:0};
      await tid.vent(1+velg(150))
    },
    trykk(k){
      // husk, vis og minimer styrer vinduet, ikke transporten.
      if(!['pause','play','seek 0'].includes(k))return;
      noter(k);if(spill)feil.push(['trykk under spill',k]);
      const før=m;tid.etter(()=>{if(før&&før===m)m={...m,s:k==='pause'?'pause':'spiller',at:tid.nå(),p:0}},1+velg(95))
    }
  });
  const start=q.SKRIV['sangko:'],styr=q.SKRIV['sangkostyr:'],status=()=>JSON.parse(q.LES['sangko:']());
  function ny(){
    serie++;L=Array.from({length:5},(_,j)=>{const t='L'+serie+'S'+j;return[t,'Eksempel','',240,velg(2)?id(t):'']});
    const i=velg(L.length);valgt=L[i][0];noter('liste '+valgt);assert.ok(start(JSON.stringify({L,i})))
  }
  ny();
  for(let j=0;j<12;j++){
    await tid.gå(velg(155));
    const c=['neste','forrige','neste','sh 0','sh 1','re List','re Track','re None','ny','stopp'][velg(10)];
    if(!q.paa()||c==='ny'){ny();continue}
    noter(c);
    if(c==='stopp'){start('');valgt='';continue}
    const før=status();styr(c);const s=status();
    // Les rekkefølgen etter shuffle fra valget som vises. Uten shuffle regnes valget ut separat.
    if(c==='neste'&&!før.sh){
      const i=før.i+1;assert.equal(s.paa,i<L.length||før.re!=='None');
      if(s.paa)assert.equal(s.i,i%L.length)
    }else if(c==='forrige'&&!før.sh)assert.equal(s.i,før.i?før.i-1:før.re==='List'?L.length-1:0);
    else if(c.startsWith('sh ')||c.startsWith('re '))assert.equal(s.i,før.i);
    valgt=s.paa?L[s.i][0]:'';if(valgt)assert.equal(s.t,valgt)
  }
  if(!velg(5)){
    spill=true;blind=!(n%2);noter('spill'+(blind?', musikken leses ikke':''));valgt='';assert.equal(styr('neste'),false);assert.equal(start(JSON.stringify({L})),false)
  }
  await tid.gå(6500);
  // Var lenken åpnet før spillet kom foran, venter køen på at sangen kommer i gang, til fristen er ute. Ingenting mer åpnes eller trykkes imens.
  if(spill)await tid.gå(60000);
  assert.deepEqual(feil,[]);assert.equal(låst.size,0);assert.equal(q.paa(),!!valgt);
  if(valgt){assert.equal(status().s,'spiller');assert.equal(m?.s,'spiller');assert.equal(m.t,valgt)}
  start('');assert.equal(tid.antall(),0)
}
(async()=>{
  let feil=0;
  for(let n=0;n<5000;n++){
    const logg=[];
    try{await runde(n,logg)}catch(e){if(++feil<=3)console.error({frø,n,logg},e)}
  }
  console.log('Frø',frø,'– 5000 forløp,',feil,'feil');if(feil)process.exitCode=1
})().catch(e=>{console.error(frø,e);process.exitCode=1});
