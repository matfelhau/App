// #253. Gjenåpne en rullet meny med tastaturet. Bare eksempeldata fra siden.
const a=require('node:assert/strict'),{chromium}=require(process.env.PLAYWRIGHT||'playwright'),{rolig,til,ro}=require('./testhjelp.js');
(async()=>{
  const b=await chromium.launch();
  try{
    const p=await b.newPage({viewport:{width:420,height:620},reducedMotion:'reduce',timezoneId:'Europe/Oslo'});
    rolig(p);await p.clock.install({time:new Date('2026-12-26T12:00:00+01:00')});
    await p.goto(require('node:url').pathToFileURL(__dirname+'/index.html').href+'#oversikt');
    a.ok(await til(p,()=>p.isVisible('#mobk')));
    const tast=async k=>{await p.keyboard.press(k);await ro(p)},stats=()=>p.evaluate(()=>document.activeElement.dataset.nk==='stats');
    await p.focus('#mobk');await tast('Enter');
    for(let i=0;i<45&&!await stats();i++)await tast('Tab');
    a.ok(await stats());await tast('Enter');await tast('Tab');
    a.ok(await p.evaluate(()=>document.querySelector('#srull').scrollTop>0));
    await tast('Escape');a.equal(await p.evaluate(()=>document.activeElement.id),'mobk');
    await tast('Enter');
    const pos=await p.evaluate(()=>{
      const e=document.activeElement,r=e.getBoundingClientRect(),m=document.querySelector('#srull').getBoundingClientRect();
      return {lenke:e.matches('#nav a'),y:r.top,bunn:r.bottom,topp:m.top,slutt:m.bottom}
    });
    a.ok(pos.lenke&&pos.y>=pos.topp&&pos.bunn<=pos.slutt,JSON.stringify(pos));
    console.log('OK: fokus er synlig når menyen åpnes igjen');
  }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
