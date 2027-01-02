/* Sangteksten på engelsk eller med uttale, linje for linje under originalen. Valgt av Mathias 2.1.2027. Settes inn foran start.js av build.py. */
// Uttalen lages på PC-en og sendes ingen steder. Engelsk lages av Claude Code, én sang om gangen og bare når du trykker. Ingenting av dette lagres: LYS henger på teksten i SANGT, og er borte når sangen byttes.
// LYS: teksten fra sangtekst.js til {sp: språket, U: uttalen, ust, E: engelsk, est, pst}. ust og est er '', 'henter', 'mangler' (ordboken), 'feil' eller svaret fra programmet.
const LYS=new WeakMap,LYSNAVN={ja:'Romaji',ko:'Romaja',zh:'Pinyin'};let lysGaar=null,lysOrdT=0;
const LYSEN=new Set('the and you i me my we is are it to of in on a your for be that this with was not all so but what when like know just dont im its love can no do will up down'.split(' '));
const lysLinjer=()=>SANGT?SANGT.L.length?SANGT.L.map(x=>x[1]):SANGT.R:[];
// Skriften avgjør for japansk, koreansk og kinesisk. En tekst med latinske bokstaver er engelsk når nok av ordene er vanlige engelske ord. '' er en tekst det ikke er noe å gjøre med.
function lysSprak(L){
  const s=L.join('\n'),n=r=>(s.match(r)||[]).length,kana=n(/[\u3041-\u30fa]/g),hangul=n(/[가-힣]/g),han=n(/\p{Script=Han}/gu);if(hangul>10&&hangul>kana)return'ko';if(kana>5)return'ja';if(han>10)return'zh';
  const O=s.toLowerCase().replace(/['’]/g,'').match(/\p{L}+/gu)||[];if(O.length<8)return'';return O.filter(o=>LYSEN.has(o)).length/O.length>.16?'':'x';
}
const lysHer=()=>{if(teksth!=='klar'||!SANGT||SANGT.instr)return null;let x=LYS.get(SANGT);if(!x)LYS.set(SANGT,x={sp:lysSprak(lysLinjer()),U:null,ust:'',E:null,est:'',pst:0});return x.sp?x:null};
const lysVis=x=>{const v=sistTa('lyrspr')?.v;return v==='en'||v==='ut'&&has(LYSNAVN,x?.sp)?v:''};
// Linjen under. Er den lik det som står der fra før, vises den ikke to ganger. Kunne ikke Claude oversette, står uttalen der i stedet.
function lysUnder(i){const x=lysHer(),v=x&&lysVis(x),l=v==='en'?x.E||x.est==='nei'&&x.U:v==='ut'&&x.U,t=l?.[i]||'',lik=s=>s.toLowerCase().replace(/[^\p{L}\p{N}]/gu,'');return t&&lik(t)!==lik(lysLinjer()[i])?`<small${v==='en'&&x.E?' lang="en"':''}>${esc(t)}</small>`:''}
const LYSFEIL={uten:'Claude Code isn’t on this PC',ut:'Sign in to Claude Code first',gammel:'Claude Code needs an update first',grense:'Your Claude limit is used up for now',spill:'This waits until you’re done playing',lang:'This one is too long to translate',nei:'Couldn’t translate this one',feil:'Claude didn’t answer'};
const LYSORDFEIL={DISK:'Not enough space on the disk',NETT:'No contact right now',SPILL:'This waits until you’re done playing'};
function lysValg(){
  const x=lysHer();if(!x||!own)return'';const v=lysVis(x),V=[['','Original'],['en','English'],...(has(LYSNAVN,x.sp)?[['ut',LYSNAVN[x.sp]]]:[])];let r='';
  if(v==='en'&&!x.E)r=x.est==='henter'?`${aySpinn}<span role="status">Translating</span><button class="bt" data-do="lysstopp">Cancel</button>`:`<button class="bt bk" data-do="lysengelsk">${x.est?'Try again':'Translate'}</button><span class="m" role="status">${x.est?LYSFEIL[x.est]||LYSFEIL.feil:'The lyrics are sent to Claude'}</span>`;
  if(v==='ut'&&!x.U)r=x.ust==='ordbok'?`${aySpinn}<span role="status">Getting the dictionary, ${x.pst}%</span>`:x.ust==='mangler'?`<button class="bt bk" data-do="lysord">Get the dictionary</button><span class="m" role="status">${x.feil?LYSORDFEIL[x.feil]||'That didn’t work':`${x.mb||22} MB, only once`}</span>`:x.ust==='feil'?'<button class="bt" data-do="lysigjen">Try again</button><span class="m" role="status">That didn’t work</span>':'';
  return`<div class="lysv"><div class="ss" role="group" aria-label="Lyrics in">${V.map(([k,t])=>`<button data-do="lysvis" data-id="${k||'org'}" aria-pressed="${v===k}">${t}</button>`).join('')}</div>${r?`<div class="lysr">${r}</div>`:''}</div>`;
}
// Det som gjør at feltet må tegnes på nytt. Her begynner også uttalen, når du har valgt den, og en oversettelse til en sang som er byttet ut, stoppes.
function lysSe(){
  if(lysGaar&&lysGaar!==SANGT)lysStopp();const x=lysHer();if(!x)return'';const v=lysVis(x);if((v==='ut'||v==='en'&&x.est==='nei'&&has(LYSNAVN,x.sp))&&!x.U&&!x.ust)lysUttale(x);return[x.sp,v,x.ust,x.est,x.pst,x.feil,!!x.U,!!x.E].join('|');
}
async function lysUttale(x){
  if(playing())return;x.ust='henter';try{const r=JSON.parse(await desk.fs.readFile('uttale:'+JSON.stringify({sp:x.sp,L:lysLinjer()}),'utf8'));if(Array.isArray(r.L)){x.U=r.L;x.ust='klar'}else lysOrd(x,r)}catch{x.ust='feil'}lyrUtsatt();
}
// Ordboken hentes i programmet. Siden spør hvor langt den er kommet så lenge teksten er åpen.
function lysOrd(x,r){
  x.mb=r.mb;x.pst=r.pst||0;x.feil=r.feil||'';if(r.st==='klar'){x.ust='';return}x.ust=r.st==='henter'?'ordbok':'mangler';if(r.st!=='henter')return;
  clearTimeout(lysOrdT);lysOrdT=setTimeout(async()=>{if(!lyrApen||lysHer()!==x){x.ust='';return}try{lysOrd(x,JSON.parse(await desk.fs.readFile('ordbok:','utf8')))}catch{x.ust='feil'}lyrUtsatt()},500);
}
const lysStopp=()=>{const s=lysGaar;lysGaar=null;const x=s&&LYS.get(s);if(x?.est==='henter')x.est='';if(s)desk.fs.writeFile('sangengelsk:','','utf8').catch(()=>{})};
async function lysEngelsk(){
  const x=lysHer(),s=SANGT,L=lysLinjer();if(!x||x.est==='henter'||x.E)return;if(playing()){x.est='spill';return lyrTegn()}lysStopp();lysGaar=s;x.est='henter';lyrTegn();let r;try{r=JSON.parse(await desk.fs.readFile('sangengelsk:'+JSON.stringify({L}),'utf8'))}catch{r={st:'feil'}}
  if(lysGaar!==s)return;lysGaar=null;if(Array.isArray(r.L)&&r.L.length===L.length){x.E=r.L;x.est='klar'}else x.est=r.st==='bort'?'':r.st||'feil';lyrTegn();
}
const LYSDO={lysvis:k=>{sistGjem('lyrspr',{v:k==='org'?'':k});lyrTegn()},lysengelsk:lysEngelsk,lysstopp:()=>{lysStopp();lyrTegn()},lysigjen:()=>{const x=lysHer();if(x)x.ust='';lyrTegn()},
  lysord:async()=>{const x=lysHer();if(!x)return;if(playing()){x.feil='SPILL';return lyrTegn()}try{await desk.fs.writeFile('ordbok:','','utf8');lysOrd(x,JSON.parse(await desk.fs.readFile('ordbok:','utf8')))}catch{x.feil='NETT'}lyrTegn()}};
