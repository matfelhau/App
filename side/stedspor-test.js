// Tilbake og fram ved søket, og listen over de siste stedene. Kjør etter build.py: node side/stedspor-test.js
const{kjor,data}=require('./boksprove.js'),B='#tbk [data-vei="-1"]',F='#tbk [data-vei="1"]';
const av=(p,s)=>p.getAttribute(s,'aria-disabled').then(x=>x==='true'),liste=p=>p.evaluate(()=>[...document.querySelectorAll('#smeny.tbkl button')].map(b=>b.querySelector('.el').title+(b.querySelector('small')?'/'+b.querySelector('small').textContent:'')));
const hold=async(p,s)=>{const r=await p.locator(s).boundingBox();await p.mouse.move(r.x+10,r.y+10);await p.mouse.down();await p.vent(600);await p.mouse.up();await p.vent(50)};
kjor('stedspor',[
async({apne,ok})=>{
  const p=await apne();ok('ingenting å gå til ennå',await av(p,B)&&await av(p,F));await p.click(B,{force:true});await p.vent();ok('og trykket gjør ingenting',await p.e('page')==='oversikt');
  const f0=await p.locator('#sf').boundingBox();
  for(const h of['gacha','spill/Hades%20II','stats/games/Valheim','wishlist'])await p.gaa(h);
  ok('Back virker, Forward ikke',!await av(p,B)&&await av(p,F));await p.bilde('topp');
  await p.click(B);await p.vent();ok('et trykk går ett sted tilbake',await p.evaluate(()=>location.hash)==='#stats/games/Valheim'&&!await av(p,F));await p.click(F);await p.vent();ok('og fram igjen',await p.evaluate(()=>location.hash)==='#wishlist');
  await hold(p,B);ok('holder du inne, står de siste stedene der, det nærmeste først',JSON.stringify(await liste(p))===JSON.stringify(['Valheim/Stats','Hades II/Library','Gacha/Play','Overview/Home']),await liste(p));ok('uten at siden byttes når du slipper',await p.e('page')==='wishlist');await p.bilde('liste');
  const m=await p.evaluate(()=>{const m=document.getElementById('smeny').getBoundingClientRect(),b=document.querySelector('#tbk').getBoundingClientRect();return[m.top>=b.bottom,Math.abs(m.left-b.left)<2,m.right<=innerWidth-142||m.top>=52]});ok('listen står under knappen',m.every(Boolean),m);
  await p.click('#smeny button:has-text("Gacha")');await p.vent();ok('et sted i listen går rett dit',await p.e('page')==='gacha'&&!await p.locator('#smeny').count());
  await hold(p,F);ok('Forward har sin egen liste',(await liste(p))[0]==='Hades II/Library',await liste(p));await p.keyboard.press('Escape');ok('Escape lukker den, og fokus er på knappen',!await p.locator('#smeny').count()&&await p.evaluate(()=>document.activeElement.dataset.vei)==='1');
  await p.keyboard.press('ArrowDown');ok('pil ned åpner den fra tastaturet',await p.locator('#smeny.tbkl').count()===1);await p.keyboard.press('ArrowDown');await p.keyboard.press('Enter');await p.vent();ok('og Enter går dit',await p.evaluate(()=>location.hash)==='#stats/games/Valheim');
  await p.click(B,{button:'right'});ok('høyreklikk åpner den også',(await liste(p))[0]==='Hades II/Library',await liste(p));await p.keyboard.press('Escape');
  const f1=await p.locator('#sf').boundingBox();ok('søket har stått stille',JSON.stringify(f0)===JSON.stringify(f1),[f0,f1]);
  // Et spill som skjules etterpå
  await p.gaa('gacha');await p.e('(store.skjulte=["Hades II"],save(),draw(),1)');await p.vent();await hold(p,B);const L=await liste(p);ok('et skjult spill har ikke navn i listen',L.some(x=>x.startsWith('Hidden game'))&&!L.join().includes('Hades'),L);ok('og ikke bilde',await p.evaluate(()=>!!document.querySelector('#smeny .cnfi')));await p.keyboard.press('Escape');
  await p.reload();await p.til(()=>p.e('!!loaded').catch(()=>false));await p.vent();await p.e('(store.skjulte=["Hades II"],draw(),1)');await hold(p,B);const R=await liste(p);ok('etter en ny lasting har stedene fortsatt navn',R.length>2&&R.some(x=>/stats/i.test(x))&&!R.join().includes('Hades')&&!/undefined|null|\//.test(R.map(x=>x.split('/')[0]).join()),R);
  await p.context().close()},
async({apne,ok})=>{
  for(const[mork,tall]of[[false,false],[true,true]]){const p=await apne(data(tall?{topptall:['g:Genshin Impact','rekke','lengst','kort','coins']}:{}),{mork});for(const h of['gacha','spill/Valheim'])await p.gaa(h);
    for(const w of[1900,1400,1300,1279,1000,860,760,700,620,420]){await p.setViewportSize({width:w,height:800});await p.vent(200);
      const r=await p.evaluate(()=>{const q=s=>{const e=document.querySelector(s),r=e?.getBoundingClientRect();return r?.width?r:null},T=q('#tbk'),S=q('#sf'),P=document.querySelector('.tpp'),n=P&&!document.querySelector('#tpt.uplass')?Math.max(0,...[...P.children].filter(b=>!b.inert).map(b=>b.getBoundingClientRect().right)):0,t=document.querySelector('.brand').lastChild,o=document.createRange();o.selectNode(t);const e=document.querySelector('#tbk'),m=S.left;B=document.querySelector('.brand');e.style.display='none';/* Uten knappene er også plassen etter navnet som før. */if(T&&innerWidth>860&&innerWidth<1280&&document.querySelector('#tpt').hidden)B.style.width='220px';const u=q('#sf').left;e.style.display=B.style.width='';return{T:T&&[T.left,T.right],S:S.left,uten:u,n:Math.max(n,o.getBoundingClientRect().right),vk:q('#vk').left,Sr:S.right,hoyre:document.documentElement.scrollWidth<=innerWidth}});
      ok(`${w}${tall?' med tall':''}: knappene står fritt foran søket`,r.hoyre&&(w<=600?!r.T:!r.T&&w<=690||r.T[0]>=r.n&&r.T[1]<=r.S-6&&r.Sr<=r.vk),r);if(w>1619||w>860&&!tall)ok(`${w}${tall?' med tall':''}: søket står der det sto uten dem`,Math.abs(r.S-r.uten)<1,r);if([1400,1000,760].includes(w))await p.bilde(`${w}${tall?'-tall-mork':''}`)}
    await p.context().close()}}
]);
