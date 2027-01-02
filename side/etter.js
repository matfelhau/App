/* Varsler fra Windows med knapper: økta er ferdig, lukk programmene etter spillkvelden, og målingen står av. Tallet på ikonet hører også til her. Settes inn foran start.js av build.py. */
// Skallet viser bare det det får, og svarer med hvilken knapp som ble trykket. Aldri mens et spill er foran, og aldri to samtidig: et nytt varsel tar plassen til det forrige.
let vSvar=null; // {id, f:(knapp fra 0, valg i listen eller '')}
const winVarsel=(o,f)=>{if(!own||playing())return;vSvar={id:o.id,f};skall('varsel',JSON.stringify(o))},winBort=id=>{if(vSvar?.id!==id)return;vSvar=null;skall('varselbort',id)};
// Svaret kan komme lenge etterpå. Vet vi ikke lenger hva det gjaldt, åpnes MAYA.
function varselSvar(t){let o;try{o=JSON.parse(t)}catch{return}if(aspSvar(o))return;if(vSvar?.id!==o.id)return o.id==='okt'&&oktSvarSent(+o.a,typeof o.v==='string'?o.v:'')||desk.window.show();const f=vSvar.f;vSvar=null;if(!venterPåFil())f(+o.a,typeof o.v==='string'?o.v:'')}

/* Økta er ferdig */
const oktNytt=new Map;let etter=null,spillkveld=null; // etter={n, lukket: når spillet ble borte, sagt}. spillkveld={L: snarveiene MAYA åpnet, t}.
// Et spill som bare er minimert, er ikke ferdig. For Java vet vi bare at noe med Java er åpent, og da venter vi.
const spillApent=x=>kjorer(x)||/^javaw?$/.test(exe(x))&&VINDU.has(exe(x));
function etterVakt(){
  if(!own||!loaded||pauset)return;const G=playing(),nå=Date.now();
  if(G){if(etter?.sagt&&etter.n===G.n)winBort('okt');winBort('lukk');if(etter?.n!==G.n||etter.lukket)etter={n:G.n,lukket:0,sagt:false};return}
  if(!etter)return;if(spillApent(medNavn(etter.n))){etter.lukket=0;return}if(!etter.lukket||etter.lukket>nå){etter.lukket=nå;hentSkjerm(0)}
  prEtter(etter,nå);mcEtter(etter,nå);if(!etter.sagt&&nå-etter.lukket>=6e4){etter.sagt=true;oktVarsel(etter.n)}
  // Har PC-en sovet imens, er kvelden over, og da spørres det ikke.
  if(nå-etter.lukket>=GAP){const sent=nå-etter.lukket>GAP*2;etter=null;if(!sent)lukkSpor()}
}
// Høyst fem merkelapper, dem du bruker mest i spillet først. Windows har ikke plass til flere.
const merkValg=o=>{const T=new Map;for(const x of gameSess())if(x.n===o.n&&x.k)T.set(x.k,(T.get(x.k)||0)+1);return[...new Set([...(o.k?[o.k]:[]),...rank(T).map(x=>x[0]),...merkerFor(o.n)])].slice(0,5)};
const denneUka=n=>span((new Date().getDay()+6)%7,0,'a:'+n);
// Bildet øverst i varselet når spillet ikke er på Steam, eller når du har valgt et bilde selv.
async function storBilde(x,steam){
  const e=egetBilde(x);try{const u=e?await desk.fs.readFile(`${DIR}/${e}`,'utf8'):!steam&&x.sa?await desk.fs.readFile('varebilde:'+x.sa):'';return/^data:image\/jpeg;base64,/.test(u)?u:''}catch{return''}
}
async function oktVarsel(n){
  const o=gameSess().findLast(x=>x.n===n);if(!o||o.m<5||Date.now()-o.e>GAP||!vValg('okt').w||vsAv(n)||await desk.fs.readFile('synlig:','utf8').catch(()=>'')==='2'||playing())return; // ser du på MAYA, står det alt der
  const x=medNavn(n),L=spor(n)?merkValg(o):[],s=x.k.find(e=>e.b==='Steam')?.id||'';
  const skj=skjultSpill(n),ny=oktNytt.get(n),nytt=ny&&ny.at>=o.s?ny.T.replace(vis(n)+' r','R')+'. ':'';oktNytt.delete(n);
  winVarsel({id:'okt',T:`${vis(n)}, ${dur(o.m)}`,s:`${nytt}${dur(Math.max(denneUka(n),o.m))} this week.${L.length?' What did you do?':''}`,v:L,d:o.k?0:-1,k:[...(L.length?['Save']:[]),'Open session'],p:skj?'':store.apps[n]?.p||'',b:skj?'':s,h:skj?'':await storBilde(x,s)},(a,v)=>oktSvar(o,L,a,v));
  store.varselMinne={...store.varselMinne,okt:{s:o.s,L}};dirty=true;
}
const oktSvar=(o,L,a,v)=>{if(L.length&&!a){const t=L[+v],y=osmFinn(o.s,o.n);if(v!==''&&t&&y)settMerk(y,t);return}eoGaa(osmFinn(o.s,o.n)||o);desk.window.show()};
// Varselet kan stå i Windows etter at MAYA er startet på nytt, for eksempel for en ny utgave. Merkelappen du velger da, skal også lagres.
function oktSvarSent(a,v){const m=obj2(store.varselMinne?.okt),o=loaded&&!venterPåFil()&&(store.sess.find(x=>x.s===m.s)||store.sess.find(x=>x.j?.some(p=>p[0]===m.s)));if(!o||!Array.isArray(m.L))return false;oktSvar(o,m.L,a,v);return true}

