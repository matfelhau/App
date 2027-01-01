// Har hver knapp i koden en handling? En knapp uten handling gjør ingenting når du trykker, og ingen annen prøve ser det. Kjør: node side/knapp-test.js
const fs=require('fs'),kilde=fs.readdirSync(__dirname).filter(f=>f.endsWith('.js')&&!f.endsWith('-test.js')&&f!=='test.js').map(f=>fs.readFileSync(__dirname+'/'+f,'utf8').replace(/^\s*\/\/.*$/gm,'')).join('\n')+fs.readFileSync(__dirname+'/body.html','utf8');
const har=new Set;
// Navnene ytterst i hvert objekt med handlinger. Det som står inni parenteser og klammer, hoppes over.
for(const m of kilde.matchAll(/(?:\bconst |,)[A-Z]*DO=\{|Object\.assign\([A-Z]*DO,\{/g)){let d=1,t='';for(let i=m.index+m[0].length;d&&i<kilde.length;i++){const c=kilde[i];if('{(['.includes(c))d++;else if('})]'.includes(c))d--;if(d===1&&!'})]'.includes(c))t+=c}
  for(const x of t.matchAll(/(?:^|,)\s*(?:async )?([a-z][a-zA-Z0-9]*)\s*(?=[:,({]|$)/g))har.add(x[1])}
// En handling kan også legges til etterpå: KSDO.navn=…
for(const m of kilde.matchAll(/\b[A-Z]+DO\.([a-z][a-zA-Z0-9]*)=(?!=)/g))har.add(m[1]);
const brukt=[...new Set([...kilde.matchAll(/data-do="([a-zA-Z0-9]+)"/g)].map(m=>m[1]))],mangler=brukt.filter(n=>!har.has(n));
console.log(mangler.length?'FAIL knapper uten handling: '+mangler.join(', '):`ok   alle ${brukt.length} knappene har en handling`);console.log(`${brukt.length} ok ${mangler.length} feil`);process.exit(mangler.length?1:0);
