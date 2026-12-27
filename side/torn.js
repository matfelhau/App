/* Torn, nettspillet: hvor mye energy, nerve, happy og life du har, hvor du er, og beskjed når noe er klart. Settes inn foran start.js av build.py. */
// Alt kommer fra det offisielle API-et, aldri fra en side i nettleseren, og MAYA gjør ingenting i spillet. Lenker går bare til forsiden, og ingen bilder er fra Torn: det er reglene deres.
// store.torn={av: {e: true}, naar: {e: 75}, m: det det alt er sagt fra om, fly: reisemåten i planen, bok: 25 % kortere reise}. Tallene fra Torn ligger bare i minnet.
// Siden er ikke ferdig tegnet. Til den er det, synes ingenting av Torn, og ingenting spørres.
const TNKLAR=false;let tnHar=null,tnInfo={},tnD=null,tnFeil='',tnHenter=false,tnNeste=0,tnTry=0,tnSist=0;
const TNBAR=[['e','Energy','zap','or'],['n','Nerve','flame','ro'],['h','Happy','sun','gr'],['l','Life','heart','bl']],TNAV=new Set(['h']),TNSI=[['land','Landed','When you arrive, and what is full when you get home'],['oc','Organized crime','When your OC is ready'],['drug','Drug cooldown','When it is over']];
const TNFLY={Standard:'Standard',Airstrip:'Airstrip',Private:'Private jet',Business:'Business class'};
// Minutter én vei, fra Torns egen wiki: Standard, Airstrip, Private, Business.
const TNLAND=[['Mexico',24,17,12,7],['Cayman Islands',33,23,17,10],['Canada',39,27,19,12],['Hawaii',127,89,63,38],['United Kingdom',151,106,75,45],['Argentina',158,111,79,47],['Switzerland',166,116,83,50],['Japan',213,149,107,64],['China',229,160,114,69],['UAE',257,180,128,77],['South Africa',282,197,141,85]];
const TNFEIL={form:'That doesn’t look like a Torn key. It is 16 letters and numbers.',kryptering:'This PC can’t store the key safely, so it wasn’t saved.',nokkel:'Torn doesn’t accept this key. Make a new one on Torn and connect again.',nivaa:'This key can’t see your bars. Make a Minimal key, or a custom key with the five choices above.',full:'This is a Full Access key, and MAYA should not have one. Make a Minimal key instead.',nett:'Could not reach Torn.',svar:'Torn didn’t answer the way it should.',mange:'Your tools have asked Torn too often. MAYA waits a little.',stengt:'Torn’s API is closed right now.',fengsel:'The key doesn’t work while you are in federal jail.',borte:'Torn has turned the key off because you haven’t been online for a while. Sign in on Torn.',pause:'You have paused this key on Torn.',mangler:'Connect Torn first.'};
const tnKode=e=>/TORN: (\w+)/.exec(e?.message||'')?.[1]||'svar',tnVis=x=>x[0]!=='torn'||!!tnHar,tnS=()=>store.torn||{},tnPaa=k=>{const a=tnS().av;return has(a||{},k)?!a[k]:!TNAV.has(k)};
function renskTorn(s){
  if(s.torn===undefined)return;const o=obj2(s.torn),K=[...TNBAR,...TNSI].map(x=>x[0]),m=o.m&&typeof o.m==='object'&&!Array.isArray(o.m)?o.m:undefined;
  s.torn={av:Object.fromEntries(Object.entries(obj2(o.av)).filter(([k,v])=>K.includes(k)&&typeof v==='boolean')),naar:Object.fromEntries(Object.entries(obj2(o.naar)).filter(([k,v])=>K.includes(k)&&[25,50,75].includes(v))),...(m?{m}:{}),...(has(TNFLY,String(o.fly))?{fly:o.fly}:{}),...(o.bok===true?{bok:true}:{})};
}
/* ---------- Regning ---------- */
// Når en bar når x. Ingenting spørres for å vite det: Torn sier hvor mye som kommer, og hvor ofte.
function tnNaar(b,x,t){const[c,,inn,hver,tikk]=b;if(c>=x)return t;if(!(inn>0&&hver>0))return Infinity;return t+((tikk||hver)+(Math.ceil((x-c)/inn)-1)*hver)*1e3}
function tnEst(d,nå=Date.now()){
  const B={};for(const[k]of TNBAR){const b=d.b[k];if(!b){B[k]=null;continue}const[c,m,inn,hver,tikk]=b,g=(nå-d.t)/1e3-(tikk||hver),n=inn>0&&hver>0&&g>=0?1+Math.floor(g/hver):0;B[k]={c:c>=m?c:Math.min(m,c+n*inn),m,x:Math.ceil(m*(tnS().naar?.[k]||100)/100),full:tnNaar(b,m,d.t)}}
  const r=d.r,an=r?r.igjen>0?d.t+r.igjen*1e3:0:0,flyr=an>nå,sted=!r||!r.til||r.til==='Torn'?'Torn':r.til,C={};for(const k of['d','m','b'])C[k]=d.c?Math.max(0,d.c[k]-(nå-d.t)/1e3):0;
  const o=d.o||null;return{B,an,flyr,sted,hjemme:!flyr&&sted==='Torn',C,o,ocKlar:!!o&&o.klar>0&&o.klar*1e3<=nå&&!['Successful','Failure','Expired'].includes(o.s)};
}
/* ---------- Beskjedene ---------- */
// Er du borte, venter barene til du er hjemme, for der ute får du ikke brukt dem. Hvert varsel kommer én gang, og er klart igjen når tallet har vært under.
function tnSjekk(E,nå=Date.now(),prøv=false){
  const F=tnS().m,M=structuredClone(F||{}),S=[],full=[],si=(k,x)=>{if(tnPaa(k))S.push(x)};
  for(const[k,n]of TNBAR){const b=E.B[k];if(!b)continue;if(b.c<b.x)delete M[k];else if(!M[k]&&E.hjemme){M[k]=1;if(F&&tnPaa(k))full.push([k,n,b])}}
  const tekst=()=>{const L=full.map(([,n],i)=>i?n.toLowerCase():n),alle=full.every(([,,b])=>b.c>=b.m);return`${ogListe(L)} ${full.length>1?'are':'is'} ${alle?'full':full.length>1?'ready':`at ${nf(full[0][2].c)}`}`};
  let hjem=false;if(E.flyr)M.fly=[E.sted,Math.round(E.an/6e4)*6e4];else if(M.fly){const[til,an]=M.fly;delete M.fly;if(F&&nå-an<18e5&&til===E.sted){if(til==='Torn'){hjem=tnPaa('land');if(hjem)S.push({id:'land',T:'You are back in Torn',s:full.length?tekst():''})}else si('land',{id:'land',T:`You have landed in ${tnI(til)}`,s:''})}}
  if(full.length&&!hjem)S.push({id:'bar-'+full.map(x=>x[0]).join(''),T:tekst(),s:full.map(([,n,b])=>`${n} ${nf(b.c)} of ${nf(b.m)}`).join(', ')});
  if(E.ocKlar){if(M.oc!==E.o.id){M.oc=E.o.id;if(F)si('oc',{id:'oc',T:'Your organized crime is ready',s:E.o.n+(E.hjemme?'':', and you are not in Torn')})}}else if(E.o?.id!==M.oc)delete M.oc;
  if(E.C.d>0)M.drug=1;else if(M.drug){delete M.drug;if(F)si('drug',{id:'drug',T:'Your drug cooldown is over',s:''})}
  if(prøv)return JSON.stringify(M)!==JSON.stringify(F||{});
  varselBorte(i=>{const m=/^torn-bar-([enhl]+)-/.exec(i);return m&&![...m[1]].some(k=>M[k])});
  if(!F||JSON.stringify(M)!==JSON.stringify(F)){store.torn={...tnS(),m:M};dirty=true}
  for(const x of S){varselBorte(i=>i.startsWith('torn-'+x.id.split('-')[0]));varsle('torn',{id:`torn-${x.id}-${nå}`,T:x.T,s:x.s,k:['Show','#torn']})}
}
const tnI=l=>/^(United Kingdom|UAE|Cayman Islands)$/.test(l)?'the '+l:l;
/* ---------- Henting ---------- */
// Hvert minutt når siden er åpen, ellers hvert femte. Er noe på vei til å bli klart, spørres det én gang til først, så du ikke får beskjed om energy du nettopp brukte.
async function tnHent(){
  if(tnHenter||!tnHar)return;tnHenter=true;try{const d=JSON.parse(await desk.fs.readFile('torn:','utf8'));if(!tnHar)return;tnD=d;tnSist=Date.now();tnFeil='';tnTry=0;tnNeste=0;tnSjekk(tnEst(d))}
  catch(e){const k=tnKode(e);if(k!=='spill'&&k!=='vent'){tnFeil=k;tnTry++;tnNeste=Date.now()+(['borte','pause','fengsel'].includes(k)?36e5:Math.min(18e5,6e4*2**tnTry));if(k==='nokkel'||k==='mangler'){tnHar=false;tnD=null}}}
  finally{tnHenter=false}if(page==='torn')soft();
}
function tnTikk(){
  if(!TNKLAR)return;  if(demo||!own||!loaded)return;if(tnHar===null){tnHar=false;desk.fs.readFile('torninfo:','utf8').then(v=>{tnHar=!!v;tnInfo=v?JSON.parse(v):{};if(tnHar){tnHent();soft()}}).catch(e=>{tnFeil=tnKode(e)});return}
  if(!tnHar)return;const nå=Date.now(),alder=tnD?Math.abs(nå-tnSist):Infinity;if(playing()){if(tnD)tnSjekk(tnEst(tnD));return}
  if(nå>=tnNeste&&(alder>=(page==='torn'?6e4:3e5)||alder>=3e4&&tnSjekk(tnEst(tnD),nå,true)))tnHent();else if(page==='torn')soft();
}
setInterval(tnTikk,1e4);
const tnGlem=async()=>{await desk.fs.writeFile('tornnokkel:','','utf8');tnHar=false;tnInfo={};tnD=null;tnFeil='';tnNeste=tnTry=0;if(store.torn)delete store.torn.m;varselBorte(i=>i.startsWith('torn-'))};
/* ---------- Koble til ---------- */
function tnSkjema(){
  if(demo||!own)return say('Available in the app on your PC.');
  $('dlg').innerHTML=`<form id="tnf" class="stf"><h2>Connect Torn</h2><p class="m">MAYA reads your numbers from Torn’s own API and tells you when something is ready. It never does anything in the game.</p><ol><li><div><b>Make a key</b><span class="m">On Torn, open Settings and then API Keys. A Minimal key is enough. Even smaller is a custom key with only bars, cooldowns, travel, organizedcrime and refills under User.</span></div><button type="button" class="bt" data-do="tnapne">Open Torn</button></li><li><div><b>Paste it here</b><input class="in" id="tnk" type="password" autocomplete="off" spellcheck="false" maxlength="40" aria-label="Torn key" required></div></li></ol><dl class="tnv">${[['Data storage','Only on this PC'],['Data sharing','Nobody'],['Purpose','Your own status and notifications'],['Key storage','Encrypted on this PC, used only to ask Torn, not shared'],['Key access','Minimal, or custom with the five choices above']].map(([a,b])=>`<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl><p class="fm" id="tne" role="alert" hidden></p><div class="end"><button type="button" class="bt" data-do="close">Cancel</button><button class="bt bk" id="tng">Connect</button></div></form>`;
  $('tnf').onsubmit=async e=>{e.preventDefault();const i=$('tnk'),k=i.value.trim(),g=$('tng');$('tne').hidden=true;g.disabled=true;g.textContent='Asking Torn …';
    try{await desk.fs.writeFile('tornnokkel:',k,'utf8');i.value='';tnInfo=JSON.parse(await desk.fs.readFile('torninfo:','utf8')||'{}');tnHar=true;tnFeil='';tnD=null;tnNeste=tnTry=0;if(store.torn)delete store.torn.m;if($('tnf'))$('dlg').close();if(page==='torn')draw();else location.hash='torn';say(tnInfo.niva==='Limited Access'?'Torn is connected. This is a Limited key, and Minimal is enough.':'Torn is connected.');tnHent()}
    catch(x){if(!$('tne'))return;$('tne').hidden=false;$('tne').textContent=TNFEIL[tnKode(x)];g.disabled=false;g.textContent='Connect'}};
  if(!$('dlg').open)$('dlg').showModal();
}
const tnValg=(row,btn)=>own&&TNKLAR?[row('Torn, the browser game',tnHar?`Connected with a ${esc((tnInfo.niva||'').replace(' Access','').toLowerCase()||'saved')} key, stored encrypted on this PC and sent only to Torn`:'Energy, nerve, travel and notifications, with your own key',tnHar?btn('Open','tnside')+btn('Remove key','tnglem'):btn('Connect','tnkoble'))]:[];
/* ---------- Siden ---------- */
// Over et døgn fram sier klokkeslettet ingenting uten dagen, så da står bare hvor lenge det er til.
const tnOm=(t,nå=Date.now())=>`${t-nå<864e5?klok(t)+', ':''}in ${dur(Math.max(1,(t-nå)/6e4))}`,tnFull=(t,nå)=>`Full ${t-nå<864e5?'at ':''}${tnOm(t,nå)}`;
function tnPlan(E,nå){
  const M=Object.keys(TNFLY),fly=tnS().fly||(M.includes(tnD.r?.hvordan)?tnD.r.hvordan:'Standard'),i=M.indexOf(fly)+1,f=tnS().bok?.75:1;
  const R=TNLAND.map(L=>{const m=Math.round(L[i]*f)*2,hjem=nå+m*6e4,N=[];for(const[k,n]of TNBAR.slice(0,2)){const b=E.B[k];if(b&&b.full<hjem)N.push([n,b.full<=nå?'Full already':`Full at ${klok(b.full)}, ${dur((hjem-b.full)/6e4)} before you are home`])}if(E.o?.klar>0&&!E.ocKlar&&E.o.klar*1e3<hjem)N.push(['OC',`Ready at ${klok(E.o.klar*1e3)}`]);return`<div><b>${L[0]}</b><span>${dur(m)}</span><span>${klok(hjem)}</span><span class="tnk">${N.map(([a,b])=>`<span class="st or" tabindex="0" data-tip="${esc(a+'\n'+b)}">${a}</span>`).join('')||'<span class="m">Nothing</span>'}</span></div>`});
  return`${hdr('Before you fly','',`<span class="ctl">${sel('tnfly',fly,M.map(k=>[k,TNFLY[k]]),'How you travel')}<label class="tnb"><input type="checkbox" id="tnbok" ${tnS().bok?'checked':''}>Travel book</label></span>`)}<div class="tnp"><div class="m"><span>Country</span><span>There and back</span><span>Home at</span><span>Full or ready before you are home</span></div>${R.join('')}</div><p class="m tnn">If you turn around at once. Flights can differ by about 3%.</p>`;
}
function tnSide(){
  const apne=`<button class="bt" data-do="tnapne">${ic('arrow-up-right')}Open Torn</button>`;
  if(!tnHar)return['Torn','Energy, nerve, travel and more from the browser game.','',`<section>${tomSide('swords','Connect Torn',tnFeil==='nokkel'?TNFEIL.nokkel:'See your energy, nerve and travel here, and get told when something is ready. MAYA only reads, and you do everything in Torn yourself.','<button class="bt bk" data-do="tnkoble">Connect</button>')}</section>`];
  if(!tnD)return['Torn',tnFeil?TNFEIL[tnFeil]:'Asking Torn …',apne+(tnFeil?'<button class="bt bk" data-do="tnigjen">Try again</button>':''),`<section>${empty(tnFeil?'Your numbers show up when Torn answers.':'Waiting for the first numbers.')}</section>`];
  const nå=Date.now(),E=tnEst(tnD,nå),H=E.flyr?E.sted==='Torn'?'On your way home':`Flying to ${tnI(E.sted)}`:E.hjemme?'In Torn':`In ${tnI(E.sted)}`,gammel=tnFeil?`${TNFEIL[tnFeil]} These numbers are from ${klok(tnD.t)}.`:playing()?`Waiting while you play. Counted on from ${klok(tnD.t)}.`:'';
  const K=kpi(TNBAR.filter(([k])=>E.B[k]).map(([k,n,i,h])=>{const b=E.B[k];return[i,h,n,`${nf(b.c)}<small class="tns"> / ${nf(b.m)}</small>`,'',b.c>=b.m?b.c>b.m?'Above full':'Full':b.full<Infinity?tnFull(b.full,nå):'',bar(b.c/b.m*100)]}));
  const rad=(n,v,s='')=>`<div class="row"><div><b>${n}</b>${s?`<p class="m">${s}</p>`:''}</div><div class="ctl">${v}</div></div>`,cd=s=>s>0?dur(Math.max(1,s/60)):'<span class="m">Ready</span>',r=tnD.r;
  const reise=!r?'':E.hjemme?tnPlan(E,nå):hdr('Travel',E.flyr?'':'Energy and nerve wait until you are home')+`<div class="tnr"><b>${H}</b>${E.flyr?`<span class="m">Lands ${E.an-nå<864e5?'at ':''}${tnOm(E.an,nå)}</span>${bar(r.an>r.fra?(nå-r.fra*1e3)/((r.an-r.fra)*1e3)*100:0)}`:''}</div>`;
  const o=E.o,oc=tnD.o===null?'':rad('Organized crime',o?E.ocKlar?tag('Ready','gr'):o.klar?tnOm(o.klar*1e3,nå):esc(o.s):'<span class="m">None</span>',o?esc(o.n)+(o.mangler?'. You are missing the item for it':''):'You are not in one');
  const venter=oc+(tnD.c?rad('Drug cooldown',cd(E.C.d))+(E.C.b>0?rad('Booster cooldown',cd(E.C.b)):'')+(E.C.m>0?rad('Medical cooldown',cd(E.C.m)):''):'')+(tnD.f?rad('Refills today',[tnD.f.e?'':'Energy',tnD.f.n?'':'Nerve'].filter(Boolean).join(' and ')+(tnD.f.e&&tnD.f.n?'<span class="m">Used</span>':' left')):'');
  const sw=(k,n)=>`<input type="checkbox" class="sw" role="switch" id="tn-${k}" aria-label="${n}" ${tnPaa(k)?'checked':''}>`,V=`<section class="set"><div><h2>Tell me</h2><p class="m">Energy, nerve, happy and life wait until you are home. ${vValg('torn').m||vValg('torn').w?'':'All notifications from Torn are off. '}</p><button class="lnk" data-do="tnbjelle">In MAYA or from Windows</button></div><div class="bx">${TNBAR.filter(([k])=>E.B[k]).map(([k,n])=>`<div class="row"><div><label for="tn-${k}">${n}</label></div><div class="ctl">${sel('tnm-'+k,tnS().naar?.[k]||'',[['','When full'],...[75,50,25].map(p=>[p,`From ${nf(Math.ceil(E.B[k].m*p/100))}`])],n+', tell me')}${sw(k,n)}</div></div>`).join('')}${TNSI.filter(([k])=>k==='land'?r:k==='oc'?tnD.o!==null:tnD.c).map(([k,n,s])=>`<div class="row"><div><label for="tn-${k}">${n}</label><p class="m">${s}</p></div><div class="ctl">${sw(k,n)}</div></div>`).join('')}</div></section>`;
  return['Torn',gammel||H+(E.flyr?`, lands at ${klok(E.an)}`:''),apne,K+(reise&&venter?two(reise,hdr('Waiting for')+`<div class="tnl">${venter}</div>`):`<section>${reise||hdr('Waiting for')+venter}</section>`)+V];
}
const TNDO={tnkoble:tnSkjema,tnapne:()=>launch({n:'Torn',u:'https://www.torn.com/'}),tnigjen:()=>{tnNeste=0;tnFeil='';draw();tnHent()},tnside:()=>{location.hash='torn'},tnbjelle:()=>{vApen='v';tegnVarsler()},
  tnglem:async()=>{try{await tnGlem();save();draw();say('The key is removed from this PC. Delete it on Torn too if you don’t need it.')}catch(e){say('Couldn’t remove the key: '+grunn(e))}}};
document.addEventListener('change',e=>{
  const i=e.target.id||'',m=/^tn(m)?-(\w+)$/.exec(i);if(!m&&i!=='tnfly'&&i!=='tnbok')return;if(venterPåFil())return draw();const T={...tnS()};
  if(i==='tnfly')T.fly=e.target.value;else if(i==='tnbok')T.bok=e.target.checked;else if(m[1]){T.naar={...T.naar};if(e.target.value)T.naar[m[2]]=+e.target.value;else delete T.naar[m[2]]}else T.av={...T.av,[m[2]]:!e.target.checked};
  store.torn=T;if(tnD&&T.m&&m?.[1]){const E=tnEst(tnD),b=E.B[m[2]];T.m={...T.m};if(b.c>=b.x&&E.hjemme)T.m[m[2]]=1;else delete T.m[m[2]]}if(loaded)save();draw();
});
