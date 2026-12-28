// Etter build.py: node side/datoskifte-test.js. Lokalt årsskifte uten målinger.
const {chromium}=require(process.env.PLAYWRIGHT||'playwright'),fs=require('node:fs'),a=require('node:assert/strict');
const les=f=>fs.readFileSync(f,'utf8'),mock=les(__dirname+'/test.js').split('const mock=')[1].split('const D=')[0].trim().replace(/;$/,'');
const fil='~/AppData/Local/AltMulig/app/data.json';
(async()=>{
  const b=await chromium.launch();
  try{
    const p=await b.newPage({timezoneId:'Europe/Oslo'}),adr='http://maya.invalid/';
    function hjelp(){
      window.prøve=()=>{
        halt();draw();
        const les=desk.fs.readFile;
        window.synlig='0';desk.fs.readFile=(f,...a)=>f==='synlig:'?Promise.resolve(synlig):les(f,...a);
        window.tegnet=0;
        new MutationObserver(()=>tegnet++).observe($('head'),{childList:true});
        window.rull=faRuller();
        window.hode=()=>$('head').querySelector('h1').innerText;
        return hode()
      }
    }
    const html=les(__dirname+'/index.html').replaceAll("location.protocol==='app:'","location.protocol=='http:'").replace('</script></body>',()=>'\n('+hjelp+')();</script></body>');
    const feil=[];p.on('pageerror',e=>feil.push(e.message));
    await p.route('**/*',r=>r.request().url()===adr?r.fulfill({contentType:'text/html; charset=utf-8',body:html}):r.request().url()===adr+'program/src/web/geist.woff2'?r.fulfill({path:__dirname+'/../program/src/web/geist.woff2'}):r.abort());
    await p.addInitScript('('+mock+')('+JSON.stringify({__own:1,[fil]:JSON.stringify({days:{},apps:{},sess:[],imported:true,v:1})})+')');
    await p.clock.install({time:new Date('2026-12-31T23:50:00+01:00')});
    await p.clock.pauseAt(new Date('2026-12-31T23:59:50+01:00'));await p.goto(adr);await p.clock.runFor(1500);
    a.match(await p.evaluate(()=>prøve()),/31 December/);
    await p.evaluate(()=>dispatchEvent(new Event('blur')));await p.clock.fastForward(25000);
    a.equal(await p.evaluate(()=>tegnet),0);
    await p.evaluate(()=>{window.synlig='2';document.querySelector('#dlg').showModal();dispatchEvent(new Event('focus'))});
    a.equal(await p.evaluate(()=>tegnet),0);
    await p.evaluate(()=>{document.querySelector('#dlg').close();const e=document.createElement('textarea');document.body.append(e);e.value='Hold';e.focus()});
    await p.clock.fastForward(25000);a.equal(await p.evaluate(()=>document.activeElement.value),'Hold');a.equal(await p.evaluate(()=>tegnet),0);
    const y=await p.evaluate(()=>{document.activeElement.remove();rull.scrollTop=90;const y=rull.scrollTop;dispatchEvent(new Event('focus'));return y});
    a.match(await p.evaluate(()=>hode()),/1 January/);a.equal(await p.evaluate(()=>rull.scrollTop),y);
    await p.clock.fastForward(25000);a.equal(await p.evaluate(()=>tegnet),1);
    await p.clock.fastForward(86400000);await p.clock.runFor(21000);a.match(await p.evaluate(()=>hode()),/2 January/);a.equal(await p.evaluate(()=>tegnet),2);
    a.deepEqual(feil,[]);console.log('OK: årsskifte, skjult, dialog, skriving, rulling, fokus og tidsur')
  }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
