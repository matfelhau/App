/* Spørsmål fra Claude Code og Codex: varselet fra Windows du kan svare fra, raden under bjella, og svarvalgene i samtalen. Settes inn foran start.js av build.py. */
// Bildet Mathias sa ja til: samordning/svar-varsel/svar-fra-varselet.png. Spørsmålene kommer fra program/src/aichat.js, og svaret sjekkes der mot nr og h, så et gammelt varsel aldri svarer på et nytt spørsmål.
// Windows kutter lange tekster uten å si det. Derfor måles alt her, og får det ikke plass, kan det bare åpnes i MAYA.
const SVKNAPP={2:22,3:13},SVOPEN='Open in MAYA',SVFOR='It is too long to show here.';
let aspQ=[],aspGaar=false,aspPaa=null;const aspVist=new Set,aspSett=new Map,aspValg=new Map,aspRad=new Map; // aspPaa={q, t}: varselet som ligger i Windows nå. aspValg er det du har krysset av, så lenge spørsmålet står der.
const aspKort=(t,n)=>t.length>n?t.slice(0,n-1).trimEnd()+'…':t,aspHvem=id=>id[0]==='x'?'Codex':'Claude',aspFra=q=>q.b?.k==='s'?'Claude in the cloud':aspHvem(q.id),aspRaad=q=>`${q.b.k==='x'?'Codex':'Claude'} recommends: ${esc(q.V[0].o[q.b.raad][0])}`,aspTag=q=>'sv'+q.h.replace(/[^0-9a-f]/g,'').slice(0,10).replace(/./g,c=>String.fromCharCode(97+parseInt(c,16)));
const aspTittel=id=>{const r=AINAA?.L.find(r=>r.id===id),t=r?.tit||aprNavn(aiW2(id)||'')||'';return nevnerSkjult(t)?'':aspKort(String(t).replace(/\s+/g,' ').trim(),60)};
// En linje som vises hel i varselet. Skrift fra høyre mot venstre kan bytte om på tegnene i en kommando, så den leses i MAYA.
const aspHel=(t,n)=>t.length<=n&&!/[\n\t\u0590-\u08ff\ufb1d-\ufdff\ufe70-\ufeff]/.test(t);
const aspLinjer=t=>fl(t.split('\n').length,'line');
// Det en tillatelse gjelder, på én linje. Filendringer vises med navnet på filen og hvor mye som endres. Alt annet må stå der helt ut.
function aspHva(q){
  if(q.lang)return'';const fil=/^(change files|edit a file|write a file)$/.test(q.gjor),ut=[];
  for(const[n,t]of q.L){if(n==='It says')continue;if(fil&&(n==='Takes out'||n==='Content'&&!t))continue;if(fil&&(n==='Puts in'||n==='Content'||!n&&ut.length&&/\n|^[+-]/.test(t))){ut[ut.length-1]+=`, ${aspLinjer(t)}`;continue}if(fil&&!n&&!ut.length||n==='Changes'||!n)ut.push(t);else ut.push(`${n}: ${t}`)}
  const s=ut.join(', ');return s&&aspHel(s,90)?s:'';
}
// Det som sendes til Windows. svar er det hver knapp betyr: et nummer på et valg, true og false for ja og nei, 'send' for det som står i listen, og null for å åpne samtalen.
function aspLag(q){
  const hvem=aspFra(q),u=q.b?.k==='s'?aprNavn(q.b.w):aspTittel(q.id),raad=q.b?.raad!==undefined?aspKort(`${q.b.k==='x'?'Codex':'Claude'} recommends: ${q.V[0].o[q.b.raad][0]}`,80):'',o={id:aspTag(q),T:'',s:'',u,v:[],k:[SVOPEN],l:'Choose an answer'},bare={o:{...o,T:q.V?`${hvem} has a question`:`${hvem} ${q.gjor?`wants to ${q.gjor}`:aspHel(q.v,40)?`wants to use ${q.v}`:'wants your OK'}`,s:SVFOR},svar:[null]};
  // Gjelder spørsmålet en hel oppgave, står den i MAYA. Da sier varselet hva den heter og hva sjefen anbefaler, og du svarer der.
  if(q.b?.full){const T=q.V[0].q;if([q.b.T,T,raad].some(nevnerSkjult))return bare;return{o:{...o,T,s:[q.b.T&&aspKort(q.b.T,90).replace(/[.!]$/,''),raad].filter(Boolean).join('. ')||q.b.hv},svar:[null]}}
  if(!q.V){const s=aspHva(q),anb=q.anb?.[0]?`MAYA recommends: ${q.anb[0]}. ${q.anb[1]}`:q.anb?.[1]||'';if(anb&&!s)bare.o.s=anb;return s&&!nevnerSkjult(s)?{o:{...bare.o,s:anb?`${s}\n${anb}`:s,k:['Yes','No',SVOPEN]},svar:[true,false,null]}:bare}
  const V=q.V;if(V.length>1)return{...bare,o:{...bare.o,T:`${hvem} has ${V.length} questions`,s:''}};const x=V[0],O=x.o.map(a=>a[0]),T=`${hvem} asks: ${x.q}`,kort=aspHel(T,85);if(!kort&&!aspHel(x.q,150)||nevnerSkjult(x.q)||O.some(nevnerSkjult))return bare;
  const m={...o,T:kort?T:`${hvem} asks`,s:kort?nevnerSkjult(raad)?'':raad:x.q};if(x.fl||O.length>5||!O.every(t=>aspHel(t,40)))return{o:{...m},svar:[null]};
  if(SVKNAPP[O.length]&&O.every(t=>aspHel(t,SVKNAPP[O.length])))return{o:{...m,k:O},svar:O.map((_,i)=>i)};
  return{o:{...m,v:O,k:['Send',SVOPEN]},svar:['send',null]};
}
function aspAapne(id){desk.window.show();if([...aspQ,...acQ].some(q=>q.id===id&&q.b?.k==='s')){aiFane='ainaa';aiValgt='';if(page==='ai')draw();return void(location.hash='ai')}if(!/^[cx][0-9a-f]{12}$/.test(id))return void(location.hash='ai');const p=beI(id);if(p)location.hash=beAdr(p.t);else acApne(id)}
// Svaret fra varselet. MAYA åpnes bare når du ber om det, eller når svaret ikke kom fram.
async function aspTrykk(q,svar,a,v){
  let s=a<0?null:svar[a];if(s==='send')s=/^\d$/.test(v)&&q.V[0].o[+v]?+v:null;if(s===null||s===undefined)return void(venterPåFil()||aspAapne(q.id));
  let r='feil';try{r=await desk.fs.writeFile('aisvar:',JSON.stringify({nr:q.nr,h:q.h,ja:s!==false,...(Number.isInteger(s)?{v:[{i:[s]}]}:{})}))}catch{}
  if(r==='ok'){laSvar(q,s!==false);hkgSvart(q,s!==false);acQ=acQ.filter(x=>x.nr!==q.nr);if(acD)acD.spor=(acD.spor||[]).filter(x=>x.nr!==q.nr);if(page==='ai')draw();acTegn()}else if(r!=='borte'){aspAapne(q.id);say('The answer didn’t get through. Answer it here.')}
  aspHent();return r;
}
// Kalles av varselSvar. Er det et varsel vi ikke kjenner igjen, åpnes MAYA der.
function aspSvar(o){if(aspPaa?.o.id!==o.id)return false;const{q,svar}=aspPaa;aspPaa=null;aspTrykk(q,svar,+o.a,typeof o.v==='string'?o.v:'');return true}
// Alt som venter på deg. Spørsmål MAYA kan svare på, og økter som spør i sitt eget vindu. Prosjekter du har slått av, er ikke med.
const aspVenter=()=>{const Q=aspQ.filter(q=>!(store.aistille||[]).includes(q.b?.w||aiW2(q.id)||'')),med=new Set(aspQ.map(q=>q.id));return[...Q,...(AINAA?.L||[]).filter(r=>!med.has(r.id)&&!ayFast(r)&&aiKol(r)==='vent'&&!(store.aistille||[]).includes(aiW2(r.id)||'')).map(r=>({id:r.id,h:'',r}))]},aspNr=q=>q.nr?q.h:q.id+'|'+(q.r.hvorfor||'');
function aspTa(nå=Date.now()){
  const L=aspVenter(),P=new Map;for(const q of L)if(!P.has(q.id))P.set(q.id,q);
  // Raden under bjella: én for hver samtale, så lenge den venter.
  varselBorte(id=>id.startsWith('aispor')&&!P.has(id.slice(6)));
  // Raden lagres, så teksten fra samtalen er aldri med der. Den står i varselet og i samtalen.
  for(const[id,q]of P){const v=store.varsler?.find(v=>v.id==='aispor'+id),w=q.b?.w||aiW2(id)||'',T=q.V?`${q.nr?aspFra(q):aspHvem(id)} has ${q.V.length>1?q.V.length+' questions':'a question'}`:q.nr?`${aspHvem(id)} ${q.gjor?`wants to ${q.gjor}`:'wants your OK'}`:`${aspHvem(id)} waits for you`,s=[q.nr?'':aiStatRen(q.r),w?aiW(w):''].filter(Boolean).join(', '),nr=aspNr(q);
    if(!v||v.T!==T||v.s!==s||aspRad.has(id)&&aspRad.get(id)!==nr){if(v)varselBorte(x=>x===v.id);varsle('aispor',{id:'aispor'+id,T,s,k:['Answer','aisporvis'],stille:true})}aspRad.set(id,nr)}
  for(const id of aspRad.keys())if(!P.has(id))aspRad.delete(id);
  const N=new Set(L.map(aspNr));for(const k of aspVist)if(!N.has(k))aspVist.delete(k);for(const k of aspSett.keys())if(!N.has(k))aspSett.delete(k);for(const nr of aspValg.keys())if(!aspQ.some(q=>q.nr===nr)&&!acQ.some(q=>q.nr===nr))aspValg.delete(nr);
  if(aspPaa&&!N.has(aspNr(aspPaa.q))){skall('varselbort',aspPaa.o.id);aspPaa=null}
  // Ser du på AI-siden, ser du spørsmålet der. Et som også står i et annet vindu, får noen sekunder, så du kan svare der uten et varsel i tillegg. To varsler ligger aldri oppå hverandre.
  for(const q of L)if(!aspSett.has(aspNr(q)))aspSett.set(aspNr(q),nå);
  if(!vValg('aispor').w||document.hasFocus()&&!document.hidden&&page==='ai'||aspPaa&&nå-aspPaa.t<(aspPaa.q.nr?3e4:8e3))return;const q=L.find(q=>!aspVist.has(aspNr(q))&&nå-aspSett.get(aspNr(q))>=(q.nr&&(q.b||acG.has(q.id))?0:8e3));if(!q)return;
  const{o,svar}=q.nr?aspLag(q):{o:{id:'sv'+q.id.replace(/[^0-9a-f]/g,'').slice(-10).replace(/./g,c=>String.fromCharCode(97+parseInt(c,16))),T:`${aspHvem(q.id)} waits for you`,s:aiStatRen(q.r),u:aspTittel(q.id),v:[],k:[SVOPEN]},svar:[null]};aspVist.add(aspNr(q));aspPaa={q,o,svar,t:nå};skall('varsel',JSON.stringify(o));
}
const aiStatRen=r=>({'permission prompt':r.naa?.[0]==='kjor'?'Wants to run a command':'Wants your OK','input needed':'Has a question','sandbox request':'Wants your OK','dialog open':'Needs a look'})[r.hvorfor]||'';
// Mens et spill er foran, gjør MAYA ingenting. Det som fortsatt venter etterpå, sies da.
async function aspHent(){
  if(aspGaar||!own||demo||!loaded)return;if(playing()){aspVist.clear();aspSett.clear();aspPaa=null;return}aspGaar=true;
  try{const o=await acLes('aispor');aspQ=(Array.isArray(o.Q)?o.Q:[]).filter(q=>q&&Array.isArray(q.L)&&/^[cx][0-9a-f]{12}$/.test(q.id));if(Array.isArray(o.G)&&page!=='ai')acG=new Set(o.G);if(page!=='ai'&&!acId)acQ=aspQ;if(!playing())aspTa()}catch{}finally{aspGaar=false}
}
setInterval(aspHent,3e3);
/* ---------- Svarvalgene i samtalen ---------- */
const aspS=(nr,n)=>{const S=aspValg.get(nr)||aspValg.set(nr,[]).get(nr);return S[n]||(S[n]={i:[],t:''})},aspKlar=q=>q.V.every((_,n)=>{const s=aspS(q.nr,n);return s.t.trim()||s.i.length});
const aspSvarene=q=>q.V.map((_,n)=>{const s=aspS(q.nr,n);return s.t.trim()?{t:s.t.trim()}:{i:[...s.i].sort((a,b)=>a-b)}});
const aspFelt=q=>q.V.map((x,n)=>`<fieldset class="aqf"><legend>${esc(x.q)}</legend>${x.o.map(([t,b],i)=>`<label><input type="${x.fl?'checkbox':'radio'}" name="sv${q.nr}-${n}" data-sv="${q.nr}|${n}|${i}"><span><b>${esc(t)}</b>${b?`<small>${esc(b)}</small>`:''}</span></label>`).join('')}<input type="text" class="aqt" data-svt="${q.nr}|${n}" maxlength="4000" placeholder="Or write your own answer" aria-label="Your own answer"></fieldset>`).join('');
// Avkryssingen ligger i minnet og settes på nytt når siden tegnes, så teksten du holder på med, aldri forsvinner.
function aspMerk(){
  for(const e of document.querySelectorAll('[data-sv]')){const[nr,n,i]=e.dataset.sv.split('|').map(Number);e.checked=aspS(nr,n).i.includes(i)}
  for(const e of document.querySelectorAll('[data-svt]')){const[nr,n]=e.dataset.svt.split('|').map(Number),t=aspS(nr,n).t;if(e.value!==t)e.value=t}
  for(const b of document.querySelectorAll('[data-svk]')){const q=acQ.find(q=>q.nr===+b.dataset.svk);b.disabled=!q||!aspKlar(q)}
}
addEventListener('change',e=>{const d=e.target?.dataset?.sv;if(!d)return;const[nr,n,i]=d.split('|').map(Number),s=aspS(nr,n);if(e.target.type==='radio')s.i=[i];else s.i=e.target.checked?[...s.i.filter(x=>x!==i),i]:s.i.filter(x=>x!==i);s.t='';aspMerk()});
addEventListener('input',e=>{const d=e.target?.dataset?.svt;if(!d)return;const[nr,n]=d.split('|').map(Number),s=aspS(nr,n);s.t=e.target.value;if(s.t.trim())s.i=[];aspMerk()});
