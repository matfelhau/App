/* Treff i søket som ikke er sider, spill eller sanger: et kjøp du skriver rett inn, klippene dine og karakterene MAYA har lest. Settes inn foran sokefelt.js av build.py. */
const sktTall=T=>`<div class="skti">${T.map(([v,t])=>`<span><b>${esc(v)}</b><small class="m">${t}</small></span>`).join('')}</div>`,sktKnapper=()=>`<div class="soktk">${soktF.map(([i,t],j)=>`<button type="button" class="bt ${j?'':'ba'}" data-sokt="${j}">${ic(i)}${t}</button>`).join('')}</div>`;
/* ---------- Et kjøp: «genshin 259 kr», «259 kr genshin», «valheim 99 kr yesterday» ---------- */
// Beløpet må ha kr bak seg. Ellers er «fifa 23» et kjøp.
function skkLes(q){
  const val=String(pzP().val).replace(/[^\p{L}$€£]/gu,''),V=`(?:kr\\.?|nok|,-${val&&!/^(kr|nok)$/i.test(val)?'|'+val.replace('$','\\$'):''})`,B='(\\d{1,3}(?:[ \\u00a0.]\\d{3})+(?:,\\d{1,2})?|\\d+(?:[.,]\\d{1,2})?)';
  const f=q.replace(/^(?:add|bought|kjøpt?e?)\s+/,''),b=new RegExp(`^${B}\\s*${V}\\s+(?:(?:on|for|in|på|i|til)\\s+)?(\\S.*)$`).exec(f),a=b?null:new RegExp(`^(\\S.*?)\\s+(?:for\\s+)?${B}\\s*${V}(?:\\s+(\\S.*))?$`).exec(f);if(!a&&!b)return null;
  let navn=b?b[2]:a[1],tall=b?b[1]:a[2],dag=b?'':a[3]||'';
  // «hades 2 259 kr» er Hades II for 259 når du har det, ikke Hades for 2259.
  const d=/^(\d{1,3})[ \u00a0](\d{3}(?:,\d{1,2})?)$/.exec(tall);if(!b&&d&&skkSpill(`${navn} ${d[1]}`,true)){navn+=' '+d[1];tall=d[2]}
  // Står dagen bakerst etter spillet: «259 kr genshin yesterday».
  if(b)for(let O=navn.split(/\s+/),i=1;i<O.length;i++)if(svTid(O.slice(i).join(' '))?.slag==='dag'){dag=O.slice(i).join(' ');navn=O.slice(0,i).join(' ');break}
  const t=dag?svTid(dag):null,k=dag?t?.slag==='dag'?t.a:'':key(Date.now()),sum=pzTall(tall),n=skkSpill(navn);return k&&k<=key(Date.now())&&sum>0&&n?{n,b:sum,d:k}:null;
}
// Spillet du mener: hele navnet først, så det du har spilt mest. hel: bare hele navnet.
function skkSpill(s,hel){
  const S=nSkjult(),N=[...new Set([...Object.keys(store.apps).filter(n=>catOf(n)==='Spill'),...Object.keys(PZPK),...pzP().kj.map(x=>x.n)].map(sammeSom))].filter(n=>!S(n)),g=sokGrad(s),m=sokTreffer(s),velg=f=>N.filter(n=>f(vis(n))).map(n=>[n,g(vis(n)),has(store.apps,n)?span(364,0,'a:'+n):0]).sort((a,b)=>b[1]-a[1]||b[2]-a[2])[0];
  const x=velg(m)||!hel&&velg(n=>nesten(s,n));return x&&(!hel||x[1]>=2)?x[0]:'';
}
function skkTreff(q){
  if(!/\d/.test(q))return null;const o=skkLes(q);if(!o)return null;const{n,b,d}=o,x=medNavn(n),idag=d===key(Date.now());
  // Har du kjøpt noe til akkurat den prisen i spillet før, er det trolig det samme.
  const før=pzP().kj.filter(k=>k.n===n&&k.b===b).sort((a,b)=>a.d<b.d?1:-1)[0],t=før?.t||pzSlagI(n),p=før?.p||PZT[t][0],dag=idag?'today':fmt(from(d),{day:'numeric',month:'long',...(d.slice(0,4)===key(Date.now()).slice(0,4)?{}:{year:'numeric'})});
  const inn=()=>pzInn({d,k:'selv',n,t,p,b}),skjema=()=>{pzValgt=n;pzSkjema('ny',d,{p,b:String(b).replace('.',','),t})},M=add(pzAlt().filter(k=>k.d.slice(0,7)===d.slice(0,7)).map(k=>k.b)),mnd=d.slice(0,7)===key(Date.now()).slice(0,7)?'this month':'in '+pzMnd(d);
  const titt=()=>{soktF=[['plus','Add purchase',inn],['pencil','Change it',skjema]];VIST.set(x.id,x);return`${spillPynt(x)}<div class="sktb"><b class="el">${pzKr(b)}</b><p class="m">${esc([vis(n),før&&p,fmt(from(d),{day:'numeric',month:'long'})].filter(Boolean).join(', '))}</p>${sktTall([[pzRen(M),mnd],[pzRen(M+b),'after this']])}${sktKnapper()}</div>`};
  return['Spending',[[spillIko(x),'Add purchase',pzRen(b),inn,{to:[vis(n),før&&p,dag].filter(Boolean).join(', '),enter:'Add',titt}],[sokSy('calendar'),'Add it on another day',pzRen(b),()=>{skjema();$('pzdato')?.focus()},{to:vis(n),enter:'Choose the day',titt}]]];
}
const pzRen=b=>pzKr(b).replace(/&amp;/g,'&');
/* ---------- Klippene: navnet du har gitt dem, eller «marvel rivals clip» ---------- */
function sklTreff(m,q){
  if(!OQL){if((store.opptak||OQ)&&q.length>1)oqLes().then(()=>{if(OQL&&q0()===q){soktId='';find()}});return[]}if(q.length<2)return[];
  const o=/^(.+?)\s+(clips?|klipp|recordings?|opptak)$/.exec(q),s=o&&sokTreffer(o[1]),alle=o&&/^(rec|opp)/.test(o[2]),S=oqSkjult(),n=sosNorm(q);
  return OQL.filter(x=>S(x)&&(x.navn&&m(x.navn)||s&&(alle||x.type==='klipp')&&(s(clNavn(x.n))||x.navn&&s(x.navn)))).map((x,i)=>[x,x.navn&&sosNorm(x.navn)===n?0:1,i]).sort((a,b)=>a[1]-b[1]||a[2]-b[2]).slice(0,sokN(3)).map(([x])=>sklRad(x,x.navn||clNavn(x.n),x.navn?clNavn(x.n):x.type==='okt'?'Whole session':'Clip'));
}
const sklLen=x=>x.type==='okt'&&x.l>59?dur(x.l/60):oqLen(x.l),sklRute=x=>`<span class="sklr" data-oq="${esc(x.id)}"><i>${ic('video')}</i><em>${sklLen(x)}</em></span>`;
function sklRad(x,navn,to,fra){
  const spill=()=>{kvFra=fra?Math.max(0,fra-3):0;oqVis(x.id)};
  return[sklRute(x),navn,stor1(sbDag(x.s,true)),spill,{to,enter:'Play',titt:()=>{
    soktF=[['play','Play',spill],['star',x.type==='okt'?x.hold?'Kept':'Keep':x.hold?'Remove the star':'Star',()=>Promise.resolve(oqHold([oqFinn(x.id)||x],!x.hold)).then(()=>{sokGml='\0';soktId='';find()}),1],['folder-open','Show file',()=>OQDO.oqmappe(x.id)]];
    return`<button type="button" class="sklb" data-oq="${esc(x.id)}" data-sokt="0" tabindex="-1" aria-label="Play"><i>${ic('video')}</i><b>${ic('play')}</b></button><div class="sktb"><b class="el">${esc(navn)}</b><p class="m">${esc(`${vis(clNavn(x.n))}, ${oqTid(x).replace(/^(?:Today|Yesterday)\b/,c=>c.toLowerCase())}`)}</p>${sktTall([[sklLen(x),'long'],[oqGB(x.b),'on disk']])}${sktKnapper()}</div>`}}];
}
// Bildene ligger på PC-en, og hentes to om gangen slik som på Clips. Aldri mens et spill er foran.
const SKLBEDT=new Set;
function sklBilder(){const E=document.querySelectorAll('#hits [data-oq],#sokt [data-oq]');if(!E.length)return;for(const e of E){const id=e.dataset.oq;if(OQB.has(id))oqSettBilde(e);else if(!playing()&&!SKLBEDT.has(id)){SKLBEDT.add(id);OQK.push(id)}}oqKjor()}
/* ---------- Karakterene MAYA har lest fra opptakene ---------- */
// En karakter som bare er sett i kamper på én dag, og aldri på siden sin, kan være lånt. Den er ikke med.
function sknAlle(){return[...(svM?[svM]:[]),...gkM.values()].filter(D=>D?.P&&!skjultSpill(D.n)).flatMap(D=>D.P.map(x=>({D,x,sr:D===svM,navn:D===svM?svFolk(x.id):x.navn}))).filter(r=>r.navn&&(!r.sr||r.x.bygg||new Set(r.x.kamper.map(k=>key(k.s))).size>1))}
function sknTreff(m,q){
  if(q.length<2)return[[],[]];const g=sokGrad(q),T=sknAlle().filter(r=>m(r.navn)).map((r,i)=>[r,g(r.navn),i]).sort((a,b)=>b[1]-a[1]||a[2]-b[2]).slice(0,sokN(3));if(!T.length)return[[],[]];
  const R=T.map(([r])=>{const{D,x,sr}=r,K=(sr?x.kamper:(D.K||[]).filter(k=>k.folk?.includes(x))),niva=sr?x.bygg?.karakter?.niva:x.niva,siste=K.find(k=>OQL?.some(o=>o.id===k.id)),side=gaaTil(svAdr(D.n,'characters',x.id)),spill=siste&&(()=>{kvFra=Math.max(0,(siste.t||0)-3);oqVis(siste.id)}),spm=medNavn(D.n);
    return{r,K,siste,side,rad:[`<span class="sknb">${sr?svBilde(x.id,34):gkBilde(x,34)}</span>`,r.navn,niva?'Level '+niva:K.length?fl(K.length,'fight'):'',side,{to:vis(D.n),titt:()=>{
      soktF=[['user','Open',side],...(siste?[['play','Last clip',spill]]:[])];VIST.set(spm.id,spm);const Q=[niva&&[nf(niva),'level'],K.length&&[nf(K.length),K.length===1?'fight':'fights'],sr&&x.topp&&[svKort(x.topp.v),'best hit']].filter(Boolean);
      return`${spillPynt(spm)}<div class="sktb sknt"><span class="sknp">${sr?svBilde(x.id,54):gkBilde(x,54)}</span><b class="el">${esc(r.navn)}</b><p class="m">${esc(vis(D.n))}</p>${Q.length?sktTall(Q):''}${sktKnapper()}</div>`}}]}});
  // Klippet og kampene står under når det er én karakter du mener.
  const a=R[0],H=[];if((R.length===1||T[0][1]>=2)&&a.K.length){const k=a.siste,x=k&&oqFinn(k.id),sek=k&&(a.r.sr?k.sekunder:k.d?.sek);if(x)H.push(sklRad(x,'Fight with '+a.r.navn,[vis(a.r.D.n),sek>0?svVar(Math.round(sek)):''].filter(Boolean).join(', '),k.t||0));H.push([sokSy('video'),'All fights with '+a.r.navn,nf(a.K.length),a.side])}
  return[R.map(r=>r.rad),H];
}
/* ---------- Kampene mot en boss (Mathias valgte A 2.1.2027, ho-sokboss): den beste øverst, og Enter spiller den av ---------- */
// Bare navn som er lest i kampen, eller stedet der det alltid er den samme bossen. Et sted uten navn er ikke med.
const skbSikker=b=>b.K.some(k=>k.mot)||Object.values(SVBOSS).includes(b.navn);
function skbTreff(m,q){
  const D=svM,r=sosNorm(q);if(!D||q.length<3||skjultSpill(D.n))return[[],[]];const g=sokGrad(q),T=svBosser(D).filter(b=>skbSikker(b)&&m(b.navn)&&(m.feil||!!r&&sokNavn(b.navn).t.includes(' '+r))).sort((a,b)=>g(b.navn)-g(a.navn));if(!T.length)return[[],[]];
  // Passer det på flere, velger du bossen først.
  if(T.length>1&&g(T[0].navn)<2)return[T.slice(0,sokN(4)).map(b=>[skbLag(b.K.find(k=>k.lag.length)),b.navn,fl(b.K.length,'fight'),()=>{$('q').value=b.navn;find();$('q').focus()},{bli:true,enter:'See the fights',knapp:'See the fights'}]),[]];
  const b=T[0],side=gaaTil(sttAdr(D.n,'fights','bosses',b.id));return[b.K.slice(0,sokN(6)).map(k=>skbRad(D,b,k,side)),[[sokSy('chart-column'),'All fights','Stats',side]]];
}
const skbLag=k=>k?.lag.length?`<span class="skbl">${k.lag.map(x=>x.id?`<span role="img" aria-label="${esc(svFolk(x.id)||x.n)}">${svBilde(x.id,34)}</span>`:`<span role="img" aria-label="${esc(x.n)}"><span class="svb"><i>${esc(x.n[0])}</i></span></span>`).join('')}</span>`:sokSy('swords');
function skbRad(D,b,k,side){
  const d=new Date(k.s),sek=k.sekunder>0?svVar(k.sekunder):'',tall=b.poeng&&k.poeng!==null,se=svSe(k)&&(()=>DO.oqfra(`${k.id}|${Math.round(k.t*10)/10||0}`));
  return[skbLag(k),tall?nf(k.poeng):sek||'Not recorded',fmt(d,{weekday:'short',day:'numeric',month:'long',...(key(k.s).slice(0,4)===key(Date.now()).slice(0,4)||dagerSiden(key(k.s))<300?{}:{year:'numeric'})}),se||side,{enter:se?'Watch':'Open in Stats',titt:()=>{
    const x=medNavn(D.n);VIST.set(x.id,x);soktF=[se?['play','Watch',se]:['chart-column','Open in Stats',side]];return`${spillPynt(x)}<div class="sktb"><b class="el">${esc(b.navn)}</b><p class="m">${esc([svBoss(k).slag,tall&&sek].filter(Boolean).join(', '))}</p>${sktKnapper()}</div>`}}];
}
/* ---------- Rekkefølgen ---------- */
// Karakterer, kamper og klipp står etter spill og programmer, og foran sangene. Heter en sang akkurat det du skrev, går den foran klippene.
const sktForan=(q,M)=>{const n=sosNorm(q),sang=M.some(g=>g[0]==='Songs'&&g[1].some(h=>sosNorm(h[1])===n));return['Your word','Games','Open','Characters',...SALFORAN,...(sang?[]:['Fights','Go to','Clips'])]};
// Er det du skrev hele navnet på en artist, og ingen sang heter det, står artisten øverst.
const sosArtHel=(n,M)=>{if(!n||M.some(g=>g[0]==='Songs'&&g[1].some(h=>sosNorm(h[1])===n)))return null;artTreff(()=>false);return artSum[1].find(x=>sosNorm(x.n)===n)||null};
const sosArtSpill=x=>()=>{const n=sosNorm(x.k||x.n),S=sosAlle().S.filter(r=>sosNorm(r.a)===n||sosNorm(r.a)===sosNorm(x.n)).slice(0,50);if(!lstKan()||!S.length)return say('Songs start from the app on your PC.');lstSpill(S.map(r=>[r.t,r.a,r.al,0]))};
