// En fil i minuttet, etter to minutter uten bruk av vinduet. Tidsuret går også uten måling.
let ksRo=Date.now(),ksRunde=null,ksLeser=false;
for(const n of ['pointerdown','keydown','wheel','pointermove'])addEventListener(n,()=>{ksRo=Date.now()},{passive:true});
const ksSvar=['ok','ulik','mer','endret','ukjent','skadet','grunnlag','laget','feil'];
// En ny korrigering kan gi færre timer uten at noen fil er skadet.
// Behold den eldre filen ved tvil og la kontrollen ta seg av sammenlikningen.
function ksMer(g,d){
  const sum=ksSum;
  for(const k in g.days)if(!d.days[k]||sum(g.days[k])>sum(d.days[k])+1)return true;
  return false
}
const ksSum=x=>Object.values(x?.a||{}).reduce((s,m)=>Number.isFinite(m)?s+m:s,0);
// G og B er ferske lesinger fra disk. Ingen av dem er store.
// Behold hele filen når alle tidligere dager finnes der med minst like mye tid.
function ksFlett(G,B){
  const mangler=(a,b)=>Object.keys(a.days).filter(k=>!Object.hasOwn(b.days,k)||ksSum(a.days[k])>ksSum(b.days[k]));
  if(!mangler(B,G).length)return G;
  if(!mangler(G,B).length&&Object.keys(B.days).length>Object.keys(G.days).length&&(B.sess?.length||0)>=(G.sess?.length||0))return B;
  const sist=o=>Object.keys(o.days).reduce((a,b)=>a>b?a:b,'');
  const [ny,før]=sist(B)>sist(G)?[B,G]:[G,B],dager=new Set(mangler(før,ny));
  // Tall i ly, hs og mu er indekser, ikke navn. Slå bare sammen helt like spor.
  const kart=new Map;
  function nummer(tab,i){
    const sang=før[tab]?.[i];if(!Array.isArray(sang)||!sang[0])throw Error('EIO: song');
    const L=ny[tab]||=[];
    if(!kart.has(tab))kart.set(tab,new Map(L.map((x,j)=>[JSON.stringify(x),j])));
    const M=kart.get(tab),id=JSON.stringify(sang);
    if(!M.has(id)){
      if(L.length>=(tab==='lytt'?100000:30000))throw Error('EIO: music');
      M.set(id,L.length);L.push(sang)
    }
    return M.get(id)
  }
  for(const k of dager){
    const d=før.days[k];
    for(let i=0;i<(d.ly?.length||0);i+=3)d.ly[i]=nummer('lytt',d.ly[i]);
    if(d.hs){
      const H={};for(const [i,n] of Object.entries(d.hs)){
        const j=nummer('lytt',i);if(Object.hasOwn(H,j))throw Error('EIO: song');H[j]=n
      }
      d.hs=H
    }
    ny.days[k]=d;
    if(før.dekning?.[k])(ny.dekning||={})[k]=før.dekning[k]
  }
  if(før.apps)ny.apps={...før.apps,...ny.apps};
  const id=x=>JSON.stringify([x.n,x.s]),økter=ny.sess||[],sett=new Map(økter.map((x,i)=>[id(x),i])),delene=x=>(x.j||[]).slice(1).map(p=>id({n:x.n,s:p[0]})),inni=new Set(økter.flatMap(delene)); // delene i øktene som er satt sammen
  for(const x of før.sess||[]){
    if(!dager.has(key(x.s)))continue;
    const k=id(x),j=sett.get(k);if(j!==undefined&&økter[j]?.e>=x.e||inni.has(k)||delene(x).some(d=>sett.has(d)))continue;
    // Noe av den samme tiden står der alt. Er økta fra kopien lengre enn alt det til sammen, har hovedfilen mistet noe, og da vinner den. Ellers hoppes den over.
    const biter=økter.flatMap((y,i)=>y&&y.n===x.n&&(i===j||x.s<y.e-1e3&&y.s<x.e-1e3)?[i]:[]);
    if(biter.some(i=>i!==j)){if(x.m<=biter.reduce((m,i)=>m+økter[i].m,0)+.5)continue;for(const i of biter)if(i!==j)økter[i]=null}
    for(let i=0;i<(x.mu?.length||0);i+=2)x.mu[i]=nummer('sanger',x.mu[i]);
    if(j===undefined){sett.set(k,økter.length);økter.push(x)}else økter[j]=x
  }
  if(økter.length)ny.sess=økter.filter(Boolean).sort((a,b)=>a.s-b.s);
  return ny
}
async function ksVern(g,f,t,kan){
  const v=DIR+KOPIER.at(-1);
  let b,før;
  try{før=await desk.fs.readFile(v,'utf8');b=tolk(før)}catch(e){if(!gone(e))throw e}
  if(b&&helFil(b)){
    if((b.tilbake||0)>(g.tilbake||0))throw Error('EIO: older backup');
    if((b.tilbake||0)===(g.tilbake||0)){
      const samlet=ksFlett(g,b);
      if(!helFil(samlet))throw Error('EIO: backup');
      const tekst=JSON.stringify(samlet);
      if(tekst===før)return true;
      if(tekst!==t)return kan()&&ksBytt(v,tekst,kan,null)
    }
  }
  return kan()&&ksBytt(v,t,kan,f)
}
function ksRens(s){
  const x=s.kopisjekk;
  if(!erObj(x)||Object.keys(x).length!==2||typeof x.dag!=='string'||!/^\d{4}-\d\d-\d\d$/.test(x.dag)||key(from(x.dag))!==x.dag||!ksSvar.includes(x.svar))delete s.kopisjekk
}
const ksFri=()=>own&&loaded&&!demo&&!playing()&&!lagreFeil&&!litenLest&&!$('dlg').open&&Date.now()-ksRo>=12e4;
// Timekopien og kontrollen kan bruke samme midlertidige navn.
const ksBytter=new Map;
async function ksBytt(f,t,fortsett=()=>true,fra=FILE){
  return ksIKø(f,()=>fortsett()&&ksSkriv(f,t,fortsett,fra))
}
async function ksIKø(f,skriv){
  const før=ksBytter.get(f)||Promise.resolve();
  const jobb=før.catch(()=>{}).then(skriv);
  ksBytter.set(f,jobb);
  try{return await jobb}finally{if(ksBytter.get(f)===jobb)ksBytter.delete(f)}
}
async function ksSkriv(f,t,fortsett,fra){
  const tmp=f+'.tmp';
  let byttet=false;
  try{
    if(fra===null)await desk.fs.writeFile(tmp,t,'utf8');else await desk.fs.copyFile(fra,tmp);
    if(await desk.fs.readFile(tmp,'utf8')!==t)throw Error('EIO: copy');
    for(let i=0;fortsett();i++)try{
      await desk.fs.rename(tmp,f);byttet=true;return true
    }catch(e){
      const kode=e.code||/\b(?:EBUSY|EPERM|EACCES)\b/.exec(e.message)?.[0];
      if(!i)console.warn('Backup rename:',kode||'unknown');
      if(i>=8||!['EBUSY','EPERM','EACCES'].includes(kode))throw e;
      await new Promise(r=>setTimeout(r,250))
    }
    return false
  }finally{
    if(!byttet&&desk.fs.writeFile)await desk.fs.writeFile('kopirest:',tmp.split(/[\\/]/).pop()).catch(()=>{})
  }
}
async function ksNeste(){
  if(ksLeser||!ksFri())return;
  const st=store,dag=key(Date.now()),steder=kopiSted().join('\n'),kan=()=>st===store&&steder===kopiSted().join('\n')&&dag===key(Date.now())&&ksFri();
  if(ksRunde?.st!==st||ksRunde.dag!==dag){
    if(store.kopisjekk?.dag>dag||store.kopisjekk?.dag===dag&&store.kopisjekk.svar!=='feil')return;
    ksRunde={st,dag,kø:[...kopiSted().map(d=>'ute:'+d),...KOPIER.map(f=>f.slice(1))],start:true};
  }
  const r=ksRunde;
  r.igjen||=new Map;
  for(const [n,t] of r.igjen)if(Date.now()>=t){r.igjen.delete(n);r.kø.push(n)}
  if(!r.kø.length)return;
  ksLeser=true;
  try{
    if(r.start){
      let L;try{L=JSON.parse(await desk.fs.readFile('kopiutgaver:','utf8'))}catch{return}
      if(!kan()||!Array.isArray(L))return;
      r.kø.push(...L.filter(n=>/^data-for-(?:skall-)?\d+(?:\.\d+){0,2}\.json$/.test(n)));
      r.start=false;
      // Merk før skyen kontaktes, også om PC-en blir slått av midt i runden.
      st.kopisjekk={dag,svar:'ukjent'};dirty=true;
      if(!await save()){r.start=true;return}if(!kan())return
    }
    const n=r.kø.shift(),ute=n.startsWith('ute:'),sted=ute?n.slice(4):'';if(ute&&!kopiSted().includes(sted))return;
    // Rydd etter avbrudd også når selve kopien er frisk.
    if(!ute&&KOPIER.includes('/'+n)&&desk.fs.writeFile){
      await ksIKø(DIR+'/'+n,()=>desk.fs.writeFile('kopirest:',n+'.tmp')).catch(()=>{});
      if(!kan())return
    }
    let x;
    let avbrutt=false;
    const stopp=setInterval(()=>{if(!avbrutt&&!kan()){avbrutt=true;desk.fs.readFile('kopidom:stopp').catch(()=>{})}},250);
    try{x=JSON.parse(await desk.fs.readFile('kopidom:'+n,'utf8'))}catch{return}finally{clearInterval(stopp)}
    if(avbrutt||!kan()||!ksSvar.includes(x?.svar))return;
    let svar=x.svar;
    if(svar==='skadet'){
      // Ikke rør historiske filer. En ny timekopi eller dagskopi får dagens tall.
      try{
        if(ute){await diskKopi(true,kan,[sted]);if(!kan())return;svar=dkS(sted).feil?'feil':'laget'}
        else{
          const f=DIR+(x.dag===dag&&n!=='data-kopi-vern.json'&&!n.startsWith('data-for-')?'/'+n:KOPIER[0]);
          if(f===DIR+'/'+n){
            const t=await desk.fs.readFile(FILE,'utf8');
            if(!kan()||!await ksBytt(f,t,kan))return;kopiFeil=''
          }else if(!r.ny){await kopier(st,false,undefined,kan);r.ny=!kopiFeil}
          svar=kopiFeil?'feil':'laget'
        }
      }catch(e){if(!kan())return;if(ute)dkS(sted).feil=grunn(e);else kopiFeil=grunn(e);svar='feil'}
    }
    if(!kan())return;
    // De andre stedene har sin egen ventetid i windows.js, så en disk som er koblet fra, ikke prøves hele tiden.
    if(svar==='feil'&&!ute)r.igjen.set(n,Date.now()+120000);
    if(!r.igjen.size&&st.kopisjekk.svar==='feil'&&svar==='laget'){st.kopisjekk.svar=svar;dirty=true}
    if(svar==='grunnlag')kopiFeil='The current file couldn’t be checked.';
    if(svar==='mer'&&x.mangler){
      const t='An older copy has more recorded days. It has been kept.';
      if(ute)dkS(sted).feil=t;else kopiFeil=t
    }
    if(svar!=='ukjent'&&(st.kopisjekk.svar==='ukjent'||ksSvar.indexOf(svar)>ksSvar.indexOf(st.kopisjekk.svar))){st.kopisjekk.svar=svar;dirty=true}
  }finally{ksLeser=false}
}
setInterval(()=>ksNeste().catch(e=>console.warn(e)),60000);
