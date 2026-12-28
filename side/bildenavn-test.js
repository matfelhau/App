// Etter build.py: node side/bildenavn-test.js. Holder igjen lesingen mens andre lagrer.
const {chromium}=require(process.env.PLAYWRIGHT||'playwright'),fs=require('node:fs'),a=require('node:assert/strict');
const les=f=>fs.readFileSync(f,'utf8'),mock=les(__dirname+'/test.js').split('const mock=')[1].split('const D=')[0].trim().replace(/;$/,'');
const fil='~/AppData/Local/AltMulig/app/data.json';
(async()=>{
  const b=await chromium.launch();
  try{
    const p=await b.newPage({timezoneId:'Europe/Oslo'}),adr='http://maya.invalid/';
    function hjelp(){
      window.kjør=async([kjenn,valg])=>{
        const i='a'.repeat(16),id='b'.repeat(16),h='c'.repeat(20),o={i,n:'Før',b:123,h:1};
        const r=desk.fs.readFile,w=desk.fs.writeFile;let fri,venter,sagt=false;
        const klar=new Promise(ok=>venter=ok);
        desk.fs.readFile=(p,...a)=>p==='bildehash:'+id?new Promise(ok=>{fri=ok;venter()}):r(p,...a);
        SBN.clear();SBR.clear();SB=[[id,'Steam','42',Date.now(),false,123]];store.bild={[h]:o};await save();
        const jobb=kjenn?sbKjenn():sbNoter([id],{n:'Etter'},()=>{sagt=true;return 'Saved'});
        await klar;
        if(valg==='samtidig'){
          SBN.set(id,h);await sbNoter([id],{n:'Nytt',f:1});await saving
        }else if(valg!=='angre'){
          if(valg==='låst')desk.fs.writeFile=async()=>{throw Error('EBUSY')};
          await DO.wipeyes();await saving;desk.fs.writeFile=w
        }
        fri(h);const antall=await jobb;await saving;
        const bilde=JSON.parse(__F[FILE]).bild[h];desk.fs.readFile=r;
        if(valg==='angre'){undone();await save()}
        return {bilde,sagt,antall,kjent:SBR.get(id)===h,etter:JSON.parse(__F[FILE]).bild[h]}
      }
    }
    const html=les(__dirname+'/index.html').replaceAll("location.protocol==='app:'","location.protocol=='http:'").replace('</script></body>',()=>'\n('+hjelp+')();</script></body>');
    await p.route('**/*',r=>r.request().url()===adr?r.fulfill({contentType:'text/html; charset=utf-8',body:html}):r.abort());
    await p.addInitScript('('+mock+')('+JSON.stringify({__own:1,[fil]:JSON.stringify({days:{},apps:{},sess:[],imported:true,v:1})})+')');
    await p.clock.install({time:new Date('2026-12-26T18:00:00+01:00')});await p.goto(adr);await p.clock.runFor(2000);
    const kjør=(k,v)=>p.evaluate(a=>kjør(a),[k,v]);
    for(const k of [true,false]){
      const r=await kjør(k,'slett');a.deepEqual(r.bilde,{i:'a'.repeat(16),b:123,h:1});a.equal(r.sagt,false);if(k)a.equal(r.kjent,true,'et skjult bilde må fortsatt kjennes igjen');if(!k)a.equal(r.antall,0);
      const x=await kjør(k,'låst');a.equal(x.bilde.h,1);if(k)a.equal(x.bilde.i,'b'.repeat(16));else a.equal(x.bilde.n,'Etter')
    }
    const x=await kjør(true,'samtidig');a.deepEqual(x.bilde,{i:'b'.repeat(16),n:'Nytt',f:1,h:1,b:123});
    const u=await kjør(false,'angre');a.equal(u.bilde.n,'Etter');a.equal(u.etter.n,'Før');a.equal(u.etter.h,1);
    console.log('OK: sletting, låst fil, nytt navn og hjerte, skjuling og Undo')
  }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
