// Music: plass til artistboksen, også med spillerlinjen framme. Kjør etter build.py.
const fs=require('fs'),{chromium}=require(process.env.PLAYWRIGHT||'playwright'),{rolig,til}=require('./testhjelp.js'),a=require('node:assert/strict');
const mock=fs.readFileSync(__dirname+'/test.js','utf8').split('const mock=')[1].split('const D=')[0].trim().replace(/;$/,'');
const dag='2026-12-28',sang='Salt and Timber',D={v:1,imported:true,apps:{},sess:[],links:[],hide:[],lytt:[[sang,'Low Harbour',200,'Tide Tables']],days:{[dag]:{a:{},h:Array(24).fill(0),ai:[],ly:[0,30000,200]}}};
(async()=>{const b=await chromium.launch();
 try{
  const p=await b.newPage({timezoneId:'Europe/Oslo'}),feil=[];
  p.on('pageerror',e=>feil.push(e.message));await p.addInitScript('('+mock+')('+JSON.stringify({__own:1,'~/AppData/Local/AltMulig/app/data.json':JSON.stringify(D)})+')');
  rolig(p);await p.clock.install({time:new Date(dag+'T21:00:00+01:00')});
  await p.goto(require('url').pathToFileURL(__dirname+'/index.html').href+'#musikk');
  const lenke=p.locator('#view li small a[href^="#musikk/"]:not([href*="/song/"])').first(),boks=p.locator('#titt');
  a.ok(await til(p,()=>lenke.isVisible()));
  for(const width of [420,900,1400]){
   await p.mouse.move(1,1);await p.setViewportSize({width,height:width===420?640:720});
   await lenke.evaluate(e=>{e.closest('#view').style.paddingBlock='500px';e.scrollIntoView({block:'center'})});await p.clock.runFor(300);
   await lenke.hover();a.ok(await til(p,()=>boks.isVisible()));
   const r=await lenke.evaluate(e=>e.closest('li').getBoundingClientRect().toJSON()),q=await boks.boundingBox(),y=await p.locator('#slin').evaluate(e=>e.getBoundingClientRect().top);
   a.ok(y>0&&y<720&&q.y>=0&&q.y+q.height<=y&&q.x>=0&&q.x+q.width<=width,JSON.stringify({width,q,y}));
   a.ok(q.x>=r.right||q.x+q.width<=r.left||q.y>=r.bottom||q.y+q.height<=r.top);
   const rull=await boks.evaluate(e=>e.scrollHeight>e.clientHeight);
   if(width===420){
    a.ok(rull);await lenke.focus();await p.keyboard.press('PageDown');
    a.ok(await boks.evaluate(e=>!e.hidden&&e.scrollTop>0));await p.keyboard.press('PageUp');
    a.ok(await boks.evaluate(e=>!e.hidden&&!e.scrollTop));
    await p.mouse.move(q.x+q.width/2,q.y+q.height/2,{steps:50});await p.mouse.wheel(0,400);
    a.ok(await til(p,()=>boks.evaluate(e=>!e.hidden&&e.scrollTop>0)));
    await boks.focus();await p.keyboard.press('Home');a.ok(await til(p,()=>boks.evaluate(e=>!e.hidden&&!e.scrollTop)));
   }
   if(width===1400)a.ok(!rull&&await boks.evaluate(e=>!e.style.maxHeight&&!e.style.overflowY&&!e.style.pointerEvents&&!e.scrollTop));
   console.log('OK',width,q,rull)
  }
  a.deepEqual(feil,[])
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
