/* Fanen Team på et prosjekt: AI-sjefen, chattene og teamene, i seks visninger (MAYA åpner med Wheel. Skisser: ai-sjef-1 til ai-sjef-5). Settes inn foran start.js av build.py.
   Sjefen selv bor i program/src/sjef.js. Siden kjenner bare id-er og tall fra den, og tekstene kommer fra de samme stedene som på Chats.
   Alt her ligger i LT. Klassene skrives uten forstavelse og får lt- foran i X(). ~ foran et navn betyr at det er en felles klasse. */
// LTVIS: nøkkelen lagres i store.lagvis når den ikke er Wheel.
// Mathias kl. 04.10 UTC 1.1.2027: Wheel, Circle og Tree først. De tre i LTVENT er bygget, men vises ikke før Mathias har sett flere å velge mellom.
const LTVIS={B:['Wheel','gauge'],A:['Circle','locate-fixed'],C:['Tree','network']},LTVENT={D:['Lanes','chart-gantt'],E:['Metro','route'],F:['Branches','git-branch']};
const LT=(()=>{
  const X=h=>h.replace(/class="([^"]*)"/g,(m,c)=>`class="${c.split(/\s+/).filter(Boolean).map(x=>x[0]==='~'?x.slice(1):x==='i'||x==='aysp'||x==='el'?x:'lt-'+x).join(' ')}"`),R=()=>$('lagr'),q=(s,r=R())=>r?.querySelector(s),Q=(s,r=R())=>[...r?.querySelectorAll(s)||[]];
  const NV={c:'Claude',x:'Codex',d:'You'},FARGER=['#2f6df0','#7347d9','#0f8a9d','#c77700','#1c8a55','#d1356f','#d8601b','#148272','#c2409c','#5a6b85'],SVART='light-dark(#1b1b1f,#55565f)';
  // Teamene til MAYA i skyen har faste tegn. Et nytt team får et felles tegn.
  const TEAM={development:['hammer',0],'ai page':['sparkles',1],planning:['map',2],ideas:['lightbulb',3],codex:['logo-codex',-1],testing:['circle-check',4],improvement:['gauge',5],clips:['video',6],'game pages':['gamepad-2',1],animation:['zap',8],sessions:['history',7],voice:['mic',5],'music and voice':['music',5],music:['music',5],research:['search',9],'torn and pc time':['clock',2],'pc time':['clock',2]};
  /* ---------- Sjefen ---------- */
  let S=[],henter=false,lest=false;const ID=/^[cx][0-9a-f]{12}$/;
  const sjef=w=>S.find(p=>p.w===w)||null,erSjef=id=>S.find(p=>p.id===id||p.G.includes(id))||null;
  async function hent(){
    if(!own||demo||henter||document.hidden)return;henter=true;let L=null;
    try{const o=JSON.parse(await desk.fs.readFile('sjef:')),før=JSON.stringify(S),gml=S;S=(Array.isArray(o)?o:[]).filter(p=>p&&typeof p.w==='string'&&['c','x'].includes(p.k)).map(p=>({...p,G:(Array.isArray(p.G)?p.G:[]).filter(i=>ID.test(i)),V:(Array.isArray(p.V)?p.V:[]).filter(i=>ID.test(i)),H:(Array.isArray(p.H)?p.H:[]).filter(h=>h&&h.t>0&&typeof h.s==='string')}));
      if(lest)for(const p of S){const g=gml.find(x=>x.w===p.w)?.H.at(-1)?.t||0;for(const h of p.H)if(h.t>g){hendt(p,h);if(p.w===D?.w&&(h.s==='oppgave'||h.s==='ser'))L=h}}lest=true;if(L)await lys(L.id,L.s==='ser');
      if(JSON.stringify(S)!==før){tegn();if(page==='ai')soft()}panelTegn()}catch{}finally{henter=false}
  }
  // Stoppet er ikke det samme som valgt bort: da står sjefen der, klar til å starte igjen.
  const har=p=>!!p&&(p.paa||p.H.at(-1)?.s==='stopp');
  const navn=id=>{const r=AINAA?.L.find(r=>r.id===id);return r?aiTitR(r):AUN.get(id)||'a chat'};
  // Bare når du selv har slått det på i panelet til sjefen eller i Settings.
  const hendt=(p,h)=>{if(h.s==='ferdig')varsle('aisjef',{id:'sjef'+h.t,T:`${NV[p.k]} checked a chat in ${aprNavn(p.w)}`,s:'The work is done.',k:['Show','sjefvis']});};
  // Chatten til sjefen selv, og svar sjefen tar seg av, er ikke din tur.
  const ro=r=>{if(erSjef(r.id))return true;const p=S.find(p=>p.paa&&(p.V.includes(r.id)||p.ser===r.id||p.H.some(h=>h.id===r.id&&h.t>=(r.skrev||0)&&['ser','oppgave','ferdig'].includes(h.s))));return!!p&&aiW2(r.id)===p.w};
  const tittel=id=>{const p=erSjef(id);return p?`The boss of ${aprNavn(p.w)}`:''};
  async function skriv(o){try{return await desk.fs.writeFile('sjef:',JSON.stringify(o))}catch{return''}}
  async function velg(k){
    const v=pro(),p=sjef(v?.w||'');if(!v||venterPåFil()||(p?.paa?p.k:'')===k)return;const s=await skriv({w:v.w,gjor:'velg',k,fra:k?aiProOkt(v):''});
    if(s!=='ok')say({uten:`${k==='c'?'Claude Code':'Codex'} wasn’t found on this PC.`,flyttet:'MAYA can’t find the folder any more.'}[s]||'That didn’t work. Try again in a moment.');else if(k&&!p?.paa)say(`${NV[k]} is the boss of ${aprNavn(v.w)} now. It looks at the next answer you get from a chat you wrote to in MAYA.`);await hent();panelTegn();
  }
  async function stans(){const v=pro(),p=sjef(v?.w||'');if(!p)return;const s=p.paa?await skriv({w:v.w,gjor:'stopp'}):await skriv({w:v.w,gjor:'velg',k:p.k,fra:aiProOkt(v)});if(s!=='ok')return say('That didn’t work. Try again in a moment.');say(p.paa?'The boss is stopped. Chats that are working finish on their own.':`${NV[p.k]} is the boss again.`);await hent()}
  async function tak(d){const v=pro(),p=sjef(v?.w||'');if(!p)return;const n=Math.max(1,Math.min(50,p.maks+d<1?1:p.maks===1&&d>0?d:p.maks+d));if(n!==p.maks&&await skriv({w:v.w,gjor:'maks',maks:n})==='ok'){await hent();panelTegn()}}
  /* ---------- Hvem som er med ---------- */
  const pro=()=>pjsI()?aprFinn(aiValgt):null,kan=v=>!!v?.w&&v.w!==APRMAYA&&own&&!demo&&!ideUten(v.w);
  const bit=s=>String(s).replace(/\s+(is|are) (out|with the test team|with testing)\b.*$/i,'').slice(0,60);
  const F=new Map;const farge=id=>{if(!F.has(id)){let n=0;for(const c of id)n=(n*31+c.charCodeAt(0))>>>0;F.set(id,FARGER[n%FARGER.length])}return F.get(id)};
  let ORD=[],ordW='';
  // {k, n, i, q, e, st: work, deg, wait eller idle, s: setningen (ferdig HTML), H: hjelperne [[navn, work eller ok]], T: [[fra, til eller null, hva]], id, L: dagen}
  function lag(v){
    const nå=Date.now(),N=[],midn=+dayAt(0);
    if(aprErMaya(v.w)&&atMed())for(const x of ATL||[]){const gml=x[1]!=='idle'&&(x[3]>nå||nå-x[3]>ATGML),du=atFersk(nå,x[4]?.du,ATGML),[i,f]=TEAM[x[0].toLowerCase()]||['users',-2],logg=(x[4]?.L||[]).filter(r=>r[2]>0&&r[2]<=x[3]),E=[...logg].reverse().concat([[x[1],x[2],x[3]]]).filter((r,j,A)=>!j||r[2]!==A[j-1][2]||r[0]!==A[j-1][0]),T=[];
      E.forEach((r,j)=>{if(r[0]!=='working')return;const n=E[j+1];if(!n){if(!gml)T.push([r[2],null,r[1]])}else if(n[0]==='working')T.push([r[2],n[2],bit(r[1])]);else T.push([r[2],n[2],bit(n[1])])});
      N.push({k:'t'+x[0],n:x[0],i,q:f===-1?SVART:f===-2?farge(x[0]):FARGER[f],e:x[0].toLowerCase()==='codex'?'x':'c',st:du?'deg':gml?'idle':x[1]==='working'?'work':x[1]==='waiting'?'wait':'idle',s:gml?`Last seen ${aySiden(x[3])}`:esc(x[2]),H:[],T,t:x[3],L:E.filter(r=>r[2]>=midn).map(r=>[r[2],esc(r[1])])})}
    if(v.w!==APRMAYA)for(const r of AINAA?.L||[]){if(aiW2(r.id)!==v.w||ayFast(r)||erSjef(r.id)||aiVekk(r))continue;const k=aiKol(r),st=k==='vent'?'deg':k==='jobb'?'work':'idle',T=[],d0=midn;
      for(const j of[1,0]){const A=aiDag(j)?.akt?.[r.id]||[],m=+dayAt(j);for(let i=0;i<A.length;i+=2){const a=m+A[i]*1e3,b=m+A[i+1]*1e3,s=T.at(-1);if(s&&a-s[1]<3e5)s[1]=Math.max(s[1],b);else T.push([a,b,''])}}
      if(st==='work'){const s=T.at(-1),a=Math.max(r.skrev||0,r.s||0);if(s&&nå-s[1]<9e5)s[1]=null;else T.push([Math.min(nå,a&&nå-a<864e5?a:nå),null,''])}for(const t of T)t[2]=t[1]?klok(t[1]):'';
      const H=(r.A||[]).filter(a=>a.st==='jobber'||st!=='idle'&&a.st==='ferdig'&&a.e>=(r.skrev||r.s||0)).sort((a,b)=>(a.st==='jobber'?0:1)-(b.st==='jobber'?0:1)||b.s-a.s).slice(0,6).map(a=>[a.n||'Helper',a.st==='jobber'?'work':'ok']);
      N.push({k:r.id,id:r.id,n:aiTitR(r),i:r.id[0]==='x'?'logo-codex':'logo-claude',q:farge(r.id),e:r.id[0],st,s:aiStatT(r,k),H,T,t:r.e||r.s||0,L:[...(r.skrev>=d0?[[r.skrev,'You wrote to it']]:[]),...(r.svart>=d0?[[r.svart,'Answered']]:[])]})}
    // Plassene er de samme så lenge du er på prosjektet. De som er stille lengst, viker når det blir mange.
    if(ordW!==v.w){ordW=v.w;ORD=[]}for(const x of[...N].sort((a,b)=>nær(b)-nær(a)||b.t-a.t))if(!ORD.includes(x.k))ORD.push(x.k);ORD=ORD.filter(k=>N.some(x=>x.k===k));
    const med=new Set([...N].sort((a,b)=>nær(b)-nær(a)||b.t-a.t).slice(0,18).map(x=>x.k));return ORD.filter(k=>med.has(k)).map(k=>N.find(x=>x.k===k));
  }
  const nær=x=>x.st==='work'||x.st==='deg'?1:0;
  // Chatten sjefen ser på eller ga en oppgave, og alt annet i dag.
  const SIER={start:()=>'Started as the boss',ser:n=>`Looked at ${n}`,oppgave:n=>`Gave ${n} a task`,ferdig:n=>`Checked ${n}, and it is done`,spurte:n=>`Asked you about ${n}`,ikkesendt:n=>`Couldn’t send a task to ${n}`,feil:n=>`Couldn’t check ${n}`,stopp:()=>'Stopped'};
  function dagen(p,N){
    const midn=+dayAt(0),L=N.filter(x=>x.k[0]==='t').flatMap(x=>x.L.map(l=>[l[0],x,l[1]]));if(p){const H=p.H.filter(h=>h.t>=midn&&has(SIER,h.s));H.forEach((h,i)=>{if(h.s==='ser'&&H.slice(i+1).some(y=>y.id===h.id))return;L.push([h.t,null,SIER[h.s](`<b>${esc(navn(h.id))}</b>`)])})}return L.sort((a,b)=>b[0]-a[0]).slice(0,smal()?4:6);
  }
  const GRUNN={kvote:k=>`Waits, less than 20% left of ${NV[k]}`,kvoteukjent:k=>`Waits, can’t see how much is left of ${NV[k]}`,flyttet:()=>'Can’t find the folder',uten:k=>`${NV[k]} isn’t on this PC`,feil:()=>'Couldn’t answer, tries again',spill:()=>'Waits while you play'};
  /* ---------- Tegningen ---------- */
  let D=null,VK='',PO={},C0=[0,0],fo='',vH='',vF='',SLT={},br=0,TEST=null;
  const smal=()=>br<800,vis=()=>has(LTVIS,store.lagvis)?store.lagvis:'B',T=k=>D.N.find(x=>x.k===k),W=()=>D.N.filter(nær),O=()=>D.N.filter(x=>!nær(x)),lek=()=>!!playing();
  const lg=k=>k==='d'?`<span class="kl o">${ic('user')}</span>`:`<span class="kl ${k}">${ic(k==='c'?'logo-claude':'logo-codex')}</span>`;
  const ti=(x,c='')=>`<span class="ti ${c} ${nær(x)?'work':''}${x.st==='deg'?' deg':''}" style="--q:${x.q}">${ic(x.i)}</span>`,jo=`<span class="jo">${aySpinn}</span>`,nid=x=>`data-do="lagta" data-id="${esc(x.k)}" data-n="${esc(x.k)}"`;
  const lab=x=>esc(`${x.n}. `)+String(x.s).replace(/<[^>]*>/g,'').replace(/"/g,'&#34;');
  const apne=x=>x.id?`<button class="~bt aap" data-do="acapne" data-id="${x.id}">${ic('message-circle')}Open the chat</button>`:`<button class="~bt aap" data-do="lagteam" data-id="${esc(x.n)}">${ic('arrow-right')}Show what it has done</button>`;
  const hr=h=>`<div class="rd hr2 ${h[1]}"><i></i><span>${esc(h[0])}</span><em>${h[1]==='ok'?'Done':'Working'}</em></div>`;
  const kl=(c,i)=>`<div class="kr ${c}${smal()?' liten':''}${!smal()&&W().length>(c==='kC'?6:c==='kF'?7:5)?' tett':''}${lek()?' hvil':''}" id="ltkr">${i}</div>`,svg=i=>`<svg viewBox="-540 -290 1080 580" width="1080" height="580" aria-hidden="true">${i}</svg>`;
  const bo=(x=0,y=0)=>`<button class="bo${D.ser?' lys':''}${D.deg?' deg':''}" id="ltbo" data-do="lagsjef" style="transform:translate(${x}px,${y}px)" aria-label="${D.navn}${D.b==='d'?'':', the boss'}. ${D.sier}"><span>${lg(D.b)}</span><b>${D.navn}</b><small>${D.sier}</small></button>`;
  const liste=L=>`<section class="lst">${L.map(x=>`<button ${nid(x)}>${ti(x,'sm1')}<span><b>${esc(x.n)}</b><small>${x.s}</small></span>${ic('chevron-right')}</button>`).join('')}</section>`;
  const ramme=(c,i)=>kl(c,i)+(smal()?fo&&T(fo)?`<section class="lst">${T(fo).H.map(hr).join('')}</section>`:liste(W().length?W():O().slice(0,6)):'');
  /* A: Circle */
  const I5=[[-235,-92],[235,-92],[-340,104],[340,104],[0,182]];
  const jevn=(n,rx,ry,fra,til,cy)=>{const G=[];let s=0,f;for(let i=0;i<=360;i++){const a=(fra+(til-fra)*i/360)*Math.PI/180,p=[Math.cos(a)*rx,Math.sin(a)*ry+cy];if(f)s+=Math.hypot(p[0]-f[0],p[1]-f[1]);f=p;G.push([s,p])}return m=>G.find(g=>g[0]>=s*Math.min(1,Math.max(0,m))-1e-6)[1]};
  function plass(){
    const w=W().map(x=>x.k),o=O().map(x=>x.k),P={},s=smal();for(const k in SLT)if(!w.includes(k))delete SLT[k];if(w.length<6)for(const k of w)if(!(SLT[k]<5))SLT[k]=[0,1,2,3,4].find(i=>!Object.values(SLT).includes(i));
    const rund=(L,r,i,a0)=>{const a=(a0+360/L*i)*Math.PI/180;return[Math.cos(a)*r,Math.sin(a)*r]};
    if(w.length<6)w.forEach(k=>P[k]=[...(s?rund(5,92,[4,1,3,2,0][SLT[k]],-90):I5[SLT[k]]),1]);else if(s)w.forEach((k,i)=>P[k]=[...rund(w.length,92,i,-90),1]);else{const f=jevn(w.length,350,150,-90,270,34);w.forEach((k,i)=>P[k]=[...f((i+.5)/w.length),1])}
    if(s)o.forEach((k,i)=>P[k]=[...rund(o.length,153,i,-78),0]);else{const n=o.length,b=n<6?8+n*11:86,f=jevn(n,478,238,-90-b,-90+b,4);o.forEach((k,i)=>P[k]=[...f(n<2?.5:i/(n-1)),0])}return P;
  }
  const bue=([x,y],m)=>{const d=Math.hypot(x,y)||1,b=m?8:22,fra=Math.min(.45,(m?37:54)/d),til=Math.max(.55,1-(m?24:31)/d);let o='';for(let i=0;i<=14;i++){const t=fra+(til-fra)*i/14,w=2*t*(1-t)*b;o+=(i?'L':'M')+(t*x-y/d*w).toFixed(1)+' '+(t*y+x/d*w).toFixed(1)}return o};
  const måne=x=>x.H.length?`<span class="hj" style="--n:${x.H.length}">${x.H.map((h,j)=>`<i class="${h[1]}" style="--j:${j}"></i>`).join('')}</span>`:'';
  const node=(x,[a,b,i])=>`<button class="nd ${i?'inne':'ute'} ${nær(x)?'work':''}" ${nid(x)} style="transform:translate(${a.toFixed(1)}px,${b.toFixed(1)}px)" aria-label="${lab(x)}">${ti(x)}${i?måne(x):''}<span class="tx"><b class="el">${esc(x.n)}</b>${i?`<small>${x.s}</small>`:''}</span></button>`;
  const krets=()=>{C0=[0,0];if(fo&&T(fo))return inni();fo='';const P=PO=plass(),s=smal();return ramme('kA',svg(`<g class="rng">${s?'<circle r="92"/><circle r="153"/>':'<ellipse rx="330" ry="176" cy="8"/><ellipse rx="478" ry="238" cy="4"/>'}</g>${D.N.map(x=>`<path data-l="${esc(x.k)}" class="${nær(x)?'work':''}" d="${bue(P[x.k],s)}"/>`).join('')}`)+bo()+D.N.map(x=>node(x,P[x.k])).join(''))};
  const inni=()=>{const x=T(fo),H=x.H,s=smal(),t=s?[0,-136]:[0,-206],n=H.length,f=s?m=>{const a=(20+140*m)*Math.PI/180;return[-Math.cos(a)*118,Math.sin(a)*112+14]}:jevn(2,360,150,172,8,26),P=H.map((h,i)=>f(n===1?.5:i/(n-1)));PO={[fo]:t};
    return ramme('kA inni',svg(`<path data-l="${esc(fo)}" class="work" d="M0 0L${t[0]} ${t[1]}"/>${P.map((p,i)=>`<path class="${H[i][1]==='ok'?'':'work'}" d="${bue(p,s)}"/>`).join('')}`)+`<button class="nd opp" data-do="lagut" style="transform:translate(${t[0]}px,${t[1]}px)" aria-label="Back to everyone"><span class="ti">${lg(D.b)}</span><span class="tx"><b>${D.navn}</b></span></button><div class="bo mid${x.st==='deg'?' deg':''}" id="ltbo"><span>${ti(x)}</span><b>${esc(x.n)}</b><small>${x.s}</small></div>${H.map((h,i)=>`<div class="nd hjn ${h[1]}" style="transform:translate(${P[i][0].toFixed(1)}px,${P[i][1].toFixed(1)}px)"><span class="ti">${h[1]==='ok'?ic('check'):jo}</span><span class="tx"><b>${esc(h[0])}</b><small>${h[1]==='ok'?'Done':'Working'}</small></span></div>`).join('')}<div class="bnn"><button class="~bt" data-do="lagut">${ic('arrow-left')}Everyone</button>${apne(x)}</div>`)};
  /* B: Wheel */
  const stykke=(a,b,r,Ro,g=1.1)=>{if(b-a>=359.9)return`M0 ${-Ro}A${Ro} ${Ro} 0 1 1 -.1 ${-Ro}ZM0 ${-r}A${r} ${r} 0 1 0 .1 ${-r}Z`;const p=(v,x)=>{const t=(v-90)*Math.PI/180;return(Math.cos(t)*x).toFixed(1)+' '+(Math.sin(t)*x).toFixed(1)},i=g*120/r/2,u=g*120/Ro/2,f=b-a>180?1:0;return`M${p(a+u,Ro)}A${Ro} ${Ro} 0 ${f} 1 ${p(b-u,Ro)}L${p(b-i,r)}A${r} ${r} 0 ${f} 0 ${p(a+i,r)}Z`};
  const hjul=()=>{const s=smal(),z=s?.62:1,cx=s?0:-235;C0=[cx,0];if(vH&&!T(vH))vH='';const w=W(),L=D.N,tot=L.reduce((n,x)=>n+(nær(x)?2.5:1),0)||1;let a=w.length&&L.length>1?-360/tot*1.25:0;PO={};const bitene=L.map(x=>{const b=a+360/tot*(nær(x)?2.5:1),m=(a+b)/2,t=(m-90)*Math.PI/180;PO[x.k]=[cx+Math.cos(t)*150*z,Math.sin(t)*150*z,nær(x),a,b];
      const o=`<g ${nid(x)} class="sg ${nær(x)?'work':''}${vH&&vH!==x.k?' dim':''}${x.st==='deg'?' deg':''}" style="--q:${x.q}"><path d="${stykke(a,b,92,206)}"/>${nær(x)?x.H.map((h,i)=>{const u=(b-a)/x.H.length;return`<path class="hs ${h[1]}" d="${stykke(a+u*i,a+u*(i+1),213,236)}"/>`}).join(''):''}</g>`;a=b;return o}).join(''),y=vH&&T(vH),V=w.length?w:O().slice(0,6);
    return ramme('kC',svg(`<g transform="translate(${cx} 0) scale(${z})"><circle class="nav" r="80"/>${bitene}</g>`)+bo(cx)+L.map(x=>{const p=PO[x.k],bred=p[4]-p[3];return`<button class="nd hn ${p[2]?'inne':'ute'}${bred<26?' trang':''}" ${nid(x)} style="--q:${x.q};--b:${Math.min(230,Math.max(88,bred*1.9)).toFixed()}px;transform:translate(${p[0].toFixed(1)}px,${p[1].toFixed(1)}px)" aria-label="${lab(x)}" title="${esc(x.n)}">${ic(x.i)}${p[2]&&!s&&bred>=40?`<b class="el">${esc(x.n)}</b>`:''}</button>`}).join('')+
      (s?'':`<section class="hl">${y?`<button class="htb" data-do="lagta" data-id="${esc(vH)}">${ic('arrow-left')}<span><b>${esc(y.n)}</b><small>${y.s}</small></span></button>${y.H.map(hr).join('')}${apne(y)}`:V.map(x=>`<button ${nid(x)}>${ti(x,'sm1')}<span><b class="el">${esc(x.n)}</b><small class="el">${x.s}</small></span></button>`).join('')}</section>`))};
  /* C: Tree */
  const kort=x=>{const w=nær(x);return`<button class="tk${w?'':' ro'}${x.st==='deg'?' deg':''}" ${nid(x)}>${ti(x,'sm1')}<span><b>${esc(x.n)}</b><small>${x.s}</small></span>${w&&x.H.length?`<ul>${x.H.map(h=>`<li class="${h[1]}"><i></i>${esc(h[0])}</li>`).join('')}</ul>`:''}</button>`};
  const tre=()=>{const G=[['c',D.N.some(x=>x.k[0]==='t')?'Claude teams':'Claude'],['x','Codex']].map(([g,n])=>[g,n,D.N.filter(x=>x.e===g)]).filter(g=>g[2].length);
    return`<div class="te${lek()?' hvil':''} g${G.length}" id="ltte"><div class="bk${D.ser?' lys':''}${D.deg?' deg':''}" id="ltbo"><button data-do="lagsjef">${lg(D.b)}<span><b>${D.navn}</b><small>${D.sier}</small></span></button></div><div class="gs">${G.map(([g,n,L])=>{const w=L.filter(nær),o=L.filter(x=>!nær(x));return`<section class="g${g}"><h3>${n}<small>${w.length?w.length+' working':'Quiet'}</small></h3><div class="ar">${w.map(kort).join('')}</div>${o.length?`<div class="st">${o.map(x=>`<button ${nid(x)}>${ti(x,'xs')}<span class="el">${esc(x.n)}</span></button>`).join('')}</div>`:''}</section>`}).join('')}</div></div>`};
  /* D: Lanes. Tiden står i minutter før nå. */
  const LM=()=>smal()?75:125,rekke=()=>[...W(),...O()];
  const lanes=()=>{C0=[0,0];const s=smal(),nå=Date.now(),m=LM(),px=t=>Math.max(0,Math.min(100,(1+(t-nå)/6e4/m)*100)),prikker=(D.p?.H||[]).filter(h=>h.s==='oppgave'&&nå-h.t<m*6e4);
    return`<div class="kr kL${s?' liten':''}${lek()?' hvil':''}" id="ltkr"><div class="la"><div class="lx"><i></i><div>${(s?[60,30]:[120,90,60,30]).map(t=>`<span style="left:${px(nå-t*6e4)}%">${t} min</span>`).join('')}<b>Now</b></div></div><div class="lr bossr"><button data-do="lagsjef">${lg(D.b)}<b>${D.navn}</b></button><div class="lb">${prikker.map(h=>`<i style="left:${px(h.t)}%"></i>`).join('')}</div></div>${rekke().map(x=>`<div class="lr ${nær(x)?'':'ro'}" data-n="${esc(x.k)}"><button ${nid(x)} aria-label="${lab(x)}">${ti(x,'xs')}<b class="el">${esc(x.n)}</b></button><div class="lb">${x.T.filter(t=>t[1]===null||nå-t[1]<m*6e4).map(t=>{const a=px(t[0]),b=px(t[1]??nå),na=t[1]===null;return`<button class="bar${na?' na':''}${x.st==='deg'&&na?' deg':''}${b-a<(s?14:7)?' mini':''}" ${nid(x)} tabindex="-1" style="--q:${x.q};left:${a}%;width:max(${Math.max(0,b-a)}%,${na?'5px':'3px'})"><span>${na?x.s:esc(t[2])}</span>${na&&x.H.length?`<em>${x.H.slice(0,4).map(h=>`<i class="${h[1]}"></i>`).join('')}</em>`:''}</button>`}).join('')}</div></div>`).join('')}<i class="nl"></i></div></div>`};
  /* E: Metro. Et team som venter på Testing, går inn på den stasjonen. Det står i meldingen til teamet, og gjettes ikke. */
  const metro=()=>{const s=smal(),w=W(),V=D.N.filter(x=>x.st==='wait'&&/with (the )?test/i.test(x.s)),o=D.N.filter(x=>!w.includes(x)&&!V.includes(x)),G=[...w,...V],n=G.length,p=Math.min(s?30:48,(s?330:500)/Math.max(1,n)),bx=s?-150:-492,t0=-(n-1)/2*p-(s?0:22);C0=[bx,-(s?0:22)];PO={};const tx=s?146:428,ty=t0+(w.length+(V.length-1)/2)*p;let sv='',lb='';
    G.forEach((x,i)=>{const y=t0+i*p,jobb=w.includes(x),st=bx+(s?24:58)+Math.abs(y-C0[1])*(s?.12:.16),x1=st+(s?14:34),H=x.T.filter(t=>t[1]!==null).slice(-2),SX=s?[-70,-10]:[-262,-40],ende=jobb?(s?70:170)+((i*53)%3)*(s?16:34):(s?104:330)-Math.abs(y-ty)*.28,kx=esc(x.k);
      let d=`M${bx} ${C0[1]}C${st-6} ${C0[1]} ${st-(s?14:30)} ${y} ${x1+(s?10:24)} ${y}L${ende} ${y}`;d+=jobb?`C${ende} ${y} ${ende} ${y} ${ende} ${y}`:`C${ende+(tx-ende)*.55} ${y} ${ende+(tx-ende)*.45} ${ty} ${tx} ${ty}`;sv+=`<path data-l="${kx}" class="ml${jobb?'':' ven'}" style="--q:${x.q}" d="${d}"/>`;
      H.forEach((h,j)=>{const xx=SX[H.length===1&&!jobb?1:j];sv+=`<circle class="sta" style="--q:${x.q}" cx="${xx}" cy="${y}" r="${s?4:5.5}"/>`;if(!s&&p>34)lb+=`<span class="stl" style="transform:translate(${xx}px,${y}px)"><span class="el">${esc(h[2])}</span></span>`});PO[x.k]=jobb?[ende,y,1]:[-262,y,0]});
    return ramme('kM',svg(sv+(V.length?`<rect class="byt2" x="${tx-(s?9:13)}" y="${ty-(s?16:24)}" width="${s?18:26}" height="${s?32:48}" rx="${s?9:13}"/>`:''))+(V.length&&!s?`<span class="stl byl" style="transform:translate(${tx}px,${ty}px)">Testing</span>`:'')+lb+`<div class="bsm">${bo(C0[0],C0[1])}</div>`+G.map(x=>{const P=PO[x.k];return w.includes(x)?node(x,P):s?'':`<button class="nd mv" ${nid(x)} style="transform:translate(${P[0]}px,${P[1]}px)" aria-label="${lab(x)}"><b>${esc(x.n)}</b></button>`}).join('')+(s||!o.length?'':`<div class="mq"><span>Quiet</span>${o.slice(0,7).map(x=>`<button ${nid(x)}>${ti(x,'xs')}<span class="el">${esc(x.n)}</span></button>`).join('')}</div>`))};
  /* F: Branches */
  const grener=()=>{const s=smal(),w=W(),o=O();if(!T(vF))vF=(w.find(x=>x.H.length)||w[0]||o[0]).k;const x=T(vF),hj=()=>x.H.length?x.H.map(h=>`<div class="fh ${h[1]}"><i></i><span>${esc(h[0])}</span><em>${h[1]==='ok'?'Done':'Working'}</em></div>`).join(''):`<div class="fh tomt"><span>${nær(x)?'Works alone':x.s}</span></div>`,f3=`<div class="f3">${hj()}${apne(x)}</div>`;
    return`<div class="kr kF${s?' liten':''}${w.length>7?' tett':''}${lek()?' hvil':''}" id="ltkr"><svg class="fs" aria-hidden="true"></svg><div class="f1"><button class="fb${D.ser?' lys':''}${D.deg?' deg':''}" id="ltbo" data-do="lagsjef">${lg(D.b)}<b>${D.navn}</b><small>${D.sier}</small></button></div><div class="f2">${w.map(y=>`<button class="ft${y===x?' valgt':''}${y.st==='deg'?' deg':''}" ${nid(y)} aria-pressed="${y===x}">${ti(y,'sm1')}<span><b class="el">${esc(y.n)}</b><small class="el">${y.s}</small></span>${y.H.length?`<em>${y.H.length}</em>`:''}</button>${s&&y===x?f3:''}`).join('')}<div class="fq">${o.map(y=>`<button ${nid(y)} aria-pressed="${y===x}">${ti(y,'xs')}<span class="el">${esc(y.n)}</span></button>`).join('')}</div>${s&&!nær(x)?f3:''}</div>${s?'':`<div class="f3"><h3>${ti(x,'xs')}<span class="el">${esc(x.n)}</span></h3>${hj()}${apne(x)}</div>`}</div>`};
  // Strekene måles etter at alt har fått plass. offset er i sidens egne mål, også når MAYA er forstørret.
  const pos=(e,r)=>{let x=0,y=0;for(let a=e;a&&a!==r;a=a.offsetParent){x+=a.offsetLeft;y+=a.offsetTop}return{x,y,w:e.offsetWidth,h:e.offsetHeight}};
  function grenPos(){
    const kr=q('.lt-kF');if(!kr)return;const s=smal(),p=(e,h)=>{const b=pos(e,kr);return[h?b.x+b.w:b.x,b.y+b.h/2]},b0=$('ltbo'),b=pos(b0,kr),B=s?[b.x+22,b.y+b.h]:p(b0,1),kurve=(a,b)=>s?`M${a[0]} ${a[1]}V${b[1]-8}Q${a[0]} ${b[1]} ${a[0]+8} ${b[1]}H${b[0]}`:`M${a[0]} ${a[1]}C${(a[0]+b[0])/2} ${a[1]} ${(a[0]+b[0])/2} ${b[1]} ${b[0]} ${b[1]}`;let o='';
    for(const e of Q('.lt-ft',kr))o+=`<path data-l="${esc(e.dataset.n)}" class="lt-work" d="${kurve(B,p(e))}"/>`;const fq=q('.lt-fq',kr);if(fq.children.length&&!s)o+=`<path d="${kurve(B,p(fq))}"/>`;
    const v=Q('.lt-f2 [data-n]',kr).find(e=>e.dataset.n===vF);if(v&&!s){const a=p(v,1);if(!v.classList.contains('lt-ft'))a[0]=Math.max(a[0],p(fq,1)[0]);for(const e of Q('.lt-fh',kr))o+=`<path class="lt-gre" style="--q:${T(vF).q}" d="${kurve(a,p(e))}"/>`}const S=q('.lt-fs',kr);if(S.innerHTML!==o)S.innerHTML=o;
  }
  const dagHtml=()=>D.L.length?`<section class="lgg"><h3>Today</h3>${D.L.map(([t,x,s])=>`<div data-key="${t}"><time>${klok(t)}</time>${x?ti(x,'xs'):lg(D.b)}<span>${x?`<b>${esc(x.n)}</b> `:''}${s}</span></div>`).join('')}</section>`:'';
  function les(v){
    const p=sjef(v.w),paa=!!p?.paa,N=lag(v),n=N.filter(nær).length,deg=paa&&p.spor;D={w:v.w,p,N,b:har(p)?p.k:'d',ser:paa&&!!p.ser,deg};D.navn=NV[D.b];
    D.sier=!har(p)?n?`${n} working`:'Nobody is working':!paa?'Stopped':deg?'Needs you':p.grunn&&has(GRUNN,p.grunn)?GRUNN[p.grunn](p.k):p.ser?`Looks at ${esc(navn(p.ser)).slice(0,60)}`:n?`${n} working`:'Waits for an answer';D.L=dagen(D.b==='d'?null:p,N);
  }
  const TEGN={A:()=>krets(),B:()=>hjul(),C:()=>tre(),D:()=>lanes(),E:()=>metro(),F:()=>grener()};
  function inn(){return D.N.length?TEGN[vis()]()+dagHtml():empty(AINAA||!own||demo?'No one is working here right now. Start a chat, and it shows up here.':'Reading the chats…')+dagHtml()}
  // Bare det som er nytt, byttes. Noder kjennes igjen på data-n, data-l og data-key, så ingenting hopper eller begynner forfra.
  const nkl=e=>{const d=e.dataset||{},k=[d.n,d.l,d.key,d.id&&!d.n?d.do+d.id:undefined].filter(x=>x!==undefined).join('|');return k?e.nodeName+'|'+k:''};
  function lapp(a,b){
    for(const{name:n,value:w}of[...b.attributes])if(a.getAttribute(n)!==w)a.setAttribute(n,w);for(const{name:n}of[...a.attributes])if(!b.hasAttribute(n))a.removeAttribute(n);
    const G=new Map,merk=(L,f)=>{const c={};for(const e of L){if(e.dataset?.fri!==undefined)continue;let k=nkl(e)||e.nodeName;c[k]=(c[k]||0)+1;f(k+'#'+c[k],e)}};merk([...a.childNodes],(k,e)=>G.set(k,e));let sist=null;
    merk([...b.childNodes],(k,e)=>{const g=G.get(k);let n=e;if(g){G.delete(k);n=g;if(g.nodeType===3){if(g.data!==e.data)g.data=e.data}else if(g.nodeType===1)lapp(g,e)}let ny=sist?sist.nextSibling:a.firstChild;while(ny&&ny!==n&&(ny.dataset?.fri!==undefined||[...G.values()].includes(ny)))ny=ny.nextSibling;if(ny!==n)a.insertBefore(n,ny);sist=n});for(const e of G.values())e.remove();
  }
  function tegn(){
    const r=R(),v=pro();if(!r||!v)return;br=r.clientWidth||br||1000;const s=vis()+(smal()?'s':'')+(fo?'i':'')+v.w;les(v);const h=X(inn());r.classList.toggle('lt-sm',smal());
    const k=document.createElement('div');k.innerHTML=h;const ny=!(VK===s&&r.firstChild),før=!ny&&!rolig()&&vis()!=='A'&&vis()!=='B'?rekt():null,gml=før&&new Map(Q('.lt-kM .lt-nd[data-n]').map(e=>[e.dataset.n,e.style.transform]));if(!ny){const inn=document.activeElement,f=r.contains(inn)&&nkl(inn);const H=document.createElement('div');H.id=r.id;H.className=r.className;H.append(...k.childNodes);lapp(r,H);if(f&&!r.contains(document.activeElement))Q('button').find(e=>nkl(e)===f)?.focus({preventScroll:true})}else{r.replaceChildren(...k.childNodes);if(!utenInn)AK={};VA=null}VK=s;skala();grenPos();etter(før,gml,ny);const l=levert();if(l)lys(l,true);
    for(const b of document.querySelectorAll('.lt-byt button'))b.setAttribute('aria-pressed',b.dataset.id===vis());panelTegn();
  }
  // De runde visningene er tegnet for 1040 punkter, eller 372 på smalt. De skaleres til plassen som er der.
  const skala=()=>{const k=$('ltkr');if(k&&!k.matches('.lt-kL,.lt-kF'))k.style.zoom=smal()?Math.min(1.3,Math.max(.8,br/372)):Math.min(1.15,br/1040)};
  new ResizeObserver(()=>{const r=R();if(r&&Math.abs(r.clientWidth-br)>1)tegn()}).observe(document.getElementById('main'));
  /* ---------- Panelet til høyre ---------- */
  let PN='',PW='';const LAAS=[['coins','Spending money'],['trash-2','Deleting something'],['rocket','Sending something out'],['git-branch','Changing the plan']];
  function panelInn(){
    const v=pro();if(!v)return'';if(!D||D.w!==v.w||!R()){br=br||1000;les(v)}if(PN!=='*'){const x=T(PN);if(!x)return'';return[`${ti(x,'xs')}<h2 class="el">${esc(x.n)}</h2>`,`<p class="nu">${x.st==='work'?jo:''}<span>${x.s}</span></p>${x.H.length?`<h3>Helpers</h3>${x.H.map(hr).join('')}`:''}${x.L.length?`<h3 class="ov">Today</h3>${[...x.L].sort((a,b)=>b[0]-a[0]).slice(0,10).map(l=>`<div class="rd"><time>${klok(l[0])}</time><span>${l[1]}</span></div>`).join('')}`:''}${apne(x)}`]}
    const p=D.p,b=har(p)?p.k:'d',sp=p?.spor&&acSpor(p.id)[0];
    return[`<h2 class="el">Who is the boss of ${esc(aprNavn(v.w))}?</h2>`,`${p?.spor?`<div class="spk"><p>${sp?esc(sp.V?.[0]?.q||sp.L?.[0]?.[1]||'').replace(/\n+/g,'<br>'):'The boss has a question for you.'}</p><button class="~bt ~bk" data-do="acapne" data-id="${p.id}">Answer</button></div>`:''}<div class="sjv" role="group" aria-label="Boss">${['d','c','x'].map(k=>`<button data-do="lagvelg" data-id="${k}" aria-pressed="${b===k}">${lg(k)}${NV[k]}${b===k?ic('check'):''}</button>`).join('')}</div>${b==='d'?'':`<h3>Always asks you</h3>${LAAS.map(([i,t])=>`<div class="rd">${ic(i)}<span>${t}</span>${ic('lock')}</div>`).join('')}<h3>Notifies you</h3><div class="rd"><span>When it needs an answer</span><em>Always</em></div><div class="rd"><label for="ltvars">When a task is done</label><input type="checkbox" class="~sw" role="switch" id="ltvars" ${vValg('aisjef').w?'checked':''}></div><h3>Limits</h3><div class="rd"><span>New tasks a day</span><span class="tlr"><button data-do="lagtak" data-id="-5" aria-label="Fewer tasks">${ic('minus')}</button><b>${p.maks}</b><button data-do="lagtak" data-id="5" aria-label="More tasks">${ic('plus')}</button></span></div><div class="rd"><span>Given today</span><em>${p.n}</em></div><div class="rd"><span>Rounds on one task before it asks you</span><em>3</em></div><div class="rd"><span>Stops when a limit has less than</span><em>20% left</em></div>`}${p?.id?`<button class="~bt aap" data-do="acapne" data-id="${p.id}">${ic('message-circle')}Open its chat</button>`:''}`];
  }
  function panelTegn(){
    let e=$('ltp');const I=PN&&panelInn();if(!I){PN='';e?.remove();return}
    if(!e){e=document.createElement('aside');e.id='ltp';e.tabIndex=-1;e.innerHTML=X(`<header></header><div class="nyi"></div>`);document.body.append(e);acPlass()}e.setAttribute('aria-label',PN==='*'?'The boss':T(PN)?.n||'');
    const[h,i]=I.map(X),sett=(x,s)=>{if(x.ltH===s)return;const f=x.contains(document.activeElement)&&document.activeElement,k=f&&(f.id?'#'+f.id:`[data-do="${f.dataset.do}"][data-id="${CSS.escape(f.dataset.id||'')}"]`);x.innerHTML=s;x.ltH=s;if(k)x.querySelector(k)?.focus({preventScroll:true})};sett(e.firstChild,h+`<button class="bt ikon" data-do="laglukk" aria-label="Close" title="Close">${ic('x')}</button>`);sett(e.lastChild,i);
  }
  let panelFra=null;const panel=k=>{nyLukk();npLukk();acLukk();skLukkAlt();panelFra=document.activeElement?.dataset?.do+'|'+(document.activeElement?.dataset?.id||'');PN=k;PW=pro()?.w;panelTegn();$('ltp')?.focus({preventScroll:true})},lukk=()=>{if(!PN)return;PN='';panelTegn();const[d,i]=(panelFra||'').split('|');[...document.querySelectorAll(`[data-do="${CSS.escape(d||'')}"]`)].find(b=>(b.dataset.id||'')===i)?.focus({preventScroll:true})};
  document.addEventListener('keydown',e=>{if(e.key!=='Escape'||$('dlg').open||$('smeny'))return;if(PN){e.preventDefault();e.stopImmediatePropagation();lukk()}else if(fo&&R()?.contains(document.activeElement)){e.preventDefault();ut()}},true);
  document.addEventListener('change',e=>{if(e.target.id!=='ltvars'||venterPåFil())return;const w=e.target.checked;store.varsel={...store.varsel,aisjef:{m:w,w}};save()});
  for(const t of['click','hashchange'])window.addEventListener(t,()=>{if(PN)setTimeout(()=>{if(PN&&(PW!==pro()?.w||PN!=='*'&&!R())){PN='';panelTegn()}})});
  const fokus=k=>Q('button').find(e=>e.dataset.n===k)?.focus({preventScroll:true}),ut=()=>{const k=fo;gaa(k,false);fokus(k)};
  /* ---------- Bevegelsen ---------- */
  // Et lys går inne i streken fra kant til kant, og bare når noe ekte har skjedd: blått er en oppgave ut, grønt et svar inn. Ett om gangen, og minst seks sekunder mellom dem. Alt annet som er nytt, glir dit det skal.
  const NS='http://www.w3.org/2000/svg',BLÅ='#2f6df0',GRØ='#1c9a5b',UT='cubic-bezier(.22,.8,.24,1)',STOR='cubic-bezier(.32,.72,0,1)',LYSRO=6e3,bl=u=>u<.5?4*u*u*u:1-(-2*u+2)**3/2,vent=ms=>new Promise(f=>setTimeout(f,ms)),rolig=()=>document.hidden||glRolig()||lek();
  let AK={},VA=null,TW=0,lysT=0,SLUTT=null;
  const nd=(k,s)=>Q(s).find(e=>e.dataset.n===k),sv=(n,k)=>{const e=document.createElementNS(NS,n);if(k)e.setAttribute('class',k);return e},punkter=K=>'M'+K.map(p=>p[0].toFixed(1)+' '+p[1].toFixed(1)).join('L');
  const ring=(e,c)=>{if(!e)return;const i=document.createElement('i');i.dataset.fri='';i.className='lt-rg';i.style.setProperty('--c',c);e.append(i);i.animate([{opacity:.85,scale:1},{opacity:0,scale:1.55}],{duration:850,easing:UT}).onfinish=()=>i.remove();e.animate([{scale:1},{scale:1.07,offset:.3},{scale:1}],{duration:420,easing:'ease-out'})};
  const kant=(e,c)=>e?.animate([{outline:`2px solid ${c}00`,outlineOffset:'-1px'},{outline:`2px solid ${c}`,outlineOffset:'0px',offset:.2},{outline:`2px solid ${c}00`,outlineOffset:'7px'}],{duration:900,easing:'ease-out'});
  // Kretsen: et team glir langs banen, aldri gjennom sjefen, og streken følger med.
  const settA=(k,p)=>{AK[k]=p;const e=nd(k,'.lt-kA .lt-nd'),l=Q('.lt-kA path[data-l]').find(e=>e.dataset.l===k);if(e)e.style.transform=`translate(${p[0].toFixed(1)}px,${p[1].toFixed(1)}px)`;l?.setAttribute('d',bue(p,smal()))};
  function flytt(M){
    const f=smal()?1:1.9,id=++TW,L=[],gml=AK;AK={};
    for(const k in M){const c=gml[k],t=M[k];if(!c||Math.hypot(c[0]-t[0],c[1]-t[1])<1){AK[k]=[t[0],t[1]];continue}const a=Math.atan2(c[1]*f,c[0]),q=Math.hypot(c[0],c[1]*f),s=Math.hypot(t[0],t[1]*f);let d=Math.atan2(t[1]*f,t[0])-a;if(d>Math.PI)d-=2*Math.PI;if(d<-Math.PI)d+=2*Math.PI;L.push([k,a,d,q,s-q,t])}
    if(!L.length)return;if(rolig()){for(const[k,,,,,t]of L)settA(k,[t[0],t[1]]);return}const t0=performance.now(),steg=n=>{if(id!==TW||!q('.lt-kA'))return;const u=rolig()?1:Math.max(0,Math.min(1,(n-t0)/950)),e=bl(u);for(const[k,a,d,q0,s]of L)settA(k,[Math.cos(a+d*e)*(q0+s*e),Math.sin(a+d*e)*(q0+s*e)/f]);if(u<1)requestAnimationFrame(steg)};steg(t0);
  }
  // Hjulet: bitene vokser og krymper i stedet for å bytte plass.
  const settB=G=>{VA=G;const s=smal(),z=s?.62:1,cx=s?0:-235;for(const k in G){const[a,b]=G[k],g=nd(k,'.lt-sg');if(!g)continue;g.firstElementChild.setAttribute('d',stykke(a,b,92,206));const H=[...g.querySelectorAll('.lt-hs')];H.forEach((e,i)=>{const u=(b-a)/H.length;e.setAttribute('d',stykke(a+u*i,a+u*(i+1),213,236))});const t=((a+b)/2-90)*Math.PI/180,n=nd(k,'.lt-hn');if(n)n.style.transform=`translate(${(cx+Math.cos(t)*150*z).toFixed(1)}px,${(Math.sin(t)*150*z).toFixed(1)}px)`}};
  function vri(){
    const G=Object.fromEntries(Object.entries(PO).map(([k,p])=>[k,[p[3],p[4]]])),F=VA;VA=G;const id=++TW;if(!F||rolig()||!Object.keys(G).every(k=>F[k])||!Object.keys(G).some(k=>Math.abs(G[k][0]-F[k][0])+Math.abs(G[k][1]-F[k][1])>.3))return;
    const t0=performance.now(),steg=n=>{if(id!==TW||!q('.lt-kC'))return;const u=rolig()?1:Math.max(0,Math.min(1,(n-t0)/850)),e=bl(u),o={};for(const k in G)o[k]=[0,1].map(i=>F[k][i]+(G[k][i]-F[k][i])*e);settB(u<1?o:G);if(u<1)requestAnimationFrame(steg)};steg(t0);
  }
  // Treet: streken fra sjefen til hvert kort. Lyset går den samme veien.
  const sti=e=>{const te=$('ltte'),m=pos($('ltbo'),te),b=pos(e,te),s=pos(e.closest('section'),te),ty=e.classList.contains('lt-tk')?b.y+30:b.y+b.h/2;if(smal())return[[8.5,m.y+m.h],[8.5,ty],[b.x,ty]];const gx=e.parentNode.classList.contains('lt-ar')&&b.x>s.x+60?b.x-16.5:s.x+1,by=s.y-21.5,bx=m.x+m.w/2;return Math.abs(bx-gx)<1?[[bx,m.y+m.h],[bx,ty],[b.x,ty]]:[[bx,m.y+m.h],[bx,by],[gx,by],[gx,ty],[b.x,ty]]};
  const rund=(K,R=8)=>{const U=[K[0]];for(let i=1;i<K.length-1;i++){const p=K[i],d=q=>{const l=Math.hypot(q[0]-p[0],q[1]-p[1])||1,m=Math.min(R,l/2);return[p[0]+(q[0]-p[0])/l*m,p[1]+(q[1]-p[1])/l*m]},a=d(K[i-1]),b=d(K[i+1]);for(let t=0;t<=1.001;t+=.2)U.push([0,1].map(j=>(1-t)*(1-t)*a[j]+2*t*(1-t)*p[j]+t*t*b[j]))}U.push(K.at(-1));return U};
  let teO=null;function grein(){const te=$('ltte');if(!te)return;let s=te.querySelector('.lt-grn');if(!s){s=sv('svg','lt-grn');s.dataset.fri='';s.setAttribute('aria-hidden','true');s.append(sv('path'));te.prepend(s);teO?.disconnect();teO=new ResizeObserver(()=>grein());teO.observe(te)}const d=[...Q('.lt-ar .lt-tk',te),...Q('.lt-st',te).map(e=>e.querySelector('button'))].map(e=>punkter(rund(sti(e)))).join('');if(s.firstChild.getAttribute('d')!==d)s.firstChild.setAttribute('d',d)}
  // Kortene i Tree, Branches og Lanes: rette flytt glir. Bytter noe både rad og kolonne, tones det inn på den nye plassen.
  const FL='.lt-tk,.lt-st>button,.lt-ft,.lt-fq>button,.lt-la>.lt-lr',flk=e=>e.dataset.n||'sjef',rekt=()=>new Map(Q(FL).map(e=>{const b=e.getBoundingClientRect();return[flk(e),[b.left,b.top,e.classList.contains('lt-tk')]]}));
  function gli(før){const r=R(),z=r.getBoundingClientRect().width/(r.offsetWidth||1)||1;for(const e of Q(FL)){const g=før.get(flk(e));if(!g)continue;const b=e.getBoundingClientRect(),x=(g[0]-b.left)/z,y=(g[1]-b.top)/z;if(Math.abs(x)+Math.abs(y)<=2)continue;if(g[2]!==e.classList.contains('lt-tk')||Math.abs(x)>8&&Math.abs(y)>8||Math.abs(y)>(e.classList.contains('lt-lr')?60:140))e.animate([{opacity:0,transform:'translateY(5px)'},{opacity:0,transform:'translateY(5px)',offset:.35},{opacity:1,transform:'none'}],{duration:620,easing:UT});else e.animate([{transform:`translate(${x}px,${y}px)`},{transform:'none'}],{duration:560,easing:STOR})}}
  // Første gang en visning vises, kommer alt fram der det står, sjefen først.
  function innAnim(){
    const pop=(e,i,f=.6)=>e?.animate([{opacity:0,scale:f},{opacity:1,scale:1}],{duration:460,delay:i,easing:'cubic-bezier(.2,1.25,.4,1)',fill:'backwards'}),b=$('ltbo');pop(b?.querySelector('span'),0,.8);Q('.lt-nd:not(.lt-hn)').forEach((e,i)=>{for(const c of e.children)pop(c,160+i*32)});Q('.lt-hn').forEach((e,i)=>pop(e,140+i*28));
    for(const e of Q('.lt-kr>svg>path,.lt-fs path,.lt-grn'))e.animate([{opacity:0},{opacity:getComputedStyle(e).opacity}],{duration:500,delay:260,fill:'backwards'});Q('.lt-sg').forEach((e,i)=>{e.style.transformOrigin='0 0';e.animate([{opacity:0,transform:'scale(.9)'},{opacity:1,transform:'none'}],{duration:480,delay:60+i*28,easing:UT,fill:'backwards'})});Q('.lt-tk,.lt-st>button,.lt-ft,.lt-fh,.lt-la>.lt-lr').forEach((e,i)=>e.animate([{opacity:0,translate:'0 10px'},{opacity:1,translate:'0 0'}],{duration:420,delay:90+i*26,easing:UT,fill:'backwards'}));
  }
  // Circle, inn i et team og ut igjen: teamet glir til midten, og hjelperne vokser ut én etter én.
  function gaa(k,inn){
    const P=AK[k]||PO[k]||[0,0];TW++;for(const e of Q('.lt-lag'))e.remove();fo=inn?k:'';AK={};utenInn=true;tegn();utenInn=false;if(rolig())return;const s=smal(),g=(e,x,y,z,o={})=>e?.animate([{transform:`translate(${x}px,${y}px) scale(${z})`,opacity:o.op??1},{transform:(e.style.transform||'translate(0px,0px)')+' scale(1)',opacity:1}],{duration:o.d||520,delay:o.v||0,easing:STOR,fill:'backwards'});
    if(inn){g(q('.lt-mid'),P[0],P[1],.56);g(q('.lt-opp'),0,0,1.9);Q('.lt-hjn').forEach((e,i)=>g(e,0,0,.2,{v:170+i*55,op:0,d:480}));q('.lt-bnn')?.animate([{opacity:0},{opacity:1}],{duration:300,delay:350,fill:'backwards'})}
    else{g($('ltbo'),0,s?-136:-206,s?.7:.5);Q('.lt-kA .lt-nd[data-n]').forEach((e,i)=>{if(e.dataset.n===k)g(e,0,0,1.7);else for(const c of e.children)c.animate([{opacity:0,scale:.7},{opacity:1,scale:1}],{duration:360,delay:140+i*16,easing:UT,fill:'backwards'})})}
    for(const e of Q('.lt-kr>svg>path'))e.animate([{opacity:0},{opacity:getComputedStyle(e).opacity}],{duration:360,delay:300,fill:'backwards'});
  }
  let utenInn=false,ferskVK=false;
  function etter(før,gml,ny){
    const s=vis();if(s==='C')grein();if(s==='A'&&!fo)flytt(PO);else if(s==='B')vri();else TW++;if(ny){if(!utenInn&&!rolig()&&ferskVK)innAnim();ferskVK=false;return}if(rolig())return;if(før)gli(før);
    if(s==='E')for(const e of Q('.lt-nd[data-n]')){const g=gml?.get(e.dataset.n);if(g&&g!==e.style.transform)e.animate([{transform:g},{transform:e.style.transform}],{duration:800,easing:STOR})}
  }
  // Selve glimtet. Gir beskjed når det er framme, og da lyser mottakeren opp.
  function glimt(vert,K,c,lag,midt,foran){
    const s=sv('svg',lag?'lt-lag'+(midt?' lt-midt':''):''),g=lag?s:sv('g');g.dataset.fri='';g.setAttribute('aria-hidden','true');vert.insertBefore(g,foran||null);let L=0,an;
    for(const[len,o]of lag?[[74,.18],[44,.38],[20,1]]:[[70,.25],[34,.5],[14,1]]){const p=sv('path',lag?'':'lt-hly');p.setAttribute('d',punkter(K));p.style.cssText=`stroke:${c};${lag?'stroke-width:3;':''}opacity:${o}`;g.append(p);L=L||p.getTotalLength();p.style.strokeDasharray=`${len} ${L+300}`;an=p.animate([{strokeDashoffset:len},{strokeDashoffset:-L}],{duration:lag?Math.max(620,Math.min(1250,420+L*1.9)):520+L*2,easing:'cubic-bezier(.45,0,.35,1)',fill:'both'})}
    const ms=an.effect.getTiming().duration;setTimeout(()=>g.remove(),ms+40);return vent(ms*.86);
  }
  async function hjulLys(k,inn,c){
    const g=nd(k,'.lt-sg'),G=g?.parentNode,a=VA?.[k];if(!G||!a)return;let m=(a[0]+a[1])/2%360;if(m>180)m-=360;const pt=(v,r)=>{const t=(v-90)*Math.PI/180;return[Math.cos(t)*r,Math.sin(t)*r]},K=Array.from({length:37},(_,i)=>pt(m*i/36,80));K.push(pt(m,100));
    const ut=()=>{const[x,y]=pt(m,9),z=smal()?.62:1,o={duration:720,easing:'ease-in-out'};g.style.transformOrigin='0 0';g.animate([{transform:'none'},{transform:`translate(${x}px,${y}px)`,offset:.35},{transform:'none'}],o);nd(k,'.lt-hn')?.animate([{translate:'0 0'},{translate:`${x*z}px ${y*z}px`,offset:.35},{translate:'0 0'}],o)};
    if(inn){ut();await vent(160);K.reverse()}await glimt(G,K,c,false);if(!inn)return ut();const e=sv('circle','lt-hly');e.dataset.fri='';e.setAttribute('r','80');e.style.stroke=c;G.append(e);e.animate([{opacity:.9,strokeWidth:4},{opacity:0,strokeWidth:12}],{duration:800,easing:UT}).onfinish=()=>e.remove();
  }
  async function lys(k,inn){
    if(rolig()||!R()||!D||!T(k)||fo||performance.now()-lysT<LYSRO)return;lysT=performance.now();const c=inn?GRØ:BLÅ,s=vis();if(s==='B')return hjulLys(k,inn,c);
    const kr=$('ltkr')||$('ltte'),b=$('ltbo'),B=b?.querySelector('span')||b,e=nd(k,s==='D'?'.lt-bar.lt-na':s==='C'?'.lt-tk,.lt-st>button':s==='F'?'.lt-ft':'.lt-nd:not(.lt-mv)'),l=Q('path[data-l]').find(x=>x.dataset.l===k);let K,midt=false,foran=null;if(!kr)return;
    if(s==='C'){if(!e)return;const A=e.closest('.lt-st');K=rund(sti(A?A.querySelector('button'):e))}
    else if(s==='D'){const r=nd(k,'.lt-lr'),n=q('.lt-nl'),f=q('.lt-bossr');if(!r||!n||!f)return;const x=pos(n,kr).x+1,y=e=>{const p=pos(e,kr);return p.y+p.h/2};K=[[x,y(f)],[x,y(r)]]}
    else{if(!l)return;const n=l.getTotalLength();K=Array.from({length:41},(_,i)=>{const p=l.getPointAtLength(n*i/40);return[p.x,p.y]});midt=s!=='F';foran=q(s==='F'?'.lt-f1':s==='E'?'.lt-bsm':'#ltbo',kr)}
    // Navnet under et stille team i Circle ligger over enden av streken. Lyset stopper før det.
    if(s==='A'&&!smal()&&PO[k]&&!PO[k][2]&&PO[k][1]<-20)K=K.filter(p=>Math.hypot(p[0]-PO[k][0],p[1]-PO[k][1])>62);
    if(inn)K.reverse();(inn?s==='D'?null:e?.querySelector('.lt-ti')||null:s==='D'?null:B)?.animate([{scale:1},{scale:1.06},{scale:1}],{duration:320,easing:'ease-in-out'});await vent(160);if(!kr.isConnected)return;await glimt(kr,K,c,true,midt,foran);
    if(inn)s==='C'||s==='F'?kant(b,c):s!=='D'&&ring(B,c);else s==='A'||s==='E'?ring(e?.querySelector('.lt-ti'),c):kant(e,c);
  }
  // Uten en AI som sjef er det et svar fra en chat, eller noe et team har levert, som sender lyset. Det leses av tidene, og gjettes ikke.
  function levert(){const F=SLUTT,N={};for(const x of D.N)N[x.k]=Math.max(0,...x.T.map(t=>t[1]||0));SLUTT={w:D.w,N};if(!F||F.w!==D.w||D.p?.paa)return'';const nå=Date.now();return Object.keys(N).find(k=>k in F.N&&N[k]>F.N[k]&&nå-N[k]<18e4&&T(k).T.every(t=>t[1]!==null))||''}
  /* ---------- Det resten av siden bruker ---------- */
  // Teamet kommer først når det er et lag å se: en sjef, eller teamene til MAYA.
  const først=w=>!!sjef(w)?.paa||aprErMaya(w)&&atMed()&&!!ATL?.length;
  const byt=()=>X(`<span class="byt" role="group" aria-label="View">${Object.entries(LTVIS).map(([k,[n,i]])=>`<button data-do="lagvis" data-id="${k}" aria-pressed="${vis()===k}" title="${n}">${ic(i)}<span>${n}</span></button>`).join('')}</span>`);
  // Siden tegnes på nytt når noe annet på AI-siden er nytt. Da settes det samme laget inn igjen, så ingenting begynner forfra.
  let GR=null,GF='';const inn2=()=>{const r=R();if(GR&&r&&r!==GR&&!GR.isConnected&&!r.firstChild){r.replaceWith(GR)}GR=R();const f=GF;GF='';tegn();if(f&&document.activeElement===document.body)Q('button').find(e=>nkl(e)===f)?.focus({preventScroll:true})};
  const side=()=>{GR=R()||GR;if(GR?.contains(document.activeElement))GF=nkl(document.activeElement);queueMicrotask(inn2);if(!lest)setTimeout(hent);return'<section class="lagsek"><div id="lagr" class="lt-r"></div></section>'};
  const knapp=v=>{if(!kan(v)||!v.O.length)return'';const p=sjef(v.w),b=har(p)?p.k:'d';return X(`${b==='d'?'':`<button class="~bt ~ikon" data-do="lagstans" aria-label="${p.paa?'Stop the boss':'Start the boss again'}" title="${p.paa?'Stop the boss':'Start the boss again'}">${ic(p.paa?'pause':'play')}</button>`}<button class="~bt sjk" data-do="lagsjef">${lg(b)}<span>${b==='d'?'You are the boss':`${NV[b]} is the boss`}</span>${ic('chevron-down')}</button>`)};
  setInterval(()=>{if(!own||demo||document.hidden||playing()&&!document.hasFocus())return;if(R()||PN||S.some(p=>p.paa)&&page==='ai')hent()},2500);setInterval(()=>{if(own&&!demo)hent()},2e4);setInterval(()=>{if(R()&&!lek()&&vis()==='D')tegn()},2e4);
  const DOER={lagvis:k=>{if(!has(LTVIS,k))return;if(k==='B')delete store.lagvis;else store.lagvis=k;fo=vH='';VK='';ferskVK=true;save();tegn()},lagsjef:()=>{if(kan(pro())&&pro().O.length)panel('*')},lagvelg:k=>velg(k==='d'?'':k),lagstans:stans,lagtak:d=>tak(+d),laglukk:lukk,lagut:ut,
    lagta:k=>{const x=D&&T(k);if(!x)return;const s=vis();if(s==='A'){gaa(k,true);q('[data-do=lagut]')?.focus({preventScroll:true})}else if(s==='B'&&!smal()){const g=vH;vH=vH===k?'':k;tegn();vH?q('.lt-htb')?.focus({preventScroll:true}):fokus(g)}else if(s==='F'&&vF!==k){vF=k;tegn()}else if(x.id&&s==='F')acApne(x.id);else panel(k)},
    lagteam:n=>{lukk();atValg=n;pjsFane='naa';draw();document.querySelector('.aitm')?.scrollIntoView({block:'start'})}};
  return{side,byt,knapp,først,tittel,ro,erSjef,hent,lukk,tegn,DO:DOER,vis:()=>{const p=S.filter(p=>p.paa).sort((a,b)=>(b.H.at(-1)?.t||0)-(a.H.at(-1)?.t||0))[0];if(!p)return;aiFane='aipro';aiValgt=aiVId(p.w);pjsF();pjsFane='lag';if(page==='ai')draw();else location.hash='ai'}};
})();
