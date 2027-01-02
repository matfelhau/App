// Si det én gang til alle AI-ene i et prosjekt (valgt av Mathias 2.1.2027, natt-300: ai-felles). Det du vil at alle skal vite, står i CLAUDE.md og AGENTS.md i prosjektet.
// Bare det mellom merkene er vårt, og resten av filene røres aldri. Siden sender bare id-en til chatten, teksten og hva den viste (h). Er noe endret imens, skrives ingenting.
// Skjer bare når du har sett teksten og trykket. Sjefen og chattene har ingen vei hit.
module.exports=d=>{
  const{fs,path,crypto,DIR,HOME}=d,P=fs.promises,START='<!-- MAYA: start -->',SLUTT='<!-- MAYA: end -->',FILER=['CLAUDE.md','AGENTS.md'],ID=/^[cx][0-9a-f]{12}$/,MAKSL=40,MAKST=300;
  const vedLaas=async f=>{for(let i=0;;i++)try{return await f()}catch(e){if(i>=3||!['EBUSY','EPERM','EACCES'].includes(e.code))throw e;await new Promise(r=>setTimeout(r,25))}};
  const les=async f=>{let b;try{b=await vedLaas(()=>P.readFile(f))}catch(e){if(e.code==='ENOENT')return null;throw e}const t=b.toString('utf8');if(!Buffer.from(t).equals(b))throw Error('koding');return t};
  // Teksten er én linje. «@fil» ville hentet inn filen hos Claude Code, og merkene er våre.
  const ren=t=>String(t).replace(/<!--|-->/g,' ').replace(/[\p{Cc}\p{Cf}\s]+/gu,' ').replace(/(^|[\s("'])@(?=\S)/g,'$1').trim();
  const del=t=>{if(t===null)return{L:[],for:'',etter:'',har:false};const a=t.split(START),b=t.split(SLUTT);if(a.length===1&&b.length===1)return{L:[],for:t,etter:'',har:false};if(a.length!==2||b.length!==2||t.indexOf(SLUTT)<t.indexOf(START))throw Error('merker');return{L:a[1].split(SLUTT)[0].split(/\r?\n/).map(l=>l.trim().replace(/^- /,'')).filter(Boolean),for:a[0],etter:b[1],har:true}};
  // Jobber chatten i en egen arbeidsmappe fra git, er det prosjektet den kom fra, som skal ha det.
  const rot=async m=>{for(let p=path.resolve(m);;p=path.dirname(p)){let s;try{s=await P.lstat(path.join(p,'.git'))}catch{}if(s?.isFile()){const g=/^gitdir:\s*(.+?)\s*$/m.exec(await P.readFile(path.join(p,'.git'),'utf8').catch(()=>''))?.[1],h=g&&path.resolve(p,g).split(/[\\/]\.git[\\/]worktrees[\\/]/);return h?.length===2&&d.erMappe(h[0])?h[0]:m}if(s||path.dirname(p)===p)return m}};
  const lik=(a,b)=>path.relative(a,b)==='';
  async function finn(id){
    if(!ID.test(id))throw Error('EINVAL: chat');const m0=await d.mappeTil(id);if(!m0||!path.isAbsolute(m0)||!d.erMappe(m0))throw Error('flyttet');const m=await rot(m0);if(lik(m,HOME)||path.dirname(path.resolve(m))===path.resolve(m))throw Error('rot');
    if((await les(path.join(m,'AGENTS.override.md')))?.trim())throw Error('overstyrt');const F=[],ekte=await P.realpath(m);
    for(const n of FILER){const f=path.join(m,n);let r=path.join(ekte,n),s=null;try{s=await P.lstat(f)}catch(e){if(e.code!=='ENOENT')throw e}
      // En lenke til en annen av dem i samme mappe er vanlig. Peker den ut av prosjektet, rører vi den ikke.
      if(s?.isSymbolicLink()){r=await P.realpath(f).catch(()=>{throw Error('lenke')});if(!lik(path.dirname(r),ekte))throw Error('lenke')}else if(s&&!s.isFile())throw Error('lenke');
      if(F.some(x=>lik(x.r,r)||s&&x.ino===s.ino&&s.ino))continue;const t=await les(r);F.push({n,r,ino:s&&!s.isSymbolicLink()?s.ino:0,t,...del(t)})}
    return{m,F,L:[...new Set(F.flatMap(x=>x.L))],h:crypto.createHash('sha256').update(JSON.stringify([m,F.map(x=>[x.n,x.t])])).digest('hex').slice(0,24)};
  }
  const feil=e=>['flyttet','rot','overstyrt','lenke','merker','koding'].includes(e.message)?e.message:(console.warn('felles:',e.code||'error'),'feil');
  const vis=async id=>{try{const o=await finn(id);return JSON.stringify({st:'ok',L:o.L,h:o.h,filer:FILER.map(n=>[n,o.F.find(x=>x.n===n)?.t===null?'ny':'finnes'])})}catch(e){if(/^EINVAL/.test(e.message))throw e;return JSON.stringify({st:feil(e)})}};
  const bygg=(x,L)=>{const nl=/\r\n/.test(x.t||'')?'\r\n':'\n';if(L.length){const b=[START,...L.map(l=>'- '+l),SLUTT].join(nl);return x.har?x.for+b+x.etter:(x.for&&x.for.replace(/(?:\r?\n)*$/,'')+nl+nl)+b+nl}if(!x.har)return x.t;const a=x.for.replace(/(?:\r?\n)+$/,''),b=x.etter.replace(/^(?:\r?\n)+/,'');return a.replace('\ufeff','').trim()||b.trim()?a+(a?nl:'')+(a&&b?nl:'')+b:null};
  const skriv=async(x,t,naa)=>{if(await les(x.r)!==naa)throw Error('byttet');if(t===naa)return;if(t===null)return vedLaas(()=>P.unlink(x.r));const n=x.r+'.maya-ny';try{await P.writeFile(n,t,{mode:naa===null?0o644:(await P.stat(x.r)).mode&0o777});if(await les(x.r)!==naa)throw Error('byttet');await vedLaas(()=>P.rename(n,x.r))}catch(e){await P.unlink(n).catch(()=>{});throw e}};
  const sett=async t=>{
    const o=JSON.parse(t),ny=typeof o.legg==='string',x=ny?o.legg:o.bort;if(typeof x!=='string'||!x||x.length>MAKST||ny&&ren(x)!==x)throw Error('EINVAL: text');if(d.spiller())return'spill';
    try{const s=await finn(o.id);if(s.h!==o.h)return'byttet';const L=ny?s.L.includes(x)?s.L:[...s.L,x]:s.L.filter(l=>l!==x);if(L.length>MAKSL)return'mange';const N=s.F.map(f=>bygg(f,L));
      // Codex leser høyst 32 kB.
      if(ny&&s.F.some((f,i)=>f.n==='AGENTS.md'&&Buffer.byteLength(N[i])>32768))return'stor';
      // Filene slik de var, ligger hos MAYA til neste gang.
      const K=path.join(DIR,'felles');await P.mkdir(K,{recursive:true});for(const f of s.F)if(f.t!==null)await P.writeFile(path.join(K,crypto.createHash('sha256').update(f.r).digest('hex').slice(0,16)+'-'+f.n),f.t,{mode:0o600});
      // Begge eller ingen: går den andre ikke, får den første teksten sin tilbake.
      const gjort=[];try{for(let i=0;i<s.F.length;i++){await skriv(s.F[i],N[i],s.F[i].t);gjort.push(i)}}catch(e){for(const i of gjort)await skriv(s.F[i],s.F[i].t,N[i]).catch(()=>{});throw e}return'ok';
    }catch(e){return e.message==='byttet'?'byttet':feil(e)}};
  let koe=Promise.resolve();const etter=f=>t=>{const p=koe.then(()=>f(t));koe=p.catch(()=>{});return p};
  return{LES:{'felles:':etter(vis)},SKRIV:{'felles:':etter(sett)},_:{ren}};
};
