// Hele MAYA med bare tastatur og med skjermleser (sak #309). Går gjennom alle sidene, fanene, boksene og menyene av seg selv, så en ny side eller en ny knapp er med uten at denne filen endres.
// Finner: knapper uten navn, det som bare kan trykkes eller leses med musa, fokus som blir borte når siden tegnes på nytt eller noe lukkes, og fokus bak noe som ligger over.
// Kjør etter build.py: node side/tastatur-test.js [bare sider som begynner med dette]
require('./testhjelp.js').raskKlokke('tastatur-test.js');
const kilde=require('fs').readFileSync(__dirname+'/veiene-test.js','utf8'),slutt=kilde.indexOf('\n',kilde.indexOf('const lukk='))+1,AsyncF=Object.getPrototypeOf(async()=>{}).constructor;
const kode=kilde.slice(0,slutt)+String.raw`
const bare=process.argv[2]||'',FOK='a[href],button,input,select,textarea,summary,[tabindex],video[controls]',SKALL='dialog,#smeny,#vp,#aich,#npp,#nyo,#skp,.bpn,#mpop,#side,#top,#main,#bfil';
const{framme}=require('./testhjelp.js');b=await chromium.launch();
const start=async(w,demo)=>{const p=await apne(data({}),{w,F:demo?{__own:false}:{}});await p.evaluate(([F,S])=>{window.TA={F,S,
  vis:e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0&&getComputedStyle(e).visibility!=='hidden'&&!e.closest('[hidden],[inert],select button')},
  kort:e=>e.outerHTML.slice(0,e.outerHTML.indexOf('>')+1).replace(/ (style|src|d)="[^"]*"/g,'').slice(0,170),
  merke:e=>e.outerHTML.slice(0,e.outerHTML.indexOf('>')+1).replace(/ (style|data-tip|title|aria-label|src|d|class|tabindex)="[^"]*"/g,''),
  navn:e=>{const T=n=>[...n.childNodes].map(c=>c.nodeType===3?c.data:c.nodeType!==1||c.getAttribute('aria-hidden')==='true'?'':c.getAttribute('aria-label')||c.getAttribute('alt')||T(c)).join(' '),i=e.getAttribute('aria-labelledby');
    return(e.getAttribute('aria-label')||i&&i.split(' ').map(i=>document.getElementById(i)?.textContent||'').join(' ')||e.labels?.length&&[...e.labels].map(x=>x.textContent).join(' ')||(e.matches('input,select,textarea')?e.title||e.placeholder:T(e)||e.title)||'').trim()},
  knapper:()=>[...document.querySelectorAll('#main button,#main [role=button],#main [role=checkbox],#top button,#side button')].filter(e=>!e.disabled&&e.tabIndex>=0&&TA.vis(e)),
  id:e=>(e.dataset?.do||e.id||e.className)+(e.closest('#main')?'':'@'),
  // Hvor fokus er nå, og om noe ligger over det.
  naa:()=>{const a=document.activeElement,D=[...document.querySelectorAll('dialog[open]')].at(-1),m=document.getElementById('smeny'),r=a.getBoundingClientRect(),o=document.elementFromPoint(Math.max(1,Math.min(innerWidth-2,r.x+r.width/2)),r.y+r.height/2),i=a.closest(S);
    return{body:a===document.body,k:TA.id(a),hva:TA.kort(a),i:i?i.id||i.classList[0]:'',dlg:!!D,meny:!!m,inni:!!(D||m)&&(!!D?.contains(a)||!!m?.contains(a)),bak:a!==document.body&&(!a.getClientRects().length||!o||!a.contains(o)&&!o.contains(a))?o?.closest('[id]')?.id||'utenfor':''}}}},[FOK,SKALL]);
  p.sider=(await p.e("PAGES.map(x=>x[0]).concat(Object.entries(UNDER).flatMap(([h,U])=>{try{return U.L().map(x=>h+'~'+x[0])}catch{return[]}}))")).concat('spill/Valheim','snart','next','uka','versjoner','lest','clips/screenshots','innstillinger').filter((h,i,L)=>L.indexOf(h)===i&&h.startsWith(bare));
  p.til=async h=>{const[s,un]=h.split('~');await p.evaluate(s=>{for(const d of document.querySelectorAll('dialog[open]'))d.close();document.getElementById('smeny')?.remove();location.hash=s},s);await p.vent(400);if(un){const g=await p.e('UNDER['+JSON.stringify(s)+'].gjor');await p.evaluate(([g,u])=>[...document.querySelectorAll('[data-do="'+g+'"]')].find(e=>e.dataset.id===u)?.click(),[g,un]);await p.vent(300)}};return p};
const samle=()=>{const M=new Map;return{legg:(t,h,x)=>{const k=t+': '+x;(M.get(k)||M.set(k,new Set).get(k)).add(h)},M,ut:(navn,q)=>{const L=[...M].filter(([k])=>k.startsWith(q));ok(navn,!L.length,L.slice(0,6).map(([k,H])=>k+' @ '+[...H].slice(0,3))+(L.length>6?' og '+(L.length-6)+' til':''))}}};

/* ---------- 1: navn, og det som bare finnes for musa ---------- */
const NAVN=()=>{const ut=[],{F,vis,kort,navn}=TA,uten=F.replace('[tabindex]','[tabindex]:not([aria-hidden=true])');
  for(const e of document.querySelectorAll('body *')){if(e.closest('svg')&&e.tagName!=='svg'||!vis(e))continue;const f=e.matches(F)&&!e.disabled,skjult=!!e.closest('[aria-hidden=true]');
    if(!skjult&&e.matches('button,a[href],input,select,textarea,summary,[role=button],[role=slider],[role=menuitem],[role=option],[role=tab],[role=img],[role=checkbox],[role=switch],[tabindex="0"]')){const n=navn(e);if(!n)ut.push(['navn','uten navn '+kort(e)]);else if(/^[^\p{L}\p{N}]+$/u.test(n))ut.push(['navn','navnet er bare tegn '+kort(e)])}
    if(e.tagName==='IMG'&&!e.hasAttribute('alt'))ut.push(['navn','bilde uten alt '+kort(e)]);
    if((e.dataset.do&&!e.disabled||getComputedStyle(e).cursor==='pointer'&&getComputedStyle(e.parentElement).cursor!=='pointer')&&!e.closest(F+',label')&&!e.querySelector(F))ut.push(['mus','kan bare trykkes med musa '+kort(e)]);
    // Rutene i et bilde med navn sier det samme samlet. Dagene uten tall i et helt år har ikke noe å lese.
    if(e.dataset.tip&&!skjult&&!e.closest(F+',[role=img]')&&!e.querySelector(F)&&!e.closest('.oar,.tkart'))ut.push(['mus','tallet vises bare med musa '+kort(e)]);
    if(+e.getAttribute('tabindex')>0)ut.push(['rekke','tabindex over 0 '+kort(e)]);
    if(e.getAttribute('aria-hidden')==='true'&&[e,...e.querySelectorAll(F)].some(x=>x.matches(F)&&x.tabIndex>=0&&!x.disabled&&vis(x)))ut.push(['rekke','skjult for skjermleseren, men med i Tab '+kort(e)])}
  const I=new Set;for(const e of document.querySelectorAll('[id]')){if(I.has(e.id))ut.push(['rekke','samme id to ganger '+e.id]);I.add(e.id)}
  for(const e of document.querySelectorAll('[aria-controls],[aria-labelledby],[aria-describedby]'))for(const a of['aria-controls','aria-labelledby','aria-describedby'])for(const i of(e.getAttribute(a)||'').split(' ').filter(Boolean))if(!document.getElementById(i))ut.push(['rekke',a+' peker på '+i+', som ikke finnes']);
  return ut};
/* ---------- 2: siden tegnes på nytt mens du står på hvert eneste element ---------- */
const TEGN=async()=>{const ut=[],{F,vis,kort,merke}=TA,A=()=>[...document.querySelectorAll('#main '+F.split(',').join(',#main '))].filter(e=>e.tabIndex>=0&&!e.disabled&&vis(e)),G=(e,q)=>{const c=getComputedStyle(e,q);return[c.outlineStyle==='none'?'':c.outlineStyle+c.outlineColor,c.boxShadow,c.borderColor,c.backgroundColor,c.opacity,c.content,c.filter,c.color,c.textDecorationLine,c.translate].join()},
    ring=e=>document.getElementById('tip').hidden+G(e)+G(e,'::before')+G(e,'::after')+G(e.parentElement)+(e.closest('label')?G(e.closest('label')):'')+[...e.querySelectorAll('*')].slice(0,8).map(x=>G(x)).join();
  const n=A().length;for(let i=0;i<n;i++){const e=A()[i];if(!e)break;document.activeElement?.blur();const f=ring(e);e.focus();if(document.activeElement!==e){ut.push(['tegnet','tar ikke imot fokus '+kort(e)]);continue}
    if(ring(e)===f&&!e.matches('input[type=range]'))ut.push(['synlig','ingenting viser at du står på '+kort(e)]);const m=merke(e);INNE('draw()');await new Promise(r=>queueMicrotask(r));const a=document.activeElement;if(a===document.body)ut.push(['tegnet','fokus er borte etter '+kort(e)]);else if(merke(a)!==m)ut.push(['tegnet','fokus hopper fra '+kort(e)+' til '+kort(a)])}
  return ut};
await Promise.all([[1300,true],[420,true],[1300,false],[420,false]].map(async([w,demo])=>{const p=await start(w,demo),S=samle(),hvor=(demo?'eksempeldata':'egne tall')+' ved '+w;
  for(const h of p.sider){framme(h);await p.til(h);for(const[t,x]of await p.evaluate(NAVN))S.legg(t,h,x);if(demo===(w===1300)){await p.keyboard.press('Tab');await p.keyboard.press('Escape');await p.vent(100);for(const[t,x]of await p.evaluate(TEGN))S.legg(t,h,x)}}
  S.ut('alt har et navn, '+hvor,'navn');S.ut('alt du kan med musa, kan du med tastaturet, '+hvor,'mus');S.ut('rekkefølgen og pekerne stemmer, '+hvor,'rekke');if(demo===(w===1300)){S.ut('fokus blir stående når siden tegnes på nytt, '+hvor,'tegnet');S.ut('du ser hvor du er, '+hvor,'synlig')}ok('ingen feil, '+hvor,!p.feil.length,p.feil);await p.context().close()}));

// En meny kan være åpen mens Overview redigeres. Escape lukker bare menyen.
{const p=await start(1300,true);await p.til('oversikt');await p.evaluate(()=>INNE('DO.oppred()'));await p.vent(400);await p.evaluate(()=>TA.knapper().find(e=>TA.id(e)==='merkalle').focus());await p.keyboard.press('Enter');await p.vent(700);const m=(await p.evaluate(()=>TA.naa())).meny;await p.keyboard.press('Escape');await p.vent(400);const e=await p.evaluate(()=>[TA.naa().k,INNE('oppRed')]);ok('Escape i en meny avslutter ikke redigeringen',m&&e[0]==='merkalle'&&e[1]===true,e);await p.context().close()}
/* ---------- 3: Enter på hver slags knapp, så Escape ---------- */
{const S=samle(),gjort=new Set;let n=0,ko;
await Promise.all([0,1,2,3].map(async()=>{let p=await start(1300,true);ko??=p.sider.slice();
  for(let h;(h=ko.shift());){framme(h);await p.til(h);const L=(await p.evaluate(()=>[...new Set(TA.knapper().map(TA.id))])).filter(k=>!gjort.has(k)&&!/^(minst|maks|lukkvindu)/.test(k));for(const k of L)gjort.add(k);
    for(const k of L){framme(h+', '+k);const finn=()=>p.evaluate(k=>{const e=TA.knapper().find(e=>TA.id(e)===k);e?.focus();return!!e},k);await p.til(h);if(!await finn()){await p.context().close();p=await start(1300,true);await p.til(h);if(!await finn())continue}
      await p.keyboard.press('Enter');await p.vent(700);n++;const s=await p.evaluate(()=>TA.naa());if((s.dlg||s.meny)&&!s.inni)S.legg('trykk',h,k+' åpner noe uten å gi det fokus');else if(s.body)S.legg('trykk',h,'fokus er borte etter Enter på '+k);
      if(s.dlg||s.meny){if(s.dlg){for(let i=0;i<3;i++)await p.keyboard.press('Tab');const t=await p.evaluate(()=>TA.naa());if(t.dlg&&!t.inni&&!t.body)S.legg('trykk',h,'Tab går ut av boksen fra '+k)}
        for(let i=0;i<3&&(q=>q.dlg||q.meny)(await p.evaluate(()=>TA.naa()));i++){await p.keyboard.press('Escape');await p.vent(400)}const e=await p.evaluate(()=>TA.naa());if(e.dlg||e.meny)S.legg('esc',h,k+' lukkes ikke');else if(e.k!==k)S.legg('esc',h,'fra '+k+' til '+(e.body?'ingenting':e.hva))}
      if(p.feil.length)S.legg('trykk',h,k+' ga feilen '+p.feil.splice(0))}}
  await p.context().close()}));
S.ut('Enter virker, og fokus blir aldri borte ('+n+' knapper)','trykk');S.ut('Escape lukker, og du er tilbake på knappen','esc');ok('mange nok knapper er prøvd',bare||n>150,n)}

/* ---------- 4: det som ligger over siden, dekker aldri det du står på ---------- */
if(!bare)await Promise.all([420,1300].map(async w=>{const p=await start(w,true),S=samle(),runde=async(navn,q,n)=>{await p.focus(q);await p.keyboard.press('Enter');await p.vent(400);for(let i=0;i<n;i++){await p.keyboard.press('Tab');await p.vent(60);const s=await p.evaluate(()=>TA.naa());if(['main'].includes(s.i)&&/^(side|nav|minespill|track|vp|vk|bfil|slin)$/.test(s.bak))S.legg('bak',navn,s.k+' bak '+s.bak)}};
  if(w===420){await p.til('spill');await runde('menyen','#mobk',60)}await p.til('oversikt');await runde('varslene','#bj',12);await p.keyboard.press('Escape');await p.til('spill~bib');await runde('filteret','[data-do=bfapne]',30);S.ut('ingenting blir stående over fokus ved '+w,'bak');
  // Panelet ved siden av lista: på smale skjermer er lista borte, så fokus går inn i panelet, og tilbake til spillet når det lukkes.
  await p.til('spill~bib');await p.focus('#main [data-do=bpan]');const f=await p.evaluate(()=>TA.merke(document.activeElement).replace(/ aria-pressed="[^"]*"/,''));await p.keyboard.press('Enter');await p.vent(900);const s=await p.evaluate(()=>TA.naa());ok('panelet i Library ved '+w,w===420?s.i==='bpn':s.k==='bpan',s);await p.keyboard.press('Escape');await p.vent(900);ok('tilbake på spillet ved '+w,await p.evaluate(()=>TA.merke(document.activeElement).replace(/ aria-pressed="[^"]*"/,''))===f);
  // Tab ut av forslagene i søket går til den neste knappen, selv om forslagene lukkes underveis.
  await p.til('hjem');{const K=await p.evaluate(()=>[...document.querySelectorAll('#top button,#top a[href],#top input')].filter(e=>e.tabIndex>=0&&e.getClientRects().length&&!e.closest('#hits,[role=listbox],.hits')).map(e=>e.id||e.dataset.do||e.getAttribute('aria-label')||e.textContent.trim())),nr=K.indexOf('q');await p.focus('#q');await p.vent(500);let h='q',n=0;/* Knappene i forhåndsvisningen hører til søket, og nås også med Tab. */const naa=()=>p.evaluate(()=>{const e=document.activeElement;return e.closest('#sokt')?'hit-sokt':e.id||e.dataset.do||e.getAttribute('aria-label')||e.textContent.trim()});while((h==='q'||/^hit|^inng/.test(h))&&n++<40){await p.keyboard.press('Tab');await p.vent(120);h=await naa()}ok('Tab ut av søket hopper ikke over noe ved '+w,nr>=0&&n>1&&h===K.slice(nr+1).find(k=>!/^hit|^inng/.test(k)),[h,K,n])}
  // Et annet innhold på samme adresse: overskriften, ikke det som tilfeldigvis har samme nummer.
  await p.til('ai~aitid');await p.evaluate(()=>{const b=document.querySelector('#main #view button');b?.focus()});await p.keyboard.press('Shift');await p.til('ai~aipro');ok('nytt innhold på samme side gir fokus til overskriften ved '+w,await p.evaluate(()=>document.activeElement.matches('#head h1')),await p.evaluate(()=>document.activeElement.outerHTML.slice(0,150)));
  // Filteret står mens du søker, og åpnes også av en skjermleser, som trykker uten en tast.
  await p.til('spill~bib');await p.focus('#bsok');await p.keyboard.press('Shift+Tab');await p.keyboard.press('Tab');await p.evaluate(()=>document.querySelector('[data-do=bfapne]').click());await p.vent(300);ok('filteret åpnes uten en tast ved '+w,await p.locator('#bfil').count()===1&&!p.feil.length,p.feil);await p.focus('#bsok');await p.keyboard.type('va',{delay:20});await p.vent(400);ok('og blir stående mens du søker ved '+w,await p.locator('#bfil').count()===1&&await p.inputValue('#bsok')==='va');await p.keyboard.press('Escape');await p.vent(300);
  // Pilene går gjennom tallene som ellers bare vises med musa.
  if(w===1300){await p.til('okter~vaner');await p.focus('.vad [data-hp]');const t=()=>p.evaluate(()=>document.activeElement.getAttribute('aria-label')),a=await t();await p.keyboard.press('ArrowRight');const c=await t();ok('pil til høyre går til neste time',a!==c&&/:00 to/.test(c),[a,c]);ok('hintet vises',await p.isVisible('#tip'));await p.e('draw()');await p.vent();ok('og du står på samme time etter en ny tegning',await t()===c,await t());ok('ett Tab-stopp i raden',await p.evaluate(()=>document.querySelectorAll('.vad [data-hp][tabindex="0"]').length)===1);
    // Med musa skal ingenting få fokus av seg selv.
    await p.mouse.click(700,5);await p.evaluate(()=>document.activeElement.blur());await p.e('draw()');await p.vent();ok('med musa flyttes ikke fokus',await p.evaluate(()=>document.activeElement===document.body))}
  await p.context().close()}));
/* ---------- 5: det som leses opp av seg selv ---------- */
if(!bare){const p=await start(1300,true),L=[];await p.evaluate(()=>{window.LEST=[];const Q='[role=status],[role=alert],[aria-live]:not([aria-live=off])',S=new WeakMap,t=e=>e.innerText.replace(/\s+/g,' ').trim();new MutationObserver(M=>{for(const m of M){for(const n of m.addedNodes)if(n.nodeType===1)for(const e of[n,...n.querySelectorAll('[role=alert]')])if(e.matches('[role=alert]')&&e.getClientRects().length&&t(e))LEST.push(t(e));const e=(m.target.nodeType===1?m.target:m.target.parentElement)?.closest?.(Q);if(e?.getClientRects().length&&S.get(e)!==t(e)){S.set(e,t(e));LEST.push(t(e))}}}).observe(document.body,{childList:true,subtree:true,characterData:true})});
  for(const h of p.sider.filter(h=>!h.includes('~'))){framme(h);await p.til(h);await p.evaluate(()=>{LEST.length=0});for(let i=0;i<13;i++)await p.vent(5000);const x=await p.evaluate(()=>LEST);if(x.length>1)L.push(h+': '+x.slice(0,3))}ok('ingenting leses opp om igjen mens siden står',!L.length,L);await p.context().close()}
await b.close();fs.rmSync(HTML,{force:true});console.log(pass+' ok, '+feil+' feil');process.exit(feil?1:0)`;
new AsyncF('require','process','__dirname',kode)(require,process,__dirname).catch(e=>{console.log('FAIL prøven stoppet',e.stack);process.exit(1)});
