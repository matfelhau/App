/* ---------- Toppen av siden, og hvor de korte beskjedene står ---------- */
// Kan siden bare rulles litt, blir overskriften stående. Ellers ser den klemt ut mot kanten. Sider med noe annet fast øverst holdes utenfor.
const toppFast=()=>{const m=$('main'),r=m.scrollHeight-m.clientHeight;m.classList.toggle('stt',document.body.classList.contains('own')&&r>1&&r<200&&!m.querySelector('.sk,.sbd,.tbk,.sgfl,.bpn,.hav,.fhr'))};
// Beskjedene står nederst til høyre inne i siden: aldri over sangen, sangteksten eller linjen nederst.
const MSGKNAPP='.yub .bk,.gmsb';
function msgPlass(){
  const r=$('main').getBoundingClientRect(),l=$('slin'),bunn=Math.min(r.bottom,innerHeight-(l.hidden?0:l.offsetHeight)),v=document.querySelector('.sbb')?.offsetHeight||0,s=$('msg').style,y=$('lyrics'),L=y.hidden?null:y.getBoundingClientRect();
  // Er boksen med sangteksten åpen, står beskjeden til venstre for den når det er plass.
  const h=Math.max(14,innerWidth-r.right+18,L&&L.left-r.left>300?innerWidth-L.left+12:0);
  // Er en økt åpen i panelet, står beskjeden til venstre for det, eller over skrivefeltet når det ikke er plass.
  const p=$('aich')?.getBoundingClientRect(),ved=p&&p.left-r.left>300,over=p&&!ved?innerHeight-$('aich').querySelector('footer').getBoundingClientRect().top+10:0;
  // Den siste raden i Your own look har hovedknappen nederst til høyre, og Game Market har Buy og Sell der. Da står beskjeden over dem.
  const k=document.querySelector(MSGKNAPP)?.getBoundingClientRect(),under=k&&k.top<bunn&&k.bottom>bunn-120?innerHeight-k.top+12:0;
  s.setProperty('--msgh',(ved?Math.max(h,innerWidth-p.left+12):h)+'px');s.setProperty('--msgb',Math.max(14,innerHeight-bunn+18+(v?v+18:0),over,under)+'px');
}
const toppSe=new ResizeObserver(()=>{toppFast();msgPlass()});for(const n of['main','view','slin','lyrics'])toppSe.observe($(n));addEventListener('resize',msgPlass);$('main').addEventListener('scroll',()=>{if(!$('msg').hidden&&document.querySelector(MSGKNAPP))msgPlass()},{passive:true});
