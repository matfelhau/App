/* Gjør sidene klare like etter start, så de ikke må laste inn når du åpner dem. Settes inn foran start.js av build.py. */
// Først det som ligger på PC-en: listen over opptak og ikonene til de nyeste prestasjonene. Så, stille, prestasjonene i spill som aldri er hentet. Aldri mens et spill er foran.
let klarT=0;
function klarStart(){
  clearTimeout(klarT);if(!own||demo)return;
  klarT=setTimeout(async()=>{
    if(playing())return klarSenere();if((store.opptak||OQ)&&!OQL)oqLes();klarIkoner();
    klarT=setTimeout(klarPrest,4e4)
  },3e3);
}
const klarSenere=()=>{klarT=setTimeout(klarStart,6e4)};
const klarIkoner=()=>{if(loaded&&PR&&!playing())prVarm(medBuf(()=>pqData().L.slice(0,PVIVIS).map(q=>q.o.i)))};
async function klarPrest(){if(!loaded)return;if(playing())return klarSenere();await pqHent(false,true);klarIkoner()}
