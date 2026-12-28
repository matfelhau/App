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
console.log('OK: 16 kombinasjoner av egne svar, opptak og manglende svar, både dag og uke.');
