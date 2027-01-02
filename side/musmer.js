/* Music: Play again på Overview, Play på et album, plassen måned for måned, riktig sjanger, døgnet per sjanger, hver gang du hørte en sang, og boksen på bildet nederst. Valgt av Mathias 2.1.2027. Settes inn foran start.js av build.py. */
/* ---------- Play på et album ---------- */
// Sanglisten når den er kjent, ellers sangene du har hørt, de mest spilte først. Det andre er sangene på listen du ikke har hørt til nå.
function albSpor(a,al){
  const ar=sjNokkel(a),lik=likN(al),A=msAlle().filter(x=>x.ar===ar),x=albInfo(a,al);if(!x?.T)return[[...muSanger(A.filter(x=>x.al&&likN(x.al)===lik)).values()].filter(s=>s.t).sort((a,b)=>b.c-a.c||b.m-a.m).map(s=>[s.t,s.a,s.al||al,s.d||0]),[]];
  const E=muSanger(A),L=x.T.map(([t,d])=>{const s=E.get(likN(t));return[[s?.t||t,a,al,d||s?.d||0],!s?.c]});return[L.map(q=>q[0]),L.filter(q=>q[1]).map(q=>q[0])];
}
const albNaa=(a,al)=>!!MUS?.k[1]&&sjNokkel(lyRen(MUS.a))===sjNokkel(a)&&!!MUS.al&&likN(lyRen(MUS.al))===likN(al);
function albKnapper(a,al,hoert,mangler){
  if(!lstKan())return'';const id=esc(a+'\n'+al),naa=albNaa(a,al),gaar=naa&&MUS.s==='spiller',v=['finner','aapnet'].includes(LSTS.s)&&albPaaVei===a+'\n'+al,t=gaar?'Pause':'Play';
  return`<div class="albk"><button class="bt bk mutpl" ${naa?'data-do="muspause"':`data-do="albspill" data-id="${id}"`} aria-label="${t} ${esc(al)}">${v?aySpinn:ic(gaar?'pause':'play')}${t}</button>${hoert&&mangler?`<button class="bt" data-do="albresten" data-id="${id}">${ic('sparkles')}Play the ${mangler===1?'one':mangler} you haven’t heard</button>`:''}</div>`;
}
let albPaaVei='';const albStart=(id,nr)=>{const[a,al]=id.split('\n'),L=albSpor(a,al)[nr];if(L.length){albPaaVei=id;lstSpill(L)}};
/* ---------- Play again ---------- */
// Lister, album og artister du hørte sist, høyst to av hver når det finnes nok. Et album må ha tre sanger du har hørt nå nylig, ellers er det bare en singel.
const IGANTALL=6;function igValg(){
  const P=msAlle(),A=new Map,B=new Map;for(let i=P.length-1;i>=0&&i>P.length-4000;i--){const x=P[i];if(!x.a||!x.t||x.m<MSFULL)continue;if(!A.has(x.ar))A.set(x.ar,{h:'art',t:x.s*1e3,a:x.a,ar:x.ar});if(x.al){const k=x.ar+'\n'+likN(x.al),r=B.get(k)||{h:'alb',t:x.s*1e3,a:x.a,ar:x.ar,al:x.al,S:new Set};r.S.add(x.i);B.set(k,r)}}
  const L=(store.lister||[]).filter(l=>l.hoert&&l.s.length).map(l=>({h:'lst',t:l.hoert,l})).sort((a,b)=>b.t-a.t),al=[...B.values()].filter(r=>r.S.size>2),V=[...L.slice(0,2),...al.slice(0,2)],tatt=new Set(V.map(x=>x.ar).filter(Boolean)),ar=[...A.values()].filter(x=>!tatt.has(x.ar));
  V.push(...ar.slice(0,2));for(const x of[...L.slice(2),...al.slice(2),...ar.slice(2)]){if(V.length>=IGANTALL)break;V.push(x)}return V.sort((a,b)=>b.t-a.t).slice(0,IGANTALL);
}
function igRad(){
  if(!lstKan()||MUS?.s==='spiller')return'';const V=igValg();if(V.length<3)return'';
  const kort=(b,n,u,href,kn,l='')=>`<div${l}>${b}<div><a class="el" href="${href}"><b>${esc(n)}</b></a><span class="m">${u}</span></div>${kn}</div>`,ik=ic('play');
  return`<section class="igs">${hdr('Play again','')}<div class="igg">${V.map(x=>x.h==='lst'?kort(lstBilde(x.l),x.l.n,'Playlist',lstAdr(x.l),`<button class="abp" data-do="lstspill" aria-label="Play ${esc(x.l.n)}" title="Play">${ik}</button>`,` data-l="${x.l.id}"`):x.h==='alb'?kort(omsl(x.a,x.al),x.al,'Album',albAdr(x.a,x.al),`<button class="abp" data-do="albspill" data-id="${esc(x.a+'\n'+x.al)}" aria-label="Play ${esc(x.al)}" title="Play">${ik}</button>`):kort(artBolge(x.ar),x.a,'Artist',artAdr(x.a),`<button class="abp" data-do="abspill" data-id="${esc(x.ar)}" aria-label="Play ${esc(x.a)}" title="Play">${ik}</button>`)).join('')}</div></section>`;
}
/* ---------- Plassen måned for måned ---------- */
let arGraf='t';const arGrafValg=()=>`<div class="ss" role="group" aria-label="Show">${[['t','Hours'],['p','Place']].map(([k,t])=>`<button data-do="argraf" data-id="${k}" aria-pressed="${arGraf===k}">${t}</button>`).join('')}</div>`;
// Plassen blant alle artistene den måneden. En måned uten artisten er et hull i linjen.
function arPlasser(ar,L){const M=msMnd(msAlle());return L.map(l=>{const A=M.get(l.k)?.A,m=A?.get(ar);if(!m)return null;let n=1;for(const v of A.values())if(v>m)n++;return n})}
function arPlassGraf(ar,L,f){
  const D=arPlasser(ar,L),I=D.map((d,i)=>d?i:-1).filter(i=>i>=0);if(!I.length)return empty('No whole month yet.');
  const a=Math.min(...I.map(i=>D[i])),b=Math.max(...I.map(i=>D[i])),x=i=>(i+.5)/L.length*100,y=d=>a===b?50:(d-a)/(b-a)*84+8,deler=[];for(const i of I)deler.length&&deler.at(-1).at(-1)===i-1?deler.at(-1).push(i):deler.push([i]);
  const smaa=L.length>24,hopp=Math.ceil(L.length/12);
  return`<div class="arp${smaa?' smaa':''}" style="--f:${f}"><div><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${deler.filter(d=>d.length>1).map(d=>`<path d="${curve(d.map(i=>[x(i),y(D[i])]))}"/>`).join('')}</svg>${I.map(i=>`<b style="left:${x(i)}%;top:${y(D[i])}%" class="${i===I.at(-1)?'sist':''}" tabindex="0" role="img" aria-label="${esc(L[i].full)}, number ${D[i]}" data-tip="${esc(`${L[i].full}\nPlace\t#${D[i]}`)}">${smaa&&i!==I.at(-1)?'':D[i]}</b>`).join('')}</div><footer aria-hidden="true">${L.map((l,i)=>`<span>${i%hopp?'':l.l}</span>`).join('')}</footer></div>`;
}
/* ---------- Riktig sjanger ---------- */
// store.sjegen={nøkkelen til artisten: sjangeren du valgte}. Den vinner over svaret fra MusicBrainz, som blir liggende.
function renskSjegen(s){if(s.sjegen===undefined)return;const T=s.sjegen;if(!loggObj(T)){delete s.sjegen;return}for(const k in T)if(!k||typeof T[k]!=='string'||!T[k].trim()||T[k].length>40)delete T[k];if(!Object.keys(T).length)delete s.sjegen}
const sjEgen=ar=>store.sjegen&&has(store.sjegen,ar)?store.sjegen[ar]:'';
function sjSett(ar,g){
  if(venterPåFil())return;const før=sjEgen(ar),n=artNavnet(ar),sett=v=>{const T={...store.sjegen};if(v)T[ar]=v;else delete T[ar];if(Object.keys(T).length)store.sjegen=T;else delete store.sjegen};if(g===før)return;sett(g);
  undone=()=>sett(før);save();draw();const nå=sjFor(ar)[0];say(nå?`${n} is ${sjNavn(nå)} now.`:`${n} has no genre now.`,true);
}
const sjRettKn=ar=>`<button class="bt ikon sjrett" data-do="sjrett" data-id="${esc(ar)}" aria-label="Change the genre" title="Change the genre" aria-haspopup="menu">${ic('pencil')}</button>`;
/* ---------- Døgnet for hver sjanger ---------- */
// Sekundene i hver time for hver artist, så en ny sjanger bare legger sammen på nytt.
const msArtTimer=P=>msRegn('arttimer',P,()=>new Map,(M,P)=>{
  const D=new Map,egen=new Set;for(const x of P){if(!x.ar)continue;let L=D.get(x.ar);if(!L)D.set(x.ar,L=[]);L.push(x)}
  for(const[k,L]of D){let H=M.get(k);if(!egen.has(k)){M.set(k,H=H?[...H]:Array(24).fill(0));egen.add(k)}for(const x of L)for(let t=x.s,e=x.s+x.m;t<e;){const d=new Date(t*1e3),n=Math.min(e,new Date(t*1e3).setMinutes(60,0,0)/1e3);H[d.getHours()]+=n-t;t=n}}return M},msKopi);
