/* Sessions: økter i samme spill som er satt sammen til én, for hånd eller av MAYA, og delt igjen. Settes inn foran start.js av build.py. */
// store.samle er hvor mange minutter pausen kan være. 0 er Off. Mangler den, er øktene fra før ikke sett på ennå (osmStart).
// Pausene ligger i x.b, som i alle økter. x.j er delene, [[start, slutt, minutter, merke, 1 når den ble satt til for hånd], …], og finnes bare når økta er satt sammen.
// Den siste delen kan fortsatt vokse, så slutten og minuttene dens er det som er igjen av økta (osmDeler). Dagene i store.days røres aldri her.
// x.d er 1 på en økt som er delt fra den før. Den settes aldri sammen med den igjen av seg selv.
const OSMVALG=[0,15,30,60],OSMTEKST=['Off','15 min','30 min','1 hour'],OSMSTD=15,OSMLANG=12*36e5;
// Hvor lang pausen kan være før det er en ny økt, i millisekunder. 0 setter aldri sammen noe. Dette er den ene grensen, også for opptak.
const samleGrense=()=>(OSMVALG.includes(store.samle)?store.samle:OSMSTD)*6e4;
function osmDeler(x){
  if(!x.j)return[[x.s,x.e,x.m,x.k||'',0]];const foran=x.j.slice(0,-1).map(p=>[...p]),[s,,,k,h]=x.j.at(-1);
  return[...foran,[s,x.e,Math.max(0,x.m-add(foran.map(p=>p[2]))),k,h]];
}
const osmSettDeler=(x,P)=>{if(P.length>1)x.j=P;else delete x.j};
// Etter at slutten er tatt bort: bare delene som er igjen.
const osmKutt=x=>{if(x.j)osmSettDeler(x,x.j.filter(p=>p[0]<x.e))};
// Starten på den siste delen. Den er den samme om delene er satt sammen eller ikke.
const osmSiste=x=>x.j?.at(-1)[0]??x.s;
// Økta med denne starten, også når den nå er en del av en annen. Gamle varsler og lenker finner den slik.
const osmFinn=(s,n)=>store.sess.findLast(x=>x.n===n&&x.s===s)||store.sess.findLast(x=>x.n===n&&x.j?.some(p=>p[0]===s));
// Sant når den ene er satt sammen av blant annet den andre, eller dekker noe av den samme tiden. Da skal en kopi aldri legge den inn ved siden av.
const osmOver=(x,y)=>x.n===y.n&&x.s<y.e-1e3&&y.s<x.e-1e3,osmInni=(x,y)=>x.n===y.n&&x.s!==y.s&&!!(osmOver(x,y)||x.j?.some(p=>p[0]===y.s)||y.j?.some(p=>p[0]===x.s));
// Pausene i en økt er høyst 200 når det måles. Da går den korteste ut, så tiden du spilte aldri blir til pause. En økt som er satt sammen, kan ha flere.
const PAUSEMAKS=200,pauseKort=(L,maks=PAUSEMAKS)=>{while(L.length>maks){let k=0;for(let i=1;i<L.length;i++)if(L[i][1]-L[i][0]<L[k][1]-L[k][0])k=i;L.splice(k,1)}return L},pauseInn=(b,a,e)=>{const maks=Math.max(PAUSEMAKS,b.length);b.push([a,e]);return pauseKort(b,maks)};
/* ---------- To blir én, og én blir flere ---------- */
// Tiden det var stille (aapent.js), hører til slutten av økta, så den følger alltid den siste delen.
const osmStille=(a,b)=>{for(const q of['ro','ronei'])if(b[q])a[q]=structuredClone(b[q]);else delete a[q]};
// Legger b til slutten av a. Uten skille er det den samme delen som fortsatte.
function osmInn(a,b,haand=0,skille=true){
  const A=osmDeler(a),B=osmDeler(b);if(skille)B[0][4]=haand;else{const p=A.pop(),q=B[0];B[0]=[p[0],q[1],p[2]+q[2],p[3]||q[3],p[4]]}
  if(a.b||b.b||b.s>a.e)a.b=[...(a.b||[]),...(b.s>a.e?[[a.e,b.s]]:[]),...(b.b||[])].reduce((L,p)=>{const s=L.at(-1);if(s&&p[0]-s[1]<1)s[1]=p[1];else L.push([...p]);return L},[]);
  a.e=Math.max(a.e,b.e);a.m+=b.m;if(b.mu)a.mu=[...(a.mu||[]),...b.mu];if(b.mi)a.mi=(a.mi||0)+b.mi;if(!a.k&&(b.k||!a.ka)){if(b.ka)a.ka=[...b.ka];else delete a.ka;if(b.k)a.k=b.k}if(b.mnei)a.mnei=b.mnei;
  osmStille(a,b);
  for(const n in b.ap||{})(a.ap||={})[n]=(a.ap[n]||0)+b.ap[n];osmSettDeler(a,[...A,...B]);return a;
}
// Økta delt foran de delene der snitt(delen, den før) er sant, som nye økter. x røres ikke.
// Merkene er de delene hadde, så lenge du ikke har valgt et annet etterpå. Programmene som sto åpne, og mikrofonen, deles etter minuttene.
function osmDelt(x,snitt){
  const G=[];osmDeler(x).forEach((p,i,P)=>{if(i&&!snitt(p,P[i-1]))G.at(-1).push(p);else G.push([p])});if(G.length<2)return[x];
  const P=osmDeler(x),egne=(P.find(p=>p[3])?.[3]||'')===(x.k||'');
  return G.map((D,i)=>{
    const s=D[0][0],e=D.at(-1)[1],m=add(D.map(p=>p[2])),q=x.m>0?m/x.m:0,til=G[i+1]?.[0][0]??Infinity,k=egne?D.find(p=>p[3])?.[3]:x.k,mu=moRaa(x).filter(p=>(!i||p[1]*1e3>=s)&&p[1]*1e3<til).flat();
    const y={n:x.n,s,e,m,b:(x.b||[]).map(([a,b])=>[Math.max(a,s),Math.min(b,e)]).filter(([a,b])=>b>a)};
    if(k)y.k=k;if(x.ka)y.ka=[i&&!x.ka[0]?-1:x.ka[0],x.ka[1]];if(i===G.length-1)osmStille(y,x);if(mu.length)y.mu=mu;if(x.mi)y.mi=x.mi*q;if(x.mnei)y.mnei=x.mnei;if(!i&&x.d)y.d=x.d;if(x.ap)y.ap=Object.fromEntries(Object.entries(x.ap).map(([n,t])=>[n,t*q]));
    osmSettDeler(y,[[...D[0].slice(0,4),0],...D.slice(1)]);return y});
}
// Økta delt i to ved t. Er t midt i en pause, slutter den første der pausen begynte, og den andre begynner etter den.
function osmDelVed(x,t){
  const y=structuredClone(x);if(y.b)y.b=y.b.flatMap(([p,q])=>p<t&&q>t?[[p,t],[t,q]]:[[p,q]]);
  osmSettDeler(y,osmDeler(x).flatMap(([s,e,m,k,h])=>{if(t<=s||t>=e)return[[s,e,m,k,h]];const a=delAv({s,e,m,b:x.b},s,t);return[[s,t,a,k,h],[t,e,m-a,k,0]]}));
  const[a,b]=osmDelt(y,(p,f)=>f[0]<t&&p[0]>=t);b.d=1;return[a,b];
}
/* ---------- Undo ---------- */
// Bytter øktene ut mot øktene inn, og gir det som skal til for å angre. De som går ut, røres ikke, så Undo gir nøyaktig dem tilbake.
// Er det spilt videre imens, hører det nye til den siste av dem.
function osmBytt(ut,inn){
  const slik=inn.map(x=>structuredClone(x)),bytt=(bort,til)=>{const B=new Set(bort);store.sess=[...store.sess.filter(x=>!B.has(x)),...til].sort((a,b)=>a.s-b.s);bibGlemTid();oforM={}};
  bytt(ut,inn);return()=>{
    const S=new Set(store.sess);if(!inn.every(x=>S.has(x)))return;
    inn.forEach((x,i)=>{const f=ut.filter(y=>y.n===slik[i].n&&y.s<=slik[i].e).reduce((a,y)=>!a||y.s>a.s?y:a,null);if(f)osmVokst(f,x,slik[i])});bytt(inn,ut)};
}
// Legger det x har fått siden den var k, til f.
function osmVokst(f,x,k){
  if(x.k!==k.k){if(x.k)f.k=x.k;else delete f.k}if(x.ka+''!==k.ka+''){if(x.ka)f.ka=[...x.ka];else delete f.ka}osmStille(f,x);if(!(x.m>k.m||x.e>k.e))return;
  const F=osmDeler(f),X=osmDeler(x),K=osmDeler(k),i=K.length-1,s=F.at(-1);s[1]=X[i][1];s[2]+=X[i][2]-K[i][2];F.push(...X.slice(i+1));
  f.e=Math.max(f.e,x.e);f.m+=x.m-k.m;osmSettDeler(f,F);if(x.mi>(k.mi||0))f.mi=(f.mi||0)+x.mi-(k.mi||0);
  for(const q of['b','mu']){const ny=(x[q]||[]).slice((k[q]||[]).length);if(ny.length)f[q]=[...(f[q]||[]),...ny]}
  for(const n in x.ap||{}){const d=x.ap[n]-(k.ap?.[n]||0);if(d>1e-9)(f.ap||={})[n]=(f.ap[n]||0)+d}
}
// Gjør byttet, lagrer og viser beskjeden med Undo. Står du på siden for en av øktene, følger siden med.
function osmGjor(ut,inn,tekst,etter){
  const her=page==='okt'&&eoHer(),angre=osmBytt(ut,inn);if(ut.includes(her))eoGaa(inn[0]);
  undone=()=>{const x=page==='okt'&&eoHer();angre();etter?.();if(inn.includes(x))eoGaa(ut[0])};save();draw();say(tekst,true);
}
/* ---------- Av seg selv ---------- */
// Kan b bli en del av a? Ikke når du har delt dem, når de har hvert sitt merke, eller når en økt du har slettet, lå imellom og fortsatt kan hentes tilbake.
const osmKan=(a,b,grense)=>!b.d&&b.s>=a.e-1e3&&b.s-a.e<grense&&(!a.k||!b.k||a.k===b.k)&&catOf(b.n)==='Spill'&&!endrL(store.endret).some(({k,g,o})=>k==='okt'&&g===b.n&&o[0][1].s<b.s&&o[0][1].e>a.e);
// Hvordan øktene blir med en grense: L er alle, ut de som går ut, og inn de som kommer i stedet. Det MAYA har satt sammen før, deles når grensen er blitt kortere. Det du har satt sammen selv, står.
function osmPlan(S,grense){
  const sist=new Map,andre=new Map,G=[];// andre er når hvert spill sist sluttet, av økter på et minutt eller mer
  for(const y of S.flatMap(x=>osmDelt(x,(p,f)=>!p[4]&&p[0]-f[1]>=grense)).sort((a,b)=>a.s-b.s)){
    const a=sist.get(y.n);
    if(a&&osmKan(a,y,grense)&&![...andre].some(([n,e])=>n!==y.n&&e>a.e)){a.g.push(y);a.e=Math.max(a.e,y.e);a.k||=y.k}else{const g=[y];sist.set(y.n,{g,e:y.e,k:y.k});G.push(g)}
    if(y.m>=1&&catOf(y.n)==='Spill')andre.set(y.n,Math.max(andre.get(y.n)||0,y.e));
  }
  const L=G.map(g=>g.length<2?g[0]:g.slice(1).reduce((a,b)=>osmInn(a,b),structuredClone(g[0]))),foer=new Set(S),naa=new Set(L);
  return{L,ut:S.filter(x=>!naa.has(x)),inn:L.filter(x=>!foer.has(x))};
}
// En ny økt mens det måles. Svaret er sant når den ble en del av den forrige, o.
function osmNy(o,y){
  if(!o||!osmKan(o,y,samleGrense())||store.sess.some(x=>x.n!==y.n&&x.m>=1&&x.s<y.s&&x.e>o.e&&catOf(x.n)==='Spill'))return false;osmInn(o,y);return true;
}
const osmBle=P=>`${fl(P.ut.length,'session')} became ${nf(P.inn.length)}`;
// Første gang: øktene fra før settes sammen med den vanlige grensen. Undo gir dem tilbake, og nye økter følger fortsatt grensen.
function osmStart(){
  if(store.samle!==undefined)return;store.samle=OSMSTD;const P=osmPlan(store.sess,samleGrense());if(!P.ut.length)return;dirty=true;
  const angre=osmBytt(P.ut,P.inn);if($('msg').hidden){undone=angre;say(osmBle(P)+'.',true)}
}
function osmRens(s){
  if(s.samle!==undefined&&!OSMVALG.includes(s.samle))delete s.samle;const ok=p=>Array.isArray(p)&&p.length===5&&p.slice(0,3).every(Number.isFinite)&&p[1]>=p[0]&&p[2]>=0&&typeof p[3]==='string';
  // Er delene skadet, står økta som én. Pausene i x.b er der fortsatt.
  for(const x of s.sess)if(x?.j!==undefined&&!(Array.isArray(x.j)&&x.j.length>1&&x.j.every(ok)&&x.j[0][0]===x.s&&x.j.every((p,i)=>!i||p[0]>=x.j[i-1][1]-1e3)&&x.j.at(-1)[0]<=x.e&&add(x.j.slice(0,-1).map(p=>p[2]))<=x.m+.1))delete x.j;
}
/* ---------- Tabellen i All: velg flere ---------- */
// osmValgt er øktene du har krysset av, og osmAapne de der delene vises. Går en økt ut av lista, er den ikke valgt lenger.
let osmValgt=new Set,osmListe=[];const osmAapne=new Set,osmV=()=>osmListe.filter(x=>osmValgt.has(oktId(x)));
const osmKryss=x=>`<label class="osmb"><input type="checkbox" data-osm="${mid(x)}" ${osmValgt.has(oktId(x))?'checked':''} aria-label="Select ${esc(vis(x.n))}, ${oaDagTekst(x)}"></label>`;
const osmAlle=()=>`<label class="osmb"><input type="checkbox" data-osm="alle" ${opnRekke.length&&opnRekke.every(id=>osmValgt.has(id))?'checked':''} aria-label="Select all"></label>`;
// Hvorfor de valgte ikke kan bli én, eller ''.
function osmHvorfor(V){
  if(V.length<2)return'Select two or more';if(V.some(x=>x.n!==V[0].n))return'They aren’t the same game';const a=V[0].s,b=Math.max(...V.map(x=>x.e)),T=new Set(V);
  if(store.sess.some(x=>!T.has(x)&&x.m>=1&&catOf(x.n)==='Spill'&&x.s<b&&x.e>a))return'There is another session between them';
  return V.some((x,i)=>i&&x.s-V[i-1].e>OSMLANG)?'There are more than 12 hours between them':'';
}
// Linjen over tabellen. Den ligger over valgene som står der ellers, så tabellen aldri flytter seg.
function osmLinje(L,ellers){
  osmListe=[...L].sort((a,b)=>a.s-b.s);const V=osmV();osmValgt=new Set(V.map(oktId));if(!V.length)return ellers;const nei=osmHvorfor(V);
  return`${ellers}<div class="osml" role="toolbar" aria-label="Selected sessions"><b role="status">${fl(V.length,'session')}, ${dur(delSum(V))}</b><button class="bt bk" data-do="osmslaa" ${nei?sperret('Join into one',nei):''}>Join into one</button><button class="bt" data-do="osmmerk" aria-haspopup="menu">${ic('tag')}Add tag</button><button class="bt" data-do="osmslett">${ic('trash-2')}Delete</button><button class="bt uten" data-do="osmingen">Clear</button></div>`;
}
const osmKnapp=x=>x.j?`<button class="bt liten osmn" data-do="osmdeler" data-id="${mid(x)}" aria-expanded="${osmAapne.has(oktId(x))}">${x.j.length} parts${ic('chevron-down')}</button>`:'';
const osmRader=(x,top)=>!x.j||!osmAapne.has(oktId(x))?'':osmDeler(x).map(([s,e,m],i,P)=>`<tr class="osmr"><td></td><td>Part ${i+1}</td><td>${klok(s)}</td><td>${pagar(x)&&i===P.length-1?'Now':klokE({s,e})}</td><td>${dur(m)}</td><td><u class="bar"><i style="width:${(m/top*100).toFixed(1)}%;background:${spillfarge(x.n)}"></i></u></td><td>${i?'':`<button class="bt" data-do="osmsplitt" data-id="${mid(x)}">${ic('scissors')}Split</button>`}</td></tr>`).join('');
function osmSplitt(x){if(!x?.j||venterPåFil())return;const Y=osmDelt(x,()=>true).map((y,i)=>i?{...y,d:1}:y);osmGjor([x],Y,`Split into ${fl(Y.length,'session')}.`)}
function osmSlaa(V){const y=V.slice(1).reduce((a,b)=>osmInn(a,b,1,b.s-a.e>=1e3),structuredClone(V[0]));osmValgt.clear();osmGjor(V,[y],`${fl(V.length,'session')} became one, ${dur(y.m)}.`)}
function osmSlett(V){
  const B=V.map(x=>{slettOkt(x);return slettet});slettet=null;osmValgt.clear();draw();
  undone=()=>{for(const{x,R,e}of B.toReversed()){settInnOkt(x,R);endrBort(e)}};say(`${fl(V.length,'session')} deleted.`,true);
}
// t er merket, eller '' for å ta det bort. Har spillet det samme navnet med andre store bokstaver, brukes det.
function osmMerk(V,t){
  t=t.trim().replace(/\s+/g,' ').slice(0,MLANG).trim();const K=V.map(x=>[x.k,x.ka]),M=tilFør({merker:store.merker});
  for(const x of V){if(t!==(x.k||''))smkRettet(x);if(!t){delete x.k;continue}const L=merkerFor(x.n),f=L.find(y=>y.toLowerCase()===t.toLowerCase());if(!f)store.merker={...store.merker,[x.n]:[t,...L].slice(0,12)};x.k=f||t}
  osmValgt.clear();undone=()=>{V.forEach((x,i)=>{const[k,a]=K[i];if(k)x.k=k;else delete x.k;if(a)x.ka=a});M()};save();draw();say(t?`${fl(V.length,'session')} tagged ${t}.`:'The tags are removed.',true);
}
const OSMDO={osmslaa:()=>osmSlaa(osmV()),osmslett:()=>osmSlett(osmV()),osmingen:()=>{osmValgt.clear();draw()},osmsplitt:id=>osmSplitt(merkOkt(id)),osmdeler:id=>{if(!osmAapne.delete(id))osmAapne.add(id);draw()},
  osmmerk:()=>{const V=osmV(),r=trykket.getBoundingClientRect();meny([...[...new Set(V.flatMap(x=>merkerFor(x.n)))].slice(0,8).map(t=>['tag',t,()=>osmMerk(V,t)]),null,['plus','New tag',()=>skjema('New tag',`<label>Name<input class="in" maxlength="${MLANG}" placeholder="For example Building" required></label>`,'Add',()=>{const t=$('dlg').querySelector('input').value;$('dlg').close();osmMerk(V,t)})],...(V.some(x=>x.k)?[['x','Remove tag',()=>osmMerk(V,'')]]:[])],r.left,r.bottom+6)},
  samle:v=>{const foer=store.samle,P=osmPlan(store.sess,v*6e4);store.samle=+v;osmGjor(P.ut,P.inn,P.ut.length?osmBle(P)+'.':+v?`Sessions are joined when the break is shorter than ${v>59?'1 hour':v+' min'}.`:'Sessions aren’t joined any more.',()=>{store.samle=foer})}};
