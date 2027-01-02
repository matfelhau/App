/* Sessions, visningen All: forslag til merkelapp fra det som er lest i opptakene. Et forslag er stiplet til du sier ja, og et nei huskes på økta. Settes inn foran start.js av build.py. */
// Et modus går foran dagens oppgaver, og de foran et sted. Var det flere av samme slag, gjelder det som skjedde flest ganger. Regnes ut på nytt bare når noe er nytt.
const OFORANG={modus:0,dag:1,sted:2};let oforM={};
function oforAlle(){
  // Én tegning spør for hver økt i listen, og får den samme listen over økter hver gang. Da er svaret klart fra det første spørsmålet.
  const A=gameSess();if(oforM.A===A&&oforM.L===OQL&&oforM.sv===svK&&oforM.gk===gkL)return oforM.M;
  const N=[...new Set(A.map(x=>x.n))];for(const n of N)SVSPILL.test(n)?svData(n):gkSpill(n)&&gkData(n);
  if(oforM.L===OQL&&oforM.sv===svK&&oforM.gk===gkL&&oforM.n===A.length&&oforM.e===A.at(-1)?.e){oforM.A=A;return oforM.M}
  const P=new Map,M=new Map;for(const x of A){const k=khlSpill(x.n);(P.get(k)||P.set(k,[]).get(k)).push(x)}
  const T=new Map;for(const h of khlAlle(N)){const x=P.get(h.k)?.find(x=>khlInne(h,x));if(!x||!h.merke||h.merke.length>MLANG)continue;const t=T.get(x)||T.set(x,new Map).get(x),q=t.get(h.merke)||t.set(h.merke,{r:OFORANG[h.hva],ant:0}).get(h.merke);q.ant++}
  for(const[x,t]of T)M.set(x,[...t].sort((a,b)=>a[1].r-b[1].r||b[1].ant-a[1].ant)[0][0]);
  oforM={A,L:OQL,sv:svK,gk:gkL,n:A.length,e:A.at(-1)?.e,M,T};return M;
}
const oforTil=x=>x.k||x.mnei||x.ka?.[0]===0||pagar(x)?'':oforAlle().get(x)||'';
const oforRute=x=>{const t=oforTil(x);return t&&`<td class="ofor"><span><button data-do="oforja" data-id="${mid(x)}" aria-label="Use tag ${esc(t)} for ${esc(vis(x.n))}, ${oaDagTekst(x)}">${ic('check')}${esc(t)}</button><button class="lukk" data-do="ofornei" data-id="${mid(x)}" data-tip="Don’t use this tag" aria-label="Don’t use tag ${esc(t)}">${ic('x')}</button></span></td>`};
const oaDagTekst=x=>fmt(x.s,{weekday:'short',day:'numeric',month:'short'})+' '+klok(x.s);
const oforKnapp=L=>{const n=L.filter(oforTil).length;return n?`<button class="bt" data-do="oforalle">${ic('check')}Use ${n>1?`all ${nf(n)} suggestions`:'1 suggestion'}</button>`:''};
// Har spillet den samme merkelappen med andre store bokstaver, brukes den.
function oforBruk(L){
  if(venterPåFil()||!L.length)return;const F=L.map(x=>[x,oforTil(x)]).filter(f=>f[1]);if(!F.length)return;
  for(const[x,t]of F)x.k=merkerFor(x.n).find(y=>y.toLowerCase()===t.toLowerCase())||t;
  undone=()=>{for(const[x]of F)delete x.k;save();draw()};save();draw();say(F.length>1?`${nf(F.length)} sessions tagged`:`Tagged ${F[0][0].k}`,true);
}
const oforVidere=(id,f)=>{const A=[...document.querySelectorAll('.ofor [data-do=oforja]')].map(b=>b.dataset.id),i=A.indexOf(id);f();const B=[...document.querySelectorAll('.ofor [data-do=oforja]')];(B[Math.min(i,B.length-1)]||document.querySelector('.oat thead button'))?.focus({preventScroll:true})};
const OFORDO={oforja:(id,...r)=>oforVidere(id,()=>{const x=merkOkt(id);if(x)oforBruk([x])}),
  ofornei:id=>{const x=merkOkt(id);if(!x||venterPåFil())return;oforVidere(id,()=>{x.mnei=1;undone=()=>{delete x.mnei;save();draw()};save();draw();say('Suggestion removed',true)})},
  oforalle:()=>oforBruk(oforListe)};
let oforListe=[];
