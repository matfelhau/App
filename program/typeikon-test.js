// Ikonene til elementer, Paths og våpen, og nye karakterer i Star Rail. Alle navn er funnet på. Kjør: node program/typeikon-test.js
const fs=require('fs'),os=require('os'),path=require('path');let f=0;const ok=(n,c,x='')=>{if(!c)f++;console.log((c?'ok   ':'FEIL ')+n,c?'':JSON.stringify(x)?.slice(0,300)??'')};
const DIR=fs.mkdtempSync(path.join(os.tmpdir(),'typeikon-')),PNG=Buffer.concat([Buffer.from([0x89,0x50,0x4e,0x47,13,10,26,10]),Buffer.alloc(30)]),kast=m=>{throw Error(m)};
const SR='/Mar-7th/StarRailRes/master/',GI='/frzyc/genshin-optimizer/master/libs/gi/',ord=o=>Buffer.from(typeof o==='string'?o:JSON.stringify(o));let V,spurt=[],nede='';
const tegn='M 1 2 L 3.5 4 '.repeat(4),nett=async(v,p)=>{spurt.push(p);if(nede)throw Error(nede);if(v!=='raw.githubusercontent.com'||!Object.hasOwn(V,p))throw Error('NETT: 404');const b=V[p];return{arrayBuffer:async()=>b.buffer.slice(b.byteOffset,b.byteOffset+b.length)}};
const FAST={1001:['Ada','Ice','The Hunt',4,{'Basic ATK':['Ada One']}],1002:['Bo','Fire','Harmony',5,{Skill:['Bo Two']}]},lag=()=>require('./src/typeikon.js')({fs,path,DIR,nett,hentJs:()=>JSON.parse(JSON.stringify(FAST))});
const sti=(n,i)=>({text:n,name:n,icon:`icon/path/${i}.png`}),trekk=(name,type_text)=>({name,type_text}),kar=(name,path,element,skills,rarity=5)=>({name,path,element,skills,rarity});
V={[SR+'index_new/en/paths.json']:ord({Rogue:sti('The Hunt','Hunt'),Ny:sti('Finality','Finality'),Uten:sti('Nowhere','Nowhere'),Rar:sti('Odd','../../hemmelig')}),[SR+'icon/path/HuntMiddle.png']:PNG,[SR+'icon/path/Hunt.png']:PNG,[SR+'icon/path/Finality.png']:PNG,
 [SR+'index_new/en/elements.json']:ord({Thunder:{name:'Lightning',icon:'icon/element/Thunder.png'},Ice:{name:'Ice',icon:'icon/element/Ice.png'}}),[SR+'icon/element/Thunder.png']:PNG,[SR+'icon/element/Ice.png']:ord('<html>feil side</html>'.repeat(3)),
 [GI+'assets/src/assets/icon_bow.png']:PNG,[GI+'svgicons/src/icons/Element/PyroIcon.tsx']:ord(`export const PyroIcon = createSvgIcon(\n <path d="${tegn}" />,\n 'Pyro')`),[GI+'svgicons/src/icons/Element/GeoIcon.tsx']:ord(`<path d="${tegn}"/><script>alert(1)</script><path d="x onload=1 ${tegn}"/>`),
 '/Waifus-Grace/NTE_Assets/main/UI/yisefanying/YH_UI_yisefanying_icon_2.png':PNG,'/Waifus-Grace/NTE_Assets/main/UI/Player/YH_UI_icon_boson.png':PNG,
 [GI+'dm-localization/assets/locales/en/weaponNames_gen.json']:ord({TestersBlade:"Tester's Blade",Nyest:'Newest One',Rar:{}}),[GI+'dm-localization/assets/locales/en/artifactNames_gen.json']:ord({TestSet:'Test of Sets'}),
 [GI+'assets/src/gen/weapons/TestersBlade/index.ts']:ord("import icon from './UI_A.png'\nimport awakenIcon from './UI_B.png'"),[GI+'assets/src/gen/weapons/TestersBlade/UI_B.png']:PNG,[GI+'assets/src/gen/artifacts/TestSet/index.ts']:ord("import flower from './UI_F.png'"),[GI+'assets/src/gen/artifacts/TestSet/UI_F.png']:PNG,
 [GI+'assets/src/gen/chars/Ada/index.ts']:ord("import skill from './Skill_S.png'\nimport burst from './../../x.png'"),[GI+'assets/src/gen/chars/Ada/Skill_S.png']:PNG,
 [SR+'index_new/en/characters.json']:ord({1001:kar('Ada','Rogue','Ice',[]),1003:kar('Nyeste','Ny','Thunder',['a','b','c','d','a']),1004:kar('Bo','Ny','Ice',['a']),1005:kar('Tvilling','Ny','Ice',['a']),1006:kar('Tvilling','Ny','Thunder',['a']),8001:kar('{NICKNAME}','Ny','Ice',['a']),1007:kar('Halv','Mangler','Ice',['a']),1008:kar('<b>Fæl</b>','Ny','Ice',['a'])}),
 [SR+'index_new/en/character_skills.json']:ord({a:trekk('Last Blow','Basic ATK'),b:trekk('End Song','Finality Skill'),c:trekk('Sneak','Technique'),d:trekk('Attack','')})};
