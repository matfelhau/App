/* ---------- Regning ---------- */
// Klokken kan være stilt tilbake. Bare visningen av historikk avgrenses.
// En påbegynt økt teller selv om den går over midnatt. Planer og lagring leser fortsatt alt.
function maalteDager(){
  if(bibBuf?.md)return bibBuf.md;
  const idag=key(Date.now()),D=Object.keys(store.days).filter(k=>k<=idag);
  if(bibBuf)bibBuf.md=D;return D
}
function maalteOkter(){
  if(bibBuf?.mo)return bibBuf.mo;
  const t=Date.now(),S=store.sess.filter(x=>x.s<=t);
  if(bibBuf)bibBuf.mo=S;return S
}
// Et filter: '' er alt, 'c:Spill' en type, 'a:Valheim' ett program, og 'v:Spill' typen uten spillene du har tatt vekk hakene på.
const med=(n,c,f)=>c!==HIDE&&(!f&&pcMed(c)||f==='c:'+c||f[0]==='s'&&f[1]===':'&&f.slice(2).split('|').includes(c)||f==='a:'+n||f==='v:'+c&&!uten.has(n)||f[0]==='l'&&f[1]===':'&&lagMed(n,f));
// Mens siden tegnes, regnes hver dag bare én gang for hvert filter.
// Ett program slås rett opp, og en type sammenlignes uten å sette sammen en tekst for hvert program. Svaret er det samme som med med().
const mins=(k,f='')=>{if(k<0)return 0;if(!bibBuf||!f&&pcPaa&&pcEndret())return minsLag(k,f);const T=bibBuf.D||=new Map;let r=T.get(f);if(!r)T.set(f,r=[]);return r[k]??=minsLag(k,f)},minsLag=(k,f)=>{const d=store.days[dagNk(k)];if(!d)return 0;if(f.startsWith('a:')){const n=f.slice(2);return Object.hasOwn(d.a,n)&&catOf(n)!==HIDE?d.a[n]:0}let s=0;if(f.startsWith('c:')){const t=f.slice(2);if(t!==HIDE)for(const n in d.a)if(catOf(n)===t)s+=d.a[n];return s}for(const n in d.a)if(med(n,catOf(n),f))s+=d.a[n];return s};
const span=(a,b,f)=>{let s=0;for(let k=a;k>=Math.max(0,b);k--)s+=mins(k,f);return s};
function group(a,b,f,by){const o=new Map;for(let k=a;k>=Math.max(0,b);k--){const d=store.days[dagNk(k)];if(d)for(const n in d.a){const c=catOf(n);if(!med(n,c,f))continue;const g=by==='c'?c:n;o.set(g,(o.get(g)||0)+d.a[n])}}return o}
const rank=m=>[...m].sort((a,b)=>b[1]-a[1]);
// Perioder og søyler
const unitK=()=>age()<4?'t':age()<21?'d':'u';
const GRAIN={t:['Per hour','hour'],d:['Per day','day'],u:['Per week','week'],m:['Per month','month']};
const week=d=>{const t=new Date(d.getFullYear(),d.getMonth(),d.getDate()+3-(d.getDay()+6)%7),j=new Date(t.getFullYear(),0,4);return 1+Math.round(((t-j)/864e5-3+(j.getDay()+6)%7)/7)};
// Med alt er månedene alle fra den første som er målt, eller de siste 365 dagene, og ikke bare de tolv siste.
function buckets(g,P=null,alt=false){
  if(P){ // bare dagene i perioden: hver dag, sju og sju dager talt bakfra, eller hver måned
    const e=pB(),n=len(),T=(a,b)=>a===b?fmt(dayAt(a),{weekday:'long',day:'numeric',month:'long'}):pspenn(key(dayAt(a)),key(dayAt(b)));
    if(g==='m'){const L=[];for(let m=P.fra.slice(0,7);m<=P.til.slice(0,7);m=mndFlytt(m,1)){const a=-until([m+'-01',P.fra].sort()[1]),b=-until([pluss(mndFlytt(m,1)+'-01',-1),P.til].sort()[0]);L.push({a,b,l:fmt(from(m+'-01'),{month:'short'}),full:fmt(from(m+'-01'),{month:'long',year:'numeric'})})}return L}
    const s=g==='u'?7:1,L=[];for(let b=e;b<e+n;b+=s){const a=Math.min(b+s,e+n)-1;L.unshift({a,b,l:s===1&&!b?'today':fmt(dayAt(a),SH),full:T(a,b)})}return L}
  const lim=(n,min,max)=>Math.max(min,Math.min(max,n)),now=dayAt(0),dow=(now.getDay()+6)%7;
  if(g==='d')return Array.from({length:lim(age()+1,7,14)},(_,i,n=lim(age()+1,7,14))=>{const k=n-1-i,d=dayAt(k);return{a:k,b:k,l:k?n>7?fmt(d,SH):WD[(d.getDay()+6)%7]:'today',full:k?fmt(d,{weekday:'long',day:'numeric',month:'long'}):'Today'}});
  if(g==='u'){const n=lim(Math.ceil((age()+1)/7),5,12);return Array.from({length:n},(_,i)=>{const w=n-1-i,b=w?dow+1+(w-1)*7:0,a=dow+w*7,u=week(dayAt(b));return{a,b,l:'wk '+u,full:w?'Week '+u:'This week'}})}
  const a0=Math.min(age(),per?per-1:1/0),s0=alt&&a0>83?dayAt(a0):null,n=s0?(now.getFullYear()-s0.getFullYear())*12+now.getMonth()-s0.getMonth()+1:lim(Math.ceil((age()+1)/30),5,12);return Array.from({length:n},(_,i)=>{const w=n-1-i,s=new Date(now.getFullYear(),now.getMonth()-w,1),e=w?new Date(now.getFullYear(),now.getMonth()-w+1,0):now,k=t=>Math.round((now-t)/864e5);return{a:s0?Math.min(a0,k(s)):k(s),b:k(e),l:fmt(s,{month:'short'}).replace('.','')+(n>12&&s.getFullYear()!==now.getFullYear()?` ’${String(s.getFullYear()).slice(2)}`:''),full:fmt(s,{month:'long',year:'numeric'})}});
}

