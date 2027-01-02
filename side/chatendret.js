/* AI: hva en chat har endret, hva du sier ja til, og oppgaver du gir ofte (Mathias valgte dem 2.1.2027, natt-200: ai-endret B, ai-forstaa A, ai-igjen A). Settes inn foran start.js av build.py. */
/* ---------- Filene chatten har endret ---------- */
// Linjen står under det siste svaret. acD.E er [navn, sti i prosjektet, linjer til, linjer bort, ny eller borte] fra aichat.js. Er tallene ukjente, er de null.
const cfeApen=new Set,cfeTall=(a,b)=>a===null?'':`${a||!b?`<em class="cfep">+${nf(a)}</em>`:''}${b?`<em class="cfem">−${nf(b)}</em>`:''}`;
function cfeHtml(k){
  const E=acFunn||k==='jobb'||!Array.isArray(acD?.E)?[]:acD.E.filter(e=>!nevnerSkjult(e[0]));if(!E.length)return'';const ap=cfeApen.has(acId),K=E.filter(e=>e[2]!==null),sum=i=>add(K.map(e=>e[i])),to=new Map;for(const e of E)to.set(e[0],(to.get(e[0])||0)+1);
  return`<div class="cfe"><button data-do="cfeapne" data-id="${acId}" aria-expanded="${ap}">${ic('file-text')}<b>${fl(E.length,'file')} changed</b>${K.length?cfeTall(sum(2),sum(3)):''}${ic('chevron-down')}</button>${ap?`<ul tabindex="0" aria-label="Files changed">${E.map(([n,s,a,b,ny])=>`<li${s&&s!==n?` title="${esc(s)}"`:''}><span class="el">${to.get(n)>1&&s?`<small>${esc(s.slice(0,s.length-n.length))}</small>`:''}${esc(n)}</span>${ny==='ny'?'<small>New</small>':ny==='borte'?'<small>Deleted</small>':''}${cfeTall(a,b)}</li>`).join('')}</ul>`:''}</div>`;
}
/* ---------- Hva kommandoen gjør ---------- */
// En fast liste over vanlige kommandoer. Kan noe tolkes på flere måter, sier MAYA ingenting, og spørsmålet står som før. Kommandoen selv står alltid under.
// Svarer [ikon, hva den gjør, det den vil (til overskriften)] per del, eller null.
// Et flagg som ikke står her, kan gjøre noe annet enn linjen sier, og mange programmer godtar forkortelser. Da sies ingenting.
const HKGP=/^(?:--|-[vqsxi]|-k|-t|-run|--run|-race|-count=\d+|--release|--verbose|--silent|--quiet|--bail|--ci|--coverage|--watch=false|--watchAll=false|--headed|--workers=\d+|--grep|--project|--reporter=[\w-]+|--maxfail=\d+|--no-build|-m|--test)$/;
const HKGG={status:/^(?:-s|-b|-sb|--short|--branch|--porcelain|-uno)$/,add:/^(?:-A|-u|-v|--all|--update|--verbose|--)$/,commit:/^(?:-[amqsv]+|--message(?:=.*)?|--all|--quiet|--signoff|--verbose)$/,push:/^(?:-[uqvfd]+|--set-upstream|--quiet|--verbose|--progress|--tags|--follow-tags|--force|--force-with-lease(?:=[\w./:-]*)?|--force-if-includes|--delete|--mirror|--prune)$/,
  pull:/^(?:-[qv]+|--quiet|--verbose|--all|--tags|--rebase|--no-rebase|--ff-only|--autostash|--depth=\d+)$/,fetch:/^(?:-[qvp]+|--quiet|--verbose|--all|--tags|--prune|--depth=\d+)$/,reset:/^(?:--hard|-q|--quiet)$/,clean:/^(?:-[fdxXq]+|--force|--quiet)$/};
