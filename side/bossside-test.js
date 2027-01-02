// node side/bossside-test.js [bildemappe]. Bare oppdiktede treff.
const {chromium}=require(process.env.PLAYWRIGHT||'playwright'),fs=require('node:fs'),a=require('node:assert/strict');
const mappe=process.argv[2],html=fs.readFileSync(__dirname+'/index.html','utf8');
function eksempel(tilstand){
  cur=null;demo=false;store=fresh();
  const lag=['Game one','Game two','Game three'],navn=[...lag,'Game four'];
  store.apps=Object.fromEntries(navn.map(n=>[n,{c:'Spill'}]));
  const t=(d,h='12:00')=>+new Date('2026-12-'+d+'T'+h+':00'),hist=['spam','idle','loop'].map((id,i)=>({id,slag:[lag[0],t(['03',17,24][i])]}));
  const halv=tilstand==='halv',seier=tilstand==='seier',tom=tilstand==='tom'||tilstand==='venter';
  const rad=halv?[[4,54,'22:05'],[2,29,'20:18'],[0,41,'19:20'],[3,9,'17:02']]:[[0,48,'21:12'],[3,32,'20:40'],[1,37,'19:05'],[4,18,'16:30']];
  const treff=[...rad,...[138,105,61,32,41].map((m,i)=>[i,m,'14:00'])].map(([i,skade,h])=>({skade,slag:[[...lag,'Music','Coding'][i],t(30,h)],svak:i===(halv?4:3)}));
  if(seier)hist.push({id:'lag',sjelden:true,slag:[lag[1],t(31,'23:47')]});
  const fra=mandag(Date.now());store.boss={id:'lag',fra,dager:0,lag,bytter:[],hist,liv:1400,igjen:868,sv:['musikk','kode'],topp:lag,fro:12,nr:1};
  const r=tom?null:{id:'lag',sv:halv?'kode':'musikk',lag,liv:1400,igjen:seier?0:halv?214:868,treff,hist};
  bossSist={s:store,u:fra,t:Date.now(),skjult:JSON.stringify([...skjulteNavn()]),r};
  if(tilstand==='mange')for(let i=0;i<27;i++)hist.push({id:'lag',slag:null,u:'2027-01-04'});
  if(tilstand==='tom'){store.apps={};hist.length=0}
  if(tilstand==='spill')cur={n:lag[0],s:Date.now()};
  if(tilstand==='lag'){
    for(let i=1;i<=16;i++)store.apps['Extra '+i]={c:'Spill'};
    store.days[key(Date.now())]={a:{'Extra 7':90}};
    store.boss.dager=7;
    for(let i=1;i<=6;i++)treff.push({skade:2,slag:['Extra '+i,t(28)],svak:i===2});
  }
  // Mandag før ukas første time: bossen fra uka før lever
  if(tilstand==='mandag'){store.boss.fra=pluss(fra,-7);store.boss.naa=512.4;store.days={};store.sess=[];bossSist=null}
  // MAYA startet mens et spill var foran
  if(tilstand==='omstart'){store.boss.naa=512.4;cur={n:lag[0],s:Date.now()};bossSist=null}
  if(tilstand==='skjult'){store.skjulte=[lag[1]];hist.push({id:'lag',u:fra,dager:3,sjelden:true,slag:[lag[1],t(30,'20:47')]});store.boss.naa=0;store.days[key(Date.now())]={a:{'Game one':75}};bossSist=null}
  if(tilstand==='ny'){delete store.boss;store.days[key(Date.now())]={a:{'Game one':75}};bossSist=null}
  draw();
}
// testhjelp.js gjør bevegelsene ferdige med en gang. Her skal de gå.
const bossFold=async()=>{
  Animation.prototype.finish=()=>{};
  const u=store.boss.fra;store.boss.hist=Array.from({length:20},(_,i)=>({id:BOSSER[i%12][0],u:pluss(u,-7*(20-i)),dager:4,slag:null,sjelden:false}));draw();
  const m=faRuller(),h=()=>document.querySelector('.ukbosssr').offsetHeight,trykk=()=>document.querySelector('[data-do=bossalle]').click(),ferdig=()=>Promise.allSettled(document.getAnimations().map(a=>a.finished)),a=h();
  trykk();const b=h();await ferdig();const c=h();m.scrollTop=1e6;const y=m.scrollTop;trykk();const d=[h(),m.scrollTop];await ferdig();return[b-a,c-a>100,d[0]-c,d[1]-y,h()-a]};
