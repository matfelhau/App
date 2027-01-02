/* Music, Playlists: fem lister MAYA fyller selv av det du hører på. Valgt av Mathias 2.1.2027. De lagres ikke, og kan derfor ikke endres for hånd. Settes inn foran start.js av build.py. */
// Regnes av dagene som er ferdige, så en liste står stille mens du hører på den, og er ny neste dag.
const ALMAKS=50,ALMINST=5;let alHusk=[null,'',[]];
function alLister(){
  const P=msAlle(),F=MSDEL.get(P)?.[0]||P,nå=key(Date.now()),id=nå+'|'+store.sess.length;if(alHusk[0]===F&&alHusk[1]===id)return alHusk[2];
  const S=store.lytt||[],fra=n=>msInni({a:pluss(nå,-n),b:nå},F),A=msSum(F).S,D=new Map,mnd=pluss(nå,-30);for(const x of F){const r=D.get(x.i);if(r)r[1]=x.k;else D.set(x.i,[x.k,x.k,x.s])}
  // Det du hørte de første to ukene, er ikke nytt for deg, bare nytt for MAYA.
  const kjent=F.length?pluss(F[0].k,14):'',[spill,kode]=alImens(fra(90));
  const L=[['autorepeat','On repeat',msSum(fra(30)).S.filter(s=>s.c>1)],
    ['autonew','New to you',A.filter(s=>{const f=D.get(s.i)[0];return f>=mnd&&f>=kjent}).sort((a,b)=>D.get(b.i)[2]-D.get(a.i)[2])],
    ['autolate','Not heard lately',A.filter(s=>s.c>=20&&D.get(s.i)[1]<pluss(nå,-60))],['autogames','Heard in games',spill],['autocode','Heard while coding',kode]];
  alHusk=[F,id,L.map(([id,n,L])=>({id,n,auto:true,s:L.slice(0,ALMAKS).map(s=>[s.t,s.a,s.al||'',S[s.i]?.[2]||0])})).filter(l=>l.s.length>=ALMINST)];return alHusk[2];
}
// Sangene som gikk i minst MSFULL sekunder mens et spill eller koding var i gang, de du har hørt flest ganger først. Spill går foran kode, som i msImens.
function alImens(P){
  const X=maAktive(store.sess),D=new Map,T=[new Map,new Map],til=(M,x)=>{const r=M.get(x.i);if(r)r.c++;else M.set(x.i,{i:x.i,t:x.t,a:x.a,al:x.al,c:1})};
  for(const x of P)if(x.ar){let L=D.get(x.k);if(!L)D.set(x.k,L=[]);L.push(x)}
  for(const[k,M]of D){const U=maBiter([...maKoding(k,M).values()].flatMap(o=>o.T));for(const x of M){let m=0;maKutt(x,X,(a,b)=>{m+=b-a});if(m>=MSFULL)til(T[0],x);else if(U.length&&maLedig(x,U,X)>=MSFULL)til(T[1],x)}}
  return T.map(M=>[...M.values()].sort((a,b)=>b.c-a.c));
}
const alEn=id=>/^auto/.test(id||'')?alLister().find(l=>l.id===id)||null:null;
// Listen du ser på, også en MAYA fyller selv. lstHer() gir bare dine egne, for de kan endres.
const lstSide=()=>lstHer()||(page==='musikk'?alEn(/^#musikk\/\/(auto[a-z]+)$/.exec(location.hash)?.[1]):null),lstMed=id=>(store.lister||[]).find(l=>l.id===id)||alEn(id)||mpEn(id);
function alFane(){const L=alLister();return L.length?`<section>${hdr('Made from what you hear','')}<div class="ara lstg alg">${L.map(lstKort).join('')}</div></section>`:''}
function alSide(l){
  const S=l.s.map(x=>({t:x[0],a:x[1],al:x[2]})),gaar=LSTS.id===l.id&&lstGaar();lstForhand(S);sangListe=sangMusNk();
  const kn=lstKan()?`<div class="albk lstkn"><button class="bt bk mutpl lstsp" data-do="${gaar?'lstpause':'lstspill'}">${gaar&&(LSTS.s!=='spiller'||MUS?.s!=='pause')?ic('pause')+'Pause':ic('play')+'Play'}</button></div>`:'';
  return[esc(l.n),'','',muTopp(artFarge(sjNokkel(l.s[0][1])),lstBilde(l,'stor'),'Playlist',l.n,esc(lstUnder(l)),'','lsth',kn)+`<section>${msListe(S.map((s,i)=>{const naa=MUS&&sangNaa(s.a,s.t);return`<li class="bred${naa?' lsnaa':''}" data-lst="${i}">${lstNr(s,naa&&MUS.s==='spiller'?'<span class="snnaa" role="img" aria-label="Playing now"><i></i><i></i><i></i></span>':i+1,i)}${omsl(s.a,s.al||s.t)}<div>${sangL(s)}<small>${artLenke(s.a)}</small></div><span class="m el mqal">${albL(s.a,s.al)}</span><span class="m">${l.s[i][3]?musKlokke(l.s[i][3]):''}</span></li>`}))}</section>`];
}
