/* Køen ved siden av Lyrics (Mathias valgte mu-ko A 2.1.2027): knappen Queue i musikklinjen åpner en boks med det som kommer, og der flytter og fjerner du sanger. Settes inn etter spilleliste.js av build.py. */
// Knappen vises bare når MAYA styrer køen. Raden er den samme som i sangpanelet (lstKoRad i spilleliste.js). KVID er den du drar: {i: raden, y: der du tok tak, til: plassen, eller null til du har flyttet den}.
let kviApen=false,kviVist='',KVID=null;
// Under Played ligger de siste sangene, også når MAYA ikke styrer køen. Da er det alt boksen viser.
let kviPlayed=false,kviFraKo=false;const KVISISTE=20,kviSpilt=()=>!lstKo()||kviPlayed;
// De nyeste avspillingene, uten å lage hele listen med alle sangene (msAlle). Knappen tegnes alt ved start.
const kviNyeste=n=>{const S=store.lytt||[],D=store.days,t=Date.now(),nå=key(t);let R=[];for(const k of Object.keys(D).sort().reverse()){if(k>nå||!D[k].ly)continue;R=[...lyDag(k,Infinity).filter(x=>S[x.i][0]&&x.s*1e3<=t).map(x=>({...x,k,t:S[x.i][0],a:S[x.i][1],al:S[x.opprinnelig]?.[3]||S[x.i][3]})),...R];if(R.length>=n)break}return R.slice(-n)};
const kviSiste=()=>{const P=hiFull(kviNyeste(KVISISTE*12)).filter(x=>x.t&&x.a),R=hiRader(P);if(R.length&&MUS&&MUS.s!=='stopp'&&sangNaa(R.at(-1).x.a,R.at(-1).x.t))R.pop();return R.slice(-KVISISTE).reverse().map(r=>r.x)};
const kviSRad=x=>{const d=lstData(x),n=esc(x.t);return`<li>${omsl(x.a,x.al||x.t)}<div>${sangL(x,true)}<small class="el">${artLenke(x.a)}</small></div><span class="m">${klok(x.s*1e3)}</span><button class="bt ikon" data-do="lstpluss" data-id="${d}" aria-haspopup="menu" aria-label="Add ${n} to a playlist" title="Add to playlist">${lstI([x.t,x.a]).length?lstHakeI():ic('plus')}</button>${lstKan()?`<button class="bt ikon" data-do="lstsang" data-id="${d}" aria-label="Play ${n} again" title="Play again">${ic('play')}</button>`:''}</li>`};
// Sangene fra en tidligere dag står under navnet på dagen, så klokkeslettet ikke ser ut som i dag.
const kviDager=S=>{const D=new Map;for(const x of S){const d=nearT(x.s*1e3);D.has(d)?D.get(d).push(x):D.set(d,[x])}return[...D].map(([d,L])=>`${d==='Today'?'':`<h4 class="el">${d}</h4>`}<ul>${L.map(kviSRad).join('')}</ul>`).join('')};
const kviHode=(h,kn='')=>`<div class="kvih">${lstKo()?`<div class="ss" role="group" aria-label="Show">${[['','Next'],['1','Played']].map(([k,t])=>`<button data-do="kvivis" data-id="${k}" aria-pressed="${kviPlayed===!!k}">${t}</button>`).join('')}</div>`:h?`<h3>${h}</h3>`:''}${kn}</div>`;
const kviKan=()=>lstKo()||!!kviSiste().length;
const kviAlle=()=>[...(LSTS.ko||[]).map(([q,t,a,al,fra])=>({q,s:[t,a,al],fra})),...(LSTS.nx||[]).map(s=>({s:s.slice(0,3),e:s[3]}))];
function kviTegn(){
  let e=$('kobo');if(kviApen&&kviFraKo&&!lstKo()&&!kviPlayed)kviApen=false;kviFraKo=lstKo();const vis=kviApen&&kviKan();if(!vis){if(kviApen&&!lstGaar())kviApen=false;if(e&&!e.hidden){const f=e.contains(document.activeElement);e.hidden=true;e.replaceChildren();kviVist='';KVID=null;if(f)$('kok')?.focus({preventScroll:true})}return}
  if(KVID)return;if(!e){e=document.createElement('div');e.id='kobo';e.tabIndex=-1;e.setAttribute('role','dialog');e.hidden=true;document.body.append(e);toppSe.observe(e)}
  const ko=LSTS.ko||[],nx=LSTS.nx||[],l=lstMed(LSTS.liste),sp=kviSpilt(),S=sp?kviSiste():[],re=LSTS.re&&LSTS.re!=='None',et=re?-1:nx.findIndex(x=>x[3]),egne=et<0?nx:nx.slice(0,et),etter=et<0?[]:nx.slice(et),nk=JSON.stringify(sp?[lstKo(),S.map(x=>[x.i,x.s,lstI([x.t,x.a]).length>0])]:[ko,nx,l?.n,LSTS.re,LSTS.gjemt,store.lstetter]);kviPlass(e);e.setAttribute('aria-label',sp?'Just played':'Queue');if(nk===kviVist&&!e.hidden)return;kviVist=nk;
  const b=document.activeElement?.closest?.('#kobo [data-kvd]')?.dataset.kvd,i0=ko.length,rad=(x,i,q)=>lstKoRad(x,q||'n'+lstNk(x),q,`<button class="kvd" data-kvd="${i}" aria-label="Move ${esc(x[0]||'the song')}" title="Drag to move">${ic('grip-vertical')}</button>`),y=e.scrollTop;
  e.innerHTML=sp?`<div class="spnx">${kviHode('Just played','<button class="bt" data-do="kvihist">Open History</button>')}${kviDager(S)}</div>`:`<div class="spnx">${kviHode('')}${ko.length||egne.length?`<h3>${ko.length||!l?'Next':'From '+esc(l.n)}</h3>`:''}${ko.length?`<ul>${ko.map(([q,...x],i)=>rad(x,i,q)).join('')}</ul>`:''}${ko.length&&egne.length?`<h4 class="el">${l?'From '+esc(l.n):'After that'}</h4>`:''}${egne.length?`<ul>${egne.map((x,i)=>rad(x,i0+i)).join('')}</ul>`:''}${LSTS.gjemt?`<p class="m kvgj">${nf(LSTS.gjemt)} more from the list</p>`:''}${ko.length||nx.length?'':`<h3>${LSTS.re==='Track'?'This song plays again':'Nothing is next'}</h3>`}${re?'':`<div class="kvet"><h3 id="kvett">Keep playing</h3>${kviBryter()}</div>${etter.length?`<ul>${etter.map((x,i)=>rad(x,i0+egne.length+i)).join('')}</ul>`:''}`}</div>`;
  e.hidden=false;e.scrollTop=y;settAlbum();if(b!==undefined)kviFokus(b);
}
// Boksen står over linjen, med høyre kant der knappene slutter.
function kviPlass(e=$('kobo')){if(!e)return;const l=$('slin');e.style.bottom=(l.hidden?0:l.offsetHeight)+12+'px'}
const kviFokus=i=>(document.querySelector(`#kobo [data-kvd="${i}"]`)||$('kobo'))?.focus({preventScroll:true});
function kviLukk(){if(!kviApen)return;kviApen=false;tegnStatus();kviTegn()}
// Er noen av sangene fra lista gjemt, er plassen til dem etter den en annen for sangko.js enn i boksen.
const kviSanne=n=>{const N=LSTS.nx||[],e=N.findIndex(x=>x[3]);return e>=0&&n>=e?n+(LSTS.gjemt||0):n};
const kviBryter=()=>`<input type="checkbox" class="sw" role="switch" id="kvetter" aria-labelledby="kvett" ${store.lstetter===false?'':'checked'}>`;
// Bryteren er den samme som «Keep the music going» i Settings. Slås den på eller av mens noe spiller, følger køen med en gang.
function kviEtter(){
  if(!lstKo())return;const nx=(LSTS.nx||[]).filter(x=>!x[3]).map(x=>x.slice(0,3)),l=lstMed(LSTS.liste),S=lstEtter(l?.s?.length?l.s:[[LSTS.t,LSTS.a,LSTS.al||''],...nx].filter(x=>x[0]&&x[1]));
  /* Med repeat på vises de ikke, men sangko.js må vite det til den slås av. */lstNr0++;if(!LSTS.re||LSTS.re==='None')LSTS={...LSTS,nx:[...nx,...S.slice(0,Math.max(4,12-nx.length)).map(x=>[...x.slice(0,3),1])],gjemt:S.length?LSTS.gjemt||0:0};kviTegn();if(page==='musikk')draw();desk.fs.writeFile('sangkostyr:','etter '+JSON.stringify(S),'utf8').catch(()=>{}).then(()=>{clearTimeout(lstT);lstT=setTimeout(lstSjekk,150)});
}
document.addEventListener('change',e=>{
  const i=e.target.id;if(i==='lstetter')return queueMicrotask(kviEtter);if(i!=='kvetter')return;if(venterPåFil()){kviVist='';return kviTegn()}
  if(e.target.checked)delete store.lstetter;else store.lstetter=false;save();kviEtter();kviTegn();$('kvetter')?.focus({preventScroll:true});
});
// Flytter rad i til plass p, der p er mellomrommet du slipper i. Sanger du har lagt i køen, blir i køen. En sang fra lista kan legges opp i den, og med over blir den det når du slipper rett over overskriften.
function kviFlytt(i,p,over){
  const A=kviAlle(),K=(LSTS.ko||[]).length,x=A[i];if(!x||p<0||p>A.length)return-1;if(lstForan()){say('The queue can’t be changed while a game is in front.');return-1}
  const ko=[...(LSTS.ko||[])],nx=[...(LSTS.nx||[])];
  if(i<K){const til=Math.min(p>i?p-1:p,K-1);if(til===i)return-1;ko.splice(til,0,...ko.splice(i,1));lstKoEndre({flytt:x.q,til},ko);return til}
  const n=i-K,navn=(x.s[0]||'')+'\n'+(x.s[1]||'');if(K&&(p<K||p===K&&over)){const q='q'+Date.now().toString(36)+(lstQNr++).toString(36);nx.splice(n,1);ko.splice(p,0,[q,...x.s,1]);lstKoEndre({flytt:kviSanne(n),til:p,ko:1,q,n:navn},ko,nx);return p}
  const m=Math.max(0,p-K),til=m>n?m-1:m;if(til===n)return-1;const r=nx.splice(n,1)[0].slice(),før=nx[til-1],nest=nx[til];if(før?.[3])r[3]=1;else if(nest&&!nest[3])r.length=3;const S=kviSanne(n),T=kviSanne(til);nx.splice(til,0,r);lstKoEndre({flytt:S,til:T,n:navn},ko,nx);return K+til;
}
const kviMaal=y=>{const R=[...document.querySelectorAll('#kobo li')],h=document.querySelector('#kobo h4')?.getBoundingClientRect();let p=R.findIndex(r=>{const b=r.getBoundingClientRect();return y<b.y+b.height/2});if(p<0)p=R.length;return{R,p,over:!!h&&y<h.y+h.height/2}};
// Radene slik de sto da du tok tak. Går musikken videre imens, er listen en annen når du slipper, så sangen og plassen finnes igjen på det de er, ikke på nummeret.
const kviNk=()=>{const N=new Map;return kviAlle().map(x=>{if(x.q)return'q'+x.q;const k='n'+lstNk(x.s),n=N.get(k)||0;N.set(k,n+1);return k+'\n'+n})};
function kviSlippPaa({i,S,K},p,over){
  const N=kviNk(),K1=(LSTS.ko||[]).length,ko=p<K||K>0&&p===K&&over,finn=(a,b)=>{for(let j=a;j<b;j++){const n=j===i?-1:N.indexOf(S[j]);if(n>=0)return n}return-1},n=finn(p,ko?K:S.length);return kviFlytt(N.indexOf(S[i]),n>=0?n:ko?K1:N.length,ko);
}
// Streken viser hvor sangen havner. En sang fra køen stopper på den siste plassen i køen.
function kviMerk(y){const{R,p,over}=kviMaal(y),d=KVID,K=d.K,q=d.i<K?Math.min(p,K):p,slutt=q===R.length||K&&q===K&&(d.i<K||over);d.til=q;d.over=over;R.forEach((r,j)=>{r.classList.toggle('dras',j===d.i);r.classList.toggle('her',!slutt&&j===q);r.classList.toggle('sist',!!slutt&&j===q-1)})}
document.addEventListener('pointerdown',e=>{const b=e.target.closest?.('#kobo [data-kvd]');if(b&&!e.button){e.preventDefault();b.focus({preventScroll:true,focusVisible:false});KVID={i:+b.dataset.kvd,S:kviNk(),K:(LSTS.ko||[]).length,y:e.clientY,til:null};b.setPointerCapture(e.pointerId);return}
  if(kviApen&&!e.target.closest?.('#kobo,#slin,#smeny,#msg,#tip'))kviLukk()});
