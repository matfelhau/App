// Bilde og ikon fra App Store til et spill som ikke er på Steam eller Epic. Mange av dem er mobilspill med egen launcher på PC. Ligger i utgaven og lastes av core.js.
// Bare navnet på spillet sendes, og bare et likt navn på et spill godtas. Svaret hentes én gang og blir liggende på PC-en.
module.exports=d=>{
  const{fs,path,likn,nativeImage,nett,nettJson,VAREB}=d,sha=t=>require('crypto').createHash('sha1').update(t).digest('hex').slice(0,24),VERT=/^is\d-ssl\.mzstatic\.com$/;
  // «GODDESS OF VICTORY: NIKKE» og «Silver Palace - Detective RPG» er spillet, men «Silver Palace Guide» er ikke det. Det som står foran et kolon, kan være et annet spill i samme serie.
  const lik=(a,b)=>{const n=likn(b);return n.length>2&&(likn(a)===n||String(a).split(/\s*[|–—]\s*|\s+-\s+/).some(x=>likn(x)===n)||likn(String(a).split(':').at(-1))===n)};
  const finn=async n=>{const L=(await nettJson('itunes.apple.com','/search?'+new URLSearchParams({term:n,entity:'software',country:'US',limit:'15'})))?.results;if(!Array.isArray(L))throw Error('NETT: svar');
    const S=L.filter(x=>x?.primaryGenreName==='Games'&&lik(x.trackName||'',n));return S.find(x=>likn(x.trackName)===likn(n))||S[0]||null};
  const bredt=u=>{const m=/\/(\d+)x(\d+)[a-z]*\.\w+$/.exec(u);return!!m&&+m[1]>+m[2]};
  const vei=(u,b,h,f)=>{try{const x=new URL(u);return x.protocol==='https:'&&VERT.test(x.host)&&!x.port&&!x.username?[x.host,x.pathname.replace(/\/\d+x\d+[a-z]*\.\w+$/,`/${b}x${h}bb.${f}`)]:null}catch{return null}};
  const M=new Map;
  const appbilde=async t=>{const ikon=t.endsWith('|ikon'),n=t.replace(/\|ikon$/,'').trim().slice(0,100);if(likn(n).length<3)return'';
    const f=path.join(VAREB,`app-${sha(likn(n))}${ikon?'-ikon.png':'.jpg'}`),ut=b=>nativeImage.createFromBuffer(b).isEmpty()?'':`data:image/${ikon?'png':'jpeg'};base64,`+b.toString('base64');try{const u=ut(await fs.promises.readFile(f));if(u)return u}catch{}
    const k=likn(n);if(!M.has(k))M.set(k,finn(n).catch(e=>{M.delete(k);throw e}));const x=await M.get(k);if(!x)return'';
    const S=[...(x.screenshotUrls||[]),...(x.ipadScreenshotUrls||[])].filter(u=>typeof u==='string'&&bredt(u)),a=ikon?vei(x.artworkUrl512||x.artworkUrl100,256,256,'png'):vei(S.find(u=>/\.jpe?g\/\d/i.test(u))||S[0]||'',1280,720,'jpg');if(!a)return'';
    let r;try{r=Buffer.from(await(await nett(...a)).arrayBuffer())}catch(e){if(e.message==='NETT: 404')return'';throw e}
    const i=r.length<2e7&&nativeImage.createFromBuffer(r);if(!i||i.isEmpty())return'';const j=ikon?i.toPNG():i.toJPEG(86);await fs.promises.mkdir(VAREB,{recursive:true});await fs.promises.writeFile(f+'.tmp',j).then(()=>fs.promises.rename(f+'.tmp',f)).catch(()=>{});return ut(j)};
  return{appbilde,lik,finn};
};
