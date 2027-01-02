/* AI, MAYA, Ideas, Answered: alt du har svart på, hvor svaret ble gitt, og hvor langt det er kommet (Mathias valgte A 2.1.2027, natt-400: ai-svarspor). Settes inn etter minide.js av build.py.
   Svar gitt utenfor MAYA står i answered.json i det private lageret (MSV, fra program/src/minide.js). Svarene fra MAYA er idéene selv. MAYA gjetter aldri et svar. */
const MSVN=20,MSVHVOR={ideas:'Ideas page',chat:'A chat with Claude',github:'GitHub',maya:'MAYA'},MSVSV={yes:'Yes',no:'No',later:'Maybe later',a:'A',b:'B',both:'Both'},MSVST={next:['Next',1],building:['Building',2],testing:['Testing',3],out:['Out now',4],later:['Later',0]},msvJa=v=>v==='yes'||v==='a'||v==='b'||v==='both';
// msvEndr er det du har trykket Change på: kortet står der listen sto, til du svarer eller går tilbake.
let MSV=null,msvEndr=null,msvAnt=MSVN,msvSkriver=0,msvNr=0;
async function msvLes(){if(!own||demo||msvSkriver||!ideVises()||playing())return;const nr=++msvNr;try{const o=JSON.parse(await desk.fs.readFile('minsvarte:'));if(nr!==msvNr||msvSkriver||!Array.isArray(o.L))return;const L=o.L.filter(x=>x&&x.id&&x.n);if(JSON.stringify(L)===JSON.stringify(MSV))return;MSV=L;if(miVises())soft()}catch{}}
// Det samme forslaget kan være besvart begge steder. Da gjelder det nyeste svaret.
const msvMi=x=>MIL.find(y=>y.id===x.id),msvGjelder=x=>{const y=msvMi(x);return!y||!!y.s&&y.s.t<=x.t};
const msvAv=l=>(MSV||[]).filter(x=>x.v===l&&msvGjelder(x));
const msvFra=x=>{const t=MI?.T?.find(t=>t.fra===x.id);return{id:x.id,n:x.n,b:x.b,v:x.s.v,k:x.s.k,t:x.s.t,hvor:'maya',g:!t?'next':t.st==='done'?'out':t.st==='later'?'later':t.steg||(t.st==='testing'?'testing':'next'),ver:'',til:'',bilde:x.B.includes('a'),mi:true}};
const msvListe=()=>{const S=(MSV||[]).filter(x=>msvJa(x.v)&&msvGjelder(x)),har=new Set(S.map(x=>x.id));return[...S,...MIL.filter(x=>x.s&&msvJa(x.s.v)&&!har.has(x.id)).map(msvFra)].sort((a,b)=>b.t-a.t)};
const msvUte=v=>{const a=v.split('.').map(Number),b=VLOGG[0].v.split('.').map(Number);for(let i=0;i<3;i++)if(a[i]!==b[i])return a[i]<b[i];return true};
function msvStatus(x){
  // Er utgaven ikke på PC-en ennå, er det ikke ute hos deg.
  const ny=x.g==='out'&&x.ver&&!msvUte(x.ver),[t,n]=MSVST[x.g]||MSVST.next,tx=ny?`Comes in ${x.ver}`:x.g==='out'&&x.ver?`Out now in ${x.ver}`:t,f=ny?3:n;
  return`<div class="msvs" data-g="${ny?'testing':x.g}"><b>${tx}</b><i role="img" aria-label="Step ${f} of 4">${[1,2,3,4].map(i=>`<u${i<=f?' class="f"':''}></u>`).join('')}</i></div>`;
}
const msvNaar=x=>[MSVHVOR[x.hvor],x.t?aiNaarT(x.t):''].filter(Boolean).join(', ');
const msvBildet=x=>{const n=`${MIFRA}|${x.id}|a`;return x.bilde?`<button class="iqb" data-do="iqstor" data-id="${n}" data-iqb="${n}" aria-label="Show the picture in full size"></button>`:'<span class="iqb"></span>'};
// Show me finnes bare når det er ute på denne PC-en, og siden finnes.
const msvVis=x=>x.til&&(!x.ver||msvUte(x.ver))&&(has(V,x.til)||has(GAMLE,x.til));
const msvRad=x=>`<div role="listitem" data-msv="${esc(x.id)}">${msvBildet(x)}<div class="msvt"><b>${esc(x.n)}</b>${x.k?`<q>${esc(x.k)}</q>`:''}<small>${esc(msvNaar(x))}</small></div><span class="msvv">${ic('check')}${MSVSV[x.v]}</span>${msvStatus(x)}${x.g==='out'?msvVis(x)?`<a class="bt" href="#${x.til}">Show me</a>`:'<span class="msvi"></span>':`<button class="bt" data-do="${x.mi?'msvmi':'msvendre'}" data-id="${esc(x.id)}">Change</button>`}</div>`;
function msvHtml(){const L=msvListe();if(!L.length)return'<p class="mitom">Nothing answered yet.</p>';return`<div class="misv" role="list">${L.slice(0,msvAnt).map(msvRad).join('')}</div>${L.length>msvAnt?'<button class="bt msvm" data-do="msvmer">Show more</button>':''}`}
// Det du har sagt nei eller kanskje senere til utenfor MAYA, står på de samme fanene som resten.
const msvGml=x=>`<li><div><b>${esc(x.n)}</b>${x.k?`<p>“${esc(x.k)}”</p>`:x.b?`<p>${esc(x.b)}</p>`:''}</div><button class="bt" data-do="msvendre" data-id="${esc(x.id)}">Change</button></li>`;
const msvEndre=()=>`<button class="bt msvbak" data-do="msvbak">${ic('arrow-left')}Back</button>${miKort(msvEndr)}`;
async function msvSend(x,v,k){
  msvSkriver++;let s='feil';try{s=await desk.fs.writeFile('minsvar:',JSON.stringify({nytt:true,id:x.id,v,k}))}catch{}finally{msvSkriver--}
  if(s==='ok'){MI.usendt=true;miSend()}else say(s==='borte'?'It isn’t on the list any more.':ideGrunn(s));await msvLes();return s==='ok';
}
async function msvSvar(v){const x=msvEndr,k=x&&miUt(x).trim();if(!x||msvSkriver)return;if(await msvSend(x,v,k)){MIUTK.delete(x.id);if(msvEndr===x)msvEndr=null;miSiste={sv:x,t:`Your new answer to ${x.n} is saved.`}}if(miVises())draw()}
async function msvAngre(x){await msvSend(x,'','');if(miVises())draw()}
const MSVDO={msvmer:()=>{msvAnt+=MSVN;draw()},msvbak:()=>{msvEndr=null;draw()},
  msvendre:id=>{const x=(MSV||[]).find(x=>x.id===id);if(!x||miOpp)return;miSiste=null;msvEndr={id,n:x.n,b:x.b,B:x.bilde?['a']:[],v:null,s:{v:x.v,k:x.k}};draw();document.querySelector('.msvbak')?.focus({preventScroll:true})},
  // En idé du svarte på i MAYA, går tilbake til Waiting og vises der.
  msvmi:id=>{const x=MIL.find(x=>x.id===id);if(!x)return;if(x.s?.k)MIUTK.set(id,x.s.k);miSiste=null;miLagre(x,'');miListe='vent';miNr=Math.max(0,miI('vent').indexOf(x));draw()}};
addEventListener('hashchange',()=>{if(!miVises())msvEndr=null});
