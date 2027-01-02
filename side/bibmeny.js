/* Library: høyreklikkmenyen med undermenyer, feltene når du drar et spill, og Storage. Settes inn foran start.js av build.py. */
// Listen fra menyValg er flat, for søket bruker den slik. Her samles den i Plan, Open, On Steam og Picture and colour.
const STEAMSIDER=[['arrow-up-right','Open in Steam',''],['list','Guides','https://steamcommunity.com/app/#/guides/'],['trophy','Achievements','https://steamcommunity.com/stats/#/achievements/'],['message-circle','Community','https://steamcommunity.com/app/#'],['globe','Store page','https://store.steampowered.com/app/#/']];
const bmSteam=x=>x.k.find(e=>e.b==='Steam')?.id||steamId(x);
const bmSide=(x,id,u)=>{if(!u)return x.k.some(e=>e.b==='Steam')?iButikk({...x,v:x.k.find(e=>e.b==='Steam')}):bmSide(x,id,STEAMSIDER[4][2]);const a=u.replace('#',id);if(demo)return say('In the app on your PC, the page would open now.');launch({n:'the page',u:a})};
function menyDelt(V,x){
  const G=k=>V.filter(v=>v[3]?.g===k).map(([i,t,f,o])=>[i,o.k||t,f,o]),id=bmSteam(x),hoved=V.filter(v=>v&&!v[3]?.g),bort=hoved.filter(v=>v[0]==='eye-off'),spill=hoved.filter(v=>v[0]==='play'),bild=hoved.filter(v=>v[1]==='Picture and colour'),rest=hoved.filter(v=>!bort.includes(v)&&!spill.includes(v)&&!bild.includes(v)),
    U=[['list','Plan',G('plan').sort((a,b)=>(a[1]==='Shelf')-(b[1]==='Shelf'))],['arrow-right','Open',G('aapne')],['globe','On Steam',id?STEAMSIDER.map(([i,t,u])=>[i,t,()=>bmSide(x,id,u)]).concat(x.v?.b==='Steam'&&x.s==='ok'&&!kjorer(x)?[['check','Check files',()=>bmSjekk(x)]]:[]):[]]].filter(u=>u[2].length).map(([i,t,L])=>[i,t,null,{under:L}]),
    B=x.s==='ok'&&x.v?.b?[['trash','Uninstall',()=>lager(x.id),{fare:true}]]:[];
  if(!store.bibmeny)return[...spill,...(spill.length?[null]:[]),...rest,...U.slice(0,1),...(U.length>1?[null]:[]),...U.slice(1),...bild,null,...G('vok'),...bort,...B];
  // Med din egen rekkefølge står radene slik du har satt dem. Det som hører til stedet, som Move left, står alltid øverst.
  const u=t=>U.filter(v=>v[1]===t),fest=rest.filter(v=>['Unpin','Pin it first in Library'].includes(v[1])),ferdig=rest.filter(v=>v[1]==='Mark as finished'),K={spill,fest,ferdig,plan:u('Plan'),aapne:u('Open'),steam:u('On Steam'),bilde:bild,skjul:[...G('vok'),...bort]},d=bmSett(),mine=d.r.filter(k=>!d.b.includes(k)).flatMap(k=>K[k]);
  const L=[...rest.filter(v=>!fest.includes(v)&&!ferdig.includes(v)),...mine];
  // Er alt tatt bort, går den eneste raden til Settings, så menyen aldri er tom.
  return L.length||B.length?[...L,...(L.length&&B.length?[null]:[]),...B]:[['settings','Choose what is here',()=>{velgDel('Games');location.hash='innstillinger'}]];
}
const bmSjekk=x=>{if(demo)return say('In the app on your PC, Steam would check the files now.');desk.childProcess.spawn('rundll32.exe',['url.dll,FileProtocolHandler','steam://validate/'+x.v.id]).on('error',f=>say('Couldn’t open Steam: '+grunn(f)));say(`Steam is checking the files for ${visX(x)}. You can follow it in Steam.`)};
// Undermenyen ligger inni raden sin meny, så et trykk i den aldri lukker den store først.
let smTid=0,smPaa=null;
// Kommer menyen opp under pekeren, skal ingenting åpnes før du flytter den selv.
const smRad=(e,b)=>{if(e.pointerType!=='mouse'||!(e.movementX||e.movementY)||smPaa===b)return false;smPaa=b;clearTimeout(smTid);return true};
const smLukkUnder=m=>{smPaa=null;for(const u of m.querySelectorAll(':scope>.smu'))u.remove();for(const b of m.querySelectorAll(':scope>[aria-expanded=true]'))b.setAttribute('aria-expanded','false')};
function smUnder(m,b,L,fokus){
  clearTimeout(smTid);if(b.getAttribute('aria-expanded')==='true'){if(fokus)m.querySelector(':scope>.smu button')?.focus();return}smLukkUnder(m);const u=document.createElement('div');u.className='smu';u.setAttribute('role','menu');u.setAttribute('aria-label',b.textContent);menyRader(u,L,m);m.append(u);b.setAttribute('aria-expanded','true');
  const r=b.getBoundingClientRect(),k=m.getBoundingClientRect(),w=u.offsetWidth,h=u.offsetHeight,hoyre=k.right+w+4<=innerWidth,venstre=k.left-w-4>=0;u.style.left=(hoyre?k.right-4:venstre?k.left-w+4:Math.max(8,Math.min(k.left+18,innerWidth-w-8)))+'px';u.style.top=Math.max(8,Math.min(hoyre||venstre?r.top-7:r.bottom,innerHeight-h-8))+'px';if(fokus)u.querySelector('button')?.focus();
}
/* Feltene når du drar et spill. De ligger oppå spillet du drar, så ingen andre spill dekkes. Du må flytte pekeren litt først, ellers skjer ingenting. */
let bmStart=null;
const BMFELT=[['ko','list','Up next'],['ferdig','flag','Finished'],['skjul','eye-off','Hide'],['hylle','layers','Shelf']];
function bmFelt(k,e){
  if(!k.matches('.bib .os,.bib .blr'))return;const L=BMFELT.filter(f=>f[0]!=='hylle'||hyller().length),d=document.createElement('div');d.className='bmf'+(k.matches('.blr')?' rad':'');d.innerHTML=L.map(([i,s,t])=>`<div data-felt="${i}">${ic(s)}<span>${t}</span></div>`).join('');(k.querySelector('.osb')||k).append(d);
}
const bmNaer=e=>bmStart&&Math.hypot(e.clientX-bmStart.x,e.clientY-bmStart.y)<36;
document.addEventListener('dragstart',e=>{if(e.target.closest?.('[data-fest]'))bmStart={x:e.clientX,y:e.clientY}});
function bmSlipp(v){
  const x=v.x;if(v.k==='ko')leggIKo(x.n);else if(v.k==='ferdig')ferdigSkjema(x.n);else if(v.k==='skjul')BDO.bskjul(navnEkte(x.m||x.n));else{const H=hyller();H.length===1&&!hyPaa(H[0],x)?hyBytt(H[0].id,x,true):hyMeny(x,v.X,v.Y)}
}
/* Storage: diskene øverst, så spillene med det største først. MAYA sletter aldri noe selv, butikken gjør det og spør først. */
function lager(valgt=''){
  const L=kanFjernes().sort((a,b)=>b.gb-a.gb||a.n.localeCompare(b.n,'en')),D=(info?.disks||[]).filter(d=>d[2]>0),nå=x=>kjorer(x)?'Playing now':sistTekst(x);
  $('dlg').innerHTML=`<form id="ryf"><h2>Storage</h2><p class="m">The biggest first. The store asks before anything is deleted, and your hours stay in MAYA.</p>${plassFelt(synlige().filter(x=>x.s==='ok'))}${D.length?`<div class="bdk lgd">${D.map(d=>`<div><div><b>${esc(d[0])}</b><span class="m">${nf(d[1])} of ${nf(d[2])} GB free</span></div>${bar((1-d[1]/d[2])*100)}</div>`).join('')}</div>`:''}${L.length?`<div class="mgl" tabindex="0">${L.map(x=>`<label><input type="checkbox" value="${esc(x.id)}" ${x.id===valgt?'checked':''} ${kjorer(x)?'disabled':''}>${spillIko(x)}<span><b class="el">${esc(visX(x))}</b><span class="m">${nå(x)}, ${x.v.b}</span></span><span class="gb">${x.gb?gbTekst(x.gb):'Size not known'}</span></label>`).join('')}</div>`:empty('No installed games found.')}<div class="end"><b id="rys" class="rys"></b><button type="button" class="bt" data-do="close">Close</button><button class="bt bk" id="ryk"></button></div></form>`;
  const V=()=>[...$('ryf').querySelectorAll(':checked')].map(e=>L.find(x=>x.id===e.value)),tall=()=>{const v=V(),g=add(v.map(x=>x.gb));$('ryk').disabled=!v.length;$('ryk').textContent=g>=1?`Free up ${gbTekst(g)}`:v.length?`Uninstall ${fl(v.length,'game')}`:'Free up space';$('rys').textContent=v.length?`${fl(v.length,'game')} selected`:'Nothing selected'};$('ryf').onchange=tall;tall();
  $('ryf').onsubmit=e=>{e.preventDefault();const v=V();if(!v.length)return;box(`Uninstall ${fl(v.length,'game')}`,`<p class="m">Take them one at a time. The button opens the store, and you uninstall the game there. Check that your saves are in the cloud first.</p>${v.map(x=>fjernRad(x,`<button class="bt" data-do="fjern" data-id="${esc(x.id)}">Open ${x.v.b==='Xbox'?'Windows settings':x.v.b}</button>`)).join('')}<p class="m" id="fjs" role="status"></p>`)};
  if(!$('dlg').open)$('dlg').showModal();$('ryf').querySelector(':checked')?.scrollIntoView({block:'center'});
}
