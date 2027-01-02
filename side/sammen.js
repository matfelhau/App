/* Slå sammen to spill, åpne mappen til et spill, og legg et spill i menyen. Settes inn foran start.js av build.py. */
// store.samme={navnet som måles: spillet det hører til}. Timer som måles senere, havner på det samme spillet.
const sammeSom=n=>has(store.samme||{},n)?store.samme[n]:n;
// Flytter alt som er målt på ett navn, over til et annet. Brukes også når appen lærer det riktige navnet på et spill.
function flyttSpill(s,g,n){
  if(g===n)return;bibGlemTid();// Spill som alt er slått sammen med g, hører nå til n. Ellers gikk nye timer til et navn som ikke finnes.
  if(s.samme)for(const k in s.samme)if(s.samme[k]===g){if(k===n)delete s.samme[k];else s.samme[k]=n}
  for(const k in s.days){const a=s.days[k]?.a;if(a&&has(a,g)){a[n]=(has(a,n)?a[n]:0)+a[g];delete a[g]}const t=s.days[k]?.t;if(t&&has(t,g)){const u=t[n]||={};for(const h in t[g])u[h]=(u[h]||0)+t[g][h];delete t[g]}const q=s.days[k]?.mp;if(q&&has(q,g)){q[n]=(has(q,n)?q[n]:0)+q[g];delete q[g]}}
  bossFlytt(s,g,n);krigFlytt(s,g,n);loggFlytt(s,g,n);pzFlytt(s,g,n);gqFlytt(s,g,n);drnNavn(s,g,n);sgFlytt(s,g,n);for(const x of s.sess)if(x?.n===g)x.n=n;nyttSpillnavn(s,g,n);endrNavnBytt(s,g,n);for(const x of s.egettall||[])if(x?.hva==='a:'+g)x.hva='a:'+n;tpBytt(s,g,n);oqBytt(s,g,n);if(Array.isArray(s.linjetall))s.linjetall=s.linjetall.map(x=>String(x).startsWith(`t|a:${g}|`)?x.replace(`t|a:${g}|`,()=>`t|a:${n}|`):x);if(has(s.apps,g)){const a=s.apps[g],b=s.apps[n]||=a;if(b!==a&&a&&b){if(b.sf===undefined&&a.sf!==undefined)b.sf=a.sf;if(Array.isArray(a.bid))b.bid=[...new Set([...(Array.isArray(b.bid)?b.bid:[]),...a.bid])]}delete s.apps[g]}if(s.mestbort&&has(s.mestbort,g)){s.mestbort={...s.mestbort,[n]:s.mestbort[g]};delete s.mestbort[g]}
}
// Timene før MAYA som ikke kom fra Steam. Er de skrevet inn på et Steam-spill før timene er hentet, er det Steam sine timer, og de byttes ut når de hentes.
const egneTimer=x=>{const n=foer(x.m)?x.m:x.n;return store.steam?.includes(n)?haand(n):!store.steam&&x.k.some(e=>e.b==='Steam')?0:foer(n)};
const kanSlaas=(a,b)=>!!a&&!!b&&a.id!==b.id;
// Angre et navnebytte uten å spole målingen tilbake. Historikken kan ha vokst
// mens Undo sto på skjermen. Husk bare de navnene som faktisk blir flyttet.
function angreNavn(s,G,n,gjør){
  const samme=(a,b)=>JSON.stringify(a)===JSON.stringify(b),sett=(o,k,v)=>{if(v===undefined)delete o[k];else o[k]=v};
  const felt=({days,sess,lytt,sanger,...valg})=>valg,før=structuredClone(felt(s)),endret=[],dager=[],økter=[];
  const flyttes=o=>o&&G.some(g=>has(o,g)),plukk=o=>structuredClone(Object.fromEntries([...G,n].filter(k=>has(o,k)).map(k=>[k,o[k]])));
  for(const [k,d] of Object.entries(s.days)){
    for(const f of ['a','t','mp','o','v','mic','cam','f','aap','fs','l','lo','kl'])if(flyttes(d[f]))dager.push({k,f,fra:plukk(d[f])});
    if(G.includes(d.px?.r?.[0]))dager.push({k,f:'px',fra:structuredClone(d.px.r)})
  }
  for(const x of s.sess)if(G.includes(x.n)||flyttes(x.ap))økter.push({x,fra:structuredClone(x)});
  gjør();
  const etter=felt(s),utenApp=!has(før.apps,n),målt=()=>Object.values(s.days).reduce((t,d)=>t+(d.a?.[n]||0),0),start=utenApp?målt():0;
  for(const k of new Set([...Object.keys(før),...Object.keys(etter)])){
    if(!samme(før[k],etter[k]))endret.push([k,før[k],structuredClone(etter[k])])
  }
  for(const d of dager)d.til=structuredClone(d.f==='px'?s.days[d.k].px.r:s.days[d.k][d.f][n]);
  for(const o of økter)o.til=structuredClone(o.x.ap);
  // Det som er målt på det felles navnet etterpå, tilhører fortsatt det navnet.
  function tillegg(f,a,b,c){
    if(samme(b,c))return a;
    if(c===undefined)return c;
    if(f==='f'||f==='aap'){
      const nye=c.slice(b.length);
      if(c[b.length-1]>b.at(-1))nye.unshift(b.at(-1),c[b.length-1]);
      return loggSlaaI([...(a||[]),...nye],f==='f'?60:1)
    }
    if(f==='t'||f==='o')return tilMed(a||{},b,c);
    if(f==='v')return c;
    if(f==='fs'||f==='l'||f==='lo'||f==='kl'){
      const ant=f==='fs'?2:f==='l'?5:4,r=c.slice();
      for(let i=0;i<ant;i++)r[i]=(a?.[i]||0)+(c[i]-b[i]);
      if(f==='kl')r[4]=[...(a?.[4]||[]),...c[4].slice(b[4].length)];
      return r
    }
    return (a||0)+(c-b)
  }
  return ()=>{
    if(store!==s)return;
    // Målet kan ha vært et installert spill uten egen rad før sammenslåingen.
    const ny=utenApp&&målt()>start&&s.apps[n];
    for(const [k,a,b] of endret){
      // Mestringen regnes ut av spilletiden. Det fellesspillet nådde, gjelder ikke hvert av de to.
      if(k==='mester'&&s.mester){const m={...s.mester};for(const g of[...G,n])sett(m,g,has(a||{},g)?structuredClone(a[g]):undefined);sett(s,k,a||Object.keys(m).length?m:undefined);continue}
      sett(s,k,trefletting(a,b,s[k]))
    }
    if(ny&&!has(s.apps,n))s.apps[n]={c:ny.c};
    for(const {k,f,fra,til} of dager){
      const o=s.days[k]?.[f];if(!o)continue;
      if(f==='px'){if(samme(o.r,til))o.r=fra;continue}
      sett(o,n,tillegg(f,fra[n],til,o[n]));
      for(const g of G)if(has(fra,g)){
        // En siste måling under det gamle nettstedsnavnet kan komme fra vinduet som fortsatt er åpent.
        if(!has(o,g))o[g]=fra[g];
        else if(f==='f'||f==='aap')o[g]=loggSlaaI([...fra[g],...o[g]],f==='f'?60:1);
        else if(f==='t'||f==='o')o[g]=tilMed(fra[g],{},o[g]);
        else if(typeof o[g]==='number')o[g]=f==='v'?Math.max(fra[g],o[g]):fra[g]+o[g]
      }
    }
    // seen kan ha forlenget en omdøpt økt i stedet for å lage en ny.
    // Del av bare forlengelsen, ellers får den gamle økten også de nye minuttene.
    let delt=false;
    for(const {x,fra,til} of økter){
      if(fra.n!==x.n&&x.m>fra.m){
        const b=(x.b||[]).slice(fra.b?.length||0),mu=(x.mu||[]).slice(fra.mu?.length||0);
        const y={n:x.n,s:b[0]?.[0]===fra.e?b.shift()[1]:fra.e,e:x.e,m:x.m-fra.m,b};
        if(mu.length)y.mu=mu;
        if(x.ap)y.ap=tilMed({},til,x.ap);
        s.sess.push(y);delt=true;
        for(const k of ['m','e','b','mu','ap','j'])sett(x,k,fra[k])
      }else if(til)x.ap=tilMed(fra.ap||{},til,x.ap||{});
      x.n=fra.n
    }
    if(delt)s.sess.sort((a,b)=>a.s-b.s);
    bibGlemTid();cur=null
  }
}
// Selve sammenslåingen: alt på navnene G følger med over til n. husk: navnene måles på det samme spillet også senere.
function slaaInn(s,a,n,husk=true,b={m:n,n,k:[]}){
  const G=[...new Set([a.m,a.n,...a.k.map(e=>e.n)])].filter(g=>g&&g!==n),f=foer(a.m)||foer(a.n),g=foer(b.m)||foer(b.n),h=egneTimer(a)+egneTimer(b),stoppet=vsAv(n),sti=s.apps[a.m]?.p;
  s.samme={...s.samme};delete s.samme[n];for(const k in s.samme)if(G.includes(s.samme[k]))s.samme[k]=n;if(husk)for(const x of G)s.samme[x]=n;if(!Object.keys(s.samme).length)delete s.samme;
  mkSplitt(()=>{for(const x of G)flyttSpill(s,x,n)});if(!stoppet)vsPaa(n);if(b.n!==n&&has(s.foer||{},b.n))delete s.foer[b.n];if(f+g>0)s.foer={...s.foer,[n]:f+g};if(s.haand||h){s.haand={...s.haand};for(const x of[...G,n,b.n])delete s.haand[x];if(h)s.haand[n]=h}
  koSammen(s,[...G,b.n,n],n);for(const x of s.fullfort||[])if(G.some(q=>likt(q)===likt(x.n)))x.n=navnEkte(n);
  if(has(s.apps,n)){if(husk&&sti&&!s.apps[n].p)s.apps[n].p=sti;if(s.apps[n].c==='Annet')s.apps[n]={...s.apps[n],c:'Spill',u:1}}
}
function slaaSammen(a,b){
  const n=b.m||b.n,G=[...new Set([a.m,a.n,...a.k.map(e=>e.n)])].filter(g=>g&&g!==n),s=store,tilbake=angreNavn(s,G,n,()=>slaaInn(s,a,n,true,b));
  cur=null;undone=()=>{tilbake();oqSend()};save();draw();endrFlyttet();say(`${visX(a)} is now part of ${visX(b)}.`,true);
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
  const u='spill:'+(x.m||x.n);if(festede().some(l=>erSpill(l)&&navnene(x).includes(likt(l.u.slice(6)))))return say(`${visX(x)} is already pinned.`);
  festNy({n:navnEkte(x.m||x.n),u},7);say(`${visX(x)} is pinned to the menu.`,true);
}
// Spillene er ikke funnet ennå, eller målingen er av. Da vet ikke MAYA om spillet er der.
const spillVenter=()=>child?'MAYA is still looking for your games. Try again in a moment.':'Turn on tracking first, so MAYA can find your games.';
const startLenke=(l,nei)=>{const x=medNavn(l.u.slice(6));return x.v&&x.s==='ok'?startSpill(x,x.v,nei):(say(!bibKlar?spillVenter():x.v?ikkeSi(x):`${snNavn(l)} isn’t installed.`),false)};
