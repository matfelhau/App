/* AI, Now: God natt (Mathias valgte A 2.1.2027, natt-400: ai-godnatt). Det som ville stoppet i natt, svares for seg, resten går videre, og PC-en holdes våken til de er ferdige. Settes inn etter nestevent.js av build.py.
   Selve vakten er program/src/godnatt.js. Ingenting svares uten et trykk, og alt som er uklart, langt, sletter eller sender noe ut, må åpnes i chatten. */
// GNT er natten som er på, {t, sov}, fra aispor. GNTV er valgene i vinduet, og gntH når hver rad kom på plassen sin.
let GNT=null,GNTV={vaken:true,sov:false},gntSender=false,gntHtmlen='';const gntH=new Map;
function gntTa(o){const n=o.N&&Number.isFinite(o.N.t)?{t:o.N.t,sov:o.N.sov===true}:null,bytt=!n!==!GNT;GNT=n;if(bytt&&page==='ai')soft()}
const gntRader=()=>(AINAA?.L||[]).filter(r=>!ayFast(r)&&!aiSkjult(r)&&!aiVekk(r)&&!beI(r.id)&&!ovsEr(r.id));
const gntSpor=()=>gntRader().filter(r=>(rsAlle(r)||rsVent(r))&&r.e>Date.now()-864e5).sort((a,b)=>rsAlle(b)-rsAlle(a)||b.e-a.e),gntJobb=()=>gntRader().filter(r=>aiKol(r)==='jobb').sort((a,b)=>b.e-a.e);
const gntSen=()=>AVT.filter(v=>v.kl&&!v.st&&v.kl<Date.now()+504e5),gntNoe=()=>gntJobb().length+gntSen().length>0;
// Svarene som kan gis her: [tekst, hva som skjer]. En kommando bare når MAYA vet hva den gjør, og den verken sletter eller sender noe ut. Ellers tom, og da åpnes chatten.
function gntValg(r){
  const q=rsQ(r);if(!q)return rsSpor(r)?rsJaNei(r)?[['No','t'],['Yes','t']]:nwtValg(r).map(v=>[v,'t']):[];if(q.lang||q.b||q.agent)return[];
  if(q.V){const v=q.V[0];return q.V.length===1&&!v.fl&&v.o.length>1&&v.o.length<4&&v.o.every(o=>o[0].length<=26)&&v.o.map(o=>o[0]).join('').length<=56?v.o.map((o,i)=>[o[0],'v'+i]):[]}
  const k=hkgKom(q),D=k&&k.length<=90?hkgTolk(k,hkgHvor(q)):null;return D&&!D.some(d=>d[0]==='trash-2'||d[0]==='arrow-up-right')?[['No','nei'],['Yes','ja']]:[];
}
const gntQ=r=>{const q=rsQ(r),k=rsKort(r),c=q&&!q.V&&gntValg(r).length?hkgKom(q):'';return c?`Run “${esc(c)}”?`:k.html?k.q:esc(k.q)};
// Det som kommer etter: en som venter på den, eller en melding som står i kø.
const gntLiten=t=>/^\p{Lu}\p{Ll}/u.test(t)?t[0].toLowerCase()+t.slice(1):t;
const gntEtter=r=>{const v=AVT.find(v=>v.e===r.id&&(!v.st||v.st==='grense'));return!v?'':v.h==='send'?v.id===r.id?'then the next message':`then “${avtNavn(v)}”`:`then ${gntLiten(avtNavn(v))}`};
const gntHvor=(w,t)=>[t&&!w?'':aiNavn(w),t].filter(Boolean).join(', ');
function gntInn(){
  const S=gntSpor(),J=gntJobb(),T=gntSen(),noe=J.length+T.length,nå=Date.now(),med=new Set;
  const spor=S.map((r,i)=>{const V=gntValg(r),n=r.id+'|'+i+'|'+gntQ(r);med.add(n);if(!gntH.has(n))gntH.set(n,nå);return`<li data-gnt="${r.id}">${ayLogo(r.id)}<div><b>${gntQ(r)}</b><small>${gntHvor(aiW2(r.id),aiTit(r))}</small></div><div class="gntk">${V.length?V.map(([t],k)=>`<button class="bt" data-do="gntsvar" data-id="${r.id}|${k}|${i}"${gntSender||nwtVent?' disabled':''}>${esc(t)}</button>`).join(''):`<button class="bt" data-do="gntapne" data-id="${r.id}">Open the chat</button>`}</div></li>`});for(const n of gntH.keys())if(!med.has(n))gntH.delete(n);
  const vid=[...J.map(r=>`<li>${ayLogo(r.id)}<div><b${aiTitHel(r)}>${aiTit(r)}</b><small>${gntHvor(aiW2(r.id),gntEtter(r))}</small></div>${ntkHvor(ntkPaa()&&ntkKan(r))}</li>`),...T.map(v=>`<li>${ayLogo(v.k)}<div><b>${avtNavn(v)}</b><small>${gntHvor(v.w,`starts ${avtVed(v.kl)}`)}</small></div>${ntkHvor(false)}</li>`)];
  return`<h2>${ic('moon')}Good night</h2>${spor.length?`<h3>These would stop tonight<span>${spor.length}</span></h3><ul>${spor.join('')}</ul>`:''}${vid.length?`<h3>These go on by themselves<span>${vid.length}</span></h3><ul>${vid.join('')}</ul>`:''}${noe||GNT?'':`<p class="m">${spor.length?'Nothing else is running':'Nothing is running'}</p>`}
   <div class="gntv">${ntkValg()}<label>Keep the PC awake${ntkListe().length?' for the rest':''}<input type="checkbox" class="sw" role="switch" id="gntvaken" ${GNTV.vaken?'checked':''}${noe?'':' disabled'}></label><label>Then put the PC to sleep<input type="checkbox" class="sw" role="switch" id="gntsov" ${GNTV.sov&&GNTV.vaken?'checked':''}${noe&&GNTV.vaken?'':' disabled'}></label></div>
   <div class="end">${GNT?'<button type="button" class="bt" data-do="gntav">Turn off</button>':''}<button type="button" class="bt bk" data-do="gntpaa"${noe&&!gntSender?'':' disabled'}>Good night</button></div>${kryss}`;
}
// Vinduet følger med mens det står åpent. Det som har fokus, beholder det.
function gntTegn(){
  const e=$('dlg').open&&$('dlg').querySelector('.gntf');if(!e)return;const h=gntInn();if(h===gntHtmlen)return;const f=e.contains(document.activeElement)&&document.activeElement,i=f&&f.id,g=f&&f.dataset,s=e.querySelector('.gnts')?.scrollTop;gntHtmlen=h;e.innerHTML=h;
  if(f)(i?$(i):[...e.querySelectorAll('[data-do]')].find(b=>b.dataset.do===g.do&&b.dataset.id===g.id)||e.querySelector('button:not([disabled])'))?.focus({preventScroll:true});
}
function gntApne(){if(!own||demo)return;if(playing())return void say(ACNEI.spill);GNTV={vaken:true,sov:GNT?.sov===true,sky:true};NTKK.clear();gntHtmlen='';gntH.clear();$('dlg').innerHTML='<div class="f gntf"></div>';if(!$('dlg').open)$('dlg').showModal();gntTegn();acHent();sxcHent().then(()=>{gntTegn();ntkSjekk()})}
async function gntSend(o,t,L=[],rest=true){if(gntSender)return;gntSender=true;let s='feil';try{s=await desk.fs.writeFile('godnatt:',JSON.stringify(o))}catch{}gntSender=false;if(s!=='ok'){gntTegn();return void say('That didn’t work. Try again in a moment.')}GNT=o.paa&&o.vaken?{t:Date.now(),sov:o.sov}:null;if(o.paa)ntkRest=rest;if(L.length)ntkStart(L);$('dlg').close();say(t);if(page==='ai')draw();acHent()}
// Et svar gjelder bare en rad som har stått stille en stund, så et trykk aldri treffer den neste som rykket opp.
async function gntSvar(v){
  const[id,k,i]=v.split('|'),r=AINAA?.L.find(r=>r.id===id),V=r?gntValg(r):[],x=V[+k];if(!x||gntSender||acKlikk>1||Date.now()-(gntH.get(id+'|'+i+'|'+gntQ(r))??Date.now())<900)return;if(playing())return void say(ACNEI.spill);
  const q=rsQ(r);gntSender=true;gntTegn();try{if(!q){if(rsJaNei(r)?RSJN.includes(x[0]):nwtValg(r).includes(x[0]))await nwtUt(r,x[0])}else{if(x[1][0]==='v'){const s=aspS(q.nr,0);s.i=[+x[1].slice(1)];s.t=''}acSett.set(trykket,0);await acSvar(`${q.nr}|${q.h}`,x[1]!=='nei')}}finally{gntSender=false;gntH.clear();gntTegn()}
}
setInterval(()=>{if(gntOppe()){gntTegn();ntkSjekk()}},1e3);
document.addEventListener('change',e=>{if(e.target.id==='gntvaken')GNTV.vaken=e.target.checked;else if(e.target.id==='gntsov')GNTV.sov=e.target.checked;else if(e.target.id==='gntsky')GNTV.sky=e.target.checked;else return;gntTegn()});
// Månen ved siden av New chat: etter klokka 22 når noe er i gang, og så lenge God natt er på. Ellers står valget bare i menyen.
const gntKnapp=()=>own&&!demo&&(GNT||((t=>t>=22||t<5)(new Date().getHours())&&gntNoe()))?`<button class="bt ikon gntm" id="gntm" data-do="gntapen" aria-label="Good night" title="${GNT?'Good night is on':'Good night'}" aria-pressed="${!!GNT}">${ic('moon')}</button>`:'';
const GNTDO={gntapen:()=>gntApne(),gntsvar:v=>gntSvar(v),gntapne:id=>{$('dlg').close();acApne(id,true)},gntav:()=>{ntkAv();gntSend({paa:false},'Good night is off.')},
  gntpaa:()=>{if(!ntkPaa())ntkAv();const U=ntkUte().map(x=>x.id),L=ntkListe().filter(r=>!U.includes(r.id)),n=L.length+U.length,I=gntJobb().map(r=>r.id),igjen=I.filter(id=>!U.includes(id)&&!L.some(r=>r.id===id)).length+gntSen().length,v=GNTV.vaken,ut=n?`Good night. ${n===1?'One chat goes':`${n} chats go`} on in the cloud`:'Good night';
    gntSend({paa:true,vaken:v||n>0,sov:v&&GNTV.sov,I},v&&GNTV.sov?`${ut}. The PC goes to sleep when ${n?'the rest is':'they are'} done.`:v&&igjen?n?`${ut}. The PC stays awake for the rest.`:`${ut}. The PC stays awake until they are done.`:`${ut}.`,L,v)}};
