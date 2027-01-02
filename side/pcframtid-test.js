// #185. Kjør med node side/pcframtid-test.js. Flytt bare prøveklokka.
const a=require('node:assert/strict'),test=require('node:test'),les=n=>require('node:fs').readFileSync(__dirname+'/'+n+'.js','utf8');
const kal=les('pckal'),liste=les('pcliste'),dogn=les('pcdogn');
function lag(){
  const i='2026-12-31',f='2027-01-01',from=k=>new Date(k+'T00:00:00'),key=t=>new Date(t).toLocaleDateString('sv-SE');
  let tid=+from(i)+12*36e5;
  const store={apps:{A:{},B:{}},days:{[i]:{a:{A:30},t:{A:{10:30}}},[f]:{a:{A:60,B:12},t:{A:{10:60},B:{12:12}}}},sess:[{n:'A',s:tid+60000,e:tid+6e5}]};
  const før=JSON.stringify(store),h={store,Date:class extends Date{static now(){return tid}},from,key,dayAt:j=>new Date(+from(key(tid))-j*864e5),
    catOf:()=> 'Spill',HIDE:'skjult',add:L=>L.reduce((x,y)=>x+y,0),skjulteNavn:()=>new Set,likt:String,
    pB:()=>0,len:()=>1,skift:()=>0,pcDagK:()=>-1,age:()=>0,pcKol:['alt','sist'],pcSort:{k:'tid'},rank:M=>[...M],pcForslag:()=> 'Spill',group:()=>new Map([['A',30]])};
  const kode=kal.slice(kal.indexOf('let pkU='),kal.indexOf('// Alle byttene'))+
    liste.slice(liste.indexOf('function pcTall'),liste.indexOf('const pcVerdi'))+liste.match(/function pcNye\(\)\{[\s\S]*?\n\}/)[0]+
    dogn.slice(dogn.indexOf('function pdKlokke'),dogn.indexOf('function pdStart'));
  const x=new Function(...Object.keys(h),kode+';return {pkBlokker,pkOkt,pdForstSpill,pcNye,pcTall}')(...Object.values(h));
  return {...x,i,f,tid,sett:t=>tid=t,uendret:()=>a.equal(JSON.stringify(store),før)};
}
test('Kalender, all tid, siste bruk og nye programmer ved årsskiftet',()=>{
  const x=lag();
  for(const [t,sen] of [[x.tid,false],[x.tid+864e5,true],[x.tid,false]]){
    x.sett(t);a.equal(x.pkBlokker(x.f).B.length,sen?2:0);a.equal(x.pkBlokker(x.i).B.length,1);
    const r=x.pcTall().T.get('A');a.equal(r.alt,sen?90:30);a.equal(r.sist,sen?x.f:x.i);
    a.deepEqual(x.pcNye().map(r=>r.n),sen?['A','B']:['A']);x.uendret()
  }
});
test('Økten teller fra start, selv med en slutt som ligger foran klokka',()=>{
  const x=lag(),b={n:'A',s:x.tid,e:x.tid+6e5,a:43200,b:43800};
  for(const j of [0,1,0]){
    x.sett(x.tid+j*60000);a.equal(!!x.pkOkt(x.i,b),!!j);a.equal(!!x.pdForstSpill(0,[b.s,b.e]),!!j);x.uendret()
  }
});
