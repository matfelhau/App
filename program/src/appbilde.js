// Bilde og ikon fra App Store til et spill som ikke er på Steam eller Epic. Mange av dem er mobilspill med egen launcher på PC. Ligger i utgaven og lastes av core.js.
// Bare navnet på spillet sendes, og bare et likt navn på et spill godtas. Svaret hentes én gang og blir liggende på PC-en.
module.exports=d=>{
  const{fs,path,likn,nativeImage,nett,nettJson,VAREB}=d,sha=t=>require('crypto').createHash('sha1').update(t).digest('hex').slice(0,24),VERT=/^is\d-ssl\.mzstatic\.com$/;
  // «GODDESS OF VICTORY: NIKKE» og «Silver Palace - Detective RPG» er spillet, men «Silver Palace Guide» er ikke det. Det som står foran et kolon, kan være et annet spill i samme serie.
  const lik=(a,b)=>{const n=likn(b);return n.length>2&&(likn(a)===n||String(a).split(/\s*[|–—]\s*|\s+-\s+/).some(x=>likn(x)===n)||likn(String(a).split(':').at(-1))===n)};
  const finn=async n=>{const L=(await nettJson('itunes.apple.com','/search?'+new URLSearchParams({term:n,entity:'software',country:'US',limit:'15'})))?.results;if(!Array.isArray(L))throw Error('NETT: svar');
    const S=L.filter(x=>x?.primaryGenreName==='Games'&&lik(x.trackName||'',n));return S.find(x=>likn(x.trackName)===likn(n))||S[0]||null};
  const vei=(u,b,h,f)=>{try{const x=new URL(u);return x.protocol==='https:'&&VERT.test(x.host)&&!x.port&&!x.username?[x.host,x.pathname.replace(/\/\d+x\d+[a-z]*\.\w+$/,`/${b}x${h}bb.${f}`)]:null}catch{return null}};
  const M=new Map;
  const hent=async a=>{let r;try{r=Buffer.from(await(await nett(...a)).arrayBuffer())}catch(e){if(e.message==='NETT: 404')return null;throw e}const i=r.length<2e7&&nativeImage.createFromBuffer(r);return i&&!i.isEmpty()?i:null};
  // Slaget er «ikon», «staa» eller tomt. Målene i adressen er bare en ramme, så formen leses av bildet selv. Finnes ikke formen blant de fire første, brukes det første.
  // Store spill som bare selges hos Epic eller hos dem som lager dem, som League of Legends, har reklamebildet sitt i butikken til Epic. Adressene står i siden (BUTIKKB). «epic:offer/…» gir det brede bildet, og med «|staa19» klippes et stående ut av det, med midten så mange prosent inn.
  const butikk=async(vei,staa=0)=>{const f=path.join(VAREB,`epic-${sha(vei+'|'+staa)}.jpg`),ut=b=>nativeImage.createFromBuffer(b).isEmpty()?'':'data:image/jpeg;base64,'+b.toString('base64');try{const u=ut(await fs.promises.readFile(f));if(u){d.brukt?.(f);return u}}catch{}
    let i=await hent(['cdn1.epicgames.com','/'+vei]);if(!i)return'';if(staa){const{width:w,height:h}=i.getSize(),b=Math.round(h*2/3);if(b<w)i=i.crop({x:Math.round(Math.max(0,Math.min(w-b,w*staa/100-b/2))),y:0,width:b,height:h})}
    const w=i.getSize().width,m=staa?800:1600,j=(w>m?i.resize({width:m,quality:'best'}):i).toJPEG(86);await fs.promises.mkdir(VAREB,{recursive:true});await fs.promises.writeFile(f+'.tmp',j).then(()=>fs.promises.rename(f+'.tmp',f)).catch(()=>{});return ut(j)};
  const appbilde=async t=>{const m=/^epic:(offer\/[0-9a-f]{32}\/[\w-]{1,140})(?:\|staa(\d\d))?$/.exec(t);if(m)return butikk(m[1],+m[2]||0);const[,n0,slag='']=/^(.*?)(?:\|(ikon|staa))?$/s.exec(t),ikon=slag==='ikon',n=n0.trim().slice(0,100),k=likn(n);if(k.length<3)return'';
    const f=path.join(VAREB,`app-${sha(k)}${ikon?'-ikon.png':slag?'-staa.jpg':'.jpg'}`),ut=b=>nativeImage.createFromBuffer(b).isEmpty()?'':`data:image/${ikon?'png':'jpeg'};base64,`+b.toString('base64');try{const u=ut(await fs.promises.readFile(f));if(u){d.brukt?.(f);return u}}catch{}
    // Flere former av samme bilde deler oppslaget. Behold bare de siste søkene, også når svaret var tomt.
    let søk=M.get(k);
    if(!søk)søk=finn(n).catch(e=>{if(M.get(k)===søk)M.delete(k);throw e});
    M.delete(k);M.set(k,søk);if(M.size>256)M.delete(M.keys().next().value);
    const x=await søk;if(!x)return'';let i=null;
    if(ikon){const a=vei(x.artworkUrl512||x.artworkUrl100,256,256,'png');i=a&&await hent(a)}
    else{const S=(x.screenshotUrls?.length?x.screenshotUrls:x.ipadScreenshotUrls||[]).filter(u=>typeof u==='string').map(u=>vei(u,1280,1280,'jpg')).filter(Boolean).slice(0,4);for(const a of S){const j=await hent(a);if(!j)continue;i||=j;const m=j.getSize();if(slag?m.height>m.width:m.width>m.height){i=j;break}}}
    if(!i)return'';const j=ikon?i.toPNG():i.toJPEG(86);await fs.promises.mkdir(VAREB,{recursive:true});await fs.promises.writeFile(f+'.tmp',j).then(()=>fs.promises.rename(f+'.tmp',f)).catch(()=>{});return ut(j)};
  return{appbilde,lik,finn};
};
