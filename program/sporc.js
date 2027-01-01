// Bare på prøvegrenen for #396. Bruk den installerte Chrome på Windows-runneren.
const {spawnSync}=require('node:child_process'),path=require('node:path');
if(require.main===module){
 const grupper={
  musikk:'sporc-musikk sporc-liste sporc-artist musikkframtid musikktom statmusikk',
  kalender:'sporc-plan sporc-kal sporc-onske onskeliste sporc-varsel',
  innst:'sporc-innst sporc-kopi sporc-hent dittutseende',
  tvers:'sporc-tvers',
  pc:'sporc-pc pcframtid forgrunn',
  sok:'sok sokbla soksang',
  gamle:'sporc-mile sporc-verden spilleliste artistbib'
 };
 for(const n of grupper[process.argv[2]].split(' ')){
   console.log('START',n);
   const r=spawnSync(process.execPath,['-r',__filename,path.resolve('../side/'+n+'-test.js')],{stdio:'inherit',env:{...process.env,NODE_PATH:path.resolve('node_modules')}});
   console.log('RESULTAT',n,r.status);if(r.status!==0)process.exitCode=1
 }
}else{
 const {chromium}=require('playwright'),start=chromium.launch.bind(chromium);
 chromium.launch=async(o={})=>{
  const b=await start({...o,channel:'chrome',headless:true,args:[...(o.args||[]),'--mute-audio']});
  const ny=b.newContext.bind(b);
  b.newContext=async o=>{const c=await ny(o);await c.route(/^https?:/,r=>r.abort());return c};
  return b
 }
}
