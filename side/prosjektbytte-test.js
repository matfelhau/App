// #285. La antall ideer fra A vente mens prosjekt B åpnes.
const a=require('node:assert/strict'),s=require('node:fs').readFileSync(__dirname+'/prosjektside.js','utf8');
const lag=new Function('desk',`
  const APRMAYA="*maya",page='ai',aiFane='aipro',own=true,demo=false,document={},playing=()=>false,roBorte=()=>false,roNaar=()=>{},aiHer=()=>'',beT=()=>0,
    aiAlleOkter=()=>['A','B'].map(w=>({w,id:w,e:1})),aiEgne=L=>L,aprAlle=()=>['A','B'].map(w=>({w,O:[{id:w}]})),aiProOkt=p=>p.w,IDEANT=new Map,IDX=new Map,FRJA=new Map,frJa=()=>null,sistGjem=()=>{};
  let aiValgt='A';const tegnet=[],soft=()=>tegnet.push(aiValgt);
  ${s.slice(s.indexOf('let pjsFane='),s.indexOf('setInterval(pjsHent'))}
  return {velg:w=>{aiValgt=w;return pjsHent()},tegnet,PJSE,IDEANT};
`);
(async()=>{
  let slipp;const vent=new Promise(r=>slipp=r),lest=[];
  const x=lag({fs:{readFile:async k=>{
    lest.push(k);const [type,w]=k.split(':');
    if(type==='ideeantall'&&w==='A')await vent;
    return JSON.stringify(type==='ideeantall'?{[w]:w==='A'?1:2}:{st:'ok',L:[[1,1,w]]});
  }}});
  const gammel=x.velg('A');await new Promise(r=>setImmediate(r));
  await x.velg('B');
  a.ok(lest.includes('aiendringer:B'),'B skal starte før antallet fra A er klart');
  a.equal(x.PJSE.get('B').L[0][2],'B');a.equal(x.IDEANT.get('B'),2);
  a.equal(x.tegnet[0],'A','Endringene for A skal vises uten å vente på antall ideer');
  const før=x.tegnet.length;slipp();await gammel;
  a.equal(x.tegnet.length,før);a.equal(x.IDEANT.get('A'),1);a.equal(x.IDEANT.get('B'),2);
  a.equal(lest.length,4);console.log('OK: prosjektbytte uten venting eller ny tegning ved sent svar');
})().catch(e=>{console.error(e);process.exitCode=1});
