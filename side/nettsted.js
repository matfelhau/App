/* Egne nettsteder: et nettsted du velger, får sin egen rad i stedet for å telle som nettleseren. Teksten på ikonet ved klokka står også her. Settes inn foran start.js av build.py. */
// store.nettsted=[{n: navnet, fra: når det ble lagt til, b: nettleseren det sist ble sett i}].
// Måleskriptet får navnene i nettsteder.txt og sender bare navnet tilbake. Tittelen på vinduet forlater aldri skriptet. En linje med ? foran er navnet du holder på å skrive.
const NSFORSLAG=['Wikipedia','GitHub','Gmail','Stack Overflow'],NSMAKS=10;
const nsAlle=()=>store.nettsted||[],nsFinn=n=>nsAlle().find(x=>x.n.toLowerCase()===String(n).toLowerCase()),nsHar=n=>!!nsFinn(n);
const nsRent=v=>String(v).replace(/\s+/g,' ').trim().replace(/^\?+/,'').slice(0,40);
let nsProv='',nsSettI='',nsSendt=null;
function nsSkriv(alt){const t=[...new Set([...nsAlle().map(x=>x.n),...ktNett]),...(nsProv?['?'+nsProv]:[])].join('\n');if(t===nsSendt&&!alt)return;nsSendt=t;return desk.fs.writeFile(DIR+'/nettsteder.txt',t).catch(()=>{nsSendt=null})}
function renskNettsted(s){
  if(s.nettsted===undefined)return;const S=new Set(Object.keys(TAGS).map(x=>x.toLowerCase()));
  s.nettsted=(Array.isArray(s.nettsted)?s.nettsted:[]).filter(x=>x&&typeof x.n==='string').map(x=>({n:nsRent(x.n),fra:Number.isFinite(x.fra)?x.fra:0,...(typeof x.b==='string'&&x.b?{b:x.b.slice(0,80)}:{})})).filter(x=>x.n&&!S.has(x.n.toLowerCase())&&S.add(x.n.toLowerCase())).slice(0,NSMAKS);
  if(!s.nettsted.length)delete s.nettsted;
}
// Hver måling: hvilken nettleser nettstedet var åpent i, og om navnet i vinduet er sett.
function nsSett(m){
  const x=m.t&&nsFinn(m.t);if(x){const b=who({...m,t:''})?.[0];if(b&&b!==x.b){x.b=b;dirty=true}}
  if(nsProv&&m.kn===nsProv&&!nsSettI){nsSettI=who({...m,t:''})?.[0]||'your browser';nsTegn()}
  nsSkriv();
}
const erNettleser=n=>catOf(n)!=='Spill'&&KIND.Nett.test(String(store.apps[n]?.p||'').split('\\').pop().replace(/\.exe$/i,'').toLowerCase())||/^(Google Chrome|Microsoft Edge|Firefox|Mozilla Firefox|Brave Browser|Opera Internet Browser|Vivaldi|Arc|Zen)$/i.test(n);
/* ---------- Menyen og raden som er åpen ---------- */
const nsValg=n=>nsHar(n)?[['undo-2','Stop counting on its own',()=>nsBort(n)]]:erNettleser(n)?[['globe','Count a website on its own',()=>nsNy(n)]]:[];
function nsMer(n){
  const x=nsFinn(n);if(x)return`<div class="nsm"><span class="m">Counts on its own since ${lav(near(-until(key(x.fra))))} at ${new Date(x.fra).toLocaleTimeString("en-GB",{hour:"2-digit",minute:"2-digit"})}</span><button class="bt" data-do="nsbort" data-id="${esc(n)}">Stop counting on its own</button></div>`;
  return erNettleser(n)?`<div class="nsm"><button class="bt" data-do="nsny" data-id="${esc(n)}">${ic('globe')}Count a website on its own</button></div>`:'';
}
/* ---------- Vinduet ---------- */
// Hva som er galt med navnet. Er det sett i vinduet nå, er korte navn og navn med punktum i orden, som VG og FINN.no.
function nsFeil(v){
  const l=v.toLowerCase(),fast=[...Object.keys(TAGS),...ktNett].find(x=>x.toLowerCase()===l&&TAGS[x]!=='Spill'),q=likt(v);if(!v)return null;
  if(nsAlle().length>=NSMAKS)return{t:`You have ${NSMAKS} websites already. Stop counting one of them first.`};if(fast||nsHar(v))return{t:`${fast||nsFinn(v).n} already has its own row.`};
  if(Object.keys(store.apps).some(n=>catOf(n)==='Spill'&&(likt(n)===q||likt(navnEkte(n))===q))||bibliotek().some(x=>navnene(x).includes(q)))return{t:'That is one of your games. Pages about it would count as the site.'};
  const p=Object.keys(store.apps).find(n=>n.toLowerCase()===l);if(p)return{t:`${vis(p)} already has its own row.`};if(nsSettI)return null;
  if([...v].length<3)return{t:'Use at least 3 letters. A short name would match other pages.',se:true};
  const a=/^(?:https?:\/\/)?((?:[\w-]+\.)+)([a-z]{2,})(?:[/:?].*)?$/i.exec(v);if(a){const D=a[1].split('.').filter(Boolean),d=(D.length>1&&a[2].length===2&&/^(co|com|org|net|ac|gov)$/i.test(D.at(-1))?D.at(-2):D.at(-1)).toLowerCase();return{t:'Write the name, not the address.',se:true,d:NSFORSLAG.find(x=>x.toLowerCase().replace(/ /g,'')===d)||d[0].toUpperCase()+d.slice(1)}}
  return null;
}
function nsTegn(){
  const f=$('nsv');if(!f)return;const v=nsRent(f.value),e=nsFeil(v),l=v.toLowerCase();f.setAttribute('aria-invalid',!!e);$('nsok').disabled=!v||!!e;
  document.querySelectorAll('.nsf button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.id.toLowerCase()===l));
  $('nsst').className=e?'nss gal':nsSettI?'nss seen':'nss m';
  $('nsst').innerHTML=!v?'':e?esc(e.t)+(e.d?` Did you mean <button type="button" class="lnk" data-do="nsforslag" data-id="${esc(e.d)}">${esc(e.d)}</button>?`:''):nsSettI?`${ic('check')}MAYA sees it in ${esc(vis(nsSettI))} now.`:`${ic('eye')}Open the site now, so MAYA can check that its name is in the window.`;
}
const nsSkrevet=()=>{const v=nsRent($('nsv').value);if(v!==nsProv){nsProv=v;nsSettI='';nsSkriv()}nsTegn()};
function nsNy(b){
  nsProv=nsSettI='';const F=NSFORSLAG.filter(n=>!nsHar(n)&&!has(store.apps,n));
  skjema('Count a website on its own',`<p class="m">It gets its own row, and its time leaves ${esc(vis(b))}.</p><label class="sfl sflb">${ic('globe')}<input class="in" id="nsv" maxlength="40" autocomplete="off" spellcheck="false" placeholder="Name of the site, like Wikipedia" aria-label="Name of the site" aria-describedby="nsst"></label>${F.length?`<p class="m">Suggestions</p><div class="nsf">${F.map(n=>`<button type="button" class="bt" data-do="nsforslag" data-id="${esc(n)}" aria-pressed="false">${ico(n)}${esc(n)}</button>`).join('')}</div>`:''}<p id="nsst" class="nss m" aria-live="polite"></p>`,'Count on its own',()=>nsLagre(b));
  $('dlg').querySelector('.bk').id='nsok';$('nsv').oninput=nsSkrevet;$('nsv').focus();$('dlg').addEventListener('close',()=>{nsProv=nsSettI='';nsSkriv()},{once:true});nsTegn();
}
function nsLagre(b){
  const v=nsRent($('nsv').value);if(!v||nsFeil(v)||venterPåFil())return;const n=NSFORSLAG.find(x=>x.toLowerCase()===v.toLowerCase())||v,før=store.nettsted,sett=nsSettI||b;nsProv='';
  store.nettsted=[...nsAlle(),{n,fra:Date.now(),b:sett}];$('dlg').close();undone=()=>{nsTilbake(n,sett,før)};save();nsSkriv();draw();say(`${n} gets its own row from now on.`,true);
}
// Tiden nettstedet har fått, går til nettleseren den ble tatt fra.
function nsTilbake(n,b,L){if(b&&has(store.apps,n)){if(!has(store.apps,b))store.apps[b]={c:'Nett'};flyttSpill(store,n,b);delete store.apps[n]}if(L?.length)store.nettsted=L;else delete store.nettsted;cur=null;if(b&&pcProg()===n)history.replaceState(history.state,'',progAdr(b));nsSkriv()}
function nsBort(n){
  const x=nsFinn(n);if(!x)return;const b=x.b||'';
  const tilbake=angreNavn(store,b&&has(store.apps,x.n)?[x.n]:[],b,()=>nsTilbake(x.n,b,nsAlle().filter(y=>y!==x)));
  undone=()=>{tilbake();nsSkriv()};save();draw();say(b?`${x.n} is part of ${vis(b)} again.`:`${x.n} is no longer counted on its own.`,true);
}
const NSDO={nsny:nsNy,nsbort:nsBort,nsforslag:n=>{$('nsv').value=n;$('nsv').focus();nsSkrevet()}};
/* ---------- Teksten på ikonet ved klokka ---------- */
// Spillet som er åpent og tiden i det i dag, og så hele dagen. program/ kutter ved 60 tegn.
let trayNå='';
function trayHva(){
  if(store.off)return'Tracking is off';if(pauset)return'Tracking is paused';const g=aapentSpill(),D=store.days[key(Date.now())]?.a||{},alt=add(Object.keys(D).filter(n=>catOf(n)!==HIDE).map(n=>D[n]));
  if(alt<1)return'Tracking your time';if(!g)return`${dur(alt)} on the PC today`;const n=[...vis(g.n)],k=n.length>24?n.slice(0,23).join('').trim()+'…':n.join('');return`${k} ${dur(D[g.n]||0)}, PC ${dur(alt)} today`;
}
function trayTekst(){const t=trayHva();if(t===trayNå)return;trayNå=t;desk.tray.set({toolTip:t}).catch(()=>{})}
