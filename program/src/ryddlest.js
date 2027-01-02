// Rydder en økt når den er lest (valgt av Mathias 2.1.2027, kl-ryddlest): det du har krysset av, blir igjen i en kortere video, og resten slettes helt. Av til den slås på i Settings.
// Den gamle filen er hel helt til den nye er laget, sjekket og står i listen. rydd.json sier hva som er i gang, så et strømbrudd kan gjøres ferdig eller tas tilbake ved neste start.
// Tidene i lesingene røres aldri. Raden får `ku`: hvilke deler av den opprinnelige videoen som er igjen, i sekunder, `l0`: hvor lang den var, og `b0`: hvor stor den var. Resten av MAYA regner om med naa() i opptak.js.
const DOGN=864e5,FOR=.0005,tall=Number.isFinite;
// Slår sammen biter som overlapper, og holder dem innenfor 0 til l.
const samle=(L,l)=>{const ut=[];for(const[a,b]of L.map(([a,b])=>[Math.max(0,a),Math.min(l,b)]).filter(([a,b])=>b-a>=1).sort((p,q)=>p[0]-q[0])){const f=ut.at(-1);if(f&&a<=f[1]+1)f[1]=Math.max(f[1],b);else ut.push([a,b])}return ut},
  felles=(A,B)=>A.flatMap(([a,b])=>B.map(([c,d])=>[Math.max(a,c),Math.min(b,d)])).filter(([a,b])=>b-a>.01).sort((p,q)=>p[0]-q[0]),
  lengde=L=>L.reduce((n,[a,b])=>n+b-a,0),
  // Bitene av den opprinnelige videoen som er i filen nå, med hvor i filen hver av dem begynner.
  bitene=x=>{let p=0;return(x.ku||[[0,x.l]]).map(([a,b])=>{const q={a,b,p};p+=b-a;return q})},
  tilFil=(x,L)=>bitene(x).flatMap(q=>felles(L,[[q.a,q.b]]).map(([a,b])=>[a-q.a+q.p,b-q.a+q.p])),
  fraFil=(x,L)=>bitene(x).flatMap(q=>felles(L,[[q.p,q.p+q.b-q.a]]).map(([a,b])=>[a-q.p+q.a,b-q.p+q.a]));
