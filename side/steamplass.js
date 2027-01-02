/* Library: spillene som venter på en oppdatering i Steam, på én linje (Mathias valgte B 2.1.2027). Og «Make room» på siden for et spill som kommer (A 2.1.2027). Settes inn foran start.js av build.py.
   MAYA oppdaterer og sletter aldri noe selv. Knappene åpner Steam, og resten gjøres der. Størrelsene er de Steam skriver på PC-en, og ingenting nytt leses. */
const SPMED=5,SPRO=14;let spAlle=false;
// Bare spill som ligger på PC-en. De som venter mest, står først.
function spVenter(A){
  const L=A.filter(nyttInn).sort((a,b)=>b.v.o-a.v.o);if(!L.length)return'';const V=spAlle||L.length<=SPMED?L:L.slice(0,SPMED-1),spiller=aapentSpill()||playing(),t='Open downloads in Steam';
  return`<div class="spvl" role="group" aria-label="Waiting for an update"><div>${V.map(x=>`<a href="${sideAdr(sideFor(x))}">${spillPynt(x)}<span><b>${esc(visX(x))}</b><small>${opTekst(x).replace('Update, ','').replace('An update is waiting','Waiting')}</small></span></a>`).join('')}${L.length>V.length?`<button class="lnk" data-do="spalle">${L.length-V.length} more</button>`:''}</div><button class="bt bk" data-do="spned"${spiller?' '+sperret(t,'When you are done playing'):''}>${ic('download')}${t}</button></div>`;
}
function spNed(){
  if(aapentSpill()||playing())return;if(demo)return say('In the app on your PC, the downloads in Steam would open now.');
  desk.childProcess.spawn('rundll32.exe',['url.dll,FileProtocolHandler','steam://open/downloads']).on('error',f=>say('Couldn’t open Steam: '+grunn(f)));
}
/* ---------- Make room ---------- */
// plValg={Steam-id til spillet som kommer: id-ene du har krysset av}. plAapnet er de du har åpnet i butikken sin, så neste trykk går til det neste.
const plValg=new Map,plAapnet=new Set,plValgt=s=>{if(!plValg.has(s))plValg.set(s,new Set);return plValg.get(s)};let plAlle=false;
// Spill på den samme disken, med kjent størrelse, som ikke er spilt på to uker. Lengst siden først, og de du aldri har spilt, til slutt.
function plSpill(disk){
  const G=aapentSpill()?.n,sist=x=>x.sist||0,fri=+dayAt(SPRO);
  return synlige().filter(x=>x.s==='ok'&&x.v?.b&&x.gb>=1&&vareDisk(x)===disk&&!kjorer(x)&&x.m!==G&&!(sist(x)>fri)).sort((a,b)=>(!sist(a))-(!sist(b))||sist(a)-sist(b)||b.gb-a.gb);
}
function plDel(x,gb,ledig){
  const disk=steamDisk();if(!x.s||!(gb>0)||!(ledig<gb))return'';const L=plSpill(disk);if(!L.length)return'';
  const V=plValgt(x.s),valgt=L.filter(y=>V.has(y.id)),ut=add(valgt.map(y=>y.gb)),blir=ledig+ut,nok=blir>=gb,hel=Math.max(gb*1.18,Math.min(blir,gb*1.6)),neste=valgt.find(y=>!plAapnet.has(y.id))||valgt[0],p=v=>Math.min(100,v/hel*100).toFixed(2),vis=plAlle?L:L.slice(0,5);for(const y of L)VIST.set(y.id,y);
  const tekst=`${nf(Math.floor(blir))} GB free${ut?nok?`, enough for ${esc(x.n)}`:`, ${nf(Math.ceil(gb-blir))} GB short`:`, ${nf(Math.ceil(gb-ledig))} GB short`}`;
  return`<section class="plsx">${hdr('Make room','',`<button class="bt bk" data-do="plaapne" data-id="${esc(neste?.id||'')}"${neste?'':' '+sperret('Uninstall','Choose a game first')}>${neste?`Open ${esc(visX(neste))} in ${esc(neste.v.b)}`:'Uninstall'}</button>`)}
  <div class="plbx"><div class="plbr" aria-hidden="true"><i style="width:${p(ledig)}%"></i>${ut?`<i class="plbu" style="left:${p(ledig)}%;width:${(p(blir)-p(ledig)).toFixed(2)}%"></i>`:''}<s style="left:${p(gb)}%"></s></div><span role="status">${tekst}</span></div>
  <ul>${vis.map(y=>`<li><label><input type="checkbox" data-pl="${esc(y.id)}" ${V.has(y.id)?'checked':''}>${spillPynt(y)}<span><b>${esc(visX(y))}</b><small>${y.sist?`Last played ${fmt(y.sist,{day:'numeric',month:'long',year:key(y.sist).slice(0,4)===key(Date.now()).slice(0,4)?undefined:'numeric'})}`:sistTekst(y)}</small></span><em>${gbTekst(y.gb)}</em></label></li>`).join('')}</ul>${L.length>5?`<button class="bt" data-do="plalle">${plAlle?'Show fewer':`Show all ${L.length}`}</button>`:''}<p class="m plsl" id="plsl" role="status">${neste&&plAapnet.has(neste.id)||valgt.some(y=>plAapnet.has(y.id))?esc(SLIK[valgt.findLast(y=>plAapnet.has(y.id)).v.b]||''):''}</p></section>`;
}
document.addEventListener('change',e=>{const k=e.target.dataset?.pl;if(!k)return;const x=komSpill(sideNavn);if(!x?.s)return;const V=plValgt(x.s);e.target.checked?V.add(k):V.delete(k);draw();document.querySelector(`[data-pl="${CSS.escape(k)}"]`)?.focus({preventScroll:true})});
const SPLDO={spalle:()=>{spAlle=true;draw()},spned:spNed,plalle:()=>{plAlle=!plAlle;draw()},plaapne:id=>{const x=finnSpill(id);if(!x)return;iButikk(x,true);plAapnet.add(id);draw()}};
addEventListener('hashchange',()=>{spAlle=plAlle=false;plAapnet.clear()});
