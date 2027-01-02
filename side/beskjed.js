/* De små beskjedene: et kort nederst til høyre med bilde, det som skjedde, og en linje til når det er mer å si. Settes inn foran tegning.js av build.py. */
// say() i tegning.js tar imot beskjeden. Her blir det bestemt hvilket bilde den får, og hvor teksten deles. Teksten selv endres aldri, for skjermleseren og prøvene leser den hel.
// Slag: [ikonet, fargen]. gaar er noe MAYA holder på med.
const BESKS={ok:['check','gr'],feil:['triangle-alert','rd'],bort:['trash-2','ga'],ny:['download','bl'],info:['info','bl'],vent:['bell','or'],gaar:['','bl']};
const beskSlag=(t,undo)=>/…$/.test(t)&&!/^The (idea|note)/.test(t)?'gaar'
  :/^(Couldn’t|Nothing was|Tracking stopped|Time can’t|No contact|Still no luck|None of|Windows (couldn’t|didn’t)|MAYA (couldn’t|can’t find))|didn’t (load|get|answer|let|work)|^Steam didn’t|damaged|was missing|couldn’t be |weren’t deleted|(is|are)(n’t| not) (on this PC any more|a picture|a web address|installed)|can’t be opened|not found on Spotify|^That is not/.test(t)?'feil'
  :undo&&/\b(deleted|removed|gone|out of|taken away|no longer|Removed|Deleted)\b/.test(t)||/(is|are) (deleted|gone|in the Recycle Bin)|^Deleted|\bdeleted\.?$/.test(t)?'bort'
  :/^(You (can|don’t|already)|Keep |Choose |That (day|week)|Only |Songs can’t|Song|In the app on|Available in|There (is|are) no|This (is only|is the only|session|chat)|Six |Each |A fund|Every game|MAYA (needs|already|goes|has|reads)|Waiting|It was already|Windows kept)|is(n’t)? (there|already|running|not out)|has \d+ games already|shown a window yet|[tT]ry again|stays in the queue/.test(t)?'info':'ok';
// Spillet beskjeden handler om, når den begynner med navnet eller har det etter et av disse ordene. Et skjult spill har ikke navnet sitt i teksten, og får derfor heller ikke bilde.
function beskSpill(t){
  let f=null;try{for(const x of bibNavn().values()){const n=x.n;if(n.length<3||f&&f.n.length>=n.length)continue;const i=t.indexOf(n);if(i<0||skjultNavnX(x)||/[\p{L}\p{N}]/u.test(t[i+n.length]||' ')||i&&!/(^|\s)(for|of|follow|close|closed|open|to|from|about|when|Removed|Added|Bought|Sold)( the)? $/.test(t.slice(0,i)))continue;f=x}}catch{}
  return f;
}
// Første setning er det som skjedde. Resten, eller grunnen etter kolon, står under. Et punktum i «Dr. Mario» eller «Vol. 2» deler ikke.
function beskDel(t){
  let m=t.match(/^((?:Couldn’t|The app part|Nothing was|Tracking stopped|That didn’t|Time can’t|Force)[^:]*): (.+)$/s);if(m)return[m[1],': ',m[2][0].toUpperCase()+m[2].slice(1)];
  for(const q of t.matchAll(/[.!?] (?=[\p{Lu}“])/gu)){const før=t.slice(0,q.index);if(/(^|\s)(Dr|Mr|Mrs|Ms|St|vs|Vol|No|Jr|Sr|\p{Lu})$/u.test(før))continue;return t[q.index]==='.'?[før,'. ',t.slice(q.index+2)]:[før+t[q.index],' ',t.slice(q.index+2)]}
  return/[^.…]\.$/.test(t)?[t.slice(0,-1),'.','']:[t,'',''];
}
let beskIk=0;
// o: {s: linjen under, b: ferdig bilde, slag, f: det knappen gjør, tid: hvor lenge den står}.
function beskInn(m,t,undo,o={}){
  const slag=o.slag||beskSlag(t,undo),[a,skille,b]=o.s?[t.replace(/\.$/,''),/\.$/.test(t)?'. ':' ',o.s]:beskDel(t),x=!o.b&&['ok','bort','info'].includes(slag)?beskSpill(t):null,[ik,f]=BESKS[slag];
  m.firstElementChild.innerHTML=`<b>${esc(a)}</b><i>${skille}</i>${b?`<small>${esc(b)}</small>`:''}`;
  const ny=o.b||(x?spillIko(x):slag==='gaar'?aySpinn:ic(ik)),e=$('msgb'),k='msgb'+(o.b||x?' bilde':' '+f);if(e.className!==k||e.dataset.b!==ny){e.className=k;e.dataset.b=ny;e.innerHTML=ny}
  // Er ikonet til spillet ikke lest ennå, settes det inn når det er her.
  clearInterval(beskIk);if(x&&e.querySelector('.ikvent')){let i=0;beskIk=setInterval(()=>{const h=spillIko(x);if(++i>12||m.hidden||!h.includes('ikvent')){clearInterval(beskIk);if(!m.hidden){e.dataset.b=h.includes('ikvent')?ic('gamepad-2'):h;e.innerHTML=e.dataset.b}}},200)}
  m.classList.toggle('sang',o.laster===1);m.classList.toggle('sangok',o.laster===2);
}
