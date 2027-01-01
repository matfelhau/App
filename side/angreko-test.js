// Kjør flytting, endring av kønavn og Angre med de samme funksjonene som på siden.
const a=require('node:assert/strict'),les=n=>require('node:fs').readFileSync(__dirname+'/'+n+'.js','utf8');
const del=(n,f,t)=>{const s=les(n);return require('./testhjelp.js').utsnitt(s,f,t)};
const lag=new Function('store',`
const has=Object.hasOwn;let undone;const E={msg:{hidden:true,firstElementChild:{}}},$=id=>E[id]||={close(){},showModal(){},focus(){},select(){}};
const likt=n=>n.toLowerCase(),skjulteNavn=()=>new Set(),medNavn=n=>({n}),esc=String,visX=x=>x.n,uid=()=>'ny',save=()=>{},draw=()=>{};
const liteFeil=()=>{},beskInn=(m,t)=>{m.firstElementChild.textContent=t},msgPlass=()=>{},setTimeout=()=>0,has=Object.hasOwn;
${del('tegning','let roDag=', 'let feilet=')}
${del('innst','function tilFør(', '// Sletting beholder tomme')}
${del('ko','const koBakerst=',"\n")}
${del('kodel','function koInfoFor(','const skjulteNavn=')require('./testhjelp.js').setning(les('kodel'),'koInfoFor')}
${require('./testhjelp.js').setning(les('kodel'),'koQ')}
const koLagre=()=>koTid();
${del('kolater','const KOPLASS=',"const koOpp=")}
${del('kolater','const koOpp=',"\n")}
${del('kodel','function koFlytt(', 'const iAlltid=')}
koTid();
const nf=String,fastNavn=x=>likt(x.n),navnene=x=>[fastNavn(x)],iKo=x=>store.ko.indexOf(x.n),lengdeFor=x=>store.lengde?.[fastNavn(x)];
${del('library','const utenNavn=',"\n")}
${del('kodel','function lengdeSkjema(', '\n}')} }
${del('kodel','const iAlltid=','function alltidFelt(')}
return {koBakerst,say,msg:E.msg,angre:()=>undone,
lengde:n=>{lengdeSkjema(n);$('lt').value='30';$('lf').onsubmit({preventDefault(){}});return undone},ut:n=>{alltidUt({n});return undone},ned:n=>{koNed(n);return undone},navn:(id,n)=>{koNavn(id);$('nkn').value=n;$('nk').onsubmit({preventDefault(){}})},slett:id=>{koNavn(id);$('nkx').onclick();return undone},ny:n=>{nyKo(n);$('nkn').value='Monday';$('nkg').value='Work';$('nk').onsubmit({preventDefault(){}});return undone}}
`);
function ny(){
 const s={ko:['A','B'],koi:{a:{q:''},b:{q:'h'}},koer:[{id:'',n:'Weekdays'},{id:'h',n:'Weekend'}]};
 return {s,...lag(s)}
}
{
 const x=ny(),angre=x.ned('B');x.navn('','Monday');angre();
 a.equal(x.s.koer[0].n,'Monday');a.equal(x.s.koi.b.q,'h');a.ok(!x.s.koi.b.l)
}
{
 const x=ny(),angre=x.ned('B');x.slett('h');angre();
 a.equal(x.s.koer,undefined);a.equal(x.s.koi.b.q,'');a.ok(!x.s.koi.b.l)
}
{
 const x=ny(),angre=x.ny('B');x.navn('h','Sunday');angre();
 a.deepEqual(x.s.koer.map(k=>k.n),['Weekdays','Sunday']);a.equal(x.s.koi.b.q,'h')
}
{
 const x=ny();x.ny('A');const angre=x.slett('h');x.navn('ny','Tomorrow');angre();
 a.deepEqual(x.s.koer.map(k=>k.n),['Weekdays','Weekend','Tomorrow']);a.equal(x.s.koi.b.q,'h')
}
{
 const x=ny(),angre=x.slett('h');angre();a.equal(x.s.koer[1].n,'Weekend');a.equal(x.s.koi.b.q,'h')
}
{
 const x=ny(),angre=x.ned('B');
 x.s.koi.a.ok=777;x.s.ko.push('C');x.s.koi.c={q:'',t:12};x.s.alltid=['D'];angre();
 a.equal(x.s.koi.a.ok,777);a.deepEqual(x.s.ko,['A','B','C']);a.deepEqual(x.s.alltid,['D'])
}
{
 const x=ny();x.s.lengde={a:2,b:3};const angre=x.lengde('A');x.s.lengde.b=8;angre();
 a.deepEqual(x.s.lengde,{a:2,b:8});
 x.s.alltid=['C','D'];const tilbake=x.ut('C');x.s.alltid.push('E');tilbake();a.deepEqual(x.s.alltid,['C','D','E'])
}
{
 const s={ko:['A','B','C'],koi:{a:{},b:{},c:{}}},x=lag(s);
 x.ned('C');a.equal(x.msg.firstElementChild.textContent,'C is in Later.');a.equal(x.msg.hidden,false);
 x.koBakerst(0,'');a.deepEqual(s.ko,['B','A','C']);a.ok(s.koi.c.l);
 a.equal(x.msg.hidden,true,'Angre for Later skal bort etter sortering');a.equal(x.angre(),null);
 x.say('Other message');x.koBakerst(0,'');a.equal(x.msg.hidden,false);a.equal(x.msg.firstElementChild.textContent,'Other message')
}
console.log('OK: navn, flytting, slettet kø, ny kø og Angre');
