// Kun prøvefiler i minnet. Ingen disk, skylagring eller virkelig profil.
const hjelp=require('./testhjelp.js'),Async=Object.getPrototypeOf(async()=>{}).constructor;
new Async('require','__dirname',hjelp.start()+'\n'+new Function('return`'+hjelp.hode()+'`')()+String.raw`
try{
 const days={},sess=[];
 for(let i=0;i<1000;i++){
   const s=Date.UTC(2022,0,1+Math.floor(i*1.81),12);
   days[new Date(s).toISOString().slice(0,10)]=dg({Valheim:60});sess.push({n:'Valheim',s,e:s+36e5,m:60})
 }
 const fil=MAPPE+'/data-kopi-1.json',ekstra=MAPPE+'/data-kopi-2.json';
 const p=await apne({},{[FIL]:seed({theme:'dark',lstetter:false})[D],[fil]:seed({days,sess})[D],[ekstra]:seed({days:{'2026-12-22':dg({Valheim:120})}})[D]});
 p.setDefaultTimeout(4000);
 const tast=async s=>{await p.locator(s).first().press('Enter');await p.clock.runFor(400)};
 await p.til('innstillinger');const hent='[data-do=hentkopi]';
 await tast(hent);const velg='.kpd button:has(b:text-is("'+new Date(sess.at(-1).s).getUTCDate()+'"))';
 const ms=await p.evaluate(s=>{const t=__ekteTid();[...document.querySelectorAll('.kpd button')].find(e=>e.querySelector('b').textContent===s).click();void document.querySelector('.kpt').offsetHeight;return __ekteTid()-t},String(new Date(sess.at(-1).s).getUTCDate()));
 console.log('Kopivisning, fem år og tusen økter',Math.round(ms),'ms');
 await p.locator(velg).first().dblclick();await p.clock.runFor(200);
 const tall=await p.locator('.kpt tbody td').allTextContents();
 ok('tallene ved dobbelttrykk',tall.join('|')==='Played|12 h|1,000 h|Sessions|0|1,000',tall);
 ok('fokus følger valgt kopi',await p.locator('.kpd button[aria-pressed=true]:focus').count()===1);
 await tast('#kpg');const d=await p.data();
 ok('samme økter og timer, innstillinger bevart',d.sess.length===1000&&d.sess.reduce((t,x)=>t+x.m,0)===60000&&d.theme==='dark'&&d.lstetter===false,[d.sess.length,d.theme,d.lstetter]);
 await p.til('innstillinger');await tast('[data-do=angrekopi]');await tast('#kpg');
 const g=await p.data();ok('angre gir de gamle tallene tilbake',!g.sess.length&&g.days['2026-12-24'].a.Valheim===60&&g.lstetter===false);
 ok('ingen sidefeil',!errs.length,errs);console.log(pass,'ok',fail,'feil');if(fail)process.exitCode=1
}finally{await b.close()}
`)(require,__dirname).catch(e=>{console.error(e);process.exitCode=1});
