/* All stats: siden for ett spill, med bildet, fire faste tall, og spillets egne tall under. Tallene regnes i statspill.js og statvideo.js. Settes inn foran start.js av build.py. */
// Valgt av Mathias 28.12.2026 (spillsiden A). Undersidene står i menyen til venstre, under spillet.
/* ---------- Faste navn på tall fra Steam, og hvor de står ---------- */
// Noen spill gir bare koden for tallet, ikke navnet. Tall som ikke står her og ikke har et navn, vises aldri. Tidene i Rust står ikke her, for Steam sier ikke hvilken enhet de har.
const STTNAVN={kill_player:'Players killed',deaths:'Deaths',headshot:'Headshots',harvested_wood:'Wood',harvested_stones:'Stone','acquired_metal.ore':'Metal ore',acquired_scrap:'Scrap',harvested_cloth:'Cloth',acquired_lowgradefuel:'Low grade fuel',
  kill_scientist:'Scientists',kill_boar:'Boars',kill_stag:'Stags',kill_bear:'Bears',kill_wolf:'Wolves',kill_chicken:'Chickens',placed_blocks:'Blocks placed',upgraded_blocks:'Blocks upgraded',destroyed_barrels:'Barrels broken',recycled_cans:'Cans recycled',blueprint_studied:'Blueprints studied',
  death_fall:'Falls',death_bear:'Bears',death_suicide:'Yourself',death_wolf:'Wolves',bullet_fired:'Bullets fired',bullet_hit_player:'Bullets that hit players',arrows_shot:'Arrows shot',shotgun_fired:'Shotgun shots',rocket_fired:'Rockets fired',grenades_thrown:'Grenades thrown',melee_strikes:'Melee hits',
  wounded:'Times wounded',wounded_healed:'Times you got back up',wounded_assisted:'Teammates helped up',horse_distance_ridden_km:'Km on horseback',cargoship_bridge_visits:'Cargo ship visits',helipad_landings:'Helipad landings',InstrumentNotesPlayed:'Notes played',gesture_wave_count:'Times you waved',
  heist_success:'Heists completed',heist_failed:'Heists failed',enemy_kills_cop:'Cops',enemy_kills_swat:'SWAT',enemy_kills_tank:'Bulldozers',enemy_kills_spooc:'Cloakers',enemy_kills_taser:'Tasers',enemy_kills_shield:'Shields',enemy_kills_sniper:'Snipers',enemy_kills_civilian:'Civilians'};
// [spillet på Steam, [[id, navn, kodene, 'stor' når tallene står store øverst]]]. Et par med en strek mellom er det første delt på det andre.
const STTPLASS={
  252490:[['kamp','Fights',['kill_player','deaths','kill_player/deaths','headshot'],'stor'],['samlet','Gathered',['harvested_wood','harvested_stones','acquired_metal.ore','acquired_scrap','harvested_cloth','acquired_lowgradefuel']],['jaktet','Hunted',['kill_scientist','kill_boar','kill_stag','kill_bear','kill_wolf','kill_chicken']],
    ['bygget','Building',['placed_blocks','upgraded_blocks','destroyed_barrels','recycled_cans','blueprint_studied']],['dode','How you died',['death_fall','death_bear','death_suicide','death_wolf']]],
  218620:[['heist','Heists',['heist_success','heist_failed','heist_success/heist_failed'],'stor'],['fiender','Enemies beaten',['enemy_kills_cop','enemy_kills_swat','enemy_kills_tank','enemy_kills_spooc','enemy_kills_taser','enemy_kills_shield','enemy_kills_sniper']]]};
