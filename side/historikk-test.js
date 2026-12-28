// node side/historikk-test.js. Samme valg mellom kopiering og reparasjon som i load. Bare oppdiktede tall.
const fs=require('node:fs'),a=require('node:assert/strict');
const f=fs.readFileSync(__dirname+'/reddlogg-test.js','utf8'),lag=new Function('require','__dirname',f.slice(0,f.indexOf('const dag='))+';return lag')(require,__dirname);
const k='2026-12-28',start=1798455600000,dato='2026-12-21';
const S=[['Låt','Navn'],['Låt','Navn',100,'','TIDAL'],['Siste','Annen']];
const kart={cam:{A:3},v:{A:1},l:{A:[1,2,3,4,5,6,7]},mt:{5:3},ak:{A:['x','A',1,2]},kl:{A:[1,2,3,4,[5]]},my:{s:{A:3},a:2},ax:{A:[1,2,3,4,5,6]},aj:{A:[[1,2,3,4,5,6,7,8],{les:1},{m:[1,2,3]}]},mp:{A:3},bt:{5:1},lh:{5:[1,2,3,4,5]},sv:{'c|A':[1,2,3]}};
const dag=()=>({a:{A:1},h:Array(24).fill(0)});
const ny=()=>structuredClone({days:{[k]:{...dag(),...kart,mus:20,ly:[0,1,2,1,3,4],tf:[2,1]},[dato]:dag()},gacha:[{n:'X',hd:{[k]:0},hu:{[dato]:2},he:[[100,20],[200,30]]}],lytt:S,sanger:S,sess:[{s:start,e:start+6e5,n:'A',m:10,mu:[0,start/1000,1,start/1000+60]}]});
async function test(){
  let ant=0;
  const sted=(d,f)=>f==='mu'?d.sess[0]:['he','hu','hd'].includes(f)?d.gacha[0]:d.days[k];
  const rett=async(d,K=ny())=>{const spor=[],r=lag(K,spor);a.ok(!r.helFil(d));await r.les(d);a.deepEqual(spor,['skadet']);a.ok(r.helFil(d));ant++;return d};
  const felt={...kart,mus:-1,ly:[0,1,2,1,3,null],tf:[1,null],hd:{[k]:3},hu:{[dato]:false},he:[[100,20],[200,'x']],mu:[0,start/1000,1,'x']};
  for(const f in felt){
    const x=kart[f],rad=x?{...x,[Object.keys(x)[0]]:null}:felt[f];
    for(const feil of [null,'tull',rad]){
      const d=ny(),K=ny(),før=structuredClone(K);sted(d,f)[f]=feil;d.days[dato].a.A=33;
      await rett(d,K);a.deepEqual(sted(d,f)[f],sted(K,f)[f],f);a.deepEqual(K,før);a.equal(d.days[dato].a.A,33);
      const b=ny();sted(b,f)[f]=null;await rett(b,structuredClone(b));
    }
    const d=ny();delete sted(d,f)[f];const spor=[];await lag(ny(),spor).les(d);a.deepEqual(spor,['kopiert']);a.ok(!(f in sted(d,f)));
  }
  const d=ny();d.days[k].cam={A:null,B:8};d.days[k].my.s={A:null,B:30};d.gacha[0].hu={[dato]:0};d.gacha[0].he=[[100,42],[200,null],[300,60]];
  d.days[k].ly=[2,1,80,1,3,null];d.sess[0].mu=[2,start/1000,1,'x'];await rett(d);
  a.deepEqual(d.days[k].cam,{A:3,B:8});a.deepEqual(d.days[k].my.s,{A:3,B:30});a.equal(d.gacha[0].hu[dato],0);a.deepEqual(d.gacha[0].he,[[100,42],[200,30],[300,60]]);
  a.deepEqual(d.days[k].ly,[2,1,80,1,3,4]);a.deepEqual(d.sess[0].mu,[2,start/1000,1,start/1000+60]);
  for(const F of [[S[1],S[0]],[S[0]],[S[0],S[0]],[]]){
    const d=ny();d.lytt=d.sanger=F;d.days[k].ly=d.sess[0].mu=null;
    await rett(d);const I=F[0]===S[1]?[1,0]:F.length===1?[0]:[];
    a.deepEqual((d.days[k].ly||[]).filter((_,i)=>i%3===0),I);a.deepEqual((d.sess[0].mu||[]).filter((_,i)=>i%2===0),I);
  }
  const hel=ny();hel.lytt=hel.sanger=[S[1],S[0]];hel.sess=[null];hel.days[k]=null;
  await rett(hel);a.deepEqual(hel.sess[0].mu,[1,start/1000,0,start/1000+60]);a.deepEqual(hel.days[k].ly,[1,1,2,0,3,4]);
  const b=ny();b.sess[0].mu=null;b.sess[0].e+=5000;await rett(b);a.ok(!b.sess[0].mu);
  const g=ny();g.gacha[0].hd={[k]:0,[dato]:null};const G=ny();G.gacha[0].hd={[k]:2,[dato]:1};await rett(g,G);a.deepEqual(g.gacha[0].hd,{[k]:0,[dato]:1});
  console.log('OK:',ant,'reparasjoner, gamle rader, manglende felt, nye verdier og sangbytter.');
}
test().catch(e=>{console.error(e);process.exitCode=1});
