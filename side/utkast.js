/* Det du har begynt å skrive på AI-siden, følger med når MAYA starter på nytt eller siden lastes på nytt. Settes inn etter prosjekt.js av build.py.
   Teksten ligger i minnet i programmet (program/src/utkast.js), og på disken bare mens MAYA er lukket. */
let utkSist='{}',utkT=0,utkKlar=false;
const utkKart=m=>Object.fromEntries([...m].filter(([,v])=>typeof v==='string'&&v.trim()).slice(-50));
const utkAlt=()=>{const o={ac:utkKart(acUtk),om:utkKart(IDEOM),sv:utkKart(IDEUTK)};for(const k in o)if(!Object.keys(o[k]).length)delete o[k];for(const[k,v]of[['ny',$('nyf')?$('nyf').value:nyUtkast],['npn',npNavn],['nph',npHva],['mi',miNyTekst]])if(v?.trim())o[k]=v;return JSON.stringify(o)};
async function utkSend(){clearTimeout(utkT);utkT=0;if(!utkKlar)return;const t=utkAlt();if(t===utkSist)return;const før=utkSist;utkSist=t;try{await desk.fs.writeFile('utkast:',t)}catch{utkSist=før}}
const utkSi=()=>{if(utkKlar&&!utkT)utkT=setTimeout(utkSend,400)};
// Bare tomme felt fylles, så det du rekker å skrive først, blir stående.
async function utkInn(){
  let o;try{o=JSON.parse(await desk.fs.readFile('utkast:'))}catch{return}if(!o||typeof o!=='object')return;
  for(const[k,M]of[['ac',acUtk],['om',IDEOM],['sv',IDEUTK]])for(const[id,v]of Object.entries(o[k]||{}))if(!M.get(id)?.trim())M.set(id,v);
  if(o.ny){const f=$('nyf');if(!f)nyUtkast=nyUtkast.trim()?nyUtkast:o.ny;else if(!f.value.trim()){f.value=o.ny;f.dispatchEvent(new Event('input',{bubbles:true}))}}if(!npNavn.trim())npNavn=o.npn||'';if(!npHva.trim())npHva=o.nph||'';if(!miNyTekst.trim())miNyTekst=o.mi||'';
  const f=$('acf');if(f&&!f.value.trim()&&acUtk.get(acId)){f.value=acUtk.get(acId);acHoyde();acTegn()}if(npApen)npTegn();if(ideVises())soft();utkKlar=true;utkSist=JSON.stringify(o);utkSi();
}
// Feltene tømmes også av knapper og av svar som kommer senere, så det sees etter litt etter et trykk også.
for(const n of['input','click','submit','keyup'])document.addEventListener(n,utkSi);setInterval(()=>{if(!document.hidden)utkSi()},5e3);
