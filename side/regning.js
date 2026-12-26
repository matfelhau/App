/* ---------- Regning ---------- */
const mins=(k,f='')=>{const d=store.days[key(dayAt(k))];if(!d)return 0;let s=0;for(const n in d.a){const c=catOf(n);if(c!==HIDE&&(!f||f==='c:'+c||f==='a:'+n))s+=d.a[n]}return s};
const span=(a,b,f)=>{let s=0;for(let k=a;k>=b;k--)s+=mins(k,f);return s};
function group(a,b,f,by){const o=new Map;for(let k=a;k>=b;k--){const d=store.days[key(dayAt(k))];if(d)for(const n in d.a){const c=catOf(n);if(c===HIDE||f&&f!=='c:'+c&&f!=='a:'+n)continue;const g=by==='c'?c:n;o.set(g,(o.get(g)||0)+d.a[n])}}return o}
const rank=m=>[...m].sort((a,b)=>b[1]-a[1]);
// Perioder og søyler
const len=()=>per||Math.max(7,age()+1),unitK=()=>age()<4?'t':age()<21?'d':'u';
const GRAIN={t:['Per hour','hour'],d:['Per day','day'],u:['Per week','week'],m:['Per month','month']};
const week=d=>{const t=new Date(d.getFullYear(),d.getMonth(),d.getDate()+3-(d.getDay()+6)%7),j=new Date(t.getFullYear(),0,4);return 1+Math.round(((t-j)/864e5-3+(j.getDay()+6)%7)/7)};
function buckets(g){
  const lim=(n,min,max)=>Math.max(min,Math.min(max,n)),now=dayAt(0),dow=(now.getDay()+6)%7;
  if(g==='d')return Array.from({length:lim(age()+1,7,14)},(_,i,n=lim(age()+1,7,14))=>{const k=n-1-i,d=dayAt(k);return{a:k,b:k,l:k?n>7?fmt(d,SH):WD[(d.getDay()+6)%7]:'today',full:k?fmt(d,{weekday:'long',day:'numeric',month:'long'}):'Today'}});
  if(g==='u'){const n=lim(Math.ceil((age()+1)/7),5,12);return Array.from({length:n},(_,i)=>{const w=n-1-i,b=w?dow+1+(w-1)*7:0,a=dow+w*7,u=week(dayAt(b));return{a,b,l:'wk '+u,full:w?'Week '+u:'This week'}})}
  const n=lim(Math.ceil((age()+1)/30),5,12);return Array.from({length:n},(_,i)=>{const w=n-1-i,s=new Date(now.getFullYear(),now.getMonth()-w,1),e=w?new Date(now.getFullYear(),now.getMonth()-w+1,0):now,k=t=>Math.round((now-t)/864e5);return{a:k(s),b:k(e),l:fmt(s,{month:'short'}).replace('.',''),full:fmt(s,{month:'long',year:'numeric'})}});
}

// Forrige periode vises bare når det finnes målinger for hele den perioden.
// Dager som bare har gamle AI-økter, regnes ikke som målt.
const age=()=>{const f=Object.keys(store.days).filter(k=>{for(const n in store.days[k]?.a)if(store.days[k].a[n]>0)return true}).sort()[0];return f?-until(f):-1},prev=(n=per)=>n>0&&age()>=2*n-1;
const plab=()=>PER.find(p=>p[0]===per)[1];
const CHUE={Spill:'gr',Video:'or',Nett:'bl',AI:'li',Prat:'tu',Musikk:'ro'},hueC=c=>CHUE[c]||'ga';
const streak=()=>{let k=mins(0,'c:Spill')>=1?0:1,n=0;while(mins(k,'c:Spill')>=1){n++;k++}let r=0,best=0;for(let i=age();i>=0;i--){r=mins(i,'c:Spill')>=1?r+1:0;best=Math.max(best,r)}return[n,best]};
const gameSess=()=>store.sess.filter(x=>catOf(x.n)==='Spill'&&x.m>=1).sort((a,b)=>a.e-b.e);

