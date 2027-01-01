// Send samlet utskrift fra side/alle.js til node verktoy/tider.js > tider.json.
// Bruk bare én kopi av hver jobb, ikke både hele loggen og hvert steg.
function tider(tekst){
  const målt=new Map();
  for(const linje of tekst.split(/[\r\n]+/)){
    const m=/^(?:[\dT:.-]+Z )?((?:[\p{L}\d_.-]+-)?test\.js) OK (\d+(?:\.\d+)?) s\s*$/u.exec(linje);
    if(!m)continue;
    if(!målt.has(m[1]))målt.set(m[1],[]);
    målt.get(m[1]).push(Number(m[2]));
  }
  const resultat={};
  for(const navn of [...målt.keys()].sort()){
    const a=målt.get(navn).sort((a,b)=>a-b),i=Math.floor(a.length/2);
    resultat['side/'+navn]=a.length%2?a[i]:Math.round((a[i-1]+a[i])*50)/100;
  }
  return resultat;
}
module.exports={tider};
if(require.main===module)console.log(JSON.stringify(tider(require('node:fs').readFileSync(0,'utf8')),null,2));
