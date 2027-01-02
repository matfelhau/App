/* Små ting i utseendet: når det er lite plass på disken, bildene i Appearance, kortet om en ny utgave, og grå kort mens spillene hentes. Settes inn foran start.js av build.py. */
// Nesten full: under en tidel ledig, men aldri når det er mer enn 100 GB igjen.
const nestenFull=(f,s)=>f<Math.min(s*.1,100),diskLinje=(n,f,s)=>{const k=line('Disk '+n,`${nf(f)} GB ${nestenFull(f,s)?'left':'free'}`,(1-f/s)*100);return nestenFull(f,s)?k.replace('class="pr','class="pr full').replace('</b></div>','</b></div><p class="fll">Almost full</p>'):k};
const temaValg=v=>`<div class="tmv3" role="group" aria-label="Appearance">${[['system','Windows','w'],['light','Light',''],['dark','Dark','m'],['kveld','Evening','kv']].map(([k,n,c])=>`<button data-do="theme" data-id="${k}" aria-pressed="${v===k}"><i class="${c}"></i>${n}</button>`).join('')}</div>`;
// Kortet nederst i menyen når en ny utgave er klar. Er menyen smal, vises knappen øverst i stedet.
// Hva som er nytt, står i versjonsloggen i Settings, ikke her.
let utvT=0,utvSist='';
function nyUtgave(){const e=$('uc');e.innerHTML='<b>An update is ready</b><p class="utv" role="status" hidden></p><button class="bt" data-do="update">Update</button>';e.hidden=false;utvSist='';utvLes();if(!utvT)utvT=setInterval(utvLes,5e3)}
// Hva utgaven venter på: et spill, et opptak eller en AI. Kjernen sier hvilken av dem (oppVent i core.js), og en eldre kjerne sier ingenting. Et skjult spill får verken navn eller ikon.
function utvTekst(g){
  if(g==='spill'){const n=(medBuf(()=>playing()?.n||synlige().find(spillApent)?.n)||'');return n&&!nSkjult()(n)?[ico(n),`Starts when ${vis(n)} is closed`]:[ic('gamepad-2'),'Starts when the game is closed']}
  if(g==='opptak')return[ic('video'),'Starts when the recording is saved'];
  const a=/^ai:(c?)(x?)$/.exec(g);return a?a[1]&&!a[2]?[ico('Claude'),'Starts when Claude is done']:a[2]&&!a[1]?[ico('Codex'),'Starts when Codex is done']:[ic('sparkles'),'Starts when your AI chats are done']:null;
}
async function utvLes(){
  const e=document.querySelector('#uc .utv');if(!e||!own||document.hidden)return;let g='';try{g=await desk.fs.readFile('oppvent:','utf8')}catch{}
  const r=utvTekst(String(g||'')),h=r?r[0]+`<span>${esc(r[1])}</span>`:'';if(h===utvSist)return;utvSist=h;e.innerHTML=h;e.hidden=!h;for(const x of[e,$('up')])r?x.title=r[1]:x.removeAttribute('title');
}
document.addEventListener('visibilitychange',utvLes);
// Mens butikkene leses, står det grå kort der spillene kommer. Svarer ingen på 20 sekunder, sier siden det som er.
let hentetFra=0;
const henterSpill=()=>{if(!own||!child||bibKlar){hentetFra=0;return false}if(!hentetFra){hentetFra=Date.now();setTimeout(soft,20100)}return Date.now()-hentetFra<2e4};
const graaKort=()=>`<div class="lg3 graa" role="status" aria-label="Looking for your games">${'<div><i></i><i></i><i></i></div>'.repeat(6)}</div>`;
