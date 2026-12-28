// node side/bossglem-test.js [bildemappe]. Spillet, øktene og dagene er oppdiktet.
const {chromium}=require(process.env.PLAYWRIGHT||'playwright'),fs=require('node:fs'),a=require('node:assert/strict');
function prøve(nyUke){
  cur=null;demo=false;store=fresh();velgFane('boss');
  const u=mandag(Date.now()),k=nyUke?pluss(u,-7):u;
  function spill(n,d,m){
    const s=from(d).setHours(8,0,0,0);
    store.apps[n]={c:'Spill'};store.days[d]={a:{[n]:m},h:Array(24).fill(0),ai:[]};store.sess.push({n,s,e:s+m*60000,m});
  }
  spill('Game one',k,540);bossSjekk(from(k).setHours(20,0,0,0));
  if(nyUke){spill('Game two',u,65);bossSjekk(Date.now())}
  const før=structuredClone(store),kort=før.boss.hist[0];
  slettMaalt(store,['Game one']);const etter=structuredClone(store);
  renskBoss(store);draw();
  const b=store.boss,x=b.hist[0];
  const borte=!JSON.stringify(b).includes('Game one')&&x?.slag===null&&x.u===kort.u&&x.id===kort.id&&x.sjelden===kort.sjelden;
  window.angreBoss=()=>{
    store=medNytt(før,etter,store);draw();
    return JSON.stringify(store.boss)===JSON.stringify(før.boss);
  };
  return [borte,kort.slag[0],document.querySelectorAll('.ukbosskort').length];
}
(async()=>{
  const b=await chromium.launch(),feil=[];
  try{
    for(const tema of ['light','dark']){
      const p=await b.newPage({colorScheme:tema,timezoneId:'Europe/Oslo',viewport:{width:1400,height:1250}});
      p.on('pageerror',e=>feil.push(e.message));
      const html=fs.readFileSync(__dirname+'/index.html','utf8').replace('</script></body>',()=>';window.prøve='+prøve+';</script></body>');
      await p.route(/index\.html/,r=>r.fulfill({contentType:'text/html; charset=utf-8',body:html}));
      await p.clock.setFixedTime(new Date('2026-12-28T21:00:00+01:00'));
      await p.goto('file://'+__dirname+'/index.html#challenges');
      for(const ny of [true,false]){
        a.deepEqual(await p.evaluate(n=>window.prøve(n),ny),[true,'Game one',ny?1:2]);
        a.doesNotMatch(await p.innerText('#view'),/Game one|Final hit|Invalid|undefined/);
        if(!ny)for(const w of [1400,1000,900,640,420]){
          await p.setViewportSize({width:w,height:w===420?1530:1250});
          a.ok(await p.evaluate(()=>document.getElementById('main').scrollWidth<=document.getElementById('main').clientWidth+1));
          if(process.argv[2]&&[1400,420].includes(w))await p.screenshot({path:process.argv[2]+'/'+tema+w+'.jpg',quality:90});
        }
        a.ok(await p.evaluate(()=>window.angreBoss()));
      }
      await p.close();console.log(tema,'OK');
    }
    a.deepEqual(feil,[]);
  }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
