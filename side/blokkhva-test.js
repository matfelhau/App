// Linjen i blokkene i PC time, Calendar, som sier hva du gjorde. Alt er funnet på. Kjør etter build.py: node side/blokkhva-test.js
const kilde=require('fs').readFileSync(__dirname+'/pcdogn-test.js','utf8'),AsyncF=Object.getPrototypeOf(async()=>{}).constructor,SR='Honkai: Star Rail';
const kode=kilde.slice(0,kilde.indexOf('await Promise.all([')).replace('{[FIL.replace','{...XF,[FIL.replace').replace('{__own:1,','{__own:1,...XF,').replace('const APPS={','const APPS={"Honkai: Star Rail":{c:"Spill"},Spotify:{c:"Musikk"},ChatGPT:{c:"AI"},')+`
const C=n=>'c'+String(n).repeat(36).slice(0,36),X=n=>'x'+String(n).repeat(36).slice(0,36);
const D=mange(20,k=>k?VANLIG(k):{Claude:[h(8),h(9,30)],Spotify:[h(9,35),h(10,30)],ChatGPT:[h(10,40),h(11)],Alfa:[h(11,10),h(13)],[SR]:[h(13,10),h(14,40)],Beta:[h(15),h(16)],Brave:[h(16,10),h(17)]}),d0=D[dag(0)];
d0.ai=[C(1),C(2),X(3)];d0.ak={[C(1)]:['c','Hagen',T(0,h(8)),T(0,h(9))],[C(2)]:['c','Boka',T(0,h(9)),T(0,h(9,20))],[X(3)]:['x','Hemmelig plan',T(0,h(10,40)),T(0,h(11))]};d0.akt={[C(1)]:[h(8),h(8,50)],[C(2)]:[h(9),h(9,20)],[X(3)]:[h(10,40),h(10,43)]};
d0.ly=[0,h(9,35),600,1,h(9,46),1200,2,h(10,7),900];
const sess=[okt('Alfa',T(0,h(11,10)),T(0,h(13))),okt(SR,T(0,h(13,10)),T(0,h(14,40))),okt('Beta',T(0,h(15)),T(0,h(16)))];sess[0].k='Boss <b>run';
const K=(id,a,b,x)=>({id,n:SR,s:T(0,a),e:T(0,b),t:0,lag:[],angrep:[],skade:0,sp:null,av:null,res:null,...x});
const DX=x=>data(structuredClone(D),sess,{lytt:[['En','Fjell',600,''],['To','Elv <i>',1200,''],['Tre','Elv <i>',900,'']],dagrunde:{h:[[T(0,h(15)),T(0,h(15,50)),[['Beta',50]]]]},...x});
XF['lestkamper:']=JSON.stringify({kamper:[K('a1',h(13,20),h(13,24),{sted:'Calyx'}),K('a2',h(13,30),h(13,45),{modus:'Memory of Chaos'}),K('a3',h(18),h(19),{modus:'Pure Fiction'})],folk:{}});
const blokker=p=>p.locator('.pkd >> nth=5 >> .pkb').evaluateAll(E=>Object.fromEntries(E.map(e=>[e.querySelector('b')?.textContent||e.dataset.tip.split('\\n')[0],[e.querySelector('em')?.textContent||'',e.scrollHeight<=e.clientHeight+1,!!e.querySelector('i')]])));
{const p=await apne(DX(),1400,1);await p.fane('pckal');await p.vent(1500);const B=await blokker(p),t=n=>B[n]?.[0];
 ok('Claude viser prosjektet det var mest av',t('Claude')==='Hagen',B);ok('Spotify viser artisten du hørte mest på, som ren tekst',t('Spotify')==='Elv <i>'&&!B.Spotify[2],B);
 ok('merkelappen din går foran',t('Alfa')==='Boss <b>run',B);ok('kampen du brukte mest tid på, og ingen fra en annen tid',t(SR)==='Memory of Chaos',B);ok('dailies fra Daily run',t('Beta')==='Dailies',B);ok('tre minutter er for lite til å si et prosjekt, og nettleseren sier ingenting',!t('ChatGPT')&&t('Brave')==='',B);ok('linjen får plass i blokken',Object.values(B).every(x=>x[1]),B);
 await p.locator('.pkb',{hasText:'Spotify'}).first().click();await p.vent();ok('og den står i ruten ved trykk',/Most heard\\s?Elv <i>/.test(await p.t('.pkx')),await p.t('.pkx'));await p.keyboard.press('Escape');await p.vent();
 await p.locator('.pkb',{hasText:'Claude'}).first().click();await p.vent();ok('prosjektet i ruten',/Project\\s?Hagen/.test(await p.t('.pkx')),await p.t('.pkx'));if(BILD)await p.screenshot({path:BILD+'/blokkhva.png'});await p.keyboard.press('Escape');
 for(const w of[1000,820,420]){await p.setViewportSize({width:w,height:1300});await p.evaluate(()=>dispatchEvent(new Event('resize')));await p.vent();ok('får plass ved '+w,await p.bred()&&Object.values(await blokker(p)).every(x=>x[1]),await blokker(p))}await p.context().close()}
{const p=await apne(DX({skjulte:['Hagen']}),1400,1);await p.fane('pckal');await p.vent(900);const B=await blokker(p);ok('et skjult navn står aldri på siden',B.Claude&&!/Hagen/.test(await p.evaluate(()=>document.querySelector('#view').innerHTML)),B);await p.context().close()}
{const p=await apne(data(mange(20,VANLIG)),1400,1);await p.fane('pckal');await p.vent(900);ok('vet MAYA ikke noe, er blokken som før',await p.locator('.pkb.spl').count()>3&&!await p.locator('.pkb em').count());await p.context().close()}
ok('ingen feil på siden',!errs.length,errs);await b.close();console.log(pass,'ok',feil,'feil');process.exit(feil?1:0)})().catch(e=>{console.log('FAIL',e);process.exit(1)});
`;
new AsyncF('require','__dirname','process','SR','XF',kode)(require,__dirname,process,SR,{});
