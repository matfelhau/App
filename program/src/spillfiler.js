// Ikonet og bildet butikkene har lagt på PC-en for et spill, når MAYA ikke kjenner programfilen. Ligger i utgaven og lastes av core.js.
// Bare lesing, og bare i mappen butikken har oppgitt for spillet, og i katalogen til Epic.
module.exports=d=>{
  const{fs,path,likn,nativeImage,nett,ikonFra,ekte=p=>p,VAREB,EPIC}=d,P=path.win32,sha=t=>require('crypto').createHash('sha1').update(t).digest('hex').slice(0,24);
  // Programmer som følger med spill, men ikke er spillet.
  const NEI=/unins|crash|setup|install|redist|report|updat|dump|cheat|battleye|beservice|helper|prereq|vc_?red|dotnet|dxweb|webview|cefprocess|subprocess|benchmark|server|editor|config|diagnos|repair/i,NEIMAPPE=/^(_?commonredist|_?redist.*|redistributables?|directx.*|prerequisites|easyanticheat.*|battleye|__installer|engine|mono.*|.*_data|content|paks|movies|sound|audio|localization|locales|plugins|mods|saves?)$/i;
  // Spill fra Xbox har ikonene som egne bilder. Navnet på dem står i MicrosoftGame.config, og filen kan ha størrelsen lagt til i navnet.
  const xbox=async m=>{
    let t;try{t=await fs.promises.readFile(ekte(P.join(m,'MicrosoftGame.config')),'utf8')}catch{return null}
    const s=/<ShellVisuals\b(?:"[^"]*"|'[^']*'|[^>"'])*>/i.exec(t.replace(/<!--[\s\S]*?-->/g,''))?.[0]||'';
    for(const a of['Square480x480Logo','Square150x150Logo','StoreLogo','Square44x44Logo']){const n=new RegExp('\\b'+a+'\\s*=\\s*(["\'])(.{1,200}?)\\1','i').exec(s)?.[2].replace(/&amp;/g,'&').replace(/\//g,'\\');if(!n||!/\.png$/i.test(n)||/^\\|[<>:"|?*%]|(^|\\)\.\.(\\|$)/.test(n))continue;
      for(const f of[n,...[200,400,150,125,100].map(k=>n.replace(/\.png$/i,`.scale-${k}.png`))])try{const p=ekte(P.join(m,f));if((await fs.promises.stat(p)).size>3e6)continue;const i=nativeImage.createFromBuffer(await fs.promises.readFile(p));if(i.isEmpty())continue;return(i.getSize().width>256?i.resize({width:256,quality:'best'}):i).toDataURL()}catch{}}
    return''};
  // Ellers er det programfilen i mappen som ligner mest på navnet til spillet. Høyst tre mapper ned og 300 mapper i alt.
  const beste=async(n,m)=>{
    const l=likn(n),F=[];let R=[m],sett=0;for(let dyp=0;dyp<4&&R.length;dyp++){const N=[];for(const x of R){if(++sett>300)break;const L=await fs.promises.readdir(ekte(x),{withFileTypes:true}).catch(()=>[]);
      for(const e of L)if(e.isDirectory()){if(!NEIMAPPE.test(e.name))N.push(P.join(x,e.name))}else if(/\.exe$/i.test(e.name)&&!NEI.test(e.name)&&F.length<400)F.push([P.join(x,e.name),dyp])}R=N}
    const poeng=([p,dyp])=>{const f=likn(P.basename(p).slice(0,-4)).replace(/(win64|win32|x64|x86)?(shipping)?$/,'')||'?',lik=f===l?6:f.length>2&&(f.startsWith(l)||l.startsWith(f))?4:f.length>3&&(f.includes(l)||l.includes(f))?2:0;return lik+(/launcher/i.test(p)?-1:0)+(/-shipping\.exe$/i.test(p)?1:0)-dyp*.4};
    return F.map(x=>[poeng(x),x[0]]).sort((a,b)=>b[0]-a[0]||a[1].length-b[1].length).slice(0,5).map(x=>x[1])};
  const mappeikon=async t=>{const i=String(t).indexOf('|'),n=t.slice(0,i),m=P.normalize(t.slice(i+1)).replace(/\\+$/,'');if(i<1||n.length>120||!/^[a-z]:\\[^"<>|?*:]+$/i.test(m)||m.length>240||/^[a-z]:\\(windows|users|programdata|program files( \(x86\))?)$/i.test(m)||/^[a-z]:\\windows\\/i.test(m))return'';
    const x=await xbox(m);if(x)return x;for(const p of await beste(n,m)){const u=await Promise.resolve(ikonFra(p)).catch(()=>'');if(u)return u}return''};
  // Epic har bildene til spillene du eier i katalogen sin, som er JSON i base64. Den kan være stor, så bare adressene til bildene huskes.
  let kat=null;const katalog=async()=>{let s;try{s=await fs.promises.stat(EPIC)}catch{return new Map}if(kat?.t===s.mtimeMs)return kat.M;const M=new Map;if(s.size<8e7)try{
      const L=JSON.parse(Buffer.from(await fs.promises.readFile(EPIC,'latin1'),'base64').toString('utf8'));for(const x of Array.isArray(L)?L:[]){if(!/^[\w.-]{1,80}$/.test(x?.id)||!Array.isArray(x.keyImages))continue;const b={};for(const k of x.keyImages)if(['DieselGameBox','DieselGameBoxTall'].includes(k?.type)&&typeof k.url==='string')b[k.type]??=k.url;if(b.DieselGameBox||b.DieselGameBoxTall)M.set(x.id,b)}}catch{return kat?.M||M}kat={t:s.mtimeMs,M};return M};
  const HOST=/^cdn\d?\.(epicgames|unrealengine)\.com$/;
  // Bildet hentes én gang fra Epic og blir liggende. Uten nett kastes en feil, så siden prøver igjen senere.
  const epicbilde=async t=>{const[,id,slag='']=/^[\w.-]+:([\w.-]{1,80}):[\w.-]+(?:\/(staa))?$/.exec(t)||[];if(!id)throw Error('EINVAL: game');const f=path.join(VAREB,`epic-${sha(id)}${slag&&'-'+slag}.jpg`),ut=b=>nativeImage.createFromBuffer(b).isEmpty()?'':'data:image/jpeg;base64,'+b.toString('base64');try{const u=ut(await fs.promises.readFile(f));if(u){d.brukt?.(f);return u}}catch{}
    const b=(await katalog()).get(id),a=b&&(slag?b.DieselGameBoxTall:b.DieselGameBox);let u;try{u=new URL(a)}catch{return''}if(u.protocol!=='https:'||u.username||u.port||!HOST.test(u.host))return'';
    let r;try{r=Buffer.from(await(await nett(u.host,u.pathname+(u.host==='cdn1.epicgames.com'?slag?'?h=900&resize=1&w=600':'?h=720&resize=1&w=1280':''))).arrayBuffer())}catch(e){if(e.message==='NETT: 404')return'';throw e}
    const i=r.length<2e7&&nativeImage.createFromBuffer(r);if(!i||i.isEmpty())return'';const w=slag?600:1280,j=(i.getSize().width>w?i.resize({width:w,quality:'good'}):i).toJPEG(86);await fs.promises.mkdir(VAREB,{recursive:true});await fs.promises.writeFile(f+'.tmp',j).then(()=>fs.promises.rename(f+'.tmp',f)).catch(()=>{});return ut(j)};
  return{mappeikon,epicbilde,beste};
};
