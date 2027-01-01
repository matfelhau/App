// #386. Ekte side, med melding fra Windows hvert femte sekund. Ingen nettforbindelse.
const {chromium}=require(process.env.PLAYWRIGHT||'playwright'),a=require('node:assert/strict');
async function fireTimer(b,skjult){
  const {les,rolig}=require('./testhjelp.js'),html=les('index.html'),sl=html.lastIndexOf('</script>');
  const c=await b.newContext({timezoneId:'Europe/Oslo',locale:'en-GB',reducedMotion:'reduce',serviceWorkers:'block'});
  try{
    const p=await c.newPage(),url='https://maya.invalid/',start=Date.parse('2027-01-05T12:00:00+01:00'),feil=[],nett=[];
    p.on('pageerror',e=>feil.push(e.message));
    const inn=';for(const k of ["tegnMeny","tegnStatus"]){const f=eval(k);eval(k+"=(...a)=>{noter386(\\"tegn\\",k);return f(...a)}")}window.S386=k=>eval(k);for(const k of Object.keys(V)){const f=V[k];V[k]=(...a)=>{noter386("tegn",k);return f(...a)}}';
    await p.route('**/*',r=>{
      const u=r.request().url();
      if(u===url)return r.fulfill({contentType:'text/html;charset=utf-8',body:html.slice(0,sl)+inn+html.slice(sl)});
      if(u.endsWith('geist.woff2'))return r.fulfill({path:__dirname+'/../program/src/web/geist.woff2'});
      nett.push(new URL(u).hostname);return r.abort()
    });
    const D={v:1,imported:true,hide:[],links:[],days:{},sess:[],apps:{Valheim:{c:'Spill'},Notepad:{c:'Annet'}}};
    const M=les('test.js').split('const mock=')[1].split('const D=')[0].trim().replace(/;$/,'');
    rolig(p);await p.clock.install({time:start});
    // Tidsuret kjører hvert intervall, ikke bare én gang per sprang. La løfter og skjermarbeid slippe til.
    function klokke(start){
      let t=start,i=0;const K=new Map,D=Date;
      window.Date=class extends D{constructor(...a){super(...(a.length?a:[t]))}static now(){return t}};
      const bestill=fast=>(f,ms,...a)=>{const n=++i,d=Math.max(1,+ms||0);K.set(n,{n,f,a,t:t+d,d,fast});return n};
      window.setTimeout=bestill(false);window.setInterval=bestill(true);
      window.clearTimeout=window.clearInterval=n=>K.delete(n);
      window.requestAnimationFrame=f=>setTimeout(()=>f(t-start),16);window.cancelAnimationFrame=clearTimeout;
      Object.defineProperty(performance,'now',{value:()=>t-start});
      window.tikk386=async ms=>{
        const slutt=t+ms;
        for(;;){
          let v;
          for(const x of K.values())if(x.t<=slutt&&(!v||x.t<v.t))v=x;
          if(!v)break;
          t=v.t;if(v.fast)v.t+=v.d;else K.delete(v.n);v.f(...v.a);await 0
        }
        t=slutt
      };
      const logg=window.logg386=[];
      window.noter386=(type,...f)=>logg.push([t-start,type,...f]);
      const use=claude.use;
      claude.use=async n=>{
        const d=await use(n);if(!d)return d;
        for(const k of Object.keys(d.fs)){
          const f=d.fs[k];d.fs[k]=(...a)=>{noter386(k,...a.slice(0,['rename','copyFile'].includes(k)?2:1));return f(...a)}
        }
        const g=d.childProcess.spawn;d.childProcess.spawn=(n,...a)=>{noter386('start',n);return g(n,...a)};
        return d
      };
      let b=12345;
      window.foran386=spill=>{
        const n=spill?'Valheim':'Notepad';
        __send({k:'t',n,p:'C:\\Demo\\'+n+'.exe',d:n,t:'',i:0,b:b+=5,m:100});
        __send({k:'f',c:30,g:40,r:50,w:spill?[n]:[]})
      }
    }
    await p.addInitScript('('+M+')('+JSON.stringify({__own:1,'aistatus:':'{"c":{"st":"?","v":""},"x":{"st":"?","v":""}}',
      'regler:':'{"c":{"st":"av","har":false},"x":{"st":"av","har":false}}','aispor:':'{"Q":[],"G":[],"nyOkt":{}}','~/AppData/Local/AltMulig/app/data.json':JSON.stringify(D)})+');('+klokke+')('+start+');');
    await p.goto(url+'#innstillinger');
    for(let i=0;i<60&&!await p.evaluate(()=>window.S386?.('loaded&&!starting'));i++)await p.evaluate(()=>tikk386(100));
    await p.evaluate(async skjult=>{
      foran386(false);await tikk386(15000);await S386('save()');
      // Electron lar document.hidden være usann også i skuffen (rotegn.js).
      __F['synlig:']=skjult?'0':'1';document.hasFocus=()=>false;window.dispatchEvent(new Event('blur'));
      await tikk386(5000);
      const sett=new MutationObserver(L=>noter386('DOM',L.length,L[0].target.id||L[0].target.parentNode?.id||L[0].target.nodeName,L[0].attributeName));
      sett.observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true});
      logg386.length=0;foran386(true)
    },skjult);nett.length=0;
    for(let i=0;i<240;i++)await p.evaluate(async()=>{
      for(let j=0;j<12;j++){
        await tikk386(5000);foran386(true);
        if(!S386('playing()'))throw Error('spillet er ikke foran')
      }
      await S386('saving')
    });
    const underNett=nett.splice(0);
    const r=await p.evaluate(async()=>{
      const minutter=S386('store.sess.find(x=>x.n==="Valheim")?.m'),under=logg386.splice(0),t=Date.now();
      foran386(false);await tikk386(30000);await S386('saving');
      return {minutter,under,etter:logg386,t}
    });
    const sent=await p.evaluate(async()=>{
      // Hold tre ekte handlinger igjen til spillet er foran.
      let giNett,giLogg,giSkriv,klar;
      const startet=new Promise(r=>klar=r);
      __F['gratis:']=new Promise(r=>giNett=r);__F['ainaa:stille']=new Promise(r=>giLogg=r);
      window.__skriv=f=>{if(f.endsWith('/data.json.tmp')){window.__skriv=null;klar();return new Promise(r=>giSkriv=r)}};
      logg386.length=0;
      const nett=S386('gratisT=0;GRATIS=null;hentGratis()'),ai=S386('AINAA=null;aiHent("stille")'),skriv=S386('save()');
      await Promise.race([startet,skriv]);
      if(!giSkriv||!['gratis:','ainaa:stille'].every(n=>logg386.some(x=>x[2]===n)))throw Error('kom ikke frem til overgangen');
      foran386(true);await tikk386(100);logg386.length=0;
      giSkriv(false);await skriv;const disk=logg386.splice(0);
      giNett('{"l":[],"feil":[]}');await nett;await tikk386(100);await S386('saving');const svar=logg386.splice(0);
      giLogg('{"st":"ok","L":[]}');await ai;await tikk386(100);
      return {disk,svar,ai:logg386,lagret:JSON.parse(await __lagret()).sess.find(x=>x.n==='Valheim')?.m}
    });
    const type=x=>x[1]==='DOM'?'DOM '+x.slice(3).join(' '):x[2]?.endsWith(':')&&x[1]==='readFile'?'spør '+x[2]:x.slice(1).join(' ').replaceAll('~/AppData/Local/AltMulig/app/','');
    const tell=L=>L.reduce((o,x)=>{const n=type(x);o[n]=(o[n]||0)+1;return o},{});
    const U=tell(r.under);console.log(skjult?'Bakgrunn':'Synlig',r.minutter,U,'nett',underNett);
    console.log('Første sekund etterpå',tell(r.etter.filter(x=>x[0]<r.t-start+1000)),'første 30 sekunder',tell(r.etter));
    console.log('Påbegynt lagring',tell(sent.disk),'sent nettsvar',tell(sent.svar),'sen logg',tell(sent.ai),'minutter på disk',sent.lagret);
    if(process.argv.includes('--alle'))console.log(JSON.stringify({r,sent}));
    const arbeid=await require('../program/stille-test.js')(r.under);
    // «sjef:» svarer fra minnet, tre ganger i minuttet. Det starter og leser ingenting.
    const lov=new Set(['spør sjef:']);
    // På en annen skjerm skal tallene være høyst ett minutt gamle. Alt en slik tegning gjør, gjøres høyst én gang i minuttet.
    if(!skjult){
      a.ok(U['tegn innstillinger']>=230&&U['tegn innstillinger']<=250,'tegnes én gang i minuttet: '+U['tegn innstillinger']);
      for(const k of ['spør synlig:','spør aispor:','tegn innstillinger','tegn tegnMeny','DOM stat ','DOM th ','DOM SPAN '])if((U[k]||0)<=250)lov.add(k);
      if(U['tegn tegnStatus']<=500)lov.add('tegn tegnStatus');
      for(const k in U)if(/^readFile (storikon|ikon|naboikon|startikon):/.test(k)&&U[k]===1)lov.add(k)
    }
    const andre=Object.keys(U).filter(k=>!lov.has(k)&&! /^(mkdir ~\/AppData\/Local\/AltMulig\/app|writeFile (spiller:|sang\.txt|gpu\.txt)|(?:readFile|writeFile|copyFile|rename) data(?:-kopi(?:-naa)?)?\.json(?:\.tmp)?(?: data(?:-kopi(?:-naa)?)?\.json(?:\.tmp)?)?)$/.test(k));
    a.ok(Math.abs(sent.lagret-240)<1);a.ok(Math.abs(r.minutter-240)<.5);a.deepEqual(feil,[]);
    return [...andre,...underNett,...Object.keys(tell([...sent.ai,...sent.svar])),...(arbeid?['arbeid i hovedprogrammet']:[])]
  }finally{await c.close()}
}
(async()=>{
  const b=await chromium.launch();
  try{
    const frist=new Promise((_,nei)=>setTimeout(()=>nei(Error('målingen sto fast')),90000).unref());
    const skjult=await Promise.race([fireTimer(b,true),frist]),synlig=await Promise.race([fireTimer(b,false),frist]);
    a.deepEqual([...skjult,...synlig],[])
  }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
