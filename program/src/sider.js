// Det sidene i et spill sier om kontoen: dagens oppdrag, karakterer, talenter, valuta, domener, ekspedisjoner og hvor langt du er kommet.
// Hver oppskrift får linjene med tekst fra ett bilde, i mål for 1920 x 1080, og svarer med funn: {type, k, d}. type er hva det er, k hvem eller hva det gjelder, og d tallene.
// Alt må stå på den siden oppskriften kjenner. Passer det ikke, blir det ingenting. Hele teksten lagres aldri, bare disse feltene. UID-en står under det som leses.
// Øk VERSJON når en oppskrift endres, så opptakene leses på nytt.
module.exports=()=>{
  const VERSJON=5,tall=t=>{const s=String(t).replace(/[\s,]/g,'');return/^\d{1,10}$/.test(s)&&!/^0\d/.test(s)?+s:null},brok=t=>{const m=/^\D{0,2}(\d[\d,]{0,8})\s*\/\s*(\d[\d,]{0,8})\D{0,2}$/.exec(t);if(!m)return null;const v=tall(m[1]),tak=tall(m[2]);return v===null||!tak?null:[v,tak]};
  const midt=x=>x.y+x.h/2,mx=x=>x.x+x.b/2,god=L=>L.filter(x=>x.p>=.8),har=(L,re,f)=>L.find(x=>re.test(x.t)&&(!f||f(x)));
  // Navn skrives av spillet. Tegn som bare er støy fra lesingen, gjør at linjen ikke brukes.
  const navn=t=>{const s=t.replace(/^[^\p{L}\d]+|[^\p{L}\d.!?)]+$/gu,'').replace(/\s+/g,' ');return/^[\p{Script=Latin}\d][\p{Script=Latin}\d '’.,:&()!?/-]{1,60}$/u.test(s)?s:''};
  const varighet=t=>{const m=/(?:(\d{1,3})\s*day\(?s?\)?)?\s*(?:(\d{1,2})\s*hour\(?s?\)?)?/i.exec(t);return m&&(m[1]||m[2])?(+m[1]||0)*1440+(+m[2]||0)*60:null};
  const ELEMENT=/^\W*(Pyro|Hydro|Anemo|Electro|Dendro|Cryo|Geo)\s*-?\s*\/\s*(.+)$/i,stor=s=>s[0].toUpperCase()+s.slice(1).toLowerCase();
  const LAND=['Mondstadt','Liyue','Inazuma','Sumeru','Fontaine','Natlan','Nod-Krai','Snezhnaya'];

  const STJERNEFELT=[[1519,274],[1573,387],[1609,499],[1609,611],[1573,721],[1501,833]];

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
      return ut},
    // Constellations: seks runde felt nedover til høyre. Et som er låst, har en hvit hengelås på mørk bunn, og et som er åpnet, har en lysende ring. De åpnes alltid i rekkefølge, ovenfra og ned.
    // Teksten «Constellation Lv. 3» på siden til ett av dem er nummeret på feltet, ikke hvor mange du har, så den brukes aldri.
    function stjerner(L,px){const h=L.map(x=>x.y<70&&x.x<400?ELEMENT.exec(x.t):null).filter(Boolean)[0],n=h&&navn(h[2]);if(!n||!px)return[];
      const s=STJERNEFELT.map(([x,y])=>{const inne=px(x,y,20,26),ring=px(x,y,31,37);return inne<60&&px(x,y+3,0,8)>150&&ring<120?'L':ring>120&&inne<ring-40?'U':'?'}).join('');return/^U*L*$/.test(s)?[{type:'constellation',k:n,d:{v:s.lastIndexOf('U')+1,element:stor(h[1])}}]:[]},
    // Våpenet og artifaktene til karakteren står på sine egne sider under det samme navnet.
    function vaapen(L){const h=L.map(x=>x.y<70&&x.x<400?ELEMENT.exec(x.t):null).filter(Boolean)[0],n=h&&navn(h[2]);if(!n)return[];const H=L.filter(x=>x.x>1380),r=H.map(x=>/^\W*refinement\s*rank\s*(\d)\W*$/i.exec(x.t)).filter(Boolean),lv=H.map(x=>/^\W*lv\W{0,2}(\d{1,2})\s*\/\s*(\d{2})\W*$/i.exec(x.t)).filter(Boolean);if(r.length!==1||lv.length!==1)return[];const v=H.filter(x=>x.y>80&&x.y<200&&navn(x.t).length>3).sort((a,b)=>a.y-b.y)[0];return v?[{type:'vaapen',k:n,d:{navn:navn(v.t),niva:+lv[0][1],maks:+lv[0][2],rang:+r[0][1],element:stor(h[1])}}]:[]},
    // Artifaktene: hva de gir til sammen, og settene. Virkningen av to og fire deler er grønn når den er på.
    function artifakter(L,px){const h=L.map(x=>x.y<70&&x.x<400?ELEMENT.exec(x.t):null).filter(Boolean)[0],n=h&&navn(h[2]),H=L.filter(x=>x.x>1380);if(!n||!har(H,/^\W*artifact\s*details\W*$/i))return[];
      const d={element:stor(h[1])};for(const[k,re]of[['hp',/^\W*max\s*hp\W*$/i],['atk',/^\W*atk\W*$/i],['def',/^\W*def\W*$/i],['em',/^\W*elemental\s*mastery\W*$/i]]){const a=har(H,re),v=a?H.filter(x=>x!==a&&x.x>a.x+a.b&&Math.abs(midt(x)-midt(a))<14&&/^\W*\+\s*[\d,]+$/.test(x.t)).map(x=>tall(x.t.replace(/^\W*\+/,''))):[];if(v.length!==1||v[0]===null)return[];d[k]=v[0]}
      const B=har(H,/^\W*set\s*bonus\W*$/i),sett=[];if(B&&px?.gronn)for(const x of H.filter(x=>/^\W*2.?piece\s*set/i.test(x.t)).sort((a,b)=>a.y-b.y)){const o=H.filter(y=>y!==B&&y.y<x.y&&midt(x)-midt(y)<48&&!/piece/i.test(y.t)).sort((a,b)=>b.y-a.y)[0],s=o&&navn(o.t).replace(/[\s.]+$/,''),neste=H.filter(y=>y.y>x.y&&/^\W*[24].?piece\s*set/i.test(y.t)).sort((a,b)=>a.y-b.y)[0],paa=y=>px.gronn(y.x+30,y.y,y.b-40,y.h)>.08;if(!s||!paa(x))return[];sett.push([s,neste&&/^\W*4/.test(neste.t)&&paa(neste)?4:2])}
      return[{type:'artifakter',k:n,d:{...d,sett}}]},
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
  /* ---------- Neverness to Everness ---------- */
  // Tiden som er igjen, skrives «35d 11h», «14d17h» eller «23h 14m». Svarer i minutter.
  const kortTid=t=>{const m=/(?:^|\D)(?:(\d{1,3})\s*d)?\s*(?:(\d{1,2})\s*h)?\s*(?:(\d{1,2})\s*m)?\W*$/i.exec(t);return m&&(m[1]||m[2])&&!(+m[2]>23)&&!(+m[3]>59)?(+m[1]||0)*1440+(+m[2]||0)*60+(+m[3]||0):null};
  // Gangetegnet leses som *, × eller x, med og uten mellomrom foran.
  const ganger=t=>navn(t.replace(/\s*[*×]\s*(\d)/g,' x$1')),en1=L=>L.length===1?L[0]:null,ved=(L,a,b)=>en1(L.filter(x=>x.x>a.x+a.b*.8&&x.x<a.x+a.b+b&&Math.abs(midt(x)-midt(a))<16));
  const nte=[
    // Siden Info for én karakter. Sidene glir inn og ut, så alt må stå der samtidig: navnet, elementet, typen, rollen, nivået og de seks tallene. Prosenten må ha komma, ellers kan 5.00 bli lest som 500.
    function figur(L){if(!har(L,/^\W*info\W*$/i,x=>x.x<200&&x.y<90)||!har(L,/^\W*attributes\W*$/i,x=>x.x>1250&&x.y>370&&x.y<450))return[];const H=L.filter(x=>x.x>1270&&x.x<1740),en=(re,a,b)=>en1(H.filter(x=>x.y>a&&x.y<b).map(x=>re.exec(x.t)).filter(Boolean));
      const n=en1(H.filter(x=>x.x<1330&&x.y>175&&x.y<235&&x.h>24&&navn(x.t).length>2)),e=en(/^\W*(incantation|chaos|anima|lakshana|psyche|cosmos)\W*$/i,175,235),a=en(/^\W*(gas|liquid|plasma|solid|condensate)\W*$/i,240,295),r=en(/^\W*(damage|buff|survival)\W*$/i,240,295),l=en(/^\W*l[vy]l\W{0,3}(\d{1,3})\s*\/\s*(\d{2,3})\W*$/i,300,350);if(!n||!e||!a||!r||!l||+l[1]<1||+l[1]>+l[2]||+l[2]>100||+l[2]%10)return[];
      // De seks radene står alltid i samme rekkefølge, 48 fra hverandre. Tegnet foran navnet gjør at et navn av og til ikke leses. Da holder det at minst fire av navnene står på sin plass, og at ingen står feil.
      const d={element:stor(e[1]),art:stor(a[1]),rolle:stor(r[1]),niva:+l[1],maks:+l[2]},y0=midt(har(H,/^\W*attributes\W*$/i))+50;let treff=0;for(const[i,[k,re,pst]]of[['hp',/^.{0,2}\bhp\W*$/i],['atk',/^.{0,2}\W?atk\W*$/i],['def',/^.{0,2}\W?def\W*$/i],['krit',/^\W*crit\s*r/i,1],['kritskade',/^\W*crit\s*d/i,1],['dmg',/^\W*universal\s*dmg/i,1]].entries()){
        const rad=H.filter(x=>Math.abs(midt(x)-y0-i*48)<14),N=rad.filter(x=>x.x<1480&&/[a-z]{2}/i.test(x.t)),v=en1(rad.filter(x=>x.x>1590&&x.x+x.b>1690)),m=v&&(pst?/^(\d{1,3}\.\d{2})\s*%$/.exec(v.t.trim())?.[1]:tall(v.t));if(!m&&m!==0||N.some(x=>!re.test(x.t)))return[];treff+=N.length?1:0;d[k]=+m}
      if(treff<4)return[];
      return[{type:'karakter',k:navn(n.t),d}]},
    // Kortet viser seg første gang du er i spillet den dagen. Dagene er alle du har igjen, også når flere er kjøpt på forhånd.
    function kort(L){const h=har(L,/^\W*riftcrystal\s*mining\s*permit\W*$/i,x=>x.y<220),t=h&&en1(L.map(x=>/^\W*remaining\W*(\d{1,3})\s*d\W*$/i.exec(x.t)).filter(Boolean));return t&&+t[1]<=400?[{type:'kort',k:'Riftcrystal Mining Permit',d:{igjen:+t[1]}}]:[]},
    // Energien står øverst til høyre på kartet og ved inngangen til en kamp, og under belønningen etterpå. City Stamina står til venstre for den på kartet, og fylles bare én gang i uken.
    function energi(L){const T=L.filter(x=>x.y<75&&x.x>1250).map(x=>({x,v:brok(x.t)})).filter(o=>o.v&&o.v[1]>=200).sort((a,b)=>a.x.x-b.x.x),kart=har(L,/^\W*anomaly\s*commission\W*$/i,x=>x.y>960),inn=har(L,/^\W*character\s*pixels\s*cost\W*$/i),ny=har(L,/^\W*item\s*obtained\W*$/i,x=>x.y<330),P=(v,x)=>[{type:'dag',k:'Character Pixels',d:{v:v[0],tak:v[1]}},...(x||[])];
      if(kart&&T.length===2&&T[0].v[1]<=700)return P(T[1].v,[{type:'uke',k:'City Stamina',d:{v:T[0].v[0],tak:T[0].v[1]}}]);
      if(inn&&T.length===1){const h=L.filter(x=>x.x>1200&&x.x<1400&&x.y>80&&x.y<190&&x.h>50&&navn(x.t))[0],r=en1(L.map(x=>/^\W*recommended\s*team\s*l[vw]l\W*(\d{1,3})\W*$/i.exec(x.t)).filter(Boolean)),c=en1(L.filter(x=>x.y>880&&x.x>1600).map(x=>/^\W*x?\s*(\d{2,3})\W*$/i.exec(x.t)).filter(Boolean));return P(T[0].v,h&&r?[{type:'domene',k:navn(h.t),d:{anbefalt:+r[1],...(c?{pris:+c[1]}:{})}}]:[])}
      if(ny&&har(L,/^\W*try\s*again\W*$/i)){const v=en1(L.filter(x=>x.y>800&&x.y<900&&x.x>1000&&x.x<1350).map(x=>brok(x.t)).filter(Boolean));if(v&&v[1]>=200&&v[0]<=v[1])return P(v,[{type:'klart',k:'Anomaly',d:{igjen:v[0]}}])}return[]},
    // Participation: 100 av 100 er alt for i dag. Tallet er stort og står over ordet. Oppdragene ligger på kort ved siden av hverandre, og et kort som er halvt utenfor, tas ikke med.
    function deltakelse(L){const a=har(L,/^\W*participation\W*$/i,x=>x.x<500&&x.y<330);if(!a||![20,40,60,80,100].every(n=>L.some(x=>x.x>600&&Math.abs(x.y-a.y)<14&&tall(x.t)===n)))return[];const ut=[],N=en1(L.filter(x=>x.h>50&&x.x>330&&x.x<520&&x.y>170&&x.y<a.y&&/^\W*\d{1,3}\W*$/.test(x.t))),v=N&&+N.t.replace(/\D/g,'');if(N&&v<=100&&v%10===0)ut.push({type:'dag',k:'Participation',d:{v,tak:100}});
      for(const x of L){const b=x.y>690&&x.y<750&&brok(x.t);if(!b||mx(x)<435||mx(x)>1545||b[0]>b[1])continue;const n=ganger(L.filter(y=>y.y>590&&y.y<700&&Math.abs(mx(y)-mx(x))<45).sort((p,q)=>p.y-q.y).map(y=>y.t).join(' '));if(n.length>5)ut.push({type:'oppdrag',k:n,d:{v:b[0],tak:b[1],hver:'dag'}})}
      const g=en1(L.map(x=>/annulith\s*obtained\W*(\d{1,3})\s*%/i.exec(x.t)).filter(Boolean));if(g&&+g[1]<=100)ut.push({type:'utforsk',k:'Annulith',d:{pst:+g[1]}});return ut},
    // Kafeen: nivået, det som ligger klart, og hva den tjener i timen. Når pengene hentes, viser en kvittering summen.
    function kafe(L){const ut=[],k=har(L,/^\W*revenue\s*report\W*$/i),s=k&&har(L,/^\W*total\s*store\s*revenue\W*$/i);if(s){const v=en1(L.filter(x=>x.y>s.y+30&&x.y<s.y+150&&x.h>50&&Math.abs(mx(x)-960)<220).map(x=>tall(x.t)).filter(x=>x!==null)),f=en1(L.filter(x=>x.y<70&&x.x>1500&&/^\d[\d,]+$/.test(x.t)).map(x=>tall(x.t)));if(v!==null)ut.push({type:'kafe-hentet',k:'The Cafe by Origen',d:{v}});if(f!==null)ut.push({type:'valuta',k:'Fons',d:{v:f}});return ut}
      if(!har(L,/^\W*shop\s*management\W*$/i,x=>x.y<80))return[];const l=har(L,/^\W*level\W*$/i,x=>x.x<250),t=har(L,/^\W*total\s*revenue\W*$/i,x=>x.x<500),o=har(L,/^\W*total\s*operating\s*time\W*$/i),n=l&&ved(L,l,90),v=t&&en1(L.filter(x=>x.y>t.y+20&&x.y<t.y+140&&x.x<660&&x.h>50).map(x=>tall(x.t)).filter(x=>x!==null)),r=en1(L.filter(x=>x.x<660&&x.y>800).map(x=>/^\W*(\d[\d,]*\.\d{2})\s*\/\s*h\W*$/i.exec(x.t)).filter(Boolean)),q=o&&ved(L,o,160),m=q&&/^(\d{1,3}):(\d\d):(\d\d)$/.exec(q.t);
      return n&&tall(n.t)>0&&tall(n.t)<=100&&v!==null&&r?[{type:'kafe',k:'The Cafe by Origen',d:{niva:tall(n.t),v,time:+r[1].replace(/,/g,'')}},...(m&&+m[1]===72?[{type:'kafe-full',k:'The Cafe by Origen',d:{timer:72}}]:[])]:[]},
    // Circle Bounty, som er Battle Pass: nivået, poengene og hvor lenge det varer. Overskriften ruller, så siden kjennes på resten.
    function pass(L){if(!har(L,/^\W*purchase\s*levels\W*$/i,x=>x.x>1400&&x.y<230))return[];const n=en1(L.filter(x=>x.x>320&&x.x<470&&x.y>130&&x.y<200&&x.h>60).map(x=>tall(x.t)).filter(x=>x!==null)),p=en1(L.filter(x=>x.x>400&&x.x<700&&x.y>140&&x.y<200).map(x=>brok(x.t)).filter(Boolean)),u=en1(L.map(x=>/point\s*limit\W*(\d[\d,]*)\s*\/\s*(\d[\d,]*)\W*$/i.exec(x.t)).filter(Boolean)),t=en1(L.filter(x=>x.y>980&&/^\W*time\s*remaining/i.test(x.t)).map(x=>kortTid(x.t)).filter(x=>x!==null)),ut=[];
      if(n&&n<=70&&p&&p[1]===1000&&p[0]<1000&&t!==null)ut.push({type:'pass',k:'Circle Bounty',d:{v:n,tak:70,poeng:p[0],avPoeng:1000,igjenMin:t}});if(u&&tall(u[1])!==null&&tall(u[2])&&tall(u[1])<=tall(u[2]))ut.push({type:'uke',k:'Battle Pass EXP',d:{v:tall(u[1]),tak:tall(u[2])}});
      // Den betalte rekken. Så lenge knappen for å låse den opp står der, er den ikke kjøpt. Er resten av siden lest og knappen borte, spør MAYA.
      const rad=L.some(x=>x.x<560&&x.y>720&&/^\W*elite\s*hunter\W*$/i.test(x.t))&&L.some(x=>x.x<560&&x.y<500&&/^\W*standard\s*hunter\W*$/i.test(x.t));if(rad&&t!==null)ut.push({type:'passkjop',k:'Elite Hunter Supplies',d:{kjopt:har(L,/^\W*unlock\s*elite/i)?0:1,igjenMin:t}});
      const dag=har(L,/^\W*daily\s*login\W*$/i,x=>x.x>600);for(const x of L){const b=x.x>640&&x.x<720&&x.y>250&&/^\W*\(.*\)\W*$/.test(x.t)&&brok(x.t);if(!b||b[0]>b[1])continue;const y=L.filter(y=>y.y<x.y&&x.y-y.y<80&&Math.abs(y.x-x.x)<30&&!brok(y.t)).sort((a,b)=>b.y-a.y)[0],k=y&&ganger(y.t);if(k)ut.push({type:'oppdrag',k,d:{v:b[0],tak:b[1],...(dag?{hver:'dag'}:{})}})}return ut},
    // Et event: navnet står stort øverst til høyre, og tiden under det. Timene er nok, for de gir siste dag.
    function event(L){if(!har(L,/^\W*event\W*$/i,x=>x.x<200&&x.y<80)||!har(L,/^\W*limited.?time\W*$/i,x=>x.x<200))return[];const h=en1(L.filter(x=>x.h>=70&&x.x>1000&&x.y>110&&x.y<240&&navn(x.t).length>3)),t=en1(L.filter(x=>x.x>1600&&x.y>225&&x.y<300).map(x=>kortTid(x.t)).filter(x=>x!==null));return h&&t?[{type:'event',k:navn(h.t),d:{igjenMin:t}}]:[]},
    // Banneret: hvem det er, hvor lenge det varer, og hvor mange kast som er brukt av de 90.
    function banner(L){if(!har(L,/^\W*arc\s*research\W*$/i,x=>x.y>960)||!har(L,/^\W*guarantee[sd]\s*s.class\s*character\W*$/i))return[];const h=en1(L.filter(x=>x.h>=70&&x.x>1100&&x.y>110&&x.y<220&&navn(x.t).length>3)),t=en1(L.filter(x=>x.y>220&&x.y<300&&/^\W*remaining/i.test(x.t)).map(x=>kortTid(x.t)).filter(x=>x!==null)),f=en1(L.map(x=>/^\W*(.{2,30}?)\s*within\s*roll\W*90\W*$/i.exec(x.t)).filter(Boolean)),v=en1(L.filter(x=>x.x>1380&&x.x<1480&&x.y>340&&x.y<400).map(x=>brok(x.t)).filter(b=>b&&b[1]===90)),ut=[];
      if(h&&t&&f&&navn(f[1]))ut.push({type:'banner',k:navn(h.t),d:{hvem:navn(f[1]),igjenMin:t}});if(v&&v[0]<=90)ut.push({type:'garanti',k:'Limited Board',d:{v:v[0],tak:90}});
      const N=L.filter(x=>x.y<70&&x.x>1100&&x.x<1780&&/^\d[\d,]*$/.test(x.t)).map(x=>({v:tall(x.t),h:x.x+x.b})),a=en1(N.filter(x=>x.h>1525&&x.h<1560)),d=en1(N.filter(x=>x.h>1360&&x.h<1395));if(a&&a.v!==null)ut.push({type:'valuta',k:'Annulith',d:{v:a.v}});if(d&&d.v!==null)ut.push({type:'valuta',k:'Solid Dice',d:{v:d.v}});return ut},
    // Listen over kast: hva du fikk, og når. En rad er med bare når både navnet og tiden er lest.
    function kast(L){if(!har(L,/^\W*dice\s*roll\s*records\W*$/i)||!har(L,/^\W*acquisition\s*time\W*$/i))return[];const M=['january','february','march','april','may','june','july','august','september','october','november','december'],ut=[];
      for(const x of L){
        const m=/^\W*([a-z]{3,})\.?\s*(\d{1,2}),\s*(\d{4})\s*((?:[01]\d|2[0-3]):[0-5]\d:[0-5]\d)\W*$/i.exec(x.t);if(!m)continue;
        const måned=m[1].toLowerCase(),i=M.findIndex(n=>måned===n||måned===n.slice(0,3)||måned==='sept'&&n==='september');
        if(i<0||!+m[3]||+m[2]<1||+m[2]>new Date(Date.UTC(+m[3],i+1,0)).getUTCDate())continue;
        const n=en1(L.filter(y=>y.x<1000&&y.x+y.b/2>650&&Math.abs(midt(y)-midt(x))<14).map(y=>/^\W*(character|arc)\s*[-–—]\s*(.+)$/i.exec(y.t)).filter(Boolean)),k=n&&navn(n[2]);if(!k)continue;const dag=`${m[3]}-${String(i+1).padStart(2,'0')}-${m[2].padStart(2,'0')}`;ut.push({type:'kast',k,d:{slag:n[1].toLowerCase()==='arc'?'arc':'karakter',dag,kl:m[4]}});if(/^c/i.test(n[1]))ut.push({type:'eier',k,d:{}})}return ut},
    function rang(L){const ut=[];for(const[re,k,tak]of[[/^\W*hunter\s*level\W*(\d{1,3})?\W*$/i,'Hunter Level',100],[/^\W*appraisal\s*level\W*(\d{1,2})\W*$/i,'Appraisal Level',20]]){const T=L.map(x=>({x,m:re.exec(x.t)})).filter(o=>o.m);if(T.length!==1)continue;const o=T[0],v=o.m[1]?+o.m[1]:(x=>x&&tall(x.t))(ved(L,o.x,60));if(v>0&&v<=tak)ut.push({type:'rang',k,d:{v}})}return ut},
    // Kartet: hvor mye av området som er utforsket. Navnet på området står rett over.
    function kart(L){const x=en1(L.map(x=>({x,m:/^\W*footprint\s*points\s*(\d{1,3})\s*%\W*$/i.exec(x.t)})).filter(o=>o.m&&o.x.y<140&&+o.m[1]<=100)),n=x&&en1(L.filter(y=>y!==x.x&&y.x<400&&y.y<x.x.y&&x.x.y-y.y<45&&navn(y.t).length>3));return n?[{type:'utforsk',k:navn(n.t),d:{pst:+x.m[1]}}]:[]}
  ];
  // Kampene. «Enemies Left» står til venstre så lenge kampen varer, og «Challenge Successful» midt på når den er vunnet. Helsen nederst sier hvem som er på banen, for den høyeste helsen er den samme som på siden til karakteren.
  // Skaden leses aldri: tallene ligger oppå hverandre og flytter seg.
  const NTEKAMP={felt:{merke:[80,298,186,38],teller:[80,336,64,40],hp:[896,996,130,34],niva:[762,998,48,32]},midt:[560,150,800,300]};
  // Skilletegnet mellom de to tallene leses ikke alltid. Da må begge halvdelene være like lange, og det første tallet kan aldri være størst.
  const helse=t=>{const s=t.replace(/[\s,.:]/g,''),m=/^(\d{3,6})\D+(\d{3,6})$/.exec(s),h=/^\d{6,12}$/.test(s)&&s.length%2===0?[0,s.slice(0,s.length/2),s.slice(s.length/2)]:null,[,a,b]=m||h||[];return b&&!/^0/.test(a+'')&&!/^0/.test(b)&&+a<=+b?+b:null};
  // Får det som sto i hvert bilde, og svarer med en kamp når den er vunnet. Tiden er med bare når kampen er sett fra begynnelsen til slutten uten opphold.
  const kampvakt=(K,fra=0)=>{let k=null,neste=0,tapt=-1e9;const tell=(M,x)=>M.set(x,(M.get(x)||0)+1);return{
    // Hva som skal leses nå. Utenfor en kamp holder det å se etter ordene to ganger i sekundet.
    vil(t){if(t<neste)return k?['hp','niva']:[];neste=t+(k?.18:.45);return k?t-k.sist>.3?['merke','midt','hp','niva']:['merke','teller','hp','niva']:['merke']},
    // Tiden det er trygt å begynne på igjen fra, om lesingen blir avbrutt.
    til:t=>k?Math.min(t,Math.max(0,k.fra-1.5)):t,
    // En som bare var på banen et øyeblikk, står der i noen få bilder. Derfor leses helsen i alle bildene, også i de siste før kampen er vunnet.
    se(t,x){
      const inn=()=>{const hp=helse(x.hp||''),n=/^\W*(\d{1,3})\W*$/.exec(x.niva||'');if(hp&&n&&+n[1]>0&&+n[1]<=100)tell(k.H,n[1]+'|'+hp)};if(k)inn();if(x.merke===undefined)return null;
      if(/enem(y|ies)\s*left/i.test(x.merke||'')){if(!k)k={fra:t,sist:t,hel:t-fra>1&&t-tapt>600,F:new Map,H:new Map};else if(t-k.sist>2)k.hel=false;k.sist=t;
        const f=/^\D*(\d{1,2})\s*\/\s*(\d{1,2})\D*$/.exec(x.teller||'');if(f&&+f[1]<=+f[2]&&+f[2]>0)tell(k.F,+f[2]);return null}
      if(!k)return null;
      if(/challenge\s*successful/i.test(x.midt||'')){const F=[...k.F].filter(f=>f[1]>1).sort((a,b)=>b[1]-a[1]),hvem=[...k.H].filter(h=>h[1]>1).map(h=>h[0].split('|').map(Number)),d={...(k.hel?{sek:Math.round(k.sist-k.fra)}:{}),...(F.length?{fiender:F[0][0]}:{}),hvem},ut={type:'kamp',k:'Fight',d,ett:true,fra:k.fra};k=null;return hvem.length?ut:null}
      if(t-k.sist>6){k=null;tapt=t}return null}}};
  const SPILL=[{re:/genshin/i,navn:'Genshin Impact',les:genshin},{re:/neverness\s*to\s*everness|^\W*(?:neverness|nte|htgame)\W*$/i,navn:'Neverness to Everness',les:nte,kamp:NTEKAMP}],finnSpill=n=>SPILL.find(s=>s.re.test(n))||null;
  // Alt ett bilde sier. En oppskrift som feiler, skal ikke ta med seg de andre.
  // px(x,y,fra,til) er lysstyrken i en ring rundt et punkt.
  const bilde=(S,L,px)=>{const G=god(L),ut=[];for(const f of S.les)try{ut.push(...f(G,px))}catch{}return ut};
  // Bildene samles til funn. Det samme på rad er ett funn. Det er sikkert når det sto likt i minst to bilder, eller når det er en setning spillet bare viser et øyeblikk (ett).
  // Belønningene bygges opp mens de vises, så alle bildene av samme liste regnes sammen. En ting er med når den sto likt i minst to av dem.
  const ting=R=>{const G=[],ut=[];for(const{t,e}of R)for(const x of e)if(x.type==='fikk-ting'){const g=G.at(-1);g&&t-g.til<12?(g.til=t,g.L.push(x)):G.push({t,til:t,L:[x]})}
    for(const g of G){const M=new Map;for(const x of g.L)for(const[k,v]of Object.entries(x.d)){const n=k+'|'+v;M.set(n,(M.get(n)||0)+1)}const d={},best={};for(const[n,c]of M){const i=n.lastIndexOf('|'),k=n.slice(0,i);if(c>1&&c>(best[k]||0)){best[k]=c;d[k]=+n.slice(i+1)}}if(Object.keys(d).length)ut.push({t:g.t,til:g.til,type:'fikk-ting',k:g.L.some(x=>x.k==='Domain')?'Domain':'Reward',d,n:g.L.length,sikker:true})}// Knappen «Leave Domain» rakk ikke alltid å komme frem. De samme tingene som i en annen runde er samme domene.
    const N=x=>Object.keys(x.d).sort().join('|'),D=new Set(ut.filter(x=>x.k==='Domain').map(N));for(const x of ut)if(D.has(N(x)))x.k='Domain';return ut};
  // Én bokstav feil i et navn («Testna» for «Testina») er en lesefeil når det rette står minst tre ganger så ofte i det samme opptaket. Romertall og nivåer røres ikke, for der er én bokstav et annet sted.
  const en=(a,b)=>{if(Math.abs(a.length-b.length)>1||Math.min(a.length,b.length)<6)return false;let i=0,j=0;while(i<a.length&&a[i]===b[i])i++;while(j<a.length-i&&j<b.length-i&&a.at(-1-j)===b.at(-1-j))j++;return Math.max(a.length,b.length)-i-j===1},FOLK=/^(karakter|talenter|constellation|artifakter|vaapen|eier|fikk)$/;
  const rett=R=>{const M={folk:new Map,utforsk:new Map},legg=(g,n)=>M[g].set(n,(M[g].get(n)||0)+1);for(const{e}of R)for(const x of e)x.type==='lag'?x.d.navn.forEach(n=>legg('folk',n)):FOLK.test(x.type)?legg('folk',x.k):x.type==='utforsk'&&legg('utforsk',x.k);
    const N=(g,n)=>{let ut=n,c=M[g].get(n)*3;for(const[m,k]of M[g])if(m!==n&&k>=c&&en(m,n)){ut=m;c=k+1}return ut};
    return R.map(r=>({t:r.t,e:r.e.map(x=>x.type==='lag'?{...x,d:{navn:x.d.navn.map(n=>N('folk',n))}}:FOLK.test(x.type)?{...x,k:N('folk',x.k)}:x.type==='utforsk'?{...x,k:N('utforsk',x.k)}:x)}))};
  // Navnene spillet har, står i ginavn.js. «Vesña» og «esna» er Vesna: samme navn uten streker og prikker, eller én bokstav feil i det eneste navnet med samme element. Et navn som ikke ligner på akkurat ett, står som det ble lest.
  const fold=s=>s.normalize('NFD').replace(/[^\p{L}\p{N}]/gu,'').toLowerCase(),ett=(a,b)=>{if(a===b||Math.abs(a.length-b.length)>1)return false;let i=0,j=0;while(i<a.length&&a[i]===b[i])i++;while(j<a.length-i&&j<b.length-i&&a.at(-1-j)===b.at(-1-j))j++;return Math.max(a.length,b.length)-i-j===1};
  const navnerett=GI=>{const K=Object.keys(GI||{}).map(n=>[fold(n),n,GI[n][1]]),M=new Map(K.map(([f,n])=>[f,n])),H=new Map,en=(k,el='')=>{const i=k+'|'+el;if(!H.has(i)){const f=fold(k);let n=M.get(f);if(!n&&f.length>=(el?4:6)){const L=K.filter(x=>(!el||x[2]===el)&&ett(f,x[0]));if(L.length===1)n=L[0][1]}H.set(i,n||k)}return H.get(i)};
    return e=>e.map(x=>{if(x.type==='lag'&&Array.isArray(x.d.navn))return{...x,d:{...x.d,navn:x.d.navn.map(n=>en(String(n)))}};if(!FOLK.test(x.type))return x;const k=en(x.k,x.d.element);return k===x.k?x:{...x,k}})};
  function samle(R0){
    R0=rett([...R0].sort((a,b)=>a.t-b.t));const R=R0.map(r=>({t:r.t,e:r.e.filter(x=>x.type!=='fikk-ting')})),F=[],siste=new Map;
    // Samme figur kan stå på flere rader i bildet. Hvert kast har sin egen tid.
    for(const{t,e}of R)for(const x of e){
      const s=JSON.stringify(x.d),n=x.type+'|'+x.k+(x.type==='kast'?'|'+s:x.type==='kamp'?'|'+x.fra:''),f=siste.get(n);
      if(f&&f.s===s&&t-f.til<=(x.ett?20:120)){if(t!==f.til)f.n++;f.til=t}
      else{const y={t:x.fra??t,til:t,type:x.type,k:x.k,d:x.d,n:1,s,ett:x.ett};F.push(y);siste.set(n,y)}
    }
    // Kampen får navnet på stedet du gikk inn, også når du tar den om igjen med en gang.
    let sted=null;for(const f of F.filter(f=>f.type==='domene'||f.type==='kamp').sort((a,b)=>a.t-b.t))if(f.type==='domene')sted=f;else if(sted&&f.t-sted.til<120){f.k=sted.k;sted={k:f.k,til:f.til}}
    return[...F.map(({s,ett,...f})=>({...f,sikker:f.n>1||!!ett})),...ting(R0)].sort((a,b)=>a.t-b.t)}
  // Er dagens oppdrag gjort? 4 av 4 er gjort, og er belønningen hentet hos Katheryne også, er dagen ferdig.
  const daglig=o=>{const spill=finnSpill(o.n)?.navn,S=o.e.filter(e=>e.sikker);
    if(spill==='Neverness to Everness')return S.flatMap(e=>{const F=(felt,x)=>[{t:e.t,til:e.til,felt,v:e.d.v,tak:e.d.tak,n:e.n,sikker:true,...x}];return e.type==='dag'&&e.k==='Participation'?F('daglig'):e.type==='dag'&&e.k==='Character Pixels'?F('energi'):e.type==='pass'?F('pass',{poeng:e.d.poeng,avPoeng:e.d.avPoeng,igjenMin:e.d.igjenMin}):[]});
    if(spill!=='Genshin Impact')return[];const fire=S.filter(e=>e.d.v===4&&e.d.tak===4&&(e.type==='dag'&&e.k==='Commissions'||e.type==='oppdrag'&&/^claim daily commission rewards/i.test(e.k))),h=S.filter(e=>e.type==='dagferdig');
    return[...fire.map(e=>({t:e.t,til:e.til,felt:'daglig',v:4,tak:4,n:e.n,sikker:true})),...h.map(e=>({t:e.t,til:e.til,felt:'daglig',v:4,tak:4,n:e.n,sikker:true,hentet:1}))].sort((a,b)=>a.t-b.t)};
  // Bestemmer hvilke bilder det er verdt å lese teksten i. Får ti bilder i sekundet som ruter med lysstyrke, og svarer 0 (hopp over), 1 (les) eller 2 (les igjen i en annen størrelse). ulike(a,b,g) er hvor stor del av rutene som skiller mer enn g.
  // En side som åpnes, gir et sprang og så ro. Da leses den med en gang. Vanlig spill uten noen side sjekkes sjeldnere.
  const vakt=ulike=>{let sist,lest,lestT=-9,sprang=-9,svar='',likt=0,tomt=0,to=false,etter=0;return{
    se(r,t){const u=ulike(r,sist,6);sist=r;if(u>.35){sprang=t;etter=0}
      // Noen sider åpnes med en lang bevegelse bak teksten, som karakterene i Neverness to Everness. Derfor sjekkes det tre ganger etter et sprang, også mens det rører seg.
      if(u>.12&&!(likt&&u<.35)){if(u>.35||etter>2||t-sprang<[.4,1.2,2.2][etter]||t-lestT<.35)return 0;etter++;to=false;lest=r;lestT=t;return 1}const v=ulike(r,lest,4),ny=v>.03,gikk=t-lestT;
      if(v<.0015&&lest){if(to||!likt)return 0;to=true;lestT=t;return 2}
      if(ny?likt?gikk<(likt>3?.5:.15):t-sprang<.45?gikk<(tomt>12?.35:.15):gikk<(tomt>20?1.6:.6):gikk<(likt?likt>2?3:.6:.9))return 0;
      to=false;lest=r;lestT=t;return 1},
    svar(e){const s=JSON.stringify(e);if(e.length){likt=s===svar?likt+1:1;tomt=0}else{likt=0;tomt++}svar=s}}};
  return{VERSJON,SPILL,finnSpill,bilde,samle,navnerett,daglig,vakt,kampvakt};
};
