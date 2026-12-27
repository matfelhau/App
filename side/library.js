/* Library: siden, raden på Overview og valgene i Settings. */
let STIER=[],VINDU=new Set,bvalg='inst',bsort='sist',alleBib=false,sfane='';try{sfane=localStorage.getItem('altmulig-spillfane')||'';const[a,b]=(localStorage.getItem('altmulig-bibvalg')||'').split(' ');if(a==='alle')bvalg=a;if(has(BIBSORT,b||''))bsort=b}catch{}
const START=new Map; // spillet du trykket Play på, og når
const bibHusk=(k,v)=>{if(k==='bsort')bsort=has(BIBSORT,v)?v:'sist';else bvalg=v;try{localStorage.setItem('altmulig-bibvalg',bvalg+' '+bsort)}catch{}};
const synlige=()=>{const S=new Set((store.skjulte||[]).map(likt));return bibliotek().filter(x=>!navnene(x).some(n=>S.has(n)))};
const spillFane=()=>['bib','ko','tid'].includes(sfane)?sfane:BIB.length?'bib':'tid';
const spillFaner=()=>`<div class="ss" role="group" aria-label="Games">${[['bib','Library'],['ko','Up next'],['tid','Time and stats']].map(([k,n])=>`<button data-do="sfane" data-id="${k}" aria-pressed="${spillFane()===k}">${n}</button>`).join('')}</div>`;
// Programfilen til spillet: den som er målt, ellers en Windows kjenner fra før i samme mappe.
const spillSti=x=>store.apps[x.m]?.p||x.v?.d&&STIER.find(p=>p.toLowerCase().startsWith(x.v.d.toLowerCase().replace(/\\+$/,'')+'\\')&&!/unins|crash|setup|install|launcher|helper|report/i.test(p.split('\\').pop()))||'';
const spillIko=(x,c='')=>ico(x.m||x.n,c,spillSti(x),true);
const egetBilde=x=>valgtFor(store.bilder,x);
function spillBilde(x){
  if(!own)return null;const e=egetBilde(x);if(e){const i=bilde('eget:'+e,()=>desk.fs.readFile(`${DIR}/${e}`,'utf8'));if(i)return i}
  const s=x.k.find(e=>e.b==='Steam'&&e.s!=='borte');return s?bilde('steam:'+s.id,()=>desk.fs.readFile('steambilde:'+s.id)):null;
}
// Fargen hentes fra ikonet, og gjøres så mørk at hvit tekst alltid kan leses.
const TON=new Map;
function spillTone(x){
  const[i,ekte]=motiv(x.m||x.n,spillSti(x)),k=x.m||x.n;if(!i||!ekte)return has(GLYPH,k)?GLYPH[k][1]:ekte?'#59626f':has(GLYPH,x.n)?GLYPH[x.n][1]:farge(k);
  if(!TON.has(i.src)){let f=[89,98,111];try{const c=document.createElement('canvas'),g=c.getContext('2d');c.width=c.height=24;g.drawImage(i,0,0,24,24);const D=g.getImageData(0,0,24,24).data;let w=0,s=[0,0,0];for(let j=0;j<D.length;j+=4){const h=Math.max(D[j],D[j+1],D[j+2]),l=Math.min(D[j],D[j+1],D[j+2]),v=D[j+3]/255*((h-l)/255+.02);w+=v;for(let q=0;q<3;q++)s[q]+=D[j+q]*v}if(w>0)f=s.map(q=>q/w)}catch{}
    const lys=()=>add(f.map((v,q)=>(v/255)**2.2*[.21,.72,.07][q]));while(lys()>.2)f=f.map(v=>v*.93);TON.set(i.src,`rgb(${f.map(Math.round).join()})`)}
  return TON.get(i.src);
}
const spillPynt=x=>spillBilde(x)?`<span class="bi" data-pic="${esc(x.id)}"></span>`:`<span class="bi uten" style="--t:${spillTone(x)}">${storIko(x)}</span>`;
const storIko=x=>{const[i,ekte]=motiv(x.m||x.n,spillSti(x));return ekte?`<i class="stor" data-ikn="${esc(x.id)}"></i>`:spillIko(x,'stor')};
let VIST=new Map;
// Bildene er store, så de settes inn som ferdige bilder etter hver tegning i stedet for å ligge i teksten til siden.
function settBilder(){
  for(const e of document.querySelectorAll('[data-pic],[data-ikn]')){const x=VIST.get(e.dataset.pic||e.dataset.ikn),i=x&&(e.dataset.pic?spillBilde(x):motiv(x.m||x.n,spillSti(x))[0]);if(!i)continue;const k=new Image;k.src=i.src;k.alt='';k.draggable=false;e.replaceChildren(k)}
}
const spillVises=x=>playing()?.n===x.m&&!!x.m,exe=x=>spillSti(x).split('\\').pop().replace(/\.exe$/i,'').toLowerCase();
const kjorer=x=>spillVises(x)||!!child&&!!exe(x)&&!/^javaw?$/.test(exe(x))&&VINDU.has(exe(x));
const HJEM={Steam:/^steam$/i,Epic:/^epic games launcher$/i,Xbox:/^xbox$/i};
function spillKnapp(x,stor=false){
  const b=(k,t,o='')=>`<button class="bt spb ${stor?'ba':''}" data-do="${k}" data-id="${esc(x.id)}" ${o}>${t}</button>`,ro=t=>`<span class="m nst">${t}</span>`,H=x.v?.b==='HoYoPlay';
  if(x.s!=='ok')return ro(x.s==='venter'?'Not ready':x.s==='borte'&&info?.disks?.length&&!info.disks.some(d=>x.v.d.toLowerCase().startsWith(String(d[0]).toLowerCase()))?'Drive not connected':'Not installed');
  const t=START.get(x.id),s=t?(Date.now()-t)/1e3:1e9;if(kjorer(x)){START.delete(x.id);return ro('Running')}
  if(H){if(s<5)return b('spillstart','Opening','disabled');return b('spillstart',stor?'Open HoYoPlay':'HoYoPlay',`aria-label="Open HoYoPlay for ${esc(x.n)}"`)}
  if(s<(child?30:10))return b('spillstart','Starting','disabled');
  if(child&&s<120&&has(HJEM,x.v.b)&&start.some(a=>HJEM[x.v.b].test(a.n)))return b('butikk',`Check ${x.v.b}`,`title="Still starting. ${x.v.b} may be updating the game, or Windows may be asking for permission."`);
  return b('spillstart',ic('play')+'Play',`aria-label="Play ${esc(x.n)}"`);
}
const spillDag=x=>{const i=x.m?mins(0,'a:'+x.m):0;if(i>=1)return`${dur(i)} today`;if(!x.sist)return x.min>=1?'Played before MAYA':'No time yet';const k=-until(key(x.sist));return k<=0?'Played today':k===1?'Played yesterday':k<30?`${k} days ago`:near(k)};
const spillTimer=x=>[x.min>=1?x.min<600?dur(x.min):`${nf(Math.floor(x.min/60))} h`:'No time yet',x.v?.b].filter(Boolean).join(', ');
const spillKort=(x,under)=>`<article class="spk" data-spill="${esc(x.id)}">${spillPynt(x)}<div>${spillIko(x)}<div><b class="el" title="${esc(x.n)}">${esc(x.n)}</b><span class="m el">${under}</span></div>${spillKnapp(x)}</div></article>`;
const butikkListe=L=>{const B=Object.keys(BUTIKK).filter(b=>L.some(x=>x.k.some(e=>e.b===b)));return B.length>1?B.slice(0,-1).join(', ')+' and '+B.at(-1):B[0]||''};
function bibside(){
  const A=synlige(),I=A.filter(x=>x.s==='ok'),L=bvalg==='alle'?A:I,B=butikkListe(L),S=[...L].sort(BIBSORT[bsort]),h=[...I].sort(BIBSORT.sist)[0],R=bsort==='sist'?S.filter(x=>x!==h):S,vis=alleBib?R:R.slice(0,30),gb=add(I.map(x=>x.gb)),ukjent=I.some(x=>!x.gb);VIST=new Map(A.map(x=>[x.id,x]));
  const under=L.length?`${bvalg==='alle'?fl(L.length,'game'):fl(L.length,'installed game')}${B?' from '+B:''}`:own&&child&&!bibKlar?'Looking for your games':'Every game in one place';
  const topp=h?`<section class="hs"><div class="he" data-spill="${esc(h.id)}" style="--t:${spillTone(h)}">${spillBilde(h)?`<span class="bi" data-pic="${esc(h.id)}"></span>`:storIko(h)}<div><h2>${esc(h.n)}</h2><p>${h.min>=1?`${h.min<60?dur(h.min):fl(Math.floor(h.min/60),'hour')}. `:''}${(t=>/today$/.test(t)&&h.m&&mins(0,'a:'+h.m)>=1?kjorer(h)?`${dur(mins(0,'a:'+h.m))} today.`:`You played for ${dur(mins(0,'a:'+h.m))} earlier today.`:h.sist?t.startsWith('Played')?`You ${t.toLowerCase()}.`:/ago$/.test(t)?`You played ${t}.`:`You last played on ${t}.`:'No time yet.')(spillDag(h))}</p><div class="hk">${spillKnapp(h,true)}${h.min>=1?`<button class="bt gl2" data-do="spillokt" data-id="${esc(h.id)}">See sessions</button>`:''}${own?`<button class="bt gl2" data-do="bbilde" data-id="${esc(h.id)}">${egetBilde(h)?'Change picture':'Choose picture'}</button>`:''}</div></div></div></section>`:'';
  return['Games',under,spillFaner(),topp+steamRad()+`<section>${hdr(bvalg==='alle'?'All games':'Installed',gb>=1?`${ukjent?'At least ':''}${nf(gb)} GB on your PC`:'',A.length?`<div class="ctl">${sel('bvalg',bvalg,[['inst','Installed'],['alle','All']],'Show')}${sel('bsort',bsort,[['sist','Last played'],['mest','Most played'],['navn','Name']],'Sort by')}</div>`:'')}${vis.length?`<div class="lg3">${vis.map(x=>spillKort(x,spillTimer(x))).join('')}</div>`:h?'':empty(`<b>No games found yet</b><br>Games show up here when they are installed, or the first time you play them.`)}${R.length>30?`<button class="bt flere" data-do="allebib">${alleBib?'Show less':`Show all ${R.length} games`}</button>`:''}</section>`];
}
// Nederst på Overview: de fire siste spillene som kan startes nå.
function dineSpill(){
  const nå=naaSpill()?.n,L=synlige().filter(x=>x.s==='ok'&&!kjorer(x)&&(!nå||x.m!==nå)).sort(BIBSORT.sist).slice(0,4);if(!BIB.length||!L.length)return'';for(const x of L)VIST.set(x.id,x);
  return`<section>${hdr('Your games','Ready to play','<button class="bt" data-do="alespill">All games</button>')}<div class="lg3 fire">${L.map(x=>spillKort(x,spillDag(x)).replace('<article',`<article title="${esc(x.v.b)}"`)).join('')}</div></section>`;
}
const bibValg=(P,row,sw,btn)=>{const B=Object.keys(BUTIKK).filter(b=>BIB.some(e=>e.b===b)),S=store.skjulte||[];return own?P('Library','Where your games come from',[...B.map(b=>row(b,`Show games from ${b}`,sw('bu-'+b,!(store.butikkerAv||[]).includes(b)).replace('<input',`<input data-butikk="${b}"`),'bu-'+b)),...S.map(n=>row(esc(n),'Hidden from Games. Time is still counted',`<button class="bt" data-do="bvis" data-id="${esc(n)}">Show again</button>`)),...foerValg(row,btn)]):''};
const butikkAv=(b,av)=>{if(venterPåFil())return draw();const S=new Set(store.butikkerAv||[]);av?S.add(b):S.delete(b);store.butikkerAv=[...S];save();draw()};
const utenNavn=(o,x)=>{const N=navnene(x);return Object.fromEntries(Object.entries(o||{}).filter(([k])=>!N.includes(k)))};
const finnSpill=id=>bibliotek().find(x=>x.id===id)||(String(id).startsWith('k:')?medNavn(id.slice(2)):undefined);
function startSpill(x,e=x.v){
  if(demo)return say(e.b==='HoYoPlay'?'In the app on your PC, HoYoPlay would open now.':`In the app on your PC, ${x.n} would start now.`);
  if(START.has(x.id)&&Date.now()-START.get(x.id)<(e.b==='HoYoPlay'?5e3:child?3e4:1e4))return;
  const c=startKommando(e);if(!c)return say(e.b==='HoYoPlay'?'Couldn’t find HoYoPlay in the Start menu.':`${x.n} can’t be started from here.`);
  START.set(x.id,Date.now());setTimeout(soft,e.b==='HoYoPlay'?5100:child?30100:10100);
  desk.childProcess.spawn(...c).on('error',f=>{START.delete(x.id);say(`Couldn’t open ${x.n}: ${grunn(f)}`);soft()});draw();
}
// Et eget bilde gjøres mindre før det lagres i datamappen. Originalen røres ikke.
function velgBilde(x){
  const f=document.createElement('input');f.type='file';f.accept='image/png,image/jpeg,image/webp';
  f.onchange=async()=>{try{const u=await new Promise((r,j)=>{const l=new FileReader;l.onload=()=>r(l.result);l.onerror=()=>j(Error('rart'));l.readAsDataURL(f.files[0])}),i=new Image;i.src=u;await i.decode().catch(()=>{throw Error('bilde')});
    const s=Math.min(1,1280/i.naturalWidth),c=document.createElement('canvas');c.width=Math.round(i.naturalWidth*s);c.height=Math.round(i.naturalHeight*s);c.getContext('2d').drawImage(i,0,0,c.width,c.height);const n=`spillbilde-${uid()}.txt`;
    await desk.fs.writeFile(`${DIR}/${n}`,c.toDataURL('image/jpeg',.86),'utf8');const gml=egetBilde(x);store.bilder={...utenNavn(store.bilder,x),[fastNavn(x)]:n};if(gml)desk.fs.writeFile(`${DIR}/${gml}`,'','utf8').catch(()=>{});save();draw()}catch(e){say(e.message==='bilde'?'That file isn’t a picture the app can read.':'Couldn’t save the picture: '+grunn(e))}};f.click();
}
function spillMeny(x,X,Y){
  $('smeny')?.remove();const m=document.createElement('div'),andre=x.k.filter(e=>e.s==='ok'&&e!==x.v&&e.b);m.id='smeny';m.setAttribute('role','menu');
  const V=[...andre.map(e=>[e.b==='HoYoPlay'?'Open HoYoPlay':`Play from ${e.b}`,()=>{store.butikk={...utenNavn(store.butikk,x),[fastNavn(x)]:e.b};save();startSpill(x,e)}]),...(x.min>=1?[['See sessions',()=>BDO.spillokt(x.id)]]:[]),...(own?[[egetBilde(x)?'Change picture':'Choose picture',()=>velgBilde(x)]]:[]),...(egetBilde(x)?[['Remove picture',()=>BDO.bbildevekk(x.id)]]:[]),[iKo(x)>=0?'Remove from queue':'Add to queue',()=>iKo(x)>=0?utAvKo(x):leggIKo(x.n)],['Mark as finished',()=>ferdigSkjema(x.n)],['Hide from Games',()=>BDO.bskjul(vis(x.m||x.n))]];
  for(const[t,f]of V){const b=document.createElement('button');b.textContent=t;b.setAttribute('role','menuitem');b.onclick=()=>{m.remove();f()};m.append(b)}
  document.body.append(m);m.style.left=Math.max(8,Math.min(X,innerWidth-m.offsetWidth-8))+'px';m.style.top=Math.max(8,Math.min(Y,innerHeight-m.offsetHeight-8))+'px';m.firstChild.focus();
}
document.addEventListener('contextmenu',e=>{const k=e.target.closest?.('[data-spill]'),x=k&&finnSpill(k.dataset.spill);if(!x)return;e.preventDefault();const r=k.getBoundingClientRect();if(!venterPåFil())spillMeny(x,e.clientX||r.x+20,e.clientY||r.y+20)});
addEventListener('hashchange',()=>$('smeny')?.remove());
document.addEventListener('pointerdown',e=>{if(!e.target.closest?.('#smeny'))$('smeny')?.remove()});
document.addEventListener('keydown',e=>{const m=$('smeny');if(!m)return;const K=[...m.children],i=K.indexOf(document.activeElement);if(e.key==='Escape'||e.key==='Tab')m.remove();else if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();K[(i+(e.key==='ArrowDown'?1:K.length-1))%K.length].focus()}});
const BDO={
  sfane:k=>{sfane=k;try{localStorage.setItem('altmulig-spillfane',k)}catch{}draw()},alespill:()=>{BDO.sfane('bib');location.hash='spill'},allebib:()=>{alleBib=!alleBib;draw()},
  spillstart:id=>{const x=finnSpill(id);if(x?.v)startSpill(x)},butikk:id=>{const b=finnSpill(id)?.v?.b,a=has(HJEM,b||'')&&start.find(a=>HJEM[b].test(a.n));if(a)launch({n:b,u:'app:'+a.id})},
  spillokt:id=>{const x=finnSpill(id);if(!x)return;game=x.m;shown=30;location.hash='okter'},bbilde:id=>{const x=finnSpill(id);if(x&&!venterPåFil())velgBilde(x)},
  bbildevekk:id=>{const x=finnSpill(id),f=x&&egetBilde(x);if(!f)return;store.bilder=utenNavn(store.bilder,x);desk.fs.writeFile(`${DIR}/${f}`,'','utf8').catch(()=>{});save();draw()},
  bskjul:n=>{store.skjulte=[...new Set([...(store.skjulte||[]),n])];undone=()=>store.skjulte=store.skjulte.filter(x=>x!==n);save();draw();say(`${n} is hidden from Games. Find it again in Settings.`,true)},
  bvis:n=>{store.skjulte=(store.skjulte||[]).filter(x=>x!==n);save();draw()}};
