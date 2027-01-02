// #298 og #299. Ekte dialog, styrte svar uten konto eller nettverk.
const assert=require('node:assert/strict'),{chromium}=require(process.env.PLAYWRIGHT||'playwright');
(async()=>{
  const b=await chromium.launch(),feil=[];
  async function test(n,f){
    const p=await b.newPage();
    try{
      await p.setContent('<dialog id="dlg"></dialog>');
      await p.evaluate(()=>{
        const tom=()=>{};
        Object.assign(window,{$:id=>document.getElementById(id),store:{strom:{L:[['a','A']]}},demo:false,own:true,loaded:true,
          page:'spill',sideNavn:'',spillFane:()=>'ko',koVis:'live',playing:()=>false,venterPåFil:()=>false,
          soft:tom,save:tom,draw:tom,say:tom,varselBorte:tom,obj2:x=>x||{},kall:[],renskVarsler:tom,tegnVarsler:tom,alderNaa:(t,n=Date.now())=>t-n>6e4?Infinity:n-t,
          desk:{fs:{readFile:k=>k==='twitchhusket:'?Promise.resolve('{}'):new Promise((ok,nei)=>kall.push({k,ok,nei})),writeFile:async()=>{}}}});
        window.roNaar=f=>f;
        document.addEventListener('click',e=>{if(e.target.dataset.do==='close')$('dlg').close()});
      });
      await p.addScriptTag({path:__dirname+'/strom.js'});
      await p.evaluate(()=>{stInfo={paa:true}});
      await f(p);console.log('ok',n);
    }catch(e){feil.push(n);console.error('FAIL',n,e.message)}finally{await p.close()}
  }
  try{
    for(const s of ['avbrutt','avvist','lagt til'])await test(s,async p=>{
      await p.evaluate(()=>stNy());await p.fill('#stnn','eksempel');await p.click('#stnk');
      if(s!=='lagt til')await p.click('[data-do=close]');
      await p.evaluate(s=>s==='avvist'?kall[0].nei(Error('nett')):kall[0].ok('{"eksempel":{"n":"Eksempel"}}'),s);
      assert.deepEqual(await p.evaluate(()=>stL().map(x=>x[0])),s==='lagt til'?['a','eksempel']:['a']);
    });
    for(const folk of [false,true])await test(folk?'navn og plan':'direkte',async p=>{
      await p.evaluate(()=>{stNytt();store.strom.L=[['b','B']];stNytt()});
      await p.evaluate(()=>{const s=(n,l)=>kall.find(x=>x.k===n+':'+l);svar=s;s('twitchnaa','a').ok('{"t":1,"L":[]}');s('twitchfolk','a').nei(Error('nett'))});
      await p.evaluate(()=>{stTikk();stHentFolk()});
      assert.equal(await p.evaluate(k=>kall.filter(x=>x.k===k).length,folk?'twitchfolk:b':'twitchnaa:b'),1);
      await p.evaluate(()=>{svar('twitchnaa','b').ok('{"t":2,"L":[]}');svar('twitchfolk','b').ok('{"b":{"n":"B"}}')});
      assert.deepEqual(await p.evaluate(()=>[stLive.t,stFolk.b.n,stHenter,stHenterFolk]),[2,'B',false,false]);
    });
  }finally{await b.close()}
  assert.deepEqual(feil,[]);
})().catch(e=>{console.error(e);process.exitCode=1});
