/* Vinduet «Add to…»: sangene dine til venstre, og spillelisten slik den blir, til høyre. Settes inn foran start.js av build.py. */
// Hele raden velger. Det du har valgt, blir stående når du søker eller bytter visning, og sanger som alt er i listen, vises dempet.
// Sangen som spiller, står øverst i Recent med en gang, også før den teller i statistikken. Sanger du ikke har hørt, hentes bare når du velger «Find more songs» (sangsok i sangko.js).
const LVVIS={mest:'Most played',sist:'Recent',alb:'Albums',art:'Artists'};
function lstVelger(l){
  if(venterPåFil())return;const I=new Map,V=new Set,iL=new Set(l.s.map(lstNk)),nk=s=>s.t?sosNk(s.t,s.a):lstNk([s.t,s.a]),har=k=>iL.has(k),spilt=new Map,GR=new Map;let A=[],SIST=[],G={},naa='',vis='mest',n=80,T=[];
  // Hver sang står én gang, også når den er hørt fra to album.
  const les=()=>{
    const P=msAlle(),S=msSum(P).S.filter(s=>s.a),M=new Map,N=new Map;for(const s of S){const k=nk(s),r=M.get(k);if(r){r.c+=s.c;r.al||=s.al}else M.set(k,{...s,k});N.set(s.i,k)}
    naa='';if(MUS?.t&&MUS.a&&MUS.t!=='Advertisement'){const s=lstRad({t:lyRen(MUS.t),a:lyRen(MUS.a),al:lyRen(MUS.al),d:Math.round(MUS.d)||0});naa=lstNk(s);spilt.delete(naa);spilt.set(naa,{t:s[0],a:s[1],al:s[2],d:s[3],c:0,k:naa})}
    for(const[k,s]of spilt)if(!M.has(k))M.set(k,s);else if(!M.get(k).al)M.get(k).al=s.al;
    for(const[k,s]of M)I.set(k,s);A=[...M.values()];const sist=new Set([...spilt.keys()].reverse()),sett=new Set;for(let i=P.length-1;i>=0;i--){const x=P[i];if(!sett.has(x.i)){sett.add(x.i);sist.add(N.get(x.i))}}SIST=[...sist].map(k=>M.get(k)).filter(Boolean);
    GR.clear();for(const v in G)grupper(v);
  };
  // Albumene og artistene samles først når du ser på dem.
  const grupper=v=>{const H=new Map;for(const s of A){if(v==='alb'&&!s.al)continue;const k=v==='alb'?'b'+albKey(s.a,s.al):'r'+sjNokkel(s.a),r=H.get(k)||{k,c:0,L:[],n:v==='alb'?s.al:s.a,...(v==='alb'?{a:s.a}:{})};r.c+=s.c;r.L.push(s);H.set(k,r)}const R=[...H.values()].sort((a,b)=>b.c-a.c||(a.k<b.k?-1:1));for(const r of R)GR.set(r.k,r);return G[v]=R.flatMap(r=>r.L)};
  const gr=s=>vis==='art'?'r'+sjNokkel(s.a):vis==='alb'?'b'+albKey(s.a,s.al):'';
  const D=$('dlg'),navn=s=>`<span><b class="el">${esc(s.t)}</b><small class="el">${s.k===naa?'<strong>Playing now</strong> · ':''}${esc(s.a)}</small></span>`;
  D.innerHTML=`<form class="f ljb" method="dialog"><div class="ljv"><h2>Add to ${esc(l.n)}</h2><label class="sfl ljq">${ic('search')}<input class="in" id="lstq" type="search" placeholder="Search songs, artists and albums" aria-label="Search songs, artists and albums" autocomplete="off" maxlength="60"></label><div class="ss ljf" role="group" aria-label="Show">${Object.entries(LVVIS).map(([k,t])=>`<button type="button" data-lv="${k}">${t}</button>`).join('')}</div><div class="ljl" id="lstv"></div></div><aside class="ljh" id="lvh" aria-label="The playlist"></aside><div class="end"><button type="button" class="bt" data-do="close">Cancel</button><button class="bt bk"></button></div></form>`;
  const L=$('lstv'),F=D.querySelector('form'),q=()=>$('lstq').value.trim();
  /* Hele albumet eller alle sangene til en artist. Sporlisten til albumet brukes når den er kjent, så sanger du ikke har hørt, blir med. */
  const spor=r=>{const T=r.a&&ALBUM.get(albKey(r.a,r.n))?.T,M=new Map(r.L.map(s=>[s.k,s]));for(const[t,d]of T||[]){const s={t,a:r.a,al:r.n,d,c:0};s.k=nk(s);if(!M.has(s.k))M.set(s.k,s)}return[...M.values()].filter(s=>!har(s.k))},alle=r=>{const S=spor(r);return S.length>0&&S.every(s=>V.has(s.k))};
  const grKnapp=r=>{const S=spor(r),v=alle(r);return S.length?`<button type="button" class="bt" data-lvg="${esc(r.k)}" aria-pressed="${v}">${ic(v?'check':'plus')}${v?'Selected':r.a?'Add album':'Add all '+S.length}</button>`:'<i>In playlist</i>'};
  const hode=(s,i)=>{const k=gr(s);if(i<0||!k||i&&gr(T[i-1])===k)return'';const r=GR.get(k);return`<h3><span class="el">${esc(r.n)}${r.a?`<small>${esc(r.a)}</small>`:''}</span>${grKnapp(r)}</h3>`};
  const rad=(s,i)=>{const h=har(s.k),v=V.has(s.k);
    return hode(s,i)+`<button type="button" class="ljr" data-i="${esc(s.k)}" ${h?'disabled':`aria-pressed="${v}"`}>${omsl(s.a,s.al||s.t)}${navn(s)}<em class="el">${esc(s.al||'')}</em>${h?'<i>In playlist</i>':`<em>${s.c?s.c+'×':''}</em><u aria-hidden="true">${ic(v?'check':'plus')}</u>`}</button>`};
  /* Sanger du ikke har hørt */
  let mer={q:'',s:'',L:[]};const merRad=s=>rad(s,-1),merHtml=()=>{const t=q();if(t.length<2||!lstKan())return'';if(mer.q!==t)return`<button type="button" class="ljm" data-lvm>${ic('search')}<b>Find more songs</b></button>`;
    const nye=mer.L.filter(s=>!T.includes(s));return`<div class="ljx" aria-live="polite">${mer.s==='leter'?`<p class="m empty">${aySpinn}Looking…</p>`:mer.s==='feil'?`<p class="m empty">Couldn’t look up songs.</p><button type="button" class="ljm" data-lvm>${ic('search')}<b>Try again</b></button>`:nye.length?`<h3><span>More songs</span></h3>${nye.map(merRad).join('')}`:'<p class="m empty">No more songs found.</p>'}</div>`};
  async function finn(){
    const t=q();if(t.length<2||!lstKan()||mer.s==='leter'&&mer.q===t)return;if(lstForan())return say('Songs can’t be looked up while a game is in front.');const m=mer={q:t,s:'leter',L:[]};tegnMer();
    let R=null;try{R=JSON.parse(await desk.fs.readFile('sangsok:'+t+sosArtist(t),'utf8'))}catch{}if(mer!==m||!F.isConnected)return;if(!Array.isArray(R))m.s='feil';
    else{m.s='';const sett=new Set;m.L=R.filter(x=>Array.isArray(x)&&x[0]&&x[1]).map(([t,a,al])=>{const s={t:String(t),a:String(a),al:String(al||''),c:0};s.k=nk(s);if(I.has(s.k))return I.get(s.k);I.set(s.k,s);return s}).filter(s=>!sett.has(s.k)&&sett.add(s.k))}tegnMer();
  }
  const tegnMer=()=>{const fok=!!document.activeElement?.closest?.('[data-lvm]');L.querySelector('.ljx,.ljm')?.remove();if(n>=T.length)L.insertAdjacentHTML('beforeend',merHtml());settAlbum();if(fok)(L.querySelector('.ljx .ljr:not(:disabled),[data-lvm]')||$('lstq')).focus()};
  const hoyre=()=>{const N=[...V].map(k=>I.get(k)),ny={...l,s:[...l.s,...N.map(lstRad)]},x=(q,k='')=>`<div class="ljs">${omsl(q[1],q[2]||q[0])}<span><b class="el">${esc(q[0]||'Song from Spotify')}</b><small class="el">${esc(q[1])}</small></span>${k}</div>`;
    $('lvh').innerHTML=`<header>${lstBilde(ny)}<div><b class="el">${esc(l.n)}</b><span>${lstUnder(ny)}</span></div></header><div>${N.length?`<h3>Adding ${N.length}</h3>${N.map(s=>x([s.t,s.a,s.al],`<button type="button" class="kn" data-lvx="${esc(s.k)}" aria-label="Don’t add ${esc(s.t)}">${ic('x')}</button>`)).join('')}`:''}${l.s.length?`<h3>Already there</h3><div class="ljg">${l.s.slice(0,100).map(q=>x(q)).join('')}</div>`:''}</div>`;
    const k=F.querySelector('.end .bk');k.disabled=!V.size;k.textContent=V.size?`Add ${fl(V.size,'song')}`:'Add songs';settAlbum()};
  const finnRad=k=>[...L.querySelectorAll('.ljr')].find(b=>b.dataset.i===k),velg=()=>{const t=q().toLowerCase(),m=sosOrd(t);T=(vis==='mest'?A:vis==='sist'?SIST:G[vis]||grupper(vis)).filter(s=>!t||m(s.w??=sosTekst([s.t,s.a,s.al].join(' ')))||[s.t,s.a,s.al].some(x=>String(x||'').toLowerCase().includes(t)))};
  // behold: tegnet på nytt mens du ser på listen. Da står raden øverst i vinduet, markøren og det du har valgt, der de var.
  const tegn=behold=>{
    const topp=behold===true?L.scrollTop:0,anker=topp>0?[...L.querySelectorAll('.ljr')].find(b=>b.getBoundingClientRect().bottom>L.getBoundingClientRect().top):null,ak=anker&&[anker.dataset.i,anker.getBoundingClientRect().top],fok=behold===true&&L.contains(document.activeElement)?document.activeElement.dataset.i:'';
    velg();if(behold!==true)n=80;for(const b of F.querySelectorAll('[data-lv]'))b.setAttribute('aria-pressed',b.dataset.lv===vis);
    L.innerHTML=(T.length?T.slice(0,n).map(rad).join(''):empty(q()?'Not among the songs you’ve heard.':A.length?'Nothing here yet.':'You haven’t heard any songs yet.'))+(n>=T.length?merHtml():'');
    if(D.open)L.scrollTop=topp;const b=ak&&finnRad(ak[0]);if(b)L.scrollTop+=b.getBoundingClientRect().top-ak[1];if(fok)finnRad(fok)?.focus({preventScroll:true});settAlbum()};
  // Når siste valgte spor fjernes, skal et nytt enkeltvalg ikke vekke det gamle albumvalget.
  const oppslag=new Map;let nesteNr=0;
  const merk=()=>{
    for(const[k,x]of oppslag)if(!x.L.some(s=>V.has(s.k)))oppslag.delete(k);
    for(const b of L.querySelectorAll('.ljr:not(:disabled)')){const v=V.has(b.dataset.i);if((b.getAttribute('aria-pressed')==='true')!==v){b.setAttribute('aria-pressed',v);b.querySelector('u').innerHTML=ic(v?'check':'plus')}}
    for(const b of L.querySelectorAll('[data-lvg]')){const r=GR.get(b.dataset.lvg),v=r&&alle(r);if(r&&(b.getAttribute('aria-pressed')==='true')!==v){const f=document.activeElement===b;b.outerHTML=grKnapp(r);if(f)[...L.querySelectorAll('[data-lvg]')].find(x=>x.dataset.lvg===r.k)?.focus()}}hoyre()};
  const bytt=k=>{if(V.has(k))V.delete(k);else V.add(k);merk()},ferdig=()=>{if(!V.size)return;D.close();lstTil(l,[...V].map(k=>lstRad(I.get(k))))};
  // Er sporlisten ikke hentet, legges sangene du har hørt inn med en gang, og resten når den kommer, hvis du ikke har ombestemt deg.
  async function gruppe(k){
    const r=GR.get(k);if(!r)return;let før=new Set;const ta=()=>{for(const s of spor(r)){if(før.has(s.k)&&!V.has(s.k))continue;if(!I.has(s.k))I.set(s.k,s);V.add(s.k)}merk()};if(alle(r)){for(const s of spor(r))V.delete(s.k);return merk()}ta();før=new Set(V);
    const ak=r.a&&albKey(r.a,r.n);if(!ak||ALBUM.get(ak)?.T||!own||demo||playing()||!artId(sjNokkel(r.a)))return;
    const nr=++nesteNr,aktiv=()=>oppslag.get(k)?.nr===nr;oppslag.set(k,{nr,L:r.L});
    try{
      const x=await albLes(r.a,r.n,true);if(!x?.T&&aktiv())await albLes(r.a,r.n)
    }catch{if(aktiv())oppslag.delete(k);return}
    if(!aktiv())return;oppslag.delete(k);
    if(F.isConnected&&D.open&&GR.has(k))ta();
  }
  // Sanger limt inn fra Spotify legges rett i listen, sammen med det du alt har valgt.
  lstVindu=I2=>{D.close();lstLim(l,I2,[...V].map(k=>lstRad(I.get(k))))};
  L.onclick=e=>{const m=e.target.closest('[data-lvm]'),g=e.target.closest('[data-lvg]'),b=e.target.closest('.ljr');if(m)finn();else if(g)gruppe(g.dataset.lvg);else if(b&&!b.disabled)bytt(b.dataset.i)};$('lvh').onclick=e=>{const b=e.target.closest('[data-lvx]');if(b){bytt(b.dataset.lvx);$('lstq').focus()}};
  L.onscroll=()=>{if(n<T.length&&L.scrollTop+L.clientHeight>L.scrollHeight-600){L.insertAdjacentHTML('beforeend',T.slice(n,n+80).map((s,i)=>rad(s,n+i)).join(''));n+=80;if(n>=T.length)L.insertAdjacentHTML('beforeend',merHtml());settAlbum()}};
  F.querySelector('.ljf').onclick=e=>{const b=e.target.closest('[data-lv]');if(b){vis=b.dataset.lv;tegn()}};$('lstq').oninput=tegn;
  F.onkeydown=e=>{if(e.key==='Enter'&&(e.ctrlKey||e.metaKey)){e.preventDefault();return ferdig()}if(e.key==='Enter'&&e.target.id==='lstq'){e.preventDefault();if(!T.length)finn();return}const ned=e.key==='ArrowDown';if(!ned&&e.key!=='ArrowUp'||!e.target.closest('.ljr,.ljm,[data-lvg],#lstq'))return;e.preventDefault();const R=[...L.querySelectorAll('.ljr:not(:disabled),.ljm')],på=e.target.closest('[data-lvg]')?.closest('h3').nextElementSibling,i=på?R.indexOf(på)-(ned?1:0):R.indexOf(e.target);if(!ned&&i<=0)$('lstq').focus();else(R[ned?i+1:i-1]||R[i])?.focus()};
  F.onsubmit=e=>{e.preventDefault();ferdig()};les();tegn();hoyre();if(!D.open)D.showModal();$('lstq').focus();
  const takt=setInterval(()=>{if(!F.isConnected||!D.open)return clearInterval(takt);const k=MUS?.t&&MUS.a?lstNk([lyRen(MUS.t),lyRen(MUS.a)]):'';if(k!==naa){les();tegn(true)}},1e3);
}
