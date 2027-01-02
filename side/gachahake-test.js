const les=f=>require('fs').readFileSync(__dirname+'/'+f+'.js','utf8');
const gq=les('gacha'),la=les('lagrealt');
const flytt=new Function(la.slice(la.indexOf('function laGachaFlytt'),la.indexOf('function laSlett'))+gq.slice(gq.indexOf('const gqFlytt='),gq.indexOf('/* ---------- Tid:'))+'return gqFlytt')()
// Både den gamle og den nye raden kan inneholde et manuelt svar.
const a=require('node:assert/strict'),D='2026-12-24',U='2026-12-21',valg=[1,0,2,undefined];
const rad=(n,v)=>v===undefined?{n}:{n,hd:{[D]:v},hu:{[U]:v}};
for(const x of valg)for(const y of valg){
  const s={gacha:[rad('A',x),rad('B',y)]},ventet=valg.find(v=>v===x||v===y);
  flytt(s,'A','B');a.equal(s.gacha.length,1);
  const [b]=s.gacha;a.equal(b.n,'B');a.equal(b.hd?.[D],ventet);a.equal(b.hu?.[U],ventet);
}
// Haken i dag og denne uken, den nyeste energien og tidene du har rettet, blir med over.
{
  const x={n:'A',d:D,u:U,e:{v:90,t:2000},c:{nt:1200}},s={gacha:[x,{n:'B',d:'2026-12-23',e:{v:10,t:1000}}]},t={gacha:[{n:'A',d:'2026-12-20',e:{v:5,t:500},c:{nt:60}},{n:'B',d:D,u:U,e:{v:70,t:900},c:{nt:240}}]};
  flytt(s,'A','B');a.deepEqual(s.gacha,[{...x,n:'B'}]);flytt(t,'A','B');a.deepEqual(t.gacha,[{n:'B',d:D,u:U,e:{v:70,t:900},c:{nt:240}}]);
}
// Kjøpene og spørsmålene om kjøp på Spending følger spillet til det nye navnet, og de andre spillene er urørt.
{
  const pz=les('penger'),kjop=new Function(pz.slice(pz.indexOf('const pzFlytt='),pz.indexOf('/* ---------- Regningen'))+'return pzFlytt')(),s={penger:{kj:[{n:'A',b:59},{n:'C',b:9}],f:[{n:'A',b:12}]}};
  kjop(s,'A','B');a.deepEqual(s,{penger:{kj:[{n:'B',b:59},{n:'C',b:9}],f:[{n:'B',b:12}]}});kjop({},'A','B');
}
console.log('OK: 16 kombinasjoner av egne svar, opptak og manglende svar, både dag og uke.');
