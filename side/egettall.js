/* Dine egne tall på Overview: velg hva hver av de fire boksene viser. Settes inn foran start.js av build.py. */
// store.egettall er [{plass: 0 til 3, hva: '' (alt), 'c:Spill' (en type), 'a:Valheim' (ett program) eller 's:rekke' (et ferdig tall), naar, mot}].
// mot er det linjen under sier: 'f' tiden før, 'v' det vanlige, 'n' ingenting, 'k' hva som er igjen hos Claude og Codex (bare AI i dag, og det boksen viser fra start).
// Før var det fire bokser til, på plass 4 til 7. Det som er valgt der, ligger i filen og tilbys i vinduet.
const ETNAAR={d0:'Today',d7:'7 days',uke:'This week',mnd:'This month',aar:'This year'},ETMOT=['f','v','n','k'],ETFAST=[['','d0'],['c:Spill','d0'],['c:AI','d0'],['s:rekke','d0']],ETSPES={'s:rekke':'Days in a row','s:lengst':'Longest session today','s:alt':'Games in total'},etS=h=>has(ETSPES,h);
const etAlle=()=>Array.isArray(store.egettall)?store.egettall:[],etPaa=i=>etAlle().find(t=>t.plass===i);
const etNavn=h=>etS(h)?ETSPES[h]:h===''?'On the PC':h==='c:Spill'?'All games':h[0]==='c'?visT(h.slice(2)):vis(h.slice(2)),etTid=n=>({d0:'today',d7:'7 days',uke:'this week',mnd:'this month',aar:'this year'})[n];
// Et program som er slettet eller skjult, og en type som ikke finnes mer, kan ikke vises.
const etFinnes=h=>h===''||etS(h)||(h[0]==='c'?alleTyper().includes(h.slice(2)):!nSkjult()(h.slice(2))&&(has(store.apps,h.slice(2))||Object.values(store.days).some(d=>has(d.a||{},h.slice(2)))));
const etIko=h=>h[0]==='a'?ico(h.slice(2)):h===''?`<i class="bl">${ic('monitor')}</i>`:`<i class="${hueC(h.slice(2))}">${ic(TIKON[h.slice(2)]||'layout-grid')}</i>`;
const etTittel=t=>etS(t.hva)?ETSPES[t.hva]:`${esc(etNavn(t.hva))}, ${etTid(t.naar)}`;
// Et ferdig tall: ikonet, verdien og linjen under.
const etSpes=h=>h==='s:rekke'?ntRekke(()=>etSpesTall(h)):etSpesTall(h);
function etSpesTall(h){
  if(h==='s:rekke'){const[st,best]=streak();return{i:`<i class="or">${ic('flame')}</i>`,v:`<b>${st}</b>${st>1&&st===best?'<span class="d up">Record</span>':''}`,u:rpLinje()||(best?sjuDager():'&nbsp;')}}
  const s=otStd(h==='s:lengst'?6:7);return{i:`<i class="${s.h}">${ic(s.ik)}</i>`,v:`<b>${s.v}</b>`,u:s.u};
}
const etSpesFlis=(h,i)=>{const s=etSpes(h);return`<div class="etf"><h3>${s.i}<span class="el">${ETSPES[h]}</span></h3><div class="v">${s.v}</div><p class="el">${s.u||'&nbsp;'}</p>${h==='s:rekke'?'<button class="kfp" data-do="rekkepause" aria-label="Days in a row. Pause it for days you are away"></button>':''}${i===undefined?'':etBlyant(i)}</div>`};
// Dagene perioden har til nå, og dagene før den som den måles mot: like mange, fra starten av perioden før.
function etSpenn(naar){
  const nå=dayAt(0),y=nå.getFullYear(),m=nå.getMonth(),i=k=>-until(key(k));
  if(naar==='d0')return{a:0,A:1,B:1,før:'yesterday'};if(naar==='d7')return{a:6,A:13,B:7,før:'the 7 days before'};
  if(naar==='uke'){const a=(nå.getDay()+6)%7;return{a,A:a+7,B:7,før:'last week'}}
  const mnd=naar==='mnd',s=mnd?new Date(y,m,1):new Date(y,0,1),f=mnd?new Date(y,m-1,1):new Date(y-1,0,1),slutt=mnd?new Date(y,m-1,Math.min(nå.getDate(),new Date(y,m,0).getDate())):new Date(y-1,m,Math.min(nå.getDate(),new Date(y-1,m+1,0).getDate()));
  return{a:i(s),A:i(f),B:i(slutt),før:mnd?'last month by now':'last year by now'};
}
const etSum=(a,b,f)=>b>0?span(a,b,f):(a>0?span(a,1,f):0)+iDag(f);
// Tallet, og linjen under. Har ikke målingen vart så lenge, står det når den begynte, og aldri en null for dager som ikke er målt.
function etRegn({hva:f,naar,mot}){
  const s=etSpenn(naar),først=Math.max(0,age()),m=Math.floor(etSum(Math.min(s.a,først),0,f)+1e-6),fra=`Since ${fmt(dayAt(først),{day:'numeric',month:'long'})}`;
  const mer=(v,t)=>{const d=m-visMin(v);return d?`${d>0?`<span class="up9">${dur(d)} more</span>`:dur(-d)+' less'} than ${t}`:`The same as ${t}`};let u='';
  if(mot==='k')u=f==='c:AI'?agLinje()||rekordLinje(f,rekordDager()[2])||(s.A<=først?mer(span(s.A,s.B,f),s.før):''):'';else if(s.a>først)u=fra;else if(mot==='f')u=s.A>først?'Nothing to compare with yet':mer(span(s.A,s.B,f),s.før);
  else if(mot==='v'){
    // En vanlig dag er snittet for ukedagen, og en vanlig uke er snittet av ukene før, opp til åtte.
    const L=naar==='d0'?like(0).map(d=>mins(d,f)):[1,2,3,4,5,6,7,8].map(i=>[s.a+i*7,i*7]).filter(([a])=>a<=først).map(([a,b])=>span(a,b,f));
    u=L.length>=(naar==='d0'?4:2)?mer(add(L)/L.length,naar==='d0'?`a usual ${ukedag(0)}`:naar==='uke'?'usual by now':'a usual week'):'Nothing to compare with yet';
  }
  return{m,u};
}
function etFlis(t){
  if(!etFinnes(t.hva))return`<div class="etf"><h3><i class="gr0">${ic('help')}</i>Gone</h3><div class="v"><b>–</b></div><p class="el"><button class="etl" data-do="etapne" data-id="${t.plass}">Choose another</button></p></div>`;
  if(etS(t.hva))return etSpesFlis(t.hva,t.plass);const{m,u}=etRegn(t),n=etNavn(t.hva),til=t.hva[0]==='a'&&svSpill(t.hva.slice(2)),c=t.hva.slice(2),kan=t.hva===''||has(FT,c)&&t.hva[0]==='c',liv=t.naar==='d0'&&teller(t.hva);
  return`<div class="etf ${kan&&c&&filt===c?'paa':''}"><h3>${etIko(t.hva)}<span class="el" title="${esc(n)}">${esc(n)}, ${etTid(t.naar)}</span></h3><div class="v"><b>${liv?livTekst(t.hva):dur(m)}</b></div><p class="el">${u||'&nbsp;'}</p>${til?`<a class="kf" href="${sideAdr(c)}" aria-label="${esc(n)}, open its page"></a>`:kan?`<button class="kf" data-do="filt" data-id="${c}" aria-pressed="${filt===c}" aria-label="Show only this in Your day"></button>`:''}${etBlyant(t.plass)}</div>`;
}
const etBlyant=i=>`<button class="etb" data-do="etapne" data-id="${i}" aria-label="Choose what this box shows">${ic('pencil')}</button>`;
// De fire feltene. L er de vanlige, og et eget tall tar plassen til ett av dem.
const etFelt=L=>L.map((h,i)=>{const t=etPaa(i);return ltMerk(t?etFlis(t):h.replace(/<\/div>$/,etBlyant(i)+'</div>'),i)}).join('');
/* ---------- Vinduet ---------- */
let etV=null,etSok='';
const ETNORM=i=>['On the PC today','Played today','AI today','Days in a row'][i];
// Det du bruker mest, først: to spill, programmet med mest AI eller annet, og typene. Det som er valgt, er alltid med.
function etForslag(){
  const S=nSkjult(),R=rank(group(Math.min(27,Math.max(0,age())),0,'','a')).map(x=>x[0]).filter(n=>!S(n)),sp=rank(group(Math.min(27,Math.max(0,age())),0,'c:Spill','a')).map(x=>x[0]).filter(n=>!S(n)).slice(0,2),pr=R.filter(n=>catOf(n)!=='Spill').slice(0,1),ty=rank(group(Math.min(27,Math.max(0,age())),0,'','c')).map(x=>x[0]).filter(c=>c!=='Spill'&&c!=='Annet'&&alleTyper().includes(c)).slice(0,2);
  const L=[...[...sp,...pr].map(n=>'a:'+n),...ty.map(c=>'c:'+c),'c:Spill',''];return etV.hva!==null&&!L.includes(etV.hva)&&etFinnes(etV.hva)?[etV.hva,...L]:L;
}
function etTreff(){const q=etSok.trim().toLowerCase(),S=nSkjult(),T=alleTyper().map(c=>'c:'+c),N=rank(group(Math.max(0,age()),0,'','a')).map(x=>x[0]).concat(toNavn()).filter((n,i,L)=>L.indexOf(n)===i&&!S(n)).map(n=>'a:'+n);return[...N,...T].filter(h=>!q||etNavn(h).toLowerCase().includes(q)).slice(0,8)}
const etKvote=(h,n)=>h==='c:AI'&&n==='d0',etMot=(n,h)=>n==='d0'?[...(etKvote(h,n)?[['k','What is left']]:[]),['f','Yesterday'],['v',`A usual ${ukedag(0)}`],['n','Nothing']]:[['f','The time before'],...(n==='d7'||n==='uke'?[['v','A usual week']]:[]),['n','Nothing']];
const etKnapp=(g,id,t,på,i='')=>`<button type="button" data-do="${g}" data-id="${esc(id)}" aria-pressed="${på}">${i}<span class="el">${esc(t)}</span></button>`;
const etValg=L=>L.length?L.map(h=>etKnapp('ethva',h,etNavn(h),etV.hva===h,h[0]==='a'?ico(h.slice(2)):'')).join(''):'<p class="m">Nothing found</p>';
function etTegn(){
  const e=$('etv');if(!e)return;const M=etMot(etV.naar,etV.hva);if(!M.some(x=>x[0]===etV.mot))etV.mot='f';const s=etS(etV.hva)&&medNatt(()=>etSpes(etV.hva)),r=etV.hva===null?null:s||medNatt(()=>etRegn(etV)),fok=document.activeElement?.closest?.('#etv [data-do]')?.dataset;
  e.innerHTML=`<div class="etg"><div><h4>Show</h4><div class="vk">${etV.mer?'':etValg(etForslag())}${etV.mer?'':Object.keys(ETSPES).map(h=>etKnapp('ethva',h,ETSPES[h],etV.hva===h)).join('')+etAlle().filter(t=>t.plass>3&&etFinnes(t.hva)&&!etAlle().some(x=>x.plass<4&&x.hva===t.hva&&x.naar===t.naar)).map(t=>etKnapp('ethent',t.plass,`${etNavn(t.hva)}, ${etTid(t.naar)}`,etV.hva===t.hva&&etV.naar===t.naar,t.hva[0]==='a'?ico(t.hva.slice(2)):'')).join('')+etKnapp('etmer','','More',false)}</div>${etV.mer?`<label class="sfl sflb">${ic('search')}<input class="in" id="etq" placeholder="Find a game, program or type" aria-label="Find a game, program or type" autocomplete="off" value="${esc(etSok)}"></label><div class="vk" id="etl">${etValg(etTreff())}</div>`:''}<div ${etS(etV.hva)?'inert style="visibility:hidden"':''}><h4>For</h4><div class="vk">${Object.entries(ETNAAR).map(([k,t])=>etKnapp('etnaar',k,t,etV.naar===k)).join('')}</div><h4>${etKvote(etV.hva,etV.naar)?'Line below':'Compared with'}</h4><div class="vk">${M.map(([k,t])=>etKnapp('etmot',k,t,etV.mot===k)).join('')}</div></div></div>
    <div class="etp"><h4>The box</h4><div class="kp"><div>${r?`<h3>${s?s.i:etIko(etV.hva)}<span class="el">${etTittel(etV)}</span></h3><div class="v">${s?s.v:`<b>${dur(r.m)}</b>`}</div><p class="el">${r.u||'&nbsp;'}</p>`:'<h3 class="m">Choose what to show</h3><div class="v"><b>–</b></div><p>&nbsp;</p>'}</div></div></div></div>
    <div class="end">${etPaa(etV.plass)?'<button type="button" class="bt ven" data-do="etnull">Reset to ${ETNORM(etV.plass)}</button>':''}<button type="button" class="bt" data-do="close">Cancel</button><button type="button" class="bt bk" data-do="etbruk" ${r?'':'disabled'}>Save</button></div>`;
  if(fok)[...e.querySelectorAll(`[data-do="${fok.do}"]`)].find(b=>b.dataset.id===fok.id)?.focus({preventScroll:true});
  const q=$('etq');if(q)q.oninput=()=>{etSok=q.value;$('etl').innerHTML=etValg(etTreff())};
}
// Vinduet begynner med det boksen viser nå.
function etApne(i){const t=etPaa(+i)||{hva:ETFAST[i][0],naar:'d0',mot:i==2?'k':'f'};etSok='';etV={plass:+i,hva:etFinnes(t.hva)?t.hva:null,naar:t.naar,mot:t.mot,mer:false};$('dlg').innerHTML=`<div class="f etd"><h2>What should this box show?</h2>${kryss}<div id="etv"></div></div>`;etTegn();if(!$('dlg').open)$('dlg').showModal()}
function etSett(L,t){const før=store.egettall;store.egettall=L.length?L.sort((a,b)=>a.plass-b.plass):undefined;undone=tilFør({egettall:før});if($('dlg').open)$('dlg').close();save();draw();say(t,true)}
const etLagre=({plass,hva,naar,mot})=>{const S=etS(hva),std=ETFAST[plass][0]===hva&&(S||naar==='d0'&&mot===(etKvote(hva,naar)?'k':'f'));etSett([...etAlle().filter(t=>t.plass!==plass),...(std?[]:[{plass,hva,naar:S?'d0':naar,mot:S?'n':mot}])],`${etNavn(hva)} is on Overview.`)};
/* ---------- Fra søket ---------- */
// Et svar for et spill og en tid som går nå, kan stå på Overview.
function etFraSok({t,n}){const naar=t.slag==='dag'?t.a===key(Date.now())&&'d0':t.slag==='uke'?t.na&&'d7':t.b>=key(Date.now())&&t.slag;return naar&&age()>=0?svRad('layout-dashboard','Show on Overview',()=>etVelgPlass(n?'a:'+n:'c:Spill',naar)):null}
function etVelgPlass(hva,naar){
  etV={hva,naar,mot:'f'};$('dlg').innerHTML=`<div class="f etd"><h2>Which number should it replace?</h2>${kryss}<div class="etr">${[0,1,2,3].map(i=>{const t=etPaa(i),f=ETFAST[i]?.[0],G=t&&!etFinnes(t.hva);return`<button type="button" data-do="etplass" data-id="${i}"><b class="el">${G?'Gone':t?etTittel(t):ETNORM(i)}</b><span class="m">${G?'–':t&&!etS(t.hva)?dur(etRegn(t).m):etS(t?.hva??f)?tekstAv(etSpes(t?.hva??f).v.replace(/<span.*/,'')):dur(iDag(f))}</span></button>`}).join('')}</div></div>`;if(!$('dlg').open)$('dlg').showModal();
}
function renskTall(s){if(s.egettall===undefined)return;const P=new Set;s.egettall=(Array.isArray(s.egettall)?s.egettall:[]).filter(t=>t&&Number.isInteger(t.plass)&&t.plass>=0&&t.plass<8&&!P.has(t.plass)&&typeof t.hva==='string'&&(t.hva===''||etS(t.hva)||/^[ac]:./.test(t.hva))&&has(ETNAAR,t.naar)&&ETMOT.includes(t.mot)&&P.add(t.plass)).map(({plass,hva,naar,mot})=>({plass,hva,naar,mot}));if(!s.egettall.length)delete s.egettall}
const ETDO={etapne:etApne,ethent:i=>{const t=etPaa(+i);if(!t)return;Object.assign(etV,{hva:t.hva,naar:t.naar,mot:t.mot,mer:false});etTegn()},ethva:h=>{if(etS(etV.hva)&&!etS(h))etV.mot='f';if(h!==etV.hva&&etKvote(h,etV.naar))etV.mot='k';etV.hva=h;etV.mer=false;etTegn()},etmer:()=>{etV.mer=true;etSok='';etTegn();$('etq').focus()},etnaar:n=>{etV.naar=n;etTegn()},etmot:m=>{etV.mot=m;etTegn()},etbruk:()=>{if(etV.hva!==null)etLagre(etV)},etnull:()=>etSett(etAlle().filter(t=>t.plass!==etV.plass),`${ETNORM(etV.plass)} is back.`),
  etplass:i=>{etLagre({...etV,plass:+i});if(location.hash!=='#oversikt')location.hash='oversikt'}};
