/* Små ting i utseendet: når det er lite plass på disken, bildene i Appearance, kortet om en ny utgave, og grå kort mens spillene hentes. Settes inn foran start.js av build.py. */
// Nesten full: under en tidel ledig, men aldri når det er mer enn 100 GB igjen.
const nestenFull=(f,s)=>f<Math.min(s*.1,100),diskLinje=(n,f,s)=>{const k=line('Disk '+n,`${nf(f)} GB ${nestenFull(f,s)?'left':'free'}`,(1-f/s)*100);return nestenFull(f,s)?k.replace('class="pr','class="pr full').replace('</b></div>','</b></div><p class="fll">Almost full</p>'):k};
const temaValg=v=>`<div class="tmv3" role="group" aria-label="Appearance">${[['system','Same as Windows','w'],['light','Light',''],['dark','Dark','m']].map(([k,n,c])=>`<button data-do="theme" data-id="${k}" aria-pressed="${v===k}"><i class="${c}"></i>${n}</button>`).join('')}</div>`;
// Kortet nederst i menyen når en ny utgave er klar. Er menyen smal, vises knappen øverst i stedet.
async function nyUtgave(v){
  let N=[];try{const L=JSON.parse(await desk.fs.readFile('nyheter:','utf8'));if(Array.isArray(L))N=L.filter(x=>typeof x==='string')}catch{}
  const e=$('uc');e.innerHTML=`<b>${esc(v)} is ready</b>${N.length?`<ul>${N.slice(0,3).map(x=>`<li>${esc(x.split(':')[0])}</li>`).join('')}</ul>`:'<p>MAYA restarts for a moment.</p>'}<button class="bt" data-do="update">Update</button>`;e.hidden=false;
}
// Mens butikkene leses, står det grå kort der spillene kommer. Svarer ingen på 20 sekunder, sier siden det som er.
let hentetFra=0;
const henterSpill=()=>{if(!own||!child||bibKlar){hentetFra=0;return false}if(!hentetFra){hentetFra=Date.now();setTimeout(soft,20100)}return Date.now()-hentetFra<2e4};
const graaKort=()=>`<div class="lg3 graa" role="status" aria-label="Looking for your games">${'<div><i></i><i></i><i></i></div>'.repeat(6)}</div>`;
