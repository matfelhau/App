// En økt slettes og angres i selve appen, fire ganger, med mer enn fem minutter imellom: skaden mot Boss telles én gang. Kjør etter build.py: node side/bossangre-test.js
const {chromium}=require(process.env.PLAYWRIGHT||'playwright'),fs=require('node:fs'),a=require('node:assert/strict');
(async()=>{
  const b=await chromium.launch();try{
    const p=await b.newPage({timezoneId:'Europe/Oslo'}),feil=[];p.on('pageerror',e=>feil.push(e.message));
    const html=fs.readFileSync(__dirname+'/index.html','utf8').replace('</script></body>',()=>';window.kjør=s=>eval(s);</script></body>');
    await p.route(/index\.html/,r=>r.fulfill({contentType:'text/html; charset=utf-8',body:html}));await p.clock.setFixedTime(new Date('2026-12-26T21:00:00+01:00'));await p.goto('file://'+__dirname+'/index.html#challenges');
    const R=await p.evaluate(()=>kjør(`(()=>{cur=null;demo=false;store=fresh();const U=mandag(Date.now()),økt=(n,k,h,m)=>{const s=from(k).setHours(h,0,0,0);store.apps[n]={c:'Spill'};store.sess.push({n,s,e:s+m*6e4,m});const d=store.days[k]||={a:{},h:Array(24).fill(0),ai:[]};d.a[n]=(d.a[n]||0)+m;return s};
      const s=økt('Alfa',U,12,120);økt('Beta',pluss(U,1),12,120);store.sess.sort((x,y)=>x.s-y.s);bossSist=null;const L=[bossSjekk().igjen],igjen=()=>{bossSist.t-=300001;return bossSjekk().igjen};
      for(let i=0;i<4;i++){const før=structuredClone(store.sess);slettOkt(store.sess.find(x=>x.s===s));if(store.sess.length===før.length)throw Error('ikke slettet');L.push(igjen());angreSlett();if(store.sess.length!==før.length)throw Error('ikke angret');L.push(igjen())}
      return[L,store.boss.gitt]})()`));
    a.ok(R[0].every(x=>Math.abs(x-R[0][0])<.02),JSON.stringify(R));a.equal(R[1],0);a.deepEqual(feil,[]);console.log('OK',R[0].length,'regninger, livet står på',R[0][0]);
  }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
