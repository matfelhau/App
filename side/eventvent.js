/* Waiting for øverst på Events (ga-vente, natt-200): karakterer du venter på banneret til. Settes inn foran start.js av build.py. */
// store.evdato.v={id: [spillet, navnet, første dag i banneret MAYA har sagt fra om eller '']}. Datoen er alltid den tidslinjen viser. Har ingen nyhet en dato, står det «No date yet», aldri noe om hva som kanskje kommer.
const EVVMAKS=40,EVVLANG=40,evvId=(s,navn)=>likt(s)+'|'+gkLik(navn),evvSpill=n=>gachaInfo(n)?.[0]||n;
const evvRens=v=>Object.fromEntries(Object.entries(erObj(v)?v:{}).filter(([i,x])=>Array.isArray(x)&&pzTekst(x[0],80)&&pzTekst(x[1],EVVLANG)&&gkLik(x[1])&&i===evvId(x[0],x[1])&&(x[2]===''||pzErDag(x[2]))).slice(0,EVVMAKS).map(([i,x])=>[i,x.slice(0,3)]));
const evvHar=()=>demo?{}:store.evdato?.v||{};
// Banneret som går nå, ellers det første som kommer. Spill som er tatt bort fra Gacha eller skjult, er ikke med.
function evvListe(){
  const V=Object.entries(evvHar());if(!V.length)return[];const nå=Date.now(),N=gqOrden(),B=new Map;
  return V.flatMap(([i,[s,navn,sagt]])=>{const n=N.find(n=>evvSpill(n)===s);if(!n)return[];if(!B.has(n))B.set(n,evlFor(n).filter(x=>x.y==='b'&&(!x.b||x.b>nå)).sort((p,q)=>p.a-q.a));return[{i,n,navn,sagt,x:B.get(n).find(x=>evvPaa(x,navn))||null}]});
}
const evvPaa=(x,navn)=>{const l=gkLik(navn);return gkLik(x.n)===l||x.n.split(/, | and /).some(t=>gkLik(t)===l)};
// Stjernen foran navnet i tidslinjen.
const evvStjerne=x=>{if(x.y!=='b'||x.b&&x.b<=Date.now())return'';const s=evvSpill(x.g);return Object.values(evvHar()).some(v=>v[0]===s&&evvPaa(x,v[1]))?`<i class="evvst" role="img" aria-label="Waiting for">${ic('star')}</i>`:''};
// Venter du ikke på noen, har siden ingen egen linje for det. Da ligger det i Add øverst.
const evvKan=()=>own&&!demo,evvLegg=id=>{const k=document.querySelector('[data-do=evvlegg]').getBoundingClientRect();meny([['calendar-days','Event',()=>gqEvent(id)],['star','Character to wait for',evvNy]],k.right-190,k.bottom+6);$('smeny').style.left=Math.max(8,k.right-$('smeny').offsetWidth)+'px'};
function evvDel(){
  const L=evvKan()?evvListe():[],til=`<button class="evvny" data-do="evvny">${ic('plus')}Add</button>`;if(!L.length)return'';
  // De med en dato først, så den som kommer snarest, er lengst til venstre.
  L.sort((p,q)=>(p.x?p.x.a:9e15)-(q.x?q.x.a:9e15));
  return`<section class="evv"><h2>Waiting for</h2><div class="evvl">${L.map(({i,n,navn,x})=>{const id=evlKar(n,navn),inn=`${evlFj({navn,id:id&&svB[id]?id:''},SVLAG)}<span><b>${esc(navn)}</b><small>${x?x.a>Date.now()?'From '+evlD(x.a):x.b?'Until '+evlSlutt(x):'Out now':'No date yet'}</small></span>`;return`<div class="evvk${x?' evvd':''}">${x?`<button class="evvkn" data-do="evvgaa" data-id="${esc(x.i)}" aria-pressed="${evlValgt===x.i}" aria-label="${esc(navn)}, ${esc(vis(n))}" data-tip="${esc(vis(n))}">${inn}</button>`:`<div class="evvkn" tabindex="0" data-tip="${esc(vis(n))}">${inn}</div>`}<button class="evvx" data-do="evvbort" data-id="${esc(i)}" aria-label="Stop waiting for ${esc(navn)}">${ic('x')}</button></div>`}).join('')}${til}</div></section>`;
}
const evvSett=(i,v)=>{const o=store.evdato||={t:{},l:[],f:{}},V={...o.v};if(v)V[i]=v;else delete V[i];if(Object.keys(V).length)o.v=V;else delete o.v};
// Navnene MAYA alt kjenner i spillet: fra opptakene dine og fra bannerne i nyhetene.
function evvNavn(n){
  const M=new Map,ta=t=>{t=String(t||'').trim();const l=gkLik(t);if(l&&t.length<=EVVLANG&&!M.has(l))M.set(l,t)};
  if(SVSPILL.test(n)){for(const id in svF)ta(svFolk(id))}else for(const x of gkM.get(n)?.P||[])ta(x.navn);for(const x of evlFor(n))for(const t of geBanner(x))ta(t);
  const s=evvSpill(n);for(const v of Object.values(evvHar()))if(v[0]===s)M.delete(gkLik(v[1]));return[...M.values()].sort((a,b)=>a.localeCompare(b,'en'));
}
function evvNy(){
  const N=gqOrden(),x=evlFinn(evlValgt);if(Object.keys(evvHar()).length>=EVVMAKS)return say(`You can wait for ${EVVMAKS} characters at a time.`);
  skjema('Waiting for',`${gqSpillFelt(N,evlSpill||x?.g||N[0])}<label>Character<input class="in" id="evvi" list="evvli" maxlength="${EVVLANG}" required autocomplete="off"></label><datalist id="evvli"></datalist>`,'Add',()=>{
    const t=$('evvi').value.trim(),n=$('gqs').value,s=evvSpill(n),i=evvId(s,t);if(!gkLik(t))return;$('dlg').close();if(has(evvHar(),i))return say(`You’re already waiting for ${t}.`);if(venterPåFil())return;
    // Kjenner MAYA navnet, skrives det slik spillet gjør. Et banner som alt står der, er ikke en nyhet.
    const navn=evvNavn(n).find(k=>gkLik(k)===gkLik(t))||t;evvSett(i,[s,navn,'']);const b=evvListe().find(v=>v.i===i)?.x;if(b)evvSett(i,[s,navn,key(b.a)]);
    undone=()=>evvSett(i,null);save();draw();say(`You’re waiting for ${navn}.`,true)});
  const fyll=()=>{$('evvli').innerHTML=evvNavn($('gqs').value).map(t=>`<option value="${esc(t)}"></option>`).join('')};$('gqs').onchange=fyll;fyll();$('evvi').focus();
}
function evvBort(i){
  const v=evvHar()[i];if(!v||venterPåFil())return;const før={...evvHar()};evvSett(i,null);undone=()=>{(store.evdato||={t:{},l:[],f:{}}).v=før};save();draw();say(`You’re not waiting for ${v[1]} any more.`,true);
}
// Sier fra én gang når banneret får en dato. Blir datoen rettet med noen dager, er det det samme banneret.
function evvVarsle(){
  if(!own||demo||!loaded||!Object.keys(evvHar()).length)return;let endret=false;
  for(const{i,n,navn,sagt,x}of evvListe()){
    if(!x)continue;const dag=key(x.a);if(sagt&&Math.abs(from(sagt)-from(dag))<8*864e5)continue;evvSett(i,[...evvHar()[i].slice(0,2),dag]);endret=true;
    varsle('event',{id:'eventv:'+x.i,n,T:`${navn} has a banner`,s:`${vis(n)}, ${x.a>Date.now()?'from '+evlD(x.a):x.b?'until '+evlSlutt(x):'out now'}`,k:['Show','evlvis'],kort:true});
  }
  if(endret){save();soft()}
}
setInterval(evvVarsle,6e4);
// Ligger banneret bak «3 more», folder spillet seg ut.
const evvGaa=i=>{const x=evlFinn(i);if(!x)return;if(evlValgt===i)return EVPAN.veksle(i);evlFram(i);if(!$('evlt')?.querySelector(EVPAN.o.rad(i))&&!evlAlt.has(x.g)){evlAlt.add(x.g);evlSett='';draw()}};
Object.assign(EVLDO,{evvlegg:evvLegg,evvny:evvNy,evvbort:evvBort,evvgaa:evvGaa});
