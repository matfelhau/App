/* Svaret på et spørsmål du sier, står i pillen der MAYA lyttet, og siden blir stående (Mathias valgte A 2.1.2027, natt-300: he-sisvar). Settes inn etter talekom.js av build.py.
   Det er det samme svaret som i søket (mayaSvar). Ingenting leses høyt. */
function hsvVis(q){
  const a=mayaSvar(q);if(!a)return sqbSok(q);
  if(a.valg)return tlkTil('uklar',{velg:a.valg.map(([n,v,s])=>({b:v,ik:n?ico(n):'',gjor:()=>hsvVis(s)})),h:a.stor,laer:''});
  tlkTil('svar',{a,q});tlkLukkOm(2e4);
}
const hsvInni=(T,lk)=>{const a=T.a,g=a.fig||a.side||'';return`<div class="tlkr hsv"><button class="tlki" data-do="tkmik" aria-label="Ask something else" title="Ask something else (Ctrl + M)">${ic('mic')}</button><div class="tlkt"><b>${esc(a.stor)}</b><small class="m">${esc(a.h||a.p||'')}</small></div><button class="bt" data-do="hsvmer">Show more</button>${lk}</div>${g?`<div class="hsvf">${g}</div>`:''}`};
const HSVDO={hsvmer:()=>{const q=TLK?.q;tlkLukk();if(q)sqbSok(q)}};
