// node side/verdenside-test.js [bildemappe]. Bare oppdiktede spill og dager.
const {chromium}=require(process.env.PLAYWRIGHT||'playwright'),fs=require('node:fs'),a=require('node:assert/strict');
const mappe=process.argv[2],html=fs.readFileSync(__dirname+'/index.html','utf8');
function vePrøve(n){
  cur=null;demo=false;store=fresh();velgFane('norge');
  const i=VERDENBYER.findIndex(x=>x.n===n),km=n==='tom'?0:n==='ferdig'?59894:1901+add(VERDENBYER.slice(0,i+1).map(x=>x.km))+188;
  store.apps={'Game one':{c:'Spill'},'Game two':{c:'Spill'}};
  for(let j=99;j>0&&km;j--)store.days[key(dayAt(j))]={a:{[j%2?'Game one':'Game two']:40},h:Array(24).fill(0),mus:km*10/99};
  draw();
  const g=veHent(),t=verdenTall(g),p=verdenPass(g,t);
  return [t.r.P[t.r.i][0],p.length,document.querySelectorAll('.vews figure').length,Math.abs(KLODELIB().geoInterpolate([141,43],[-150,61])(.5)[0])];
}
(async()=>{
  const b=await chromium.launch(),feil=[];
  try{
    for(const tema of ['light','dark']){
      const p=await b.newPage({colorScheme:tema,timezoneId:'Europe/Oslo',viewport:{width:1400,height:1410}});
      p.on('pageerror',e=>{console.error(e.stack);feil.push(e.message)});
      await p.route(/index\.html/,r=>r.fulfill({contentType:'text/html; charset=utf-8',body:html.replace('</script></body>',()=>';window.vePrøve='+vePrøve+';</script></body>')}));
      await p.clock.install({time:+new Date('2026-12-30T22:00:00+01:00')});
      p.setDefaultTimeout(90000);await p.goto('file://'+__dirname+'/index.html#challenges');await p.clock.runFor(300);
      const vis=n=>p.evaluate(n=>window.vePrøve(n),n);
      const [by,ant,k,l]=await vis('Luxor');a.equal(by,'Luxor');a.equal(ant,23);a.equal(k,12);a.ok(l>160);
      for(const w of [1400,1000,900,640,420]){
        await p.setViewportSize({width:w,height:w<=640?1610:1410});await p.clock.runFor(400);await vis('Luxor');
        if(mappe)await p.screenshot({path:mappe+'/'+tema+w+'.jpg',quality:90});
        a.ok(await p.evaluate(()=>{const c=document.querySelector('#vekart'),x=c.getContext('2d');return c.width>100&&x.getImageData(c.width/2,c.height/2,1,1).data[3]>0&&document.querySelector('.vefelt').scrollWidth<=document.querySelector('.vefelt').clientWidth+1}),String(w));
        console.log(tema,w,'ok');
      }
      await p.click('[data-do=vepass]');a.equal(await p.locator('.vews figure').count(),23);
      await p.locator('#velinje').evaluate(i=>{i.value=0;i.dispatchEvent(new Event('change'))});
      a.equal(await p.locator('.vews figure').count(),1);
      await p.click('[data-do=veidag]');a.equal(await p.locator('.vews figure').count(),23);
      a.equal((await vis('Sapporo'))[0],'Sapporo');a.equal((await vis('North Cape'))[0],'North Cape');
      a.equal((await vis('ferdig'))[1],59);a.equal((await vis('tom'))[1],0);
      await p.click('[data-do=venorge]');a.equal(await p.locator('#nkart').count(),1);
      await p.close();
    }
    a.deepEqual(feil,[]);
  }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
