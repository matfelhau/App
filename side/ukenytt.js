/* Your week: øktene med bilder, prosjektene du bygde, det sjeldneste i uka, og et ferdig forslag til neste uke. Settes inn foran start.js av build.py. */
// ukAlle er uka der alle øktene vises. upF={u, P: {dag: [[spill, minutter]]}} er forslaget. Det lagres ikke før Use this plan. upTom er uka du ville begynne tom.
let ukAlle='',upF=null,upTom='';
const ukRad=(x,nr,naar)=>{const g=medNavn(x.n);VIST.set(g.id,g);return`<li><button data-do="eogaa" data-id="${mid(x)}"><em>${nr}</em>${upBilde(g)}<b class="el" title="${esc(vis(x.n))}">${esc(vis(x.n))}</b><span class="m">${naar}</span><b>${dur(x.m)}</b></button></li>`};
function ukOkter(u,S){
  const L=S.filter(x=>x.m>=1).sort((a,b)=>b.m-a.m||b.s-a.s);if(!L.length)return'';const alle=ukAlle===u,V=alle?L:L.slice(0,6);
  return`<section>${hdr('Sessions this week',fl(L.length,'session'),L.length>6?`<button class="bt" data-do="ukalle" data-id="${u}" aria-expanded="${alle}">${alle?'Show fewer':'Show all'}</button>`:'')}<ol class="uwo">${V.map((x,i)=>ukRad(x,i+1,`${fmt(x.s,{weekday:'long'})} ${klok(x.s)}`)).join('')}</ol></section>`;
}
// Mandag til søndag. AI-siden viser de siste sju dagene, så datoene står her.
function ukBygd(u,k0,k1){
  const O=aiOkter(Math.min(k0,Math.max(0,age())),k1),P=aiProsjekter(Math.min(k0,Math.max(0,age())),k1,O).filter(p=>p.m>=1);if(!P.length)return'';
  return`<section>${hdr('Built this week',ukeSpenn(u))}<div class="uwb">${P.slice(0,6).map(p=>`<button data-do="ukpros" data-id="${esc(p.w)}" style="--f:${APRPAL[aprNr(p.w)]}">${ic(p.w?'folder':'terminal')}<strong>${dur(p.m)}</strong><b class="el">${aiNavn(p.w)}</b><span>${fl(p.O.length,'session')}</span></button>`).join('')}</div></section>`;
}
/* ---------- Det sjeldneste i uka ---------- */
// Det som ikke har skjedd på minst fire uker, og det som slo flest andre ganger først. Dagene deles ved midnatt, som resten av siden. Har det aldri skjedd før, må det være mye å måle mot.
function ukSjelden(u,S){
  const nå=Math.max(0,age());if(nå<29)return null;const D=Array.from({length:nå+1},(_,k)=>mins(k,'c:Spill')),k0=dagerSiden(u),K=[],legg=(t,i,siden,slo,gjor)=>{if(siden>=28)K.push({t,i,slo,gjor})};
  const naar=k=>{const d=dayAt(k);return fmt(d,{day:'numeric',month:'long',...(d.getFullYear()===new Date().getFullYear()?{}:{year:'numeric'})})},sist=(k,f)=>{for(let i=k+1;i<=nå;i++)if(f(i))return i;return-1},ord=(b,k,j)=>j<0?`${b} so far`:`${b} since ${naar(j)}`;
  for(let k=Math.min(k0,nå);k>=Math.max(0,k0-6);k--){
    const m=D[k];if(m<60)continue;const før=D.slice(k+1).filter(x=>x>=1).length,ud=fmt(dayAt(k),{weekday:'long'}),likeD=D.filter((x,i)=>i>k&&(i-k)%7===0&&x>=1).length,dag=['ukokt',dagNk(k)];
    if(før>=10){const j=sist(k,i=>D[i]>=m-.5);legg(ord('Your biggest day',k,j),`${dur(m)} on ${ud}`,j<0?nå-k:j-k,D.slice(k+1,j<0?nå+1:j).filter(x=>x>=1).length,dag)}
    if(likeD>=4){const j=sist(k,i=>(i-k)%7===0&&D[i]>=m-.5);legg(ord(`Your longest ${ud}`,k,j),dur(m),j<0?nå-k:j-k,D.slice(k+1,j<0?nå+1:j).filter((x,i)=>(i+1)%7===0&&x>=1).length,dag)}
  }
  const A=gameSess(),T=+from(u);for(const x of [...S].sort((a,b)=>b.m-a.m).slice(0,12)){
    if(x.m<45)continue;const F=A.filter(y=>y.n===x.n&&y.s<x.s);if(F.length<5)continue;const y=F.findLast(y=>visMin(y.m)>=visMin(x.m));
    // Rekorden i et spill står allerede som New record.
    if(y&&y.s<T)legg(`Your longest ${esc(vis(x.n))} session since ${naar(dagerSiden(key(y.s)))}`,`${dur(x.m)} on ${fmt(x.s,{weekday:'long'})}`,dagerSiden(key(y.s))-dagerSiden(key(x.s)),F.length-1-F.indexOf(y),['eogaa',JSON.stringify([x.s,x.n])]);
  }
  return K.sort((a,b)=>b.slo-a.slo)[0]||null;
}
const ukSjLinje=r=>r?`<button class="uwr" data-do="${r.gjor[0]}" data-id="${esc(r.gjor[1])}">${ic('sparkles')}<b>${r.t}</b><span class="m">${r.i}</span></button>`:'';
/* ---------- Forslaget til neste uke ---------- */
// Spillene du hadde den ukedagen i minst tre av fire av de siste ukene, opp til åtte, med det som var vanlig lengde de dagene.
function upLag(u){
  const S=skjulteNavn(),nå=key(Date.now()),P={};
  for(const k of upDager(u)){P[k]=[];if(store.pausedag?.includes(k)||rpPaa(k))continue;const D=[];for(let i=1;i<=10&&D.length<8;i++){const q=pluss(k,-7*i),n=dagerSiden(q);if(q<nå&&n<=age()&&store.days[q]&&!pausedag(n))D.push(n)}if(D.length<4)continue;
    const M=new Map;for(const n of D)for(const[g,m]of group(n,n,'c:Spill','a'))if(m>=15&&!S.has(likt(g))){M.has(g)||M.set(g,[]);M.get(g).push(m)}
    P[k]=[...M].filter(([,L])=>L.length>=Math.ceil(D.length*.75)).map(([g,L])=>[g,vaMidt(L)]).sort((a,b)=>b[1]-a[1]).slice(0,3).map(([g,m])=>[g,Math.max(30,Math.min(UPMAKS,Math.round(m/30)*30))])}
  return avHar(u)?upRundt(u,P):P;
}
// Kommer det en ny vakt eller avtale i uka, regnes forslaget på nytt, men ikke når du har endret det selv.
function upForslag(u){if(upTom===u||u<=key(Date.now())||age()<28||upHar(u))return null;const av=avSpor(u);if(upF?.u!==u||upF.av!==av&&JSON.stringify(upF.P)===upF.o){const P=upLag(u);upF={u,P,av,o:JSON.stringify(P)}}return Object.values(upF.P).some(L=>L.length)?upF.P:null}
const upFsum=P=>add(Object.values(P).flat().map(x=>x[1])),upFdag=k=>upF&&upDager(upF.u).includes(k)&&upForslag(upF.u)?upF.P[k]:null;
const upFtopp=(u,forrige)=>`<div class="zbn upt upft"><i>${ic('calendar')}</i><div><b>${avHar(u)?`A week around your ${upDager(u).some(k=>avPaa(k).some(x=>x.s==='jobb'))?'work':'plans'}`:'A week the way you usually play'}</b><p class="m">Nothing is saved yet</p></div><div class="ctl">${forrige?`<button class="bt" data-do="upsom" data-id="${u}">Same as this week</button>`:''}<button class="bt" data-do="upftom">Start empty</button><button class="bt bk" data-do="upfbruk">Use this plan</button></div></div>`;
const upFkort=(k,n,m)=>{const x=medNavn(n);VIST.set(x.id,x);return`<div class="upk upf"><button data-do="upfmeny" data-id="${esc(k+'|'+n)}" data-spill="${esc(x.id)}" aria-haspopup="menu">${upBilde(x)}<b class="el">${esc(visX(x))}</b><span class="m">${m?dur(m):'No limit'}</span></button></div>`};
// Legger du et spill på en dag mens forslaget er oppe, kommer det i forslaget.
function upFputt(k,n){const L=upFdag(k);if(!L)return false;const x=medNavn(n),g=x.m||x.n;if(L.some(q=>navnene(x).includes(likt(q[0]))))say(`${visX(x)} is there already.`);else if(L.length>=DAGMAKS)say(`That day has ${DAGMAKS} games already.`);else{L.push([g,upVanlig(x)]);draw()}return true}
function upFmeny(id){
  const i=id.indexOf('|'),k=id.slice(0,i),n=id.slice(i+1),L=upFdag(k),r=L?.find(q=>q[0]===n);if(!r)return;const e=[...document.querySelectorAll('[data-do=upfmeny]')].find(b=>b.dataset.id===id)?.getBoundingClientRect(),[a,b]=e?[e.left,e.bottom+4]:[200,200],bytt=planSpill().filter(x=>!L.some(q=>navnene(x).includes(likt(q[0]))));
  meny([...(bytt.length?[['arrow-right','Swap for another game',()=>meny(bytt.map(x=>[spillIko(x),x.n,()=>{r[0]=x.m||x.n;r[1]=upVanlig(x);draw()}]),a,b)]]:[]),['clock','Change how long',()=>meny(['How long?',...UPTID.map(t=>['',dur(t),()=>{r[1]=t;draw()},{valgt:t===r[1]}]),['','No limit',()=>{r[1]=0;draw()},{valgt:!r[1]}]],a,b)],null,['x','Take it out',()=>{L.splice(L.indexOf(r),1);draw()}]],a,b);
}
function upFbruk(){
  const P=upF&&upForslag(upF.u);if(!P)return;upGjor(()=>{const g=store.spilldag,t=store.spilltid;for(const k in P)for(const[n,m]of P[k])if(planPutt(k,n))planSettTid(k,n,m);return()=>{store.spilldag=g;store.spilltid=t}},'The plan for next week is saved.');
}
const UKNDO={ukalle:u=>{ukAlle=ukAlle===u?'':u;draw()},ufkalle:u=>{ufkAlle=ufkAlle===u?'':u;draw()},ukpros:w=>{AISDO.aifane('aipro');aiValgt=aiVId(w);if(page==='ai')draw()},upfmeny:upFmeny,upfbruk:upFbruk,upftom:()=>{upTom=upF?.u||'';upF=null;draw()}};
