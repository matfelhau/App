/* Websites på siden til en nettleser i PC time: hva tiden i nettleseren gikk til (Mathias valgte A 2.1.2027, natt-300: ti-nettsted). Settes inn foran start.js av build.py.
   Måleskriptet sender bare navnet når det står i den faste listen der ($nskjent). Tittelen og adressen forlater aldri skriptet, og et privat vindu sier ingenting.
   store.nsdel={dagen:{nettleseren:{nettstedet: minutter}}}, for de siste åtte dagene. Tiden ligger fortsatt på nettleseren, så den telles aldri to ganger. */
const NTIDAGER=8,NTISAMME={'Google Disk':'Google Drive','Google Dokumenter':'Google Docs','Google Regneark':'Google Sheets','Google Kalender':'Google Calendar'};
const NTIKJENT=new Set([.../\$nskjent=@\(([^)]*)\)/.exec(PS)[1].matchAll(/'([^']+)'/g)].map(x=>NTISAMME[x[1]]||x[1]));
function ntiTell(n,navn,min,t){
  const s=NTISAMME[navn]||navn;if(!s||!NTIKJENT.has(s)||!(min>0))return;const k=key(t),D=store.nsdel||={},d=(D[k]||={})[n]||={};d[s]=(d[s]||0)+min;
  for(const x of Object.keys(D))if(-until(x)>=NTIDAGER)delete D[x];
}
function renskNsdel(s){
  if(s.nsdel===undefined)return;const ut={};if(erObj(s.nsdel))for(const[k,B]of Object.entries(s.nsdel))if(/^\d{4}-\d\d-\d\d$/.test(k)&&erObj(B))for(const[n,S]of Object.entries(B))if(erObj(S))for(const[x,m]of Object.entries(S))if(NTIKJENT.has(x)&&Number.isFinite(m)&&m>0)((ut[k]||={})[n]||={})[x]=Math.min(m,1440);
  if(Object.keys(ut).length)s.nsdel=ut;else delete s.nsdel;
}
// De siste sju dagene. Er dagen slettet, teller ikke nettstedene den dagen heller.
function ntiDel(n){
  const M=new Map;for(let a=6;a>=0;a--){const k=key(dayAt(a)),S=store.nsdel?.[k]?.[n],max=mins(a,'a:'+n);if(!S||!(max>0))continue;const sum=add(Object.values(S)),f=sum>max?max/sum:1;for(const x in S)M.set(x,(M.get(x)||0)+S[x]*f)}
  return rank(M).filter(x=>x[1]>=1);
}
function ntiSeksjon(n){
  if(!erNettleser(n)||nsHar(n))return'';const R=ntiDel(n).slice(0,8),rest=Math.max(0,span(6,0,'a:'+n)-add(R.map(x=>x[1]))),topp=Math.max(1,rest,...R.map(x=>x[1]));
  const rad=(i,t,m,knapp,x='')=>`<li class="${x}"><span class="ntii">${i}</span><b class="el">${esc(t)}</b><i class="ntis"><i style="width:${(m/topp*100).toFixed(1)}%"></i></i><span class="ntit">${dur(m)}</span>${knapp}</li>`,globus=`<span class="ntig">${ic('globe')}</span>`;
  return`<section class="nti">${hdr('Websites','Last 7 days')}<ul>${R.map(([s,m])=>rad(has(MERKE,s)?ico(s):globus,s,m,nsHar(s)?'<span class="ntip m">Counts on its own</span>':has(store.apps,s)?'':`<button class="bt" data-do="ntiegen" data-id="${esc(n+'\n'+s)}" aria-label="Count ${esc(s)} on its own">Count on its own</button>`)).join('')}${rad(globus,'Everything else',rest,`<button class="bt" data-do="nsny" data-id="${esc(n)}">${ic('plus')}Add a website</button>`,'ntia')}</ul></section>`;
}
const NTIDO={ntiegen:v=>{
  const[b,n]=v.split('\n');if(venterPåFil()||nsHar(n)||has(store.apps,n)||!NTIKJENT.has(n))return;if(nsAlle().length>=NSMAKS)return void say(`You have ${NSMAKS} websites already. Stop counting one of them first.`);nsLegg(n,b);
}};
