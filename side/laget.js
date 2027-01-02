/* Fanen Team på et prosjekt: AI-sjefen, chattene og teamene, i tre visninger (MAYA åpner med Wheel. Skisser: ai-sjef-1 til ai-sjef-5, team-grupper-1 og -2, og team-svar i forbedringer-3). Settes inn foran start.js av build.py.
   Sjefen selv bor i program/src/sjef.js. Siden kjenner bare id-er og tall fra den, og tekstene kommer fra de samme stedene som på Chats.
   Alt her ligger i LT. Klassene skrives uten forstavelse og får lt- foran i X(). ~ foran et navn betyr at det er en felles klasse. */
// LTVIS: nøkkelen lagres i store.lagvis når den ikke er Wheel. Mathias 1.1.2027 kl. 04.20 UTC: bare disse tre nå. En ny visning trenger en linje her, en tegner i TEGN, og veien til lyset i lys().
const LTVIS={B:['Wheel','gauge'],A:['Circle','locate-fixed'],C:['Tree','network']};
const LT=(()=>{
  const X=h=>h.replace(/class="([^"]*)"/g,(m,c)=>`class="${c.split(/\s+/).filter(Boolean).map(x=>x[0]==='~'?x.slice(1):x==='i'||x==='aysp'||x==='el'||/^lt-[a-z]/.test(x)&&x!=='lt-r'?x:'lt-'+x).join(' ')}"`),R=()=>$('lagr'),q=(s,r=R())=>r?.querySelector(s),Q=(s,r=R())=>[...r?.querySelectorAll(s)||[]];
  // Oransje er bare for den som trenger deg, så ingen av fargene her ligner på det (laget-test måler det).
  const NV={c:'Claude',x:'Codex',d:'You',s:'Claude in the cloud'},FARGER=['#2f6df0','#7347d9','#0f7f92','#66741d','#1c8a55','#d1356f','#8a4a9e','#148272','#b03a92','#5a6b85','#4457c9'],SVART='light-dark(#1b1b1f,#55565f)';
  // Avdelingene, og teamene til MAYA i skyen: navnet her, tegnet, avdelingen og hva teamet gjør. Nøkkelen er navnet i teams.json. Rekkefølgen er den de står i. Et ukjent team havner under Other.
  const AVD={m:['Management','#0f7f92'],d:['Design','#b3306e'],u:['Development','#2f6df0'],p:['Product','#7347d9'],k:['Quality','#1c8a55'],x:['Codex','#4a4f5c'],o:['Other','#66741d']};
  const TEAM={planning:['Planning','map','m','Keeps the list of what to do, and hands out the work.'],status:['Status','chart-column','m','Keeps the page about MAYA right: what is done, and what is next.'],
    animation:['Animation','zap','d','Makes things move softly, without slowing the PC.'],ideas:['Ideas and sketches','lightbulb','d','Draws new things, so you can choose before they are built.'],research:['Research','search','d','Checks facts and sources before something goes into MAYA.'],
    development:['Releases','hammer','u','Puts the work together and sends you new versions of MAYA.'],improvement:['Improvements','gauge','u','Makes the pages you have faster and easier to read.'],
    voice:['Music and voice','music','p','Songs, playlists, lyrics, and talking to MAYA.'],sessions:['Game Market','candles','p','Game Market, the streamers, and the project overview.'],'game pages':['Games and codes','gamepad-2','p','Library, the page for each game, Codes, Wishlist and League.'],clips:['Clips and stats','video','p','Recordings, clips, and the numbers read from them.'],'pc time':['AI and PC time','sparkles','p','The AI page, this page, Torn, and PC time.'],
    testing:['Testing','circle-check','k','Tries everything before you get it.'],codex:['Bug check','eye','k','Checks the bugs Codex finds, before anyone fixes them.']};
  // Team som har hatt et annet navn i filen, og de nye navnene, om filen får dem.
  for(const[a,b]of[['music','voice'],['ai page','pc time'],['torn and pc time','pc time'],...Object.entries(TEAM).map(([k,t])=>[t[0].toLowerCase(),k])])if(!Object.hasOwn(TEAM,a))TEAM[a]=TEAM[b];
  const TNR=Object.keys(TEAM);
  /* ---------- Sjefen ---------- */
  let S=[],henter=null,lest=false,sett='',gammel=false,miL=0,stansT=0;const ID=/^[cx][0-9a-f]{12}$/;
  const sjef=w=>S.find(p=>p.w===w)||null,erSjef=id=>S.find(p=>p.id===id||p.G.includes(id))||null;
  // Er MAYA lukket til skuffen, leses det fortsatt, for varslene, men ingenting tegnes før du er tilbake.
  const hent=()=>henter||(!own||demo||document.hidden?undefined:henter=hentNaa().finally(()=>{henter=null})),friskt=async()=>{await henter;await hent()};
  async function hentNaa(){
    let L=null;
    try{const o=JSON.parse(await desk.fs.readFile('sjef:')),gml=S;S=(Array.isArray(o)?o:[]).filter(p=>p&&typeof p.w==='string'&&['c','x','s'].includes(p.k)).map(p=>({...p,G:(Array.isArray(p.G)?p.G:[]).filter(i=>ID.test(i)),V:(Array.isArray(p.V)?p.V:[]).filter(i=>ID.test(i)),H:(Array.isArray(p.H)?p.H:[]).filter(h=>h&&h.t>0&&typeof h.s==='string')}));
      if(lest)for(const p of S){const g=gml.find(x=>x.w===p.w)?.H.at(-1)?.t||0;for(const h of p.H)if(h.t>g){hendt(p,h);if(p.w===D?.w&&(h.s==='oppgave'||h.s==='ser'))L=h}}lest=true;if(L)await lys(L.id,L.s==='ser');
      // Listen fra skyen leses i ro og mak, så det synes at nettet eller innloggingen er borte.
      if(!roBorte()&&(R()||PN)&&S.some(p=>p.paa&&p.k==='s')&&Date.now()-miL>3e4){miL=Date.now();miLes()}
      const ny=JSON.stringify([S,MI?.feil,agSt.c,agSt.x]);if(ny!==sett){sett=ny;gammel=true}if(roBorte())return;oppSe();if(gammel){gammel=false;tegn();if(page==='ai')soft()}panelTegn()}catch{}
  }
  // Stoppet er ikke det samme som valgt bort: da står sjefen der, klar til å starte igjen.
  const har=p=>!!p&&(p.paa||p.H.at(-1)?.s==='stopp');
  const navn=id=>{const r=AINAA?.L.find(r=>r.id===id);return r?aiTitR(r):AUN.get(id)||'a chat'};
  // Bare når du selv har slått det på i panelet til sjefen eller i Settings.
  const hendt=(p,h)=>{if(h.s==='ferdig')varsle('aisjef',{id:'sjef'+h.t,T:p.k==='s'?`A task is done in ${aprNavn(p.w)}`:`${NV[p.k]} checked a chat in ${aprNavn(p.w)}`,s:p.k==='s'?'Claude in the cloud has the answer.':'The work is done.',k:['Show','sjefvis']});};
  // Chatten til sjefen selv, og svar sjefen tar seg av, er ikke din tur.
  const ro=r=>{if(erSjef(r.id))return true;const p=S.find(p=>p.paa&&(p.V.includes(r.id)||p.ser===r.id||p.H.some(h=>h.id===r.id&&h.t>=(r.skrev||0)&&['ser','oppgave','ferdig'].includes(h.s))));return!!p&&aiW2(r.id)===p.w};
  const tittel=id=>{const p=erSjef(id);return p?`The boss of ${aprNavn(p.w)}`:''};
  async function skriv(o){try{return await desk.fs.writeFile('sjef:',JSON.stringify(o))}catch{return''}}
  async function velg(k){
    const v=pro(),p=sjef(v?.w||'');if(!v||venterPåFil()||k===(p?.paa?p.k:har(p)?null:''))return;const s=await skriv({w:v.w,gjor:'velg',k,fra:k?aiProOkt(v):''});
    if(s!=='ok')say({uten:`${k==='c'?'Claude Code':'Codex'} wasn’t found on this PC.`,utengit:'Git isn’t installed on this PC.',ikkekoblet:'Connect your private list on Ideas first.',utengithub:'This project isn’t on GitHub.',flyttet:'MAYA can’t find the folder any more.'}[s]||'That didn’t work. Try again in a moment.');else if(k&&!p?.paa)say(`${NV[k]} is the boss of ${aprNavn(v.w)} now. ${k==='s'?'MAYA looks for new tasks every five minutes.':'It looks at the next answer you get from a chat you wrote to in MAYA.'}`);await friskt();panelTegn();
  }
  async function stans(){const v=pro(),p=sjef(v?.w||'');if(!p||!p.paa&&Date.now()-stansT<900)return;/* Et dobbelttrykk på Stop starter den ikke igjen. */if(p.paa)stansT=Date.now();const s=p.paa?await skriv({w:v.w,gjor:'stopp'}):await skriv({w:v.w,gjor:'velg',k:p.k,fra:aiProOkt(v)});if(s!=='ok')return say('That didn’t work. Try again in a moment.');say(p.paa?'The boss is stopped. Chats that are working finish on their own.':`${NV[p.k]} is the boss again.`);await friskt()}
  /* ---------- Hvem som er med ---------- */
  const pro=()=>pjsI()?aprFinn(aiValgt):null,kan=v=>!!v?.w&&v.w!==APRMAYA&&own&&!demo&&!ideUten(v.w);
  // Bare teamene til MAYA har avdelinger.
  const harAvd=v=>aprErMaya(v.w)&&atMed()&&!!ATL?.length;
  const bit=s=>String(s).replace(/\s+(is|are) (out|with the test team|with testing)\b.*$/i,'').slice(0,60);
  const F=new Map;const farge=id=>{if(!F.has(id)){let n=0;for(const c of id)n=(n*31+c.charCodeAt(0))>>>0;F.set(id,FARGER[n%FARGER.length])}return F.get(id)};
  let ORD=[],ordW='';
  // Hjelperne til et team i skyen (samordning/team-helpers.md). Filen skrives bare når noen melder, så det gamle skjules her, ved hver tegning: de ferdige etter 30 minutter, og alle når listen ikke er skrevet på 90.
  const hjSky=(m,nå)=>!(m?.hj>0)||nå-m.hj>54e5||!Array.isArray(m.H)?[]:m.H.filter(h=>Array.isArray(h)&&(h[1]==='working'||h[1]==='done'&&nå-h[3]<=18e5)).map(h=>({i:String(h[0]).toLowerCase(),n:String(h[0]),s:h[1]==='done'?'ok':'work',w:h[1]==='done'?'':esc(h[2]||''),f:ayNr({n:String(h[0])})}));
  // De seks første hjelperne i et team får hver sin figur, og beholder den så lenge de er med.
  const FK=new Map,ulike=(k,L)=>{const før=FK.get(k)||new Map,ny=new Map;for(const h of L)if(før.has(h.i))ny.set(h.i,før.get(h.i));for(const h of L){if(!ny.has(h.i)){const T=[0,0,0,0,0,0];for(const f of ny.values())T[f]++;const m=Math.min(...T);let f=h.f;while(T[f]>m)f=(f+1)%6;ny.set(h.i,f)}h.f=ny.get(h.i)}FK.set(k,ny);return L};
  // Om noen venter på deg, følger det samme som raden under AI, Now: et spørsmål MAYA kan svare på, eller en chat som står og venter.
  const spørT=r=>{if(!rsAlle(r))return aiStatT(r,'vent');const k=rsKort(r);return k.html?k.q:esc(k.q)};
  // {k, n, o: navnet i teams.json, i, q, g: avdelingen, h: hva teamet gjør, e, st: work, deg, wait eller idle, s: setningen (ferdig HTML), d: når det spurte, H: hjelperne {i: nøkkelen, n, s: work eller ok, w: hva den gjør, f: figuren}, T: [[fra, til eller null, hva]], id, L: dagen}
  function lag(v){
    const nå=Date.now(),N=[],midn=+dayAt(0),avd=harAvd(v);
    if(aprErMaya(v.w)&&atMed())for(const x of ATL||[]){const gml=x[1]!=='idle'&&(x[3]>nå||nå-x[3]>ATGML),du=atVenter(x,nå),low=x[0].toLowerCase(),[navn,i,g,h]=has(TEAM,low)?TEAM[low]:[x[0],'users','o',''],logg=(x[4]?.L||[]).filter(r=>r[2]>0&&r[2]<=x[3]),E=[...logg].reverse().concat([[x[1],x[2],x[3]]]).filter((r,j,A)=>!j||r[2]!==A[j-1][2]||r[0]!==A[j-1][0]),T=[];
      E.forEach((r,j)=>{if(r[0]!=='working')return;const n=E[j+1];if(!n){if(!gml)T.push([r[2],null,r[1]])}else if(n[0]==='working')T.push([r[2],n[2],bit(r[1])]);else T.push([r[2],n[2],bit(n[1])])});
      N.push({k:'t'+x[0],n:navn,o:x[0],i,q:AVD[g][1],g,h,nr:has(TEAM,low)?TNR.indexOf(low):99,d:du?.naar,sp:du,e:x[0].toLowerCase()==='codex'?'x':'c',st:du?'deg':gml?'idle':x[1]==='working'?'work':x[1]==='waiting'?'wait':'idle',s:du?esc(du.t):gml||x[1]==='idle'?`Last seen ${aySiden(x[3])}`:esc(x[2]),nå:esc(x[2]),H:ulike(x[0],hjSky(x[4],nå)),T,t:x[3],L:E.filter(r=>r[2]>=midn).map(r=>[r[2],esc(r[1])])})}
    if(v.w!==APRMAYA)for(const r of AINAA?.L||[]){if(aiW2(r.id)!==v.w||ayFast(r)||erSjef(r.id)||aiVekk(r))continue;const k=aiKol(r),st=k==='vent'||rsAlle(r)?'deg':k==='jobb'?'work':'idle',T=[],d0=midn,g=!avd?'':r.id[0]==='x'?'x':'o';
      for(const j of[1,0]){const A=aiDag(j)?.akt?.[r.id]||[],m=+dayAt(j);for(let i=0;i<A.length;i+=2){const a=m+A[i]*1e3,b=m+A[i+1]*1e3,s=T.at(-1);if(s&&a-s[1]<3e5)s[1]=Math.max(s[1],b);else T.push([a,b,''])}}
      if(st==='work'){const s=T.at(-1),a=Math.max(r.skrev||0,r.s||0);if(s&&nå-s[1]<9e5)s[1]=null;else T.push([Math.min(nå,a&&nå-a<864e5?a:nå),null,''])}
      const H=(r.A||[]).filter(a=>a.st==='jobber'||st!=='idle'&&a.st==='ferdig'&&a.e>=(r.skrev||r.s||0)).sort((a,b)=>(a.st==='jobber'?0:1)-(b.st==='jobber'?0:1)||b.s-a.s).slice(0,40).map(a=>({i:(a.n||'')+(a.s||0),n:a.n||a.r||'Helper',s:a.st==='jobber'?'work':'ok',w:a.st==='jobber'?aiGjorNaa(a.naa):'',f:ayNr(a)}));
      N.push({k:r.id,id:r.id,n:aiTitR(r),i:r.id[0]==='x'?'logo-codex':'logo-claude',q:g?AVD[g][1]:farge(r.id),g,nr:99,e:r.id[0],st,s:st==='deg'?spørT(r):aiStatT(r,k),d:st==='deg'?rsQ(r)?.t||r.svart||r.e:0,H,T,t:r.e||r.s||0,L:[...(r.skrev>=d0?[[r.skrev,'You wrote to it']]:[]),...(r.svart>=d0?[[r.svart,'Answered']]:[])]})}
    // Plassene er de samme så lenge du er på prosjektet. De som er stille lengst, viker når det blir mange.
    if(ordW!==v.w){ordW=v.w;ORD=[]}for(const x of[...N].sort((a,b)=>nær(b)-nær(a)||b.t-a.t))if(!ORD.includes(x.k))ORD.push(x.k);ORD=ORD.filter(k=>N.some(x=>x.k===k));
    // Med avdelinger er plassen gitt av avdelingen og teamet, og alle teamene er alltid med. Bare chattene på PC-en kan bli for mange.
    const S=[...N].sort((a,b)=>nær(b)-nær(a)||b.t-a.t),med=new Set((avd?[...S.filter(x=>x.o),...S.filter(x=>!x.o).slice(0,8)]:S.slice(0,18)).map(x=>x.k)),M=new Map(N.map(x=>[x.k,x])),L=ORD.filter(k=>med.has(k)).map(k=>M.get(k));
    if(!avd)return L;const nr=x=>Object.keys(AVD).indexOf(x.g)*100+x.nr;return L.sort((a,b)=>nr(a)-nr(b));
  }
  // Jobber ingen, hviler de siste samtalene i prosjektet der i stedet: når de sist jobbet, og hvor lenge den dagen (Mathias sa ja 1.1.2027, skisser/team-tomt-1). Er det ingen samtaler, kan du starte en med Claude eller Codex.
  const erRo=(v,N)=>v.w!==APRMAYA&&!N.some(x=>nær(x)||x.k[0]==='t');
  function roLag(v,N){
    const R=new Map((AINAA?.L||[]).map(r=>[r.id,r])),L=[...v.O].sort((a,b)=>b.e-a.e).filter(o=>{const r=R.get(o.id);return ID.test(o.id)&&o.e>0&&!erSjef(o.id)&&!(r&&(ayFast(r)||aiVekk(r)))}).slice(0,6);setTimeout(auNavn,0,L.filter(o=>!R.has(o.id)).map(o=>o.id));
    if(!L.length)return!v.O.length?[]:['c','x'].filter(nyFinnes).map(k=>({k:'ny'+k,start:k,n:'Start a chat',i:k==='c'?'logo-claude':'logo-codex',q:k==='c'?'#d97757':SVART,e:k,st:'idle',s:`With ${NV[k]}`,H:[],T:[],t:0,L:[]}));
    return L.map(o=>{const r=R.get(o.id),d=-until(key(o.e)),A=aiDag(d)?.akt?.[o.id],g=N.find(x=>x.k===o.id);return{k:o.id,id:o.id,n:r?aiTitR(r):AUN.get(o.id)||`Chat from ${lav0(`${nearT(o.s)}, ${klok(o.s)}`)}`,i:o.id[0]==='x'?'logo-codex':'logo-claude',q:farge(o.id),e:o.id[0],st:'idle',s:esc((r?aiTitR(r):AUN.get(o.id))||!A?.length?`${near(d)}${d?'':' '+klok(o.e)}${A?.length?', '+aiTid(aiMin(A)):''}`:aiTid(aiMin(A))),H:[],T:g?.T||[],t:o.e,L:g?.L||[]}});
  }
  // «4 working, 1 needs you»: den som venter på deg, telles ikke som i arbeid.
  const talt=L=>{const w=L.filter(x=>x.st==='work').length,d=L.filter(x=>x.st==='deg').length;return[w?`${w} working`:'',d?`${d} need${d<2?'s':''} you`:''].filter(Boolean).join(', ')};
  const nær=x=>x.st==='work'||x.st==='deg'?1:0;
  // Chatten sjefen ser på eller ga en oppgave, og alt annet i dag.
  const SIER={start:()=>'Started as the boss',ser:n=>`Looked at ${n}`,oppgave:n=>`Gave ${n} a task`,ferdig:n=>`Checked ${n}, and it is done`,spurte:n=>`Asked you about ${n}`,ikkesendt:n=>`Couldn’t send a task to ${n}`,feil:n=>`Couldn’t check ${n}`,stopp:()=>'Stopped'},
    // Skyen får svaret, og sjekker det selv etterpå. Oppgaven den spør om, eller som ikke ble sendt, er ikke knyttet til en chat ennå.
    SIERS={...SIER,ferdig:n=>`Got the answer from ${n}`,spurte:()=>'Asked you about a task',ikkesendt:()=>'Couldn’t start a task'};
  function dagen(p,N){
    const midn=+dayAt(0),L=N.filter(x=>x.k[0]==='t').flatMap(x=>x.L.map(l=>[l[0],x,l[1]]));if(p){const H=p.H.filter(h=>h.t>=midn&&has(SIER,h.s));H.forEach((h,i)=>{if(h.s==='ser'&&H.slice(i+1).some(y=>y.id===h.id))return;L.push([h.t,null,(p.k==='s'?SIERS:SIER)[h.s](`<b>${esc(navn(h.id))}</b>`),h.s==='oppgave'&&h.id?h.id+'|'+h.t:''])})}
    // Det siste sjefen gjorde, står der også når teamene har skrevet mye.
    const nyest=(a,b)=>b[0]-a[0],B=L.filter(x=>!x[1]).sort(nyest).slice(0,2);return[...B,...L.filter(x=>!B.includes(x)).sort(nyest).slice(0,(smal()?4:6)-B.length)].sort(nyest);
  }
  const GRUNN={kvote:k=>`Waits, the rest of ${NV[k]} is kept for you`,trykk:()=>'Waits for you to press Go on',kvoteukjent:k=>`Waits, can’t see how much is left of ${NV[k]}`,flyttet:()=>'Can’t find the folder',uten:k=>`${NV[k]} isn’t on this PC`,feil:()=>'Couldn’t answer, tries again',nett:()=>'No internet, tries again',spill:()=>'Waits while you play',perbruk:k=>`Waits, ${NV[k]} is paid for each use here`},NETT={nett:'No internet, tries again',inn:'Sign in to GitHub again',git:'Git isn’t on this PC',feil:'Couldn’t get the tasks, tries again'};
  // Hva sjefen gjør eller venter på. Oppgavene fra skyen går til Codex her, og de andre chattene er ikke dens. På MAYA er teamene dens, så der telles alle, men det som stopper den, står først.
  function gjør(p,N){
    const s=p.k==='s',k=s?'x':p.k,egne=s?talt(N.filter(x=>p.H.some(h=>h.s==='oppgave'&&h.id===x.id))):'',t=!s||egne&&D?.avd?talt(N):egne,g=p.grunn;if(!p.paa)return'Stopped';if(p.spor)return'Needs you';if(s&&t)return t;
    if(agSt[k]==='ut')return`Sign in to ${AGPR[k]}`;if(agSt[k]==='uten')return GRUNN.uten(k);if(g&&has(GRUNN,g))return GRUNN[g](['kvote','trykk'].includes(g)&&p.hvem||k);
    return s&&has(NETT,MI?.feil)?NETT[MI.feil]:p.ser?`Looks at ${esc(navn(p.ser)).slice(0,60)}`:t||s&&D?.avd&&talt(N)||(s?'Waits for a task':'Waits for an answer');
  }
  /* ---------- Tegningen ---------- */
  let D=null,VK='',PO={},fo='',vH='',vT='',SLT={},br=0;
  const smal=()=>br<800,vis=()=>has(LTVIS,store.lagvis)?store.lagvis:'B',T=k=>D.N.find(x=>x.k===k),W=()=>D.N.filter(nær),O=()=>D.N.filter(x=>!nær(x)),lek=()=>!!playing(),hv=()=>lek()?' hvil':'';
  const lg=k=>k==='d'?`<span class="lt-kl lt-o">${ic('user')}</span>`:`<span class="lt-kl ${k==='s'?'c':k}">${ic(k==='x'?'logo-codex':'logo-claude')}${k==='s'?`<em class="skb">${ic('cloud')}</em>`:''}</span>`;
  const ti=(x,c='')=>`<span class="lt-ti ${c} ${nær(x)?'work':''}" style="--q:${x.q}">${ic(x.i)}</span>`,pr=x=>x.st==='deg'?'<i class="pr"></i>':'',jo=`<span class="lt-jo">${aySpinn}</span>`,nid=x=>`data-do="lagta" data-id="${esc(x.k)}" data-n="${esc(x.k)}"`;
  const ren=s=>String(s).replace(/<[^>]*>/g,'').replace(/"/g,'&#34;'),lab=x=>esc(`${x.n}. `)+(x.st==='deg'?'Waiting for you. ':'')+ren(x.s)+(x.H.length?`. ${hjTall(x)}`:'');
  const apne=x=>x.id?`<button class="~bt aap" data-do="acapne" data-id="${x.id}">${ic('message-circle')}Open the chat</button>`:`<button class="~bt aap" data-do="lagteam" data-id="${esc(x.o)}">${ic('arrow-right')}Show what it has done</button>`;
  /* Hjelperne. Figurene er de samme som på Now, som én strek hver, så mange av dem ikke koster noe. */
  const FIG=[],fig=i=>FIG[i]||=(()=>{let d='';AYFIG[i].split('/').forEach((l,y)=>[...l].forEach((c,x)=>{if(c==='1')for(const X of x<4?[x,8-x]:[x])d+=`M${X} ${y}h1.04v1.04h-1.04z`}));return`<svg class="fg" style="--c:${AYCO[i]}" viewBox="-.5 -.8 10 9.8" aria-hidden="true"><path d="${d}"/></svg>`})();
  const hake='<svg class="hk" viewBox="0 0 20 20" aria-hidden="true"><path pathLength="1" d="M5 10.5l3.4 3.4L15 7"/></svg>';
  // Over åtte er mange. Da står de som jobber, først.
  const mange=x=>x.H.length>8,iArb=x=>x.H.filter(h=>h.s==='work'),hjRad=x=>mange(x)?[...iArb(x),...x.H.filter(h=>h.s!=='work')]:x.H,hjTall=x=>{const w=iArb(x).length,f=x.H.length-w;return[w?`${w} helper${w>1?'s':''} working`:'',f?`${f} done`:''].filter(Boolean).join(', ')};
  // Prikkene rundt teamet, høyst 24. Er det flere, er de delt likt som de virkelige tallene.
  const prikker=x=>{const n=x.H.length,m=Math.min(24,n),w=iArb(x).length,b=Math.max(w?1:0,Math.min(m-(w<n?1:0),Math.round(m*w/n)));if(!n)return'';const L=n>24?Array.from({length:m},(_,i)=>i<b?'work':'ok'):hjRad(x).map(h=>h.s);return`<span class="lt-hj${n>14?' h3':n>8?' h2':''}" style="--n:${m}">${L.map((s,j)=>`<i class="${s}" style="--j:${j}"></i>`).join('')}</span>`};
  // Små figurer i en rad: seks, og hvor mange det er til. aria-hidden, for tallet står i navnet på knappen.
  const figurer=x=>{const L=hjRad(x),n=L.length>7?6:L.length;return n?`<span class="hr" aria-hidden="true">${L.slice(0,n).map(h=>`<i class="${h.s}">${fig(h.f)}</i>`).join('')}${L.length>n?`<em>+${L.length-n}</em>`:''}</span><span class="~skjul">${hjTall(x)}</span>`:''};
  const hjLi=(h,f)=>`<li class="${h.s}" data-key="${esc(h.i)}"><span class="hb">${fig(h.f)}</span><span><b>${esc(h.n)}</b>${h.s==='ok'?'<small>Done</small>':h.w?`<small>${h.w}</small>`:''}</span>${h.s==='ok'&&!f?hake:''}</li>`;
  const ferdige=x=>{const L=x.H.filter(h=>h.s==='ok');return L.length?`<p class="hf">${hake}<span><b>${L.length} done</b>${esc(L.map(h=>h.n.replace(/,/g,'')).join(', '))}</span></p>`:''};
  const hjListe=(x,fra=0)=>{if(!mange(x))return`<ul class="hl2">${x.H.map(h=>hjLi(h)).join('')}</ul>`;const L=iArb(x).slice(fra);return(L.length?`<ul class="hl2">${L.map(h=>hjLi(h)).join('')}</ul>`:'')+ferdige(x)};
  const hjOver=x=>{const w=iArb(x).length;return mange(x)&&w?`${w} helper${w>1?'s':''} working`:'Helpers'},hjDel=x=>x.H.length?`<h3>${hjOver(x)}</h3>${hjListe(x)}`:'';
  const iDag=x=>{const L=x.L.filter(l=>l[1]!==x.nå);return L.length?`<h3>Today</h3>${L.sort((a,b)=>b[0]-a[0]).slice(0,10).map(l=>`<div class="td" data-key="${l[0]}"><time>${klok(l[0])}</time><span>${l[1]}</span></div>`).join('')}`:''};
  // Det som står om teamet når du er inne i det. I Circle står hjelperne alt i ringen, så der er det bare resten.
  const om=(x,ring)=>`<div class="om"><h3 class="omn">${esc(x.n)}<small>${x.g?AVD[x.g][0]:x.id?'Chat':''}</small></h3>${x.h?`<p>${esc(x.h)}</p>`:''}<h3>${x.st==='deg'?'Waiting for you':x.st==='work'?'Right now':'Last'}</h3><p${x.st==='deg'?' class="sp"':''}>${x.st==='deg'?x.s:x.nå||x.s}</p>${x.st==='deg'?`<button class="~bt ~bk aap" data-do="lagsvar" data-id="${esc(x.k)}">Answer</button>`:''}${!ring?hjDel(x):mange(x)?`<h3>${iArb(x).length>6?'Also working':'Helpers'}</h3>${hjListe(x,6)}`:''}${iDag(x)}${apne(x)}</div>`;
  const alle=()=>`<button class="~bt alle" data-do="lagut">${ic('arrow-left')}Everyone</button>`;
  const svg=i=>`<svg viewBox="-540 -290 1080 580" width="1080" height="580" aria-hidden="true">${i}</svg>`;
  const boT=()=>`aria-label="${D.navn}${D.b==='d'?'':', the boss'}. ${D.sier}"`,bo=()=>`<button class="bo${D.ser?' lys':''}${D.deg?' deg':''}" id="ltbo" data-do="lagsjef" ${boT()}><span>${lg(D.b)}</span><b>${D.navn}</b><small>${D.sier}</small></button>`;
  const bs=(c='')=>`<button class="bs ${c}${D.ser?' lys':''}${D.deg?' deg':''}" id="ltbo" data-do="lagsjef" ${boT()}><span>${lg(D.b)}</span><b>${D.navn}</b><small>${D.sier}</small></button>`;
  const setn=x=>x.st==='deg'?`<em class="sp">${x.s}</em>`:x.s;
  // Den som venter på deg, står øverst i listen.
  const først2=L=>[...L.filter(x=>x.st==='deg').sort((a,b)=>(b.k===HSK)-(a.k===HSK)||(b.d||0)-(a.d||0)),...L.filter(x=>x.st!=='deg')];
  // Svaret rett ved hjulet (ai-hjulsvar, valgt av Mathias 2.1.2027): én av dem som venter på deg, har spørsmålet og knappene stående. HSK er den. Den beholder plassen til den er besvart, også når en annen begynner å spørre.
  // Et langt spørsmål leses i chatten som før, og kunne den ikke leses (RS.nei), er raden som før.
  let HSK='',hsNei=new Set;const HSM='<!--hsm-->',hsR=x=>x?.id&&AINAA?.L.find(r=>r.id===x.id),hsKan=x=>{const r=x?.st==='deg'&&hsR(x);return!!r&&rsAlle(r)&&!(rsQ(r)?rsQ(r).lang:r.sp?.l)&&!hsNei.has(x.k+rsNr(r))};
  // Er panelet eller chatten åpen, kan det svares der. Da står det her stille, så siden ikke flytter seg, og uten id-er og knapper, så ingenting finnes to ganger.
  const hsStille=()=>!!PN&&PN!=='*'||!!acId||!!document.querySelector('#npp,#nyo,#skp');
  function hsVelg(){
    if(RS?.hjul&&RS.nei){const x=T(RS.id);if(x)hsNei.add(x.k+rsNr(hsR(x)));RS=null}
    const før=HSK,x=fo||vH||D.ro?null:hsKan(T(HSK))?T(HSK):først2(D.N).find(hsKan);HSK=x?.k||'';if(!x){if(RS?.hjul)RS=null}else if(!hsStille())svarKlar(hsR(x),true);return!!x&&HSK!==før;
  }
  const hsInni=()=>{const r=hsR(T(HSK)),stille=hsStille(),eget=RS?.id===HSK?RS:null;if(!stille)return rsInni(r,true);const m=RS;RS=eget||{id:HSK,d:null,t:0};const h=rsInni(r,true);RS=m;return h.replace(/ (?:id|name|data-[a-z]+)="[^"]*"/g,'')};
  const hsBoks=()=>`<div class="rsqp hsv" data-key="hsv"${hsStille()?' inert':''}>${HSM}</div>`,hsSetn=x=>{const q=rsQ(hsR(x));return`<em class="sp">${q?acTit(q):x.s}</em>`};
  const rad=(x,pil)=>x.k===HSK?`<div class="hsr" data-key="hsr">${radK(x,pil)}${hsBoks()}</div>`:radK(x,pil),radK=(x,pil)=>`<button ${nid(x)}><span class="tw">${ti(x,'sm1')}${pr(x)}</span><span><b class="el" title="${esc(x.n)}">${esc(x.n)}</b><small>${x.k===HSK?hsSetn(x):setn(x)}</small>${figurer(x)}</span>${pil?ic(x.start?'plus':'chevron-right'):''}</button>`;
  // På smalt er det ikke plass til teksten i midten av kretsen, så sjefen har sin egen rad.
  const liste=L=>`<section class="lst">${D.b!=='d'?`<button data-do="lagsjef">${lg(D.b)}<span><b>${NV[D.b]}</b><small>${D.sier}</small></span>${ic('chevron-right')}</button>`:''}${først2(L).map(x=>rad(x,true)).join('')}</section>`;
  /* A: Circle */
  const I5=[[-235,-92],[235,-92],[-340,104],[340,104],[0,182]];
  const jevn=(n,rx,ry,fra,til,cy)=>{const G=[];let s=0,f;for(let i=0;i<=360;i++){const a=(fra+(til-fra)*i/360)*Math.PI/180,p=[Math.cos(a)*rx,Math.sin(a)*ry+cy];if(f)s+=Math.hypot(p[0]-f[0],p[1]-f[1]);f=p;G.push([s,p])}return m=>G.find(g=>g[0]>=s*Math.min(1,Math.max(0,m))-1e-6)[1]};
  function plass(){
    // Ingen jobber: alle står likt rundt deg, den siste øverst til venstre.
    if(D.ro){const n=D.N.length,s=smal(),P={};D.N.forEach((x,i)=>{const a=(n===2?[180,0][i]:n===1?-90:-150+360/n*i)*Math.PI/180;P[x.k]=[Math.cos(a)*(s?142:390),Math.sin(a)*(s?142:n===1?170:200),1]});return P}
    const w=W().map(x=>x.k),o=O().map(x=>x.k),P={},s=smal();for(const k in SLT)if(!w.includes(k))delete SLT[k];if(w.length<6)for(const k of w)if(!(SLT[k]<5))SLT[k]=[0,1,2,3,4].find(i=>!Object.values(SLT).includes(i));
    const rund=(L,r,i,a0)=>{const a=(a0+360/L*i)*Math.PI/180;return[Math.cos(a)*r,Math.sin(a)*r]};
    if(w.length<6)w.forEach(k=>P[k]=[...(s?rund(5,92,[4,1,3,2,0][SLT[k]],-90):I5[SLT[k]]),1]);else if(s)w.forEach((k,i)=>P[k]=[...rund(w.length,92,i,-90),1]);else{const f=jevn(w.length,350,150,-90,270,34);w.forEach((k,i)=>P[k]=[...f((i+.5)/w.length),1])}
    if(s)o.forEach((k,i)=>P[k]=[...rund(o.length,153,i,-78),0]);else{const n=o.length,b=n<6?8+n*11:86,f=jevn(n,478,238,-90-b,-90+b,4);o.forEach((k,i)=>P[k]=[...f(n<2?.5:i/(n-1)),0])}return P;
  }
  // Streken går helt inn til sirkelen. r er hvor stor den er.
  const bue=([x,y,i],m,r=i?m?20:26:m?14:17)=>{const d=Math.hypot(x,y)||1,b=m?8:22,fra=Math.min(.45,(m?37:54)/d),til=Math.max(.55,1-(r-1)/d);let o='';for(let i=0;i<=14;i++){const t=fra+(til-fra)*i/14,w=2*t*(1-t)*b;o+=(i?'L':'M')+(t*x-y/d*w).toFixed(1)+' '+(t*y+x/d*w).toFixed(1)}return o};
  const node=(x,[a,b,i])=>`<button class="lt-nd ${i?'inne':'ute'} ${nær(x)?'work':''}" ${nid(x)} style="transform:translate(${a.toFixed(1)}px,${b.toFixed(1)}px)" aria-label="${lab(x)}">${ti(x)}${i?prikker(x):''}${pr(x)}<span class="lt-tx"><b class="el" title="${esc(x.n)}">${esc(x.n)}</b>${i?`<small>${setn(x)}</small>`:''}</span></button>`;
  // Streken til et stille team tegnes ikke når den går bak et team som jobber, eller navnet under det.
  const bak=(p,P,s)=>W().some(x=>{const q=P[x.k];for(let i=2;i<19;i++){const a=p[0]*i/20-q[0],b=p[1]*i/20-q[1];if(s?Math.hypot(a,b)<28:Math.abs(a)<78&&b>-34&&b<94)return true}return false});
  // Med avdelinger: én boks for hver rundt sjefen, og på smalt under hverandre. Blir det mange i en rad, blir hver plass smalere.
  const avdL=()=>Object.keys(AVD).map(g=>[g,D.N.filter(x=>x.g===g)]).filter(g=>g[1].length);
  const avdT=L=>{const w=L.filter(x=>x.st==='work').length,d=L.filter(x=>x.st==='deg').length;return w?`${w} working`:d?`${d} need${d<2?'s':''} you`:'Quiet'};
  const boks=([g,L],s)=>`<div class="oy" role="group" aria-label="${AVD[g][0]}" data-key="${g}" style="--q:${AVD[g][1]}${s||''}"><h3>${AVD[g][0]}<small>${avdT(L)}</small></h3><div>${L.map(x=>`<button class="tn${nær(x)?'':' r'}" ${nid(x)} aria-label="${lab(x)}"><span class="tw">${ti(x)}${prikker(x)}${pr(x)}</span><b title="${esc(x.n)}">${esc(x.n)}</b></button>`).join('')}</div></div>`;
  const avdKrets=()=>{const A=avdL();if(smal())return`<div class="ks${hv()}" id="ltkr">${bs()}${A.map(a=>boks(a)).join('')}</div>`;
    const S=[],B=[];for(const[G,y]of[['mdo',-205],['px',205]]){const R=A.filter(a=>G.includes(a[0])),n=R.reduce((s,a)=>s+a[1].length,0),c=Math.min(104,(1060-20*(R.length-1)-14*R.length)/Math.max(1,n)),w=a=>Math.max(150,a[1].length*c+14);let x=-(R.reduce((s,a)=>s+w(a),0)+20*(R.length-1))/2;for(const a of R){const b=w(a),m=x+b/2;B.push([a,m,y,b,c]);x+=b+20}}
    for(const[g,x]of[['u',-1],['k',1]]){const a=A.find(a=>a[0]===g);if(a){const c=Math.min(104,330/a[1].length),b=Math.max(222,a[1].length*c+14);B.push([a,x*(523-b/2),0,b,c])}}
    for(const[a,x,y,b]of B){if(!y){S.push(`<path data-l="g:${a[0]}" d="M${Math.sign(x)*58} 0H${Math.sign(x)*(523-b)}"/>`);continue}const Y=Math.sign(y)*(Math.abs(y)-86),X=Math.min(x+b/2-30,Math.max(x-b/2+30,x*Y/y)),d=Math.hypot(X,Y),u=y>0&&Math.abs(X*76/Y)<(D.sier.length>14?100:68)?76/Y:58/d;S.push(`<path data-l="g:${a[0]}" d="M${(X*u).toFixed(1)} ${(Y*u).toFixed(1)}Q${(X*(u+1)/2-Y/d*5).toFixed(1)} ${(Y*(u+1)/2+X/d*5).toFixed(1)} ${X.toFixed(1)} ${Y}"/>`)}
    PO={};return`<div class="kr kA avd${hv()}" id="ltkr">${svg(S.join(''))}${bs('mi')}${Object.keys(AVD).flatMap(g=>B.filter(b=>b[0][0]===g)).map(([a,x,y,b,c])=>boks(a,`;left:calc(50% + ${x.toFixed(1)}px);top:calc(50% + ${y}px);width:${b.toFixed(1)}px;--w:${c.toFixed(1)}px`)).join('')}</div>`};
  // I kretsen er det ingen liste ved siden av, så svaret står rett over, der det synes uten å rulle.
  const hsOver=()=>HSK?`<section class="lst hsu">${rad(T(HSK))}</section>`:'';
  const krets=()=>{if(fo&&T(fo))return inni();fo='';if(D.avd)return hsOver()+avdKrets();const P=PO=plass(),s=smal();return`${s?'':hsOver()}<div class="lt-kr kA${s?' liten':''}${D.ro?' stil':''}${!s&&W().length>6?' tett':''}${hv()}" id="ltkr">${svg(`<g class="rng">${s?'<circle r="92"/><circle r="153"/>':D.ro?'<ellipse rx="240" ry="122"/><ellipse rx="390" ry="200"/>':'<ellipse rx="330" ry="176" cy="8"/><ellipse rx="478" ry="238" cy="4"/>'}</g>${(D.ro?[]:D.N).map(x=>`<path data-l="${esc(x.k)}" class="${nær(x)?'work':bak(P[x.k],P,s)?'bak':''}" d="${bue(P[x.k],s)}"/>`).join('')}`)}${bo()}${D.N.map(x=>node(x,P[x.k])).join('')}</div>${s?liste(W().length?W():O().slice(0,6)):''}`};
  // Inne i et team: opptil åtte hjelpere står i ringen. Er det flere, står de seks første som jobber, der, og resten som små figurer tett rundt teamet. På smalt står alle i én ring uten navn, for navnene er i listen under.
  const hjPos=n=>{const[a,b]=smal()?[128,108]:[222,178];return Array.from({length:n},(_,i)=>{const t=((n===2?180:n===4?-135:-90)+360/n*i)*Math.PI/180;return[Math.cos(t)*a,Math.sin(t)*b-(smal()?0:14)]})};
  const inni=()=>{const x=T(fo),s=smal(),m=mange(x),H=hjRad(x),A=!m?H:s?[]:iArb(x).slice(0,6),U=new Set(A),L=H.filter(h=>!U.has(h)),P=hjPos(A.length),[b,h]=s?[380,m?340:H.length?350:190]:[640,560],cy=s?0:-14,r=m&&s?[150,140]:s?[128,108]:[222,178],z=s?Math.min(30,870/L.length):Math.min(24,490/L.length),at=(a,b)=>`left:calc(50% + ${a.toFixed(1)}px);top:calc(50% + ${b.toFixed(1)}px)`;PO={};
    return`<div class="ih${hv()}" data-key="${esc(fo)}">${alle()}<div class="sc" id="ltsc" style="width:${b}px;height:${h}px"><svg viewBox="${-b/2} ${-h/2} ${b} ${h}" width="${b}" height="${h}" aria-hidden="true">${H.length?`<ellipse cy="${cy}" rx="${r[0]}" ry="${r[1]}"/>`:''}${A.map((h,i)=>{const[X,Y]=P[i],y=m?Y-cy:Y,c=m?cy:0;if(m&&Math.abs(X)<5&&y<0)return'';const d=Math.hypot(X,y),u=(m?98:54)/d,v=1-42/d;return`<path data-l="h:${esc(h.i)}" d="M${(X*u).toFixed(1)} ${(y*u+c).toFixed(1)}L${(X*v).toFixed(1)} ${(y*v+c).toFixed(1)}"/>`}).join('')}</svg>
      <div class="lt-mid" id="ltbo">${ti(x,'hs1')}${H.length?'':'<small>No helpers right now</small>'}</div>${A.map((h,i)=>`<div class="hjn ${h.s}" data-key="${esc(h.i)}" style="${at(...P[i])}"><span class="hb">${fig(h.f)}${h.s==='ok'?hake:''}</span><b class="el" title="${esc(h.n)}">${esc(h.n)}</b><small title="${ren(h.w)}">${h.s==='ok'?'Done':h.w}</small></div>`).join('')}${L.map((h,i)=>{const a=(-90+360/L.length*i)*Math.PI/180;return`<div class="hjn li8 ${h.s}" aria-hidden="true" data-key="${esc(h.i)}" title="${esc(h.n)}${h.w?`: ${ren(h.w)}`:''}" style="--z:${z.toFixed(1)}px;${at(Math.cos(a)*(s?150:80),Math.sin(a)*(s?140:80)+cy)}"><span class="hb">${fig(h.f)}</span></div>`}).join('')}</div>${om(x,!s)}</div>`};
  /* B: Wheel */
  const pkt=(v,r)=>{const t=(v-90)*Math.PI/180;return(Math.cos(t)*r).toFixed(1)+' '+(Math.sin(t)*r).toFixed(1)};
  const stykke=(a,b,r,Ro,g=1.2)=>{if(b-a>=359.9)return`M0 ${-Ro}A${Ro} ${Ro} 0 1 1 -.1 ${-Ro}ZM0 ${-r}A${r} ${r} 0 1 0 .1 ${-r}Z`;const i=Math.min(g*60/r,(b-a)/3),u=Math.min(g*60/Ro,(b-a)/3),f=b-a>180?1:0;return`M${pkt(a+u,Ro)}A${Ro} ${Ro} 0 ${f} 1 ${pkt(b-u,Ro)}L${pkt(b-i,r)}A${r} ${r} 0 ${f} 0 ${pkt(a+i,r)}Z`};
  // Hjelperne i hjulet: en egen bit hver, og over åtte en blå og en grønn etter andelen.
  const hjBiter=(x,a,b)=>{const n=x.H.length;if(!n)return[];const w=iArb(x).length,c=a+(b-a)*w/n;return mange(x)?[['work',a,c],['ok',c,b]].filter(s=>s[2]>s[1]).map(([s,a,b])=>[s,stykke(a,b,191,203)]):x.H.map((h,i)=>[h.s,stykke(a+(b-a)/n*i,a+(b-a)/n*(i+1),191,203)])};
  const hjSted=(a,b)=>{const t=((a+b)/2-90)*Math.PI/180;return[50+Math.cos(t)*140/5.2,50+Math.sin(t)*140/5.2].map(v=>v.toFixed(2)+'%')};
  // Avdelingene ligger i en ring ytterst. Navnet snus nede, så det aldri står på hodet, og blir mindre når biten er kort.
  const avdBuer=G=>{const A={};for(const x of D.avd?D.N:[]){const p=G[x.k];if(!p)continue;(A[x.g]||=[...p])[1]=p[1]}return A},avdVei=(a,b)=>{const m=((a+b)/2%360+360)%360,ned=m>90&&m<270,r=ned?229:219,f=b-a>184?1:0;return[stykke(a,b,207,240),`M${ned?pkt(b-2,r):pkt(a+2,r)}A${r} ${r} 0 ${f} ${ned?0:1} ${ned?pkt(a+2,r):pkt(b-2,r)}`]};
  const avdRing=G=>Object.entries(avdBuer(G)).map(([g,[a,b]])=>{const[d,t]=avdVei(a,b),n=AVD[g][0],st=Math.min(smal()?17:15,Math.floor((b-a-5)*Math.PI/180*215/n.length/.58));return`<g class="lt-gr" data-l="r:${g}" style="--q:${AVD[g][1]}"><path data-g="${g}" d="${d}"/><path data-g="${g}" id="ltgs-${g}" d="${t}"/>${st<9?'':`<text style="font-size:${st}px"><textPath href="#ltgs-${g}" startOffset="50%">${n}</textPath></text>`}</g>`}).join('');
  const hjul=()=>{if(vH&&!T(vH))vH='';const L=D.N,vk=x=>nær(x)?1.35:.85,tot=L.reduce((n,x)=>n+vk(x),0)||1,y=vH&&T(vH);let a=-40;PO={};
    const bitene=L.map(x=>{const b=a+360/tot*vk(x),d=(a+b)/2-90;PO[x.k]=[a,b];const o=`<g ${nid(x)} class="lt-sg ${nær(x)?'work':''}${x.st==='deg'?' deg':''}${y?x===y?' paa':' dim':''}" style="--q:${x.q};--x:${(Math.cos(d*Math.PI/180)*5).toFixed(1)}px;--y:${(Math.sin(d*Math.PI/180)*5).toFixed(1)}px"><path d="${stykke(a,b,92,188)}"/>${hjBiter(x,a,b).map(([s,d])=>`<path class="lt-hs ${s}" d="${d}"/>`).join('')}</g>`;a=b;return o}).join('');
    // Uten avdelinger er navnet på en stille chat bare å se her, så de står under de som jobber.
    const V=først2(D.avd?W().length?W():O().slice(0,6):[...W(),...O()].slice(0,Math.max(8,W().length))),deg=V.filter(x=>x.st==='deg'),R=x=>rad(x,D.ro),nvn=D.avd&&!y?avdL().map(([g])=>{const M=V.filter(x=>x.g===g&&x.st!=='deg');return M.length?`<h3 data-key="${g}" style="--q:${AVD[g][1]}"><i></i>${AVD[g][0]}</h3>${M.map(R).join('')}`:''}).join(''):'';
    return`<div class="kC${D.ro?' stil':''}${hv()}" id="ltkr"><div class="hw"><svg viewBox="-260 -260 520 520" aria-hidden="true"><g>${bitene}${avdRing(PO)}</g></svg>${bs('mi')}${L.map(x=>{const[p,q]=PO[x.k],[l,t]=hjSted(p,q);return`<button class="lt-nd lt-hn ${nær(x)?'inne':'ute'}${y&&x!==y?' dim':''}" ${nid(x)} style="--q:${x.q};left:${l};top:${t}" aria-label="${lab(x)}"${y?` aria-pressed="${x===y}"`:''} title="${esc(x.n)}">${ic(x.i)}${pr(x)}</button>`}).join('')}</div>
      <section class="hl${y?' en':''}">${y?alle()+om(y):D.avd?deg.map(R).join('')+nvn:V.map(R).join('')}</section></div>`};
  /* C: Tree */
  const kort=x=>{const å=vT===x.k;return`<div class="tl" data-key="${esc(x.k)}"><button class="tk${nær(x)?'':' ro'}" ${nid(x)}${D.ro||x.st==='deg'?'':` aria-expanded="${å}"`}><span class="tw">${ti(x,'sm1')}${pr(x)}</span><span><b>${esc(x.n)}</b><small>${x.k===HSK?hsSetn(x):setn(x)}</small>${å?'':figurer(x)}</span></button>${x.k===HSK?hsBoks():''}${å?`<div class="tf" style="--q:${x.q}">${x.H.length?hjListe(x):'<p class="ih0">No helpers right now</p>'}${apne(x)}</div>`:''}</div>`};
  const tre=()=>{if(vT&&!T(vT))vT='';const G=D.avd?avdL().map(([g,L])=>[g,...AVD[g],L]):[['c','Claude','#8a8f9c'],['x','Codex','#8a8f9c']].map(g=>[...g,D.N.filter(x=>x.e===g[0])]).filter(g=>g[3].length),n=G.length;
    return`<div class="te${hv()} g${n}${D.avd?' avd':''}${n>3&&br/n<155?' to':''}" id="ltte">${bs()}<div class="ko" style="--n:${n>3&&br/n<155?3:n}">${G.map(([g,nv,q,L])=>`<div class="av" role="group" aria-label="${nv}" data-key="${g}" style="--q:${q}"><h3><i></i>${nv}<small>${avdT(L)}</small></h3><div>${L.map(kort).join('')}</div></div>`).join('')}</div></div>`};
  // Strekene måles etter at alt har fått plass. offset er i sidens egne mål, også når MAYA er forstørret.
  const pos=(e,r)=>{let x=0,y=0;for(let a=e;a&&a!==r;a=a.offsetParent){x+=a.offsetLeft;y+=a.offsetTop}return{x,y,w:e.offsetWidth,h:e.offsetHeight}};
  // Oppgaven fra sjefen og svaret fra chatten (ai-oppdrag). OP={k: 'id|tid', d: svaret fra oppdrag.js, lest}. Bare i minnet, og bare mens linjen er åpen. Alt i den er skrevet av andre, så det vises som ren tekst.
  let OP=null;const OPNEI={borte:'The log of this chat is gone from this PC.',uten:'This task is not in the log of the chat.',spill:'It is shown when you close the game.',feil:'Couldn’t read the log of this chat.'};
  const oppBoks=k=>{const o=OP.d,b=D.b==='x'?'x':'c',del=(i,t,s,c='')=>`<div>${i}<b>${t}</b>${s?`<p class="${c}" ${s.length>600?'tabindex="0"':''}>${esc(s)}</p>`:''}</div>`;return`<article class="opp" data-key="opp${k}">${o.st!=='ok'?`<p class="onei">${OPNEI[o.st]||OPNEI.feil}</p>`:del(`<span class="om${b}">${ic(b==='x'?'logo-codex':'logo-claude')}</span>`,'The boss asked',String(o.q))+del(ic('message-circle'),o.sv?`The answer, ${nårT(o.t)}`:'No answer yet',String(o.sv||''))}</article>`};
  async function oppLes(){const o=OP;if(!o||o.leser)return;o.leser=true;let d;try{d=JSON.parse(await desk.fs.readFile('oppdrag:'+o.k))}catch{d={st:'feil'}}o.leser=false;o.lest=Date.now();if(OP!==o)return;const ny=!o.d;if(JSON.stringify(d)===JSON.stringify(o.d))return;o.d=d;if(!R())return;tegn();if(ny&&!rolig()){const e=q('.lt-opp');e?.animate([{height:0,opacity:0,overflow:'clip'},{height:e.offsetHeight+'px',opacity:1,overflow:'clip'}],{duration:280,easing:STOR})}}
  // Er svaret ikke kommet, eller var et spill foran, ser vi etter igjen mens linjen er åpen.
  const oppSe=()=>{if(OP?.d&&R()&&!roBorte()&&!playing()&&(OP.d.st!=='ok'&&OP.d.st!=='uten'||OP.d.st==='ok'&&!OP.d.sv)&&Date.now()-OP.lest>1e4)oppLes()};addEventListener('hashchange',()=>{OP=null});
  const dagHtml=()=>D.L.length?`<section class="lgg"><h3>Today</h3>${D.L.map(([t,x,s,o])=>{const i=`<time>${klok(t)}</time>${x?ti(x,'xs'):lg(D.b)}<span>${x?`<b>${esc(x.n)}</b> `:''}${s}</span>`,å=!!o&&OP?.k===o&&!!OP.d;return o?`<button data-do="lagopp" data-id="${o}" aria-expanded="${å}">${i}</button>${å?oppBoks(o):''}`:`<div data-key="${t}">${i}</div>`}).join('')}</section>`:'';
  function les(v){
    const p=sjef(v.w),paa=!!p?.paa,N0=lag(v),ro=erRo(v,N0),N=ro?roLag(v,N0):N0,deg=paa&&p.spor;D={w:v.w,p,N,ro,avd:harAvd(v),b:har(p)?p.k:'d',ser:paa&&!!p.ser,deg};D.navn=D.b==='s'?'In the cloud':NV[D.b];
    D.sier=har(p)?gjør(p,N):talt(N)||'Nobody is working';D.L=dagen(D.b==='d'?null:p,N0);
  }
  const TEGN={A:()=>krets(),B:()=>hjul(),C:()=>tre()};
  // Inne i et team står dagen til teamet, ikke til alle.
  function inn(){return D.N.length?TEGN[vis()]()+(fo||vH?'':dagHtml()):empty(AINAA||!own||demo?'No one is working here right now. Start a chat, and it shows up here.':'Reading the chats…')+dagHtml()}
  // Bare det som er nytt, byttes. Noder kjennes igjen på data-n, data-l og data-key, så ingenting hopper eller begynner forfra.
  const nkl=e=>{const d=e.dataset||{},k=[d.n,d.l,d.key,d.id&&!d.n?d.do+d.id:undefined].filter(x=>x!==undefined).join('|');return k?e.nodeName+'|'+k:''};
  function lapp(a,b){
    if(a.isEqualNode(b))return;
    for(const{name:n,value:w}of[...b.attributes])if(a.getAttribute(n)!==w)a.setAttribute(n,w);for(const{name:n}of[...a.attributes])if(!b.hasAttribute(n))a.removeAttribute(n);
    const G=new Map,merk=(L,f)=>{const c={};for(const e of L){if(e.dataset?.fri!==undefined)continue;let k=nkl(e)||e.nodeName;c[k]=(c[k]||0)+1;f(k+'#'+c[k],e)}};merk([...a.childNodes],(k,e)=>G.set(k,e));let sist=null;
    merk([...b.childNodes],(k,e)=>{const g=G.get(k);let n=e;if(g){G.delete(k);n=g;if(g.nodeType===3){if(g.data!==e.data)g.data=e.data}else if(g.nodeType===1)lapp(g,e)}let ny=sist?sist.nextSibling:a.firstChild;while(ny&&ny!==n&&(ny.dataset?.fri!==undefined||[...G.values()].includes(ny)))ny=ny.nextSibling;if(ny!==n)a.insertBefore(n,ny);sist=n});for(const e of G.values())e.remove();
  }
  // Er alt som sist, røres ingenting. HT er det som sto der sist, og HE er noden det sto i.
  let HT='',HE=null;
  function tegn(){
    const r=R(),v=pro();if(!r||!v)return;br=r.clientWidth||br||1000;const sKr=r.firstChild;const s=vis()+(smal()?'s':'')+(fo?'i':'')+v.w;les(v);const hsNy=hsVelg()&&!!sKr,h=X(inn()).replace(HSM,()=>hsInni());r.classList.toggle('lt-sm',smal());
    const ny=!(VK===s&&r.firstChild),lik=!ny&&HE===r&&HT===h,k=document.createElement('div');HT=h;HE=r;if(!lik)k.innerHTML=h;const før=!ny&&!rolig()&&vis()==='C'?rekt():null,hjFør=!ny&&fo&&!rolig()?hjPlass():null;if(lik);else if(!ny){const inn=document.activeElement,f=r.contains(inn)&&nkl(inn);const H=document.createElement('div');H.id=r.id;H.className=r.className;H.append(...k.childNodes);lapp(r,H);if(f&&!r.contains(document.activeElement))Q('button').find(e=>nkl(e)===f)?.focus({preventScroll:true})}else{r.replaceChildren(...k.childNodes);if(!utenInn)AK={};VA=null}VK=s;skala();etter(før,ny,hjFør);const l=levert(),hj=hjNytt();if(l)lys(l,true);else if(hj)hjLys(hj);if(HSK){if(hsNy&&!rolig())hsInn();if(!PN||PN==='*'){acMerk();rsEtter()}}
    for(const b of document.querySelectorAll('.lt-byt button'))b.setAttribute('aria-pressed',b.dataset.id===vis());panelTegn();
  }
  const hsInn=()=>{const e=q('.lt-hsv');if(e)e.animate([{height:0,opacity:0,overflow:'clip'},{height:e.offsetHeight+'px',opacity:1,overflow:'clip'}],{duration:280,easing:STOR})};
  // Kretsen er tegnet for 1080 punkter, eller 372 på smalt, og scenen inne i et team for 640. De skaleres til plassen som er der. Hjulet følger bredden selv.
  const skala=()=>{const k=$('ltkr'),s=$('ltsc');if(k?.classList.contains('lt-kA'))k.style.zoom=smal()?Math.min(1.3,Math.max(.8,br/372)):Math.min(1.1,br/1080);if(s)s.style.zoom=smal()?Math.min(1.15,br/380):Math.min(1,(br-400)/640)};
  // Ingen jobber: peker du på en rad, lyser biten i hjulet, og omvendt.
  document.addEventListener('pointerover',e=>{if(!D?.ro||!R())return;const k=e.target.closest?.('#lagr [data-n]')?.dataset.n;for(const x of Q('.lt-sg,.lt-hl button'))x.classList.toggle('lt-pek',x.dataset.n===k)},{passive:true});
  new ResizeObserver(()=>{const r=R();if(r&&Math.abs(r.clientWidth-br)>1)tegn()}).observe(document.getElementById('main'));
  /* ---------- Panelet til høyre ---------- */
  let PN='',PW='';const SPM='<!--spm-->',RSM='<!--rsm-->';const LAAS=[['coins','Spending money'],['trash-2','Deleting something'],['rocket','Sending something out'],['git-branch','Changing the plan']];
  // Panelet til den som venter på deg: spørsmålet, valgene og feltet øverst, det samme som på raden under AI, Now (radsvar.js). Det blir stående etter svaret, og viser hva som skjer.
  function panelTeam(x){
    const r=x.id&&AINAA?.L.find(r=>r.id===x.id),deg=x.st==='deg',her=deg&&r&&rsAlle(r);if(her)svarKlar(r);
    return[`${ti(x,'hx')}<div class="hn2"><h2 class="el" title="${esc(x.n)}">${esc(x.n)}</h2><small class="${deg?'vt':''}">${deg?`Waiting for you${x.d?` since ${nårT(x.d)}`:''}`:x.st==='work'?'Working':x.g?AVD[x.g][0]:x.id?'Chat':''}</small></div>`,
      `${deg?`<p class="spq">${x.s}</p>${x.sp?.s?`<p class="sps">${esc(x.sp.s)}</p>`:''}`:`<p class="nu">${x.st==='work'?jo:''}<span>${x.s}</span></p>`}${her?`<div class="rsqp" data-ay="${x.id}">${RSM}</div>`:''}${deg&&x.o?`<div class="aqk"><button class="~bt ~bk" data-do="fdsvar" data-id="${esc(x.o)}">Answer</button></div>`:''}${hjDel(x)}${iDag(x)}${her?`<button class="~bt aap" data-do="acapne" data-id="${x.id}">${ic('message-circle')}Open the chat</button>`:apne(x)}`]}
  const nårT=t=>(key(t)===key(Date.now())?'':near(-until(key(t)))+' ')+klok(t);
  // Spørsmålet gjøres klart til å svares på. RS er det samme som på raden, så reglene er de samme: et valg fyller bare feltet, og ingenting sendes når chatten har spurt om noe nytt.
  function svarKlar(r,hjul=false){
    if(RS?.id!==r.id||!RS.pan||!!RS.hjul!==hjul)RS={id:r.id,t:Date.now(),d:null,R:[r.id],pan:true,hjul,fokus:true,lest:0};const m=RS;if(!m.d&&!m.nei&&Date.now()-m.lest>1e4){m.lest=Date.now();setTimeout(()=>{if(RS===m)rsLes()})}rsNyttNr(r);
  }
  const svar=x=>{const r=x.id&&AINAA?.L.find(r=>r.id===x.id);if(r&&(rsVent(r)||(rsQ(r)?rsQ(r).lang:r.sp?.l)))return rsVent(r)&&r.fast?DO.aivindu(r.id):DO.acapne(r.id);panel(x.k)};
  function panelInn(){
    const v=pro();if(!v)return'';if(!D||D.w!==v.w||!R()){br=br||1000;les(v)}if(PN!=='*'){const x=T(PN);return x?panelTeam(x):''}
    const p=D.p,b=har(p)?p.k:'d',sp=p?.spor&&acSpor(p.sp||p.id)[0];
    return[`<h2 class="el">Who is the boss of ${esc(aprNavn(v.w))}?</h2>`,`${!p?.spor?'':p.k==='s'?SPM:`<div class="spk"><p>${sp?esc(sp.V?.[0]?.q||sp.L?.[0]?.[1]||'').replace(/\n+/g,'<br>'):'The boss has a question for you.'}</p><button class="~bt ~bk" data-do="acapne" data-id="${p.sp||p.id}">Answer</button></div>`}<div class="sjv" role="group" aria-label="Boss">${(sky=>['d',...(sky?['s']:[]),'c','x'].map(k=>[k,sky&&k==='c'?'Claude on this PC':NV[k]]))(b==='s'||aprErMaya(v.w)).map(([k,n])=>`<button data-do="lagvelg" data-id="${k}" aria-pressed="${b===k}">${lg(k)}${n}${b===k?ic('check'):''}</button>`).join('')}</div>${b==='d'?'':`<h3>Always asks you</h3>${LAAS.map(([i,t])=>`<div class="lt-rd">${ic(i)}<span>${t}</span>${ic('lock')}</div>`).join('')}<h3>Notifies you</h3><div class="lt-rd"><span>When it needs an answer</span><em>Always</em></div><div class="lt-rd"><label for="ltvars">When a task is done</label><input type="checkbox" class="~sw" role="switch" id="ltvars" ${vValg('aisjef').w?'checked':''}></div>${sjfbLite()}${b==='s'?'':'<div class="lt-rd"><span>Rounds on one task before it asks you</span><em>3</em></div>'}`}${p?.id?`<button class="~bt aap" data-do="acapne" data-id="${p.id}">${ic('message-circle')}Open its chat</button>`:''}${p?X(kopRader(v.w)):''}`];
  }
  function panelTegn(){
    let e=$('ltp');const I=PN&&panelInn();if(!I){PN='';e?.remove();return}
    if(!e){e=document.createElement('aside');e.id='ltp';e.tabIndex=-1;e.innerHTML=X(`<header></header><div class="nyi"></div>`);document.body.append(e);acPlass()}e.setAttribute('aria-label',PN==='*'?'The boss':T(PN)?.n||'');
    const[h,i]=I.map(X).map(t=>t.replace(SPM,()=>{const Q=acSkyQ().filter(q=>q.b.w===D?.w);return Q.length?`<div class="lt-spb">${Q.map(acBoks).join('')}</div>`:''}).replace(RSM,()=>{const r=AINAA?.L.find(r=>r.id===PN);return r&&RS?.id===r.id?rsInni(r):''})),sett=(x,s)=>{if(x.ltH===s)return;const f=x.contains(document.activeElement)&&document.activeElement,k=f&&(f.id?'#'+f.id:`[data-do="${f.dataset.do}"][data-id="${CSS.escape(f.dataset.id||'')}"]`);const C=f&&f.type==='text'?[f.selectionStart,f.selectionEnd]:null;x.innerHTML=s;x.ltH=s;if(k){const n=x.querySelector(k);n?.focus({preventScroll:true});if(n&&C){const t=RS&&acUtk.get(RS.id);if(n.id==='rsf'&&t)n.value=t;n.setSelectionRange(...C)}}};sett(e.firstChild,h+`<button class="bt ikon" data-do="laglukk" aria-label="Close" title="Close">${ic('x')}</button>`);sett(e.lastChild,i);e.classList.toggle('lt-sv',!!e.querySelector('.lt-rsqp'));acMerk();rsEtter();
  }
  let panelFra=null;const panel=k=>{nyLukk();npLukk();acLukk();skLukkAlt();panelFra=document.activeElement?.dataset?.do+'|'+(document.activeElement?.dataset?.id||'');PN=k;PW=pro()?.w;R()?tegn():panelTegn();if(k==='*')kopHent(PW).then(ny=>{if(ny)panelTegn()});$('ltp')?.focus({preventScroll:true})},lukk=()=>{if(!PN)return;PN='';if(RS?.pan)RS=null;R()?.firstChild&&D?tegn():panelTegn();const[d,i]=(panelFra||'').split('|');[...document.querySelectorAll(`[data-do="${CSS.escape(d||'')}"]`)].find(b=>(b.dataset.id||'')===i)?.focus({preventScroll:true})};
  document.addEventListener('keydown',e=>{if(e.key!=='Escape'||$('dlg').open||$('smeny'))return;if(PN){e.preventDefault();e.stopImmediatePropagation();lukk()}else if((fo||vH||vT)&&D&&R()&&!aich()&&(document.activeElement===document.body||R().contains(document.activeElement))){e.preventDefault();ut()}},true);
  document.addEventListener('change',e=>{if(e.target.id!=='ltvars'||venterPåFil())return;const w=e.target.checked;store.varsel={...store.varsel,aisjef:{m:w,w}};save()});
  for(const t of['click','hashchange'])window.addEventListener(t,()=>{if(PN)setTimeout(()=>{if(PN&&(PW!==pro()?.w||PN!=='*'&&!R())){PN='';if(RS?.pan)RS=null;panelTegn()}})});
  const aich=()=>document.querySelector('#aich,#npp,#nyo,#skp');
  const fokus=k=>Q('button').find(e=>e.dataset.n===k)?.focus({preventScroll:true}),ut=()=>{const k=fo||vH||vT;if(fo)gaa(k,false);else{vH=vT='';tegn()}fokus(k)};
  /* ---------- Bevegelsen ---------- */
  // Et lys går inne i streken fra kant til kant, og bare når noe ekte har skjedd: blått er en oppgave ut, grønt et svar inn. Ett om gangen, og minst seks sekunder mellom dem. Alt annet som er nytt, glir dit det skal.
  const NS='http://www.w3.org/2000/svg',BLÅ='#2f6df0',GRØ='#1c9a5b',UT='cubic-bezier(.22,.8,.24,1)',STOR='cubic-bezier(.32,.72,0,1)',LYSRO=6e3,bl=u=>u<.5?4*u*u*u:1-(-2*u+2)**3/2,vent=ms=>new Promise(f=>setTimeout(f,ms)),rolig=()=>document.hidden||glRolig()||lek();
  let AK={},VA=null,TW=0,lysT=0,SLUTT=null;
  const nd=(k,s)=>Q(s).find(e=>e.dataset.n===k),sv=(n,k)=>{const e=document.createElementNS(NS,n);if(k)e.setAttribute('class',k);return e},punkter=K=>'M'+K.map(p=>p[0].toFixed(1)+' '+p[1].toFixed(1)).join('L');
  const ring=(e,c)=>{if(!e)return;const i=document.createElement('i');i.dataset.fri='';i.className='lt-rg';i.style.setProperty('--c',c);e.append(i);i.animate([{opacity:.85,scale:1},{opacity:0,scale:1.55}],{duration:850,easing:UT}).onfinish=()=>i.remove();e.animate([{scale:1},{scale:1.07,offset:.3},{scale:1}],{duration:420,easing:'ease-out'})};
  const kant=(e,c)=>e?.animate([{outline:`2px solid ${c}00`,outlineOffset:'-1px'},{outline:`2px solid ${c}`,outlineOffset:'0px',offset:.2},{outline:`2px solid ${c}00`,outlineOffset:'7px'}],{duration:900,easing:'ease-out'});
  // Kretsen: et team glir langs banen, aldri gjennom sjefen, og streken følger med.
  const settA=(k,p)=>{AK[k]=p;const e=nd(k,'.lt-kA .lt-nd'),l=Q('.lt-kA path[data-l]').find(e=>e.dataset.l===k);if(e)e.style.transform=`translate(${p[0].toFixed(1)}px,${p[1].toFixed(1)}px)`;l?.setAttribute('d',bue([p[0],p[1],PO[k]?.[2]],smal()))};
  function flytt(M){
    const f=smal()?1:1.9,id=++TW,L=[],gml=AK;AK={};
    for(const k in M){const c=gml[k],t=M[k];if(!c||Math.hypot(c[0]-t[0],c[1]-t[1])<1){AK[k]=[t[0],t[1]];continue}const a=Math.atan2(c[1]*f,c[0]),q=Math.hypot(c[0],c[1]*f),s=Math.hypot(t[0],t[1]*f);let d=Math.atan2(t[1]*f,t[0])-a;if(d>Math.PI)d-=2*Math.PI;if(d<-Math.PI)d+=2*Math.PI;L.push([k,a,d,q,s-q,t])}
    if(!L.length)return;if(rolig()){for(const[k,,,,,t]of L)settA(k,[t[0],t[1]]);return}const t0=performance.now(),steg=n=>{if(id!==TW||!q('.lt-kA'))return;const u=rolig()?1:Math.max(0,Math.min(1,(n-t0)/950)),e=bl(u);for(const[k,a,d,q0,s]of L)settA(k,[Math.cos(a+d*e)*(q0+s*e),Math.sin(a+d*e)*(q0+s*e)/f]);if(u<1)requestAnimationFrame(steg)};steg(t0);
  }
  // Hjulet: bitene vokser og krymper i stedet for å bytte plass.
  const settB=G=>{VA=G;for(const k in G){const[a,b]=G[k],g=nd(k,'.lt-sg'),x=T(k);if(!g||!x)continue;g.firstElementChild.setAttribute('d',stykke(a,b,92,188));const S=hjBiter(x,a,b);[...g.querySelectorAll('.lt-hs')].forEach((e,i)=>{if(S[i])e.setAttribute('d',S[i][1])});const n=nd(k,'.lt-hn');if(n)[n.style.left,n.style.top]=hjSted(a,b)}const A=avdBuer(G);for(const g in A){const[d,t]=avdVei(...A[g]),P=Q('.lt-gr path').filter(e=>e.dataset.g===g);P[0]?.setAttribute('d',d);P[1]?.setAttribute('d',t)}};
  function vri(){
    const G=PO,F=VA;VA=G;const id=++TW;if(!F||rolig()||!Object.keys(G).every(k=>F[k])||!Object.keys(G).some(k=>Math.abs(G[k][0]-F[k][0])+Math.abs(G[k][1]-F[k][1])>.3))return;
    const t0=performance.now(),steg=n=>{if(id!==TW||!q('.lt-kC'))return;const u=rolig()?1:Math.max(0,Math.min(1,(n-t0)/850)),e=bl(u),o={};for(const k in G)o[k]=[0,1].map(i=>F[k][i]+(G[k][i]-F[k][i])*e);settB(u<1?o:G);if(u<1)requestAnimationFrame(steg)};steg(t0);
  }
  // Treet: streken fra sjefen til hver avdeling. Lyset går den samme veien, og så lyser raden opp. Er det to rader med avdelinger, går strekene bare til den øverste.
  const sti=e=>{const te=$('ltte'),m=pos($('ltbo'),te),b=pos(e,te),x=b.x+b.w/2,bx=m.x+m.w/2,by=b.y-19;return Math.abs(bx-x)<1?[[bx,m.y+m.h+5],[bx,b.y]]:[[bx,m.y+m.h+5],[bx,by],[x,by],[x,b.y]]},første=()=>{const L=Q('.lt-av'),y=L[0]?.offsetTop;return smal()?[]:L.filter(e=>e.offsetTop===y)};
  const rund=(K,R=8)=>{const U=[K[0]];for(let i=1;i<K.length-1;i++){const p=K[i],d=q=>{const l=Math.hypot(q[0]-p[0],q[1]-p[1])||1,m=Math.min(R,l/2);return[p[0]+(q[0]-p[0])/l*m,p[1]+(q[1]-p[1])/l*m]},a=d(K[i-1]),b=d(K[i+1]);for(let t=0;t<=1.001;t+=.2)U.push([0,1].map(j=>(1-t)*(1-t)*a[j]+2*t*(1-t)*p[j]+t*t*b[j]))}U.push(K.at(-1));return U};
  let teO=null;function grein(){const te=$('ltte');if(!te)return;let s=te.querySelector('.lt-grn');if(!s){s=sv('svg','lt-grn');s.dataset.fri='';s.setAttribute('aria-hidden','true');s.append(sv('path'));te.prepend(s);teO?.disconnect();teO=new ResizeObserver(()=>grein());teO.observe(te)}const d=første().map(e=>punkter(rund(sti(e)))).join('');if(s.firstChild.getAttribute('d')!==d)s.firstChild.setAttribute('d',d)}
  // Kortene i Tree: rette flytt glir. Bytter noe både rad og kolonne, tones det inn på den nye plassen.
  const FL='.lt-tk',flk=e=>e.dataset.n,rekt=()=>new Map(Q(FL).map(e=>{const b=e.getBoundingClientRect();return[flk(e),[b.left,b.top,e.classList.contains('lt-tk')]]}));
  function gli(før){const r=R(),z=r.getBoundingClientRect().width/(r.offsetWidth||1)||1;for(const e of Q(FL)){const g=før.get(flk(e));if(!g)continue;const b=e.getBoundingClientRect(),x=(g[0]-b.left)/z,y=(g[1]-b.top)/z;if(Math.abs(x)+Math.abs(y)<=2)continue;if(g[2]!==e.classList.contains('lt-tk')||Math.abs(x)>8&&Math.abs(y)>8||Math.abs(y)>140)e.animate([{opacity:0,transform:'translateY(5px)'},{opacity:0,transform:'translateY(5px)',offset:.35},{opacity:1,transform:'none'}],{duration:620,easing:UT});else e.animate([{transform:`translate(${x}px,${y}px)`},{transform:'none'}],{duration:560,easing:STOR})}}
  // Første gang en visning vises, kommer alt fram der det står, sjefen først.
  function innAnim(){
    const pop=(e,i,f=.6)=>e?.animate([{opacity:0,scale:f},{opacity:1,scale:1}],{duration:460,delay:i,easing:'cubic-bezier(.2,1.25,.4,1)',fill:'backwards'}),b=$('ltbo');pop(b?.querySelector('span'),0,.8);Q('.lt-nd:not(.lt-hn),.lt-tn').forEach((e,i)=>{for(const c of e.children)pop(c,160+Math.min(i*32,240))});Q('.lt-oy,.lt-av').forEach((e,i)=>e.animate([{opacity:0,translate:'0 8px'},{opacity:1,translate:'0 0'}],{duration:320,delay:Math.min(i*28,240),easing:UT,fill:'backwards'}));Q('.lt-hn').forEach((e,i)=>pop(e,140+Math.min(i*28,240)));
    for(const e of Q('.lt-kr>svg>path,.lt-grn,.lt-gr'))e.animate([{opacity:0,offset:0}],{duration:500,delay:260,fill:'backwards'});Q('.lt-sg').forEach((e,i)=>{e.style.transformOrigin='0 0';e.animate([{opacity:0,transform:'scale(.9)'},{opacity:1,transform:'none'}],{duration:480,delay:60+Math.min(i*28,240),easing:UT,fill:'backwards'})});Q(FL).forEach((e,i)=>e.animate([{opacity:0,translate:'0 10px'},{opacity:1,translate:'0 0'}],{duration:420,delay:90+Math.min(i*26,240),easing:UT,fill:'backwards'}));
  }
  // Inn i et team og ut igjen: teamet glir til midten på 520 ms, hjelperne vokser ut én etter én, og strekene tegnes. Alle er ute på 0,6 sekunder, uansett hvor mange de er.
  const zoom=e=>e.offsetWidth?e.getBoundingClientRect().width/e.offsetWidth:1,tone=(e,o={})=>e?.animate([{opacity:0,...(o.y?{translate:`0 ${o.y}px`}:{})},{opacity:1,...(o.y?{translate:'0 0'}:{})}],{duration:o.d||340,delay:o.v||0,easing:UT,fill:'backwards'});
  const glid=(e,r)=>{if(!e||!r||rolig())return;const q=e.getBoundingClientRect(),z=zoom(e);if(q.width)e.animate([{transform:`translate(${(r.left+r.width/2-q.left-q.width/2)/z}px,${(r.top+r.height/2-q.top-q.height/2)/z}px) scale(${r.width/q.width})`},{transform:'none'}],{duration:520,easing:STOR})};
  const ut1=(e,v=0)=>{const r=e.parentNode;e.animate([{translate:`${r.offsetWidth/2-e.offsetLeft}px ${r.offsetHeight/2-e.offsetTop}px`,scale:.2,opacity:0},{opacity:1,offset:.45},{translate:'0 0',scale:1,opacity:1}],{duration:520,delay:v,easing:STOR,fill:'backwards'})};
  const tegnes=(p,v=0)=>{const n=p.getTotalLength();p.animate([{strokeDasharray:n,strokeDashoffset:n},{strokeDasharray:n,strokeDashoffset:0}],{duration:420,delay:v,easing:STOR,fill:'backwards'})};
  function voks(){
    if(rolig())return;const H=Q('.lt-hjn');H.forEach((e,i)=>ut1(e,170+i*Math.min(60,600/H.length)));Q('.lt-sc path[data-l]').forEach((e,i)=>tegnes(e,260+i*60));for(const e of Q('.lt-sc ellipse,[data-do=lagut]'))tone(e,{v:240});
    Q('.lt-om>*').forEach((e,i)=>tone(e,{y:8,d:320,v:160+Math.min(i,16)*24}));Q('.lt-tf li,.lt-tf>p,.lt-tf>button').forEach((e,i)=>tone(e,{y:-8,d:260,v:Math.min(i*40,600)}));
  }
  let rullet=0;function gaa(k,inn){
    const ikon=()=>(nd(k,'.lt-nd,.lt-tn')||q('.lt-mid'))?.querySelector('.lt-ti'),fra=ikon()?.getBoundingClientRect(),m=$('main');TW++;for(const e of Q('.lt-lag'))e.remove();fo=inn?k:'';AK={};if(inn)rullet=m.scrollTop;utenInn=true;VK='';tegn();utenInn=false;if(smal())m.scrollTop=inn?0:rullet;
    if(rolig())return;glid(ikon(),fra);if(inn)return voks();for(const e of Q('.lt-oy,.lt-kr>svg,#ltbo,.lt-nd .lt-tx'))tone(e);
  }
  let utenInn=false,ferskVK=false;
  function etter(før,ny,hjFør){
    const s=vis();if(s==='C')grein();if(s==='A'&&!fo&&!D.avd)flytt(PO);else if(s==='B')vri();if(ny){if(!utenInn&&!rolig()&&ferskVK)innAnim();ferskVK=false;return}if(før&&!rolig())gli(før);if(hjFør&&!rolig())hjGli(hjFør);
  }
  // Selve glimtet. Gir beskjed når det er framme, og da lyser mottakeren opp.
  function glimt(vert,K,c,lag,midt,foran){
    const s=sv('svg',lag?'lt-lag'+(midt?' lt-midt':''):''),g=lag?s:sv('g');g.dataset.fri='';g.setAttribute('aria-hidden','true');vert.insertBefore(g,foran||null);let L=0,an;
    for(const[len,o]of lag?[[74,.18],[44,.38],[20,1]]:[[70,.25],[34,.5],[14,1]]){const p=sv('path',lag?'':'lt-hly');p.setAttribute('d',punkter(K));p.style.cssText=`stroke:${c};${lag?'stroke-width:3;':''}opacity:${o}`;g.append(p);L=L||p.getTotalLength();p.style.strokeDasharray=`${len} ${L+300}`;an=p.animate([{strokeDashoffset:len},{strokeDashoffset:-L}],{duration:lag?Math.max(620,Math.min(1250,420+L*1.9)):520+L*2,easing:'cubic-bezier(.45,0,.35,1)',fill:'both'})}
    const ms=an.effect.getTiming().duration;setTimeout(()=>g.remove(),ms+40);return vent(ms*.86);
  }
  const langs=l=>{if(!l)return null;const n=l.getTotalLength();return Array.from({length:41},(_,i)=>{const p=l.getPointAtLength(n*i/40);return[p.x,p.y]})};
  async function hjulLys(k,inn,c){
    const g=nd(k,'.lt-sg'),G=g?.parentNode,a=VA?.[k];if(!G||!a)return;let m=(a[0]+a[1])/2%360;if(m>180)m-=360;const pt=(v,r)=>{const t=(v-90)*Math.PI/180;return[Math.cos(t)*r,Math.sin(t)*r]},K=Array.from({length:37},(_,i)=>pt(m*i/36,80));K.push(pt(m,100));
    const ut=()=>{const[x,y]=pt(m,5),z=(q('.lt-hw')?.offsetWidth||520)/520,o={duration:720,easing:'ease-in-out'};g.style.transformOrigin='0 0';g.animate([{transform:'none'},{transform:`translate(${x}px,${y}px)`,offset:.35},{transform:'none'}],o);nd(k,'.lt-hn')?.animate([{translate:'0 0'},{translate:`${x*z}px ${y*z}px`,offset:.35},{translate:'0 0'}],o)};
    if(inn){ut();await vent(160);K.reverse()}await glimt(G,K,c,false);if(!inn)return ut();const e=sv('circle','lt-hly');e.dataset.fri='';e.setAttribute('r','80');e.style.stroke=c;G.append(e);e.animate([{opacity:.9,strokeWidth:4},{opacity:0,strokeWidth:12}],{duration:800,easing:UT}).onfinish=()=>e.remove();
  }
  async function lys(k,inn){
    // Med avdelinger går lyset til avdelingen, og så lyser teamet opp. På smalt er det ingen strek, og da lyser bare teamet.
    if(rolig()||!R()||!D||!T(k)||fo||performance.now()-lysT<LYSRO)return;lysT=performance.now();const c=inn?GRØ:BLÅ,s=vis();if(s==='B')return hjulLys(k,inn,c);
    const kr=$('ltkr')||$('ltte'),b=$('ltbo'),e=nd(k,s==='C'?'.lt-tk':'.lt-nd,.lt-tn'),avd=D.avd;let K=null,skjult=false;if(!kr||!e||!b)return;
    if(s==='C'){const a=e.closest('.lt-av');if(første().includes(a))K=rund(sti(a))}
    else if(avd)K=langs(Q('path[data-l]').find(x=>x.dataset.l==='g:'+T(k).g));
    else{const l=Q('path[data-l]').find(x=>x.dataset.l===k),P=PO[k];if(!l||!P)return;skjult=l.classList.contains('lt-bak');K=langs(l);
      // Navnet under et stille team ligger over enden av streken. Lyset stopper før det.
      if(!smal()&&!P[2]&&P[1]<-20)K=K.filter(p=>Math.hypot(p[0]-P[0],p[1]-P[1])>62)}
    if(inn)K?.reverse();(inn?e.querySelector('.lt-ti'):b.querySelector('span'))?.animate([{scale:1},{scale:1.06},{scale:1}],{duration:320,easing:'ease-in-out'});await vent(160);if(!kr.isConnected)return;if(K&&!skjult)await glimt(kr,K,c,true,s==='A',s==='A'?b:null);
    if(s==='C')kant(inn?b:e,c);else ring(inn?b.querySelector('span'):e.querySelector('.lt-ti'),c);
  }
  // Hjelperne: når en har begynt eller blitt ferdig siden sist, kommer ett lys, aldri flere. Inne i teamet går det i streken til hjelperen, ellers fra sjefen til teamet.
  let HF=null;
  function hjNytt(){
    const F=HF,N=new Map(D.N.map(x=>[x.k,new Map(x.H.map(h=>[h.i,h.s]))]));HF={w:D.w,N};if(!F||F.w!==D.w)return null;
    for(const x of D.N){const g=F.N.get(x.k);if(!g||fo&&x.k!==fo)continue;for(const h of x.H){const f=g.get(h.i);if(h.s==='ok'&&f==='work')return[x.k,h.i,true];if(h.s==='work'&&f!=='work')return[x.k,h.i,false]}}return null;
  }
  const hjFinn=i=>Q('.lt-hjn').find(e=>e.dataset.key===i),hakes=e=>e?.querySelector('.lt-hk path')?.animate([{strokeDasharray:'0 1'},{strokeDasharray:'1 1'}],{duration:300,easing:UT});
  async function hjLys([k,i,ferdig]){
    if(rolig())return;if(!fo){await lys(k,ferdig);return}const e=hjFinn(i),sc=$('ltsc');if(!e||!sc)return;if(ferdig)hakes(e);if(performance.now()-lysT<LYSRO)return;lysT=performance.now();
    const b=e.querySelector('.lt-hb'),K=langs(Q('.lt-sc path[data-l]').find(p=>p.dataset.l==='h:'+i)),c=ferdig?GRØ:BLÅ,m=$('ltbo');if(ferdig){K?.reverse();b?.animate([{scale:1},{scale:1.08},{scale:1}],{duration:320,easing:'ease-in-out'});await vent(160)}else await vent(560);
    if(!sc.isConnected)return;if(K)await glimt(sc,K,c,true,true,m);ring(ferdig?m?.querySelector('.lt-ti'):b,c);if(!ferdig)b?.querySelector('.lt-fg path')?.animate([{translate:'0 0'},{translate:'0 -1.1px',easing:'ease-in'},{translate:'0 0'},{translate:'0 -.5px'},{translate:'0 0'}],{duration:460,easing:'ease-out'});
  }
  // De som alt står der, glir til den nye plassen, og en ny vokser ut fra teamet.
  const hjPlass=()=>new Map(Q('.lt-hjn').map(e=>[e.dataset.key,[e.offsetLeft,e.offsetTop]]));
  function hjGli(F){for(const e of Q('.lt-hjn')){const g=F.get(e.dataset.key);if(!g)ut1(e);else if(g[0]!==e.offsetLeft||g[1]!==e.offsetTop)e.animate([{translate:`${g[0]-e.offsetLeft}px ${g[1]-e.offsetTop}px`},{translate:'0 0'}],{duration:560,easing:STOR})}}
  // Uten en AI som sjef er det et svar fra en chat, eller noe et team har levert, som sender lyset. Det leses av tidene, og gjettes ikke.
  function levert(){const F=SLUTT,N={};for(const x of D.N)N[x.k]=Math.max(0,...x.T.map(t=>t[1]||0));SLUTT={w:D.w,N};if(!F||F.w!==D.w||D.p?.paa)return'';const nå=Date.now();return Object.keys(N).find(k=>k in F.N&&N[k]>F.N[k]&&nå-N[k]<18e4&&T(k).T.every(t=>t[1]!==null))||''}
  /* ---------- Det resten av siden bruker ---------- */
  // Teamet kommer først når det er et lag å se: en sjef, eller teamene til MAYA.
  const først=w=>!!sjef(w)?.paa||aprErMaya(w)&&atMed()&&!!ATL?.length;
  const byt=()=>X(`<span class="byt" role="group" aria-label="View">${Object.entries(LTVIS).map(([k,[n,i]])=>`<button data-do="lagvis" data-id="${k}" aria-pressed="${vis()===k}" title="${n}">${ic(i)}<span>${n}</span></button>`).join('')}</span>`);
  // Siden tegnes på nytt når noe annet på AI-siden er nytt. Da settes det samme laget inn igjen, så ingenting begynner forfra.
  let GR=null,GF='',GE=null;const inn2=()=>{const r=R();if(GR&&r&&r!==GR&&!GR.isConnected&&!r.firstChild){r.replaceWith(GR)}GR=R();const f=GF,g=GE;GF='';GE=null;if(roBorte()&&GR?.firstChild)gammel=true;else tegn();if(f&&document.activeElement===document.body)Q('button').find(e=>nkl(e)===f)?.focus({preventScroll:true});if(g?.e.isConnected&&document.activeElement===document.body){g.e.focus({preventScroll:true});if(g.v)g.e.setSelectionRange(...g.v)}};
  // Et felt du skriver i, er det samme etterpå, og får tilbake markøren der den var.
  const side=()=>{GR=R()||GR;const a=document.activeElement;if(GR?.contains(a)){GF=nkl(a);if(a.matches('input'))GE={e:a,v:a.type==='text'&&[a.selectionStart,a.selectionEnd]}}queueMicrotask(inn2);if(!lest)setTimeout(hent);return'<section class="lagsek"><div id="lagr" class="lt-r"></div></section>'};
  const knapp=v=>{if(!kan(v)||!v.O.length)return'';if(!lest)setTimeout(hent);const p=sjef(v.w),b=har(p)?p.k:'d';return X(`${b==='d'?'':`<button class="~bt ~ikon" data-do="lagstans" aria-label="${p.paa?'Stop the boss':'Start the boss again'}" title="${p.paa?'Stop the boss':'Start the boss again'}">${ic(p.paa?'pause':'play')}</button>`}<button class="~bt sjk" data-do="lagsjef" aria-label="${b==='d'?'You are the boss':`${NV[b]} is the boss`}">${lg(b)}<span>${b==='d'?'You<em> are the boss</em>':`${NV[b]}<em> is the boss</em>`}</span>${ic('chevron-down')}</button>`)};
  setInterval(()=>{if(!own||demo||document.hidden||roBorte()||playing()&&!document.hasFocus())return;if(!lest||R()||PN||S.some(p=>p.paa)&&page==='ai')hent()},2500);addEventListener('focus',()=>{if(gammel)setTimeout(hent)});setInterval(()=>{if(own&&!demo&&!roSpillForan())hent()},2e4);
  const LAGDO={lagvis:k=>{if(!has(LTVIS,k))return;if(k==='B')delete store.lagvis;else store.lagvis=k;fo=vH=vT='';VK='';ferskVK=true;save();tegn()},lagsjef:()=>{if(kan(pro())&&pro().O.length)panel('*')},lagvelg:k=>velg(k==='d'?'':k),lagstans:stans,laglukk:lukk,lagut:ut,
    lagta:k=>{const x=D&&T(k);if(!x)return;if(x.start){const v=pro();nyApne(v?.O.length?aiProOkt(v):'');if(NY){NY.k=x.start;nyTegn()}return}if(D.ro)return DO.acapne(x.id);if(x.st==='deg')return svar(x);const s=vis();if(s==='A'){gaa(k,true);q('[data-do=lagut]')?.focus({preventScroll:true})}else if(s==='B'){const g=vH;vH=vH===k?'':k;tegn();if(vH){voks();q('[data-do=lagut]')?.focus({preventScroll:true})}else fokus(g)}else{vT=vT===k?'':k;tegn();if(vT)voks();fokus(k)}},
    lagopp:k=>{if(OP?.k===k){OP=null;return tegn()}OP={k,d:null,lest:0};oppLes()},
    lagsvar:k=>{const x=D&&T(k);if(x)svar(x)},
    lagteam:n=>{lukk();atValg=n;pjsFane='naa';draw();document.querySelector('.aitm')?.scrollIntoView({block:'start'})}};
  // Det sjefene gjorde i et tidsrom, til «While you were away».
  const gjorde=(f,t)=>S.flatMap(p=>p.H.filter(h=>h.t>f&&h.t<=t&&h.id&&['oppgave','ferdig'].includes(h.s)).map(h=>({t:h.t,s:h.s,id:h.id,T:`${h.s==='oppgave'?'New task for':p.k==='s'?'Got the answer from':'Checked'} ${esc(navn(h.id))}`}))).sort((a,b)=>b.t-a.t);
  return{gjorde,navnet:id=>esc(navn(id)),panel:()=>panelTegn(),side,byt,knapp,først,tittel,ro,erSjef,hent,lukk,tegn,DO:LAGDO,hvem:w=>sjef(w)?.k||'',vis:()=>{const p=S.filter(p=>p.paa).sort((a,b)=>(b.H.at(-1)?.t||0)-(a.H.at(-1)?.t||0))[0];if(!p){location.hash='ai';return}aiFane='aipro';aiValgt=aiVId(p.w);pjsF();pjsFane='lag';if(page==='ai')draw();else location.hash='ai'}};
})();
