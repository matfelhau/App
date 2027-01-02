// Leser teksten i et bilde, på PC-en og uten nett. Ikke koblet til appen ennå.
// Modellene er PP-OCRv6 small (Apache 2.0) slik RapidOCR pakker dem, og kjøres med onnxruntime-web (MIT).
// Bildet er {w,h,d}, der d er BGRA slik nativeImage.toBitmap() gir det. Svaret er [{t,x,y,b,h,p}] i bildets egne piksler.
// Teksten må stå vannrett, slik den gjør i menyene i spill. Kjøringen tar all kraft i tråden sin, så den må ikke gå i hovedprosessen.
const FINN={kort:736,lang:1920,terskel:.3,boks:.5,ut:1.6},LES={h:48,min:320,maks:3200};

// Tegnene ligger i modellen selv, under metadata. Filen er protobuf, og bare det ytterste laget trengs.
function tegnsett(fil){
  let i=0;const tall=()=>{let v=0,m=1;for(;;){const b=fil[i++];if(b===undefined)throw Error('MODELL');v+=(b&127)*m;if(b<128)return v;m*=128}};
  const felt=(slutt,ta)=>{while(i<slutt){const k=tall(),nr=Math.floor(k/8),type=k%8;if(type===0)tall();else if(type===2){const n=tall(),fra=i;ta(nr,fra,fra+n);i=fra+n}else if(type===5)i+=4;else if(type===1)i+=8;else throw Error('MODELL')}};
  let svar=null;felt(fil.length,(nr,a,b)=>{if(nr!==14)return;const D={};i=a;felt(b,(n,x,y)=>{D[n]=[x,y]});if(D[1]&&D[2]&&fil.toString('utf8',...D[1])==='character')svar=fil.toString('utf8',...D[2])});
  if(!svar)throw Error('MODELL');return['',...svar.split(/\r?\n/),' '];
}

// Skalerer et utsnitt og gir tallene slik modellene vil ha dem: tre lag (B, G, R) fra -1 til 1. bredde er med luft til høyre.
function skaler({w,h,d},[x0,y0,sb,sh],b,hh,bredde=b){
  const vekter=(fra,lengde,ut,grense)=>{const s=lengde/ut,r=Math.max(1,s);return Array.from({length:ut},(_,i)=>{const m=(i+.5)*s-.5,L=[];let sum=0;for(let k=Math.ceil(m-r);k<=m+r;k++){const v=1-Math.abs(k-m)/r;if(v<=0)continue;L.push([Math.min(grense-1,Math.max(0,fra+k)),v]);sum+=v}for(const x of L)x[1]/=sum;return L})};
  const X=vekter(x0,sb,b,w),Y=vekter(y0,sh,hh,h),ut=new Float32Array(3*hh*bredde),rader=new Map();
  const rad=y=>{let R=rader.get(y);if(R)return R;R=new Float32Array(b*3);for(let i=0;i<b;i++)for(const[x,v]of X[i]){const p=(y*w+x)*4;R[i*3]+=d[p]*v;R[i*3+1]+=d[p+1]*v;R[i*3+2]+=d[p+2]*v}rader.set(y,R);return R};
  for(let j=0;j<hh;j++){for(const y of rader.keys())if(y<Y[j][0][0])rader.delete(y);for(const[y,v]of Y[j]){const R=rad(y);for(let i=0;i<b;i++)for(let c=0;c<3;c++)ut[c*hh*bredde+j*bredde+i]+=R[i*3+c]*v}
    for(let i=0;i<b;i++)for(let c=0;c<3;c++){const p=c*hh*bredde+j*bredde+i;ut[p]=ut[p]/127.5-1}}
  return ut;
}

// Kartet sier hvor sannsynlig det er at hver piksel er tekst. Flekkene som henger sammen, blir hver sin linje.
function bokser(kart,b,h){
  const M=new Uint8Array(b*h),ut=[],K=new Int32Array(b*h);
  for(let y=0;y<h;y++)for(let x=0;x<b;x++)if(kart[y*b+x]>FINN.terskel){const p=y*b+x;M[p]=1;if(x+1<b)M[p+1]=1;if(y+1<h){M[p+b]=1;if(x+1<b)M[p+b+1]=1}}
  for(let s=0;s<M.length;s++){if(M[s]!==1)continue;let n=0,x0=b,x1=0,y0=h,y1=0;K[n++]=s;M[s]=2;
    for(let i=0;i<n;i++){const p=K[i],x=p%b,y=(p-x)/b;if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;
      for(let dy=-1;dy<2;dy++)for(let dx=-1;dx<2;dx++){const X=x+dx,Y=y+dy,q=Y*b+X;if(X>=0&&X<b&&Y>=0&&Y<h&&M[q]===1){M[q]=2;K[n++]=q}}}
    const B=x1-x0+1,H=y1-y0+1;if(Math.min(B,H)<4)continue;let sum=0;for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)sum+=kart[y*b+x];if(sum/(B*H)<FINN.boks)continue;
    const l=B*H*FINN.ut/(2*(B+H)),X0=Math.max(0,x0-l),Y0=Math.max(0,y0-l);ut.push([X0,Y0,Math.min(b,x1+1+l)-X0,Math.min(h,y1+1+l)-Y0])}
  return ut;
}

