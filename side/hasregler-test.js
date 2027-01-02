// Regler som «A:has(B)>*» gjør hver eneste endring på siden dyr: nettleseren må regne ut alt på nytt, også når bare en liten bit i menyen endres.
// Det som står sist i en slik regel, må derfor ha en klasse, en id eller et merke. Kjør: node side/hasregler-test.js
const fs=require('fs');let feil=0,n=0;
const deler=(s,re)=>{const U=[];let d=0,f=0;for(let i=0;i<s.length;i++){const c=s[i];if('(['.includes(c))d++;else if(')]'.includes(c))d--;else if(!d&&re.test(c)){U.push(s.slice(f,i));f=i+1}}U.push(s.slice(f));return U};
// Er alt i :is() uten navn, eller står det bare :nth-child, :not() og lignende, gjelder regelen «alt».
const navngitt=s=>{const u=s.replace(/:(not|has|nth-[\w-]+)\((?:[^()]|\((?:[^()]|\([^()]*\))*\))*\)/g,''),m=/:(?:is|where)\((.*)\)/.exec(u);if(/(^|[^:\w-])[.#]?[a-z][\w-]*|[.#][\w-]+/i.test(u.replace(/:{1,2}[\w-]+(\(.*\))?/g,'').replace(/\[[^\]]*\]/g,'')))return true;return/\[[\w-]+/.test(u.replace(/:(?:is|where)\(.*\)/,''))||!!m&&deler(m[1],/,/).every(navngitt)};
for(const f of fs.readdirSync(__dirname).filter(f=>f.endsWith('.css'))){
  const css=fs.readFileSync(__dirname+'/'+f,'utf8').replace(/\/\*[^]*?\*\//g,'').replace(/"[^"]*"/g,'""');
  for(const[,velger]of css.matchAll(/([^{};]+)\{/g)){if(velger.trim().startsWith('@')||!velger.includes(':has('))continue;
    for(const s of deler(velger.trim(),/,/)){const L=deler(s.trim().replace(/\s*([>+~])\s*/g,'$1'),/[ >+~]/);if(!L.slice(0,-1).some(x=>x.includes(':has(')))continue;n++;if(navngitt(L.at(-1)))continue;feil++;console.log('FAIL '+f+': '+s.trim())}}
}
console.log(n+' regler sett på, '+feil+' feil');process.exit(feil?1:0);