/* Lukk alt etter spillkvelden */
const kveldStart=L=>{if(own)spillkveld={L:[...new Map([...(spillkveld&&Date.now()-spillkveld.t<12*36e5?spillkveld.L:[]),...L].map(l=>[l.id,l])).values()],t:Date.now()}};
// Programmet bak snarveien, hvis det har et vindu og kan lukkes. Er vi i tvil, blir det stående.
const kveldProg=l=>{const p=vinduTil(l);return p&&kanLukkes(p)&&TRYGT.test(p)?p:''};
function lukkSpor(){
  if(!spillkveld||Date.now()-spillkveld.t>12*36e5||!vValg('lukk').w||playing()||synlige().some(spillApent))return;const P=new Map;for(const l of spillkveld.L){const p=kveldProg(l);if(p)P.set(p,l.n)}if(!P.size)return;
  const N=[...P.values()],n=N.length;winVarsel({id:'lukk',T:'Done playing for tonight?',s:`${ogListe(N)} ${n>1?'are':'is'} still open.`,v:[],k:[n===1?`Close ${N[0].slice(0,24)}`:n===2?'Close both':`Close all ${n}`,'Keep open'],p:'',b:''},a=>{if(a<0)return desk.window.show();spillkveld=null;if(!a)lukkAlle(P)});
}
// Programmene blir bedt om å lukke seg og kan spørre om å lagre. MAYA sier bare fra om det som blir stående.
async function lukkAlle(P){
  for(const p of P.keys())if(kanLukkes(p))await desk.fs.writeFile('lukk:',p).catch(()=>{});
  setTimeout(()=>{const S=[...P].filter(([p])=>VINDU.has(p)).map(x=>x[1]);if(S.length)winVarsel({id:'staar',T:`${ogListe(S)} ${S.length>1?'are':'is'} still open`,s:S.length>1?'They may be asking if you want to save.':'It may be asking if you want to save.',v:[],k:[],p:'',b:''},()=>desk.window.show())},4e4);
}

/* Målingen står av. Sies én gang, en time etter at den ble slått av. En pause du har valgt, er ikke det samme. */
function avVakt(){
  if(!own||!loaded)return;if(!store.off){winBort('av');if(store.avT||store.avSagt){delete store.avT;delete store.avSagt;save()}return}
  if(!store.avT){store.avT=Date.now();save();return}if(store.avSagt||Date.now()-store.avT<36e5||!vValg('feil').w)return;store.avSagt=true;save();const d=-until(key(store.avT));
  winVarsel({id:'av',T:'Tracking is off',s:`Nothing has counted since ${d?`${lav(near(d))} at `:''}${klok(store.avT)}.`,v:[],k:['Turn on','Leave it off'],p:'',b:''},a=>{if(a<0)return desk.window.show();if(!a&&store.off){store.off=false;save();run()}});
}
setInterval(avVakt,6e4);

/* Tallet på ikonet: så mange beskjeder som ikke er lest. Det kommer aldri fram over et spill. */
let tallSendt='0';
function ikonTall(n){
  const t=n>9?'9+':String(n);if(!own||t===tallSendt)return;tallSendt=t;if(!n)return skall('tall','');
  const c=document.createElement('canvas');c.width=c.height=32;const x=c.getContext('2d');x.fillStyle='#d92d20';x.beginPath();x.arc(16,16,16,0,7);x.fill();x.fillStyle='#fff';x.font=`700 ${t.length>1?17:21}px "Segoe UI",sans-serif`;x.textAlign='center';x.textBaseline='middle';x.fillText(t,16,17);skall('tall',t+'|'+c.toDataURL('image/png'));
}
