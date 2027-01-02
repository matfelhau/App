// Tomme sider i Music, Clips, Torn og Live: merket og en overskrift, men aldri mens noe lastes. Alt er oppdiktet. Kjør etter build.py: node side/tommesider1-test.js
const fs=require('fs'),felles=fs.readFileSync(__dirname+'/nyere-test.js','utf8'),i=felles.indexOf('await Promise.all(['),AsyncF=Object.getPrototypeOf(async()=>{}).constructor;
// Siden er én modul. Her får prøven lese og sette det som er inne i den.
const kode=felles.slice(0,i).replace('(async()=>{const b','const b').replace("const SIDEN=fs.readFileSync(__dirname+'/index.html','utf8')","const HTML=fs.readFileSync(__dirname+'/index.html','utf8'),SL=HTML.lastIndexOf('</script>'),SIDEN=HTML.slice(0,SL)+'\\n;globalThis.INNE=s=>eval(s);\\n'+HTML.slice(SL)")+`
const LY={lytt:[['First Song','Glass Orchard',180,'Blue Hour'],['Skipped Song','Paper Tide',200,'Low Sun']],lister:[{id:'tom1',n:'Empty one',s:[],at:1}]},med=(o={},ny=40)=>{const d=data({[dag(ny)]:{Alfa:60},[dag(0)]:{Alfa:3}},{apps:sp('Alfa'),...LY,...o});d.days[dag(ny)].ly=[0,43200,170];d.days[dag(0)].ly=[1,43200,12];return d};
const[W,CS]=(process.env.VIS||'1400light').split(/(?<=\\d)(?=[a-z])/);
{const p=await apne(med(),'musikk',+W,1);await p.emulateMedia({colorScheme:CS});
 const i=f=>p.evaluate(s=>INNE(s),f),tom=async(navn,b,s='',k='',her=null)=>{await p.clock.runFor(900);const r=await p.evaluate(()=>{const T=[...document.querySelectorAll('#view .tms')];return{n:T.length,b:T[0]?.querySelector('b').textContent,s:T[0]?.querySelector('p')?.textContent||'',k:[...T[0]?.querySelectorAll('.bt')||[]].map(e=>e.textContent).join(),rett:document.documentElement.scrollWidth<=innerWidth}});ok(navn,r.n===1&&r.b===b&&(s.test?s.test(r.s):r.s===s)&&r.k===k&&r.rett,[r,her]);if(process.env.BILDER){await new Promise(r=>setTimeout(r,300));await p.screenshot({path:process.env.BILDER+'/'+navn.replace(/\\W/g,'-')+'-'+W+CS+'.png'})}};
 const ikke=async(navn,m)=>{await p.clock.runFor(200);const t=await p.t('#view');ok(navn,m.test(t)&&!await p.locator('#view .tms').count(),t)};
 // Music
 await i("store.days[Object.keys(store.days).at(-1)].ly=[];msHusk=[];muFane='muover';msPer='uke';msBak=0;draw()");await tom('musikk uke','No music this week',/^You last listened on 1\\d Nov\\.$/);
 await i("msPer='mnd';msBak=2;draw()");await tom('musikk bakover','No music in October','You last listened on 16 Nov.','Go to this month');await p.click('.tms .bt');ok('knappen går til denne måneden',await i('msBak')===0);
 await i("msPer='alt'");await p.gå('musikk/Glass%20Orchard');await i("arPer='mnd';arFane='o';draw()");await tom('artist periode','Nothing in this period',/^You last heard them on 1\\d Nov\\.$/);
 await p.gå('musikk/Nobody%20Here');await tom('artist ny','Nothing played yet','Play one of their songs, and your numbers show up here.');
 await p.gå('musikk/Nobody%20Here/album/Nothing');await ikke('album mens listen hentes',/looked up the artist/);
 await i("store.sjanger={...store.sjanger,[sjNokkel('Nobody Here')]:[Date.now(),[],0,'']};draw()");await tom('album ukjent','No songs yet','Play a song from this album, and it shows up here.');
 await i("store.sjanger={};draw()");await p.gå('musikk/Glass%20Orchard');await i("arFane='om';draw()");await ikke('artist om mens den hentes',/About/);
 await i("store.sjanger={[sjNokkel('Glass Orchard')]:[Date.now(),[],0,'']};draw()");await tom('artist om','Nothing to read','MAYA found nothing about this artist.');
 await i("arFane='o'");await p.gå('musikk//tom1');await tom('spilleliste','No songs yet','Copy songs in Spotify, and paste them here with Ctrl + V.');ok('bare én Add songs',await p.locator('#view [data-do=lstflere]').count()===1);
 // Bare en sang som ble hoppet over
 await i("for(const d of Object.values(store.days))d.ly=[];store.days[Object.keys(store.days).sort().at(-1)].ly=[1,43200,12];msHusk=[];muFane='muhist'");await p.gå('musikk');await tom('historikk','No songs yet','A song counts when you have listened for 30 seconds.');
 await p.gå('musikk/Paper%20Tide');await i("arPer='alt';arFane='s';draw()");await tom('artist sanger','No songs yet','A song counts when you have listened for 30 seconds.');
 // Clips
 await i("store.opptak={paa:false};OQL=null;oqFeil='';SB=null;oqHent=true;sbHenter=true");await p.gå('clips');await i("OQL=null;SB=null;oqFeil='';draw()");await ikke('opptak av, mens listen leses',/disabled recording/);
 await i("OQL=[];SB=[];draw()");await tom('opptak av','Recording is off','Turn it on, and your clips show up here.','Open Settings');
 await i("store.opptak={paa:true};OQL=null;oqFeil='the file is locked';draw()");await tom('klipp feil','Your clips can’t be read right now','The file is locked');
 await i("oqFeil='';draw()");await ikke('klipp mens de leses',/Looking for your clips/);
 // Torn
 await i("tnHar=true;tnHenter=true;tnNeste=Date.now()+3e6;tnD=null;tnFeil=''");await p.gå('torn');await i("tnFeil='';draw()");await ikke('Torn mens tallene hentes',/Waiting for the first numbers/);
 await i("tnFeil='stengt';draw()");await tom('torn feil','No numbers from Torn','Torn’s API is closed right now.');ok('Try again står én gang',await p.locator('[data-do=tnigjen]').count()===1);
 // Live
 await i("store.strom={L:[]}");await p.gå('spill');await p.evaluate(()=>document.querySelector('[data-do=sfane][data-id=ko]').click());await p.clock.runFor(300);await i("koVis='live';draw()");await tom('live','No streamers yet','Add someone to see when they are live.');ok('bare én knapp for å legge til',await p.locator('[data-do=stny]').count()===1);
 await p.context().close()}
ok('ingen feil på siden',!errs.length,errs);await b.close();console.log(pass,'ok',feil,'feil');process.exit(feil?1:0)`;
new AsyncF('require','__dirname','process',kode)(require,__dirname,process);
