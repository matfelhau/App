/* Bla mellom månedene i et svar, og de siste spørsmålene dine i det tomme søket. Settes inn etter sokaar.js av build.py. */
const sqbNavn=(m,n)=>{const[å,i]=m.split('-').map(Number),d=new Date;return`${n?n.toLowerCase()+' ':''}${SVM[i-1]}${å===d.getFullYear()&&i-1<=d.getMonth()?'':' '+å}`};
const sqbFlytt=(m,d)=>{const[å,i]=m.split('-').map(Number);return key(new Date(å,i-1+d,1)).slice(0,7)};
// Måneden før og etter. Det stopper der målingen startet, og ved måneden vi er i.
function sqbPiler(m,n){
  const nå=key(Date.now()).slice(0,7),først=key(dayAt(Math.max(0,age()))).slice(0,7),kn=(x,f)=>x<først||x>nå?'':`<button type="button" class="bt" data-sok="${esc(sqbNavn(x,n))}" aria-label="${fmt(from(x+'-01'),{month:'long',year:'numeric'})}">${f?ic('chevron-left'):''}${fmt(from(x+'-01'),{month:'short'})}${f?'':ic('chevron-right')}</button>`;
  return`<span class="sqb">${kn(sqbFlytt(m,-1),true)}${kn(sqbFlytt(m,1),false)}</span>`;
}
// De tolv månedene fram til den siste i det året. Et trykk åpner måneden.
function sqbAar(m,n){
  const å=m.slice(0,4),idag=key(Date.now()),først=key(dayAt(Math.max(0,age()))),M=Array.from({length:12},(_,i)=>{const a=`${å}-${p2(i+1)}-01`,b=key(new Date(+å,i+1,0));return{m:a.slice(0,7),v:a>idag||b<først?null:span(dagerSiden(a<først?først:a),dagerSiden(b>idag?idag:b),n?'a:'+n:'c:Spill')}}),top=Math.max(1,...M.map(x=>x.v||0));
  if(M.filter(x=>x.v!==null).length<2)return'';
  return`<div class="sqm" style="--c:${n?spillfarge(n):'var(--acc)'}">${M.map(x=>{const d=from(x.m+'-01'),k=fmt(d,{month:'short'}),inn=`<i style="height:${x.v?Math.max(3,x.v/top*44):2}px"></i><span>${k}</span>`;return x.v===null?`<div>${inn}</div>`:`<button type="button" data-sok="${esc(sqbNavn(x.m,n))}" ${x.m===m?'aria-current="true"':''} aria-label="${fmt(d,{month:'long'})}, ${x.v>=1?dur(x.v):'no games'}" data-tip="${esc(`${fmt(d,{month:'long'})}\t${x.v>=1?dur(x.v):'No games'}`)}">${inn}</button>`}).join('')}</div>`;
}
const sqbSok=t=>{$('q').value=t;askStopp();find();$('q').focus()};
/* ---------- De siste spørsmålene ---------- */
// store.spurt er teksten du skrev, nyeste først, høyst tre. Svaret regnes ut på nytt hver gang, så tallet er alltid ferskt.
const sqbTekst=h=>{const e=document.createElement('textarea');e.innerHTML=h;return e.value},sqbSvar=q=>/^(play\b|close\b|sessions$)|\s(pictures?|screenshots?|photos?)$/.test(q)?null:(a=>a?.stor&&/^\D{0,2}\d/.test(a.stor)?a:null)(sokSvar(q)||askHusk(q));
function sqbHusk(){
  const q=q0();if(!q||sokVed||toSok(q))return;const a=sqbSvar(q);if(!a)return;
  const før=store.spurt||[],L=[q,...før.filter(x=>x!==q&&sqbSvar(x)?.h!==a.h)].slice(0,3);if(L.join('\n')===før.join('\n'))return;store.spurt=L;if(loaded)save();
}
function sqbSiste(){
  const R=(store.spurt||[]).map(q=>[q,sqbSvar(q)]).filter(x=>x[1]);
  return R.length?[['Asked lately<button type="button" class="lnk" data-soktom>Clear</button>',R.map(([q,a])=>['',sqbTekst(a.h),sqbTekst(a.stor),()=>sqbSok(q),{bli:true}]),'sqs']]:null;
}
// Trykk på en måned, en pil eller Clear. Sier fra om trykket er tatt.
function sqbTrykk(e){
  const b=e.target.closest('[data-sok]');if(b){sqbSok(b.dataset.sok);return true}
  if(!e.target.closest('[data-soktom]'))return false;delete store.spurt;if(loaded)save();find();$('q').focus();return true;
}
