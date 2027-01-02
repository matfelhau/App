const $=i=>document.getElementById(i),esc=s=>String(s??'').replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`),ic=n=>`<svg class="i"><use href="#${n}"/></svg>`,p2=x=>String(x).padStart(2,'0'),has=Object.hasOwn;
// Oppsettet for tall og datoer er det dyre, så det lages én gang. Tidssonen er med i nøkkelen, i tilfelle PC-en flytter på seg.
const NFO=[],FMO=new Map,nf=(x,d=0)=>(NFO[d]||=new Intl.NumberFormat('en-GB',{maximumFractionDigits:d})).format(x);
const fmt=(t,o)=>{const D=new Date(t);if(isNaN(D))return'Invalid Date';const n=D.getTimezoneOffset()+(o?JSON.stringify(o):'');let f=FMO.get(n);if(!f)FMO.set(n,f=new Intl.DateTimeFormat('en-GB',o));return f.format(D).replace(/\bSept\b/,'Sep')};
const SH={day:'numeric',month:'short'},add=a=>a.reduce((x,y)=>x+y,0),uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
// Minuttene slik de står på skjermen. Forskjellen mellom to tall regnes av disse, så det stemmer med det du ser.
const visMin=m=>Math.floor(m+.05),visDiff=(m,w)=>visMin(m)-visMin(w);
const dur=m=>{m=visMin(m);const e=egenTid(m);if(e)return e;const h=Math.floor(m/60),q=m%60;return h?`${nf(h)} h${q&&h<100?` ${q} min`:''}`:`${q} min`};
const dayAt=k=>{const n=new Date();return new Date(n.getFullYear(),n.getMonth(),n.getDate()-k-(ntPaa&&k>=0?1:0))},key=t=>{const d=new Date(t);return`${d.getFullYear()}-${p2(d.getMonth()+1)}-${p2(d.getDate())}`},from=s=>{const[y,m,d]=s.split('-');return new Date(y,m-1,d)};/* Dagen til du legger deg (nattdag.js). Står her, så kontrollen i bakgrunnen får den med. */let ntPaa=0;
// Datoene slås opp mange tusen ganger når siden tegnes, og er de samme hele dagen. De huskes til midnatt.
// Bytter PC-en tidssone, er det kanskje en annen dag, så det sjekkes hvert sekund.
let dnFra=0,dnTil=0,dnSett=0,dnSone=0,dnNk=new Map,dnTilD=new Map,dnDagT=new Map;
const dnNy=()=>{const n=Date.now();if(n>=dnFra&&n<dnTil){if(n-dnSett<1e3&&n>=dnSett)return;dnSett=n;if(new Date(n).getTimezoneOffset()===dnSone)return}dnSett=n;dnSone=new Date(n).getTimezoneOffset();dnFra=+dayAt(0);dnTil=+dayAt(-1);dnNk=new Map;dnTilD=new Map;dnDagT=new Map},dagNk=k=>{dnNy();let s=dnNk.get(k);if(s===undefined)dnNk.set(k,s=key(dayAt(k)));return s},until=s=>{dnNy();let d=dnTilD.get(s);if(d===undefined)dnTilD.set(s,d=Math.round((from(s)-dayAt(0))/864e5));return d};
// Datoen til et tidspunkt, som key(), for det som går gjennom alle øktene flere ganger i samme tegning.
const tidDato=t=>{dnNy();let s=dnDagT.get(t);if(s===undefined){if(dnDagT.size>5e4)dnDagT.clear();dnDagT.set(t,s=key(t))}return s};
const PER=[[7,'Last 7 days'],[30,'Last 30 days'],[365,'Last 12 months'],[0,'All time']],WD=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'],CATS=['Spill','Video','Nett','AI','Prat','Musikk','Lage','Annet'],HIDE='Ikke mål';
// Typene og noen navn ligger på norsk i data.json, og skal bli der. De oversettes bare når de vises.
const EN={Spill:'Games',Nett:'Web',Prat:'Chat',Musikk:'Music',Lage:'Create',Annet:'Other','Ikke mål':'Hidden'},visT=c=>has(EN,c)?EN[c]:c,VN={Filutforsker:'File Explorer','Windows-app':'Windows app',Spillkveld:'Games','Alt mulig':'MAYA'},visEkte=n=>has(VN,n)?VN[n]:n,navnEkte=n=>has(store.apps,n)&&store.apps[n]?.navn||visEkte(n),vis=n=>skjultSpill(n)?SKJULTNAVN:navnEkte(n);
const fl=(n,a,b=a+'s')=>`${nf(n)} ${n===1?a:b}`,lav=s=>/^(Today|Yesterday)$/.test(s)?s.toLowerCase():s;
const PAGES=[['oversikt','Overview','layout-grid'],['spill','Games','gamepad-2'],['pc-tid','PC time','monitor'],['clips','Clips','video'],['ytelse','Performance','gauge'],['musikk','Music','music'],['ai','AI','sparkles'],['torn','Torn','swords'],['okter','Sessions','history'],['gacha','Gacha','star'],['koder','Codes','ticket'],['samlekort','Cards','layers'],['spending','Spending','coins'],['wishlist','Wishlist','heart'],['events','Events','calendar-days'],['snarveier','Shortcuts','zap'],['challenges','Arcade','trophy'],['innstillinger','Settings','settings']],GAMLE={hjem:'oversikt',tidsbruk:'pc-tid',pc:'oversikt'};

