// node program/reddeopptak-test.js [ffmpeg]. To omstarter med ekte videobiter, ingen skjermfangst.
const fs=require('node:fs'),path=require('node:path'),a=require('node:assert/strict'),{spawn,execFileSync}=require('node:child_process');
const DIR=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'redde-')),rot=path.join(DIR,'MAYA Clips','Recording now'),ffmpeg=process.argv[2]||'ffmpeg';
const vent=ms=>new Promise(r=>setTimeout(r,ms));
async function start(){
  let st;
  const o=require('./src/opptak.js')({fs,path,DIR,HOME:DIR,win32:false,videoer:()=>DIR,spawn,ffmpeg,kodere:['libx264'],taster(){},si:t=>st=JSON.parse(t)});
  await o.SKRIV['opptakvalg:']('{"paa":false}');
  for(let i=0;i<400&&(!st?.rester?.n||st.lagrer||o.liste().length!==3);i++)await vent(50);
  await o._.ferdig();await o.slutt();return o.liste()
}
(async()=>{
  try{
    const t=Date.now()-6e5;
    fs.mkdirSync(rot,{recursive:true});
    const fil=path.join(DIR,'bit.mkv');
    execFileSync(ffmpeg,['-v','error','-f','lavfi','-i','color=s=160x90:r=10','-t','6','-c:v','libx264',fil]);
    for(const [i,n] of ['mangler','kortcsv','ulesbar','utenokt','avbrutt'].entries()){
      const m=path.join(rot,n),s=t+i*30000;fs.mkdirSync(m);
      fs.writeFileSync(path.join(m,'okt.json'),JSON.stringify({n,exe:n,deler:[{i:0,t0:s,p:'bilde'}],okt:i===3?0:s,lyd:{},vent:[]}));
      for(let j=0;j<2;j++)fs.copyFileSync(fil,path.join(m,'bilde0-0000'+j+'.mkv'));
      if(i===1)fs.writeFileSync(path.join(m,'bilde0.csv'),'bilde0-00000.mkv,0,6\n');
      // MAYA ble drept: to hele biter og en påbegynt. Økten lages av de hele.
      if(i===4)fs.writeFileSync(path.join(m,'bilde0-00002.mkv'),'uferdig');
      if(i===2)fs.writeFileSync(path.join(m,'bilde0-00001.mkv'),'uferdig')
    }
    for(let i=0;i<2;i++){
      const L=await start();a.deepEqual(L.map(x=>x.n).sort(),['avbrutt','kortcsv','mangler']);
      a.ok(L.every(x=>x.l>=11.9&&x.l<=12.1&&fs.existsSync(x.f)));
      a.deepEqual(fs.readdirSync(rot).sort(),['ulesbar','utenokt'])
    }
    console.log('OK: manglende og kort liste, uleselig bit, drept midt i en bit, ingen bestilling og to omstarter')
  }finally{fs.rmSync(DIR,{recursive:true,force:true})}
})()
