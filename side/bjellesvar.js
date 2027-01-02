/* Svar til Claude og Codex rett i bjella (he-svar, A). Settes inn foran varsler.js av build.py.
   Reglene er de samme som i varselet fra Windows (aspLag), og svaret går samme vei (aspTrykk). Teksten fra samtalen ligger bare i minnet.
   En knapp svarer bare på spørsmålet den ble tegnet for. Er økten gått videre, avvises trykket og raden sier det. */
// bansVist er radene som står i den åpne listen: {id, v: varselet, g: overskriften, q: «nr|h» på spørsmålet, h: høyden, t: når raden mistet spørsmålet, slutt: teksten da, neste: et nytt venter}.
let bansVist=null,bansVent=false,bansGaar='',bansKn=new Map;const bansSvart=new Map,BANSRO=700,BANSUT=4e3; // bansKn: hvor knappen står, og siden når. bansSvart: det du svarte.
const bansNr=q=>q?.nr?q.nr+'|'+q.h:'',bansSpm=()=>{const M=new Map;for(const q of aspVenter())if(!M.has(q.id))M.set(q.id,q);return M};
// Det som kan slette, koste penger eller sende noe ut, sies over knappene. Kommandoen står der uansett helt ut.
const BANSOBS=[[/(^|[\s;&|("'`/\\{])(rm|rmdir|rd|del|erase|unlink|shred|srm|ri|remove-item\w*|clear-(content|item|recyclebin|disk|eventlog)|format-volume|truncate|dd|mkfs\S*|diskpart|cipher)(\.exe)?(?=[\s/;&|)"']|$)|\s--?(delete|prune|purge|mir|remove-source-files)\b|\s\/(mir|purge)\b|\b(drop\s+(table|database|schema|index|view)|truncate\s+table|delete\s+from)\b|\bgit(\.exe)?\b.*\s(clean|reset|restore|rm|gc|filter-branch|filter-repo|checkout\s+(.*\s)?(--|\.|-f\b|--force)|switch\s+(-f|--force|--discard-changes)|branch\s+(.*\s)?(-d|--delete)|tag\s+(-d|--delete)|stash\s+(clear|drop)|reflog\s+(expire|delete)|worktree\s+remove|push\s+.*(-f\b|--force|\s[+:]\w))|\b(reg(\.exe)?|sc(\.exe)?|schtasks|net\s+user|kubectl|helm|gh\s+\w+|aws|gcloud|az|docker|podman|terraform|vssadmin|wmic)\b.*\s\/?(delete|remove|rm|rmi|prune|destroy|uninstall|down|shutdown)\b|\b(rimraf|uninstall|rmtree|rmsync|rmdirsync|unlinksync|deletefile\w*|removedirs?|os\.remove|destroy)\b|::delete\b|\.(delete|unlink|rmdir)\s*\(|fs\S*\.rm\b|\b(set-content|out-file|sc)\b|\bcopy-item\b.*-force|\btee\b(?!\s+-a)|(^|[^>=<-])>(?![>&=])\s*(?!\/dev\/null|nul\b|\$null)\S|\bformat(\.com)?\s+[a-z]:|(^|, )deletes: /i,'Can delete something'],
  [/\b(stripe|paypal|payments?|purchase|buy|refund|invoice|subscribe)\b/i,'Can cost money'],
  [/\b(git(\.exe)?\s+(\S+\s+)*push|curl|wget|invoke-(webrequest|restmethod)|iwr|irm|start-bitstransfer|scp|sftp|ftp|rsync|rclone|ssh|ncat|nc|sendmail|send-mailmessage|twine|vercel|netlify|wrangler|gh\s+\w+|(npm|pnpm|yarn|cargo|gem|docker|dotnet\s+nuget)\s+(publish|push|deploy)|aws|gcloud|az)(\.exe)?\b|\bdeploy\b|^connects to: |, connects to: |https?:\/\//i,'Can send something out']];
// Et spørsmål med valg er skrevet som vanlig tekst.
const BANSORD=[[/\b(delet|remov|eras|wip|discard|overwrit|drop|purg|destroy|reset|uninstall)(e|es|ed|ing|s|ping|ped|ting)?\b|\bclear (the|all|out)\b/i,BANSOBS[0][1]],[/\b(pay|paid|payments?|purchases?|buy|bought|refunds?|invoices?|subscri\w+)\b/i,BANSOBS[1][1]],[/\b(push|publish|deploy|upload|send|releas|submit|e-?mail)(e|es|s|ed|ing)?\b/i,BANSOBS[2][1]]];
// Blått betyr at MAYA kjenner hele kommandoen og vet at den bare leser, bygger eller prøver. Et program, et flagg eller et tegn som ikke står her, gir en vanlig knapp.
const BANSLES=[[/^(ls|pwd|cat|head|tail|wc|grep)$/,/^-[a-zA-Z0-9]{1,5}$/],[/^(dir|type|get-childitem|get-content)$/,/^$/],[/^rg$/,/^-[nilcwFtgA-C\d]{1,4}$/],[/^git (status|log|diff|show|blame)$/,/^(-[sbpn]|-\d+|--(short|branch|oneline|stat|shortstat|name-only|name-status|graph|all|cached|staged|no-color))$/],
  [/^((npm|pnpm|yarn) (test|run (test|lint|build|check|typecheck))|npx (jest|eslint|vitest run)|jest|eslint|vitest run|dotnet (test|build))$/,/^$/],[/^(npx )?tsc --noemit$/,/^$/],[/^((python3?|py) -m )?pytest$/,/^(-[qvxs]{1,3}|--maxfail=\d+)$/],[/^cargo (test|build|check|clippy)$/,/^(--release|--all|--workspace)$/],[/^go (test|build|vet)$/,/^(-v|-race)$/],[/^node (--version|-v)$/,/^$/]],
  BANSORDET=/^(?!\\\\|\/\/|-.*\\)(?:[\w.\/\\=:*+-]|,(?=\w))+$/,BANSSTI=/^(?!.*:\/\/)(?:[a-z]:)?[^:]*$/i;
const bansTrygg=s=>s.length<300&&s.split(' && ').every(d=>{const W=d.trim().split(/ +/);if(!W.every(w=>BANSORDET.test(w)))return false;for(let n=Math.min(4,W.length);n;n--){const r=BANSLES.find(([r])=>r.test(W.slice(0,n).join(' ').toLowerCase()));if(r)return(W[0].toLowerCase()===W[0]||/^Get-/.test(W[0]))&&W.slice(n).every(w=>w[0]==='-'?r[1].test(w):BANSSTI.test(w)&&!/^(npm|pnpm|yarn)$/.test(W[0]))}return false});
const bansObs=(q,s)=>BANSOBS.filter(([r],i)=>r.test(s)||!i&&q.gjor==='delete something'||i===2&&q.gjor==='open a web page').map(x=>x[1]),bansOrd=s=>BANSORD.filter(([r])=>r.test(s)).map(x=>x[1]);
// Det raden viser: {s: kommandoen, q: spørsmålet, m: en linje til, K: [[svaret, teksten]], obs}. Uten K er det bare Open.
function bansInn(q){
  const{o,svar}=aspLag(q),kan=svar[0]!==null;
  if(q.V){const x=q.V[0];if(q.V.length>1)return{K:[]};if(o.s===SVFOR)return{m:SVFOR,K:[]};return{q:x.q,m:o.s===x.q?'':o.s,obs:bansOrd([x.q,...x.o.flat()].filter(Boolean).join('. ')),K:kan?x.o.map(([t,b],i)=>[i,t,b]):[]}}
  // Et verktøy MAYA ikke kjenner, kan gjøre hva som helst. Da må du lese det i samtalen.
  const s=kan?aspHva(q):'';if(!s)return{m:o.s,K:[]};return{s,m:o.s.slice(s.length).trim(),obs:bansObs(q,s),trygg:q.gjor==='run a command'&&bansTrygg(s),K:q.gjor?[['j','Allow once'],['n','Deny']]:[]};
}
const bansSi=(t,neste,id)=>`<span class="bansu"><span>${ic('check')}${esc(t)}</span>${neste?`<button class="bt liten" data-do="bansneste" data-id="${esc(id)}">Next question</button>`:''}</span>`;
function bansRad(e,q){
  const v=e.v,nr=bansNr(q),svart=e.slutt||bansSvart.get(nr)||'',open=`<button class="bt liten uten" data-do="vgjor" data-id="${esc(v.id)}">Open</button>`,svar=`<button class="bt liten" data-do="vgjor" data-id="${esc(v.id)}">Answer</button>`;let inn='';
  if(svart)inn=bansSi(svart,e.neste,v.id);
  else if(nr){const d=bansInn(q),ro=bansGaar?' aria-disabled="true"':'',fare=d.obs?.length;
    inn=`${d.s?`<code class="bansk">${esc(d.s)}</code>`:''}${d.q?`<span class="bansq">${esc(d.q)}</span>`:''}${d.m?`<span class="m bansm">${esc(d.m)}</span>`:''}${fare?`<span class="bansf">${ic('triangle-alert')}${d.obs.map(esc).join('. ')}</span>`:''}<span class="vkn bansv">${d.K.map(([i,t,b])=>`<button class="bt liten${i==='j'&&d.trygg&&!fare?' bk':''}" data-do="bansvar" data-id="${esc(nr+'|'+i)}"${b?` data-tip="${esc(b)}"`:''}${ro}>${esc(t)}</button>`).join('')}${d.K.length?open:svar}</span>`}
  return`<div class="var bansr ${v.l?'':'ulest'}" data-vr="${esc(v.id)}" tabindex="-1"${svart&&e.h?` style="min-height:${e.h}px"`:''}>${vIkon(v)}<span class="vtx"><span class="bansh"><b>${esc(v.T)}</b>${inn?vKl(v)+vPrikk(v.l):''}</span>${v.s?`<span class="m">${esc(v.s)}</span>`:''}${inn}</span>${inn?'':svar+vPrikk(v.l)}</div>`;
}
/* ---------- Listen står stille ---------- */
const bansDag=v=>vMaa(v)?'Needs you':near(until(key(v.at))*-1);
// Radene i rekkefølge. Peker du på listen, beholder alle plassen og høyden sin: en rad som er borte, blir stående, og en ny venter til musa er ute.
function bansFlett(L,M){
  const fast=vOver(),nå=Date.now(),F=bansVist,ny=v=>({id:v.id,v,g:bansDag(v),q:v.t==='aispor'?bansNr(M.get(v.id.slice(6))):''});bansVent=false;if(!F)return bansVist=L.map(ny);
  const I=new Map(L.map(v=>[v.id,v])),B=F.map(p=>{const v=I.get(p.id),n=v&&ny(v);
    if(n&&n.q===p.q)return{...n,g:fast?p.g:n.g,h:p.h};if(n&&!p.q&&fast){bansVent=true;return{...p,v}}if(n&&!fast)return n;
    const t=p.t||nå;if(!fast&&(!p.q||nå-t>=BANSUT))return null;bansVent=true;
    return{...p,v:v||p.v,t,slutt:p.slutt||bansSvart.get(p.q)||(!p.q?'':n&&!n.q?'Answer it in the chat':!AINAA||n||AINAA.L.some(r=>'aispor'+r.id===p.id)?'Answered somewhere else':'No longer waiting'),neste:!!n?.q&&n.q!==p.q}}).filter(Boolean),
    H=new Set(F.map(p=>p.id)),N=L.filter(v=>!H.has(v.id)).map(ny);
  if(fast){bansVent||=N.length>0||B.some((e,i)=>e.id!==L[i]?.id);return bansVist=B}
  return bansVist=bansVent?[...N,...B]:L.map(v=>B.find(e=>e.id===v.id)||ny(v));
}
// Etter hver tegning: høyden på radene, og hvor lenge hver knapp har stått stille.
function bansEtter(){
  const N=new Map;for(const b of $('vp').querySelectorAll('[data-do=bansvar]')){const k=b.dataset.id,x=b.offsetLeft,y=b.offsetTop,f=bansKn.get(k);N.set(k,f&&f.x===x&&f.y===y?f:{x,y,t:Date.now()})}bansKn=N;
  for(const e of bansVist||[])if(e.q&&!e.slutt){const r=$('vp').querySelector(`[data-vr="${CSS.escape(e.id)}"]`);if(r)e.h=r.offsetHeight}
}
const bansNull=()=>{bansVist=null;bansVent=false;bansKn=new Map};
/* ---------- Trykket ---------- */
async function bansTrykk(d){
  const[nr,h,i]=d.split('|'),k=nr+'|'+h,nå=Date.now(),f=bansKn.get(d);if(acKlikk>1||bansGaar||bansSvart.has(k)||nå-acSvarT<900||!f||nå-f.t<BANSRO)return;
  // Spørsmålet må være det raden viser, og det samtalen venter på nå. Hovedprogrammet sjekker nr og h en gang til.
  const e=bansVist?.find(e=>e.q===k&&!e.slutt),q=e&&bansSpm().get(e.id.slice(6)),inn=q&&bansNr(q)===k&&bansInn(q).K.find(x=>String(x[0])===i);if(!inn||playing()){tegnVarsler();return void aspHent()}
  bansGaar=k;acSvarT=nå;tegnVarsler();let r='feil';try{r=await aspTrykk(q,[i==='j'?true:i==='n'?false:+i],0,'')}finally{bansGaar=''}
  if(r==='ok')bansSvart.set(k,i==='j'?'Allowed once':i==='n'?'Denied':`Answered: ${inn[1]}`);else if(r==='borte')bansSvart.set(k,'Answered somewhere else');else return vLukk();
  if(bansSvart.size>50)bansSvart.delete(bansSvart.keys().next().value);tegnVarsler();
}
const bansNeste=id=>{const e=bansVist?.find(e=>e.id===id),v=synVarsler().find(v=>v.id===id);if(!e||!v)return tegnVarsler();Object.assign(e,{q:bansNr(bansSpm().get(id.slice(6))),slutt:'',neste:false,t:0,h:0});tegnVarsler()};
// En tast som holdes nede, svarer aldri på det neste spørsmålet.
document.addEventListener('keydown',e=>{if(e.repeat&&(e.key==='Enter'||e.key===' ')&&e.target.closest?.('.bansr'))e.preventDefault()},true);
