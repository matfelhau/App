/* Skriv når du vil spille: «stardew monday 19:00» i søket legger spillet i kalenderen. Settes inn foran start.js av build.py. */
// Klokkeslettet ligger i store.spillkl (ukeplan.js). Dagen må stå der, klokka er valgfri. Norsk og engelsk.
const SKVMND=[/^jan/,/^feb/,/^mar/,/^apr/,/^ma[iy]/,/^jun/,/^jul/,/^aug/,/^sep/,/^o[ck]t/,/^nov/,/^de[cs]/],SKVUKE=[['mon','man'],['tue','tir'],['wed','ons'],['thu','tor'],['fri','fre'],['sat','lør','lor'],['sun','søn','son']];
const SKVDAG=/\s(?:(neste|next)\s|(?:på|paa|on|this|denne|førstkommende|til)\s)?(mandag|tirsdag|onsdag|torsdag|fredag|lørdag|lordag|søndag|sondag|monday|tuesday|wednesday|thursday|friday|saturday|sunday)\s/,SKVKORT=/\s(?:(neste|next)\s|(?:på|paa|on|this|denne)\s)?(mon|tues?|wed|thu(?:rs?)?|fri|sat|sun|man|tirs?|ons|tors?|fre|lør|lor|søn|son)\.?\s/;
const SKVSNART=/\s(i dag|idag|i kveld|ikveld|today|tonight|this evening)\s/,SKVIMORGEN=/\s(i morgen(?: kveld)?|imorgen|tomorrow(?: evening| night)?)\s/,SKVDATO=/\s(?:(?:den|on|på)\s)?(\d{1,2})\.?\s?(jan|feb|mar|apr|mai|may|jun|jul|aug|sep|okt|oct|nov|des|dec)[a-zæøå]*\.?\s/;
// {k: dagen, kl: minutter etter midnatt eller null, r: det som er igjen}, eller null uten en dag som kommer.
function skvLes(q,nå=new Date){
  let r=` ${q.toLowerCase().replace(/[,;]/g,' ').replace(/\s+/g,' ').trim()} `,kl=null,m;if(r.includes('?'))return null;
  const tid=(t,min,ap)=>{t=+t;min=+min||0;if(ap&&(t<1||t>12))return null;if(ap)t=t%12+(ap[0]==='p'?12:0);return t<24&&min<60?t*60+min:null};
  const ta=(re,f)=>{if(kl!==null||!(m=re.exec(r)))return;const v=f(m);if(v===null)return;kl=v;r=r.replace(m[0],' ')};
  ta(/\s(?:(?:kl|klokk[ae]n?|at)\.?\s?)?(\d{1,2})[:.](\d\d)\s?(am|pm)?\s/,m=>tid(m[1],m[2],m[3]));ta(/\s(?:at\s)?(\d{1,2})\s?(am|pm)\s/,m=>tid(m[1],0,m[2]));ta(/\s(?:kl|klokk[ae]n?|at)\.?\s?(\d{1,2})\s/,m=>tid(m[1],0));
  // «monday 19»: et tall rett etter dagen, helt til slutt.
  const etter=i=>{const e=/^(\d{1,2})\s$/.exec(r.slice(i).trimStart());if(kl===null&&e&&+e[1]<24){kl=+e[1]*60;r=r.slice(0,i)+' '}};
  const idag=key(nå),min=nå.getHours()*60+nå.getMinutes();let k='';
  if(m=SKVIMORGEN.exec(r))k=pluss(idag,1);else if(m=SKVSNART.exec(r))k=idag;
  else if(m=SKVDATO.exec(r)){const M=SKVMND.findIndex(x=>x.test(m[2])),å=[0,1].map(i=>new Date(nå.getFullYear()+i,M,+m[1])).find(d=>d.getMonth()===M&&d.getDate()===+m[1]&&key(d)>=idag);if(!å)return null;k=key(å)}
  // «sun», «man» og «son» er også vanlige ord, så de korte gjelder bare sammen med et klokkeslett.
  else if((m=SKVDAG.exec(r))||kl!==null&&(m=SKVKORT.exec(r))||(m=SKVKORT.exec(r))&&/\s\d{1,2}\s$/.test(r.slice(m.index+m[0].length-1))){
    const d=SKVUKE.findIndex(L=>L.some(x=>m[2].startsWith(x)));etter(m.index+m[0].length-1);k=m[1]?pluss(mandag(+nå),7+d):pluss(idag,(d-(nå.getDay()+6)%7+7)%7);if(k===idag&&kl!==null&&kl<=min)k=pluss(k,7)}
  if(!k)return null;if(m=r.match(new RegExp(m[0].trim().replace(/[.*+?^${}()|[\]\\]/g,'\\$&'))))r=r.slice(0,m.index)+' '+r.slice(m.index+m[0].length);
  if(k===idag&&kl!==null&&kl<=min)return null;
  const plan=/^\s?(?:plan|planlegg)\s/.test(r);return{k,kl,plan,r:r.replace(/\s+/g,' ').trim().replace(/^(?:plan|planlegg|play|spill|spille|add|legg til)\s+/,'').replace(/\s+(?:på|on|at|kl|for|in)$/,'')};
}
function skvSpill(r){
  const S=skjulteNavn(),V=new Map;for(const x of[...bibliotek(),...(store.ko||[]).map(n=>medNavn(n))])if(!V.has(x.id)&&!navnene(x).some(k=>S.has(k)))V.set(x.id,x);
  const L=[...V.values()],g=sokGrad(r),f=m=>L.filter(x=>m(x.n)).sort((a,b)=>g(b.n)-g(a.n)||b.min-a.min)[0];return r.length>1?f(sokTreffer(r))||f(n=>nesten(r,n)):null;
}
const skvTid=kl=>kl===null?'':`${p2(Math.floor(kl/60))}:${p2(kl%60)}`,skvDag=(k,kl)=>`${k===key(Date.now())?'Today':fmt(from(k),{weekday:'long',day:'numeric',month:'long',...(k.slice(0,4)===iAar()?{}:{year:'numeric'})})}${kl===null?'':', '+skvTid(kl)}`;
// Om du er ledig da. Jobb og avtaler som rører den tiden du pleier å spille, står med klokkeslett. [tekst, opptatt]
function skvLedig(k,kl,x){
  if(!kalVises('avtale')||!AV.E.length&&!demo||!avKjent(k))return null;const navn=y=>y.s==='jobb'?`You work ${avTid(y)}`:`${avNavn(y)}${y.d?'':' '+avTid(y)}`,hel=avPaa(k).find(y=>y.d&&y.s!=='fri');if(hel)return[navn(hel),true];
  if(kl!==null){const a=avT(k,0)+kl*6e4,y=avRorer(k,a,a+(upVanlig(x)||60)*6e4)[0];if(y)return[navn(y),true]}else{const y=avRorer(k).find(y=>y.s==='jobb');if(y)return[navn(y),true]}
  const f=avLedig(k);return[f==='Free all day'?'You are free all day':kl!==null?'You are free then':f?f.replace(/^Free/,'You are free'):'You are free',false];
}
function skvLegg(k,kl,n){
  if(venterPåFil())return;const x=medNavn(n),har=planEr(k,x),naar=`${dagNavn(k)}${kl===null?'':`, ${skvTid(kl)}`}`;if(har&&(kl===null||planKl(k,n)===kl))return say(`${visX(x)} is there already.`);
  const g=store.spillkl,u=har?()=>{}:planPutt(k,n);if(!u)return say(`That day has ${DAGMAKS} games already.`);if(kl!==null)planSettKl(k,n,kl);undone=()=>{u();store.spillkl=g};save();draw();say(`${visX(x)} is planned for ${naar}.`,true);
}
// Raden øverst i søket, med bildet av spillet og om du er ledig ved siden av.
// «valheim monday» svarer også på hvor lenge du spilte. Uten klokkeslett eller «plan» står planen da under svaret, og aldri for i dag eller langt fram.
function planSok(q,svar){
  const s=skvLes(q);if(!s||bibliotek().some(x=>sokTreffer(q)(x.n)))return null;const etter=!!svar&&svar.stor!=='Not tracked'&&s.kl===null&&!s.plan;if(etter&&(s.k===key(Date.now())||until(s.k)>30))return null;const x=skvSpill(s.r);if(!x)return null;const n=x.m||x.n,naar=skvDag(s.k,s.kl),f=()=>skvLegg(s.k,s.kl,n),l=skvLedig(s.k,s.kl,x);VIST.set(x.id,x);
  return[spillIko(x),`Plan ${visX(x)}`,naar,f,{etter,enter:'Add to calendar',titt:()=>{soktF=[['calendar','Add to calendar',f]];return`${spillPynt(x)}<div class="sktb"><b class="el">${esc(visX(x))}</b><p class="m">${naar}</p>${l?`<p class="spl ${l[1]?'opptatt':''}">${esc(l[0])}</p>`:''}<div class="soktk"><button type="button" class="bt ba" data-sokt="0">${ic('calendar')}Add to calendar</button></div></div>`}}];
}
