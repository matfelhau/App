// Med «mindre bevegelse» i Windows skal ingenting i MAYA røre seg. Går gjennom hver side og underside, trykker på alt som kan trykkes, og åpner og lukker det som kommer fram. Spill starter og slutter.
// Fanger animate(), animasjoner og overganger i CSS-en (også ::before, ::backdrop og de andre pseudo-elementene), toningen mellom lyst og mørkt, myk rulling, og det som tegnes bilde for bilde. Kopier som toner ut, skal ikke bli liggende.
// Kjør etter build.py: node side/rolig-test.js [bredde] [side,side]. Med BEVEG=1 er bevegelsene på, og da viser den hva som ble funnet, så du ser at den finner noe.
const fs=require('fs'),vk=require('./testhjelp.js').les('veiene-test.js'),sp=require('./testhjelp.js').les('spillsider-test.js'),AsyncF=Object.getPrototypeOf(async()=>{}).constructor;
const bytt=(s,a,b)=>{if(!s.includes(a))throw Error('oppsettet i veiene-test.js er endret: '+a);return s.replace(a,()=>b)};
// Dataene er de i spillsider-test.js. Klokka går her som vanlig, og bevegelsene gjøres ikke ferdige på forhånd.
let start=vk.slice(0,vk.indexOf('\n',vk.indexOf('const lukk='))+1);start=bytt(start,"require('./testhjelp.js').rolig(p);await p.clock.install({time:NÅ});",'await p.addInitScript(SPION);await p.clock.install({time:NÅ});');start=bytt(start,'await p.clock.runFor(n);await new Promise(r=>setTimeout(r,8))','await new Promise(r=>setTimeout(r,n))');if(process.env.BEVEG)start=bytt(start,"reducedMotion:'reduce'","reducedMotion:'no-preference'");
const data=sp.slice(sp.indexOf('const svg='),sp.indexOf('\nconst spill=n=>'));
const SPION=`(${()=>{
  const B=window.__B=[];window.__merke='start';const navn=e=>e?.tagName?e.tagName.toLowerCase()+(e.id?'#'+e.id:'')+'.'+String(e.className?.baseVal??e.className).trim().split(/\s+/).slice(0,3).join('.'):String(e),inn=(k,e,x)=>B.push([window.__merke,k,navn(e),x]);
  const A=Element.prototype.animate;Element.prototype.animate=function(k,o){const d=typeof o==='number'?o:(o?.duration||0)+(o?.delay||0);if(d>1)inn('animate',this,d+' ms '+(o?.pseudoElement||''));return A.apply(this,arguments)};
  // .lvt og .ntid teller sekunder i trinn. Det er tallet som endrer seg, ikke noe som beveger seg.
  addEventListener('animationstart',e=>{if(!/^lv(t|ned)$/.test(e.animationName))inn('animasjon',e.target,e.animationName+e.pseudoElement)},true);addEventListener('transitionrun',e=>inn('overgang',e.target,e.propertyName+e.pseudoElement),true);
  for(const P of[Element.prototype,window])for(const n of['scrollTo','scrollBy','scroll','scrollIntoView']){const g=P[n];if(g)P[n]=function(o){if(o?.behavior==='smooth')inn('myk rulling',this===window?document.documentElement:this,n);return g.apply(this,arguments)}}
  const v=document.startViewTransition;if(v)document.startViewTransition=function(...x){inn('toning av siden',document.body,'');return v.apply(this,x)};
  // Det samme på det samme elementet sju ganger, med høyst to bilder imellom, er en bevegelse. Trykkene her kommer sjeldnere enn det.
  const R=new WeakMap;let bilde=0;const tell=(e,n)=>{if(!e)return;let M=R.get(e);if(!M)R.set(e,M={});const S=M[n]||={b:[]};if(S.b.at(-1)<bilde-2)S.b=[];if(S.b.at(-1)!==bilde)S.b.push(bilde);if(S.b.length>=7&&S.m!==window.__merke){S.m=window.__merke;inn('bilde for bilde',e,n)}},g=()=>{bilde++;requestAnimationFrame(g);for(const a of document.getAnimations())if(!sett.has(a)){sett.add(a);const t=a.effect?.getComputedTiming();if(t&&t.endTime>1&&!/^lv(t|ned)$/.test(a.animationName))inn('går nå',a.effect.target,(a.animationName||a.transitionProperty||a.id)+(a.effect.pseudoElement||''))}},sett=new WeakSet;g();
  const C=CanvasRenderingContext2D.prototype,c=C.clearRect;C.clearRect=function(...a){tell(this.canvas,'tegning');return c.apply(this,a)};
  new MutationObserver(M=>{for(const m of M)tell(m.target.nodeType===1?m.target:m.target.parentElement,m.attributeName||m.type)}).observe(document,{subtree:true,attributes:true,childList:true,characterData:true,attributeFilter:['style','d','transform','viewBox','cx','cy','x','y','width','height']});
}})()`;
async function proven(){
const W=+process.argv[2]||1400,KOPI='.glplate,.glut,.glreise,.glbak,.glvalgt,.glrull,.gllive,.frut,.kzbytt,.sipb,.sipg,.plut',und=(s,d,K)=>K.split(' ').map(k=>s+'~'+d+'~'+k);
// side~knapp~valg er en underside. Siden åpnes, og så gjør den det knappen gjør.
const ALLE=process.argv[3]?.split(',')||['oversikt','next','uka','snart','kalender','spill','spill/Valheim','spill/Hades%20II','samlekort','jakten','milepaeler','veien','progkort','albumet','ferdig','pc-tid','musikk','snarveier','gacha','spending','wishlist','events','torn','ytelse','graf','graf/ny','prest','innstillinger','versjoner','utenom','lest','clips','clips/screenshots','klippvis/klipp001','kveld/2026-12-26','okt','hylle/h1',
  ...und('spill','sfane','bib ko tid'),'okter',...und('okter','oktvis2','mnd aar lengst vaner alle'),...und('challenges','fane','alt market league norge boss krig fantasy'),...und('pc-tid','pcfane','pckal pcdogn kapplop'),...und('musikk','msfane','muart musang musjang muhist mulister'),...und('ai','aifane','ainaa aipro aitid'),...und('to','cmvis','spill mnd dato'),'stats',...und('stats','alsfane','games music pc'),...und('spill/Valheim','sgfane','okter hist bilder prest om')];
b=await chromium.launch();const funn=new Map,igjen=new Set,trykt=new Map,borte=[];let sider=0;
const ta=async p=>{for(const[m,...x]of await p.evaluate(()=>__B.splice(0))){const k=x.join(' | ');if(!funn.has(k))funn.set(k,m)}};
const gaa=async(p,s)=>{const[h,d,k]=s.split('~');await p.evaluate(([h,s])=>{__merke='til '+s;location.hash=h},[h,s]);await p.vent(d?200:350);if(d){if(!await p.e(`(has(DO,'${d}')&&(DO['${d}'](${JSON.stringify(k)}),true))`))borte.push(s);await p.vent(250)}await ta(p)};
// Hver slags knapp trykkes på to ganger, faner og visninger opptil seks. Er noe åpent, trykkes det der først, og så lukkes det.
const neste=p=>p.evaluate(T=>{
  T=new Map(T);const opp=document.querySelector('dialog[open]')||document.querySelector('#smeny,#mpop,#bfil'),syn=e=>e.getClientRects().length&&!e.disabled&&!e.closest('[inert]')&&getComputedStyle(e).visibility!=='hidden',K=e=>(e.dataset.do||e.id||e.getAttribute('class')||e.textContent.trim().slice(0,20))+(e.closest('#smeny')?'|'+e.textContent.trim().slice(0,20):'');
  const e=[...(opp||document).querySelectorAll('button,[data-do],summary,input[type=checkbox],[role=button]')].filter(syn).find(e=>{const k=K(e);return!/lukkapp|avslutt|omstart|reload|install/i.test(k)&&(T.get(k)||0)<(/fane|vis/.test(k)?6:2)&&!T.has(k+'#'+(e.dataset.id||''))});
  if(!e){if(!opp)return null;if(opp.close)opp.close();else{document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}));opp.id==='smeny'&&opp.remove()}return[]}
  const k=K(e),id=e.dataset.id||'';__merke=__merke.split(' › ')[0]+' › '+k+' '+id.slice(0,20);e.click?e.click():e.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true}));return[k,k+'#'+id]},[...trykt]);
