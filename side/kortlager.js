/* De ferdige kortene ligger på PC-en, så Road, Cards og de andre sidene med kort viser dem med en gang, også etter at MAYA er startet på nytt. Settes inn etter korteffekt.js av build.py. */
// Nøkkelen er spillet, hvor kortet står, rammen, og til slutt et merke for alt som er tegnet på det. Er bare merket et annet, vises kortet fra sist til det nye er tegnet.
// Kortene ligger i bildelageret (bildelager.js). De kan alltid tegnes på nytt.
const KXLV=1,KXLMAKS=700,KXLKO=new Map;let kxlT=0,kxlVarmT=0,kxlM=null;
const kxlTall=t=>{let h=5381;for(let i=0;i<t.length;i++)h=(h*33^t.charCodeAt(i))>>>0;return h.toString(36)},kxlVersjon=()=>kxlVersjon.v||=KXLV+kxlTall(KXFS);
const kxlDel=(x,id)=>`kort:${x.n}\n${id}\n${x.serie||''}\n${rang(x.m)[0]}\n`;
const kxlMerke=(x,s)=>kxlTall(JSON.stringify([kxlVersjon(),s,kortTall(x),kortNavn(x)]));
// Det siste kortet for hver plass. Nøklene er kjent før siden tegnes første gang. Er bildet ikke lest ennå, tegnes kortet som vanlig.
const kxlAlle=()=>{if(!kxlM||kxlM.B!==BILI.size&&!kxlM.M.size){const M=new Map;for(const k of[...BILI.keys(),...BILK])if(k.startsWith('kort:'))M.set(k.slice(0,k.lastIndexOf('\n')+1),k);kxlM={B:BILI.size,M}}return kxlM.M};
const kxlHar=(x,id,s)=>kxlAlle().get(kxlDel(x,id))===kxlDel(x,id)+kxlMerke(x,s);
// Viser kortet fra sist. Svaret er null når det ikke finnes, og ellers om det er helt likt det som skal stå der nå.
function kxlVis(e,x,W){
  const q=e.kxl;if(!q||!own||demo||x.ramme||skjultSpill(x.n)||!has(KX,rang(x.m)[0]))return null;
  const d=kxlDel(x,q.id),k=kxlAlle().get(d),i=k&&bilFra(k);if(k)bilForst(k);if(!i){if(k&&BILK.has(k))BILN2.add(k);return null}
  e.width=W;e.height=Math.round(W*1.42);const c=e.getContext('2d');c.imageSmoothingQuality='high';c.drawImage(i,0,0,e.width,e.height);return k===d+kxlMerke(x,q.s)&&i.naturalWidth>=W;
}
// Et kort som nettopp er tegnet ferdig, legges i lageret i ro etterpå, ett om gangen.
function kxlGjem(e){if(!e.kxl||!skrift||!own||demo||!e.kx)return;KXLKO.set(e,e.kxl);if(!kxlT)kxlT=setTimeout(kxlNeste,400)}
function kxlNeste(){
  kxlT=0;if(playing())return KXLKO.clear();if(performance.now()-kxRull<300){kxlT=setTimeout(kxlNeste,400);return}
  for(const[e,q]of KXLKO){KXLKO.delete(e);if(e.kxl!==q||!e.kx?.ferdig||kxN?.e===e||kxO?.e===e||e.width<100)continue;
    const{x}=e.kx,d=kxlDel(x,q.id),k=d+kxlMerke(x,q.s),gang=bilGang,M=kxlAlle(),gml=M.get(d);if(gml===k&&BILI.get(k)?.naturalWidth>=e.width)continue;
    e.toBlob(b=>{if(!b||b.type!=='image/webp')return;const r=new FileReader;r.onload=()=>{const i=new Image;i.onload=()=>{if(gang!==bilGang)return;if(gml&&gml!==k)BILI.delete(gml);BILI.set(k,i);M.set(d,k);bilForst(k,true);bilGjem(k,r.result)};i.src=r.result};r.readAsDataURL(b)},'image/webp',.9);break}
  if(KXLKO.size)kxlT=setTimeout(kxlNeste,60);
}
// Kortene på Road, serien som er valgt på Cards, og oppslaget Album åpner på, gjøres klare i ro etter oppstart, ett om gangen, så de er der også første gang. Aldri mens et spill er foran, mens du ruller, eller mens et kort lever under musa.
const kxlVarm=(ms=2e4)=>{clearTimeout(kxlVarmT);kxlVarmT=setTimeout(kxlVarmNaa,ms)};
function kxlVarmNaa(){
  // Er et spill foran, eller vinduet skjult, prøves det igjen om et minutt.
  if(!own||demo||!loaded||kxGitt())return;if(!skrift||playing()||document.hidden)return kxlVarm(6e4);
  const S=store,y=valgtSerie(),med=(K,v,o={})=>kortSynlig(K).filter(x=>has(KX,rang(x.m)[0])&&!skjultSpill(x.n)).map(x=>['L'+v+x.n,{...x,...o}]),L=medBuf(()=>{const A=albumOppslag(),o=A[alNaa(A)];
    return[...med(samling(),'vei:'),...[...new Set([y,'alle'])].flatMap(y=>med(serieKort(y),kv0(y)+'nr:',{nr:1})),...med(o.K,kv0(o.y))].slice(0,KXLMAKS-100)});let runder=0;
  const neste=()=>{
    if(!L.length||store!==S||kxGitt())return;if(playing()||document.hidden)return kxlVarm(6e4);if(performance.now()-kxRull<600||KXLKO.size||kxlT||kxN||kxO){kxlVarmT=setTimeout(neste,300);return}
    const[id,x]=L[0];let klar=true;
    medBuf(()=>{if(!kxKan(x)||kortVenter(x.n))return;const s=kortSpor(x);if(kxlHar(x,id,s))return;const e=kortLag(x,300);e.kxl={id,s};tegn(x,300,false,e);klar=!!e.kx&&(e.kx.ferdig||kxTegn(e));if(klar)kxlGjem(e)});
    if(klar||++runder>40){L.shift();runder=0}kxlVarmT=setTimeout(neste,klar?40:150);
  };neste();
}
// Det som ikke skal ligge i lageret lenger: kort av spill som er slettet eller skjult, eldre utgaver av et kort, og de som er brukt for lengst siden når det er mange.
function kxlUt(){const N=new Set(samling().map(x=>x.n)),K=[...BILX].filter(x=>x[0].startsWith('kort:')).sort((a,b)=>b[1][1]-a[1][1]);return new Set(K.filter(([k],i)=>{const n=k.slice(5,k.indexOf('\n'));return i>=KXLMAKS||!BILI.has(k)||!N.has(n)&&!has(store.apps,n)&&!kaFinnes(n)||skjultSpill(n)}).map(x=>x[0]))}