const STTDELT={'kill_player/deaths':'Kills per death','heist_success/heist_failed':'Completed per failed'};
// Radene fra Steam, delt i gruppene over. Resten står i sin egen gruppe til slutt.
function sttSteam(n,R){
  const P=STTPLASS[prId(medNavn(n))]||[],V=new Map(R.map(r=>[r.id.slice(2),r])),brukt=new Set,G=[];
  for(const[id,navn,K,stor]of P){
    const L=K.map(k=>{const[a,b]=k.split('/');if(!b){const r=V.get(k);if(r)brukt.add(k);return r}const x=V.get(a),y=V.get(b);return x&&y&&y.v>0?{id:'s:'+k,navn:STTDELT[k],v:x.v/y.v,f:v=>nf(v,2),...(x.uke>=0&&y.uke>0?{uke:x.uke/y.uke}:{}),sok:'steam ratio'}:null}).filter(Boolean);
    if(stor)G.push({id,navn,rader:L,stor:true,kilde:'From Steam'});else G.push({id,navn,rader:[],soyler:L.filter(r=>r.v>0).sort((a,b)=>b.v-a.v).map(r=>({navn:r.navn,v:r.v,f:r.f}))});
  }
  const rest=R.filter(r=>!brukt.has(r.id.slice(2)));return[...G,{id:'steam',navn:P.length?'More from the game':'From the game',rader:rest}];
}
// Football Manager har ingen tall, men prestasjoner med dato: seks milepæler i rekkefølge, den første, den nyeste og fire mellom dem.
function sttKarriere(n){
  const x=medNavn(n);if(!/^Football Manager\b/i.test(navnEkte(n))||!own||demo||!PR)return[];const g=PR[prId(x)];if(!prHar(g))return[];const A=prFaatt(g).filter(o=>o.t).reverse(),m=Math.min(6,A.length),T=pqTimer(x);if(!m)return[];
  const L=Array.from({length:m},(_,i)=>A[m<2?0:Math.round(i*(A.length-1)/(m-1))]);
  return[{id:'karriere',navn:'Your career',rader:[],alle:prAntall(g),punkter:L.map(o=>{const h=T?.da(o.t);return{navn:o.n,k:key(o.t),bilde:prIkon(o),timer:h>=60?`${nf(Math.floor(h/60))} h in`:''}})}];
}
/* ---------- Siden ---------- */
const STTFAST=['tid','okter','vaner','mer','prest'];
const sttTimer=m=>m<60?dur(m):`${nf(Math.floor(m/60))} h`;
// Sidene for et spill: [{id, navn, grupper, antall, under, fast}]. Den første er Overview, med adressen til selve spillet. De faste (Time, Sessions og Habits) kommer sist.
// Uten egne tall viser Overview prestasjonene, og uten dem tiden. Da har ikke det samme en egen side.
function sttSider(n,G){
  const g=id=>G.filter(x=>x.id===id),E=G.filter(x=>!STTFAST.includes(x.id)&&!x.fane),V=[],P=g('prest'),tid=[...g('tid'),...g('mer')],maalt=g('tid')[0]?.rader.some(r=>r.id==='timer');
  // Et område som gir flere sider, merker hver gruppe med siden sin: {id, navn, antall, under}.
  for(const x of G)if(x.fane){let f=V.find(f=>f.id===x.fane.id);if(!f)V.push(f={...x.fane,grupper:[]});f.grupper.push(x)}
  const o=V.findIndex(f=>f.navn==='Overview'),egne=[...(o<0?[]:V.splice(o,1)[0].grupper),...E,...P],S=[{id:'',navn:'Overview',grupper:egne.length?egne:tid},...V];
  if(egne.length&&tid.length)S.push({id:'time',navn:'Time',grupper:tid,fast:true});if(g('okter').length)S.push({id:'sessions',navn:'Sessions',grupper:g('okter'),fast:true});if(maalt&&g('vaner').length)S.push({id:'habits',navn:'Habits',grupper:g('vaner'),fast:true});
  return S;
}
// Siden en gruppe står på, som slutten av adressen.
const sttSted=(n,g)=>{const s=sttSider(n,alsRegn('games',n)).find(s=>s.grupper.some(x=>x.id===g));return s?.id?'/'+encodeURIComponent(s.id):''};
// Timene er de samme som i listen til venstre og på Cards, også de fra før MAYA.
function sttTopp(n,G){
  const rad=(g,id)=>G.find(x=>x.id===g)?.rader.find(r=>r.id===id)?.v,S=stsSpill(),x=S.find(x=>x.n===n),L=[[sttTimer(x.m),foer(n)>=1?'In total':'Hours played']]; // «Hours played» i listen under er bare det MAYA har målt
  if(rad('okter','okter')>0){
    const a=rad('okter','apnet'),p=rad('prest','prest'),i=rad('prest','prest-igjen'),r=rad('vaner','rad');L.push([nf(rad('okter','okter')),'Sessions']);if(a>0)L.push([nf(a),'Times opened']);
    if(p!==undefined&&i!==undefined)L.push([`${nf(p)} of ${nf(p+i)}`,'Achievements']);if(L.length<4&&r>0)L.push([nf(r),'Days in a row']);
  }else{const plass=[...S].sort((a,b)=>b.m-a.m).findIndex(x=>x.n===n)+1,t=medNavn(n).sist;L.push([`No. ${plass}`,'Of all your games']);if(t)L.push([alsDato(key(t)),'Last played'])}
  return L;
}
// Kort i et rutenett, med valg over: g.filtre [{id, navn, verdier}] og g.sortering [{id, navn, vis}]. Kortene har verdiene sine i f og tallene i s. Kortet viser tallet det sorteres på når vis gir en tekst, ellers linjen i under. En verdi kan være en liste, og et valg kan være [id, navn, ikon]. Ikonet er en nøkkel til typeikon.js.
// Valgene huskes til MAYA lukkes, også når du har vært inne på et kort.
const STTVIS=new Map,sttVis=(v,g)=>{const k=v+'/'+g;STTVIS.has(k)||STTVIS.set(k,{f:{},s:''});return STTVIS.get(k)},sttPar=x=>Array.isArray(x)?x:[x,String(x)];
// Kortene slik de er valgt og sortert nå. Siden for én karakter blar i den samme rekkefølgen.
const sttRekke=(g,på,s,V)=>{const L=g.kort.filter(k=>på.every(f=>[k.f?.[f.id]].flat().includes(V.f[f.id])));
  return s?L.map((k,i)=>[k,i]).sort(([a,i],[b,j])=>{const x=a.s?.[s.id],y=b.s?.[s.id],ux=x===undefined||x===null,uy=y===undefined||y===null;return ux||uy?ux-uy||i-j:(typeof x==='string'?x.localeCompare(y,'en'):y-x)||i-j}).map(x=>x[0]):L};
