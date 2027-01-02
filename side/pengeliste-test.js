// Spending: «Paste a list» leser en kjøpshistorikk. Historikkene, navnene og kortene er oppdiktet. Kjør etter build.py: node side/pengeliste-test.js [mappe for bilder]
const kilde=require('fs').readFileSync(__dirname+'/veiene-test.js','utf8').replace(/\r/g,''),slutt=kilde.indexOf('\n',kilde.indexOf('const lukk='))+1,AsyncF=Object.getPrototypeOf(async()=>{}).constructor;
const kode=kilde.slice(0,slutt)+`
const A='Honkai: Star Rail',G='Genshin Impact',V='Valheim',H='Hemmelig Spill';
const S=(n,k,t,m,x={})=>({n,s:kl(k,t),e:kl(k,t)+m*6e4,m,...x});
const lag=(L,x={})=>{const days={};for(let k=40;k>=0;k--)days[dag(k)]={a:{Discord:40,Code:95},h:Array(24).fill(0),ai:[]};for(const s of L){const d=days[dag(Math.round((NÅ-s.s)/864e5))]||days[dag(0)];d.a[s.n]=(d.a[s.n]||0)+s.m}return data({days,sess:[...L].sort((a,b)=>a.s-b.s),ko:[],fullfort:[],gacha:[],pass:[],slipp:[],foer:{},apps:{Discord:{c:'Prat'},Code:{c:'Lage'},...Object.fromEntries([A,G,V,H].map(n=>[n,{c:'Spill',p:'C:\\\\g\\\\'+n.replace(/\\W/g,'')+'.exe'}]))},...x})};
const til=async(p,v)=>{await p.e("(DO.oktvis2('"+v+"'),1)");await p.vent(300)},T=(p,s)=>p.locator(s).innerText().then(t=>t.replace(/\\s+/g,' ').trim()),ut=s=>process.argv[2]&&process.argv[2]!=='alt'?process.argv[2]+'/'+s+'.png':'';
const B=async(p,s,w=1400)=>{if(ut(s)){await p.mouse.move(3,3);await p.addStyleTag({content:'#msg{display:none!important}'});await p.screenshot({path:ut(s)})}};
const plass=(p)=>p.evaluate(()=>{const M=document.querySelector('#main');return M.scrollWidth-M.clientWidth});
const synlig=p=>p.evaluate(()=>document.querySelector('#view').innerText+[...document.querySelectorAll('#view *')].map(e=>[e.ariaLabel,e.title,e.dataset.tip,e.getAttribute('alt')].join(' ')).join(' '));
b=await chromium.launch();
{const EN=\`Your Purchase History\\nDate\\tItems\\tType\\tTotal\\tWallet Change\\tWallet Balance
14 Nov, 2026\\t
Elden Ring
\\t
Purchase
Visa •••• 4242
\\t599,00 kr\\t\\t
2 Oct, 2026\\t
Marvel Rivals
500 Lattice
\\t
In-Game Purchase
Wallet
\\t109,00 kr\\t-109,00 kr\\t0,00 kr
20 Sep, 2026\\t
Hollow Knight
\\t
Refund
Visa •••• 4242
\\t149,00 kr\\t\\t
18 Sep, 2026\\t
Hollow Knight
\\t
Purchase
Visa •••• 4242
\\t149,00 kr\\t\\t
1 Aug, 2026\\t
Portal 9
Half-Life 9
Left 4 Dead 9
\\t
Purchase
PayPal kari@eksempel.no
Mastercard ending in 1881
\\t1 290,00 kr\\t\\t
3 Jul, 2026\\t
Purchased kr 100,00 Wallet Credit
\\tPurchase\\t100,00 kr\\t\\t
2 Jul, 2026\\t4 Market Transactions\\t\\t12,40 kr\\t\\t
1 Jul, 2026\\tCeleste\\tPurchase\\nVisa\\t$19.99\\t\\t
30 Jun, 2026\\tGratis ting\\tPurchase\\tFree\\t\\t\`;
 const NO=\`Dato\\tProdukter\\tType\\tTotalt
14. nov. 2026\\tElden Ring\\tKjøp\\nVisa 4242\\t599,00 kr
2. okt. 2026\\tMarvel Rivals\\n500 Lattice\\tKjøp i spillet\\nKlarna\\t109,00 kr
20. sep. 2026\\tHollow Knight\\tRefusjon\\t149,00 kr
18. sep. 2026\\tHollow Knight\\tKjøp\\t149,00 kr
3. mai 2026\\tTerraria\\tGavekjøp\\nVipps\\tkr 99,-
1. mai 2026\\t3 markedstransaksjoner\\t\\t5,00 kr\`;
 const d=lag([S(V,1,'18:00',30)]);d.apps['PAYDAY 3']={c:'Spill'};d.penger={val:'kr',kj:[{id:'f',d:'2026-04-03',n:'PAYDAY 3',t:'annet',p:'Game',b:199,k:'selv'}],ab:[]};
 const p=await apne(d,{hash:'spending',w:1400}),les=async t=>JSON.parse(await p.e('JSON.stringify(kjlLes('+JSON.stringify(t)+').map(x=>[x.d,x.n,x.p,x.b,x.hvorfor].join("|")))'));
 const E=await les(EN);ok('engelsk Steam',JSON.stringify(E)===JSON.stringify(['2026-11-14|Elden Ring|Game|599|','2026-10-02|Marvel Rivals|500 Lattice|109|','2026-09-18|Hollow Knight|Game|149|Refunded','2026-08-01|Portal 9|3 games|1290|','2026-07-01|Celeste|Game|19.99|Not in kr']),E);
 const N=await les(NO);ok('norsk Steam',JSON.stringify(N)===JSON.stringify(['2026-11-14|Elden Ring|Game|599|','2026-10-02|Marvel Rivals|500 Lattice|109|','2026-09-18|Hollow Knight|Game|149|Refunded','2026-05-03|Terraria|Game|99|']),N);
 const L=await les('2026-11-14 Elden Ring 599,00 kr\\r\\n03.04.2026;PAYDAY 3 199,00 kr\\r\\nJan 18, 2026 Rust 399 NOK\\r\\n18 Jan 2026 Celeste 4111 1111 1111 1111 1 290,00 kr\\r\\n1 Jan 2026 Ukjent 4 199,00 kr\\r\\n2 Jan 2027 Framtid 10,00 kr');
 ok('enkle linjer, og det som kan leses på to måter, må ses over',JSON.stringify(L)===JSON.stringify(['2026-11-14|Elden Ring|Game|599|','2026-04-03|PAYDAY 3|Game|199|','2026-01-18|Rust|Game|399|','2026-01-18|Celeste|Game|1290|Check the price','2026-01-01|Ukjent|Game|4199|Check the price']),L);
 ok('tull gir ingenting',(await les('hei på deg 4111 1111 1111 1111\\nVisa 4242')).length===0);
 await p.click('[data-do=pzny]');await p.vent();ok('vinduet åpner på ett kjøp',await p.locator('[data-kjl][aria-pressed=true]').innerText()==='One purchase'&&await p.locator('[data-pzs]').count()>0);const sted=()=>p.evaluate(()=>{const a=document.querySelector('#dlg .ss').getBoundingClientRect(),b=document.querySelector('#dlg h2').getBoundingClientRect();return Math.round(a.left-b.left)+','+Math.round(a.top-b.top)}),s0=await sted();
 await p.click('[data-kjl="1"]');await p.vent();ok('valget står på samme sted',await sted()===s0,[s0,await sted()]);ok('uten tekst er knappen av, og sier hvorfor',await p.getAttribute('#kjlok','data-tip')==='Paste a list first');
 const lim=t=>p.evaluate(t=>{const e=new DataTransfer;e.setData('text/plain',t);const f=document.querySelector('#kjlt');f.dispatchEvent(new ClipboardEvent('paste',{clipboardData:e,bubbles:true,cancelable:true}))},t),foer=await p.e('JSON.stringify(store)');
 await lim('3 Apr 2026\\tPAYDAY 3\\tPurchase\\t199,00 kr\\n'+EN);await p.vent();const felt=await p.inputValue('#kjlt'),alt=await p.evaluate(()=>document.querySelector('#dlg').innerHTML)+felt;
 ok('feltet viser bare dato, spill og beløp',felt.split('\\n')[0]==='14 Nov 2026\\tElden Ring\\t599,00 kr',felt);ok('kort, betalingsmåte og e-post er borte',!/visa|4242|1881|mastercard|paypal|kari|eksempel\\.no/i.test(alt));
 const R=await p.evaluate(()=>[...document.querySelectorAll('.kjll li')].map(l=>(l.querySelector('input').checked?'x':l.querySelector('input').disabled?'-':'o')+' '+l.innerText.replace(/\\s+/g,' ').trim()));
 ok('listen',JSON.stringify(R)===JSON.stringify(['x Elden Ring 14 Nov 2026 599 kr','x Marvel Rivals 500 Lattice 2 Oct 2026 109 kr','o Hollow Knight Refunded 18 Sept 2026 149 kr','x Portal 9 3 games 1 Aug 2026 1,290 kr','- Celeste Not in kr 1 Jul 2026 $19.99','o PAYDAY 3 Already added 3 Apr 2026 199 kr'])||JSON.stringify(R).replace(/Sept/,'Sep')===JSON.stringify(['x Elden Ring 14 Nov 2026 599 kr','x Marvel Rivals 500 Lattice 2 Oct 2026 109 kr','o Hollow Knight Refunded 18 Sep 2026 149 kr','x Portal 9 3 games 1 Aug 2026 1,290 kr','- Celeste Not in kr 1 Jul 2026 $19.99','o PAYDAY 3 Already added 3 Apr 2026 199 kr']),R);
 ok('knappen teller',await T(p,'#kjlok')==='Add 3 purchases');ok('ingenting er lagt inn før du trykker',await p.e('JSON.stringify(store)')===foer);await B(p,'liminn');
 await lim(EN);await p.vent();ok('det samme limt inn igjen står én gang',await p.locator('.kjll li').count()===6);await p.locator('.kjll input').nth(1).focus();await p.keyboard.press('Space');await p.vent();ok('avkryssing med tastaturet',await T(p,'#kjlok')==='Add 2 purchases');
 for(const w of[420,760,1000,1400]){await p.setViewportSize({width:w,height:900});await p.vent();ok('plass på '+w,await p.evaluate(()=>{const d=document.querySelector('#dlg');return d.scrollWidth<=d.clientWidth+1&&[...d.querySelectorAll('.kjll li')].every(l=>l.scrollWidth<=l.clientWidth+1)}));if(w<500)await B(p,'liminn-420')}
 await p.click('#kjlok');await p.vent(400);ok('bare de valgte føres',await p.e('store.penger.kj.slice(1).map(x=>[x.d,x.n,x.t,x.p,x.b,x.k].join("|")).join()')==='2026-11-14|Elden Ring|annet|Game|599|selv,2026-08-01|Portal 9|annet|3 games|1290|selv',await p.e('JSON.stringify(store.penger.kj)'));
 ok('beløp står ikke i meldingen',!/599|1,?290/.test(await p.textContent('#msg'))&&/2 purchases added/.test(await p.textContent('#msg')));await p.vent(3e3);ok('og ingenting av kortet i filen',!/4242|visa|paypal|kari/i.test(await p.e('JSON.stringify(store)')));
 await p.evaluate(()=>document.querySelector('#undo').click());await p.vent(300);ok('én Undo for alle',await p.e('store.penger.kj.length')===1);
 await p.click('[data-do=pzny]');await p.vent();await p.click('[data-kjl="1"]');await p.vent();await lim('hei 4111 1111 1111 1111');await p.vent();ok('ingenting å lese: det sies, og teksten kastes',/No purchases found/.test(await T(p,'#pze'))&&await p.inputValue('#kjlt')==='');
 await p.fill('#kjlt','5 May 2026 Terraria Visa 4242 99,00 kr');await p.locator('#kjlok').focus();await p.vent();ok('skrevet for hånd renses også',await p.inputValue('#kjlt')==='5 May 2026\\tTerraria\\t99,00 kr',await p.inputValue('#kjlt'));
 await p.click('[data-kjl=""]');await p.vent();ok('tilbake til ett kjøp',await p.locator('[data-pzs]').count()>0);ok('ingen feil',!p.feil.length,p.feil);await p.context().close()}
await b.close();fs.unlinkSync(HTML);console.log(pass+' ok '+feil+' feil');process.exit(feil?1:0);
`;new AsyncF('require','__dirname','process',kode)(require,__dirname,process).catch(e=>{console.error(e);process.exit(1)});