(async()=>{
  const b=await chromium.launch(),feil=[];
  try{
    for(const tema of ['light','dark']){
      const p=await b.newPage({colorScheme:tema,timezoneId:'Europe/Oslo',viewport:{width:1440,height:1330}});
      p.on('pageerror',e=>{console.error(e.stack);feil.push(e.message)});p.setDefaultTimeout(8000);p.setDefaultNavigationTimeout(9e4);
      await p.route(/index\.html/,r=>r.fulfill({contentType:'text/html; charset=utf-8',body:html.replace('</script></body>',()=>';window.rad=()=>bossRad();window.laget=()=>{const S={},V={};for(const x of bossSist.r.treff){const n=x.slag[0];if(!store.apps[n])continue;S[n]=(S[n]||0)+x.skade;if(x.svak)V[n]=1}return Object.fromEntries(Object.entries(S).map(([n,s])=>[n,[n,...(V[n]?["Hits the weak spot"]:[]),String(Math.round(s))]]))};window.siste=()=>{for(const x of bossSist.r.treff)x.slag[1]-=2*864e5;draw()};window.eksempel='+eksempel+';'+';window.bossFold='+bossFold+';</script></body>')}));
      require('./testhjelp.js').rolig(p);await p.clock.install({time:+new Date('2026-12-30T22:00:00+01:00')});
      await p.goto('file://'+__dirname+'/index.html#challenges');await p.clock.runFor(300);
      await p.locator('#nav [data-id=boss]').first().click();
      await p.evaluate(()=>window.eksempel('ny'));a.equal(await p.locator('.ukbossliv b').innerText(),'510');
      // Bossen forsvinner ikke mandag morgen eller når MAYA starter med et spill foran
      for(const [s,dag,hint] of [['mandag',10,/Your first hour/],['omstart',3,/Close the game/]]){
        await p.evaluate(s=>window.eksempel(s),s);a.equal(await p.locator('.ukbossliv b').innerText(),'513',s);a.match(await p.innerText('.ukbossliv'),new RegExp('Day '+dag+'$'));
        a.match(await p.innerText('.ukbossr,.ukbossh section+section'),hint);a.match(await p.locator('[data-do=bosslag]').getAttribute('data-tip'),hint);
        a.equal(await p.locator('.ukbossk article').count(),3);a.equal(await p.evaluate(()=>window.rad().under),'513 health left');
        if(mappe)await p.screenshot({path:mappe+'/'+tema+'-'+s+'.jpg',quality:88});
      }
      await p.evaluate(()=>window.eksempel('skjult'));a.match(await p.innerText('.ukbossslag'),/^Hidden game/);a.doesNotMatch(await p.innerText('.ukboss'),/Game two/);
      // Treff fra en annen dag sier hvilken dag
      await p.evaluate(()=>window.eksempel('lag'));a.match(await p.innerText('.ukbosssl'),/\n21:12/);
      await p.evaluate(()=>window.siste());a.match(await p.innerText('.ukbosssl'),/\nMon 21:12/);
      // Alle seirene kan vises, ikke bare de åtte siste
      await p.evaluate(()=>window.eksempel('mange'));a.equal(await p.locator('.ukbosskort').count(),8);
      await p.click('[data-do=bossalle]');a.equal(await p.locator('.ukbosskort').count(),30);await p.click('[data-do=bossalle]');a.equal(await p.locator('.ukbosskort').count(),8);
      for(const w of [1440,1400,1000,900,640,420]){
        await p.setViewportSize({width:w,height:w===420?1500:1330});
        for(const s of ['tom','venter','spill','vanlig','halv','seier','lag']){
          await p.evaluate(s=>window.eksempel(s),s);
          if(s==='lag'){
            a.match(await p.innerText('.ukbossh'),/Damage this week/);
            a.equal(await p.locator('.ukbossr b').last().innerText(),'12');
            await p.click('[data-do=bosslag]');
          }
          if(s==='spill')a.ok(await p.locator('[data-do=bosslag]').isDisabled());
          if(s==='vanlig'){
            const [lag,skade,sam]=await p.evaluate(()=>[...document.querySelectorAll('.ukbosst h2,.ukbosssam h2')].map(x=>x.getBoundingClientRect().toJSON()));
            if(w===420)a.equal(lag.left,sam.left);
            if(w>=1000)a.equal(lag.top,skade.top);
          }
          if(s==='venter')a.equal(await p.locator('.ukbosskort').count(),3);
          if(s==='tom'||s==='venter')a.match(await p.innerText('#view'),/first hour/);
          else if(s==='seier')a.equal(await p.locator('.ukbossfolie').count(),2);
          else{
            a.equal(await p.locator('.ukbosssl').isVisible(),w>=700);
            a.equal(await p.innerText('.ukbossliv b'),s==='halv'?'214':'868');
            a.equal(await p.locator('.ukbossk article').count(),3);
            a.equal(await p.locator('.ukbossr b').first().innerText(),s==='halv'?'179':'186');
          }
          a.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth&&document.getElementById('main').scrollWidth<=document.getElementById('main').clientWidth+1),s+' '+w);
          if(mappe&&([1440,1400,420].includes(w)||s==='vanlig'))await p.screenshot({path:mappe+'/'+tema+'-'+w+'-'+s+'.jpg',quality:88});
          if(s==='lag'){
            a.equal(await p.locator('.ukbossvalg [aria-checked=true]').count(),3);
            a.equal(await p.locator('.ukbossvalg button').nth(3).innerText(),'Extra 7');
            // Skaden står ved spillene som har gjort noe denne uka, og søket ser bare på navnet
            a.match(await p.locator('#dlg p.m').first().innerText(),/Up to three games\s*Damage this week/);
            const rad=n=>p.locator('.ukbossvalg button',{has:p.getByText(n,{exact:true})}).innerText().then(t=>t.split(/\s*\n\s*/).filter(Boolean));
            const T=await p.evaluate(()=>window.laget());a.deepEqual(await rad('Game one'),T['Game one']);a.deepEqual(await rad('Extra 7'),['Extra 7']);a.ok(Object.values(T).some(r=>r.includes('Hits the weak spot')));
            for(const n in T)a.deepEqual(await rad(n),T[n]);
            for(const q of ['weak',T['Game one'].at(-1)]){await p.fill('#bossq',q);a.equal(await p.locator('.ukbossvalg button:visible').count(),3)}
            await p.fill('#bossq','extra 7');a.equal(await p.locator('.ukbossvalg button:visible').count(),4);
            const ny=p.locator('.ukbossvalg [aria-checked=false]:visible').first();a.ok(await ny.isDisabled());
            await p.locator('.ukbossvalg [aria-checked=true]').first().click();a.ok(await ny.isEnabled());
            await ny.click();await p.fill('#bossq','');a.equal(await p.locator('.ukbossvalg button:disabled').count(),17);
            await p.click('#dlg .bk');await p.waitForSelector('#dlg',{state:'hidden'});a.equal(await p.locator('.ukbossk article').count(),3);
          }
          if(s==='seier')for(const v of w===420?[420]:[w,1100,760]){
            // Kortet og et langt spillnavn har luft på begge sider
            await p.setViewportSize({width:v,height:1330});
            await p.evaluate(()=>{document.querySelector('.ukbossslag .el').firstChild.data='A very long game name that goes on and on, Definitive Anniversary Edition'});
            const L=await p.evaluate(()=>{const f=document.querySelector('.ukboss').getBoundingClientRect(),r=q=>document.querySelector(q).getBoundingClientRect(),k=r('.ukbossseier .ukbosskort'),t=r('.ukbossslag');return[k.left-f.left,f.right-k.right,f.right-t.right]});
            a.ok(L.every(x=>x>=15.5),'luft '+v+' '+L);
            await p.setViewportSize({width:w,height:w===420?1500:1330});
          }
          if(s==='seier'){await p.click('[data-do=bosskort]');a.ok(await p.isVisible('#dlg .ukbosskort'));await p.keyboard.press('Escape')}
        }
        console.log(tema,w,'ok');
      }
      // Samlingen folder seg fra høyden den hadde, og siden hopper ikke når du lukker nederst
      await p.emulateMedia({reducedMotion:'no-preference'});await p.setViewportSize({width:1000,height:700});await p.evaluate(()=>window.eksempel('vanlig'));
      const fold=await p.evaluate(()=>window.bossFold());
      a.ok(fold[1]&&[0,2,3,4].every(i=>Math.abs(fold[i])<3),String(fold));
      await p.close();
    }
    a.deepEqual(feil,[]);
  }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
