// #276. Kjør etter build.py. Fem oppdiktede prosjekter, samme klokke og program som i aisiden-test.js.
const {les}=require('./testhjelp.js'),assert=require('node:assert/strict');
const s=les('aisiden-test.js'),start=s.slice(s.indexOf('const{chromium}'),s.indexOf('await Promise.all(['))
  .replace(/await p.evaluate\(n=>\{try\{window.__send.*?\},NU\);/,'').replace("window.__les=[]`);","window.__les=[]`);await p.addInitScript(kjerne);");
function kjerne(){
  const bruk=claude.use;
  window.lest=[];window.skrevet=[];window.tid={};window.svikt='';let frø=276;
  claude.use=async n=>{
    const d=await bruk(n);if(n!=='desktop'||!d||d.prøve)return d;
    d.prøve=true;const les=d.fs.readFile,skriv=d.fs.writeFile;
    d.fs.readFile=async(f,...x)=>{
      if(!f.startsWith('ideer:'))return les(f,...x);
      const navn='ABCDE'[Number(f.slice(-2))-1];lest.push(navn);
      // Samme tilfeldige rekkefølge hver gang, med svar som går forbi hverandre.
      frø=frø*16807%2147483647;
      await new Promise(r=>setTimeout(r,tid[navn]??(20+frø%310)));
      if(navn===svikt)throw Error('EIO');
      return JSON.stringify({st:'ok',L:[{id:'samme',n:'Idea '+navn,B:[],nr:1}]});
    };
    d.fs.writeFile=(f,t,...x)=>{if(f!=='ideesvar:')return skriv(f,t,...x);skrevet.push(JSON.parse(t));return Promise.resolve('ok')};
    return d;
  };
}
async function prøve(apne,NU,id,dag,errs){
  const D={h:Array(24).fill(0),a:{Claude:60},ai:[],ak:{},akt:{}};
  for(let i=1;i<=5;i++){const k=id('c',i);D.ai.push(k);D.ak[k]=['c','ABCDE'[i-1],NU-i*60000-30000,NU-i*60000];D.akt[k]=[600,630]}
  const p=await apne({data:{days:{[dag(0)]:D}},svar:{st:'ok',L:[]}});
  const klikk=w=>p.evaluate(w=>document.querySelector('[data-do=iqpro][data-id="'+w+'"]').click(),w),vent=t=>p.clock.runFor(t);
  const se=async w=>{
    const [valgt,navn,kort,venter]=await p.evaluate(()=>['.iqnav [aria-current]','.iqtopp h2','.iqc h3','.iqr'].map((s,i)=>{const e=document.querySelector(s);return i===3?e?.inert:i===0?e?.dataset.id:e?.textContent}));
    assert.equal(valgt,w);assert.equal(kort,'Idea '+navn);if(!venter)assert.equal(navn,w);return venter;
  };
  await p.evaluate(()=>{tid.A=5;tid.B=900;tid.C=700;tid.D=15;svikt='E';document.querySelector('[data-do=aifane][data-id=aiide]').click()});
  await vent(250);assert.deepEqual(await p.evaluate(()=>lest.filter(Boolean)),['A','B']);
  await klikk('C');assert.deepEqual(await p.evaluate(()=>lest.filter(Boolean)),['A','B','C']);
  assert.equal(await se('C'),true);await p.keyboard.press('y');assert.deepEqual(await p.evaluate(()=>skrevet),[]);
  await vent(499);assert.equal(await se('C'),true);await vent(1);assert.equal(await p.locator('.iqr[inert],.iqc').count(),0);
  await klikk('D');await vent(20);assert.equal(await se('D'),false);
  await vent(1600);assert.equal(await se('D'),false);assert.deepEqual(await p.evaluate(()=>lest.filter(Boolean)),['A','B','C','D','E']);
  await klikk('E');assert.match(await p.textContent('.iqr'),/Couldn’t read/);
  await klikk('A');assert.equal(await se('A'),false);
  await p.evaluate(()=>{window.svikt='';window.tid={}});await klikk('E');await vent(400);assert.equal(await se('E'),false);
  for(let i=0;i<30;i++){const w='CBEAD'[i%5];await klikk(w);assert.equal(await se(w),false);await vent(27)}
  await vent(400);assert.equal(await se('D'),false);
  // Lesingen som begynte før svaret, må ikke hente den besvarte idéen tilbake.
  await p.evaluate(()=>tid.A=300);await klikk('A');await p.keyboard.press('y');await vent(350);
  assert.equal(await p.locator('.iqc').count(),0);assert.deepEqual(await p.evaluate(()=>skrevet.map(s=>s.fra)),[id('c',1)]);
  const g=await apne({data:{days:{[dag(0)]:D}},svar:{st:'ok',L:[]}});
  await g.evaluate(()=>{tid.A=5;document.querySelector('[data-do=aifane][data-id=aiide]').click()});
  await g.clock.runFor(50);
  await g.evaluate(()=>window.__send({k:'t',n:'alfa',p:'',d:'Alfa',t:'',i:0}));
  await g.clock.runFor(9000);assert.deepEqual(await g.evaluate(()=>lest.filter(Boolean)),['A']);
  assert.deepEqual(errs,[]);console.log('OK – 30 raske bytter, 5 prosjekter, forhåndslesing, tidsgrense, lesefeil og lagring');
}
new Function('require','__dirname','kjerne','prøve',start.replace('(async()=>{const b','return (async()=>{const b')+'try{await prøve(apne,NU,id,dag,errs)}finally{await b.close()}})()')(require,__dirname,kjerne,prøve).catch(e=>{console.error(e);process.exitCode=1});
