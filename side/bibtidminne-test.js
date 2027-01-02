// node side/bibtidminne-test.js. Tell lesinger, ikke millisekunder på én bestemt PC.
const fs=require('node:fs'),a=require('node:assert/strict'),les=f=>fs.readFileSync(__dirname+'/'+f+'.js','utf8');
const key=d=>new Date(d).toLocaleDateString('sv-SE'),dayAt=i=>new Date(2026,11,28-i),from=k=>new Date(k+'T00:00:00');
for(const år of [1,3,5]){
  let lest=0;
  const store={apps:{Alfa:{c:'Spill'}},days:{},sess:[]};
  for(let k=365*år;k>=0;k--){
    const dag=dayAt(k),x={Alfa:10};
    store.days[key(dag)]={get a(){lest++;return x}};
    for(let i=1;i<=3;i++)store.sess.push({n:'Alfa',e:+dag+i*60000});
  }
  const h={spsNok:n=>String(store.apps[n]?.navn||n).toLowerCase(),store,key,dayAt,from,egneLag:()=>{},catOf:n=>store.apps[n].c,HIDE:'Ikke mål',vis:n=>store.apps[n].navn||n,navnEkte:n=>store.apps[n].navn||n,foer:()=>0,start:[],has:Object.hasOwn,spsNok:n=>String(n).toLowerCase()};
  const f=new Function(...Object.keys(h),'const bibBuf={};'+les('bibliotek')+';return {bibLag,tøm:()=>bibGlemTid()}')(...Object.values(h));
  const hent=()=>f.bibLag()[0],min=10*(365*år+1);
  a.equal(hent().min,min);lest=0;for(let i=0;i<20;i++)a.equal(hent().min,min);
  console.log(år,'år, leste dager på 20 tegninger:',lest);a.ok(lest<=40);
  store.days[key(dayAt(0))].a.Alfa++;store.sess.at(-1).e+=60000;
  a.equal(hent().min,min+1);a.equal(hent().sist,store.sess.at(-1).e);
  delete store.days[key(dayAt(30))];f.tøm();a.equal(hent().min,min-9);
  store.apps.Alfa.c='Annet';a.equal(hent(),undefined);store.apps.Alfa.c='Spill';
  store.apps.Alfa.navn='Nytt';a.equal(hent().n,'Nytt');store.sess.push({n:'Alfa',e:+dayAt(0)+3600000});
  a.equal(hent().sist,store.sess.at(-1).e);
  store.days={};store.sess=[];a.equal(hent(),undefined);
}
