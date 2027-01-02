/* Challenges: det som skjer mens du spiller, og dagens kamper, lagret når det skjer. Vises senere. Settes inn foran start.js av build.py. */
// store.utlogg={dag:[[tid, type, navn, ny, før]]}: l er ny plass i ligaen, r er lengste økt (minutter), p er prisen etter og før en økt, n er et sted passert i World (km).
// store.ligpar={dag:[[spill, spill]]}: hvem som møter hvem, så en gammel kamp aldri bytter motstander.
const ULTYPE='lrpn',ULMELLOM=6e5,ULDAG=60;
// Ligaen spiller alle mot alle, én runde om dagen. Er det et oddetall, hviler ett spill.
function ulPar(L,dag){
  const G=[...new Set(L)].sort((a,b)=>a.localeCompare(b,'en'));if(G.length<2)return[];if(G.length%2)G.push('');const n=G.length-1,r=((Math.round(Date.parse(dag+'T00:00:00Z')/864e5)%n)+n)%n,S=[...G.slice(r,n),...G.slice(0,r)],P=[[G[n],S[0]]];
  for(let i=1;i<=(n-1)/2;i++)P.push([S[i],S[n-i]]);return P.filter(([a,b])=>a&&b).map(p=>[...p].sort((a,b)=>a.localeCompare(b,'en')));
}
// Høyst én per spill og type hvert tiende minutt: skjer det igjen, flyttes den forrige fram. Er den tilbake der den var, er det ingenting å fortelle.
function ulLegg(t,type,n,ny,før){
  const k=key(t),L=(store.utlogg||={})[k]||=[],i=L.findLastIndex(x=>x[1]===type&&x[2]===n&&t-x[0]<ULMELLOM);dirty=true;
  if(i>=0&&type!=='n'){const g=L.splice(i,1)[0];før=type==='r'?før:g[4]}if(type!=='n'&&ny===før)return;L.push([t,type,n,ny,før]);L.sort((a,b)=>a[0]-b[0]);if(L.length>ULDAG)L.shift();
}
let ulSist=0,ulMin=null;
const ulFerdig=nå=>gameSess().filter(x=>!pagar(x)&&nå-x.e>=GAP);
function utflogg(nå=Date.now()){
  if(demo||!loaded||nå-ulSist<6e4&&nå>=ulSist)return;ulSist=nå;const i=key(nå),l=liga();
  // Ukene i Fantasy gjøres opp her, for ingen side gjør det mens den er lagt bort. Litt etter midnatt, så minuttene fra søndag er kommet.
  if(fDag(store.fantasy?.uke)&&store.fantasy.uke<mandag(nå-GAP))fantasy();
  if(l&&!has(store.ligpar||{},i)){(store.ligpar||={})[i]=ulPar(l.lag.filter(n=>catOf(n)!==HIDE),i);dirty=true}
  const v=playing()?.n||'',r=reise(veVei().m),R=l?stilling(l,l.uke).filter(x=>x.min>=1).map(x=>x.n):[],F=ulFerdig(nå),ny=!ulMin||ulMin.for_!==store,m=ny?{for_:store,F:new Set(F.map(x=>x.n+'|'+osmSiste(x))),pris:null}:ulMin;
  if(!ny){
    if(l&&m.uke===l.uke)R.forEach((n,p)=>{const f=m.R.indexOf(n);if(f>p||f<0&&R.length>1&&p<R.length-1)ulLegg(nå,'l',n,p+1,f+1)});
    const forbi=r.tur===m.r.tur?r.P.filter(([,k])=>k>m.r.km+1e-9&&k<=r.km+1e-9):[...m.r.P.filter(([,k])=>k>m.r.km+1e-9),...r.P.filter(([,k])=>k>0&&k<=r.km+1e-9)];for(const[n,k]of forbi.slice(-6))ulLegg(nå,'n',n,Math.round(k*10)/10,0);
    for(const x of F){const id=x.n+'|'+osmSiste(x);if(m.F.has(id))continue;m.F.add(id);const N=nyttIOkta(x);if(N.rekord)ulLegg(x.e,'r',x.n,visMin(x.m),visMin(N.best));
      if(m.pris?.n===x.n){const p=m.pris.etter,f=m.pris.p;if(p!==undefined&&Math.abs(p-f)>2)ulLegg(x.e,'p',x.n,p,f)}}
  }
  // Prisen regnes bare ut når du begynner og når du slutter, aldri mens du spiller. En ny økt i samme spill innen ti minutter er den samme økta.
  const P=n=>{const K=kurser();return K.has(n)?ul1(naa(K,n)):undefined};if(m.pris&&m.pris.n!==v&&m.pris.gaar){m.pris.etter=P(m.pris.n);m.pris.gaar=false}
  if(v&&omsettes(v)){if(m.pris?.n!==v||nå-m.pris.t>=GAP){const p=P(v);m.pris=p===undefined?null:{n:v,p}}if(m.pris){m.pris.t=nå;m.pris.gaar=true}}
  m.uke=l?.uke;m.R=R;m.r={tur:r.tur,km:r.km,P:r.P};ulMin=m;
}
const ul1=x=>Math.round(x*10)/10;
function renskUtlogg(s){
  const obj=o=>o&&typeof o==='object'&&!Array.isArray(o),dag=k=>/^\d{4}-\d\d-\d\d$/.test(k),tall=Number.isFinite;
  if(s.utlogg!==undefined){s.utlogg=Object.fromEntries((obj(s.utlogg)?Object.entries(s.utlogg):[]).filter(([k,L])=>dag(k)&&Array.isArray(L)).map(([k,L])=>[k,L.filter(x=>Array.isArray(x)&&tall(x[0])&&typeof x[1]==='string'&&x[1].length===1&&ULTYPE.includes(x[1])&&typeof x[2]==='string'&&x[2]&&tall(x[3])&&tall(x[4])).slice(-ULDAG)]).filter(([,L])=>L.length));if(!Object.keys(s.utlogg).length)delete s.utlogg}
  if(s.ligpar!==undefined){s.ligpar=Object.fromEntries((obj(s.ligpar)?Object.entries(s.ligpar):[]).filter(([k,L])=>dag(k)&&Array.isArray(L)).map(([k,L])=>[k,L.filter(p=>Array.isArray(p)&&p.length===2&&p.every(n=>typeof n==='string'&&n)&&p[0]!==p[1])]));if(!Object.keys(s.ligpar).length)delete s.ligpar}
}
function ulBytt(s,g,n){for(const k in s.utlogg||{})for(const x of s.utlogg[k])if(x[1]!=='n'&&x[2]===g)x[2]=n;for(const k in s.ligpar||{})s.ligpar[k]=s.ligpar[k].map(p=>p.map(x=>x===g?n:x)).filter(p=>p[0]!==p[1])}
function ulSlett(s,S){for(const k in s.utlogg||{}){s.utlogg[k]=s.utlogg[k].filter(x=>x[1]==='n'||!S.has(x[2]));if(!s.utlogg[k].length)delete s.utlogg[k]}for(const k in s.ligpar||{})s.ligpar[k]=s.ligpar[k].filter(p=>!p.some(n=>S.has(n)))}
