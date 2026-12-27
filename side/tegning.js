/* ---------- Tegning ---------- */
let timer;function say(t,undo){const m=$('msg');clearTimeout(timer);m.hidden=!t;m.firstElementChild.textContent=t;$('undo').hidden=!undo;if(t)timer=setTimeout(()=>{undone=null;m.hidden=true},undo||t.length>60?12e3:5e3)}
let feilet=false;function status(){
  const on=!!child,s=$('stat'),t=demo?'Sample data':own&&!loaded?'Waiting for the file':on?(cur?vis(cur.n):'Tracking'):'Tracking off';if(s.textContent!==t)s.textContent=t;
  const b=$('tb'),venter=own&&!loaded;b.hidden=!!venter;$('track').hidden=!!desk?.fs&&(on||starting&&!feilet)||location.protocol==='app:'&&!desk;
  if(desk?.fs){$('th').textContent=demo?'Start using the app':venter?'Waiting for the file':on?'Tracking is on':'Tracking is off';$('tp').textContent=demo?'Everything you see now is sample data.':venter?'Another program is using the file with your numbers. They come back when it’s free.':'Your time isn’t being counted right now.';b.textContent=demo?'Get started':on?'Stop tracking':'Start tracking'}
  else{$('th').textContent=inst==='installed'?'The app is installed':'Sample';$('tp').textContent=inst==='installed'?'Open it to see your own numbers.':'Everything you see now is sample data.';b.textContent=inst==='installed'?'Open the app':'Install the app';b.hidden=!(inst==='available'||inst==='installed')}
}
function look(){const t=store.theme||'system';if(t==='system')delete document.documentElement.dataset.theme;else document.documentElement.dataset.theme=t}
function fresher(v){newV=v;$('up').hidden=false;$('up').textContent=`Update to ${v}`;nyUtgave(v);if(page==='innstillinger')soft()}
function draw(){spn=0;const inn=document.activeElement,car=inn?.matches?.('#main input.in,#bsok')&&inn.selectionStart!==null?[inn.selectionStart,inn.selectionEnd]:null;
  status();const[t,s,c,h,H=t]=V[page](),a=document.activeElement,f=!$('main').contains(a)?'':a.dataset?.do?`[data-do="${a.dataset.do}"]${a.dataset.id===undefined?'':`[data-id="${CSS.escape(a.dataset.id)}"]`}`:a.id?'#'+a.id:a.dataset?.app!==undefined?`[data-app="${CSS.escape(a.dataset.app)}"]`:a.hash?`a[href="${a.hash}"]`:'';
  $('where').textContent=t;$('head').innerHTML=`<div><h1>${esc(H)}</h1><p class="m">${esc(s)}</p></div><div class="ctl">${c}</div>`;$('view').innerHTML=h;settInn();
  if(!$('nav').children.length){const l=([p,n,i])=>`<a href="#${p}">${ic(i)}${n}</a>`;$('nav').innerHTML='<h6>Overview</h6>'+PAGES.slice(0,-1).map(l).join('');$('nav2').innerHTML=l(PAGES.at(-1)).replace('<a ','<a aria-label="Settings" ')}
  const q=night(),Q=q?store.links.filter(l=>l.g===q).slice(0,6):[],qh=Q.length?`<h6>${esc(vis(q))}</h6>${Q.map(l=>`<button data-do="open" data-id="${l.id}">${ic(l.n==='Discord'?'message-circle':l.n==='Spotify'?'music':/^http/i.test(l.u)?'globe':/^spill:/.test(l.u)?'gamepad-2':/^app:/.test(l.u)?'rocket':'folder')}<span class="el">${esc(l.n)}</span></button>`).join('')}`:'';if($('quick').dataset.h!==qh){$('quick').dataset.h=qh;$('quick').innerHTML=qh}
  document.querySelectorAll('#side nav a').forEach(a=>a.hash==='#'+({uka:'oversikt',jakten:'samlekort',to:'spill',graf:'spill'}[page]||page)?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
  document.querySelectorAll('[data-tip]').forEach(e=>e.setAttribute('aria-label',e.dataset.tip.replace(/\u0001/g,'').replace(/\t/g,' ')));if(f)document.querySelector('#main '+f)?.focus({preventScroll:true});if(car)try{document.activeElement.setSelectionRange(...car)}catch{}document.documentElement.classList.toggle('gstor',grafStor&&!!document.querySelector('.gtop'));tegnMerke();plasserKal();if(page==='okter')tilbakeLinje();
}
// Tegner på nytt når nye tall kommer, men aldri mens du trykker, velger noe eller blar i grafen med tastaturet.
function soft(){status();minneNy();if(sbRolig()||drar!==''||rettV||gApen||uvApen||perApen||toppApen||datoM||$('dlg').open||document.querySelector('#main :active')||document.querySelector(CSS.supports('selector(select:open)')?'#main select:open':'#main select:focus')||document.activeElement?.matches('.col:focus-visible')||getSelection()?.toString())return;const t=!$('tip').hidden;draw();mesterNytt();if(t)atMouse()}