module.exports=async({ort,finn,les,traader})=>{
  if(traader)ort.env.wasm.numThreads=traader;
  const valg={executionProviders:['wasm'],graphOptimizationLevel:'all'},F=await ort.InferenceSession.create(finn,valg),L=await ort.InferenceSession.create(les,valg),T=tegnsett(les);
  const kjor=async(S,d,h,b)=>{const r=await S.run({[S.inputNames[0]]:new ort.Tensor('float32',d,[1,3,h,b])});return r[S.outputNames[0]]};
  // Leser én linje, når det er kjent hvor den står. Da slipper den å lete, og det går mange ganger raskere.
  const linje=async(bilde,[X,Y,BB,HH])=>{
    const n=Math.max(1,Math.min(LES.maks,Math.ceil(LES.h*BB/HH))),full=Math.max(LES.min,Math.ceil(n/8)*8),g=await kjor(L,skaler(bilde,[X,Y,BB,HH],n,LES.h,full),LES.h,full),[,steg,antall]=g.dims;if(antall!==T.length)throw Error('MODELL');
    let t='',sum=0,ant=0,før=0;for(let i=0;i<steg;i++){let k=0,v=-1;for(let j=0,p=i*antall;j<antall;j++,p++)if(g.data[p]>v){v=g.data[p];k=j}if(k&&k!==før){t+=T[k];sum+=v;ant++}før=k}
    return{t:t.trim(),p:ant?Math.round(sum/ant*1000)/1000:0}};
  // Linjene fra de siste bildene huskes. Står akkurat den samme linjen på samme sted, er svaret det samme, og modellen slipper å lese den en gang til. Et siffer som er byttet, gir mye større forskjell enn 12 i minst én piksel.
  // Hver størrelse det letes i, har sine egne, for et tall som leses på nytt i en annen størrelse, skal leses for ekte.
  const husk=()=>{const M=new Map;let nr=0,spart=0,lest=0;return{
    ny:()=>{nr++},tall:()=>({spart,lest}),
    finn({w,h,d},[x,y,b,hh],lang){for(const e of M.get(lang)||[]){if(Math.abs(e.x-x)>2||Math.abs(e.y-y)>2||Math.abs(e.x+e.b-x-b)>2||Math.abs(e.y+e.h-y-hh)>2||e.x+e.b>w||e.y+e.h>h)continue;let lik=true;
        for(let j=0,q=0;lik&&j<e.h;j++)for(let p=((e.y+j)*w+e.x)*4,s=p+e.b*4;p<s;p+=4,q+=4){const u=d[p]-e.d[q],v=d[p+1]-e.d[q+1],z=d[p+2]-e.d[q+2];if(u>12||u<-12||v>12||v<-12||z>12||z<-12){lik=false;break}}
        if(lik){e.nr=nr;spart++;return e.r}}lest++;return null},
    ta({w,d},[x,y,b,hh],lang,r){const D=Buffer.allocUnsafe(b*hh*4);for(let j=0;j<hh;j++)D.set(d.subarray(((y+j)*w+x)*4,((y+j)*w+x+b)*4),j*b*4);let L=M.get(lang)||[];L=L.filter(e=>nr-e.nr<4);L.push({x,y,b,h:hh,d:D,r,nr});if(L.length>500)L.splice(0,L.length-500);M.set(lang,L)}}};
  // Uten utsnitt leses hele bildet. Utsnittet er [x, y, bredde, høyde]. Med lang satt letes det i et mindre bilde, som er raskere når teksten er stor nok.
  const lesBilde=async(bilde,utsnitt,lang,H0)=>{H0?.ny();
    const{w,h,d}=bilde;if(!(w>0&&h>0&&d?.length>=w*h*4))throw Error('BILDE');
    const[x0,y0,b0,h0]=utsnitt||[0,0,w,h],ux=Math.max(0,Math.floor(x0)),uy=Math.max(0,Math.floor(y0)),uw=Math.floor(Math.min(b0,w-ux)),uh=Math.floor(Math.min(h0,h-uy));if(!(uw>0&&uh>0))throw Error('BILDE');
    let s=Math.max(1,FINN.kort/Math.min(uw,uh));s=Math.min(s,(lang||FINN.lang)/Math.max(uw,uh));const m=n=>Math.max(32,Math.round(n*s/32)*32),b=m(uw),hh=m(uh);
    const kart=(await kjor(F,skaler(bilde,[ux,uy,uw,uh],b,hh),hh,b)).data,ut=[];
    for(const[x,y,B,H]of bokser(kart,b,hh)){
      const X=Math.floor(ux+x*uw/b),Y=Math.floor(uy+y*uh/hh),BB=Math.max(1,Math.min(w-X,Math.round(B*uw/b))),HH=Math.max(1,Math.min(h-Y,Math.round(H*uh/hh))),u=[X,Y,BB,HH],kjent=H0?.finn(bilde,u,lang),r=kjent||await linje(bilde,u);if(H0&&!kjent)H0.ta(bilde,u,lang,r);if(r.t&&r.p>=.5)ut.push({t:r.t,x:X,y:Y,b:BB,h:HH,p:r.p})}
    return ut.sort((a,b)=>a.y-b.y||a.x-b.x)};
  // Hvor mange linjer som ser ut til å stå der, i et lite bilde. Koster en firedel av å lete i hele.
  const antall=async(bilde,lang=960)=>{const s=lang/Math.max(bilde.w,bilde.h),m=n=>Math.max(32,Math.round(n*s/32)*32),b=m(bilde.w),h=m(bilde.h);return bokser((await kjor(F,skaler(bilde,[0,0,bilde.w,bilde.h],b,h),h,b)).data,b,h).length};
  return{les:lesBilde,antall,linje,husk,slutt:async()=>{await F.release();await L.release()}};
};
Object.assign(module.exports,{tegnsett,skaler,bokser});
