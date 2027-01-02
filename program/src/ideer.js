// Idéene til ett prosjekt, i mappen .maya i prosjektet. Ligger i utgaven og lastes av core.js.
// Hver fil har én som skriver: ideas/ og images/ den som lager idéen, status/ den som bygger, og answers/ bare MAYA, når Mathias trykker.
// Alt i filene er skrevet av andre: det leses som tekst, renses og kortes ned. Siden får aldri se en sti, og kan aldri velge en.
// Er .maya eller en mappe i den en snarvei til et annet sted, røres ingenting.
module.exports=d=>{
  const{fs,path}=d,P=fs.promises,MAPPER=['ideas','images','answers','status'],ID=/^(?!(?:con|prn|aux|nul|com\d|lpt\d)$)[a-z\d][a-z\d_-]{0,63}$/i,FRA=/^(?:[cx][0-9a-f]{12}|[0-9a-f]{16})$/;
  const SVAR=['yes','no','change','a','b','both','later'],STEG=['planned','building','testing','done'],STR=['small','medium','large'],MAKS=500,FILMAKS=65536,BILDEMAKS=8e6;
  const ren=(x,n)=>typeof x==='string'?x.replace(/\r\n?/g,'\n').replace(/[\x00-\x08\x0b-\x1f\x7f\u200b-\u200f\u202a-\u202e\u2060-\u2069\ufeff]/g,'').trim().slice(0,n).toWellFormed():'',linje=(x,n)=>ren(x,n).replace(/\s+/g,' '),av=(x,L)=>{const v=String(x??'').trim().toLowerCase();return L.includes(v)?v:''};
  const lstat=f=>P.lstat(f).catch(e=>{if(e.code==='ENOENT'||e.code==='ENOTDIR')return null;throw e});
  const rot=async fra=>{if(!FRA.test(fra))throw Error('EINVAL: project');const m=await d.mappeTil(fra);return m&&d.erMappe(m)?m:''};
  // Ekte mapper, aldri snarveier. null når den ikke finnes ennå.
  const under=async(m,n='')=>{const r=path.join(m,'.maya');for(const f of n?[r,path.join(r,n)]:[r]){const s=await lstat(f);if(!s)return null;if(s.isSymbolicLink()||!s.isDirectory())throw Error('EPERM: link')}return path.join(r,n)};
  // Snarveier følges ikke. Filen kan være halvskrevet når vi leser, så den leses på nytt neste gang.
  const lesFil=async(f,maks)=>{const s=await lstat(f);if(!s?.isFile()||s.size>maks)return null;return{b:await P.readFile(f),t:s.mtimeMs}};
  const lesObj=async f=>{const x=await lesFil(f,FILMAKS);if(!x)return null;try{const o=JSON.parse(x.b.toString('utf8').replace(/^\ufeff/,''));return o&&typeof o==='object'&&!Array.isArray(o)?{o,t:x.t}:null}catch{return null}};
  const filer=async(m,n,re)=>{const u=await under(m,n);if(!u)return[u,[]];return[u,(await P.readdir(u)).filter(f=>re.test(f)).slice(0,MAKS*4)]};
  const JS=/^(.+)\.json$/i,BI=/^(.+)-([ab])\.(webp|png|jpe?g)$/i,mange=async(L,f)=>{const ut=[];for(let i=0;i<L.length;i+=40)ut.push(...await Promise.all(L.slice(i,i+40).map(f)));return ut};
  const alle=async(m,n)=>{const[u,F]=await filer(m,n,JS);return new Map((await mange(F.map(f=>JS.exec(f)[1]).filter(i=>ID.test(i)).slice(0,MAKS),async i=>[i,await lesObj(path.join(u,i+'.json'))])).filter(x=>x[1]))};
  const svaret=x=>{const v=av(x?.o.answer,SVAR);return v?{v,k:ren(x.o.comment,4000),t:Date.parse(x.o.at)||x.t,n:x.o.version>0?+x.o.version:1}:null};
  // Et svar «Change» gjelder bare den versjonen det ble gitt på. Kommer idéen i ny versjon, venter den på svar igjen, og den gamle kommentaren følger med.
  const les=async(m,bare)=>{const[I,S]=[await alle(m,'ideas'),await alle(m,'answers')],T=bare?new Map:await alle(m,'status'),B=new Map;if(!bare)for(const f of(await filer(m,'images',BI))[1]){const[,i,b]=BI.exec(f);if(ID.test(i))B.set(i,[...new Set([...(B.get(i)||[]),b.toLowerCase()])].sort())}
    const ut=[];let feil=0;for(const[id,{o,t}]of I){const n=linje(o.title,120);if(!n){feil++;continue}const nr=Number.isInteger(o.version)&&o.version>0?o.version:1,s=svaret(S.get(id)),nytt=s?.v==='change'&&nr>s.n,c=o.choices&&typeof o.choices==='object'?o.choices:{},A=linje(c.A??c.a,160),Bv=linje(c.B??c.b,160),st=T.get(id),steg=av(st?.o.status,STEG);
      ut.push({id,n,b:ren(o.text,4000),a:linje(o.area,40),str:av(o.size,STR),anb:ren(o.recommendation,600),v:A&&Bv?[A,Bv]:null,B:B.get(id)||[],nr,t:Date.parse(o.created)||t,s:nytt?null:s,gml:nytt?s.k:'',st:steg?{v:steg,k:linje(st.o.note,200)}:null})}
    return{L:ut.sort((a,b)=>a.t-b.t||(a.id<b.id?-1:1)),feil}};
  const liste=async fra=>{if(d.spiller())throw Error('EBUSY');const m=await rot(fra);if(!m)return'{"st":"flyttet"}';try{return JSON.stringify({st:'ok',...await les(m)})}catch(e){if(/^EPERM: link/.test(e.message))return'{"st":"lenke"}';throw e}};
  // Hvor mange som venter på svar i hvert prosjekt. Et prosjekt som ikke kan leses, er 0.
  const antall=async t=>{if(d.spiller())throw Error('EBUSY');const ut={};for(const f of t.split(',').filter(x=>FRA.test(x)).slice(0,30))try{const m=await rot(f);ut[f]=m?(await les(m,true)).L.filter(x=>!x.s).length:0}catch{ut[f]=0}return JSON.stringify(ut)};
  // Hvilke prosjekter har mappen sin ennå? t er øktene, nyeste først: «a,b;c» er to prosjekter. Svaret per prosjekt er den første økten med en mappe som finnes, '' når ingen gjør det, og null når vi ikke fikk sett etter.
  // Bare ENOENT og ENOTDIR betyr at mappen er borte. Ingenting slettes eller endres, så en disk som kobles til igjen, gir prosjektet tilbake.
  const mapper=async t=>{if(d.spiller())throw Error('EBUSY');const G=t.split(';').slice(0,400).map(g=>g.split(',').filter(x=>FRA.test(x)).slice(0,400)),sett=new Map;
    const fins=m=>{if(!sett.has(m))sett.set(m,P.stat(m).then(s=>s.isDirectory()&&d.erMappe(m),e=>e.code==='ENOENT'||e.code==='ENOTDIR'?false:null));return sett.get(m)};
    const forste=async(I,M)=>{let r='';for(const i of I){const m=M[i];if(!m)continue;const f=await fins(m);if(f)return i;if(f===null)r=null}return r};
    let L=null;const H=d.husket(),ut=await mange(G,I=>forste(I,H)),R=G.map((I,n)=>ut[n]===''?I.slice(0,3):[]);
    // Loggene leses bare for prosjekter som ellers ville blitt borte. En ny økt der mappen ligger nå, kan mangle i det som er husket.
    if(R.some(I=>I.length)){try{L=await d.fraLogg([...new Set(R.flat())])}catch{}for(let n=0;n<G.length;n++)if(R[n].length)ut[n]=L?await forste(R[n],L):null}
    // Er mappen bare flyttet, letes den opp i bakgrunnen, og er med neste gang siden spør.
    d.borte?.(G.flatMap((I,n)=>ut[n]===''?I.map(i=>H[i]||L?.[i]):[]));
    return JSON.stringify(ut)};
  // To mapper med samme navn er ett prosjekt på siden. Svaret per prosjekt er mappen som brukes (den første som finnes, som i mapper), eller '' når det bare er én. Den vises i hintet på PC-en og lagres aldri.
  const doble=async t=>{if(d.spiller())throw Error('EBUSY');const H=d.husket(),sett=new Map,lik=m=>{const r=path.resolve(m);return path.sep==='\\'?r.toLowerCase():r},fins=m=>{const k=lik(m);if(!sett.has(k))sett.set(k,P.stat(m).then(s=>s.isDirectory()&&!!d.erMappe(m),()=>false));return sett.get(k)};
    return JSON.stringify(await mange(t.split(';').slice(0,400),async g=>{const M=new Map;for(const i of g.split(',').filter(x=>FRA.test(x)).slice(0,400)){const m=H[i];if(m&&!M.has(lik(m))&&await fins(m))M.set(lik(m),m)}return M.size>1?[...M.values()][0]:''}))};
  // Typen leses av de første tegnene i filen, aldri av navnet.
  const typen=b=>b.length>12&&b.toString('latin1',0,4)==='RIFF'&&b.toString('latin1',8,12)==='WEBP'?'webp':b.length>8&&b.readUInt32BE(0)===0x89504e47?'png':b.length>3&&b[0]===255&&b[1]===216&&b[2]===255?'jpeg':'';
  const bilde=async t=>{const[fra,id,b,X]=t.split('|');if(X!==undefined||!ID.test(id||'')||!/^[ab]$/.test(b||''))throw Error('EINVAL: image');const m=await rot(fra),u=m&&await under(m,'images');if(!u)return'';for(const e of['webp','png','jpg','jpeg']){const x=await lesFil(path.join(u,`${id}-${b}.${e}`),BILDEMAKS),k=x&&typen(x.b);if(k)return`data:image/${k};base64,${x.b.toString('base64')}`}return''};
  /* Ligger prosjektet i git, skal .maya aldri bli med derfra. Det skrives i .git/info/exclude, som bare gjelder på denne PC-en. Går det ikke, lages ikke mappen. */
  const gitMappe=async m=>{for(let x=path.resolve(m),n=0;n<40;n++){const g=path.join(x,'.git'),s=await P.stat(g).catch(()=>null);if(s?.isDirectory())return g;if(s?.isFile()){const l=/^gitdir:\s*(.+)$/m.exec(await P.readFile(g,'utf8'));if(!l)throw Error('GIT');const w=path.resolve(x,l[1].trim()),c=await P.readFile(path.join(w,'commondir'),'utf8').catch(()=>'');return c?path.resolve(w,c.trim()):w}const o=path.dirname(x);if(o===x)return'';x=o}return''};
  const utenfor=async m=>{const g=await gitMappe(m);if(!g)return;const f=path.join(g,'info','exclude'),t=await P.readFile(f,'utf8').catch(e=>{if(e.code==='ENOENT')return'';throw e});if(/^\.maya\/?[ \t]*\r?$/m.test(t))return;await P.mkdir(path.dirname(f),{recursive:true});await P.appendFile(f,(t&&!t.endsWith('\n')?'\n':'')+'.maya/\n')};
  // Lager mappene. Kalles rett før en økt som skal lage idéer, starter, og før et svar lagres.
  const lag=async m=>{await utenfor(m);await under(m);await P.mkdir(path.join(m,'.maya'),{recursive:true});for(const n of MAPPER){await under(m,n);await P.mkdir(path.join(m,'.maya',n),{recursive:true})}};
  const klar=async fra=>{if(d.spiller())return'spill';const m=await rot(fra);if(!m)return'flyttet';try{await lag(m)}catch(e){return/^EPERM: link/.test(e.message)?'lenke':'feil'}return'ok'};
  // Bare et trykk av Mathias kommer hit. Uten svar tas svaret bort igjen, så idéen venter på nytt.
  let ko=Promise.resolve();const settSvar=t=>ko=ko.catch(()=>{}).then(async()=>{const o=JSON.parse(t);if(!ID.test(o.id||'')||o.v!==''&&!SVAR.includes(o.v))throw Error('EINVAL: answer');const m=await rot(o.fra);if(!m)return'flyttet';try{const u=await under(m,'ideas');if(!u||!await lesFil(path.join(u,o.id+'.json'),FILMAKS))return'borte';await lag(m);const f=path.join(m,'.maya','answers',o.id+'.json'),s=await lstat(f);if(s&&!s.isFile())return'lenke';if(!o.v){await P.rm(f,{force:true});return'ok'}
      const ny=f+'.maya-ny';await P.rm(ny,{force:true});await P.writeFile(ny,JSON.stringify({id:o.id,answer:o.v,comment:ren(o.k,4000),version:Number.isInteger(o.nr)&&o.nr>0?o.nr:1,at:new Date().toISOString()},null,1),{flag:'wx',flush:true});await P.rename(ny,f);return'ok'}catch(e){return/^EPERM: link/.test(e.message)?'lenke':'feil'}});
  // Hvilke av øktene ligger i et prosjekt der mappen er flyttet? Bare id-er ut, aldri mapper.
  const flyttede=async t=>JSON.stringify(d.flyttet?.(t.split(',').filter(x=>FRA.test(x)).slice(0,400))||[]);
  return{LES:{'aidoble:':doble,'aiflyttede:':flyttede,'ideer:':liste,'ideeantall:':antall,'ideebilde:':bilde,'idemapper:':mapper},SKRIV:{'ideeklar:':klar,'ideesvar:':settSvar}};
};
