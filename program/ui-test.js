// Bruker den ferdig installerte appen på Windows slik Mathias gjør: hver side, tre størrelser, tre slags data, og knappene.
// Kjør fra program/ på Windows, med appen installert: PLAYWRIGHT=playwright-core node ui-test.js
const{_electron}=require(process.env.PLAYWRIGHT||'playwright-core'),fs=require('fs'),path=require('path'),os=require('os'),{execSync}=require('child_process');
const L=process.env.LOCALAPPDATA,EXE=path.join(L,'Programs','alt-mulig','Alt mulig.exe'),APP=path.join(L,'AltMulig','app'),NED=path.join(os.homedir(),'Downloads'),BIL=path.resolve('bilder-ui');
fs.mkdirSync(BIL,{recursive:true});fs.mkdirSync(APP,{recursive:true});
let feil=0;const bra=[],ok=(n,c,x='')=>{if(!c)feil++;if(c)bra.push(`${n}${x===''?'':` (${x})`}`);else console.log(`::error::FEIL ${n} ${String(x).slice(0,400)}`)},wait=ms=>new Promise(r=>setTimeout(r,ms)),until=async(f,ms=15000)=>{for(let t=0;t<ms;t+=250){try{if(await f())return true}catch{}await wait(250)}return false};
const sh=c=>{try{return execSync(c,{encoding:'utf8',stdio:['ignore','pipe','ignore']})}catch{return''}},p2=n=>String(n).padStart(2,'0'),dag=k=>{const d=new Date;d.setDate(d.getDate()-k);return`${d.getFullYear()}-${p2(d.getMonth()+1)}-${p2(d.getDate())}`};
const CHROME='C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
function data(slag){
  const s={v:1,days:{},sess:[],apps:{},links:[],hide:[],off:false,imported:true};if(slag==='tom')return s;
  const spill=[['Spill med ekte ikon',300,CHROME],['Alt mulig-spillet',120,EXE],['Slettet spill',60,'C:\\Finnes\\ikke\\spill.exe'],['Uten sti',30],['S.T.A.L.K.E.R. 2: Heart of Chornobyl Ultimate Collectors Edition',1250],['原神',11],['<b>Fet & "rar"</b>',12],['Rett under',9.9]];
  if(slag==='mye')for(let i=0;i<60;i++)spill.push([`Spill nummer ${i+1}`,2+i*3]);
  for(const[n,t,p]of spill){s.apps[n]={c:'Spill',...(p?{p}:{})};const K=Math.min(slag==='mye'?400:40,Math.max(1,Math.ceil(t/3)));for(let k=0;k<K;k++){const d=s.days[dag(k+1)]||={a:{},h:Array(24).fill(0),ai:[]};d.a[n]=t*60/K;const st=Date.now()-(k+1)*864e5;s.sess.push({n,s:st,e:st+t*6e4*60/K,m:t*60/K})}}
  // Cards viser året vi er i, og et kort kan lagres fra ti timer. De første ukene i året er spillene derfor også spilt i dag.
  if(dag(0).slice(0,4)!==dag(40).slice(0,4))s.days[dag(0)]={a:Object.fromEntries(spill.map(([n,t])=>[n,Math.min(900,t*60)])),h:Array(24).fill(0),ai:[]};
  s.sess.sort((a,b)=>a.s-b.s);s.links=[{id:'a1',n:'Et ganske langt navn på en snarvei som ikke får plass',u:'https://example.com/',g:'Spillkveld'},{id:'a2',n:'Mappe',u:'C:\\Windows',g:'Spillkveld'}];return s;
}
const stopp=()=>sh('taskkill /F /T /IM "Alt mulig.exe"');
async function start(slag){stopp();await wait(1500);if(slag)fs.writeFileSync(path.join(APP,'data.json'),JSON.stringify(data(slag)));const a=await _electron.launch({executablePath:EXE,args:[]}),p=await a.firstWindow();p.on('pageerror',e=>ok(`feil på siden (${slag})`,false,e.message));await p.waitForSelector('h1');await wait(2500);return[a,p]}
const SIDER=['oversikt','spill','pc-tid','okter','samlekort','snarveier','challenges','innstillinger'];
(async()=>{
  for(const slag of['tom','lite','mye']){
    const[a,p]=await start(slag);
    for(const[w,h]of[[1400,940],[900,650],[420,560]]){
      await a.evaluate(({BrowserWindow},[w,h])=>BrowserWindow.getAllWindows()[0].setSize(w,h),[w,h]);await wait(500);
      for(const v of SIDER){await p.evaluate(v=>location.hash=v,v);await wait(v==='samlekort'?900:250);
        const m=await p.evaluate(()=>{for(const c of document.querySelectorAll('.col'))c.style.width=0;/* usynlige felt for pekeren, klippes av siden */const e=document.querySelector('main');return[document.documentElement.scrollWidth-innerWidth,e.scrollWidth-e.clientWidth,document.querySelector('h1').textContent]});if(m[0]>0||m[1]>0)ok(`${slag} ${w} ${v} får plass i bredden`,false,m);
        await p.screenshot({path:path.join(BIL,`${slag}-${w}-${v}.jpg`),type:'jpeg',quality:70})}
    }
    ok(`alle sider åpnes, ${slag} data`,true);
    if(slag==='lite'){
      await a.evaluate(({BrowserWindow})=>BrowserWindow.getAllWindows()[0].setSize(1400,940));await p.evaluate(()=>location.hash='samlekort');await wait(1200);
      // Hvor lenge kortene står grå når siden åpnes: ett bilde etter hver tid.
      await p.evaluate(()=>location.hash='pc-tid');await wait(1500);{const t0=Date.now();await p.evaluate(()=>location.hash='samlekort');for(const ms of[250,700,1500,3000]){await wait(Math.max(0,ms-(Date.now()-t0)));const er=Date.now()-t0;await p.screenshot({path:path.join(BIL,`kort-${ms}.jpg`),type:'jpeg',quality:60});console.log('::notice::kortbildet '+ms+' er tatt etter '+er+' ms')}}
      // Datoene til Events og prisene til Wishlist, mot de ekte tjenerne, når utgaven har dem.
      const kjerne=fs.readFileSync(require('path').join(__dirname,'src/core.js'),'utf8'),hent=v=>p.evaluate(v=>claude.use('desktop').then(d=>d.fs.readFile(v,'utf8')).then(t=>JSON.parse(t)).catch(e=>e.message),v);
      if(kjerne.includes("'spillnytt:'"))for(const k of['gi','sr','zz','nte']){const R=await hent('spillnytt:'+k);ok('ekte nyheter fra '+k,Array.isArray(R)&&R.length>0&&R.every(x=>x.n&&x.t>0&&!/<[a-z]/i.test(x.x)),Array.isArray(R)?R.length+' stykker, den nyeste '+new Date(Math.max(...R.map(x=>x.t))).toISOString().slice(0,10):R)}
      if(kjerne.includes("'steampris:'")){const R=await hent('steampris:1145350,570,1091500');ok('ekte priser fra Steam',Array.isArray(R)&&R.length===3&&R.some(x=>x.p>0)&&R.some(x=>x.g===1),JSON.stringify(R));// Prøvemiljøet sperrer butikken i hosts, så testbildene ikke viser ekte spillbilder. Sperren tas bort bare mens søket prøves.
        const HO=path.join(process.env.windir,'System32/drivers/etc/hosts'),sperre=fs.readFileSync(HO,'utf8');fs.writeFileSync(HO,sperre.split('\n').filter(l=>!/ store\.steampowered\.com/.test(l)).join('\n'));sh('ipconfig /flushdns');await a.evaluate(({session})=>session.defaultSession.clearHostResolverCache()).catch(()=>{});await wait(1500);
        let Q=await hent('steamsok:hades');if(!Array.isArray(Q)){await wait(8e3);Q=await hent('steamsok:hades')}fs.writeFileSync(HO,sperre);sh('ipconfig /flushdns');
        ok('ekte søk hos Steam',Array.isArray(Q)&&Q.length>0,JSON.stringify(Q).slice(0,200))}
      const ik=async f=>p.evaluate(f=>claude.use('desktop').then(d=>d.fs.readFile('storikon:'+f)).then(async u=>{if(!u)return 0;const i=new Image;i.src=u;await i.decode();return i.naturalWidth}).catch(e=>e.message),f);
      const b=await ik(CHROME);ok('stort ikon fra Chrome',b>=128,b);const b2=await ik(EXE);ok('stort ikon fra appen selv',b2>=128,b2);ok('tomt ikon når filen er borte',await ik('C:\\Finnes\\ikke\\spill.exe')===0);const lite=f=>p.evaluate(f=>claude.use('desktop').then(d=>d.fs.readFile('ikon:'+f)),f);ok('ikke blankt Windows-ikon på avinstallert spill',await lite('C:\\Finnes\\ikke\\spill.exe')==='');{const l=await lite(CHROME);ok('lite ikon fra Chrome er ikke det blanke',l.length>2e3,l.length)};
      // Kortet skal lagres med spillnavnet, også når navnet har tegn Windows ikke godtar.
      // Knappene står i det store kortet.
      // Valgene for kortet ligger i menyen på høyreklikk.
      const valg=async(navn,t)=>{await p.keyboard.press('Escape');await wait(300);if(await p.locator('.kst1').count()){if(await p.isVisible('#kst'))await p.keyboard.press('Escape');await p.evaluate(n=>[...document.querySelectorAll('[data-do=kort]')].find(e=>e.dataset.id===n)?.click(),navn);await wait(700);await p.hover('.kv .big');await p.click('.kst1');await wait(500);return p.click(t==='Copy card'?'#kst [data-do=kortkopi]':'#kst [data-do=kortbilde]')}
        const h=await p.evaluateHandle(n=>[...document.querySelectorAll('.ks [data-id]')].find(e=>e.dataset.id===n&&e.offsetWidth),navn);await h.asElement().click({button:'right'});await wait(400);await p.click('#smeny button:has-text("'+t+'")',{timeout:8000});await wait(300)};
      for(const[navn,fil]of[['Spill med ekte ikon','Card Spill med ekte ikon.png'],['<b>Fet & "rar"</b>','Card bFet & rarb.png'],['原神','Card 原神.png']]){
        await valg(navn,'Save as image');/* Fra og med det andre året står året i navnet på filen. */const aar=' '+new Date().getFullYear()+'.png',finn=()=>[fil,fil.replace(".png",aar)].map(x=>path.join(NED,x)).find(x=>fs.existsSync(x)),der=await until(()=>!!finn()),f=finn();let str='';if(der){const d=fs.readFileSync(f);str=`${d.readUInt32BE(16)}x${d.readUInt32BE(20)}, ${d.length} byte`;fs.copyFileSync(f,path.join(BIL,`lagret-${navn==='原神'?'kinesisk':navn[0]==='<'?'rart':'vanlig'}.png`))}
        ok(`lagre som bilde: ${fil}`,der,str||fs.readdirSync(NED).join())}
      {sh('powershell -NoProfile -Command "Set-Clipboard x"');await valg('原神','Copy card');let k='';ok('kortet ligger på utklippstavlen i Windows',await until(()=>{k=sh('powershell -NoProfile -STA -Command "Add-Type -A System.Windows.Forms;$b=[Windows.Forms.Clipboard]::GetImage();if($b){$b.Width.ToString()+[char]120+$b.Height}"').trim();return/^\d{3,}x\d{3,}$/.test(k)},20000),k+' '+await p.textContent('#msg'));await valg('原神','Save as image');await wait(1500)}
      ok('melding om lagret kort',/in Downloads/.test(await p.textContent('#msg')),await p.textContent('#msg'));await p.keyboard.press('Escape');await wait(400);
      await p.evaluate(()=>{sessionStorage.setItem('altmulig-idel','alle');location.hash='innstillinger'});await wait(300);
      await p.click('[data-do=export]');ok('lagre en kopi',await until(()=>fs.readdirSync(NED).some(n=>/^MAYA \d.*json$/.test(n))));
      const kjor=()=>sh('reg query HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Run'),før=/Alt mulig/i.test(kjor());await p.click('#login');await wait(1200);const etter=/Alt mulig/i.test(kjor());ok('start med Windows slås av og på',før!==etter,`${før} ${etter}`);await p.click('#login');await wait(800);ok('start med Windows settes tilbake',/Alt mulig/i.test(kjor())===før);
      await p.click('[data-do=theme][data-id=dark]');await wait(700);await p.screenshot({path:path.join(BIL,'mork-innstillinger.jpg'),type:'jpeg',quality:70});await p.evaluate(()=>location.hash='samlekort');await wait(700);await p.screenshot({path:path.join(BIL,'mork-samlekort.jpg'),type:'jpeg',quality:70});await p.evaluate(()=>{sessionStorage.setItem('altmulig-idel','alle');location.hash='innstillinger'});await wait(200);await p.click('[data-do=theme][data-id=system]');
      await p.click('[data-do=check]');ok('se etter ny versjon svarer',await until(async()=>/latest version|is ready/.test(await p.textContent('#msg'))),await p.textContent('#msg'));
      // Snarvei til et program i Start-menyen
      await p.evaluate(()=>location.hash='snarveier');await wait(300);let prog='';if(await p.locator('#head [data-do=newlink]').count()){await p.click('#head [data-do=newlink]');const forslag=await p.evaluate(()=>[...document.querySelectorAll('#sa option')].map(o=>o.value));ok('finner programmer i Start',forslag.length>5,forslag.length);prog=['Notepad','Character Map','Paint'].find(n=>forslag.includes(n))||forslag[0];await p.fill('#lu',prog);await p.click('#lf .bk');await wait(400)}
      else{await p.locator('main [data-do=newlink]').first().click();await wait(1500);const sett=[];for(const n of['Notepad','Character Map','Paint']){await p.fill('#lu',n);await wait(700);const T=await p.evaluate(()=>[...document.querySelectorAll('#lur [data-do=snfest]')].map(e=>e.innerText.split('\n')[0]));sett.push(n+': '+T.slice(0,4).join(', '));if(T.includes(n)){prog=n;await p.locator('#lur [data-do=snfest]').nth(T.indexOf(n)).click();break}}
        ok('finner programmer i Start',!!prog,sett.join('; '));await wait(500);await p.screenshot({path:path.join(BIL,'snarvei-valg.jpg'),type:'jpeg',quality:70});await p.keyboard.press('Escape');await wait(500)}
      const n0=sh('tasklist /FO CSV /NH').split('\n').length;await p.locator('#view [data-do=open]',{hasText:prog}).first().click();ok('snarvei åpner program',await until(()=>new RegExp(prog==='Notepad'?'notepad':prog==='Paint'?'mspaint':'charmap','i').test(sh('tasklist')),15000),`${prog} ${n0}`);
      await p.screenshot({path:path.join(BIL,'snarvei.jpg'),type:'jpeg',quality:70});sh('taskkill /F /IM notepad.exe');
    }
    if(slag==='mye'){const t=await p.evaluate(()=>{const r=[];for(const v of['oversikt','spill','pc-tid','okter','samlekort']){const s=performance.now();location.hash=v;dispatchEvent(new HashChangeEvent('hashchange'));document.body.offsetHeight;r.push(v+' '+Math.round(performance.now()-s)+' ms')}return r});ok('tid per side med 68 spill og 400 dager',true,t.join(', '))}
    stopp();
  }
  for(let i=0;i<bra.length;i+=8)console.log('::notice::ok '+bra.slice(i,i+8).join('; '));console.log(feil,'feil');process.exit(feil?1:0);
})().catch(e=>{ok('testen kjørte ferdig',false,e.stack);stopp();process.exit(1)});
