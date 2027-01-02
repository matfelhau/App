/* Klippene og skjermbildene fra dagen du ser på, i en rad under Your day på Overview (ho-fradag A, valgt av Mathias 2.1.2027). Settes inn foran start.js av build.py. */
// Hele økter er ikke med, for de dekker hele dagen. Skjulte spill, og spill som ikke skal være på Overview, er aldri med.
function fdgListe(k){
  const a=+dayAt(k),b=+dayAt(k-1),inne=t=>t>=a&&t<b,skj=hdSkjult(),K=(OQL||[]).filter(x=>x.type==='klipp'&&inne(x.s)).filter(oqSkjult());let B=[];
  // Bare bildene fra dagen slås opp, for listen kan ha tusenvis.
  const alle=SB;if(alle?.length)try{SB=alle.filter(x=>inne(x[3]));if(SB.length)B=sbListe().L}finally{SB=alle}
  return[...K,...B.map(q=>({type:'bilde',id:q.id,n:q.n,s:q.t,navn:q.navn,hold:q.f,q}))].filter(x=>!skj(x.n)).sort((x,y)=>!!y.hold-!!x.hold||y.s-x.s);
}
const fdgTittel=k=>!k?'From today':k===1?'From yesterday':k<7?`From ${ukedag(k)}`:`From ${otDag(k)}`;
function fradagDel(){
  if(!own)return'';oqLes();const nr=sbNr;hentSkjerm().then(()=>{if(sbNr!==nr&&SB?.length&&page==='oversikt')soft()});
  const k=dagK(),L=fdgListe(k).slice(0,4);if(!L.length)return'';
  // Uten eget navn er det spillet som står, ikke «Screenshot» på hvert bilde.
  return`<section class="fdgd">${hdr(fdgTittel(k),'','<a class="bt" href="#clips">Open Clips</a>')}<div class="fdgr">${L.map(x=>{const b=x.type==='bilde',sp=x.n==='Other'?'':dlrNavn(x.n),slag=b?'Screenshot':'Clip',T=x.navn||sp||slag,u=`${x.navn&&sp?sp+', ':''}${klok(x.s)}`;
    return`<div><button class="oqb" ${b?`data-do="sbapne" data-sb="${esc(x.id)}"`:`data-do="oqvis" data-oq="${esc(x.id)}"`} data-id="${esc(x.id)}" aria-label="${b?'Open':'Watch'} ${T===slag?'':slag.toLowerCase()+', '}${esc(T)}, ${esc(u)}"><i>${ic(b?x.q.sky?'globe':'image':'video')}</i>${b?'':`<em class="fdgp">${ic('play')}</em><span>${oqLen(x.l)}</span>`}</button><b class="el" title="${esc(T)}">${esc(T)}</b><span class="m el" title="${esc(u)}">${esc(u)}</span></div>`}).join('')}</div></section>`;
}
