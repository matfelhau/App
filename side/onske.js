/* Ønskelisten på Steam, hentet med din egen nøkkel når du trykker. Settes inn foran start.js av build.py. */
// Listen ligger bare i minnet. ONSKE er {liste:[[id, navn, dato]]}, {velg:[konto]}, {feil} eller null mens den hentes.
const ONSKEMAKS=100;let onskePaa=false,ONSKE=null,onskeQ='',onskeKonto='';
async function hentOnske(valg=onskeKonto){
  ONSKE=null;draw();if(demo){ONSKE={feil:'demo'};return draw()}
  try{const r=JSON.parse(await desk.fs.readFile('steamonske:'+valg,'utf8'));if(Array.isArray(r.velg))ONSKE={velg:r.velg.map(String)};else{onskeKonto=valg;ONSKE={liste:(Array.isArray(r.liste)?r.liste:[]).filter(x=>/^\d{1,10}$/.test(x?.[0])&&typeof x[1]==='string'&&x[1]).map(([i,n,d])=>[i,n,DATO.test(d)?d:''])}}}
  catch(e){ONSKE={feil:/STEAM: (\w+)/.exec(e.message)?.[1]||'svar'}}if(onskePaa)draw();
}
const onskeKnapp=()=>sjekkNokkel()?'<button class="bt" data-do="onske">Steam wishlist</button>':'';
function onskeRader(){
  const q=onskeQ.trim().toLowerCase(),A=ONSKE.liste.filter(r=>!q||r[1].toLowerCase().includes(q)||nesten(q,r[1])),B=bibliotek(),har=new Map(B.flatMap(x=>[...navnene(x),...x.k.filter(e=>e.b==='Steam').map(e=>'#'+e.id)].map(k=>[k,x])));
  return A.slice(0,ONSKEMAKS).map(([id,n,d])=>{
    const y=har.get('#'+id)||har.get(likt(n)),f=(store.slipp||[]).find(s=>s.s===id||likt(s.n)===likt(n)),x={id:'k:'+n,n,m:'',k:[],v:null,s:'ikke',gb:0,min:0,sist:0,sa:id},ute=d.length===10&&until(d)<=0,i=iKo(x);VIST.set(x.id,x);
    const h=y?`<b class="m">${y.v?.b&&y.v.b!=='Steam'?`On ${y.v.b}`:'In your Library'}</b>`:i>=0?`<b class="m">${iLater(x)?'In Later':'In your queue'}</b>`:ute?`<button class="bt" data-do="onskeko" data-id="${id}" aria-label="Add ${esc(n)} to your queue">Add to queue</button>`:f?`<b class="m onf">${ic('check')}Following</b>`:`<button class="bt" data-do="onskefolg" data-id="${id}" aria-label="Follow ${esc(n)}">Follow</button>`;
    return`<div class="krad kfor ${y?'har':''}">${spillPynt(x)}<span><b class="el">${esc(n)}</b><span class="m el">${ute?'Out now':esc(slippTekst(d,true))}</span></span>${h}</div>`}).join('')+(A.length>ONSKEMAKS?`<p class="m">The first ${ONSKEMAKS} of ${nf(A.length)}. Search to find the rest.</p>`:!A.length?'<p class="m">No game with that name on your wishlist.</p>':'');
}
function onskeFelt(){
  const L=ONSKE?.liste,F=ONSKE?.feil,lukk='<button class="bt" data-do="onskelukk">Close</button>';
  const inn=!ONSKE?'<p class="m" role="status">Asking Steam …</p>':ONSKE.velg?`<p class="m">Which account is yours?</p><div class="ctl onk">${ONSKE.velg.map((n,i)=>`<button class="bt" data-do="onskekonto" data-id="${i}">${esc(n)}</button>`).join('')}</div>`:F==='privat'?'<p>Your wishlist is private on Steam.</p><p class="m">Open Steam, go to your profile, Edit profile, Privacy settings, and set Game details to Public. Then try again.</p><div class="ctl onk"><button class="bt" data-do="onskeaapne">Open Steam’s page</button><button class="bt" data-do="onske">Try again</button></div>':F==='demo'?'<p class="m">Available in the app on your PC.</p>':F?`<p class="m">${esc(steamFeil({message:'STEAM: '+F}))}</p><div class="ctl onk"><button class="bt" data-do="onske">Try again</button></div>`:!L.length?'<p class="m">Your Steam wishlist is empty.</p>':`<div class="kliste" id="onl">${onskeRader()}</div>`;
  return`<section>${hdr('Your Steam wishlist',L?.length?`${fl(L.length,'game')}. Games that are not out go to Coming soon, the rest to your queue`:'',`<div class="ctl">${L?.length>8?`<label class="kso">${ic('search')}<input class="in" id="onq" maxlength="60" autocomplete="off" placeholder="Find a game" aria-label="Find a game on your wishlist" value="${esc(onskeQ)}"></label>`:''}${lukk}</div>`)}${inn}</section>`;
}
document.addEventListener('input',e=>{if(e.target.id!=='onq')return;onskeQ=e.target.value;$('onl').innerHTML=onskeRader();settInn()});
const onskeRad=id=>ONSKE?.liste?.find(r=>r[0]===id);
addEventListener('hashchange',()=>{onskePaa=false});
const ONSKEDO={onske:()=>{onskePaa=true;onskeQ='';hentOnske()},onskelukk:()=>{onskePaa=false;draw()},onskekonto:i=>hentOnske(i),onskeaapne:()=>launch({n:'Steam',u:'https://steamcommunity.com/my/edit/settings'}),
  onskefolg:id=>{const r=onskeRad(id);if(r)leggSlipp({n:r[1],s:id,d:r[2]})},onskeko:id=>{const r=onskeRad(id);if(r)leggIKo(r[1],{s:id})}};
