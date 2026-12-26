/* Gjør feil fra Windows om til vanlig norsk. Den tekniske teksten går i loggen. Settes inn foran app.js av build.py. */
const GRUNN=[[/ENOSPC/,'disken er full'],[/EBUSY|EPERM|EACCES/,'filen er låst eller i bruk av et annet program'],[/ENOENT/,'filen finnes ikke lenger'],[/ETIMEDOUT|ENOTFOUND|ERR_INTERNET|net::/,'du ser ut til å være uten nett']];
// De 30 siste feilene, til «Feillogg» i Innstillinger. Brukernavnet i stier tas bort.
const LOGG=(()=>{try{const l=JSON.parse(localStorage.getItem('altmulig-logg'));return Array.isArray(l)?l.map(String):[]}catch{return[]}})();
function grunn(e){const t=String(e?.message??e??'');console.warn(t);const u=t.replace(/([\\/](?:users|home)[\\/])[^\\/'"]+/gi,'$1…').replace(/\s+/g,' ').slice(0,300);if(!LOGG.at(-1)?.endsWith(' '+u)){LOGG.push(new Date().toLocaleString('nb-NO')+' '+u);LOGG.splice(0,LOGG.length-30);try{localStorage.setItem('altmulig-logg',JSON.stringify(LOGG))}catch{}}return(GRUNN.find(g=>g[0].test(t))?.[1]||'noe uventet skjedde')+'.'}
