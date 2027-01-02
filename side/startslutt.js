/* PC time, Through the day: når dagen ved PC-en begynner og slutter, én stolpe for hver dag de siste fire ukene (Mathias valgte A 2.1.2027, natt-300: ti-startslutt). Settes inn etter pcdogn.js av build.py.
   Tallene er de samme som i kalenderen (pcSpenn): en kveld som går over midnatt, hører til dagen den begynte. */
const DSLDAGER=28;
function dslHtml(){
  const R=[];for(let k=DSLDAGER-1;k>=0;k--){const s=pcSpenn(k);if(!s){R.push({k});continue}const a=pdKlokke(k,s[0]);R.push({k,a,b:Math.min(a+24,Math.max(a+.05,pdKlokke(k,s[1]))),hel:s[1]-s[0]>=864e5,naa:pcNaa(k,s[1])})}
  while(R.length&&R[0].a===undefined)R.shift();if(!R.length)return'';const M=R.filter(r=>r.a!==undefined),H=M.filter(r=>r.k&&!r.naa),lo=Math.floor(Math.min(...M.map(r=>r.a))/3)*3,hi=Math.max(lo+12,Math.ceil(Math.max(...M.map(r=>r.b))/3)*3),st=hi-lo>21?6:3,y=v=>((v-lo)/(hi-lo)*100).toFixed(2),T=[];for(let i=lo;i<=hi;i+=st)T.push(i);
  const helg=k=>[0,6].includes(dayAt(k).getDay()),n=R.length,sist=n-1,hopp=n>14?7:n>7?3:1,vis2=i=>i===sist||i%hopp===0&&sist-i>=Math.ceil(hopp/2);
  return`<section class="dsl">${hdr('When you start and finish',n>=DSLDAGER?'Last 4 weeks':n>1?`Last ${n} days`:'',`<div class="aileg dslleg"><span><i></i>Weekdays</span><span><i class="dslh"></i>Weekends</span></div>`)}
    ${H.length>=PDVENT?`<dl class="dslt"><div><dt>Usually start</dt><dd>${pdKl(pdMed(H.map(r=>r.a)))}</dd></div><div><dt>Usually finish</dt><dd>${pdKl(pdMed(H.map(r=>r.b)))}</dd></div></dl>`:`<p class="m">What is usual for you comes after ${PDVENT} days. ${H.length} of ${PDVENT}.</p>`}
    <div class="dslg"><div class="dsla" aria-hidden="true">${T.map(t=>`<span style="top:${y(t)}%">${p2(t%24)}:00</span>`).join('')}</div><div class="dslf" style="--n:${n}">${T.map(t=>`<u style="top:${y(t)}%"></u>`).join('')}${R.map((r,i)=>{if(r.a===undefined)return'<span></span>';const d=fmt(dayAt(r.k),{weekday:'long',day:'numeric',month:'long'}),t=r.hel?'All day':`${pdKl(r.a)} to ${r.naa?'now':pdKl(r.b)}`;return`<button class="dslk${helg(r.k)?' dslh':''}" data-do="dsldag" data-id="${key(dayAt(r.k))}" aria-label="${d}, ${t}" data-tip="${esc(d+'\n'+t)}"><i style="top:${y(r.a)}%;height:${Math.max(.8,y(r.b)-y(r.a)).toFixed(2)}%"></i></button>`}).join('')}</div>
    <div class="dslx" style="--n:${n}" aria-hidden="true">${R.map((r,i)=>vis2(i)?`<span style="grid-column:${i+1}">${r.k?fmt(dayAt(r.k),SH):'Today'}</span>`:'').join('')}</div></div></section>`;
}
// Et trykk åpner uka i kalenderen. Er det smalt, er dagen den første av de tre som vises.
const DSLDO={dsldag:k=>{const m=mandag(+from(k));pkU=m>=mandag(Date.now())?'':m;pkV='';pkS=Math.max(0,Math.min(4,Math.round((+from(k)-+from(m))/864e5)));DO.pcfane('pckal');$('main').scrollTo?.({top:0})}};
