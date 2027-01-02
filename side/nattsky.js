/* AI: Good night med skyen (Mathias sa ja 2.1.2027, natt-500: ai-skynatt). Byggearket er runde5/sky.md, del 6. Settes inn etter skyvidere.js av build.py.
   Trykker du Good night med bryteren på, skriver Claude en oppsummering i hver chat, og den går videre i skyen. Det som ikke går, fortsetter på PC-en. Ingen er der til å svare, så åpne lagre blir alltid på PC-en. */
// NTKK er hva som er funnet ut om en chat: {st: 'ja' eller 'nei', t}. NTK er de som er på vei ut i natt: {id, w, E: det som venter på den, t, st, be, bedt, ute}
const NTKK=new Map;let NTK=[],ntkLeser=false,ntkStarter=false,ntkGaar=false,ntkRest=true;
const NTKBE='I’m going to bed, and this goes on in a new chat in the cloud. Stop at a good place now, and write a summary for it: what we want, what is done, what is left, which files matter, and what we decided. Leave out keys, passwords and folder paths. If nothing is left to do, write only NOTHING LEFT. Answer with only the summary.',NTKHER='It didn’t start in the cloud. Go on with it here instead.';
// Det som venter på chatten, må kunne bli med. Ellers hadde det startet på PC-en før arbeidet var gjort.
const ntkEtter=id=>AVT.filter(v=>v.e===id),ntkMed=r=>ntkEtter(r.id).every(v=>v.h==='ny'&&v.k==='c'&&!v.b&&!v.E&&!v.i&&v.w===aiW2(r.id))&&!AVT.some(v=>v.E&&v.w===aiW2(r.id));
const ntkKan=r=>SXC.paa&&r.id[0]==='c'&&CVD?.id!==r.id&&ntkMed(r)&&NTKK.get(r.id)?.st==='ja',ntkPaa=()=>SXC.paa&&GNTV.sky!==false,ntkListe=()=>ntkPaa()?gntJobb().filter(ntkKan):[];
// Leses én om gangen mens vinduet er åpent. Til svaret er der, står chatten som «On this PC».
async function ntkSjekk(){
  if(ntkLeser||!ntkPaa()||playing())return;ntkLeser=true;
  try{for(const r of gntJobb()){const g=NTKK.get(r.id);if(r.id[0]!=='c'||g&&Date.now()-g.t<12e4||!gntOppe())continue;let st='nei';
    try{const l=JSON.parse(await desk.fs.readFile('skychatlager:'+r.id));if(l.st==='ok'&&await desk.fs.readFile('skychatapen:'+r.id)==='nei'&&['sender','ko','skriv','bak'].includes((await acLes('aichat',r.id)).kan))st='ja'}catch{}NTKK.set(r.id,{st,t:Date.now()});gntTegn()}}finally{ntkLeser=false}
}
const gntOppe=()=>$('dlg').open&&!!$('dlg').querySelector('.gntf');
const ntkHvor=sky=>`<span class="ntkh${sky?' ntks':''}">${ic(sky?'cloud':'monitor')}${sky?'In the cloud':'On this PC'}</span>`;
const ntkValg=()=>SXC.paa?`<label>Continue in the cloud when possible<input type="checkbox" class="sw" role="switch" id="gntsky" ${ntkPaa()?'checked':''}></label>`:'<div>Continue in the cloud when possible<button type="button" class="bt" data-do="ntksett">Set up</button></div>';
/* ---------- Natten ---------- */
const ntkHusk=()=>{const L=NTK.filter(x=>x.bedt).map(x=>[x.id,x.t]);L.length?localStorage.setItem('maya-nattsky',JSON.stringify(L)):localStorage.removeItem('maya-nattsky')};
function ntkStart(L,rest){ntkRest=rest;NTK=L.map(r=>({id:r.id,w:aiW2(r.id),tit:cvdTit(r.id),E:ntkEtter(r.id).map(v=>v.nr),t:Date.now(),t0:Date.now(),st:''}));for(const x of NTK)x.klar=ntkHold(x);ntkRunde()}
const ntkHold=async x=>{for(const nr of x.E)if(await avtGjor({gjor:'hold',nr,til:Date.now()+18e5})!=='ok')return false;x.h=Date.now();return true},ntkSlipp=x=>{for(const nr of x.E)avtGjor({gjor:'hold',nr,til:0})};
function ntkFerdig(x){NTK=NTK.filter(y=>y!==x);ntkHusk();if(NTK.length)return;
  // Uten «Keep the PC awake» holdes den bare våken til kallene er ferdige.
  if(!ntkRest)desk.fs.writeFile('godnatt:','{"paa":false}').then(()=>acHent(),()=>{})}
