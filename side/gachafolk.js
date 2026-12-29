/* Karakterene i gacha-spill som leses side for side fra opptakene. De får den samme siden Characters som Honkai: Star Rail (statvideo.js). Settes inn foran start.js av build.py. */
// Bare det spillet selv viste, vises. En side som ikke er åpnet i et opptak, mangler, og regnes aldri ut. Alt er det siste som ble lest.
let gkL=[],gkF={},gkM=new Map;const GKTYPER=['karakter','talenter','vaapen','eier','fikk'],GKSPILL=[[/^genshin impact/i,'Genshin Impact'],[/neverness\s*to\s*everness|^\W*(?:neverness|nte|htgame)\W*$/i,'Neverness to Everness']],gkSpill=n=>GKSPILL.find(x=>x[0].test(navnEkte(n)))?.[1]||'';
// Det faste om en karakter finnes bare for Genshin. Bildene derfra har gi først i navnet, og de fra Neverness to Everness, som klippes ut av opptakene, har nt. gkAlle er alle karakterene som er regnet ut, i alle spill.
const gkAlle=()=>[...gkM.values()].flatMap(D=>D.P),gkId=k=>'gi'+(gkF[k]?.[0]||''),gkBildeId=/^(gi|nt)[A-Za-z0-9]{2,40}$/;
// Kalles når de andre tallene fra opptakene leses. Svarer om noe er nytt.
function gkTaImot(L,F){
  const tall=Number.isFinite,l=Array.isArray(L)?L.filter(e=>erObj(e)&&GKTYPER.includes(e.type)&&typeof e.k==='string'&&typeof e.spill==='string'&&erObj(e.d)&&tall(e.kl)):[],f=erObj(F)?Object.fromEntries(Object.entries(F).filter(([,x])=>Array.isArray(x)&&typeof x[0]==='string'&&/^[A-Za-z0-9]{2,38}$/.test(x[0]))):{},ny=JSON.stringify([l,f])!==JSON.stringify([gkL,gkF]);
  gkL=l;gkF=f;gkM=new Map;return ny;
}
function gkData(n){
  const spill=gkSpill(n);if(!spill||skjultSpill(n))return null;if(own&&loaded&&Date.now()-svSist>6e4){svSist=Date.now();setTimeout(svLes)}if(gkM.has(n))return gkM.get(n);
  const M=new Map;for(const e of gkL)if(e.spill===spill){const x=M.get(e.k)||M.set(e.k,{navn:e.k,sist:0}).get(e.k);if(!(x[e.type]?.kl>e.kl))x[e.type]={...e.d,kl:e.kl};x.sist=Math.max(x.sist,e.kl)}
  if(!M.size)return null;const P=[...M.values()].map(x=>{const f=spill==='Genshin Impact'&&gkF[x.navn]||[];return{...x,id:f[0]?gkId(x.navn):spill==='Neverness to Everness'&&/^[A-Za-z0-9 ]{2,38}$/.test(x.navn)&&x.karakter?'nt'+x.navn.replace(/ /g,''):x.navn,element:f[1]||x.karakter?.element||x.talenter?.element||'',vtype:f[2]||'',art:x.karakter?.art||'',rolle:x.karakter?.rolle||'',stj:f[3]||0,niva:x.karakter?.niva||0}}).sort((a,b)=>b.niva-a.niva||b.stj-a.stj||a.navn.localeCompare(b.navn));
  setTimeout(svBHent);const D={n,P};gkM.set(n,D);return D;
}
const gkBilde=x=>`<span class="svb" data-el="${esc(x.element)}">${svB[x.id]?`<img src="${esc(svB[x.id])}" alt="" decoding="sync">`:`<i>${esc(x.navn.split(/\s+/).filter(Boolean).slice(0,2).map(t=>t[0]).join(''))}</i>`}</span>`;
const gkFikk=(d,month)=>fmt(from(d),{day:'numeric',month,year:'numeric'});
const gkTal=['Normal Attack','Elemental Skill','Elemental Burst'];
function gkKarakter(x){
  const k=x.karakter,t=x.talenter,v=x.vaapen,G=[],rad=(id,navn,v,tekst,f='tall')=>Number.isFinite(v)?[{id,navn,v,f,naar:{tekst}}]:[],lest=y=>'Read '+svDato(y.kl);
  if(k)G.push({id:'naa',navn:'Stats',stor:true,kilde:'From your recordings',rader:[...rad('niva','Level',k.niva,k.maks?`Of ${k.maks}, read ${svDato(k.kl)}`:lest(k)),...rad('atk','ATK',k.atk),...rad('hp','Max HP',k.hp),...rad('def','DEF',k.def),...rad('krit','CRIT Rate',k.krit,'','pst2'),...rad('kritskade','CRIT DMG',k.kritskade,'','pst2'),...rad('dmg','Universal DMG Bonus',k.dmg,'','pst2'),...rad('em','Elemental Mastery',k.em),...rad('venn','Friendship',k.vennskap)].map(r=>r.naar.tekst?r:(delete r.naar,r))});
  if(v)G.push({id:'vaapen',navn:'Weapon',rader:[],tabell:{hode:['Weapon','Level','Refinement','Read'],rader:[[v.navn,`${v.niva} of ${v.maks}`,String(v.rang),svDato(v.kl)]]}});
  if(t)G.push({id:'talenter',navn:'Talents',rader:[],tabell:{hode:['Talent','Level','Read'],rader:t.nivaer.map((n,i)=>[gkTal[i]||'Talent',String(n),svDato(t.kl)])}});
  return{id:x.id,navn:x.navn,ikon:gkBilde(x),bilde:svB[x.id+'S']?`<img class="svstor svkort" data-id="${esc(x.id)}" data-el="${esc(x.element)}" src="${esc(svB[x.id+'S'])}" alt="">`:'',fakta:[['Element',x.element],['Weapon',x.vtype],['Arc',x.art],['Role',x.rolle],['Rarity',x.stj?x.stj+' stars':''],['Joined',x.fikk?.dag&&pzErDag(x.fikk.dag)?gkFikk(x.fikk.dag,'long'):'',x.fikk?.dag&&pzErDag(x.fikk.dag)?gkFikk(x.fikk.dag,'short'):''],['Last seen',G.length?'':svDato(x.sist)]].filter(y=>y[1]).map(([navn,verdi,kort])=>({navn,verdi,kort})),grupper:G};
}
function gkSider(n){
  const D=gkData(n);if(!D)return null;const P=D.P,V=f=>[...new Set(P.map(f).filter(Boolean))].sort();
  return[{id:'characters',navn:'Characters',antall:P.length,grupper:[{id:'alle',navn:'Characters',rader:[],kort:P.map(x=>({id:x.id,navn:x.navn,ikon:gkBilde(x),under:x.niva?`Level ${x.niva}`:'',gaa:svAdr(n,'characters',x.id),f:{element:x.element,vaapen:x.vtype,arc:x.art,rolle:x.rolle,rarity:x.stj?x.stj+' stars':''},s:{niva:x.niva,sist:x.sist,navn:x.navn}})),
    filtre:[['element','Element',V(x=>x.element)],['vaapen','Weapon',V(x=>x.vtype)],['arc','Arc',V(x=>x.art)],['rolle','Role',V(x=>x.rolle)],['rarity','Rarity',V(x=>x.stj&&x.stj+' stars')]].map(([id,navn,verdier])=>({id,navn,verdier})).filter(f=>f.verdier.length>1),sortering:[{id:'niva',navn:'Highest level'},{id:'sist',navn:'Last recorded'},{id:'navn',navn:'Name'}]}],under:P.map(gkKarakter)}];
}
function gkKort(n){
  const D=gkData(n);if(!D)return null;const kol=(navn,L,f)=>L.length?[{navn,kort:L.slice(0,3).map(x=>({navn:x.navn,ikon:svB[x.id]||'',verdi:f(x),til:svAdr(n,'characters',x.id)})),mer:{navn:fl(D.P.length,'character'),til:svAdr(n,'characters')}}]:[];
  const K=[...kol('Highest level',D.P.filter(x=>x.niva),x=>`Level ${x.niva}`),...kol('Highest ATK',D.P.filter(x=>x.karakter?.atk).sort((a,b)=>b.karakter.atk-a.karakter.atk),x=>nf(x.karakter.atk))];return K.length?{navn:`${vis(n)} stats`,til:svAdr(n),kolonner:K}:null;
}
