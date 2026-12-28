/* Library: spillet åpnet ved siden av. Trykk på bildet åpner det, navnet og dobbelttrykk går til siden. Settes inn foran start.js av build.py. */
let bpan='',bpRekke=[],bpTrykk=null;
const bpUker=x=>x.m?Array.from({length:12},(_,i)=>span((11-i)*7+6,(11-i)*7,'a:'+x.m)):[];
const bpBilder=x=>sbListe().L.filter(b=>b.n===x.n).length;
function bpanel(x){
  const i=bpRekke.indexOf(x.id),pil=(d,k,t)=>`<button class="bt ikon" data-do="bpbla" data-id="${d}" aria-label="${t}" title="${t}" ${bpRekke.length<2?'disabled':''}>${ic(k)}</button>`,uke=x.m?span(6,0,'a:'+x.m):0,P=bpUker(x),a=prFremd(x),H=hyFor(x),q=iKo(x),S=x.m?store.sess.filter(s=>s.n===x.m&&s.m>=1).length:0,B=bpBilder(x),r=osRamme.get(x.m)||(x.m&&x.min>=1?rang(x.min):null),topp=Math.max(0,...P),disk=/^[a-z]:/i.exec(x.v?.d||'')?.[0].toUpperCase(),
    T=[[x.min>=1?x.min<600?dur(x.min):heleTimer(x.min):'0 min','in all'],[dur(uke),'last 7 days'],...(x.s==='ok'&&x.gb?[[gbTekst(x.gb),disk?`on ${disk}`:'on your PC']]:[])],rad=(k,i,t,v)=>`<button data-do="${k}" data-id="${esc(x.id)}">${ic(i)}<span>${t}</span><span class="m el">${v}</span></button>`;
  return`<aside class="bpn" aria-label="${esc(visX(x))}" data-spill="${esc(x.id)}"><button class="bt bptb" data-do="bplukk">${ic('arrow-left')}Library</button><div class="bpb">${spillBilde(x)?`<span class="bi" data-pic="${esc(x.id)}"></span>`:`<span class="bi uten" style="--t:${spillTone(x)}">${storIko(x)}</span>`}</div><div class="bpc"><div class="bph"><h2 class="el" title="${esc(visX(x))}">${esc(visX(x))}</h2>${pil(-1,'chevron-left','Previous game')}${pil(1,'chevron-right','Next game')}<button class="bt ikon" data-do="bplukk" id="bpx" aria-label="Close" title="Close">${ic('x')}</button></div><p class="m">${sistSpilt(x,true)}</p><div class="bpk">${spillKnapp(x)}<a class="bt" href="${sideAdr(sideFor(x))}">Open</a></div>${stSteg(x)}${nyttInn(x)?`<p class="bpop">${ic('download')}${opTekst(x)}</p>`:''}<div class="bpt">${T.map(([v,t])=>`<div><b>${v}</b><span class="m">${t}</span></div>`).join('')}</div>${a?`<div class="bpap"><div><b>Achievements</b><span class="m">${nf(a[0])} of ${nf(a[1])}</span></div>${bar(a[0]/a[1]*100)}</div>`:''}${topp>=1?`<div class="bpg"><h3>Last 12 weeks<span class="m">Top week: ${dur(topp)}</span></h3>${spark(P,spillTone(x))}</div>`:''}<div class="bpr">${rad('bphylle','layers','Shelf',H.length?esc(H.map(h=>h.n).join(', ')):'None')}${rad('bpko','list','Queue',q<0?'Not in it':`Number ${q+1}`)}${r&&x.m?rad('bpkort','square','Card',r===TOM?'No frame yet':r[0]):''}${S?rad('spillokt','history','Sessions',nf(S)):''}${B?rad('bpbilder','image','Screenshots',nf(B)):''}</div></div></aside>`;
}
// Spillet du trykker på, blir stående der det er på skjermen når panelet åpnes og lukkes, selv om radene får færre eller flere bilder.
function bpHold(id,gjor){
  const alle=()=>[...document.querySelectorAll(`.bib [data-spill="${CSS.escape(id)}"]`)].filter(e=>e.getClientRects().length),y=e=>e.getBoundingClientRect().top,midt=innerHeight/2,F=alle(),i=F.reduce((a,e,j)=>Math.abs(y(e)-midt)<Math.abs(y(F[a])-midt)?j:a,0),m=faRuller(),fra=F.length?y(F[i]):null;
  gjor();if(fra===null)return;
  for(let n=0;n<4;n++){const e=alle()[i],d=e?y(e)-fra:0;if(Math.abs(d)<1)break;const mangler=m.scrollTop+d-(m.scrollHeight-m.clientHeight);if(mangler>0)ssSett(ssLuft+mangler);m.scrollTo({top:m.scrollTop+d,behavior:'instant'})}
}
const bpApne=id=>{if(bfAapen())$('bfil').remove();bpHold(id,()=>{bpan=id;draw()})};
// Siden flytter seg når panelet åpnes. Det andre trykket i et dobbelttrykk gjelder derfor spillet du traff først, og kan aldri starte et annet.
document.addEventListener('click',e=>{
  if(e.detail>1&&bpTrykk&&Date.now()-bpTrykk.t<600){e.preventDefault();e.stopImmediatePropagation();const x=finnSpill(bpTrykk.id);bpTrykk=null;if(x)location.hash=sideAdr(sideFor(x));return}bpTrykk=null;
  const s=e.target.closest?.('.bib .spk[data-spill],.bib .blr[data-spill]');if(!s||page!=='spill'||sideNavn||e.detail>1||e.target.closest('a,button:not(.osv)')||paaKnapp({querySelectorAll:()=>[...s.querySelectorAll('a,button:not(.osv)')]},e)||getSelection()?.toString())return;
  e.stopImmediatePropagation();const id=s.dataset.spill;if(e.detail)bpTrykk={id,t:Date.now()};bpan===id?(bpTrykk&&(bpTrykk.id=id),bpLukk()):bpApne(id);
},true);
function bpLukk(){const id=bpan;if(!id)return;bpHold(id,()=>{bpan='';draw()});document.querySelector(`.bib [data-spill="${CSS.escape(id)}"] :is(.osv,.til)`)?.focus({preventScroll:true})}
document.addEventListener('keydown',e=>{if(!bpan||page!=='spill'||sideNavn||spillFane()!=='bib'||['vegg','aar'].includes(bform)||$('smeny')||$('dlg').open||bfAapen()||vApen||e.target.closest?.('#top,#bfil'))return;
  if(e.key==='Escape'&&!(e.target.id==='bsok'&&bsok)){e.preventDefault();bpLukk()}else if(e.target.closest?.('.bpn')&&(e.key==='ArrowLeft'||e.key==='ArrowRight')){e.preventDefault();bpBla(e.key==='ArrowLeft'?-1:1)}});
