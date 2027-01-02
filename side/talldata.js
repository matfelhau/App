/* Tre år med oppdiktede data, med fast frø, til talldata-prøvene. Ikke med på siden.
   lag(naa, fro) gir data.json. Alt er skrevet minutt for minutt fra det som «skjedde», så en økt over midnatt, nyttår eller natten klokka stilles, havner på riktig dag og time. */
module.exports=function lag(naa,fro=1){
  let q=fro;const t=()=>{q=q+0x6D2B79F5|0;let x=Math.imul(q^q>>>15,1|q);x=x+Math.imul(x^x>>>7,61|x)^x;return((x^x>>>14)>>>0)/4294967296},hel=(a,b)=>a+Math.floor(t()*(b-a+1)),p2=x=>String(x).padStart(2,'0'),dato=v=>{const d=new Date(v);return`${d.getFullYear()}-${p2(d.getMonth()+1)}-${p2(d.getDate())}`};
  const spill=Array.from({length:60},(_,i)=>['Valheim','Hades II','Stardew Valley','Terraria','Celeste','Balatro','Brown Dust 2','Rust','Genshin Impact','Honkai: Star Rail'][i]||'Game '+p2(i)),typer=['Video','Nett','AI','Prat','Musikk','Lage','Annet'],prog=Array.from({length:40},(_,i)=>['YouTube','Chrome','Claude','Discord','Spotify','Code','Notepad'][i]||'Program '+p2(i)),apps={};
  spill.forEach(n=>apps[n]={c:'Spill'});prog.forEach((n,i)=>apps[n]={c:typer[i%7]});apps.BrownDust2={c:'Spill'};apps['Program 39']={c:'Ikke mål'};
  const D={v:1,imported:true,own:1,samle:0,/* øktene står hver for seg, så fasiten kan regnes rett fra dem */hide:[],off:false,links:[],apps,days:{},sess:[],foer:{Valheim:3000,'Game 20':90.5},skjulte:['Game 17'],pausedag:[],fullfort:[{id:'a',n:'Celeste',d:'2024-12-31',k:8,m:null},{id:'b',n:'Balatro',d:'2026-11-23',k:0,m:null}],lytt:Array.from({length:3000},(_,i)=>['Song '+i,'Artist '+i%220,150+i%150,'Album '+i%400,i%9?'Spotify':'TIDAL'])};
  const dag=k=>D.days[k]||={a:{},h:Array(24).fill(0),ai:[],t:{},o:{},f:{}};
  // Legger [fra, til] til programmet n, delt ved hver hele time på klokka, med egen linje i f per dag.
  const legg=(n,a,b)=>{for(let x=a;x<b;){const d=new Date(x),e=Math.min(b,x+36e5-(x%36e5)),k=dato(x),o=dag(k),m=(e-x)/6e4,h=d.getHours();o.a[n]=(o.a[n]||0)+m;o.h[h]+=m;(o.t[n]||={})[h]=(o.t[n][h]||0)+m;const n0=+new Date(k+'T00:00:00'),f=o.f[n]||=[],s=(x-n0)/1e3;if(f.at(-1)===s)f[f.length-1]=(e-n0)/1e3;else f.push(s,(e-n0)/1e3);x=e}};
  const start=new Date(2024,0,3),hull=new Set;for(const[a,n]of[['2024-02-27',2],['2024-07-08',16],['2025-03-29',1],['2025-12-31',1],['2026-05-01',9]])for(let i=0,d=new Date(a+'T12:00');i<n;i++){hull.add(dato(d));d.setDate(d.getDate()+1)}
  let sist=0,nr=0;for(const d=new Date(start);+d<naa;d.setDate(d.getDate()+1)){
    const k=dato(d),n0=+new Date(k+'T00:00:00'),sen=t()<.22||/-(12-31)$|^20\d\d-(03-(29|30|31)|10-2[4-7]|0[1-9]-30|0[1-9]-31)$/.test(k);if(hull.has(k))continue;let x=Math.max(sist+6e5,n0+hel(7*60,12*60)*6e4+hel(0,59)*1e3);const slutt=Math.min(naa,sen?n0+hel(24*60+20,27*60)*6e4:n0+hel(19*60,23*60+40)*6e4);let g=0;
    while(x<slutt){const er=t()<.34&&g<5,ld=hel(er?12:2,er?170:35)*6e4+hel(0,59)*1e3,e=Math.min(slutt,x+ld);if(er){let n=spill[t()<.6?hel(0,9):hel(0,59)];if(n==='Brown Dust 2'&&k<'2025-04-01')n='BrownDust2';
        // En pause midt i økta, der et annet program er foran.
        const b=e-x>4e6&&t()<.3?[x+18e5,x+18e5+hel(2,9)*6e4]:null;if(b){legg(n,x,b[0]);legg('Discord',b[0],b[1]);legg(n,b[1],e)}else legg(n,x,e);const m=(e-x-(b?b[1]-b[0]:0))/6e4;if(m>=1){D.sess.push({n,s:x,e,m,...(b?{b:[b]}:{b:[]})});g++}const o=dag(dato(x)).o;(o[n]||={})[new Date(x).getHours()]=(o[n][new Date(x).getHours()]||0)+1}
      else legg(prog[t()<.5?hel(0,6):hel(0,39)],x,e);x=e+(t()<.3?hel(1,60)*6e4:0)}
    sist=x;
    // Claude Code og Codex: økter i sekunder fra midnatt, av og til flere samtidig og over midnatt.
    if(k>='2025-03-01'&&D.days[k]&&t()<.8)for(let j=hel(1,4);j--;){const id=(t()<.6?'c':'x')+(++nr).toString(16).padStart(12,'0'),w=['app','spill','notater'][hel(0,2)];let a=n0+hel(9*60,23*60)*6e4,tok=true;for(let z=hel(1,5);z--;){const b=Math.min(naa,a+hel(30,4e3)*1e3);if(b<=a)break;for(let v=a;v<b;){const kk=dato(v),z0=+new Date(kk+'T00:00:00'),n=new Date(z0);n.setDate(n.getDate()+1);const e=Math.min(b,+n),o=dag(kk);(o.ak||={})[id]||=[id[0],w,a,b];o.ak[id][3]=e;if(!o.ai.includes(id))o.ai.push(id);((o.akt||={})[id]||=[]).push((v-z0)/1e3,(e-z0)/1e3);if(tok){(o.ax||={})[id]=[hel(100,9e4),hel(0,9e5),hel(0,9e6),0,0,2];tok=false}v=e}a=b+hel(20,900)*1e3}}
    // Musikk: sangene ligger på dagen de begynte.
    if(D.days[k]&&t()<.95){const ly=[];let s=hel(3e4,4e4);for(let j=hel(60,140);j--&&s<86100;){const i=t()<.5?hel(0,60):hel(0,2999),l=D.lytt[i][2],m=t()<.8?l:hel(3,l);if(n0+(s+m)*1e3>naa)break;ly.push(i,s,m);s+=m+(t()<.06?hel(600,4e3):hel(0,3))}D.days[k].ly=ly}
  }
  D.sess.sort((a,b)=>a.e-b.e);
  // Alt under har sitt eget frø, så det over blir det samme når noe legges til her.
  q=fro+7;const iDag=dato(naa),pluss=(k,n)=>{const[y,m,d]=k.split('-').map(Number);return new Date(Date.UTC(y,m-1,d+n)).toISOString().slice(0,10)},dager=Object.keys(D.days).sort();
  // Hvor hardt PC-en jobber: bolker på fem minutter fra midnatt (yt), og summer for hvert spill (l). Av og til uten tall for skjermkortet.
  for(const k of dager){const d=D.days[k],yt={};if(k>='2026-01-01')for(const n in d.f)for(let i=0;i<d.f[n].length;i+=2)for(let b=Math.floor(d.f[n][i]/300);b<d.f[n][i+1]/300;b++){if(yt[b])continue;const m=hel(1,20),g=t()<.1?-1:hel(0,100);yt[b]=[m,hel(1,99),g,hel(20,90),...(g<0||t()<.8?[]:[hel(1,m)])]}if(Object.keys(yt).length)d.yt=yt;
    for(const n in d.a)if(apps[n].c==='Spill'&&k>='2025-06-01'){const m=hel(1,400),g=t()<.1?0:m;(d.l||={})[n]=[m,m*hel(5,60),g,g*hel(20,99),m*hel(30,70),hel(60,100),g?hel(80,100):0]}}
  // Penger: kjøp i spill og abonnementer, også fra før MAYA telte, på skuddårsdagen, den 31. og med ører.
  const kj=[],typ=['kort','pass','topp','annet'];['2023-11-30','2023-12-31','2024-02-29','2024-12-31','2025-01-01',iDag.slice(0,8)+'01',iDag].forEach((d,i)=>kj.push({id:'f'+i,d,n:spill[8+i%2],t:typ[i%4],p:'Pack '+i%4,b:[59,119,379.5,12][i%4],k:'selv'}));for(let i=0;i<160;i++){const d=pluss('2024-01-05',hel(0,1100)),n=t()<.7?spill[hel(6,9)]:t()<.9?spill[hel(10,59)]:'Never Played',y=typ[hel(0,3)];if(d<=iDag)kj.push({id:'k'+i,d,n,t:y,p:'Pack '+hel(0,5),b:t()<.7?hel(9,1290):hel(900,99000)/100,k:'selv'})}
  D.penger={val:'kr',kj,ab:[{id:'a1',n:'ChatGPT',p:'Plus',pr:[['2023-10-31',249],['2025-06-15',279]],h:'mnd'},{id:'a2',n:'Claude',p:'Pro',pr:[['2024-02-29',229.5],['2025-09-29',1490,'aar']],h:'mnd'},{id:'a3',n:'Gemini',p:'',pr:[['2024-08-30',99]],h:'mnd',til:'2025-03-15'},{id:'a4',n:'Codex',p:'',pr:[['2024-02-29',1200]],h:'aar'}]};
  // Gacha: energien du skrev, og dager og uker haket av.
  const gn=(n,v,t0)=>{const hd={},hu={};for(let i=1;i<400;i++){const d=pluss(iDag,-i);if(t()<.7)hd[d]=t()<.8?1:2;const u=pluss(d,-((new Date(d+'T12:00Z').getUTCDay()+6)%7));if(t()<.1)hu[u]=1}return{n,e:{v,t:naa-t0},hd,hu,lagt:naa-4e10}};D.gacha=[gn(spill[8],64,9*36e5),gn(spill[9],262,3*36e5+12e4),gn('Brown Dust 2',0,50*36e5)];
  D.jakt={n:'Rust',r:'Silver',til:pluss(iDag,40),fri:[]};D.jaktmer=[{n:'Balatro',r:'Gold',til:pluss(iDag,75),fri:[]}];
  // Tiden et spill bare sto åpent: like lenge før og etter som det ble spilt, så den er alltid mye mer enn spilt tid. Bare teksten «open …» skal ha den med.
  // Hver dag har sitt eget frø, så en ferdig dag er den samme uansett hvilken dag den ses fra.
  for(const k of dager){const d=D.days[k];q=fro+(+k.replace(/-/g,''));if(k>='2025-06-01')for(const n in d.f)if(apps[n].c==='Spill'){const L=[];for(let i=0;i<d.f[n].length;i+=2){const a=Math.max(L.at(-1)??0,d.f[n][i]-hel(600,5e3)),b=Math.min(86399,d.f[n][i+1]+hel(600,5e3));if(b>a)L.push(Math.round(a),Math.round(b))}if(L.length)(d.aap||={})[n]=L}}
  return D};

