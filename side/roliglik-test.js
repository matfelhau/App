// Like målinger skal beholde elementene, men aldri skjule et nytt tall. Kjør etter build.py.
const a=require('node:assert/strict'),{chromium}=require(process.env.PLAYWRIGHT||'playwright');
const {rolig,til,les}=require('./testhjelp.js'),mock=les('test.js').split('const mock=')[1].split('const D=')[0].trim().replace(/;$/,'');
const html=les('index.html').replace('</script></body>',()=>';window.prove=('+prove+')();</script></body>');
function prove(){
  const gaa=n=>{history.replaceState(null,'','#'+n);route()},maal=()=>window.__send({k:'t',n:'notepad',d:'Notepad',t:'',p:'',u:1,i:0});
  const les=()=>[...document.querySelectorAll('#head *,#view *')];
  return {klar:()=>loaded&&child&&!starting&&!demo,gaa,maal,draw,soft,les,
    sider:()=>Object.keys(V).filter(n=>n!=='challenges').map(n=>n==='okt'?eoAdr(store.sess.at(-1)):n),
    tell:()=>{let borte=0,endret=0;for(let i=0;i<10;i++){
      const L=les(),s=$('view').innerText;maal();
      if(L.some(e=>!e.isConnected))borte++;
      if(s!==$('view').innerText)endret++;
    }return {borte,endret}},
    // En måling med 60 nye minutter på siden som viser ukesummen.
    endre:()=>{const d=day();d.a.Valheim+=60;d.h[10]+=60;maal()},
    // Bildet settes inn av settInn, uten at teksten fra siden endrer seg.
    // Et eget bilde til en artist, som er ferdig lest først etter at siden er tegnet.
    artist:()=>{
      let vis;const vent=new Promise(r=>vis=r),lesFil=desk.fs.readFile;desk.fs.readFile=(k,...a)=>/spillbilde-prove/.test(k)?vent:lesFil(k,...a);
      store.musbild={'a|prove':{f:'spillbilde-prove.txt',u:[50,22,1]}};V.musikk=()=>['Test','','','<span data-art="prove"></span>'];gaa('musikk');
      window.slippArtist=()=>vis(document.createElement('canvas').toDataURL('image/jpeg'))
    },
    bilde:()=>{
      let vis;const vent=new Promise(r=>vis=r),fil='gratisbilde:123456',lesFil=desk.fs.readFile;
      desk.fs.readFile=(k,...a)=>k===fil?vent:lesFil(k,...a);
      V.uka=()=>['Test','','','<input class="in" id="prfelt" value="abcdef"><span data-gratis="123456"></span><div style="height:2000px"></div>'];
      draw();window.slippBilde=()=>vis(document.createElement('canvas').toDataURL());
    }
  };
}
(async()=>{
  const b=await chromium.launch(),feil=[];
  try{
    const p=await b.newPage({viewport:{width:1400,height:940}}),adr='http://maya.invalid/',tid=+new Date('2026-12-26T17:00:00');
    p.on('pageerror',e=>feil.push(e.message));
    await p.route('**/*',r=>r.request().url()===adr?r.fulfill({contentType:'text/html; charset=utf-8',body:html}):
      r.request().url()===adr+'program/src/web/geist.woff2'?r.fulfill({path:__dirname+'/../program/src/web/geist.woff2'}):r.abort());
    const data={v:1,imported:true,days:{'2026-12-26':{a:{Valheim:60},h:Array.from({length:24},(_,i)=>i===10?60:0),ai:[]}},apps:{Valheim:{c:'Spill'},Notepad:{c:'Annet'}},sess:[{n:'Valheim',s:tid-7*36e5,e:tid-6*36e5,m:60,b:[]}]};
    const filer={__own:1,'synlig:':'2','~/AppData/Local/AltMulig/app/data.json':JSON.stringify(data)};
    await p.addInitScript('('+mock+')('+JSON.stringify(filer)+')');
    rolig(p);await p.clock.install({time:new Date(tid)});await p.goto(adr);
    await til(p,()=>p.evaluate(()=>!!window.prove?.klar()));
    for(const n of await p.evaluate(()=>prove.sider())){
      await p.evaluate(n=>{prove.gaa(n);prove.maal()},n);await p.clock.runFor(250);
      const r=await p.evaluate(()=>{prove.maal();return prove.tell()});
      console.log(n,r);
      a.equal(r.borte,0,n);
    }
    await p.evaluate(()=>prove.gaa('uka'));await p.clock.runFor(250);
    const x=await p.evaluate(()=>{
      const før=prove.les(),s=document.getElementById('view').innerText;
      prove.endre();const t=document.getElementById('view').innerText;
      const neste=prove.les();prove.draw();
      return [s!==t,før.some(e=>!e.isConnected),neste.some(e=>!e.isConnected)]
    });
    a.deepEqual(x,[true,true,true]);
    await p.setViewportSize({width:420,height:800});await p.emulateMedia({colorScheme:'dark'});
    await p.evaluate(()=>prove.bilde());await p.clock.runFor(300);
    const felt=await p.evaluate(()=>{
      const e=document.getElementById('prfelt'),m=document.getElementById('main');
      e.focus();e.setSelectionRange(1,4);m.scrollTop=250;const y=m.scrollTop;
      prove.maal();return [document.activeElement===e,e.selectionStart,e.selectionEnd,y>0&&m.scrollTop===y]
    });
    a.deepEqual(felt,[true,1,4,true]);a.equal(await p.locator('[data-gratis] img').count(),0);
    await p.evaluate(()=>{document.activeElement.blur();getSelection().removeAllRanges();slippBilde()});
    a.ok(await til(p,()=>p.locator('[data-gratis] img').count()));
    await p.evaluate(()=>{prove.artist();prove.maal();slippArtist()});
    a.ok(await til(p,()=>p.locator('#view span img').count()),'eget bilde av artisten');
    a.deepEqual(feil,[]);console.log('OK: målinger, nye tall, vanlig tegning, tekstfelt, rulling og sent bilde');
  }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
