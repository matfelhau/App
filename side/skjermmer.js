/* Screenshots: dekk UID-en i kopien, bildene samlet etter spill, og behold det beste av nesten like bilder. Settes inn etter beskjaer.js av build.py. */
/* ---------- Hide UID ---------- */
// Hjørnene der spillet skriver UID-en. Ruten måles i høyden på bildet, for teksten følger høyden også på en bred skjerm. I Zenless dekkes begge hjørnene. Bildet på PC-en blir aldri endret, bare det som kopieres.
const SHUID=[[/genshin/i,['h']],[/star ?rail/i,['v']],[/zenless/i,['v','h']]],SHUB=.3,SHUH=.05;let shuPaa=false;try{shuPaa=localStorage.getItem('altmulig-shuid')==='1'}catch{}
const shuHj=x=>x&&SHUID.find(s=>s[0].test(navnEkte(x.n)))?.[1]||null;
// Grove ruter av det som ligger der. Hver rute får snittet av et helt felt, så ingen tall kan leses ut igjen.
function shuDekk(g,w,h,H){
  const b=Math.min(w/2,Math.round(h*SHUB)),y=Math.floor(h*(1-SHUH)),hh=h-y,s=document.createElement('canvas'),N=12;s.width=N;s.height=2;const q=s.getContext('2d');q.imageSmoothingQuality='high';
  for(const k of H){const x=k==='h'?w-b:0,m=document.createElement('canvas');m.width=N*8;m.height=16;const r=m.getContext('2d');r.imageSmoothingQuality='high';r.drawImage(g.canvas,x,y,b,hh,0,0,m.width,m.height);q.drawImage(m,0,0,N,2);g.imageSmoothingEnabled=false;g.drawImage(s,0,0,N,2,x,y,b,hh);g.imageSmoothingEnabled=true}
}
// Bildet slik det skal deles: det ekte, eller et lerret der UID-en er dekket.
function shuKilde(i,x){const H=shuPaa&&shuHj(x);if(!H)return i;const c=document.createElement('canvas');c.width=i.naturalWidth;c.height=i.naturalHeight;const g=c.getContext('2d');g.drawImage(i,0,0);shuDekk(g,c.width,c.height,H);return c}
// Bryteren finnes bare i de tre spillene, og rutene ligger over det store bildet når den er på.
function shuVis(x=SBV[sbApen]){
  const b=$('shub'),s=$('sbs');if(!b||!s)return;const H=shuHj(x);b.hidden=!H;b.querySelector('input').checked=shuPaa;s.querySelector('.shuo')?.remove();const i=s.querySelector('img');if(!H||!shuPaa||!i?.naturalWidth)return;
  const k=shuKilde(i,x),w=k.width,h=k.height,e=document.createElement('div');e.className='shuo';e.style.cssText=`--w:${w};--h:${h}`;for(const q of H){const c=document.createElement('canvas'),bb=Math.min(w/2,Math.round(h*SHUB)),y=Math.floor(h*(1-SHUH));c.width=bb;c.height=h-y;c.getContext('2d').drawImage(k,q==='h'?w-bb:0,y,bb,h-y,0,0,bb,h-y);c.style.cssText=`${q==='h'?'right':'left'}:0;width:${bb/w*100}%;height:${(h-y)/h*100}%`;e.append(c)}s.append(e);
}
document.addEventListener('change',e=>{if(e.target.id!=='shuid')return;shuPaa=e.target.checked;bsHusk('shuid',shuPaa?'1':'');shuVis()});
const shuPng=k=>navigator.clipboard.write([new ClipboardItem({'image/png':new Promise((ja,nei)=>k.toBlob(b=>b?ja(b):nei(Error('toBlob')),'image/png'))})]);
// Ett bilde: med UID-en dekket når bryteren er på, ellers selve filen. Kan det ikke dekkes, kopieres ingenting.
async function shuKopier(x){if(!shuPaa||!shuHj(x))return sbKopier([x.id]);const u=await desk.fs.readFile('stortbilde:'+x.id);if(!/^data:image\/(png|jpeg|webp);base64,/.test(u))throw Error('bilde');const i=new Image;i.src=u;await i.decode();await shuPng(shuKilde(i,x))}
const shuMange=L=>shuPaa&&L.some(shuHj)?' The UID still shows when you copy several.':'';
/* ---------- By game ---------- */
// Spillet med det nyeste bildet øverst, og én rad hver. «See all» viser resten av spillet i Grid.
function sbgSide(k){
  const M=new Map;for(const x of SBV)M.has(x.n)?M.get(x.n).push(x):M.set(x.n,[x]);
  return[...M].map(([n,L])=>{const g=medNavn(n);return`<section class="sbgs">${hdr(`${spillIko(g)}${esc(visX(L[0]))}<small>${nf(L.length)}</small>`,'',L.length>k?`<button class="bt" data-do="sbgalle" data-id="${esc(n)}">See all</button>`:'')}<div class="sbg">${L.slice(0,k).map(x=>`<div class="sbt" data-rute="g${x.id}">${sbRute({id:'g'+x.id,L:[x]})}<button class="sbc" data-do="sbapne" data-id="${x.id}" tabindex="-1"><span class="m el">${x.navn?esc(x.navn):sbNaar(x.t)}</span></button></div>`).join('')}</div></section>`}).join('');
}
/* ---------- Nesten like bilder ---------- */
// Merket på et bilde: om hver rute er lysere enn den til høyre (64 tegn), snittfargen, og hvor skarpt det er. Det regnes av det lille bildet på PC-en, aldri mens et spill er foran, og huskes så det bare gjøres én gang.
const SBLNAER=8,SBLTID=6e5,SBLM=new Map;let sblGaar=false,sblLest=false,sblG=[],sblAapen=0,sblNok=0,sblBort=null;
const sblSom=()=>{try{const v=JSON.parse(localStorage.getItem('altmulig-sblik')||'[]');return Array.isArray(v)?v.filter(i=>typeof i==='string'):[]}catch{return[]}};
function sblMerk(i){
  const c=document.createElement('canvas'),g=c.getContext('2d',{willReadFrequently:true}),graa=(w,h)=>{c.width=w;c.height=h;g.imageSmoothingQuality='high';g.drawImage(i,0,0,w,h);const D=g.getImageData(0,0,w,h).data,R=[];for(let k=0;k<D.length;k+=4)R.push(D[k]*.3+D[k+1]*.59+D[k+2]*.11);return[R,D]};
  const[A]=graa(72,64),R=Array.from({length:72},(_,k)=>{const x=k%9*8,y=Math.floor(k/9)*8;let s=0;for(let v=0;v<8;v++)for(let u=0;u<8;u++)s+=A[(y+v)*72+x+u];return s/64});let m='';for(let y=0;y<8;y++)for(let x=0;x<8;x+=4){let n=0;for(let b=0;b<4;b++)n=n*2+(R[y*9+x+b]>R[y*9+x+b+1]?1:0);m+=n.toString(16)}
  const[,F]=graa(8,8),snitt=[0,1,2].map(k=>{let s=0;for(let j=k;j<F.length;j+=4)s+=F[j];return Math.round(s/64)});const[S]=graa(320,180);let s=0,s2=0,n=0;for(let y=1;y<179;y++)for(let x=1;x<319;x++){const q=y*320+x,l=4*S[q]-S[q-1]-S[q+1]-S[q-320]-S[q+320];s+=l;s2+=l*l;n++}
  return[m,snitt,Math.round(s2/n-(s/n)**2)];
}
const sblAvst=(a,b)=>{let d=0;for(let i=0;i<16;i++)for(let v=parseInt(a[i],16)^parseInt(b[i],16);v;v&=v-1)d++;return d},sblLike=(a,b)=>sblAvst(a[0],b[0])<=SBLNAER&&a[1].every((v,i)=>Math.abs(v-b[1][i])<=22);
// Et bilde med stjerne eller navn er valgt allerede, og er aldri med. Bilder i skyen leses ikke.
const sblKan=x=>!x.f&&!x.navn&&!x.sky&&!sblBort?.I.includes(x.id);
function sblGrupper(L){
  const som=new Set(sblSom()),R=[];for(const b of sbBunker(L.filter(sblKan))){if(b.L.length<2)continue;const G=[];for(const x of[...b.L].reverse()){const m=SBLM.get(x.id);if(!m)continue;const g=G.find(g=>x.t-g.at(-1).t<=SBLTID&&g.every(y=>sblLike(SBLM.get(y.id),m)));g?g.push(x):G.push([x])}
    for(const g of G)if(g.length>1&&!g.every(x=>som.has(x.id)))R.push({n:b.n,L:g,best:g.reduce((a,x)=>SBLM.get(x.id)[2]>SBLM.get(a.id)[2]?x:a)})}return R.sort((a,b)=>b.L.at(-1).t-a.L.at(-1).t);
}
async function sblSe(L){
  if(sblGaar||!own||demo||!SB||playing())return;if(!sblLest){sblLest=true;const v=sistTa('sblik');if(erObj(v))for(const k in v)if(/^[0-9a-f]{16}$/.test(k)&&Array.isArray(v[k])&&/^[0-9a-f]{16}$/.test(v[k][0])&&Array.isArray(v[k][1])&&Number.isFinite(v[k][2]))SBLM.set(k,v[k])}
  const M=sbBunker(L.filter(sblKan)).filter(b=>b.L.length>1).flatMap(b=>b.L).filter(x=>!SBLM.has(x.id));if(!M.length)return;sblGaar=true;let ny=0;
  try{for(const x of M){if(playing()||!clBilder())break;try{const u=await desk.fs.readFile('litebilde:'+x.id);if(!/^data:image\/jpeg;base64,/.test(u)){SBLM.set(x.id,['0123456789abcdef',[999,999,999],0]);continue}const i=new Image;i.src=u;await i.decode();SBLM.set(x.id,sblMerk(i));ny++}catch{SBLM.set(x.id,['0123456789abcdef',[999,999,999],0])}await new Promise(r=>setTimeout(r,ny%4?0:16))}}
  finally{sblGaar=false;if(ny){const her=new Set(SB.map(x=>x[0]));sistGjem('sblik',Object.fromEntries([...SBLM].filter(([k,v])=>her.has(k)&&v[1][0]<999).slice(-4000)));if(clBilder())sblKnappNy()}}
}
// Knappen står til høyre på linjen over bildene, og er borte når ingenting ligner.
const sblKnapp=()=>{const n=sblG.length;return`<button class="bt" id="sblk" data-do="sbllik"${n?'':' hidden'}>${ic('layers')}${fl(n,'group')} of similar pictures</button>`};
// Mens vinduet er åpent, står gruppene stille. Ellers kunne et bilde som ble ferdig lest i mellomtiden, bli slettet uten at du så det.
const sblFinn=()=>{if(!($('dlg').open&&$('sblv')))sblG=sblGrupper(SBV)};document.addEventListener('close',e=>{if(e.target.id==='dlg'&&$('sblv')&&clBilder())sblKnappNy()},true);
function sblKnappNy(){sblFinn();const k=$('sblk');if(k)k.outerHTML=sblKnapp()}
function sblRad(){sblFinn();const L=SBV;setTimeout(()=>sblSe(L),400);return sblKnapp()}
// Det skarpeste er stort, og de andre står ved siden av, det nyeste først.
function sblTegn(){
  const g=sblG[sblAapen];if(!g){if($('sblv'))$('dlg').close();return}const n=g.L.length,A=[g.best,...[...g.L].reverse().filter(x=>x!==g.best)],ord=n===2?'Keep both':`Keep all ${n<11?['','','','three','four','five','six','seven','eight','nine','ten'][n]:nf(n)}`;
  $('dlg').innerHTML=`<div class="f sblv" id="sblv"><div class="sblh"><h2>${n} pictures that look the same</h2><span class="m">${esc(visX(g))}, ${sbDag(g.L[0].t,true)}</span></div><div class="sblb">${A.map((x,i)=>`<figure data-sblb="${x.id}"><i>${ic('image')}</i><figcaption>${sbKlokke(x.t)}${i?'':', sharpest'}</figcaption><button class="bt${i?'':' bk'}" data-do="sblbehold" data-id="${x.id}" aria-label="Keep the picture from ${sbKlokke(x.t)}">Keep this one</button></figure>`).join('')}</div><div class="sblf"><span class="m">${sblNok+sblG.length-sblAapen>1?`Group ${sblNok+1} of ${sblNok+sblG.length-sblAapen}`:''}</span><button class="bt" data-do="sblalle">${ord}</button><button class="bt" data-do="close">Close</button></div></div>`;
  const d=$('dlg');if(!d.open)d.showModal();d.querySelector('.sblb .bk').focus();sblBilder(A);
}
// Det lille bildet først, så det ekte, ett om gangen. De slippes når vinduet går videre.
async function sblBilder(A){
  for(const slag of['litebilde:','stortbilde:'])for(const x of A){const e=document.querySelector(`#sblv [data-sblb="${x.id}"]>i`);if(!e)return;if(slag==='stortbilde:'&&playing())return;try{const u=await desk.fs.readFile(slag+x.id);if(!/^data:image\/(png|jpeg|webp);base64,/.test(u))continue;const i=new Image;i.alt='';i.src=u;await i.decode();if(e.isConnected)e.replaceChildren(i)}catch{}}
}
const sblVidere=()=>{sblG.splice(sblAapen,1);sblNok++;if(sblG.length>sblAapen)sblTegn();else $('dlg').close()};
// De andre forsvinner fra siden med en gang, men filene går først i papirkurven når Undo er borte. Lukkes MAYA før det, er ingenting slettet.
async function sblTom(){
  const b=sblBort;if(!b)return;clearTimeout(b.t);sblBort=null;const bort=new Set;let feil=0;for(const i of b.I)try{await desk.fs.writeFile('slettbilde:',i);bort.add(i)}catch(e){feil++;console.warn(e)}
  if(bort.size){SB=SB.filter(x=>!bort.has(x[0]));for(const i of bort){SBI.delete(i);SBR.delete(i);SBN.delete(i);SBLM.delete(i)}}sbNr++;sbRaa='';sbSist=0;hentSkjerm(0);if(clBilder()&&!$('dlg').open)draw();if(feil)say(`Couldn’t delete ${fl(feil,'picture')}: the file is in use, moved or changed.`);
}
function sblBehold(id){
  const g=sblG[sblAapen];if(!g||!g.L.some(x=>x.id===id))return;if(sblBort)sblTom();const I=g.L.filter(x=>x.id!==id).map(x=>x.id),n=I.length,meg=sblBort={I};for(const i of I)sbValgt.delete(i);
  sblVidere();undone=()=>{if(sblBort!==meg)return say('They are in the Recycle Bin. You can get them back from there.');clearTimeout(meg.t);sblBort=null;sbNr++;draw()};sbNr++;if(!$('dlg').open)draw();
  say(`${n===1?'The other picture goes':`The other ${nf(n)} go`} to the Recycle Bin.`,true);meg.t=setTimeout(sblTom,9e3);
}
document.addEventListener('close',e=>{if(e.target===$('dlg')&&$('sblv')){$('sblv').remove();if(clBilder())setTimeout(draw)}},true);
addEventListener('pagehide',()=>{if(sblBort){clearTimeout(sblBort.t);sblBort=null}});
const SBLDO={sbgalle:n=>{sbkV='';GDO.sbspill(n);$('main').scrollTop=0},sbllik:()=>{sblG=sblGrupper(SBV);sblAapen=sblNok=0;sblTegn()},sblbehold:sblBehold,sblalle:()=>{const g=sblG[sblAapen];if(!g)return;bsHusk('sblik',JSON.stringify([...sblSom(),...g.L.map(x=>x.id)].slice(-1500)));sblVidere()}};
