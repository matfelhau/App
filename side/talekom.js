/* Talekommandoer: mikrofonen i søkefeltet og Ctrl + M (Mathias valgte A 30.12.2026). Pillen nederst viser det MAYA hørte og det den gjorde. Settes inn etter tale.js av build.py.
   Listen med kommandoer er fast. Sletting spør alltid, en beskjed til en AI sendes bare når du trykker Send (sibeskjed.js), og MAYA lytter aldri mens et spill er åpent. Lyden går til program/src/tale.js og ingen andre steder. */
// TLK={t: tilstanden, …}. t er aapner, lytt, tenk, hort (det som ble sagt), ferdig, uklar, spor, feil, spill eller hent.
let TLK=null,tlkT=0,tlkHjelp=false;const TLKMAKS=15e3,TLKSTILLE=750,TLKPAUSE=2500,TLKAAPEN=1e4,tlkKan=()=>!!own&&!demo;
/* ---------- Å kjenne igjen det som blir sagt ---------- */
// Lydlikt: store bokstaver, aksenter, tegn og doble bokstaver teller ikke, og det som høres likt ut, skrives likt.
const tlkOrd=s=>String(s||'').toLowerCase().replace(/ø/g,'o').replace(/æ/g,'e').normalize('NFKD').replace(/\p{M}/gu,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim(),
  tlkLyd=s=>tlkOrd(s).replace(/ /g,'').replace(/tsch|tch|skj|sch|sj|sh|ch/g,'s').replace(/ph/g,'f').replace(/c(?=[eiy])/g,'s').replace(/[cq]/g,'k').replace(/w/g,'v').replace(/z/g,'s').replace(/(.)\1+/g,'$1');
function tlkLik(a,b){
  if(a===b)return a?1:0;const n=Math.max(a.length,b.length);if(!a||!b||Math.abs(a.length-b.length)>n*.45)return 0;let F=Array.from({length:b.length+1},(_,i)=>i);
  for(let i=1;i<=a.length;i++){const N=[i];for(let j=1;j<=b.length;j++)N[j]=Math.min(N[j-1]+1,F[j]+1,F[j-1]+(a[i-1]===b[j-1]?0:1));F=N}return 1-F[b.length]/n;
}
const TLKLISTEORD='(?:s?pill?e? ?list(?:e|en|a)|play ?list(?:en|a)?|play ?liss|playalist)';
const TLKAAPNE=/^(?:apnes?|apen|apna|apner|open|opens|opened|opening|hopen|vis meg|vis|viser|show me|show|ga til|go to|ta meg til|take me to|start|starta|starte|launch)(?: opp| up)? /,TLKSPILL=new RegExp(`^(?:spill|spille|spiller|spiler|spillet|spilt|play|plays|sett pa|put on|hore? pa|listen to|hear|start(?= (?:the |my )?${TLKLISTEORD} ))(?: av)? (?!av\\b)`),TLKNEI=/\b(?:ikke|ikkje|aldri|not|dont|don t|never)\b/,
  TLKFYLL=/^(?:the |siden |side |page |min |mine |my |snarveien |snarvei |shortcuts? |programmet )+|(?: siden| page| please| takk)+$/g;
// Navnene Mathias kan si om sidene, i tillegg til det som står på dem.
const TLKSIDE={Overview:['oversikt','hjem','home'],Games:['spillene','biblioteket'],'PC time':['pc tid','pc tiden'],Clips:['klipp','klippene','clips'],Performance:['ytelse'],Music:['musikk'],Sessions:['okter','oktene'],Gacha:['gasja','gatsja','gatcha','gatcher','getcha','gotcha'],Codes:['koder','kodene','spillkoder'],Cards:['kort','kortene'],Spending:['pengebruk','penger brukt'],Wishlist:['onskeliste','onskelisten'],Events:['hendelser'],Shortcuts:['snarveier','snarveiene'],Arcade:['arkade'],Settings:['innstillinger','setting','innstillingene'],'All stats':['stats','statistikk','statistikken','statistics','statistikksiden'],Compare:['sammenlign','sammenligning'],Achievements:['prestasjoner'],Screenshots:['skjermbilder','skjermbildene'],Library:['bibliotek','biblioteket'],Next:['neste side'],'Your week':['uka','uken','uka mi'],'Game Market':['game marked','spillmarkedet','markedet']};
// Hele setninger. Det første ordet sier hva som skal gjøres og må høres helt likt ut, for «start» og «stopp» ligner. Det samme må korte ord. Bare lange ord ellers kan avvike litt.
const TLKFAST=[['pause',['pause','pause musikken','pause sangen','pause the music','pause the song','pause music','sett musikken pa pause','put the music on pause','slutt a spille musikk','stop playing music','sett pa pause','sett sangen pa pause','put the song on pause','paus musikken','stopp musikken','stopp sangen','stans musikken','skru av musikken','sla av musikken','stop the music','stop the song','turn off the music','paus','pass the music']],['videre',['sett pa musikk','sett pa musikken','sett pa litt musikk','sett pa musikken igjen','put on music','put on the music','put on some music','put the music back on','spill litt musikk','spill noe musikk','play some music','continue','continue the music','spill av musikken','spill av','spill musikken','spill musikk','spill videre','fortsett','fortsett musikken','play the music','play music','play','start musikken','start the music','start sangen','start the song','skru pa musikken','turn on the music','resume','resume the music','fortsett sangen','continue the song','start musikken igjen','start the music again','skru pa musikken igjen','turn the music back on']],
  ['neste',['neste','neste sang','neste sangen','neste lat','spill neste','spill neste sang','spill neste lat','spill den neste sangen','ta neste','ta neste sang','bytt sang','hopp over','hopp over denne','hopp over sangen','hopp over denne sangen','next','next song','next track','play next','play next song','play the next song','change song','change the song','skip','skip song','skip this','skip the song','skip this song','skip denne','skip denne sangen','ga til neste sang','go to next song','go to the next song','hopp til neste sang','skip to next song','skip to the next song']],['forrige',['forrige','forrige sang','forrige lat','spill forrige','spill forrige sang','spill den forrige sangen','ga tilbake en sang','play previous song','play the previous song','go back one song','go back a song','previous','previous song','previous track','last song','tidligere sang']],['daily',['start daily run','daily run','start the daily run','start dailyrun','dailyrun','start daglig run','start dailies','start daglig runde','start dagens runde','kjor daily run','kjor dailies','run daily run','run the daily run']]];
// Klipp leses ord for ord, for her skal noe slettes eller beholdes: et ord for hva som skal gjøres, kanskje «siste», og «klipp» til slutt. Er det et ord til, som «første» eller «alle», er det ikke en kommando.
const TLKKLIPP={slett:['slett','slette','sletter','delete','deleted','fjern','fjerne','ta vekk','ta bort','remove'],behold:['ta vare pa','ta vare','behold','beholde','lagre','lagret','keep','save','saved','redd','spar','take care of'],vis:['vis','vise','viser','apne','apnes','show','open','spill','spill av','play']};
const tlkSamme=(a,b)=>{const x=tlkLyd(a),y=tlkLyd(b);return x===y},tlkNesten=(a,b)=>tlkSamme(a,b)||Math.min(tlkLyd(a).length,tlkLyd(b).length)>4&&tlkLik(tlkLyd(a),tlkLyd(b))>=.7;
// Høflige ord foran og bak sier ingenting om hva som skal gjøres. «Kan du sette på» er det samme som «sett på».
const TLKFORAN=/^(?:(?:(?:hey|hei|hi|hallo) )?maya|ok|okay|okei|please|(?:kan|kunne) du|(?:can|could) you|jeg (?:vil|har lyst til)(?: a)?|(?:i want|id like|i d like) to|i wanna|vere? sa snill(?: (?:a|og))?|eh+m?|u+h+m?|u+m+|o+h+m?|ah+|h*m+|ja|jo|yes|yeah|sa|so|well|altsa|liksom|like|bare|just|hei|hey|hallo|hi) (?!maya$)(?=.)/,TLKGRUNN={sette:'sett',stoppe:'stopp',stanse:'stans',hoppe:'hopp',fortsette:'fortsett',starte:'start',bytte:'bytt',kjore:'kjor',slutte:'slutt'};
// Talen skriver ofte det samme to ganger når du nøler eller det er støy: «Neste sang. Neste sang.» og «Slett, slett det siste klippet» er sagt én gang. Navn, som «Spill Bye Bye Bye», røres ikke.
const tlkEnGang=t=>{const u=t.replace(/^(.+?)(?: \1)+$/,'$1');return u!==t&&!/^(?:spill|play)$/.test(u)?u:t.replace(/^(\S+)(?: \1)+ (?=.)/,'$1 ')};
const tlkForan=t=>{while(TLKFORAN.test(t))t=t.replace(TLKFORAN,'');return tlkEnGang(t).replace(/^\S+/,o=>TLKGRUNN[o]||o)},tlkUten=t=>{const f=tlkForan(t),u=f.replace(/(?: takk| please| thanks| thank you| er du snill| ver sa snill| da| na| now| then| altsa| eh+| uh+| um+)+$/,'');/* «Play Thank You» er en sang. */return/^(?:spill|play)$/.test(u)?f:u};
function tlkFast(T){for(const[k,F]of TLKFAST)for(const f of F)for(const t of T){const A=f.split(' '),B=tlkUten(t).split(' ');if(A.length===B.length&&tlkSamme(A[0],B[0])&&A.every((a,i)=>tlkNesten(a,B[i])&&(A.length>1||i)||tlkSamme(a,B[i])))return k}return''}
function tlkKlippOrd(T){
  let V=[0,'',false],to=[0,''];for(const t of T){
    const W=tlkUten(t).split(' '),k=W.pop()||'';if(!/^[kc]l[iy]/.test(k)||Math.max(...['klipp','klippet','clip'].map(x=>tlkLik(tlkLyd(x),tlkLyd(k))))<.8)continue;
    if(/^(?:klippene|klippa|klipps|klips|clips)$/.test(k)||W.some(w=>/^(?:nest|neste|next|beste|best|forste|first|second|alle?|hver|every)$/.test(w)))return null;
    const siste=W.findLastIndex(w=>['siste','sist','last','latest','nyeste','newest'].some(x=>tlkLik(x,w)>=.75)),best=k==='klippet'||W.some(w=>/^(?:det|den|the|this|dette)$/.test(w)),R=W.filter((w,i)=>i!==siste&&!/^(?:det|den|the|this|dette|mitt|min|my|me|meg)$/.test(w));if(siste<0&&!best)continue;
    for(const[n,L]of Object.entries(TLKKLIPP))for(const f of L){const F=f.split(' ');if(F.length!==R.length||n==='vis'&&siste<0)continue;if(!F.every((x,i)=>tlkSamme(x,R[i])))continue;const v=1;if(v>V[0]){if(V[1]!==n)to=V;V=[v,n,siste>=0]}else if(n!==V[1]&&v>to[0])to=[v,n,siste>=0]}
  }
  if(!V[0])return null;const lag=([,n,siste])=>({b:{slett:'Delete',behold:'Keep',vis:'Open'}[n]+(siste?' the last clip':' the clip'),gjor:()=>TLKGJOR[n](!siste)}),a=lag(V);return to[0]>V[0]-.05?{velg:[a,lag(to)]}:{gjor:a.gjor,b0:a.b,hel:true};
}
/* ---------- Det som kan velges ---------- */
// Hver av dem er {b: det pillen spør om, n: navnene, gjor}. Skjulte spill er aldri med.
const tlkPrg=()=>{const S=nSkjult();return store.links.filter((l,i,A)=>!l.g&&!erSide(l)&&!erGjor(l)&&!S(l.n)&&!S(snProg(l))&&A.findIndex(x=>x.u===l.u)===i)};
function tlkSteder(){
  const L=[],sett=new Set,inn=(n,navn,gjor,r)=>{const k=tlkLyd(n);if(!sett.has(k)){sett.add(k);L.push({id:'s'+n,r,b:'Open '+n,n:[n,...navn],gjor})}};
  for(const l of tlkPrg())inn(l.n,[],()=>tlkProgram(l),['p',l.n]);for(const g of grpNavn())if(aapnes(g).length)inn(vis(g),[grp(g).ord].filter(Boolean),()=>{openAll(g)?tlkFerdig('Opening '+vis(g)):tlkLukk()},['e',g]);
  const H=SOKSIDER();for(const[n,,,f]of H)if(n!=='New project')inn(n,[...(TLKSIDE[n]||[]),...(n==='Game Market'||/market/i.test(n)?TLKSIDE['Game Market']:[])],()=>tlkSide(n,f),['s',n]);return L;
}
function tlkMusikk(){
  const{S}=sosAlle(),A=new Map,L=[];for(const l of store.lister||[])if(l.s.length)L.push({id:'l'+l.id,r:['l',l.id],slag:'liste',ik:lstBilde(l),b:'Play the playlist '+l.n,n:[l.n],gjor:()=>tlkSpill(l.s,l.id,l.n,!!MUS?.sh)});
  for(const r of S){const k=sjNokkel(r.a);if(!A.has(k))A.set(k,{a:r.a,L:[]});const x=A.get(k).L;if(x.length<50)x.push(lstRad(r))}
  for(const[k,x]of A)L.push({id:'a'+k,slag:'artist',ik:artBolge(k),b:'Play '+x.a,n:[x.a],gjor:()=>tlkSpill(x.L,'',x.a)});
  for(const r of S.slice(0,4000))L.push({id:'t'+r.a+'\n'+r.t,slag:'sang',alb:r.al,b:'Play '+r.t,n:[lyRen(r.t)||r.t],med:r.a,gjor:()=>tlkSpill([lstRad(r)],'',r.t)});return L;
}
// De to som ligner mest. L er navnene, og Q er det som ble hørt, på begge språk.
function tlkFinn(L,Q){
  const q=Q.filter(Boolean).map(tlkLyd),U=[];for(const x of L){let v=0;for(const n of x.n){const a=tlkLyd(n);for(const b of q){const l=tlkLik(a,b);/* «Kart» er ikke «kort»: er korte navn bare nesten like, spør MAYA. */v=Math.max(v,l<1&&Math.max(a.length,b.length)<6?Math.min(l,.7):l)}if(x.med){const m=a+tlkLyd(x.med);for(const b of q)v=Math.max(v,tlkLik(m,b),tlkLik(a+'av'+tlkLyd(x.med),b),tlkLik(a+'by'+tlkLyd(x.med),b))}/* Bare en del av navnet: MAYA spør. */if(x.slag&&v<.6&&Q.some(t=>t&&t.length>2&&` ${tlkOrd(n)} `.includes(` ${t} `)))v=.6}if(v>=.5)U.push([v,x])}
  return U.sort((a,b)=>b[0]-a[0]).slice(0,6);
}
const TLKLISTEFOR=new RegExp(`^(?:the |min |my )?${TLKLISTEORD}(?: mi| min| called| som heter)?[ ,]+`),TLKLISTEBAK=new RegExp(` ${TLKLISTEORD}(?: mi| min)?$`);
// Svaret er {gjor} når MAYA er sikker, {velg: to valg} når den ikke er det, og null når det ikke var en kommando.
function tlkTolk(no,en,uten){
  const R=[no,en].map(tlkOrd).filter(Boolean),T=R.map(tlkForan);if(!T.length)return null;const min=!uten&&tmnHelt(R);if(min)return min;const nei=R.some(t=>TLKNEI.test(t)),fast=nei?'':tlkFast(T);
  const rest=(re)=>T.filter(t=>re.test(t+' ')).map(t=>(t+' ').replace(re,'').trim()),S=[...new Set(rest(TLKSPILL).flatMap(t=>[tlkUten('x '+t).slice(2),t]))].filter(Boolean),A=rest(TLKAAPNE).map(t=>t.replace(TLKFYLL,'').trim()).filter(Boolean);let U=[],hva=null;
  if(fast)return{gjor:TLKGJOR[fast],hel:fast!=='videre'};const kl=nei?null:tlkKlippOrd(T);if(kl)return kl;const nesten=!uten&&!nei&&tmnNesten(R);if(nesten)return nesten;
  // «Stopp» alene kan være musikken, og «åpne spillelista» kan være å spille den. Da spør MAYA.
  if(!nei&&tlkSpiller()&&T.some(t=>/^stopp?$/.test(tlkUten(t))))return{velg:[{b:'Pause the music',gjor:TLKGJOR.pause}],svak:true};
  const lq=A.map(t=>t.match(TLKLISTEFOR)).filter(Boolean).map(m=>m.input.slice(m[0].length));if(!nei&&!S.length&&lq.some(Boolean)){const L=tlkMusikk().filter(x=>x.slag==='liste'),U=tlkFinn(L,lq).filter(x=>x[0]>=.56);return U.length?{velg:U.slice(0,2).map(x=>x[1]),svak:true}:tlkHvaSpilles('liste',lq.filter(Boolean),L,[],[no,en])}
  if(S.length){const liste=S.map(t=>TLKLISTEFOR.exec(t)?.[0]),bak=S.map(t=>TLKLISTEBAK.exec(t)?.[0]||''),art=S.map(t=>/^(?:noe|noen|some|something|litt|sanger|songs|musikk|music)(?: av| by| of| fra| from| med| with)? (?:artisten )?|^(?:artisten|the artist) /.exec(t)?.[0]);
    const q=S.map((t,i)=>bak[i]?t.slice(0,-bak[i].length).replace(/^the /,''):t.slice((liste[i]||art[i]||/^(?:sangen|the song) /.exec(t)?.[0]||'').length)),slag=[...liste,...bak].some(Boolean)?'liste':art.some(Boolean)?'artist':'',alle=tlkMusikk(),L=slag?alle.filter(x=>x.slag===slag):alle;U=tlkFinn(L,q);hva=[slag,q,L,U];if(slag==='artist')U=U.map(([v,x])=>[Math.min(1,v+.04),x])}
  // Noen ganger skrives alt i ett ord, som «Åpnestats». Da sammenlignes hele setningen også, men bare når den begynner med å åpne: «can’t open» og «ikk åpne» er ikke det.
  if(!U.length||A.length){const s=tlkSteder(),B=tlkFinn(s,A),H=new Map(B.map(([v,x])=>[x.id,[v,x]]));if(!S.length)for(const[v,x]of tlkFinn(s.map(x=>({...x,n:x.n.flatMap(n=>['apne '+n,'open '+n])})),T.filter(t=>/^h?(?:a|o)pe?n/.test(t)&&!TLKAAPNE.test(t+' '))))if(v>=.78&&v>(H.get(x.id)?.[0]||0))H.set(x.id,[v,x]);U=[...U,...H.values()].sort((a,b)=>b[0]-a[0])}
  if(nei)return null;const best=U[0]?.[0]||0;
  if(best>=.72){const nær=U.filter(x=>best-x[0]<.06&&x[0]<1||x[0]===best);return nær.length>1?{velg:nær.slice(0,2).map(x=>x[1])}:{gjor:U[0][1].gjor,b0:U[0][1].b,hel:!S.length&&best>=.9}}
  // «Spill Valheim» og «åpne Genshin»: er det en snarvei som heter det eller begynner slik, spør MAYA om den skal åpnes.
  if(!hva?.[0]&&best<.72){const q=[...S,...A].map(tlkLyd).filter(x=>x.length>3),N=tlkPrg().map(l=>{const a=tlkLyd(l.n);return[Math.max(0,...q.map(b=>Math.max(tlkLik(a,b),a.length>b.length?tlkLik(a.slice(0,b.length),b):0))),{id:'s'+l.n,b:'Open '+l.n,gjor:()=>tlkProgram(l)}]}).filter(x=>x[0]>=.82).sort((a,b)=>b[0]-a[0]).slice(0,2);if(N.length)return{velg:N.map(x=>x[1]),svak:true}}
  if(best>=.56)return{velg:U.slice(0,2).map(x=>x[1]),svak:true};
  // Bare et navn, uten «spill» eller «åpne»: MAYA spør i stedet for å gjette.
  if(!S.length&&!A.length){const H=[...new Set([...T,...R])],N=[...tlkFinn(tlkSteder(),H),...tlkFinn(tlkMusikk(),H)].filter(x=>x[0]>=.82).sort((a,b)=>b[0]-a[0]).slice(0,2);if(N.length)return{velg:N.map(x=>x[1]),svak:true}}return hva&&tlkHvaSpilles(...hva,[no,en]);
}
// Setningen er forstått, men ikke navnet. Da viser MAYA det som ligner, og ellers sier den at det ikke finnes. Ingenting startes og ingen tall vises før du velger.
const TLKIKKESANG=/\b(?:spill(?:et|ene)?|games?|kl[iy]pp?\w*|clips?|video\w*|film\w*|movies?)\b/;
// «Spill den neste» og «spill noe rolig» er ikke navn.
const TLKLOSE=new Set('neste next forrige previous siste last sang sangen sanger song songs låt lat mer more den det it this that denne på pa nytt igjen again om over hoyt hoyere loud louder lavere lavt quieter rolig rolige calm noe noen something some anything annet else hva som helst whatever litt a an the en et musikk music fra from start starten begynnelsen beginning første forste first alle all alt videre av up opp my min mine meg me for to og and god bra good beste best favoritter favorites'.split(' '));
function tlkHvaSpilles(slag,q,L,U,sagt){
  if(!q.some(t=>t.length>1)||q.some(t=>TLKIKKESANG.test(t)||t.split(' ').every(o=>TLKLOSE.has(o))||t.split(' ').length>8)||q.some(t=>{const a=askLikt(t,askSpill());return a.sikker||tlkFinn(tlkSteder(),[t])[0]?.[0]>=.82}))return null;
  // Begynnelsen av et navn er nok: «Lamp» er Lamplighter.
  const K=slag||'sang',Q=q.map(tlkLyd).filter(b=>b.length>2),S=new Set(U.map(x=>x[1])),V=L.map(x=>{const a=tlkLyd(x.n[0]);return[Math.max(0,...Q.map(b=>a.length>b.length?tlkLik(a.slice(0,b.length),b):0)),x]}).filter(x=>x[0]>=.75).sort((a,b)=>b[0]-a[0]).slice(0,3);for(const x of V)S.add(x[1]);
  if(S.size)return{velg:[...S].slice(0,3).map(x=>({...x,b:x.n[0]})),h:S.size>1?{sang:'Which song?',artist:'Which artist?',liste:'Which playlist?'}[K]:'',svak:true};
  const O=sagt.flatMap(t=>String(t||'').replace(/[.!?…]+$/,'').split(/\s+/).map((_,i,A)=>A.slice(i).join(' '))),n=O.find(o=>q.includes(tlkOrd(o)))||q[0];
  return{velg:[{b:'Search',ik:ic('search'),gjor:()=>{tlkLukk();sqbSok(n)}}],h:`No ${{sang:'song',artist:'artist',liste:'playlist'}[K]} called “${n}”`,svak:true};
}
// Det samme for et spørsmål om et spill: «How long did I play genser i». Svaret kommer i søket når du har valgt. Skjulte spill er aldri med.
function tlkHvilket(T){
  for(const t of T){const L=t&&askLes(t),S=L&&askSlag(L);if(!S?.navn||/(?:^| )å |^(?:to|en|et) |^\d+$/.test(S.navn+' ')||S.navn.split(' ').length>5||S.navn.split(' ').every(o=>ASKVANLIG.has(o)||ASKALLE.has(o)))continue;
    const N=S.k==='reset'?askGacha():L.N,med=new Set(N),q=tlkLyd(S.navn),lik=n=>Math.max(...[vis(n),vis(n).split(' ')[0]].map(x=>tlkLik(tlkLyd(x),q))),naar=L.t?askNaar(L.t).replace(/^on \w+ /,'on '):'';
    const G=[...N.map(n=>[lik(n),n]).filter(x=>x[0]>=.5).sort((a,b)=>b[0]-a[0]).slice(0,2).map(x=>x[1]),...gameSess().map(x=>x.n).reverse().filter(n=>med.has(n)),...N];
    const V=[...new Set(G)].slice(0,3);/* Navn på spill høres ofte helt galt. Ligner ingen, er de tre siste det beste MAYA kan foreslå. */return V.length?{h:V.length>1?'Which game?':'',svak:true,velg:V.map(n=>({b:vis(n),ik:ico(n),gjor:()=>hsvVis(S.uke?`When does the week in ${vis(n)} reset?`:askSpm(S.k,n,naar))}))}:null}
  return null;
}
/* ---------- Det kommandoene gjør ---------- */
const tlkTil=(t,o={})=>{const h=tlkHjelp;/* Det som eventuelt lytter, slippes alltid først. */tlkAv();tlkHjelp=h;TLK={...o,t};tlkTegn()},tlkFerdig=(b,o={})=>{tlkTil('ferdig',{b,...o});tlkLukkOm(o.ang?9e3:5e3)},tlkFeil=(b,u='')=>{/* Gikk det galt mens du sa beskjeden på nytt, står den forrige der. */if(hesIgjen)return hesVis({...hesIgjen,feil:b+'.'});tlkTil('feil',{b,u});tlkLukkOm(9e3)};
function tlkLukkOm(ms){clearTimeout(tlkT);const T=TLK;tlkT=setTimeout(()=>{if(TLK!==T)return;$('tlk')?.matches(':hover,:focus-within')||tlkHjelp?tlkLukkOm(3e3):tlkLukk()},ms)}
function tlkSide(n,f){const før=location.hash||'#oversikt';f();tlkFerdig('Opened '+n,location.hash===før?{}:{ang:()=>location.hash=før,angT:'Go back'})}
function tlkProgram(l){launch(l)?tlkFerdig('Opening '+l.n):tlkLukk()}
// Sangen som spilte, kommer tilbake med Undo. Var det stille, blir det stille igjen.
function tlkSpill(S,id,navn,fritt=false){
  if(!lstKan())return tlkFeil('Songs start from the app on your PC');const M=MUS?.t&&MUS.a&&MUS.s==='spiller'?[lyRen(MUS.t),lyRen(MUS.a),lyRen(MUS.al)||'',0]:null;
  tlkTil('ferdig',{b:'Starting '+navn,u:S.length>1?fl(S.length,'song'):S[0][1],venter:true,ang:()=>M?lstSpill([M]):MUS?.s==='spiller'&&MUSDO.muspause()});const T=TLK;lstSpill(S,0,id,fritt);let n=0;
  // Fant ikke Spotify sangen, sier den vanlige beskjeden hvorfor, og pillen går bort.
  const se=()=>{if(TLK!==T)return;if(has(LSTORD,LSTS.s))return tlkLukk();if(LSTS.s==='spiller'||++n>60){T.venter=false;T.b='Playing '+navn;tlkTegn();return tlkLukkOm(7e3)}tlkT=setTimeout(se,250)};tlkT=setTimeout(se,250);
}
const tlkSpiller=()=>MUS?.s==='spiller';
// Det siste klippet, fra en liste som er lest nå. Med her er det klippet du ser på. Svaret er null når pillen alt sier hvorfor, eller du lukket den imens.
async function tlkKlipp(her){
  if(her&&page==='klippvis'&&oqX?.type==='klipp')return oqX;if(OQ?.lagrer>0)return tlkFeil('A clip is still being saved','Try again in a moment'),null;
  const T=TLK;for(let i=0;i<50&&oqHent;i++)await new Promise(r=>setTimeout(r,100));oqVent=oqSvikt=0;await oqLes();if(TLK!==T)return null;
  if(oqFeil||!OQL||oqHent)return tlkFeil('Couldn’t read your clips','Try again in a moment'),null;return OQL.filter(oqSkjult()).find(x=>x.type==='klipp'&&!x.q)||(tlkFeil('No clips yet'),null);
}
const TLKGJOR={
  pause:()=>{if(!tlkSpiller())return tlkFeil('Nothing is playing');MUSDO.muspause();tlkFerdig('Paused',{u:MUS.t,ang:()=>{if(!tlkSpiller())MUSDO.muspause()}})},
  videre:()=>{if(tlkSpiller())return tlkFerdig('Already playing',{u:MUS.t});if(MUS){MUSDO.muspause();return tlkFerdig('Playing '+MUS.t,{u:MUS.a,ang:()=>{if(tlkSpiller())MUSDO.muspause()}})}const x=musSiste();x?tlkSpill([[x.t,x.a,x.al,0]],'',x.t):tlkFeil('Nothing to play yet')},
  neste:()=>{if(!MUS)return tlkFeil('Nothing is playing');MUSDO.musneste();tlkFerdig('Next song',{ang:MUSDO.musforrige})},forrige:()=>{if(!MUS)return tlkFeil('Nothing is playing');MUSDO.musforrige();tlkFerdig('Previous song',{ang:MUSDO.musneste})},
  daily:()=>{if(drnGaar())return tlkSide('Gacha',()=>location.hash='gacha');if(!drnSpill().some(n=>!drnGjort(n)))return tlkFeil('No dailies are left');drnStart();if(!drnGaar())return tlkLukk();location.hash='gacha';const n=drnNaa(),l=launcherFor(medNavn(n.L[n.i][0]));tlkFerdig('Daily run started',{u:l?`${stor1(l)} opens. Press Start there`:'',ang:()=>DRNDO.drnstopp(),angT:'Stop'})},
  behold:async her=>{const x=await tlkKlipp(her);if(!x)return;const b=x===oqX&&her?'Kept this clip':'Kept the last clip';if(x.hold)return tlkFerdig('Already kept',{u:tlkKlippT(x)});const T=TLK;await oqHold([x],true);if(TLK!==T)return;x.hold?tlkFerdig(b,{u:tlkKlippT(x),ang:()=>oqHold([x],false)}):tlkLukk()},
  vis:async()=>{const x=await tlkKlipp();if(x)tlkSide('the last clip',()=>oqVis(x.id))},
  slett:async her=>{const x=await tlkKlipp(her);if(!x)return;tlkTil('spor',{x,b:`Delete ${x.navn?`“${x.navn}”`:x===oqX&&her?'this clip':'the last clip'}?`,u:`${tlkKlippT(x,true)}. It goes to the Recycle Bin`})}};
const tlkKlippT=(x,uten)=>[!uten&&x.navn,vis(x.n),oqTid(x).replace(/^[TY]/,c=>c.toLowerCase())].filter(Boolean).join(', ');
async function tlkSlett(){
  const x=TLK?.x;if(TLK?.t!=='spor'||!x)return;tlkTil('tenk',{o:'Deleting…'});const T=TLK;
  try{await desk.fs.writeFile('opptakslett:',x.id);oqBorte(x.id,'');if(TLK===T)tlkFerdig('Deleted '+(x.navn?`“${x.navn}”`:'the clip'),{u:'It is in the Recycle Bin'})}catch(e){if(TLK===T)tlkFeil('Couldn’t delete it',/FRAKOBLET/.test(e.message)?'The disk it is on is not connected':grunn(e))}
}
function tlkUtfor(r,tekst){
  if(hesTa(r)||sifTa(r,tekst))return;  const v=tlkTolk(r.no,r.en),S=typeof mayaSvar==='function'&&(!v||v.svak)?[r.no,r.en].find(t=>{try{return t&&mayaSvar(t.replace(/[.!?…]+$/,''))}catch{return false}}):'';
  if(S)return hsvVis(S.replace(/[.!?…]+$/,''));
  const x=(!v||v.svak)&&tlkHvilket([r.no,r.en].filter(Boolean).map(t=>t.replace(/[.!?…]+$/,'')))||v;
  if(!x){const V=tmnLike(r.no,r.en);return V?tlkTil('uklar',{velg:V,h:'What did you mean?',u:`“${tekst}”`,laer:tekst,sp:true}):tlkFeil('MAYA doesn’t know that one',`“${tekst}”`)}if(x.velg)return tlkTil('uklar',{velg:x.velg,h:x.h,u:`“${tekst}”`,laer:x.svak?tekst:''});x.gjor();
}
/* ---------- Mikrofonen ---------- */
// De vanligste navnene følger med, så «Daily run» og sangene dine blir skrevet riktig. Setningene er uten æ, ø og å, som Windows ikke gir videre.
function tlkHint(){
  const R=s=>String(s).replace(/[.,]/g,''),{S}=sosAlle(),s=S.slice(0,3),l=(store.lister||[]).slice(0,2).map(x=>R(x.n)),p=tlkPrg().slice(0,3).map(x=>R(x.n)),mine=tmnL().filter(x=>!x.l).slice(0,4).map(x=>x.s).filter(s=>/^[\x20-\x7e]+$/.test(s)).map(R);
  const f=(a,b,c,d,e,g)=>[...a,...mine,...s.map(x=>`${b} ${R(lyRen(x.t)||x.t)} ${c} ${R(x.a)}`),...l.map(x=>`${b} ${d} ${x}`),...['Stats','Gacha',...p].map(x=>`${e} ${x}`),...g].join('. ')+'.';
  return f(['Pause musikken','Neste sang','Forrige sang'],'Spill','av','spillelisten','Vis',['Start Daily run','Slett siste klipp'])+'\n'+f(['Pause the music','Next song','Previous song'],'Play','by','the playlist','Open',['Start Daily run','Delete the last clip']);
}
const tlkSlipp=T=>{T.strom?.getTracks().forEach(t=>{t.onended=null;t.stop()});T.kt?.close().catch(()=>{});T.strom=T.kt=null};
// tlkAv slipper mikrofonen og lar pillen stå, når det neste den skal si, kommer med en gang.
function tlkAv(){const T=TLK;clearTimeout(tlkT);if(!T)return false;TLK=null;tlkHjelp=false;if(T.rec?.state==='recording')T.rec.stop();tlkSlipp(T);if(['aapner','lytt','tenk'].includes(T.t))desk.fs.writeFile('komavbryt:','').catch(()=>{});return true}
function tlkLukk(){HES=hesIgjen=null;if(tlkAv())tlkTegn()}
async function tlkMik(){
  if(!tlkKan()||!loaded)return;/* To raske trykk er ett trykk. */if(TLK?.t==='lytt')return performance.now()-TLK.tr<600?undefined:tlkHor();if(['aapner','tenk','hort'].includes(TLK?.t))return;tlkAv();/* Bare «Say it again» fortsetter på beskjeden. */if(hesIgjen?.ny)hesIgjen.ny=false;else hesIgjen=null;if($('sf').classList.contains('stor'))sokLukk();
  if(TA)return TA.st==='skriver'?tlkFeil('One moment','MAYA is still writing down what you said'):tlkFeil('MAYA is already listening','You’re speaking a message on the AI page');if(playing())return tlkSpillNaa();tlkTil('aapner',{tr:performance.now()});const T=TLK;setTimeout(()=>{if(TLK===T&&T.t==='aapner')tlkFeil('The microphone didn’t start','Connect it again, and try once more')},TLKAAPEN);let s='feil';try{s=await desk.fs.writeFile('komstart:',tlkHint())}catch{}if(TLK!==T)return;
  if(s==='spill')return tlkSpillNaa();if(s==='mangler'){TLK=null;await taStatus();return tlkTil('hent')}if(s!=='ok')return tlkFeil('Listening didn’t start','Try again in a moment');
  try{const strom=await navigator.mediaDevices.getUserMedia({audio:{channelCount:1,echoCancellation:true,noiseSuppression:true,autoGainControl:true}});if(TLK!==T){strom.getTracks().forEach(t=>t.stop());return}
    T.strom=strom;const B=[];T.rec=new MediaRecorder(strom);T.rec.ondataavailable=e=>B.push(e.data);T.lyd=new Promise(r=>T.rec.onstop=()=>r(new Blob(B)));strom.getTracks()[0].onended=()=>{if(TLK===T){tlkAv();tlkFeil('The microphone was disconnected','Connect it, and try again')}};
    T.kt=new AudioContext;T.an=T.kt.createAnalyser();T.an.fftSize=1024;T.kt.createMediaStreamSource(strom).connect(T.an);T.rec.start(250);T.t='lytt';T.t0=T.sist=performance.now();T.H=[];T.snakk=0;T.biter=B;tlkTegn();tlkNivaa(T)}
  catch(e){if(TLK!==T)return tlkSlipp(T);tlkAv();e?.name==='NotAllowedError'?tlkFeil('Windows blocks the microphone','Turn it on in Windows Settings, Privacy, Microphone'):e?.name==='NotFoundError'?tlkFeil('No microphone found','Connect one, and try again'):tlkFeil('The microphone didn’t start','Another program may be using it. Close it, and try again')}
}
const tlkSpillNaa=()=>{hesIgjen=null;tlkTil('spill');tlkLukkOm(6e3)};
// MAYA hører selv når du er ferdig. Etter trekvart sekund stille skrives det du har sagt hittil, mens den fortsatt lytter. Er det en hel kommando, som «åpne Music», gjøres den med en gang.
// Ellers er det kanskje en tenkepause, som i «spill …», og da venter den til det har vært stille i to og et halvt sekund. Mikrofonen, Ctrl + M og Enter sender med en gang.
// Gulvet er det stilleste de siste tre sekundene, og alt som er hørt, leses på nytt mot det. Ellers ble en vifte eller musikk fra høyttalerne tatt for tale, og MAYA lyttet i tolv sekunder hver gang. Det som er mye svakere enn stemmen, regnes også som stille.
function tlkTale(T,minst=.008){
  const H=T.H,nå=H.at(-1)?.[0]||0,g=Math.max(minst,3*Math.min(...H.filter(x=>x[0]>nå-3e3).map(x=>x[1]))),h=H.filter(x=>x[1]>g),s=Math.max(g,(H.map(x=>x[1]).sort((a,b)=>b-a)[3]||0)*.15);
  T.snakk=h.length;T.forst=h[0]?.[0];T.sist=h.findLast(x=>x[1]>s)?.[0]??T.t0;return T.snakk;
}
const tlkUt=(T,b)=>taWav(b,Math.max(0,(T.forst-T.t0)/1e3-.5),(T.sist-T.t0)/1e3+.5),tlkTekst=r=>{const h=!hesIgjen&&hesLes(r.no,r.en);return h?r[h.sp]:hesIgjen&&r[hesIgjen.sp]||tlkTekst0(r)},tlkTekst0=r=>[r.no,r.en].filter(Boolean).map(t=>t.replace(/[.!…]+$/,'')).map(t=>[tlkTolk(t,'')?1:0,t]).sort((a,b)=>b[0]-a[0])[0]?.[1]||'';
// Kikket gjelder så lenge du ikke har sagt noe mer. Gulvet flytter seg litt, så et par målinger fra eller til er det samme.
const tlkSamtidig=(T,k)=>!!k&&T.sist-k.til<150;
function tlkKikk(T){
  const k=T.kikk={til:T.sist,r:null};k.p=(async()=>{let r={st:'feil'};try{await T.ny;if(TLK!==T)return;r=JSON.parse(await desk.fs.writeFile('komlyd:',await tlkUt(T,new Blob(T.biter))))}catch{}if(TLK!==T)return;k.hel=r.st==='ok'&&!hesIgjen&&!!tlkTolk(r.no,r.en)?.hel;k.r=r;
    if(r.st==='spill'||r.st==='skadet'||k.hel&&tlkSamtidig(T,k))return;/* Modellen skriver én gang per start, så den gjøres klar til resten av setningen. */T.ny=desk.fs.writeFile('komstart:',tlkHint()).catch(()=>{});if(r.st==='ok'&&T.t==='lytt'){T.o2=tlkTekst(r);tlkTegn()}})();
}
// Er opptaket veldig lavt, prøves det likevel, så lenge noe skiller seg ut fra stillheten.
const tlkLavt=T=>tlkTale(T)>=4||tlkTale(T,.0015)>=4;
function tlkNivaa(T){
  if(TLK!==T||T.t!=='lytt')return;if(playing()){tlkAv();return tlkSpillNaa()}const D=new Float32Array(T.an.fftSize);T.an.getFloatTimeDomainData(D);let s=0;for(const v of D)s+=v*v;const n=Math.sqrt(s/D.length),nå=performance.now();
  T.H.push([nå,n]);tlkTale(T);T.jevn=Math.max(n,(T.jevn||0)*.78);if(!glRolig())document.querySelectorAll('#tlk .tlkb i').forEach((e,i)=>e.style.transform=`scaleY(${(.18+Math.min(.82,T.jevn*7*[.5,.8,1,.7,.45][i])).toFixed(2)})`);
  if(nå-T.t0>TLKMAKS)return tlkHor();
  if(T.snakk>=4&&nå-T.sist>TLKSTILLE){const k=T.kikk,samme=tlkSamtidig(T,k);if(nå-T.sist>TLKPAUSE||k?.r&&(['spill','skadet'].includes(k.r.st)||samme&&k.hel))return tlkHor();if(!k||k.r&&!samme)tlkKikk(T)}
  if(T.snakk<4&&nå-T.t0>7e3){if(tlkLavt(T))return tlkHor();tlkAv();return tlkFeil('MAYA didn’t hear anything','Check which microphone Windows uses')}setTimeout(()=>tlkNivaa(T),50);
}
async function tlkHor(){
  const T=TLK;if(T?.t!=='lytt')return;T.t='tenk';tlkTegn();if(T.rec.state!=='inactive')T.rec.stop();const b=await T.lyd;tlkSlipp(T);if(TLK!==T)return;if(!T.snakk&&!tlkLavt(T)){tlkAv();return tlkFeil('MAYA didn’t hear anything','Press once, and speak when it says Listening')}
  // Bare det du sa, med et halvt sekund på hver side.
  const k=T.kikk;if(k){await k.p;if(TLK!==T)return}let r=k?.r&&(['spill','skadet'].includes(k.r.st)||k.r.st==='ok'&&tlkSamtidig(T,k))?k.r:null;
  if(r){if(!k.hel)desk.fs.writeFile('komavbryt:','').catch(()=>{})}else{r={st:'feil'};try{await T.ny;if(TLK!==T)return;r=JSON.parse(await desk.fs.writeFile('komlyd:',await tlkUt(T,b)))}catch{}}if(TLK!==T)return;/* Startet et spill mens modellen skrev, gjøres ingenting. */if(r.st==='spill'||playing())return tlkSpillNaa();if(r.st==='tomt')return tlkFeil('MAYA didn’t hear any words','Try again, a little closer to the microphone');if(r.st==='skadet'){await taStatus();return TLK===T&&tlkTil('hent',{igjen:true})}if(r.st!=='ok')return tlkFeil('That didn’t work','Try again');
  // Det som ble hørt, vises et øyeblikk før det gjøres. Teksten er på det språket som traff.
  const tekst=tlkTekst(r);tlkTil('hort',{o:tekst});const H=TLK;setTimeout(()=>{if(TLK===H)playing()?tlkSpillNaa():tlkUtfor(r,tekst)},350);
}
/* ---------- Pillen ---------- */
const TLKLISTE=[['Music',['Spill, og navnet på sangen','Neste sang','Pause']],['Pages',['Åpne Performance','Vis klippene mine']],['Games',['Vis Star Rail i november','Start Daily run','Åpne, og navnet på en snarvei']],['Clips',['Ta vare på det siste klippet','Slett det siste klippet']],['AI chats',['Si til, prosjektet og beskjeden']]];
function tlkInni(){
  const T=TLK,lk=`<button class="bt ikon" data-do="tlkut" aria-label="Close" title="Close">${ic('x')}</button>`,rad=(i,k,b,u='',x='')=>`<div class="tlkr"><span class="tlki ${k}">${i}</span><div class="tlkt"><b>${esc(b)}</b>${u?`<small class="m">${esc(u)}</small>`:''}</div>${x}</div>`,sp=`<button class="bt ikon" data-do="tlkhjelp" aria-expanded="${tlkHjelp}" aria-label="What you can say" title="What you can say">${ic('help')}</button>`,hj=tlkHjelp?`<div class="tlkh">${TLKLISTE.map(([h,L])=>`<div><h6>${h}</h6>${L.map(x=>`<p>${x}</p>`).join('')}</div>`).join('')}</div>`:'',bol='<span class="tlkb" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span>',under=x=>`<div class="tlku">${x}</div>`;
  if(T.t==='aapner'||T.t==='lytt'||T.t==='tenk')return rad(bol,T.t==='tenk'?'tenk':'',T.o||(T.t==='tenk'?'One moment…':T.t==='aapner'?'Getting ready…':'Listening…'),T.t==='lytt'&&T.o2?`“${T.o2} …”`:'',(T.t==='lytt'?sp:'')+lk)+(T.t==='lytt'?hj:'');
  if(T.t==='hort')return rad(bol,'tenk',T.o,'',lk);if(T.t==='spill')return rad(ic('gamepad-2'),'graa','Maya listens when the game is closed','',lk);
  if(T.t==='feil')return rad(ic('mic'),'graa',T.b,T.u,sp+lk)+hj;if(T.t==='uklar')return rad(ic('mic'),T.sp?'graa':'',T.h||(T.velg.length>1?'Which one?':'Did you mean this?'),T.u,(T.sp?sp:'')+lk)+under(T.velg.map((x,i)=>`<button class="bt" data-do="tlkvelg" data-id="${i}">${x.ik||''}${esc(x.b)}</button>`).join(''))+(T.sp?hj:'');
  if(T.t==='til')return hesInni(lk);if(T.t==='svar')return hsvInni(T,lk);
  if(T.t==='spor')return rad(ic('trash-2'),'',T.b,T.u)+under('<button class="bt red" data-do="tlkslett">Delete</button><button class="bt" data-do="tlkut">Cancel</button>');
  if(T.t==='hent'){const h=taSt?.hv==='kommando'&&taSt.M.kommando?.st==='henter',f=taSt?.hv==='kommando'&&TAF[taSt.feil]||'',mb=taSt?.M.kommando?.mb||0;return rad(ic('mic'),'',h?`${taSt.vent?'Paused while you play':'Downloading'}, ${taSt.pst}%`:T.igjen?'Download it again':'Speak to Maya',h?'You can close this. It goes on by itself':f||`Needs a download of ${mb} MB, once. Your voice never leaves this PC`,lk)+(h?`<div class="tlkp"><i style="width:${taSt.pst}%"></i></div>`:under(`<button class="bt bk" data-do="tlkhent">Download</button><button class="bt" data-do="tlkut">Not now</button>`))}
  return rad(T.venter?aySpinn:ic('check'),T.venter?'':'gjort',T.b,T.u,(T.ang?`<button class="bt" data-do="tlkangre">${T.angT||'Undo'}</button>`:'')+lk);
}
function tlkPlass(){const e=$('tlk');if(!e||e.hidden)return;const l=$('slin');e.style.bottom=(l.hidden?0:l.offsetHeight)+16+'px'}
let tlkVekst=null;
function tlkTegn(){
  let e=$('tlk');if(!e){if(!TLK)return;e=document.createElement('div');e.id='tlk';e.setAttribute('role','status');e.hidden=true;document.body.append(e)}const b=$('tlkm'),p=TLK?.t==='lytt';if(b){b.setAttribute('aria-pressed',p);b.title=p?'Stop listening (Ctrl + M)':'Speak to Maya (Ctrl + M)'}
  if(!TLK){if(e.contains(document.activeElement))b?.focus({preventScroll:true});if(!e.hidden&&!glRolig()){e.classList.remove('inn');glUt(e,document.body)}e.hidden=true;e.innerHTML='';msgPlass(true);return}const ny=e.hidden,h0=ny?0:e.offsetHeight,før=document.activeElement?.closest?.('#tlk [data-do]')?.dataset.do;for(const x of TLK.velg||[])if(x.slag==='sang')x.ik??=omsl(x.med,x.alb||x.n[0]);e.innerHTML=tlkInni();e.hidden=false;tlkVekst?.cancel();tlkVekst=null;tlkPlass();msgPlass(true);
  // Pillen vokser og krymper rolig når den får mer eller mindre å si.
  const h1=e.offsetHeight;if(h0&&h0!==h1&&!glRolig())tlkVekst=glSpill(e,[{height:h0+'px',overflow:'hidden'},{height:h1+'px',overflow:'hidden'}],{duration:200,easing:GLSTOR});if(ny){e.classList.remove('inn');void e.offsetWidth;e.classList.add('inn')}
  // Valgene kan nås med tastaturet med en gang. Ved sletting står fokus på Cancel, så Enter aldri sletter.
  if(TLK.t==='spor')e.querySelector('.tlku [data-do=tlkut]').focus();else if(TLK.t==='uklar'||TLK.t==='hent'&&!e.querySelector('.tlkp'))e.querySelector('.tlku button').focus();else if(før)(e.querySelector(`[data-do="${før}"]`)||e.querySelector('[data-do=tlkut]'))?.focus();
}
// Meldingene om hentingen kommer hit også. Er den ferdig mens pillen står åpen, begynner MAYA ikke å lytte av seg selv.
function tlkMeldt(var1){if(TLK?.t==='hent'){if(taSt.M.kommando?.st==='klar'){/* Du har kanskje gjort noe annet imens, så den står lenger enn ellers. */tlkFerdig('Ready',{u:'Press the microphone, or Ctrl + M'});return tlkLukkOm(3e4)}tlkTegn()}else if(var1&&taSt.M.kommando?.st==='klar')say('Ready. Press the microphone at the top and speak.');else if(var1&&taSt.M.kommando?.st!=='henter'&&TAF[taSt.feil])say(TAF[taSt.feil])}
const TLKDO={tkmik:tlkMik,tlkut:tlkLukk,tlkhjelp:()=>{tlkHjelp=!tlkHjelp;tlkTegn()},tlkangre:()=>{const f=TLK?.ang;tlkLukk();f?.()},tlkvelg:i=>{const T=TLK,x=T?.velg?.[+i];if(x)tmnValgt(T,x)},tlkslett:tlkSlett,
  tlkhent:async()=>{try{taSt=JSON.parse(await desk.fs.writeFile('talehent:','kommando'))}catch{}if(taSt?.M.kommando?.st!=='henter'&&taHenter())return tlkFeil('One download at a time',`${taNavn(taHenter())} is still downloading`);TLK?.t==='hent'?tlkTegn():page==='innstillinger'&&draw()},
  tlkfjern:async()=>{tlkLukk();try{taSt=JSON.parse(await desk.fs.writeFile('taleslett:','kommando'))}catch{}draw()}};
const tlkInnst=row=>{const x=taSt?.M.kommando;return row('Voice commands',x?.st==='henter'?`${taSt.vent?'Paused while you play':'Downloading'}, ${taSt.pst}%`:x?.st==='klar'?'Ctrl + M':'Not downloaded',x?.st==='klar'?tmnNyKnapp()+'<button class="bt" data-do="tlkfjern" aria-label="Remove voice commands">Remove</button>':x?.st==='mangler'?'<button class="bt" data-do="tlkhent" aria-label="Download voice commands">Download</button>':'')+tmnInnst()};
/* ---------- Knappen og tastene ---------- */
// Knappen settes inn når MAYA er åpen som program. I nettleseren finnes det ingen gjenkjenning.
function tlkKnapp(){if(!own||$('tlkm'))return;const b=document.createElement('button');Object.assign(b,{type:'button',id:'tlkm',title:'Speak to Maya (Ctrl + M)',innerHTML:ic('mic')});b.dataset.do='tkmik';b.setAttribute('aria-label','Speak to Maya');b.setAttribute('aria-pressed','false');document.querySelector('#sf label').append(b)}
// Kommer etter lytteren i tale.js, som tar Ctrl + M i skrivefeltene på AI-siden. I andre skrivefelt skjer det ingenting.
addEventListener('keydown',e=>{
  if($('dlg').open||$('smeny'))return;const f=e.target.closest?.('input,textarea,select,[contenteditable]');
  if(e.ctrlKey&&!e.altKey&&!e.shiftKey&&e.key.toLowerCase()==='m'){if(f&&f!==$('q')||!tlkKan())return;e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)tlkMik()}
  else if(e.key==='Escape'&&TLK){e.preventDefault();e.stopImmediatePropagation();tlkLukk()}
  else if(e.key==='Enter'&&TLK?.t==='lytt'&&!f&&!e.target.closest?.('button,a')){e.preventDefault();e.stopImmediatePropagation();tlkHor()}
},true);
addEventListener('resize',tlkPlass);
