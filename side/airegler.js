/* Rules for Claude and Codex, øverst under Settings, AI. Godkjent av Mathias 28.12.2026 (skisser/ai-regler-1). Settes inn foran start.js av build.py.
   Én liste gjelder både Claude Code og Codex. Første gang ser Mathias hele teksten og trykker Turn on. Etter det skrives Mathias sine egne endringer av seg selv.
   Var filen ulik listen før endringen (et nytt forslag i en ny utgave av MAYA, eller noen andre har skrevet i den), skrives ingenting før Mathias har sett forskjellen. Filene skrives i program/src/prosjekt.js. */
let rgOpen='',rgVent=new Set,rgKlokke=0,rgSier=['',''],rgSkriver=null;
const rgListe=()=>npAlle().filter(r=>!['start','team'].includes(r.id)),rgPaa=id=>npPaa('alle',id),rgValgte=()=>rgListe().filter(r=>rgPaa(r.id)&&r.t.trim());
const rgTekst=()=>rgValgte().map(r=>(r.n.trim()?`## ${r.n.trim()}\n`:'')+r.t.trim()).join('\n\n');
async function rgHent(naa){if(!own||demo||!naa&&(roSpillForan()||Date.now()-npFilT<15e3))return;npFilT=Date.now();let f;try{f=JSON.parse(await desk.fs.readFile('regler:'))}catch{f={c:{st:'feil'},x:{st:'feil'}}}if(!naa&&roSpillForan()){npFilT=0;return}npFil=f;rgVis()}
// Hva som står på kortet: [tekst, om bryteren er på, om det finnes noe å se på]. Uten bryter når programmet ikke er på PC-en.
function rgKort(k){
  const f=npFil?.[k];if(!f)return['Reading…',false,false,true];if(f.har===false&&f.st==='av')return['Not on this PC',null];
  if(f.st==='av')return['Off',false];if(f.st==='overstyrt')return['Uses AGENTS.override.md instead',null];if(f.st!=='paa')return['Changed outside MAYA',f.st==='endret'||f.st==='merker'||null,true];
  if(f.naa!==rgTekst()&&!rgVent.has(k)&&!rgSkriver)return['Your rules have changed',true,true];const n=f.naa===rgTekst()?rgValgte().length:(f.naa.match(/^## /gm)||[]).length;return[`Follows ${fl(n,'rule')}`,true];
}
const rgKortene=()=>['c','x'].map(k=>{const[t,paa,se,venter]=rgKort(k);return`<div class="rgh${paa?' paa':''}">${ico(k==='x'?'ChatGPT':'Claude')}<span><label for="rgs-${k}">${NPOV[k]}</label><small>${t}</small></span>${se?`<button class="bt liten" data-do="rgse" data-id="${k}">Look at it</button>`:''}${paa===null?'':`<input type="checkbox" class="sw" role="switch" id="rgs-${k}" data-rgs="${k}" ${paa?'checked':''} ${venter?'disabled':''}>`}</div>`}).join('');
const rgRad=r=>{const p=rgPaa(r.id),o=rgOpen===r.id,i=esc(r.id),n=esc(r.n.trim()||'New rule');return`<li class="${p?'':'rgav'}${o?' rgo':''}"><div><input type="checkbox" class="sw" role="switch" id="rgr-${i}" data-npr="alle|${i}" ${p?'checked':''}><div class="rgt"><label for="rgr-${i}">${n}</label>${o?'':`<small class="el">${esc(r.t)}</small>`}</div><button class="bt ikon" data-do="rgapne" data-id="${i}" aria-expanded="${o}" aria-label="Change ${n}">${ic('chevron-down')}</button></div>${o?`<div class="rge"><input class="in" data-npn="${i}" value="${esc(r.n)}" maxlength="80" placeholder="Name" aria-label="Name of the rule"><textarea class="in" data-npt="${i}" rows="4" maxlength="4000" placeholder="What should they do?" aria-label="The rule">${esc(r.t)}</textarea>${r.egen?`<button class="bt liten" data-do="rgslett" data-id="${i}">Delete</button>`:`<button class="bt liten" data-do="rggml" data-id="${i}" ${r.endret?'':'hidden'}>Back to the original</button>`}</div>`:''}</li>`};
const rgSagt=()=>rgSier[0]?`${rgSier[1]?ic('triangle-alert'):rgSier[0]==='Saved'?ic('check'):''}${esc(rgSier[0])}`:'';
const rgSi=(t,feil='')=>{rgSier=[t,feil];const e=$('rgsi');if(e){e.innerHTML=rgSagt();e.classList.toggle('feil',!!feil)}};
// En egen del, så søket i Settings finner den på «rules», «instructions» og «everywhere».
function rgDel(tilbake=''){
  setTimeout(rgHent);
  return`<section class="set rgx"><div class="rgk"><div>${tilbake}<h2>Rules for Claude and Codex</h2><p class="m">They follow these every time, so you don’t have to write them again.</p></div><p class="rgs${rgSier[1]?' feil':''}" id="rgsi" role="status">${rgSagt()}</p></div><div class="bx"><div><span class="skjul">Rules, instructions, everywhere</span><div class="rgto" id="rgto">${rgKortene()}</div><ul class="rgn" id="rgn">${rgListe().map(rgRad).join('')}</ul><button class="bt" data-do="rgny">${ic('plus')}Add your own</button><div class="rgc">${ico('Claude')}<span><b>Claude app</b><small>Paste them there yourself, under Settings</small></span><button class="bt" data-do="rgkopi" data-tip="Settings, Your Claude, Instructions for Claude">${ic('copy')}Copy rules</button></div></div></div></section>`;
}
// Bare kortene og listen tegnes på nytt, så feltet du skriver i, får stå i fred.
function rgVis(liste){
  const a=document.activeElement,v=a?.id&&a.closest?.('#rgto,#rgn')?a.id:a?.dataset?.do==='rgapne'?`[data-do=rgapne][data-id="${CSS.escape(a.dataset.id)}"]`:'',K=$('rgto');if(!K)return;K.innerHTML=rgKortene();if(liste)$('rgn').innerHTML=rgListe().map(rgRad).join('');
  if(v)(v[0]==='['?document.querySelector(v):$(v))?.focus({preventScroll:true});
}
/* ---------- Lagringen ---------- */
// Kalles rett før listen endres. Bare en fil som var lik listen til nå, følger med på endringen av seg selv.
const rgFoer=()=>{const t=rgTekst();for(const k of['c','x']){const f=npFil?.[k];if(f?.st==='paa'&&f.naa===t)rgVent.add(k)}};
const rgEtter=()=>{const g=document.querySelector('#rgn [data-do=rggml]');if(g)g.hidden=!has(npS().t,g.dataset.id);if(!rgVent.size)return;rgSi('Saving…');clearTimeout(rgKlokke);rgKlokke=setTimeout(rgLagre,1e3)};
const rgSkriv=async(k,tekst)=>{try{return await desk.fs.writeFile('regler:',JSON.stringify({sted:k,tekst,h:npFil[k].h}))}catch{return'feil'}};
const rgFeil=r=>r==='byttet'?'The file changed outside MAYA, so nothing was written.':r==='stor'?'Codex reads 32 KB in all, and this would be more. Turn off some rules.':'Nothing was changed. The file may be open in another program.';
function rgLagre(){
  clearTimeout(rgKlokke);if(rgSkriver)return rgSkriver.then(rgLagre);if(!rgVent.size)return Promise.resolve();
  const L=[...rgVent],t=rgTekst();rgVent.clear();
  rgSkriver=(async()=>{let feil='';for(const k of L){const r=await rgSkriv(k,t);if(r!=='ok')feil=rgFeil(r)}rgSkriver=null;await rgHent(true);
    // Endret du noe mens det ble skrevet, var filen lik listen da skrivingen begynte. Da går den nye teksten samme vei.
    if(!feil&&rgTekst()!==t){for(const k of L)if(npFil[k].st==='paa'&&npFil[k].naa===t)rgVent.add(k);rgVis();return rgEtter()}rgSi(feil||'Saved',feil)})();
  return rgSkriver;
}
/* ---------- Vinduet: første gang, av igjen, og når filen er ulik listen ---------- */
// Linjene som er nye og de som blir borte, i rekkefølge.
function rgForskjell(a,b){const A=a?a.split('\n'):[],B=b?b.split('\n'):[],U=[];if(a===b)return A.map(x=>[' ',x]);if(A.length*B.length>4e6)return[...A.map(x=>['-',x]),...B.map(x=>['+',x])];const T=Array.from({length:A.length+1},()=>Array(B.length+1).fill(0));for(let i=A.length-1;i>=0;i--)for(let j=B.length-1;j>=0;j--)T[i][j]=A[i]===B[j]?T[i+1][j+1]+1:Math.max(T[i+1][j],T[i][j+1]);let i=0,j=0;while(i<A.length||j<B.length)if(i<A.length&&j<B.length&&A[i]===B[j])U.push([' ',A[i++]]),j++;else if(i<A.length&&(j>=B.length||T[i+1][j]>=T[i][j+1]))U.push(['-',A[i++]]);else U.push(['+',B[j++]]);return U}
let rgVindu=null; // {k, slag: 'paa'|'av'|'se', t: teksten som vises, og er den som skrives}
function rgBoks(k,slag,feil=''){
  const f=npFil[k],n=NPOV[k],t=rgTekst(),gml=f.naa||'',laast=!['av','paa','endret'].includes(f.st),knapp=(t,g,c='bk')=>`<button class="bt ${c}" data-do="${g}">${t}</button>`;let h='',b='';rgVindu={k,slag,t};
  if(slag==='av'){h=`<h2>Turn off for ${n}?</h2><p class="m">MAYA takes its rules out of <b>${esc(f.fil)}</b>. The list stays in MAYA.</p>`;b=knapp('Turn off','rgfjern')}
  else if(laast){h=`<h2>Changed outside MAYA</h2><p class="m">${f.st==='merker'?'The marks around MAYA’s text are gone, so MAYA won’t touch the file.':f.st==='koding'?'MAYA can’t read this file safely, so it won’t change it.':'MAYA couldn’t read the file.'}</p><p class="m"><b>${esc(f.fil||'')}</b></p>`}
  else if(gml){h=`<h2>${f.st==='endret'?'Changed outside MAYA':'Your rules have changed'}</h2><p class="m">This is what changes in <b>${esc(f.fil)}</b>.</p><div class="npt" id="npdt" tabindex="0" role="region" aria-label="What changes">${rgForskjell(gml,t).map(([m,l])=>`<p${m===' '?'':` class="${m==='+'?'npp':'npb'}"`}><i>${m===' '?'':m==='+'?'+':'−'}${m===' '?'':`<span class="sr">${m==='+'?'New: ':'Gone: '}</span>`}</i>${esc(l)||' '}</p>`).join('')}</div>`;b=knapp(f.st==='endret'?'Use the rules in MAYA':'Save the changes','rgskriv')}
  else{const V=rgValgte();h=`<h2>Turn on for ${n}?</h2><p class="m">This is what ${n} will read, from the next chat.</p><div class="rgp" tabindex="0" role="region" aria-label="The whole text">${V.map(r=>`<p>${r.n.trim()?`<b>${esc(r.n.trim())}</b>`:''}${esc(r.t.trim())}</p>`).join('')||'<p>No rules are on.</p>'}</div>`;b=V.length?knapp('Turn on','rgskriv'):''}
  $('dlg').innerHTML=`<div class="f npd">${h}<p class="er" role="alert">${esc(feil)}</p>${b?`<div class="end"><button class="bt" data-do="close" autofocus>Not now</button>${b}</div>`:''}${kryss}</div>`;if(!$('dlg').open)$('dlg').showModal();
}
async function rgAapne(k,slag){await rgLagre();await rgHent(true);const s=npFil[k].st;if(slag==='av'&&s==='av'||slag==='paa'&&s==='paa'&&npFil[k].naa===rgTekst())return;rgBoks(k,slag)}
// Det som skrives, er nøyaktig det som sto i vinduet. Har filen endret seg imens, skrives ingenting.
async function rgGjor(tekst){if(rgSkriver||!rgVindu)return;const{k,slag}=rgVindu;rgSkriver=rgSkriv(k,tekst);const r=await rgSkriver;rgSkriver=null;await rgHent(true);if(r==='ok'){$('dlg').close();rgSi('Saved');return}if(['av','paa','endret'].includes(npFil[k].st))rgBoks(k,slag,rgFeil(r));else rgBoks(k,'se')}
const RGDO={rgapne:id=>{rgOpen=rgOpen===id?'':id;rgVis(true)},rgse:k=>rgAapne(k,'se'),rgskriv:()=>rgGjor(rgVindu.t),rgfjern:()=>rgGjor(''),
  rgny:()=>{const id='e'+Date.now().toString(36);npS().egne.push([id,'','']);rgOpen=id;save();rgVis(true);document.querySelector(`#rgn [data-npn="${id}"]`)?.focus()},
  rgslett:id=>{rgFoer();const s=npS();s.egne=s.egne.filter(r=>r[0]!==id);rgOpen='';save();rgVis(true);rgEtter()},rggml:id=>{rgFoer();delete npS().t[id];save();rgVis(true);rgEtter()},
  rgkopi:async()=>say(await npKopier(rgTekst())?'Copied. Paste it in Claude under Settings, Your Claude, Instructions for Claude.':'Couldn’t copy it.')};
document.addEventListener('change',e=>{const k=e.target.dataset?.rgs;if(!k)return;const paa=e.target.checked;e.target.checked=!paa;rgAapne(k,paa?'paa':'av')});
document.addEventListener('focusout',e=>{if(e.target.closest?.('#rgn')&&rgVent.size)rgLagre()});
addEventListener('hashchange',()=>{if(rgVent.size)rgLagre();rgSier=['','']});addEventListener('pagehide',()=>{if(rgVent.size)rgLagre()});
