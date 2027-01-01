// Prøver jobben som velger bildet på en økt, og klokka i et opptak når den på PC-en stilles tilbake. Videoene lages her, med FFmpeg.
// Bruk: node bildejobb-test.js
const fs=require('fs'),os=require('os'),path=require('path'),crypto=require('crypto'),{spawn,execFileSync}=require('child_process');let feil=0;
const ok=(n,b,x='')=>{if(!b)feil++;console.log((b?'ok   ':'FEIL ')+n,b?'':JSON.stringify(x))};
const H=fs.mkdtempSync(path.join(os.tmpdir(),'bildejobb-')),DIR=path.join(H,'A'),V=path.join(H,'V'),B=path.join(DIR,'opptak/bilder'),LISTE=path.join(DIR,'opptak/liste.json');fs.mkdirSync(V+'/Spill',{recursive:true});fs.mkdirSync(DIR+'/opptak',{recursive:true});
// En video av deler: [kilde, sekunder].
const video=(n,D)=>{const f=path.join(V,'Spill',n+'.mp4');execFileSync('ffmpeg',['-y','-v','error',...D.flatMap(([k,s])=>['-f','lavfi','-t',String(s),'-i',k]),'-filter_complex',D.map((_,i)=>`[${i}:v]`).join('')+`concat=n=${D.length}`,'-g','10','-pix_fmt','yuv420p',f]);return f};
const svart='color=black:s=320x180:r=10',hvit='color=white:s=320x180:r=10',spill='testsrc2=s=320x180:r=10',farge=f=>{const d=execFileSync('ffmpeg',['-v','error','-i',f,'-vf','scale=160:90','-f','rawvideo','-pix_fmt','rgb24','-'],{maxBuffer:1e7});return d};
const rad=(id,f,x={})=>({id,type:'okt',n:'Spill',s:1e12,l:20,b:1e6,f,spor:[],m:[],...x});
const lag=(L,l={})=>{fs.writeFileSync(LISTE,JSON.stringify(L));fs.rmSync(LISTE+'.kopi',{force:true});const o=require('./src/opptak.js')({fs,path,spawn,crypto,DIR,HOME:H,win32:false,fetch:()=>{throw 0},kode:'',videoer:()=>V,nedlastinger:()=>H,bilder:()=>H,ffmpeg:'ffmpeg',kodere:['libx264'],hjelper:()=>null,papirkurv(){},vis(){},apne(){},pip(){},si(){},taster(){}});o.kobl({funn:()=>[],...l});return o};
const les=()=>JSON.parse(fs.readFileSync(LISTE,'utf8')),kjor=(o,id,stopp=new AbortController().signal)=>o.bildejobb.kjor({for:id},{stopp,pst(){}});
(async()=>{
  // Midten er svart, og det er bare bilde fra spillet et lite stykke ut i økten.
  const a=video('a',[[svart,3],[spill,4],[hvit,3],[svart,10]]);let o=lag([rad('aaaaaa',a),rad('bbbbbb',a,{type:'klipp'}),rad('cccccc',a,{bv:1}),rad('dddddd',path.join(V,'borte.mp4'))]);
  ok('bare økter uten valgt bilde, der filen finnes',o.bildejobb.finn().map(j=>j.for).join()==='aaaaaa',o.bildejobb.finn());
  await o.LES['opptakbilde:']('aaaaaa');const før=o._.bildepoeng(farge(B+'/aaaaaa.jpg'));await kjor(o,'aaaaaa');const f=farge(B+'/aaaaaa.jpg'),etter=o._.bildepoeng(f);
  ok('midten var svart, og det nye bildet er fra spillet',før<0&&etter>.8,[før,etter]);ok('økten får merket, og tas ikke igjen',les()[0].bv===1&&!o.bildejobb.finn().length,les()[0]);ok('listen har fortsatt alle fire',les().length===4);ok('ingenting ligger igjen',fs.readdirSync(B).join()==='aaaaaa.jpg',fs.readdirSync(B));
  // En kamp som er lest, går foran et like godt bilde.
  const b=video('b',[[spill,9],['testsrc2=s=320x180:r=10,hue=h=180',2],[spill,9]]);o=lag([rad('eeeeee',b)],{kamptider:id=>id==='eeeeee'?[10,99,-4]:[]});await kjor(o,'eeeeee');const e1=farge(B+'/eeeeee.jpg'),fasit=t=>execFileSync('ffmpeg',['-v','error','-ss',String(t),'-i',b,'-frames:v','1','-vf','scale=160:90','-f','rawvideo','-pix_fmt','rgb24','-'],{maxBuffer:1e7}),ulik=(x,y)=>x.reduce((s,v,i)=>s+Math.abs(v-y[i]),0)/x.length;
  ok('bildet er fra kampen',ulik(e1,fasit(10))<12&&ulik(e1,fasit(3))>25,[ulik(e1,fasit(10)),ulik(e1,fasit(3))]);
  // Stoppes den midt i, blir det gamle bildet stående, og den tas igjen.
  o=lag([rad('ffffff',a)]);await o.LES['opptakbilde:']('ffffff');const gml=fs.readFileSync(B+'/ffffff.jpg'),st=new AbortController,p=kjor(o,'ffffff',st.signal).then(()=>0,()=>1);setTimeout(()=>st.abort(),60);ok('stopper når et spill starter',await p===1);ok('det gamle bildet står, og økten tas igjen',gml.equals(fs.readFileSync(B+'/ffffff.jpg'))&&o.bildejobb.finn().length===1);ok('og ingen halve filer',!fs.readdirSync(B).some(n=>/rgb|ny/.test(n)),fs.readdirSync(B));
  // En fil som ikke kan leses, gir feil og rører ikke noe.
  const r=path.join(V,'Spill','r.mp4');fs.writeFileSync(r,'ikke en video');o=lag([rad('gggggg',r)]);ok('en ødelagt fil sier fra',await kjor(o,'gggggg').then(()=>0,()=>1)===1&&!les()[0].bv);
  // Klokka
  const N=Date.now;let t=1e12;Date.now=()=>t;const s={};const K=()=>o._.klokka(s);K();t+=3e4;const k1=K();t-=36e5;const k2=K();t+=1e4;const k3=K();Date.now=N;ok('stilles klokka en time tilbake, går tiden i opptaket videre',k2===k1&&k3===k1+1e4,[k1,k2,k3]);
  // Siden ser ikke bildejobben i køen.
  {fs.rmSync(path.join(DIR,'opptak/jobber.json'),{force:true});let sagt=[];const J=require('./src/jobber.js')({fs,path,DIR,spawn,win32:false,spiller:()=>false,opptatt:()=>false,apent:async()=>false,venter:{tikk:1e9,start:0,feil:[1e9]},si:t=>sagt.push(JSON.parse(t))});let N=1,M=1;J.type({navn:'bilde',stille:true,finn:()=>N?[{for:'x',v:1,omigjen:2,vis:{n:'Spill',s:1}}]:[],kjor:async()=>{rekke.push('bilde');N=0}});const rekke=[];J.type({navn:'les',finn:()=>M?[{for:'y',v:1,vis:{n:'Spill',s:1}}]:[],kjor:async()=>{rekke.push('les');M=0}});await J.runde();ok('lesing går først, så bildet',rekke.join()==='les,bilde',rekke);ok('siden viser bare lesingen',sagt.every(x=>x.venter<=1&&(!x.na||x.na.type==='les')),sagt);J.slutt()}
  fs.rmSync(H,{recursive:true,force:true});console.log(feil+' feil');process.exit(feil?1:0);
})().catch(e=>{console.log('FEIL',e);process.exit(1)});