// Kort, liste eller det de har på seg. Valget gjelder alle spillene og huskes. I listen sorteres det fra overskriften, og velger du noe under Most damage, gjelder det igjen.
let sttVisning=(()=>{try{const v=localStorage.getItem('altmulig-stliste');return['1','2'].includes(v)?v:''}catch{return''}})();const sttVisNaa=g=>sttVisning==='1'&&g.kol||sttVisning==='2'&&g.kort?.some(k=>k.ut)?sttVisning:'';
const sttCelle=c=>Array.isArray(c)?c:[c,c],sttKol=g=>[['navn','Character'],...(g.kol||[])].filter(([id])=>id==='navn'||g.kort.some(k=>{const v=sttCelle(k.c?.[id])[0];return v!==undefined&&v!==null&&v!==''}));
const sttListesort=(g,V,s)=>V.l&&sttKol(g).some(k=>k[0]===V.l[0])?V.l:s&&sttKol(g).some(k=>k[0]===s.id)?[s.id,s.id!=='navn']:['',true];
function sttOrden(g,på,s,V){
  const L=sttRekke(g,på,s,V);if(sttVisNaa(g)!=='1'||!V.l)return L;const[id,ned]=V.l,f=k=>{const v=id==='navn'?k.navn:sttCelle(k.c?.[id])[0];return v===''||v===null?undefined:v},r=ned?-1:1;
  return L.map((k,i)=>[f(k),k,i]).sort(([a,,i],[b,,j])=>a===undefined||b===undefined?(a===undefined)-(b===undefined)||i-j:(typeof a==='string'?a.localeCompare(b,'en'):a-b)*r||i-j).map(x=>x[1])}
const sttListeTabell=(g,L,V,s)=>{const K=sttKol(g),[naa,ned]=sttListesort(g,V,s);return`<div class="stttb sttlk"><table><thead><tr>${K.map(([id,n])=>`<th scope="col" aria-sort="${id===naa?ned?'descending':'ascending':'none'}"${/^(navn|vaapen|talenter)$/.test(id)?'':' class="sttal"'}><button data-do="sttsorter" data-id="${esc(g.id+'/'+id)}">${esc(n)}${id===naa?ic(ned?'arrow-down':'arrow-up'):''}</button></th>`).join('')}</tr></thead><tbody>${L.map(k=>`<tr>${K.map(([id,,f])=>{if(id==='navn')return`<td><a href="#${esc(k.gaa)}" data-alsn="${esc(k.navn)}"><span>${k.ikon||''}</span><span><b>${esc(k.navn)}</b>${k.c?.under?`<span class="m">${esc(k.c.under)}</span>`:''}</span></a></td>`;const c=k.c?.[id],t=c===undefined||c===null||c===''?'':Array.isArray(c)?c[1]:alsT(c,f);return`<td${/^(vaapen|talenter)$/.test(id)?'':' class="sttal"'}>${esc(t)}</td>`}).join('')}</tr>`).join('')}</tbody></table></div>`};
// Én bred rad for hver karakter med Light Cone eller våpen og relics (valgt av Mathias 2.1.2027, st-kortutstyr). Det som ikke er lest, får ingen rute.
const sttUtrader=(L,s)=>`<div class="sttut">${L.map(k=>{const d=k.ut?.maal?.()||k.ut?.del()||'',n=k.c?.niva,u=s?.id!=='niva'&&s?.id!=='henter'&&s?.vis?.(k.s?.[s.id])||'';return`<a href="#${esc(k.gaa)}" data-alsn="${esc(k.navn)}"><span class="sttui">${k.ikon||''}</span><span><b>${esc(k.navn)}</b><span class="m">${esc(u||(n?`Level ${n}`:k.under||''))}</span></span>${k.ut?.v?`<span class="sttuv">${k.ut.lys()}<span><span>${esc(k.ut.v)}</span><span class="m">${esc(k.ut.niv)}</span></span></span>`:'<span></span>'}<span class="sttud${k.ut?.maal?' maal':''}">${d}</span></a>`}).join('')}</div>`;
const sttBytte=g=>`<span class="sttby" role="group" aria-label="Show as">${[['','layout-grid','Cards'],['1','list','List'],...(g.kort.some(k=>k.ut)?[['2','layers','What they wear']]:[])].map(([v,i,t])=>`<button data-do="sttvis" data-id="${v}" aria-pressed="${sttVisNaa(g)===v}" aria-label="${t}" title="${t}">${ic(i)}</button>`).join('')}</span>`;
const sttPaa=(g,V)=>(g.filtre||[]).filter(f=>V.f[f.id]!==undefined&&f.verdier.some(x=>sttPar(x)[0]===V.f[f.id])),sttSortert=(g,V)=>(g.sortering||[]).find(o=>o.id===V.s)||sttVisNaa(g)==='2'&&g.sortering?.find(o=>o.id==='henter')||g.sortering?.[0];
function sttNabo(n,s,k){
  const g=(s.grupper||[]).find(g=>g.kort?.some(x=>x.id===k.id));if(!g)return'';const V=sttVis(n,g.id),O=sttSortert(g,V);let L=sttOrden(g,sttPaa(g,V),O,V);if(!L.some(x=>x.id===k.id))L=sttOrden(g,[],O,V);
  const i=L.findIndex(x=>x.id===k.id),kn=(x,t,ikon)=>x?`<a href="#${esc(x.gaa)}" aria-label="${t}: ${esc(x.navn)}" title="${esc(x.navn)}" data-nabo="${ikon}">${ic('chevron-'+ikon)}</a>`:`<span aria-hidden="true">${ic('chevron-'+ikon)}</span>`;
  return L.length>1?`<nav class="sttnb" aria-label="Other characters">${kn(L[i-1],'Previous','left')}${kn(L[i+1],'Next','right')}</nav>`:'';
}
// Ikonet på et valg er en nøkkel til typeikon.js, eller {html}, som bildet av en karakter.
const sttIkon=i=>i?.html?`<span class="tkik sttan1">${i.html}</span>`:tkIkon(i);
// Menyene over et rutenett eller en tabell. sort er knappen for rekkefølgen når den ikke står ved overskriften.
function sttValg(v,g,sort='',bytte=''){
  const V=sttVis(v,g.id),F=g.filtre||[],på=sttPaa(g,V);return F.length||sort||bytte?`<div class="sttvg">${F.map(f=>{const x=på.includes(f)&&sttPar(f.verdier.find(x=>sttPar(x)[0]===V.f[f.id]));return sttKn(g,f.id,x?x[1]:f.navn,!!x,x?.[2])}).join('')}${på.length?`<button class="lnk" data-do="sttnull" data-id="${esc(g.id)}">Clear</button>`:''}${sort||bytte?`<span>${sort}${bytte}</span>`:''}</div>`:''}
