/* ---------- Snarveier ---------- */
const okUrl=u=>/^https?:\/\/[^\s"]+$/i.test(u)||/^[a-z]:\\[^"<>|?*]*$/i.test(u)||/^app:[^"\s][^"]*$/.test(u)||/^spill:./.test(u)||/^side:[a-z-]+$/.test(u)||GJRU.test(u);
// adresse() gjør det du skrev eller limte inn om til {u, n}, eller gir null. streng tar bare nettadresser og mapper, ikke navn på programmer.
const UGYLDIG='Couldn’t find that program. Pick one from the list, or type a web address or a folder like C:\\Games.';
function adresse(t,streng){
  const a=!streng&&start.find(x=>x.n.toLowerCase()===t.toLowerCase());if(a)return{u:'app:'+a.id,n:a.n};
  // Explorer kopierer mapper med anførselstegn rundt, og mange skriver / i dem.
  let u=t.trim().replace(/^"([^"]+)"$/,'$1');if(/^[a-z]:\//i.test(u))u=u.replaceAll('/','\\');
  // localhost og maskiner på nettet hjemme har sjelden https. notepad.exe er en fil, ikke et nettsted.
  const m=/^(localhost|[\p{L}\d_-]+(?:\.[\p{L}\d_-]+)+)(:\d{1,5})?(?:[/?#]\S*)?$/u.exec(u);if(m){const lokal=/^(localhost|\d+(\.\d+){3})$/i.test(m[1]);if(!/[/:?#]/.test(u)&&/\.(exe|lnk|url|bat|cmd|msi)$/i.test(u)||streng&&(lokal?!m[2]:!/\.\p{L}{2,}$/u.test(m[1])))return null;u=(lokal?'http://':'https://')+u}
  if(!/^https?:/i.test(u)&&!/^[a-z]:\\/i.test(u)||!okUrl(u))return null;
  try{if(!/^http/i.test(u))return{u,n:u.split('\\').filter(Boolean).pop()};const l=new URL(u),n=l.hostname.replace(/^www\./,'');return/[^\x00-\x7f]/.test(u)?{u:l.href,n:n.includes('xn--')?u.replace(/^https?:\/\/(www\.)?/i,'').split(/[:/?#]/)[0]:n}:{u,n}}catch{return null}
}
// Programmet i startmenyen. Har det fått en ny adresse etter en oppdatering, finnes det igjen på navnet til programmet, ikke det egne navnet på snarveien.
const snStart=l=>start.find(a=>a.id===l.u.slice(4))||finn(snProg(l));
// Det som står når noe ikke lot seg åpne. sti er mappen eller filen, og da vet MAYA om disken er koblet fra.
const lnFeil=(n,e,sti)=>{const g=grunn(e);return`Couldn’t open ${n}: ${/^[a-z]:/i.test(sti||'')&&/ENOENT/.test(String(e?.message??e))?diskMangler(sti)?'the drive isn’t connected.':'it was moved or deleted.':g}`};
// Svaret er false når det ikke ble åpnet, og nei får beskjeden når Windows sier det etterpå. Et dobbelttrykk, eller Enter som holdes nede, åpner bare én gang.
let lnSist=['',0];
function launch(l,stille,nei){
  const n=snNavn(l);if(erSide(l)){location.hash=l.u.slice(5);return true}if(erGjor(l)){if(!stille)adSnarvei();return gjrKjor(l)}if(demo&&stille)return true;
  if(demo)return say(`In the app on your PC, ${n} would open now.`),true;if(!okUrl(l.u))return say(`${n} has an address that can’t be opened.`),false;
  // Et dobbelttrykk på et spill, og et spill som ikke kan startes, telles ikke.
  if(/^spill:/.test(l.u)){const{id}=medNavn(l.u.slice(6)),t=START.get(id),g=startLenke(l,nei);if(g&&!stille&&START.get(id)!==t)adSnarvei();return g}
  if(erBorte(l))return say(`${n} isn’t on this PC any more.`),false;
  const nå=Date.now(),igjen=lnSist[0]===l.u&&Math.abs(nå-lnSist[1])<900;lnSist=[l.u,nå];if(igjen)return true;if(!stille)adSnarvei();
  const[c,a]=/^http/i.test(l.u)?['rundll32.exe',['url.dll,FileProtocolHandler',l.u]]:['explorer.exe',[l.u.startsWith('app:')?'shell:AppsFolder\\'+(snStart(l)?.id||l.u.slice(4)):l.u]];
  desk.childProcess.spawn(c,a).on('error',e=>{lnSist=['',0];const t=lnFeil(n,e,l.u);say(t);nei?.(t)});return true;
}
