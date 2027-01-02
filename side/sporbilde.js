/* Screenshots: spør Claude om bildet du ser på (Mathias valgte bi-spor A 2.1.2027). Settes inn etter tatt.js av build.py. */
// Bildet sendes bare når du trykker, og med UID-en dekket når Hide UID er på (shuKilde). Programmet starter Claude Code (spoerBilde i aichat.js), og chatten ligger i AI som alle andre.
// Hvilken chat som hører til et bilde, huskes som id-er. Teksten ligger bare i loggen til Claude Code og i minnet.
const SBAI=new Map;let sbaiPaa=false,sbaiGaar=false;
const sbaiIder=(()=>{try{const o=JSON.parse(localStorage.getItem('altmulig-sbai')||'{}');return new Map(Object.entries(erObj(o)?o:{}).filter(([k,v])=>/^[0-9a-f]{16}$/.test(k)&&/^c[0-9a-f]{12}$/.test(v)))}catch{return new Map}})();
// {id: chatten, S: meldingene, venter: det du nettopp spurte om, jobber, feil, utkast}
const sbaiHer=(x=SBV[sbApen])=>x&&(SBAI.get(x.id)||SBAI.set(x.id,{id:sbaiIder.get(x.id)||'',S:[],venter:'',jobber:false,feil:'',utkast:''}).get(x.id));
// Navnet på spillet følger med spørsmålet til Claude, men det vises ikke i boblen her.
const SBAIFRA=/\n\nThe picture is from .{1,200}\.$/,sbaiTekst=(q,x)=>`${q}\n\nThe picture is from ${navnEkte(x.n)}.`;
// Claude leser bilder på opptil 1568 piksler. Større enn det gir ikke et bedre svar.
async function sbaiBilde(x){
  const u=await desk.fs.readFile('stortbilde:'+x.id);if(!/^data:image\/(png|jpeg|webp);base64,/.test(u))throw Error('picture');const i=new Image;i.src=u;await i.decode();const k=shuKilde(i,x),w=i.naturalWidth,h=i.naturalHeight,s=Math.min(1,1568/Math.max(w,h)),c=document.createElement('canvas');c.width=Math.max(1,Math.round(w*s));c.height=Math.max(1,Math.round(h*s));const g=c.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(k,0,0,c.width,c.height);return c.toDataURL('image/jpeg',.9);
}
const SBAINEI={spill:'Close the game first.',uten:'Claude Code wasn’t found on this PC.',picture:'The picture couldn’t be read. Try again.',spor:'Claude needs an answer from you. Open the chat to give it.'};
function sbaiVis(){
  const e=$('sbask'),k=$('sbaik');if(!e||!k)return;e.hidden=!sbaiPaa;k.setAttribute('aria-expanded',sbaiPaa);$('sbv').classList.toggle('sbmed',sbaiPaa);if(!sbaiPaa)return;const x=SBV[sbApen],C=sbaiHer(x);if(!C)return;
  if(!e.firstChild)e.innerHTML=`<button class="bt ikon" id="sbaix" data-do="sbailukk" aria-label="Close" title="Close">${ic('x')}</button><div class="sbaib" id="sbaib" role="log" tabindex="0" aria-label="Answers"></div><div class="sbaif"><input class="in" id="sbaiq" maxlength="2000" placeholder="Ask about this picture" aria-label="Ask about this picture" autocomplete="off"><button class="bt bk ikon" id="sbais" data-do="sbaisend" aria-label="Send" title="Send">${ic('arrow-up')}</button></div>`;
  const f=$('sbaiq');if(f.dataset.id!==x.id){f.dataset.id=x.id;f.value=C.utkast}sbaiTegn();if(C.id&&!C.S.length)sbaiHent(x);
}
function sbaiTegn(){
  const e=$('sbaib'),x=SBV[sbApen],C=x&&SBAI.get(x.id);if(!e||!C)return;let sist='';const S=[...C.S,...(C.venter?[['m',C.venter]]:[])],h=S.map(([a,t])=>{const ny=a==='c'&&sist!=='c';sist=a;return a==='c'?`${ny?`<b class="sbaic">${ic('sparkles')}Claude</b>`:''}<div class="sbait">${acTekst(t)}</div>`:`<p class="sbaim">${esc(t.replace(SBAIFRA,''))}</p>`}).join('')+(C.jobber?`<p class="m sbaiv" role="status">${aySpinn}Claude is looking</p>`:'')+(C.feil?`<p class="er" role="alert">${esc(C.feil)}</p>`:'')+(C.id&&S.length&&!C.jobber||C.spor?`<button class="bt" data-do="sbaiut">${ic('arrow-up-right')}Open in AI</button>`:'');
  if(e.dataset.id!==x.id||e.sbaiH!==h){const nede=e.dataset.id!==x.id||e.scrollHeight-e.scrollTop-e.clientHeight<40;e.dataset.id=x.id;e.sbaiH=h;e.innerHTML=h;if(nede)e.scrollTop=e.scrollHeight}$('sbais').disabled=C.jobber||!$('sbaiq').value.trim();
}
async function sbaiSend(){
  const x=SBV[sbApen],C=sbaiHer(x),f=$('sbaiq'),q=f?.value.trim();if(!C||!q||C.jobber||!own||demo)return;if(playing()){C.feil=SBAINEI.spill;return sbaiTegn()}
  C.venter=q;C.jobber=true;C.feil='';C.spor=false;C.utkast=f.value='';sbaiTegn();$('sbaib').scrollTop=1e6;const nei=t=>{C.venter='';C.jobber=false;C.utkast=q;const n=$('sbaiq');if(n?.dataset.id===x.id&&!n.value)n.value=q;C.feil=t;sbaiTegn()};
  let s='feil';try{
    if(C.id&&C.S.length){s=await desk.fs.writeFile('aisend:',JSON.stringify({id:C.id,tekst:q}));if(s==='borte')C.id=''}
    if(!C.id||!C.S.length){const r=JSON.parse(await desk.fs.writeFile('aibilde:',JSON.stringify({tekst:sbaiTekst(q,x),b:await sbaiBilde(x)}))||'null')||{};s=r.st;if(s==='sender'&&/^c[0-9a-f]{12}$/.test(r.id)){C.id=r.id;C.S=[];sbaiIder.delete(x.id);sbaiIder.set(x.id,r.id);bsHusk('sbai',JSON.stringify(Object.fromEntries([...sbaiIder].slice(-300))));nyW.set(r.id,'MAYA Screenshots');acG.add(r.id)}}
  }catch(e){s=e.message==='picture'?'picture':'feil'}
  if(s!=='sender'&&s!=='koe')return nei(SBAINEI[s]||ACNEI[s]||'Claude didn’t start. Check that you are signed in to it, and try again.');
  C.fra=C.S.length;sbaiGaaIgang();
}
// Svaret leses fra loggen mens det skrives. Bare bildet du ser på, hentes, og ingenting mens et spill er foran.
async function sbaiHent(x){
  const C=SBAI.get(x?.id),id=C?.id;if(!id)return;let d;try{d=await acLes('aichat',id)}catch{return}if(C.id!==id)return;const S=(Array.isArray(d.S)?d.S:[]).map(m=>[m[0],m[1]]),s=d.send;
  if(C.venter&&S.slice(C.fra||0).some(m=>m[0]==='m'&&acLik(m[1].replace(SBAIFRA,''),C.venter)))C.venter='';C.S=S;
  if(s?.st==='feil'||s?.st==='stoppet'){if(C.jobber){C.jobber=false;const q=C.venter;C.venter='';if(q&&!C.utkast){C.utkast=q;const n=$('sbaiq');if(n?.dataset.id===x.id&&!n.value)n.value=q}C.feil=s.st==='stoppet'?'You stopped it.':s.feil?`It didn’t get through: ${s.feil}`:'It didn’t get through. Try again in a moment.'}}
  else if(d.spor?.length){C.jobber=false;C.spor=true;C.feil=SBAINEI.spor}
  else if(d.kan!=='sender'&&d.kan!=='ser'&&C.jobber&&!C.venter&&S.at(-1)?.[0]==='c')C.jobber=false;
  else if(!C.jobber&&C.spor){C.spor=false;C.feil='';if(d.kan==='sender'){C.jobber=true;sbaiGaaIgang()}}
  if(SBV[sbApen]?.id===x.id)sbaiTegn();
}
function sbaiGaaIgang(){if(sbaiGaar)return;sbaiGaar=true;const runde=async()=>{const x=$('dlg').open&&$('sbask')&&sbaiPaa&&SBV[sbApen],C=x&&SBAI.get(x.id);if(C&&(C.jobber||C.spor)&&!playing())await sbaiHent(x);if([...SBAI.values()].some(c=>c.jobber||c.spor))setTimeout(runde,1200);else sbaiGaar=false};setTimeout(runde,700)}
function sbaiLukk(){sbaiPaa=false;sbaiVis();$('sbaik')?.focus()}
document.addEventListener('input',e=>{if(e.target.id!=='sbaiq')return;const C=SBAI.get(e.target.dataset.id);if(C)C.utkast=e.target.value;sbaiTegn()});
document.addEventListener('keydown',e=>{if(!e.target.closest?.('#sbask'))return;if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();sbaiLukk()}else if(e.key==='Enter'&&!e.isComposing&&e.target.id==='sbaiq'){e.preventDefault();if(!e.repeat)sbaiSend()}},true);
document.addEventListener('close',e=>{if(e.target===$('dlg'))sbaiPaa=false},true);
const SBAIDO={sbaiap:()=>{if(sbaiPaa)return sbaiLukk();sbaiPaa=true;sbaiVis();$('sbaiq')?.focus()},sbailukk:sbaiLukk,sbaisend:sbaiSend,sbaiut:()=>{const C=sbaiHer();if(!C?.id)return;const id=C.id;$('dlg').close();setTimeout(()=>acApne(id))}};
