/* Gjør feil fra Windows om til vanlig engelsk. Den tekniske teksten går i loggen. Settes inn foran app.js av build.py. */
const GRUNN=[[/^OPEN:/,'Windows didn’t open it'],[/ENOSPC/,'the disk is full'],[/EBUSY|EPERM|EACCES/,'the file is locked or used by another program'],[/ENOENT/,'the file no longer exists'],[/ETIMEDOUT|ENOTFOUND|ERR_INTERNET|net::/,'you seem to be offline']];
// Klokka på PC-en kan ha vært feil da noe ble hentet, og blir så rettet. Da ligger tidspunktet langt fram, og uten dette ble det aldri hentet igjen.
// alderNaa: hvor lenge siden, og et tidspunkt som ikke har vært ennå, er gammelt. iVente: skal det ventes til t, når det aldri settes lenger fram enn maks?
// Vises siden for et spill slik den var en dag før (medDato), er klokka stilt tilbake. Da er ingenting gammelt nok til å hentes, ellers ville alt som er hentet siden, bli hentet om igjen uten stopp.
const alderNaa=(t,naa=Date.now())=>Date.foer?0:t-naa>6e4?Infinity:naa-t,iVente=(t,maks,naa=Date.now())=>naa<t&&t-naa<=maks+6e4;
// De 30 siste feilene, til «Feillogg» i Innstillinger. Brukernavnet i stier tas bort.
const LOGG=(()=>{try{const l=JSON.parse(localStorage.getItem('altmulig-logg'));return Array.isArray(l)?l.map(String):[]}catch{return[]}})();
function grunn(e){const t=String(e?.message??e??'');console.warn(t);const u=t.replace(/([\\/](?:users|home)[\\/])[^\\/'"]+/gi,'$1…').replace(/\s+/g,' ').slice(0,300);if(!LOGG.at(-1)?.endsWith(' '+u)){LOGG.push(new Date().toLocaleString('en-GB')+' '+u);LOGG.splice(0,LOGG.length-30);try{localStorage.setItem('altmulig-logg',JSON.stringify(LOGG))}catch{}}return(GRUNN.find(g=>g[0].test(t))?.[1]||'something unexpected happened')+'.'}
