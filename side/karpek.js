/* Boksen når du peker på en karakter: bildet, navnet og det MAYA har lest fra opptakene. Samme form som for en artist, men uten stolper (Mathias, 31.12.2026). Et trykk åpner karakteren. Settes inn foran start.js av build.py. */
const KPFARGE={Fire:'#e4684f',Pyro:'#e4684f',Ice:'#4aa8dc',Cryo:'#4aa8dc',Hydro:'#4a90e2',Wind:'#3fb58a',Anemo:'#3fb58a',Lightning:'#a765dd',Electro:'#a765dd',Water:'#4a90e2',Light:'#d9b33c',Dark:'#8e42c2',Physical:'#9a9a9a',Quantum:'#6a62d6',Imaginary:'#d9b33c',Dendro:'#6aa82f',Geo:'#d9a13c',Cosmos:'#7fb394',Lakshana:'#c9af3a',Incantation:'#b53a63',Psyche:'#238db1',Anima:'#1fb87c',Chaos:'#8e42c2'};
// To spill kan ha en karakter med samme navn. Spillet du ser på, går foran.
function kpFinn(id){
  const D=[...(svM?[svM]:[]),...gkM.values()].filter(D=>D.P.some(x=>x.id===id)),her=D.find(d=>location.hash.startsWith('#'+svAdr(d.n)))||D[0];return her&&[her,her.P.find(x=>x.id===id)];
}
function kpBoks(id){
  const[D,x]=kpFinn(id)||[];if(!x)return'';const sr=D===svM,navn=sr?svFolk(id):x.navn;if(!navn)return'';
  const element=sr?svF[id]?.[1]||'':x.element,K=sr?x.kamper:D.K.filter(k=>k.folk.includes(x)),sist=Math.max(x.sist||0,...K.map(k=>k.s)),adr=svAdr(D.n,'characters',id);
  const under=(sr?[element,svF[id]?.[2]]:[element,x.vtype||x.art,x.rolle]).filter(Boolean).join(', '),linje=sr?x.topp?.navn&&'Strongest attack: '+x.topp.navn:x.vaapen?.navn&&!/^Genshin/.test(gkSpill(D.n))&&'Weapon: '+x.vaapen.navn;
  const T=[...(sr?[!x.skade&&x.bygg?.karakter&&['Level',nf(x.bygg.karakter.niva)],x.skade&&['Damage',svKort(x.skade)],x.topp&&['Strongest',svKort(x.topp.v)]]:[x.niva&&['Level',nf(x.niva)]]),K.length&&['Fights',nf(K.length)],sist&&['Last seen',near(-until(key(sist)))]].filter(Boolean).slice(0,3);
  const ut=sr?kabgUtSr(x.bygg):kabgUtGk(gkSpill(D.n),x),utH=ut&&[ut.lys(),ut.del()],utstyr=ut&&(utH[0]||utH[1])?`<div class="kpu">${ut.v?`<div>${utH[0]}<span>${esc(ut.v)}</span></div>`:''}${utH[1]?`<div class="kpr">${utH[1]}</div>`:''}</div>`:'';
  return`<div class="pekb karpek" data-karpek="${esc(adr)}"><span class="pekb-b" style="--t:${KPFARGE[element]||'#5b7fd6'}">${svB[id]?svImg(id,118):`<i>${esc(navn.split(/[\s•★]+/).filter(Boolean).slice(0,2).map(t=>t[0]).join(''))}</i>`}</span><div class="pekb-n"><b><span class="el">${esc(navn)}</span>${ic('chevron-right')}</b>${under?`<span class="el">${esc(under)}</span>`:''}</div>${T.length?`<dl>${T.map(([k,v])=>`<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>`:''}${linje?`<p class="el">${esc(linje)}</p>`:''}${utstyr}</div>`;
}
// Bare de små ikonene. De store kortene på Characters og Teams sier det samme selv.
// I et lag står boksen over eller under, så den ikke dekker de andre på laget. I en liste står den ved siden av raden.
const kpId=e=>(e.dataset.svk?e:e.querySelector(':scope>[data-svk]')).dataset.svk;
TITT.push(['#view .svlag [data-svk]',250,e=>kpBoks(kpId(e)),e=>'lag'+kpId(e)+[...document.querySelectorAll('.svlag')].indexOf(e.closest('.svlag'))],['#view :is(.alsmu,.alsli)>:has(>.svb[data-svk])',250,e=>kpBoks(kpId(e)),e=>'kar'+kpId(e)+e.textContent,true]);
document.addEventListener('click',e=>{const k=!e.button&&!e.defaultPrevented&&e.target.closest?.('[data-karpek]');if(k){tittBort();location.hash=k.dataset.karpek}});