function sjDoegn(P,G,f){
  const T=msArtTimer(P),R=G.L.filter(x=>x.m>=60).slice(0,8).map(x=>{const H=Array(24).fill(0);for(const k of x.A.keys())(T.get(k)||[]).forEach((v,i)=>{H[i]+=v});return[x.g,H]});if(!R.length)return'';const t=Array.from({length:24},(_,i)=>(i+6)%24);
  return`<section>${hdr('When you hear them','')}<div class="sjd">${R.map(([g,H])=>{const M=Math.max(...H),h=H.indexOf(M);return`<div style="--f:${f(g)}" role="img" aria-label="${esc(sjNavn(g))}, most between ${p2(h)}:00 and ${p2((h+1)%24)}:00"><b class="el" title="${esc(sjNavn(g))}">${esc(sjNavn(g))}</b>${t.map(i=>{const s=H[i]>=30?Math.ceil(H[i]/M*8)/8:0;return`<i${s?` style="--s:${(18+s*82).toFixed(0)}%"`:''} data-tip="${esc(`${sjNavn(g)}, ${p2(i)}:00 to ${p2((i+1)%24)}:00\nListened\t${msTid(H[i])}`)}"></i>`}).join('')}</div>`}).join('')}<footer aria-hidden="true"><b></b>${t.map((i,n)=>`<span>${n%3?'':p2(i)}</span>`).join('')}</footer></div></section>`;
}
/* ---------- Hver gang du hørte sangen ---------- */
let hgGraf='m';const HGMAKS=3000,hgValg=()=>`<div class="ss" role="group" aria-label="Show">${[['m','Months'],['h','Every time']].map(([k,t])=>`<button data-do="sggraf" data-id="${k}" aria-pressed="${hgGraf===k}">${t}</button>`).join('')}</div>`;
function hgPrikker(I,L,f){
  const Q=I.filter(x=>x.m>=MSFULL).slice(-HGMAKS),a=+from(L[0].k.length===7?L[0].k+'-01':L[0].k),mnd=L[0].k.length===7,b=+from(mnd?mndFlytt(L.at(-1).k,1)+'-01':pluss(L.at(-1).k,1)),x=t=>(t-a)/(b-a)*100,hopp=Math.ceil(L.length/12);
  return`<div class="hgp" style="--f:${f}"><div>${[0,6,12,18,24].map(h=>`<u style="top:${h/24*100}%"><s>${p2(h%24)}:00</s></u>`).join('')}${Q.map(q=>{const d=new Date(q.s*1e3);return`<i style="left:${x(+from(q.k)+432e5).toFixed(2)}%;top:${((d.getHours()+d.getMinutes()/60)/24*100).toFixed(2)}%" data-tip="${esc(`${fmt(from(q.k),{weekday:'short',day:'numeric',month:'short',year:'numeric'})}\nPlayed\t${klok(q.s*1e3)}`)}"></i>`}).join('')}</div><footer aria-hidden="true">${L.map((l,i)=>i%hopp?'':`<span style="left:${x(+from(mnd?l.k+'-01':l.k)).toFixed(2)}%">${l.l}</span>`).join('')}</footer></div>`;
}
/* ---------- Boksen på bildet i musikklinjen ---------- */
// Den som spiller nå, eller den siste.
const mpSang=()=>MUS?(MUS.t&&MUS.a?{t:lyRen(MUS.t),a:lyRen(MUS.a),al:lyRen(MUS.al)}:null):(x=>x?.a?x:null)(musSiste());
function mpBoks(){
  const s=mpSang();if(!s)return'';const ar=sjNokkel(s.a),lik=likN(s.t),I=msAlle().filter(x=>x.ar===ar&&likN(x.t)===lik),c=I.filter(x=>x.m>=MSFULL).length,m=add(I.map(x=>x.m)),L=lstI([s.t,s.a]),b=MUS?.bilde?.naturalWidth?`<span class="mqb mqf2"><img src="${MUS.bilde.src}" alt=""></span>`:omsl(s.a,s.al||s.t,'stor'),f=I[0];queueMicrotask(settAlbum);
  const tall=(v,t)=>`<div><dd>${v}</dd><dt>${t}</dt></div>`,navn=L.slice(0,3).map(l=>esc(l.n)),rest=L.length-navn.length;
  return`<div class="mpb">${b}<div><b class="el">${esc(s.t)}</b><span class="m">${esc([s.a,s.al].filter(Boolean).join(', '))}</span>${f?`<dl>${tall(nf(c),c===1?'play':'plays')}${tall(msTid(m),'listened')}${tall(near(-until(f.k)),'first heard')}</dl>`:'<p class="m">First time you hear it</p>'}${L.length?`<p class="mpls">${ic('check')}<span>In ${ramse(rest>0?[...navn,`${rest} more`]:navn)}</span></p>`:''}</div></div>`;
}
TITT.push(['#slin .mzb',250,mpBoks,()=>{const s=mpSang();return s?'mp'+s.a+'|'+s.t:'mp'}]);
const MUMDO={albspill:id=>albStart(id,0),albresten:id=>albStart(id,1),argraf:k=>{arGraf=k;draw()},sggraf:k=>{hgGraf=k;draw()},
  sjrett:ar=>{const r=trykket.getBoundingClientRect(),nå=sjFor(ar)[0]||'',V=abSjangre(msSum(msAlle()).A).map(([g])=>['',sjNavn(g),()=>sjSett(ar,g),{valgt:g===nå}]),i=V.findIndex(v=>v[3].valgt);if(i>9)V.unshift(...V.splice(i,1));
    const hale=[['plus','Another genre',()=>{if(venterPåFil())return;skjema('Another genre','<label><input class="in" id="sjny" maxlength="40" autocomplete="off" placeholder="Genre" aria-label="Genre" required></label>','Save',()=>{const g=$('sjny').value.trim().toLowerCase();if(!g)return;$('dlg').close();sjSett(ar,g)})}],...(sjEgen(ar)?[['undo-2','Use the one MAYA found',()=>sjSett(ar,'')]]:[])];
    V.length?menySok(V,hale,r.left,r.bottom+6,'genres'):meny(hale,r.left,r.bottom+6)}};
