// Det sidene i et spill sier om kontoen: dagens oppdrag, karakterer, talenter, valuta, domener, ekspedisjoner og hvor langt du er kommet.
// Hver oppskrift får linjene med tekst fra ett bilde, i mål for 1920 x 1080, og svarer med funn: {type, k, d}. type er hva det er, k hvem eller hva det gjelder, og d tallene.
// Alt må stå på den siden oppskriften kjenner. Passer det ikke, blir det ingenting. Hele teksten lagres aldri, bare disse feltene. UID-en står under det som leses.
// Øk VERSJON når en oppskrift endres, så opptakene leses på nytt.
module.exports=()=>{
  const VERSJON=2,tall=t=>{const s=String(t).replace(/[\s,]/g,'');return/^\d{1,10}$/.test(s)&&!/^0\d/.test(s)?+s:null},brok=t=>{const m=/^\D{0,2}(\d[\d,]{0,8})\s*\/\s*(\d[\d,]{0,8})\D{0,2}$/.exec(t);if(!m)return null;const v=tall(m[1]),tak=tall(m[2]);return v===null||!tak?null:[v,tak]};
  const midt=x=>x.y+x.h/2,mx=x=>x.x+x.b/2,god=L=>L.filter(x=>x.p>=.8),har=(L,re,f)=>L.find(x=>re.test(x.t)&&(!f||f(x)));
  // Navn skrives av spillet. Tegn som bare er støy fra lesingen, gjør at linjen ikke brukes.
  const navn=t=>{const s=t.replace(/^[^\p{L}\d]+|[^\p{L}\d.!?)]+$/gu,'').replace(/\s+/g,' ');return/^[\p{Script=Latin}\d][\p{Script=Latin}\d '’.,:&()!?/-]{1,60}$/u.test(s)?s:''};
  const varighet=t=>{const m=/(?:(\d{1,3})\s*day\(?s?\)?)?\s*(?:(\d{1,2})\s*hour\(?s?\)?)?/i.exec(t);return m&&(m[1]||m[2])?(+m[1]||0)*1440+(+m[2]||0)*60:null};
  const ELEMENT=/^\W*(Pyro|Hydro|Anemo|Electro|Dendro|Cryo|Geo)\s*-?\s*\/\s*(.+)$/i,stor=s=>s[0].toUpperCase()+s.slice(1).toLowerCase();
  const LAND=['Mondstadt','Liyue','Inazuma','Sumeru','Fontaine','Natlan','Nod-Krai','Snezhnaya'];

  /* ---------- Genshin Impact ---------- */
  const genshin=[
    function kort(L){if(!har(L,/blessing\s*of\s*the\s*welkin\s*moon/i))return[];const m=L.map(x=>/^\W*days\s*remaining\W*(\d{1,3})\W*$/i.exec(x.t)).filter(Boolean);return m.length===1?[{type:'kort',k:'Welkin Moon',d:{igjen:+m[0][1]}}]:[]},
    // Belønningen for dagens oppdrag er hentet når Katheryne sier akkurat dette.
    function hentet(L){return har(L,/^\W*katheryne\W*$/i)&&har(L,/thank\s*you\s*for\s*completing\s*today.?s\s*commissions\W*here\s*is\s*your\s*reward/i)?[{type:'dagferdig',k:'Commissions',d:{hentet:1},ett:1}]:[]},
    function bok(L){if(!har(L,/daily\s*training\s*progress/i))return[];const ut=[],ved=(re,dy=30)=>{const n=har(L,re);if(!n)return null;const v=L.filter(x=>x.x>n.x+n.b*.8&&x.x<n.x+300&&Math.abs(midt(x)-midt(n)-6)<dy).map(x=>brok(x.t)).filter(Boolean);return v.length===1?v[0]:null};
      const c=ved(/^\W*daily\s*commission$/i),r=ved(/^\W*original\s*resin$/i);if(c&&c[1]===4&&c[0]<=4)ut.push({type:'dag',k:'Commissions',d:{v:c[0],tak:4}});if(r&&r[0]<=r[1])ut.push({type:'dag',k:'Original Resin',d:{v:r[0],tak:r[1]}});
      const w=har(L,/^\W*weekly\s*training\s*progress\W*$/i),wv=w&&L.filter(x=>x.y>w.y&&x.y<w.y+60&&Math.abs(mx(x)-mx(w))<60).map(x=>brok(x.t)).filter(Boolean);if(wv?.length===1&&wv[0][1]===5&&wv[0][0]<=5)ut.push({type:'uke',k:'Weekly Training',d:{v:wv[0][0],tak:5}});
      const e=har(L,/^\W*long.?term\s*encounter\s*points/i),ev=e&&L.filter(x=>x.x>e.x+e.b*.8&&Math.abs(midt(x)-midt(e))<20).map(x=>/^\D{0,4}(\d{1,5}(?:\.\d)?)$/.exec(x.t)).filter(Boolean);if(ev?.length===1)ut.push({type:'valuta',k:'Encounter Points',d:{v:+ev[0][1]}});return ut},
    // Belønningene i Battle Pass. Er den betalte rekken låst, står knappen «Unlock Gnostic Hymn» nede til høyre. Er resten av siden lest og knappen borte, er den trolig kjøpt, og da spør MAYA.
    function passkjop(L){if(!har(L,/battle\s*pass\s*\/\s*gnostic\s*(hymn|chorus)\W*$/i,x=>x.y<80&&x.x<400))return[];const t=L.map(x=>/time\s*remaining\s*this\s*bp\s*period\W*(\d{1,2})\s*day\(?s?\)?(?:\s*(\d{1,2})\s*hour)?/i.exec(x.t)).filter(Boolean);if(t.length!==1)return[];
      const laast=har(L,/^\W*unlock/i,x=>x.x>1400&&x.y>880),hel=har(L,/^\W*bp\s*level/i)&&har(L,/^\W*reward\W*$/i)&&har(L,/^\W*gnostic\s*hymn\W*$/i,x=>x.y>600)&&L.filter(x=>/^\W*lv\W{0,2}\d{1,2}\W*$/i.test(x.t)).length>=6;
      return laast||hel?[{type:'passkjop',k:'Gnostic Hymn',d:{kjopt:laast?0:1,igjenMin:+t[0][1]*1440+(+t[0][2]||0)*60}}]:[]},
    // Oppdragene i Battle Pass, med hvilken liste som er åpen. Listen som er åpen, er lys, så den kjennes på oppdragene: «Log in» står bare i dagens.
    function oppdrag(L){if(!har(L,/battle\s*pass\s*\/\s*missions/i,x=>x.y<80))return[];const T=L.filter(x=>x.x>400&&x.x<700&&x.y>320&&x.y<900),ut=[];const dag=T.some(x=>/^\W*log\s*in\W*$/i.test(x.t)),uke=!dag&&T.some(x=>/use\s*a\s*total\s*of\s*1200\s*original\s*resin|spend\s*a\s*total\s*of\s*500,?000\s*mora/i.test(x.t));
      for(const x of T){const v=brok(x.t);if(!v)continue;const t=T.filter(y=>y.y<x.y&&x.y-y.y<88&&!brok(y.t)&&Math.abs(y.x-x.x)<60&&!T.some(z=>brok(z.t)&&z.y>y.y&&z.y<x.y)).sort((a,b)=>a.y-b.y),n=navn(t.map(y=>y.t).join(' '));if(n&&v[0]<=v[1])ut.push({type:'oppdrag',k:n,d:{v:v[0],tak:v[1],...(dag?{hver:'dag'}:uke?{hver:'uke'}:{})}})}
      const e=L.map(x=>/weekly\s*exp\s*limit\s*(\d[\d,]*)\s*\/\s*(\d[\d,]*)/i.exec(x.t)).filter(Boolean);if(e.length===1&&tall(e[0][1])!==null)ut.push({type:'uke',k:'Battle Pass EXP',d:{v:tall(e[0][1]),tak:tall(e[0][2])}});return ut},
    function figur(L){const h=L.map(x=>x.y<70&&x.x<400?ELEMENT.exec(x.t):null).filter(Boolean)[0],n=h&&navn(h[2]);if(!n)return[];const ut=[],d={element:stor(h[1])},H=L.filter(x=>x.x>1380);
      const lv=H.map(x=>/^\W*level\s*(\d{1,3})\s*\/\s*(\d{2,3})\W*$/i.exec(x.t)).filter(Boolean),rad=re=>{const a=har(H,re);if(!a)return null;const v=H.filter(x=>x!==a&&x.x>a.x+a.b&&Math.abs(midt(x)-midt(a))<14).map(x=>tall(x.t)).filter(x=>x!==null);return v.length===1?v[0]:null};
      if(lv.length===1&&+lv[0][1]<=+lv[0][2]){d.niva=+lv[0][1];d.maks=+lv[0][2];for(const[k,re]of[['hp',/^\W*max\s*hp\W*$/i],['atk',/^\W*atk\W*$/i],['def',/^\W*def\W*$/i],['em',/^\W*elemental\s*mastery\W*$/i],['vennskap',/^\W*friendship\W*$/i]]){const v=rad(re);if(v!==null)d[k]=v}ut.push({type:'karakter',k:n,d})}
      // Talentene: nivået står under navnet. De tre første er de som kan heves.
      const T=H.map(x=>({x,m:/^\W*lv\W{0,2}(\d{1,2})\W*$/i.exec(x.t)})).filter(o=>o.m).sort((a,b)=>a.x.y-b.x.y);if(T.length===3&&har(L,/^\W*tal.nts\W*$/i,x=>x.x<400)&&T.every(o=>+o.m[1]>=1&&+o.m[1]<=15))ut.push({type:'talenter',k:n,d:{element:d.element,nivaer:T.map(o=>+o.m[1])}});
      const c=har(L,/^\W*constellation\s*lv\W{0,2}(\d)\W*$/i);if(c)ut.push({type:'constellation',k:n,d:{v:+/(\d)\W*$/.exec(c.t)[1]}});return ut},
    // Våpenet og artifaktene til karakteren står på sine egne sider under det samme navnet.
    function vaapen(L){const h=L.map(x=>x.y<70&&x.x<400?ELEMENT.exec(x.t):null).filter(Boolean)[0],n=h&&navn(h[2]);if(!n)return[];const H=L.filter(x=>x.x>1380),r=H.map(x=>/^\W*refinement\s*rank\s*(\d)\W*$/i.exec(x.t)).filter(Boolean),lv=H.map(x=>/^\W*lv\W{0,2}(\d{1,2})\s*\/\s*(\d{2})\W*$/i.exec(x.t)).filter(Boolean);if(r.length!==1||lv.length!==1)return[];const v=H.filter(x=>x.y>80&&x.y<200&&navn(x.t).length>3).sort((a,b)=>a.y-b.y)[0];return v?[{type:'vaapen',k:n,d:{navn:navn(v.t),niva:+lv[0][1],maks:+lv[0][2],rang:+r[0][1]}}]:[]},
    // Listen over alle karakterene: de du eier, har lyst felt bak navnet. lys er lysstyrken der.
    function arkiv(L){if(!har(L,/^\W*character\s*archive\W*$/i,x=>x.y<80&&x.x<400))return[];const ut=[],K=L.filter(x=>x.x>30&&x.x<800&&x.y>100&&x.y<960&&x.h<34&&Number.isFinite(x.lys)&&/\p{L}{3}/u.test(x.t)&&navn(x.t)&&!/\.\.|^default$/i.test(x.t));for(const x of K)if(x.lys>170)ut.push({type:'eier',k:navn(x.t),d:{}});
      const j=L.map(x=>({x,m:/joined\s*party\s*on\s*(\d{1,2})\/(\d{1,2})\/(\d{4})/i.exec(x.t)})).filter(o=>o.m);if(j.length===1){const n=L.filter(x=>x.y<j[0].x.y&&j[0].x.y-x.y<90&&x.x>1300&&x.h>30&&navn(x.t))[0],[,m,d,a]=j[0].m;if(n&&+m<=12&&+d<=31)ut.push({type:'fikk',k:navn(n.t),d:{dag:`${a}-${m.padStart(2,'0')}-${d.padStart(2,'0')}`}})}return ut},
    // Mora står øverst til høyre på siden til en karakter, og nederst i Inventory sammen med Primogems.
    function mora(L){if(!har(L,/^\W*tal.nts\W*$|^\W*talent\s*info\W*$/i,x=>x.x<500))return[];const T=L.filter(x=>x.y<60&&x.x>1500&&/^\d[\d,]{2,10}$/.test(x.t)).map(x=>tall(x.t)).filter(x=>x!==null);return T.length===1?[{type:'valuta',k:'Mora',d:{v:T[0]}}]:[]},
    function lager(L){const ut=[];for(const x of L){const m=x.y<80&&/^\W*(weapons|artifacts|furnishings|inventory\s*capacity)\s*(\d[\d,]*)\s*\/\s*(\d[\d,]*)\W*$/i.exec(x.t);if(m&&tall(m[2])!==null&&tall(m[3])&&tall(m[2])<=tall(m[3]))ut.push({type:'lager',k:/inv/i.test(m[1])?'Inventory':stor(m[1]),d:{v:tall(m[2]),tak:tall(m[3])}})}
      if(ut.some(x=>x.k==='Inventory')){const N=L.filter(x=>x.y>940&&x.x<700&&/^\d[\d,]*$/.test(x.t)).sort((a,b)=>a.x-b.x).map(x=>tall(x.t));if(N.length===2&&N.every(x=>x!==null))ut.push({type:'valuta',k:'Primogem',d:{v:N[0]}},{type:'valuta',k:'Mora',d:{v:N[1]}})}return ut},
    function domene(L){if(!har(L,/^\W*domain\s*entrance\W*$/i,x=>x.y<80))return[];const n=har(L,/^\W*domain\s*of\s*/i,x=>x.x>900&&x.y<240)||L.filter(x=>x.x>1200&&x.y>110&&x.y<200&&navn(x.t).length>5)[0];return n?[{type:'domene',k:navn(n.t),d:{}}]:[]},
    function tid(L){const m=L.map(x=>/^\W*clear\s*time\W*(\d{1,2}):(\d{2})\W*$/i.exec(x.t)).filter(Boolean);return m.length===1&&+m[0][2]<60?[{type:'klart',k:'Domain',d:{sek:+m[0][1]*60+ +m[0][2]},ett:1}]:[]},
    // Det du fikk: antallet står på bildet, og navnet under det, på én til tre linjer.
    function fikk(L){const h=har(L,/^\W*obtained\W*$/i,x=>Math.abs(mx(x)-960)<200&&x.y>200&&x.y<420);if(!h)return[];// To navn ved siden av hverandre kan være lest som én linje. Da deles den i ord, og hvert ord hører til tallet det står under.
      L=L.flatMap(x=>{const W=x.t.split(' ');if(x.b<150||W.length<2||x.y<h.y+80||x.y>h.y+430)return[x];let i=0;return W.map(w=>{const y={...x,t:w,x:x.x+x.b*i/x.t.length,b:x.b*w.length/x.t.length};i+=w.length+1;return y})});
      const N=L.filter(x=>x.y>h.y+80&&x.y<h.y+430&&x.p>=.9&&tall(x.t)!==null&&x.b<110),rad=N.length?Math.min(...N.map(x=>x.y)):0,A=N.filter(x=>x.y<rad+24),d={};if(!A.length)return[];
      for(const a of A){const T=L.filter(x=>x.y>a.y+12&&x.y<a.y+82&&tall(x.t)===null&&Math.abs(mx(x)-mx(a))<62&&!A.some(b=>b!==a&&Math.abs(mx(x)-mx(b))<Math.abs(mx(x)-mx(a)))).sort((p,q)=>Math.abs(p.y-q.y)<8?p.x-q.x:p.y-q.y).map(x=>x.t).join(' '),n=navn(T);if(!n||d[n]!==undefined)return[];d[n]=tall(a.t)}
      return[{type:'fikk-ting',k:har(L,/leave\s*domain/i)?'Domain':'Reward',d}]},
    function ekspedisjon(L){if(!har(L,/^\W*expedition\s*results\W*$/i))return[];const T=L.map(x=>/expedition\s*duration\W*(\d{1,2})\s*h/i.exec(x.t)?1:/^\W*expedition\s*duration\W*$/i.test(x.t)?1:0).reduce((a,b)=>a+b,0);return T?[{type:'ekspedisjon',k:'Expeditions',d:{hentet:T}}]:[]},
    // Kartet: hvor langt du er i Spiral Abyss og Imaginarium Theater, og utforskingen av stedet du ser på.
    function kart(L){const ut=[],a=L.map(x=>x.y<70&&/^\W*floor\s*(\d{1,2})\s*chamber\s*(\d)\W*$/i.exec(x.t)).filter(Boolean),t=L.map(x=>x.y<70&&/^\W*act\s*(\d{1,2})\W*$/i.exec(x.t)).filter(Boolean);if(a.length===1&&+a[0][1]<=12&&+a[0][2]<=3)ut.push({type:'endgame',k:'Spiral Abyss',d:{etasje:+a[0][1],kammer:+a[0][2]}});if(a.length&&t.length===1)ut.push({type:'endgame',k:'Imaginarium Theater',d:{akt:+t[0][1]}});if(!a.length)return ut;
      for(const x of L){const m=/^\W*exploration\s*progress\W*(\d{1,3})\s*%\W*$/i.exec(x.t);if(!m||+m[1]>100)continue;const n=L.filter(y=>y.y<x.y&&x.y-y.y<62&&Math.abs(mx(y)-mx(x))<130&&navn(y.t)&&!/progress/i.test(y.t)).sort((p,q)=>q.y-p.y)[0];if(n)ut.push({type:'utforsk',k:navn(n.t),d:{pst:+m[1]}})}return ut},
    function rang(L){const a=har(L,/^\W*adventure$/i),b=a&&har(L,/^\W*rank$/i,x=>x.y>a.y&&x.y-a.y<50),m=L.map(x=>/^\W*adventure\s*rank\W*(\d{1,2})\W*$/i.exec(x.t)).filter(Boolean);if(m.length===1)return[{type:'rang',k:'Adventure Rank',d:{v:+m[0][1]}}];if(!b)return[];const v=L.filter(x=>x.y>b.y&&x.y-b.y<60&&Math.abs(mx(x)-mx(b))<50).map(x=>tall(x.t)).filter(x=>x!==null&&x<=60);return v.length===1?[{type:'rang',k:'Adventure Rank',d:{v:v[0]}}]:[]},
    // Laget i verden: tre eller fire navn under hverandre til høyre.
    function lag(L){const N=L.filter(x=>x.x>1540&&x.x+x.b>1735&&x.x+x.b<1800&&x.y>230&&x.y<560&&x.p>=.9&&navn(x.t).length>2).sort((a,b)=>a.y-b.y);if(N.length<2||N.length>4)return[];for(let i=1;i<N.length;i++)if(N[i].y-N[i-1].y<70||N[i].y-N[i-1].y>110)return[];return N.length===4?[{type:'lag',k:'Party',d:{navn:N.map(x=>navn(x.t))}}]:[]}
  ];
  const SPILL=[{re:/genshin/i,navn:'Genshin Impact',les:genshin}],finnSpill=n=>SPILL.find(s=>s.re.test(n))||null;
  // Alt ett bilde sier. En oppskrift som feiler, skal ikke ta med seg de andre.
  const bilde=(S,L)=>{const G=god(L),ut=[];for(const f of S.les)try{ut.push(...f(G))}catch{}return ut};
  // Bildene samles til funn. Det samme på rad er ett funn. Det er sikkert når det sto likt i minst to bilder, eller når det er en setning spillet bare viser et øyeblikk (ett).
  // Belønningene bygges opp mens de vises, så alle bildene av samme liste regnes sammen. En ting er med når den sto likt i minst to av dem.
  const ting=R=>{const G=[],ut=[];for(const{t,e}of R)for(const x of e)if(x.type==='fikk-ting'){const g=G.at(-1);g&&t-g.til<12?(g.til=t,g.L.push(x)):G.push({t,til:t,L:[x]})}
    for(const g of G){const M=new Map;for(const x of g.L)for(const[k,v]of Object.entries(x.d)){const n=k+'|'+v;M.set(n,(M.get(n)||0)+1)}const d={},best={};for(const[n,c]of M){const i=n.lastIndexOf('|'),k=n.slice(0,i);if(c>1&&c>(best[k]||0)){best[k]=c;d[k]=+n.slice(i+1)}}if(Object.keys(d).length)ut.push({t:g.t,til:g.til,type:'fikk-ting',k:g.L.some(x=>x.k==='Domain')?'Domain':'Reward',d,n:g.L.length,sikker:true})}// Knappen «Leave Domain» rakk ikke alltid å komme frem. De samme tingene som i en annen runde er samme domene.
    const N=x=>Object.keys(x.d).sort().join('|'),D=new Set(ut.filter(x=>x.k==='Domain').map(N));for(const x of ut)if(D.has(N(x)))x.k='Domain';return ut};
  // Én bokstav feil i et navn («Testna» for «Testina») er en lesefeil når det rette står minst tre ganger så ofte i det samme opptaket. Romertall og nivåer røres ikke, for der er én bokstav et annet sted.
  const en=(a,b)=>{if(Math.abs(a.length-b.length)>1||Math.min(a.length,b.length)<6)return false;let i=0,j=0;while(i<a.length&&a[i]===b[i])i++;while(j<a.length-i&&j<b.length-i&&a.at(-1-j)===b.at(-1-j))j++;return Math.max(a.length,b.length)-i-j===1},FOLK=/^(karakter|talenter|constellation|vaapen|eier|fikk)$/;
  const rett=R=>{const M={folk:new Map,utforsk:new Map},legg=(g,n)=>M[g].set(n,(M[g].get(n)||0)+1);for(const{e}of R)for(const x of e)x.type==='lag'?x.d.navn.forEach(n=>legg('folk',n)):FOLK.test(x.type)?legg('folk',x.k):x.type==='utforsk'&&legg('utforsk',x.k);
    const N=(g,n)=>{let ut=n,c=M[g].get(n)*3;for(const[m,k]of M[g])if(m!==n&&k>=c&&en(m,n)){ut=m;c=k+1}return ut};
    return R.map(r=>({t:r.t,e:r.e.map(x=>x.type==='lag'?{...x,d:{navn:x.d.navn.map(n=>N('folk',n))}}:FOLK.test(x.type)?{...x,k:N('folk',x.k)}:x.type==='utforsk'?{...x,k:N('utforsk',x.k)}:x)}))};
  function samle(R0){
    R0=rett([...R0].sort((a,b)=>a.t-b.t));const R=R0.map(r=>({t:r.t,e:r.e.filter(x=>x.type!=='fikk-ting')})),F=[],siste=new Map;for(const{t,e}of R)for(const x of e){const n=x.type+'|'+x.k,s=JSON.stringify(x.d),f=siste.get(n);if(f&&f.s===s&&t-f.til<=(x.ett?20:120)){f.n++;f.til=t}else{const y={t,til:t,type:x.type,k:x.k,d:x.d,n:1,s,ett:x.ett};F.push(y);siste.set(n,y)}}
    return[...F.map(({s,ett,...f})=>({...f,sikker:f.n>1||!!ett})),...ting(R0)].sort((a,b)=>a.t-b.t)}
  // Er dagens oppdrag gjort? 4 av 4 er gjort, og er belønningen hentet hos Katheryne også, er dagen ferdig.
  const daglig=o=>{if(finnSpill(o.n)?.navn!=='Genshin Impact')return[];const S=o.e.filter(e=>e.sikker),fire=S.filter(e=>e.d.v===4&&e.d.tak===4&&(e.type==='dag'&&e.k==='Commissions'||e.type==='oppdrag'&&/^claim daily commission rewards/i.test(e.k))),h=S.filter(e=>e.type==='dagferdig');
    return[...fire.map(e=>({t:e.t,til:e.til,felt:'daglig',v:4,tak:4,n:e.n,sikker:true})),...h.map(e=>({t:e.t,til:e.til,felt:'daglig',v:4,tak:4,n:e.n,sikker:true,hentet:1}))].sort((a,b)=>a.t-b.t)};
  // Bestemmer hvilke bilder det er verdt å lese teksten i. Får ti bilder i sekundet som ruter med lysstyrke, og svarer 0 (hopp over), 1 (les) eller 2 (les igjen i en annen størrelse). ulike(a,b,g) er hvor stor del av rutene som skiller mer enn g.
  // En side som åpnes, gir et sprang og så ro. Da leses den med en gang. Vanlig spill uten noen side sjekkes sjeldnere.
  const vakt=ulike=>{let sist,lest,lestT=-9,sprang=-9,svar='',likt=0,tomt=0,to=false;return{
    se(r,t){const u=ulike(r,sist,6);sist=r;if(u>.35)sprang=t;if(u>.12&&!(likt&&u<.35))return 0;const v=ulike(r,lest,4),ny=v>.03,gikk=t-lestT;
      if(v<.0015&&lest){if(to||!likt)return 0;to=true;lestT=t;return 2}
      if(ny?likt?gikk<(likt>3?.5:.15):t-sprang<.45?gikk<(tomt>12?.35:.15):gikk<(tomt>20?1.6:.6):gikk<(likt?likt>2?3:.6:.9))return 0;
      to=false;lest=r;lestT=t;return 1},
    svar(e){const s=JSON.stringify(e);if(e.length){likt=s===svar?likt+1:1;tomt=0}else{likt=0;tomt++}svar=s}}};
  return{VERSJON,SPILL,finnSpill,bilde,samle,daglig,vakt};
};
