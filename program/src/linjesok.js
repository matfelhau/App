// Søk etter en linje i sangene du hører på (mu-linje, valgt av Mathias 2.1.2027). Sangteksten lagres aldri: linjer.json har bare nummeret på teksten hos LRCLIB og de ulike ordene i den, alfabetisk, uten linjer, rekkefølge, antall og tider.
// Filen ligger utenfor data.json, så den er verken med i kopien til Google Disk eller i eksport, og den kan alltid lages på nytt. Ordene vises aldri, og går aldri til siden.
// Siden sender sangene du har hørt minst to ganger. Ordene hentes i ro: én sang om gangen, minst fem sekunder mellom, og aldri mens et spill er åpent. En sang uten tekst prøves igjen etter en måned.
// Et søk finner først sangene som har alle ordene. Linjen og sekundet finnes ved å hente teksten på nytt, for høyst tre sanger, og så glemmes den.
module.exports=({fs,path,DIR,spill,hent,forenkle,nå=Date.now,pust=6e3})=>{
  const FIL=path.join(DIR,'linjer.json'),MND=30*864e5,TEGN='\\p{Script=Han}\\p{Script=Hiragana}\\p{Script=Katakana}ー',ORD=/[\p{L}\p{N}\p{M}'’]+/gu,CJK=new RegExp(`^[${TEGN}]+$`,'u'),DEL=new RegExp(`[${TEGN}]+|[^${TEGN}]+`,'gu');
  const ren=s=>s.normalize('NFKD').replace(/[\u0300-\u036f'’]/g,'').toLowerCase().replace(/ø/g,'o').replace(/æ/g,'ae').replace(/ß/g,'ss').normalize('NFC');
  // Ordene i en tekst: [ordet, fra, til]. Japansk og kinesisk har ikke mellomrom, så der er hvert ord to tegn etter hverandre.
  const ordene=s=>{const U=[];for(const m of s.matchAll(ORD))for(const d of m[0].matchAll(DEL)){const fra=m.index+d.index;if(CJK.test(d[0])){const T=[...d[0]];let i=fra;if(T.length===1)U.push([T[0],fra,fra+T[0].length]);for(let j=0;j+1<T.length;j++){U.push([T[j]+T[j+1],i,i+T[j].length+T[j+1].length]);i+=T[j].length}}else{const r=ren(d[0]);if(r)U.push([r,fra,fra+d[0].length])}}return U};
  const sett=s=>[...new Set(ordene(s).map(x=>x[0]))].sort();
  // Det du søker etter. Det siste ordet kan være halvskrevet.
  const sporsmål=q=>{const O=ordene(String(q).slice(0,200)),L=[...new Set(O.map(x=>x[0]))],s=O.at(-1);return{O:O.map(x=>x[0]),L,start:s&&!CJK.test(s[0])&&/[\p{L}\p{N}]$/u.test(String(q))?s[0]:''}};
  const LRC=/^(\s*\[[^\]]*\])+/,plain=x=>typeof x?.syncedLyrics==='string'&&x.syncedLyrics?x.syncedLyrics.split(/\r?\n/).map(r=>r.replace(LRC,'').replace(/<\d+:\d+(\.\d+)?>/g,'')).join('\n'):typeof x?.plainLyrics==='string'?x.plainLyrics:'';
  /* ---------- Filen ---------- */
  // S: {"sang\nartist": [nummeret, "ordene med mellomrom", når]}. Nummeret er 0 når sangen ikke har tekst.
  let S=null,skitten=false,skrevet=0,ko=Promise.resolve();
  const gyldig=v=>Array.isArray(v)&&Number.isSafeInteger(v[0])&&v[0]>=0&&typeof v[1]==='string'&&Number.isFinite(v[2]);
  const les=()=>{if(S)return S;S=new Map;try{const o=JSON.parse(fs.readFileSync(FIL,'utf8'));if(o?.v===1&&o.S&&typeof o.S==='object')for(const[k,v]of Object.entries(o.S))if(gyldig(v))S.set(k,v)}catch{}return S};
  const skriv=()=>{if(!skitten||!S)return ko;skitten=false;skrevet=nå();const t=JSON.stringify({v:1,S:Object.fromEntries(S)}),tomt=!S.size;return ko=ko.then(async()=>{if(tomt)return fs.promises.rm(FIL,{force:true});await fs.promises.writeFile(FIL+'.tmp',t);await fs.promises.rename(FIL+'.tmp',FIL)}).catch(()=>{skitten=true})};
  /* ---------- Hentingen ---------- */
  let V=[],ur=null,gang=0,feil=0,vent=0;const nk=x=>x[0]+'\n'+x[1];
  const mangler=()=>V.find(x=>{const r=les().get(nk(x));return!r||!r[0]&&nå()-r[2]>MND});
  const velg=(L,d)=>(Array.isArray(L)?L:[]).filter(x=>x&&Number.isSafeInteger(x.id)&&x.id>0&&!x.instrumental&&plain(x).trim()).filter(x=>!(d>0)||Math.abs((+x.duration||0)-d)<=3).sort((a,b)=>!!b.syncedLyrics-!!a.syncedLyrics||Math.abs((+a.duration||0)-d)-Math.abs((+b.duration||0)-d))[0];
  const sok=(t,a)=>hent('/api/search?'+new URLSearchParams({track_name:t.slice(0,200),artist_name:a.slice(0,200)}));
  const snart=ms=>{clearTimeout(ur);ur=setTimeout(neste,ms);ur.unref?.()};
  // Som i Lyrics: først navnet slik det er, og så uten «Remastered» og bare den første artisten.
  async function neste(){
    const nr=gang;if(vent>nå())return snart(Math.min(vent-nå(),36e5));if(spill())return snart(3e4);const x=mangler();if(!x){skriv();return}
    try{const[t,a,d]=x,t2=forenkle(t)||t,a2=a.split(/, |; /)[0];let r=velg(await sok(t,a),d);if(nr!==gang)return;
      if(!r&&(t2!==t||a2!==a)){await new Promise(r=>{const u=setTimeout(r,pust);u.unref?.()});if(nr!==gang)return;if(spill())return snart(3e4);r=velg(await sok(t2,a2),d);if(nr!==gang)return}
      S.set(nk(x),r?[r.id,sett(plain(r)).join(' '),nå()]:[0,'',nå()]);skitten=true;feil=0;if(nå()-skrevet>6e4)skriv();snart(pust)}
    catch(e){if(nr!==gang)return;feil++;const s=Math.min(36e5,3e4*2**Math.min(feil,7));vent=nå()+Math.max(s,Math.min(864e5,(e?.vent||0)*1e3));snart(vent-nå())}
  }
  // Sangene, de mest spilte først. Det som ikke er med lenger, glemmes.
  function sanger(d){
    const L=JSON.parse(d);if(!Array.isArray(L)||L.length>2e4||!L.every(x=>Array.isArray(x)&&typeof x[0]==='string'&&x[0]&&typeof x[1]==='string'&&x[1]&&Number.isFinite(x[2])))throw Error('EINVAL: songs');
    V=L.map(x=>[x[0].slice(0,300),x[1].slice(0,300),x[2]]);const N=new Set(V.map(nk));for(const k of les().keys())if(!N.has(k)){S.delete(k);skitten=true}skriv();gang++;clearTimeout(ur);if(V.length)snart(pust);return true;
  }
  const glem=()=>{gang++;clearTimeout(ur);V=[];S=new Map;skitten=true;return skriv()};
  /* ---------- Søket ---------- */
  // Sangene som har alle ordene: [[sang, artist], …]. Er det få ulike ord i sangen, er det mer trolig at de står i samme linje, så de kommer først.
  function finn(q){
    const{L,start}=sporsmål(q),U=[];let har=0;for(const x of V){const r=les().get(nk(x));if(r)har++;if(!r?.[0]||!L.length)continue;const o=' '+r[1]+' ';if(L.every(w=>o.includes(w===start?' '+w:' '+w+' ')))U.push([x[0],x[1],r[1].length])}
    return JSON.stringify({n:L.length,har,av:V.length,T:U.sort((a,b)=>a[2]-b[2]).slice(0,100).map(x=>x.slice(0,2))});
  }
  // Linjen med ordene, delt i [tekst, treff]. Står ordene fordelt på to linjer, er begge med. null: ordene står ikke sammen.
  function linje(x,q){
    const{O:Q,L,start}=sporsmål(q),R=[],s=typeof x?.syncedLyrics==='string'?x.syncedLyrics:'';let skyv=0;
    for(const r of s.split(/\r?\n/)){const o=/^\[offset:\s*([+-]?\d+)\]/i.exec(r);if(o){skyv=+o[1]/1e3;continue}const T=[...r.matchAll(/\[(\d{1,3}):(\d{1,2}(?:[.:]\d{1,3})?)\]/g)],t=r.replace(LRC,'').replace(/<\d+:\d+(\.\d+)?>/g,'').trim();if(t)for(const[,m,sek]of T)R.push([Math.max(0,+m*60+ +sek.replace(':','.')-skyv),t])}
    R.sort((a,b)=>a[0]-b[0]);if(!R.length)for(const r of plain(x).split(/\r?\n/))if(r.trim())R.push([null,r.trim()]);
    const lik=(o,w)=>o===w||w===start&&o.startsWith(w),alle=t=>{const O=ordene(t).map(x=>x[0]);return L.length>0&&L.every(w=>O.some(o=>lik(o,w)))};
    let i=R.findIndex(r=>alle(r[1])),t=i<0?'':R[i][1];if(i<0){i=R.findIndex((r,i)=>R[i+1]&&alle(r[1]+'\n'+R[i+1][1]));if(i<0)return null;t=R[i][1]+' / '+R[i+1][1]}
    const D=[];let p=0;const legg=(s,h)=>{if(!s)return;const f=D.at(-1);if(f&&f[1]===h)f[0]+=s;else D.push([s,h])};
    // Står ordene etter hverandre slik du skrev dem, er det bare de som er merket. Ellers merkes hvert ord.
    const W=ordene(t),f0=W.findIndex((_,i)=>Q.every((w,j)=>W[i+j]&&lik(W[i+j][0],w)));for(const[o,a,b]of f0<0?W:W.slice(f0,f0+Q.length)){if(b<=p||!L.some(w=>lik(o,w)))continue;const fra=Math.max(a,p),mellom=t.slice(p,fra);legg(mellom,D.at(-1)?.[1]===1&&/^[\s,]*$/.test(mellom)?1:0);legg(t.slice(fra,b),1);p=b}legg(t.slice(p),0);
    return{s:R[i][0],d:D};
  }
  // {"t","a","q"}: linjen i én sang. Svaret er {s: sekundet eller null, d: linjen}, eller {} når ordene ikke står sammen. Teksten ligger bare i minnet, for det samme søket mens du skriver, og bare for de tre siste.
  const TEKST=new Map,husk=(id,p)=>{TEKST.delete(id);TEKST.set(id,p);while(TEKST.size>3)TEKST.delete(TEKST.keys().next().value);p.catch(()=>{if(TEKST.get(id)===p)TEKST.delete(id)});return p};let glemUr=null;
  async function en(d){
    const o=JSON.parse(d),r=typeof o?.t==='string'&&typeof o.a==='string'&&typeof o.q==='string'&&les().get(o.t+'\n'+o.a);if(!r||!r[0])return'{}';if(!TEKST.has(r[0])&&spill())throw Error('BUSY: game');if(vent>nå())throw Error('NETT: svar');
    clearTimeout(glemUr);glemUr=setTimeout(()=>TEKST.clear(),12e4);glemUr.unref?.();let x;try{x=await husk(r[0],TEKST.get(r[0])||hent('/api/get/'+r[0]))}catch(e){if(e?.vent)vent=nå()+Math.min(864e5,e.vent*1e3);throw e}return JSON.stringify(linje(x,o.q)||{});
  }
  return{LES:{'linjesok:':finn,'linjefinn:':en},SKRIV:{'linjesanger:':sanger},glem,slutt:()=>{clearTimeout(ur);clearTimeout(glemUr);return skriv()},_:{sett,linje,ordene}};
};
