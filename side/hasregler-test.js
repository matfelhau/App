// Regler som «A:has(B)>*» gjør hver eneste endring på siden dyr: nettleseren må regne ut alt på nytt, også når bare en liten bit i menyen endres.
// Det som står sist i en slik regel, må derfor ha en klasse, en id eller et merke. Kjør: node side/hasregler-test.js
const fs=require('fs');let feil=0,n=0;
const deler=(s,re)=>{const U=[];let d=0,f=0;for(let i=0;i<s.length;i++){const c=s[i];if('(['.includes(c))d++;else if(')]'.includes(c))d--;else if(!d&&re.test(c)){U.push(s.slice(f,i));f=i+1}}U.push(s.slice(f));return U};
// Er alt i :is() uten navn, eller står det bare :nth-child, :not() og lignende, gjelder regelen «alt».
const navngitt=s=>{const u=s.replace(/:(not|has|nth-[\w-]+)\((?:[^()]|\((?:[^()]|\([^()]*\))*\))*\)/g,''),m=/:(?:is|where)\((.*)\)/.exec(u);if(/(^|[^:\w-])[.#]?[a-z][\w-]*|[.#][\w-]+/i.test(u.replace(/:{1,2}[\w-]+(\(.*\))?/g,'').replace(/\[[^\]]*\]/g,'')))return true;return/\[[\w-]+/.test(u.replace(/:(?:is|where)\(.*\)/,''))||!!m&&deler(m[1],/,/).every(navngitt)};
// Det som står foran :has, må heller ikke passe på body, #app eller hva som helst: da regnes hele siden ut på nytt når en tekst i toppen endres. Et nakent div foran en etterkommer («.a>div:has(b) c») prøves på alle boksene utenfor også. Skriv «.a>div:where(.a>*):has(b) c».
// Reglene på #main og #view er ikke med, for gmside.css trenger dem ennå. De to i aiprosjekt.css gjelder bare når AI-siden har vært åpen.
const uten=c=>{let o='',i=0;while(i<c.length){const n=c.startsWith(':has(',i)?5:c.startsWith(':not(:has(',i)?10:0;if(!n){o+=c[i++];continue}let d=n===10?2:1;i+=n;while(d&&i<c.length){if(c[i]==='(')d++;if(c[i]===')')d--;i++}}return o},
  forHoyt=(f,s)=>{if(f==='aiprosjekt.css'&&s.startsWith('body:has('))return false;const M=s.replace(/\s*([>+~])\s*/g,'$1'),D=deler(M,/[ >+~]/);let p=0;return D.some(c=>{const etter=M[p+c.length];p+=c.length+1;if(!c.includes(':has('))return false;const u=uten(c);return!u||/^(body|html|:root|\*|#app)(?![\w-])/.test(u)||u==='div'&&etter===' '})};
for(const f of fs.readdirSync(__dirname).filter(f=>f.endsWith('.css'))){
  const css=fs.readFileSync(__dirname+'/'+f,'utf8').replace(/\/\*[^]*?\*\//g,'').replace(/"[^"]*"/g,'""');
  for(const[,velger]of css.matchAll(/([^{};]+)\{/g)){if(velger.trim().startsWith('@')||!velger.includes(':has('))continue;
    for(const s of deler(velger.trim(),/,/)){if(s.includes(':has(')&&forHoyt(f,s.trim())){feil++;console.log('FAIL for høyt '+f+': '+s.trim())}const L=deler(s.trim().replace(/\s*([>+~])\s*/g,'$1'),/[ >+~]/);if(!L.slice(0,-1).some(x=>x.includes(':has(')))continue;n++;if(navngitt(L.at(-1)))continue;feil++;console.log('FAIL '+f+': '+s.trim())}}
}
console.log(n+' regler sett på, '+feil+' feil');process.exit(feil?1:0);