(async()=>{
  const T=lag(),i=T.LES['typeikon:'],png=/^data:image\/png;base64,/,feil=p=>p.then(()=>'',e=>e.message);
  ok('Path, den lille utgaven',png.test(await i('sr|path|The Hunt'))&&spurt.includes(SR+'icon/path/HuntMiddle.png'),spurt);
  ok('en ny Path kommer med av seg selv, også uten den lille utgaven',png.test(await i('sr|path|Finality')));
  ok('Lightning heter Thunder i kilden',png.test(await i('sr|element|Lightning')));
  V[SR+'index_new/en/light_cones.json']=ord({20001:{name:'Woof! Test Time!',icon:'icon/light_cone/20001.png'}});V[SR+'index_new/en/relics.json']=ord({1:{name:"Tester's Star-Hat",icon:'icon/relic/101_0.png'},2:{name:'!!!',icon:'icon/relic/101_1.png'}});for(const p of['light_cone/20001','relic/101_0','skill/1001_basic_atk'])V[SR+`icon/${p}.png`]=PNG;
  ok('Light cone, relic og angrep',png.test(await i('sr|lys|wooftesttime'))&&png.test(await i('sr|relikk|testersstarhat'))&&png.test(await i('sr|trekk|1001 basic_atk')),spurt);
  ok('en ukjent ting har ikke noe ikon, og andre angrep avvises',await i('sr|lys|ukjent')===''&&await i('sr|relikk|ukjent')===''&&await i('sr|trekk|1002 talent')===''&&/EINVAL/.test(await feil(i('sr|trekk|1001 ../x'))));
  ok('uten ikon er svaret tomt',[await i('sr|path|Nowhere'),await i('sr|path|Ukjent'),await i('nte|element|Ukjent'),await i('gi|element|Ukjent'),await i('gi|vaapen|Spoon')].join('')==='');
  spurt=[];ok('en rar adresse i listen hentes ikke',await i('sr|path|Odd')===''&&!spurt.length,spurt);
  ok('en side som ikke er et bilde, brukes ikke',await i('sr|element|Ice')==='');
  ok('NTE og våpen',png.test(await i('nte|element|Chaos'))&&png.test(await i('gi|vaapen|Bow')));
  ok('Arc i NTE, også Condensate',png.test(await i('nte|arc|Condensate'))&&await i('nte|arc|Ukjent')===''&&await i('nte|arc|constructor')==='');
  ok('Genshin: våpenet, settet og Skill på navnet',png.test(await i('gi|vaapenet|testersblade'))&&png.test(await i('gi|sett|testofsets'))&&png.test(await i('gi|trekk|Ada skill')));
  ok('Genshin: ukjent, uten mappe eller med rar fil gir tomt',[await i('gi|vaapenet|ukjent'),await i('gi|vaapenet|newestone'),await i('gi|sett|ukjent'),await i('gi|trekk|Ada burst'),await i('gi|trekk|Bo skill')].join('')==='');
  const svg=async n=>Buffer.from((await i('gi|element|'+n)).split(',')[1],'base64').toString();ok('Genshin: bare strekene blir med',/^<svg [^>]+><g fill="#ef7938"><path d="M 1 2[^"]+"\/><\/g><\/svg>$/.test(await svg('Pyro'))&&!/script|onload/.test(await svg('Geo')),await svg('Geo'));
  ok('andre spørsmål avvises',/EINVAL/.test(await feil(i('sr|path|../x')))&&/EINVAL/.test(await feil(i('sr|annet|Fire')))&&/EINVAL/.test(await feil(i('constructor|x|Fire'))));
  const U=lag();nede='NETT: nett';ok('uten nett er det en feil, ikke et nei',/NETT/.test(await feil(U.LES['typeikon:']('sr|path|The Hunt'))));nede='';ok('og det går bra når nettet er tilbake',png.test(await U.LES['typeikon:']('sr|path|The Hunt')));
  // Tingene kodene gir
  V[SR+'index_min/en/items.json']=ord({1:{name:'Test Jade',icon:'icon/item/900001.png'},2:{name:'Credit',icon:'icon/item/2.png'},3:{name:'Rar Ting',icon:'../../x.png'},4:{name:'Credits',icon:'icon/item/9.png'},5:7});V[SR+'icon/item/900001.png']=V[SR+'icon/item/2.png']=PNG;spurt=[];
  ok('en ting på navnet',png.test(await i('sr|ting|testjade'))&&png.test(await i('sr|ting|credit'))&&await i('sr|ting|ukjent')===''&&await i('sr|ting|rarting')===''&&await i('sr|ting|constructor')==='',spurt);
  ok('bare navnet og nummeret blir liggende',fs.readFileSync(DIR+'/srting.json','utf8').endsWith('"N":{"testjade":"900001","credit":"2"}}'),fs.readFileSync(DIR+'/srting.json','utf8'));
  spurt=[];ok('listen hentes ikke igjen etter omstart',await lag().LES['typeikon:']('sr|ting|ukjent')===''&&!spurt.length,spurt);
  fs.writeFileSync(DIR+'/srting.json',JSON.stringify({t:1,N:{testjade:'900001'}}));delete V[SR+'index_min/en/items.json'];ok('er nettet borte, brukes den gamle listen',png.test(await lag().LES['typeikon:']('sr|ting|testjade')));
  // Nye karakterer
  nede='BUSY: game';ok('mens et spill er foran, lagres ingenting',/BUSY/.test(await feil(U.LES['srnye:']()))&&!fs.existsSync(DIR+'/srnye.json'));nede='';
  ok('bare den som kan leses sikkert, tas med',await T.LES['srnye:']()==='1');const N=lag().srnavn();ok('med element, Path og angrep',JSON.stringify(N[1003])===JSON.stringify(['Nyeste','Lightning','Finality',5,{'Basic ATK':['Last Blow'],'Finality Skill':['End Song']}])&&Object.keys(N).length===3,N);
  spurt=[];ok('høyst én gang i uka',await T.LES['srnye:']()==='0'&&!spurt.length,spurt);
  FAST[1003]=['Nyeste','Lightning','Finality',5,{Skill:['Fra MAYA']}];ok('det som står i MAYA, vinner',lag().srnavn()[1003][4].Skill[0]==='Fra MAYA');delete FAST[1003];
  for(const s of['','{','[]','{"N":{"1009":["X"],"__proto__":1,"1010":["Ok Navn","Ice","Finality",5,{"Skill":[7]}]}}']){fs.writeFileSync(DIR+'/srnye.json',s);ok('en skadet fil gir listen i MAYA: '+s.slice(0,12),Object.keys(lag().srnavn()).join()==='1001,1002',lag().srnavn())}
  // Brown Dust 2: karakterene, draktene og bildene av dem.
  const BD='/bruhnn/BD2ModManager/main/',dr=(character,costume,id,element='water',grade=5)=>({character,costume,id,element,grade}),W=Buffer.concat([Buffer.from('RIFF'),Buffer.alloc(4),Buffer.from('WEBP'),Buffer.alloc(40)]);
  V[BD+'src-tauri/data/characters.json']=ord({characters:[dr('Testina','Senere','000102'),dr('Testina','Første','000101'),dr('Prove','To id',['100201','060101'],'dark',3),dr('<b>','x','000301'),dr('Feil','Id','../x'),dr('Rar','Element','000401','stone'),null]});V[BD+'public/characters/standing/000101.webp']=W;V[BD+'public/characters/standing/000102.webp']=ord('<html>feil side</html>'.repeat(3));V[BD+'public/characters/elements/water-crystal.png']=PNG;
  const B=lag();ok('BD2: tomt før listen er hentet',B.LES['bdnavn:']()==='{}');nede='NETT: borte';ok('BD2: uten nett lagres ingenting',/NETT/.test(await feil(B.LES['bdnye:']()))&&B.LES['bdnavn:']()==='{}');nede='';
  ok('BD2: den eldste drakten først, og den første av to id-er',await B.LES['bdnye:']()==='1'&&B.LES['bdnavn:']()===JSON.stringify({Prove:[['To id','100201','Dark',3]],Testina:[['Første','000101','Water',5],['Senere','000102','Water',5]]}),B.LES['bdnavn:']());
  spurt=[];ok('BD2: høyst én gang i uka',await B.LES['bdnye:']()==='0'&&!spurt.length);fs.writeFileSync(DIR+'/bdnavn.json',JSON.stringify({...JSON.parse(fs.readFileSync(DIR+'/bdnavn.json','utf8')),t:Date.now()-7e8}));ok('BD2: uendret liste sier fra at ingenting er nytt',await B.LES['bdnye:']()==='0'&&spurt.length===1,spurt);
  ok('BD2: bildet',/^data:image\/webp;base64,/.test(await B.LES['bdbilde:']('000101'))&&await B.LES['bdbilde:']('000102')===''&&await B.LES['bdbilde:']('000999')===''&&/EINVAL/.test(await feil(B.LES['bdbilde:']('../000101'))));ok('BD2: elementet',png.test(await i('bd|element|Water'))&&await i('bd|element|Stone')==='');
  for(const s of['','[]','{"N":{"A":5,"B":[["x","1","Fire",5]]}}']){fs.writeFileSync(DIR+'/bdnavn.json',s);ok('BD2: en skadet fil er tom',B.LES['bdnavn:']()==='{}',B.LES['bdnavn:']())}
  fs.rmSync(DIR,{recursive:true,force:true});console.log(f+' feil');process.exit(f?1:0)})();
