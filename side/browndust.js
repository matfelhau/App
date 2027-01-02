/* Brown Dust 2 på sidene for karakterer: hvem du har, draktene, laget og trekkingene, slik spillet selv viste dem i opptakene. Brukes av gachafolk.js og statvideo.js. Settes inn foran start.js av build.py. */
// bruN er alle karakterene og draktene i spillet: {navn: [[drakten, id, element, stjerner], …]}. Listen og bildene hentes til PC-en fra en åpen samling og ligger aldri i MAYA. Uten den står navnene slik de ble lest.
let bruN={},bruSpurt=0;const BRUSPILL='Brown Dust 2',BRUTYPER=['stats','drakt','draktav','drakteier','utstyreier','banner','garanti','trekkpoeng','valuta','lag','kraft'];
function bruTaImot(N){const n=erObj(N)?Object.fromEntries(Object.entries(N).filter(([,L])=>Array.isArray(L)&&L.length&&L.every(x=>Array.isArray(x)&&typeof x[0]==='string'&&/^\d{6}$/.test(x[1])&&typeof x[2]==='string'&&Number.isFinite(x[3])))):{},ny=JSON.stringify(n)!==JSON.stringify(bruN);bruN=n;return ny}
// Nye karakterer og drakter: programmet spør nettet høyst én gang i uka. Svarte de ikke, prøves det igjen etter en halv time.
async function bruHent(){if(!own||demo||!loaded||playing()||bruSpurt===true||alderNaa(bruSpurt)<18e5)return;bruSpurt=Date.now();try{const r=await desk.fs.readFile('bdnye:','utf8');bruSpurt=true;if(r==='1')svLes()}catch(e){console.warn(e)}}
// Skiller bare ett tegn, og er det bare én det kan være, er navnet lest feil. Korte navn ligner for mye på hverandre.
function bruEttTegn(a,b){if(a===b)return true;if(Math.abs(a.length-b.length)>1)return false;let i=0;while(i<a.length&&a[i]===b[i])i++;const p=a.slice(i),q=b.slice(i);return p.slice(1)===q.slice(1)||p.slice(1)===q||p===q.slice(1)}
const bruFinn=(L,t,f=x=>x)=>{const l=gkLik(t),A=L.filter(x=>gkLik(f(x))===l);if(A.length||l.length<5)return A;const B=L.filter(x=>bruEttTegn(gkLik(f(x)),l));return B.length===1?B:[]};
const bruNavnet=t=>{const A=bruFinn(Object.keys(bruN),t);return A.length===1?A[0]:t},bruId=navn=>'bd'+navn.normalize('NFD').replace(/[^A-Za-z0-9]/g,'');
// Hvilket bilde en karakter eller en drakt har: id-en til drakten. Karakteren vises i den første drakten sin.
const bruBildeId=id=>/^bd\d{6}$/.test(id)?id.slice(2):Object.entries(bruN).find(([n])=>bruId(n)===id)?.[1][0][1]||'';
// Hvem en drakt tilhører. Flere kan ha en drakt med samme navn. Sa ikke siden hvem det var, er svaret tomt.
function bruDrakt(k,av){
  const i=k.indexOf(' | '),navn=i<0?k:k.slice(i+3),H=i<0?av.get(gkLik(navn)):new Set([bruNavnet(k.slice(0,i))]),hvem=H?.size===1?[...H][0]:'',alle=Object.entries(bruN).filter(([n])=>!hvem||n===hvem).flatMap(([n,L])=>L.map(x=>({hvem:n,x}))),T=bruFinn(alle,navn,o=>o.x[0]);
  return T.length===1?{navn:T[0].x[0],hvem:T[0].hvem,id:'bd'+T[0].x[1],element:T[0].x[2]}:{navn,hvem,id:'',element:hvem&&bruN[hvem]?.[0][2]||''};
}
const bruBanner=b=>b.d.slag==='gear'?null:bruDrakt(bruNavnet(b.d.hvem)+' | '+b.k,new Map),bruBannerId=D=>D.B.map(b=>bruBanner(b)?.id).filter(Boolean);
const bruSlutt=b=>Date.parse(b.d.slutt+'T08:59:00+09:00');
function bruData(n){
  const L=gkL.filter(e=>e.spill===BRUSPILL);if(!L.length)return null;setTimeout(bruHent);const siste=type=>{const M=new Map;for(const e of L)if(e.type===type&&!(M.get(e.k)?.kl>e.kl))M.set(e.k,e);return M},M=new Map,en=t=>{const navn=bruNavnet(t);return M.get(navn)||M.set(navn,{navn,sist:0,drakter:[]}).get(navn)};
  for(const e of L)if(['eier','karakter','stats'].includes(e.type)){const x=en(e.k);if(!(x[e.type]?.kl>e.kl))x[e.type]={...e.d,kl:e.kl,fra:kabgFra(e)};x.sist=Math.max(x.sist,e.kl)}
  const av=new Map;for(const e of L)if(e.type==='draktav'&&typeof e.d.hvem==='string'){const l=gkLik(e.k);(av.get(l)||av.set(l,new Set).get(l)).add(bruNavnet(e.d.hvem))}
  // Finnes knappen for å heve drakten, eller står det Owned på banneret, har du den. Det første sier også hvor langt den er hevet.
  const D=new Map;for(const e of[...siste('drakteier').values(),...siste('drakt').values()].filter(e=>e.type==='drakt'||e.d.har===1).sort((a,b)=>a.kl-b.kl)){const d=bruDrakt(e.k,av),k=d.hvem+'|'+gkLik(d.navn),f=D.get(k);D.set(k,{...f,...d,...(Number.isInteger(e.d.pluss)?{pluss:e.d.pluss}:{}),...(e.d.sp>0?{sp:e.d.sp}:{}),kl:e.kl})}
  const drakter=[...D.values()].filter(d=>d.hvem||![...D.values()].some(x=>x.hvem&&gkLik(x.navn)===gkLik(d.navn)));for(const d of drakter)if(d.hvem){const x=en(d.hvem);x.drakter.push(d);x.sist=Math.max(x.sist,d.kl)}
  const B=[...siste('banner').values()].filter(b=>typeof b.d.hvem==='string'&&pzErDag(b.d.slutt)),utstyr=siste('utstyreier');for(const b of B)if(b.d.slag==='gear'&&utstyr.get(b.k)?.d.har===1){const x=M.get(bruNavnet(b.d.hvem));if(x)x.utstyr=b.k}
  const P=[...M.values()].map(x=>{const k=bruN[x.navn]?.[0],nyest=[x.eier,x.karakter].filter(y=>y?.niva>0).sort((a,b)=>b.kl-a.kl)[0];return{...x,id:bruId(x.navn),element:k?.[2]||'',vtype:'',art:'',rolle:'',stj:k?.[3]||0,niva:nyest?.niva||0,drakter:x.drakter.sort((a,b)=>(b.pluss||0)-(a.pluss||0)||a.navn.localeCompare(b.navn))}}).sort((a,b)=>b.niva-a.niva||b.stj-a.stj||a.navn.localeCompare(b.navn));
  const valuta=siste('valuta'),lag=[...siste('lag').values()][0],kraft=[...siste('kraft').values()][0];setTimeout(svBHent);return{n,P,K:[],drakter,B,valuta,garanti:siste('garanti'),poeng:siste('trekkpoeng'),lag:Array.isArray(lag?.d.navn)?{F:lag.d.navn.map(t=>P.find(x=>x.navn===bruNavnet(t))).filter(Boolean),kraft:kraft&&Math.abs(kraft.kl-lag.kl)<6e4?kraft.d.v:null,kl:lag.kl}:null};
}
const bruPluss=d=>Number.isInteger(d.pluss)?'+'+d.pluss:'',bruIkon=(d,n)=>gkBilde({id:d.id,navn:d.navn,element:d.element},n);
const BRUSTATS=[['hp','HP'],['atk','ATK'],['matk','Magic ATK'],['krit','CRIT Rate',1],['kritskade','CRIT DMG',1],['def','DEF',1],['mres','Magic Resist',1],['eres','Property Resist',1]];
function bruKarakter(x,n){
  const G=[],s=x.stats,kamp=[x.karakter,x.stats].filter(y=>y?.kamp>0).sort((a,b)=>b.kl-a.kl)[0]?.kamp,R=[...(x.niva?[{id:'niva',navn:'Level',v:x.niva,f:'tall',rett:x.karakter?.niva===x.niva?kabgRett(x.karakter,'niva',x.niva):null}]:[]),...(kamp?[{id:'kamp',navn:'Combat Power',v:kamp,f:'tall'}]:[]),...(s?BRUSTATS.filter(([f])=>Number.isFinite(s[f])).map(([f,navn,pst])=>({id:f,navn,v:s[f],f:pst?'pst2':'tall',rett:kabgRett(s,f,s[f]),...(s.utstyr?.[f]>0?{naar:{tekst:`+${nf(s.utstyr[f],pst?1:0)}${pst?'%':''} from gear`}}:{})})):[])];
  if(R.length)G.push({id:'naa',navn:'Stats',stor:true,kilde:svFra(x.karakter,x.stats),rader:R});
  if(x.drakter.length)G.push({id:'drakter',navn:'Costumes',rader:[],bilder:x.drakter.map(d=>({navn:d.navn,bilde:bruIkon(d),v:d.pluss??null,f:v=>'+'+v,under:d.sp?`${d.sp} SP`:''}))});
  return{id:x.id,navn:x.navn,ikon:gkBilde(x),bilde:svB[x.id+'S']?`<img class="svstor" data-id="${esc(x.id)}" data-el="${esc(x.element)}" src="${esc(svB[x.id+'S'])}" alt="">`:'',fakta:[['Element',x.element],['Rarity',x.stj?x.stj+' stars':''],['Exclusive gear',x.utstyr],['Last seen',G.length?'':svDato(x.sist)]].filter(y=>y[1]).map(([navn,verdi])=>({navn,verdi})),grupper:G};
}
function bruSider(n,D){
  const P=D.P,V=(L,f)=>[...new Set(L.map(f).filter(Boolean))].sort(),filtre=(L,A)=>A.map(([id,navn,f])=>({id,navn,verdier:tkVerdier(n,id,V(L,f))})).filter(f=>f.verdier.length>1),ut=[],naa=Date.now();
  if(P.length)ut.push({id:'characters',navn:'Characters',antall:P.length,grupper:[{id:'alle',navn:'Characters',rader:[],kort:P.map(x=>({id:x.id,navn:x.navn,ikon:gkBilde(x),under:x.niva?`Level ${x.niva}`:'',gaa:svAdr(n,'characters',x.id),f:{element:x.element,rarity:x.stj?x.stj+' stars':''},s:{niva:x.niva,sist:x.sist,navn:x.navn}})),filtre:filtre(P,[['element','Element',x=>x.element],['rarity','Rarity',x=>x.stj&&x.stj+' stars']]),sortering:[{id:'niva',navn:'Highest level'},{id:'sist',navn:'Last recorded',vis:v=>v?svDato(v):''},{id:'navn',navn:'Name'}]}],under:P.map(x=>bruKarakter(x,n))});
  const T=D.drakter;if(T.length)ut.push({id:'costumes',navn:'Costumes',antall:T.length,grupper:[{id:'alle',navn:'Costumes',rader:[],kort:[...T].sort((a,b)=>(b.pluss||0)-(a.pluss||0)||a.navn.localeCompare(b.navn)).map(d=>({id:d.id||d.navn,navn:d.navn,ikon:bruIkon(d),under:[d.hvem,bruPluss(d)].filter(Boolean).join(', '),gaa:d.hvem?svAdr(n,'characters',bruId(d.hvem)):svAdr(n,'costumes'),f:{element:d.element},s:{pluss:d.pluss||0,sist:d.kl,navn:d.navn}})),filtre:filtre(T,[['element','Element',d=>d.element]]),sortering:[{id:'pluss',navn:'Highest upgrade'},{id:'sist',navn:'Last recorded',vis:v=>v?svDato(v):''},{id:'navn',navn:'Name'}]}]});
  const G=[],lest=(t,e)=>({html:`<span class="svnaar">${esc(t)}<small>${svDato(e.kl)}</small></span>`}),rad=(b,over)=>{const g=!over&&bruPity(D,b),p=D.poeng.get(b.k),d=bruBanner(b),x=P.find(x=>x.navn===bruNavnet(b.d.hvem));
    return[{html:`<span class="bdban">${d?bruIkon(d,SVLAG):x?gkBilde(x,SVLAG):''}<span><b>${esc(b.k)}</b><span class="m">${esc([bruNavnet(b.d.hvem),b.d.slag==='gear'?'exclusive gear':'costume'].join(', '))}</span></span></span>`},svHel(svDato(bruSlutt(b))),...(over?[]:[g?lest(`${g.d.v} of ${g.d.tak}`,g):null]),p?lest(nf(p.d.v),p):null]},hode=over=>['Banner',over?'Ended':'Ends',...(over?[]:['Pity']),'Draw Points'],F=D.B.filter(b=>bruSlutt(b)>naa).sort((a,b)=>bruSlutt(a)-bruSlutt(b)||b.kl-a.kl),E=D.B.filter(b=>bruSlutt(b)<=naa).sort((a,b)=>bruSlutt(b)-bruSlutt(a));
  const C=[['Draw Ticket','Draw Tickets'],['Free Dia','Free Dia'],['Paid Dia','Paid Dia']].filter(([k])=>Number.isFinite(D.valuta.get(k)?.d.v)).map(([k,navn])=>{const e=D.valuta.get(k);return{id:k,navn,v:e.d.v,f:'tall',naar:{k:key(e.kl)}}});
  if(C.length)G.push({id:'valuta',navn:'To spend',stor:true,kilde:'From your recordings',rader:C});if(F.length)G.push({id:'naa',navn:'Banners now',rader:[],tabell:{hode:hode(),rader:F.map(b=>rad(b))}});if(E.length)G.push({id:'for',navn:'Earlier banners',rader:[],tabell:{hode:hode(1),rader:E.map(b=>rad(b,1))}});
  if(G.length)ut.push({id:'pulls',navn:'Pulls',grupper:G});
  if(D.lag?.F.length)ut.push({id:'team',navn:'Team',grupper:[{id:'lag',navn:'Battle Formation',rader:D.lag.kraft?[{id:'kraft',navn:'Combat Power',v:D.lag.kraft,f:'tall',naar:{k:key(D.lag.kl)}}]:[],bilder:D.lag.F.map(x=>({navn:x.navn,bilde:gkBilde(x),gaa:svAdr(n,'characters',x.id),v:x.niva||null,f:v=>`Level ${v}`}))}]});
  return ut;
}
// Telleren er den samme på alle bannerne med drakter: på opptaket går den videre fra det ene til det andre. Derfor gjelder det siste tallet, samme hvilket banner det sto på. For utstyret gjelder bare tallet på banneret selv.
const bruPity=(D,b)=>b.d.slag==='gear'?D.garanti.get(b.k):[...D.garanti.values()].filter(g=>/^costume draw$/i.test(g.k)||D.B.some(x=>x.k===g.k&&x.d.slag==='costume')).sort((a,b)=>b.kl-a.kl)[0];
// Den korte delen i Library: de høyeste nivåene, og bannerne som slutter først.
function bruKort(n,D){
  const H=D.P.filter(x=>x.niva).slice(0,3),F=D.B.filter(b=>bruSlutt(b)>Date.now()).sort((a,b)=>bruSlutt(a)-bruSlutt(b)||b.kl-a.kl).slice(0,3),K=[];
  if(H.length)K.push({navn:'Highest level',kort:H.map(x=>({navn:x.navn,ikon:svB[x.id]||'',verdi:`Level ${x.niva}`,til:svAdr(n,'characters',x.id)})),mer:{navn:fl(D.P.length,'character'),til:svAdr(n,'characters')}});
  if(F.length)K.push({navn:'Banners now',rader:F.map(b=>({navn:b.k,verdi:(g=>g?`${g.d.v} of ${g.d.tak}`:'')(bruPity(D,b)),sub:`Ends ${svDato(bruSlutt(b))}`,til:svAdr(n,'pulls')}))});
  return K.length?{navn:`${vis(n)} stats`,til:svAdr(n),kolonner:K}:null;
}
