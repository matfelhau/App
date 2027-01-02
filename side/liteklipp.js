/* Det lille vinduet: det nyeste klippet og bildet fra i dag, klare til å limes inn. Settes inn foran start.js av build.py.
   Et klipp som er for stort, blir en mindre kopi først, med størrelsen du valgte sist under Share (klippvis.js). Opptaket ditt blir aldri endret. */
// LKB er bildene på de to flisene: {nøkkelen: data-adressen, '' når den ikke finnes}. LKS er det som skjer etter Copy: {id, st: 'jobb', 'ok' eller 'feil', t}.
const LKB=new Map;let LKS=null,lkHentT=0;
const lkIdag=t=>key(t)===key(Date.now()),lkTom=()=>{if(!liteSok&&!liteVelg)liteVis('')};
function lkNyest(){
  const k=(OQL||[]).filter(oqSkjult()).find(x=>x.type==='klipp'&&!x.u&&lkIdag(x.s)),b=SB?.length?sbListe().L.find(x=>!x.sky&&x.n!=='Steam'&&lkIdag(x.t))||sbListe().L.find(x=>!x.sky&&lkIdag(x.t)):null;return[k,b];
}
// Listene leses på nytt hver gang vinduet åpnes. Kommer det noe nytt, tegnes raden på nytt så lenge feltet er tomt.
async function lkHent(){
  if(!own||demo||playing()||Date.now()-lkHentT<3e3)return;lkHentT=Date.now();const før=lkNyest().map(x=>x?.id).join();if(store.opptak||OQ){oqVent=0;await oqLes()}await hentSkjerm(3e3);const V=lkNyest();let ny=V.map(x=>x?.id).join()!==før;
  for(const[i,x]of V.entries()){if(!x||LKB.has(x.id))continue;const u=await desk.fs.readFile((i?'litebilde:':'opptakbilde:')+x.id).catch(()=>'');LKB.set(x.id,/^data:image\/jpeg;base64,[\w+/=]+$/.test(u)?u:'');ny=true;while(LKB.size>12)LKB.delete(LKB.keys().next().value)}
  if(ny)lkTom();
}
const lkKopier=(id,f)=>async()=>{
  if(LKS?.st==='jobb')return;const S=LKS={id,st:'jobb'};lkTom();try{S.t=await f();S.st='ok'}catch(e){S.st='feil';S.t=/OPPTATT/.test(e?.message)||playing()?'Close the game first':/FORLANG/.test(e?.message)?'It is too long':'Couldn’t copy it'}if(LKS===S)lkTom();
};
// Er klippet lite nok, og uten kamera, kopieres filen selv. Ellers lages en kopi som i Share. Får den ikke plass i noen av størrelsene, kopieres filen selv.
function lkKlipp(x){
  const kam=!!x.k,passer=k=>!!kvDelPlan(KVDELMB[k],x.l),v=KVDELMB[kvDelV]&&passer(kvDelV)?kvDelV:['d','b'].find(passer)||'';if(!v||!kam&&x.b<=KVDELMB[v]*1e6)return desk.fs.writeFile('opptakkopi:',x.id);
  return desk.fs.writeFile('opptakdel:',`${x.id}|${kam?1:''}|${v}`).then(r=>{if(r!=='utklipp')return'Saved in Downloads'});
}
function liteNytt(){
  const[k,b]=lkNyest();if(!k&&!b)return'';
  const flis=(x,navn,t,lengde,f)=>{const u=LKB.get(x.id),S=LKS?.id===x.id?LKS:null,j=S?.st==='jobb';lite.push([lkKopier(x.id,f),false]);
    return`<div><span class="lkf">${u?`<img src="${u}" alt="">`:ic(lengde?'video':'image')}${lengde?`<i>${lengde}</i>`:''}</span><div><span><b>${navn}</b><span class="m el">${S?.t||(j&&lengde?'Making the copy…':`Today, ${klok(t)}`)}</span></span><button class="bt" data-hit="${lite.length-1}" data-bli="1" aria-label="Copy the ${navn.toLowerCase()}"${j?' disabled':''}>${j?aySpinn:ic(S?.st==='ok'?'check':'copy')}${S?.st==='ok'&&!S.t?'Copied':'Copy'}</button></div></div>`};
  return`<section><h6>Just now</h6><div class="lkn">${k?flis(k,'Clip',k.s+k.l*1e3,oqLen(k.l),()=>lkKlipp(k)):''}${b?flis(b,'Picture',b.t,'',()=>sbKopier([b.id]).then(()=>'')):''}</div></section>`;
}
