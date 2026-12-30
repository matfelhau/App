// Begge nettleserne bruker bare den nye, midlertidige profilen fra prøven.
module.exports=async function profil(chromium,mappe){
  const valg={viewport:{width:1300,height:900}};
  try{return await chromium.launchPersistentContext(mappe,valg)}
  catch(e){
    const fil=/Executable doesn't exist at ([^\r\n]+)/.exec(e.message)?.[1];
    if(!fil||require('fs').statSync(fil,{throwIfNoEntry:false}))throw e;
  }
  try{return await chromium.launchPersistentContext(mappe,{...valg,channel:'chrome'})}
  catch(e){
    if(!e.message.includes("Chromium distribution 'chrome' is not found"))throw e;
    console.log('HOPPET OVER: Verken Playwright Chromium eller Google Chrome er installert.');
    process.exitCode=77;
    return null
  }
};
