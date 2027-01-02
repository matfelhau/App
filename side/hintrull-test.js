// Hintet når du flytter deg med tastaturet til noe som må rulles inn i bildet: det står ved ruten. Ruller du selv, går det bort. Kjør etter build.py: node side/hintrull-test.js
const kilde=require('fs').readFileSync(__dirname+'/veiene-test.js','utf8'),slutt=kilde.indexOf('\n',kilde.indexOf('const lukk='))+1,AsyncF=Object.getPrototypeOf(async()=>{}).constructor;
const kode=kilde.slice(0,slutt)+String.raw`
b=await chromium.launch();const p=await apne(data({}),{w:1300,hash:'okter'}),R='.vad [data-hp]',syn=()=>p.evaluate(()=>{const t=document.getElementById('tip');return!t.hidden&&t.textContent===window.__hint});await p.vent(600);{const g=await p.e("UNDER.okter.gjor");await p.evaluate(g=>document.querySelector('[data-do="'+g+'"][data-id="vaner"]')?.click(),g);await p.vent(500)}
await p.evaluate(()=>document.addEventListener('focusin',()=>window.__hint=document.getElementById('tip').textContent));
const sjekk=async navn=>{const r=await p.evaluate(()=>{const e=document.activeElement.getBoundingClientRect(),t=document.getElementById('tip'),b=t.getBoundingClientRect();return{rad:!!document.activeElement.dataset.hp,syn:!t.hidden,inne:e.top>=0&&e.bottom<=innerHeight,ved:Math.round(Math.min(Math.abs(b.bottom-e.top),Math.abs(b.top-e.bottom))),over:b.left<=e.right&&b.right>=e.left}});ok(navn,r.rad&&r.syn&&r.inne&&r.ved<40&&r.over,r)};
const utenfor=()=>p.evaluate(R=>{for(const e of document.querySelectorAll('*'))if(e.scrollTop)e.scrollTop=0;return document.querySelector(R).getBoundingClientRect().top>innerHeight},R);
await p.setViewportSize({width:1300,height:420});await p.evaluate(()=>document.querySelector('#view').style.paddingTop='500px');await p.vent(300);
// Piltasten når raden er rullet ut av bildet.
await p.evaluate(R=>document.querySelector(R+'[tabindex="0"]').focus({preventScroll:true}),R);ok('raden ligger utenfor bildet',await utenfor());await p.vent(200);await p.keyboard.press('ArrowRight');await p.vent(300);await sjekk('pil: raden rulles inn, og hintet står ved ruten');
await p.keyboard.press('ArrowRight');await p.vent(200);await sjekk('neste pil');
// Ruller du selv, går det bort.
await p.mouse.move(640,200);await p.keyboard.press('ArrowRight');await p.vent(300);ok('hintet er der før du ruller',await syn());await p.mouse.wheel(0,-60);for(let i=0;i<15&&(!i||await syn());i++)await p.vent(200);ok('ruller du selv, går hintet bort',!await syn());
// Også rett etter piltasten. Musa kan havne over noe annet som har et hint, så det som sjekkes, er hintet til ruten du står på.
await p.evaluate(()=>{for(const e of document.querySelectorAll('*'))if(e.scrollTop)e.scrollTop=0});await p.vent(300);
// Hjulet kommer mens hintet fortsatt følger ruten, altså i samme øyeblikk som siden har rullet den inn. Fra prøven kan det komme før det, mens siden står øverst og ikke kan rulle opp. Da skal hintet stå.
await p.e('(()=>{const f=()=>{const e=document.activeElement;let r=e.parentElement;while(r&&!r.scrollTop)r=r.parentElement;if(!r||!e.dataset.hp)return;document.removeEventListener("scroll",f,true);window.__fulgte=!!tipRull&&!$("tip").hidden;e.dispatchEvent(new WheelEvent("wheel",{bubbles:true,deltaY:-60}));const y=r.scrollTop;r.scrollTop-=60;window.__rullet=y-r.scrollTop};document.addEventListener("scroll",f,true)})()');
await p.keyboard.press('ArrowLeft');await p.vent(500);ok('hintet fulgte ruten da hjulet kom, og siden rullet',await p.evaluate(()=>__fulgte&&__rullet>0),await p.evaluate(()=>[window.__fulgte,window.__rullet]));
// Den andre rullingen melder fra i neste bilde, og det kan ta tid på en treg maskin. Hintet skal bli borte, og ikke komme igjen av seg selv.
for(let i=0;i<15&&await syn();i++)await p.vent(200);const borte=!await syn();await p.vent(400);ok('også rett etter piltasten',borte&&!await syn(),await p.evaluate(()=>[document.activeElement.dataset.hp,document.getElementById('tip').textContent,__hint]));
// Tab inn på raden.
await p.evaluate(R=>{const a=document.querySelector(R+'[tabindex="0"]'),L=[...document.querySelectorAll('a[href],button,input,select,[tabindex="0"]')].filter(e=>e.tabIndex===0&&e.getClientRects().length&&!e.disabled&&a.compareDocumentPosition(e)&2);L.at(-1).focus({preventScroll:true})},R);await utenfor();await p.vent(200);await p.keyboard.press('Tab');await p.vent(300);await sjekk('Tab: raden rulles inn, og hintet står ved ruten');
ok('ingen feil',!p.feil.length,p.feil);await b.close();console.log(pass+' ok '+feil+' feil');process.exit(feil?1:0);`;
new AsyncF('require','process','__dirname','console',kode)(require,process,__dirname,console).catch(e=>{console.error(e);process.exit(1)});
