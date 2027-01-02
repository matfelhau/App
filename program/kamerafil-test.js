// Bare syntetiske filer. Windows-sammenligning prøves også på Linux.
const fs=require('node:fs'),path=require('node:path'),a=require('node:assert/strict');
const DIR=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'kamera-')),m=path.join(DIR,'MAYA Clips','Test'),f=path.join(DIR,'opptak','liste.json');
const start=()=>require('./src/opptak.js')({DIR,HOME:DIR,win32:true,fs,path,videoer:()=>DIR,venter:()=>false,si(){},papirkurv:async p=>fs.unlinkSync(p)});
(async()=>{
  try{
    fs.mkdirSync(m,{recursive:true});
    const rad=(id,n)=>{const f=path.join(m,n+'.mp4');fs.writeFileSync(f,'x');return{id,n:'Test',f,type:'okt',s:1,l:12,b:1,spor:[],m:[]}};
    const A=rad('video1','Film'),B=rad('video2','To'),C=rad('video3','Tre'),D=rad('video4','Fire'),E=rad('video5','film');
    A.hold=1;B.k=E.f;B.ka=2;B.kp=[0,0,.3];C.k=D.k=rad('kamera','Kamera').f;
    const o=start(),hent=L=>o.SKRIV['opptakhent:'](JSON.stringify(L));
    a.equal(await hent([B,A,C,D,E]),4);
    const r=o.liste();a.equal(r[0].k,undefined);a.equal(r[0].ka,undefined);a.equal(r[0].kp,undefined);
    a.equal(r[2].k,C.k);a.equal(r[3].k,undefined);a.equal(await hent([E]),0);
    // Eldre liste, før kontrollen ved import. Prøv begge retninger og automatisk rydding.
    B.k=A.f;
    for(const [x,y] of [[B,A],[A,B]]){
      fs.writeFileSync(B.f,"x");
      fs.writeFileSync(f,JSON.stringify([x,y]));
      await start().SKRIV['opptakslett:'](x.id);
      a.ok(fs.existsSync(A.f));a.deepEqual(start().liste().map(z=>z.id),[y.id])
    }
    fs.writeFileSync(B.f,'x');B.b=120e9;
    fs.writeFileSync(f,JSON.stringify([A,B,C]));
    await start()._.rydd();a.ok(fs.existsSync(A.f));a.ok(!fs.existsSync(B.f));
    console.log('OK: hovedfil før kamera, Windows-navn, gamle lister og rydding')
  }finally{fs.rmSync(DIR,{recursive:true,force:true})}
})()
