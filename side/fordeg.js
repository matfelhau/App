/* AI-siden, Now: «For you». Det som venter på deg først, så det som er ferdig i dag, fra øktene på PC-en og fra teamene i skyen. Tegnet av Team Idé (skisser/tre-ideer-1, fordeg2). Settes inn foran start.js av build.py. */
// Spørsmålene fra teamene ligger i x[4].sp: [svar eller prøv, tittel, forklaring, når, side i MAYA]. De blir stående til teamet tar dem bort, men ikke lenger enn i sju dager. Filen er offentlig, så den har aldri lenker.
const FDMAKS=10,FDGML=7*864e5,fdSide=p=>PAGES.some(x=>x[0]===p)||['uka','next','stats','to','graf'].includes(p)?p:'';
function fdSpor(nå=Date.now()){
  if(!atMed())return[];return(ATL||[]).flatMap(x=>{const S=(x[4]?.sp||[]).filter(s=>s[3]>0&&nå-s[3]<FDGML&&s[3]-nå<36e5);
    if(S.length)return S.map(s=>({t:s[1],s:s[2],hvem:x[0],naar:s[3],prov:s[0]==='try',p:fdSide(s[4])}));
    // Et team kan også bare si at det venter på deg. Da er meldingen spørsmålet, så lenge den vises slik i listen nederst.
    return x[4]?.du>0&&nå-x[4].du<ATGML?[{t:x[2],s:'',hvem:x[0],naar:x[4].du,prov:false,p:''}]:[]}).sort((a,b)=>b.naar-a.naar);
}
function fdFerdig(K,spor){
  const lagt=K.lagt.filter(r=>['tur','lest'].includes(aiKol(r,true)));
  const idag=key(Date.now()),nå=Date.now(),i=t=>t<=nå+6e4&&key(t)===idag,L=[...K.tur,...K.lest,...lagt].filter(r=>!r.tom&&!rsSpor(r)&&i(r.svart||(r.ferdig&&r.svart===0?0:r.e))).map(r=>({t:aiTit(r),id:r.id,hvem:aiNavn(aiW2(r.id)),naar:r.svart||r.e})),venter=new Set(spor.map(s=>s.hvem+'\n'+s.t));
  if(atMed())for(const x of ATL||[]){const sett=new Set;for(const[st,t,naar]of[[x[1],x[2],x[3]],...(x[4]?.L||[])]){const n=likt(t);if(st==='working'||!i(naar)||sett.has(n)||venter.has(x[0]+'\n'+t))continue;sett.add(n);L.push({t:esc(t),hvem:esc(x[0]),naar})}}
  return L.sort((a,b)=>b.naar-a.naar);
}
function fdVis(K){
  const S=fdSpor(),F=fdFerdig(K,S),U=[...K.vent,...K.tur.filter(rsSpor)],n=U.length+S.length,kutt=(k,L)=>aiFlere.has(k)?L:L.slice(0,FDMAKS),mer=(k,L)=>L.length>FDMAKS?`<button class="bt" data-do="aiflere" data-id="${k}">${aiFlere.has(k)?'Show fewer':`Show all ${L.length}`}</button>`:'';
  if(!n&&!F.length)return`<div class="fdt">${tomSide('check','Nothing is waiting for you','')}</div>`;
  const okt=r=>{const k=aiKol(r);return`<li><i class="fdv">${ic(AIMERKE[k][1])}</i><div><a href="#ai/${r.id}"${aiTitHel(r)}>${aiTit(r)}</a><small>${rsSpor(r)?esc(r.sp.q):aiStatT(r,k)}</small></div><span class="m el">${aiNavn(aiW2(r.id))}</span>${aiPauseKnapp(r,k)}${ayKnapp(r,k).replace(/<svg.*?<\/svg>/,'').replace(/class="bt(?: bk)?/,'class="bt bk')}</li>`},
    spor=s=>`<li><i>${ic(s.prov?'play':'message-circle')}</i><div><b>${esc(s.t)}</b>${s.s?`<small>${esc(s.s)}</small>`:''}</div><span class="m el">${esc(s.hvem)}</span>${s.prov?s.p?`<a class="bt" href="#${s.p}">Try it</a>`:'':`<button class="bt bk" data-do="fdsvar" data-id="${esc(s.hvem)}">Answer</button>`}</li>`;
  return`<div class="fdeg">${n?`<h2>Waiting for you<span>${n}</span></h2><ul class="fdu">${kutt('degv',[...U.map(okt),...S.map(spor)]).join('')}</ul>${mer('degv',[...U,...S])}`:''}${F.length?`<h2>Finished today<span>${F.length}</span></h2><ul>${kutt('deg',F).map(f=>`<li><i>${ic('check')}</i><div>${f.id?`<a href="#ai/${f.id}">${f.t}</a>`:f.t}</div><span class="m el">${f.hvem}</span><time>${klok(f.naar)}</time></li>`).join('')}</ul>${mer('deg',F)}`:''}</div>`;
}
// Svaret gis i Claude-appen, aldri av MAYA. Har du lagt inn lenken til idépanelet, åpnes det for teamet Ideas.
const FDDO={fdsvar:n=>n==='Ideas'&&store.idepanel?IDEDO.iqpanel():nySky('app')};
