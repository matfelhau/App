/* Music, Playlists: New playlist, der MAYA fyller listen selv (mu-laget). Valgt av Mathias 2.1.2027. Settes inn etter spilleliste.js av build.py. */
// Regnes bare av sangene du har hørt: sjangeren fra sjFor, lengden fra lytt, og «Not heard lately» er ikke hørt på 60 dager. Ingenting sendes. Etterpå er det en vanlig liste.
// LLG={g: sjangeren eller '' for alle, m: minuttene, v: 'mest', 'glemt' eller 'begge', L: sangene, navn: du har skrevet navnet selv}.
const LLGTID=[[30,'30 min','30 minutes'],[60,'1 hour','an hour'],[120,'2 hours','two hours'],[180,'3 hours','three hours']],LLGVALG=[['mest','Most played'],['glemt','Not heard lately'],['begge','A bit of both']],LLGGLEMT=60,LLGMINST=10;let LLG=null;
// Sangene det kan velges blant: [[sang, artist, album, sekunder], avspillinger, hørt siste 60 dager, sjangrene]. En sang i flere utgaver er med én gang.
function llgSanger(){
  const P=msAlle(),D=msSangDager(),M=new Map((store.lytt||[]).map(x=>[x[0]+'\n'+x[1],x[2]||0])),grense=Date.now()/1e3-LLGGLEMT*86400,U=new Map;
  for(const s of msSum(P).S){if(!s.t||!s.a)continue;const k=lstNk([s.t,s.a]),x=U.get(k),ny=(D.get(s.i)?.[1]||0)>=grense;if(x){x.c+=s.c;x.ny||=ny;continue}U.set(k,{s:[s.t,s.a,s.al||'',M.get(s.t+'\n'+s.a)||0],c:s.c,ny,G:sjFor(sjNokkel(s.a))})}return[...U.values()];
}
const llgSjangre=A=>{const M=new Map;for(const x of A)for(const g of new Set(x.G))M.set(g,(M.get(g)||0)+x.c);const n=g=>A.reduce((n,x)=>n+x.G.includes(g),0);return rank(M).map(x=>x[0]).filter(g=>n(g)>=LLGMINST).slice(0,5)};
// Trekker sanger til tiden er fylt. De du har hørt mest på, kommer oftest. Høyst tre av samme artist så lenge det finnes andre, og helst ikke to på rad.
function llgTrekk(A,{g,m,v},r=Math.random){
  const P=A.filter(x=>!g||x.G.includes(g)),snitt=S=>S.length?add(S.map(x=>x.s[3]||210))/S.length:210,n=Math.ceil(m*60/snitt(P)),stokk=L=>L.map(x=>[x,Math.max(r(),1e-9)**(1/x.c)]).sort((a,b)=>b[1]-a[1]).map(x=>x[0]),mest=stokk(P.filter(x=>v==='mest'||x.ny).sort((a,b)=>b.c-a.c).slice(0,Math.max(n*3,30))),glemt=v==='mest'?[]:stokk(P.filter(x=>!x.ny)),
    ko=v==='mest'?mest:v==='glemt'?glemt:Array.from({length:Math.max(mest.length,glemt.length)},(_,i)=>[mest[i],glemt[i]]).flat().filter(Boolean),U=[],B=new Map,igjen=[];let sum=0;const mål=m*60,ta=x=>{const d=x.s[3]||210;if(sum&&sum+d/2>mål)return false;U.push(x.s.slice());sum+=d;return true};
  for(const x of ko){const a=sjNokkel(x.s[1]),c=B.get(a)||0;if(c>=3){igjen.push(x);continue}if(!ta(x))break;B.set(a,c+1)}if(sum<mål*.9)for(const x of igjen)if(!ta(x))break;
  for(let i=U.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[U[i],U[j]]=[U[j],U[i]]}
  for(let i=1;i<U.length;i++)if(U[i][1]===U[i-1][1]){const j=U.findIndex((x,j)=>j>i&&x[1]!==U[i-1][1]);if(j>0)[U[i],U[j]]=[U[j],U[i]]}return U;
}
const llgNavn=()=>{const b=`${LLG.g?sjNavn(LLG.g):'Music'} for ${LLGTID.find(x=>x[0]===LLG.m)[2]}`,N=new Set((store.lister||[]).map(l=>l.n));let n=b;for(let i=2;N.has(n);i++)n=b+' '+i;return n.slice(0,60)};
function llgTegn(ny=true){
  if(ny)LLG.L=llgTrekk(LLG.A,LLG);const S=LLG.L,tid=lstTid(S),y=$('llgl')?.scrollTop||0;for(const b of document.querySelectorAll('#dlg [data-llg]')){const[k,v]=b.dataset.llg.split('|');b.setAttribute('aria-pressed',String(LLG[k])===v)}if(!LLG.navn)$('lstn').value=llgNavn();
  $('llgt').textContent=S.length?fl(S.length,'song')+(tid?', '+tid:''):'No songs';$('llgl').innerHTML=S.length?msListe(S.map(([t,a,al,d])=>`<li>${omsl(a,al||t)}<div><b class="el" title="${esc(t)}">${esc(t)}</b><small class="el">${esc(a)}</small></div><span class="m">${d?musKlokke(d):''}</span></li>`)):`<p class="m">${LLG.v==='glemt'?'You have heard all of these in the last 60 days.':'Nothing here yet.'}</p>`;$('llgl').scrollTop=ny?0:y;$('dlg').querySelector('.end .bk').disabled=!S.length;$('llgm').disabled=!S.length;settAlbum();
}
// Åpner vinduet, eller gir false når du har hørt for få sanger til at det er noe å velge blant.
function llgApne(){
  const A=llgSanger();if(A.length<LLGMINST)return false;const G=llgSjangre(A),h=sistTa('llg')||{};LLG={A,g:G[0]||'',m:LLGTID.some(x=>x[0]===h.m)?h.m:60,v:LLGVALG.some(x=>x[0]===h.v)?h.v:'begge',L:[],navn:false};
  const rad=(t,k,L)=>`<fieldset class="llgv"><legend>${t}</legend><div>${L.map(([v,n])=>`<button type="button" class="bt" data-llg="${k}|${esc(v)}">${esc(n)}</button>`).join('')}</div></fieldset>`;
  skjema('New playlist',`<div class="llg"><div><label class="llgv"><span>Name</span><input class="in" id="lstn" maxlength="60" autocomplete="off" required></label>${G.length?rad('Genre','g',G.map(g=>[g,sjNavn(g)])):''}${rad('How long','m',LLGTID)}${rad('Songs','v',LLGVALG)}</div><section class="llgh" aria-label="The songs"><header><h3 id="llgt" aria-live="polite"></h3><button type="button" class="bt" id="llgm">${ic('shuffle')}Mix it again</button></header><div id="llgl"></div></section></div>`,'Create',()=>{
    const n=$('lstn').value.trim();if(!n||!LLG.L.length||venterPåFil())return;const l={id:Date.now().toString(36),n,s:LLG.L,at:Date.now()};sistGjem('llg',{m:LLG.m,v:LLG.v});$('dlg').close();store.lister=[...(store.lister||[]),l];save();if(page==='musikk')location.hash=lstAdr(l).slice(1);else draw()});
  const tom=document.createElement('button');tom.type='button';tom.className='bt llgtom';tom.textContent='Empty playlist';$('dlg').querySelector('.end').prepend(tom);tom.onclick=()=>{const n=LLG.navn?$('lstn').value.trim():'';lstNyTom([],null,false,n)};
  $('lstn').oninput=e=>{LLG.navn=!!e.target.value.trim()};$('llgm').onclick=()=>llgTegn();$('dlg').querySelector('.llg').onclick=e=>{const b=e.target.closest('[data-llg]');if(!b)return;const[k,v]=b.dataset.llg.split('|');LLG[k]=k==='m'?+v:k==='g'&&LLG.g===v?'':v;llgTegn()};llgTegn();$('lstn').select();return true;
}
