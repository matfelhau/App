// Oppskriftene for å lese tall fra opptak: én liten oppskrift per spill og tall. Den sier hvor på skjermen tallet står, hvordan det ser ut, og hva som er mulig.
// Mål er oppgitt for et bilde på 1920 x 1080 og skaleres med vinduet. Menyene følger den korteste veien, og «hoyre» betyr at utsnittet måles fra høyre kant.
// Passer ikke alt i oppskriften, blir svaret «ikke sikker» eller ingenting. Det gjettes aldri. Øk VERSJON når en oppskrift endres, så opptakene leses på nytt.
// BAND er det øverste som energi og Battle Pass trenger. HEL er resten av skjermen, unntatt nederst, der spillet viser UID-en. Den hentes aldri.
const VERSJON=2,BAND=340,HEL=1030;
module.exports=({battlepass})=>{
  // «tall/tak» øverst til høyre. Teksten kan ha et pluss etter seg, og ikonet foran kan bli lest som et tegn.
  const energi=(tak,reserve)=>L=>{
    const T=L.map(x=>({...x,m:/^\D{0,2}(\d{1,4})\s*\/\s*(\d{3})\s*[+十]?$/.exec(x.t)})).filter(x=>x.m&&(+x.m[2]===tak||+x.m[2]>=160&&+x.m[2]<=600&&+x.m[2]%20===0));if(T.length!==1)return null;const x=T[0],v=+x.m[1];
    // Et tall med null foran, eller langt over det som går an, er lest feil.
    if(/^0\d/.test(x.m[1])||v>2400)return null;const s={v,tak:+x.m[2],p:x.p,b:[x.x,x.y,x.b,x.h],kjent:+x.m[2]===tak};
    // Reserven i Star Rail står rett til venstre, men bare når Immersifier «n/12» står til høyre. Ellers kan tallet være noe annet, som Stellar Jade.
    if(reserve){const rad=y=>y!==x&&Math.abs(y.y+y.h/2-x.y-x.h/2)<x.h*.6,h=L.some(y=>rad(y)&&y.x>x.x&&/^\D{0,2}\d{1,2}\s*\/\s*12\b/.test(y.t)),r=L.filter(y=>rad(y)&&y.x<x.x&&x.x-y.x-y.b<x.h*6&&/^\d{1,4}$/.test(y.t));if(h&&r.length===1&&+r[0].t<=2400)s.res=+r[0].t}
    return s};
  const pass=spill=>L=>{const s=battlepass(L);return s?.spill===spill?{v:s.nivaa,tak:s.maks,p:1,kjent:true,poeng:s.poeng,avPoeng:s.avPoeng,igjenMin:s.igjenMin}:null};
  // Handbook i Genshin: hvor mange ganger ukens bosser fortsatt koster halvparten. Spillet sier det selv med denne setningen, som kan være delt på to linjer.
  const ukesboss=L=>{const T=L.map((x,i)=>({x,m:/cost.?halving\s*opportunit\w*\s*this\s*week\s*[:.]?\s*(\d)\s*\/\s*3\b/i.exec(x.t+' '+(L[i+1]?.t||''))})).filter(x=>x.m&&x.m.index<x.x.t.length);return T.length===1&&+T[0].m[1]<=3?{v:+T[0].m[1],tak:3,p:T[0].x.p,kjent:true}:null};
  // Siden for ekspedisjoner i Genshin: hvor mange som er ferdige, av dem som er ute, og hvor lenge det er til neste. Landene til venstre viser at det er riktig side.
  const LAND=/^\W*(mondstadt|liyue|inazuma|sumeru|fontaine|natlan|nod.?krai|snezhnaya)$/i;
  const ekspedisjon=L=>{const land=L.filter(x=>LAND.test(x.t)&&x.x<700);if(land.length<3||Math.max(...land.map(x=>x.x))-Math.min(...land.map(x=>x.x))>120)return null;
    const ferdig=L.filter(x=>/^\W*expedition\s*complete\W*$/i.test(x.t)),tid=L.map(x=>/^\W*(\d{1,2})\s*h\s*(\d{1,2})\s*m\W*$/i.exec(x.t)).filter(m=>m&&+m[1]<=20&&+m[2]<60).map(m=>+m[1]*60+ +m[2]),n=ferdig.length+tid.length;
    return n&&n<=5?{v:ferdig.length,tak:n,p:Math.min(1,...ferdig.map(x=>x.p)),kjent:true,igjenMin:tid.length?Math.min(...tid):null}:null};
  const passet={felt:'pass',utsnitt:[0,0,1920,BAND],lang:1920,stille:true};
  // min er hvor mange minutter spillet bruker på ett poeng.
  const SPILL=[
    {re:/genshin/i,navn:'Genshin Impact',les:[{felt:'energi',min:8,utsnitt:[864,0,1056,108],hoyre:true,lang:1056,finn:energi(200)},{...passet,finn:pass('Genshin Impact')},{felt:'ukesboss',ved:'energi',utsnitt:[0,0,1920,HEL],lang:1920,stille:true,finn:ukesboss},{felt:'eksp',utsnitt:[0,0,1920,HEL],lang:1440,stille:true,finn:ekspedisjon}]},
    {re:/star ?rail/i,navn:'Honkai: Star Rail',les:[{felt:'energi',min:6,utsnitt:[864,0,1056,108],hoyre:true,lang:1056,finn:energi(300,true)},{...passet,finn:pass('Honkai: Star Rail')}]}];
  const finnSpill=n=>SPILL.find(s=>s.re.test(n))||null;
  // Utsnittet i bildets egne piksler. h er høyden på hele spillbildet, også når bare det øverste er hentet.
  const plass=(o,w,h)=>{const s=Math.min(w/1920,h/1080),[x,y,b,hh]=o.utsnitt,full=b>=1920;return full?[0,0,w,Math.round(hh*s)]:[Math.round(o.hoyre?w-(1920-x)*s:x*s),Math.round(y*s),Math.round(b*s),Math.round(hh*s)]};

  // Lesingene fra ett opptak, [{t, felt, v, tak, ok, n}] med t i sekunder, blir til funn. Samme tall flere bilder på rad er ett funn.
  // Et funn er sikkert når det sto likt i minst to bilder, begge måtene å lese på var enige, og det går opp med det forrige sikre funnet.
  function samle(R,les){
    const ut=[];
    for(const o of les){let F=null,sist=null;const lukk=()=>{if(!F)return;F.sikker=F.n>1&&F.ok&&mulig(o,sist,F);if(F.sikker)sist=F;ut.push(F);F=null};
      for(const r of R.filter(r=>r.felt===o.felt).sort((a,b)=>a.t-b.t)){if(F&&(F.v!==r.v||F.tak!==r.tak||r.t-F.til>30))lukk();if(!F)F={...r,til:r.t,n:0,ok:true};F.til=r.t;F.n+=r.n||1;F.ok&&=!!r.ok;if(r.res!==undefined)F.res=r.res}lukk()}
    return ut.sort((a,b)=>a.t-b.t).map(({t,til,felt,v,tak,n,sikker,res,poeng,avPoeng,igjenMin})=>({t:Math.round(t),til:Math.round(til),felt,v,tak,n,sikker,...(res===undefined?{}:{res}),...(poeng===undefined?{}:{poeng,avPoeng}),...(igjenMin===undefined?{}:{igjenMin})}))}
  // Mellom to lesinger øker energien med tiden. Alt den brukes på, og alt som fyller den, går opp i ti. Reserven i Star Rail kan hentes ut i alle mengder, så der må det holde at tallet ikke er for høyt uten grunn.
  function mulig(o,f,F){
    if(!f||o.felt==='eksp')return true;if(o.felt==='ukesboss')return F.v<=f.v||F.v===3;if(o.felt==='pass')return F.v>=f.v||F.v<3;const min=(F.t-f.til)/60;if(f.v>=f.tak)return F.v<=f.v||(F.v-f.v)%10===0||F.res!==undefined;
    const ventet=f.v+min/o.min;if(ventet>=f.tak)return true;const rest=((F.v-ventet)%10+10)%10;return rest<=1.1||rest>=8.9||f.res!==undefined&&F.res!==undefined&&F.res<f.res&&F.v>f.v}
  // Hva som ble gjort, ut fra to lesinger etter hverandre. L er sikre lesinger av ett tall i ett spill, eldste først, med kl (når det sto der) og id (opptaket).
  // «bevis» er sant bare når spillet selv sier det. At energi er brukt, betyr at noe ble gjort, ikke hva. «utenfor» betyr at det skjedde mellom to opptak eller i et opptak som ikke viste det.
  function hendelser(o,L){
    const ut=[];for(let i=1;i<L.length;i++){const a=L[i-1],b=L[i],h=(type,x)=>ut.push({type,kl:b.kl,fraKl:a.kl,id:b.id,t:b.t,utenfor:a.id!==b.id,...x});
      if(o.felt==='energi'){const min=(b.kl0-a.kl)/6e4,ventet=a.v>=a.tak?a.v:Math.min(a.tak,a.v+min/o.min),n=Math.round((ventet-b.v)/10)*10;if(n>=10)h('energi',{n,bevis:false,usikkert:a.v<a.tak&&a.v+min/o.min>=a.tak});else if(n<=-10)h('fylt',{n:-n,bevis:false})}
      else if(o.felt==='ukesboss'&&b.v<a.v)h('ukesboss',{n:a.v-b.v,igjen:b.v,bevis:true});
      else if(o.felt==='eksp'&&a.v>0&&b.v<a.v)h('eksp',{n:a.v-b.v,bevis:true})}
    return ut}
  return{VERSJON,BAND,HEL,hendelser,SPILL,finnSpill,plass,samle,mulig};
};
