// node verktoy/del.js 8 tider.json [liste.json]  (- leser fra standard inn)
// Tider er {"side/test.js":42.5,...} i sekunder. Uten liste deles alle prøvene.
// Svaret er én liste med filnavn per del, samlet i en JSON-liste.
function del(n,tider,liste){
  if(!Number.isSafeInteger(n)||n<1)throw Error('Antall deler må være et positivt heltall');
  if(!tider||typeof tider!=='object'||Array.isArray(tider)||Object.values(tider).some(t=>!Number.isFinite(t)||t<0))
    throw Error('Ventet filnavn med målte sekunder');
  if(!Array.isArray(liste)||liste.some(f=>typeof f!=='string'||!f)||new Set(liste).size!==liste.length)
    throw Error('Ventet en liste med ulike filnavn');
  const deler=Array.from({length:n},()=>({tid:0,filer:[]}));
  const kortest=(a,b)=>a.tid-b.tid||a.filer.length-b.filer.length;
  // Legg den lengste gjenstående prøven i den hittil korteste delen.
  const kjente=[],nye=[];
  for(const f of liste)(Object.hasOwn(tider,f)?kjente:nye).push(f);
  for(const f of kjente.sort((a,b)=>tider[b]-tider[a])){
    const d=deler.reduce((a,b)=>kortest(a,b)<=0?a:b);
    d.filer.push(f);
    d.tid+=tider[f];
  }
  // Én ny per del om gangen. Gi de korteste delene eventuelle ekstra prøver.
  const rekkefølge=deler.slice().sort(kortest);
  nye.forEach((f,i)=>rekkefølge[i%n].filer.push(f));
  return deler.map(d=>d.filer);
}
module.exports={del};
if(require.main===module){
  const [n,tid,utvalg,...rest]=process.argv.slice(2);
  const les=f=>JSON.parse(require('node:fs').readFileSync(f==='-'?0:f,'utf8').replace(/^\uFEFF/,''));
  try{
    if(!tid||rest.length||tid==='-'&&utvalg==='-')throw Error('Bruk node verktoy/del.js N tider.json [liste.json]');
    const liste=utvalg===undefined?require('./berort').alle():les(utvalg);
    console.log(JSON.stringify(del(Number(n),les(tid),liste)));
  }catch(e){console.error(e.message);process.exitCode=1}
}
