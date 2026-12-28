// To apper, samme sang. Albumet følger avspillingen, rangeringen følger sangen.
const a=require('node:assert/strict'),les=n=>require('node:fs').readFileSync(__dirname+'/'+n+'.js','utf8').replace(/\r/g,'');
const L=les('lytt'),M=les('musikkside');
const lesAlt=new Function('store',`
  const key=()=> 'dag',from=()=>0,likN=String,sjNokkel=String,MSFULL=30,lyNr=0;
  ${L.slice(L.indexOf('let LYKAN='),L.indexOf('/* ---------- Av og på'))}
  ${M.slice(M.indexOf('let msHusk='),M.indexOf('function msPeriode'))}
  ${M.slice(M.indexOf('function msSum('),M.indexOf('\n}',M.indexOf('function msSum('))+2)}
  const P=msAlle();return [P.map(x=>x.al),msSum(P).S]
`);
for(const [a1,a2] of [['Nord','Sør'],['Nord',''],['','Sør']]){
  const [album,S]=lesAlt({lytt:[['Elv','Fjell',180,a1],['Elv','Fjell',180,a2,'TIDAL']],days:{dag:{ly:[0,0,60,1,240,60]}}});
  a.deepEqual(album,[a1,a2||a1]);a.equal(S.length,1);a.equal(S[0].m,120);a.equal(S[0].c,2)
}
console.log('OK: album fra begge appene, også når ett mangler')
