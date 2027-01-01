// #386. Fire timer med falsk klokke. Kun prøvefiler og lokale svar. --alle viser hvert kall.
const a=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const les=n=>fs.readFileSync(path.join(__dirname,'src',n+'.js'),'utf8');
async function maal(skyPaa,kall){
  const DIR=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'maya-stille-')),fil=(...n)=>path.join(DIR,...n);
  const start=Date.UTC(2027,0,5,11),tidtakere=new Map,logg=[],andre=[];
  let tid=start,spill=false,låst=0,bytt='',fase='oppstart';
  const sett=fast=>(fn,ms,...args)=>{const id={unref(){return this}};tidtakere.set(id,{fast,fn,ms,args,neste:tid+ms});return id};
  const av=id=>tidtakere.delete(id);
  async function vent(ms){
    const slutt=tid+ms;
    for(;;){
      let id,v;
      for(const [i,x] of tidtakere)if(x.neste<=slutt&&(!v||x.neste<v.neste)){id=i;v=x}
      if(!v)break;
      tid=v.neste;if(v.fast)v.neste+=v.ms;else av(id);
      await v.fn(...v.args)
    }
    tid=slutt
  }
  class Klokke extends Date{constructor(...a){super(...(a.length?a:[tid]))}static now(){return tid}}
  function noter(k,f=''){
    logg.push([fase,tid-start,spill,k,f]);
    if(bytt===k){bytt='';spill=true}
  }
  const startProgram=(n,args)=>{noter('start',[path.basename(n),...args].join(' '));throw Error('prøven starter ingen programmer')};
  const nett=async u=>{noter('nett',new URL(u).hostname);return {ok:true,status:200,json:async()=>({response:{store_items:[{appid:1,name:'Test'}]}})}};
  function kort(f){
    if(typeof f==='number')return 'åpen fil';
    const n=path.relative(DIR,f);
    if(n.startsWith('..')||path.isAbsolute(n))throw Error('utenfor prøvemappen');
    return n.replaceAll('\\','/')
  }
  const lesing=h=>{const read=h.read.bind(h);h.read=async(...args)=>{noter('read','test.jsonl');return read(...args)};return h};
  const spor=o=>new Proxy(o,{get(o,k){
    if(k==='promises')return spor(o.promises);
    if(typeof o[k]!=='function')return o[k];
    return (f,...args)=>{
      const n=kort(f);
      noter(k,n+(/^(rename|copyFile)/.test(k)?' '+kort(args[0]):''));
      if(k==='readFileSync'&&n.endsWith('/prove.json')&&låst>0){låst--;throw Object.assign(Error('låst'),{code:'EBUSY'})}
      const r=o[k](f,...args);return k==='open'?r.then(lesing):r
    }
  }});
  const disk=spor(fs),atom={wait(...x){noter('Atomics.wait',x[3]);return Atomics.wait(...x)}};
  function lag(n,d={}){
    const m={exports:{}},hent=k=>k==='fs'?disk:k==='child_process'?{spawn:startProgram,execFileSync:startProgram}:require(k);
    new Function('module','require','Date','setTimeout','setInterval','clearTimeout','clearInterval','Atomics','fetch','process',les(n))(
      m,hent,Klokke,sett(false),sett(true),av,av,atom,nett,{env:{},platform:"win32"});
    return m.exports({DIR,HOME:DIR,ARTDIR:DIR,fs:disk,path,crypto:require('node:crypto'),spiller:()=>spill,opptatt:()=>false,
      videoer:()=>DIR,fetch:nett,spawn:startProgram,execFileSync:startProgram,si(){},...d})
  }
  function vis(){
    const L=logg.filter(x=>x[0]===fase),tall={};
    for(const [, ,s,k,n] of L){const navn=[s?'under':'uten',k,n].join(' ');tall[navn]=(tall[navn]||0)+1}
    console.log(fase,tall);
    if(process.argv.includes('--alle'))console.log(JSON.stringify(L));
    return L
  }
  try{
    if(kall){
      // Spill av sidens faktiske forespørsler gjennom de samme modulene som core.js velger.
      // Tomme plassholdere. Stopp hvert forsøk ved spawn slik at ingenting kan startes.
      for(const n of ['claude.exe','codex.exe'])fs.writeFileSync(fil(n),'');
      const prosjekt=lag('prosjekt',{win32:true,finnProgram:()=>DIR}),tale=lag('tale');
      spill=true;fase='Fra innstillinger';
      for(const [t,metode,n] of kall){
        if(metode!=='readFile'||!['tale:','regler:','aistatus:'].includes(n))continue;
        tid=start+t;await (n==='tale:'?tale:prosjekt).LES[n]()
      }
      return vis().length
    }
    fs.mkdirSync(fil('opptak','prove'),{recursive:true});
    fs.writeFileSync(fil('opptak','prove','prove.json'),'{"b":[]}');
    fs.writeFileSync(fil('opptak','jobber.json'),'{"spill":["valheim"]}');
    if(skyPaa)fs.writeFileSync(fil('sky.bin'),'test');
    const x={id:'abc123',n:'Test',s:1,l:10,b:1,type:'klipp',f:fil('test.mp4')};
    fs.writeFileSync(x.f,'t');fs.writeFileSync(fil('opptak','liste.json'),JSON.stringify([x]));
    const opptak=lag('opptak'),kø=lag('jobber',{opptatt:()=>opptak.opptatt()}),sky=lag('sky',{opptak,laas:{les:async f=>{await disk.promises.readFile(f);return '[]'}}});
    const leser=lag('leseopptak',{opptak,oppskrifter:{VERSJON:1,finnSpill:()=>null}});
    leser.jobber.forEach(kø.type);kø.type(sky.jobb);
    const f=fil('test.jsonl'),aktiv=()=>({f,hale:'0123456789ab',t:tid});
    const chat=lag('aichat',{erMappe:()=>true,finnProgram:()=>false,logg:async()=>aktiv()});
    const søk=lag('aisok',{filer:async k=>k==='c'?[aktiv()]:[],linje:chat._.linje,lesbar:chat._.lesbar});
    // Tidsuret for nye utgaver og kontrollen før første nettkall.
    const vakt=les('core').split('\n').find(l=>l.includes('let svikt=')&&l.includes('sjekk='));
    a.ok(vakt);
    const kontroller=new Function('Date','erSpill','check','const MIN=60000,state={spurt:0},asked=1;return ()=>{const spiller=erSpill(),spillApent=spiller;'+vakt+';sjekk()}')(Klokke,()=>spill,()=>noter('sjekk utgave'));
    const timer=sett(true)(kontroller,300000);
    await kø.runde();
    a.equal(opptak.liste().length,1);
    fase=skyPaa?'4 t med sky':'4 t uten sky';spill=true;kø.spill();
    await vent(4*3600e3);
    const under=vis();if(under.length)andre.push(fase);
    av(timer);
    if(!skyPaa){
      fase='låst fil';låst=3;
      const t=performance.now();await vent(6e4);console.log('Ventet i ms',Math.round(performance.now()-t));vis()
    }
    spill=false;fase='lukket, første sekund';kø.spill();await vent(1000);vis();kø.slutt();
    if(skyPaa)return andre;
    fs.writeFileSync(f,Buffer.alloc(12*1024*1024,10));
    for(const [navn,lesLogg] of [
      ['søk',()=>søk.LES['aisok:']('{"q":"test"}')],
      ['samtale',()=>chat.LES['aichat:']('c0123456789ab')]
    ]){
      fase=navn;bytt='read';spill=false;
      await lesLogg();a.ok(spill);
      if(vis().some(x=>x[2]&&x[3]==='read'))andre.push(fase);
      fase=navn+' etterpå';spill=false;await lesLogg();vis()
    }
    // Bruk nettvakten i hovedprogrammet, med et lokalt svar i stedet for Electron.
    const kilde=les('core').split('\n').filter(l=>/let wikiNeste=|const nettJson=|const steamvarer=/.test(l)).join('\n');
    const api=new Function('net','spillForan','const dev=false,bundle={v:"1"},tak=x=>x;'+kilde+'\nreturn {steamvarer,tekst}')({fetch:nett},()=>spill);
    for(const [navn,k,antall] of [['to spørringer','nett',51],['ett svar','nett',1],['lagring','writeFile',1]]){
      const mappe=fil(navn),om=lag('omspill',{...api,mappe});
      fase=navn;bytt=k;spill=false;
      await om.lik(Array.from({length:antall},(_,i)=>i+1).join(','));a.ok(spill);
      if(vis().some(x=>x[2]&&x[3]!=='rename'))andre.push(fase);
      if(k==='writeFile')a.ok(JSON.parse(fs.readFileSync(path.join(mappe,'typer.json'),'utf8'))['1'])
    }
    return andre
  }finally{fs.rmSync(DIR,{recursive:true,force:true})}
}
module.exports=kall=>maal(false,kall);
if(require.main===module)(async()=>a.deepEqual([...await maal(false),...await maal(true)],[]))().catch(e=>{console.error(e);process.exitCode=1});
