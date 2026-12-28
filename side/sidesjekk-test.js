// Funnene fra gjennomgangen av alle sidene 28.12.2026 (samordning/sidesjekk-2812.md): League, Library, Clips, siden for et spill og boksen etter en økt. Kjør etter build.py: node side/sidesjekk-test.js [mappe for bilder]
// Verktøyene er de samme som i veiene-test.js: MAYA i programmets egen utforming, med oppdiktede data.
const kilde=require('fs').readFileSync(__dirname+'/veiene-test.js','utf8'),slutt=kilde.indexOf('\n',kilde.indexOf('const lukk='))+1,AsyncF=Object.getPrototypeOf(async()=>{}).constructor;
const kode=kilde.slice(0,slutt)+`
const mappe=process.argv[2],bilde=async(p,n)=>{if(mappe)await p.screenshot({path:mappe+'/ss-'+n+'.png'})};
b=await chromium.launch();
await Promise.all([
async()=>{ // Boksen etter en økt: plassen sier hva den er en plass i, og dager på rad sier at det gjelder alle spill
  const S=[...Array.from({length:7},(_,i)=>({n:'Valheim',s:kl(i+1,'18:00'),e:kl(i+1,'18:00')+(80+i)*6e4,m:80+i})),{n:'Valheim',s:kl(0,'20:00'),e:kl(0,'20:40'),m:40}].sort((a,b)=>a.s-b.s);
  const D=data({sess:S,oktrute:['rad'],league:undefined});
  for(const w of[420,1000,1440]){const p=await apne(D,{hash:'oversikt',w}),t=await p.evaluate(()=>document.querySelector('.okt')?.innerText||'');ok('plassen er skrevet helt ut ved '+w,/8th longest of 8 this month/.test(t),t);ok('og er ikke grønn når den ikke er blant de tre lengste',!await p.locator('.okt h2 .d.up').count());ok('dager på rad gjelder alle spill ved '+w,/Days in a row, any game/.test(t),t);
    ok('ingenting er kuttet ved '+w,await p.evaluate(()=>[...document.querySelectorAll('.okt h2,.okt h2 .d,.okb .m')].every(e=>e.scrollWidth<=e.clientWidth+1||getComputedStyle(e).display==='inline')));await bilde(p,'okt-'+w);await p.context().close()}
  const q=await apne(data({sess:S.map((x,i)=>i===7?{...x,m:200,e:x.e}:x)}),{hash:'oversikt'});ok('den lengste er grønn',await q.locator('.okt h2 .d.up').textContent().catch(()=>'')==='Longest this month');await q.context().close()},
async()=>{ // League: Won er dager, ikke uker
  const p=await apne(data({league:{lag:['Valheim','Hades II','Genshin Impact'],uke:'2026-12-28',hist:[{u:'2026-12-21',m:'Valheim',L:['Valheim','Hades II','Genshin Impact']}]}}),{hash:'challenges',ls:{'altmulig-fane':'league'}});const H=await p.evaluate(()=>[...document.querySelectorAll('.lgta th')].map(e=>e.textContent));ok('kolonnen heter Days won',H.includes('Days won')&&!H.includes('Won'),H);await bilde(p,'league');await p.context().close()},
async()=>{ // Alle undersidene har stedet sitt i menyen, i alle formene av den
  for(const meny of['liste','fliser','ikoner','topp']){const p=await apne(data(meny==='liste'?{}:{meny}));for(const h of['klippvis/klipp001','hylle/x','ferdig','jakten','kveld/'+dag(1)]){await p.evaluate(h=>location.hash=h,h);await p.vent(300);const s=await p.evaluate(()=>[...document.querySelectorAll('#nav [aria-current=page]')].map(e=>e.textContent.trim())),side=await p.e('page');if(h.startsWith(side))ok(meny+': '+side+' er merket i menyen',s.length===1,[side,s]);if(h.startsWith('klippvis')){ok(meny+': et klipp hører til Games',side==='klippvis'&&/^Games/.test(s[0]||''),[side,s]);if(meny==='liste')await bilde(p,'klipp')}}await p.context().close()}},
].map(f=>f().catch(e=>ok('krasj',false,e.stack))));
await b.close();fs.unlinkSync(HTML);console.log(pass+' ok '+feil+' feil');process.exit(feil?1:0);`;
new AsyncF('require','__dirname','process','console',kode)(require,__dirname,process,console);
