// Er siden i pakken den samme som koden bygger? Kjør: node side/pakke-test.js [mappe]
// side/index.html ligger ikke i git, så en gammel side kan bli med i pakken uten at noe annet blir rødt.
const fs=require('fs'),path=require('path'),os=require('os'),{execFileSync}=require('child_process');
const M=path.resolve(process.argv[2]||path.join(__dirname,'..')),T=fs.mkdtempSync(path.join(os.tmpdir(),'pakke-'));
fs.cpSync(path.join(M,'side'),path.join(T,'side'),{recursive:true});fs.rmSync(path.join(T,'side/index.html'),{force:true});
execFileSync(process.env.PYTHON||(process.platform==='win32'?'python':'python3'),[path.join(T,'side/build.py')]);
const lf=s=>s.replace(/\r\n/g,'\n');
const side=lf(fs.readFileSync(path.join(T,'side/index.html'),'utf8')).replace('../program/src/web/geist.woff2','app://alt/geist.woff2').replace(/<script type="application\/json"[^]*?<\/script>\n?/,'');
fs.rmSync(T,{recursive:true});
const core=fs.readFileSync(path.join(M,'program/src/core.js'),'utf8'),b=JSON.parse(fs.readFileSync(path.join(M,'program/src/bundle.json'),'utf8')),o=JSON.parse(JSON.parse(fs.readFileSync(path.join(M,'oppdatering.json'),'utf8')).data);
let feil=0;const ok=(n,v)=>{console.log(v?'ok  ':'FEIL',n);if(!v)feil++};
ok(`samme versjon (${b.v}, ${o.v})`,b.v===o.v);
for(const n of['Lucide','Geist','GeoNames','Natural Earth'])ok('lisensen til '+n+' følger med',new RegExp('id="lisenser">[^]*'+n+'[^]*?</script>').test(o.files['index.html']));
ok('og med installasjonen',fs.readFileSync(path.join(M,'side/THIRD-PARTY-NOTICES.txt'),'utf8')===fs.readFileSync(path.join(M,'program/src/THIRD-PARTY-NOTICES.txt'),'utf8'));
// To filer med samme navn på noe gjør hele siden tom, og det synes ikke før den åpnes.
{const kode=side.slice(side.indexOf('<script type="module">')+22,side.lastIndexOf('</script>')),t=path.join(require('os').tmpdir(),'maya-pakke-'+process.pid+'.mjs');fs.writeFileSync(t,kode);const r=require('child_process').spawnSync(process.execPath,['--check',t],{encoding:'utf8'});fs.unlinkSync(t);ok('siden kan leses som kode',r.status===0,r.stderr.slice(0,300))}
for(const[n,p]of[['bundle.json',b],['oppdatering.json',o]]){ok(n+': siden er den koden bygger',lf(p.files['index.html'])===side);ok(n+': core.js er den i koden',lf(p.files['core.js'])===lf(core))}
// Versjonsloggen: hver utgave har en egen del øverst, på engelsk, i rekkefølge, og ingen gammel utgave er tatt bort.
const V=JSON.parse(fs.readFileSync(path.join(M,'side/nyheter/logg.json'),'utf8')),tall=v=>v.split('.').reduce((s,x)=>s*1000+ +x,0),tekst=[...V[0].n,...V[0].r].map(x=>x.t||x);
ok(`versjonsloggen begynner med ${o.v}`,V[0].v===o.v);ok('nyhetene i pakken er de samme som i loggen',JSON.stringify(tekst)===JSON.stringify(o.news)&&tekst.length>0);
ok('loggen er i rekkefølge, uten hull i historien',V.length>=84&&V.at(-1).v==='0.2.0'&&V.every((x,i)=>!i||tall(x.v)<tall(V[i-1].v)&&x.d<=V[i-1].d));
ok('hver utgave har dato og tekst',V.every(x=>/^\d{4}-\d\d-\d\dT\d\d:\d\dZ$/.test(x.d)&&Array.isArray(x.n)&&Array.isArray(x.r)&&x.n.length+x.r.length>0));ok('loggen er på engelsk',!V.some(x=>[...x.n,...x.r].some(t=>/[æøå]/i.test(t.t||t))));
// Id-en til et forslag på en linje skal finnes i listen over forslag, ellers får linjen aldri kortet sitt i What's new. Listen ligger hos teamene, ikke i lageret.
{const F=process.env.FORSLAG||'/mnt/project-files/samordning/oversikt/forslag-navn.txt';if(fs.existsSync(F)){const K=new Set(fs.readFileSync(F,'utf8').split('\n').map(x=>x.split('|')[0].trim())),U=V.flatMap(x=>[...x.n,...x.r]).flatMap(t=>t.id?t.id.split(','):[]).filter(i=>!K.has(i));ok('id-ene på linjene finnes i listen over forslag'+(U.length?': '+U.join():''),!U.length)}}
process.exit(feil?1:0);
