/* AI: Good night med skyen (Mathias sa ja 2.1.2027, natt-500: ai-skynatt). Byggearket er runde5/sky.md, del 6. Settes inn etter skyvidere.js av build.py.
   Trykker du Good night med bryteren på, skriver Claude en oppsummering i hver chat, og den går videre i skyen. Det som ikke går, fortsetter på PC-en. Ingen er der til å svare, så åpne lagre blir alltid på PC-en. */
// NTKK er hva som er funnet ut om en chat: {st: 'ja' eller 'nei', t}. NTK er de som er på vei ut i natt: {id, w, E: det som venter på den, t, st, bedt, ute}
const NTKK=new Map;let NTK=[],ntkLeser=false,ntkStarter=false,ntkGaar=false,ntkRest=true;
const NTKBE='I’m going to bed, and this goes on in a new chat in the cloud. Stop at a good place now, and write a summary for it: what we want, what is done, what is left, which files matter, and what we decided. Leave out keys, passwords and folder paths. If nothing is left to do, write only NOTHING LEFT. Answer with only the summary.',NTKHER='It didn’t start in the cloud. Go on with it here instead.';
// Det som venter på chatten, må kunne bli med. Ellers hadde det startet på PC-en før arbeidet var gjort.
const ntkEtter=id=>AVT.filter(v=>v.e===id),ntkMed=r=>ntkEtter(r.id).every(v=>v.h==='ny'&&v.k==='c'&&!v.b&&!v.E&&!v.i&&v.w===aiW2(r.id))&&!AVT.some(v=>v.E&&v.w===aiW2(r.id));
const ntkKan=r=>SXC.paa&&r.id[0]==='c'&&CVD?.id!==r.id&&ntkMed(r)&&NTKK.get(r.id)?.st==='ja',ntkPaa=()=>SXC.paa&&GNTV.sky!==false,ntkListe=()=>ntkPaa()?gntJobb().filter(ntkKan):[];
// Leses én om gangen mens vinduet er åpent. Til svaret er der, står chatten som «On this PC».
async function ntkSjekk(){
  if(ntkLeser||!ntkPaa()||playing())return;ntkLeser=true;
  try{for(const r of gntJobb()){const g=NTKK.get(r.id);if(r.id[0]!=='c'||g&&Date.now()-g.t<12e4||!gntOppe())continue;let st='nei';
    try{const l=JSON.parse(await desk.fs.readFile('skychatlager:'+r.id));if(l.st==='ok'&&await desk.fs.readFile('skychatapen:'+r.id)==='nei'&&['sender','ko','skriv','bak'].includes((await acLes('aichat',r.id)).kan)&&ntkHele(await sxcFiler(r.id)))st='ja'}catch{}NTKK.set(r.id,{st,t:Date.now()});gntTegn()}}finally{ntkLeser=false}
}
const ntkHele=F=>!F.feil&&!F.L.some(x=>x[2]||x[3])&&F.V.size===F.L.length;
const gntOppe=()=>$('dlg').open&&!!$('dlg').querySelector('.gntf');
const ntkHvor=sky=>`<span class="ntkh${sky?' ntks':''}">${ic(sky?'cloud':'monitor')}${sky?'In the cloud':'On this PC'}</span>`;
const ntkValg=()=>SXC.paa?`<label>Continue in the cloud when possible<input type="checkbox" class="sw" role="switch" id="gntsky" ${ntkPaa()?'checked':''}></label>`:'<div>Continue in the cloud when possible<button type="button" class="bt" data-do="ntksett">Set up</button></div>';
/* ---------- Natten ---------- */
// st: '' ikke bedt ennå, 'ber', 'skriver' oppsummeringen, 'klar' til kallet, 'sjekk' det kan ha startet, og 'her' den skal få vite at den går videre på PC-en. ute: kallet er på vei.
const ntkHusk=()=>{const L=NTK.filter(x=>x.bedt).map(x=>[x.id,x.t,x.E,x.st==='her'?1:0]);L.length?localStorage.setItem('maya-nattsky',JSON.stringify(L)):localStorage.removeItem('maya-nattsky')};
// De som alt er på vei, beholdes når Good night trykkes en gang til.
function ntkStart(L){for(const r of L){if(NTK.some(x=>x.id===r.id))continue;const x={id:r.id,w:aiW2(r.id),tit:cvdTit(r.id),E:ntkEtter(r.id).map(v=>v.nr),t:Date.now(),t0:Date.now(),st:''};x.klar=ntkHold(x);NTK.push(x)}ntkRunde()}
const ntkHold=async x=>{for(const nr of x.E)if(await avtGjor({gjor:'hold',nr,til:Date.now()+18e5})!=='ok')return false;x.h=Date.now();return true},ntkSlipp=x=>{for(const nr of x.E)avtGjor({gjor:'hold',nr,til:0})};
function ntkFerdig(x){NTK=NTK.filter(y=>y!==x);ntkHusk();if(NTK.length)return;
  // Uten «Keep the PC awake» holdes den bare våken til kallene er ferdige.
  if(!ntkRest)desk.fs.writeFile('godnatt:','{"paa":false}').then(()=>acHent(),()=>{})}
