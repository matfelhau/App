/* Split it i New chat (Mathias valgte A 2.1.2027, natt-300: ai-dele). Settes inn foran start.js av build.py.
   Den ene AI-en leser prosjektet og foreslår deler (program/src/deling.js). Du ser og kan endre alle, og ingenting starter før du trykker Start. Navnene begynner med dlt. */
// NY.dl={st: 'les' eller 'klar', nr, k: den som leser, w, tekst: oppgaven den fikk, L: [{t, k, F, e}], apen: delen som er åpen, lite: den som nesten ikke har mer igjen}
// dltSist er det siste forslaget, så det ikke er borte om du lukker panelet. dltHar er chattene som bare leste, og de står ikke på Now.
let dltSist=null,dltHar=new Set;const DLTLAV=5,dltNavn=['','','both','all three','all four'];
const dltTa=o=>{dltHar=new Set((Array.isArray(o.D)?o.D:[]).filter(i=>beId.test(i)))};
const dltIgjen=k=>{const V=agVindu(k).filter(v=>!v[3]).map(agIgjen);return V.length?Math.min(...V):null},dltLav=k=>{const p=dltIgjen(k);return p!==null&&p<DLTLAV};
const dltMest=()=>{const c=agHoved('c'),x=agHoved('x');return c&&x&&agIgjen(x)>agIgjen(c)?'x':'c'};
const dltGjor=async o=>{try{return JSON.parse(await desk.fs.writeFile('aidel:',JSON.stringify(o)))||{st:'feil'}}catch{return{st:'feil'}}};
// Hører forslaget til et annet prosjekt, er det forbi. Kommer du tilbake til det samme, står det der.
function dltHer(){
  if(!NY||NY.k!=='b')return null;if(NY.dl&&NY.dl.w!==NY.w)NY.dl=null;if(!NY.dl&&!NY.sender&&dltSist?.w===NY.w&&dltSist.tekst===$('nyf')?.value.trim())NY.dl=dltSist;return NY.dl||null;
}
const dltNei=()=>dltLav('c')&&dltLav('x')?`Both have less than ${DLTLAV}% left`:'';
const dltHvem=(d,i)=>`<div class="dltk" role="group" aria-label="Who does it">${['c','x'].map(k=>`<button data-do="dlthvem" data-id="${i}|${k}" class="dlt${k}" aria-pressed="${d.k===k}" aria-label="${AGN[k]}" title="${AGN[k]}">${ic(k==='c'?'logo-claude':'logo-codex')}</button>`).join('')}</div>`;
// Har to deler den samme filen, må den siste vente.
const dltDeler=(a,b)=>!!a.a||!!b.a||a.F.some(f=>b.F.some(g=>{const x=f.toLowerCase(),y=g.toLowerCase();return x===y||x.startsWith(y+'/')||y.startsWith(x+'/')}));
function dltRett(d){let n=0;for(const[i,a]of d.L.entries()){a.maa=i>0&&d.L.some((b,j)=>j<i&&!b.e&&dltDeler(a,b));if(a.maa)a.e=true;if(!a.e)n++}if(!n&&d.L[0])d.L[0].e=false}
function dltHtml(){
  const d=dltHer();if(!d)return'';if(d.st==='les')return`<section><h3>Splitting it</h3><div class="dltv" role="status">${aySpinn}<span>${AGN[d.k]} is reading the project</span><button class="bt" data-do="dltav">Cancel</button></div></section>`;
  const n=d.L.length,F=a=>a.F.length?` title="${esc((a.F.length>6?[...a.F.slice(0,6),`and ${a.F.length-6} more`]:a.F).join('\n'))}"`:'',en=d.lite&&d.L.every(a=>a.k!==d.lite),p=d.lite&&dltIgjen(d.lite);
  return`<section><h3>${n>1?`Split into ${n}`:'One part'}</h3><div class="dltl" role="list">${d.L.map((a,i)=>d.apen===i?`<div role="listitem" class="dltaa"><div><textarea id="dltt" class="in" rows="2" maxlength="500" aria-label="What this part does"></textarea><div class="dltf">${n>1?`<label${a.maa?` title="${a.a||d.L.some((b,j)=>j<i&&!b.e&&b.a)?'MAYA can’t tell which files will change':'It changes the same files as another part'}"`:''}><input type="checkbox" id="dlte"${a.e?' checked':''}${a.maa?' disabled':''}>Wait for the others</label><button data-do="dltbort" data-id="${i}">Remove part</button>`:''}</div></div>${dltHvem(a,i)}</div>`
    :`<div role="listitem"><button class="dltr" data-do="dltap" data-id="${i}"${F(a)}><b>${esc(a.t)}</b><small>${a.e?'When the others are done':'First'}</small></button>${dltHvem(a,i)}</div>`).join('')}</div>${en?`<p class="m dltm">${AGN[d.lite]} has ${p}% left, so ${AGN[d.lite==='c'?'x':'c']} takes ${dltNavn[n]||'it'}.</p>`:''}</section>`;
}
// Etter at panelet er tegnet: teksten i den åpne delen, og knappen ved siden av Ask both.
function dltTegn(spill){
  const d=dltHer(),T=$('dltt'),S=document.querySelector('#nyo .sfs');if(T&&d?.L?.[d.apen]&&T.value!==d.L[d.apen].t){T.value=d.L[d.apen].t;dltHoyde(T)}
  let b=$('dltdel');const vis=!!S&&NY.k==='b'&&!d&&!NY.sender;if(!vis){if(b&&document.activeElement===b)$('nyf').focus({preventScroll:true});b?.remove();return}
  if(!b){b=document.createElement('button');b.id='dltdel';b.className='bt';b.dataset.do='dltdel';b.textContent='Split it';S.before(b)}const nei=dltNei();b.disabled=!!(nei||spill||nyBeNei()||cblVent('ny')||!NY.fra||!$('nyf').value.trim());b.title=nei;
}
const dltHoyde=e=>{e.style.height='auto';e.style.height=Math.min(160,e.scrollHeight+2)+'px'};
// Det knappen nederst sier, når det er et forslag eller et er på vei.
const dltSend0=()=>{const d=dltHer();if(!d)return null;if(d.st==='les')return{t:'Ask both',av:true};if($('nyf').value.trim()!==d.tekst)return{t:'Split again',av:!!dltNei()};return{t:d.L.length>1?`Start all ${d.L.length}`:'Start',av:d.L.some(a=>a.t.trim().length<3)}};
async function dltDel(){
  const N=NY,t=$('nyf')?.value.trim();if(!own||!N||N.k!=='b'||N.sender||N.dl?.st==='les'||!t||!N.fra||cblVent('ny')||ncSpill()||nyBeNei()||dltNei())return;
  const lite=['c','x'].find(dltLav)||'',sj=LT.hvem(N.w),mest=lite?lite==='c'?'x':'c':dltMest(),k=!lite&&(sj==='c'||sj==='x')?sj:mest,igjen={};for(const q of['c','x']){const p=dltIgjen(q);if(p!==null)igjen[q]=p}
  const d=N.dl={st:'les',nr:0,k,w:N.w,tekst:t,L:null,apen:-1,lite};dltSist=null;N.feil='';nyTegn();const gjelder=()=>NY===N&&N.dl===d,slutt=f=>{if(gjelder()){N.dl=null;N.feil=f;nyTegn()}};
  const r=await dltGjor({gjor:'del',fra:N.fra,w:N.w,tekst:t,k,mest,igjen,b:cblIds('ny')});if(r.st!=='les'||!Number.isSafeInteger(r.nr))return slutt(['spill','flyttet','uten'].includes(r.st)?nyFeil(r.st,r.k||k):'Couldn’t split it. Ask both instead, or try again.');d.nr=r.nr;
  for(let ute=0;gjelder();){
    await new Promise(r=>setTimeout(r,1200));if(!gjelder())break;const h=await dltGjor({gjor:'hent',nr:d.nr});if(!gjelder())break;if(h.st==='les'){ute=0;continue}if(h.st==='feil'&&h.nr===undefined&&++ute<5)continue;
    const L=h.st==='klar'&&Array.isArray(h.L)?h.L.filter(a=>a&&typeof a.t==='string'&&(a.k==='c'||a.k==='x')).slice(0,4).map(a=>({t:a.t,k:lite?mest:a.k,F:(Array.isArray(a.F)?a.F:[]).filter(f=>typeof f==='string'),e:a.e===true,...(a.a===true?{a:true}:{})})):[];
    if(!L.length)return slutt('Couldn’t split it. Ask both instead, or try again.');d.L=L;dltRett(d);d.st='klar';dltSist=d;nyTegn();document.querySelector('.dltl')?.parentElement.scrollIntoView({block:'nearest'});return}
  if(d.nr)dltGjor({gjor:'avbryt',nr:d.nr});
}
async function dltStart(N,t,bi){
  const d=N.dl;if(d.st!=='klar'||N.sender)return;if(t!==d.tekst)return dltDel();if(dltSend0().av)return;N.sender=true;N.feil='';d.apen=-1;nyTegn();
  const r=await dltGjor({gjor:'start',nr:d.nr,L:d.L.map(({t,k,F,e,a})=>({t:t.trim(),k,F,e,...(a?{a}:{})})),...(N.sak?{sak:skfK(N.sak.r,N.sak.nr)}:{})}),S=(Array.isArray(r.N)?r.N:[]).filter(s=>s&&beId.test(s.id)&&typeof s.t==='string');N.sender=false;
  for(const s of S){nyW.set(s.id,N.w);nyFra.set(s.id,{fra:N.fra,w:N.w,k:s.k});acFor.set(s.id,s.t);acG.add(s.id)}if(N.sak)skfTil(skfK(N.sak.r,N.sak.nr),S.map(s=>s.id));
  if(r.st==='sender'){if(dltSist===d)dltSist=null;CBL.delete('ny');localStorage.setItem('maya-acsendt',1);if(NY===N){nyLevert(N);nyTegn();if(page==='ai'&&location.hash!=='#ai')location.hash='ai'}say(`Started ${fl(S.length,'chat')}.${r.v?` ${r.v===1?'The last one starts':'The rest start'} when the others are done.`:''}`);avtHent();return}
  if(r.st==='borte'){if(dltSist===d)dltSist=null;if(N.dl===d)N.dl=null}else if(Array.isArray(r.L)&&r.L.length){d.L=r.L.map(a=>({...a}));dltRett(d)}
  N.feil=(S.length?`${fl(S.length,'part')} started, and the rest is still here. `:'')+(r.st==='full'?'Ten chats are waiting already. Remove one first.':r.st==='borte'?'This was split a while ago. Split it again.':r.st==='opptatt'?'It is starting already.':nyFeil(r.st,r.k||d.L[0].k));if(S.length)avtHent();if(NY===N)nyTegn();
}
const dltEndre=f=>{const d=dltHer();if(!d||d.st!=='klar'||NY.sender)return;const h=document.activeElement?.id==='dlte';f(d);dltRett(d);nyTegn();if(h)$('dlte')?.focus({preventScroll:true})};
document.addEventListener('input',e=>{if(e.target.id==='dltt'){const d=dltHer();if(d?.L?.[d.apen]){d.L[d.apen].t=e.target.value.replace(/\n/g,' ');dltHoyde(e.target);nyTegn()}}});
document.addEventListener('change',e=>{if(e.target.id==='dlte')dltEndre(d=>{const a=d.L[d.apen];a.e=e.target.checked;if(!a.e||d.L.some(b=>!b.e))return;d.L.find(b=>b!==a).e=false})});
document.addEventListener('keydown',e=>{if(!(e.target.id==='dltt'&&e.key==='Enter'||e.key==='Escape'&&e.target.closest?.('.dltaa')))return;e.preventDefault();e.stopImmediatePropagation();const i=dltHer()?.apen;dltEndre(d=>{d.apen=-1});document.querySelector(`.dltr[data-id="${i}"]`)?.focus({preventScroll:true})},true);
const DLTDO={dltdel:()=>{dltDel()},dltav:()=>{if(NY?.dl?.st==='les'){NY.dl=null;nyTegn();$('nyf').focus({preventScroll:true})}},
  dltap:i=>{dltEndre(d=>{d.apen=+i});const t=$('dltt');if(t){dltHoyde(t);t.focus({preventScroll:true});t.setSelectionRange(t.value.length,t.value.length);t.closest('.dltaa').scrollIntoView({block:'nearest'})}},
  dlthvem:v=>{const[i,k]=v.split('|');if(!nyFinnes(k)||nyTom(k))return say(nyFinnes(k)?`There is nothing left of your ${AGN[k]} limit.`:`${aiProg(k)} wasn’t found on this PC.`);dltEndre(d=>{d.L[+i].k=k})},
  dltbort:i=>dltEndre(d=>{if(d.L.length<2)return;d.L.splice(+i,1);d.apen=-1;if(d.L.length===1)d.L[0].e=false})};
