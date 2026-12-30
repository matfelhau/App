/* ---------- Tegning ---------- */
// En beskjed fra sayFast blir stående til du har svart på den, og kommer tilbake etter andre beskjeder.
let roDag='',timer,fast=null;const visFast=()=>{const F=fast;say(F.t,true,F.k,{slag:'vent'});clearTimeout(timer);undone=()=>{fast=null;F.f()};$('msgok').hidden=false},sayFast=(t,k,f)=>{fast={t,k,f};visFast()};
function say(t,undo,knapp='Undo',o={}){if(!t&&fast&&!undo)return visFast();if(t)liteFeil(t);$('msgok').hidden=true;const m=$('msg');clearTimeout(timer);if(t){beskInn(m,t,undo,o);msgPlass();$('undo').hidden=!undo;$('undo').textContent=knapp;timer=setTimeout(()=>{undone=null;m.hidden=true;if(fast)visFast()},o.tid||(undo||t.length>60?12e3:5e3))}m.hidden=!t}
let feilet=false;function status(){
  const on=!!child,s=$('stat'),t=demo?'Sample data':own&&!loaded?'Waiting for the file':on?(pauset?'Paused':cur?vis(cur.n):'Tracking'):'Tracking off';if(s.textContent!==t)s.textContent=t;
  const b=$('tb'),venter=own&&!loaded;b.hidden=!!venter;$('track').hidden=!!desk?.fs&&(on&&!pauset||starting&&!feilet)||location.protocol==='app:'&&!desk;
  if(desk?.fs){$('th').textContent=demo?'Start using the app':venter?'Waiting for the file':on?pauset?'Tracking is paused':'Tracking is on':'Tracking is off';$('tp').textContent=demo?'Everything you see now is sample data.':venter?'Another program is using the file with your numbers. They come back when it’s free.':pauset&&on?'It starts again when you start a game.':'Your time isn’t being counted right now.';b.textContent=demo?'Get started':on?pauset?'Resume now':'Stop tracking':'Start tracking'}
  else{$('th').textContent=inst==='installed'?'The app is installed':'Sample';$('tp').textContent=inst==='installed'?'Open it to see your own numbers.':'Everything you see now is sample data.';b.textContent=inst==='installed'?'Open the app':'Install the app';b.hidden=!(inst==='available'||inst==='installed')}
}
function fresher(v){newV=v;$('up').hidden=false;$('up').textContent='Update';nyUtgave(v);if(page==='innstillinger')soft()}
// Spillene slås opp én gang per tegning, også for menyen og linjene rundt siden.
const draw=()=>glid(()=>medBuf(tegnAlt)),soft=()=>medBuf(tegnRolig);
// Hode og innhold hører sammen. sideHode kan flytte faner mellom dem.
// På Overview legges spill og klokke til etterpå. Bildelasteren bytter ico.t når et bilde kommer.
let tegnSist;
function tegnEkstra(){
  const b=page==='oversikt'&&hodeSpill();
  return b?[b.x.id,b.G?hodeLinje(b):[b.o.e,b.o.m,pagar(b.o),oktKortet(b.o)].join()].join():null;
}
function tegnAlt(rolig=false){fmHusk();roDag=key(Date.now());spn=0;const inn=document.activeElement,car=inn?.matches?.('#main input.in,#bsok')&&inn.selectionStart!==null?[inn.selectionStart,inn.selectionEnd]:null;
  status();GRAF=null;const[t,s,c,h,H0=t,p='']=medBuf(V[page]),H=undTittel()?.[0]||H0,a=document.activeElement,f=!$('main').contains(a)?'':a.dataset?.do?`[data-do="${a.dataset.do}"]${a.dataset.id===undefined?'':`[data-id="${CSS.escape(a.dataset.id)}"]`}`:a.id?'#'+a.id:a.dataset?.app!==undefined?`[data-app="${CSS.escape(a.dataset.app)}"]`:a.hash?`a[href="${a.hash}"]`:'',fNr=f?[...document.querySelectorAll('#main '+f)].indexOf(a):0;
  // Linjen under tittelen vises ikke lenger, men skjermlesere får den fortsatt.
  const okt=page==='ai'&&aiHer()&&AINAA?.L.find(r=>r.id===aiHer()),topp=`<div><h1${okt?` class="lang"${aiTitHel(okt,34)}`:String(H).length>34?` class="lang" title="${esc(H)}"`:''}>${esc(H)}</h1>${(u=>u||page==='spill'&&sideNavn&&!komHer()?`<p class="m">${u}</p>`:typeof s==='string'&&s?`<span class="skjul">${s}</span>`:'')(underTittel(page==='spill'&&sideNavn&&s&&!s.maa?maa(s):s,p))}</div><div class="ctl">${c}</div>`;
  const ekstra=tegnEkstra(),sist=tegnSist;
  // Kortet har samme id i teksten selv når tid eller bilde har gitt det et nytt lerret.
  const lik=rolig&&sist&&sist.page===page&&sist.hash===location.hash&&sist.dag===roDag&&sist.store===store&&
    sist.topp===topp&&sist.h===h&&sist.ekstra===ekstra&&sist.ikon===ico.t&&sist.spill===playing()?.n&&
    sist.hode===$('head').firstChild&&sist.inn===$('view').firstChild&&
    (!h.includes('data-kort=')||[...$('view').querySelectorAll('[data-kort]')].every(e=>KORT.get(e.dataset.kort)?.e.parentElement===e));
  if(!lik){
    // Alt som flytter faner, setter inn bilder og veier, eller binder hendelser, kjøres én gang per nytt innhold.
    tegnSist=null;
    $('head').innerHTML=topp;const iR=document.querySelector('.idd')?.scrollTop,sR=sipRull(),gR=$('gmsi')?.scrollTop;krFor();$('view').innerHTML=h;sipRullTil(sR);if(gR&&$('gmsi'))$('gmsi').scrollTop=gR;veEtter();sideHode();dklEtter();if(iR&&document.querySelector('.idd'))document.querySelector('.idd').scrollTop=iR;sgDatoHode();omEtter();hodeBilde();ppHode();settInn();ufRull();krigEtter();alsEtter();ylTegn();ayEtter();sangEtter();midtTom();tvTegn();hodeNavn();menyPlass();
    tegnSist={page,hash:location.hash,dag:roDag,store,topp,h,ekstra,ikon:ico.t,spill:playing()?.n,hode:$('head').firstChild,inn:$('view').firstChild};
  }else{
    // Dataene bak lerretet kan ha endret seg selv om HTML-en er lik.
    if($('dklf'))dklEtter();
    if($('twside'))krigEtter();
    // Et bilde som ble ferdig lest etter forrige tegning, står ikke i HTML-en.
    settArtister();settAlbum();omEtter();
  }
  gmsLinjer();lvgTegn();tegnSti();tegnMeny();tegnFaner();tegnStatus();tegnBrikke();tegnRing();tegnTopptall();tegnVarsler();ksVakt();if(!lik)krEtter();
  document.querySelectorAll(lik?'[data-tip]:not(#view *,#head *)':'[data-tip]').forEach(e=>{const t=skjulTips(e.dataset.tip);if(t!==e.dataset.tip)e.dataset.tip=t;e.setAttribute('aria-label',e.dataset.tip.replace(/\u0001|\u0002\w*\||\u0003[^|]*\|[^|]*\|/g,'').replace(/\t/g,' '))});if(lik)return;hpEtter();if(f){const L=[...document.querySelectorAll('#main '+f)];(L[fNr]&&!L[fNr].closest('[inert]')?L[fNr]:L.find(e=>!e.closest('[inert]')))?.focus({preventScroll:true})}if(car)try{document.activeElement.setSelectionRange(...car)}catch{}document.documentElement.classList.toggle('gstor',grafStor&&!!document.querySelector('.gtop'));tegnMerke();plasserKal();if(page==='okter')tilbakeLinje();if(pcLesF>=0)pcLes(pcLesF);
}
// Tegner på nytt når nye tall kommer, men aldri mens du trykker, velger noe eller blar i grafen med tastaturet.
// Det som går også når siden ikke tegnes: varslene, kursene og reglene i Game Market, og det som logges.
function roligSjekk(){status();kSettStart();minneNy();varselSjekk();if(roKlar()){selgSjekk();myStart();jAarSjekk();utbSjekk();bnkSjekk();coinsSjekk();ktSjekk();indeksSjekk();krSjekk();utflogg()}}
function tegnRolig(){roligSjekk();if(vApen)tegnVarsler();tegnStatus();tegnBrikke();tegnTopptall();if(sipI()||vsA||arbF||oktDrar||dklDrar||$('pcri')||sbRolig()||oqRolig()||ideRolig()||sgDrag||drar!==''||rettV||gApen||lgApen||idApen||vmApen||fApen||fKap||fUkA||bsMeny||bsDra||gmsMeny||gmsDra||uvDrar||fnRed||inRed||gsMeny||nNy||nDrar||klode?.drar()||nMaal||['savp','kjp','gmsq','gmsm','prq','tnsok','alsok','olnsok'].includes(document.activeElement?.id)||uvApen||perApen||toppApen||datoM||$('dlg').open||document.querySelector('#main :active')||document.querySelector(CSS.supports('selector(select:open)')?'#main select:open':'#main select:focus')||document.activeElement?.matches('.col:focus-visible')||getSelection()?.toString())return;const t=!$('tip').hidden;glid(()=>tegnAlt(true));mesterNytt();if(t&&!fmTast)tipTast()||atMouse()}
function tegnRolig(){roligSjekk();if(vApen)tegnVarsler();tegnStatus();tegnBrikke();tegnTopptall();if(sipI()||vsA||arbF||oktDrar||dklDrar||$('pcri')||sbRolig()||oqRolig()||ideRolig()||sgDrag||drar!==''||rettV||gApen||lgApen||idApen||vmApen||fApen||fKap||fUkA||bsMeny||bsDra||gmsMeny||gmsDra||uvDrar||fnRed||inRed||gsMeny||nNy||nDrar||klode?.drar()||nMaal||['savp','kjp','gmsq','gmsm','prq','tnsok','alsok','olnsok'].includes(document.activeElement?.id)||uvApen||perApen||toppApen||datoM||$('dlg').open||document.querySelector('#main :active')||document.querySelector(CSS.supports('selector(select:open)')?'#main select:open':'#main select:focus')||document.activeElement?.matches('.col:focus-visible')||getSelection()?.toString())return;const t=!$('tip').hidden;glid(()=>tegnAlt(true));mesterNytt();if(t&&!fmTast)atMouse()}
// Siden tegnes på nytt mens noe snurrer eller pulserer, og da begynner animasjonen forfra. Alle som går i ring, følger derfor den samme klokka, så en ny sirkel fortsetter der den gamle var.
const evigTakt=()=>{for(const a of document.getAnimations())if(a.startTime!==0&&a.playState==='running'&&a.effect?.getTiming().iterations===Infinity)a.startTime=0};
new MutationObserver(M=>{if(M.some(m=>[...m.addedNodes].some(n=>n.nodeType===1)))evigTakt()}).observe(document.documentElement,{childList:true,subtree:true});document.addEventListener('animationstart',evigTakt);
