/* Gjør feil fra Windows om til vanlig norsk. Den tekniske teksten går i loggen. Settes inn foran app.js av build.py. */
const GRUNN=[[/ENOSPC/,'disken er full'],[/EBUSY|EPERM|EACCES/,'filen er låst eller i bruk av et annet program'],[/ENOENT/,'filen finnes ikke lenger'],[/ETIMEDOUT|ENOTFOUND|ERR_INTERNET|net::/,'du ser ut til å være uten nett']];
function grunn(e){const t=String(e?.message??e??'');console.warn(t);return(GRUNN.find(g=>g[0].test(t))?.[1]||'noe uventet skjedde, prøv igjen')+'.'}
