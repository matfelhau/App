// Settings, Games, Each game: hvert valg lagres der det står ellers. Kjør: node side/build.py først, så node side/spillvalg-test.js
const{kjor,data}=require('./boksprove.js');
const D=()=>data({opptak:{paa:true,les:true}}),inn=async p=>{await p.gaa('innstillinger');await p.click('.idl [data-id=Games]');await p.vent();await p.click('.idd [data-id="Each game"]');await p.vent()};
const velg=async(p,n)=>{await p.click(`.evgl [data-id="${n}"]`);await p.vent()},bryt=async(p,k)=>{await p.click('#evg-'+k);await p.vent(600)},angre=async p=>{await p.e('undone()');await p.e('save(),draw()');await p.vent()};
kjor('spillvalg',[
  async({apne,ok})=>{
    const p=await apne(D(),{innen:()=>{addEventListener('DOMContentLoaded',()=>0)}});await inn(p);
    ok('rekkefølgen er den samme som når hvert spill telles for seg',await p.e("(()=>{const L=evgSpill();return L.length>2&&L.every((n,i)=>!i||maaltPaa(L[i-1])>=maaltPaa(n))&&[...maaltAlle()].every(([n,m])=>m+foer(n)===maaltPaa(n))})()"));
    ok('mest spilte øverst, og det er valgt',(await p.t('.evgl button')).startsWith('Valheim')&&await p.t('.evgl [aria-current]')==='Valheim',await p.t('.evgl button'));
    ok('uten gacha: opptak, varsler og skjul',await p.t('.evgr label')==='Record|Notifications|Hide this game',await p.t('.evgr label'));
    await velg(p,'Genshin Impact');await p.bilde('1400');
    ok('med gacha: alle radene',await p.t('.evgr label')==='Record|Read numbers from recordings|Notifications|Dailies and weeklies|Part of Daily run|Hide this game',await p.t('.evgr label'));
    await p.selectOption('#evg-opptak','okt');await p.vent(400);ok('opptaket lagres der Record per game har det',await p.e("store.opptak.spill['Genshin Impact']")==='okt');
    await p.selectOption('#evg-opptak','');await p.vent(400);ok('som resten tar valget bort',!await p.e("'Genshin Impact' in (store.opptak.spill||{})"));
    await bryt(p,'les');ok('lesing av for bare dette spillet',await p.e('JSON.stringify(store.opptak.ikkeles)')==='["Genshin Impact"]'&&await p.e("store.opptak.les!==false&&!drnLeses('Genshin Impact')"),await p.e('JSON.stringify(store.opptak)'));
    ok('og programmet får vite det',await p.evaluate(()=>window.__F['lestute:'])==='["Genshin Impact"]',await p.evaluate(()=>window.__F['lestute:']));
    await bryt(p,'les');ok('på igjen',await p.e('store.opptak.ikkeles===undefined')&&await p.evaluate(()=>window.__F['lestute:'])==='[]');
    await bryt(p,'varsel');ok('varslene av',await p.e("vsAv('Genshin Impact')")&&!await p.isChecked('#evg-varsel'));await angre(p);ok('Undo gir dem tilbake',!await p.e("vsAv('Genshin Impact')")&&await p.isChecked('#evg-varsel'));
    await bryt(p,'runde');ok('ut av Daily run',await p.e("drnErUt('Genshin Impact')")&&!await p.isChecked('#evg-runde'));await angre(p);ok('Undo setter det inn igjen',!await p.e("drnErUt('Genshin Impact')"));
    await bryt(p,'daglig');ok('av på Gacha, og Daily run sier hvorfor den er av',!await p.e("gqSpill().includes('Genshin Impact')")&&await p.isDisabled('#evg-runde')&&(await p.t('.evgr .row')).includes('Needs Dailies and weeklies'),await p.t('.evgr .row'));
    await bryt(p,'daglig');ok('og på igjen',await p.e("gqSpill().includes('Genshin Impact')")&&!await p.isDisabled('#evg-runde'));
    await bryt(p,'skjul');const l=await p.t('.evgl button');ok('skjult: navnet og bildet er borte, og bryteren står der den sto',!l.includes('Genshin')&&l.includes('Hidden game')&&await p.t('.evgr label')==='Hide this game'&&await p.isChecked('#evg-skjul')&&await p.evaluate(()=>document.activeElement.id)==='evg-skjul',[l,await p.evaluate(()=>document.activeElement.outerHTML.slice(0,200))]);
    await bryt(p,'skjul');ok('vises igjen',(await p.t('.evgl [aria-current]'))==='Genshin Impact'&&!await p.e("skjultSpill('Genshin Impact')"));
    await bryt(p,'skjul');await velg(p,'Valheim');ok('velger du et annet, er det skjulte ute av listen',!(await p.t('.evgl button')).includes('Hidden'),await p.t('.evgl button'));
    await p.focus('.evgl [aria-current]');await p.keyboard.press('ArrowDown');await p.keyboard.press('Enter');await p.vent();ok('pil ned og Enter velger det neste',await p.t('.evgl [aria-current]')==='Hades II',await p.t('.evgl [aria-current]'));
    await p.click('.idt');await p.vent();ok('tilbake til Games',await p.t('.idd h2')==='Games');
    await p.fill('#idq','each game');await p.vent();ok('søket finner raden',(await p.t('.idd .row')).includes('Each game'),await p.t('.idd .row'));
    await p.context().close()},
  async({apne,ok})=>{ // Et program fra før kjenner ikke valget
    const p=await apne(D());await p.evaluate(()=>{const w=window.desk?.fs||0;return!!w});await inn(p);await velg(p,'Genshin Impact');
    await p.e("(()=>{const s=desk.fs.writeFile.bind(desk.fs);desk.fs.writeFile=(f,t)=>f==='lestute:'?Promise.reject(Error('EPERM')):s(f,t)})()");await bryt(p,'les');
    ok('går det ikke, står bryteren på igjen',await p.isChecked('#evg-les')&&await p.e('store.opptak.ikkeles===undefined')&&(await p.evaluate(()=>document.body.innerText)).includes('Couldn’t change the reading'),await p.e('JSON.stringify(store.opptak)'));await p.context().close()},
  async({apne,ok})=>{ // Mange spill, et langt navn, et spill fra Riot, opptak av
    const x=data();x.opptak={paa:false};for(let i=0;i<30;i++)x.apps['Spill '+i+(i===3?' med et svært langt navn som ikke får plass i listen':'')]={c:'Spill'};x.apps.VALORANT={c:'Spill',p:'C:\\R\\VALORANT.exe'};
    const p=await apne(x,{mork:true});await inn(p);await velg(p,'Genshin Impact');ok('opptak av: sies på raden',await p.isDisabled('#evg-opptak')&&await p.isDisabled('#evg-les'));await p.bilde('mork');
    await p.fill('#evgq','valo');await p.vent();ok('søk i en lang liste',await p.t('.evgl button')==='VALORANT');await p.fill('#evgq','zzz');await p.vent();ok('ingen treff sies',await p.isVisible('.evgt'));
    await p.e("(store.opptak.paa=true,draw())");await p.fill('#evgq','valo');await velg(p,'VALORANT');ok('Riot er av til du slår det på',await p.inputValue('#evg-opptak')==='nei');
    for(const w of[1000,760,420]){await p.setViewportSize({width:w,height:900});await p.vent();const m=await p.evaluate(()=>[document.documentElement.scrollWidth-innerWidth,...[...document.querySelectorAll('.evgr .row>*')].map(e=>e.getBoundingClientRect().right-innerWidth)]);ok('ingenting utenfor ved '+w,Math.max(...m)<=0,m);ok('listen er en meny ved '+w,await p.isVisible('#evgsmal')&&!await p.isVisible('.evgl'));await p.bilde(w)}
    await p.selectOption('#evgsmal','Genshin Impact');await p.vent();ok('menyen bytter spill',await p.t('.evgr label').then(t=>t.includes('Daily run')));await p.context().close()},
  async({apne,ok})=>{const x=data({apps:{},sess:[],days:{},gacha:[]});const p=await apne(x);await inn(p);ok('uten spill sies det',(await p.t('.evgb')).includes('Play a game first'));await p.context().close()},
]);