const sttKn=(g,f,t,valgt,ikon)=>`<button class="bt${valgt?' sttpa':''}" data-do="sttvelg" data-id="${esc([g.id,f].join('/'))}" aria-haspopup="menu">${sttIkon(ikon)}${esc(t)}${ic('chevron-down')}</button>`;
function sttKort(v,g,a,hode){
  const V=sttVis(v,g.id),O=g.sortering||[],s=sttSortert(g,V),på=sttPaa(g,V);
  const L=sttOrden(g,på,s,V),liste=sttVisNaa(g);
  // Rekkefølgen står ved overskriften når det er en, så den aldri blir alene på en rad.
  const sort=O.length>1?sttKn(g,'',s.navn):'',oppe=!!(sort&&g.navn&&!g.kilde&&!g.mer),ved=!!(sort&&g.mer&&!g.filtre?.length),valg=sttValg(v,g,oppe||ved?'':sort,g.kol?sttBytte(g):'');
  return`<section ${a}>${g.mer?hode(ved?`<span class="stthm">${sort}${g.mer}</span>`:g.mer):oppe?hode(sort):hode()}${valg}${L.length&&liste==='2'?sttUtrader(L,s):L.length&&liste?sttListeTabell(g,L,V,s):L.length?`<div class="sttko${g.klasse?' '+g.klasse:''}">${L.map(k=>{const u=s?.vis?.(k.s?.[s.id])||k.under;return`<a href="#${esc(k.gaa)}" data-alsn="${esc(k.navn)}"><span>${k.ikon||''}${k.hjorne||''}</span><b>${esc(k.navn)}</b>${u?`<span class="m">${esc(u)}</span>`:''}</a>`}).join('')}</div>`:'<p class="m sttig">Nothing matches these filters</p>'}</section>`;
}
function sttGruppe(v,g){
  const kilde=g.kilde?`<span class="m">${esc(g.kilde)}</span>`:'',hode=mer=>`<div class="alshd"><h2>${esc(g.navn)}</h2>${mer||kilde}</div>`,a=`data-alsg="${esc(g.id)}"`;
  if(g.stor)return`<section ${a}>${hode()}<div class="sttst">${g.rader.map(r=>`<div data-alsr="${esc(['games',v,r.id].join('/'))}"><b>${kabgRettKn(r.rett,r.navn,esc(alsT(r.v,r.f)))}</b><span>${esc(r.navn)}</span>${r.vokst?`<small class="sttvo${r.vokst<0?' ned':''}">${r.vokst>0?'+':'−'}${esc(alsT(Math.abs(r.vokst),r.f))}</small>`:''}<small>${[r.uke>0||r.uke===0&&!r.pluss?`${r.pluss&&r.uke>0?'+':''}${esc(alsT(r.uke,r.f))} this week`:'',r.naar?alsNaar(r,''):''].filter(Boolean).join(', ')}</small></div>`).join('')}</div>${alsLister(g)[0]}${sttTabell(g)}</section>`;
  if(g.punkter)return`<section ${a}>${hode(`<button class="lnk" data-do="sttprest" data-id="${esc(v)}">Show all ${nf(g.alle)}</button>`)}<div class="sttmp">${g.punkter.map(p=>`<div data-alsn="${esc(p.navn)}">${p.bilde}<b>${esc(p.navn)}</b><span>${alsDato(p.k)}</span><span>${p.timer}</span></div>`).join('')}</div></section>`;
  if(g.kort)return sttKort(v,g,a,m=>g.navn?hode(m):'');
  if(g.eget)return`<section ${a}>${g.navn?hode(g.mer):''}${g.eget()}</section>`;
  if(g.tabell)return`<section ${a}>${hode()}${sttValg(v,g,g.valg||'')}${g.filtre&&!g.tabell.rader.length?'<p class="m sttig">Nothing matches these filters</p>':sttTabell(g)}</section>`;
  return kilde&&!g.rader.length?alsGruppe('games',v,g).replace('</h2>','</h2>'+kilde):alsGruppe('games',v,g);
}
// Et felt i hodet er tekst, eller {navn, naa, ned} når det kan sorteres på det. En rad med id kjennes igjen når listen sorteres, og glir til den nye plassen. En celle er tekst, {html}, eller {andel} fra 0 til 1 for en søyle. null er noe opptaket ikke viste.
const sttTabell=g=>g.tabell?`<div class="stttb"><table><thead><tr>${g.tabell.hode.map(h=>typeof h==='object'?`<th scope="col" aria-sort="${h.naa?h.ned?'descending':'ascending':'none'}"><button data-do="svsorter" data-id="${esc(h.navn)}">${esc(h.navn)}${h.naa?ic(h.ned?'arrow-down':'arrow-up'):''}</button></th>`:`<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${g.tabell.rader.map(R=>`${R.over?`<tr class="stttg"><th scope="rowgroup" colspan="${g.tabell.hode.length}">${R.over}</th></tr>`:''}<tr${R.id?` data-kid="${esc(R.id)}"`:''}${R.rad?` class="sttar${R.rad.under||R.rad.paa?' paa':''}" data-do="${R.rad.gjor}" data-id="${esc(R.rad.id)}"`:''}>${R.map(c=>`<td>${c===null||c===undefined?'<span class="m">Not recorded</span>':typeof c==='object'?c.andel!==undefined?`<u class="sttan"><i style="width:${Math.max(0,Math.min(1,c.andel||0))*100}%"></i></u>`:c.html:esc(String(c))}</td>`).join('')}</tr>${R.rad?.under?`<tr class="sttau"><td colspan="${g.tabell.hode.length}">${R.rad.under}</td></tr>`:''}`).join('')}</tbody></table></div>${g.tabell.under||''}`:'';
// To og to lister ved siden av hverandre, resten i full bredde.
function sttInnhold(v,G){
  G=G.filter(g=>!g.vis||g.vis());let H='';for(let i=0;i<G.length;i++){const smal=g=>g&&!g.rader.length&&(g.soyler||g.side)&&!g.tabell;if(smal(G[i])&&smal(G[i+1])){H+=`<div class="stto">${sttGruppe(v,G[i])}${sttGruppe(v,G[i+1])}</div>`;i++}else H+=sttGruppe(v,G[i])}return H;
}
const sttAdr=(n,...u)=>[alsAdr('games',n),...u.filter(Boolean).map(encodeURIComponent)].join('/');
// En side under en underside, som en karakter: bildet med navnet på, eller bare navnet når det ikke er noe bilde. Fakta uten verdi vises ikke. En dato har en kortere form (kort) til når det er trangt.
function sttUnder(n,s,k){
  const til=`href="${sttAdr(n,s.id)}">${ic('chevron-left')}${esc(s.navn)}</a>`,F=(k.fakta||[]).filter(f=>f.verdi!==undefined&&f.verdi!==null&&f.verdi!=='');
  const sm=k.sml&&s.under.length>1?`<button class="bt" data-do="sttsml" data-id="${esc(k.id)}" aria-haspopup="menu">Compare</button>`:'',nabo=sttNabo(n,s,k),nav=sm?nabo?nabo.replace('<nav class="sttnb" aria-label="Other characters">',t=>t+sm):`<div class="sttnb">${sm}</div>`:nabo;
  return(k.bilde?`<div class="stthe sttka" style="--t:${spillTone(medNavn(n))}"><span class="bi">${k.bilde}</span><a class="stttb1" ${til}${nav}<div><h2>${esc(k.navn)}</h2></div></div>`:`<div class="sttov"><a class="m" ${til}${nav}<h2>${esc(k.navn)}</h2></div>`)
    +(F.length?`<div class="sttop" style="--n:${F.length}">${F.map(f=>`<div><b>${f.kort?`<span class="sttlg">${esc(String(f.verdi))}</span><span class="sttkt">${esc(f.kort)}</span>`:esc(String(f.verdi))}</b><span>${esc(f.navn)}</span></div>`).join('')}</div>`:'')+sttInnhold(n,k.grupper||[]);
}
// To karakterer ved siden av hverandre. Det høyeste tallet er merket. Det ingen av dem har, er ikke med.
function sttSml(n,s,a,b){
  const A=a.sml(),B=new Map(b.sml().map(r=>[r[0],r[1]])),er=v=>v!==undefined&&v!==null&&v!=='',side=(k,mer='')=>`<div class="sttsk"><span class="sttsi">${k.ikon||''}</span><div><h2><a href="${sttAdr(n,s.id,k.id)}">${esc(k.navn)}</a></h2><span class="m">${esc((k.fakta||[]).slice(0,2).map(f=>f.verdi).filter(Boolean).join(', '))}</span></div>${mer}</div>`;
  const celle=(v,o,f)=>{const best=typeof v==='number'&&typeof o==='number'&&v>o;return`<span role="cell"${best?' class="best"':''}>${er(v)?`${esc(alsT(v,f))}${best?'<i aria-hidden="true"></i><span class="skjul">Highest</span>':''}`:'<span class="m">Not recorded</span>'}</span>`};
  return`<div class="sttsh"><a class="m" href="${sttAdr(n,s.id)}">${ic('chevron-left')}${esc(s.navn)}</a>${side(a)}${side(b,`<button class="bt ikon" data-do="sttsml" data-id="${esc(a.id)}" aria-haspopup="menu" aria-label="Compare with someone else" title="Compare with someone else">${ic('chevron-down')}</button>`)}</div>
  <section class="sttst1"><div class="sttsm" role="table">${A.filter(([t,v])=>er(v)||er(B.get(t))).map(([t,v,f])=>`<div role="row"><span role="rowheader">${esc(t)}</span>${celle(v,B.get(t),f)}${celle(B.get(t),v,f)}</div>`).join('')}</div></section>${smgDel(n,a.id,b.id)}`}
// Veien rett til tallene, fra panelet i Library og fra siden for spillet. Bare spill som har en side i Stats.
document.addEventListener('click',e=>{const a=e.target.closest?.('.sttnb a');if(!a||e.detail||e.ctrlKey||e.metaKey||e.shiftKey)return;const v=a.dataset.nabo;addEventListener('hashchange',()=>setTimeout(()=>(document.querySelector(`.sttnb [data-nabo=${v}]`)||document.querySelector('.sttnb a'))?.focus({preventScroll:true})),{once:true})});
const sttKnapp=(x,c='')=>stsSpill().some(y=>y.n===x.m)?`<a class="bt ${c}" href="${sttAdr(x.m)}">Stats</a>`:'';
const sttHer=(S,u)=>S.find(s=>s.id===u[0])||S[0];
function sttSide(n,u=[]){
  if(n===STTALLE)return sttInnhold(n,alsRegn('games',n));
  const G=alsRegn('games',n),S=sttSider(n,G),her=sttHer(S,u),x=medNavn(n);VIST.set(x.id,x);
  // På smal skjerm står undersidene her, ellers i menyen til venstre.
  const rad=S.length>1?`<nav class="sttfa" aria-label="${esc(vis(n))}">${S.map(s=>`<a href="${sttAdr(n,s.id)}" ${s===her?'aria-current="page"':''}>${esc(s.navn)}</a>`).join('')}</nav>`:'';
  if(her.id){const k=u[1]&&her.under?.find(k=>k.id===u[1]),k2=k?.sml&&u[2]&&u[2]!==u[1]&&her.under.find(k=>k.id===u[2]);return rad+(k2?sttSml(n,her,k,k2):k?sttUnder(n,her,k):her.grupper[0]?.navn===her.navn?sttInnhold(n,her.grupper):`<div class="sttov"><h2>${esc(her.navn)}</h2></div>${sttInnhold(n,her.grupper)}`)}
  const T=sttTopp(n,G);
  return`<div class="stthe${butikkBilde(x)&&!egetBilde(x)?' hxtopp':''}" style="--t:${spillTone(x)}">${spillBilde(x)?`<span class="bi" data-pic="${esc(x.id)}"></span>`:''}<a class="stttb1" href="${alsAdr('games')}">${ic('chevron-left')}All games</a><div>${spillIko(x)}<h2 class="el">${tilSpill(sideFor(x),esc(vis(n)))}</h2></div></div>
  <div class="sttop" style="--n:${T.length}">${T.map(([b,t])=>`<div><b>${esc(b)}</b><span>${t}</span></div>`).join('')}</div>
  ${rad}${sttInnhold(n,her.grupper)}${T[1]?.[1]==='Sessions'?'':'<section class="stttm">Sessions and habits show up here the next time you play it</section>'}`;
}
/* ---------- Karakterene fra alle spillene ---------- */
// Valgt av Mathias 2.1.2027 (st-allespill). Bare karakterer med en lesing av siden sin, så en på lån eller prøve er ikke med. Spillet står i hjørnet.
const STTALLE='~characters';
function sttAlleKort(){
  const L=stsSpill().flatMap(x=>{const g=(statVideo(x.n)||[]).find(s=>s.id==='characters')?.grupper.find(g=>g.kort);return(g?.kort||[]).filter(k=>k.egen!==false).map(k=>({...k,id:x.n+'|'+k.id,spill:x.n,gaa:k.gaa||svAdr(x.n,'characters',k.id),niva:k.c?.niva||k.s?.niva||0}))});
  return L.map(k=>({id:k.id,navn:k.navn,ikon:k.ikon,hjorne:`<i class="stthj">${spillIko(medNavn(k.spill))}</i>`,under:k.niva?`Level ${k.niva}`:'',gaa:k.gaa,f:{spill:k.spill,element:k.f?.element,rarity:k.f?.rarity},s:{niva:k.niva,navn:k.navn}})).sort((a,b)=>b.s.niva-a.s.niva)}
function sttAlle(){
  const L=sttAlleKort(),V=f=>[...new Set(L.map(f).filter(Boolean))],S=V(k=>k.f.spill).sort((a,b)=>vis(a).localeCompare(vis(b),'en'));if(S.length<2)return[];
  const E=V(k=>k.f.element).sort(),fra=e=>S.find(n=>L.some(k=>k.f.spill===n&&k.f.element===e));
  return[{id:'allefolk',navn:'All characters',rader:[],kort:L,filtre:[{id:'spill',navn:'Game',verdier:S.map(n=>[n,vis(n),{html:spillIko(medNavn(n))}])},{id:'element',navn:'Element',verdier:E.map(e=>tkVerdier(fra(e),'element',[e])[0])},{id:'rarity',navn:'Rarity',verdier:V(k=>k.f.rarity).sort().reverse()}].filter(f=>f.verdier.length>1),sortering:[{id:'niva',navn:'Highest level'},{id:'navn',navn:'Name'}]}]}
// Listen til venstre er den samme på alle sidene i Games. Undersidene står under det valgte spillet.
function sttListe(H,v,u=[]){
  const under=()=>{const S=sttSider(v,alsRegn('games',v)),her=sttHer(S,u);return S.length<2?'':`<div class="sttun">${S.map((s,i)=>`${s.fast&&!S[i-1].fast&&i>1?'<hr>':''}<a href="${sttAdr(v,s.id)}" ${s===her?'aria-current="page"':''}><span class="el">${esc(s.navn)}</span>${s.antall?`<span class="m">${esc(String(s.antall))}</span>`:''}</a>`).join('')}</div>`};
  return`<nav class="alsv sttli" aria-label="Games">${H.L.length>8?alsFelt('alsfi',alsFq,'Find a game')+'<p class="m alsing" hidden>No matches</p>':''}<a class="sttal" href="${alsAdr('games')}" ${v||v===STTALLE?'':'aria-current="page"'}>${ic('layers')}<span class="el">All games</span></a>${alsRegn('games',STTALLE).length?`<a class="sttal" href="${alsAdr('games',STTALLE)}" ${v===STTALLE?'aria-current="page"':''}>${ic('users')}<span class="el">All characters</span></a>`:''}<hr>${H.L.map(x=>`<a class="alsj" data-spill="${esc(x.n)}" href="${alsAdr('games',x.id)}" ${x.id===v?'aria-current="true"':''}>${alsIko(x)}<span class="el">${alsNavn(x)}</span><span class="m">${sttTimer(x.m)}</span></a>${x.id===v?under():''}`).join('')}</nav>`;
}
/* Velger du et spill i listen, blir den stående: det blå feltet glir dit, undersidene folder seg ut, og bare høyre side er ny (Mathias valgte A 2.1.2027, an-velgspill). */
// Radene følger adressen sin. Feltet er et eget lag bak teksten mens det glir (glplate i bevegelse.css).
let sttTil=0;const sttListen=()=>page==='stats'?document.querySelector('#view .sttli'):null,sttRader=n=>[...n.children].filter(e=>e.tagName==='A'),sttValgt=n=>sttRader(n).find(e=>e.ariaCurrent);
function sttFor(){
  const n=sttListen();if(!n)return null;const gaar=glNaa()<sttTil,G=e=>gaar&&e?glGaar(e):[],p=n.querySelector(':scope>.glplate'),v=sttValgt(n);
  return{n,gaar,v:v?.hash,p:(p||v)?.getBoundingClientRect(),pG:G(p),uG:G(n.querySelector('.sttun')),hG:G(n.nextElementSibling),nG:G(n),M:new Map(sttRader(n).map(e=>[e.hash,{r:e.getBoundingClientRect(),G:G(e)}]))};
}
// Feltet der det skal ende. spill starter bevegelsen, og når den er ferdig, har raden fargen sin selv igjen.
function sttPlate(n,v,r,o,spill){
  const c=getComputedStyle(v),p=document.createElement('i');p.className='glplate';p.setAttribute('aria-hidden','true');p.style.cssText=`left:${r.left-o.left-n.clientLeft+n.scrollLeft}px;top:${r.top-o.top-n.clientTop+n.scrollTop}px;width:${r.width}px;height:${r.height}px;border-radius:${c.borderRadius};background:${c.backgroundColor}`;
  n.append(p);v.classList.add('glvalgt');spill(p);const ut=()=>{p.remove();v.classList.remove('glvalgt')},a=p.getAnimations()[0];a?a.finished.then(ut,()=>{}):ut();
}
// Svaret er true når listen står der både før og etter. Da toner ikke hele siden inn.
function sttGli(F){
  const n=sttListen();if(!F||!n)return false;
  // Alt måles før noe flyttes.
  const o=n.getBoundingClientRect(),v=sttValgt(n),rv=v?.getBoundingClientRect(),un=n.querySelector('.sttun'),m=innerHeight/2,T={duration:340,easing:GLSTOR},rommer=n.scrollHeight<=n.clientHeight+1&&n.scrollWidth<=n.clientWidth+1;
  const L=sttRader(n).map(e=>{const f=F.M.get(e.hash)?.r,r=e.getBoundingClientRect();return f?.width&&r.width&&(glSynlig(f)||glSynlig(r))?[e,f.left-r.left,Math.max(-m,Math.min(m,f.top-r.top))]:null}).filter(x=>x&&Math.abs(x[1])+Math.abs(x[2])>1);
  sttTil=glNaa()+T.duration;glSpill(n.nextElementSibling,[{opacity:0,transform:'translateY(8px)'},{opacity:1,transform:'none'}],{duration:280});
  if(rv?.width&&F.p?.width&&Math.abs(F.p.left-rv.left)+Math.abs(F.p.top-rv.top)>1){const x=F.p.left-rv.left,y=Math.max(-m,Math.min(m,F.p.top-rv.top)),W=Math.abs(F.p.width-rv.width)>1;
    sttPlate(n,v,rv,o,p=>glSpill(p,[{transform:`translate(${x}px,${y}px)`,...W?{width:F.p.width+'px'}:{}},{transform:'none',...W?{width:rv.width+'px'}:{}}],T))}
  for(const[e,x,y]of L)glSpill(e,[{transform:`translate(${x}px,${y}px)`},{transform:'none'}],T);
  // Rader på vei opp stikker ut under listen. Er det plass til alle, skal den ikke få et rullefelt av det.
  if(rommer&&L.length)glSpill(n,[{overflow:'clip'},{overflow:'clip'}],T);
  if(un)if(F.v!==v?.hash)glSpill(un,[{clipPath:'inset(0 0 100% 0)',opacity:0},{clipPath:'inset(0 0 0 0)',opacity:1}],T);else glVidere(un,F.uG);
  return true;
}
// Tegnes siden på nytt imens, går det videre derfra.
function sttVidere(F){
  const n=F?.gaar&&sttListen();if(!n||n===F.n)return;const v=sttValgt(n),un=n.querySelector('.sttun');
  if(v&&F.pG.length)sttPlate(n,v,v.getBoundingClientRect(),n.getBoundingClientRect(),p=>glVidere(p,F.pG));for(const e of sttRader(n))glVidere(e,F.M.get(e.hash)?.G||[]);if(un)glVidere(un,F.uG);glVidere(n,F.nG);glVidere(n.nextElementSibling,F.hG);
}
const STTDO={...SVKDO,sttvelg:id=>{
    const[gr,f]=id.split('/'),v=alsHer().v,g=alsRegn('games',v).find(g=>g.id===gr);if(!g)return;const V=sttVis(v,gr),r=trykket.getBoundingClientRect(),sett=k=>()=>{alsM.t=0;if(!f)V.s=k;else if(k===undefined)delete V.f[f];else V.f[f]=k;draw();document.querySelector(`[data-do=sttvelg][data-id="${CSS.escape(id)}"]`)?.focus({preventScroll:true})};
    const sett0=sett;if(!f)return meny(['Sort by',...g.sortering.map((o,i)=>['',o.navn,()=>{delete V.l;sett0(o.id)()},{valgt:V.s?V.s===o.id:!i}])],r.right-210,r.bottom+6);
    const F=g.filtre.find(x=>x.id===f),P=F.verdier.map(sttPar),med=P.some(x=>x[2]),foran=ikon=>!med?'':ikon?sttIkon(ikon):'<span class="tkik"></span>';meny([[foran(),'All',sett(undefined),{valgt:V.f[f]===undefined}],...P.map(([k,t,ikon])=>[foran(ikon),t,sett(k),{valgt:V.f[f]===k}])],r.left,r.bottom+6)},
  stsaar:y=>{stsValgt=y;draw();document.querySelector(`[data-do=stsaar][data-id="${y}"]`)?.focus({preventScroll:true})},
  sttvis:v=>{sttVisning=v;try{localStorage.setItem('altmulig-stliste',v)}catch{}draw();document.querySelector(`[data-do=sttvis][data-id="${v}"]`)?.focus({preventScroll:true})},
  sttsorter:x=>{const[gr,id]=x.split('/'),v=alsHer().v,g=alsRegn('games',v).find(g=>g.id===gr);if(!g)return;const V=sttVis(v,gr),[naa,ned]=sttListesort(g,V,sttSortert(g,V));V.l=[id,naa===id?!ned:!/^(navn|vaapen)$/.test(id)];draw();document.querySelector(`[data-do=sttsorter][data-id="${CSS.escape(x)}"]`)?.focus({preventScroll:true})},
  sttsml:id=>{const{v,u}=alsHer(),s=sttSider(v,alsRegn('games',v)).find(s=>s.id===u[0]),r=trykket.getBoundingClientRect();if(!s)return;const g=s.grupper.find(g=>g.kort),L=(g?.kort||[]).filter(k=>k.id!==id&&s.under.some(x=>x.id===k.id));meny(['Compare with',...L.map(k=>[`<span class="tkik sttan1">${k.ikon||''}</span>`,k.navn,()=>{location.hash=sttAdr(v,s.id,id,k.id).replace(/^#/,'')},{valgt:u[2]===k.id}])],r.right-210,r.bottom+6)},
  svkamp:id=>{svKampApen=svKampApen===id?'':id;alsM.t=0;draw();document.querySelector(`button[data-do=svkamp][data-id="${CSS.escape(id)}"]`)?.focus({preventScroll:true})},
  sttnull:gr=>{alsM.t=0;sttVis(alsHer().v,gr).f={};draw()},
  sttprest:n=>{const x=medNavn(n),g=PR?.[prId(x)],o=g&&prFaatt(g)[0];if(!o)return;prGaa={...o,n:''};location.hash=sideAdr(sideFor(x))}};
