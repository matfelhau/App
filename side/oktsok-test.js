// #251. Bytt underside fra søkeresultatet i Sessions, og prøv tilbake og frem.
const {les}=require('./testhjelp.js'),start=les('undermeny-test.js').split('await Promise.all([')[0];
async function sjekk(){
  for(const w of [420,900,1400]){
    const p=await apne(w);p.setDefaultTimeout(5000);
    const velg=async(q,t)=>{await p.fill('#q',q);await p.locator('#hits button',{hasText:t}).first().click()};
    const vis=async(t,sel)=>{
      await p.waitForFunction(v=>history.state?.sf===v,t==='Habits'?'okt-vaner':'okt-mnd');
      if(await p.locator('#view .svl').count())throw Error(w+' '+t+' viser fortsatt søkeresultatet');
      await p.locator('#view '+sel).first().waitFor()
    };
    await velg('longest','See all sessions');await p.locator('#view .svl').waitFor();
    await velg('habits','Habits');await vis('Habits','.vad');
    await velg('mont','MonthSessions');await vis('Month','.okti');
    await p.goBack();await vis('Habits','.vad');
    await p.goForward();await vis('Month','.okti');
    await p.context().close();console.log('ok',w,'Sessions etter søk, tilbake og frem')
  }
  if(errs.length)throw Error(errs.join(', '))
}
new Function('require','__dirname',start.replace('(async()=>{const b','return (async()=>{const b')+'try{await ('+sjekk.toString()+')()}finally{await b.close()}})()')(require,__dirname).catch(e=>{console.error(e);process.exitCode=1});
