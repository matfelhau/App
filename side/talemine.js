/* Dine egne talekommandoer, og «What did you mean?» (Mathias valgte A på begge 2.1.2027, natt-200: he-sikommando og he-ordlaer). Settes inn etter talekom.js av build.py.
   Alt ligger i store.egnekom, [{id, s: det du sier, g: det som skjer, l: 1 når MAYA lærte den av et valg}]. Bare det stemmen alt kan gjøre, kan velges: aldri slette eller sende noe, og spill startes bare gjennom Daily run. */
const TMNMAKS=5,TMNLAERT=100,TMNVIS=8;let tmnApen=null,tmnAlle=false;
const tmnL=()=>Array.isArray(store.egnekom)?store.egnekom.filter(x=>x&&typeof x.s==='string'&&Array.isArray(x.g)&&x.g.every(Array.isArray)):[],tmnSett=L=>{if(L.length)store.egnekom=L;else delete store.egnekom;save()};
/* ---------- Det som kan skje ---------- */
const TMNFAST={pause:['Pause the music','pause'],videre:['Play the music','play'],neste:['Next song','chevron-right'],forrige:['Previous song','chevron-left'],daily:['Start Daily run','play'],kopi:['Save a copy','download']};
const tmnKopi=async()=>{try{if(!await save())throw 0;await desk.fs.copyFile(FILE,'nedlastinger:');tlkFerdig('Saved a copy in Downloads')}catch{tlkFeil('Couldn’t save the copy')}};
// Ett valg er [slag, hva]: m (fast), s (side), e (sett), l (spilleliste) eller p (snarvei, bare når MAYA har lært den). Svaret er null når det ikke finnes lenger.
function tmnFinn(r){
  const[k,v]=Array.isArray(r)?r:[];if(k==='m'&&has(TMNFAST,v))return{b:TMNFAST[v][0],ik:ic(TMNFAST[v][1]),gjor:v==='kopi'?tmnKopi:TLKGJOR[v]};
  if(k==='s'){const s=SOKSIDER().find(x=>x[0]===v&&v!=='New project');return s?{b:'Open '+v,n:v,ik:ic(s[1]),gjor:()=>tlkSide(v,s[3])}:null}
  if(k==='e'&&grpNavn().includes(v)&&aapnes(v).length)return{b:'Open the set '+navnEkte(v),n:navnEkte(v),ik:ic('layers'),gjor:()=>{openAll(v)?tlkFerdig('Opening '+navnEkte(v)):tlkLukk()}};
  if(k==='l'){const l=(store.lister||[]).find(x=>x.id===v);return l?.s.length?{b:'Play '+l.n,n:l.n,ik:ic('music'),gjor:()=>tlkSpill(l.s,l.id,l.n,!!MUS?.sh)}:null}
  if(k==='p'){const l=tlkPrg().find(x=>x.n===v);return l?{b:'Open '+v,n:v,ik:lenkeIko(l),gjor:()=>tlkProgram(l)}:null}return null;
}
// Flere ting på rad: pillen samler det de sa, og Undo angrer alt som kan angres.
async function tmnKjor(x){
  const V=x.g.map(tmnFinn),B=[],F=[],A=[];if(V.length===1&&V[0])return V[0].gjor();
  for(const v of V){if(!v){F.push('One thing isn’t there any more');continue}TLK=null;await v.gjor();const T=TLK;if(T?.t==='ferdig'){B.push(T.b);if(T.ang)A.push([T.ang,T.angT])}else if(T?.t==='feil')F.push(T.b)}
  const o={u:[...B,...F].join(', ')};if(A.length){o.ang=()=>{for(const[f]of[...A].reverse())f()};o.angT=A.length===1?A[0][1]:'Undo'}B.length?tlkFerdig(`“${x.s}”`,o):tlkFeil(F[0]||'Nothing happened',`“${x.s}”`);
}
// Får et sett nytt navn, følger kommandoene med.
function tmnSettNavn(fra,til){if(fra&&til&&fra!==til)for(const x of tmnL())for(const r of x.g)if(r[0]==='e'&&r[1]===fra)r[1]=til}
/* ---------- Å kjenne igjen setningen ---------- */
const tmnLik=t=>tlkLyd(tlkUten(tlkOrd(t))),tmnSvar=x=>({gjor:()=>tmnKjor(x),b0:x.s,hel:true});
// Akkurat setningen går foran alt annet.
function tmnHelt(R){const q=R.map(tmnLik).filter(Boolean),x=q.length&&tmnL().find(x=>q.includes(tmnLik(x.s)));return x?tmnSvar(x):null}
// Talen kan høre en bokstav eller to feil. Det gjelder bare dem du har laget selv, og bare når MAYA ikke kjenner setningen fra før.
function tmnNesten(R){const q=R.map(tmnLik).filter(t=>t.length>5),U=tmnL().filter(x=>!x.l).map(x=>[Math.max(0,...q.map(t=>tlkLik(t,tmnLik(x.s)))),x]).filter(x=>x[0]>=.8).sort((a,b)=>b[0]-a[0]);return U.length&&(U.length<2||U[0][0]-U[1][0]>.05)?tmnSvar(U[0][1]):null}
/* ---------- «What did you mean?» ---------- */
// «Can’t», «isn’t» og «ikk» er også nei.
const TMNIKKE=/\b(?:can|isn|aren|couldn|won|wouldn|doesn|didn|don|wasn|shouldn) ?t\b|\bikk\b/;
// Handler setningen om å slette, stoppe eller sende noe, gjetter MAYA aldri.
const TMNNEI=/\b(?:slett\w*|delet\w*|fjern\w*|remov\w*|ta (?:vekk|bort)|send\w*|del|dele|share|kast\w*|tom|tomme|empty|kjop\w*|buy|selg\w*|sell|stopp?\w*|slutt\w*|avslutt\w*|end|quit|lukk\w*|close|hopp\w*|skip\w*|skru\w*|turn|sla|paus\w*|betal\w*|pay)\b/;
const TMNLOSE=new Set('maya vis meg mitt mine siden side page apne open show see what when how hva hvor nar hvordan kan can could you skal vil want har have jeg the and med with har hos det den dette disse that this these litt some please takk tell fortell spill spille play start'.split(' '));
const TMNORD={Calendar:['jobb','jobben','vakt','vakter','vaktene','avtale','avtaler','avtalene','kalender','kalenderen','work','shift','shifts','appointments'],Weeks:['uke','uka','uken','ukene','uker','week'],'Your week':['uke','ukene','week'],Spending:['penger','money'],Performance:['fart','ytelsen','temperatur','speed','fps'],Achievements:['trofeer','trophies'],Codes:['kode','code'],Shortcuts:['programmer','programs']};
const tmnOrd=t=>tlkOrd(t).split(' ').filter(o=>o.length>2&&!TMNLOSE.has(o)&&!TLKLOSE.has(o)&&!/^(?:spill|game)/.test(o));
function tmnLike(no,en){
  const R=[no,en].map(tlkOrd).filter(Boolean);if(!R.length||R.some(t=>TLKNEI.test(t)||TMNIKKE.test(t)||TMNNEI.test(t)||t.split(' ').length>12))return null;const W=[...new Set([no,en].flatMap(t=>tmnOrd(t||'')))];if(!W.length)return null;
  const K=[...tlkSteder().filter(x=>x.r).map(x=>[x.r,[...x.n,...(TMNORD[x.r[1]]||[])]]),...(store.lister||[]).filter(l=>l.s?.length).map(l=>[['l',l.id],[l.n]]),[['m','daily'],['Daily run','dailies']]];
  const U=K.map(([r,N],i)=>{let v=0;for(const[j,n]of N.entries()){const O=tlkOrd(n).split(' ').filter(o=>o.length>2);let t=0;for(const o of O)t+=Math.max(0,...W.map(w=>{const a=tlkLyd(o),b=tlkLyd(w);return a===b?1:Math.min(a.length,b.length)>4&&tlkLik(a,b)>=.75?.8:0}));if(t)v=Math.max(v,t+t/O.length*.5-(j?.05:0))}return[v,-i,r]}).filter(x=>x[0]>=.8).sort((a,b)=>b[0]-a[0]||b[1]-a[1]);
  const V=U.slice(0,3).map(x=>({r:x[2],...tmnFinn(x[2])})).filter(x=>x.b);return V.length?V.map(x=>({...x,b:x.n||x.b})):null;
}
// Det du valgte, gjøres, og akkurat den setningen virker neste gang. Angrer du, glemmes den igjen.
function tmnValgt(T,x){
  const t=(T.laer||'').replace(/[.!?…]+$/,'').trim(),kan=t&&x.r&&t.length<=120&&!venterPåFil()&&!nevnerSkjult(t)&&![t].some(s=>TLKNEI.test(tlkOrd(s))||TMNNEI.test(tlkOrd(s)));x.gjor();if(!kan||TLK?.t==='feil')return;
  const ny={id:uid(),s:t,g:[x.r],l:1},L=tmnL().filter(y=>tmnLik(y.s)!==tmnLik(t)),A=L.filter(y=>y.l);tmnSett([...L.filter(y=>!y.l||A.length<TMNLAERT||y!==A[0]),ny]);
  const N=TLK;if(N?.t!=='ferdig')return;const før=N.ang;N.ang=()=>{tmnSett(tmnL().filter(y=>y.id!==ny.id));før?.()};N.angT=før?N.angT:'Forget it';if(!N.u)N.u='MAYA remembers what you said';tlkTegn();
}
/* ---------- Settings ---------- */
function tmnInnst(){
  const A=tmnL().filter(x=>!nevnerSkjult(x.s)),L=[...A.filter(x=>!x.l),...A.filter(x=>x.l).reverse()],V=tmnAlle?L:L.slice(0,TMNVIS);if(!L.length)return'';
  return`<ul class="tmnl">${V.map(x=>`<li><span class="tmns">${ic('mic')}<b>“${esc(x.s)}”</b></span><span class="tmng">${x.g.map(r=>{const f=tmnFinn(r);return f?`<span>${f.ik}${esc(f.b)}</span>`:'<span class="borte">Not there any more</span>'}).join('')}</span><button class="bt ikon" data-do="tmnendre" data-id="${esc(x.id)}" aria-label="Change “${esc(x.s)}”" title="Change">${ic('pencil')}</button></li>`).join('')}</ul>${L.length>V.length?`<button class="bt tmnm" data-do="tmnmer">Show all ${L.length}</button>`:''}`;
}
const tmnNyKnapp=()=>`<button class="bt" data-do="tmnny">${ic('plus')}Add your own</button>`;
/* ---------- Ny eller endret ---------- */
function tmnSkjema(id=''){
  const x=tmnL().find(y=>y.id===id);tmnApen={id:x?.id||'',g:x?x.g.map(r=>[...r]):[]};
  $('dlg').innerHTML=`<form id="tmnf"><h2>${x?'Change voice command':'Add your own'}</h2><label>When I say<input class="in" id="tmnt" maxlength="60" autocomplete="off" spellcheck="false" value="${esc(x?.s||'')}" placeholder="For example Klar for dailies"></label><h3>MAYA does this</h3><div class="gem" id="tmnv"></div><div class="gem" id="tmnk"></div><p id="tmne" class="fm" role="alert" hidden></p>${kryss}<div class="end">${x?`<button type="button" class="bt rd" data-do="tmnslett" data-id="${esc(x.id)}">Delete</button>`:''}<button type="button" class="bt" data-do="close">Cancel</button><button class="bt bk">Save</button></div></form>`;
  tmnDeler();if(!$('dlg').open)$('dlg').showModal();$('tmnf').onsubmit=tmnLagre;if(!x)$('tmnt').focus();
}
function tmnDeler(){
  const G=tmnApen.g,har=r=>G.some(x=>x[0]===r[0]&&x[1]===r[1]),v=(id,t,i,L)=>{const M=L.filter(x=>!har(x[0]));return M.length?sel(id,'',[['',t,1],...M.map(([r,n])=>[JSON.stringify(r),n])],t,i):''},sett=new Set;
  const S=SOKSIDER().filter(x=>x[0]!=='New project'&&!sett.has(x[0])&&sett.add(x[0]));
  $('tmnv').hidden=!G.length;$('tmnv').innerHTML=G.map((r,i)=>{const f=tmnFinn(r)||{b:'Not there any more',ik:''};return`<button type="button" class="bt" data-do="tmnut" data-id="${i}" aria-label="Remove ${esc(f.b)}">${f.ik}<span class="el">${esc(f.b)}</span>✕</button>`}).join('');
  $('tmnk').innerHTML=G.length>=TMNMAKS?'':v('tmnv-m','Music, Daily run or a copy','play',Object.entries(TMNFAST).map(([k,[n]])=>[['m',k],n]))+v('tmnv-l','Play a playlist','music',(store.lister||[]).filter(l=>l.s?.length).map(l=>[['l',l.id],l.n]))+v('tmnv-e','Open a set','layers',grpNavn().filter(g=>aapnes(g).length).map(g=>[['e',g],navnEkte(g)]))+v('tmnv-s','Open a page','layout-grid',S.map(x=>[['s',x[0]],x[0]]));
}
function tmnLagre(e){
  e.preventDefault();if(venterPåFil())return;const s=$('tmnt').value.trim().replace(/\s+/g,' '),{id,g}=tmnApen,feil=t=>{$('tmne').textContent=t;$('tmne').hidden=false},L=tmnL(),q=tmnLik(s);
  if(!s)return feil('Write what you want to say.');if(q.length<3)return feil('Use a few more letters, so MAYA can hear it.');if(L.some(x=>x.id!==id&&!x.l&&tmnLik(x.s)===q))return feil('You already have that one.');if(TLKNEI.test(tlkOrd(s)))return feil('MAYA never does anything when it hears a “not”.');if(tlkTolk(s,null,true)?.hel)return feil('MAYA already knows that one. Choose other words.');if(!g.length)return feil('Choose at least one thing MAYA should do.');
  const gml=store.egnekom,ny={id:id||uid(),s,g},R=L.filter(x=>x.id===id||tmnLik(x.s)!==q),i=R.findIndex(x=>x.id===id);if(i<0)R.push(ny);else R[i]=ny;tmnSett(R);$('dlg').close();undone=()=>{tmnSett(gml||[]);draw()};draw();say(`Saved “${s}”.`,true);
}
document.addEventListener('change',e=>{const t=e.target;if(!tmnApen||!t.value||!/^tmnv-/.test(t.id||''))return;const id=t.id;tmnApen.g.push(JSON.parse(t.value));tmnDeler();$('tmne').hidden=true;($(id)||$('tmnk').querySelector('select')||$('tmnv').lastElementChild)?.focus()});
const TMNDO={tmnny:()=>tmnSkjema(),tmnendre:id=>tmnSkjema(id),tmnmer:()=>{tmnAlle=true;draw()},tmnut:i=>{tmnApen.g.splice(+i,1);tmnDeler();($('tmnv').querySelector('button')||$('tmnk').querySelector('select'))?.focus()},
  tmnslett:id=>{if(venterPåFil())return;const gml=store.egnekom,x=tmnL().find(y=>y.id===id);$('dlg').close();if(!x)return;tmnSett(tmnL().filter(y=>y.id!==id));undone=()=>{tmnSett(gml);draw()};draw();say(`Deleted “${x.s}”.`,true)}};