/* Sendingene til streamerne, slik twitchfolk svarer: [start, sekunder], nyeste først. Noen går over midnatt og over natten klokka stilles. */
module.exports.streamere=(naa,fro=1)=>{let q=fro;const t=()=>{q=(q*16807)%2147483647;return q/2147483647},ut={};for(const[l,time,spr,hopp]of[['xqc',1,.5,.2],['caedrel',15,.7,.3],['thebausffs',20,9,.4]]){const F=[];for(let i=1;i<40;i++){const d=new Date(naa);d.setDate(d.getDate()-i);d.setHours(time,Math.floor(t()*50),0,0);if(t()<hopp)continue;const a=+d+Math.round((t()-.5)*2*spr*60)*6e4,s=Math.round((2+t()*8)*3600);if(a+s*1e3<naa)F.push([a,s])}ut[l]={n:l,plan:[],ferie:0,for:F}}
  // En som sender hele døgnet hver dag: ingen time kan ha mer enn 14 av 14 dager.
  ut.altid={n:'altid',plan:[],ferie:0,for:Array.from({length:25},(_,i)=>[naa-(i+1)*864e5,864e2-60])};return ut};
/* Spillene som ligger på Steam, og prestasjoner.json: noen låst opp før MAYA telte, noen uten dato, flere på samme dag, og et spill som er skjult. */
module.exports.STEAM=[['Valheim','892970'],['Rust','252490'],['Terraria','105600'],['Celeste','504230'],['Game 17','999990']];
module.exports.prestasjoner=(naa,fro=1)=>{let q=fro+3;const t=()=>{q=(q*16807)%2147483647;return q/2147483647},ut={},fra=+new Date('2023-06-01T00:00:00');for(const[n,id]of module.exports.STEAM){const a=n==='Celeste'?12:60,s=Array.from({length:a},(_,i)=>['A'+i,`${n} trophy ${i}`,'Do it',0,'']),p=[];let v=0;for(let i=0;i<a;i++){if(n!=='Celeste'&&t()<.3)continue;if(!v||t()<.7)v=Math.floor((fra+t()*(naa-fra-36e5))/1e3);else v=Math.min(v+60,Math.floor(naa/1e3)-60);p.push(['A'+i,t()<.05?0:v])}ut[id]={t:naa-36e5,st:naa-36e5,p,s,n:[],tall:[],h:[]}}return ut};
/* Mappene på AI-siden, til mappetall-test: alle øktene byttes ut med nye, én om gangen, så delene kan legges sammen uten tid som overlapper.
   Et stort prosjekt, et arbeidstre med eget mappenavn, to mapper som begge heter «kopi», et prosjekt som fikk nytt navn midt i økter som fortsatte, en disk som er koblet fra, økter uten mappe, små mapper med én kort økt, og én med tokens uten tid.
   Gir {økt: {w: mappen slik den heter nå, sti, D: {dag: [sekunder, tokens]}}}. */
