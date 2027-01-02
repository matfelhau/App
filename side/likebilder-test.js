// «Keep this one» sletter bare bildene du så, også når flere blir lest ferdig mens vinduet er åpent. Alt er oppdiktet. Kjør etter build.py: node side/likebilder-test.js
const kilde=require('fs').readFileSync(__dirname+'/gachafolk-test.js','utf8').replace(/\r\n/g,'\n'),a=kilde.indexOf('b=await chromium.launch();'),AsyncF=Object.getPrototypeOf(async()=>{}).constructor;if(a<0)throw Error('fant ikke stedet i gachafolk-test.js');
const foer=new Function('require','__dirname','process',kilde.slice(0,a)+'`;return kode')(require,__dirname,process);
const kode=foer+String.raw`
b=await chromium.launch();
const p=await apne(D(),{hash:'clips/screenshots'});await p.vent(300);
const I=n=>String(n).repeat(16),r=await p.e("(()=>{const m=['0123456789abcdef',[50,50,50],90],R=[1,2,3].map(n=>({id:String(n).repeat(16),n:'Valheim',t:Date.now()-36e5+n*1e4,b:9}));SBV=R;SBLM.clear();SBLM.set(R[0].id,[...m.slice(0,2),200]);SBLM.set(R[1].id,m);SBLDO.sbllik();const foer=document.querySelectorAll('#sblv figure').length;SBLM.set(R[2].id,m);sblKnappNy();sblRad();SBLDO.sblbehold(R[0].id);const I=sblBort?.I;undone?.();SBV=R;$('dlg').close();SBV=R;sblKnappNy();const E=sblG[0]?.L.length;return JSON.stringify([foer,I,E])})()").then(JSON.parse);
ok('vinduet viste to, og bare det andre av dem slettes',r[0]===2&&r[1]?.join()===I(2),r);await p.vent(200);
ok('når vinduet er lukket, er det tredje med i gruppen',r[2]===3,r);ok('ingen feil',!p.feil.length,p.feil);await p.context().close();
await b.close();console.log(pass+' ok '+feil+' feil');process.exit(feil?1:0);`;
new AsyncF('require','__dirname','process',kode)(require,__dirname,process).catch(e=>{console.error('FAIL',e.stack.slice(0,1200));process.exit(1)});