// Gikk det ikke, fortsetter chatten på PC-en, og det som ventet på den, venter igjen.
function ntkTilbake(x){ntkSlipp(x);if(!x.bedt||x.ingenting)return ntkFerdig(x);x.st='her';x.sist=0;ntkHusk()}
// Beskjeden prøves til den er kommet fram, men sendes aldri to ganger.
async function ntkSi(x){
  if(x.sist&&Date.now()-x.sist<3e4)return;if(Date.now()-x.t0>504e5)return ntkFerdig(x);const igjen=!!x.sist;x.sist=Date.now();
  if(igjen)try{const d=await acLes('aichat',x.id);if((d.koe||[]).some(q=>acLik(q.tekst,NTKHER))||(d.S||[]).some(m=>m[0]==='m'&&m[2]>x.t&&acLik(m[1],NTKHER)))return ntkFerdig(x)}catch{}
  const s=await flgTil(x.id,NTKHER);if(['sender','koe','borte','flyttet'].includes(s))ntkFerdig(x);
}
// Kom det ikke noe svar, eller ble MAYA startet på nytt imens, ses det etter på GitHub i tjue minutter før chatten går videre her.
async function ntkSe(x){
  if(Date.now()<(x.fra||0)||Date.now()-(x.sist||0)<15e3)return;x.sist=Date.now();if(x.E.length&&Date.now()-(x.h||0)>6e5)await ntkHold(x);
  const t=await desk.fs.readFile('skychat:ny'),V=JSON.parse(t).V;if(!Array.isArray(V)||x.st!=='sjekk')return;sxcTa(t);const v=V.findLast(v=>v[0]===x.id&&v[1]>x.t);
  if(!v||v[3]==='uviss'&&Date.now()-v[1]>12e5){x.sist=0;return ntkTilbake(x)}if(v[3]!=='ok')return;for(const nr of x.E)await avtGjor({gjor:'bort',nr});beVekk(x.id);ntkFerdig(x);avtHent();
}
async function ntkEn(x){
  if(!own||demo||Date.now()<(x.fra||0))return;if(x.st==='her')return ntkSi(x);if(x.st==='sjekk')return ntkSe(x);
  // Good night kan slås av mens noe leses, så det sjekkes etter hvert steg.
  const ute=()=>!NTK.includes(x)||x.st==='her',klar=await x.klar;if(ute())return;
  // Står den lenge og venter på et svar fra deg, skal den ikke plutselig starte i skyen om morgenen.
  if(!klar||Date.now()-x.t0>288e5)return ntkTilbake(x);if(x.E.length&&Date.now()-x.h>6e5){await ntkHold(x);if(ute())return void ntkSlipp(x)}
  if(!x.st){x.st='ber';x.t=Date.now();const s=await flgTil(x.id,NTKBE),sendt=s==='sender'||s==='koe';if(ute()){if(sendt){x.bedt=true;if(!NTK.includes(x))NTK.push(x);x.st='her';ntkHusk()}return}if(s==='spill'){x.st='';return}if(!sendt)return ntkTilbake(x);x.bedt=true;x.st='skriver';ntkHusk();return}
  if(x.st==='skriver'){
    // Kan den lese beskjeden ved neste steg, gjør den det. Ellers kommer den når den er ferdig med det den holder på med.
    if(!x.styrt)try{const q=((await acLes('aichat',x.id)).koe||[]).findLast(q=>acLik(q.tekst,NTKBE)&&q.st==='venter');if(ute())return;if(q?.styr){x.styrt=true;await desk.fs.writeFile('aikoe:',JSON.stringify({id:x.id,nr:q.nr,gjor:'styr'}))}}catch{}
    const t=await cvdLes(x,NTKBE);if(ute()||t===null)return;if(!t)return ntkTilbake(x);x.ingenting=/^\W*NOTHING LEFT\W*$/i.test(t.trim());if(x.ingenting&&!x.E.length)return ntkFerdig(x);x.sum=x.ingenting?'':t.trim().slice(0,2e4);x.st='klar'}
  if(x.st!=='klar'||ntkStarter)return;ntkStarter=true;
  try{const F=await sxcFiler(x.id);if(ute()||F.feil&&playing())return;
    // Ingen er der til å velge filer. Er det noe som ikke kan bli med, hadde skyen gått videre uten det.
    if(!ntkHele(F))return ntkTilbake(x);x.ute=true;
    const r=await sxcKall({id:x.id,w:x.w,tekst:x.ingenting?'The chat I had on my PC is done. Go on with the next thing.':'Go on with what is left. I’m asleep, so do as much as you can without asking.',tit:x.tit||'A chat from this PC',foran:x.sum?'Claude wrote this summary of the chat I had on my PC:\n'+x.sum:'',videre:true,natt:true,...(x.E.length?{etter:x.E}:{})},F.V.size?F:null);
    // Et spill eller et annet kall: ingenting er sendt, så det prøves igjen. Alt annet prøves aldri en gang til.
    if(['spill','opptatt','byttet'].includes(r.st)&&(x.n=(x.n||0)+1)<120)return;if(r.st==='uviss'){x.st='sjekk';x.sist=Date.now();return ntkHusk()}if(r.st!=='ok')return ntkTilbake(x);beVekk(x.id);ntkFerdig(x)}finally{ntkStarter=x.ute=false;sxcHent();avtHent()}
}
// Slår du av Good night imens, fortsetter alt på PC-en. Et kall som alt er på vei, får gå ferdig.
const ntkAv=()=>{for(const x of[...NTK])if(!x.ute&&x.st!=='her'&&x.st!=='sjekk')ntkTilbake(x);ntkRunde()},ntkUte=()=>NTK.filter(x=>x.st!=='her');
async function ntkRunde(){if(ntkGaar||!NTK.length||playing())return;ntkGaar=true;try{await Promise.all([...NTK].map(x=>ntkEn(x).catch(()=>{})))}finally{ntkGaar=false}}
setInterval(ntkRunde,3e3);
// Ble MAYA startet på nytt midt i, ses det først etter om chattene kom seg ut. De andre får beskjed om å gå videre her.
try{const L=JSON.parse(localStorage.getItem('maya-nattsky'));if(Array.isArray(L))NTK=L.filter(x=>Array.isArray(x)&&avtId.test(x[0])&&Date.now()-x[1]<504e5).map(([id,t,E,her])=>({id,t,t0:t,w:'',tit:'',E:Array.isArray(E)?E:[],bedt:true,st:her?'her':'sjekk',fra:Date.now()+2e4}))}catch{}
const NTKDO={ntksett:()=>sxcKoble(gntApne)};
