/* ---------- Toppen av siden, og hvor de korte beskjedene står ---------- */
// Kan siden bare rulles litt, blir overskriften stående. Ellers ser den klemt ut mot kanten. Sider med noe annet fast øverst holdes utenfor.
const toppFast=()=>{const m=$('main'),r=m.scrollHeight-m.clientHeight;m.classList.toggle('stt',document.body.classList.contains('own')&&r>1&&r<200&&!m.querySelector('.sk,.sbd,.tbk,.sgfl,.bpn,.hav,.fhr'))};
// Beskjedene står nederst til høyre inne i siden: aldri over sangen, sangteksten eller linjen nederst.
const MSGFRI='.yub .bk,.evlk,.snfl>[data-do=newlink],.gmsb,#tlk';
// glid er true når pillen for talen gjør plass til seg eller gir den tilbake. Ellers følger beskjedene vinduet uten bevegelse.
function msgPlass(glid){
  glid=glid===true;const m=$('msg'),m0=glid&&!m.hidden&&!glRolig()?m.getBoundingClientRect().top:null,R=$('itk'),s=R.style;
  // Er et kort alt på vei et sted, begynner den nye bevegelsen der det er nå.
  if(glid)for(const[e,p]of itPl)if(e.isConnected&&e.offsetWidth)p.t=e.getBoundingClientRect().top;
  if(m.hidden)m.classList.toggle('itbred',!R.hidden&&!R.classList.contains('itsmal'));msgSted();for(const k of['--msgh','--msgb'])s.setProperty(k,m.style.getPropertyValue(k));s.setProperty('--itkb',parseFloat(m.style.getPropertyValue('--msgb')||20)+(m.hidden?0:m.offsetHeight+10)+'px');itGli(glid);
  if(m0!==null&&Math.abs(m0-m.offsetTop)>1)glSpill(m,[{transform:`translateY(${m0-m.offsetTop}px)`},{transform:'none'}],{duration:200,easing:GLSTOR});
}
function msgSted(){
  const r=$('main').getBoundingClientRect(),l=$('slin'),bunn=Math.min(r.bottom,innerHeight-(l.hidden?0:l.offsetHeight)),v=document.querySelector('.sbb')?.offsetHeight||0,s=$('msg').style,y=$('lyrics'),L=y.hidden?null:y.getBoundingClientRect();
  // Er boksen med sangteksten åpen, står beskjeden til venstre for den når det er plass.
  const h=Math.max(14,innerWidth-r.right+18,L&&L.left-r.left>300?innerWidth-L.left+12:0);
  // Er en økt åpen i panelet, står beskjeden til venstre for det, eller over skrivefeltet når det ikke er plass.
  const p=$('aich')?.getBoundingClientRect(),ved=p&&p.left-r.left>300,over=p&&!ved?innerHeight-$('aich').querySelector('footer').getBoundingClientRect().top+10:0;
  // Knappene som ligger helt nederst på en side, kan ikke rulles fram fra under beskjeden. Da står den over dem.
  // Pillen måles der den blir stående, ikke der den er på vei inn.
  let under=0;for(const e of document.querySelectorAll(MSGFRI)){const k=e.getBoundingClientRect(),topp=e.id==='tlk'?e.offsetTop:k.top;if(k.width&&k.right>innerWidth-h-Math.min($('itk').hidden||$('itk').classList.contains('itsmal')?348:400,innerWidth-h-14)&&topp<bunn&&topp+k.height>bunn-120)under=Math.max(under,innerHeight-topp+12)}
  // Det store kortet dekker hele vinduet, også musikklinjen. Da står beskjeden helt nederst.
  if(document.querySelector('.kv')){s.setProperty('--msgh','14px');s.setProperty('--msgb',($('tlk')?.hidden===false?innerHeight-$('tlk').offsetTop+12:14)+'px');return}
  s.setProperty('--msgh',(ved?Math.max(h,innerWidth-p.left+12):h)+'px');s.setProperty('--msgb',Math.max(14,innerHeight-bunn+18+(v?v+18:0),over,under)+'px');
}
const toppSe=new ResizeObserver(()=>{toppFast();msgPlass()});for(const n of['main','view','slin','lyrics','msg'])toppSe.observe($(n));addEventListener('resize',msgPlass);$('main').addEventListener('scroll',()=>{if((!$('msg').hidden||!$('itk').hidden)&&document.querySelector(MSGFRI))msgPlass()},{passive:true});
