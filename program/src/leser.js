// Leser tall fra ett ferdig opptak. Kjører i sin egen prosess med lav prioritet, og får koden og jobben på stdin, én linje JSON hver. MAYA stopper den når som helst.
// FFmpeg henter bare de hele bildene i filen, ett hvert andre sekund, og bare det øverste av dem. Ingen bilder lagres, og ingenting sendes ut.
const{spawn}=require('child_process'),fs=require('fs'),path=require('path');
module.exports=async({ort,kode,verk,si,traader=6})=>{
  const last=(k,a)=>{const m={exports:{}};new Function('module','require','process',k)(m,require,process);return m.exports},bp=last(kode['battlepass.js']),O=last(kode['oppskrifter.js'])(bp),KM=kode['kamper.js']?last(kode['kamper.js']):null,SD=kode['sider.js']?last(kode['sider.js'])():null;
  // Halvparten av kjernene, og høyst seks. Leseren går bare når ingen spill er åpne, og med lavest prioritet. Med én tråd tok en lang økt flere timer å lese.
  const T=await last(kode['lesbilde.js'])({ort,finn:fs.readFileSync(path.join(verk,'PP-OCRv6_det_small.onnx')),les:fs.readFileSync(path.join(verk,'PP-OCRv6_rec_small.onnx')),traader:Math.max(1,Math.min(traader,require('os').cpus().length>>1))});
  // Snittet av lysstyrken i ruter på 16 piksler. Er alle like som sist, står det samme der, og det trenger ikke leses en gang til.
  const ruter=(B,[x0,y0,b,h])=>{const R=[];for(let y=y0;y+16<=y0+h;y+=16)for(let x=x0;x+16<=x0+b;x+=16){let s=0;for(let j=0;j<16;j+=2)for(let i=0;i<16;i+=2)s+=B.d[((y+j)*B.w+x+i)*4+1];R.push(s/64)}return R},ulike=(a,b,g=3)=>{if(!a||!b||a.length!==b.length)return 1;let n=0;for(let i=0;i<a.length;i++)if(Math.abs(a[i]-b[i])>g)n++;return n/a.length};
  // Et tall leses to ganger: først i utsnittet, og så på nytt rundt tallet i større bilde. Er de ikke enige, er det ikke sikkert.
  async function lesFelt(o,B,h,m,sett){
    // To tall på samme side leses av den samme lesingen.
    // Noen tall er så store ved siden av teksten at de blir oversett på en hel side. Da sier oppskriften hvor det skal ses nærmere etter (naer).
    const les=async u=>{const L=await T.les(B,u,o.lang),n=o.naer?.(L);if(!n)return L;const[x,y,b,hh]=[Math.max(0,n[0]),Math.max(0,n[1]),n[2],n[3]].map(Math.round);return[...L.filter(l=>!(l.x+l.b/2>=x&&l.x+l.b/2<=x+b&&l.y+l.h/2>=y&&l.y+l.h/2<=y+hh)),...await T.les(B,[x,y,Math.min(b,B.w-x),Math.min(hh,B.h-y)],b*2)]};
    const hent=async u=>{const k=u.join()+'|'+o.lang+(o.naer?o.felt:''),L=sett?.get(k)||await les(u);sett?.set(k,L);return L},u=O.plass(o,B.w,h),L=await hent(u);if(m)m.linjer=L;const s=o.finn(L);if(!s)return null;let ok=s.kjent&&s.p>=.9;
    if(ok&&s.b){const[x,y,b,hh]=s.b,X=Math.max(0,x-hh*7),Y=Math.max(0,y-hh),bb=Math.min(B.w-X,b+hh*12),s2=o.finn(await T.les(B,[X,Y,bb,Math.min(B.h-Y,hh*3)],bb*1.6));ok=!!s2&&s2.v===s.v&&s2.tak===s.tak&&s2.p>=.9;if(s2&&s2.v!==s.v)s.alt=s2.v}
    else if(ok)ok=(x=>{if(x&&x.v!==s.v)s.alt=x.v;return x?.v===s.v&&x.tak===s.tak&&x.poeng===s.poeng&&x.hentet===s.hentet})(o.finn(await hent([u[0],u[1],u[2],u[3]-Math.round(u[3]/24)])));
    return{felt:o.felt,v:s.v,tak:s.tak,ok,...(s.res===undefined?{}:{res:s.res}),...(s.poeng===undefined?{}:{poeng:s.poeng,avPoeng:s.avPoeng}),...(s.igjenMin===undefined?{}:{igjenMin:s.igjenMin}),...(s.alt!==undefined?{alt:s.alt}:{}),...(s.hentet?{hentet:1}:{}),...(s.ferdig?{ferdig:s.ferdig}:{})}}
  const maal=(ff,fil)=>new Promise((r,j)=>{let t='';const c=spawn(ff,['-hide_banner','-i',fil],{windowsHide:true,stdio:['ignore','ignore','pipe']});c.stderr.on('data',b=>t+=b);c.on('error',j);c.on('close',()=>{const m=/Video:.*?\b(\d{3,5})x(\d{3,5})\b/.exec(t);m?r([+m[1],+m[2]]):j(Error('BILDE'))})});
  async function opptak({ff,fil,spill,fra=0}){
    const S=O.finnSpill(spill),les=S.les.filter(o=>!o.fra),[w,h]=await maal(ff,fil),H=Math.min(h,Math.ceil(Math.max(...les.map(o=>o.utsnitt[1]+o.utsnitt[3]))*Math.min(w/1920,h/1080)/2)*2),n=w*H*4,tider=[];let hale='',feil='';
    const c=spawn(ff,['-hide_banner','-v','info','-nostats','-threads','2','-discard:v','nokey',...(fra?['-ss',String(fra)]:[]),'-copyts','-i',fil,'-map','0:v:0','-an','-vf',`crop=${w}:${H}:0:0,showinfo=checksum=0,format=bgra`,'-fps_mode','passthrough','-f','rawvideo','-'],{windowsHide:true,stdio:['ignore','pipe','pipe']});
    try{require('os').setPriority(c.pid,19)}catch{}
    c.stderr.on('data',b=>{hale+=b;const L=hale.split(/[\r\n]+/);hale=L.pop();for(const l of L){const m=/pts_time:\s*(-?[\d.]+)/.exec(l);if(m)tider.push(+m[1]);else if(/error|invalid/i.test(l))feil=l.slice(0,200)}});
    const slutt=new Promise((r,j)=>{c.on('error',j);c.on('close',k=>r(k))}),M=new Map;let buf=Buffer.allocUnsafe(n),har=0,nr=0,sagt=Date.now(),R=[];slutt.catch(()=>{});
    const bilde=async(d,t)=>{const B={w,h:H,d},sett=new Map;
      for(const o of les){if(o.ved&&!M.get(S.les.find(x=>x.felt===o.ved[0]))?.linjer?.some(l=>o.ved[1].test(l.t)))continue;const m=M.get(o)||{},nå=ruter(B,o.ro?O.ro(o,w,h):O.plass(o,w,h).map((x,i)=>i===3?Math.min(x,H):x)),fraSist=ulike(nå,m.forrige),likSist=ulike(nå,m.forrige,5)===0?m.sistT:undefined;m.forrige=nå;m.sistT=t;M.set(o,m);
        if(m.lest&&ulike(nå,m.lest,5)===0){if(m.svar)R.push({...m.svar,t});continue}
        // Hele sider leses bare når de står stille. Da hoppes det over når du spiller. Er siden helt lik den i forrige bilde, sto svaret der også. Noen leses bare når teksten i utsnittet til et annet tall viser at det er riktig side (ved).
        if(o.stille&&fraSist>.03)continue;m.lest=nå;m.svar=await lesFelt(o,B,h,m,sett);if(m.svar){if(o.stille&&likSist!==undefined)R.push({...m.svar,t:likSist});R.push({...m.svar,t})}}};
    let t=fra;for await(const b of c.stdout){let i=0;while(i<b.length){const k=Math.min(n-har,b.length-i);b.copy(buf,har,i,i+k);har+=k;i+=k;if(har<n)continue;har=0;for(let v=0;tider.length<=nr&&v<200;v++)await new Promise(r=>setTimeout(r,5));t=tider[nr++]??t+2;await bilde(buf,t);if(Date.now()-sagt>4e3){sagt=Date.now();si({til:t,R});R=[]}}}
    const k=await slutt;if(k!==0||!nr&&!fra)throw Error('VIDEO '+(feil||'code '+k));si({til:t,R,ferdig:true})}
  // Kampene i Star Rail. Først letes det i de hele bildene etter TOTAL DAMAGE og Remaining Action Value, og så leses bare de delene, med fem bilder i sekundet. Plassene er prøvd i 16:9, så andre formater leses ikke.
  const KF={tot:[1400,190,518,80],av:[1740,308,160,56],sp:[1352,948,82,44],hp:[905,64,75,26],navn:[660,96,552,48]},erTot=x=>x.p>=.85&&/\d{3}$/.test(x.t.replace(/[\s,.]/g,'')),erAv=x=>x.p>=.95&&/^\d{1,4}$/.test(x.t),FPS=5,HVER={tot:1,navn:1,av:3,sp:5,hp:5};
  // Går gjennom bildene fra FFmpeg ett for ett. tid er sekundet til bilde nummer i.
  async function strom(ff,foran,etter,n,ved){const c=spawn(ff,['-hide_banner','-v','error','-threads','2',...foran,'-map','0:v:0','-an',...etter,'-f','rawvideo','-pix_fmt','bgra','-'],{windowsHide:true,stdio:['ignore','pipe','ignore']});try{require('os').setPriority(c.pid,19)}catch{}
    const slutt=new Promise((r,j)=>{c.on('error',j);c.on('close',r)});slutt.catch(()=>{});const buf=Buffer.allocUnsafe(n);let har=0,nr=0;for await(const b of c.stdout){let i=0;while(i<b.length){const k=Math.min(n-har,b.length-i);b.copy(buf,har,i,i+k);har+=k;i+=k;if(har===n){har=0;await ved(buf,nr++)}}}if(await slutt!==0)throw Error('VIDEO');return nr}
  async function kamper({ff,fil,l,V=null,fra=0}){
    const[w,h]=await maal(ff,fil);if(Math.abs(w/h-16/9)>.01)return si({V:[],K:[],ferdig:true});const s=w/1920,px=u=>u.map(x=>Math.round(x*s)),like={},norm=L=>L.map(o=>({...o,x:o.x/s,y:o.y/s,b:o.b/s,h:o.h/s})),flest=L=>{const n={};for(const x of L)n[x.join('|')]=(n[x.join('|')]||0)+1;const b=Object.entries(n).sort((a,b)=>b[1]-a[1])[0];return b?b[0].split('|'):[]};let sagt=Date.now();
    if(!V){
      // Ett bilde hvert andre sekund, og bare hjørnet der tallene står.
      const u=px([1400,190,518,174]),W=u[2]&~1,H=u[3]&~1,M=[];await strom(ff,['-discard:v','nokey','-i',fil],['-vf',`fps=1/2,crop=${W}:${H}:${u[0]}:${u[1]}`],W*H*4,async(d,i)=>{const B={w:W,h:H,d},b=k=>{const x=px(KF[k]);return[Math.max(0,x[0]-u[0]),Math.max(0,x[1]-u[1]),Math.min(W-Math.max(0,x[0]-u[0]),x[2]),Math.min(H-Math.max(0,x[1]-u[1]),x[3])]};if(erAv(await T.linje(B,b('av')))||erTot(await T.linje(B,b('tot'))))M.push(i*2);if(Date.now()-sagt>4e3){sagt=Date.now();si({pst:Math.min(20,i*2/Math.max(1,l)*20)})}});
      // Ett tall alene kan være noe annet, så det må stå der minst to ganger.
      V=[];for(const t of M){const v=V.at(-1);if(v&&t-v[1]<=30){v[1]=t;v[2]++}else V.push([t,t,1])}V=V.filter(v=>v[2]>1).map(([a,b])=>[Math.max(0,a-8),Math.min(l,b+20)]);si({V})}
    const sum=V.reduce((a,[x,y])=>a+y-x,0)||1;let gjort=V.slice(0,fra).reduce((a,[x,y])=>a+y-x,0);
    for(let nr=fra;nr<V.length;nr++){const[a,b]=V[nr],R=[];
      // Rett før og etter at kampen begynner: hvor den er, og navnene på laget til høyre. UID-en nederst er aldri med.
      const lag=[];let sted=null;const res=[];{const W=w,H=Math.round(O.HEL*s)&~1,a0=Math.max(0,a-40);await strom(ff,['-ss',String(a0),'-t',String(a+10-a0),'-i',fil],['-vf',`fps=1/4,crop=${W}:${H}:0:0`],W*H*4,async d=>{const L=norm(await T.les({w:W,h:H,d},null,1600)),n=KM.lagnavn(L),q=KM.sted(L);if(n)lag.push(n);if(q)sted=q.sted||q.modus?q:{...sted,...q}})}
      // Startes kampen fra guiden, kommer aldri den listen. Da gjelder siden der laget ble valgt, slik den sto sist, og bare når den sto stille i to bilder på rad.
      let side=null;if(!lag.length){const a0=Math.max(0,a-40,nr?V[nr-1][1]-20:0),y0=Math.round(700*s),W=w&~1,H=Math.round(320*s)&~1,knapp=[1560,955,230,56].map((x,i)=>Math.round((i===1?x-700:x)*s));let r0=null,L0=null;
        await strom(ff,['-ss',String(a0),'-t',String(a+4-a0),'-i',fil],['-vf',`fps=2,crop=${W}:${H}:0:${y0}`],W*H*4,async d=>{const B={w:W,h:H,d},k=await T.linje(B,knapp);if(!/challenge\W*$/i.test(k.t||''))return r0=null;
          const r=ruter(B,[0,0,W,Math.round(200*s)]);if(!r0||ulike(r,r0)>.02)L0=KM.lagside(norm(await T.les(B,null,1600)).map(l=>({...l,y:l.y+700})));r0=r;if(!L0)return;const n=L0.map(x=>x.n.toLowerCase().replace(/[^\p{L}\p{N}]/gu,"")).join();if(side?.id===n){side.x++;side.L=L0.map((l,i)=>({...side.L[i],...l}))}else side={id:n,x:1,L:L0}})}
      const valgt=side?.x>1?side.L:null;
      await strom(ff,['-ss',String(a),'-t',String(b-a),'-i',fil],['-vf',`fps=${FPS}`],w*h*4,async(d,i)=>{const B={w,h,d},r={t:+(a+i/FPS).toFixed(2)};
        for(const k in KF){if(i%HVER[k])continue;const u=px(KF[k]),nå=ruter(B,u),m=like[k];if(m&&ulike(nå,m.r,1)===0){r[k]=m.x;continue}const x=await T.linje(B,u);r[k]=[x.t,x.p];like[k]={r:nå,x:r[k]}}
        // Skaden leses i hvert bilde, og navnet på angrepet også, for det står der bare et øyeblikk. For de andre gjelder det som sto der sist.
        for(const k in KF)if(!r[k]&&R.length)r[k]=R.at(-1)[k];R.push(r);
        // Resultatet står midt på skjermen når kampen er over. Det letes bare når ingen av tallene i kampen er synlige og bildet står nesten stille. Siden ruller av seg selv, så delene samles så lenge poengene er de samme.
        if(i%5===0&&!(r.tot?.[1]>=.85)&&!(r.av?.[1]>=.95)){const u=px([500,120,920,860]),nå=ruter(B,u),ro=ulike(nå,like.res)<=.2;like.res=nå;const x=ro?(like.ut&&ulike(nå,like.lest)===0?like.ut.x:(like.lest=nå,like.ut={x:KM.resultat(norm(await T.les(B,u,640)))}).x):null;if(x){const q=res.at(-1);if(q&&q.x.poeng===x.poeng){q.n++;Object.assign(q.x,x)}else res.push({x,n:1,t:r.t})}}
        if(Date.now()-sagt>4e3){sagt=Date.now();si({pst:20+(gjort+i/FPS)/sum*80})}});
      gjort+=b-a;si({nr,K:R.length?{...KM.pakk(R,FPS),lag:lag.length?flest(lag):valgt?valgt.map(x=>x.n):[],...(valgt?{side:valgt}:{}),...(sted?{sted}:{}),res:res.filter(x=>x.n>1).map(({x,t})=>({t,...x}))}:null})}
    si({ferdig:true})}
  // Sidene i spillet: karakterer, oppdrag, belønninger og valuta. Mange av dem står fremme i under et halvt sekund, så det ses på ti bilder i sekundet. Å se er billig, å lese teksten er dyrt, så teksten leses bare når skjermen nettopp har skiftet og står noenlunde stille.
  const sidemaal=async(ff,fil,spill,HU)=>{const S=SD.finnSpill(spill),[w,h]=await maal(ff,fil);if(!S||Math.abs(w/h-16/9)>.01)return null;
    // Større bilder krympes, for teksten på sidene er stor nok i 1920.
    const W=Math.min(w,1920)&~1,s=W/1920,H=Math.round(O.HEL*s)&~1;
    const lys=(d,x,y,b,hh)=>{let n=0,k=0;for(let j=Math.max(0,y);j<Math.min(H,y+hh);j+=3)for(let i=Math.max(0,x);i<Math.min(W,x+b);i+=3){n+=d[(j*W+i)*4+1];k++}return k?n/k:0};
    const ring=(d,x,y,fra,til)=>{let n=0,k=0;for(let j=Math.max(0,Math.ceil(y-til));j<Math.min(H,y+til);j++)for(let i=Math.max(0,Math.ceil(x-til));i<Math.min(W,x+til);i++){const r=Math.hypot(i-x,j-y);if(r>=fra&&r<til){n+=d[(j*W+i)*4+1];k++}}return k?n/k:0};
    // Hvor stor del av et felt som er grønn tekst.
    const gronn=(d,x,y,b,h)=>{let n=0,k=0;for(let j=Math.max(0,Math.round(y));j<Math.min(H,y+h);j++)for(let i=Math.max(0,Math.round(x));i<Math.min(W,x+b);i++){const p=(j*W+i)*4;if(d[p+1]>150&&d[p+1]>d[p]+35&&d[p+1]>d[p+2]+35)n++;k++}return k?n/k:0};
    // Snittet av rødt, grønt og blått i et felt.
    const snitt=(d,x,y,b,h)=>{const s=[0,0,0];let k=0;for(let j=Math.max(0,Math.round(y));j<Math.min(H,y+h);j+=3)for(let i=Math.max(0,Math.round(x));i<Math.min(W,x+b);i+=3){const p=(j*W+i)*4;s[0]+=d[p+2];s[1]+=d[p+1];s[2]+=d[p];k++}return s.map(v=>k?v/k:0)};
    return{W,H,kamp:S.kamp&&(async(d,felt)=>{const B={w:W,h:H,d},ut={},px=u=>[u[0]*s,u[1]*s,u[2]*s,Math.min(u[3]*s,H-u[1]*s)].map(Math.round);for(const f of felt){if(f==='lag')ut.lag=S.kamp.lag.map(u=>SD.merke(d,W,H,...u.map(v=>v*s)));else if(f==='midt')ut.midt=(await T.les(B,px(S.kamp.midt),Math.round(640*s))).filter(l=>l.p>=.8).map(l=>l.t).join(' ');else{const x=await T.linje(B,px(S.kamp.felt[f]));ut[f]=x.p>=.85?x.t:''}}return ut}),kampen:S.kamp,vf:F=>['-vf',`fps=${F}${w>W?`,scale=${W}:-2`:''},crop=${W}:${H}:0:0`],les:async(d,lang)=>SD.bilde(S,(await (async()=>{const B={w:W,h:H,d},L=await T.les(B,null,lang||W,HU),F=S.linjer?.(L.filter(x=>x.p>=.8).map(x=>({t:x.t,p:x.p,x:x.x/s,y:x.y/s,b:x.b/s,h:x.h/s})));/* Tall der det er kjent hvor de står, leses hver for seg. */for(const[felt,u]of Object.entries(F||{})){const r=u.map(v=>Math.round(v*s)),x=await T.linje(B,r);if(x.t)L.push({t:x.t,p:x.p,x:r[0],y:r[1],b:r[2],h:r[3],felt})}const n=S.naer?.(L.map(x=>({t:x.t,x:x.x/s,y:x.y/s})));if(!n)return L;/* Et felt med små tall leses en gang til, tre ganger så stort. */const[x,y,b,h]=n.map(v=>Math.round(v*s)),N=await T.les(B,[x,y,b,h],b*3);return[...L.filter(l=>!(l.x+l.b/2>=x&&l.x+l.b/2<=x+b&&l.y+l.h/2>=y&&l.y+l.h/2<=y+h)),...N]})()).map(x=>({...x,x:x.x/s,y:x.y/s,b:x.b/s,h:x.h/s,lys:lys(d,Math.round(x.x),Math.round(x.y),Math.round(x.b),Math.round(x.h))})),Object.assign((x,y,fra,til)=>ring(d,x*s,y*s,fra*s,til*s),{gronn:(x,y,b,h)=>gronn(d,x*s,y*s,b*s,h*s),snitt:(x,y,b,h)=>snitt(d,x*s,y*s,b*s,h*s),merke:()=>SD.valgtMerke(d,W,H,s)}))}};
  async function sider({ff,fil,spill,l,fra=0,slutt=0,uhusk}){
    const HU=uhusk?undefined:T.husk(),M=await sidemaal(ff,fil,spill,HU);if(!M)return si({til:slutt||l,R:[],ferdig:true});const F=10,G=SD.vakt(ulike),KV=M.kamp&&SD.kampvakt(M.kampen,fra);let antall=0,R=[],sagt=Date.now(),hoppet=0;const TOMT=SD.finnSpill(spill).tomt||(k=>k<1);
    await strom(ff,[...(fra?['-ss',String(fra)]:[]),...(slutt?['-t',String(slutt-fra)]:[]),'-i',fil],M.vf(F),M.W*M.H*4,async(d,i)=>{const t=+(fra+i/F).toFixed(2);if(Date.now()-sagt>4e3){sagt=Date.now();const til=KV?KV.til(t):t;if(til>=fra){si({til,R:R.filter(r=>r.t<=til)});R=R.filter(r=>r.t>til)}}
      const felt=KV?KV.vil(t):[];if(felt.length){const k=KV.se(t,await M.kamp(d,felt));if(k)R.push({t,e:[k]})}
      const lang=G.se(ruter({w:M.W,h:M.H,d},[0,0,M.W,M.H]),t);if(!lang)return;/* Å telle linjene i et lite bilde tar en tiendedel av å lese dem. */if(TOMT(await T.antall({w:M.W,h:M.H,d},640))){hoppet++;return G.svar([])}antall++;const e=await M.les(d,lang>1?Math.min(M.W,1600):M.W); G.svar(e.filter(x=>x.type!=='merke'));if(e.length)R.push({t,e})});
    si({til:slutt||l,R,antall,...(HU?.tall()),hoppet,ferdig:true})}
  // Det som bare sto i ett bilde, ses på om igjen: bildene rett rundt, nærmest først, i en annen størrelse, til to lesinger sier det samme.
  async function siderom({ff,fil,spill,T:tider}){
    const M=await sidemaal(ff,fil,spill);if(!M)return si({ferdig:true});for(const t of tider){const a=Math.max(0,t-.4),B=[],R=[];await strom(ff,['-ss',a.toFixed(3),'-t','0.8','-i',fil],M.vf(15),M.W*M.H*4,async(d,i)=>{B.push({t:a+i/15,d:Buffer.from(d)})});
      B.sort((p,q)=>Math.abs(p.t-t)-Math.abs(q.t-t));const sett=new Map;for(const[i,b]of B.slice(0,6).entries()){const e0=await M.les(b.d,i%2?M.W:Math.min(M.W,1600)),e=e0.filter(x=>x.type!=='merke');for(const x of e)sett.set(JSON.stringify([x.type,x.k,x.d]),(sett.get(JSON.stringify([x.type,x.k,x.d]))||0)+1);if(e0.length)R.push({t:+b.t.toFixed(2),e:e0});if(i>0&&e.length&&e.every(x=>sett.get(JSON.stringify([x.type,x.k,x.d]))>1))break}
      si({om:t,R})}
    si({ferdig:true})}
  // Et lite utsnitt av bildet der et tall sto, til kontrollsiden. T er sekundene det letes i, S er måtene tallet kan være skrevet på. Finnes det ikke igjen, blir det ikke noe bilde.
  async function utklipp({ff,fil,P,spill}){
    const S=spill&&SD?.finnSpill(spill);
    const[w,h]=await maal(ff,fil),W=Math.min(w,1920)&~1,s=Math.min(w/1920,h/1080)*W/w,H=Math.min(Math.round(O.HEL*s),Math.round(h*W/w))&~1,vf=`${w>W?`scale=${W}:-2,`:''}crop=${W}:${H}:0:0`,ren=t=>t.toLowerCase().replace(/[\s,.]/g,'').replace(/(?<=\d)of(?=\d)/,'/'),sett=new Map;
    const bilde=async t=>{const k=t.toFixed(2);if(!sett.has(k)){let B=null;await strom(ff,['-ss',k,'-i',fil],['-frames:v','1','-vf',vf],W*H*4,async d=>{B={w:W,h:H,d:Buffer.from(d)}}).catch(()=>{});sett.set(k,B&&{B,L:await T.les(B,null,W)});if(sett.size>4)sett.delete(sett.keys().next().value)}return sett.get(k)};
    // Hele teksten er best, så et tall som står alene i linjen. En del av et lengre tall er aldri riktig.
    // N er navnet på tallet: da skal det stå på samme linje. en: står det flere steder, er det ikke sikkert hvilket, og da blir det ingenting.
    const finn=(L0,S,N,en)=>{const nv=N&&new RegExp(N,'i'),H=nv?L0.filter(x=>nv.test(x.t)):[],L=nv?L0.filter(x=>H.some(h=>h===x||Math.abs(h.y+h.h/2-x.y-x.h/2)<h.h*.7&&x.x>h.x&&x.x-h.x<700*s)):L0;for(const q of S.map(ren)){const E=L.filter(x=>ren(x.t)===q);if(E.length)return en&&E.length>1?null:E.sort((a,b)=>b.p-a.p||b.h-a.h)[0];if(en)continue;const re=new RegExp('(^|[^\\d])'+q.replace('/','\\/')+'($|[^\\d])'),M=L.filter(x=>re.test(x.t.toLowerCase().replace(/(?<=\d)[,.](?=\d{3})/g,'').replace(/\s*(\/|of)\s*/g,'/')));if(M.length)return M.sort((a,b)=>a.t.length-b.t.length)[0]}return null};
    // Et bilde som alt er lest til et annet tall, prøves først når tallet sto der da.
    for(const p of P){let b=null,laan=false;for(const t of new Set([...(p.F?[...sett.keys()].map(Number).filter(t=>t>=p.F[0]&&t<=p.F[1]).reverse():[]),...p.T.map(t=>+t.toFixed(2))])){const x=await bilde(t),l=x&&finn(x.L,p.S,p.N,p.en);if(!l)continue;if(p.laan&&S&&SD.paaLaan(S,x.L.map(l=>({...l,x:l.x/s,y:l.y/s})))){laan=true;break}
        // Navnet på karakteren tas med når det står rett ved, så du ser hvem tallet gjelder.
        const v=p.V&&x.L.filter(y=>y!==l&&ren(y.t).replace(/\W/g,'')===ren(p.V).replace(/\W/g,'')&&Math.abs(y.y+y.h/2-l.y-l.h/2)<130*s&&Math.abs(y.x-l.x)<300*s).sort((a,b)=>Math.abs(a.y-l.y)-Math.abs(b.y-l.y))[0],u=v?{x:Math.min(v.x,l.x),y:Math.min(v.y,l.y),b:Math.max(v.x+v.b,l.x+l.b)-Math.min(v.x,l.x),h:Math.max(v.y+v.h,l.y+l.h)-Math.min(v.y,l.y)}:null;
        const hh=Math.min(H,u?Math.max(u.h*1.25,u.b*1.2/2.64,54*s):Math.max(l.h*2.6,l.b*1.35/2.64,54*s)),bb=Math.min(W,hh*2.64),m=u||l,X=Math.max(0,Math.min(W-bb,m.x+m.b/2-bb/2)),Y=Math.max(0,Math.min(H-hh,m.y+m.h/2-hh/2));
        const c=[bb,hh,X,Y].map(v=>Math.floor(v/2)*2),D=[];await new Promise((r,j)=>{const q=spawn(ff,['-v','error','-f','rawvideo','-pix_fmt','bgra','-s',`${W}x${H}`,'-i','-','-vf',`crop=${c.join(':')},scale=${Math.max(396,Math.min(792,c[0]))&~1}:-2`,'-q:v','3','-f','mjpeg','-'],{windowsHide:true,stdio:['pipe','pipe','ignore']});q.stdin.on('error',()=>{});q.stdout.on('data',d=>D.push(d));q.on('error',j);q.on('close',r);q.stdin.end(x.B.d)});
        if(D.length)b={b:'data:image/jpeg;base64,'+Buffer.concat(D).toString('base64'),r:[(l.x-c[2])/c[0],(l.y-c[3])/c[1],l.b/c[0],l.h/c[1]].map(v=>+Math.max(0,Math.min(1,v)).toFixed(3)),/* Sekundet, og hvor tallet sto på hele skjermen. */s:[t,...[l.x/W,l.y*w/W/h,l.b/W,l.h*w/W/h].map(v=>+Math.max(0,Math.min(1,v)).toFixed(4))]};break}
      si({nr:p.nr,b,...(laan?{laan:1}:{})})}
    si({ferdig:true})}
  // Et prøvebilde er det øverste av et bilde, og svaret er kjent. h er høyden på hele spillbildet.
  const prov=async({ff,fil,spill,felt,h})=>{const[w,H]=await maal(ff,fil),d=await new Promise((r,j)=>{const D=[],c=spawn(ff,['-v','error','-i',fil,'-frames:v','1','-f','rawvideo','-pix_fmt','bgra','-'],{windowsHide:true,stdio:['ignore','pipe','ignore']});c.stdout.on('data',b=>D.push(b));c.on('error',j);c.on('close',()=>r(Buffer.concat(D)))});si({svar:await lesFelt(O.finnSpill(spill).les.find(o=>o.felt===felt),{w,h:H,d},h||H)})};
  return{opptak,prov,kamper,sider,siderom,utklipp,lesFelt,O,slutt:T.slutt};
};