// Gikk det ikke, fortsetter chatten på PC-en, og det som ventet på den, venter igjen.
function ntkTilbake(x){ntkSlipp(x);ntkFerdig(x);if(x.bedt&&!x.ingenting)flgTil(x.id,NTKHER)}
async function ntkEn(x){
  // Står den lenge og venter på et svar fra deg, skal den ikke plutselig starte i skyen om morgenen.
  if(!await x.klar||Date.now()-x.t0>288e5)return ntkTilbake(x);if(x.E.length&&Date.now()-x.h>6e5)await ntkHold(x);
  if(!x.st){x.st='ber';x.t=Date.now();const s=await flgTil(x.id,NTKBE);if(s==='spill'){x.st='';return}if(s!=='sender'&&s!=='koe')return ntkTilbake(x);x.bedt=true;x.st='skriver';ntkHusk();return}
  if(x.st==='skriver'){
    // Kan den lese beskjeden ved neste steg, gjør den det. Ellers kommer den når den er ferdig med det den holder på med.
    if(!x.styrt)try{const q=((await acLes('aichat',x.id)).koe||[]).findLast(q=>acLik(q.tekst,NTKBE)&&q.st==='venter');if(q?.styr){x.styrt=true;await desk.fs.writeFile('aikoe:',JSON.stringify({id:x.id,nr:q.nr,gjor:'styr'}))}}catch{}
    const t=await cvdLes(x,NTKBE);if(t===null)return;if(!t)return ntkTilbake(x);x.ingenting=/^\W*NOTHING LEFT\W*$/i.test(t.trim());if(x.ingenting&&!x.E.length)return ntkFerdig(x);x.sum=x.ingenting?'':t.trim().slice(0,2e4);x.st='klar'}
  if(x.st!=='klar'||ntkStarter)return;ntkStarter=x.ute=true;
  try{const F=await sxcFiler(x.id);if(F.feil)return ntkTilbake(x);const r=await sxcKall({id:x.id,w:x.w,tekst:x.ingenting?'The chat I had on my PC is done. Go on with the next thing.':'Go on with what is left. I’m asleep, so do as much as you can without asking.',tit:x.tit||'A chat from this PC',foran:x.sum?'Claude wrote this summary of the chat I had on my PC:\n'+x.sum:'',videre:true,natt:true,...(x.E.length?{etter:x.E}:{})},F.V.size?F:null);
    // Et spill eller et annet kall: ingenting er sendt, så det prøves igjen. Alt annet prøves aldri en gang til.
    if(['spill','opptatt','byttet'].includes(r.st)&&(x.n=(x.n||0)+1)<120)return;if(r.st!=='ok')return ntkTilbake(x);beVekk(x.id);ntkFerdig(x)}finally{ntkStarter=x.ute=false;sxcHent();avtHent()}
}
// Slår du av Good night imens, fortsetter alt på PC-en. Et kall som alt er på vei, får gå ferdig.
const ntkAv=()=>{for(const x of[...NTK])if(!x.ute)ntkTilbake(x)};
async function ntkRunde(){if(ntkGaar||!NTK.length||playing())return;ntkGaar=true;try{await Promise.all([...NTK].map(x=>ntkEn(x).catch(()=>{})))}finally{ntkGaar=false}}
setInterval(ntkRunde,3e3);
// Ble MAYA startet på nytt midt i, får chattene beskjed om å gå videre her, bortsett fra dem som kom seg ut.
setTimeout(async()=>{let L;try{L=JSON.parse(localStorage.getItem('maya-nattsky'))}catch{}if(!Array.isArray(L)||!own||demo||NTK.length)return;localStorage.removeItem('maya-nattsky');await sxcHent();for(const[id,t]of L)if(avtId.test(id)&&Date.now()-t<504e5&&!SXC.V.some(v=>v[0]===id&&v[1]>t))flgTil(id,NTKHER)},2e4);
const NTKDO={ntksett:()=>sxcKoble(gntApne)};
