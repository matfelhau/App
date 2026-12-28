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
// Behold vernekopien og ta med hele dager fra den andre. Aldri legg sammen to versjoner av samme dag.
// Svarer true når det trygt kan skrives over f.
async function ksVern(g,f,t,kan){
  const v=DIR+KOPIER.at(-1);
  let b;
  try{b=tolk(await desk.fs.readFile(v,'utf8'))}catch(e){if(!gone(e))throw e}
  if(b&&helFil(b)){
    let endret=false;
    for(const k in g.days)if(!Object.hasOwn(b.days,k)||ksSum(g.days[k])>ksSum(b.days[k])){
      b.days[k]=g.days[k];endret=true
    }
    if(!endret)return true;
    if(!helFil(b))throw Error('EIO: backup');
    return kan()&&ksBytt(v,JSON.stringify(b),kan,null)
  }
  return kan()&&ksBytt(v,t,kan,f)
}
function ksRens(s){
  const x=s.kopisjekk;
  if(!erObj(x)||Object.keys(x).length!==2||typeof x.dag!=='string'||!/^\d{4}-\d\d-\d\d$/.test(x.dag)||key(from(x.dag))!==x.dag||!ksSvar.includes(x.svar))delete s.kopisjekk
}
const ksFri=()=>own&&loaded&&!demo&&!playing()&&!lagreFeil&&!litenLest&&!$('dlg').open&&Date.now()-ksRo>=12e4;
async function ksBytt(f,t,fortsett=()=>true,fra=FILE){
  const tmp=f+'.tmp';
  if(fra===null)await desk.fs.writeFile(tmp,t,'utf8');else await desk.fs.copyFile(fra,tmp);
  if(await desk.fs.readFile(tmp,'utf8')!==t)throw Error('EIO: copy');
  if(!fortsett())return false;
  await desk.fs.rename(tmp,f);return true
}
async function ksNeste(){
  if(ksLeser||!ksFri())return;
  const st=store,dag=key(Date.now()),disk=st.diskkopi,kan=()=>st===store&&disk===store.diskkopi&&dag===key(Date.now())&&ksFri();
  if(ksRunde?.st!==st||ksRunde.dag!==dag){
    if(store.kopisjekk?.dag>=dag)return;
    ksRunde={st,dag,kø:[...(disk?['ute:'+disk]:[]),...KOPIER.map(f=>f.slice(1))],start:true};
  }
  const r=ksRunde;if(!r.kø.length)return;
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
    const n=r.kø.shift(),ute=n.startsWith('ute:');
    let x;
    let avbrutt=false;
    const stopp=setInterval(()=>{if(!avbrutt&&!kan()){avbrutt=true;desk.fs.readFile('kopidom:stopp').catch(()=>{})}},250);
    try{x=JSON.parse(await desk.fs.readFile('kopidom:'+n,'utf8'))}catch{return}finally{clearInterval(stopp)}
    if(avbrutt||!kan()||!ksSvar.includes(x?.svar))return;
    let svar=x.svar;
    if(svar==='skadet'){
      // Ikke rør historiske filer. En ny timekopi eller dagskopi får dagens tall.
      try{
        if(ute){await diskKopi(true,kan);if(!kan())return;svar=diskFeil?'feil':'laget'}
        else{
          const f=DIR+(x.dag===dag&&n!=='data-kopi-vern.json'&&!n.startsWith('data-for-')?'/'+n:KOPIER[0]);
          if(f===DIR+'/'+n){
            const t=await desk.fs.readFile(FILE,'utf8');
            if(!kan()||!await ksBytt(f,t,kan))return
          }else if(!r.ny){await kopier(st,false,undefined,kan);r.ny=!kopiFeil}
          svar=kopiFeil?'feil':'laget'
        }
      }catch(e){if(!kan())return;if(ute)diskFeil=grunn(e);else kopiFeil=grunn(e);svar='feil'}
    }
    if(!kan())return;
    if(svar==='grunnlag')kopiFeil='The current file couldn’t be checked.';
    if(svar==='mer'&&x.mangler){
      const t='An older copy has more recorded days. It has been kept.';
      if(ute)diskFeil=t;else kopiFeil=t
    }
    if(svar!=='ukjent'&&(st.kopisjekk.svar==='ukjent'||ksSvar.indexOf(svar)>ksSvar.indexOf(st.kopisjekk.svar))){st.kopisjekk.svar=svar;dirty=true}
  }finally{ksLeser=false}
}
setInterval(()=>ksNeste().catch(e=>console.warn(e)),60000);
