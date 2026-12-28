// node side/skjult-test.js. Skallet melder skjult selv om document.hidden er false.
const {chromium}=require(process.env.PLAYWRIGHT||'playwright'),fs=require('node:fs'),a=require('node:assert/strict');
const les=n=>fs.readFileSync(__dirname+'/'+n,'utf8'),mock=les('test.js').split('const mock=')[1].split('const D=')[0].trim().replace(/;$/,'');
const fil='~/AppData/Local/AltMulig/app/data.json',data={v:1,days:{},sess:[],apps:{Valheim:{c:'Spill'}},links:[],hide:[],imported:true};
const html=les('index.html').replace('function tegnAlt(){','function tegnAlt(){window.tegnet=(window.tegnet||0)+1;').replace('</script></body>',()=>`
window.klar=()=>loaded&&child&&!starting&&!demo;
window.tall=()=>[window.tegnet,playing()?.n,store.days[key(Date.now())]?.a.Valheim||0];
</script></body>`);
(async()=>{
  const b=await chromium.launch();
  try{
    const p=await b.newPage(),feil=[];p.on('pageerror',e=>feil.push(e.message));
    await p.addInitScript('('+mock+')('+JSON.stringify({__own:1,[fil]:JSON.stringify(data),'synlig:':'0'})+')');
    await p.route(/index\.html/,r=>r.fulfill({contentType:'text/html; charset=utf-8',body:html}));
    await p.clock.install({time:new Date('2026-12-28T12:00:00Z')});await p.goto('file://'+__dirname+'/index.html');
    await p.waitForFunction(()=>window.klar?.());await p.clock.runFor(500);
    const mål=()=>p.evaluate(()=>__send({k:'t',n:'valheim',d:'Valheim',t:'',p:'',u:1,i:0}));
    await p.evaluate(()=>dispatchEvent(new Event('blur')));await mål();
    const [før,n,m]=await p.evaluate(()=>tall());a.equal(n,'Valheim');
    for(let i=0;i<5;i++){await p.clock.runFor(5000);await mål()}
    const [etter,,min]=await p.evaluate(()=>tall());a.ok(min-m>=25/60-.01);a.equal(etter,før);
    await p.evaluate(()=>{__F['synlig:']='2';dispatchEvent(new Event('focus'))});
    a.equal((await p.evaluate(()=>tall()))[0],før+1);a.deepEqual(feil,[]);
    console.log('OK: målt i bakgrunnen, ingen ny tegning før fokus, én ved retur.');
  }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
