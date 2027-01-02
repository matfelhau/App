// Oppskriftene for å lese tall fra opptak: én liten oppskrift per spill og tall. Den sier hvor på skjermen tallet står, hvordan det ser ut, og hva som er mulig.
// Mål er oppgitt for et bilde på 1920 x 1080 og skaleres med vinduet. Menyene følger den korteste veien, og «hoyre» betyr at utsnittet måles fra høyre kant.
// Passer ikke alt i oppskriften, blir svaret «ikke sikker» eller ingenting. Det gjettes aldri. Øk VERSJON når en oppskrift endres, så opptakene leses på nytt.
// BAND er det øverste som energi og Battle Pass trenger. HEL er resten av skjermen, unntatt nederst, der spillet viser UID-en. Den hentes aldri.
const VERSJON=5,BAND=340,HEL=1030,RUNDER={hall:'Forgotten Hall',fiksjon:'Pure Fiction',skygge:'Apocalyptic Shadow'};
module.exports=({battlepass})=>{
  // «tall/tak» øverst til høyre. Teksten kan ha et pluss etter seg, og ikonet foran kan bli lest som et tegn.
  const energi=(tak,reserve)=>L=>{
    const T=L.map(x=>({...x,m:/^\D{0,2}(\d{1,4})\s*\/\s*(\d{3})\s*[+十]?$/.exec(x.t)})).filter(x=>x.m&&(+x.m[2]===tak||+x.m[2]>=160&&+x.m[2]<=600&&+x.m[2]%20===0));if(T.length!==1)return null;const x=T[0],v=+x.m[1];
    // Et tall med null foran, eller langt over det som går an, er lest feil.
    if(/^0\d/.test(x.m[1])||v>2400)return null;const s={v,tak:+x.m[2],p:x.p,b:[x.x,x.y,x.b,x.h],kjent:+x.m[2]===tak};
    // Reserven i Star Rail står rett til venstre, men bare når Immersifier «n/12» står til høyre, eller når «Rules» står til venstre for begge (Survival Index). Ellers kan tallet være noe annet, som Stellar Jade.
    if(reserve){const rad=y=>y!==x&&Math.abs(y.y+y.h/2-x.y-x.h/2)<x.h*.6,h=L.some(y=>rad(y)&&y.x>x.x&&/^\D{0,2}\d{1,2}\s*\/\s*12\b/.test(y.t)),r=L.filter(y=>rad(y)&&y.x<x.x&&x.x-y.x-y.b<x.h*6&&/^\d{1,4}$/.test(y.t));if(r.length===1&&+r[0].t<=2400&&(h||L.some(y=>rad(y)&&/^\W*i?\W*rules$/i.test(y.t)&&y.x+y.b<=r[0].x)&&!L.some(y=>rad(y)&&y!==r[0]&&y.x>x.x&&/\d/.test(y.t))))s.res=+r[0].t}
    return s};
  const pass=spill=>L=>{const s=battlepass(L);return s?.spill===spill?{v:s.nivaa,tak:s.maks,p:1,kjent:true,poeng:s.poeng,avPoeng:s.avPoeng,igjenMin:s.igjenMin}:null};
  // Handbook i Genshin: hvor mange ganger ukens bosser fortsatt koster halvparten. Spillet sier det selv med denne setningen, som kan være delt på to linjer.
  const ukesboss=L=>{const T=L.map((x,i)=>({x,m:/cost.?halving\s*opportunit\w*\s*this\s*week\s*[:.]?\s*(\d)\s*\/\s*3\b/i.exec(x.t+' '+(L[i+1]?.t||''))})).filter(x=>x.m&&x.m.index<x.x.t.length);return T.length===1&&+T[0].m[1]<=3?{v:+T[0].m[1],tak:3,p:T[0].x.p,kjent:true}:null};
  // Siden for ekspedisjoner i Genshin sier selv hvor mange som er ute («Expedition Limit: 5/5»). Kartet viser bare ett land om gangen, så tidene og de ferdige gjelder det landet som er åpent.
  const LAND=/^\W*(mondstadt|liyue|inazuma|sumeru|fontaine|natlan|nod.?krai|snezhnaya)$/i,GRENSE=/expedition\s*limit\W*(\d)\s*\/\s*(\d)\b/i;
  const ekspedisjon=L=>{const land=L.filter(x=>LAND.test(x.t)&&x.x<700),G=L.map(x=>({p:x.p,m:GRENSE.exec(x.t)})).filter(x=>x.m);if(land.length<3||Math.max(...land.map(x=>x.x))-Math.min(...land.map(x=>x.x))>120||G.length!==1)return null;const v=+G[0].m[1],tak=+G[0].m[2];if(!tak||tak>8||v>tak)return null;
    const ferdig=L.filter(x=>/^\W*expedition\s*complete\W*$/i.test(x.t)).length,tid=L.map(x=>/^\W*(\d{1,2})\s*h\s*(\d{1,2})\s*m\W*$/i.exec(x.t)).filter(m=>m&&+m[1]<=20&&+m[2]<60).map(m=>+m[1]*60+ +m[2]);
    return{v,tak,p:G[0].p,kjent:true,...(ferdig?{ferdig}:{}),...(tid.length?{igjenMin:Math.min(...tid)}:{})}};
  // Commissions i Handbook: hvor mange av dagens fire som er gjort, og om belønningen er hentet. «Daily rewards claimed» står der bare når den er det.
  const daglig=L=>{const D=L.filter(x=>/^\W*daily\s*commission$/i.test(x.t)),T=D.flatMap(d=>L.filter(x=>x.x>d.x&&x.x-d.x<d.b*2.5&&Math.abs(x.y+x.h/2-d.y-d.h)<d.h*1.2).map(x=>({p:x.p,m:/^\W*([0-4])\s*\/\s*4$/.exec(x.t)})).filter(x=>x.m));if(T.length!==1||!L.some(x=>/daily\s*training\s*progress/i.test(x.t)))return null;const v=+T[0].m[1],hentet=L.some(x=>x.p>=.9&&/^\W*daily\s*rewards\s*claimed\W*$/i.test(x.t));
    return hentet&&v<4?null:{v,tak:4,p:T[0].p,kjent:true,...(hentet?{hentet:1}:{})}};
  // Månedskortet i Star Rail vises første gang du logger inn hver dag: «Express Supply», og hvor mange dager som er igjen.
  const maanedskort=L=>{if(!L.some(x=>/^\W*express\s*supply\W*$/i.test(x.t)))return null;const T=L.map(x=>({p:x.p,m:/^\W*time\s*remaining\W*(\d{1,4})\s*d\W*$/i.exec(x.t)})).filter(x=>x.m);return T.length===1&&!/^0\d/.test(T[0].m[1])?{v:+T[0].m[1],tak:0,p:T[0].p,kjent:true}:null};
  // Treasures Lightward i Star Rail: listen til venstre har stjernene i hver utfordring under navnet, eller «No Data» når den ikke er prøvd i denne runden. Navnet kan også stå under «Latest Update», over de andre, så det nederste gjelder. Tiden som er igjen, står bare til høyre, for den som er valgt.
  const runde=(navn,tak)=>L=>{if(!L.some(x=>/treasures\s*lightward/i.test(x.t)&&x.y<120))return null;const re=new RegExp('^\\W*'+navn.replace(' ','\\s*')+'\\W*$','i'),N=L.filter(x=>re.test(x.t)),n=N.filter(x=>x.x<700).sort((a,b)=>b.y-a.y)[0];if(!n)return null;
    const T=L.filter(x=>x.y>n.y+n.h*.6&&x.y<n.y+n.h*2.6&&x.x<n.x+n.h*7&&x.x+x.b>n.x).map(x=>({p:x.p,m:/(?:^|\D)(\d{1,2})\s*\/\s*(\d{2})(?!\d)/.exec(x.t),tom:/^\W*no\s*data\W*$/i.test(x.t)})).filter(x=>x.m||x.tom);if(T.length!==1)return null;const m=T[0].m,s={v:m?+m[1]:0,tak:m?+m[2]:tak,p:Math.min(n.p,T[0].p)};if(s.v>s.tak||m&&/^0\d/.test(m[1]))return null;s.kjent=s.tak===tak;
    const D=N.some(x=>x.x>=700)?L.map(x=>/^\D{0,2}(\d{1,2})\s*d\s*(\d{1,2})\s*h\W*$/i.exec(x.t)).filter(Boolean):[];if(D.length===1&&+D[0][2]<24)s.igjenMin=+D[0][1]*1440+ +D[0][2]*60;return s};
  // Daily Training i Star Rail: aktiviteten, 0 til 500, står helt til venstre i raden med belønningene (0, 100, 200 …). Hele raden må være der, ellers er det ikke den siden.
  const trening=L=>{if(!L.some(x=>/^\W*daily\s*training\W*$/i.test(x.t)&&x.y<120))return null;const T=L.filter(x=>/^\W*(0|[1-5]00)\W*$/.test(x.t)&&x.y>300&&x.y<420).map(x=>({v:+x.t.replace(/\D/g,''),x:x.x+x.b/2,p:x.p})).sort((a,b)=>a.x-b.x),v=T[0],R=T.slice(1).map(x=>x.v);
    return v&&v.x<390&&R.filter(n=>n).join()==='100,200,300,400,500'?{v:v.v,tak:500,p:v.p,kjent:true}:null};
  // «BP Level» uten tallet ved siden av: se nærmere på feltet, fra teksten og litt til høyre for den.
  const bpNaer=L=>{const x=L.filter(x=>/^BP\s*Level\s*[:.]?$/i.test(x.t));return x.length===1?[x[0].x-x[0].h*.3,x[0].y-x[0].h*.8,x[0].b+x[0].h*2.6,x[0].h*2.8]:null};
  // Neverness to Everness: City Stamina står til venstre for energien og har andre tak, så bare det som er av 360, teller. Resten leses i sider.js (fra), i flere bilder enn her.
  const pixels=L=>energi(360)(L.filter(x=>/\/\s*360\D*$/.test(x.t)));
  const BOK=[384,176,1216,720];
  const passet={felt:'pass',utsnitt:[0,0,1920,BAND],lang:1920,stille:true};
  const lister={utsnitt:[0,0,1920,HEL],lang:1920,stille:true,ro:[290,280,1380,500]};
  // min er hvor mange minutter spillet bruker på ett poeng.
  const SPILL=[
    {re:/genshin/i,navn:'Genshin Impact',les:[{felt:'energi',min:8,utsnitt:[864,0,1056,108],hoyre:true,lang:1056,finn:energi(200)},{...passet,ro:[180,218,1340,44],naer:bpNaer,finn:pass('Genshin Impact')},{felt:'ukesboss',utsnitt:[0,0,1920,HEL],lang:1920,stille:true,ro:BOK,finn:ukesboss},{felt:'daglig',utsnitt:[0,0,1920,HEL],lang:1920,stille:true,ro:BOK,finn:daglig},{felt:'eksp',ved:['energi',/expedition\s*limit/i],utsnitt:[0,0,1920,HEL],lang:1920,finn:ekspedisjon}]},
    {re:/star ?rail/i,navn:'Honkai: Star Rail',les:[{felt:'energi',min:6,utsnitt:[864,0,1056,108],hoyre:true,lang:1056,finn:energi(300,true)},{...passet,finn:pass('Honkai: Star Rail')},{felt:'daglig',fullt:true,...lister,finn:trening},{felt:'kort',utsnitt:[0,0,1920,BAND],lang:1920,stille:true,ro:[700,40,520,130],finn:maanedskort},{felt:'hall',...lister,finn:runde('Forgotten Hall',36)},{felt:'fiksjon',...lister,finn:runde('Pure Fiction',12)},{felt:'skygge',...lister,finn:runde('Apocalyptic Shadow',12)}]},
    {re:/neverness\s*to\s*everness|^\W*(?:neverness|nte|htgame)\W*$/i,navn:'Neverness to Everness',les:[{felt:'energi',min:6,utsnitt:[864,0,1056,108],hoyre:true,lang:1056,finn:pixels},{felt:'daglig',fullt:true,ny:144e5,fra:'sider'},{felt:'pass',uke:12,fra:'sider'}]},
    // Alt i Endfield leses i sider.js. Taket på energien går opp med nivået på kontoen, og den fylles i andre steg enn ti, så her er det nok at tallet er lest to ganger (fri).
    {re:/^\W*(?:arknights\W*)?endfield\W*$/i,navn:'Arknights: Endfield',les:[{felt:'energi',min:7.2,fri:true,ny:324e5,fra:'sider'},{felt:'pass',ny:324e5,fra:'sider'}]},
    {re:/silver\s*palace/i,navn:'Silver Palace',les:[{felt:'energi',min:6,fri:true,fra:'sider'},{felt:'daglig',fullt:true,fra:'sider'},{felt:'pass',uke:12,fra:'sider'}]},
    {re:/wuthering\s*waves/i,navn:'Wuthering Waves',les:[{felt:'daglig',fullt:true,fra:'sider'}]},
    // Dagen skifter ved midnatt UTC.
    {re:/brown\s*dust\s*(?:2|ii)/i,navn:'Brown Dust 2',les:[{felt:'daglig',fullt:true,ny:0,fra:'sider'}]},
    {re:/zenless/i,navn:'Zenless Zone Zero',les:[{felt:'energi',min:6,fri:true,fra:'sider'},{felt:'daglig',fullt:true,fra:'sider'}]},
    // Nedtellingen i spillet 01.01.2027 gikk ut 20.00 UTC, og uken sluttet mandag 20.00 UTC.
    {re:/(?:^|\W)nikke(?:\W|$)/i,navn:'NIKKE',les:[{felt:'daglig',fullt:true,ny:72e6,fra:'sider'}]},
    // Seks minutter per poeng har to enige kilder (Research 01.01.2027), og 240 står i spillet.
    {re:/star\s*savior/i,navn:'StarSavior',les:[{felt:'energi',min:6,fri:true,ny:684e5,fra:'sider'}]},
    // Blue Archive: seks minutter per AP har to kilder (2.1.2027). Farten i Girls' Frontline 2 har kildene forskjellige tall for, så der samles energien uten å regne videre.
    {re:/^\W*blue\s*archive/i,navn:'Blue Archive',les:[{felt:'energi',min:6,fri:true,ny:684e5,fra:'sider'}]},
    {re:/^\W*stella\s*sora/i,navn:'Stella Sora',les:[{felt:'energi',min:6,fri:true,ny:72e6,fra:'sider'}]},
    {re:/girls\W*frontline\s*2|gf2[\s_]*exilium/i,navn:'Girls’ Frontline 2: Exilium',les:[{felt:'daglig',fullt:true,ny:324e5,fra:'sider'}]}];
  // Når en ny dag begynner, i millisekunder etter midnatt UTC. Genshin og Star Rail: 04 på serveren i Europa, som er 03 UTC hele året. Neverness to Everness: 05 på den samme serverklokken, 04 UTC hele året.
  const nyDag=o=>o.ny??108e5;
  // Står siden fremme når dagen skifter, hører tallet til dagen det først sto der. Svarer med det siste øyeblikket i den dagen, om kl er senere.
  const innenDag=(o,kl0,kl)=>Math.min(kl,(Math.floor((kl0-nyDag(o))/864e5)+1)*864e5+nyDag(o)-1);
  const finnSpill=n=>SPILL.find(s=>s.re.test(n))||null;
  // Utsnittet i bildets egne piksler. h er høyden på hele spillbildet, også når bare det øverste er hentet.
  const plass=(o,w,h)=>{const s=Math.min(w/1920,h/1080),[x,y,b,hh]=o.utsnitt,full=b>=1920;return full?[0,0,w,Math.round(hh*s)]:[Math.round(o.hoyre?w-(1920-x)*s:x*s),Math.round(y*s),Math.round(b*s),Math.round(hh*s)]};

  // Bakgrunnen bak mange sider beveger seg. ro er den delen av siden som står stille mens den er åpen, midt på skjermen, og er det som sammenlignes fra bilde til bilde. Tallene må stå i den.
  const ro=(o,w,h)=>{const s=Math.min(w/1920,h/1080),[x,y,b,hh]=o.ro;return[w/2+(x-960)*s,y*s,b*s,hh*s].map(Math.round)};
  // Lesingene fra ett opptak, [{t, felt, v, tak, ok, n}] med t i sekunder, blir til funn. Samme tall flere bilder på rad er ett funn.
  // Et funn er sikkert når det sto likt i minst to bilder, begge måtene å lese på var enige, og det går opp med det forrige sikre funnet.
  function samle(R,les){
    const ut=[];
    for(const o of les){let F=null,sist=null;const lukk=()=>{if(!F)return;F.sikker=F.n>1&&F.ok&&mulig(o,sist,F);if(F.sikker)sist=F;ut.push(F);F=null};
      for(const r of R.filter(r=>r.felt===o.felt).sort((a,b)=>a.t-b.t)){if(F&&(F.v!==r.v||F.tak!==r.tak||F.hentet!==r.hentet||F.poeng!==r.poeng||r.t-F.til>30))lukk();if(!F)F={...r,til:r.t,n:0,ok:true};F.til=r.t;F.n+=r.n||1;F.ok&&=!!r.ok;if(r.alt!==undefined)F.alt=r.alt;if(r.res!==undefined)F.res=r.res;if(r.igjenMin!==undefined&&(o.felt==='eksp'||o.felt in RUNDER))F.igjenMin=Math.min(F.igjenMin??1e9,r.igjenMin);if(r.ferdig)F.ferdig=Math.max(F.ferdig||0,r.ferdig)}lukk()}
    return enige(ut,les).map(({t,til,felt,v,tak,n,sikker,res,poeng,avPoeng,igjenMin,hentet,ferdig})=>({t:Math.round(t),til:Math.round(til),felt,v,tak,n,sikker,...(res===undefined?{}:{res}),...(poeng===undefined?{}:{poeng,avPoeng}),...(igjenMin===undefined?{}:{igjenMin}),...(hentet?{hentet}:{}),...(ferdig?{ferdig}:{})}))}
  // Sto det samme tallet sikkert et annet sted i det samme opptaket, og ingenting kan ha endret det imens, er også den andre lesingen sikker. Det gjelder også det som ble lest før denne regelen kom.
  function enige(E,les){
    E.sort((a,b)=>a.t-b.t);for(const o of les){const L=E.filter(e=>e.felt===o.felt);
      for(const e of L)if(!e.sikker&&!e.rettet&&L.some(s=>s.sikker&&s.v===e.v&&s.tak===e.tak&&s.poeng===e.poeng&&!!s.hentet===!!e.hentet&&(s.t<e.t?mulig(o,s,e):mulig(o,e,s))&&!L.some(m=>m.sikker&&m.v!==e.v&&(m.t-s.t)*(m.t-e.t)<0)))e.sikker=true}
    return E}
  // Mellom to lesinger øker energien med tiden. Alt den brukes på, og alt som fyller den, går opp i ti. Reserven i Star Rail kan hentes ut i alle mengder, så der må det holde at tallet ikke er for høyt uten grunn.
  function mulig(o,f,F){
    if(!f||o.fri||o.felt==='eksp'||o.felt==='daglig'||o.felt==='kort'||o.felt in RUNDER)return true;if(o.felt==='ukesboss')return F.v<=f.v||F.v===3;if(o.felt==='pass')return passMulig({...f,kl:f.til*1e3},{...F,kl:F.til*1e3,kl0:F.t*1e3},o.uke);const min=(F.t-f.til)/60;if(f.v>=f.tak)return F.v<=f.v||(F.v-f.v)%10===0||F.res!==undefined;
    const ventet=f.v+min/o.min;if(ventet>=f.tak)return true;const rest=((F.v-ventet)%10+10)%10;
    // Quick Farm i Star Rail tar det siste som mangler fra reserven, og da står det 0 igjen. Med 238 og 3 i reserve går det an å kjøre 24 ganger.
    if(F.v===0&&f.res!==undefined&&Math.ceil(ventet/10)*10-ventet<=f.res+.1)return true;return rest<=1.1||rest>=8.9||f.res!==undefined&&F.res!==undefined&&F.res<f.res&&F.v>f.v}
  // Nivået i Battle Pass går bare ned når et nytt pass har begynt. Det vet vi når tiden på det forrige er ute, eller når det nye slutter mye senere. Et pass varer i seks uker.
  // Et hopp langt over det en uke gir, og det du kan kjøpe på én gang, er også et tegn på at tallet er lest feil. `uke` er nivåene poengene i en uke gir: 10 000 i de fleste, 12 000 i Neverness to Everness og Silver Palace.
  function passMulig(a,b,uke=10){
    const D=864e5,slutt=x=>Number.isFinite(x.igjenMin)?x.kl+x.igjenMin*6e4:null,sa=slutt(a),sb=slutt(b);
    if(sa!==null&&(b.kl0>=sa-6e5||sb!==null&&sb-sa>7*D)||sa===null&&(sb!==null?a.kl<sb-43*D:b.kl0-a.kl>=42*D))return true;
    return b.v>=a.v&&b.v-a.v<=uke*2+uke*Math.floor(Math.max(0,b.kl0-a.kl)/(7*D))&&!(b.v===a.v&&b.poeng<a.poeng)}
  // Kan b stemme når a er lest før, også i et annet opptak? kl er når tallet sist sto der, og kl0 når det først gjorde det.
  function stemmer(o,a,b){
    const D=864e5,dag=t=>Math.floor((t-nyDag(o,t))/D),d=dag(b.kl0)-dag(a.kl);
    if(b.rettet&&a.rettet)return true;if(o.felt==='pass')return passMulig(a,b,o.uke);
    // Dagens oppdrag går bare opp til dagen skifter. Ukens bosser teller ned til mandag klokken 04 på serveren. 1. januar 1970 var en torsdag.
    if(o.felt==='daglig')return d>0||b.v>=a.v&&!(a.hentet&&!b.hentet);
    if(o.felt==='ukesboss')return b.v<=a.v||Math.floor((dag(b.kl0)+3)/7)>Math.floor((dag(a.kl)+3)/7);
    // Månedskortet mister én dag om dagen, og får 30 når det fornyes.
    if(o.felt==='kort'){const v=a.v-d;return v<0||((b.v-v+1)%30+30)%30<=2&&b.v>=v-1}
    // Færre stjerner betyr en ny runde, og en runde bytter ikke mens du spiller.
    if(o.felt in RUNDER)return b.v>=a.v||(Number.isFinite(a.igjenMin)?b.kl0>=a.kl+a.igjenMin*6e4-6e5:b.kl0-a.kl>=D/2);
    if(o.felt==='energi'){const t=a.kl/1e3;return mulig(o,{...a,til:t},{...b,t:Math.max(t,b.kl0/1e3)})}
    return true}
  // Lesingene av ett tall fra alle opptakene, eldste først. Den lengste rekken der hvert tall stemmer med det forrige, gjelder, og resten er feil lest. Det du har rettet selv, går foran.
  // Står to tall mot hverandre, gjelder det eldste til flere nye opptak sier det samme som det nye. Da kan én feil aldri stenge for alt som kommer etter.
  function kjede(o,L){
    const S=[],F=[];let best=-1;for(let i=0;i<L.length;i++){let j=-1;for(let k=i-1;k>=Math.max(0,i-200);k--)if((j<0||S[k]>S[j])&&stemmer(o,L[k],L[i]))j=k;S[i]=(L[i].rettet?1e4:1)+(j<0?0:S[j]);F[i]=j;if(best<0||S[i]>S[best])best=i}
    const ut=[];for(let i=best;i>=0;i=F[i])ut.push(L[i]);ut.reverse();
    if(o.felt==='pass'&&L.length>3&&best<L.length-3){const a=ut.at(-1);let i=L.length-3;if(nyttPass(o,a,L.slice(i))&&!ut.some(x=>x.rettet)){while(i-1>best&&stemmer(o,L[i-1],L[i]))i--;return[...ut,...L.slice(i)]}}
    return ut}
  // Kjøper du mange nivåer på én gang, ser det først ut som en feil. Sier tre nye opptak på rad det samme, stemmer det likevel, og nivåene før kjøpet blir stående.
  // Ned går det bare når ingen av passene har vist hvor lenge det varer, og de tre opptakene er fra minst tre dager. Ett siffer som mangler (19 lest som 9), regnes aldri som et nytt pass.
  function nyttPass(o,a,n){
    if(new Set(n.map(x=>x.id)).size<3||!stemmer(o,n[0],n[1])||!stemmer(o,n[1],n[2]))return false;if(n[0].v>a.v)return true;
    return[a,...n].every(x=>!Number.isFinite(x.igjenMin))&&n[2].kl-n[0].kl0>=2*864e5&&n.every(x=>!String(a.v).endsWith(String(x.v)))}
  // Hva som ble gjort, ut fra to lesinger etter hverandre. L er sikre lesinger av ett tall i ett spill, eldste først, med kl (når det sto der) og id (opptaket).
  // «bevis» er sant bare når spillet selv sier det. At energi er brukt, betyr at noe ble gjort, ikke hva. «utenfor» betyr at det skjedde mellom to opptak eller i et opptak som ikke viste det.
  function hendelser(o,L){
    // I Star Rail (fullt) er dagens oppdrag gjort når aktiviteten er 500. Om belønningen er hentet, står ikke der.
    // Dagen i Genshin og Star Rail skifter klokken 04 på serveren i Europa, som er 03 UTC. Belønningen hentes høyst én gang om dagen, så dagen er nøkkelen.
    if(o.felt==='daglig'){const D=new Map;for(const b of L)if(b.hentet||o.fullt&&b.v===b.tak){const s=Math.floor((b.kl0-nyDag(o,b.kl0))/864e5),dag=new Date(s*864e5).toISOString().slice(0,10);if(!D.has(dag))D.set(dag,{type:'dailies',fast:dag,kl:innenDag(o,b.kl0,b.kl),fraKl:Math.max(s*864e5+nyDag(o,b.kl0),...L.filter(a=>a.kl<b.kl0&&!a.hentet&&!(o.fullt&&a.v===a.tak)).map(a=>a.kl)),id:b.id,t:b.t,utenfor:false,n:b.v,bevis:true})}return[...D.values()]}
    const ut=[];for(let i=1;i<L.length;i++){const a=L[i-1],b=L[i],h=(type,x)=>ut.push({type,kl:b.kl,fraKl:a.kl,id:b.id,t:b.t,utenfor:a.id!==b.id,...x});
      if(o.felt==='energi'){const min=(b.kl0-a.kl)/6e4,ventet=a.v>=a.tak?a.v:Math.min(a.tak,a.v+min/o.min),n=Math.round((ventet-b.v)/10)*10;if(n>=10)h('energi',{n,bevis:false,usikkert:a.v<a.tak&&a.v+min/o.min>=a.tak});else if(n<=-10)h('fylt',{n:-n,bevis:false})}
      else if(o.felt==='ukesboss'&&b.v<a.v)h('ukesboss',{n:a.v-b.v,igjen:b.v,bevis:true});
      // Nye stjerner i en utfordring som går i runder. Færre enn før betyr at en ny runde har begynt.
      else if(o.felt in RUNDER){if(b.v>a.v)h('runde',{n:b.v-a.v,av:b.v,tak:b.tak,navn:RUNDER[o.felt],bevis:true})}
      // En ekspedisjon kan også kalles tilbake, og kartet viser bare ett land, så dette er et tegn og ikke et bevis.
      else if(o.felt==='eksp'){if(b.v<a.v)h('eksp',{n:a.v-b.v,bevis:false});else if(a.igjenMin!==undefined&&b.igjenMin!==undefined&&a.kl+a.igjenMin*6e4<b.kl0)h('eksp',{bevis:false})}}
    return ut}
  return{VERSJON,BAND,HEL,RUNDER,hendelser,SPILL,finnSpill,plass,ro,samle,enige,mulig,kjede,innenDag};
};
