// Datoen på spill du følger: Steam vinner over Wikidata, en dag som er over er aldri en flytting, og en ny dato må ses to ganger. Kjør etter build.py: node side/slippdato-test.js
const fs=require('fs'),felles=fs.readFileSync(__dirname+'/neste-test.js','utf8'),i=felles.indexOf("\n{const p=await ko({ko:['Hades II','Valheim','Finnes ikke']});"),AsyncF=Object.getPrototypeOf(async()=>{}).constructor;
const kode=new Function('require','__dirname',felles.slice(0,i)+'\n`;return kode')(require,__dirname)+String.raw`
const F='Fable',FABLE={id:'f',n:F,q:'Q944752',s:'2769570',d:'2027-02-23'},SK='slipp:'+JSON.stringify([{q:'',s:'2769570'}]),WK='slipp:'+JSON.stringify([{q:'Q944752',s:''}]);
const svar=(s,d)=>JSON.stringify([{q:'',s,d}]),wsvar=(q,d,s='')=>JSON.stringify([{q,s,d}]),vent=async p=>{for(let i=0;i<4;i++){await p.clock.runFor(150);await new Promise(r=>setTimeout(r,20))}};
const lag=async(x,f)=>{const p=await ko(x,f);await vent(p);p.f=async n=>(await p.data()).slipp.find(x=>x.n===(n||F));p.vars=async()=>((await p.data()).varsler||[]).filter(v=>v.t==='slipp').map(v=>v.T);p.sett=(k,v)=>p.evaluate(([k,v])=>__F[k]=v,[k,v]);
 p.dag=async()=>{await p.clock.fastForward(25*36e5);await p.clock.runFor(1000);await vent(p);await p.til('oversikt');await p.tilKo();await vent(p)};return p};
// Slik lå det hos den som fikk varselet
{const p=await lag({slipp:[{...FABLE,d:'2007-12-04',f:'2027-02-23',fd:'2026-12-26'}],slippT:NAA-36e5,kosett:{t:NAA-3*DAG,g:[],d:{f:'2007-12-04'}},varsler:[{id:'slippf2007-12-04',t:'slipp',T:'Fable moved to 4 December 2007',s:'The date was 23 February 2027',n:F,at:NAA-36e5,l:false,a:1},{id:'annet',t:'slipp',T:'Annet moved to 2028',s:'',n:'Annet',at:NAA-36e5,l:false,a:1}]},{[SK]:svar('2769570','2027-02-23')});
 const x=await p.f(),v=await p.v();ok('den gale datoen er rettet tilbake',x.d==='2027-02-23'&&!x.f&&!x.fd,x);ok('varselet er borte, de andre står',(await p.vars()).join()==='Annet moved to 2028',await p.vars());ok('Up next viser den riktige, og sier ikke at noe er flyttet',/\d+ days\s*Fable\s*Tuesday 23 February 2027/.test(v)&&!/2007|moved to|Moved from/.test(v),v);await p.close()}
// #354: forsvinner raden fra listen på Steam etter «Use it», setter Undo den tilbake med din egen dato
{const linje=fs.readFileSync(__dirname+'/kommer.js','utf8').split('\n').find(l=>/^\s*slippbruk:/.test(l)),f=new Function('store','let undone;const slippMed=id=>store.slipp.find(x=>x.id===id),save=()=>{},draw=save,say=save,slippTekst=String;const D={'+linje+'};D.slippbruk("f");return()=>undone()'),lagS=()=>({slipp:[{...FABLE,w:'o',e:1,d:'2027-08-01',sd:'2027-08-12',f:'',fd:''}]});
 let S=lagS(),u=f(S);const byttet=S.slipp[0].d;S.slipp=[{id:'ny'}];u();const x=S.slipp.find(x=>x.id==='f');ok('Undo gir raden og din dato tilbake (#354)',byttet==='2027-08-12'&&S.slipp.length===2&&x?.d==='2027-08-01'&&x.e===1,S);
 S=lagS();u=f(S);S.slipp[0]={...S.slipp[0],w2:'f'};u();ok('og det som er kommet til, blir stående',S.slipp.length===1&&S.slipp[0].w2==='f'&&S.slipp[0].d==='2027-08-01',S)}
// En ekte flytting blir stående
{const p=await lag({slipp:[{...FABLE,f:'2026-12-10',fd:'2026-12-05'}],slippT:NAA},{});const x=await p.f();ok('en ekte flytting er urørt',x.d==='2027-02-23'&&x.f==='2026-12-10',x);await p.close()}
// Steam og Wikidata er uenige
{const p=await lag({slipp:[FABLE]},{[SK]:svar('2769570','2027-02-23'),[WK]:wsvar('Q944752','2007-12-04')});await p.dag();await p.dag();ok('Steam vet dagen: Wikidata spørres ikke, og datoen står',(await p.f()).d==='2027-02-23'&&!(await p.vars()).length,await p.f());
 await p.sett(SK,svar('2769570',''));await p.dag();await p.dag();await p.dag();ok('Steam uten dato: en gammel dag fra Wikidata brukes aldri',!/2007/.test(JSON.stringify(await p.f()))&&!(await p.vars()).length,await p.f());await p.close()}
// To lesinger
{const p=await lag({slipp:[FABLE]},{[SK]:svar('2769570','2027-03-30')});let x=await p.f();ok('første lesing: den gamle datoen står, uten varsel',x.d==='2027-02-23'&&x.v==='2027-03-30'&&!(await p.vars()).length,x);await p.dag();x=await p.f();ok('andre lesing: ett varsel',x.d==='2027-03-30'&&x.f==='2027-02-23'&&!x.v&&(await p.vars()).join()==='Fable moved to 30 March 2027',[x,await p.vars()]);await p.dag();ok('og bare ett',(await p.vars()).length===1);
 await p.sett(SK,svar('2769570','2027-06-01'));await p.dag();await p.sett(SK,svar('2769570','2027-03-30'));await p.dag();x=await p.f();ok('en dato som bare ble sett én gang, glemmes',x.d==='2027-03-30'&&!x.v&&(await p.vars()).length===1,x);await p.close()}
// En nærmere dato er ikke en flytting
{const p=await lag({slipp:[{...FABLE,d:'2027-Q1'}]},{[SK]:svar('2769570','2027'),[WK]:wsvar('Q944752','2027-03-12')});const x=await p.f();ok('Wikidata kan fylle inn dagen når den passer med Steam',x.d==='2027-03-12'&&!x.f&&!(await p.vars()).length,x);await p.close()}
{const p=await lag({slipp:[{...FABLE,d:'2027-02'}]},{[SK]:svar('2769570','2027-02'),[WK]:'!NETT: nett'});ok('svarer ikke Wikidata, blir datoen stående',(await p.f()).d==='2027-02');await p.close()}
// Kommer det ut før tiden
{const p=await lag({slipp:[FABLE]},{[SK]:svar('2769570','2026-12-25')});await p.dag();const v=await p.v();ok('ute før tiden: står som ute, uten «moved to»',(await p.f()).d==='2026-12-25'&&!(await p.f()).f&&!(await p.vars()).length&&/Came out on 25 December/.test(v)&&!/moved to/i.test(v),v);await p.close()}
// Bare Wikidata
{const W='slipp:'+JSON.stringify([{q:'Q5',s:''}]),p=await lag({slipp:[{id:'w',n:'Bare wiki',q:'Q5',s:'',d:'2027-05-01'}]},{[W]:wsvar('Q5','2004-09-14','77')});await p.dag();let x=await p.f('Bare wiki');ok('et eldre spill med samme navn: verken datoen eller nummeret tas inn',x.d==='2027-05-01'&&!x.s,x);await p.sett(W,wsvar('Q5','2027-08-01'));await p.dag();await p.dag();ok('men en ny dato fram i tid gjelder',(await p.f('Bare wiki')).d==='2027-08-01'&&(await p.vars()).length===1,await p.f('Bare wiki'));await p.close()}
// Din egen dato
{const p=await lag({slipp:[{...FABLE,d:'2027-04-01',e:1}]},{[SK]:svar('2769570','2027-02-23')});const v=await p.v();ok('din egen dato står, og kilden er Steam',(await p.f()).d==='2027-04-01'&&/Steam says 23 February 2027/.test(v),v);await p.close()}
// Ødelagte felt
{const p=await lag({slipp:[{...FABLE,v:7,vt:'x',fd:3,f:'2027-01-01'}],varsler:[null],slippT:NAA},{});ok('ødelagte felt rydder seg',(await p.f()).d==='2027-02-23'&&(await p.f()).v===undefined,await p.f());await p.close()}
ok('ingen feil på siden',!errs.length,errs.join('\n'));console.log(pass,'ok',fail,'feil');await b.close();process.exit(fail?1:0)`;
new AsyncF('require','__dirname','process',kode)(require,__dirname,process).catch(e=>{console.error(e);process.exit(1)});
