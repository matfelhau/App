/* Spill du legger til selv, og spill i nettleseren. Settes inn foran start.js av build.py. */
// store.egne=[navn]. Spillet står i Library og kan velges alle steder et installert spill kan. Bildet ligger i store.bilder og ikonet i store.spillik, som for andre spill.
// EGNEKJENT er navnene Windows bruker på kjente spill med egen installasjon → navnet MAYA viser. Alt i GAMES er med fra før.
const EGNEKJENT=new Map([...Object.values(GAMES),'Petit Planet','Ananta','Honor of Kings','Tower of Fantasy','Duet Night Abyss','Strinova','Snowbreak: Containment Zone','Blue Protocol: Star Resonance','Azur Promilia','Chaos Zero Nightmare','Star Savior','Epic Seven','Etheria: Restart','Infinity Nikki','Ark ReCode','MONGIL: STAR DIVE','Girls’ Frontline 2: Exilium','PokeMMO','Aion 2','Lost Sword','Path to Nowhere','Once Human','Where Winds Meet','Legends of Runeterra','Teamfight Tactics'].map(n=>[likt(n),n]));for(const[a,n]of[['Overwatch','Overwatch 2'],['BrownDust2','Brown Dust 2'],['Brown Dust II','Brown Dust 2']])EGNEKJENT.set(likt(a),n);
const egneAlle=()=>Array.isArray(store.egne)?store.egne:[],egneFinn=x=>{const N=navnene(x);return egneAlle().filter(n=>N.includes(likt(n)))},egneHar=x=>egneFinn(x).length>0;
// Torn er med når det er koblet til. Skjuler du det i Library, står det skjult.
const nettMed=()=>Object.keys(NETTSPILL).filter(n=>n!=='Torn'||store.torn);
const egneMaal=(n,S,l=likt(n))=>store.samme?.[n]||S.find(k=>likt(k)===l)||S.find(k=>spsNok(k)===l)||'';
function egneLag(G,S){
  const inn=(n,u)=>{const e0=n;if(!u)n=spsFelles(n);const l=likt(n),o=egneMaal(n,S,l);if(o&&catOf(o)!=='Spill'&&has(store.apps,o))return;const X=[...G].find(([,x])=>x.m&&x.m===o||likt(x.n)===l||x.k.some(e=>likt(e.n)===l))?.[1],k={b:'',n:e0,d:'',id:'',p:'',gb:0,s:'ok',...(u?{u}:{})};
    if(X){if(!X.k.length)X.k.push(k);else if(u)X.k[0]={...X.k[0],u};return}G.set(o?'m:'+o:'l:'+l,{n:o?navnEkte(o):n,m:o,k:[k]})};
  for(const n of nettMed())inn(n,NETTSPILL[n]);for(const n of egneAlle()){if(nettSp(n)){inn(nettNavn(n),NETTSPILL[nettNavn(n)]);continue}const a=fraStart(n);inn(n);if(a){const x=[...G.values()].find(x=>x.k.some(e=>e.n===n&&!e.b&&!e.id&&!e.p&&!e.u));if(x)x.k[0]={...x.k[0],id:a.id}}}
}
function egneBort(x){
  if(venterPåFil())return;const før=egneAlle(),N=egneFinn(x);store.egne=før.filter(n=>!N.includes(n));if(!store.egne.length)delete store.egne;undone=tilFør({egne:før});save();draw();say(`${visX(x)} is removed from Library.`,true)}
