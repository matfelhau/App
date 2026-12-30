// Hvor vinduet står. Det åpner der det sto sist, også etter en omstart eller en ny utgave, og aldri utenfor skjermene som er koblet til.
// state.vindu={x,y,b,h,maks}: plassen i Windows sine punkter, og om det fylte hele skjermen.
module.exports=({screen,state,saveState})=>{
  const BRED=1400,HOY=940,MINB=420,MINH=440,hel=v=>['x','y','b','h'].every(k=>Number.isFinite(v?.[k]))&&v.b>=MINB&&v.h>=MINH-1;
  // Tittellinjen må kunne tas i: minst 120 punkter av den på én skjerm. Et vindu som er festet til kanten, stikker noen punkter utenfor, og det er i orden.
  const paa=v=>screen.getAllDisplays().map(d=>d.workArea).find(a=>Math.min(v.x+v.b,a.x+a.width)-Math.max(v.x,a.x)>=120&&v.y>=a.y-12&&v.y<=a.y+a.height-40);
  // Det gamle vinduet på 1400 × 940 er større enn hele skjermen med 150 % på 1080p.
  const midt=(b,h,a)=>{const w=Math.min(b,a.width),q=Math.min(h,a.height);return{x:Math.round(a.x+(a.width-w)/2),y:Math.round(a.y+(a.height-q)/2),width:w,height:q}};
  const plass=v=>{if(!hel(v))return midt(BRED,HOY,screen.getPrimaryDisplay().workArea);const a=paa(v);if(!a)return midt(v.b,v.h,screen.getDisplayMatching({x:v.x,y:v.y,width:v.b,height:v.h}).workArea);
    return{x:v.x,y:v.y,width:Math.min(v.b,a.width+20),height:Math.min(v.h,a.height+20)}};
  let win=null,vent=null,vist=false,maks=!!state.vindu?.maks;
  const lagre=()=>{clearTimeout(vent);vent=null;if(!win||win.isDestroyed()||!win.isVisible()||win.isMinimized()||win.isFullScreen())return;
    const m=win.isMaximized(),n=win.getBounds();let b=m?win.getNormalBounds():n;
    // Fyller det skjerm to, skal det åpne der, også når plassen fra før hørte til skjerm én.
    if(m){const d=screen.getDisplayMatching(n);if(screen.getDisplayMatching(b).id!==d.id)b=midt(b.width,b.height,d.workArea)}
    const v={x:b.x,y:b.y,b:b.width,h:b.height,maks:m};if(JSON.stringify(v)===JSON.stringify(state.vindu))return;state.vindu=v;saveState()};
  const snart=()=>{clearTimeout(vent);vent=setTimeout(lagre,700)};
  const sjekk=()=>{if(!win||win.isDestroyed()||win.isMinimized()||win.isMaximized())return;const b=win.getBounds(),v={x:b.x,y:b.y,b:b.width,h:b.height};if(!paa(v))win.setBounds(plass(v))};
  return{start:()=>plass(state.vindu),lagre,sjekk,
    folg:w=>{win=w;const til=plass(state.vindu),b=w.getBounds();
      // Skjermer med ulik skalering: størrelsen kan være regnet ut for feil skjerm til vinduet står på den rette.
      if(['x','y','width','height'].some(k=>Math.abs(b[k]-til[k])>2))w.setBounds(til);
      for(const e of['move','resize','maximize','unmaximize','restore'])w.on(e,snart);
      // Kobles en skjerm fra, flytter Windows et synlig vindu selv. Bare det som står utenfor etterpå, flyttes her. Et skjult vindu sjekkes når det vises.
      for(const e of['display-removed','display-metrics-changed'])screen.on(e,()=>setTimeout(()=>{if(!w.isDestroyed()&&w.isVisible())sjekk()},1500))},
    // Startet MAYA i skuffen sammen med Windows, kan skjerm to ha våknet siden. maximize() viser vinduet, så det venter også hit.
    vis:()=>{if(!vist){vist=true;if(!win.isVisible())win.setBounds(plass(state.vindu))}sjekk();if(maks){maks=false;win.maximize()}}};
};
