/* Si en beskjed til en AI (Mathias valgte A 2.1.2027, natt-100: he-si). «Si til Website at knappen skal være større»: MAYA finner samtalen, skriver ned det du sa, og sender når du trykker Send. Settes inn etter talemine.js av build.py.
   Ingenting sendes uten et trykk. Det du sa, ligger bare i pillen, og går samme vei som skrivefeltet i chatten. */
// HES er kortet i pillen: {id: chatten, tekst, sp: 'no' eller 'en', t: når det kom opp, sender, feil}. hesIgjen er kortet mens du sier det på nytt.
let HES=null,hesIgjen=null;
// Først det du sier foran navnet. Uten «beskjed» eller «til» må navnet være kjent, for «tell me how long I played» er et spørsmål til MAYA.
const HESVERB=[[/^(?:si (?:ifra |fra )?til|skrive? til|(?:send|gi) (?:en |ei )?(?:beskjed|melding)(?: til)?|send (?:a |the )?message to|say to|write to)(?: |$)/,true],[/^(?:send til|send to|be|sporr?|ask|tell|message)(?: |$)/,false]],
  HESFYLL=/^(?:(?:prosjektet|prosjekt|samtalen|chatten|the project|project|the chat|chat) )+/,HESBAK=/^(?:prosjektet|project|chatten|chat) /,HESMELLOM=/^(?:(?:og si|and say|and tell it) )?(?:at|om a|om|that|to|saying|a)(?: |$)/,HESAI={claude:'c',klaude:'c',cloud:'c',klode:'c',clode:'c',codex:'x',kodeks:'x',kodex:'x',codecs:'x',kodeksen:'x'},HESMEG=/^(?:meg|deg|me|you|us|oss|maya$)/;
