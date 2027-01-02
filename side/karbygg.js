/* Hvordan en karakter er bygget: tallene, våpenet eller Light Cone, nivåene og relics, slik spillet selv viste dem i opptakene. Brukes av statvideo.js og gachafolk.js. Settes inn foran start.js av build.py. */
// Det som ikke er lest, vises ikke. eget regnes ut når siden tegnes, så et ikon som kom etter at tallene ble regnet ut, er med. Ikonene er spillets egne og hentes av typeikon.js. Ruten til et ikon er tom til det er hentet, og borte når kilden ikke har det.
const KABGPLASS=['Head','Hands','Body','Feet','Planar Sphere','Link Rope'],KABGTREKK=[['Basic ATK','basic_atk'],['Skill','skill'],['Ultimate','ultimate'],['Talent','talent']],KABGTALL=[['hp','HP'],['atk','ATK'],['def','DEF'],['spd','SPD'],['krit','CRIT Rate','pst2'],['kritskade','CRIT DMG','pst2']];
const kabgIkon=k=>{if(!k)return'';tkTrengs.add(k);setTimeout(tkHent);return tkProvd.get(k)===0&&!tkI[k]?'':tkIkon(k)},kabgBokst=t=>t.toLowerCase().replace(/[^a-z]/g,'');
// En ting med bilde og navn, og en liste med nivåer. Er det flere ikoner, vises det første kilden har. De to står side om side når begge er lest.
const kabgTing=(navn,hva,linje,ikon)=>({id:'vaapen',navn,rader:[],side:true,eget:()=>`<div class="kabgt">${[ikon].flat().reduce((u,k)=>u||kabgIkon(k),'')}<div><b>${esc(hva)}</b><span class="m">${esc(linje.filter(Boolean).join(', '))}</span></div></div>`});
const kabgTrekk=(navn,L)=>({id:'talenter',navn,rader:[],side:true,eget:()=>`<dl class="kabgn${L.length%2?' en':''}">${L.map(([t,n,ikon])=>`<div>${kabgIkon(ikon)}<dt>${esc(t)}</dt><dd>${nf(n)}</dd></div>`).join('')}</dl>`});
// Det nyeste som er lest om hver karakter i Honkai: Star Rail, med karakterens id. Relics ligger på hver sin plass.
function kabgSr(){
  const M=new Map,id=new Map(Object.entries(svF).filter(x=>Array.isArray(x[1])&&typeof x[1][0]==='string').map(([i,x])=>[gkLik(x[0]),i]));
  for(const e of gkL){if(e.spill!=='Honkai: Star Rail'||e.type==='kamp')continue;const r=e.type==='relikk',i=id.get(gkLik(String(r?e.d.hvem:e.k)));if(!i||r&&!(KABGPLASS.includes(e.d.plass)&&Array.isArray(e.d.hoved)&&Array.isArray(e.d.del)))continue;
    const x=M.get(i)||M.set(i,{sist:0,relics:{}}).get(i),o=r?x.relics:x,k=r?e.d.plass:e.type;if(!(o[k]?.kl>e.kl))o[k]={...e.d,kl:e.kl};x.sist=Math.max(x.sist,e.kl)}
  return M;
}
let kabgApen=false;const kabgDel=()=>{kabgApen=!kabgApen;if(typeof alsM==='object')alsM.t=0;draw();document.querySelector('[data-do=kabgdel]')?.focus({preventScroll:true})};
// En egenskap på en relic: [navn, tall], der % bak navnet eller som et eget felt sier at tallet er i prosent.
const kabgEgen=([navn,v,x])=>{const p=x==='%'||/ %$/.test(navn);return[String(navn).replace(/ %$/,''),nf(v,p?1:0)+(p?'%':'')]};
const kabgSett=(S,s)=>S.length?`<p class="kabgs">${S.map(([n,a])=>`<span>${kabgIkon(`${s}|sett|${kabgBokst(n)}`)}${esc(n)} <b>${a} pieces</b></span>`).join('')}</p>`:'';
function kabgRelics(R){
  const L=KABGPLASS.filter(p=>R[p]).map(p=>[p,R[p]]);if(!L.length)return[];const S=new Map;for(const[,r]of L)if(Array.isArray(r.sett))S.set(r.sett[0],(S.get(r.sett[0])||0)+1);
  const sett=[...S].filter(x=>x[1]>1).sort((a,b)=>b[1]-a[1]),del=L.some(([,r])=>r.del.length);
  return[{id:'relics',navn:'Relics',rader:[],mer:del?`<button class="lnk" data-do="kabgdel" aria-expanded="${kabgApen}">${kabgApen?'Hide':'Show'} substats</button>`:'',eget:()=>`${kabgSett(sett,'sr')}<div class="kabgr">${L.map(([p,r])=>{const[n,v]=kabgEgen(r.hoved);
    return`<div>${kabgIkon('sr|relikk|'+kabgBokst(r.navn))}<div><span class="m">${p} +${nf(r.niva)}</span><b>${v}</b><span>${esc(n)}</span></div>${kabgApen&&r.del.length?`<dl>${r.del.map(d=>{const[n,v]=kabgEgen(d);return`<div><dt>${esc(n)}</dt><dd>${v}</dd></div>`}).join('')}</dl>`:''}</div>`}).join('')}</div>`}];
}
// Artifacts i Genshin: settene, og det alle fem gir til sammen.
function kabgArt(a){
  if(!a)return[];const S=Array.isArray(a.sett)?a.sett.filter(Array.isArray):[],T=[['hp','Max HP'],['atk','ATK'],['def','DEF'],['em','Elemental Mastery']].filter(([f])=>a[f]>0);
  return S.length||T.length?[{id:'relics',navn:'Artifacts',rader:[],eget:()=>`${kabgSett(S,'gi')}${T.length?`<dl class="kabgn">${T.map(([f,n])=>`<div><dt>${n}</dt><dd>+${nf(a[f])}</dd></div>`).join('')}</dl>`:''}`}]:[];
}
// Affinitive Eidolon står for seg, aldri som E7, og bare når den er lest som tatt i bruk.
function kabgGrupper(x){
  const b=x.bygg,G=[];if(!b)return G;const k=b.karakter,v=b.vaapen,t=b.talenter,c=b.constellation?.v,T=[...(Number.isFinite(k?.niva)?[['niva','Level',k.niva,'tall']]:[]),...(Number.isInteger(c)?[['stjerner','Eidolon',c,'tall']]:[]),...(b.affinitiv?.v===1?[['affinitiv','Affinitive Eidolon','Active','tall']]:[]),...KABGTALL.filter(([f])=>Number.isFinite(k?.[f])).map(([f,n,s='tall'])=>[f,n,k[f],s])];
  if(T.length)G.push({id:'naa',navn:'Stats',stor:true,kilde:'From your recordings',rader:T.map(([id,navn,v,f])=>({id,navn,v,f}))});
  if(v?.navn)G.push(kabgTing('Light cone',v.navn,[`Level ${v.niva}`,`Superimposition ${v.rang}`],'sr|lys|'+kabgBokst(v.navn)));
  if(Array.isArray(t?.nivaer))G.push(kabgTrekk('Traces',t.nivaer.slice(0,4).map((n,i)=>[KABGTREKK[i][0],n,`sr|trekk|${x.id} ${KABGTREKK[i][1]}`])));
  return[...G,...kabgRelics(b.relics)];
}
