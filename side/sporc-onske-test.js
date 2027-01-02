// Wishlist. Bare oppdiktede svar fra Steam. Kjør etter build.py.
const {start,les}=require('./testhjelp.js'),Async=Object.getPrototypeOf(async()=>{}).constructor;
new Async('require','__dirname','kilde','steam',start()+String.raw`
try{
 // En gjentatt rad er bare ett treff. Den skal heller ikke få et ufullstendig svar til å se komplett ut.
 const st={onsker:{l:[{s:'7',n:'Før',w:1}]}};
 const inn=new Function('store','DATO','setInterval','setTimeout','document',steam+'\n'+kilde+';return olnInn')(st,/.*/,()=>{},()=>{},{addEventListener(){}});
 inn([['8','Ny',''],['8','Ny','']],4);
 ok('én rad per Steam-id og behold ved ufullstendig svar',st.onsker.l.filter(x=>x.w).map(x=>x.s).join()==='7,8',st.onsker.l);
 const tid=Date.parse('2026-12-26T17:00Z'),rad=(s,n)=>({s,n,e:1,p:4900,f:9800,til:Date.parse('2027-01-01T00:00Z'),h:[['2026-12-22',9800],['2026-12-25',4900]]});
 const side=async(l,mer={},sone='Europe/Oslo')=>{
   const data={v:1,days:{},sess:[],apps:{},links:[],hide:[],imported:true,onsker:{t:tid,l},...mer};
   const p=await mk(1400,940,{__own:1,'auto:':'1','synlig:':'2',[D]:JSON.stringify(data),'steamsok:Test':JSON.stringify([{s:'31',n:'Test <&🎮'}]),'steampris:31':JSON.stringify([{s:'31',n:'Test <&🎮',p:4900,f:9800}])},{timezoneId:sone});
   p.setDefaultTimeout(5500);await p.evaluate(()=>location.hash='wishlist');await p.clock.runFor(300);
   p.kn=async s=>{await p.locator(s).first().press('Enter');await p.clock.runFor(150)};
   p.lagret=()=>p.evaluate(async()=>JSON.parse(await __lagret()).onsker.l);
   return p
 };
 {const p=await side([]);ok('tom liste',(await p.textContent('#view')).includes('No games yet'));
   await p.evaluate(()=>window.__les=[]);await p.fill('#olnsok','Test');await p.clock.runFor(450);await p.kn('[data-do=olnlegg]');
   await require('./testhjelp.js').til(p,()=>p.locator('.olnp strong').count(),{steg:500,ganger:30});
   ok('navn og pris etter søk',await p.textContent('.olnb b')==='Test <&🎮'&&await p.textContent('.olnp')==='-50%49 kr',[await p.textContent('.olns'),await p.lagret(),await p.evaluate(()=>__les.filter(x=>x.startsWith('steampris:')))]);await p.context().close()}
 for(const [sone,dato] of [['Europe/Oslo','1 January'],['America/New_York','31 December']]){
   const p=await side([rad('1','constructor'),rad('2','Skjult')],{skjulte:['Skjult']},sone);
   ok('skjult spill utelatt',await p.locator('.oln').count()===1&&await p.textContent('.olnb b')==='constructor');
   ok('pris og lokal sluttdato '+sone,await p.textContent('.olnp strong')==='49 kr'&&await p.textContent('.olnp em')==='-50%'&&await p.textContent('.olnb .m')==='Until '+dato);
   await p.kn('[data-do=olnunder]');ok('samme pris i grafen',(await p.textContent('.prlb')).includes('49 kr now')&&/Lowest 49 kr$/.test(await p.getAttribute('.prlf svg','aria-label')));
   await p.locator('.prlh').press('PageUp');await p.locator('.prlh').press('Enter');await p.clock.runFor(200);ok('lagret prisgrense',(await p.lagret())[0].u===40&&await p.textContent('.prlh')==='Tell me at 40 kr');
   await p.clock.fastForward(Date.parse('2027-01-01T00:00Z')-await p.evaluate(()=>Date.now()));await p.clock.runFor(61000);
   ok('rabatten er over, pris og boks følger med',await p.textContent('.olnp strong')==='98 kr'&&!await p.locator('.olnp em').count());
   ok('normalpris etter nyttår',(await p.textContent('.prlb')).includes('98 kr now'));await p.context().close()
 }
 {const p=await side([rad('5','A'),{s:'6',n:'B',e:1,k:1,p:null,f:null,h:[]}]);await p.kn('[data-do=olnbort][data-id="5"]');await p.kn('.oln[data-s="6"] .olnb');await p.clock.runFor(400);await p.kn('[data-do=olnute]');
   ok('Undo er synlig etter endring på annet spill',await p.locator('#undo').isVisible());await p.kn('#undo');const L=await p.lagret();ok('angre fjerning beholder ny varselinnstilling på annet spill',!L[0].x&&L[1].u===0&&await p.locator('.oln').count()===2,L);await p.context().close()}
 {const days={};for(let i=0;i<1826;i++)days[new Date(tid-i*864e5).toISOString().slice(0,10)]={a:{Kode:15},h:Array(24).fill(0),ai:[]};
   const p=await side(Array.from({length:1000},(_,i)=>rad(String(i+1),'Test <&🎮'+'x'.repeat(125)+i)),{days});
   const k='#olnmeny',v=()=>p.locator('#smeny button',{hasText:'Cheapest'});for(let i=0;i<2;i++){await p.locator(k).click();await p.clock.runFor(200);await v().click();await p.clock.runFor(200)}await p.locator(k).click();await p.clock.runFor(200);const valgt=await v().getAttribute('aria-current');await p.keyboard.press('Escape');await p.clock.runFor(200);
   ok('to trykk sorterer uten å miste rader',valgt==='true'&&await p.locator('.oln').count()===40&&await p.textContent('.olnm')==='Show all 1,000');
   await p.locator(k).focus();await p.clock.runFor(5200);ok('fokus etter ny tegning',await p.locator(k).evaluate(e=>document.activeElement===e));
   const t=await p.evaluate(()=>{const a=__ekteTid();document.querySelector('.olnm').click();void document.querySelector('#view').offsetHeight;return __ekteTid()-a});
   console.log('Fem år, vis tusen rader med oppsett, ms',Math.round(t));ok('alle tusen er med',await p.locator('.oln').count()===1000);await p.context().close()
 }
 ok('ingen sidefeil',!errs.length,errs);console.log(pass,'ok',fail,'feil');if(fail)process.exitCode=1
}finally{await b.close()}
`)(require,__dirname,les('onskeliste.js'),les('onske.js')).catch(e=>{console.error(e);process.exitCode=1});
