/* ---------- Data. days[dato] = {a:{program: minutter}, h:[minutter per time], ai:[økt-id]} ---------- */
const fresh=()=>({v:1,days:{},sess:[],apps:{},links:[],hide:[],off:false,imported:false});
function sample(){
  let q=11;const r=()=>(q=q*16807%2147483647)/2147483647,s=fresh(),A=[['Minecraft','Spill',62],['Stardew Valley','Spill',48],['Valheim','Spill',30],['YouTube','Video',46],['Google Chrome','Nett',42],['Claude','AI',28],['ChatGPT','AI',19],['Discord','Prat',24],['Spotify','Musikk',8],['Visual Studio Code','Lage',17]];
  for(const[n,c]of A)s.apps[n]={c};
  for(let k=399;k>=0;k--){const d=dayAt(k),w=[0,5,6].includes(d.getDay())?1.35:.85,x={a:{},h:Array(24).fill(0),ai:[]};
    A.forEach(([n,,m],i)=>{if(r()<.3)return;const v=Math.round(m*w*(.35+1.3*r())*(1.05+.5*Math.sin(k/29+i*1.7)));x.a[n]=v;let h=k?12+Math.floor(r()*10):new Date().getHours();for(let z=v,c=0;z>0&&c<24;c++){const q=Math.max(0,Math.min(z,58-x.h[h]));x.h[h]+=q;if(k<57&&q)((x.t||={})[n]||={})[h]=q;z-=q;h=k?(h+1)%24:h&&h-1}});
    for(let i=0;i<r()*7;i++)x.ai.push((r()<.65?'c':'x')+k+i);if(k<32){x.mus=110+k*k*7%19*9;const e=[.42+k%5*.03,.21,.14,.09];x.mp=Object.fromEntries(['Google Chrome','Discord','Visual Studio Code','Claude'].map((n,i)=>[n,x.mus*e[i]]));x.mp.Spotify=x.mus*(1-add(e))}if(k<25){const T=+d;x.ak={};x.akt={};x.ai.forEach((id,i)=>{const f=36e3+i*7400+k%4*900,m=900+(k*7+i*5)%6*420;if(!k&&T+(f+m)*1e3>Date.now())return;x.ak[id]=[id[0],['My game','Website','Discord bot'][(k+i*i)%3],T+f*1e3,T+(f+m)*1e3];x.akt[id]=[f,f+Math.round(m*.7)]})}if(k<14&&x.t){const H=Array(24).fill(0);x.f={};for(const n in x.t){x.f[n]=[];for(const h in x.t[n]){x.f[n].push(h*3600+H[h]*60,h*3600+(H[h]+x.t[n][h])*60);H[h]+=x.t[n][h]}}}s.days[key(d)]=x}
  s.nykurs={d:key(dayAt(180)),f:'maya'};
  s.norge={sett:add(Object.values(s.days).map(d=>d.mus||0))-1300};
  for(let k=399;k>=0;k--){const x=s.days[key(dayAt(k))];let h=+dayAt(k)+(9+r()*10)*36e5;for(const n in x.a)if(s.apps[n].c==='Spill'){const m=x.a[n];if(h+m*6e4<Date.now()||k)s.sess.push({n,s:h,e:h+m*6e4,m});h+=(m+25)*6e4}}
  s.links=[['Steam','app:steam','Games'],['Discord','app:discord','Games'],['Spotify','app:spotify','Games'],['YouTube','https://www.youtube.com/',''],['Claude','https://claude.ai/','AI'],['ChatGPT','https://chatgpt.com/','AI'],['Minecraft','spill:Minecraft','Games']].map(([n,u,g])=>({id:uid(),n,u,g}));
  renskSnar(s);return s;
}
let own=null,newV='';
let store=sample(),demo=true,desk=null,inst=null,child=null,starting=false,loaded=false,note='';
let page='oversikt',per=7,grain='',shown=30,all=false,auto=false,undone=null;
let cur=null,last=0,perf=null,info=null,start=[],ais=[];
function demoLive(){cur={n:'Minecraft',s:Date.now()-47*6e4};perf={c:34,g:71,r:58,top:[['Minecraft',6200],['Google Chrome',2900],['Discord',610],['Claude',540],['Spotify',320]]};PCL.length=0;[[18,12,41],[22,15,42],[20,40,46],[31,62,52],[28,68,55],[40,74,56],[36,70,57],[33,78,57],[45,73,58],[38,69,58],[30,75,58],[34,71,58]].forEach(([c,g,r],i)=>pcLogg({c,g,r},Date.now()-(11-i)*54e3));
  info={cpu:'Sample processor',gpu:'Sample graphics card',ram:32,up:26,disks:[['C:',212,931],['D:',1240,1863]]};ais=[{a:'c',id:'1',t:Date.now()-2e4,w:'My game'},{a:'x',id:'2',t:Date.now()-26e5,w:'Website'},{a:'c',id:'3',t:Date.now()-9e6,w:'My game'}]}
if(location.protocol==='app:'){store=fresh();demo=false}else{BIB=[['Xbox','Minecraft','a!b',1],['Steam','Stardew Valley','413150',58],['Steam','Valheim','892970',2],['Epic','Rocket League','a:b:c',24],['Steam','Hades II','1145350',12]].map(([b,n,id,gb])=>({b,n,d:'',id,gb,s:'ok'}));demoLive();store.sess.push({n:'Minecraft',s:Date.now()-47*6e4,e:Date.now(),m:47})}
try{const v=localStorage.getItem('altmulig-periode'),p=+v;if(v!==null&&PER.some(x=>x[0]===p))per=p;else if(has(FASTPER,v||''))peri={v}}catch{}

