/* Spending: lim inn en kjøpshistorikk, og velg hva som skal føres. Settes inn foran start.js av build.py. */
// Teksten leses bare her på PC-en. Bare dato, spill, pakke og beløp blir igjen: kort, betalingsmåte, e-post og ordrenummer kastes før noe vises, og feltet viser det som er lest. Ingenting lagres før du trykker på Add.
const KJLMND=['jan','feb','mar','apr','ma[iy]','ju[nl]','aug','sep','o[ck]t','nov','de[cs]'],KJLM='(?:'+KJLMND.join('|')+')[a-zæøå]*\\.?',KJLNR={jan:1,feb:2,mar:3,apr:4,mai:5,may:5,jun:6,jul:7,aug:8,sep:9,okt:10,oct:10,nov:11,des:12,dec:12};
const KJLDATO=new RegExp(`^(?:(?<d>\\d{1,2})\\.? (?<m>${KJLM}),? (?<y>20\\d\\d)|(?<m2>${KJLM}) (?<d2>\\d{1,2}),? (?<y2>20\\d\\d)|(?<y3>20\\d\\d)-(?<m3>\\d\\d)-(?<d3>\\d\\d)|(?<d4>\\d{1,2})[./](?<m4>\\d{1,2})[./](?<y4>20\\d\\d))(?![\\p{L}\\p{N}])`,'iu');
const KJLVAL='kr\\.?|nok|sek|dkk|isk|usd|us\\$|eur|gbp|cad|aud|jpy|pln|zł|[$€£¥₩₽]',KJLTALL='\\d{1,3}(?:[ .,]\\d{3})+(?:[.,]\\d{1,2})?|\\d+(?:[.,]\\d{1,2})?';
const KJLBEL=new RegExp(`^[-−+]?\\s*(?<v>${KJLVAL})?\\s*[-−]?(?<t>${KJLTALL})(?:,-+)?\\s*(?<w>${KJLVAL})?(?:\\s*(?:credit|kreditt))?$`,'iu'),KJLSLUTT=new RegExp(`^(?<n>.*?\\S) [-−]?(?:(?<v>${KJLVAL}) ?(?<t>${KJLTALL})|(?<t2>${KJLTALL})(?:,-+)? ?(?<w>${KJLVAL}))$`,'iu');
// Alt fra betalingsmåten og ut i en celle er borte. Det samme er e-post og lange tall.
const KJLKORT=/(?:\b(?:visa|master ?card|maestro|amex|american express|paypal|klarna|vipps|paysafecard|google pay|apple pay|skrill|bankaxept|trustly|debit card|credit card|bankkort|kredittkort)\b|[*•·x]{2,} ?\d{2,}|\b(?:ending in|slutter på|som ender på)\b|\S+@\S+|\d(?:[ -]?\d){8,}).*$/iu;
const KJLKJOP=/^(?:purchase|gift purchase|kjøp|gavekjøp|innkjøp|order|ordre|bestilling)$/i,KJLINNE=/^(?:in-?game purchase|kjøp i (?:spillet|spill)|spillkjøp|in-app purchase|kjøp i app(?:en)?)$/i,KJLRETUR=/^(?:refund(?:ed)?|refusjon|refundert|refusion|retur|returned|purchase refunded|kjøp refundert)$/i;
const KJLIKKE=/^(?:(?:\d+ )?market transactions?|(?:\d+ )?markedstransaksjon(?:er)?|conversion|konvertering|valutakonvertering)$/i,KJLPENGER=/\bwallet credit\b|\bsteam wallet\b|\blommebok|\bwallet (?:funds|top-?up)\b/i;
// «3 199,00 kr» etter et navn kan være to ting, som PAYDAY 3 til 199 eller 3199. Er navnet med tallet kjent, er det svaret. Ellers må du se over prisen.
function kjlDel(c){
  const m=KJLSLUTT.exec(c);if(!m)return[c];const g=m.groups,t=g.t||g.t2,v=g.v||g.w;if(KJLDATO.test(c)&&!g.n)return[c];const s=/^(\d{1,3}) (\d{3}(?:[.,]\d{1,2})?)$/.exec(t);
  if(g.t2&&s){const navn=`${g.n} ${s[1]}`;if(kjlKjent(navn))return[navn,`${s[2]} ${v}`];if(!kjlKjent(g.n))return[g.n,`${t} ${v}`,'?']}return[g.n,`${t} ${v}`];
}
const kjlRen=t=>t.replace(/[™®©]/g,'').replace(/\s+/g,' ').replace(KJLKORT,'').replace(/[\s,;:|(–-]+$/,'').trim();
const kjlKjent=t=>{const q=likt(kjlRen(t));return q?[...Object.keys(store.apps).filter(n=>catOf(n)==='Spill'),...Object.keys(PZPK),...pzP().kj.map(x=>x.n)].find(n=>likt(n)===q||likt(String(navnEkte(n)))===q):''};
function kjlBel(c){const m=KJLBEL.exec(c);if(!m)return null;const{t,v,w}=m.groups,val=(v||w||'').toLowerCase().replace('.','');if(!val&&!/[.,]\d\d$/.test(t))return null;const b=pzTall(t),egen=pzP().val.toLowerCase();return b===null?null:{b,ok:!val||val===egen||egen==='kr'&&val==='nok',vis:c.replace(/^[-−+]\s*|\s*(?:credit|kreditt)$/gi,'')}}
function kjlDag(c){const g=KJLDATO.exec(c)?.groups;if(!g)return null;const y=g.y||g.y2||g.y3||g.y4,m=g.m||g.m2?KJLNR[(g.m||g.m2).slice(0,3).toLowerCase()]:g.m3||g.m4,d=g.d||g.d2||g.d3||g.d4,k=`${y}-${p2(+m)}-${p2(+d)}`;return pzErDag(k)&&k<=key(Date.now())?k:''}
function kjlLes(tekst){
  const P=[];for(const l of String(tekst).slice(0,2e6).replace(/[\u00a0\u202f]/g,' ').split(/[\n\r\t]| {3,}/)){
    let c=l.trim().replace(/\s+/g,' ');if(!c)continue;const m=KJLDATO.exec(c);if(m){P.push({d:kjlDag(c),C:[]});c=c.slice(m[0].length).replace(/^[\s,;|–-]+/,'').replace(/^(?:@|kl\.?)? ?\d{1,2}[:.]\d\d(?::\d\d)?(?: ?[ap]m)?(?= |$)/i,'').trim();if(!c)continue}
    if(P.length)P.at(-1).C.push(...(kjlBel(c)?[c]:kjlDel(c)))}
  const ut=[],retur=[];
  for(const{d,C}of P){
    if(!d||C.some(c=>KJLIKKE.test(c)))continue;const bel=C.map(kjlBel).find(Boolean);if(!bel)continue;
    const i=C.findIndex(c=>KJLKJOP.test(c)||KJLINNE.test(c)||KJLRETUR.test(c)),b=C.findIndex(c=>kjlBel(c)),type=C[i]||'',R=C.some(c=>KJLRETUR.test(c)),N=C.slice(0,i<0?Math.min(b,1):Math.min(i,b<0?i:b)).map(kjlRen).filter(Boolean);if(!N.length||!bel.b||N.some(t=>KJLPENGER.test(t)))continue;
    const inne=C.some(c=>KJLINNE.test(c)),n=pzNavn(kjlKjent(N[0])||N[0]),x={d,n,t:inne?pzSlagI(n)==='topp'?'topp':'annet':'annet',p:(inne?N[1]||'In-game purchase':N.length>1?`${N.length} games`:'Game').slice(0,60),b:bel.b,hvorfor:!bel.ok?'Not in '+pzP().val:R?'Refunded':C.includes('?')?'Check the price':'',sperret:!bel.ok,vis:bel.vis};
    // En egen linje for returen hører til kjøpet før den. Står den i samme linje som kjøpet, er det kjøpet som er returnert.
    if(R&&!C.some(c=>KJLKJOP.test(c)||KJLINNE.test(c)||/^(?:purchase|kjøp) /i.test(c)))retur.push(x);else ut.push(x)}
  for(const r of retur){const x=ut.filter(x=>x.n===r.n&&x.d<=r.d&&x.hvorfor!=='Refunded').sort((a,b)=>(b.b===r.b)-(a.b===r.b)||(a.d<b.d?1:-1))[0];if(x)x.hvorfor='Refunded'}
  return ut;
}
/* ---------- Vinduet ---------- */
let kjlK=[];const kjlDato=d=>fmt(from(d),{day:'numeric',month:'short',year:'numeric'}),kjlFoert=x=>pzP().kj.some(y=>y.d===x.d&&y.b===x.b&&gsSamme(y.n,x.n));
const kjlBryter=l=>`<div class="ss" role="group" aria-label="How to add">${[['One purchase',false],['Paste a list',true]].map(([t,v])=>`<button type="button" data-kjl="${v?1:''}" aria-pressed="${v===l}">${t}</button>`).join('')}</div>`;
const kjlKoble=()=>{for(const b of $('dlg').querySelectorAll('[data-kjl]'))b.onclick=()=>{if(b.ariaPressed==='true')return;b.dataset.kjl?kjlVindu():pzSkjema();$('dlg').querySelector('[data-kjl][aria-pressed=true]').focus()}};
function kjlVindu(){
  kjlK=[];$('dlg').innerHTML=`<form id="pzf" class="pzf" novalidate><h2>Add purchases</h2>${kjlBryter(true)}<textarea class="in" id="kjlt" rows="5" spellcheck="false" autocomplete="off" aria-label="Your purchase history" placeholder="Paste your purchase history from Steam or another shop"></textarea><div id="kjlr" tabindex="-1"></div><p id="pze" class="fm" role="alert" hidden></p><div class="end"><button type="button" class="bt" data-do="close">Cancel</button><button class="bt bk" id="kjlok"></button></div>${kryss}</form>`;
  const F=$('pzf'),f=$('kjlt'),ren=()=>{f.value=kjlK.map(x=>[kjlDato(x.d),vis(x.n),x.vis].join('\t')).join('\n')},inn=t=>{
    const ny=kjlLes(t),har=x=>kjlK.some(y=>['d','n','p','b'].every(k=>y[k]===x[k]));ny.forEach(x=>{x.paa=!x.hvorfor&&!kjlFoert(x);if(!x.hvorfor&&!x.paa)x.hvorfor='Already added'});
    // Limes det samme inn to ganger, står det én gang. To like i den samme historikken er to kjøp.
    kjlK=[...kjlK,...(kjlK.length?ny.filter(x=>!har(x)):ny)].sort((a,b)=>a.d<b.d?1:a.d>b.d?-1:0);ren();kjlTegn();$('pze').hidden=!!ny.length;if(!ny.length)$('pze').textContent='No purchases found in that text.'};
  f.onpaste=e=>{e.preventDefault();inn(e.clipboardData?.getData('text/plain')||'')};f.ondrop=e=>{e.preventDefault();inn(e.dataTransfer?.getData('text/plain')||'')};
  // Det du skriver selv, leses når du er ferdig med feltet.
  f.onchange=()=>{const t=f.value;kjlK=[];if(t.trim())inn(t);else{kjlTegn();$('pze').hidden=true}};
  F.onsubmit=e=>{e.preventDefault();kjlInn()};kjlKoble();kjlTegn();if(!$('dlg').open)$('dlg').showModal();f.focus();
}
function kjlTegn(){
  $('kjlr').innerHTML=kjlK.length?`<ul class="kjll">${kjlK.map((x,i)=>`<li><label><input type="checkbox" data-kj="${i}" ${x.paa?'checked':''} ${x.sperret?'disabled':''}>${ico(x.n)}<span><b>${esc(vis(x.n))}</b>${x.p!=='Game'||x.hvorfor?`<small>${esc([x.p==='Game'?'':x.p,x.hvorfor].filter(Boolean).join(', '))}</small>`:''}</span><span class="m">${kjlDato(x.d)}</span><strong>${x.sperret?esc(x.vis):pzKr(x.b)}</strong></label></li>`).join('')}</ul>`:'';
  for(const b of $('kjlr').querySelectorAll('[data-kj]'))b.onchange=()=>{kjlK[+b.dataset.kj].paa=b.checked;kjlTall()};kjlTall();
}
function kjlTall(){const n=kjlK.filter(x=>x.paa).length,b=$('kjlok');b.textContent=n?`Add ${fl(n,'purchase')}`:'Add purchases';b.ariaDisabled=n?null:'true';n?delete b.dataset.tip:b.dataset.tip=kjlK.length?'Choose at least one':'Paste a list first'}
function kjlInn(){
  const L=kjlK.filter(x=>x.paa&&!x.sperret);if(!L.length||venterPåFil())return;const P=pzSkriv(),N=L.map(({d,n,t,p,b})=>({id:uid(),d,n,t,p,b,k:'selv'})),I=new Set(N.map(x=>x.id)),aar=pzAarNaa();P.kj.push(...N);if(!N.some(x=>pzInne(x.d)))pzTil(N[0].d);kjlK=[];$('dlg').close();
  undone=()=>{const Q=store.penger;Q.kj=Q.kj.filter(x=>!I.has(x.id));aar();glBort()};glBort();pzLagre();say(`${fl(N.length,'purchase')} added.`,true);
}
