// Tre år med tall til ytelse.ps1. Bruk: node ytelse-data.js FIL [sanger]
const fs=require('fs'),[,,fil,sanger]=process.argv,P=['Google Chrome','Discord','Claude','Visual Studio Code','YouTube','Spotify','Steam','ChatGPT','Notepad','Explorer','Paint','OBS'],G=['Valheim','Hades II','Stardew Valley','Terraria','Minecraft'],days={},sess=[],apps={};
function treAar(){
P.forEach((n,i)=>apps[n]={c:['Nett','Prat','AI','Lage','Video','Musikk','Annet','AI'][i]||'Annet'});G.forEach(n=>apps[n]={c:'Spill'});
for(let i=1095;i>0;i--){const d=new Date;d.setDate(d.getDate()-i);d.setHours(17,0,0,0);const k=`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`,a={},h=Array(24).fill(0);P.forEach((n,j)=>a[n]=5+(i*7+j*13)%50);for(let j=0;j<3;j++){const n=G[(i+j)%5],m=20+(i*11+j*17)%70,s=+d+j*54e5;a[n]=(a[n]||0)+m;sess.push({n,s,e:s+m*6e4,m});h[17+j]+=30}h[12]=h[13]=h[14]=40;days[k]={a,h,ai:[]}}
fs.mkdirSync(require('path').dirname(fil),{recursive:true});fs.writeFileSync(fil,JSON.stringify({v:1,imported:true,hide:[],off:false,links:[],days,sess,apps,...(sanger?{musokt:true}:{})}));console.log(fs.statSync(fil).size);

}
if(require.main===module)treAar();

// Bare til side/fart.js. Hele lokale kalenderår frem til i går, også skuddår.
module.exports=function historikk(aar,naa=new Date()){
  if(![1,3,5].includes(aar))throw Error('Velg 1, 3 eller 5 år');
  const dag=new Date(naa),slutt=new Date(naa);slutt.setHours(0,0,0,0);dag.setHours(0,0,0,0);dag.setFullYear(dag.getFullYear()-aar);
  const data={v:1,imported:true,hide:[],off:false,links:[],days:{},sess:[],apps:{},market:[],mcokt:[],opptak:{paa:true},
    lytt:Array.from({length:600},(_,i)=>['Track '+i,'Artist '+i%50,180,'Album '+i%120])},klipp=[];
  P.forEach((n,i)=>data.apps[n]={c:['Nett','Prat','AI','Lage','Video','Musikk','Annet','AI'][i]||'Annet'});
  G.forEach(n=>data.apps[n]={c:'Spill'});
  const to=i=>String(i).padStart(2,'0');
  for(let i=0;dag<slutt;dag.setDate(dag.getDate()+1),i++){
    const k=[dag.getFullYear(),to(dag.getMonth()+1),to(dag.getDate())].join('-');
    const d=data.days[k]={a:{},h:Array(24).fill(0),ai:[],ak:{},akt:{},mt:{},f:{},t:{},ly:[],mus:180,mp:{Spotify:180}};
    const tid=h=>new Date(dag).setHours(h),fra=(tid(9)-dag)/1000;
    for(let j=0;j<60;j++)d.ly.push((i*37+j)%600,fra+j*180,180);
    for(let j=0;j<10;j++){
      const id=(j%2?'x':'c')+i+'-'+j,s=fra+j*2400;
      d.ai.push(id);d.ak[id]=[id[0],'Project '+j%3,+dag+s*1000,+dag+(s+600)*1000];d.akt[id]=[s,s+600];
    }
    for(let j=0;j<40;j++){
      const n=P[(i+j)%P.length],s=fra+j*720,h=9+Math.floor(j/5);
      (d.f[n]||=[]).push(s,s+720);d.a[n]=(d.a[n]||0)+12;d.h[h]+=12;(d.t[n]||={})[h]=12;d.mt[h]=15+i%30;
    }
    for(let j=0;j<3;j++){
      const n=G[(i+j)%G.length],s=tid(17+j),m=20+(i*7+j)%40,e=s+m*60000;
      d.h[17+j]=d.a[n]=m;d.t[n]={[17+j]:m};d.f[n]=[(s-dag)/1000,(e-dag)/1000];
      data.sess.push({n,s,e,m,k:'Round '+(i%8+1)});
      if(n==='Minecraft')data.mcokt.push([e,'world','Island',{b:12,h:10,t:m*1200},[]]);
      if(!j)klipp.push({id:'clip'+i,n,s,type:'klipp',l:30,b:12000000});
    }
    data.market.push([tid(21),'Valheim',i%2?-1:1,10+i%5]);
  }
  return {data,klipp};
};
