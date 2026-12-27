/* Bildene i Library: settes på plass etter hvert som de kommer, og hentes på forhånd så de ligger på PC-en. Settes inn foran start.js av build.py. */
// Et bilde som blir ferdig, bytter ut ikonet der det står, uten at siden tegnes på nytt. Ellers måtte alle vente på det siste.
let bhT=0;const bhNytt=()=>{bhT||=setTimeout(()=>{bhT=0;bhFyll()},120)};
function bhFyll(){
  if(document.hidden)return;for(const e of document.querySelectorAll('#view .spk .bi.uten')){const k=e.closest('.spk'),x=VIST.get(k.dataset.spill);if(!x)continue;const staa=k.classList.contains('os');if(!(staa?staaBilde(x):spillBilde(x)))continue;
    const n=document.createElement('span');n.className='bi bhinn';n.dataset[staa?'stp':'pic']=x.id;e.replaceWith(n);settBilder(n.parentElement)}
}
// Hvert spill på Steam får bildene sine hentet én gang, noen om gangen, og aldri mens du spiller. De lagres av core.js.
let BHHAR=null,bhGang=false,bhVent=0;const bhHusk=()=>{try{localStorage.setItem('altmulig-bildehent',JSON.stringify([...BHHAR].slice(-5e3)))}catch{}};
async function forhent(){
  if(bhGang||!own||demo||!loaded||playing()||Date.now()<bhVent)return;if(!BHHAR){BHHAR=new Set;try{for(const k of JSON.parse(localStorage.getItem('altmulig-bildehent')))BHHAR.add(String(k))}catch{}}
  hentEide();bhGang=true;let n=0;
  try{for(const x of synlige()){const id=(steamPaa(x)||{}).id;if(!id||!/^\d{1,10}$/.test(id)||BHHAR.has(id))continue;if(playing())break;
    for(const s of['/staa',''])if(!await desk.fs.readFile(`steambilde:${id}${s}`))await desk.fs.readFile(`varebilde:${id}${s}`);BHHAR.add(id);if(++n>=4)break}
    if(n)bhHusk();else bhVent=Date.now()+6e5}catch(e){bhVent=Date.now()+3e5;if(n)bhHusk()}finally{bhGang=false}
}
// Et spill uten bilde i butikken viser et av dine egne fra spillmappen: en favoritt, ellers det nyeste. Aldri et bilde fra Windows eller Game Bar, for det kan vise hva som helst.
let bhSB=null,bhEgne=new Map;
function bhSkjerm(x,stort){
  if(!SB){hentSkjerm(3e5);return null}if(bhSB!==SB){bhSB=SB;bhEgne=new Map;for(const b of sbListe().L)if(!b.sky&&!b.gjett&&b.k!=='Windows'&&b.k!=='Game Bar'){const f=bhEgne.get(b.n);if(!f||b.f&&!f.f)bhEgne.set(b.n,b)}}
  const b=bhEgne.get(x.n);return b?bilde((stort?'egetstort:':'egetlite:')+b.id,async()=>stort?(await skBilde(b)).toDataURL('image/jpeg',.86):desk.fs.readFile('litebilde:'+b.id)):null;
}
