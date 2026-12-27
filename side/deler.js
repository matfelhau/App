/* Felles deler som trenger kode. Utseendet ligger i deler.css, og alle delene vises i side/deler.html. */
// Spør før noe som ikke kan angres. Spørsmålet er overskriften, og knappen sier hva den gjør: bekreft('Delete this session?','14 Nov, 2 h.','Delete session','slettok',id). Kan det angres, bruk say(…,true) i stedet.
// Et valg som finnes, men ikke kan brukes nå. Det reagerer ikke på musa eller trykk, og sier hvorfor når du peker på det eller går til det med Tab.
const sperret=(navn,hvorfor)=>`aria-disabled="true" data-tip="${esc(navn+'\n'+hvorfor)}"`;
const bekreft=(spm,tekst,knapp,gjor,id='')=>{$('dlg').innerHTML=`<div class="f"><h2>${esc(spm)}</h2><p class="m">${esc(tekst)}</p><div class="end"><button class="bt" data-do="close">Cancel</button><button class="bt red" data-do="${gjor}" data-id="${esc(id)}">${esc(knapp)}</button></div></div>`;if(!$('dlg').open)$('dlg').showModal()};
