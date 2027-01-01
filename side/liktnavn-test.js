// Når er to skrivemåter den samme sangen? likN i album.js. Oppdiktede navn. Kjør: node side/liktnavn-test.js
const fs=require('node:fs'),likN=new Function(fs.readFileSync(__dirname+'/album.js','utf8').split('\n').find(l=>l.startsWith('const LIKN='))+';return likN')();let nok=0,feil=0;
const ok=(n,c)=>{c?nok++:feil++;console.log((c?'ok   ':'FEIL ')+n)},S='Clear Fruit';
for(const x of['(feat. Nora)','(ft. Nora)','(ft Nora)','(Featuring Nora)','[feat. Nora & Kid Oak]','feat. Nora','ft. Nora','Ft. Nora, Kid Oak','featuring Nora','- feat. Nora','(with Nora)','(feat. Jay-Oak)','ft. Jay-Oak','feat. Nora - Remastered 2011','ft. Nora (2011 Remaster)','- 2011 Remaster','(Deluxe Edition)','- Single'])ok('samme: '+S+' '+x,likN(S)===likN(S+' '+x));
for(const x of['- Live','(Live)','(Live with Nora)','(Remix feat. Nora)','(Defeat)','(Sped Up)','- Radio Edit','Part 2','(Without Nora)','(Withered)','feat of Strength','feat. Nora - Live','ft. Nora (Remix)'])ok('egen: '+S+' '+x,likN(S)!==likN(S+' '+x));
for(const[a,b]of[['Clear Fruit feat. Nora - Live','Clear Fruit - Live'],['Clear Fruit ft. Nora (Remix)','Clear Fruit (Remix)'],['Clear Fruit (Remix feat. Nora)','Clear Fruit (Remix)']])ok(`samme: ${a}, ${b}`,likN(a)===likN(b));
for(const[a,b]of[['6 ft. Under','6'],['Ten Feat. Tall','Ten Feet Tall'],['(feat. Nora)',''],['Left Alone','Le'],['Soft Rain','So']])ok(`egen: ${a}, ${b||'tomt navn'}`,likN(a)!==likN(b));
console.log(nok,'ok',feil,'feil');process.exit(feil?1:0);
