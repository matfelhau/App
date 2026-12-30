/* Rekkefølgen på sidene i menyen: dra en side dit du vil ha den, eller høyreklikk på den. PAGES står som den er, for søket og startsiden bruker den også. Settes inn foran menyer.js av build.py. */
// store.menyrekke er sidene i din rekkefølge. Settings er aldri med, og en side som er ny i en senere utgave, kommer rett etter den den står etter i PAGES.
function mrAlle(valgt=store.menyrekke){
  const P=PAGES.slice(0,-1).filter(tnVis);for(const[k,n,i,etter]of TKEKSTRA)if(k!=='prest'||pqKan()||page==='prest')P.splice(P.findIndex(p=>p[0]===etter)+1,0,[k,n,i]);
  const V=Array.isArray(valgt)?[...new Set(valgt)].filter(k=>P.some(p=>p[0]===k)):[];if(!V.length)return P;
  P.forEach(([k],i)=>{if(!V.includes(k))V.splice(i?V.indexOf(P[i-1][0])+1:0,0,k)});return V.map(k=>P.find(p=>p[0]===k));
}
// Sidene som egne punkter i de andre menyene. De fire ekstra finnes bare i to kolonner, og der flyttes en side innenfor sin egen del.
// Øverst på siden er det ikke plass til flere, så der ligger Clips under More.
const menySider=()=>mrAlle().filter(p=>!TKEKSTRA.some(e=>e[0]===p[0])&&!(p[0]==='clips'&&menyForm()==='topp')),mrSynlig=k=>menyForm()==='liste'?tkSider(TKDELER.find(d=>d[3].includes(k))[0]):menySider();
// til er siden den slippes ved, og etter sier hvilken side av den.
function menyFlytt(k,til,etter){
  const N=mrAlle().map(p=>p[0]),V=N.filter(x=>x!==k),i=V.indexOf(til);if(k===til||i<0||!N.includes(k))return;V.splice(i+(etter?1:0),0,k);if(V.join()===N.join())return;
  const før=store.menyrekke;store.menyrekke=V.join()===mrAlle(null).map(p=>p[0]).join()?undefined:V;undone=()=>store.menyrekke=før;save();draw();say(`Moved ${mrAlle().find(p=>p[0]===k)[1]}.`,true);
}
const mrNull=()=>{const før=store.menyrekke;store.menyrekke=undefined;undone=()=>store.menyrekke=før;save();draw();say('The menu is back in its first order.',true)};
function mrValg(k){
  const N=mrSynlig(k).map(p=>p[0]),i=N.indexOf(k),flytt=(j,etter)=>()=>{menyFlytt(k,N[j],etter);$('nav').querySelector(`a[data-nk="${k}"]`)?.focus()};
  return[...(i>0?[['arrow-up','Move up',flytt(i-1,false)]]:[]),...(i<N.length-1?[['arrow-down','Move down',flytt(i+1,true)]]:[]),...(store.menyrekke?[null,['undo-2','Back to the first order',mrNull]]:[])];
}
let mrDrar='';const mrRydd=()=>document.querySelectorAll('#nav .mrfor,#nav .mretter,#nav .drar').forEach(e=>e.classList.remove('mrfor','mretter','drar'));
// Hvor den lander: sidene står under hverandre i List og Icons, og ved siden av hverandre øverst og i Tiles.
function mrHer(e){
  if(!mrDrar)return null;const m=e.target.closest?.('#nav .ml'),a=m?.querySelector('a[data-nk]');if(!a||a.dataset.nk===mrDrar)return null;
  const r=a.getBoundingClientRect(),F=menyForm(),bort=F==='topp'||F==='fliser'&&r.width<$('nav').clientWidth*.7;return{m,k:a.dataset.nk,etter:bort?e.clientX>r.x+r.width/2:e.clientY>r.y+r.height/2};
}
document.addEventListener('dragstart',e=>{const a=e.target.closest?.('#nav a[data-nk]');if(!a)return;if(venterPåFil())return e.preventDefault();mpopBort();mrDrar=a.dataset.nk;drar='meny';e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain','');a.closest('.ml').classList.add('drar')});
document.addEventListener('dragover',e=>{if(!mrDrar)return;const h=mrHer(e);document.querySelectorAll('#nav .mrfor,#nav .mretter').forEach(x=>x.classList.remove('mrfor','mretter'));if(h){e.preventDefault();h.m.classList.add(h.etter?'mretter':'mrfor')}});
document.addEventListener('drop',e=>{const h=mrHer(e),k=mrDrar;if(!h)return;e.preventDefault();mrDrar=drar='';mrRydd();menyFlytt(k,h.k,h.etter)});
document.addEventListener('dragend',()=>{if(mrDrar){mrDrar=drar='';mrRydd()}});
document.addEventListener('contextmenu',e=>{const a=e.target.closest?.('#nav a[data-nk]');if(!a)return;e.preventDefault();e.stopImmediatePropagation();mpopBort();const r=a.getBoundingClientRect();meny(mrValg(a.dataset.nk),e.clientX||r.x+20,e.clientY||r.bottom)},true);