const hesTit=id=>{const r=avtRad(id);return r?aiTitRen(id):''};
// Samtalene du kan skrive til, den siste først.
const hesChatter=()=>(AINAA?.L||[]).filter(r=>!r.fast&&!aiSkjult(r)&&!aiVekk(r)&&!beI(r.id)&&!ovsEr(r.id)).sort((a,b)=>(b.svart||b.e)-(a.svart||a.e));
const hesProsj=()=>[...new Set([...hesChatter().map(r=>aiW2(r.id)),...aprListe().map(p=>p.w)])].filter(w=>w&&!aiBorte(w));
// Navnet kan være ett til fire ord. Svaret er {p: [likhet, prosjekt, antall ord], k: Claude eller Codex, n: antall ord}.
function hesHvem(t){
  const F=HESFYLL.exec(t)?.[0]||'',W=t.slice(F.length).split(' ').filter(Boolean),f=F?F.trim().split(' ').length:0,P=hesProsj();let k='',n=0;if(has(HESAI,W[0])){k=HESAI[W[0]];n=W[1]==='code'||W[1]==='kode'?2:1;if(/^(?:i|in|pa|on)$/.test(W[n]))n++;else return{p:[1,null,0],k,n:n+f}}
  let b=[0,null,0];for(const w of P)for(let i=1;i<=4&&n+i<=W.length;i++){const a=tlkLyd(aprNavn(w)),q=tlkLyd(W.slice(n,n+i).join(' ')),v=tlkLik(a,q)-(a.length<5&&a!==q?.2:0);if(v>b[0]+.001)b=[v,w,i]}
  if(k&&b[0]<.72)return{p:[1,null,0],k,n:n-1+f};let m=n+b[2];if(HESBAK.test(W.slice(m).join(' ')+' '))m++;return{p:b,k,n:m+f};
}
// Ett språk om gangen: {id eller velg, tekst, v: hvor sikkert}. Teksten er ordene slik talen skrev dem, også tegnene.
function hesEn(raa,sp){
  const O=[...String(raa||'').matchAll(/[\p{L}\p{N}]+/gu)].map(m=>[tlkOrd(m[0]),m.index]).filter(o=>o[0]),alt=O.map(o=>o[0]).join(' ');let t=alt,u;while((u=t.replace(TLKFORAN,''))!==t)t=u;
  const[re,sikker]=HESVERB.find(([re])=>re.test(t))||[];if(!re)return null;t=t.replace(re,'').trim();if(HESMEG.test(t)||!sikker&&/^maya /.test(t))return null;
  const H=hesHvem(t),kjent=H.p[0]>=.72;if(!kjent&&!sikker)return null;let W=t.split(' ').filter(Boolean);
  // Er navnet ukjent, begynner beskjeden etter «at», eller etter det første ordet.
  if(kjent)W=W.slice(H.n);else{const i=W.slice(0,6).findIndex(o=>/^(?:at|that)$/.test(o));W=W.slice(i<0?1:i)}
  let r=W.join(' ');r=r.replace(HESMELLOM,m=>m==='a '&&sp==='en'?m:'');const n=r?r.split(' ').length:0,fra=O.length-n,tekst=n?raa.slice(O[fra][1]).trim():'';
  const L=hesChatter().filter(x=>(!H.k||x.id[0]===H.k)&&(!kjent||!H.p[1]||aiW2(x.id)===H.p[1]));
  return{sp,v:kjent?H.p[0]:0,w:kjent?H.p[1]:null,k:H.k,id:kjent?L[0]?.id||'':'',L,tekst:tekst&&tekst[0].toUpperCase()+tekst.slice(1)};
}
// Den der navnet ble hørt best, og norsk når det er likt.
const hesLes=(no,en)=>[hesEn(no,'no'),hesEn(en,'en')].filter(Boolean).sort((a,b)=>b.v-a.v)[0]||null;
function hesVis(o){hesIgjen=null;HES={feil:'',sender:false,...o,t:Date.now()};tlkTil('til');const f=$('hesf');if(f){f.focus();f.setSelectionRange(f.value.length,f.value.length);hesHoyde()}}
// Sant når det var en beskjed, og pillen er tatt.
function hesTa(r){
  if(hesIgjen){const h=hesIgjen,n=hesLes(r.no,r.en),t=n?.tekst||r[h.sp]||r.no||r.en||'';hesVis({...h,id:n?.id||h.id,tekst:t[0].toUpperCase()+t.slice(1)});return true}
  const R=[r.no,r.en].map(tlkOrd).filter(Boolean);if(tmnHelt(R))return false;const h=hesLes(r.no,r.en);if(!h)return false;
  if(h.id){hesVis(h);return true}if(!h.L.length){const A=h.v?[]:hesChatter();if(!A.length){tlkFeil(h.w?`No chats in ${aprNavn(h.w)} yet`:'No chats to write to yet');return true}h.L=A}
  const sett=new Set,V=h.L.filter(x=>{const w=aiW2(x.id);return!sett.has(w)&&sett.add(w)}).slice(0,3);tlkTil('uklar',{h:'Who is it for?',u:`“${h.tekst}”`,velg:V.map(x=>({b:aprNavn(aiW2(x.id)),ik:ayLogo(x.id),gjor:()=>hesVis({...h,id:x.id})}))});return true;
}
const hesHoyde=()=>{const f=$('hesf');if(!f)return;f.style.height='auto';f.style.height=Math.min(f.scrollHeight+2,180)+'px'};
function hesInni(lk){
  const h=HES;if(!h)return'';const av=h.sender||!h.tekst.trim();
  return`<div class="tlkr"><span class="tlki">${ic('message-circle')}</span><div class="tlkt"><b class="el">To ${esc(aprNavn(aiW2(h.id)))}</b><small class="m el">${AGN[h.id[0]]==='Claude'?'Claude Code':'Codex'}, ${esc(hesTit(h.id))}</small></div><button class="bt" id="hesb" data-do="hesbytt" aria-haspopup="menu"${h.sender?' disabled':''}>Another chat</button>${lk}</div><div class="heskk"><textarea class="in" id="hesf" rows="1" aria-label="Your message" maxlength="8000"${h.sender?' readonly':''}>${esc(h.tekst)}</textarea>${h.feil?`<p class="hesfe" role="alert">${esc(h.feil)}</p>`:''}<div><button class="bt bk" data-do="hessend"${av?' disabled':''}>${h.sender?aySpinn:ic('arrow-up')}Send</button><button class="bt" data-do="hesom"${h.sender?' disabled':''}>${ic('mic')}Say it again</button>${h.feil?'<button class="bt" data-do="hesaapne">Open the chat</button>':''}</div></div>`;
}
function hesBytt(){
  const h=HES,b=$('hesb');if(!h||!b||h.sender)return;const L=hesChatter().slice(0,12),r=b.getBoundingClientRect();
  meny(L.map(x=>[ayLogo(x.id),aprNavn(aiW2(x.id)),()=>{if(HES===h)hesVis({...h,id:x.id,feil:''})},{h:aiTitRen(x.id).slice(0,60),valgt:x.id===h.id}]),r.right-420,r.top-8-Math.min(L.length*38+12,innerHeight*.6));$('smeny').classList.add('hesm');
}
// Det samme som når du sender fra raden på Now: venter chatten på et svar fra deg, eller er den åpen et annet sted, sendes ingenting herfra.
async function hesSend(){
  const h=HES,t=h?.tekst.trim();if(!h||!t||h.sender||acKlikk>1||Date.now()-h.t<700||venterPåFil())return;const ut=f=>{if(HES!==h||TLK?.t!=='til')return;h.sender=false;h.feil=f;tlkTegn()};if(playing())return ut(ACNEI.spill);
  h.sender=true;h.feil='';tlkTegn();let d=null,s='feil';try{d=await acLes('aichat',h.id)}catch{}if(HES!==h)return;if(playing())return ut(ACNEI.spill);if(!d||!Array.isArray(d.S))return ut('It didn’t get through. Try again in a moment.');if(d.spor?.length||acSpor(h.id).length)return ut('This chat waits for an answer from you first.');
  try{s=await desk.fs.writeFile('aisend:',JSON.stringify({id:h.id,tekst:t}))}catch{}
  if(s!=='sender'&&s!=='koe')return ut(ACNEI[{annet:'vindu',bak:'skriv',felles:'skriv'}[s]||s]||'It didn’t get through. Try again in a moment.');
  localStorage.setItem('maya-acsendt',1);acSporK=++acKall;acSvarK.set(h.id,acKall);acHenter=false;acG.add(h.id);if(s==='sender'){rsBesvart(h.id);acFor.set(h.id,t);rsFolg(h.id,t)}setTimeout(acHent,300);if(page==='ai')draw();
  if(HES===h&&TLK?.t==='til')HES=null,tlkFerdig(s==='koe'?'Sends it when the chat is free':`Sent to ${aprNavn(aiW2(h.id))}`,{u:hesTit(h.id),ang:()=>acApne(h.id),angT:'Open the chat'});
}
// Teksten følger med til chatten, og det du alt holdt på å skrive der, blir stående.
function hesAapne(){const h=HES;if(!h)return;if(h.tekst.trim())acTilbake(h.id,h.tekst.trim());tlkLukk();acApne(h.id)}
const HESDO={hessend:hesSend,hesbytt:hesBytt,hesaapne:hesAapne,hesom:()=>{const h=HES;if(!h||h.sender)return;hesIgjen={id:h.id,tekst:h.tekst,sp:h.sp,ny:true};tlkMik()}};
document.addEventListener('input',e=>{if(e.target.id!=='hesf'||!HES)return;HES.tekst=e.target.value;const b=document.querySelector('#tlk [data-do=hessend]');if(b)b.disabled=!HES.tekst.trim();hesHoyde();tlkPlass()});
document.addEventListener('keydown',e=>{if(e.target.id==='hesf'&&e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();if(!e.repeat){acKlikk=1;hesSend()}}},true);
