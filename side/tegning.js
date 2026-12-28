/* ---------- Tegning ---------- */
// En beskjed fra sayFast blir stående til du har svart på den, og kommer tilbake etter andre beskjeder.
let timer,fast=null;const visFast=()=>{const F=fast;say(F.t,true,F.k);clearTimeout(timer);undone=()=>{fast=null;F.f()};$('msgok').hidden=false},sayFast=(t,k,f)=>{fast={t,k,f};visFast()};
function say(t,undo,knapp='Undo'){if(!t&&fast&&!undo)return visFast();if(t)liteFeil(t);$('msgok').hidden=true;const m=$('msg');clearTimeout(timer);m.hidden=!t;if(t)msgPlass();m.firstElementChild.textContent=t;$('undo').hidden=!undo;$('undo').textContent=knapp;if(t)timer=setTimeout(()=>{undone=null;m.hidden=true;if(fast)visFast()},undo||t.length>60?12e3:5e3)}
let feilet=false;function status(){
  const on=!!child,s=$('stat'),t=demo?'Sample data':own&&!loaded?'Waiting for the file':on?(pauset?'Paused':cur?vis(cur.n):'Tracking'):'Tracking off';if(s.textContent!==t)s.textContent=t;
  const b=$('tb'),venter=own&&!loaded;b.hidden=!!venter;$('track').hidden=!!desk?.fs&&(on&&!pauset||starting&&!feilet)||location.protocol==='app:'&&!desk;
  if(desk?.fs){$('th').textContent=demo?'Start using the app':venter?'Waiting for the file':on?pauset?'Tracking is paused':'Tracking is on':'Tracking is off';$('tp').textContent=demo?'Everything you see now is sample data.':venter?'Another program is using the file with your numbers. They come back when it’s free.':pauset&&on?'It starts again when you start a game.':'Your time isn’t being counted right now.';b.textContent=demo?'Get started':on?pauset?'Resume now':'Stop tracking':'Start tracking'}
  else{$('th').textContent=inst==='installed'?'The app is installed':'Sample';$('tp').textContent=inst==='installed'?'Open it to see your own numbers.':'Everything you see now is sample data.';b.textContent=inst==='installed'?'Open the app':'Install the app';b.hidden=!(inst==='available'||inst==='installed')}
}
function fresher(v){newV=v;$('up').hidden=false;$('up').textContent='Update';nyUtgave(v);if(page==='innstillinger')soft()}
// Spillene slås opp én gang per tegning, også for menyen og linjene rundt siden.
const draw=()=>medBuf(tegnAlt),soft=()=>medBuf(tegnRolig);
// Electron kan holde document.hidden usann selv om vinduet er minimert.
// Et synlig vindu uten fokus skal fremdeles oppdateres. Ignorer gamle svar.
let tegnBak=false,tegnVent=false,tegnNr=0;
addEventListener('blur',()=>{tegnBak=true});
addEventListener('focus',()=>{tegnBak=false;if(tegnVent){tegnVent=false;tegnNr++;medBuf(tegnSynlig)}});
function tegnAlt(){tegnVent=false;tegnNr++;spn=0;const inn=document.activeElement,car=inn?.matches?.('#main input.in,#bsok')&&inn.selectionStart!==null?[inn.selectionStart,inn.selectionEnd]:null;
  status();GRAF=null;const[t,s,c,h,H=t,p='']=medBuf(V[page]),a=document.activeElement,f=!$('main').contains(a)?'':a.dataset?.do?`[data-do="${a.dataset.do}"]${a.dataset.id===undefined?'':`[data-id="${CSS.escape(a.dataset.id)}"]`}`:a.id?'#'+a.id:a.dataset?.app!==undefined?`[data-app="${CSS.escape(a.dataset.app)}"]`:a.hash?`a[href="${a.hash}"]`:'';
  // Linjen under tittelen vises ikke lenger, men skjermlesere får den fortsatt.
  $('head').innerHTML=`<div><h1${String(H).length>34?` class="lang" title="${esc(H)}"`:''}>${esc(H)}</h1>${(u=>u||page==='spill'&&sideNavn?`<p class="m">${u}</p>`:typeof s==='string'&&s?`<span class="skjul">${s}</span>`:'')(underTittel(page==='spill'&&sideNavn&&s&&!s.maa?maa(s):s,p))}</div><div class="ctl">${c}</div>`;const iR=document.querySelector('.idd')?.scrollTop;$('view').innerHTML=h;sideHode();dklEtter();if(iR&&document.querySelector('.idd'))document.querySelector('.idd').scrollTop=iR;sgDatoHode();omEtter();hodeBilde();ppHode();settInn();ufRull();ylTegn();ayEtter();sangEtter();midtTom();tvTegn();menyPlass();
  tegnSti();tegnMeny();tegnFaner();tegnStatus();tegnBrikke();tegnVarsler();ksVakt();
  document.querySelectorAll('[data-tip]').forEach(e=>e.setAttribute('aria-label',e.dataset.tip.replace(/\u0001|\u0002\w*\|/g,'').replace(/\t/g,' ')));if(f)[...document.querySelectorAll('#main '+f)].find(e=>!e.closest('[inert]'))?.focus({preventScroll:true});if(car)try{document.activeElement.setSelectionRange(...car)}catch{}document.documentElement.classList.toggle('gstor',grafStor&&!!document.querySelector('.gtop'));tegnMerke();plasserKal();if(page==='okter')tilbakeLinje();if(pcLesF>=0)pcLes(pcLesF);
}
// Tegner på nytt når nye tall kommer, men aldri mens du trykker, velger noe eller blar i grafen med tastaturet.
function tegnRolig(){status();kSettStart();minneNy();varselSjekk();selgSjekk();myStart();utbSjekk();coinsSjekk();indeksSjekk();krSjekk();utflogg();
  if(own&&tegnBak){
    const nr=++tegnNr;tegnVent=true;
    desk.fs.readFile('synlig:','utf8').catch(()=>'1').then(v=>{
      if(nr!==tegnNr||v==='0')return;
      tegnVent=false;medBuf(tegnSynlig);
    });
    return;
  }
  tegnSynlig();
}
function tegnSynlig(){if(vApen)tegnVarsler();tegnStatus();tegnBrikke();if(vsA||arbF||oktDrar||dklDrar||$('pcri')||sbRolig()||oqRolig()||ideRolig()||sgDrag||drar!==''||rettV||gApen||lgApen||idApen||vmApen||fApen||fKap||fUkA||bsMeny||bsDra||uvDrar||fnRed||inRed||gsMeny||nNy||nDrar||klode?.drar()||nMaal||['savp','kjp','prq','tnsok'].includes(document.activeElement?.id)||uvApen||perApen||toppApen||datoM||$('dlg').open||document.querySelector('#main :active')||document.querySelector(CSS.supports('selector(select:open)')?'#main select:open':'#main select:focus')||document.activeElement?.matches('.col:focus-visible')||getSelection()?.toString())return;const t=!$('tip').hidden;draw();mesterNytt();if(t)atMouse()}
// Siden tegnes på nytt mens noe snurrer eller pulserer, og da begynner animasjonen forfra. Alle som går i ring, følger derfor den samme klokka, så en ny sirkel fortsetter der den gamle var.
const evigTakt=()=>{for(const a of document.getAnimations())if(a.startTime!==0&&a.playState==='running'&&a.effect?.getTiming().iterations===Infinity)a.startTime=0};
new MutationObserver(M=>{if(M.some(m=>[...m.addedNodes].some(n=>n.nodeType===1)))evigTakt()}).observe(document.documentElement,{childList:true,subtree:true});document.addEventListener('animationstart',evigTakt);
