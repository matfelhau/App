/* AI-siden, fanen Issues: feltet øverst i listen, så en feil kan skrives med en gang (valgt av Mathias 2.1.2027, ai-nysak). Settes inn foran start.js av build.py.
   Ingenting sendes før Add. Er du logget inn på GitHub på PC-en (gh), legges saken rett inn (nysak: i program/src/saker.js). Ellers, og når det er et bilde med, åpnes ny sak i nettleseren med teksten fylt ut, og der sender du den selv. */
// NSK: {lager: {t: teksten, b: bildet som PNG, u: det lille bildet, sendt: teksten står hos GitHub i nettleseren}}. Bare i minnet. Saken er én setning, så den er hele tittelen, og adressen blir aldri for lang for Windows (2081 tegn).
const NSK=new Map,NSKMAKS=200;let nskSender='';
const nskAv=r=>NSK.get(r)||{t:''},nskRen=t=>skfRens(t).replace(/\s+/g,' ').trim();
// Lageret er åpent for alle når listen kunne leses uten innlogging, og det er den eneste måten MAYA leser den på. Er det lukket siden, vises ikke feltet.
function nskFelt(r){
  if(skPull||!own||demo||skFeil.get(r)==='borte')return'';let x=nskAv(r);if(x.sendt&&SKD.get(r)?.L.some(s=>!s.pr&&s.laget>x.sendt-36e5&&nskRen(s.t)===nskRen(x.t))){NSK.delete(r);x=nskAv(r)}const s=nskSender===r;
  return`<form class="nsk" id="nsk"><div><input type="text" class="in" id="nskt" maxlength="${NSKMAKS}" autocomplete="off" placeholder="What is wrong?" aria-label="New issue" value="${esc(x.t)}"${s?' readonly':''}><span class="nskal">${ic('globe')}Anyone can see this</span>${x.u?`<span class="nskb"><img src="${x.u}" alt="Your picture"><button type="button" data-do="nskbort" aria-label="Remove the picture" title="Remove the picture">${ic('x')}</button></span>`:`<button type="button" class="bt" data-do="nskbilde">${ic('image')}<span>Add a picture</span></button>`}<button class="bt bk" id="nska"${nskRen(x.t)&&!s?'':' disabled'}>${s?aySpinn:ic('plus')}Add</button></div>${x.u?'<p>GitHub opens when you press Add. Press Ctrl+V there to add your picture.</p>':''}</form>`;
}
const nskTegn=()=>{if(page==='ai'&&skVises())draw()},nskSett=(r,o)=>{const x={...nskAv(r),...o};if(x.t||x.b)NSK.set(r,x);else NSK.delete(r)};
// Bildet gjøres om til PNG, for det er det nettleseren tar imot fra utklippstavlen.
async function nskTa(r,fil){
  if(!r||!fil)return;try{const i=await createImageBitmap(fil),k=Math.min(1,4e3/Math.max(i.width,i.height)),tegn=(b,h)=>{const c=document.createElement('canvas');c.width=b;c.height=h;c.getContext('2d').drawImage(i,0,0,b,h);return c};
    const b=await new Promise((ja,nei)=>tegn(Math.max(1,Math.round(i.width*k)),Math.max(1,Math.round(i.height*k))).toBlob(b=>b?ja(b):nei(Error('bilde')),'image/png')),m=Math.min(1,120/Math.max(i.width,i.height));nskSett(r,{b,u:tegn(Math.max(1,Math.round(i.width*m)),Math.max(1,Math.round(i.height*m))).toDataURL('image/png')});nskTegn();$('nskt')?.focus({preventScroll:true})}catch{say('That file isn’t a picture MAYA can read.')}
}
const nskVelg=()=>{const r=skVelg()?.r,f=document.createElement('input');f.type='file';f.accept='image/png,image/jpeg,image/webp';f.onchange=()=>nskTa(r,f.files[0]);f.click()};
// Ny sak i nettleseren. Bildet legges på utklippstavlen først, for etterpå er det nettleseren som er foran. Gikk det ikke, åpnes ingenting.
async function nskNett(r,x){
  if(x.b)try{await navigator.clipboard.write([new ClipboardItem({'image/png':x.b})])}catch{return say('Couldn’t copy the picture. Try again.')}
  psjUt(`https://github.com/${r}/issues/new?title=${encodeURIComponent(nskRen(x.t).toWellFormed())}`);nskSett(r,{sendt:Date.now()});say(x.b?'Press Ctrl+V on GitHub to add your picture.':'GitHub is open with your text. You send it there.');
}
async function nskAdd(){
  const r=skVelg()?.r,x=nskAv(r),t=nskRen(x.t);if(!r||!t||nskSender||acKlikk>1||skFeil.get(r)==='borte')return;if(playing())return say('Close the game first.');nskSender=r;nskTegn();let s={st:'feil'};
  try{if(x.b)s={st:'nettleser'};else {let v;try{v=await desk.fs.writeFile('nysak:',JSON.stringify({r,t}))}catch(e){/* Et program fra før nysak: kom, kjenner den ikke. */v=/^(?:EINVAL|ENOENT|EACCES|EPERM)/.test(e?.message||'')?'{"st":"uten"}':'{"st":"feil"}'}
      if(typeof v!=='string')s={st:'uten'};else try{s=loggObj(JSON.parse(v))?JSON.parse(v):s}catch{}}
    if(s.st==='uten'||s.st==='nettleser')await nskNett(r,x);
    else if(s.st==='ok'){NSK.delete(r);say(`Added as #${+s.nr}.`);await skLes(r,'').catch(()=>{})}
    else say({spill:'Close the game first.',nett:'Couldn’t reach GitHub. Your text is still here.',usikker:'MAYA can’t tell if it was added. Look on GitHub before you add it again.'}[s.st]||'GitHub didn’t take it. Your text is still here.')}
  finally{nskSender='';nskTegn();if(s.st==='ok'&&page==='ai')$('nskt')?.focus({preventScroll:true})}
}
document.addEventListener('submit',e=>{if(e.target.id!=='nsk')return;e.preventDefault();nskAdd()});
document.addEventListener('input',e=>{if(e.target.id!=='nskt')return;const r=skVelg()?.r;if(!r)return;nskSett(r,{t:e.target.value,sendt:0});$('nska').disabled=!nskRen(e.target.value)||!!nskSender});
document.addEventListener('paste',e=>{if(e.target.id!=='nskt')return;const f=[...e.clipboardData?.files||[]].find(f=>f.type.startsWith('image/'));if(!f)return;e.preventDefault();nskTa(skVelg()?.r,f)});
const NSKDO={nskbilde:nskVelg,nskbort:()=>{const r=skVelg()?.r;nskSett(r,{b:null,u:''});nskTegn();document.querySelector('[data-do=nskbilde]')?.focus({preventScroll:true})}};
