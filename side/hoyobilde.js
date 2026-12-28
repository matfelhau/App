/* Bildet av Genshin, Star Rail og andre spill fra HoYoPlay, når de ikke er på Steam. Settes inn foran start.js av build.py. */
// PC-en henter bakgrunnen HoYoPlay selv viser, rett fra HoYoverse, og bildet blir bare liggende her. Det skal aldri i lageret, i installasjonsfilen eller på kort som lagres som bilde.
// Filen hoyobilde-<spillet>.txt er [adressen, bildet]. Adressen sjekkes én gang i uka, og bildet hentes bare når den er ny. HOYOUT er utsnittet, så ansiktene er med: stående og liggende.
const HOYONAVN={'Genshin Impact':'hk4e_global','Honkai: Star Rail':'hkrpg_global'},HOYOUT={hk4e_global:{s:[55,20,1],l:[50,18,1]},hkrpg_global:{s:[68,20,1],l:[50,18,1]}},HOYOUKE=7*864e5;
// Ikonet til disse spillene har en svart stripe med navnet på selskapet nederst. I liten størrelse blir den bare en strek, så den kuttes. Det store ikonet fra programfilen brukes når det finnes, så det er skarpt.
async function hoyoKutt(u){
  try{const i=new Image;i.src=u;await i.decode();const w=i.naturalWidth,h=i.naturalHeight,c=document.createElement('canvas'),g=c.getContext('2d',{willReadFrequently:true});c.width=w;c.height=h;g.drawImage(i,0,0);
    const svart=y=>[.03,.06,.94,.97].every(x=>{const d=g.getImageData(Math.floor(x*w),y,1,1).data;return d[3]>200&&d[0]+d[1]+d[2]<120});let y=Math.floor(h*.93);if(!svart(y))return u;while(y>h*.78&&svart(y-1))y--;
    const s=Math.min(96,y),k=document.createElement('canvas');k.width=k.height=s;const q=k.getContext('2d');q.imageSmoothingQuality='high';q.drawImage(i,(w-y)/2,0,y,y,0,0,s,s);
    return k.toDataURL('image/png')}catch{return u}
}
let hoyoSett=null,hoyoGang=false,hoyoVent=0;
const hoyoId=x=>{if(x.sa||bildeSteam(x))return'';const e=x.k.find(e=>e.b==='HoYoPlay'&&/^[a-z0-9]{2,12}_global$/.test(e.id));return e?e.id:has(HOYONAVN,x.n)?HOYONAVN[x.n]:''};
const hoyoFil=b=>`${DIR}/hoyobilde-${b}.txt`,hoyoLes=async b=>{const r=JSON.parse(await desk.fs.readFile(hoyoFil(b),'utf8'));if(!Array.isArray(r)||!/^data:image\/jpeg;base64,/.test(r[1]))throw Error('bilde');return r};
function hoyoBilde(x){const b=own&&!demo&&hoyoId(x);return b?bilde('hoyo:'+b,async()=>{try{return(await hoyoLes(b))[1]}catch{return''}}):null}
// Finnes ikonet verken i programfilen eller på startmenyen, brukes det HoYoPlay selv viser. Det hentes én gang, aldri mens et spill er foran, og blir liggende på PC-en.
async function hoyoIkon(b){
  const f=`${DIR}/hoyoikon-${b}.txt`,png=u=>/^data:image\/png;base64,/.test(u)?u:'';try{const u=png(await desk.fs.readFile(f,'utf8'));if(u)return u}catch{}
  const r=JSON.parse(await desk.fs.readFile(`hoyoikon:${b}`,'utf8'));if(!/^data:image\/(png|webp|jpeg);base64,/.test(r.b||''))return'';const u=png(await ikLiten(await hoyoKutt(r.b)));if(u)await desk.fs.writeFile(f,u,'utf8').catch(()=>{});return u}
const hoyoUtsnitt=(x,f)=>{const b=!egetBilde(x)&&hoyoId(x);return b&&BIL.get('hoyo:'+b)?HOYOUT[b]?.[f]:undefined};
function hoyoHusk(){if(hoyoSett)return;hoyoSett={};try{const o=JSON.parse(localStorage.getItem('altmulig-hoyobilde'));for(const k in o)if(Number.isFinite(o[k]))hoyoSett[k]=o[k]}catch{}}
async function hentHoyo(){
  if(hoyoGang||!own||demo||!loaded||playing()||Date.now()<hoyoVent)return;hoyoHusk();const b=[...new Set(synlige().map(hoyoId))].find(b=>b&&Date.now()-(hoyoSett[b]||0)>HOYOUKE);if(!b){hoyoVent=Date.now()+6e5;return}hoyoGang=true;
  try{let sist='';try{sist=(await hoyoLes(b))[0]}catch{}const r=JSON.parse(await desk.fs.readFile(`hoyobilde:${b}|${sist}`,'utf8'));
    if(r.b){const i=new Image;await new Promise((ja,nei)=>{i.onload=ja;i.onerror=()=>nei(Error('bilde'));i.src=r.b});const s=Math.min(1,1920/i.naturalWidth),c=document.createElement('canvas');c.width=Math.round(i.naturalWidth*s);c.height=Math.round(i.naturalHeight*s);c.getContext('2d').drawImage(i,0,0,c.width,c.height);
      await desk.fs.writeFile(hoyoFil(b),JSON.stringify([r.u,c.toDataURL('image/jpeg',.88)]),'utf8');BIL.delete('hoyo:'+b);soft()}
    hoyoSett[b]=Date.now();try{localStorage.setItem('altmulig-hoyobilde',JSON.stringify(hoyoSett))}catch{}}
  catch(e){console.warn(e);hoyoVent=Date.now()+18e5}finally{hoyoGang=false}
}
