/* ---------- Tegning ---------- */
// En beskjed fra sayFast blir stående til du har svart på den, og kommer tilbake etter andre beskjeder.
let timer,fast=null;const visFast=()=>{const F=fast;say(F.t,true,F.k);clearTimeout(timer);undone=()=>{fast=null;F.f()};$('msgok').hidden=false},sayFast=(t,k,f)=>{fast={t,k,f};visFast()};
function say(t,undo,knapp='Undo'){if(!t&&fast&&!undo)return visFast();if(t)liteFeil(t);$('msgok').hidden=true;const m=$('msg');clearTimeout(timer);m.hidden=!t;m.firstElementChild.textContent=t;$('undo').hidden=!undo;$('undo').textContent=knapp;if(t)timer=setTimeout(()=>{undone=null;m.hidden=true;if(fast)visFast()},undo||t.length>60?12e3:5e3)}
let feilet=false;function status(){
  const on=!!child,s=$('stat'),t=demo?'Sample data':own&&!loaded?'Waiting for the file':on?(pauset?'Paused':cur?vis(cur.n):'Tracking'):'Tracking off';if(s.textContent!==t)s.textContent=t;
  const b=$('tb'),venter=own&&!loaded;b.hidden=!!venter;$('track').hidden=!!desk?.fs&&(on&&!pauset||starting&&!feilet)||location.protocol==='app:'&&!desk;
  if(desk?.fs){$('th').textContent=demo?'Start using the app':venter?'Waiting for the file':on?pauset?'Tracking is paused':'Tracking is on':'Tracking is off';$('tp').textContent=demo?'Everything you see now is sample data.':venter?'Another program is using the file with your numbers. They come back when it’s free.':pauset&&on?'It starts again when you start a game.':'Your time isn’t being counted right now.';b.textContent=demo?'Get started':on?pauset?'Resume now':'Stop tracking':'Start tracking'}
  else{$('th').textContent=inst==='installed'?'The app is installed':'Sample';$('tp').textContent=inst==='installed'?'Open it to see your own numbers.':'Everything you see now is sample data.';b.textContent=inst==='installed'?'Open the app':'Install the app';b.hidden=!(inst==='available'||inst==='installed')}
}
function fresher(v){newV=v;$('up').hidden=false;$('up').textContent=`Update to ${v}`;nyUtgave(v);if(page==='innstillinger')soft()}
// Spillene slås opp én gang per tegning, også for menyen og linjene rundt siden.
const draw=()=>medBuf(tegnAlt),soft=()=>medBuf(tegnRolig);
function tegnAlt(){spn=0;const inn=document.activeElement,car=inn?.matches?.('#main input.in,#bsok')&&inn.selectionStart!==null?[inn.selectionStart,inn.selectionEnd]:null;
  status();const[t,s,c,h,H=t,p='']=medBuf(V[page]),a=document.activeElement,f=!$('main').contains(a)?'':a.dataset?.do?`[data-do="${a.dataset.do}"]${a.dataset.id===undefined?'':`[data-id="${CSS.escape(a.dataset.id)}"]`}`:a.id?'#'+a.id:a.dataset?.app!==undefined?`[data-app="${CSS.escape(a.dataset.app)}"]`:a.hash?`a[href="${a.hash}"]`:'';
  $('head').innerHTML=`<div><h1>${esc(H)}</h1><p class="m">${p||esc(enSetning(s))}</p></div><div class="ctl">${c}</div>`;$('view').innerHTML=h;sgHode();settInn();ufRull();ylTegn();
  tegnSti();tegnMeny();tegnFaner();tegnStatus();tegnSpillinje();tegnVarsler();ksVakt();
  document.querySelectorAll('[data-tip]').forEach(e=>e.setAttribute('aria-label',e.dataset.tip.replace(/\u0001|\u0002\w*\|/g,'').replace(/\t/g,' ')));if(f)[...document.querySelectorAll('#main '+f)].find(e=>!e.closest('[inert]'))?.focus({preventScroll:true});if(car)try{document.activeElement.setSelectionRange(...car)}catch{}document.documentElement.classList.toggle('gstor',grafStor&&!!document.querySelector('.gtop'));tegnMerke();plasserKal();if(page==='okter')tilbakeLinje();if(pcLesF>=0)pcLes(pcLesF);
}
// Tegner på nytt når nye tall kommer, men aldri mens du trykker, velger noe eller blar i grafen med tastaturet.
function tegnRolig(){status();kSettStart();minneNy();varselSjekk();selgSjekk();coinsSjekk();if(vApen)tegnVarsler();tegnStatus();tegnSpillinje();if(oktDrar||$('pcri')||sbRolig()||sgDrag||drar!==''||rettV||gApen||lgApen||idApen||vmApen||ufRed||fApen||fKap||fUkA||bsMeny||bsDra||fnRed||gsMeny||nNy||nDrar||klode?.drar()||nMaal||['savp','kjp','prq'].includes(document.activeElement?.id)||uvApen||perApen||toppApen||datoM||$('dlg').open||document.querySelector('#main :active')||document.querySelector(CSS.supports('selector(select:open)')?'#main select:open':'#main select:focus')||document.activeElement?.matches('.col:focus-visible')||getSelection()?.toString())return;const t=!$('tip').hidden;draw();mesterNytt();if(t)atMouse()}

