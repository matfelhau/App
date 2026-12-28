// Leser tall fra ett ferdig opptak. Kjører i sin egen prosess med lav prioritet, og får koden og jobben på stdin, én linje JSON hver. MAYA stopper den når som helst.
// FFmpeg henter bare de hele bildene i filen, ett hvert andre sekund, og bare det øverste av dem. Ingen bilder lagres, og ingenting sendes ut.
const{spawn}=require('child_process'),fs=require('fs'),path=require('path');
module.exports=async({ort,kode,verk,si})=>{
  const last=(k,a)=>{const m={exports:{}};new Function('module','require','process',k)(m,require,process);return m.exports},bp=last(kode['battlepass.js']),O=last(kode['oppskrifter.js'])(bp);
  const T=await last(kode['lesbilde.js'])({ort,finn:fs.readFileSync(path.join(verk,'PP-OCRv6_det_small.onnx')),les:fs.readFileSync(path.join(verk,'PP-OCRv6_rec_small.onnx')),traader:1});
  // Snittet av lysstyrken i ruter på 16 piksler. Er alle like som sist, står det samme der, og det trenger ikke leses en gang til.
  const ruter=(B,[x0,y0,b,h])=>{const R=[];for(let y=y0;y+16<=y0+h;y+=16)for(let x=x0;x+16<=x0+b;x+=16){let s=0;for(let j=0;j<16;j+=2)for(let i=0;i<16;i+=2)s+=B.d[((y+j)*B.w+x+i)*4+1];R.push(s/64)}return R},ulike=(a,b,g=3)=>{if(!a||!b||a.length!==b.length)return 1;let n=0;for(let i=0;i<a.length;i++)if(Math.abs(a[i]-b[i])>g)n++;return n/a.length};
  // Et tall leses to ganger: først i utsnittet, og så på nytt rundt tallet i større bilde. Er de ikke enige, er det ikke sikkert.
  async function lesFelt(o,B,h,m,sett){
    // To tall på samme side leses av den samme lesingen.
    // Noen tall er så store ved siden av teksten at de blir oversett på en hel side. Da sier oppskriften hvor det skal ses nærmere etter (naer).
    const les=async u=>{const L=await T.les(B,u,o.lang),n=o.naer?.(L);if(!n)return L;const[x,y,b,hh]=[Math.max(0,n[0]),Math.max(0,n[1]),n[2],n[3]].map(Math.round);return[...L.filter(l=>!(l.x+l.b/2>=x&&l.x+l.b/2<=x+b&&l.y+l.h/2>=y&&l.y+l.h/2<=y+hh)),...await T.les(B,[x,y,Math.min(b,B.w-x),Math.min(hh,B.h-y)],b*2)]};
    const hent=async u=>{const k=u.join()+'|'+o.lang+(o.naer?o.felt:''),L=sett?.get(k)||await les(u);sett?.set(k,L);return L},u=O.plass(o,B.w,h),L=await hent(u);if(m)m.linjer=L;const s=o.finn(L);if(!s)return null;let ok=s.kjent&&s.p>=.9;
    if(ok&&s.b){const[x,y,b,hh]=s.b,X=Math.max(0,x-hh*7),Y=Math.max(0,y-hh),bb=Math.min(B.w-X,b+hh*12),s2=o.finn(await T.les(B,[X,Y,bb,Math.min(B.h-Y,hh*3)],bb*1.6));ok=!!s2&&s2.v===s.v&&s2.tak===s.tak&&s2.p>=.9}
    else if(ok)ok=(x=>x?.v===s.v&&x.tak===s.tak&&x.poeng===s.poeng&&x.hentet===s.hentet)(o.finn(await hent([u[0],u[1],u[2],u[3]-Math.round(u[3]/24)])));
    return{felt:o.felt,v:s.v,tak:s.tak,ok,...(s.res===undefined?{}:{res:s.res}),...(s.poeng===undefined?{}:{poeng:s.poeng,avPoeng:s.avPoeng}),...(s.igjenMin===undefined?{}:{igjenMin:s.igjenMin}),...(s.hentet?{hentet:1}:{}),...(s.ferdig?{ferdig:s.ferdig}:{})}}
  const maal=(ff,fil)=>new Promise((r,j)=>{let t='';const c=spawn(ff,['-hide_banner','-i',fil],{windowsHide:true,stdio:['ignore','ignore','pipe']});c.stderr.on('data',b=>t+=b);c.on('error',j);c.on('close',()=>{const m=/Video:.*?\b(\d{3,5})x(\d{3,5})\b/.exec(t);m?r([+m[1],+m[2]]):j(Error('BILDE'))})});
  async function opptak({ff,fil,spill,fra=0}){
    const S=O.finnSpill(spill),[w,h]=await maal(ff,fil),H=Math.min(h,Math.ceil(Math.max(...S.les.map(o=>o.utsnitt[1]+o.utsnitt[3]))*Math.min(w/1920,h/1080)/2)*2),n=w*H*4,tider=[];let hale='',feil='';
    const c=spawn(ff,['-hide_banner','-v','info','-nostats','-threads','2','-discard:v','nokey',...(fra?['-ss',String(fra)]:[]),'-copyts','-i',fil,'-map','0:v:0','-an','-vf',`crop=${w}:${H}:0:0,showinfo=checksum=0,format=bgra`,'-fps_mode','passthrough','-f','rawvideo','-'],{windowsHide:true,stdio:['ignore','pipe','pipe']});
    try{require('os').setPriority(c.pid,19)}catch{}
    c.stderr.on('data',b=>{hale+=b;const L=hale.split(/[\r\n]+/);hale=L.pop();for(const l of L){const m=/pts_time:\s*(-?[\d.]+)/.exec(l);if(m)tider.push(+m[1]);else if(/error|invalid/i.test(l))feil=l.slice(0,200)}});
    const slutt=new Promise((r,j)=>{c.on('error',j);c.on('close',k=>r(k))}),M=new Map;let buf=Buffer.allocUnsafe(n),har=0,nr=0,sagt=Date.now(),R=[];slutt.catch(()=>{});
    const bilde=async(d,t)=>{const B={w,h:H,d},sett=new Map;
      for(const o of S.les){if(o.ved&&!M.get(S.les.find(x=>x.felt===o.ved[0]))?.linjer?.some(l=>o.ved[1].test(l.t)))continue;const m=M.get(o)||{},nå=ruter(B,o.ro?O.ro(o,w,h):O.plass(o,w,h).map((x,i)=>i===3?Math.min(x,H):x)),fraSist=ulike(nå,m.forrige),likSist=ulike(nå,m.forrige,5)===0?m.sistT:undefined;m.forrige=nå;m.sistT=t;M.set(o,m);
        if(m.lest&&ulike(nå,m.lest,5)===0){if(m.svar)R.push({...m.svar,t});continue}
        // Hele sider leses bare når de står stille. Da hoppes det over når du spiller. Er siden helt lik den i forrige bilde, sto svaret der også. Noen leses bare når teksten i utsnittet til et annet tall viser at det er riktig side (ved).
        if(o.stille&&fraSist>.03)continue;m.lest=nå;m.svar=await lesFelt(o,B,h,m,sett);if(m.svar){if(o.stille&&likSist!==undefined)R.push({...m.svar,t:likSist});R.push({...m.svar,t})}}};
    let t=fra;for await(const b of c.stdout){let i=0;while(i<b.length){const k=Math.min(n-har,b.length-i);b.copy(buf,har,i,i+k);har+=k;i+=k;if(har<n)continue;har=0;for(let v=0;tider.length<=nr&&v<200;v++)await new Promise(r=>setTimeout(r,5));t=tider[nr++]??t+2;await bilde(buf,t);if(Date.now()-sagt>4e3){sagt=Date.now();si({til:t,R});R=[]}}}
    const k=await slutt;if(k!==0||!nr&&!fra)throw Error('VIDEO '+(feil||'kode '+k));si({til:t,R,ferdig:true})}
  // Et prøvebilde er det øverste av et bilde, og svaret er kjent. h er høyden på hele spillbildet.
  const prov=async({ff,fil,spill,felt,h})=>{const[w,H]=await maal(ff,fil),d=await new Promise((r,j)=>{const D=[],c=spawn(ff,['-v','error','-i',fil,'-frames:v','1','-f','rawvideo','-pix_fmt','bgra','-'],{windowsHide:true,stdio:['ignore','pipe','ignore']});c.stdout.on('data',b=>D.push(b));c.on('error',j);c.on('close',()=>r(Buffer.concat(D)))});si({svar:await lesFelt(O.finnSpill(spill).les.find(o=>o.felt===felt),{w,h:H,d},h||H)})};
  return{opptak,prov,lesFelt,O,slutt:T.slutt};
};