// Ikonet er bildet du valgte, kuttet til en firkant, så listene ikke viser et tomt tegn.
async function egneIkon(u){const i=new Image;i.src=u;await i.decode();const s=Math.min(i.naturalWidth,i.naturalHeight),c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(i,(i.naturalWidth-s)/2,(i.naturalHeight-s)/2,s,s,0,0,64,64);return c.toDataURL('image/png')}
// Vinduet «Add a game»: skriv navnet og velg et bilde, eller hak av programmer MAYA har målt som ikke regnes som spill.
function manglerSkjema(){
  let egBilde;
  const T=new Map;for(const k of maalteDager())for(const n in store.days[k].a)if(store.days[k].a[n]>=1&&(T.get(n)||'')<k)T.set(n,k);
  const L=[...T].filter(([n])=>has(store.apps,n)&&!['Spill',HIDE].includes(catOf(n))).sort((a,b)=>b[1].localeCompare(a[1])||a[0].localeCompare(b[0],'en'));
  $('dlg').innerHTML=`<form id="mgf"><h2>Add a game</h2><div class="egn"><button type="button" class="egb" id="egb" aria-label="Choose a picture" title="Choose a picture">${ic('image')}</button><label>Name<input class="in" id="egnn" maxlength="80" autocomplete="off" spellcheck="false" placeholder="Name of the game"></label></div><p class="m" id="egs" role="status"></p>${L.length?`<h3 class="egh">Or a program you have used</h3><div class="mgl" tabindex="0">${L.map(([n,k])=>`<label><input type="checkbox" value="${esc(n)}">${ico(n)}<span><b class="el">${esc(vis(n))}</b><span class="m">Used ${lav(near(-until(k)))}</span></span></label>`).join('')}</div>`:''}<div class="end"><button type="button" class="bt" data-do="close">Cancel</button><button class="bt bk" id="mgk" disabled>Add</button></div></form>`;
  const V=()=>[...$('mgf').querySelectorAll('input:checked')].map(e=>e.value),navn=()=>$('egnn').value.replace(/\s+/g,' ').trim();
  const finnes=n=>n&&bibliotek().find(x=>navnene(x).includes(likt(n))),sjekk=()=>{const n=navn(),x=likt(n)&&finnes(n),o=likt(n)&&egneMaal(n,Object.keys(store.apps)),kollisjon=o&&has(store.apps,o)&&catOf(o)!=='Spill',a=V().length+(likt(n)&&!x&&!kollisjon?1:0);
    $('egs').textContent=x?`${visX(x)} is already in Library${skjultX(x)||(store.skjulte||[]).some(s=>navnene(x).includes(likt(s)))?', but hidden':''}.`:kollisjon?L.some(([k])=>k===o)?'Clear the name and select the program below.':'That name is in use by another program.':'';$('mgk').disabled=!a||!!x||!!kollisjon;$('mgk').textContent=a>1?`Add ${a} games`:'Add'};
  $('mgf').oninput=$('mgf').onchange=sjekk;
  const knapp=$('egb'),aktiv=()=>knapp===$('egb')&&$('dlg').open;knapp.onclick=()=>{const f=document.createElement('input');f.type='file';f.accept='image/png,image/jpeg,image/webp';f.onchange=async()=>{try{const u=await new Promise((r,j)=>{const l=new FileReader;l.onload=()=>r(l.result);l.onerror=()=>j(Error('rart'));l.readAsDataURL(f.files[0])});const ikon=await egneIkon(u);if(!aktiv())return;egBilde={u,ikon};const i=new Image;i.src=u;i.alt='';$('egb').replaceChildren(i);$('egb').setAttribute('aria-label','Change the picture');$('egb').title='Change the picture'}catch{if(aktiv())$('egs').textContent='That file isn’t a picture MAYA can read.'}};f.click()};
  $('mgf').onsubmit=async e=>{e.preventDefault();sjekk();if($('mgk').disabled||venterPåFil())return;const N=V(),n=navn(),b=egBilde&&{ikon:egBilde.ikon},foerEgne=store.egne,før=N.map(n=>[n,store.apps[n]]);
    if(n)store.egne=[...egneAlle(),n];for(const n of N)store.apps[n]={...store.apps[n],c:'Spill',u:1};const ny=N.flatMap(oktFraFoer),alt=N.length+(n?1:0);
    const E0=tilFør({egne:foerEgne});undone=()=>{if(n&&b){b.avbrutt=true;b.angre?.()}oktTilbake(ny);før.forEach(([n,a])=>{if(a)store.apps[n]=a;else delete store.apps[n]});E0()};save();$('dlg').close();draw();say(alt>1?`${fl(alt,'game')} added.`:`${n||vis(N[0])} is in Library.`,true);
    if(n&&b){const u=egBilde.u;egBilde=null;await settSpillbilde(medNavn(n),u,b)}};
  $('dlg').showModal();$('egnn').focus();
}
