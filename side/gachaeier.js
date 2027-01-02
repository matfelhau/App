/* Hvem du har i gacha-spillene, til Gacha og Events: det spillet selv viste i opptakene, på sidene for karakterene, i listen over dem og i listen over trekk. Settes inn foran start.js av build.py. */
// Lånte karakterer og Trial er tatt ut av programmet før det kommer hit (utenLaan i sider.js). Laget i en kamp kan ha noen på lån, så kampene sier aldri at du har en karakter.
const GEIEROM=['karakter','constellation','affinitiv','talenter','vaapen','relikk','artifakter','forsvar','stats','eier','fikk'];
let geL=[],geM=null;
// Kalles når tallene fra opptakene leses. Siden tegnes på nytt bare når noe her er nytt.
function geTa(L){
  const l=(Array.isArray(L)?L:[]).filter(e=>erObj(e)&&erObj(e.d)&&typeof e.k==='string'&&typeof e.spill==='string'&&Number.isFinite(e.kl)&&(GEIEROM.includes(e.type)||e.type==='kast'&&e.d.slag==='karakter'&&pzErDag(e.d.dag)||e.type==='trekkside'||e.type==='samling'&&Number.isInteger(e.d.v)));
  if(JSON.stringify(l)===JSON.stringify(geL))return;geL=l;geM=null;if(['gacha','events'].includes(page))setTimeout(soft);
}
const geHvem=e=>gkLik(e.type==='relikk'?String(e.d.hvem||''):e.k);
