// Plassen til vinduet, med liksomskjermer: src/vindusplass.js. Kjør: node program/vindusplass-test.js
const fs=require('fs'),{EventEmitter}=require('events');let feil=0;const ok=(n,c,x='')=>{if(!c)feil++;console.log((c?'ok   ':'FEIL ')+n,c?'':JSON.stringify(x))},vent=ms=>new Promise(r=>setTimeout(r,ms));
const m={exports:{}};new Function('module','require','process',fs.readFileSync(__dirname+'/src/vindusplass.js','utf8'))(m,require,process);
const sk=(id,x,y,b,h,l=48)=>({id,workArea:{x,y,width:b,height:h-l}}),over=(a,b)=>Math.max(0,Math.min(a.x+a.width,b.x+b.width)-Math.max(a.x,b.x))*Math.max(0,Math.min(a.y+a.height,b.y+b.height)-Math.max(a.y,b.y));
const lag=(D,vindu,bryt)=>{const s=new EventEmitter,state={vindu},S={n:0};s.getAllDisplays=()=>D;s.getPrimaryDisplay=()=>D[0];s.getDisplayMatching=r=>D.slice().sort((a,b)=>over(b.workArea,r)-over(a.workArea,r))[0];const P=m.exports({screen:s,state,saveState:()=>S.n++});let b=P.start();if(bryt)b={...b,width:Math.round(b.width*bryt)};
  const w=new EventEmitter;let maks=false,synlig=false,min=false;Object.assign(w,{isDestroyed:()=>false,isVisible:()=>synlig,isMinimized:()=>min,isMaximized:()=>maks,isFullScreen:()=>false,getBounds:()=>maks?{...s.getDisplayMatching(b).workArea}:{...b},getNormalBounds:()=>({...b}),setBounds:r=>{b={...r};w.emit('move')},maximize:()=>{maks=synlig=true;w.emit('maximize')}});
  P.folg(w);return{P,w,state,S,s,D,b:()=>b,vis:()=>{P.vis();synlig=true},skjul:()=>{P.lagre();synlig=false},min:v=>min=v,maks:()=>maks,fyll:v=>{maks=v}}};
const HD=sk(1,0,0,1920,1080),TO=sk(2,1920,0,1920,1080);
(async()=>{
let a=lag([HD,TO]);ok('første gang: 1400 × 940 midt på skjermen',a.b().width===1400&&a.b().height===940&&a.b().x===260,a.b());
a=lag([sk(1,0,0,1280,720)]);ok('1080p med 150 %: hele vinduet får plass',a.b().x===0&&a.b().y===0&&a.b().width===1280&&a.b().height===672,a.b());
a=lag([sk(1,0,0,960,540)]);ok('1080p med 200 %: hele vinduet får plass',a.b().width===960&&a.b().height===492,a.b());
a=lag([HD,TO]);a.vis();a.w.setBounds({x:2100,y:80,width:1500,height:800});await vent(800);ok('flyttet til skjerm to: huskes',a.state.vindu?.x===2100&&a.state.vindu.b===1500&&a.state.vindu.maks===false&&a.S.n===1,[a.state,a.S]);
let b=lag([HD,TO],a.state.vindu);ok('åpner på skjerm to etter en omstart',b.b().x===2100&&b.b().y===80&&b.b().width===1500,b.b());
b=lag([HD],a.state.vindu);ok('skjerm to er borte: midt på den som er igjen',b.b().x===210&&b.b().y===116&&b.b().width===1500,b.b());
b=lag([HD,TO],a.state.vindu,1.5);ok('størrelsen rettes når den ble regnet ut for feil skjerm',b.b().width===1500,b.b());
b=lag([HD,TO],{x:1913,y:0,b:974,h:1039,maks:false});ok('festet til halve skjerm to står der den sto',b.b().x===1913&&b.b().width===974,b.b());
b=lag([HD,TO],{x:200,y:100,b:1400,h:800,maks:false});b.vis();b.fyll(true);b.w.setBounds;b.w.getBounds=()=>({...TO.workArea});b.w.emit('maximize');await vent(800);ok('fyller skjerm to: huskes på skjerm to',b.state.vindu.maks&&b.state.vindu.x>=1920&&b.state.vindu.b===1400,b.state);
const v=b.state.vindu;b=lag([HD,TO],v);ok('fylt skjerm: vises ikke før den skal',!b.maks());b.vis();ok('og fyller den når vinduet åpnes',b.maks());b.skjul();b.fyll(false);b.vis();ok('bare én gang',!b.maks());
b=lag([HD,TO],a.state.vindu);b.vis();b.skjul();b.D.pop();b.s.emit('display-removed');await vent(1700);ok('skjult når skjermen kobles fra: rører ikke vinduet',b.b().x===2100,b.b());b.vis();ok('men det åpner der du ser det',b.b().x<1920&&b.b().x>=0,b.b());
b=lag([HD,TO],a.state.vindu);b.vis();b.D.pop();b.s.emit('display-removed');await vent(1700);ok('synlig når skjermen kobles fra: hentes inn',b.b().x+b.b().width<=1920,b.b());
b=lag([HD,TO],a.state.vindu);b.vis();b.min(true);b.w.setBounds({x:-32000,y:-32000,width:160,height:28});await vent(800);ok('minimert huskes ikke som en plass',b.state.vindu.x===2100,b.state);
b=lag([HD],a.state.vindu);b.D.push(TO);b.vis();ok('skjerm to våknet etter at MAYA startet i skuffen: åpner der',b.b().x===2100,b.b());
for(const rar of[null,{},{x:'1',y:2,b:3,h:4},{x:0,y:0,b:50,h:50},{x:1e9,y:0,b:1400,h:900,maks:0}]){b=lag([HD],rar);if(!(b.b().width>=1400&&b.b().x>=0&&b.b().x<600))ok('ødelagt plass '+JSON.stringify(rar),false,b.b())}ok('ødelagte tall gir vanlig plass',true);
console.log(feil?feil+' feil':'alt ok');process.exit(feil?1:0)})();
