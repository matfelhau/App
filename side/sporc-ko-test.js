// Spor C: Up next i den vanlige Windows-prøven, med oppdiktede data.
const hjelp=require('./testhjelp.js'),AsyncF=Object.getPrototypeOf(async()=>{}).constructor;
const kode=hjelp.start()+'\n'+new Function('return`'+hjelp.hode()+'`')()+String.raw`
try{
const tast=async(p,s,k='Enter')=>{await p.locator(s).first().press(k);await p.clock.runFor(200)};
const dobbelt=async(p,s)=>{await p.locator(s).first().dblclick();await p.clock.runFor(200)};
const ko=async(x,sone='Europe/Oslo',tid)=>{
 const p=await mk(1400,950,seed(x),{timezoneId:sone});p.setDefaultTimeout(5000);
 if(tid)await p.clock.fastForward(Date.parse(tid)-await p.evaluate(()=>Date.now()));
 await p.evaluate(()=>location.hash='spill');await p.clock.runFor(300);await tast(p,'[data-do=sfane][data-id=ko]');
 p.kort=n=>p.locator('.ko .spk[data-ko]',{hasText:n});return p
};
// Lørdag. 10 timer forrige søndag, én time denne uken.
{const p=await ko({ko:['Valheim','Hades II'],lengde:{valheim:25},kosort:'timer'});
 const rad=p.kort('Valheim');await rad.locator('.el').first().hover();
 const t=await p.textContent('#tip'),r=await rad.textContent();
 ok('samme uke fra mandag på kort og i hint',r.includes('Valheim1 hNot installedFirst since Monday')&&t.includes('left1 h this week'),[r,t]);
 ok('hele tiden og rest i hintet',t.includes('11 h of about 25 h')&&t.includes('14 h left'),t);
 await p.selectOption('#kosort','linje');await p.clock.runFor(200);const linje=await p.textContent('.ktl');ok('samme rest og dato på tidslinjen',linje.includes('14 h, done around 4 January 2027'),linje);await p.close()}
// Et spill kan bli lagt i køen på nytt etter at det ble fullført.
{const p=await ko({ko:['Hidden','Visible'],skjulte:['Hidden'],koaar:[['Hidden','2026-12-01'],['Visible','2026-12-02'],['Other','2026-12-10','2026-12-15'],['Done','2026-12-11','2026-12-16']],fullfort:[{id:'f',n:'Other',d:'2026-01-01',m:60},{id:'g',n:'Done',d:'2026-12-16',m:90}]});
 await tast(p,'[data-do=koaar]');const v=await p.textContent('.kasek'),hint=await p.locator('.kaag [data-tip]').evaluateAll(E=>E.map(e=>e.dataset.tip).join('\n'));
 ok('skjulte spill utelates fra både kø og årsoversikt',await p.locator('.ko [data-ko]').count()===1&&v.includes('1 game now')&&!hint.includes('Hidden'),v);
 ok('uttak og fullføring telles likt i hint og oppsummering',v.includes('Finished1 gameTaken out1 game')&&hint.includes('Other\tTaken out')&&hint.includes('Done\tFinished'),hint.split('\n').filter(t=>t.includes('Other')||t.includes('Done')));
 await p.close()}
{const p=await ko({ko:[],days:{},apps:{}}),n='Alpha <& 🎲'+'a'.repeat(175);
 ok('tom kø',!await p.locator('[data-ko]').count());
 await tast(p,'[data-do=nyko]');await p.fill('#kn',n);await dobbelt(p,'#kfl [data-n]');
 ok('langt navn og tegn blir stående',await p.kort(n).count()===1);
 await tast(p,'[data-do=nyko]');await p.fill('#kn','Beta');await tast(p,'#kn');
 await tast(p,'[data-flytt]','ArrowRight');
 ok('fokus følger spillet ved flytting',await p.kort(n).locator('[data-flytt]:focus').count()===1);
 await tast(p,'[data-do=kolengde]');await p.fill('#lt','12');await tast(p,'#lt');
 await p.selectOption('#kosort','linje');await p.clock.runFor(200);await tast(p,'#undo');
 ok('Angre fjerner bare lengden og beholder sorteringen',await p.locator('.ktl [data-do=kolengde]').count()===2);
 await p.close()}
{const p=await ko({ko:['constructor'],koi:{}});
 ok('constructor har egne kødata',!await p.evaluate(()=>Object.hasOwn(Object,'f')||Object.hasOwn(Object,'t')));
 await p.close()}
for(const [sone,dag] of [['Europe/Oslo','2027-01-01'],['America/New_York','2026-12-31']]){
 const p=await ko({ko:['Valheim'],days:{'2026-12-31':dg({Valheim:60})}},sone,'2026-12-31T23:30Z');
 await tast(p,'[data-do=ferdig]');ok('lokal dato ved midnatt og nyttår i '+sone,await p.inputValue('#fd')===dag);
 await dobbelt(p,'#ff .bk');ok('kun ett ferdigkort i '+sone,await p.locator('.uvf').count()===1&&await p.textContent('.uvf b')==='1 finished');
 await p.close()}
{const p=await apne({ko:['Valheim','Hades II'],kosort:'timer'});await p.til('spill');await tast(p,'[data-do=sfane][data-id=ko]');
 await p.i('valheim',V,14);await p.clock.runFor(200);
 const r=await p.locator('.ko [data-ko]',{hasText:'Valheim'}).first().textContent({timeout:3000});ok('pågående økt regnes med i uken',r.includes('Valheim1 h 1 min'),r);
 await p.close()}
{const L=Array.from({length:1000},(_,i)=>'Queue '+i),days={},sess=[];
 for(let y=2022;y<=2026;y++)for(let m=0;m<12;m++)for(let d=1;d<=28;d++){const s=Date.UTC(y,m,d,10);if(s>Date.parse('2026-12-26T17:00Z'))continue;days[new Date(s).toISOString().slice(0,10)]=dg({Valheim:60});sess.push({n:'Valheim',s,e:s+36e5,m:60})}
 const p=await ko({ko:L,days,sess});
 const ms=await p.evaluate(()=>{const t=__ekteTid();document.querySelector('[data-do=kovis][data-id=liste]').click();document.querySelector('#view').getBoundingClientRect();return __ekteTid()-t});
 console.log('Up next, fem år, tusen spill:',Math.round(ms),'ms');
 ok('tre foran, 997 i Later',await p.locator('.ko [data-ko]').count()===3&&await p.locator('.kqs [data-ko]').count()===997);
 await p.close()}
ok('ingen feil på siden',!errs.length,errs);console.log(pass,'ok',fail,'feil');process.exitCode=fail?1:0
}finally{await b.close()}`;
new AsyncF('require','__dirname','process',kode)(require,__dirname,process).catch(e=>{console.error(e);process.exit(1)});
