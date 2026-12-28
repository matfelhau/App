// New project, og reglene som gjelder overalt. Ligger i utgaven og lastes av core.js.
// MAYA åpner bare Claude, Claude Code eller Codex med teksten klar. Den sender aldri noe selv.
// Filene til Claude Code og Codex endres bare når Mathias har sett hele teksten og trykket. Det MAYA ikke har skrevet, røres aldri.
module.exports=d=>{
  const{fs,path,spawn,crypto,DIR,HOME,win32,navn,skriv:klipp,velg}=d,P=fs.promises,START='<!-- MAYA: start -->',SLUTT='<!-- MAYA: end -->',SKREV=path.join(DIR,'airegler.json');
  const STED={claude:{p:'claude',g:12000,u:(t)=>'claude://claude.ai/new?q='+t},kode:{p:'claude-cli',g:4800,u:(t,m)=>`claude-cli://open?cwd=${m}&q=${t}`},codex:{p:'codex',g:12000,u:(t,m)=>`codex://threads/new?path=${m}&prompt=${t}`}};
  const har=k=>{try{return!!navn(STED[k].p+'://')}catch{return false}};
  // Hvor teksten kan åpnes. Claude Code kan også startes i et vindu, uten lenken.
  const mulig=()=>JSON.stringify({claude:har('claude'),kode:har('kode')||!!d.finnProgram('claude'),codex:har('codex'),kodex:!!d.finnProgram('codex'),koden:!!d.finnProgram('claude')});
  // Mappen velges i vinduet til Windows, og huskes her. Siden kan aldri finne på en mappe selv.
  const M=new Map;const mappe=async()=>{const f=await velg();if(!f)return'';const id=crypto.randomBytes(8).toString('hex');M.clear();M.set(id,f);let n=0;try{await P.mkdir(f,{recursive:true});n=(await P.readdir(f)).filter(x=>!/^(desktop\.ini|thumbs\.db|\.ds_store)$/i.test(x)).length}catch{return''}return JSON.stringify({id,sti:f,n})};
  // Lenken er teksten gjort om med encodeURIComponent, gitt til Windows utenfor kommandoen. Bare de tre adressene over kan åpnes.
  const apneLenke=u=>new Promise((ja,nei)=>{if(!win32){global.__lenke=u;return ja('ok')}const p=spawn('powershell.exe',['-NoProfile','-NonInteractive','-EncodedCommand',Buffer.from('$ErrorActionPreference="Stop";try{Start-Process $env:MAYA_LENKE}catch{exit 3}','utf16le').toString('base64')],{windowsHide:true,stdio:'ignore',env:{...process.env,MAYA_LENKE:u}});p.on('error',nei);p.on('close',k=>ja(k?'feil':'ok'))});
  const enc=s=>encodeURIComponent(s.toWellFormed());
  let gang=0;const start=async t=>{const o=JSON.parse(t),s=Object.hasOwn(STED,o.sted)&&STED[o.sted],tekst=typeof o.tekst==='string'?o.tekst.replace(/\r\n?/g,'\n').replace(/[\x00-\x08\x0b-\x1f\x7f]/g,'').trim():'';if(!s||!tekst||tekst.length>1e5)throw Error('EINVAL: project');if(Date.now()-gang<2500)return'vent';const m=o.sted==='claude'?'':M.get(o.mappe);if(o.sted!=='claude'&&!d.erMappe(m||''))return'mappe';gang=Date.now();
    // Teksten legges også på utklippstavlen, så den aldri er borte om appen åpner seg tom.
    klipp(tekst);if(!har(o.sted)){if(o.sted!=='kode'||!d.finnProgram('claude'))return'uten';await d.vindu(m);return'lim'}
    const lang=tekst.length>s.g||enc(tekst).length>28000,r=await apneLenke(s.u(lang?'':enc(tekst),enc(m)));return r!=='ok'?'feil':lang?'lang':'ok'};
  const kopi=t=>{if(!t||t.length>1e5)throw Error('EINVAL: text');klipp(t);return'ok'};
  /* ---------- Reglene som gjelder overalt ---------- */
  const hash=s=>crypto.createHash('sha256').update(s).digest('hex').slice(0,24),les=async f=>{try{return await P.readFile(f,'utf8')}catch(e){if(e.code==='ENOENT')return null;throw e}},rot={c:()=>process.env.CLAUDE_CONFIG_DIR||path.join(HOME,'.claude'),x:()=>process.env.CODEX_HOME||path.join(HOME,'.codex')},FIL={c:()=>path.join(rot.c(),'rules','maya.md'),x:()=>path.join(rot.x(),'AGENTS.md')};
  const skrevet=()=>{try{const o=JSON.parse(fs.readFileSync(SKREV,'utf8'));return o&&typeof o==='object'&&!Array.isArray(o)?o:{}}catch{return{}}};
  // Filen til Claude Code er vår alene. Hos Codex eier vi bare det som står mellom merkene.
  const del=(k,t)=>{if(t===null)return{naa:null,for:'',etter:''};if(k==='c')return{naa:t.replace(/\r\n/g,'\n').trim(),for:'',etter:''};const a=t.split(START),b=t.split(SLUTT);if(a.length===1&&b.length===1)return{naa:null,for:t,etter:''};if(a.length!==2||b.length!==2||t.indexOf(SLUTT)<t.indexOf(START))return null;return{for:a[0],naa:a[1].split(SLUTT)[0].replace(/\r\n/g,'\n').trim(),etter:b[1]}};
  const stand=async k=>{const fil=FIL[k]();try{if(k==='x'&&(await les(path.join(rot.x(),'AGENTS.override.md')))?.trim())return{st:'overstyrt',fil};const t=await les(fil),D=del(k,t);if(!D)return{st:'merker',fil};return{st:D.naa===null?'av':skrevet()[k]===hash(D.naa)?'paa':'endret',fil,naa:D.naa||'',h:hash(t??'')}}catch{return{st:'feil',fil}}};
  const regler=async()=>JSON.stringify({c:{...await stand('c'),har:fs.existsSync(rot.c())},x:{...await stand('x'),har:fs.existsSync(rot.x())}});
  const trygt=async(f,t)=>{const n=f+'.maya-ny';await P.writeFile(n,t);await P.rename(n,f)};
  const settRegler=async t=>{const o=JSON.parse(t),k=o.sted,tekst=typeof o.tekst==='string'?o.tekst.replace(/\r\n?/g,'\n').trim():null;if(!['c','x'].includes(k)||tekst===null||tekst.length>1e5||tekst.includes(START)||tekst.includes(SLUTT))throw Error('EINVAL: rules');const s=await stand(k);if(!s.h)return s.st;if(s.h!==o.h)return'byttet';let f=s.fil;const gml=await les(f),D=del(k,gml);if(tekst===''&&D.naa===null)return'ok';
    let ny;if(k==='c')ny=tekst?tekst+'\n':'';else if(tekst){const b=`${START}\n${tekst}\n${SLUTT}`;ny=D.naa===null?(D.for&&D.for+'\n\n')+b+'\n':D.for+b+D.etter}else ny=D.for.replace(/\n\n$/,'')+D.etter.replace(/^\r?\n/,'');
    if(k==='x'&&tekst&&Buffer.byteLength(ny)>32768)return'stor';await P.mkdir(path.dirname(f),{recursive:true});try{f=await P.realpath(f)}catch{}if(gml!==null){await P.writeFile(f+'.before-maya',gml);if(await les(f)!==gml)return'byttet'}
    if(!ny)await P.rm(f,{force:true});else await trygt(f,ny);const S=skrevet();if(tekst)S[k]=hash(tekst);else delete S[k];await trygt(SKREV,JSON.stringify(S));return'ok'};
  return{mappe:id=>M.get(id)||'',LES:{'prosjektmulig:':mulig,'prosjektmappe:':mappe,'regler:':regler},SKRIV:{'prosjekt:':start,'kopier:':kopi,'regler:':settRegler}};
};
