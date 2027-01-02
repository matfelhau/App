// Alt siden spør programmet om, må finnes i program/src. Forsvinner et navn i en fletting, sier ingen andre prøver fra, for de har sitt eget program. node side/kallnavn-test.js
const fs=require('fs'),path=require('path'),S=__dirname,P=path.join(S,'../program/src'),les=(m,er)=>fs.readdirSync(m).filter(f=>f.endsWith('.js')&&er(f)).map(f=>[f,fs.readFileSync(path.join(m,f),'utf8')]);
const prog=les(P,()=>true).map(x=>x[1]).join('\n'),N=new Map;for(const[f,t]of les(S,f=>!/-test\.js$|^testhjelp/.test(f)))for(const m of t.matchAll(/\b(?:readFile|writeFile)\(\s*[`'"]([a-zæøå0-9]+:)/g))if(!N.has(m[1]))N.set(m[1],f);
const borte=[...N].filter(([n])=>!["'",'"','`'].some(h=>prog.includes(h+n)));
if(N.size<200){console.error(`FEIL bare ${N.size} navn funnet, prøven leser ikke siden riktig`);process.exit(1)}
if(borte.length){console.error('FEIL siden spør om dette, men programmet svarer ikke: '+borte.map(([n,f])=>`${n} (${f})`).join(', '));process.exit(1)}
console.log(`ok   ${N.size} navn siden spør om, finnes i programmet`);