HKGG.log=HKGG.diff=HKGG.show=/^(?:--|-\d+|-[npwb]|--oneline|--stat|--shortstat|--name-only|--name-status|--graph|--all|--cached|--staged|--no-color|--color=\w+|--decorate|--no-merges|--(?:pretty|format|since|until|after|before|author|grep|max-count)=.*)$/;
function hkgDel(t,hvor){
  const W=t.trim().split(/ +/),a=(W[0]||'').toLowerCase().replace(/\.(?:exe|cmd)$/,''),b=W[1]||'',R=W.slice(1),ren=x=>x.replace(/^["']|["']$/g,''),navn=L=>L.slice(0,3).map(x=>ren(x).slice(0,60)).join(', ')+(L.length>3?` and ${L.length-3} more`:''),uten=L=>L.filter(x=>!x.startsWith('-')),i=hvor?` in ${hvor}`:'',flagg=(L,T)=>L.map(ren).every(x=>x[0]!=='-'||T.test(x)),prove=['terminal',hvor?`Runs the tests that belong to ${hvor}`:'Runs the tests','run the tests'];
  // Hermetegn midt i et ord og en skråstrek først kan skjule et flagg.
  if(W.some(x=>/^\\/.test(x)||/["']/.test(x)&&!/^(?:--?[\w-]+=)?(["'])[^"']*(?:(?!\1)["'][^"']*)*\1$/.test(x)))return null;
  if(/^(?:npm|pnpm|yarn|bun)$/.test(a)){const k=b==='run'||b==='run-script'?W[2]||'':b,r=b==='run'||b==='run-script';
    if(!/^(?:install|i|add|ci)$/.test(b)&&!flagg(R,HKGP))return null;if(/^(?:test|t)$/.test(k)&&(a!=='bun'||r))return prove;if(k==='build'&&(r||a!=='npm'))return['terminal',`Builds ${hvor||'the project'}`,'build the project'];if(r&&/^[\w:.-]+$/.test(k))return['terminal',`Runs “${k}”, a script${i}`,'run a script'];
    if(/^(?:install|i|add|ci)$/.test(b)){const P=uten(W.slice(2));if(R.some(x=>x[0]==='-'&&!/^(?:-[DSEg]|--global|--save(?:-\w+)*|--no-(?:audit|fund)|--silent|--frozen-lockfile|--legacy-peer-deps)$/.test(x)))return null;return R.some(x=>/^-(?:g|-global|-location)/.test(x))?['download',`Installs ${P.length?navn(P):'packages'} for the whole PC`,'install packages']:['download',P.length?`Downloads ${navn(P)} and adds ${P.length>1?'them':'it'} to ${hvor||'the project'}`:`Downloads the packages ${hvor||'the project'} uses`,'install packages']}return null}
  if(a==='npx'&&/^(?:jest|vitest|mocha)$/.test(b)||a==='npx'&&b==='playwright'&&W[2]==='test'||/^(?:pytest|jest|vitest)$/.test(a)||/^(?:cargo|go|dotnet)$/.test(a)&&b==='test'||/^(?:python3?|py)$/.test(a)&&b==='-m'&&/^(?:pytest|unittest)$/.test(W[2]||'')||a==='node'&&(b==='--test'||/^[\w./\\-]*[-.]test\.[cm]?js$/.test(b)&&!b.startsWith('-')))return flagg(R,HKGP)?prove:null;
  if(/^pip3?$/.test(a)&&b==='install'&&!R.some(x=>x[0]==='-'&&!/^(?:-U|--upgrade|-q|--quiet|--user)$/.test(x))){const P=uten(W.slice(2));return P.length?['download',`Downloads and installs ${navn(P)}`,'install packages']:null}
  if(a==='git'){
    const A=R.slice(1).map(ren);if(!HKGG[b]||!flagg(A,HKGG[b])||A.some(x=>x.includes('::')))return null;
    if(/^(?:status|log|diff|show)$/.test(b))return['eye','Looks at the history and the changes. Nothing is changed','look at the changes'];
    if(b==='add'&&W.length>2)return['file-text','Picks which changes go in the next commit','pick changes for a commit'];
    if(b==='commit')return['file-text','Saves the changes as a commit on this PC','make a commit'];
    if(b==='push')return['arrow-up-right',A.some(x=>/^(?:-[a-z]*[fd]|--force|--mirror|--delete|--prune|[+:])/.test(x))?'Sends out of the PC, and can replace or delete what is there':'Sends the commits out of the PC, to where the project is shared','send commits out'];
    if((b==='pull'||b==='fetch')&&!A.some(x=>/^\+|^[^/]*:(?!\/\/)/.test(x)))return['download',b==='pull'?`Gets the newest commits and puts them in ${hvor||'the project'}`:'Gets the newest commits, without changing your files',b==='pull'?'get the newest commits':'look for new commits'];
    if(b==='reset'&&R.includes('--hard'))return['trash-2','Throws away changes that aren’t in a commit','throw away changes'];if(b==='clean'&&R.some(x=>/^-[a-zA-Z]*f|^--force/.test(x)))return['trash-2','Deletes files that were never added to git','delete files'];
    return null}
  if(/^(?:rm|del|erase|rmdir|rd|remove-item|ri)$/.test(a)){const P=uten(R).filter(x=>!/^\/[a-z]$/i.test(x));return P.length?['trash-2',`Deletes ${navn(P)}. This can’t be undone`,'delete something']:null}
  if(a==='curl'&&R.every(x=>/^(?:-[sSLfIi]+|--silent|--location|--fail|https:\/\/[^\s"']+)$/.test(x.replace(/^(["'])(.*)\1$/,'$2')))){const U=R.map(ren).filter(x=>x.startsWith('https:'));if(U.length!==1||/[?#@]/.test(U[0]))return null;let h='';try{h=new URL(U[0]).hostname}catch{}return h?['download',`Reads something from ${h}`,'read from the internet']:null}
  if(a==='mkdir'||a==='md'){const P=uten(R);return P.length?['folder-plus',`Makes the folder ${navn(P)}`,'make a folder']:null}
  if(/^(?:ls|dir|cat|type|head|tail|wc|pwd|get-content|get-childitem|grep)$/.test(a)||a==='rg'&&!R.some(x=>/^--(?:pre|hostname-bin|search-zip)/.test(x)))return['eye','Reads files. Nothing is changed','read files'];
  return null;
}
function hkgTolk(k,hvor=''){
  const t=String(k||'').trim();if(!t||t.length>600||/[\n\r\0‘’‚‛“”„‟]|\\["']/.test(t)||/'[^']*[&|<>^%][^']*'/.test(t))return null;
  // Teksten i hermetegn kan ikke være en egen kommando når den ikke har noe som byttes ut i seg. Alt annet som styrer et skall, er ukjent.
  const G=[],u=t.replace(/'[^']*'|"[^"$`]*"/g,x=>`\u0001${G.push(x)-1}\u0001`);if(/["'`$;|<>(){}%^–—―]|(^|[^&])&([^&]|$)|&&&/.test(u))return null;
  const D=u.split('&&').map(d=>hkgDel(d.replace(/\u0001(\d+)\u0001/g,(_,n)=>G[n].replace(/ /g,'\u00a0')),hvor));return D.length<=4&&D.every(Boolean)?D.map(d=>d.map(x=>x.replace(/\u00a0/g,' '))):null;
}
const hkgKom=q=>!q||q.V||q.lang||q.gjor!=='run a command'||q.L?.[0]?.[0]!==''?'':q.L[0][1],hkgHvor=q=>{const w=aiW2r(q.id);return w&&!nevnerSkjult(w)?aprNavn(w):''},hkgVil=q=>{const D=hkgTolk(hkgKom(q),hkgHvor(q));return D?.length===1?D[0][2]:''};
// Svarene du har gitt på nøyaktig den samme kommandoen i det samme prosjektet. Bare et tall som kjenner den igjen, lagres, aldri kommandoen.
const hkgNr=t=>{let a=0xdeadbeef,b=0x41c6ce57;for(let i=0;i<t.length;i++){const c=t.charCodeAt(i);a=Math.imul(a^c,2654435761);b=Math.imul(b^c,1597334677)}a=Math.imul(a^a>>>16,2246822507)^Math.imul(b^b>>>13,3266489909);b=Math.imul(b^b>>>16,2246822507)^Math.imul(a^a>>>13,3266489909);return(4294967296*(2097151&b)+(a>>>0)).toString(36)};
const hkgLes=n=>{try{const o=JSON.parse(localStorage.getItem(n));return o&&typeof o==='object'?o:{}}catch{return{}}},hkgId=q=>hkgNr(aiW2r(q.id)+'\n'+hkgKom(q));
function hkgSvart(q,ja,nå=Date.now()){if(!hkgKom(q)||demo)return;const S=hkgLes('maya-jasvar'),k=hkgId(q),g=Array.isArray(S[k])?S[k]:[0,0,0];S[k]=ja?[g[0]+1,nå,1]:[0,nå,0];const E=Object.entries(S).sort((a,b)=>b[1][1]-a[1][1]).slice(0,300);try{localStorage.setItem('maya-jasvar',JSON.stringify(Object.fromEntries(E)))}catch{}}
// Det som sletter eller sender noe ut, får aldri vite at du har sagt ja før. Det samme ordet kan gjelde noe annet nå.
function hkgHtml(q){
  const k=hkgKom(q);if(!k)return'';const D=hkgTolk(k,hkgHvor(q)),far=D?.some(d=>d[0]==='trash-2'||d[0]==='arrow-up-right'),s=Array.isArray(q.anb)||far?null:hkgLes('maya-jasvar')[hkgId(q)],naa=s&&lav0(aiNaarT(s[1]));
  const L=[...(D||[]).map(d=>[d[0],d[1],d[0]==='trash-2'||d[0]==='arrow-up-right'?'hkgf':'']),...(s?[s[2]?['check',s[0]>1?`You said yes to this ${s[0]} times, last ${naa}`:`You said yes to this ${naa}`,'hkgj']:['x',`You said no to this ${naa}`,'']]:[])];
  return L.length?`<ul class="hkg">${L.map(([i,t,c])=>`<li${c?` class="${c}"`:''}>${ic(i)}<span>${esc(t)}</span></li>`).join('')}</ul>`:'';
}
/* ---------- Oppgaver du gir ofte ---------- */
// OFT er [{t: teksten, n: hvor mange ganger, H: numrene til alle måtene du har skrevet den på}] fra aisok.js, bare i minnet. Fjerner du en, huskes bare numrene.
let OFT=null,oftHenter=false,oftT=0;
async function oftHent(){
  if(!own||demo||oftHenter||playing()||OFT&&Date.now()-oftT<6e5)return;oftHenter=true;
  try{let o;do{o=JSON.parse(await desk.fs.readFile('aiofte:'))}while(o.st==='mer'&&NY&&!playing());if(o.st==='ok'&&Array.isArray(o.L)){OFT=o.L;oftT=Date.now()}}catch{}oftHenter=false;if(NY)nyTegn();
}
const oftVis=()=>{const B=new Set(hkgLes('maya-ofte').B||[]);return(OFT||[]).filter(x=>!x.H.some(h=>B.has(h))&&!nevnerSkjult(x.t)).slice(0,3)};
const oftHtml=()=>{const L=oftVis();return L.length?`<section><h3>You often ask for</h3><ul class="oft">${L.map(x=>`<li><button data-do="ofttaa" data-id="${x.H[0]}" title="${esc(x.t)}">${ic('history')}<span class="el">${esc(x.t)}</span></button><button class="bt ikon" data-do="oftbort" data-id="${x.H[0]}" aria-label="Remove ${esc(x.t)}" title="Remove from the list">${ic('x')}</button></li>`).join('')}</ul></section>`:''};
const CFEDO={cfeapne:id=>{cfeApen[cfeApen.has(id)?'delete':'add'](id);acTegn()},
  ofttaa:h=>{const x=(OFT||[]).find(x=>x.H[0]===h),f=$('nyf');if(!x||!f||NY?.sender)return;const t=f.value.trim();f.value=!t||OFT.some(y=>y.t===t)?x.t:t+'\n\n'+x.t;f.dispatchEvent(new Event('input',{bubbles:true}));f.focus();f.setSelectionRange(f.value.length,f.value.length)},
  oftbort:h=>{const x=(OFT||[]).find(x=>x.H[0]===h);if(!x)return;const B=hkgLes('maya-ofte').B||[],lagre=L=>{try{localStorage.setItem('maya-ofte',JSON.stringify({B:L.slice(-600)}))}catch{}if(NY)nyTegn()};lagre([...B,...x.H]);undone=()=>lagre(B);say('Removed from the list.',true);$('nyf')?.focus()}};