module.exports=o=>{
  const{fs,path,ROT,exe,klar,kjor,filmLengde,liste,skriv,status,logg,delt,slettFil,borteBilde,borteBiter,ledig,skyHar,skrivTrygt,lest,opptatt,valg,paaDisk,ved}=o,P=fs.promises,FIL=path.join(ROT,'rydd.json'),BILDER=path.join(ROT,'sidebilder'),GB=1e9;
  /* ---------- Det som er i gang, og det som er frigjort ---------- */
  let T=null;const tom=()=>({naa:null,slett:[],fritt:0,antall:0,borte:{k:0,p:0,d:0,r:0}});
  // Kan filen ikke leses akkurat nå, kastes feilen, og ingenting ryddes.
  const husk=()=>{if(T)return T;let t;try{t=fs.readFileSync(FIL,'utf8')}catch(e){if(e.code!=='ENOENT')throw e;return T=tom()}
    let x;try{x=JSON.parse(t)}catch{fs.copyFileSync(FIL,FIL+'.skadet');logg('rydd.json is damaged')}const s=tom(),n=v=>tall(v)&&v>=0?v:0,fn=f=>f===undefined||typeof f==='string';if(x&&typeof x==='object'){const q=x.naa;if(q&&typeof q.id==='string'&&typeof q.f==='string'&&fn(q.k)&&fn(q.ny)&&fn(q.nyk)&&(q.ny||q.helt))s.naa=q;s.slett=(Array.isArray(x.slett)?x.slett:[]).filter(f=>typeof f==='string');s.fritt=n(x.fritt);s.antall=n(x.antall);for(const k in s.borte)s.borte[k]=n(x.borte?.[k])}return T=s},
    lagre=ny=>{const s={...husk(),...ny};fs.mkdirSync(ROT,{recursive:true});skrivTrygt(FIL,JSON.stringify(s));T=s};
  const slettAlt=async(x,F)=>{const igjen=[];for(const f of F)if(f&&!liste().some(y=>delt({id:'',f:y.f,k:y.k},f))&&!await slettFil(x,f))igjen.push(f);return igjen};
  // Den nye raden står i listen, eller økta er ute av den. Nå kan den gamle filen gå, og det som er frigjort, telles én gang.
  const fullfor=async n=>{const igjen=await slettAlt({f:n.f},[n.k,n.f]),s=husk(),b={...s.borte};for(const k in b)b[k]+=n.borte?.[k]||0;lagre({naa:null,slett:[...new Set([...s.slett,...igjen])],fritt:s.fritt+(n.fritt||0),antall:s.antall+(n.forste?1:0),borte:b})};
  // Etter et strømbrudd, eller når en fil var låst. Er raden borte uten at økta skulle bort, røres ingenting.
  const rest=async()=>{const n=husk().naa;if(n){const x=liste().find(x=>x.id===n.id);if(n.helt?!x:x?.f===n.ny){logg('finishing a cleanup');await fullfor(n)}else{if(x&&n.ny)for(const f of[n.ny,n.nyk])if(f&&f!==n.f&&f!==n.k&&!delt({id:''},f))await P.rm(f,{force:true,maxRetries:3});lagre({naa:null})}}
    const S=husk().slett;if(S.length){const igjen=[];for(const f of S)if(!delt({id:''},f)&&!await slettFil({f},f))igjen.push(f);if(igjen.length!==S.length)lagre({slett:igjen})}};
  /* ---------- Hva som kan ryddes ---------- */
  // Tom tekst når økta kan ryddes, ellers hvorfor ikke. Det samme spørres det om igjen rett før noe slettes.
  const sperret=x=>x.type!=='okt'?'type':x.hold?'stjerne':x.navn?'navn':!lest.lesbar?.(x)?'spill':!(Date.now()-x.s-(x.l0||x.l)*1e3>=DOGN)?'ny':!lest.ferdig?.(x.id)||lest.venter?.(x)||lest.feilet?.(x.id)?'ulest':o.apen(x.id)?'apen':skyHar(x.id)?'sky':lest.usikre(x)?'usikker':'',
    // Hva som blir igjen i den opprinnelige tiden, med valgene K (bokstavene k, p og d). null når det ikke er noe å hente.
    // mangler: det du vil beholde, men som MAYA ikke kan finne i dette spillet. Da blir hele økta stående.
    mangler=(x,K)=>[...K].filter(c=>c!=='r'&&!lest.kan(x).includes(c)).join(''),
    plan=(x,D,K)=>{if(K.includes('r')||mangler(x,K)||x.kv!==undefined&&[...x.kv].every(c=>K.includes(c)))return null;const l0=x.l0||x.l,har=x.ku||[[0,x.l]],igjen=felles(samle([...K].flatMap(c=>D[c]||[]),l0),har).filter(([a,b])=>b-a>=1);return lengde(har)-lengde(igjen)<10?null:igjen},
    // Byte per del i filen slik den er nå.
    deler=(x,D)=>{const har=x.ku||[[0,x.l]],l0=x.l0||x.l,per=x.b/Math.max(1,x.l),n=L=>lengde(felles(samle(L,l0),har)),alle=n([...D.k,...D.p,...D.d]);return{k:n(D.k)*per,p:n(D.p)*per,d:n(D.d)*per,r:Math.max(0,lengde(har)-alle)*per}};
  const kandidater=K=>{const L=liste().filter(x=>!sperret(x)&&!(x.kv!==undefined&&[...x.kv].every(c=>K.includes(c)))),D=L.length?lest.deler(L):new Map;return L.flatMap(x=>{const d=D.get(x.id),I=d&&plan(x,d,K);return I?[{x,d,I,b:x.b*lengde(I)/Math.max(1,x.l)}]:[]}).sort((a,b)=>a.b-b.b||a.x.s-b.x.s)};
  // Det siden i Settings viser. K er valgene den spør for, så vinduet kan si hva som slettes før noe er slått på.
  const info=K=>{K=/^[kpdr]{0,4}$/.test(K)?K:'';const s=husk(),L=liste().filter(x=>x.type==='okt'&&!x.hold&&lest.lesbar?.(x)&&lest.ferdig?.(x.id)),D=L.length?lest.deler(L):new Map,sum=(A,f)=>A.reduce((n,x)=>n+f(x),0),ut={k:{n:0,b:s.borte.k},p:{n:0,b:s.borte.p},d:{n:0,b:s.borte.d},r:{b:s.borte.r}},dager=new Set;
    for(const x of L){const d=D.get(x.id);if(!d)continue;const b=deler(x,d);for(const k in b)ut[k].b+=b[k];ut.k.n+=d.k.length;ut.p.n+=d.pn||0;for(const t of d.dag||[])dager.add(t)}ut.d.n=dager.size;
    const A=liste(),kl=A.filter(x=>x.type==='klipp'),st=A.filter(x=>x.type==='okt'&&x.hold),N=K.includes('r')?[]:kandidater(K),H=K.includes('r')?[]:L.filter(x=>mangler(x,K)&&/^(usikker)?$/.test(sperret(x))),V=K.includes('r')?[]:L.filter(x=>sperret(x)==='usikker'&&plan(x,D.get(x.id)||{},K));
    return{...ut,klipp:{n:kl.length,b:sum(kl,x=>x.b)},stjerne:{n:st.length,b:sum(st,x=>x.b)},kan:{n:N.length,b:sum(N,q=>q.x.b-q.b)},venter:{n:V.length,svar:sum(V,x=>lest.usikre(x))},hele:{n:H.length,f:[...'kpd'].filter(c=>H.some(x=>mangler(x,K).includes(c))).join('')},fritt:s.fritt,antall:s.antall,lest:L.length}};
  /* ---------- Den nye filen ---------- */
  const graa=async(f,t,tmp,stopp)=>{try{await kjor(exe,['-hide_banner','-y','-v','error','-threads','2','-ss',Math.max(0,t).toFixed(3),'-i',f,'-map','0:v:0','-frames:v','1','-vf','scale=64:36,format=gray','-f','rawvideo',tmp],6e4,{stopp});const b=await P.readFile(tmp);return b.length===2304?b:null}catch(e){if(stopp.aborted)throw e;return null}finally{await P.rm(tmp,{force:true})}},
    likt=(a,b)=>{let n=0;for(let i=0;i<a.length;i++)n+=Math.abs(a[i]-b[i]);return n/a.length<14},
    // Nærmeste hele bilde før t. Bare der kan videoen klippes uten å kodes på nytt.
    hel=async(f,t,tmp,stopp)=>{if(t<=0)return 0;await kjor(exe,['-hide_banner','-y','-v','error','-ss',t.toFixed(3),'-noaccurate_seek','-i',f,'-map','0:v:0','-c','copy','-frames:v','1','-copyts','-f','framecrc',tmp],6e4,{stopp});const s=await P.readFile(tmp,'utf8').finally(()=>P.rm(tmp,{force:true})),b=/#tb 0: (\d+)\/(\d+)/.exec(s),m=/^0,\s*-?\d+,\s*(-?\d+),/m.exec(s),k=b&&m?m[1]*b[1]/b[2]:NaN;if(!tall(k)||k>t+.1||k<t-60)throw Error('no whole picture near '+Math.round(t)+' s');return Math.max(0,k)},
    spor=async f=>{const t=await kjor(exe,['-hide_banner','-v','info','-i',f,'-map','0','-c','copy','-t','0.1','-f','null','-'],6e4);return new Set([...String(t).split(/^Output /m)[0].matchAll(/^\s*Stream #0:(\d+)/gm)].map(m=>m[1])).size},
    skjot=async(f,ut,B,stopp,navn=[])=>{const tmp=ut+'.txt',n="'"+f.replaceAll('\\','/').replaceAll("'","'\\''")+"'";await P.writeFile(tmp,'ffconcat version 1.0\n'+B.map(([a,b])=>`file ${n}\ninpoint ${(a?a+FOR:0).toFixed(6)}\noutpoint ${b.toFixed(6)}\n`).join(''));
      try{await kjor(exe,['-hide_banner','-n','-v','error','-f','concat','-safe','0','-i',tmp,'-map','0','-c','copy',...navn.flatMap((n,i)=>['-metadata:s:a:'+i,'handler_name='+n]),'-movflags','+faststart',ut],36e5,{stopp})}finally{await P.rm(tmp,{force:true})}},
    paaDisken=async f=>{const h=await P.open(f,'r+');try{await h.sync()}finally{await h.close()}};
  // Bitene i filen begynner på et hele bilde, så de er litt lengre enn det som er bedt om. Naboer som da overlapper, blir én.
  const bitFor=async(x,I,tmp,stopp)=>{const ut=[];for(const[a,b]of tilFil(x,I)){const k=await hel(x.f,a,tmp,stopp),f=ut.at(-1);if(f&&k<=f[1]+.05)f[1]=Math.max(f[1],b);else ut.push([k,Math.min(x.l,b)])}return ut};
  // Kameraet har sine egne hele bilder. Hver bit av det begynner litt før, og biten foran slutter tilsvarende før, så det følger spillet hele veien.
  const kamFor=async(x,B,tmp,stopp)=>{const l=await filmLengde(x.k)||0,ut=[];let p=0,ka=0;for(const[a,b]of B){const c0=Math.max(0,a-x.ka),c1=Math.min(l,b-x.ka),pos=p;p+=b-a;if(c1-c0<1)continue;const k=await hel(x.k,c0,tmp,stopp),for0=pos+(c0-(a-x.ka)),f=ut.at(-1);if(!f)ka=for0-(c0-k);else{f[1]-=c0-k;if(f[1]-f[0]<.5)throw Error('the camera can’t be cut here')}ut.push([k,c1])}return{B:ut,ka:Math.round(ka*1e3)/1e3}};
  // Lengden, sporene og et bilde fra hver bit må stemme med den gamle filen.
  const sjekkFil=async(gml,ny,B,tmp,stopp)=>{const l=await filmLengde(ny),skal=lengde(B);if(!tall(l)||Math.abs(l-skal)>3)throw Error(`the new file is ${l} s, not ${skal.toFixed(1)} s`);if(await spor(ny)!==await spor(gml))throw Error('a track is missing in the new file');
    let p=0;for(const[i,[a,b]]of B.entries()){for(const t of[...(i?[]:[0]),(b-a)/2,...(i===B.length-1?[Math.max(0,b-a-.5)]:[])]){const u=await graa(ny,p+t,tmp,stopp),v=await graa(gml,a+t,tmp,stopp);if(!u||!v||!likt(u,v))throw Error(`the picture at ${Math.round(p+t)} s isn’t the same`)}p+=b-a}};
  const bildefil=(id,t)=>path.join(BILDER,id,Math.round(t*10)+'.jpg');
  // Sidene til karakterer og relics, og stedet hvert tall sto, i full størrelse, når det ikke blir med i den nye filen.
  const sidene=async(x,I,stopp)=>{for(const t of lest.bildetider?.(x.id)||[]){if(I.some(([a,b])=>t>=a&&t<=b))continue;const[n]=tilFil(x,[[t,t+.02]]),f=bildefil(x.id,t);if(!n||await P.access(f).then(()=>true,()=>false))continue;await P.mkdir(path.dirname(f),{recursive:true});try{await kjor(exe,['-hide_banner','-y','-v','error','-threads','2','-ss',n[0].toFixed(2),'-i',x.f,'-map','0:v:0','-frames:v','1','-q:v','3',f+'.ny.jpg'],6e4,{stopp});await P.rename(f+'.ny.jpg',f)}finally{await P.rm(f+'.ny.jpg',{force:true})}}};
  const nyttNavn=async f=>{const b=f.replace(/( kept( \d+)?)?\.mp4$/i,'');for(let i=1;i<99;i++){const n=`${b} kept${i>1?' '+i:''}.mp4`,k=n.replace(/\.mp4$/,' camera.mp4');let opptatt=false;for(const g of[n,k])if(delt({id:''},g)||await P.access(g).then(()=>true,e=>{if(e.code==='ENOENT')return false;throw e}))opptatt=true;if(!opptatt)return[n,k]}throw Error('no free name')};
  // Feltene på raden som følger tiden i filen.
  const flytt=(x,B)=>{const ut={},r=v=>Math.round(v*100)/100,F=[];let p=0;for(const[a,b]of B){F.push([a,b,p]);p+=b-a}const biter=(L,min)=>F.flatMap(([a,b,p])=>L.filter(h=>h[1]>a&&h[0]<b).map(([f,t,...v])=>[r(Math.max(a,f)-a+p),r(Math.min(b,t)-a+p),...v])).filter(h=>h[1]-h[0]>=min);
    ut.m=(x.m||[]).flatMap(t=>F.filter(([a,b])=>t>=a&&t<=b).map(([a,,p])=>Math.round(t-a+p)));for(const[k,min]of[['sp',.5],['pa',5],['pu',5]])if(x[k])ut[k]=biter(x[k],min);
    if(x.vindu)ut.vindu=F.flatMap(([a,b,p])=>{const i=Math.max(0,x.vindu.findLastIndex(v=>v[0]<=a));return x.vindu.slice(i).filter((v,j)=>!j||v[0]<b).map(([t,...v])=>[r(Math.max(a,t)-a+p),...v])});return ut};
  /* ---------- Jobben ---------- */
  let gjort=0,gaarNaa=false;const merke=K=>K||'0',navn='rydd';
  const jobb={navn,stille:false,etter:['les','kamp','side','utsnitt','bilde','pause'],
    async finn(){if(!gaarNaa&&(husk().naa||husk().slett.length)){if(!opptatt())await rest().catch(e=>logg('cleanup: '+e.message))}const K=valg();if(K===null||K.includes('r')){gjort=0;return[]}const M=new Map,L=[];
      for(const q of kandidater(K)){const m=path.dirname(q.x.f);if(!M.has(m))M.set(m,await paaDisk(q.x)?await ledig(m).catch(()=>0):0);if(M.get(m)>=q.b*1.15+GB/2||!q.I.length&&M.get(m)>0)L.push(q)}
      if(!L.length)gjort=0;return L.map(({x})=>({for:x.id,v:merke(K),omigjen:3,vis:{n:x.n,s:x.s,nr:gjort+1,av:gjort+L.length}}))},
    async kjor(j,o){await klar();gaarNaa=true;try{await rest();await rydd1(j,o)}finally{gaarNaa=false}}};
  async function rydd1(j,{stopp,pst}){
      const hent=()=>{const x=liste().find(x=>x.id===j.for),K=valg();if(!x||K===null||merke(K)!==String(j.v)||sperret(x))return null;const D=lest.deler([x]).get(x.id),I=D&&plan(x,D,K);return I?{x,D,I,K}:null};
      const q=hent();if(!q)return;const{x,D,K}=q,tmp=path.join(ROT,`rydd-${x.id}.tmp`),av=()=>{if(stopp.aborted)throw Error('AVBRUTT')},
        // Alt må fortsatt stemme, og økta må være den samme som da vi begynte.
        samme=()=>{const n=hent();return!!n&&n.x.f===x.f&&n.x.k===x.k&&n.x.b===x.b&&JSON.stringify(n.I)===JSON.stringify(q.I)},gaar=()=>{av();if(opptatt()||!samme())throw Error('AVBRUTT')};
      const for0=deler(x,D),borte=ku=>{const e=ku?deler({...x,ku,l:lengde(ku),b:x.b*lengde(ku)/Math.max(1,x.l)},D):{k:0,p:0,d:0,r:0};return Object.fromEntries(Object.keys(for0).map(k=>[k,Math.round(Math.max(0,for0[k]-e[k]))]))};
      const slutt=async n=>{await fullfor(n);gjort++;logg(`cleaned up a session, ${Math.round(n.fritt/1e6)} MB freed`);status()};
      if(!q.I.length){await sidene(x,[],stopp);av();if(opptatt()||!samme())return;const n={id:x.id,helt:1,f:x.f,...(x.k?{k:x.k}:{}),fritt:x.b,borte:borte(null),forste:!x.ku};lagre({naa:n});ved?.('journal');try{skriv(liste().filter(y=>y!==liste().find(z=>z.id===x.id)))}catch(e){lagre({naa:null});throw e}ved?.('rad');await borteBilde(x.id,true);return slutt(n)}
      if(await ledig(path.dirname(x.f))<x.b*lengde(q.I)/x.l*1.15+GB/2)throw Error('ENOSPC: no room for the new file');
      const B=await bitFor(x,q.I,tmp,stopp),KB=x.k&&await P.access(x.k).then(()=>true,()=>false)?await kamFor(x,B,tmp,stopp):null;pst(5);
      const[ny,nyk]=await nyttNavn(x.f),harKam=!!KB?.B.length,n={id:x.id,f:x.f,...(x.k?{k:x.k}:{}),ny,...(harKam?{nyk}:{}),forste:!x.ku};lagre({naa:n});let ferdig=false;
      try{
        ved?.('journal');await skjot(x.f,ny,B,stopp,x.spor?.length>1?['All',...x.spor]:x.spor||[]);pst(40);ved?.('video');if(harKam)await skjot(x.k,nyk,KB.B,stopp);pst(50);ved?.('kamera');
        await sjekkFil(x.f,ny,B,tmp,stopp);if(harKam)await sjekkFil(x.k,nyk,KB.B,tmp,stopp);pst(75);await paaDisken(ny);if(harKam)await paaDisken(nyk);ved?.('sjekket');
        const ku=fraFil(x,B).map(([a,b])=>[Math.round(a*1e3)/1e3,Math.round(b*1e3)/1e3]);await sidene(x,ku,stopp);pst(95);ved?.('bilder');
        const b=(await P.stat(ny)).size+(harKam?(await P.stat(nyk)).size:0);if(b>=x.b)throw Error('the new file isn’t smaller');
        gaar();Object.assign(n,{fritt:x.b-b,borte:borte(ku)});lagre({naa:n});
        // Fra denne linjen gjelder den nye filen. Alt før den lar seg ta tilbake, og alt etter den gjøres ferdig.
        skriv(liste().map(y=>{if(y.id!==x.id)return y;const r={...y,...flytt(y,B),f:ny,l:Math.round(lengde(ku)*100)/100,l0:y.l0||y.l,b0:y.b0||y.b,b,ku,kv:[...K].join('')};if(harKam){r.k=nyk;r.ka=KB.ka}else for(const k of['k','ka','ks','kb','kp'])delete r[k];return r}));ferdig=true;ved?.('rad');
      }catch(e){if(!ferdig&&!e.strom){for(const f of[ny,nyk])await P.rm(f,{force:true,maxRetries:3}).catch(()=>{});lagre({naa:null})}/* Fikk økta en stjerne, eller ble den åpnet imens, er det ikke en feil. */if(e.message==='AVBRUTT'&&!stopp.aborted)return;throw e}
      await borteBiter(x.id);await slutt(n)}
  return{jobb,rest,info,bildefil,glem:id=>P.rm(path.join(BILDER,id),{recursive:true,force:true}).catch(()=>{}),samle}};
Object.assign(module.exports,{bitene,tilFil,fraFil});
