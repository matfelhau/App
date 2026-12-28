/* Skjult spill med nytt navn og forsinket kopiering fra Music. Alt kjører mot oppdiktede data og en egen utklippstavle. */
const fs=require('fs'),{chromium}=require(process.env.PLAYWRIGHT||'playwright'),{rolig}=require('./testhjelp.js');
const mock=fs.readFileSync(__dirname+'/test.js','utf8').split('const mock=')[1].split('const D=')[0].trim().replace(/;$/,'');
const fil='~/AppData/Local/AltMulig/app/data.json',dag='2026-12-28',s=+new Date(dag+'T08:00:00+01:00'),m=720;
const data={v:1,imported:true,links:[],hide:[],apps:{zyq2:{c:'Spill'},Alfa:{c:'Spill'}},days:{[dag]:{a:{zyq2:m},h:Array.from({length:24},(_,i)=>i>=8&&i<20?60:0),ai:[]}},sess:[{n:'zyq2',s,e:s+m*6e4,m}]};
let feil=0;const ok=(n,v,t='')=>{if(!v)feil++;console.log(v?'ok   ':'FAIL ',n,v?'':t)};
(async()=>{const b=await chromium.launch(),temp=require('path').join(__dirname,'navnkopi-'+process.pid+'.html');try{
  const c=await b.newContext({timezoneId:'Europe/Oslo'}),p=await c.newPage();p.on('pageerror',e=>ok('ingen sidefeil',false,e.message));
  await p.addInitScript('('+mock+')('+JSON.stringify({__own:1,[fil]:JSON.stringify(data)})+')');
  rolig(p);await p.clock.install({time:s+13*36e5});
  const h=fs.readFileSync(__dirname+'/index.html','utf8'),i=h.lastIndexOf('</script>');
  fs.writeFileSync(temp,h.slice(0,i)+';globalThis.INNE=s=>eval(s);'+h.slice(i));
  await p.goto(require('url').pathToFileURL(temp).href);await p.clock.runFor(1500);
  const les=f=>p.evaluate(s=>INNE('('+s+')()'),f.toString());
  await les(()=>{BDO.bskjul('zyq2');pcNavnSett('zyq2','Zyqwer Two');location.hash='spill/zyq2'});await p.clock.runFor(400);
  const navn=()=>les(()=>[$('head').querySelector('h1').textContent,faNavn({h:'spill/zyq2'})[0],visX(medNavn('zyq2'))]);
  const N=await navn();ok('overskrift og fane skjuler spillet',N.every(n=>n==='Hidden game'),N);
  const filter=await les(()=>{const før=[page,sideNavn,bvalg];try{page='spill';sideNavn='';bvalg='skjult';return [faNavn({h:'spill/zyq2'})[0],medSkjulte(()=>visX(medNavn('zyq2')))]}finally{[page,sideNavn,bvalg]=før}});
  ok('bare listen viser navnet når skjulte spill er framme',filter[0]==='Hidden game'&&filter[1]==='Zyqwer Two',filter);
  const filnavn=()=>les(async()=>{const skriv=desk.fs.writeFile;let navn;desk.fs.writeFile=async f=>{if(f.startsWith('bilde:'))navn=f};try{await DO.kortbilde('zyq2');return navn}finally{desk.fs.writeFile=skriv}});
  const F=await filnavn();ok('lagret kort røper ikke navnet',/^bilde:Hidden game/.test(F),F);
  await les(()=>{store.skjulte=[];draw()});const A=await navn();ok('visning av spillet igjen bruker det nye navnet',A.every(n=>n==='Zyqwer Two'),A);
  ok('synlig spill beholder sitt opprinnelige filnavn',await filnavn()==='bilde:zyq2');
  ok('samme måling og spillnøkkel',await les(()=>store.days['2026-12-28'].a.zyq2===720&&store.apps.zyq2.navn==='Zyqwer Two'));
  const R=await les(async()=>{
    let svar,klar,tekst=[];const les=desk.fs.readFile,id='a'.repeat(22);
    Object.defineProperty(navigator,'clipboard',{value:{writeText:async t=>tekst.push(t)}});
    desk.fs.readFile=async f=>f.startsWith('sanglenker:')?'[null]':new Promise(r=>{svar=r;klar()});
    try{for(const valg of ['lukket','byttet','endret','kopier']){
      const l={n:'Test',s:[['A','B','C',30]]};lstKoble(l);const venter=new Promise(r=>klar=r),b=$('lstc'),arbeid=b.onclick({currentTarget:b});await venter;
      if(valg==='lukket')$('dlg').close();
      if(valg==='byttet'){ $('dlg').close();lstKoble(l) }
      if(valg==='endret')l.s[0][0]='Ny';
      svar(id);await arbeid;$('dlg').close();tekst.push(valg)
    }
    lstKoble({n:'To klikk',s:[['A','B','C',30]]});const b=$('lstc'),start=async()=>{const venter=new Promise(r=>klar=r),arbeid=b.onclick({currentTarget:b});await venter;return {svar,arbeid}};
    const a=await start(),ny=await start();a.svar(id);await a.arbeid;tekst.push(b.disabled);ny.svar('b'.repeat(22));await ny.arbeid;return tekst}finally{desk.fs.readFile=les}
  });
  ok('bare bestillingen som fremdeles gjelder kopierer',R.join('|')==='lukket|byttet|endret|https://open.spotify.com/track/'+'a'.repeat(22)+'|kopier|true|https://open.spotify.com/track/'+'b'.repeat(22),R);
}finally{await b.close();if(fs.existsSync(temp))fs.unlinkSync(temp)}process.exitCode=feil?1:0})().catch(e=>{console.error(e);process.exitCode=1});
