/* Felles deler som trenger kode. Utseendet ligger i deler.css, og alle delene vises i side/deler.html. */
// Spør før noe som ikke kan angres. Spørsmålet er overskriften, og knappen sier hva den gjør: bekreft('Delete this session?','14 Nov, 2 h.','Delete session','slettok',id). Kan det angres, bruk say(…,true) i stedet.
// Et valg som finnes, men ikke kan brukes nå. Det reagerer ikke på musa eller trykk, og sier hvorfor når du peker på det eller går til det med Tab.
const sperret=(navn,hvorfor)=>`aria-disabled="true" data-tip="${esc(navn+'\n'+hvorfor)}"`;
const bekreft=(spm,tekst,knapp,gjor,id='')=>{$('dlg').innerHTML=`<div class="f"><h2>${esc(spm)}</h2><p class="m">${esc(tekst)}</p><div class="end"><button class="bt" data-do="close">Cancel</button><button class="bt red" data-do="${gjor}" data-id="${esc(id)}">${esc(knapp)}</button></div></div>`;if(!$('dlg').open)$('dlg').showModal()};
/* ---------- Boksen når du peker på en dag ---------- */
// Samme oppbygning overalt: dagen og hele tiden øverst, så sammenligningen, og de fire største under en tynn strek. Alt annet er én linje, «Other».
// L er [[navnet, minuttene]], størst først. type er true for typer med fargeprikk, ellers programmer med ikon. Er det bare én igjen, står den med navnet sitt.
function tipListe(L,type=false){
  L=L.filter(x=>x[1]>=1);const annet=type?L.filter(x=>x[0]==='Annet'):[],R=L.filter(x=>!annet.includes(x)),topp=R.slice(0,!annet.length&&R.length===5?5:4),rest=[...R.slice(topp.length),...annet];
  return topp.map(([n,m])=>type?`\n\u0002${ringF(n)}|${visT(n)}\t${dur(m)}`:`\n\u0001${n}\t${dur(m)}`).join('')+(rest.length?`\n\u0002an|Other\t${dur(rest.reduce((s,x)=>s+x[1],0))}`:'');
}
// En dag som ikke er ferdig, måles ikke mot en hel.
const tipMot=(m,w,navn,naa)=>{const d=Math.round(m)-Math.round(w);return`\n${naa?`${navn} was ${dur(w)}`:d?`${dur(Math.abs(d))} ${d>0?'more':'less'} than ${navn}`:`The same as ${navn}`}`};
/* ---------- Rad med spill å velge mellom ---------- */
// G er [[spill, minutter]], mest spilt først. De tre første er knapper, resten ligger under More, som har søk når den er lang. Et spill valgt derfra tar den siste plassen, så raden er like lang uansett.
function spillKnapper(G,valgt,gjor,hva='Show one game'){
  const alle=G.length<=4,V=G.slice(0,alle?4:3);if(valgt&&!V.some(g=>g[0]===valgt)){const x=G.find(g=>g[0]===valgt);if(x)V[V.length-1]=x}
  return`<div class="oag" role="group" aria-label="${hva}">${V.map(([n,m])=>`<button class="bt" data-do="${gjor}" data-id="${esc(n)}" aria-pressed="${n===valgt}">${ico(n)}<span class="el">${esc(vis(n))}</span><span class="m">${m<60?dur(m):nf(Math.floor(m/60))+' h'}</span></button>`).join('')}${alle?'':`<span data-spillrad="${gjor}">${sel(gjor+'mer','',[['','More'],...G.filter(g=>!V.includes(g)).map(([n])=>[n,vis(n)])],'More games')}</span>`}</div>`;
}
document.addEventListener('change',e=>{const s=e.target.closest?.('[data-spillrad]');if(s&&e.target.value)DO[s.dataset.spillrad](e.target.value)});
// Skyveknappen viser hvor langt den er dratt. Startverdien settes med skyvP der den tegnes.
const skyvP=(v,min,maks)=>`--p:${maks>min?((v-min)/(maks-min)*100).toFixed(1):100}%`;
document.addEventListener('input',e=>{const s=e.target;if(s.matches?.('.skyv'))s.style.cssText=skyvP(+s.value,+s.min,+s.max)},true);
