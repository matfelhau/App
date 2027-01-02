// Tomme sider med merket: Games, hyller, Gacha, Events, Wishlist, ligaen og Fantasy. Kjør etter build.py: node side/tommesider2-test.js [mappe for bilder]
const fs=require('fs'),felles=fs.readFileSync(__dirname+'/nyere-test.js','utf8'),i=felles.indexOf('await Promise.all(['),AsyncF=Object.getPrototypeOf(async()=>{}).constructor;
const kode=felles.slice(0,i).replace('(async()=>{const b','const b')+`
const UT=process.argv[2],tar=async(p,n)=>{if(UT)for(const[w,c]of[[1400,'light'],[1400,'dark'],[420,'light']]){await p.emulateMedia({colorScheme:c});await p.setViewportSize({width:w,height:850});await p.clock.runFor(900);await p.screenshot({path:UT+'/'+n+'-'+w+c+'.png'})}await p.setViewportSize({width:1400,height:850})};
const tom=async(p,n,t,knapp='')=>{await p.clock.runFor(200);const r=await p.evaluate(()=>{const e=document.querySelectorAll('#view .tms');return{n:e.length,b:e[0]?.querySelector('b').textContent,l:e[0]?.querySelector('p')?.textContent||'',k:e[0]?.querySelector('.bt')?.textContent||'',bred:document.documentElement.scrollWidth<=document.documentElement.clientWidth}});ok(n,r.n===1&&r.b===t&&r.k===knapp&&r.bred,r);await tar(p,n.replace(/\\W/g,'-'));return r};
const klikk=async(p,s)=>{await p.evaluate(s=>document.querySelector(s).click(),s);await p.clock.runFor(200)},til=async p=>{await p.gå('spill');await klikk(p,'[data-do=sfane][data-id=bib]')},bib=async(p,f)=>{await til(p);await klikk(p,'[data-do=bform][data-id='+f+']')},fane=async(p,f)=>{await p.gå('challenges');await klikk(p,'[data-do=fane][data-id='+f+']')};
{const p=await apne(data({[dag(0)]:{Editor:30}},{apps:{Editor:{c:'Annet'}},utf:{r:[],av:[],v:1},hyller:[{id:'a1',n:'Tom',s:[]}]}),'oversikt');
 await til(p);await tom(p,'ingen spill','No games found yet','Add a game');ok('Add a game står ett sted',await p.locator('#view [data-do=bmangler]').count()===1);
 await p.gå('hylle/a1');await tom(p,'tom hylle','Nothing here yet');ok('tom hylle uten tall og graf',!await p.locator('#view .hstop,#view .hsg').count()&&await p.locator('#head [data-do=hyendre]').count()===1);
 await p.gå('hylle/borte');await tom(p,'borte hylle','This shelf is gone','Back to Library');
 await p.gå('events');await tom(p,'events','No gacha games yet');
 await p.gå('gacha');await tom(p,'gacha','No gacha games yet','Choose games');
 await p.gå('wishlist');await tom(p,'onskeliste','No games yet',await p.locator('#view [data-do=olnsteam]').count()?'Get your Steam wishlist':'');
 await fane(p,'league');await tom(p,'liga','The league needs three games','See your games');await klikk(p,'[data-do=lgapp][data-id=a]');await tom(p,'liga for programmer','The league needs three programs','Open PC time');await klikk(p,'[data-do=lgapp][data-id=s]');
 await fane(p,'fantasy');await tom(p,'fantasy','You need five games','See your games');
 await p.context().close()}
{const p=await apne(data({[dag(400)]:{Alfa:60},[dag(0)]:{Alfa:3}},{apps:sp('Alfa')}),'spill');await til(p);await til(p);
 await p.fill('#bsok','xyzq');await tom(p,'ingen treff','No games match “xyzq”');ok('vis alle står bare i toppen',await p.locator('#view [data-do=bfnull]').count()===1);await p.fill('#bsok','');
 await bib(p,'vegg');await klikk(p,'[data-do=osvegg][data-id=gb]');await tom(p,'vegg uten plass','No sizes yet');
 await bib(p,'aar');await klikk(p,'[data-do=bahva][data-id=gb]');await tom(p,'aaret uten plass','No sizes yet');
 await fane(p,'league');ok('med ett spill står raden og en liten linje',!await p.locator('#view .tms').count()&&/Play two more games to start the league/.test(await p.t('#view')));await p.context().close()}
{const p=await apne(data({[dag(400)]:{Alfa:60}},{apps:sp('Alfa')}),'spill');await bib(p,'aar');await klikk(p,'[data-do=bahva][data-id=tid]');await tom(p,'aaret uten tid','No time in the last 12 months');await p.context().close()}
ok('ingen feil på siden',!errs.length,errs);await b.close();console.log(pass,'ok',feil,'feil');process.exit(feil?1:0)`;
new AsyncF('require','__dirname','process',kode)(require,__dirname,process);
