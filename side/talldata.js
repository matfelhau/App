/* Tre år med oppdiktede data, med fast frø, til talldata-prøvene. Ikke med på siden.
   lag(naa, fro) gir data.json. Alt er skrevet minutt for minutt fra det som «skjedde», så en økt over midnatt, nyttår eller natten klokka stilles, havner på riktig dag og time. */
module.exports=function lag(naa,fro=1){
  let q=fro;const t=()=>{q=q+0x6D2B79F5|0;let x=Math.imul(q^q>>>15,1|q);x=x+Math.imul(x^x>>>7,61|x)^x;return((x^x>>>14)>>>0)/4294967296},hel=(a,b)=>a+Math.floor(t()*(b-a+1)),p2=x=>String(x).padStart(2,'0'),dato=v=>{const d=new Date(v);return`${d.getFullYear()}-${p2(d.getMonth()+1)}-${p2(d.getDate())}`};
  const spill=Array.from({length:60},(_,i)=>['Valheim','Hades II','Stardew Valley','Terraria','Celeste','Balatro','Brown Dust 2','Rust'][i]||'Game '+p2(i)),typer=['Video','Nett','AI','Prat','Musikk','Lage','Annet'],prog=Array.from({length:40},(_,i)=>['YouTube','Chrome','Claude','Discord','Spotify','Code','Notepad'][i]||'Program '+p2(i)),apps={};
  spill.forEach(n=>apps[n]={c:'Spill'});prog.forEach((n,i)=>apps[n]={c:typer[i%7]});apps.BrownDust2={c:'Spill'};apps['Program 39']={c:'Ikke mål'};
  const D={v:1,imported:true,own:1,hide:[],off:false,links:[],apps,days:{},sess:[],foer:{Valheim:3000,'Game 20':90.5},skjulte:['Game 17'],pausedag:[],fullfort:[{id:'a',n:'Celeste',d:'2024-12-31',k:8,m:null},{id:'b',n:'Balatro',d:'2026-11-23',k:0,m:null}],lytt:Array.from({length:3000},(_,i)=>['Song '+i,'Artist '+i%220,150+i%150,'Album '+i%400,i%9?'Spotify':'TIDAL'])};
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
  D.sess.sort((a,b)=>a.e-b.e);return D};
