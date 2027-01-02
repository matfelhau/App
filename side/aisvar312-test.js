// Forsinkede svar fra MAYA. Ekte dialog, oppdiktet samtale og ingen kontakt med en AI-tjeneste.
const a=require('node:assert/strict'),{chromium}=require(process.env.PLAYWRIGHT||'playwright');
(async()=>{
  const b=await chromium.launch(),feil=[];let ant=0;
  async function prøve(n,f){
    const p=await b.newPage();p.on('pageerror',e=>{console.error('FAIL siden lastes ikke: '+e.message);process.exit(1)});
    try{
      await p.setContent('<dialog id="dlg"></dialog><textarea id="acf"></textarea>');
      await p.evaluate(()=>{
        const tom=()=>{};
        Object.defineProperty(window,'localStorage',{value:{setItem:tom}});
        Object.assign(window,{own:true,demo:false,page:'ai',aiFane:'ainaa',playing:()=>false,roNaar:tom,roBorte:()=>false,roSkjult:()=>false,esc:String,
          $:id=>document.getElementById(id),desk:{fs:{}},soft:tom,draw:tom,say:tom,sfLukk:tom,utkSend:tom,
          nyW:new Map,nwtEtter:tom,avtTa:tom,ovsTa:tom,AVT:[],OVS:[],cblIds:()=>[],cblTatt:tom,cblTegn:tom,cblTilbake:tom,cblVent:()=>false,sblEtter:tom,sblHtml:()=>'',aiW2:tom,aspMerk:tom,aspKlar:()=>true,beT:()=>0,beTa:tom,beP:[],beTegn:tom,nyLukk:tom,npLukk:tom,skLukkAlt:tom,rsSender:'',svdMed:(i,t)=>t,svdUt:(i,t)=>t,svdTegn:tom,acSit:new Map,rsBesvart:tom,ayPanel:false,LT:{lukk:tom},pjsI:tom,AINAA:null,
          setInterval:tom,setTimeout:tom,vent:()=>new Promise(r=>window.slipp=r)});
      });
      await p.evaluate(()=>{window.acFunn=null;window.kryss='';window.plEl=id=>document.getElementById(id);window.plApent=s=>document.querySelector(s);window.sipX=()=>0;window.ayzGli=f=>f();window.has=(o,k)=>Object.hasOwn(o,k);window.aiW2r=()=>''});await p.addScriptTag({path:__dirname+'/aichat.js'});await p.addScriptTag({path:__dirname+'/nychat.js'});
      await p.evaluate(()=>{
        acTegn=window.sfHoyde=()=>{};acFot=()=>({kopi:window.kopi});
        acId='x000000000001';acD={kan:'skriv',S:[]};acHook='av';
      });
      await f(p);console.log('ok',n);ant++
    }catch(e){feil.push(n);console.error('FAIL',n,e.message)}finally{await p.close()}
  }
  try{
    for(const skift of ['side','økt','dialog','ingen'])await prøve('#312 lesing, '+skift,async p=>{
      const v=await p.evaluate(async skift=>{
        desk.fs.readFile=vent;const svar=acHookVindu();
        if(skift==='side')page='spill';
        if(skift==='økt')acId='x000000000002';
        if(skift==='dialog'){$('dlg').innerHTML='Utkast';$('dlg').showModal()}
        slipp(JSON.stringify({st:'av',tekst:'demo'}));await svar;
        return [$('dlg').open,$('dlg').textContent.startsWith('Answer Claude Code'),$('dlg').textContent==='Utkast']
      },skift);
      a.deepEqual(v,[skift==='dialog'||skift==='ingen',skift==='ingen',skift==='dialog'])
    });
    for(const [ny,s] of [[true,'ok'],[true,'feil'],[false,'ok'],[false,'feil']])await prøve('#312 skriving, '+(ny?'ny':'samme')+' dialog '+s,async p=>{
      const v=await p.evaluate(async([ny,s])=>{
        desk.fs.readFile=async()=>JSON.stringify({st:'av',tekst:'demo'});await acHookVindu();
        desk.fs.writeFile=vent;const svar=acHookSett('1');
        if(ny){$('dlg').close();await acHookVindu()}
        slipp(s);await svar;return [$('dlg').open,!!$('ache').textContent]
      },[ny,s]);a.deepEqual(v,[ny||s==='feil',!ny&&s==='feil'])
    });
    for(const s of ['sender','koe','kopi:x000000000002','feil'])await prøve('#313 '+s,async p=>{
      const v=await p.evaluate(async s=>{
        const id=acId,fersk={kan:'sender',S:[['m','Ny']],send:{st:'jobber'},koe:[]};let gammel=true;
        window.kopi=s.startsWith('kopi:');acUtk.set(id,'Ny');desk.fs.writeFile=async()=>s;
        desk.fs.readFile=async k=>{
          if(k==='aispor:')return '{}';
          if(gammel){gammel=false;return vent()}
          return JSON.stringify(fersk)
        };
        const hent=acHent();while(gammel)await Promise.resolve();
        await acSendt();slipp(JSON.stringify({kan:'skriv',S:[['m','Gammel']],koe:[],send:null}));await hent;
        const ut=[acId,acUtk.get(id)||'',acD?.koe?.length||0,acHusk.get(id)?.[0]?.[1]||'',!!acFeil];
        await acHent();return [ut,acD?.S?.[0]?.[1]]
      },s);
      a.deepEqual(v,[[s.startsWith('kopi:')?s.slice(5):'x000000000001',s==='feil'?'Ny':'',s==='koe'?1:0,s==='feil'?'Gammel':'',s==='feil'],'Ny'])
    })
  }finally{await b.close()}
  console.log(ant,'ok',feil.length,'feil');if(feil.length)process.exitCode=1
})().catch(e=>{console.error(e);process.exitCode=1});
