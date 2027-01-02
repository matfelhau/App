// Måleskriptets vanlige linjer skal starte minuttlagringen uten direkte kall til save.
const fs=require('node:fs'),a=require('node:assert/strict'),{chromium}=require(process.env.PLAYWRIGHT||'playwright');
const les=f=>fs.readFileSync(f,'utf8'),mock=les(__dirname+'/test.js').split('const mock=')[1].split('const D=')[0].trim().replace(/;$/,'');
const F='~/AppData/Local/AltMulig/app/data.json',L=F.replace('data.json','data-kopi-naa.json');
const prøve=`window.pr={
  klar:()=>loaded&&!!child,vent:()=>saving,
  // Hold vinduet skjult for å skille målingens egne skrivinger fra dem en ny tegning utløser.
  lytt:()=>{Object.defineProperty(document,'hidden',{value:true});const bytt=desk.fs.rename;window.skrev=[];desk.fs.rename=async(f,g)=>{if(g===window.låst)throw Error('EBUSY');await bytt(f,g);skrev.push(g)}},
  mål:async()=>{__send({k:'t',n:'notepad',d:'Notepad',p:'C:/notepad.exe',t:'',i:0,m:0});await saving}
}`;
(async()=>{
  const b=await chromium.launch();
  async function åpne(filer){
    const p=await b.newPage({timezoneId:'Europe/Oslo'}),adr='https://maya.invalid/';
    const html=les(__dirname+'/index.html').replaceAll("location.protocol==='app:'","location.protocol=='https:'").replace('</script></body>',()=>'\n'+prøve+';</script></body>');
    await p.route('**/*',r=>r.request().url()===adr?r.fulfill({contentType:'text/html; charset=utf-8',body:html}):r.abort());
    await p.addInitScript('('+mock+')('+JSON.stringify({__own:1,...filer})+')');
    await p.clock.install({time:new Date('2027-01-01T11:55:00+01:00')});await p.clock.pauseAt(new Date('2027-01-01T12:00:00+01:00'));
    await p.goto(adr);for(let i=0;i<40&&!await p.evaluate(()=>pr.klar());i++)await p.clock.runFor(100);
    a.ok(await p.evaluate(()=>pr.klar()&&pr.vent()));return p
  }
  try{
    const p=await åpne({[F]:JSON.stringify({days:{},sess:[],apps:{},imported:true,v:1,planfl:{d:'2026-12-31',f:{}}})});
    await p.evaluate(()=>pr.mål());await p.evaluate(()=>pr.lytt());
    let før='';
    for(let i=1;i<=3;i++){
      for(let j=0;j<12;j++){await p.clock.fastForward(5000);await p.evaluate(()=>pr.mål())}
      const [t,stor,liten]=await p.evaluate(([F,L])=>[__F[L],skrev.filter(x=>x===F).length,skrev.filter(x=>x===L).length],[F,L]);
      a.equal(liten,i,'minuttfil etter '+i+' min');a.equal(stor,0);a.ok(t&&t!==før);før=t
    }
    await p.evaluate(l=>window.låst=l,L);
    for(let i=1;i<=4;i++){
      if(i===4)await p.evaluate(()=>window.låst=null);
      for(let j=0;j<12;j++){await p.clock.fastForward(5000);await p.evaluate(()=>pr.mål())}
      const [t,d,stor,ok]=await p.evaluate(async([F,L])=>[__F[L],JSON.parse(__F[F]),skrev.filter(x=>x===F).length,await pr.vent()],[F,L]);
      a.equal(stor,Math.min(i,3),'hel fil med lås etter '+i+' min');a.ok(ok);
      a.equal(d.days['2027-01-01'].a.Notepad,Math.min(i,3)+3);
      if(i<4)a.equal(t,før);else{a.ok(t&&t!==før);a.equal(JSON.parse(t)[1].days['2027-01-01'].a.Notepad,7)}
    }
    await p.clock.fastForward(3600000);await p.evaluate(()=>pr.mål());
    a.equal(await p.evaluate(f=>skrev.filter(x=>x===f).length,F),4,'hel fil ved timekopi');
    console.log('OK: tre minuttfiler, tre hele under lås, minuttfil igjen og hel timekopi')
  }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
