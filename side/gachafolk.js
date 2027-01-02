/* Karakterene i gacha-spill som leses side for side fra opptakene. De får den samme siden Characters som Honkai: Star Rail (statvideo.js). Settes inn foran start.js av build.py. */
// Bare det spillet selv viste, vises. En side som ikke er åpnet i et opptak, mangler, og regnes aldri ut. Alt er det siste som ble lest.
let gkL=[],gkF={},gkM=new Map;const GKTYPER=['kamp','karakter','talenter','constellation','affinitiv','vaapen','relikk','artifakter','eier','fikk'],GKSPILL=[[/^genshin impact/i,'Genshin Impact'],[/neverness\s*to\s*everness|^\W*(?:neverness|nte|htgame)\W*$/i,'Neverness to Everness'],[/^brown\s*dust\s*(?:2|ii)\b/i,'Brown Dust 2']],gkSpill=n=>GKSPILL.find(x=>x[0].test(navnEkte(n)))?.[1]||'';
// Det faste om en karakter finnes bare for Genshin. Bildene derfra har gi først i navnet, de fra Neverness to Everness, som klippes ut av opptakene, har nt, og de fra Brown Dust 2 (browndust.js) har bd. gkAlle er alle karakterene som er regnet ut, i alle spill.
const gkAlle=()=>[...gkM.values()].flatMap(D=>D.P),gkId=k=>'gi'+(gkF[k]?.[0]||''),gkBildeId=/^(gi|nt|bd)[A-Za-z0-9]{2,40}$/;
// Kalles når de andre tallene fra opptakene leses. Svarer om noe er nytt.
function gkTaImot(L,F,N){
  geTa(L);const tall=Number.isFinite,l=Array.isArray(L)?L.filter(e=>erObj(e)&&(GKTYPER.includes(e.type)||e.spill===BRUSPILL&&BRUTYPER.includes(e.type))&&typeof e.k==='string'&&typeof e.spill==='string'&&erObj(e.d)&&tall(e.kl)):[],f=erObj(F)?Object.fromEntries(Object.entries(F).filter(([,x])=>Array.isArray(x)&&typeof x[0]==='string'&&/^[A-Za-z0-9]{2,38}$/.test(x[0]))):{},ny=JSON.stringify([l,f])!==JSON.stringify([gkL,gkF]),bd=bruTaImot(N);
  gkL=l;gkF=f;gkM=new Map;return ny||bd;
}
const gkLik=k=>likt(k.normalize('NFD').replace(/\p{M}/gu,'')),gkC=x=>Number.isInteger(x.constellation?.v)?'C'+x.constellation.v:'';
function gkData(n){
  const spill=gkSpill(n);if(!spill||skjultSpill(n))return null;if(own&&loaded&&Date.now()-svSist>6e4){svSist=Date.now();setTimeout(svLes)}if(gkM.has(n))return gkM.get(n);
  if(spill===BRUSPILL){const D=bruData(n);if(D)gkM.set(n,D);return D}
  // «HuTao» og «Hu Tao» er den samme, og «Testiña» er «Testina». Navnet i listen til spillet gjelder, ellers det som ble lest med flest mellomrom.
  const L=gkL.filter(e=>e.spill===spill),R=new Map,kjent=k=>spill==='Genshin Impact'&&gkF[k]?1:0,rang=k=>kjent(k)*100+(/\p{M}/u.test(k.normalize('NFD'))?0:50)+k.split(' ').length;for(const{k,type}of L)if(type!=='kamp'){const l=gkLik(k),f=R.get(l);if(!f||rang(k)>rang(f))R.set(l,k)}
  const M=new Map,E=L.map(e=>{const k=e.type==='kamp'?e.k:R.get(gkLik(e.k));return k===e.k?e:{...e,k,k0:e.k}});for(const e of E)if(e.type!=='kamp'){const x=M.get(e.k)||M.set(e.k,{navn:e.k,sist:0}).get(e.k);if(!(x[e.type]?.kl>e.kl))x[e.type]={...e.d,kl:e.kl,fra:kabgFra(e)};x.sist=Math.max(x.sist,e.kl)}
  if(!E.length)return null;const P=[...M.values()].map(x=>{const f=spill==='Genshin Impact'&&gkF[x.navn]||[];return{...x,id:f[0]?gkId(x.navn):spill==='Neverness to Everness'&&/^[A-Za-z0-9 ]{2,38}$/.test(x.navn)&&x.karakter?'nt'+x.navn.replace(/ /g,''):x.navn,element:f[1]||x.karakter?.element||x.talenter?.element||x.constellation?.element||x.vaapen?.element||'',vtype:f[2]||'',art:x.karakter?.art||'',rolle:x.karakter?.rolle||'',stj:f[3]||0,niva:x.karakter?.niva||0}}).sort((a,b)=>b.niva-a.niva||b.stj-a.stj||a.navn.localeCompare(b.navn));
  // Kampen sier nivået og den høyeste helsen til hver som var på banen. Er det akkurat én karakter som har hatt begge deler på siden sin, er det den. Ellers står det ikke noe navn.
  // Hele laget kjennes på de små bildene i kampen. Var noen på banen som ikke er med der, er laget lest feil, og da gjelder bare de som var på banen.
  const lagAv=(L,folk)=>{const A=(Array.isArray(L)?L:[]).map(k=>k&&P.find(x=>x.navn===(R.get(gkLik(k))||k))).filter(Boolean),ute=folk.filter(x=>!A.includes(x));return A.length+ute.length>4?folk:[...A,...ute]};
  const hvem=([niva,hp])=>{const N=new Set(E.filter(e=>e.type==='karakter'&&e.d.niva===niva&&e.d.hp===hp).map(e=>e.k));return N.size===1?P.find(x=>x.navn===[...N][0]):null},K=E.filter(e=>e.type==='kamp'&&Array.isArray(e.d.hvem)).map(e=>{const H=e.d.hvem.filter(Array.isArray).map(hvem),folk=[...new Set(H.filter(Boolean))];return{...e,s:e.kl-(e.d.sek||0)*1e3,folk,ukjent:H.some(x=>!x),lag:lagAv(e.d.lag,folk)}}).sort((a,b)=>b.kl-a.kl);
  setTimeout(svBHent);const D={n,P,K};gkM.set(n,D);return D;
}
const GKKOL={Date:k=>k.s,Length:k=>k.d.sek};
const gkKamper=(K,dato)=>({hode:[dato?'Date':'Time','Fight','Length','Team','Enemies',''],rader:K.map(k=>[dato?svNaar(k.s):svKl(k.s),k.k,Number.isFinite(k.d.sek)?svHel(svVar(k.d.sek)):null,{html:`<span class="svlag">${k.lag.length?k.lag.map(x=>{const ute=!k.ukjent&&!k.folk.includes(x);return`<span role="img" aria-label="${esc(x.navn)}${ute?', did not fight':''}"${ute?' style="opacity:.45"':''}>${gkBilde(x,SVLITEN)}</span>`}).join(''):'<span class="m">Not recorded</span>'}</span>`},k.d.fiender?String(k.d.fiender):null,svSe(k)])});
const gkBilde=(x,n)=>`<span class="svb" data-svk="${esc(x.id)}" data-el="${esc(x.element)}">${svB[x.id]?svImg(x.id,n):`<i>${esc(x.navn.split(/\s+/).filter(Boolean).slice(0,2).map(t=>t[0]).join(''))}</i>`}</span>`;
const gkFikk=(d,month)=>fmt(from(d),{day:'numeric',month,year:'numeric'});
const gkTal=['Normal Attack','Elemental Skill','Elemental Burst'];
function gkKarakter(x,n){
  const spill=gkSpill(n),c=x.constellation,k=x.karakter||(c?{}:null),t=x.talenter,v=x.vaapen,G=[],rad=(id,navn,v,tekst,f='tall')=>Number.isFinite(v)?[{id,navn,v,f,naar:{tekst},rett:id==='stjerner'?kabgRett(c,'v',v):kabgRett(x.karakter,id==='venn'?'vennskap':id,v)}]:[];
  if(k)G.push({id:'naa',navn:'Stats',stor:true,kilde:svFra(k),rader:[...rad('niva','Level',k.niva),...rad('stjerner','Constellation',c?.v),...rad('atk','ATK',k.atk),...rad('hp','Max HP',k.hp),...rad('def','DEF',k.def),...rad('krit','CRIT Rate',k.krit,'','pst2'),...rad('kritskade','CRIT DMG',k.kritskade,'','pst2'),...rad('dmg','Universal DMG Bonus',k.dmg,'','pst2'),...rad('em','Elemental Mastery',k.em),...rad('venn','Friendship',k.vennskap)].map(r=>r.naar.tekst?r:(delete r.naar,r))});
  if(v)G.push(kabgTing('Weapon',v.navn,[kabgNiva(v,'Weapon level'),`Refinement ${v.rang}`],spill==='Genshin Impact'?['gi|vaapenet|'+kabgBokst(v.navn),x.vtype&&'gi|vaapen|'+x.vtype]:''));
  if(t)G.push(kabgTrekk('Talents',t.nivaer.map((n,i)=>[gkTal[i]||'Talent',n,spill==='Genshin Impact'&&/^gi/.test(x.id)?[x.vtype&&'gi|vaapen|'+x.vtype,`gi|trekk|${x.id.slice(2)} skill`,`gi|trekk|${x.id.slice(2)} burst`][i]:'',kabgRett(t,'nivaer',t.nivaer,i)])));G.push(...kabgArt(x.artifakter));
  const K=(gkM.get(n)?.K||[]).filter(k=>k.folk.includes(x));if(K.length)G.push({id:'hver',navn:'Fights',rader:[],tabell:svKampliste(K,L=>gkKamper(L,true),GKKOL)});
  return{id:x.id,navn:x.navn,ikon:gkBilde(x),bilde:svB[x.id+'S']?`<img class="svstor svkort" data-id="${esc(x.id)}" data-el="${esc(x.element)}" src="${esc(svB[x.id+'S'])}" alt="">`:'',fakta:[['Element',x.element],['Weapon',x.vtype],['Arc',x.art],['Role',x.rolle],['Rarity',x.stj?x.stj+' stars':''],['Joined',x.fikk?.dag&&pzErDag(x.fikk.dag)?gkFikk(x.fikk.dag,'long'):'',x.fikk?.dag&&pzErDag(x.fikk.dag)?gkFikk(x.fikk.dag,'short'):''],['Last seen',G.length?'':svDato(x.sist)]].filter(y=>y[1]).map(([navn,verdi,kort])=>({navn,verdi,kort})),grupper:G};
}
function gkSider(n){
  const D=gkData(n);if(!D)return null;if(D.drakter)return bruSider(n,D);const P=D.P,V=f=>[...new Set(P.map(f).filter(Boolean))].sort();
  const ut=[{id:'characters',navn:'Characters',antall:P.length,grupper:[{id:'alle',navn:'Characters',rader:[],kort:P.map(x=>({id:x.id,navn:x.navn,ikon:gkBilde(x),under:[x.niva?`Level ${x.niva}`:'',gkC(x)].filter(Boolean).join(', '),gaa:svAdr(n,'characters',x.id),f:{element:x.element,vaapen:x.vtype,arc:x.art,rolle:x.rolle,rarity:x.stj?x.stj+' stars':''},s:{niva:x.niva,sist:x.sist,navn:x.navn}})),
    filtre:[['element','Element',V(x=>x.element)],['vaapen','Weapon',V(x=>x.vtype)],['arc','Arc',V(x=>x.art)],['rolle','Role',V(x=>x.rolle)],['rarity','Rarity',V(x=>x.stj&&x.stj+' stars')]].map(([id,navn,verdier])=>({id,navn,verdier:tkVerdier(n,id,verdier)})).filter(f=>f.verdier.length>1),sortering:[{id:'niva',navn:'Highest level'},{id:'sist',navn:'Last recorded',vis:v=>v?svDato(v):''},{id:'navn',navn:'Name'}]}],under:P.map(x=>gkKarakter(x,n))}];
  if(!P.length)ut.pop();if(D.K.length)ut.push({id:'fights',navn:'Fights',antall:D.K.length,grupper:[{id:'kamper',navn:'All fights',rader:[],tabell:svKampliste(D.K,L=>gkKamper(L,true),GKKOL)}]});return ut;
}
function gkKort(n){
  const D=gkData(n);if(!D)return null;if(D.drakter)return bruKort(n,D);const kol=(navn,L,f)=>L.length?[{navn,kort:L.slice(0,3).map(x=>({navn:x.navn,ikon:svB[x.id]||'',verdi:f(x),til:svAdr(n,'characters',x.id)})),mer:{navn:fl(D.P.length,'character'),til:svAdr(n,'characters')}}]:[];
  const K=[...kol('Highest level',D.P.filter(x=>x.niva),x=>`Level ${x.niva}`),...kol('Highest ATK',D.P.filter(x=>x.karakter?.atk).sort((a,b)=>b.karakter.atk-a.karakter.atk),x=>nf(x.karakter.atk))];return K.length?{navn:`${vis(n)} stats`,til:svAdr(n),kolonner:K}:null;
}
