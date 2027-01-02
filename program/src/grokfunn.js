// Det Grok har funnet om spillene og MAYA (grok/status.json i det private lageret, skrevet av Grok). Lageret hentes av minide.js. Her leses bare filen. Ligger i utgaven og lastes av core.js.
// Alt i filen er skrevet av andre: bare kjente slag, ren tekst, hele datoer og https. Er filen borte eller ødelagt, gjelder den forrige. Formatet står i grok/LES.md i lageret.
module.exports=d=>{
  const{fs,path,DIR}=d,P=fs.promises,KOPI=path.join(DIR,'grokfunn.json'),DOGN=864e5,SLAG={banner:['event','b'],version:['event','v'],event:['event','e'],price:['price',''],issue:['issue',''],code:['kode','']},KODE=/^[A-Za-z\d]{4,30}$/,KODEDAGER=30*DOGN;
  const ren=(x,n)=>typeof x==='string'?x.replace(/[\x00-\x1f\x7f-\x9f\u200b-\u200f\u202a-\u202e\u2060-\u2069\ufeff]+/g,' ').replace(/\s+/g,' ').trim().slice(0,n).toWellFormed():'';
  // En dag ('2027-01-20') eller et tidspunkt i UTC. Svarer [dagen her, tidspunktet eller 0], ['',0] når feltet mangler, og null når det ikke kan leses.
  const tid=x=>{if(x===undefined||x===null||x==='')return['',0];const m=typeof x==='string'&&/^(\d{4})-(\d{2})-(\d{2})(T\d{2}:\d{2}(?::\d{2}(?:\.\d{1,3})?)?Z)?$/.exec(x);if(!m)return null;const u=new Date(Date.UTC(+m[1],m[2]-1,+m[3]));if(u.getUTCMonth()!==m[2]-1||u.getUTCDate()!==+m[3])return null;
    if(!m[4])return[x,0];const t=Date.parse(x);if(!(t>0))return null;const l=new Date(t),p=n=>String(n).padStart(2,'0');return[`${l.getFullYear()}-${p(l.getMonth()+1)}-${p(l.getDate())}`,t]};
  const nett=x=>{try{const u=new URL(typeof x==='string'?x:'');return u.protocol==='https:'&&!u.username&&!u.password&&u.hostname.includes('.')&&u.href.length<600?u.href:''}catch{return''}};
  const over=(x,nå)=>x.bt?x.bt<nå:!!x.b&&+new Date(x.b+'T23:59:59')<nå;
  // Kodene får id av spillet og koden, så et kryss i MAYA følger koden om Grok gir den en annen id. De har sin egen grense.
  const kodeId=(g,k)=>'kode-'+g.toLowerCase().normalize('NFKD').replace(/[^a-z\d]+/g,'-').replace(/^-+|-+$/g,'').slice(0,70)+'-'+k.toLowerCase();
  const rens=o=>{const F=[],sett=new Set,nå=Date.now();let fn=0,kn=0;for(const x of o.found.slice(0,400)){
      const S=x&&typeof x.kind==='string'&&Object.hasOwn(SLAG,x.kind)?SLAG[x.kind]:null,n=ren(x?.name,120),t=Date.parse(x?.at),u=nett(x?.url),sak=S?.[0]==='issue',kode=S?.[0]==='kode',nr=sak&&Number.isSafeInteger(x.number)&&x.number>0&&x.number<1e7?x.number:0,spill=sak?'':ren(x?.game,80),i=sak?nr?'issue-'+nr:'':kode?typeof x.code==='string'&&KODE.test(x.code)?kodeId(spill,x.code):'':typeof x?.id==='string'&&/^[a-z\d][\w-]{1,119}$/i.test(x.id)?x.id:'';
      if(!S||!n||!u||!i||sett.has(i)||!(t>0)||t>nå+DOGN||!sak&&!spill||(kode?kn:fn)>=100)continue;const a=kode?['',0]:tid(x.from),b=tid(x.to);if(!a||!b||(S[1]==='b'||S[1]==='e')&&!a[0]||a[0]&&b[0]&&b[0]<a[0])continue;
      sett.add(i);kode?kn++:fn++;F.push({i,slag:S[0],spill,n,y:S[1],a:a[0],b:b[0],at:a[1],bt:b[1],u,p:S[0]==='price'?ren(x.price,24):'',f:S[0]==='price'?ren(x.before,24):'',nr,t,...(kode?{k:x.code,en:x.check!=='official'&&x.check!=='two'}:{})})}return F};
  // Den første dagen MAYA så koden, gjelder. En kode som er gått ut, kan være borte fra listen, men står i 30 dager. Den som forsvinner før den er gått ut, er trukket.
  const flett=(F,G,nå)=>{const K=(Array.isArray(G)?G:[]).filter(x=>x?.slag==='kode'&&x.t>0),M=new Map(K.map(x=>[x.i,x])),N=new Set(F.map(x=>x.i));for(const x of F)if(x.slag==='kode'&&M.has(x.i))x.t=Math.min(x.t,M.get(x.i).t);return[...F,...K.filter(x=>!N.has(x.i)&&over(x,nå)&&!over(x,nå-KODEDAGER)).slice(0,100)]};
  const les=async f=>{const s=await P.lstat(f).catch(()=>null);if(!s?.isFile()||s.size>3e5)return null;try{return JSON.parse((await P.readFile(f,'utf8')).replace(/^\ufeff/,''))}catch{return null}};
  const ekte=async m=>{const s=await P.lstat(m).catch(()=>null);return!!s&&s.isDirectory()&&!s.isSymbolicLink()};
  const funn=async()=>{if(d.spiller())throw Error('EBUSY');const r=await d.mappe(),m=r&&path.join(r,'.maya','grok');let F=null;const o=m&&await ekte(m)?await les(path.join(m,'status.json')):null;
    if(!r)return'{"st":"uten"}';if(o?.v===1&&Array.isArray(o.found)){F=flett(rens(o),await les(KOPI),Date.now());const t=JSON.stringify(F);if(t!==(await P.readFile(KOPI,'utf8').catch(()=>'')))try{await P.writeFile(KOPI+'.ny',t);await P.rename(KOPI+'.ny',KOPI)}catch{}}
    else F=await les(KOPI);const nå=Date.now(),at=Date.parse(o?.at);return JSON.stringify({st:'ok',...(at>0?{at:Math.min(at,nå)}:{}),F:(Array.isArray(F)?F:[]).filter(x=>x&&!over(x,x.slag==='kode'?nå-KODEDAGER:nå))})};
  return{LES:{'grokfunn:':funn},SKRIV:{}};
};
