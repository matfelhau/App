// Bakgrunnsjobbene i MAYA: én felles kø for alt tungt arbeid, som å lese opptak, og senere å laste opp.
// En jobb går bare når ingen spill er åpne og ingenting tas opp. Starter et spill, stoppes alt med en gang, og det fortsetter der det slapp.
// Flere opptak leses samtidig når PC-en har kjerner til det (d.maks) og du ikke har slått det av. Ellers går jobbene én om gangen.
// Hver type sier selv hva som er ugjort (finn), så køen kan ikke miste noe og ikke gjøre noe to ganger. Her lagres bare pausen, spillene som er sett, og jobber som har feilet.
// Klienten til Riot er ikke et spill, og den står ofte åpen hele dagen. Selve kampen har sitt eget program, og det holder lesingen igjen som før.
const KLIENT=/^(leagueclient.*|riot ?client.*)$/;
module.exports=d=>{
  const{fs,path,DIR,spawn,win32}=d,FIL=path.join(DIR,'opptak','jobber.json'),TYPER=[],logg=d.logg||(()=>{}),VENT=d.venter||{tikk:6e4,start:12e4,feil:[6e5,36e5]},NETTVENT=VENT.nett??3e5;
  // Uten nett kan ikke det som trengs, hentes. Det sier ingenting om opptaket, så det teller ikke som et forsøk. Et fast nei fra nettstedet (404) gjør det.
  const erNett=m=>/^(NETT\b(?! 4(?!07|08|29))|net::ERR_|fetch failed|terminated\b)/.test(m),utenNett=new Map;
  // forst er opptaket du har valgt å få lest først. Det som leses nå, gjøres ferdig før det.
  const FORST=/^[0-9a-z]{6,24}$/;
  let D={pause:false,feil:{},spill:[]};
  let lest=false;
  const brukValg=t=>{
    if(lest)return; // Et valg fra siden kan ha kommet først mens køen ventet.
    let x;try{x=JSON.parse(t)}catch{}
    if(!x||typeof x!=='object'||Array.isArray(x))fs.copyFileSync(FIL,FIL+'.skadet');
    else D={pause:x.pause===true,...(x.en===true?{en:true}:{}),feil:x.feil&&typeof x.feil==='object'?x.feil:{},spill:Array.isArray(x.spill)?x.spill.filter(t=>typeof t==='string').slice(-200):[],...(FORST.test(x.forst)?{forst:x.forst}:{})};
    // Ga en eldre utgave opp et opptak fordi nettet var nede, prøves det igjen.
    for(const k in D.feil)if(/^(les|kamp|side|prove)\|/.test(k)&&erNett(String(D.feil[k]?.m)))delete D.feil[k];
    lest=true
  };
  const lesValg=()=>{
    if(!lest)try{brukValg(fs.readFileSync(FIL,'utf8'))}catch(e){if(e.code==='ENOENT')lest=true;else throw e}
  };
  const medVent=async(gjor,avbrutt)=>{
    for(let i=0;!avbrutt();i++)try{return await gjor()}catch(e){
      if(i>=5||!['EBUSY','EPERM','EACCES'].includes(e.code))throw e;
      await new Promise(r=>setTimeout(r,40))
    }
  };
  const avbrutt=()=>slutt||d.spiller();
  const lesForKø=async()=>{
    let t;try{t=await medVent(()=>fs.promises.readFile(FIL,'utf8'),avbrutt)}catch(e){if(e.code==='ENOENT'){lest=true;return}throw e}
    if(!avbrutt())brukValg(t)
  };
  const lagre=(streng=false)=>{try{fs.mkdirSync(path.dirname(FIL),{recursive:true});fs.writeFileSync(FIL+'.tmp',JSON.stringify(D));fs.renameSync(FIL+'.tmp',FIL)}catch(e){if(streng)throw e;logg('jobber.json: '+e.message)}};
  let holder='',venter=[],opptatt=false,tidligst=Date.now()+VENT.start,sagt='',slutt=false,hvorfor='',igjen=false;const holdt=new Set,G=[]; // G er jobbene som går nå, den første først.
  const maks=()=>Math.max(1,d.maks?.()||1),plasser=()=>D.en?1:maks();
  // Ble klokka på PC-en stilt tilbake, ligger tidspunktet lenger fram enn det noen gang settes. Da ventes det ikke.
  const iVente=(t,maks)=>{const igjen=t-Date.now();return igjen>0&&igjen<=maks};
  const status=()=>{const t=JSON.stringify({pause:D.pause,...(D.forst?{forst:D.forst}:{}),hvorfor,...(maks()>1?{flere:D.en?0:1}:{}),...(L=>({na:L[0]||null,...(L.length>1?{alle:L}:{})}))(G.filter(j=>!j.T.stille).map(j=>({type:j.type,...j.vis,pst:j.pst}))),venter:venter.filter(j=>!j.T.stille).length,feilet:venter.filter(j=>!j.T.stille&&D.feil[j.id]?.n>=3).length,...(n=>n?{ryddfeil:n}:{})(venter.filter(j=>j.type==='rydd'&&D.feil[j.id]?.n>=3).length)});if(t!==sagt){sagt=t;d.si?.(t)}return t};
  // Et spill kan være åpent uten å ha vært foran på lenge. Derfor sjekkes også programmene som er tatt opp før, mot listen i Windows.
  // Svarer ikke listen innen ti sekunder, er svaret null: ukjent.
  const apent=()=>d.apent?d.apent():new Promise(r=>{if(!win32||!D.spill.length)return r(false);const c=spawn(path.join(process.env.SystemRoot||'C:\\Windows','System32','tasklist.exe'),['/FO','CSV','/NH'],{windowsHide:true,timeout:10000,stdio:['ignore','pipe','ignore']});let t='';c.stdout.on('data',b=>t+=b);c.on('error',()=>r(null));c.on('close',k=>{if(k!==0)return r(null);const N=new Set([...t.matchAll(/^"([^"]+)"/gm)].map(m=>m[1].toLowerCase().replace(/\.exe$/,''))),s=D.spill.find(s=>N.has(s)&&!KLIENT.test(s));if(s&&s!==holder)logg(`waiting, ${s} is open`);holder=s||'';r(N.size?!!s:null)})});
  // Windows kan bruke noen sekunder på svaret. Pause, et spill eller et opptak som kom imens, gjelder også.
  const sperre=()=>D.pause?'pause':d.spiller()?'spill':d.opptatt()?'opptak':'',kan=async()=>{const h=sperre();if(h)return h;const a=await apent();return sperre()||(a===null?'ukjent':a?'spill':'')};
  // Alt som er ugjort, i rekkefølge. En jobb venter til de andre typene den bygger på, er ferdige med det samme opptaket.
  const medId=(j,T)=>({...j,type:T.navn,id:`${T.navn}|${j.for}|${j.v||1}`,T});
  const finn=async()=>{const ut=[];for(const T of TYPER){
    const liste=await medVent(()=>T.finn(),avbrutt);if(!liste)return;
    for(const j of liste)ut.push(medId(j,T))
  }/* Et opptak som aldri er lest, går foran dem som bare leses på nytt med en bedre oppskrift. Ellers leses det nyeste helt ferdig først, så tallene fra spillet du nettopp lukket, ikke venter på alle de eldre. */const s=j=>j.T.nyest&&j.vis?.s||0;ut.sort((a,b)=>!!b.foran-!!a.foran||(b.for===D.forst)-(a.for===D.forst)||(a.omigjen||0)-(b.omigjen||0)||!!b.T.nyest-!!a.T.nyest||s(b)-s(a));return ut.filter(j=>!holdt.has(j.for)&&!j.T.etter?.some(n=>ut.some(k=>k.type===n&&k.for===j.for)))};
  const stopp=(h,av=()=>true)=>{for(const j of G)if(av(j)&&!j.stopp.signal.aborted){logg(`stopping ${j.id}: ${h}`);j.stopp.abort()}};
  // Behold de vanlige forsøkene de første 35 minuttene. Ved langvarig brudd dobles pausen opp til 80 minutter.
  const venterNett=T=>{const x=utenNett.get(T);return x&&iVente(x.til,x.ms)},kanNå=j=>!(D.feil[j.id]?.n>=3)&&!iVente(D.feil[j.id]?.neste,Math.max(...VENT.feil))&&!venterNett(j.T);
  // Det du selv har bedt om (foran), som en stjerne som skal til skyen, skal ikke vente på timer med lesing. Lesingen stoppes, og fortsetter der den slapp etterpå.
  let ser=false;const foran=async()=>{if(!G.length||G.some(j=>j.foran)||ser||hvorfor||slutt)return;ser=true;try{for(const T of TYPER)if(T.foran)for(const j of await T.finn()||[])if(j.foran&&G.length&&!hvorfor&&!slutt&&!holdt.has(j.for)&&kanNå(medId(j,T)))return stopp('a copy to the cloud goes first')}catch(e){logg('queue: '+e.message)}finally{ser=false}};
  // Den neste som kan gå ved siden av dem som går. T.flere: 'en' er én av typen om gangen. Uten T.flere går jobben alene, og da blir de andre ferdige først. Aldri to jobber med det samme opptaket.
  const velg=()=>{for(const j of venter){if(!kanNå(j)||G.some(g=>g.id===j.id||g.for===j.for))continue;if(!G.length)return j;if(!j.T.flere||G.some(g=>!g.T.flere)||G.length>=plasser())return null;if(j.T.flere==='en'&&G.some(g=>g.type===j.type))continue;return j}return null};
  // Windows kan være treg med listen når PC-en har mye å gjøre. Et spill som kommer foran, meldes for seg (spill), så lesingen stopper først når listen ikke har svart fire ganger på rad.
  let vakt=null,tause=0;const passPaa=()=>{if(vakt)return;tause=0;vakt=setInterval(()=>kan().then(h=>{if(h!=='ukjent')tause=0;else if(++tause<4)return;if(h&&G.length){hvorfor=h==='ukjent'?'spill':h;stopp(h==='ukjent'?'Windows does not say which programs are open':h)}}),d.vakt||15e3)};
  const start=valgt=>{const j={...valgt,pst:0,stopp:new AbortController};G.push(j);passPaa();status();j.slutt=(async()=>{
      try{logg('starting '+j.id);await j.T.kjor(j,{stopp:j.stopp.signal,pst:p=>{if(!G.includes(j))return;const x=Math.max(0,Math.min(99,Math.floor(p)));if(x!==j.pst){j.pst=x;status()}}});utenNett.delete(j.T);logg('done '+j.id);if(D.feil[j.id]){delete D.feil[j.id];lagre()}}
      catch(e){if(j.stopp.signal.aborted);else if(j.T.nett&&erNett(String(e.message))){const antall=(utenNett.get(j.T)?.antall||0)+1,ms=NETTVENT*2**Math.min(4,Math.max(0,antall-7));utenNett.set(j.T,{antall,ms,til:Date.now()+ms});logg(`no internet for ${j.id}, trying again later: ${e.message}`)}else{const n=(D.feil[j.id]?.n||0)+1;D.feil[j.id]={n,neste:Date.now()+(VENT.feil[n-1]??VENT.feil.at(-1)),m:String(e.message).slice(0,200)};lagre();logg(`ERROR ${j.id}, attempt ${n}: ${e.message}`)}}
      finally{G.splice(G.indexOf(j),1);if(!G.length){clearInterval(vakt);vakt=null}}})()};
  // Går noe, ventes det til én er ferdig eller noe er endret, og så ses det på nytt.
  let vekk=()=>{};const enFerdig=()=>Promise.race([...G.map(j=>j.slutt),new Promise(r=>vekk=r)]);
  async function runde(){
    if(opptatt||slutt){igjen=true;vekk();return foran()}opptatt=true;
    try{for(;;){igjen=false;
      if(!lest&&!avbrutt())await lesForKø();
      const neste=avbrutt()?null:await finn();
      if(!neste||avbrutt()){hvorfor='spill';if(G.length){if(avbrutt())stopp('game');await enFerdig();continue}break}
      venter=neste;for(const k in D.feil)if(!venter.some(j=>j.id===k)){delete D.feil[k];lagre()}if(D.forst&&!venter.some(j=>j.for===D.forst&&!j.T.stille&&!j.T.foran)){delete D.forst;lagre()}
      // Mens noe går, ser vakten etter spill. Ellers ville hver runde spurt Windows.
      if(!G.length)hvorfor=venter.length?(await kan()).replace('ukjent','spill'):D.pause?'pause':'';
      if(avbrutt()){hvorfor='spill';if(G.length)continue;break}
      status();
      const j=hvorfor||slutt||iVente(tidligst,VENT.start)?null:velg();
      if(j){start(j);if(plasser()>1)continue}
      if(!G.length)break;
      await enFerdig()}}
    catch(e){logg('queue: '+e.message);await Promise.all(G.map(j=>j.slutt))}finally{opptatt=false;status();if(igjen&&!slutt)setTimeout(runde,1e3)}
  }
  const klokke=setInterval(runde,VENT.tikk);klokke.unref?.();
  return{
    LES:{'jobber:':()=>{lesValg();return status()}},
    SKRIV:{'jobberforst:':id=>{if(id&&!FORST.test(id))throw Error('EINVAL: recording');lesValg();const g=D.forst;if(id)D.forst=id;else delete D.forst;try{lagre(true)}catch(e){D.forst=g;throw e}status();runde();return true},'jobberpause:':t=>{lesValg();const gammel=D.pause;D.pause=t==='1';try{lagre(true)}catch(e){D.pause=gammel;throw e}if(D.pause){hvorfor='pause';stopp('pause')}else{tidligst=0;utenNett.clear()}status();runde();return true},'jobberflere:':t=>{lesValg();const g=D.en;if(t==='1')delete D.en;else D.en=true;try{lagre(true)}catch(e){if(g)D.en=g;else delete D.en;throw e}if(D.en)stopp('one at a time',j=>G.indexOf(j)>0);status();runde();return true},'jobberigjen:':()=>{lesValg();const gammel=D.feil;D.feil={};try{lagre(true)}catch(e){D.feil=gammel;throw e}utenNett.clear();runde();return true}},
    // type={navn, finn():[{for, v, vis}], kjor(jobb,{stopp, pst}), etter:['andre typer'], nett: en feil på nettet er ikke en feil i jobben, stille: telles ikke med i det siden viser}. Kjor skal kunne stoppes når som helst og begynne igjen der den slapp.
    type:T=>{TYPER.push(T)},runde,
    // Kalles når et spill kommer foran eller lukkes. exe huskes, så MAYA ser at spillet er åpent også når det ligger i bakgrunnen.
    spill:async exe=>{if(d.spiller()){hvorfor='spill';stopp('game');status()}else setTimeout(runde,1e3);
      if(exe){try{if(!lest)await medVent(lesValg,()=>slutt)}catch(e){logg('jobber.json: '+e.code);stopp('game');return}
        if(!lest)return;const x=exe.toLowerCase().replace(/\.exe$/,'');if(!D.spill.includes(x)&&!KLIENT.test(x)){D.spill.push(x);lagre()}}
    },
    // Et opptak skal slettes. Leses det nå, stoppes det først, for Windows sletter ikke en fil som er åpen. Svaret slipper det fri igjen, om slettingen ikke gikk.
    slipp:async I=>{for(const i of I)holdt.add(i);const mitt=()=>G.some(j=>I.includes(j.for));if(mitt())stopp('it is being deleted',j=>I.includes(j.for));for(let i=0;mitt()&&i<250;i++)await new Promise(r=>setTimeout(r,20));return()=>{for(const i of I)holdt.delete(i);setTimeout(runde,1e3)}},
    // Er jobben gitt opp etter tre forsøk?
    gittOpp:id=>{lesValg();return D.feil[id]?.n>=3},gjor:()=>G[0]||null,antall:()=>G.filter(j=>!j.T.stille).length,flere:()=>plasser()>1,ledig:async()=>{lesValg();return !(d.spiller()||d.opptatt()||await apent()!==false)},prøvIgjen:id=>{lesValg();let n=0;for(const k in D.feil)if(k.split('|')[1]===id){delete D.feil[k];n++}if(n){lagre();tidligst=0;utenNett.clear();runde()}return true},slutt:()=>{slutt=true;vekk();clearInterval(klokke);stopp('MAYA is closing')}};
};