const bpBla=d=>{const n=bpRekke.length;if(n<2)return;bpan=bpRekke[(Math.max(0,bpRekke.indexOf(bpan))+ +d+n)%n];draw()};
// Panelet ruller for seg selv og er aldri høyere enn siden.
{const m=document.getElementById('main');new ResizeObserver(()=>document.documentElement.style.setProperty('--mh',Math.min(m.clientHeight,innerHeight)+'px')).observe(m)}
const bpVed=e=>{const r=(e||document.activeElement)?.getBoundingClientRect?.();return r?[r.left,r.bottom+4]:[200,200]};
const BPDO={bpan:id=>bpan===id?bpLukk():bpApne(id),bplukk:bpLukk,bpbla:bpBla,bphylle:id=>{const x=finnSpill(id);if(x)hyMeny(x,...bpVed(document.querySelector('.bpr [data-do=bphylle]')))},bpko:id=>{const x=finnSpill(id);if(!x)return;iKo(x)>=0?(BDO.sfane('ko'),location.hash='spill'):leggIKo(x.n)},bpkort:id=>{const x=finnSpill(id);if(x?.m)VDO.tilkort(x.m)},
  bpbilder:id=>{const x=finnSpill(id);if(!x)return;location.hash=sideAdr(sideFor(x));addEventListener('hashchange',()=>setTimeout(()=>FANEDO.sgfane('bilder')),{once:true})}};
