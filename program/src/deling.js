// Del en stor oppgave mellom Claude og Codex (Mathias valgte A 2.1.2027, natt-300: ai-dele). Ligger i utgaven og lastes av core.js.
// Den ene leser prosjektet, uten å kunne endre noe, og foreslår to til fire deler. Det skjer bare når du trykker, og ingenting starter før du trykker Start.
// Forslaget er data. MAYA leser bare fire ting i det: teksten på delen, hvem som tar den, hvilke filer, og om den venter. Du ser og kan endre hver del før den starter.
const MAKS=4,TMAKS=500,FMAKS=30,NAVN={c:'Claude Code',x:'Codex'};
const ren=(t,n)=>typeof t==='string'?t.replace(/[\x00-\x1f\x7f\u200b-\u200f\u2028-\u202e\u2060-\u2069\ufeff]+/g,' ').replace(/\s+/g,' ').trim().slice(0,n):'';
// Bare stier inne i prosjektet, med vanlige tegn.
const filnavn=f=>{const s=ren(f,200).replace(/\\/g,'/').replace(/^(?:\.\/)+/,'').replace(/\/(?:\*\*?)?$/,'');return s&&/^[\p{L}\p{N} ._()@+&,'#\[\]\/-]+$/u.test(s)&&!s.startsWith('/')&&!s.split('/').some(d=>d===''||d==='..'||d==='.')?s:''};
// a: MAYA vet ikke alle filene, fordi listen er tom eller noe i den ikke lot seg lese. Da kan delen røre hva som helst.
const del=(o,annen)=>{if(!o||typeof o!=='object')return null;const t=ren(o.t,TMAKS);const R=Array.isArray(o.F)?o.F:[],G=R.slice(0,200).map(filnavn),F=[...new Set(G.filter(Boolean))];return t.length<3?null:{t,k:o.k==='c'||o.k==='x'?o.k:annen,F:F.slice(0,FMAKS),e:o.e===true,...(o.a===true||!F.length||R.length>G.length||G.includes('')||F.length>FMAKS?{a:true}:{})}};
// To deler deler fil når stien er den samme, eller når den ene er en mappe den andre ligger i.
const deler2=(a,b)=>!!a.a||!!b.a||a.F.some(f=>b.F.some(g=>{const x=f.toLowerCase(),y=g.toLowerCase();return x===y||x.startsWith(y+'/')||y.startsWith(x+'/')}));
// De som starter først, kan aldri ha samme fil. Den som kommer sist i listen, settes til å vente. Vet ingen hva en del rører, starter den aldri sammen med en annen. Minst én starter først.
function ordne(D){const først=[],etter=[];for(const d of D)(d.e||først.some(a=>deler2(a,d))?etter:først).push(d);if(!først.length)først.push(etter.shift());return[...først.map(d=>({...d,e:false})),...etter.map(d=>({...d,e:true}))]}
// Svaret skal være JSON, men kan ha tekst rundt. null når det ikke kan brukes.
function les(svar,annen='c'){
  const t=String(svar||'').slice(0,1e5),K=[...t.matchAll(/```(?:json)?\s*\n([\s\S]*?)\n\s*```/g)].map(m=>m[1]).reverse(),a=t.indexOf('{'),b=t.lastIndexOf('}');if(a>=0&&b>a)K.push(t.slice(a,b+1));
  for(const s of K){let o;try{o=JSON.parse(s)}catch{continue}const P=Array.isArray(o)?o:o?.parts;if(!Array.isArray(P)||P.length<2||P.length>MAKS)continue;
    const D=P.map(p=>del({t:p?.task,k:/^claude/i.test(p?.who)?'c':/^(codex|chatgpt)/i.test(p?.who)?'x':'',F:p?.files,e:p?.wait===true},annen));if(D.every(Boolean))return ordne(D)}
  return null;
}
const oppgave=(tekst,Q)=>`Someone wants this done in the project in this folder:
"""
${tekst}
"""

Don’t do it now, and don’t change anything. Read what you need in the project, and split the task into parts that two AI coders can do at the same time in the same folder. Use two to four parts, and only as many as the task needs.

Rules:
- Two parts that run at the same time must not change the same file. If they would, set "wait" to true for the last one.
- A part that tests or joins the work of the others has "wait" set to true. It starts when the others are done.
- "task" is what the coder is asked to do: one or two short sentences, in the language the task is written in. Start with the most important words.
- "files" are the files or folders the part changes, as paths from this folder. Include files that will be made.
- "who" is "claude" or "codex".${Q||''} Give the biggest parts to the one with the most left.

Answer with only this JSON, and nothing else:
{"parts":[{"task":"…","who":"claude","files":["src/a.js"],"wait":false}]}`;
// Meldingen til én del: hva den skal gjøre, og hva de andre tar.
function melding(hel,d,andre){
  const F=a=>a.F.length?` (${a.F.join(', ')}${a.a?' and more':''})`:'';
  return`${d.t}\n\nThis is one part of a bigger task:\n"""\n${hel}\n"""\n${andre.length?d.e?`\nThe other parts were done by other chats in this folder just now:\n${andre.map(a=>`- ${a.t}${F(a)}`).join('\n')}\nLook at what they did first, and then do only your part.`:`\nOther chats work in the same folder at the same time, and take the other parts:\n${andre.map(a=>`- ${a.t}${F(a)}`).join('\n')}\nDo only your part, and don’t change the files of the others.`:'\nDo only this part.'}${d.F.length&&!d.a?`\nYour files: ${d.F.join(', ')}`:''}`;
}
module.exports=d=>{
  const{A,vent}=d,FRIST=d.frist||9e5,HVERT=d.hvert||1200,pause=ms=>new Promise(r=>setTimeout(r,ms));
  // D er det ene forslaget som lages eller står klart. S er chattene som alt er startet fra det.
  let D=null,nr=Date.now(),starter=false;
  const finnes=k=>!!d.finnProgram(k==='c'?'claude':'codex'),slipp=x=>{if(x?.id&&x.st==='les')A.stopp(x.id)};
  async function lag(x,tekst,b){
    const annen=x.mest;for(let i=0;i<2;i++){
      const r=await A.leser(x.k,x.m,tekst+(i?'\n\nAn answer to this could not be read. Answer with only the JSON.':''),b).catch(()=>({st:'feil'}));if(D!==x){if(r.id)A.stopp(r.id);return}if(r.st!=='sender'||!r.id){x.st='feil';return}x.id=r.id;
      const t0=Date.now();let s;for(;;){await pause(HVERT);if(D!==x)return;s=await A.ro(r.id).catch(()=>'feil');if(D!==x)return;if(s!=='jobb')break;if(Date.now()-t0>FRIST){A.stopp(r.id);s='feil';break}}
      if(s==='feil'||s==='borte'){x.st='feil';return}const sv=await A.siste(r.id).catch(()=>null);if(D!==x)return;const L=les(sv?.svar,annen);if(L){x.L=L;x.st='klar';return}}
    x.st='feil';
  }
  const vis=x=>JSON.stringify(x?{st:x.st,nr:x.nr,k:x.k,...(x.L&&x.st==='klar'?{L:x.L}:{})}:{st:'borte'});
  async function start(o){
    const x=D;if(!x||x.nr!==o.nr||x.st!=='klar')return'{"st":"borte"}';if(starter)return'{"st":"opptatt"}';if(!Array.isArray(o.L)||!o.L.length||o.L.length>MAKS)throw Error('EINVAL: parts');const R=o.L.map(p=>del(p,''));if(R.some(p=>!p||!p.k))throw Error('EINVAL: parts');
    if(d.spiller())return'{"st":"spill"}';if(!d.erMappe(x.m))return'{"st":"flyttet"}';for(const k of new Set(R.map(p=>p.k)))if(!finnes(k))return JSON.stringify({st:'uten',k});
    // Er noen alt startet, kan resten vente på dem uten at en ny går først.
    const L=x.S.length&&R.every(p=>p.e)?R:ordne(R).map(p=>!p.e&&x.S.some(s=>deler2(s.p,p))?{...p,e:true}:p),sist=L.filter(p=>p.e),b=x.b;if(sist.length>vent.plass())return'{"st":"full"}';
    starter=true;try{
      const alle=[...x.S.map(s=>s.p),...L],uten=p=>alle.filter(a=>a!==p),nye=[];let feil='';
      for(const p of L.filter(p=>!p.e)){if(d.spiller()){feil='spill';break}const r=await A.start(p.k,x.m,melding(x.hel,p,uten(p)),b).catch(()=>({st:'feil'}));if(r.st!=='sender'||!r.id){feil=r.st==='sender'?'feil':r.st;break}x.S.push({id:r.id,p});nye.push({id:r.id,k:p.k,t:p.t})}
      // Startet ikke alle, står resten der med en grunn. Den som venter, legges ikke i listen før de den venter på, er i gang.
      if(feil)return JSON.stringify({st:feil,N:nye,L:L.filter(p=>!x.S.some(s=>s.p===p))});
      const E=x.S.map(s=>s.id);for(const p of sist){const v=await vent.legg({k:p.k,m:x.m,w:x.w,tekst:melding(x.hel,p,uten(p)),E:[...E],b,sak:o.sak});if(!Number.isSafeInteger(v))return JSON.stringify({st:v,N:nye,L:L.filter(q=>q.e&&!x.S.some(s=>s.p===q))});x.S.push({id:'v'+v,p});E.push('v'+v)}
      D=null;return JSON.stringify({st:'sender',N:nye,v:sist.length})}finally{starter=false}
  }
  async function gjor(t){
    const o=JSON.parse(t);if(o.gjor==='hent')return vis(D&&D.nr===o.nr?D:null);if(o.gjor==='avbryt'){if(D&&D.nr===o.nr&&!starter){const x=D;D=null;slipp(x)}return'{"st":"ok"}'}if(o.gjor==='start')return start(o);
    if(o.gjor!=='del'||!['c','x'].includes(o.k)||!['c','x'].includes(o.mest)||typeof o.tekst!=='string'||!o.tekst.trim()||o.tekst.length>2e4||o.tekst.includes('\0'))throw Error('EINVAL: split');
    if(starter)return'{"st":"opptatt"}';if(d.spiller())return'{"st":"spill"}';const m=await d.mappe(String(o.fra));if(!m||!d.erMappe(m))return'{"st":"flyttet"}';if(!finnes(o.k))return JSON.stringify({st:'uten',k:o.k});
    const før=D,x={nr:++nr,w:typeof o.w==='string'?o.w.slice(0,200):'',m,k:o.k,mest:o.mest,hel:o.tekst.replace(/\r\n/g,'\n').trim(),b:Array.isArray(o.b)?o.b.filter(x=>/^[0-9a-f]{24}$/.test(x)).slice(0,4):[],st:'les',id:'',L:null,S:[]};D=x;slipp(før);
    const q=o.igjen&&typeof o.igjen==='object'?['c','x'].filter(k=>Number.isInteger(o.igjen[k])&&o.igjen[k]>=0&&o.igjen[k]<=100).map(k=>`${NAVN[k]} has ${o.igjen[k]}% left`).join(' and '):'';
    lag(x,oppgave(x.hel,q?` Right now ${q}.`:''),x.b).catch(()=>{if(D===x)x.st='feil'});return vis(x);
  }
  return{LES:{},SKRIV:{'aidel:':gjor},bilder:()=>D?.b||[]};
};
Object.assign(module.exports,{les,ordne,melding,filnavn,oppgave});
