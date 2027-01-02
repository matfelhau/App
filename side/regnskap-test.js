// Game Market: regnskapet. Tusenvis av tilfeldige handler, lån, fond, utbytte, Automatic og Company, og et eget regnskap ved siden av som skal gi det samme. Så hver feil som er funnet, for seg.
// Kjør etter build.py: node side/regnskap-test.js [frø]. Med 0 som frø kjøres bare feilene for seg. Alt er oppdiktet, og alle filer er i minnet.
require('./testhjelp.js').raskKlokke('regnskap-test.js');
const felles=require('./testhjelp.js').les('utbytte-test.js'),kutt=felles.indexOf('await Promise.all([\n'),AsyncF=Object.getPrototypeOf(async()=>{}).constructor;
const kode=felles.slice(0,kutt).replace('(async()=>{const b','const b')+String.raw`
const lukk=p=>p.context().close(),L0='2027-01-03',MY={mynt:{d:'2026-12-01',l:L0,u:{},ut:'2027-01-11',sett:{u:'2099-01-01',n:7}}},M=[[T('2027-01-02'),'Alfa',10,30],[T('2027-01-02','13:00'),'Beta',4,30]];
const ny=(til,o={})=>data(til,{market:structuredClone(M),...MY,...o});
const S=p=>p.e("(K=>({u:ubrukt(),v:verdi(K),g:bnkGjeld(),kv:store.mkvitt||0,e:Object.fromEntries([...new Set(handler().map(h=>h[1]))].map(g=>[g,eier(g)])),p:Object.fromEntries([...K.keys()].map(g=>[g,naa(K,g)])),n:store.market.length}))(kurser())");
/* ---------- Det egne regnskapet, regnet rett fra filen ---------- */
const sum=L=>L.reduce((a,b)=>a+b,0);
function regnskap(s){
  let c=1000+(s.mkvitt||0);for(const u of Object.values(s.mynt?.u||{}))c+=sum(u.d);
  for(const[,,n,pris,grunn]of s.market||[])c+=grunn?.[0]==='u'&&!n?pris:-n*pris;
  for(const b of s.firma?.b||[]){c-=sum(b.l.map(x=>x[1]));c+=sum(Object.values(b.i||{}).map(x=>x[1]));if(b.s)c+=b.s[1]}
  for(const h of s.firma?.h||[])c-=h[1];for(const a of s.firma?.a||[]){c-=a.m+sum(Object.values(a.l||{}).map(x=>x[1]));if(a.ut)c+=a.ut[1]}
  for(const l of s.laan?.L||[])c+=l.k-sum(l.R.filter(r=>r[2]!=='r').map(r=>r[1]));c-=sum((s.laan?.B?.R||[]).filter(r=>r[2]==='l').map(r=>r[1]));c+=sum((s.laan?.g||[]).map(x=>x[1]));return c;
}
// Rader som aldri kan finnes to ganger.
const dobbelt=s=>{const N=[...(s.market||[]).filter(h=>/^[ux]\d/.test(h[4]||'')).map(h=>h[1]+'|'+h[4]),...(s.laan?.L||[]).map(l=>'l'+l.t),...(s.laan?.L||[]).flatMap(l=>{const m={};for(const r of l.R)if(r[2]==='r')m[r[0]+'|'+r[1]]=(m[r[0]+'|'+r[1]]||0)+1;return[]})];const S=Object.values(s.samme||{});/* to spill som ble ett, hadde hver sin rad */return N.filter((x,i)=>N.slice(0,i).filter(y=>y===x).length>S.filter(n=>x.startsWith(n+'|')).length)};
/* ---------- Musikken ---------- */
// To artister som høres hver dag, og en som bare høres av og til. hva er et tall fra 0 til 1 for hver sang.
const LYTT=[['Glass Summer','Velvet Harbor',200,'One'],['Slow Neon','Velvet Harbor',200,'Two'],['Night Seat','Nora Lune',180,''],['Copper Sky','Paper Satellites',190,'']],ly=hva=>{const L=[];let s=13*3600;LYTT.forEach((x,i)=>{for(let j=Math.floor(hva(i)*4);j>0;j--){L.push(i,s,x[2]);s+=x[2]+5}});return L};
/* ---------- Det som vises ---------- */
// Det samme tallet på hver side: lommeboken, Your coins, Leaderboard, Pay, Dividends og siden for hvert spill.
const vis=tatt=>{
  const K=kurser(),B=document.createElement('div'),ut=[],lik=(n,...L)=>{if(new Set(L).size>1)ut.push([n,...L])},t=s=>{const e=B.querySelector(s);return e?e.textContent.replace(/\s+/g,' ').trim():'mangler'},alle=s=>[...B.querySelectorAll(s)].map(e=>e.textContent.trim()),tall=x=>+x.replace(/[^\d.−-]/g,'').replace('−','-');
  const loSum=()=>{const m=mandag(Date.now());return add(Array.from({length:7},(_,j)=>pluss(m,j)).filter(k=>loPaa(k)&&until(k)<=0).map(k=>loTimer(k)*store.mynt.u[m].b))},F=[mvis,cnDel,gmsMeny,ldrV];gmsMeny='lom';B.innerHTML=gmsLomme(K,[]);const[bruk,alt]=alle('.gmsv b'),R=alle('.gmsx>div>b'),andeler=R[1];lik('lommeboken',bruk,mtal(Math.floor(ubrukt()+1e-6)));
  const V={};for(const[v,d]of[['c','s'],['c','j'],['c','u'],['l','']]){mvis=v;cnDel=d||'s';ldrV='alt';const M=marked();B.innerHTML=Array.isArray(M)?M.join(''):M;const k=alle('.kp .v b');lik('To spend på '+v+d,bruk,k[0]);lik('In all på '+v+d,alt,k[2]);if(andeler)lik('In shares på '+v+d,tall(andeler.split(' ')[0]),tall(k[1]));
    if(v==='l')lik('Leaderboard',alt,t('.ldrr.du .ldrv').replace(/in all$/,'').trim());
    if(d==='s'){const E=[...new Set(handler().map(h=>h[1]))].filter(g=>eier(g)>0);lik('radene',E.length,B.querySelectorAll('.cnet>tbody:not(.cnso)>tr').length)}
    if(d==='j'&&B.querySelector('.lonr')){const P=t('.pris'),du=[...B.querySelectorAll('.lonr')].find(e=>e.querySelector('b.el')?.textContent==='You')?.querySelector(':scope>b').textContent;lik('lønnen for deg',P,du);V.lonn=P;V.uka='+'+mtal(myUka())}
    if(d==='u'){const sum=t('.ubn.sum strong');if(sum!=='mangler'){const L=alle('.ubn:not(.sum) strong').map(tall);lik('utbyttet er summen av radene',tall(sum),Math.round(add(L)*10)/10>=100?tall(utbTall(add(L))):Math.round(add(L)*10)/10);for(const e of B.querySelectorAll('.ubn:not(.sum)')){const g=e.dataset.id,D=document.createElement('div');D.innerHTML=utbDel(K,g);if(D.firstChild||eier(g)>0)lik('utbyttet for '+g,e.querySelector('strong').textContent+' coins',D.querySelector('.tr b')?.textContent)}}
      const S=t('.pris');if(S!=='mangler'||handler().some(utbRad))lik('utbytte til nå',S,utbTall(add(handler().filter(h=>/^u/.test(h[4]||'')).map(h=>h[5]??h[3]))))}}
  // Det du har tjent, står når timene bak slettes. Da viser Pay bare det som er igjen den uken.
  if(V.lonn&&V.uka&&!(tatt===mandag(Date.now())&&loSum()<=myUka()+.01))lik('lønnen denne uken',V.lonn,V.uka);
  [mvis,cnDel,gmsMeny,ldrV]=F;return ut.slice(0,4);
};
/* ---------- Tilfeldige handler ---------- */
// Renten som forfalt etter en eldre kopi, trekkes når siden åpnes.
const rente=s=>(s.laan?.L||[]).reduce((n,l)=>n+(l.R||[]).length,0);
const FRØ=process.argv[2]==="0"?[]:process.argv[2]?[+process.argv[2]]:[1,2,3,4];
async function runde(frø,start,dager){let sist='';if(process.env.DAGER)dager=+process.env.DAGER;
  let s=frø*7919+13;const r=()=>(s=(s*1103515245+12345)%2147483648)/2147483648,velg=L=>L[Math.floor(r()*L.length)];
  const d=data(pl(start,0),{spill:()=>.5+r(),mkvitt:9000*(1+frø%4),mynt:{d:pl(start,-20),l:pl(start,-19),ms:pl(start,-19),u:{},ut:'',sett:{u:'2099-01-01',n:9}}});d.lytt=structuredClone(LYTT);for(const k in d.days){d.days[k].a.Delta=k<pl(start,-3)?20:5;if(k>pl(start,-25))d.days[k].ly=ly(i=>i===3?r()*.6:r()+.25)}d.apps.Delta={c:'Spill'};d.market=[[T(pl(start,-10)),'Alfa',8,20],[T(pl(start,-10),'13:00'),'YouTube',3,12]];d.firma={n:'X',b:[{id:'a',g:'Alfa',k:'kafe',n:'Alfa Café',f:0,p:0,l:[[T(pl(start,-9)),1000]],i:{}},{id:'b',g:'Beta',k:'arena',n:'Beta Arena',f:1,p:1,l:[[T(pl(start,-9),'13:00'),1000]],i:{}}],h:[],a:[]};d.fond=[{id:'f1',n:'Mix',t:T(pl(start,-8)),S:[{t:T(pl(start,-8)),u:{Beta:.4,Gamma:.6}}]}];
  // Settes inn én gang per side. Tegningen er slått av, for her er det bare tallene.
  const KODE=('('+(()=>{tegnAlt=tegnRolig=()=>{};globalThis.R0={dag:(k,g,m,ly)=>{const a={};for(const[n,x]of Object.entries({YouTube:20,Delta:5,Alfa:12,Beta:20,Gamma:15,[g]:m}))a[sammeSom(n)]=(a[sammeSom(n)]||0)+x;store.lytt||=[];while(store.lytt.length<4)store.lytt.push(structuredClone(window.LYTT0[store.lytt.length]));store.days[k]={a,h:Array(24).fill(0),ai:[],...(ly.length?{ly}:{})};lyNr++;kurser();R0.null()},null:()=>{utbSist=selgSist=knSist=krSist=bnkSist=mxSist=inSist=0;utbSjekk();selgSjekk();krSjekk();bnkSjekk();indeksSjekk()},vis:VISKODE,/* Send bare delene som regnskap(), dobbelt() og sammenligningene under leser. */ta:()=>(kurser(),{s:(({market,laan,firma,mkvitt,mynt,samme})=>({market,laan,firma,mkvitt,mynt,samme}))(store),u:ubrukt(),v:verdi(kurser()),e:[...new Set(handler().map(h=>h[1]))].map(g=>[g,eier(g)])}),H:{
        kjop:({K,G,g,e,U,b,c})=>{hnVis=b<.7?'c':'s';hnDelv=0;hnC=10+Math.floor(c*c*Math.max(20,U*1.2));antall=1+Math.floor(c*12);hnG=g;HNDO.mkjop();return'handel'},
        selg:({K,G,g,e,U,b,c})=>{if(!e)return'';hnVis=b<.7?'c':'s';hnDelv=[0,.25,.5][Math.floor(c*3)];hnC=10+Math.floor(c*200);antall=1+Math.floor(b*5);hnG=e;HNDO.mselg();return'handel'},
        maks:({K,G,g,e,U,b,c})=>{hnVis='c';hnDelv=b<.6?.25:b<.9?.5:1;hnG=g;HNDO.mkjop();return'handel'},salgalt:({K,G,g,e,U,b,c})=>{if(!e)return'';hnVis='c';hnDelv=1;hnG=e;HNDO.mselg();return'handel'},
        dobbel:({K,G,g,e,U,b,c})=>{hnVis='c';hnDelv=0;hnC=20;hnG=g;HNDO.mkjop();HNDO.mkjop();return'handel'},
        laan:({K,G,g,e,U,b,c})=>{const m=bnkMaks(K);if(m<BNK.MIN)return'';const x=G.filter(q=>catOf(q)==='Spill');bnkTa(x[Math.floor(b*x.length)],Math.max(50,Math.floor(m*(.1+c*.4)/50)*50));return'handel'},
        betal:({K,G,g,e,U,b,c})=>{if(!bnkNaa())return'';BNKDO.bnkbetal();return'handel'},
        bygg:({K,G,g,e,U,b,c})=>{const P=[...Array(GM.FI.TOMT[fiHk()-1]).keys()].filter(p=>!fiLev().some(b=>b.p===p)),Q=G.filter(q=>catOf(q)==='Spill'&&!fiLev().some(b=>b.g===q));if(!P.length||!Q.length)return'';fiV={v:'by',p:P[0],g:Q[0],k:'kafe',n:'X',f:0};FIDO.fikjop();return'firma'},
        opp:({K,G,g,e,U,b,c})=>{const x=fiLev();if(!x.length)return'';fiV={v:'b',id:x[0].id};FIDO.fiopp(x[Math.floor(b*x.length)].id);return'firma'},hk:({K,G,g,e,U,b,c})=>{FIDO.fihk();return'firma'},
        selgb:({K,G,g,e,U,b,c})=>{const x=fiLev();if(!x.length)return'';FIDO.fiselg(x[Math.floor(b*x.length)].id);return'firma'},
        ansett:({K,G,g,e,U,b,c})=>{const x=FIFOLK.filter(i=>!fiFolk().some(a=>a.id===i));fiV={v:'folk',id:x[Math.floor(b*x.length)],m:[100,500,1000][Math.floor(c*3)]};FIDO.fiansett();return'firma'},slutt:({K,G,g,e,U,b,c})=>{const x=fiFolk();if(!x.length)return'';FIDO.fislutt(x[Math.floor(b*x.length)].id);return'handel'},
        tikk:({K,G,g,e,U,b,c})=>{R0.null();return'tikk'},
        grense:({K,G,g,e,U,b,c})=>{const q=e||g,opp=c<.5;store[opp?'selgved':b<.5?'selgved':'kjopved']={[q]:{p:kr3(naa(K,q)*(opp?1.03:.97)),...(opp||b<.5?{opp}:{e:'c',n:30}),t:Date.now()}};delete store.autosist;return'tikk'},
        regel:({K,G,g,e,U,b,c})=>{store.kjopregel={[g]:[{e:'c',n:5+Math.floor(c*60),naar:b<.5?'tid':'maya',dg:[1,2,3,4,5,6,7],kl:['11:00','15:00','19:00'],luk:'kjop',h:15,maks:6,hold:0,p:0,m:0,d:'',s:0,sist:0,td:key(Date.now()),tk:klok(Date.now()),k:0,kd:'',mk:''}]};return'tikk'},
        slett:({K,g,b})=>{if(fnEr(g)||inEr(g)||b<.6)return'';const u=ubrukt(),ut=-handler().filter(h=>h[1]===g).reduce((x,h)=>x+mkBelop(h),0),før=structuredClone(store);mkSplitt(()=>slettMaalt(store,[g]));save();const etter=structuredClone(store);undone=()=>{store=medNytt(før,etter,store);cur=null;lyNr++};undone.salg=ubrukt()>u+1e-6;const L=fiL('b').filter(x=>x.s&&!x.g);R0.slett=Math.max(u,u+ut)+add(L.map(x=>x.s[1]));return'slett'},
        lukkfond:({K,G,g,e,U,b,c})=>{const f=fnLev()[0];if(!f||c<.4)return'';inValgt='fond:'+f.id;DO.fnslett?.();return'handel'},fond:({K,G,g,e,U,b,c})=>{if(fnLev().length)return'';store.fond=[...store.fond||[],{id:'f'+Date.now().toString(36),n:'Ny',t:Date.now(),S:[{t:Date.now(),u:{Alfa:.3,Gamma:.7}}]}];return'fond'},
        musikk:({K,b,c})=>{const M=[...K.keys()].filter(q=>(mxEr(q)||q==='ind:musikk')&&naa(K,q)>0&&!knBorte(K,q));if(!M.length||ubrukt()<20)return'';hnVis='c';hnDelv=0;hnC=10+Math.floor(c*200);hnG=M[Math.floor(b*M.length)];HNDO.mkjop();return'handel'},
        musikkut:({K,b,c})=>{const M=[...new Set(handler().map(h=>h[1]))].filter(q=>(mxEr(q)||q==='ind:musikk')&&eier(q)>0);if(!M.length)return'';hnVis='c';hnDelv=[.25,.5,1][Math.floor(c*3)];hnG=M[Math.floor(b*M.length)];HNDO.mselg();return'handel'},
        slettmusikk:({K,c})=>{if(c<.6||!Object.keys(mxAlle()).length)return'';R0.vent=verdi(K)-add([...new Set(handler().map(h=>h[1]))].filter(mxEr).map(q=>eier(q)*naa(K,q)))-add(handler().filter(h=>mxEr(h[1])).map(mkBelop));LYDO.lyslett();return'slettmusikk'},
        sammen:({K,c})=>{if(c<.5||store.samme?.Delta||!has(store.apps,'Delta'))return'';const x=n=>({m:n,n,k:[],min:9,id:n});R0.vent=fiVerdi(K);slaaSammen(x('Delta'),x('Gamma'));return'sammen'},
        kopi:({b,c})=>{if(!R0.kopi||c<.4)return'';store=JSON.parse(R0.kopi);cur=null;return'kopi'},nystart:({c})=>{if(c<.85)return'';store=tomStore(store);store.apps={Alfa:{c:'Spill'},Beta:{c:'Spill'},Gamma:{c:'Spill'},Delta:{c:'Spill'}};store.lytt=[];cur=null;R0.dag(key(Date.now()),'Alfa',60,[]);return'nystart'},
        spill:({K,G,g,e,U,b,c})=>{day(Date.now()).a[g]=(day(Date.now()).a[g]||0)+Math.floor(c*40);dirty=true;return'spill'},angre:({K,G,g,e,U,b,c})=>{if(!undone)return'';R0.kopi||=JSON.stringify(store);const f=undone;undone=null;f();save();return'angre'},last:({K,G,g,e,U,b,c})=>{return'last'}},gjor:(hva,a,b,c)=>{const K=kurser(),G=[...K.keys()].filter(g=>naa(K,g)>0&&!knBorte(K,g)),E=[...new Set(handler().map(h=>h[1]))].filter(x=>eier(x)>0);bsLaas=null;if(!['angre','tikk'].includes(hva))undone=null;return R0.H[hva]({K,G,g:G[Math.floor(a*G.length)],e:E[Math.floor(a*E.length)],U:ubrukt(),b,c})}}})+')();1').replace('VISKODE',()=>vis.toString()).replace('globalThis.R0=',()=>'globalThis.LYTT0='+JSON.stringify(LYTT)+';globalThis.R0=');
  let urørt=null,tatt='',k=start,kl=T(start,'10:00'),p=await apne(d,kl),n=0;const ta=()=>p.evaluate(()=>R0.ta()),feilL=[],tell={},hendt=(hva,x)=>{if(feilL.length<6)feilL.push([frø,k,n,hva,x])};
  await p.e(KODE);
  for(let dag=0;dag<dager;dag++){
    require('./testhjelp.js').framme('frø '+frø+', dag '+dag);
    for(let i=0;i<16;i++){
      if(i===12&&r()<.3)kl=Math.max(kl,T(k,'23:20'));kl+=Math.floor(r()*45*6e4)+1e3;await p.clock.setSystemTime(kl);const før=await ta();
      const etter=['slett','slettmusikk','sammen','lukkfond','bygg','opp','hk','selgb','slutt','ansett'].includes(sist)&&r()<.5,hva=etter?velg(['angre','angre','tikk']):velg(['kjop','kjop','kjop','selg','selg','selg','maks','salgalt','laan','betal','bygg','opp','hk','selgb','ansett','slutt','tikk','tikk','grense','regel','lukkfond','fond','last','spill','dobbel','angre','slett','musikk','musikk','musikk','musikkut','musikkut','slettmusikk','sammen','kopi','nystart']),a=r(),b=r(),c=r();
      let slag=await p.evaluate(x=>R0.gjor(...x),[hva,a,b,c]);n++;tell[hva]=(tell[hva]||0)+(slag?1:0);if(slag&&hva!=='tikk')sist=hva;
      if(slag==='last'){await p.clock.runFor(1500);const st=await p.e('store');await lukk(p);p=await apne(st,kl);await p.e(KODE)}
      const et=await ta(),R=regnskap(et.s);
      if(!nær(R,et.u,.001))hendt(hva+': saldoen er ikke summen av radene',[R,et.u]);if(et.u<-1e-6&&før.u>=-1e-6)hendt(hva+': saldoen under null',[før.u,et.u]);
      if(et.e.some(x=>x[1]<0))hendt(hva+': færre andeler enn null',et.e);const D=dobbelt(et.s);if(D.length)hendt(hva+': samme rad to ganger',D);
      const nyL=!!et.s.laan?.B&&!før.s.laan?.B;if(slag==='handel'&&!nyL&&!nær(et.v,før.v,.35+før.v*2e-5))hendt(hva+': en handel endret det du har i alt',[før.v,et.v]);
      if(slag==='last'&&(!nær(et.u,før.u,.01)&&et.s.market.length===før.s.market.length&&rente(et.s)===rente(før.s)))hendt('åpnet på nytt: annen saldo',[før.u,et.u]);
      if(slag==='slett'||slag==='slettmusikk'||slag==='kopi')tatt=mandagAv(new Date(kl+36e5).toISOString().slice(0,10));if(slag==='slett'||slag==='slettmusikk'||slag==='sammen')urørt=før;if(slag==='angre'&&urørt&&(!nær(et.u,urørt.u,.01)||JSON.stringify(et.e.filter(x=>x[1]))!==JSON.stringify(urørt.e.filter(x=>x[1]))))hendt('angret, men ikke som før',[urørt.u,et.u,urørt.e,et.e]);if(slag&&!['slett','slettmusikk','sammen'].includes(slag))urørt=null;
      // De som jobber for deg, regnes på nytt fra de nye prisene, så det de har kan bli litt annerledes.
      if(slag==='sammen'){const[a,b]=JSON.parse(await p.e('JSON.stringify([R0.vent,fiVerdi(kurser())])'));if(!nær(et.v-b,før.v-a,.35+før.v*2e-5))hendt('slått sammen: annen verdi',[før.v,et.v,a,b])}
      if(slag==='slettmusikk'){const m=JSON.parse(await p.e("JSON.stringify([R0.vent,store.mkvitt||0])"));if(!nær(et.v,m[0]+(et.s.mkvitt||0)-(før.s.mkvitt||0),.35+før.v*2e-5))hendt('slettet musikken: resten er verdt noe annet',[før.v,m[0],et.v,før.s.mkvitt,et.s.mkvitt])}
      const V=i%4===1?await p.evaluate(t=>R0.vis(t),tatt):[];if(V.length)hendt(hva+': samme tall vist ulikt',V);
      if(slag==='slett'){const m=await p.evaluate(()=>R0.slett);if(et.u>m+.01)hendt('slettet et spill og fikk coins for det',[før.u,et.u,m])}else if(!['slettmusikk','sammen','kopi','nystart','angre'].includes(slag)&&before(før.s,et.s))hendt(hva+': en gammel rad er endret',before(før.s,et.s));
    }
    // Neste dag. Av og til er PC-en av noen uker, og av og til står klokka feil et øyeblikk.
    const x=r(),hopp=x<.04?10+Math.floor(r()*20):x<.1?3:1;if(r()<.1){await p.clock.setSystemTime(kl-Math.floor(1+r()*40)*864e5);await p.evaluate(()=>R0.null());await p.clock.setSystemTime(kl);const s=await ta();if(s.u<-1e-6||!nær(s.u,regnskap(s.s),.001)||dobbelt(s.s).length)hendt('klokka fram og tilbake',[s.u,regnskap(s.s),dobbelt(s.s)])}
    k=pl(k,hopp);kl=T(k,'07:00');const M0=[velg(['Alfa','Beta','Gamma']),Math.floor(r()*150)];await p.clock.setSystemTime(kl);const f=await ta();
    await p.evaluate(([k,g,m,l])=>R0.dag(k,g,m,l),[k,M0[0],20+M0[1],r()<.15?[]:ly(i=>i===3?r()*.6:r()+.25)]);
    const e=await ta();if(!nær(e.u,regnskap(e.s),.001)||e.u<-1e-6)hendt('ny dag',[e.u,regnskap(e.s)]);if(dobbelt(e.s).length)hendt('ny dag: samme rad to ganger',dobbelt(e.s));if(before(f.s,e.s))hendt('ny dag: en gammel rad er endret',before(f.s,e.s));
    for(const w in f.s.mynt.u)if(w<pl(mandagAv(k),-7)&&JSON.stringify(f.s.mynt.u[w])!==JSON.stringify(e.s.mynt.u[w]))hendt('gammel lønn er endret',[w,f.s.mynt.u[w],e.s.mynt.u[w]]);
    if(dag%5===4)await p.e("R0.kopi=JSON.stringify(store);1");
  }
  await lukk(p);return{n,feilL,tell};
}
const mandagAv=k=>{const d=new Date(k+'T12:00:00Z');return new Date(+d-((d.getUTCDay()+6)%7)*864e5).toISOString().slice(0,10)};
// Radene i markedet er bare lagt til. Angre av et fond tar bort den siste, og konkurs legges inn der den hører hjemme.
function before(a,b){const J=JSON.stringify,B=new Set((b.market||[]).map(J)),mangler=(a.market||[]).filter(h=>!B.has(J(h)));return mangler.length>1?mangler.slice(0,3):null}
const alt=[];for(const[i,f]of FRØ.entries()){const[st,dg]=[['2026-12-18',30],['2027-03-10',30],['2027-10-12',30],['2027-02-01',34]][(f-1)%4];alt.push(runde(f,st,dg).then(x=>{ok('frø '+f+' fra '+st+': '+x.n+' tilfeldige steg går opp',!x.feilL.length,x.feilL);return x}))}
const ut=await Promise.all(alt),tot={};for(const x of ut)for(const k in x.tell)tot[k]=(tot[k]||0)+x.tell[k];console.log('     '+Object.entries(tot).map(x=>x.join(' ')).join(', '));if(!process.argv[2])ok('alle slags handlinger er med',Object.values(tot).every(x=>x>0),tot);
if(!process.argv[2]||process.argv[2]==="0")await Promise.all([
async()=>{ // Slettes et annet spill mens du har et lån, får du ingen coins for det
  const p=await apne(ny('2027-01-11',{market:[...M,[T('2027-01-03'),'Gamma',1,30]]}),T('2027-01-11','20:00'));await p.e("bnkTa('Alfa',2500);1");const a=await S(p);await p.e("mkSplitt(()=>slettMaalt(store,['Gamma']));1");const e=await S(p);ok('lån, og så slettes et annet spill: ingen coins kommer til',e.kv===0&&nær(e.u,a.u+30,.01),[a.u,e.u,e.kv]);await lukk(p);
  // En regel som kjøpte tilbake i tid, eller en gevinst som gikk tapt igjen.
  const q=await apne(ny('2027-01-11',{market:[[T('2027-01-02'),'Gamma',10,30],[T('2027-01-03'),'Gamma',-10,130],[T('2027-01-04'),'Beta',10,180],[T('2027-01-05'),'Beta',-10,180],[T('2027-01-06'),'Gamma',10,130],[T('2027-01-07'),'Gamma',-10,30]]}),T('2027-01-11','20:00')),c=await S(q);await q.e("slettMaalt(store,['Gamma']);1");const f=await S(q);ok('en gevinst som var tapt igjen, kommer ikke tilbake når spillet slettes',f.u<=c.u+.01&&f.u>=0,[c.u,f.u,f.kv]);await lukk(q);
  const r=await apne(ny('2027-01-11',{market:[[T('2027-01-02'),'Gamma',10,30],[T('2027-01-03'),'Gamma',-10,130],[T('2027-01-04'),'Beta',10,180]]}),T('2027-01-11','20:00'));await r.e("slettMaalt(store,['Gamma']);1");const g=await S(r);ok('en gevinst du har brukt, blir fortsatt kvittert',g.kv>300&&g.u>=-1e-6,g);await lukk(r)},
async()=>{ // Utbytte som ble coins, står når prisene regnes på nytt
  const p=await apne(ny('2027-01-11',{market:[...M,[T('2027-01-11','06:00'),'Alfa',0,5,'u2027-01-11',5]]}),T('2027-01-11','20:00')),a=await S(p);await p.e("mkSplitt(()=>{for(const k in store.days)if(store.days[k].a.Alfa)store.days[k].a.Alfa*=.2});1");const e=await S(p);ok('utbytte i coins er det samme når to spill slås sammen eller tid slettes',nær(a.u,e.u,1e-6)&&nær(a.v,e.v,.05)&&e.e.Alfa>a.e.Alfa,[a,e]);await lukk(p)},
async()=>{ // Solgt en bedrift, Automatic bruker pengene, og så Undo
  for(const[f,firma]of[['selgb',{n:'X',b:[{id:'a',g:'Alfa',k:'kafe',n:'Alfa Café',f:0,p:0,l:[[T('2027-01-03'),1000]],i:{}}],h:[],a:[]}],['slutt',{n:'X',b:[],h:[],a:[{id:'otto',t:T('2027-01-03'),m:1000,l:{}}]}]]){
    const p=await apne(ny('2027-01-11',{firma,mkvitt:200}),T('2027-01-11','20:00'));await p.e(f==='selgb'?"FIDO.fiselg('a');1":"FIDO.fislutt('otto');1");const a=await S(p);await p.e("(K=>autoHandle('Gamma',Math.floor(ubrukt()/naa(K,'Gamma')),'t20:00',Date.now(),naa(K,'Gamma')))(kurser())");await p.e("{const f=undone;undone=null;f?.()}1");const e=await S(p);ok('Undo etter at Automatic brukte pengene: aldri under null ('+f+')',a.u>300&&e.u>=-1e-6,[a.u,e.u]);await lukk(p);
    const q=await apne(ny('2027-01-11',{firma,mkvitt:200}),T('2027-01-11','20:00')),c=await S(q);await q.e(f==='selgb'?"FIDO.fiselg('a');1":"FIDO.fislutt('otto');1");await q.e("undone();1");const g=await S(q);ok('Undo virker som før når ingenting er brukt ('+f+')',nær(c.u,g.u,1e-6)&&nær(c.v,g.v,.1),[c,g]);await lukk(q)}
  const p=await apne(ny('2027-01-11',{mkvitt:3000}),T('2027-01-11','20:00')),c=await S(p);await p.e("fiV={v:'by',p:0,g:'Alfa',k:'kafe',n:'X',f:0};FIDO.fikjop();autoHandle('Gamma',1,'t20:00',Date.now(),naa(kurser(),'Gamma'));1");ok('å bygge kan angres selv om Automatic kjøper imens',await p.e("!!undone")&&await p.e("undone();fiLev().length===0"),c);await lukk(p)},
async()=>{ // Klokka stilt tilbake og riktig igjen: Automatic ser ikke på dager den alt har sett på
  const alfa=(k,g)=>g==='Alfa'&&k==='2027-01-09'?16:g==='Alfa'?.1:1;
  for(const sted of['2027-01-10','2027-01-06','2026-12-28'])for(const slag of['selgved','kjopved']){
    const d=ny('2027-01-11',{spill:slag==='selgved'?alfa:(k,g)=>g==='Alfa'&&k==='2027-01-11'?30:1,mynt:{...MY.mynt}}),p=await apne(d,T('2027-01-11','20:00')),P=await p.e("kurser().get('Alfa').slice(-6)"),mal=slag==='selgved'?(Math.max(...P)+P.at(-1))/2:(Math.min(...P)+P.at(-1))/2;
    await p.e("store."+slag+"={Alfa:{p:"+Math.round(mal*10)/10+(slag==='selgved'?",opp:true":",n:50,e:'c'")+",t:Date.now()}};1");await p.clock.setSystemTime(T(sted,'12:00'));await p.tikk();const st=await p.e('store'),bak=await p.e("store.market.filter(h=>h[4]&&h[4][0]!=='u').length");await lukk(p);
    const q=await apne(st,T('2027-01-11','20:05'));await q.tikk();ok('klokka tilbake til '+sted+' og fram igjen: ingen handel til en gammel pris ('+slag+')',!bak&&await q.e("store.market.filter(h=>h[4]&&h[4][0]!=='u').length")===0&&await q.e("!store."+slag+".Alfa.av"),[P,mal,await q.e('store.'+slag),await q.e('store.market.slice(2)')]);
    // Og den virker fortsatt etterpå.
    await q.e("day(Date.now()).a.Alfa=(day(Date.now()).a.Alfa||0)+"+(slag==='selgved'?400:0)+";1");if(slag==='selgved'){await q.clock.setSystemTime(T('2027-01-11','20:30'));await q.tikk();ok('regelen virker videre',await q.e("store.selgved.Alfa.av===true"),await q.e('store.selgved'))}await lukk(q)}
  // Regler for tid i MAYA kjøper ikke mens klokka står bak.
  const p=await apne(ny('2027-01-11'),T('2027-01-11','20:00'));await p.e("store.kjopregel={Alfa:[{e:'a',n:1,naar:'spill',dg:[1,2,3,4,5,6,7],kl:['18:00'],luk:'kjop',h:15,maks:20,hold:0,p:0,m:14.9,d:key(Date.now()),s:0,sist:0,td:'',tk:'',k:0,kd:'',mk:''}]};1");await p.clock.setSystemTime(T('2027-01-04','20:00'));await p.e('kurser();krSist=0;krSjekk();1');ok('ingen kjøp mens klokka står bak dagene som er målt',await p.e('klBak()')===true&&await p.e('store.market.length')===2,await p.e('store.market'));await lukk(p)},
async()=>{ // Hele musikkhistorikken slettes: fondet Music er verdt det samme, og det samme tallet vises overalt
  const d=ny('2027-01-25',{lytt:structuredClone(LYTT)});for(const k in d.days)if(k>'2027-01-01')d.days[k].ly=ly(()=>.9);d.musbors={d:'2027-01-05',n:{'art:velvet harbor':['2027-01-05','Velvet Harbor'],'art:nora lune':['2027-01-05','Nora Lune']}};
  const p=await apne(d,T('2027-01-25','20:00')),W="(g=>eier(g)*naa(kurser(),g))('ind:musikk')",lomme="(()=>{const e=document.createElement('div');e.innerHTML=gmsLomme(kurser(),[]);return[...e.querySelectorAll('.gmsv b')].map(x=>x.textContent)[1]})()";await p.e("inSist=0;indeksSjekk();handle('ind:musikk',300/naa(kurser(),'ind:musikk'));handle('art:velvet harbor',2);1");
  const pris=await p.e("naa(kurser(),'ind:musikk')"),a=await p.e(W),k0=await p.e("eier('ind:musikk')");await p.e("LYDO.lyslett();1");const e=await p.e(W);ok('fondet Music er verdt det samme når musikkhistorikken slettes',Math.abs(pris-100)>1&&nær(a,300,.1)&&nær(e,a,.05)&&await p.e("eier('art:velvet harbor')")===0,[pris,a,e]);
  await p.e("{const f=undone;undone=null;f()}1");ok('og Undo gir de samme andelene tilbake',nær(await p.e("eier('ind:musikk')"),k0,1e-9)&&await p.e("eier('art:velvet harbor')")===2,k0);
  await p.e("LYDO.lyslett();autoHandle('Gamma',(ubrukt()-1)/naa(kurser(),'Gamma'),'t20:00',Date.now(),naa(kurser(),'Gamma'));{const f=undone;undone=null;f?.()}1");ok('Undo etter at Automatic brukte coins fra musikken: aldri under null',await p.e('ubrukt()')>=-1e-6,await p.e('ubrukt()'));
  await p.e("store.mkvitt=(store.mkvitt||0)+25749.7-verdi(kurser());1");ok('lommeboken runder som Your coins og Leaderboard',await p.e(lomme)===await p.e("mtal(verdi(kurser()))"),[await p.e(lomme),await p.e("mtal(verdi(kurser()))")]);await lukk(p)},
async()=>{ // Solgt rett etter midnatt det gikk konkurs, før sjekken har skrevet at andelene er tapt
  const N='2027-01-11',d=ny(N,{spill:(k,g)=>g==='Gamma'?k<'2026-12-08'?1:0:1,market:[[T('2026-12-10'),'Gamma',50,1]]});d.nykurs.kd='2026-11-25';d.nykurs.kn={Gamma:['2027-01-12']};const p=await apne(d,T(N,'23:59'));await p.tikk();const f=await p.e("[eier('Gamma'),naa(kurser(),'Gamma')]");
  await p.clock.setFixedTime(T('2027-01-12','00:00')+2e3);const solgt=await p.e("bsLaas={g:'Gamma',p:1,t:Date.now()-1e3};handle('Gamma',-50)"),kjøpt=await p.e("bsLaas={g:'Gamma',p:1,t:Date.now()-1e3};handle('Gamma',5)");await p.e("knSist=0;knSjekk();1");const e=await p.e("[eier('Gamma'),store.market.filter(h=>h[1]==='Gamma'&&h[2]<0).length,knBorte(kurser(),'Gamma')]");ok('andeler som gikk konkurs ved midnatt, kan verken selges eller kjøpes til gårsdagens pris',f[0]===50&&f[1]>0&&!solgt&&!kjøpt&&e[0]===0&&e[1]===1&&e[2],[f,solgt,kjøpt,e]);await lukk(p)},
async()=>{ // Avrunding: det siste som betales, kan ikke være mer enn det du har
  const p=await apne(ny('2027-01-11',{market:[...M,[T('2027-01-03'),'Gamma',1,929.1949]]}),T('2027-01-11','20:00'));await p.e("bnkTa('Alfa',300);1");const a=await S(p);await p.e("bnkBetal(bnkNaa(),Math.max(0,ubrukt()));1");const e=await S(p);ok('avdrag av alt du har, gir ikke en saldo under null',a.u>0&&e.u>=-1e-9&&nær(a.v,e.v,.01),[a.u,e.u]);await lukk(p);
  const q=await apne(ny('2027-01-11',{firma:{n:'X',b:[],h:[],a:[{id:'otto',t:T('2027-01-03'),m:900,l:{}}]},mkvitt:0}),T('2027-01-11','07:00'));await q.e("kurser();store.market=[...store.market,[Date.now()-1,'Gamma',1,ubrukt()-.0167]];1");const c=await S(q);await q.e("store.mynt.ut='';for(const g of['Alfa','Beta','Gamma'])store.market.push([Date.now()-1,g,0,0,'u2027-01-11',0]);utbSist=0;utbSjekk();1");const g=await S(q);ok('lønnen til en ansatt er aldri mer enn du har',g.u>=-1e-9,[c.u,g.u]);await lukk(q)},
async()=>{ // Dobbelttrykk
  const p=await apne(ny('2027-01-11',{mkvitt:9000,firma:{n:'X',b:[{id:'a',g:'Alfa',k:'kafe',n:'Alfa Café',f:0,p:0,l:[[T('2027-01-03'),1000]],i:{}}],h:[],a:[]}}),T('2027-01-11','20:00'));await marked(p,'t');await p.locator('[data-do=mkjop]').dblclick();await p.clock.runFor(200);ok('dobbelttrykk på Buy er ett kjøp',(await S(p)).n===3,(await S(p)).n);
  await new Promise(r=>setTimeout(r,700));await p.locator('[data-do=mdel][data-id="0.25"]').click();await p.clock.runFor(100);await p.locator('[data-do=mselg]').dblclick();await p.clock.runFor(200);ok('dobbelttrykk på Sell er ett salg',(await S(p)).n===4,(await S(p)).n);await new Promise(r=>setTimeout(r,700));
  await p.locator('[data-do=mkjop]').click();await p.clock.runFor(100);await new Promise(r=>setTimeout(r,700));await p.locator('[data-do=mkjop]').click();await p.clock.runFor(200);ok('to vanlige trykk er to kjøp',(await S(p)).n===6,(await S(p)).n);
  await p.e("mvis='f';draw();FIDO.fiaapne('a');1");await p.clock.runFor(300);await p.locator('[data-do=fiopp].fzy').dblclick();await p.clock.runFor(200);ok('dobbelttrykk på Upgrade er ett nivå',await p.e("fiLev()[0].l.length")===2,await p.e("fiLev()[0].l"));await lukk(p)},
async()=>{ // Enter eller mellomrom holdt inne
  const p=await apne(ny('2027-01-11',{mkvitt:90000,firma:{n:'X',b:[{id:'a',g:'Alfa',k:'kafe',n:'Alfa Café',f:0,p:0,l:[[T('2027-01-03'),1000]],i:{}}],h:[],a:[]}}),T('2027-01-11','20:00')),hold=async v=>{await p.locator(v).first().focus();for(let i=0;i<4;i++){await p.keyboard.down('Enter');await p.clock.runFor(60)}await p.keyboard.up('Enter');await p.clock.runFor(200)};
  await marked(p,'t');await hold('[data-do=mkjop]');ok('Enter holdt inne på Buy er ett kjøp',(await S(p)).n===3,(await S(p)).n);await hold('[data-do=mselg]');ok('Enter holdt inne på Sell er ett salg',(await S(p)).n===4,(await S(p)).n);await hold('[data-do=mkjop]');ok('og neste gang virker den igjen',(await S(p)).n===5,(await S(p)).n);
  await p.e("mvis='f';draw();FIDO.fiaapne('a');1");await p.clock.runFor(300);await hold('[data-do=fiopp].fzy');ok('Enter holdt inne på Upgrade er ett nivå',await p.e("fiLev()[0].l.length")===2,await p.e("fiLev()[0].l"));await p.e("$('dlg').close();draw();1");await p.clock.runFor(200);
  const hk=await p.locator('[data-do=fihk]').count();if(hk)await hold('[data-do=fihk]');else await p.e("FIDO.fihk();1");ok('Enter holdt inne på hovedkontoret er ett nivå',hk>0&&await p.e("fiHk()")===2,[hk,await p.e("fiHk()")]);await lukk(p)},
].map(f=>f()));
ok('ingen feil i siden',!errs.length,errs);await b.close();console.log(pass+' bestått, '+feil+' feilet');process.exitCode=feil?1:0;`;
new AsyncF('require','__dirname','process',kode)(m=>require(m),__dirname,process).catch(e=>{console.error(e);process.exit(1)});
