// En hel kveld med oppgaver fra Claude i skyen: ti om gangen kommer inn, høyst tre jobber, spill åpnes og lukkes, nettet er borte en stund, og MAYA startes på nytt midt i. Mot ekte git og liksom-chatter. Alt er oppdiktet.
// Hver oppgave skal gis én gang, aldri mens et spill er foran, og hver av dem skal få ett svar med sine egne endringer og ingen andres. Kjør: node program/skykveld-test.js [runder] [frø]
const S=require('fs').readFileSync(__dirname+'/skysjef-test.js','utf8').replace(/\r\n/g,'\n'),kutt=(a,b)=>{const i=S.indexOf(a),j=S.indexOf(b,i);if(i<0||j<0)throw Error('skysjef-test.js er endret: '+a);return S.slice(i,j)},bytt=(s,a,b)=>{if(!s.includes(a))throw Error('skysjef-test.js er endret: '+a);return s.replace(a,()=>b)};
let K=kutt("const fs=require('fs')",'const mens=');K=bytt(K,'spiller:()=>st.spill,','spiller:()=>st.spill||!!o.dod?.(),');
K=bytt(K,"const kjor=(id,m)=>{","const kjor=(id,m)=>o.kjor?o.kjor(A,id,m,L.at(-1)[2]):(()=>{")+'';K=bytt(K,"A.krok.ferdig(id,'ferdig',false)},30)};","A.krok.ferdig(id,'ferdig',false)},30)})();");
// MAYA og skyen skriver i den samme listen. Kom MAYA først, henter skyen og prøver igjen.
K=bytt(K,"g(S,'commit','-qm','o');g(S,'push','-q','origin','main')","g(S,'commit','-qm','o');for(let n=0;;n++)try{g(S,'push','-q','origin','main');break}catch(e){if(n>8)throw e;g(S,'pull','-q','--no-rebase','origin','main')}");
// En MAYA som er lukket, gjør ingenting mer: filene og programmene svarer den aldri igjen.
K=bytt(K,'felles={fs,path,crypto,spawn,','felles={fs:o.dod?frys(o.dod):fs,path,crypto,spawn:(...a)=>{if(o.dod?.())throw Error("lukket");return spawn(...a)},');
K="const aldri=()=>new Promise(()=>{}),frys=dod=>new Proxy(require('fs'),{get:(f,k)=>k==='promises'?new Proxy(f.promises,{get:(P,n)=>typeof P[n]!=='function'?P[n]:async(...a)=>{if(dod())return aldri();let r,e;try{r=await P[n](...a)}catch(x){e=x}if(dod())return aldri();if(e)throw e;return r}}):typeof f[k]==='function'&&/Sync$/.test(k)?(...a)=>{if(dod())throw Error('lukket');return f[k](...a)}:f[k]});\n"+K;
K=bytt(K,'.slice(0,1200)','.slice(0,+process.env.VIS||1200)');
K+=`
// Git er tregere på Windows, så der varer oppgavene lengre, ellers går de aldri samtidig.
const TREG=process.platform==='win32'?8:1;
const RUNDER=+process.argv[2]||3,FRO=+process.argv[3]||7;
(async()=>{for(let runde=+process.argv[4]||0;runde<RUNDER;runde++){let fro=FRO*1000+runde;const r=()=>(fro=(fro*48271+11)%2147483647)/2147483647,hel=(a,b)=>a+Math.floor(r()*(b-a+1)),v=verden(),gaar=new Map,gitt=new Map,N=10,brutt=new Set;let liv=0,maks=0,iSpill=0,omstart=0,X=null;
  // Chattene: hver skriver sin egen fil, og bruker litt tid. En omstart kutter dem. Da tas de fleste opp igjen etterpå, og noen blir aldri det.
  const ferdig=(A,mitt,id)=>{const g=gaar.get(id);if(!g||mitt!==liv)return;W(g.m,g.navn+'.txt','fra '+g.navn+'\\n');gaar.delete(id);v.st.travel.delete(id);A.krok.ferdig(id,'ferdig',false)};
  const lagKjor=mitt=>(A,id,m,t)=>{if(v.st.spill||mitt!==liv)iSpill++;const navn=/Lag (n-\\d+)\\.txt/.exec(t)?.[1];gitt.set(navn,(gitt.get(navn)||0)+1);gaar.set(id,{m,navn});v.st.travel.add(id);maks=Math.max(maks,gaar.size);setTimeout(()=>ferdig(A,mitt,id),hel(150,900)*TREG)};
  const start=async()=>{const mitt=++liv;v.st.travel.clear();const x=v.start({etter:0,dod:()=>mitt!==liv,kjor:lagKjor(mitt)}),vent2=new Set(gaar.keys());x.A.avbrutt=id=>vent2.has(id)?'vent':brutt.has(id)?'brutt':'';
    setTimeout(()=>{if(mitt!==liv)return;for(const id of vent2){if(omstart&&r()<.25){brutt.add(id);gaar.delete(id);continue}v.st.travel.add(id);setTimeout(()=>ferdig(x.A,mitt,id),hel(150,700)*TREG)}vent2.clear()},400);return x};
  X=await start();await X.mi.SKRIV['minkoble:']('https://github.com/ola/lista');X.X.SKRIV['sjefbruk:'](J({k:'x',h:20,d:50}));ok('sjefen velges',await X.sett({gjor:'velg',k:'s',fra:F})==='ok');
  const id=i=>'n-'+i,alle=Array.from({length:N},(_,i)=>id(i)),hist=[];let inne=0;const nyOpp=()=>{const navn=id(inne);v.opp(navn,{task:'Lag '+navn+'.txt'});inne++};
  for(let i=0;i<4;i++)nyOpp();
  for(const t=Date.now();Date.now()-t<6e4*(TREG>1?3:1);){await vent(hel(120,500));if(inne<N&&r()<.6){nyOpp();continue}
    const h=r();if(h<.15){v.st.spill=true;hist.push('spill');await vent(hel(200,900));v.st.spill=false}else if(h<.38&&omstart<3){omstart++;hist.push('omstart');X=await start()}else if(h<.5&&fs.existsSync(v.K)){hist.push('uten nett');fs.renameSync(v.K,v.K+'x');await vent(hel(200,700));fs.renameSync(v.K+'x',v.K)}
    if(inne===N&&alle.every(n=>['done','failed'].includes(v.svar(n)?.st)))break}
  const s=Object.fromEntries(alle.map(n=>[n,v.svar(n)])),n=' (runde '+(runde+1)+': '+hist.join(', ')+')';
  ok('alle oppgavene har fått et svar'+n,alle.every(a=>['done','failed'].includes(s[a]?.st)),Object.entries(s).map(([a,x])=>[a,x?.st,x?.why]));ok('hver oppgave ble gitt én gang',alle.every(a=>gitt.get(a)===1),[...gitt]);ok('aldri flere enn tre om gangen',maks<=3&&maks>1,maks);ok('ingenting gitt mens et spill var foran, eller av en MAYA som er lukket',iSpill===0,iSpill);
  ok('bare de som ble kuttet for godt, mangler svar',alle.every(a=>s[a]?.st==='done'||s[a]?.why==='restart')&&alle.filter(a=>s[a]?.why==='restart').length===brutt.size,[process.env.VIS?[fs.readFileSync(path.join(v.DIR,'skysjef/oppgaver.json'),'utf8'),X.vis(),[...brutt],[...gaar],[...v.st.travel]]:'',Object.entries(s).map(([a,x])=>[a,x?.st,x?.why]),brutt.size]);
  const feilP=alle.filter(a=>{if(s[a]?.st!=='done')return false;let p='';try{p=fs.readFileSync(path.join(v.S,'replies',a+'.patch'),'utf8')}catch{}return!p.includes('b/'+a+'.txt')||alle.some(b=>b!==a&&p.includes('b/'+b+'.txt'))});ok('hver patch har sine egne endringer, og ingen andres',!feilP.length,feilP.map(a=>{let p='mangler';try{p=fs.readFileSync(path.join(v.S,'replies',a+'.patch'),'utf8').slice(0,300)}catch{}return[a,s[a],p]}));
  ok('mappen din er urørt',fs.readFileSync(path.join(v.PRO,'fil.txt'),'utf8')==='en\\n'&&g(v.PRO,'status','--porcelain')==='?? mitt.txt');await vent(400);ok('ingenting ligger igjen på vei ut',!fs.existsSync(path.join(v.DIR,'skysjef/ut'))||!fs.readdirSync(path.join(v.DIR,'skysjef/ut')).length);liv=-1}
 fs.rmSync(rot,{recursive:true,force:true,maxRetries:9});console.log((n-feil)+' ok '+feil+' feil');process.exit(feil?1:0)})().catch(e=>{console.error('FEIL',e);process.exit(1)});`;
new Function('require','__dirname','process','console',K)(require,__dirname,process,console);
