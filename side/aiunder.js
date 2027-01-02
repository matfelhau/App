/* Hjelpere i Codex. Hver hjelper en økt starter, får sin egen logg, og så derfor ut som en egen økt. Settes inn foran start.js av build.py. */
// store.aiunder = {hjelper: økta som startet den, eller '' når Codex startet den selv}. core.js leser det fra loggene (aiunder:).
// Det som er lagret per dag, endres aldri. aiDag legger hjelperne sammen med økta si når tallene leses, slik Claude Code sine agenter alt er lagt sammen fra før.
const auHar=id=>!!store.aiunder&&has(store.aiunder,id);
// Den øverste økta, også når en hjelper har startet en ny hjelper.
function auRot(id){for(let i=0;i<8&&auHar(id);i++)id=store.aiunder[id];return id}
function auDag(d){
  const H=[...new Set([...(d.ai||[]),...Object.keys(d.ak||{})])].filter(auHar);if(!H.length)return d;
  const ut={...d,ai:(d.ai||[]).filter(id=>!auHar(id)),ak:{...d.ak},akt:{...d.akt},ax:{...d.ax},aj:{...d.aj}};for(const id of H)for(const f of['ak','akt','ax','aj'])delete ut[f][id];
  for(const id of H){
    const a=d.ak?.[id];if(!a)continue;let m=auRot(id);
    // Sjekkene Codex kjører selv, sier ikke hvem de hører til. De legges til økta i det samme prosjektet som var i gang da.
    if(!m)m=Object.keys(ut.ak).filter(x=>x[0]==='x'&&ut.ak[x][1]===a[1]&&ut.ak[x][2]<=a[2]+6e4).sort((x,y)=>ut.ak[y][2]-ut.ak[x][2])[0]||Object.keys(ut.ak).find(x=>x[0]==='x'&&ut.ak[x][1]===a[1]);
    // Finnes ingen slik økt den dagen, står den som sin egen, så tiden og tokenene ikke blir borte.
    if(!m){m=id;if(d.ai?.includes(id))ut.ai.push(id)}
    const g=ut.ak[m],t=d.akt?.[id],x=d.ax?.[id],j=d.aj?.[id];ut.ak[m]=g?[g[0],g[1],Math.min(g[2],a[2]),Math.max(g[3],a[3])]:[...a];
    if(t)ut.akt[m]=ut.akt[m]?loggSlaaI([...ut.akt[m],...t],1):t;
    if(x){const y=ut.ax[m]||[0,0,0,0,0,0];ut.ax[m]=[y[0]+x[0],y[1]+x[1],y[2]+x[2],y[3]+x[3]+(m===id?0:1),y[4]+x[4]+Math.round(aiMin(t||[])*60),y[5]+x[5]]}
    // Meldinger, turer og avbrutte svar er dine, ikke hjelperens.
    if(j){const y=ut.aj[m]||[[0,0,0,0,0,0,0,0],{},{}],pl=(A,B)=>{const o={...A};for(const k in B)o[k]=Array.isArray(B[k])?B[k].map((v,i)=>v+(o[k]?.[i]||0)):B[k]+(o[k]||0);return o};ut.aj[m]=[y[0].map((v,i)=>[0,4,5].includes(i)?v:v+j[0][i]),pl(y[1],j[1]),pl(y[2],j[2]),...(y[3]||j[3]?[Array.from({length:7},(_,i)=>(y[3]?.[i]||0)+(i===1||i>4?j[3]?.[i]||0:0))]:[])]}
  }
  return ut;
}
// Første gang spørres det om alle øktene som er lagret, senere bare om de nye.
const auLest=new WeakMap;let auHenter=false;
async function auHent(){
  if(auHenter||!own||demo||!loaded||playing())return;const st=store;
  const første=!auLest.has(st);
  if(første)auLest.set(st,{sett:new Set,vent:new Map});
  const {sett,vent}=auLest.get(st),nå=Date.now(),I=new Set;
  if(!aiTilOppslag.has(st))aiTilOppslag.set(st,new Set);
  const kø=aiTilOppslag.get(st),ta=d=>{for(const id of[...(d?.ai||[]),...Object.keys(d?.ak||{})])if(/^x[0-9a-f]{12}$/.test(id))kø.add(id)};
  // Ved omstart kjenner vi bare bekreftede hjelpere. Bygg køen fra historikken.
  if(første){for(const D of[st.days,st.aifor?.d])for(const n in D||{})ta(D[n])}
  else for(const k of[0,1])ta(st.days[key(dayAt(k))]);
  for(const id of kø){
    if(sett.has(id)||auHar(id)){kø.delete(id);continue}
    const v=vent.get(id);if(!v||nå<v.t||nå-v.t>=v.ms)I.add(id)
  }
  auHenter=true;
  try{
    const L=[...I],U={},ferdig=new Set;
    for(let i=0;i<L.length;i+=400){
      const del=L.slice(i,i+400);let o;
      try{o=JSON.parse(await desk.fs.readFile('aiunder:'+del.join()))}catch(e){if(/SPILL/.test(e.message))return;o={}}
      if(st!==store||!loaded||playing())return;
      for(const id of del){
        const v=o?.[id];
        if(v===null)sett.add(id);
        else if(v===''||/^x[0-9a-f]{12}$/.test(v)&&v!==id)U[id]=v;
        else{vent.set(id,{t:nå,ms:Math.min(600000,(vent.get(id)?.ms||15000)*2)});continue}
        ferdig.add(id);vent.delete(id)
      }
    }
    for(const id of ferdig)kø.delete(id);
    if(!st.aiunder||Object.keys(U).length){st.aiunder={...st.aiunder,...U};if(st.aistopp?.some(s=>auHar(s.id)))aiRad(st.aistopp.filter(s=>!auHar(s.id)));dirty=true;if(page==='ai')soft()}
  }finally{auHenter=false}
}
function auRens(s){if(s.aiunder===undefined)return;if(!loggObj(s.aiunder)){delete s.aiunder;return}for(const id in s.aiunder)if(!/^x[0-9a-f]{12}$/.test(id)||!(s.aiunder[id]===''||/^x[0-9a-f]{12}$/.test(s.aiunder[id]))||s.aiunder[id]===id)delete s.aiunder[id]}
/* ---------- Navnene på eldre økter ---------- */
// AINAA har bare det siste døgnet. Resten hentes når de vises, og ligger bare i minnet. '' betyr at økta ikke har noe navn.
const AUN=new Map,auProv=new Map;let auNavner=false;
async function auNavn(L){
  if(auNavner||!own||demo||document.hidden||playing())return;const I=L.filter(id=>!AUN.has(id)&&/^[cx][0-9a-f]{12}$/.test(id)).slice(0,12);if(!I.length)return;auNavner=true;
  try{const o=JSON.parse(await desk.fs.readFile('ainavn:'+I.join()));// En stor logg leses litt om gangen, så den spørres det om igjen, høyst fem ganger.
    for(const id of I){const n=(auProv.get(id)||0)+1;auProv.set(id,n);if(typeof o[id]==='string'||n>4)AUN.set(id,o[id]||'')}}catch{for(const id of I)AUN.set(id,'')}finally{auNavner=false}if(page==='ai'||page==='uka')soft();
}
