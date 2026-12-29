/* Slå sammen to spill, åpne mappen til et spill, og legg et spill i menyen. Settes inn foran start.js av build.py. */
// store.samme={navnet som måles: spillet det hører til}. Timer som måles senere, havner på det samme spillet.
const sammeSom=n=>has(store.samme||{},n)?store.samme[n]:n;
// Flytter alt som er målt på ett navn, over til et annet. Brukes også når appen lærer det riktige navnet på et spill.
function flyttSpill(s,g,n){bibGlemTid();
  for(const k in s.days){const a=s.days[k]?.a;if(a&&has(a,g)){a[n]=(has(a,n)?a[n]:0)+a[g];delete a[g]}const t=s.days[k]?.t;if(t&&has(t,g)){const u=t[n]||={};for(const h in t[g])u[h]=(u[h]||0)+t[g][h];delete t[g]}const q=s.days[k]?.mp;if(q&&has(q,g)){q[n]=(has(q,n)?q[n]:0)+q[g];delete q[g]}}
  bossFlytt(s,g,n);krigFlytt(s,g,n);loggFlytt(s,g,n);pzFlytt(s,g,n);gqFlytt(s,g,n);drnNavn(s,g,n);sgFlytt(s,g,n);for(const x of s.sess)if(x?.n===g)x.n=n;nyttSpillnavn(s,g,n);for(const x of s.egettall||[])if(x?.hva==='a:'+g)x.hva='a:'+n;tpBytt(s,g,n);oqBytt(s,g,n);if(Array.isArray(s.linjetall))s.linjetall=s.linjetall.map(x=>String(x).startsWith(`t|a:${g}|`)?x.replace(`t|a:${g}|`,()=>`t|a:${n}|`):x);if(has(s.apps,g)){const a=s.apps[g],b=s.apps[n]||=a;if(b!==a&&a&&b){if(b.sf===undefined&&a.sf!==undefined)b.sf=a.sf;if(Array.isArray(a.bid))b.bid=[...new Set([...(Array.isArray(b.bid)?b.bid:[]),...a.bid])]}delete s.apps[g]}if(s.mestbort&&has(s.mestbort,g)){s.mestbort={...s.mestbort,[n]:s.mestbort[g]};delete s.mestbort[g]}
}
// Timene før MAYA som ikke kom fra Steam. Er de skrevet inn på et Steam-spill før timene er hentet, er det Steam sine timer, og de byttes ut når de hentes.
const egneTimer=x=>{const n=foer(x.m)?x.m:x.n;return store.steam?.includes(n)?haand(n):!store.steam&&x.k.some(e=>e.b==='Steam')?0:foer(n)};
const kanSlaas=(a,b)=>!!a&&!!b&&a.id!==b.id;
function slaaSammen(a,b){
  const før=structuredClone(store),n=b.m||b.n,G=[...new Set([a.m,a.n,...a.k.map(e=>e.n)])].filter(g=>g&&g!==n),f=foer(a.m)||foer(a.n),g=foer(b.m)||foer(b.n),s=store,h=egneTimer(a)+egneTimer(b),stoppet=vsAv(n);
  s.samme={...s.samme};delete s.samme[n];for(const k in s.samme)if(G.includes(s.samme[k]))s.samme[k]=n;for(const x of G)s.samme[x]=n;
  mkSplitt(()=>{for(const x of G)flyttSpill(s,x,n)});if(!stoppet)vsPaa(n);if(b.n!==n&&has(s.foer||{},b.n))delete s.foer[b.n];if(f+g>0)s.foer={...s.foer,[n]:f+g};if(s.haand||h){s.haand={...s.haand};for(const x of[...G,n,b.n])delete s.haand[x];if(h)s.haand[n]=h}
  koSammen(s,[...G,b.n,n],n);for(const x of s.fullfort||[])if(G.some(q=>likt(q)===likt(x.n)))x.n=navnEkte(n);
  if(has(s.apps,n)&&s.apps[n].c==='Annet')s.apps[n]={...s.apps[n],c:'Spill',u:1};
  cur=null;undone=()=>{store=før;cur=null;oqSend()};save();draw();say(`${visX(a)} is now part of ${visX(b)}.`,true);
}
function slaaSkjema(a,b){
  $('dlg').innerHTML=`<form id="slf"><h2>Merge two games?</h2><div class="slp"><span>${spillIko(a)}<b class="el">${esc(visX(a))}</b><span class="m">${spillTimer(a)}</span></span>${ic('chevron-right')}<span>${spillIko(b)}<b class="el">${esc(visX(b))}</b><span class="m">${spillTimer(b)}</span></span></div><p class="m">They become one game called ${esc(visX(b))}, with ${timerTekst(a.min+b.min)} in total. Time you play in either one is counted there from now on. They can’t be split again later.</p><div class="end"><button type="button" class="bt" data-do="close">Cancel</button><button class="bt bk">Merge</button></div></form>`;
  $('slf').onsubmit=e=>{e.preventDefault();$('dlg').close();const x=finnSpill(a.id),y=finnSpill(b.id);if(kanSlaas(x,y)&&!venterPåFil())slaaSammen(x,y)};$('dlg').showModal();
}
const timerTekst=m=>m<1?'no time':m<600?dur(m):heleTimer(m);
// Mappen spillet ligger i: den butikken oppgir, ellers der programfilen ligger.
const spillMappe=x=>{const d=x.v?.s==='ok'&&x.v.d||x.k.find(e=>e.s==='ok'&&e.d)?.d||spillSti(x).replace(/\\[^\\]*$/,'');return/^[a-z]:\\[^"<>|?*]*$/i.test(d)?d:''};
function aapneMappe(x){const d=spillMappe(x);if(!d)return;if(demo)return say('In the app on your PC, the folder would open now.');desk.childProcess.spawn('explorer.exe',[d]).on('error',e=>say('Couldn’t open the folder: '+grunn(e)))}
// Et spill i menyen er en snarvei med adressen spill:<navn>. Den starter spillet slik Play gjør.
function spillLenke(x){
  const g=night()||'Games',u='spill:'+(x.m||x.n);if(store.links.some(l=>l.g===g&&/^spill:/.test(l.u)&&navnene(x).includes(likt(l.u.slice(6)))))return say(`${visX(x)} is already in the menu.`);
  const l={id:uid(),n:navnEkte(x.m||x.n),u,g},I=store.links.map((l,i)=>l.g===g?i:-1).filter(i=>i>=0);store.links.splice(I.length>5?I[5]:store.links.length,0,l);undone=()=>{store.links=store.links.filter(y=>y.id!==l.id)};save();draw();say(`${visX(x)} is in the menu.`,true);
}
const startLenke=l=>{const x=medNavn(l.u.slice(6));x.v&&x.s==='ok'?startSpill(x):say(`${l.n} isn’t installed.`)};
