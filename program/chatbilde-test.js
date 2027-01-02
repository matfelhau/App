/* Bilder i en melding til Claude Code og Codex. Liksom-bilder og liksom-programmer. Kjør: node program/chatbilde-test.js */
const fs=require('fs'),path=require('path'),os=require('os'),crypto=require('crypto');let ok=0,feil=0;const t=(n,x,m='')=>{x?ok++:feil++;console.log((x?'ok   ':'FAIL ')+n+(x?'':' '+JSON.stringify(m)))};
(async()=>{
  const DIR=fs.mkdtempSync(path.join(os.tmpdir(),'bilde æ-')),B=new Set;let nå=Date.now();
  // Liksom nativeImage: «w,h,bytes» i stedet for et ekte bilde. JPEG er en tidel så stor.
  const nativeImage={createFromBuffer(b){const[w,h,n]=b.toString().split(',').map(Number),lag=(w,h,n)=>({isEmpty:()=>!(w>0),getSize:()=>({width:w,height:h}),resize:o=>{const f=o.width?o.width/w:o.height/h;return lag(Math.round(w*f),Math.round(h*f),Math.round(n*f*f))},toPNG:()=>Buffer.alloc(n,`${w}x${h};`),toJPEG:()=>Buffer.alloc(Math.round(n/10),`j${w}x${h};`)});return lag(w,h,n)}};
  const m=require('./src/chatbilde.js')({fs,path,DIR,crypto,nativeImage,brukt:()=>B,nå:()=>nå}),url=s=>'data:image/png;base64,'+Buffer.from(s).toString('base64'),L=s=>m.SKRIV['aibilde:'](s),fil=id=>fs.readdirSync(path.join(DIR,'ai-bilder')).find(f=>f.startsWith(id));
  const a=await L(url('800,600,5000'));t('lagres, og siden får bare id-en',/^[0-9a-f]{24}$/.test(a)&&fil(a)===a+'.png',a);const b=await L(url('6000,3000,1000000'));t('et stort bilde gjøres mindre',fs.readFileSync(path.join(DIR,'ai-bilder',fil(b)),'latin1').startsWith('2000x1000'));const c=await L(url('1900,1900,9000000'));t('et tungt bilde blir JPEG',fil(c)===c+'.jpg');
  t('noe som ikke er et bilde',await L(url('0,0,0'))==='');for(const s of['data:text/html;base64,AAAA','C:\\x.png','data:image/svg+xml;base64,AAAA',''])t('avviser '+(s||'tomt'),await L(s).then(()=>false,e=>/EINVAL/.test(e.message)));
  const I=await m.innhold([a,c]);t('til Claude Code: selve bildet',I.length===2&&I[0].type==='image'&&I[0].source.media_type==='image/png'&&I[1].source.media_type==='image/jpeg'&&Buffer.from(I[0].source.data,'base64').toString().startsWith('800x600'));t('til Codex: hvor filen ligger',(await m.filer([b]))[0]===path.join(DIR,'ai-bilder',b+'.png'));
  t('er bildet borte, sendes ingenting',await m.innhold(['f'.repeat(24)]).then(()=>false,()=>true));t('bare ekte id-er slipper gjennom',JSON.stringify(m.ren(['../../x',a,a,7,b]))===JSON.stringify([a,b])&&m.ren('x').length===0);
  B.add(a);await m.bort([a,b]);t('tas bort etterpå, men ikke når noe venter på det',!!fil(a)&&!fil(b));fs.writeFileSync(path.join(DIR,'ai-bilder','mitt.png'),'x');nå+=8*864e5;await m.rydd();t('ryddes etter en uke, og bare det MAYA har laget',!!fil(a)&&!fil(c)&&!!fil('mitt'));
  console.log(ok+' ok '+feil+' feil');process.exit(feil?1:0);
})();
