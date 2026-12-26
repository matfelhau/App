/* Alle spillene på ett sted: listene fra butikkene koblet sammen med det MAYA har målt. Settes inn foran start.js av build.py. */
// Hver oppføring fra måleskriptet: b=butikk, n=navn, d=mappe, id, gb, s=ok|venter|borte. Bare id-er i kjent form slipper gjennom.
let BIB=[],bibKlar=false;
const BUTIKK={Steam:/^\d{1,20}$/,Epic:/^[\w.-]+:[\w.-]+:[\w.-]+$/,HoYoPlay:/^\w+$/,Xbox:/^[\w.-]+![\w.-]+$/};
function bibSett(L){BIB=L.filter(x=>x&&has(BUTIKK,x.b)&&BUTIKK[x.b].test(x.id)&&x.n).map(x=>({b:x.b,n:String(x.n),d:String(x.d||''),id:String(x.id),gb:+x.gb||0,s:['ok','venter'].includes(x.s)?x.s:'borte'}));bibKlar=true}
const likt=n=>n.toLowerCase().replace(/[™®©]/g,'').replace(/[^\p{L}\p{N}]+/gu,'');
// Ett kort per spill. Spillet kjennes igjen på mappen programmet ligger i, og på navnet når mappen ikke hjelper.
function bibliotek(){
  const S=Object.keys(store.apps).filter(n=>n!==undefined&&store.apps[n]),tid=new Map,sist=new Map,G=new Map;
  for(const k in store.days)for(const n in store.days[k].a)tid.set(n,(tid.get(n)||0)+store.days[k].a[n]);for(const x of store.sess)sist.set(x.n,Math.max(sist.get(x.n)||0,x.e));
  for(const e of BIB){
    const d=e.d.toLowerCase().replace(/\\+$/,'')+'\\',l=likt(e.n),m=S.find(n=>d.length>4&&String(store.apps[n].p||'').toLowerCase().startsWith(d))||S.find(n=>likt(n)===l)||'';if(m&&catOf(m)===HIDE)continue;
    const g=m?'m:'+m:'l:'+l,x=G.get(g);if(x)x.k.push(e);else G.set(g,{n:e.n,m,k:[e]})}
  for(const n of S)if(catOf(n)==='Spill'&&!G.has('m:'+n)&&(tid.get(n)||0)>=1)G.set('m:'+n,{n,m:n,k:[]});
  return[...G.values()].map(x=>{const ok=x.k.filter(e=>e.s==='ok'),v=ok.find(e=>e.b===store.butikk?.[x.n])||ok[0]||x.k.find(e=>e.s==='venter')||x.k[0]||null;return{...x,v,s:v?v.s:'ikke',gb:v?v.gb:0,min:tid.get(x.m)||0,sist:sist.get(x.m)||0}});
}
const BIBSORT={sist:(a,b)=>b.sist-a.sist||a.n.localeCompare(b.n,'en'),mest:(a,b)=>b.min-a.min||a.n.localeCompare(b.n,'en'),navn:(a,b)=>a.n.localeCompare(b.n,'en')};
// Kommandoen som starter spillet gjennom butikken. HoYoPlay kan ikke starte et spill utenfra, så der åpnes bare launcheren.
function startKommando(e){
  if(!e||e.s!=='ok')return null;const app=id=>['explorer.exe',['shell:AppsFolder\\'+id]],url=u=>['rundll32.exe',['url.dll,FileProtocolHandler',u]];
  if(e.b==='Steam')return url('steam://rungameid/'+e.id);if(e.b==='Epic')return url(`com.epicgames.launcher://apps/${e.id.split(':').join('%3A')}?action=launch&silent=true`);
  if(e.b==='Xbox')return app(e.id);const h=start.find(a=>/^hoyoplay$/i.test(a.n));return h?app(h.id):null;
}
