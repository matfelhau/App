// Et annet prosjekt med samme navn velges aldri, og det letes ikke i spillmapper. Kjør: node program/samme-navn-test.js
const fs=require('fs'),path=require('path'),os=require('os');let ok=0,feil=0;const t=(n,x,m='')=>{x?ok++:feil++;console.log((x?'ok   ':'FAIL ')+n+(x?'':' '+JSON.stringify(m)))};
(async()=>{const R=fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(),'mf-'))),D=path.join(R,'Documents'),DIR=path.join(R,'maya');for(const x of[D,DIR])fs.mkdirSync(x);
const lag=(m,F)=>{for(const f of F){fs.mkdirSync(path.dirname(path.join(m,f)),{recursive:true});fs.writeFileSync(path.join(m,f),'x')}},erMappe=m=>{try{return fs.statSync(m).isDirectory()}catch{return false}},H={},lest=[];
const logg=(p,F)=>{const f=path.join(R,Object.keys(H).length+'.jsonl');fs.writeFileSync(f,F.map(x=>JSON.stringify({file_path:path.join(p,x)})).join('\n')+'\n');H[p]=[f]};
const fs2={...fs,promises:{...fs.promises,readdir:(m,o)=>{lest.push(m);return fs.promises.readdir(m,o)}}};
const ny=()=>require('./src/mappeflytt.js')({fs:fs2,path,DIR,HOME:R,win32:false,erMappe,put:(f,x)=>fs.writeFileSync(f,x),spiller:()=>null,kjente:()=>[],dine:()=>[D],logger:async p=>H[p]||[]});
const F=[...Array(30)].map((_,i)=>`src/del${i}.js`),A=path.join(D,'web','app'),B=path.join(D,'annet','app');fs.mkdirSync(path.dirname(A),{recursive:true});logg(A,['package.json','README.md',...F]);lag(B,['package.json','README.md','helt/noe/annet.js']);
let K=ny();await K.let([A]);t('et annet prosjekt med samme navn og 2 av 32 like filer brukes ikke',K.naa(A)===A,K.naa(A));
const E=path.join(D,'en','demo');logg(E,['README.md']);lag(path.join(D,'to','demo'),['README.md']);K=ny();await K.let([E]);t('én lik README er ikke nok',K.naa(E)===E,K.naa(E));
const V=path.join(D,'tre','nett');logg(V,['package.json','README.md','CLAUDE.md']);lag(path.join(D,'fire','nett'),['package.json','README.md','CLAUDE.md']);K=ny();await K.let([V]);t('bare filer alle prosjekter har, er ikke nok',K.naa(V)===V,K.naa(V));
// Et funn som er feil, rettes med stien fra loggen, og det du valgte, går foran
{const X=path.join(D,'gml','spill'),f1=path.join(D,'a','spill'),f2=path.join(D,'b','annet');logg(X,['x.js','y.js']);lag(f1,['x.js','y.js']);lag(f2,['z/a.txt']);K=ny();await K.let([X]);const fant=K.naa(X)===f1;t('et funn kan byttes ut med en annen mappe',fant&&K.sett(X,f2,true)&&K.naa(X)===f2&&K.naa(path.join(X,'z'))===path.join(f2,'z'),K.naa(X))}
// Undo på mappen du valgte, setter tilbake koblingen som var der før, og rører ikke de andre
{const X=path.join(D,'angre','bok'),f1=path.join(D,'a1','bok'),f2=path.join(D,'b1','bok'),f3=path.join(D,'c1','bok'),Y=path.join(D,'angre','til');logg(X,['x.js','y.js']);lag(f1,['x.js','y.js']);lag(f2,['z']);lag(f3,['z']);K=ny();await K.let([X]);t('funnet selv først',K.naa(X)===f1,K.naa(X));
 K.sett(X,f2,true);t('Undo gir funnet tilbake',K.bort(K.naa(X))&&K.naa(X)===f1,K.naa(X));K.sett(X,f2,true);K.sett(X,f3,true);t('Undo gir ditt forrige valg tilbake',K.bort(K.naa(X))&&K.naa(X)===f2&&ny().naa(X)===f2,K.naa(X));
 K.sett(Y,f3,true);K.sett(X,f3,true);t('en annen mappe koblet til samme sted står',K.bort(f3)&&K.naa(X)===f2&&K.naa(Y)===f3,[K.naa(X),K.naa(Y)]);t('Undo én gang til tar den bort som før',K.bort(f2)&&K.naa(X)===X,K.naa(X))}
// Du retter et feil valg. Siden sender økten, og core.js gir sett() mappen slik den er nå
const riktig=path.join(D,'flyttet','app');lag(riktig,['x']);K=ny();if(K.naa(A)===A)t('(ingen feil mappe å rette)',true);else t('en feil mappe kan rettes av deg',K.sett(K.naa(A),riktig,true)&&K.naa(A)===riktig,K.naa(A));
const G=path.join(D,'spillprosjekt');logg(G,['a.js','b.js']);for(const n of['SteamLibrary/steamapps/common/X','Epic Games/Y','XboxGames/Z','My Games/W'])fs.mkdirSync(path.join(D,n),{recursive:true});lest.length=0;K=ny();await K.let([G]);const S=lest.filter(m=>/steam|epic|xbox|my games/i.test(m));t('leser ikke i spillmapper',!S.length,S.map(x=>path.relative(D,x)));
const M=path.join(D,'gammel','ekte');logg(M,['a.js','b.js','c.js','d.js']);lag(path.join(D,'ny','ekte'),['a.js','b.js','c.js']);K=ny();await K.let([M]);t('et ekte flyttet prosjekt finnes fortsatt',K.naa(M)===path.join(D,'ny','ekte'),K.naa(M));
fs.rmSync(R,{recursive:true,force:true});console.log(ok,'ok',feil,'feil');process.exit(feil?1:0)})();