const ko=[...ALLE];await Promise.all([0,1,2].map(async()=>{let p=await lag(W);for(let s;s=ko.shift();)try{
  await gaa(p,s);sider++;for(let i=0;i<170;i++){const k=await neste(p);if(!k)break;for(const x of k)trykt.set(x,(trykt.get(x)||0)+1);await p.vent(90);await ta(p);
    if(await p.evaluate(q=>(window.__K=[...document.querySelectorAll(q)]).length,KOPI)){await p.vent(600);const e=await p.evaluate(()=>__K.filter(e=>e.isConnected).map(e=>e.className).join());if(e)igjen.add(await p.evaluate(()=>__merke)+': '+e)}
    if(k.length&&await p.evaluate(h=>decodeURIComponent(location.hash.slice(1))!==decodeURIComponent(h)&&!document.querySelector('dialog[open],#smeny'),s.split('~')[0]))await gaa(p,s)}
  await p.evaluate(()=>document.querySelector('dialog[open]')?.close());require('./testhjelp.js').framme(s);
  }catch(e){ok('gikk gjennom '+s,false,e.message);await p.context().close().catch(()=>{});p=await lag(W)}
  for(const s of['oversikt','spill/Valheim','okter'])if(!process.argv[3]){await gaa(p,s);for(const d of['Valheim','Hades II','Chrome']){await p.evaluate(d=>{__merke='spillet er '+d;__send({k:'t',n:d.toLowerCase(),p:'',d,t:'',i:0})},d);await p.vent(700);await ta(p)}}
  await p.context().close()}));
const L=[...funn].map(([k,m])=>k+' ['+m+']').sort();if(process.env.BEVEG)console.log(L.join('\n'));
ok('ingenting beveger seg',!L.length||process.env.BEVEG,L);ok('kontroll: med bevegelser på finner den mye',!process.env.BEVEG||L.length>20,L.length);ok('ingen kopier blir liggende',!igjen.size,[...igjen]);ok('alle undersidene finnes',!borte.length,borte);ok('og det ble trykket på nok',process.argv[3]||sider===ALLE.length&&trykt.size>500,[sider,trykt.size]);
console.log(`     ${sider} sider, ${trykt.size} trykk`);await b.close();fs.unlinkSync(HTML);console.log(pass+' ok '+feil+' feil');process.exit(feil?1:0);
}
const t=proven.toString();new AsyncF('require','__dirname','process','console','SPION',start+data+'\n'+t.slice(t.indexOf('{')+1,-1))(require,__dirname,process,console,SPION).catch(e=>{console.error(e);process.exit(1)});
