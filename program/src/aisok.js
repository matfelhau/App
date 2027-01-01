// Søk i alle samtalene med Claude Code og Codex, også de gamle. Ligger i utgaven og lastes av core.js.
// Loggene leses bare, aldri skrives. Teksten ligger i minnet mens Mathias søker, og slippes fem minutter etter. Den står aldri på disken, i en logg eller i en feil.
// Siden får utdraget, navnet på prosjektmappen og id-en til økta, aldri stien. Er et spill foran, stopper lesingen med en gang.
module.exports=d=>{
  const{fs}=d,P=fs.promises,BIT=1048576,LANG=3e7,nå=d.nå||Date.now,TID=d.tid||900,PLASS=d.plass||8e7,GLEM=3e5,pust=()=>new Promise(r=>setImmediate(r));
  const C=new Map;let jobb=0,F=null,vekk=null;
  // Store og små bokstaver er like, og ett mellomrom i søket passer på alle mellomrom og linjeskift.
  const lagRe=q=>new RegExp(q.trim().replace(/[.*+?^${}()|[\]\\\/-]/g,x=>x==='-'?'\\x2d':'\\'+x).replace(/\s+/g,'\\s+'),'giu');
  const plass=()=>{let n=0;for(const m of C.values())n+=m.n;for(const[f,m]of C){if(n<=PLASS||C.size<2)break;n-=m.n;C.delete(f)}};
  const glem=()=>{clearTimeout(vekk);vekk=setTimeout(()=>{C.clear();F=null},GLEM);vekk.unref?.()};
  // De fleste linjene er verktøy og tanker. De kjennes igjen på bytene, så de slipper å bli tolket.
  const har=(b,t)=>b.includes(t),tom=(b,k)=>k==='x'?har(b.subarray(0,400),'"type":"response_item"')||har(b.subarray(0,400),'"type":"turn_context"')||har(b.subarray(0,400),'"type":"compacted"'):
    har(b,'"type":"tool_result"')||har(b,'"type":"assistant"')&&!har(b,'"type":"text"')&&!har(b,'"content":"')||har(b.subarray(0,200),'"type":"progress"')||har(b.subarray(0,200),'"type":"file-history-snapshot"');
  const linje=(m,b,k)=>{if(!b.length||tom(b,k))return;const n=m.S.length;d.linje(m,b.toString('utf8'),k);for(let i=n;i<m.S.length;i++){m.S[i][1]=d.lesbar(m.S[i][1]);m.n+=m.S[i][1].length+40}};
  // Leser videre der vi slapp. Svarer true når hele loggen er lest. Er loggen skrevet om, begynner vi på nytt.
  // Bare én leser om gangen, ellers kunne to søk ha lagt inn de samme meldingene hver sin gang.
  let ko=Promise.resolve();const les=(o,frist,av)=>{const p=ko.catch(()=>{}).then(()=>av()?false:lesFil(o,frist,av));ko=p.catch(()=>{});return p};
  const lesFil=async(o,frist,av)=>{const h=await P.open(o.f,'r');try{const{size,dev,ino,birthtimeMs}=await h.stat();let m=C.get(o.f);
      if(m&&(m.dev!==dev||m.ino!==ino||m.birthtimeMs!==birthtimeMs||size<m.o))m=null;
      if(m?.hale.length){const q=Buffer.alloc(m.hale.length);await h.read(q,0,q.length,m.o-q.length);if(!q.equals(m.hale))m=null}
      m||={dev,ino,birthtimeMs,o:0,S:[],n:0,rest:[],lang:0,hale:Buffer.alloc(0)};C.delete(o.f);C.set(o.f,m);
      while(m.o<size){if(av())return false;const b=Buffer.allocUnsafe(Math.min(BIT,size-m.o)),{bytesRead:n}=await h.read(b,0,b.length,m.o);if(!n)break;let a=0;
        for(let i;(i=b.indexOf(10,a))>=0&&i<n;a=i+1){const l=b.subarray(a,i);if(m.lang<=LANG)linje(m,m.rest.length?Buffer.concat([...m.rest,l]):l,o.k);m.rest=[];m.lang=0}
        if(a<n){m.lang+=n-a;if(m.lang<=LANG)m.rest.push(Buffer.from(b.subarray(a,n)));else m.rest=[]}
        m.o+=n;m.hale=Buffer.from(b.subarray(Math.max(0,n-128),n));await pust();if(nå()>frist&&m.o<size)return false}
      return true}finally{await h.close()}};
  const finn=async()=>{const L=[];for(const k of['c','x'])for(const o of await d.filer(k))try{L.push({...o,k,t:(await P.stat(o.f)).mtimeMs})}catch{}return L.sort((a,b)=>b.t-a.t)};
  // Øktene til hjelperne i Codex er ikke dine samtaler. Bare en økt med treff blir sjekket.
  // Listen over filer bygges på nytt ved hvert søk. Husk vellykkede oppslag sammen med meldingene.
  const egen=async o=>{if(o.k==='c')return true;const m=C.get(o.f);if(m.egen===undefined)try{const h=await d.hode(o.f);if(h)m.egen=!h.source?.subagent}catch{}return m.egen!==false};
  const navn=async o=>{const m=C.get(o.f);if(!m.w)try{const p=(await d.logg(o.k,o.hale,[o]))?.mappe;if(p)m.w=p.split(/[\\/]+/).filter(Boolean).pop()?.slice(0,200)}catch{}return m.w||''};
  const flat=s=>s.replace(/[*`#]+|^\s*[-|>]+/gm,'').replace(/\s+/g,' ');
  const utdrag=(t,x)=>{const a=x.index,b=a+x[0].length,fra=Math.max(0,a-60);let f=t.slice(fra,a),e=t.slice(b,b+160);if(fra)f='…'+f.replace(/^\S*\s/,'');if(b+160<t.length)e=e.replace(/\s\S*$/,'')+'…';return[flat(f).trimStart(),x[0].replace(/\s+/g,' '),flat(e).trimEnd()]};
  const treff=(S,re)=>{const T=[];for(let i=0;i<S.length;i++){re.lastIndex=0;if(re.test(S[i][1]))T.push(i)}return T};
  const spm=t=>{let o;try{o=JSON.parse(t)}catch{}if(!o||typeof o.q!=='string'||o.q.length>200||o.q.trim().length<2)throw Error('EINVAL: search');return o};
  // Ett kall leser i omtrent ett sekund og svarer med treffene så langt. «til» er hvor neste kall begynner. Et nytt søk stopper det forrige.
  const sok=async t=>{const o=spm(t),nr=++jobb,L=[],re=lagRe(o.q),frist=nå()+TID;let i=Number.isInteger(o.fra)&&o.fra>0&&F?o.fra:0;const ut=(st='ok')=>JSON.stringify({st,L,til:i,av:F?.length||0,mer:st==='spill'||!!F&&i<F.length});
    if(d.spiller())return ut('spill');if(!i){const N=await finn();if(nr!==jobb)return ut('gammel');F=N}glem();const alle=F;
    for(;i<alle.length;i++){if(nr!==jobb)return ut('gammel');if(d.spiller())return ut('spill');if(nå()>frist)break;const f=alle[i];
      try{if(!await les(f,frist,()=>nr!==jobb||!!d.spiller())){if(nr!==jobb)return ut('gammel');if(d.spiller())return ut('spill');break}
        const S=C.get(f.f)?.S||[],T=treff(S,re),j=T.at(-1);if(T.length&&await egen(f)){re.lastIndex=0;const m=S[j];L.push({id:f.k+f.hale,w:await navn(f),t:m[2]||Math.round(f.t),a:m[0],i:j,n:T.length,u:utdrag(m[1],re.exec(m[1]))})}plass()}catch{}
      await pust()}
    return ut()};
  // Meldingene rundt et treff. Hele samtalen kan være på titusener, så siden får et utsnitt, og alle treffene som tall.
  const vindu=async t=>{const o=spm(t),re=lagRe(o.q);if(!/^[cx][0-9a-f]{12}$/.test(o.id)||![o.fra,o.til].every(Number.isInteger)||o.til-o.fra>400)throw Error('EINVAL: search');if(d.spiller())return JSON.stringify({st:'spill'});const k=o.id[0];
    let f=F?.find(x=>x.k===k&&x.hale===o.id.slice(1));if(!f){const x=(await d.filer(k)).find(x=>x.hale===o.id.slice(1));f=x&&{...x,k}}if(!f)return JSON.stringify({st:'borte'});
    try{while(!await les(f,Infinity,()=>!!d.spiller()))if(d.spiller())return JSON.stringify({st:'spill'})}catch(e){return JSON.stringify({st:e.code==='ENOENT'?'borte':'feil'})}
    glem();const S=C.get(f.f).S,fra=Math.max(0,Math.min(o.fra,S.length)),til=Math.max(fra,Math.min(o.til,S.length));
    // En svært lang melding kuttes, men aldri slik at treffet faller bort.
    const kutt=t=>{if(t.length<=8000)return[t,0];re.lastIndex=0;const x=re.exec(t),a=x&&x.index>7000?Math.max(0,x.index-2000):0;return[(a?'… ':'')+t.slice(a,a+8000),1]};
    return JSON.stringify({st:'ok',fra,til,av:S.length,T:treff(S,re),S:S.slice(fra,til).map(([a,t,n])=>{const[x,l]=kutt(t);return[a,x,n,l]})})};
  return{LES:{'aisok:':sok,'aisokvindu:':vindu,'aisokslutt:':()=>{jobb++;return'ok'}},_:{C}};
};
