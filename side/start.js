const $=i=>document.getElementById(i),esc=s=>String(s??'').replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`),ic=n=>`<svg class="i"><use href="#${n}"/></svg>`,p2=x=>String(x).padStart(2,'0'),has=Object.hasOwn;
const nf=(x,d=0)=>x.toLocaleString('en-GB',{maximumFractionDigits:d}),fmt=(t,o)=>new Date(t).toLocaleDateString('en-GB',o).replace(/\bSept\b/,'Sep'),SH={day:'numeric',month:'short'},add=a=>a.reduce((x,y)=>x+y,0),uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const dur=m=>{m=Math.floor(m+.05);const e=egenTid(m);if(e)return e;const h=Math.floor(m/60),q=m%60;return h?`${nf(h)} h${q&&h<100?` ${q} min`:''}`:`${q} min`};
const dayAt=k=>{const n=new Date();return new Date(n.getFullYear(),n.getMonth(),n.getDate()-k)},key=t=>{const d=new Date(t);return`${d.getFullYear()}-${p2(d.getMonth()+1)}-${p2(d.getDate())}`},from=s=>{const[y,m,d]=s.split('-');return new Date(y,m-1,d)};
// Datoene slås opp mange tusen ganger når siden tegnes, og er de samme hele dagen. De huskes til midnatt.
let dnFra=0,dnTil=0,dnNk=new Map,dnTilD=new Map;
const dnNy=()=>{const n=Date.now();if(n>=dnFra&&n<dnTil)return;dnFra=+dayAt(0);dnTil=+dayAt(-1);dnNk=new Map;dnTilD=new Map},dagNk=k=>{dnNy();let s=dnNk.get(k);if(s===undefined)dnNk.set(k,s=key(dayAt(k)));return s},until=s=>{dnNy();let d=dnTilD.get(s);if(d===undefined)dnTilD.set(s,d=Math.round((from(s)-dayAt(0))/864e5));return d};
const PER=[[7,'Last 7 days'],[30,'Last 30 days'],[365,'Last year'],[0,'All time']],WD=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'],CATS=['Spill','Video','Nett','AI','Prat','Musikk','Lage','Annet'],HIDE='Ikke mål';
// Typene og noen navn ligger på norsk i data.json, og skal bli der. De oversettes bare når de vises.
const EN={Spill:'Games',Nett:'Web',Prat:'Chat',Musikk:'Music',Lage:'Create',Annet:'Other','Ikke mål':'Hidden'},visT=c=>has(EN,c)?EN[c]:c,VN={Filutforsker:'File Explorer','Windows-app':'Windows app',Spillkveld:'Game night','Alt mulig':'MAYA'},visEkte=n=>has(VN,n)?VN[n]:n,vis=n=>has(store.apps,n)&&store.apps[n]?.navn||visEkte(n);
const fl=(n,a,b=a+'s')=>`${nf(n)} ${n===1?a:b}`,lav=s=>/^(Today|Yesterday)$/.test(s)?s.toLowerCase():s;
const PAGES=[['oversikt','Overview','layout-grid'],['spill','Games','gamepad-2'],['pc-tid','PC time','monitor'],['musikk','Music','music'],['ai','AI','sparkles'],['torn','Torn','swords'],['okter','Sessions','history'],['samlekort','Cards','layers'],['snarveier','Shortcuts','zap'],['challenges','Challenges','trophy'],['innstillinger','Settings','settings']],GAMLE={hjem:'oversikt',tidsbruk:'pc-tid',pc:'oversikt'};

