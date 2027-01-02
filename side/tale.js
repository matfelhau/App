/* Snakk inn en melding: mikrofonen i skrivefeltene på AI-siden. Settes inn foran start.js av build.py.
   Teksten havner i feltet, så du kan se over den før du sender. Den sendes aldri av seg selv. Mikrofonen er bare på fra du trykker til du trykker igjen, og lyden blir på PC-en (program/src/tale.js). */
// TA={f: id-en til feltet, id: økta feltet hører til, st: 'aapner' | 'hor' | 'skriver', t0, rec, strom, kt, nivaa}
// Tiden måles med performance.now(), for klokka på PC-en kan bli stilt mens du snakker.
let TA=null,taSt=null,taVil='';const TAMAKS=6e5;
const taKnapp=f=>`<span class="tan" hidden></span><button class="tak" data-do="tale" data-id="${f}" aria-pressed="false" aria-label="Speak your message" title="Speak your message">${ic('mic')}</button>`;
const taMinst=()=>{const s=Math.max(0,Math.floor((performance.now()-TA.t0)/1e3));return`${Math.floor(s/60)}:${p2(s%60)}`};
function taTegn(){
  for(const b of document.querySelectorAll('.tak')){const T=TA?.f===b.dataset.id&&taHer()?TA:null,n=b.previousElementSibling,t=!T?'Speak your message':T.st==='skriver'?'Writing it down':'Stop and write it down';b.setAttribute('aria-pressed',!!T&&T.st!=='skriver');if(b.title!==t){b.title=t;b.setAttribute('aria-label',t)}
    n.hidden=T?.st!=='hor';if(n.hidden)n.textContent='';else{if(!n.querySelector('b'))n.innerHTML='<i></i><i></i><i></i><i></i><b role="timer"></b>';n.querySelector('b').textContent=taMinst()}sfTegn(b.dataset.id)}
}
// Feltet i en samtale er det samme for alle øktene, så det må også være den økta du begynte å snakke i.
const taHer=()=>!!TA&&(TA.f==='acf'?acId===TA.id&&!!$('acf'):!!$(TA.f));
async function taStatus(){try{taSt=JSON.parse(await desk.fs.readFile('tale:'))}catch{taSt={st:'mangler',feil:'',pst:0,mb:0,v:'norsk',hv:'',M:{norsk:{st:'mangler',mb:0},nordlyd:{st:'mangler',mb:0}}}}return taSt}
/* ---------- Opptaket ---------- */
const taOrd=()=>[...new Set(['MAYA','Claude Code','Claude','Codex','ChatGPT','GitHub','Spotify',...toL().slice(-40).reverse(),...nyProsjekter().slice(0,8).map(p=>p.w),...samling().filter(x=>!skjultSpill(x.n)).slice(0,12).map(x=>vis(x.n))])];
const taFeil=(f,e)=>sfFeil(f,...(e?.name==='NotAllowedError'?['Windows blocks the microphone','Windows doesn’t let MAYA use the microphone. Turn it on in Windows Settings, Privacy, Microphone, for desktop apps.']:e?.name==='NotFoundError'?['No microphone found','MAYA didn’t find a microphone. Connect one, and try again.']:['Try again','The microphone didn’t start. Another program may be using it. Close it, and try again.']));
async function taKnappen(f){
  if(!own||demo)return;
  // Et trykk til før mikrofonen er i gang, angrer. Et dobbelttrykk er bare ett trykk.
  if(TA?.st==='aapner')return performance.now()-TA.t0<600?0:taAvbryt();if(TA){if(TA.st==='hor'&&TA.f===f&&taHer())return performance.now()-TA.tr<600?0:taFerdig();return TA.st==='hor'?taFerdig():sfFeil(f,'One moment','MAYA is still writing down what you said.')}
  // Bare én lytter om gangen. Ellers ble det du dikterte, også tatt som en kommando.
  if(['aapner','lytt','tenk','hort'].includes(TLK?.t))tlkLukk();
  const T=TA={f,id:f==='acf'?acId:'',st:'aapner',t0:performance.now(),tr:performance.now()};taTegn();setTimeout(()=>{if(TA===T&&T.st==='aapner'){taAvbryt();taFeil(f)}},TLKAAPEN);let s='feil';try{s=await desk.fs.writeFile('talestart:',taOrd().join('\n'))}catch{}if(TA!==T)return;
  if(s!=='ok'){TA=null;taTegn();if(s==='mangler'){taVil=f;return taHentVindu(taSt?.v)}return sfFeil(f,...(s==='spill'?['Close the game to speak','MAYA doesn’t listen while a game is open.']:['Try again','Speech didn’t start. Try again in a moment.']))}
  try{const strom=await navigator.mediaDevices.getUserMedia({audio:{channelCount:1,echoCancellation:true,noiseSuppression:true,autoGainControl:true}});if(TA!==T){strom.getTracks().forEach(t=>t.stop());return}
    T.strom=strom;const B=[];T.rec=new MediaRecorder(strom);T.rec.ondataavailable=e=>B.push(e.data);T.lyd=new Promise(r=>T.rec.onstop=()=>r(new Blob(B)));strom.getTracks()[0].onended=()=>{if(TA===T&&T.st==='hor'){T.slutt='mik';taFerdig()}};
    T.kt=new AudioContext;const a=T.an=T.kt.createAnalyser();a.fftSize=512;T.kt.createMediaStreamSource(strom).connect(a);T.rec.start(1000);T.st='hor';T.t0=performance.now();T.topp=0;taTegn();$(f)?.focus({preventScroll:true});taNivaa(T)}
  catch(e){if(TA===T){taAvbryt();taFeil(f,e)}else taSlipp(T)}
}
// Strekene følger stemmen, så det synes at mikrofonen hører deg.
function taNivaa(T){
  if(TA!==T||T.st!=='hor')return;if(playing()){T.slutt='spill';return taFerdig()}/* Går du et annet sted, skrives det du har sagt, ned i utkastet. */if(!taHer())return taFerdig();const D=new Float32Array(T.an.fftSize);T.an.getFloatTimeDomainData(D);let s=0;for(const v of D)s+=v*v;const n=Math.sqrt(s/D.length);T.topp=Math.max(T.topp,n);T.jevn=Math.max(n,(T.jevn||0)*.8);
  const L=document.querySelector(`.tak[data-id="${T.f}"]`)?.previousElementSibling.querySelectorAll('i');L?.forEach((e,i)=>e.style.height=Math.round(4+Math.min(1,T.jevn*9*[.6,1,.8,.5][i])*14)+'px');if(performance.now()-(T.sist||0)>250){T.sist=performance.now();taTegn()}
  if(performance.now()-T.t0>TAMAKS){T.slutt='tid';return taFerdig()}setTimeout(()=>taNivaa(T),60);
}
const taSlipp=T=>{T.strom?.getTracks().forEach(t=>{t.onended=null;t.stop()});T.kt?.close().catch(()=>{});T.strom=T.kt=null};
function taAvbryt(){const T=TA;if(!T)return;TA=null;if(T.rec?.state==='recording')T.rec.stop();taSlipp(T);desk.fs.writeFile('taleavbryt:','').catch(()=>{});taTegn()}
// Gjenkjenningen vil ha 16 000 målinger i sekundet i én kanal, som en vanlig lydfil.
async function taWav(blob,fra=0,til=Infinity){
  const k=new OfflineAudioContext(1,16000,16000),l=(await k.decodeAudioData(await blob.arrayBuffer())).getChannelData(0).subarray(Math.floor(fra*16000),til*16000),u=new Uint8Array(44+l.length*2),v=new DataView(u.buffer),t=(i,s)=>[...s].forEach((c,j)=>u[i+j]=c.charCodeAt(0));
  t(0,'RIFF');v.setUint32(4,36+l.length*2,true);t(8,'WAVEfmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,16000,true);v.setUint32(28,32000,true);v.setUint16(32,2,true);v.setUint16(34,16,true);t(36,'data');v.setUint32(40,l.length*2,true);
  for(let i=0;i<l.length;i++)v.setInt16(44+i*2,Math.max(-1,Math.min(1,l[i]))*32767,true);return u.toBase64();
}
async function taFerdig(){
  const T=TA;if(!T||T.st!=='hor')return;T.st='skriver';const stille=T.topp<.002,kort=performance.now()-T.t0<400;if(T.rec.state!=='inactive')T.rec.stop();const b=await T.lyd;taSlipp(T);if(TA!==T)return;if(kort||stille){const her=taHer();taAvbryt();if(T.slutt==='mik')return taGalt(T,her,'Microphone disconnected','The microphone was disconnected. Connect it, and try again.');return stille&&!kort&&her&&T.slutt!=='spill'?sfFeil(T.f,'No words heard','MAYA didn’t hear anything. Check which microphone Windows uses.'):0}
  taTegn();let r={st:'feil'};
  // Går det galt, prøves den samme lyden én gang til, så du slipper å si alt på nytt.
  try{const w=await taWav(b);for(let i=0;i<2&&r.st==='feil'&&TA===T;i++){if(i&&await desk.fs.writeFile('talestart:',taOrd().join('\n'))!=='ok')break;r=JSON.parse(await desk.fs.writeFile('talelyd:',w))}}catch{desk.fs.writeFile('taleavbryt:','').catch(()=>{})}if(TA!==T)return;const her=taHer();TA=null;taTegn();
  if(r.st==='ok'){taInn(T,r.tekst,her);if(TASLUTT[T.slutt])say(TASLUTT[T.slutt])}else if(r.st==='tomt')taGalt(T,her,'No words heard','MAYA didn’t hear any words. Try again, a little closer to the microphone.');else if(r.st==='skadet'){taVil=T.f;taGalt(T,her,'Download it again','The speech model is damaged, so MAYA couldn’t write it down. Press the microphone to download it again.')}else if(r.st==='treg')taGalt(T,her,'It took too long','It took too long to write it down. Try a shorter message.');else taGalt(T,her,'Try again','MAYA couldn’t write it down. Your text is still here.');
}
const TASLUTT={mik:'The microphone was disconnected. MAYA wrote down what it heard.',spill:'A game started, so MAYA stopped listening. It wrote down what you said until then.',tid:'MAYA stopped listening after 10 minutes. It wrote down what you said until then.'};
const taGalt=(T,her,t,h)=>her?sfFeil(T.f,t,h):say(h);
// Teksten settes inn der markøren står. Har du gått til en annen økt imens, legges den i utkastet til den du snakket i.
function taInn(T,t,her){
  const f=her&&$(T.f);if(!f){if(T.f==='acf')acUtk.set(T.id,taLim(acUtk.get(T.id)||'',t));else if(T.f==='aflf')AFL.t=taLim(AFL.t,t);else nyUtkast=taLim(nyUtkast,t);return}
  const a=f.selectionStart??f.value.length,e=f.selectionEnd??a,før=f.value.slice(0,a),etter=f.value.slice(e),x=(før&&!/\s$/.test(før)?' ':'')+t+(etter&&!/^\s/.test(etter)?' ':'');
  const inn=x.slice(0,Math.max(0,20000-før.length-etter.length));f.setRangeText(inn,a,e,'end');toNy(T.f,T.id,f.value,a,a+inn.length);f.dispatchEvent(new Event('input',{bubbles:true}));f.focus({preventScroll:true});f.scrollTop=f.scrollHeight;
}
const taLim=(a,t)=>(a&&!/\s$/.test(a)?a+' ':a)+t;
/* ---------- Å hente gjenkjenningen, når du velger den ---------- */
// To modeller, begge fra Nasjonalbiblioteket. Ingen av dem hentes før du har trykket Download, og størrelsen står der du velger.
const TAM=[['norsk','Standard'],['nordlyd','Nordlyd preview']],taNavn=v=>TAM.find(x=>x[0]===v)[1];let taV='norsk';
const taStr=v=>{const m=taSt?.M[v]?.mb||0;return m>=1000?`${nf(m/1000,1)} GB`:`${m} MB`},taHenter=()=>taSt&&TAM.map(x=>x[0]).find(v=>taSt.M[v].st==='henter')||'';
const TAF={DISK:'There isn’t enough space on the disk. Free some up, and try again.',SUM:'The download was damaged on the way, so MAYA threw it away. Try again.',PAKKE:'Windows couldn’t unpack it. Try again.',NETT:'The download stopped. Check the internet, and try again. What is already here is kept.',FIL:'Windows didn’t let MAYA save the download. Try again.'};
async function taHentVindu(v){await taStatus();taV=taHenter()||(TAM.some(x=>x[0]===v)?v:taSt.v);taVindu();if(!$('dlg').open)$('dlg').showModal()}
function taVindu(){
  const st=taSt.M[taV].st,h=st==='henter',k=st==='klar',nord=taV==='nordlyd';$('dlg').innerHTML=`<div class="f" id="tav"><h2>${k?'Ready to listen':nord?'Nordlyd speech model':'Speak instead of typing'}</h2><p class="m">${k?'Press the microphone, say your message, and press it again. You can change the text before you send it.':nord?`Gets more names of games and programs right, and keeps English as English. It’s an early version from the National Library of Norway, so it can make mistakes Standard doesn’t. It runs on this PC, and your voice is never saved. It has to be downloaded once: ${taStr(taV)}.`:`MAYA writes down what you say, in Norwegian, with speech recognition from the National Library of Norway. It runs on this PC. Your voice never leaves it and is never saved. It has to be downloaded once: ${taStr(taV)}.`}</p>${h?`<div class="tap"><i style="width:${taSt.pst}%"></i></div><p class="m" role="status">${taSt.pst}%. ${taSt.vent?'Paused while you play':'You can close this'}. It goes on by itself.</p>`:''}<p class="er" role="alert">${taSt.hv===taV&&TAF[taSt.feil]||''}</p><div class="end">${k?`<button class="bt bk" data-do="close" autofocus>OK</button>`:h?'<button class="bt" data-do="talestopp">Stop the download</button><button class="bt bk" data-do="close" autofocus>Close</button>':`<button class="bt" data-do="close">Not now</button><button class="bt bk" data-do="talehent" autofocus>Download</button>`}</div></div>`;
}
// Lukkes vinduet mens du snakker, slås mikrofonen av, og det du har sagt, skrives ned.
function taMeldt(v){if(v==='lukket'){tlkLukk();return TA?.st==='aapner'?taAvbryt():taFerdig()}let s;try{s=JSON.parse(v)}catch{return}const før=taHenter(),var1=taSt?.v,kom=taSt?.M.kommando?.st==='henter';taSt=s;tlkMeldt(kom);if($('tav')&&$('dlg').open)taVindu();else if(før&&s.M[før].st==='klar')say('Ready. Press the microphone and speak.');else if(før&&!taHenter()&&TAF[s.feil])say(TAF[s.feil]);const e=$('tast');if(e)e.textContent=taLinje();if(e&&(før!==taHenter()||var1!==s.v))soft()}
/* ---------- Settings ---------- */
const taLinje=()=>!taSt?'':taHenter()?`${taSt.vent?'Paused while you play':'Downloading '+taNavn(taHenter())}, ${taSt.pst}%`:taSt.st==='klar'?'On this PC. Your voice never leaves it':'Not downloaded';
let taSpurt=0;
function taInnst(row){
  if(!roSpillForan()&&Date.now()-taSpurt>5e3){taSpurt=Date.now();const før=JSON.stringify(taSt);taStatus().then(()=>{if(!roSpillForan()&&før!==JSON.stringify(taSt)&&page==='innstillinger')soft()})}
  return row('Speak your messages',`<span id="tast">${taLinje()}</span>`,taSt?.st==='klar'?`<button class="bt" data-do="taleslett" aria-label="Remove the ${taNavn(taSt.v)} speech model">Remove</button>`:taSt?.st==='mangler'&&!taHenter()?'<button class="bt" data-do="talevindu">Download</button>':'')
    +(taSt?.st!=='klar'?'':row('Speech model','',taSt?`<div class="ss" role="group" aria-label="Speech model">${TAM.map(([v,n])=>`<button data-do="talevelg" data-id="${v}" aria-pressed="${v===taSt.v}">${n}, ${taStr(v)}</button>`).join('')}</div>`:''))+toInnst(row);
}
// Er modellen hentet, byttes det med en gang. Ellers kommer vinduet med størrelsen først.
async function taVelg(v){await taStatus();if(taSt.M[v].st!=='klar')return taHentVindu(v);try{taSt=JSON.parse(await desk.fs.writeFile('talevelg:',v))}catch{}draw()}
const TADO={tale:taKnappen,talevindu:()=>taHentVindu(taSt?.v),talevelg:taVelg,talehent:async()=>{try{taSt=JSON.parse(await desk.fs.writeFile('talehent:',taV))}catch{}if(taSt?.M.kommando?.st==='henter'&&!taHenter())say('Voice commands are still downloading. Try again in a moment.');if($('tav'))taVindu()},talestopp:()=>{desk.fs.writeFile('talestopp:','').catch(()=>{});$('dlg').close()},taleslett:async()=>{try{taSt=JSON.parse(await desk.fs.writeFile('taleslett:',taSt?.v||''))}catch{}draw()}};
// Mens du snakker, avbryter Escape bare opptaket, og Enter skriver det ned. Ctrl + M er det samme som knappen.
addEventListener('keydown',e=>{
  if($('dlg').open||$('smeny'))return;const b=e.target.closest?.('#aich,#nyo,#afl')?.querySelector('.tak');if(!b)return;
  if(e.ctrlKey&&!e.altKey&&!e.shiftKey&&e.key.toLowerCase()==='m'){e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)taKnappen(b.dataset.id)}
  else if(TA?.st==='hor'&&taHer()&&(e.key==='Escape'||e.key==='Enter'&&e.target.matches('textarea'))){e.preventDefault();e.stopImmediatePropagation();e.key==='Escape'?taAvbryt():taFerdig()}
},true);
