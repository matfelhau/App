/* All stats: siden for ett spill, med bildet, fire faste tall, og spillets egne tall i den første fanen. Tallene regnes i statspill.js og statvideo.js. Settes inn foran start.js av build.py. */
// Valgt av Mathias 28.12.2026 (spillsiden A). Fanen med egne tall finnes bare når spillet har noen. Har det bare prestasjoner, heter fanen Achievements.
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
const STTFAST=['tid','okter','vaner','mer','prest'];let sttFane='',sttMaal=null;
const sttTimer=m=>m<60?dur(m):`${nf(Math.floor(m/60))} h`,sttKort=n=>dlrNavn(n).replace(/ (19|20)\d\d$/,'');
const sttFelles=(g,maalt)=>[...(maalt?[['tid','Time',[...g('tid'),...g('mer')]]]:g('mer').length?[['tid','More',g('mer')]]:[]),...(g('okter').length?[['okter','Sessions',g('okter')]]:[]),...(maalt&&g('vaner').length?[['vaner','Habits',g('vaner')]]:[])];
// Fanene: [id, navn, gruppene]. Uten økter målt av MAYA er det bare timene øverst, og da er Time borte.
function sttFaner(n,G){
  const g=id=>G.filter(x=>x.id===id),E=G.filter(x=>!STTFAST.includes(x.id)&&!x.fane),M=new Map,P=g('prest'),maalt=g('tid')[0]?.rader.some(r=>r.id==='timer');
  // Et område som gir flere faner, merker hver gruppe med fanen sin: [id, navn].
  for(const x of G)if(x.fane){M.has(x.fane[0])||M.set(x.fane[0],[...x.fane,[]]);M.get(x.fane[0])[2].push(x)}
  if(M.size)return[...M.values(),...(E.length||P.length?[['egen',E.length?'More':'Achievements',[...E,...P]]]:[]),...sttFelles(g,maalt)];
  return[...(E.length||P.length?[['egen',E.length?sttKort(n):'Achievements',[...E,...P]]]:[]),...sttFelles(g,maalt)];
}
// Timene er de samme som i listen til venstre og på Cards, også de fra før MAYA.
function sttTopp(n,G){
  const rad=(g,id)=>G.find(x=>x.id===g)?.rader.find(r=>r.id===id)?.v,S=stsSpill(),x=S.find(x=>x.n===n),L=[[sttTimer(x.m),'Hours played']];
  if(rad('okter','okter')>0){
    const a=rad('okter','apnet'),p=rad('prest','prest'),i=rad('prest','prest-igjen'),r=rad('vaner','rad');L.push([nf(rad('okter','okter')),'Sessions']);if(a>0)L.push([nf(a),'Times opened']);
    if(p!==undefined&&i!==undefined)L.push([`${nf(p)} of ${nf(p+i)}`,'Achievements']);if(L.length<4&&r>0)L.push([nf(r),'Days in a row']);
  }else{const plass=[...S].sort((a,b)=>b.m-a.m).findIndex(x=>x.n===n)+1,t=medNavn(n).sist;L.push([`No. ${plass}`,'Of all your games']);if(t)L.push([alsDato(key(t)),'Last played'])}
  return L;
}
function sttGruppe(v,g){
  const kilde=g.kilde?`<span class="m">${esc(g.kilde)}</span>`:'',hode=mer=>`<div class="alshd"><h2>${esc(g.navn)}</h2>${mer||kilde}</div>`,a=`data-alsg="${esc(g.id)}"`;
  if(g.stor)return`<section ${a}>${hode()}<div class="sttst">${g.rader.map(r=>`<div data-alsr="${esc(['games',v,r.id].join('/'))}"><b>${esc(alsT(r.v,r.f))}</b><span>${esc(r.navn)}</span><small>${[r.uke>0||r.uke===0?`${r.pluss&&r.uke>0?'+':''}${esc(alsT(r.uke,r.f))} this week`:'',r.naar?alsNaar(r,''):''].filter(Boolean).join(', ')}</small></div>`).join('')}</div>${alsLister(g)[0]}${sttTabell(g)}</section>`;
  if(g.punkter)return`<section ${a}>${hode(`<button class="lnk" data-do="sttprest" data-id="${esc(v)}">Show all ${nf(g.alle)}</button>`)}<div class="sttmp">${g.punkter.map(p=>`<div data-alsn="${esc(p.navn)}">${p.bilde}<b>${esc(p.navn)}</b><span>${alsDato(p.k)}</span><span>${p.timer}</span></div>`).join('')}</div></section>`;
  if(g.tabell)return`<section ${a}>${hode()}${sttTabell(g)}</section>`;
  return kilde&&!g.rader.length?alsGruppe('games',v,g).replace('</h2>','</h2>'+kilde):alsGruppe('games',v,g);
}
// En celle er tekst, eller {html}. null er noe opptaket ikke viste.
const sttTabell=g=>g.tabell?`<div class="stttb"><table><thead><tr>${g.tabell.hode.map(h=>`<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${g.tabell.rader.map(R=>`<tr>${R.map(c=>`<td>${c===null||c===undefined?'<span class="m">Not recorded</span>':typeof c==='object'?c.html:esc(String(c))}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`:'';
// To og to lister ved siden av hverandre, resten i full bredde.
function sttInnhold(v,G){
  let H='';for(let i=0;i<G.length;i++){const smal=g=>g&&!g.rader.length&&g.soyler&&!g.tabell;if(smal(G[i])&&smal(G[i+1])){H+=`<div class="stto">${sttGruppe(v,G[i])}${sttGruppe(v,G[i+1])}</div>`;i++}else H+=sttGruppe(v,G[i])}return H;
}
function sttSide(n){
  const G=alsRegn('games',n),F=sttFaner(n,G),x=medNavn(n),T=sttTopp(n,G);
  // Et treff i søket åpner fanen der tallet står.
  if(sttMaal){const f=F.find(f=>f[2].some(g=>sttMaal.gr?g.id===sttMaal.gr:g.rader.some(r=>['games',n,r.id].join('/')===sttMaal.id)));if(f)sttFane=f[0];sttMaal=null}
  const her=F.find(f=>f[0]===sttFane)||F[0];VIST.set(x.id,x);
  return`<div class="stthe" style="--t:${spillTone(x)}">${spillBilde(x)?`<span class="bi" data-pic="${esc(x.id)}"></span>`:''}<a class="stttb1" href="${alsAdr('games')}">${ic('chevron-left')}All games</a><div>${spillIko(x)}<h2 class="el">${tilSpill(sideFor(x),esc(vis(n)))}</h2></div></div>
  <div class="sttop" style="--n:${T.length}">${T.map(([b,t])=>`<div><b>${esc(b)}</b><span>${t}</span></div>`).join('')}</div>
  ${F.length>1||F[0]&&F[0][0]!=='tid'?`<nav class="sttfa" aria-label="${esc(vis(n))}">${F.map(([k,t])=>`<button data-do="sttfane" data-id="${k}" ${k===her[0]?'aria-current="page"':''}>${esc(t)}</button>`).join('')}</nav>`:''}${her?sttInnhold(n,her[2]):''}${T[1]?.[1]==='Sessions'?'':'<section class="stttm">Sessions and habits show up here the next time you play it</section>'}`;
}
// Listen til venstre er den samme på alle sidene i Games.
const sttListe=(H,v)=>`<nav class="alsv sttli" aria-label="Games"><a class="sttal" href="${alsAdr('games')}" ${v?'':'aria-current="page"'}>${ic('layers')}<span class="el">All games</span></a><hr>${H.L.map(x=>`<a class="alsj" data-spill="${esc(x.n)}" href="${alsAdr('games',x.id)}" ${x.id===v?'aria-current="page"':''}>${alsIko(x)}<span class="el">${alsNavn(x)}</span><span class="m">${sttTimer(x.m)}</span></a>`).join('')}</nav>`;
addEventListener('hashchange',()=>{if(!location.hash.startsWith('#stats/games/'))sttFane=''});
const STTDO={sttfane:k=>{sttFane=k;alsApen='';draw();document.querySelector(`[data-do=sttfane][data-id="${k}"]`)?.focus({preventScroll:true})},sttprest:n=>{const x=medNavn(n),g=PR?.[prId(x)],o=g&&prFaatt(g)[0];if(!o)return;prGaa={...o,n:''};location.hash=sideAdr(sideFor(x))}};
