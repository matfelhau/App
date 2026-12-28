// node side/boss-sim.js. Samme frø, mønstre og antall uker som i #59, med skiftet ved halv helse.
const fs=require('node:fs');
const {bossFro,bossKamp,bossLiv,bossSvak,bossTall}=new Function(fs.readFileSync(__dirname+'/boss.js','utf8')+
  ';return {bossFro,bossKamp,bossLiv,bossSvak,bossTall}')();
const tilfeldig=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const vekter=Array.from({length:8},(_,i)=>1/(i+1)),sum=vekter.reduce((a,b)=>a+b);
function uke(r,o,f){
  const L=[];let pc=0;
  for(let d=0;d<7;d++){
    if(r()<o.fri)continue;
    const G=Array(8).fill(0);let m=o.min*(.4+1.2*r());
    while(m>5){const del=Math.min(m,40+r()*110);let x=r()*sum,i=0;while(i<7&&(x-=vekter[i])>0)i++;G[i]+=del*f;m-=del}
    const musikk=120*r()*f,kode=o.ko*(.3+1.4*r())*f;r(); // trekk også museavstanden som i eksempelet
    // Oppdiktet klokkeslett: musikk og arbeid på dagtid, spill fra kl. 17 eller tidligere ved lange økter.
    function legg(type,n,fra,min,p){
      const start=d*86400,s=start+fra*60,e=s+min*60,kveld=start+20*3600;
      if(!min)return;
      if(s<kveld)L.push({type,n,s,e:Math.min(e,kveld),p,kveld:false});
      if(e>kveld)L.push({type,n,s:Math.max(s,kveld),e,p,kveld:true});
    }
    legg('musikk','Music',480,musikk,.25);legg('kode','Coding',480,kode,.6);
    const spill=G.reduce((a,b)=>a+b);pc+=spill+Math.max(kode,musikk);
    let t=Math.min(1020,1440-spill);G.forEach((m,i)=>{legg('spill','Game '+i,t,m,1);t+=m});
  }
  return{L,pc};
}
function simuler(navn,valg,plan=()=>1){
  const o={min:180,fri:.15,ko:60,...valg},dager=[];let startet=0,samme=0;
  for(let i=1;i<=400;i++){
    const r=tilfeldig(i),siste=[],norm=[],G=new Map;let liv=0,igjen=0,fro=i,forrige='';
    for(let u=-4;u<26;u++){
      const {L,pc}=uke(r,o,plan(u)),T=bossTall(L);
      for(const[n,m]of T.G)G.set(n,(G.get(n)||0)+m);
      if(u>=0&&pc>=60){
        const ny=!igjen;if(ny){startet++;liv=igjen=bossLiv(norm,liv)}
        const topp=[...G].sort((a,b)=>b[1]-a[1]).slice(0,3).map(x=>x[0]);
        fro=bossFro(fro);const sv=bossSvak(siste,topp,forrige,fro);if(igjen<=liv/2)sv.reverse();
        const kamp=bossKamp({liv,igjen,sv,topp,lag:topp,bytter:[]},L);
        igjen=kamp.igjen;forrige=sv[igjen>liv/2?0:1];
        if(!igjen){if(ny)samme++;dager.push(Math.ceil(kamp.slag[1]/86400000))}
      }
      siste.push(T);if(siste.length>4)siste.shift();if(pc>=60)norm.push(T.sum);
    }
  }
  dager.sort((a,b)=>a-b);const pst=n=>Math.round(100*n/startet)+'%';
  console.log('| '+[navn,pst(samme),pst(dager.length),dager[dager.length>>1]].join(' | ')+' |');
}
console.log('| Pattern | Same week | Eventually | Median, Monday = 1 |\n|---|---|---|---|');
simuler('Three hours',{});
simuler('Two days on average',{fri:5/7,min:400});
simuler('One hour',{min:60,ko:20});
simuler('Seven hours',{min:420});
simuler('Half every other week',{},u=>u%2?.5:1);
simuler('Away every fourth week',{},u=>u%4===3?0:1);
simuler('Almost only coding',{min:15,ko:240});
simuler('5% less each week',{},u=>u<0?1:.95**u);
simuler('Double after week 8',{},u=>u>8?2:1);