document.addEventListener('pointermove',e=>{if(!KVID||KVID.til===null&&Math.abs(e.clientY-KVID.y)<5)return;const b=$('kobo').getBoundingClientRect(),v=e.clientY>b.bottom-30?10:e.clientY<b.top+30?-10:0;if(v)$('kobo').scrollTop+=v;kviMerk(e.clientY)});
const kviSlipp=e=>{const d=KVID;KVID=null;if(!d)return;for(const r of document.querySelectorAll('#kobo li'))r.classList.remove('dras','her','sist');if(d.til!==null&&e.type==='pointerup'){const{p,over}=kviMaal(e.clientY),n=kviSlippPaa(d,p,over);if(n>=0){kviTegn();return}}kviTegn()};
document.addEventListener('pointerup',kviSlipp);document.addEventListener('pointercancel',kviSlipp);
document.addEventListener('keydown',e=>{
  if(!kviApen||$('dlg').open||$('smeny'))return;const b=e.target.closest?.('#kobo [data-kvd]'),d={ArrowUp:-1,ArrowDown:1}[e.key];
  if(e.key==='Escape'&&e.target.closest?.('#kobo,#kok,body')&&!e.target.closest('input,textarea')){if(KVID){KVID=null;kviVist='';return kviTegn()}e.preventDefault();e.stopImmediatePropagation();const f=$('kobo').contains(document.activeElement);kviLukk();if(f)$('kok')?.focus({preventScroll:true});return}
  if(!b||!d)return;e.preventDefault();const i=+b.dataset.kvd,K=(LSTS.ko||[]).length,n=d<0&&i===K&&K?kviFlytt(i,K,true):kviFlytt(i,d<0?i-1:i+2);if(n>=0){kviTegn();kviFokus(n)}
},true);
addEventListener('resize',()=>kviPlass());
const kviKnapp=()=>{const k=lstKo(),n=k?'Queue':'Played';return kviKan()?`<button class="mzy" id="kok" data-do="kviapne" aria-pressed="${kviApen}" aria-label="${n}" title="${n}">${ic(k?'list':'history')}<span>${n}</span></button>`:''};
const KVIDO={kvivis:k=>{kviPlayed=!!k;kviTegn();document.querySelector('#kobo .ss [aria-pressed=true]')?.focus({preventScroll:true})},kvihist:()=>{const x=kviSiste()[0];kviLukk();muFane='muhist';if(x)HIDO.hitil(x.k+'|'+x.s);if(page!=='musikk'||muDyp())location.hash='musikk'},kviapne:()=>{if(kviApen)return kviLukk();kviApen=true;kviPlayed=false;tegnStatus();kviTegn();$('kobo')?.focus({preventScroll:true})}};
