/* ---------- Toppen av siden, og hvor de korte beskjedene står ---------- */
// Kan siden bare rulles litt, blir overskriften stående. Ellers ser den klemt ut mot kanten. Sider med noe annet fast øverst holdes utenfor.
const toppFast=()=>{const m=$('main'),r=m.scrollHeight-m.clientHeight;m.classList.toggle('stt',document.body.classList.contains('own')&&r>1&&r<200&&!m.querySelector('.sk,.sbd,.tbk,.sgfl,.bpn,.hav,.fhr'))};
// Beskjedene står nederst til høyre inne i siden: aldri over sangen, sangteksten eller linjen nederst.
function msgPlass(){
  const r=$('main').getBoundingClientRect(),l=$('slin'),bunn=Math.min(r.bottom,innerHeight-(l.hidden?0:l.offsetHeight)),v=document.querySelector('.sbb')?.offsetHeight||0,s=$('msg').style,y=$('lyrics'),L=y.hidden?null:y.getBoundingClientRect();
  // Er boksen med sangteksten åpen, står beskjeden til venstre for den når det er plass.
  const h=Math.max(14,innerWidth-r.right+18,L&&L.left-r.left>300?innerWidth-L.left+12:0);
  s.setProperty('--msgh',h+'px');s.setProperty('--msgb',Math.max(14,innerHeight-bunn+18+(v?v+18:0))+'px');
}
const toppSe=new ResizeObserver(()=>{toppFast();msgPlass()});for(const n of['main','view','slin','lyrics'])toppSe.observe($(n));addEventListener('resize',msgPlass);
