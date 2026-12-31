/* Siden for et spill som ikke er ute ennå, på samme adresse som siden for et spill. Settes inn foran start.js av build.py. */
// KOMV={Steam-id: det butikksiden sier}. Hentes når siden åpnes, og det som kom sist, vises til svaret er her. Kommer spillet på PC-en, viser adressen den vanlige siden.
const KOMV=new Map,komSpill=n=>(store.slipp||[]).find(x=>likt(x.n)===likt(n));
function komHer(){
  const x=komSpill(sideNavn);if(!x)return null;const y=medNavn(sideNavn);if(y.m||y.k.length)return null;
  // Heter det noe annet på PC-en, kjennes det igjen på nummeret i Steam.
  const z=x.s&&bibliotek().find(z=>z.k.some(e=>e.b==='Steam'&&e.id===x.s));if(z){sideNavn=sideFor(z);return null}return x;
}
async function hentKom(s){
  if(!s||KOMV.has(s)||!own||demo||playing())return;KOMV.set(s,sistTa('kom:'+s)||{});try{const r=JSON.parse(await desk.fs.readFile('steamvare:'+s,'utf8'));KOMV.set(s,r&&typeof r==='object'?r:{});if(r&&Object.keys(r).length)sistGjem('kom:'+s,r)}catch{setTimeout(()=>KOMV.delete(s),6e5);return}if(page==='spill')soft();
}
// Spillet før i serien, når det ligger i Library: «Hades II» kommer etter «Hades», og «Frostpunk 3» etter «Frostpunk 2».
const ROMER=['','i','ii','iii','iv','v','vi','vii','viii','ix','x'];
function forrigeSpill(n){
  const m=/^(.*?\S)\s+(\d{1,2}|[ivx]{1,4})(?=$|\s*[:–-])/i.exec(n.trim());if(!m)return null;const r=/^\d/.test(m[2])?+m[2]:ROMER.indexOf(m[2].toLowerCase());if(!(r>1))return null;
  const N=r===2?[m[1],m[1]+' 1',m[1]+' I']:[`${m[1]} ${r-1}`,`${m[1]} ${ROMER[r-1]||r-1}`],S=skjulteNavn();return synlige().find(x=>!navnene(x).some(k=>S.has(k))&&N.some(k=>navnene(x).includes(likt(k))))||null;
}
const komAapne=(n,u)=>demo?say('In the app on your PC, the store page would open now.'):launch({n,u});
const komSier=x=>x.e&&x.sd&&x.sd!==x.d?`${(x.sk?x.sk==='w':x.q)?'Wikidata':'Steam'} says ${slippTekst(x.sd,true)}`:'';
function kommerSide(x){
  hentKom(x.s);const y={...medNavn(x.n),...(x.s?{sa:x.s}:{})},v=KOMV.get(x.s)||{},ute=erUte(x),b=x.s?', on Steam':'',R=[],ledig=ledigPaa(steamDisk()),f=forrigeSpill(x.n);VIST=new Map([[y.id,y]]);
  const dato=!x.d?'No date yet':x.d.length===10?fmt(from(x.d),{weekday:ute?'long':undefined,day:'numeric',month:'long',year:'numeric'}):slippTekst(x.d,true),om=x.d.length===10&&!ute?slippUnder(x):'';
  const pa=[planAar(),planAar()-1].map(a=>[a,planen(a).findIndex(p=>p&&p.h!=='forslag'&&likt(p.n)===likt(x.n))]).find(p=>p[1]>0),dager=Object.keys(store.spilldag||{}).filter(k=>k>=key(Date.now())&&planEr(k,y)).sort();
  if(v.gb>0)R.push(['server','bl','Size',gbTekst(v.gb),'',ledig===undefined?'From Steam':ledig<v.gb?`${nf(Math.ceil(v.gb-ledig))} GB too much for ${steamDisk()}`:`${nf(Math.floor(ledig))} GB free on ${steamDisk()}`]);
  if(pa)R.push(['calendar','li','Your year',fmt(new Date(pa[0],pa[1]-1,1),{month:'long'}),'',`Your game that month${pa[0]===new Date().getFullYear()?'':`, ${pa[0]}`}`]);
  if(dager.length)R.push(['calendar','gr','Planned',slippTekst(dager[0]),'',dager.length>1?`And ${fl(dager.length-1,'more day')}`:fmt(from(dager[0]),{weekday:'long'})]);
  if(v.demo&&!ute)R.push(['gamepad-2','or','The demo','Free','','On Steam']);
  const knapper=`${ute?koKnapp(x,'slippko').replace('class="bt"','class="bt bk"'):v.demo?'<button class="bt bk" data-do="komdemo">Get the demo</button>':''}${x.s?`<button class="bt ${ute||v.demo?'gl2':'bk'}" data-do="kombutikk">See it on Steam</button>`:''}${own&&!spillBilde(y)?`<button class="bt gl2" data-do="slippvelgb" data-id="${esc(x.id)}">${ic('image')}Choose picture</button>`:''}`,sier=komSier(x);
  const før=f&&(()=>{const F=synligFerdig().filter(q=>navnene(f).includes(likt(q.n))).at(-1);VIST.set(f.id,f);return`<section>${hdr('The game before',F?'':ute?'':'A chance to play it first')}<div class="krad kfor" data-spill="${esc(f.id)}">${spillPynt(f)}<span><b class="el">${tilSpill(sideFor(f),esc(visX(f)))}</b><span class="m el">${F?`Finished ${fmt(from(F.d),{day:'numeric',month:'long',year:'numeric'})}${f.min>=1?`, ${tt(f.min)}`:''}`:f.min>=1?`${tt(f.min)} so far`:'Not started'}</span></span>${iKo(f)>=0?`<b class="m">${iLater(f)?'In Later':'In your queue'}</b>`:F?'':`<button class="bt" data-do="komfor" data-id="${esc(f.n)}">Add to queue</button>`}</div></section>`})();
  return[x.n,'',`<button class="bt" data-do="slippendre" data-id="${esc(x.id)}">Change the date</button><button class="bt" data-do="slippslutt" data-id="${esc(x.id)}">Stop following</button><button class="bt" data-do="tilko">Up next</button>`,
    `<section class="hs"><div class="he khe" data-slipp="${esc(x.id)}" style="--t:${spillTone(y)}">${spillBilde(y)?`<span class="bi khu" data-pic="${esc(y.id)}"></span><span class="bi khb" data-pic="${esc(y.id)}"></span>`:storIko(y)}<div><span class="over">${ute?until(x.d)?'Out now':'Out today':om||(x.d?slippUnder(x):'Coming soon')}</span><h2>${esc(x.n)}</h2><p>${esc(dato)}${x.e&&x.d?', your own date':b}</p><div class="hk">${knapper}</div></div></div>${sier?`<p class="ksies"><span class="m">${esc(sier)}</span><button class="bt liten" data-do="slippbruk" data-id="${esc(x.id)}">Use it</button></p>`:''}</section>`+
    (R.length?kpi(R):'')+(v.k?`<section>${hdr('About',[v.u,...(Array.isArray(v.j)?v.j:[])].filter(Boolean).map(esc).join(', '))}<p class="komt">${esc(v.k)}</p></section>`:'')+(før||'')];
}
const slippMed=id=>(store.slipp||[]).find(x=>x.id===id);
function slippSlutt(id){
  const x=slippMed(id);if(!x)return;const i=store.slipp.indexOf(x),nei=store.slippnei;store.slipp=store.slipp.filter(y=>y!==x);if(x.s)store.slippnei=[...(nei||[]).filter(s=>s!==x.s),x.s].slice(-500);undone=tilFør({slippnei:nei},()=>{(store.slipp||=[]).splice(i,0,x)});save();if(page==='spill'&&sideNavn&&likt(sideNavn)===likt(x.n))KMDO.tilko();else draw();say(`You no longer follow ${visX(x)}.`,true);
}
// Menyen på et spill du følger. Et spill som er ute og ligger på PC-en, har den vanlige menyen på siden sin.
function slippMeny(e){
  const x=slippMed(e.closest?.('[data-slipp]')?.dataset.slipp);if(!x)return null;
  return[...(page==='spill'&&sideNavn?[]:[['arrow-right','Open its page',()=>KMDO.slippside(x.id)]]),...(erUte(x)&&iKo(medNavn(x.n))<0?[['list','Add to Later',()=>DO.slippko(x.id)]]:[]),['calendar','Change the date',()=>slippHand(x.id)],...(own?[['image',egetBilde(slippSpill(x))?'Change picture':'Choose picture',()=>KMDO.slippvelgb(x.id)]]:[]),null,['x','Stop following',()=>slippSlutt(x.id)]];
}
const KMDO={slippvelgb:id=>{const x=slippMed(id);if(x&&!venterPåFil())velgBilde(slippSpill(x),soft)},slippside:id=>{const x=slippMed(id);if(!x)return;location.hash=sideAdr(x.n)},slippslutt:slippSlutt,tilko:()=>{sfane='ko';try{localStorage.setItem('altmulig-spillfane','ko')}catch{}location.hash='spill'},
  slippbruk:id=>{const x=slippMed(id);if(!x?.sd)return;const g={...x};Object.assign(x,{d:x.sd,e:undefined,sd:'',f:'',fd:''});undone=()=>{const y=slippMed(id);if(y)Object.assign(y,{d:g.d,e:g.e,sd:g.sd,f:g.f,fd:g.fd});else store.slipp=[...(store.slipp||[]),g]};save();draw();say(`The date is ${slippTekst(x.d,true)} now.`,true)},
  komdemo:()=>{const x=komSpill(sideNavn),d=KOMV.get(x?.s)?.demo;if(d)komAapne(x.n,'https://store.steampowered.com/app/'+d)},kombutikk:()=>{const x=komSpill(sideNavn);if(x?.s)komAapne(x.n,'https://store.steampowered.com/app/'+x.s)},komfor:n=>leggIKo(n),
  gratisbort:id=>{const g=store.gratisnei;store.gratisnei=[...(g||[]).slice(-99),id];undone=tilFør({gratisnei:g});save();draw();say('Hidden. You find it at the bottom of the list.',true)},gratisvis:id=>{const g=store.gratisnei;store.gratisnei=g.filter(x=>x!==id);undone=tilFør({gratisnei:g});save();draw();say('It is back in the list.',true)},gratisskjult:()=>{gratisApen=!gratisApen;draw()}};