document.addEventListener('change',e=>{const id=e.target.dataset?.osm;if(!id)return;for(const q of id==='alle'?opnRekke:[id])if(e.target.checked)osmValgt.add(q);else osmValgt.delete(q);draw()});
addEventListener('hashchange',()=>{if(page!=='okter')osmValgt.clear()});
/* ---------- Settings, Tracking: hva grensen gjør med de siste sju dagene ---------- */
// Radene er kveldene med samme spill flere ganger, der det var under tre timer imellom. Det som hører sammen med grensen som er valgt, er blått.
function osmVis(){
  const fra=+dayAt(6),S=gameSess().filter(x=>x.s>=fra),naa=osmPlan(S,samleGrense()).L,n=osmPlan(S,0).L.length,R=osmPlan(S,3*36e5).L.filter(x=>x.j).slice(-3).reverse();
  const rad=x=>{const P=osmDeler(x),Y=naa.filter(y=>y.n===x.n&&y.s>=x.s&&y.s<=x.e),d=-until(key(x.s));
    return`<div class="osmvr">${ico(x.n)}<div><b class="el">${esc(vis(x.n))}</b><span class="m">${d<2?near(d):fmt(x.s,{weekday:'long'})}</span></div><p class="${P.length>4?'osmvm':''}">${P.map(([s,e],i)=>`${i?`<small class="m">${dur((s-P[i-1][1])/6e4)}</small>`:''}<i style="flex-grow:${Math.max(1,(e-s)/6e4).toFixed(0)}"${Y.some(y=>y.j?.some(p=>p[0]===s))?' class="ja"':''}></i>`).join('')}</p><b>${fl(Y.length,'session')}</b></div>`};
  return`<div class="osmv"><div><b>Your last 7 days</b><span class="m" role="status">${n>naa.length?`${fl(n,'session')} become ${nf(naa.length)}`:fl(n,'session')}</span></div>${R.map(rad).join('')}</div>`;
}
const osmInnst=(row,ss)=>`<div class="osmi">${row('Join sessions in the same game','When the break is shorter than this',ss('samle',samleGrense()/6e4,OSMVALG.map((v,i)=>[v,OSMTEKST[i]]),'Join sessions in the same game'))}${osmVis()}</div>`;
