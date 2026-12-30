// Hvordan MAYA finner spillene: disk som er koblet fra, butikk som er slått av, spor etter et spill som er borte, verktøy fra Steam, og nettet som er nede. Alt er oppdiktet. Kjør etter build.py: node side/spillfinn-test.js
const P=require('./testhjelp.js').les('bibpanel-test.js'),AsyncF=Object.getPrototypeOf(async()=>{}).constructor,i=P.indexOf('\n// Panelet\n');
const NY=String.raw`
{const h=fs.readFileSync(__dirname+'/index.html','utf8').replace(/\r/g,''),j=h.lastIndexOf('</script>'),SIDE=h.slice(0,j)+';globalThis.INNE=s=>eval(s);'+h.slice(j),ny=b.newContext.bind(b);b.newContext=async o=>{const c=await ny(o);await c.route(u=>u.pathname.endsWith('/index.html'),r=>r.fulfill({contentType:'text/html; charset=utf-8',body:SIDE}));return c}}
const inne=(p,f,a)=>p.evaluate(([f,a])=>INNE('('+f+')')(a),[f.toString(),a]);
const har=async(p,n)=>(await navn(p)).includes(n),disk=(...D)=>({k:'i',cpu:'c',gpu:'g',ram:32,up:1,disks:D.map(n=>({n,f:100,s:500}))}),C={b:'Steam',n:'Celeste',d:'C:\\s\\Celeste',id:'504230',gb:1,s:'ok'},R={b:'Steam',n:'Ragnarock',d:'D:\\s\\Ragnarock',id:'1345820',gb:2,s:'ok'};
// En ekstern disk kobles fra og til. Filene som sier hvilke spill Steam har der, ligger på disken selv, så listen fra Windows mangler dem.
{const p=await bib({foer:{}});await p.send(disk('C:','D:'));await p.send({k:'b',l:[...L,C,R]});await p.vent();ok('alt er med mens disken står i',await har(p,'Ragnarock')&&await har(p,'Terraria'));
 await p.send(disk('C:'));await p.send({k:'b',l:[C]});await p.vent();
 const st=n=>inne(p,n=>{const x=bibliotek().find(x=>x.n===n);return x&&[x.s,ikkeT(x),/Install/.test(spillKnapp(x)),x.v?.id,bildeSteam(x)?.id||'']},n);
 let r=await st('Ragnarock');ok('spillet du ikke har spilt, er ikke glemt',r&&r[0]==='borte'&&r[1]==='Drive not connected',r);ok('og beholder bildet sitt',r?.[4]==='1345820',r);
 r=await st('Terraria');ok('et spill med timer sier det samme, og tilbyr ikke å installere det på nytt',r&&r[1]==='Drive not connected'&&!r[2],r);
 await p.reload();await p.vent();await p.send({k:'b',l:[C]});await p.send(disk('C:'));await p.vent();r=await st('Ragnarock');ok('også etter en omstart med disken fra',r&&r[1]==='Drive not connected',r);
 await p.send(disk('C:','D:'));await p.send({k:'b',l:[...L,C,R]});await p.vent();r=await st('Ragnarock');ok('disken er tilbake, og spillet er klart',r&&r[0]==='ok',r);
 await p.send({k:'b',l:[...L,C]});await p.vent();ok('avinstallert mens disken står i: borte',!await st('Ragnarock'),await st('Ragnarock'));await p.close()}
// Listen kan komme før diskene
{const p=await bib({foer:{}});await p.send({k:'b',l:[C]});await p.vent();await p.send(disk('C:','D:'));await p.vent();ok('avinstallert mens MAYA var lukket: borte når diskene er kjent',!await inne(p,()=>bibliotek().some(x=>x.n==='Hades II'&&x.k.length)));await p.close()}
// Spill uten butikk: Windows husker dem etter at mappen er borte
{const p=await bib({foer:{}}),V={k:'x',l:[],r:[{p:'D:\\Riot Games\\VALORANT\\live',n:'VALORANT'}]};await p.send(disk('C:','D:'));await p.send(V);await p.vent();ok('VALORANT er med',await har(p,'VALORANT'));
 const st=()=>inne(p,()=>{const x=bibliotek().find(x=>x.n==='VALORANT');return x&&[x.s,ikkeT(x)]});
 await p.send(disk('C:'));await p.send({k:'x',l:[],r:[{...V.r[0],u:1}]});await p.vent();let r=await st();ok('disken er fra: det står, og ikke at det er klart',r?.[1]==='Drive not connected',r);
 await p.send(disk('C:','D:'));await p.send({k:'x',l:[],r:[{...V.r[0],u:1}]});await p.vent();r=await st();ok('mappen er slettet: spillet er borte fra Library',!r,r);await p.close()}
// Steam er slått av i Settings. Windows har også en egen liste over de samme spillene.
{const p=await bib({foer:{},butikkerAv:['Steam'],days:{},apps:{}});await p.send({k:'x',l:[],r:[{p:'D:\\s\\steamapps\\common\\Celeste',n:'Celeste'}]});await p.send({k:'b',l:[{...C,d:'D:\\s\\steamapps\\common\\Celeste'}]});await p.vent();const N=await inne(p,()=>bibliotek().map(x=>x.n));ok('butikken er av: spillene kommer ikke inn igjen en annen vei',!N.includes('Celeste'),N);await p.close()}
// Et verktøy fra Steam er ikke et spill
{const p=await bib({foer:{}}),t=b=>p.send({k:'t',n:'CrosshairX',p:'D:\\SteamLibrary\\steamapps\\common\\Crosshair X\\CrosshairX.exe',d:'Crosshair X',t:'',i:0,b,u:0});await p.send({k:'b',l:[...L,{b:'Steam',n:'Crosshair X',d:'D:\\SteamLibrary\\steamapps\\common\\Crosshair X',id:'1366800',gb:1,s:'ok'},{b:'Steam',n:'Celeste Soundtrack',d:'D:\\s\\steamapps\\common\\Celeste Soundtrack',id:'12',gb:0,s:'borte'},{b:'Steam',n:'Valheim Dedicated Server',d:'D:\\s\\steamapps\\common\\Valheim dedicated server',id:'896660',gb:1,s:'ok'}]});
 for(const b of[100,105,110])await t(b),await p.clock.runFor(5e3);await p.vent();const r=await inne(p,()=>[playing()?.n||'',store.apps['Crosshair X']?.c,bibliotek().map(x=>x.n)]);ok('Crosshair X teller ikke som et spill som er åpent',r[0]===''&&r[1]==='Annet',r.slice(0,2));ok('verktøy, lydspor og servere står ikke i Library',!r[2].some(n=>/Crosshair|Soundtrack|Server/.test(n)),r[2]);
 await inne(p,()=>{store.apps['Crosshair X']={c:'Spill',u:1}});await t(115);await p.clock.runFor(5e3);ok('har du selv sagt at det er et spill, gjelder det',await inne(p,()=>catOf('Crosshair X'))==='Spill');await p.close()}
// Events uten nett
{const p=await bib({foer:{},apps:{...apps,'Genshin Impact':{c:'Spill'}},days:{...days,[nk(1)]:dg({'Genshin Impact':95})}});await p.til('events');await p.vent();await p.clock.runFor(2e3);await p.vent();const t=await p.textContent('.evlr');ok('uten nett: siden sier det, og leter ikke for alltid',/Couldn’t get the dates/.test(t)&&!/Looking/.test(t),t);await p.close()}
// Et spill er foran, og Windows merker det før siden: da spørres det ikke om og om igjen
{const p=await bib({foer:{},apps:{...apps,'Genshin Impact':{c:'Spill'}},days:{...days,[nk(1)]:dg({'Genshin Impact':95})}});await inne(p,()=>{globalThis.__spurt=0;const les=desk.fs.readFile;desk.fs={...desk.fs,readFile:async(f,...a)=>{if(String(f).startsWith('spillnytt:')){__spurt++;throw Error('BUSY: game')}return les(f,...a)}}});await p.til('events');await p.vent();for(let k=0;k<40;k++){await p.clock.runFor(100);await p.vent()}const n=await p.evaluate(()=>__spurt);ok('Events mens et spill er foran: spør høyst to ganger på fire sekunder',n>0&&n<=2,n);await p.close()}
// Windows svarer ikke en gang iblant når listen leses på nytt
{const p=await bib({foer:{}});await p.send(disk('C:','D:'));await p.send({k:'x',l:[],r:[{p:'D:\\Riot Games\\VALORANT\\live',n:'VALORANT'}],i:[]});await p.vent();await p.send({k:'x',l:[],r:[],f:'Access denied'});await p.vent();ok('listen kunne ikke leses: spillene blir stående',await har(p,'VALORANT'));await p.close()}
`;
new AsyncF('require','__dirname','process',KODE())(require,__dirname,process).catch(e=>{console.log('FAIL',e.stack.slice(0,900));process.exit(1)});
function KODE(){return new Function('require','__dirname','process',P.slice(0,i)+'`;return kode')(require,__dirname,process)+NY+"\nok('ingen feil på siden',!errs.length,errs);console.log(pass+' ok '+fail+' feil');await b.close();process.exit(fail?1:0)"}