module.exports.mapper=(D,naa,fro=1)=>{let q=fro+11;const t=()=>{q=(q*16807)%2147483647;return q/2147483647},hel=(a,b)=>a+Math.floor(t()*(b-a+1)),p2=x=>String(x).padStart(2,'0'),dato=v=>{const d=new Date(v);return`${d.getFullYear()}-${p2(d.getMonth()+1)}-${p2(d.getDate())}`},FLYTTET=naa-40*864e5,FASIT={};
  for(const k in D.days)for(const f of['ak','akt','ax','aj'])delete D.days[k][f];for(const k in D.days)D.days[k].ai=[];
  const STEDER=[['storprosjekt','C:\\kode\\storprosjekt',30],['trygg-hopper','C:\\kode\\storprosjekt\\.claude\\worktrees\\trygg-hopper',5],['kopi','C:\\kode\\kopi',8],['kopi','D:\\gammelt\\kopi',6],['nyttnavn','C:\\kode\\nyttnavn',14],['ekstern','E:\\ekstern',9],['',"",4]];const pott=STEDER.flatMap(s=>Array(s[2]).fill(s));
  let nr=0,x=naa-420*864e5,liten=0;while(x<naa-6e5){const b=pott[hel(0,pott.length-1)],smaa=t()<.12,[w,sti]=smaa?['liten-'+(++liten),'C:\\Temp\\liten-'+liten]:b,id=(t()<.6?'c':'x')+(++nr).toString(16).padStart(12,'0'),biter=smaa?1:hel(1,4),o=FASIT[id]={w,sti,D:{},gammel:0};let forste=true;
    for(let z=0;z<biter&&x<naa-6e5;z++){const slutt=Math.min(naa-1e3,x+(smaa?hel(60,1200):hel(120,9e3))*1e3);for(let v=x;v<slutt;){const k=dato(v),n0=+new Date(k+'T00:00:00'),n=new Date(n0);n.setDate(n.getDate()+1);const e=Math.min(slutt,+n),d=D.days[k]||={a:{},h:Array(24).fill(0),ai:[],t:{},o:{},f:{}},nå=w==='nyttnavn'&&v<FLYTTET?'gammeltnavn':w;if(nå!==w)o.gammel++;
        (d.ak||={})[id]||=[id[0],nå,v,e];d.ak[id][3]=e;if(!d.ai.includes(id))d.ai.push(id);((d.akt||={})[id]||=[]).push(Math.round((v-n0)/1e3),Math.round((e-n0)/1e3));const f=o.D[k]||=[0,0];f[0]+=Math.round((e-n0)/1e3)-Math.round((v-n0)/1e3);if(!(d.ax||={})[id]){const tk=[hel(100,9e4),hel(0,9e5),hel(0,9e6)];d.ax[id]=[...tk,0,0,2];f[1]=tk[0]+tk[1]+tk[2]}v=e}
      // Neste bit av den samme økten kan komme dager senere, også etter at mappen fikk nytt navn.
      x=slutt+(z<biter-1&&t()<.4?hel(1,30)*36e5:hel(400,4e3)*1e3)}
    x+=hel(1,14)*36e5}
  // Én økt fikk svar uten at noe tidsrom ligger på dagen: bare tokens.
  const k=dato(naa-5*864e5),id='c'+'f'.repeat(12),n0=+new Date(k+'T12:00:00'),d=D.days[k]||={a:{},h:Array(24).fill(0),ai:[],t:{},o:{},f:{}};(d.ak||={})[id]=['c','storprosjekt',n0,n0];(d.akt||={})[id]=[];(d.ax||={})[id]=[500,600,700,0,0,0];d.ai.push(id);FASIT[id]={w:'storprosjekt',sti:'C:\\kode\\storprosjekt',D:{[k]:[0,1800]},gammel:0};
  return FASIT};
