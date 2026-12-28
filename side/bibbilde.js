/* Library: bildet og fargen på et spill, utsnittet, snarveien på skrivebordet, stegene når et spill starter, og merket Update. Settes inn foran start.js av build.py. */
// store.sfarge={spill: farge}, store.bildetype={spill: banner|scene|staa}, store.bildeform={spill: {s: [x, y, zoom], l: [x, y, zoom]}} for stående og liggende.
const SFARGER={rod:['#b8443c','Red'],gul:['#a3600f','Amber'],gronn:['#23805c','Green'],tur:['#1e7f8c','Teal'],blaa:['#3b63c9','Blue'],lilla:['#7a54c7','Purple']};
const sFarge=n=>{const o=store.sfarge,k=o&&n&&likt(n);return k&&has(o,k)&&has(SFARGER,o[k])?SFARGER[o[k]][0]:''};
const utsnitt=([x,y,z])=>`object-position:${x}% ${y}%;transform:scale(${z});transform-origin:${x}% ${y}%`;
const bvSett=(k,x,v)=>{store[k]=utenNavn(store[k],x);if(v!==undefined)store[k][fastNavn(x)]=v};
const BVTYPER=[['banner','Banner'],['scene','Scene'],['staa','Cover']];
function bvVindu(id){
  const x=finnSpill(id);if(!x)return;VIST.set(x.id,x);const st=own&&x.k.find(e=>e.b==='Steam'&&e.s!=='borte'),eget=egetBilde(x),valgt=eget?'eget':valgtFor(store.bildetype,x)||'',f=valgtFor(store.sfarge,x),har=!!spillBilde(x);
  $('dlg').innerHTML=`<div class="f bvv"><h2>Picture and colour</h2><p class="m">${esc(x.n)}</p><div class="bvb" id="bvb">${[['','Steam’s own choice']].filter(()=>st).map(([k,t])=>`<button type="button" data-do="bvtype" data-id="${esc(x.id)}|${k}" aria-pressed="${valgt===k}"><span class="bi" data-bvt="${k}"></span>${t}</button>`).join('')}${eget?`<button type="button" aria-pressed="true"><span class="bi" data-pic="${esc(x.id)}"></span>Your picture</button>`:''}</div>${own?`<div class="bvk"><button class="bt" data-do="bbilde" data-id="${esc(x.id)}">Choose a file</button>${har?`<button class="bt" data-do="bvflytt" data-id="${esc(x.id)}">Move and zoom</button>`:''}${eget?`<button class="bt" data-do="bvvekk" data-id="${esc(x.id)}">Remove your picture</button>`:''}</div>`:'<p class="m">In the app on your PC, you choose the picture here.</p>'}${own?'<h3>Icon</h3><div class="pciv" id="pciv" role="group" aria-label="Icon"></div>':''}<h3>Colour</h3><div class="bvf" role="group" aria-label="Colour"><button data-do="bvfarge" data-id="${esc(x.id)}|" aria-pressed="${!f}" class="bt">From the icon</button>${Object.entries(SFARGER).map(([k,[h,t]])=>`<button data-do="bvfarge" data-id="${esc(x.id)}|${k}" aria-pressed="${f===k}" aria-label="${t}" title="${t}" style="background:${h}"></button>`).join('')}</div><div class="end"><button class="bt bk" data-do="close">Done</button></div></div>`;
  if(own)pcIkoner(x.m||x.n,u=>{const y=finnSpill(id)||x;if(venterPåFil())return;bvSett('spillik',y,u||undefined);save();draw()},x);
  settBilder();if(!$('dlg').open){$('dlg').showModal();$('dlg').addEventListener('close',()=>draw(),{once:true})}if(!st)return; // siden bak tegnes ikke mens vinduet er åpent, så den tegnes når det lukkes
  // Bare bildene som finnes på PC-en, vises.
  const legg=(u,k)=>{const e=$('bvb')?.querySelector(`[data-bvt="${k}"]`);if(!e||!/^data:image\//.test(u))return;const i=new Image;i.src=u;i.alt='';e.replaceChildren(i)};
  desk.fs.readFile('steambilde:'+st.id).then(u=>{legg(u,'');if(!u)$('bvb')?.querySelector('[data-bvt=""]')?.closest('button').remove()}).catch(()=>{});
  for(const[k,t]of BVTYPER)desk.fs.readFile(`steambilde:${st.id}/${k}`).then(u=>{const b=$('bvb');if(!u||!b||!$('dlg').open||b.querySelector(`[data-bvt="${k}"]`))return;const e=document.createElement('button');e.type='button';e.dataset.do='bvtype';e.dataset.id=x.id+'|'+k;e.setAttribute('aria-pressed',valgt===k);e.innerHTML=`<span class="bi" data-bvt="${k}"></span>${t}`;e.dataset.nr=BVTYPER.findIndex(z=>z[0]===k);const etter=[...b.children].find(c=>c.dataset.nr>e.dataset.nr);b.insertBefore(e,etter||null);legg(u,k)}).catch(()=>{});
}
// Flytt og forstørr. Hver form har sitt eget utsnitt, og bildet selv endres aldri.
function bvFlytt(id,form='s'){
  const x=finnSpill(id);if(!x)return;VIST.set(x.id,x);const O=valgtFor(store.bildeform,x)||{},V={s:[...(O.s||[50,50,1])],l:[...(O.l||[50,50,1])]};let nå=form;
  const tegn=()=>{for(const b of $('dlg').querySelectorAll('[data-bvf]'))b.setAttribute('aria-pressed',b.dataset.bvf===nå);const r=$('bvr');r.className='bvr '+(nå==='s'?'staa':'ligg');const i=nå==='s'?staaBilde(x):spillBilde(x);if(i){const k=new Image;k.src=i.src;k.alt='';k.draggable=false;r.replaceChildren(k)}vis()},vis=()=>{const k=$('bvr').firstElementChild;if(k)k.style.cssText=utsnitt(V[nå]);$('bvz').value=V[nå][2]*100;$('bvz').style.setProperty('--p',(V[nå][2]-1)/2*100+'%')};
  $('dlg').innerHTML=`<div class="f bvv"><h2>Move and zoom</h2><div class="ss" role="group" aria-label="Shape"><button type="button" data-bvf="s">Cover</button><button type="button" data-bvf="l">Wide</button></div><div class="bvs"><div id="bvr" tabindex="0" role="img" aria-label="Drag the picture, or use the arrow keys"></div></div><label class="bvzl">Zoom<input type="range" id="bvz" class="skyv" min="100" max="300" step="5"></label><div class="end"><button class="bt" id="bvn">Reset</button><button class="bt" id="bva">Back</button><button class="bt bk" id="bvo">Save</button></div></div>`;
  for(const b of $('dlg').querySelectorAll('[data-bvf]'))b.onclick=()=>{nå=b.dataset.bvf;tegn()};const r=$('bvr'),mot=(dx,dy)=>{const v=V[nå];v[0]=Math.max(0,Math.min(100,v[0]-dx));v[1]=Math.max(0,Math.min(100,v[1]-dy));vis()};let d=null;
  r.onpointerdown=e=>{d=[e.clientX,e.clientY];r.setPointerCapture(e.pointerId)};r.onpointermove=e=>{if(!d)return;const w=r.getBoundingClientRect(),z=V[nå][2];mot((e.clientX-d[0])/w.width*100/z*1.6,(e.clientY-d[1])/w.height*100/z*1.6);d=[e.clientX,e.clientY]};r.onpointerup=r.onpointercancel=()=>d=null;
  r.onkeydown=e=>{const p={ArrowLeft:[4,0],ArrowRight:[-4,0],ArrowUp:[0,4],ArrowDown:[0,-4]}[e.key];if(p){e.preventDefault();mot(...p)}};$('bvz').oninput=e=>{V[nå][2]=e.target.value/100;vis()};
  $('bvn').onclick=()=>{V[nå]=[50,50,1];vis()};$('bva').onclick=()=>bvVindu(id);$('bvo').onclick=()=>{if(venterPåFil())return;const y=finnSpill(id)||x,N={};for(const k of['s','l'])if(V[k].join()!=='50,50,1')N[k]=V[k].map(v=>Math.round(v*100)/100);bvSett('bildeform',y,Object.keys(N).length?N:undefined);save();draw();bvVindu(id)};tegn();if(!$('dlg').open)$('dlg').showModal();
}
/* Snarveien. Bildet er omslaget, beskåret til en firkant. */
async function lsIkon(x){
  try{const i=staaBilde(x)||motiv(x.m||x.n,spillSti(x))[0];if(!i)return'';const c=document.createElement('canvas'),g=c.getContext('2d'),w=i.naturalWidth,h=i.naturalHeight,s=Math.min(w,h);c.width=c.height=256;g.imageSmoothingQuality='high';g.drawImage(i,(w-s)/2,(h-s)*.3,s,s,0, 0,256, 256);return c.toDataURL('image/png')}catch{return''}
}
async function lsLag(x,hvor,bytt=false){
  if(demo)return say('In the app on your PC, you get a shortcut now.');const sted=hvor==='start'?'the Start menu':'your desktop',e=x.v||{};
  try{const s=await desk.fs.readFile('snarvei:'+JSON.stringify({id:x.id,n:x.n,hvor,bytt,bilde:await lsIkon(x),...(e.b==='Steam'?{steam:e.id}:e.b==='Epic'?{epic:e.id}:{})}));
    if(s==='finnes')return box('Replace the shortcut?',`<p class="m">There is already a shortcut called ${esc(x.n)} on ${sted}.</p><div class="end"><button class="bt" data-do="close">Cancel</button><button class="bt bk" data-do="snbytt" data-id="${esc(x.id)}|${hvor}">Replace</button></div>`);
    say(s==='ok'?`${x.n} is on ${sted}.`:'Restart MAYA once, and try again.')}catch(f){say('Couldn’t make the shortcut: '+grunn(f))}
}
const lsMeny=x=>meny(['Create shortcut',['monitor','On the desktop',()=>lsLag(x,'skrivebord')],['layout-grid','In the Start menu',()=>lsLag(x,'start')]],smSist.left,smSist.top);
/* Tre steg etter Play: butikken har fått beskjeden, spillet laster, og vinduet er åpent. */
const stFerdig=new Map;
function stSteg(x){
  const t=START.get(x.id),k=kjorer(x),nå=Date.now(),f=stFerdig.get(x.id),b=x.v?.b||'Started';if(x.v?.b==='HoYoPlay'||!own||!child)return'';
  if(f&&nå-f<8e3&&k){setTimeout(soft,8100-(nå-f));return stRad(b,2)}if(f&&nå-f>=8e3)stFerdig.delete(x.id);if(!t||nå-t>12e4)return'';return stRad(b,1);
}
const stRad=(b,n)=>`<div class="stg" role="status">${[b,'Loading','Ready'].map((t,i)=>`<span class="${i<n||n===2?'stf':i===n?'stn':''}">${i<n||n===2?ic('check'):'<i></i>'}<em>${t}</em></span>`).join('')}</div>`;
/* Steam sier fra i sine egne filer når et spill venter på en oppdatering. */
const nyttInn=x=>x.s==='ok'&&x.v?.b==='Steam'&&x.v.o>0,opTekst=x=>x.v.o>.01?`Update, ${x.v.o<1?`${nf(Math.round(x.v.o*1000))} MB`:`${nf(x.v.o,1)} GB`}`:'An update is waiting';
/* Når du er ferdig med et spill, kan plassen frigjøres med det samme. Butikken spør først, og spørsmålet om neste spill venter til du er tilbake. */
const ffPlass=n=>{const x=medNavn(n);return x.s==='ok'&&x.v?.b&&!kjorer(x)?`<label class="ffp"><input type="checkbox" id="ffp"><span>Free up ${x.gb>=1?gbTekst(x.gb):'the space'} too<span class="m">${x.v.b==='Xbox'?'Windows settings open, and you uninstall it there':`${x.v.b} opens, and you uninstall it there`}</span></span></label>`:''};
function ffVent(x){const t=Date.now(),f=()=>{if(Date.now()-t<1500)return;removeEventListener('focus',f);if(Date.now()-t<36e5&&!$('dlg').open&&!playing())nesteSpill(x,()=>{})};addEventListener('focus',f)}
const BVBDO={bvtype:v=>{const i=v.lastIndexOf('|'),x=finnSpill(v.slice(0,i)),k=v.slice(i+1);if(!x||venterPåFil())return;const f=egetBilde(x);if(f){store.bilder=utenNavn(store.bilder,x);desk.fs.writeFile(`${DIR}/${f}`,'','utf8').catch(()=>{})}bvSett('bildetype',x,k||undefined);bvSett('bildeform',x);save();draw();bvVindu(x.id)},
  bvfarge:v=>{const i=v.lastIndexOf('|'),x=finnSpill(v.slice(0,i));if(!x||venterPåFil())return;bvSett('sfarge',x,v.slice(i+1)||undefined);save();draw();bvVindu(x.id)},bvflytt:id=>bvFlytt(id),bvvekk:id=>{BDO.bbildevekk(id);bvVindu(id)},snbytt:v=>{const[h]=v.split('|').slice(-1),x=finnSpill(v.slice(0,-h.length-1));$('dlg').close();if(x)lsLag(x,h,true)}};
