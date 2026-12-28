/* ---------- Snarveier ---------- */
const okUrl=u=>/^https?:\/\/[^\s"]+$/i.test(u)||/^[a-z]:\\[^"<>|?*]*$/i.test(u)||/^app:[^"\s][^"]*$/.test(u)||/^spill:./.test(u)||/^side:[a-z-]+$/.test(u);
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
function launch(l,stille){
  if(erSide(l)){location.hash=l.u.slice(5);return}if(demo&&stille)return;
  if(demo)return say(`In the app on your PC, ${l.n} would open now.`);if(!okUrl(l.u))return say(`${l.n} has an address that can’t be opened.`);if(!stille)adSnarvei();
  if(/^spill:/.test(l.u))return startLenke(l);
  if(erBorte(l))return say(`${l.n} isn’t on this PC any more.`);
  const[c,a]=/^http/i.test(l.u)?['rundll32.exe',['url.dll,FileProtocolHandler',l.u]]:['explorer.exe',[l.u.startsWith('app:')?'shell:AppsFolder\\'+(snStart(l)?.id||l.u.slice(4)):l.u]];
  desk.childProcess.spawn(c,a).on('error',e=>say(`Couldn’t open ${l.n}: ${grunn(e)}`));
}
function linkForm(g=''){
  const G=[...new Set(store.links.map(l=>l.g).filter(Boolean))];
  $('dlg').innerHTML=`<form id="lf"><h2>New shortcut</h2><label>Program, web address or folder<input class="in" id="lu" list="sa" required placeholder="${start.length?'For example Steam':'https:// or C:\\Games'}"><datalist id="sa">${start.map(a=>`<option value="${esc(a.n)}">`).join('')}</datalist></label><label>Name, optional<input class="in" id="ln" maxlength="40"></label><label>Group, optional<input class="in" id="lg" maxlength="30" value="${esc(navnEkte(g))}" list="gr" placeholder="For example Game night"><datalist id="gr">${G.map(g=>`<option value="${esc(navnEkte(g))}">`).join('')}</datalist></label><p id="le" class="fm" role="alert" hidden></p><h3>Pages in MAYA</h3><div class="gsi">${SNSIDER().map(([k,n,i])=>`<button type="button" class="bt" data-do="nyside" data-id="${esc(k+'\n'+g)}">${ic(i)}${n}</button>`).join('')}</div><div class="end"><button type="button" class="bt" data-do="close">Cancel</button><button class="bt bk">Save</button></div></form>`;$('dlg').showModal();
  $('lf').onsubmit=e=>{e.preventDefault();const a=adresse($('lu').value.trim());if(!a){$('le').hidden=false;$('le').textContent=UGYLDIG;return}const u=a.u,n=$('ln').value.trim()||a.n,g=$('lg').value.trim();store.links.push({id:uid(),n,u,...(n!==a.n&&/^app:/.test(u)?{p:a.n}:{}),g:grpLik(g)??g});save();$('dlg').close();draw()};
}

