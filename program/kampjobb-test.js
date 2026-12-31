// Prøver jobben som henter kampene: den fortsetter der den slapp, rydder etter seg, og sletting, angring og sikkerhetskopi tar med kampene. Alle tallene er funnet på.
const fs=require('fs'),os=require('os'),path=require('path'),KM=require('./src/kamper.js');let ok=0,feil=0;
const sjekk=(n,b,m='')=>{b?ok++:feil++;console.log(b?'ok  ':'FEIL',n,b?'':m)};
const SR='Honkai: Star Rail',ROT=fs.mkdtempSync(path.join(os.tmpdir(),'kampjobb-')),V=path.join(ROT,'v.mp4');fs.writeFileSync(V,'x');
const bilde=(t,v)=>({t,...(v?{tot:[String(v),.99]}:{})}),video=(t0,L)=>L.flatMap((v,i)=>Array.from({length:v?4:6},(_,j)=>[v,i,j])).map(([v],i)=>bilde(+(t0+i/5).toFixed(2),v));
const K=(t0,L)=>({...KM.pakk(video(t0,L).map((r,i)=>({...r,sp:[String(i%3+1),1]}))),lag:[]}),S=Date.UTC(2027,0,5,18);
let liste=[{id:'aaaaaa',n:SR,type:'okt',s:S,l:600,f:V},{id:'bbbbbb',n:'Genshin Impact',type:'okt',s:S,l:600,f:V}],paa=true,borte=new Set,kjor;
const les=f=>{try{return JSON.parse(fs.readFileSync(f,'utf8'))}catch{return null}},skriv=(f,o)=>{fs.mkdirSync(path.dirname(f),{recursive:true});fs.writeFileSync(f,JSON.stringify(o))};
const lag=x=>require('./src/kampjobb.js')({...x,fs,path,ROT,KM,opptak:{exe:'ff',klar:async()=>{},liste:()=>liste},klar:async()=>{},kjor:(...a)=>kjor(...a),les,skriv,iro:f=>f(),slettet:i=>borte.has(i),dekket:()=>false,paa:()=>paa,logg(){}});
const F=(id,d='')=>path.join(ROT,'kamper',id+d+'.json');
(async()=>{
  let J=lag();const finn=()=>J.jobb.finn().map(x=>x.for).join();
  sjekk('bare opptak av Star Rail leses',finn()==='aaaaaa',finn());paa=false;sjekk('er lesingen av, er det ingen jobber',finn()==='');paa=true;
  sjekk('jobben venter på den andre lesingen',J.jobb.etter.includes('les'));
  // Avbrytes etter den første kampen, og fortsetter med den neste.
  kjor=async(o,s,m)=>{m({V:[[10,20],[100,120]]});m({nr:0,K:K(10,[1000,0,2500])});throw Error('stopp')};
  await J.jobb.kjor({for:'aaaaaa'},{pst(){}}).catch(()=>{});sjekk('avbrutt: ingen ferdig fil, men det leste er tatt vare på',!fs.existsSync(F('aaaaaa'))&&les(F('aaaaaa','.del'))?.k.length===1);
  J=lag();let fra;kjor=async(o,s,m)=>{fra=o;m({nr:1,K:K(100,[4000])})};await J.jobb.kjor({for:'aaaaaa'},{pst(){}});
  sjekk('den fortsetter med kamp nummer to',fra.fra===1&&fra.V?.length===2,JSON.stringify(fra));sjekk('mellomfila er borte',!fs.existsSync(F('aaaaaa','.del')));
  const L=J.kamper();sjekk('to kamper med riktig skade',L.map(x=>x.skade).join()==='3500,4000',JSON.stringify(L.map(x=>x.skade)));sjekk('klokkeslettet er riktig',L[0].s===S+10e3,L[0].s-S);sjekk('ferdig leses ikke på nytt',finn()==='');
  J=lag();sjekk('kampene er der etter omstart',J.kamper().length===2);
  // Klippet av samme kamp telles ikke to ganger.
  liste.push({id:'cccccc',n:SR,type:'klipp',s:S+10e3,l:30,f:V});kjor=async(o,s,m)=>m({nr:0,K:K(0,[1000,0,2500])});await J.jobb.kjor({for:'cccccc'},{pst(){}});
  sjekk('samme kamp i økt og klipp telles én gang',J.kamper().length===2&&J.kamper().reduce((a,k)=>a+k.skade,0)===7500,J.kamper().length);
  // Et opptak som slettes, tar ikke tallene med seg.
  liste=liste.filter(x=>x.id!=='cccccc');J.glem('cccccc');sjekk('tallene blir når opptaket slettes',!!J.alt().cccccc);
  // Slettes opptaket mens det leses, blir ingenting liggende.
  liste.push({id:'dddddd',n:SR,type:'okt',s:S+9e6,l:60,f:V});kjor=async(o,s,m)=>{m({nr:0,K:K(0,[500])});liste=liste.filter(x=>x.id!=='dddddd')};await J.jobb.kjor({for:'dddddd'},{pst(){}});
  sjekk('slettet under lesing: ingenting igjen',!fs.existsSync(F('dddddd'))&&!fs.existsSync(F('dddddd','.del')));
  const kopi=JSON.parse(JSON.stringify(J.alt()));J.slett(x=>x.n==='Genshin Impact');sjekk('å slette et annet spill rører ikke kampene',J.kamper().length===2);
  skriv(F('eeeeee','.del'),{v:1,k:[]});J.slett(x=>x.n===SR);borte=new Set(['aaaaaa','cccccc']);sjekk('sletting tar alle filene',fs.readdirSync(path.join(ROT,'kamper')).length===0&&!J.kamper().length,fs.readdirSync(path.join(ROT,'kamper')).join());sjekk('det slettede leses ikke på nytt',finn()==='');
  J.hent(kopi);sjekk('angre gir de samme kampene',JSON.stringify(J.alt())===JSON.stringify(kopi));J=lag();sjekk('også etter omstart',J.kamper().length===2);
  // En kopi med rare verdier skal ikke kunne skrive utenfor mappen eller velte noe.
  const g=kopi.aaaaaa;J.hent({'../../x':g,ffffff:{...g,n:'Hades II'},gggggg:{...g,k:[{t0:0,fps:5,n:1e9,f:{}}]},hhhhhh:null,iiiiii:{...g,k:[{...g.k[0],f:{tot:[[-1,1,'5']]}}]}});sjekk('ugyldige kamper i en kopi hoppes over',Object.keys(J.alt()).sort().join()==='aaaaaa,cccccc'&&!fs.existsSync(path.join(ROT,'x.json')));
  fs.writeFileSync(F('aaaaaa'),'{"v":1,');J=lag();borte=new Set;sjekk('en skadet fil velter ikke resten, og opptaket leses på nytt',!!J.alt().cccccc&&!J.alt().aaaaaa&&finn()==='aaaaaa');
  // En skadet fil uten opptak går bare når alt slettes.
  liste=[];fs.writeFileSync(F('jjjjjj'),'{"v":1,');J=lag();J.slett(x=>x.n==='Genshin Impact');const enda=fs.existsSync(F('jjjjjj'));J.slett(()=>true,true);sjekk('en skadet fil går når alt slettes, men ikke når et annet spill slettes',enda&&!fs.existsSync(F('jjjjjj'))&&!fs.readdirSync(path.join(ROT,'kamper')).length);
  // Et skadet resultat tar ikke med seg kampen.
  J.hent({kkkkkk:{...g,k:[{...g.k[0],res:[{t:20,noder:123,poeng:123,runde:'Example'},{t:21,noder:[60,63],poeng:123,runde:'Example'}]}]}});{const k=J.alt().kkkkkk?.k[0];sjekk('en skadet nodeliste utelates, og resten av kampen står',k?.res.length===1&&k.res[0].noder.length===2&&J.kamper().length>0,JSON.stringify(k?.res))}
  // Laget fra siden før kampen gjelder bare når de som angriper, er med i det.
  {const SR={1:['Ada','','',5,{'Skill':['Paper Storm']}],2:['Bobby','','',5,{'Skill':['Glass Rain']}],3:['Catox','','',5,{'Skill':['Slow Clock']}]},J2=lag({SR}),R=video(10,[1000,0,2500]).map((r,i)=>({...r,sp:[String(i%3+1),1]}));R[0].navn=['Paper Storm',.95];const k=(side,lag=side.map(x=>x.n))=>({...KM.pakk(R),lag,side});
    const prov=L=>{J2.slett(()=>true);J2.hent({nnnnnn:{...g,s:g.s+864e5,k:[k(L.map(n=>({n,vei:'Hunt'})))]}});return J2.kamper().find(x=>x.id==='nnnnnn')?.lag.map(x=>x.id).join()};
    sjekk('laget fra siden før kampen vises',prov(['Ada','Bobby'])==='1,2',prov(['Ada','Bobby']));sjekk('angriper en annen, vises ikke laget',prov(['Bobby','Catox'])==='',prov(['Bobby','Catox']))}
  // Pakkingen skal gi de samme lesingene tilbake, uten de usikre.
  const R=[{t:3,tot:['100',.9],av:['80',.99]},{t:3.2,tot:['100',.9]},{t:3.4,tot:['1OO',.2]},{t:3.6},{t:3.8,tot:['100',.9],navn:['Move',.9]}],P=KM.pakk(R),U=KM.utvid(JSON.parse(JSON.stringify(P)));
  sjekk('pakk og utvid gir det samme',U.length===5&&U[1].tot?.[0]==='100'&&!U[2].tot&&!U[3].tot&&U[4].navn?.[0]==='Move'&&U[0].av?.[0]==='80'&&U[4].t===3.8,JSON.stringify(U));sjekk('det samme feltet lagres én gang',P.f.tot.length===2,JSON.stringify(P.f.tot));sjekk('tomt opptak',KM.utvid(KM.pakk([])).length===0);
  sjekk('uten: den lengste gjelder, naboen blir',KM.uten([{s:0,e:10,i:1},{s:2,e:30,i:2},{s:30,e:40,i:3}]).map(x=>x.i).join()==='2,3');
  fs.rmSync(ROT,{recursive:true,force:true});console.log(ok,'ok',feil,'feil');process.exit(feil?1:0)})();