// Dager som bare har gamle AI-økter, regnes ikke som målt.
const age=()=>bibBuf?bibBuf.A??=ageLag():ageLag(),ageLag=()=>{const idag=key(Date.now());let f='';for(const k in store.days)if(k<=idag&&(!f||k<f)){const a=store.days[k]?.a;for(const n in a)if(a[n]>0){f=k;break}}return f?-until(f):-1};
const CHUE={Spill:'gr',Video:'or',Nett:'bl',AI:'li',Prat:'tu',Musikk:'ro'},hueC=c=>store.tfarge&&has(store.tfarge,c)?store.tfarge[c]:has(CHUE,c)?CHUE[c]:store.typer?.find(t=>t.n===c)?.f||'ga';
// Dager med hel pause teller ikke, og bryter ikke dager på rad.
// En dag på pause bryter aldri rekka. Spiller du likevel, teller den.
const pausedag=k=>{const d=dagNk(k);return!!store.pausedag?.includes(d)||rpPaa(d)};
const streak=()=>{let k=mins(0,'c:Spill')>=1?0:1,n=0;while(mins(k,'c:Spill')>=1||pausedag(k)){if(mins(k,'c:Spill')>=1)n++;k++}let r=0,best=0;for(let i=age();i>=0;i--){const m=mins(i,'c:Spill')>=1;if(!m&&pausedag(i))continue;r=m?r+1:0;best=Math.max(best,r)}return[n,best]};
// Øktene er de samme mens siden tegnes. Ikke endre listen du får.
const gameSess=()=>bibBuf?bibBuf.S||=gameSessLag():gameSessLag(),gameSessLag=()=>maalteOkter().filter(x=>catOf(x.n)==='Spill'&&x.m>=1).sort((a,b)=>a.e-b.e);

