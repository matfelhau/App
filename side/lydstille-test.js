// Kontroll av ny avspilling etter stille start, med samme oppsett som lydav-test.js.
const a=require('node:assert/strict'),fs=require('node:fs'),les=n=>fs.readFileSync(__dirname+'/'+n+'.js','utf8');
const side=new Function('require','__dirname',les('lydav-test').split('let s=side()')[0]+';return side')(require,__dirname);
const feil=[];
for(const om of [false,true])for(const før of ['','annen','samme']){
  const s=side(),t='Prøvesang';
  if(før==='annen'){s.f('Før',0,0);s.f('Før',15,15)}
  if(før==='samme')for(let p=0;p<180;p+=15)s.f(t,p,p,p>=30?1:0);
  const b=før==='samme'?180:30;
  for(let p=0;p<90;p+=15)s.f(t,p,b+p,1);
  const gammel=før?[[før==='samme'?t:'Før',30]]:[];
  a.deepEqual(JSON.parse(s.ly()),gammel);
  const markør=localStorage.getItem('altmulig-lysist');
  a.ok(!markør?.includes(t));
  if(om)s.om();
  s.f(t,90,b+90);const første=s.ly();s.f(t,105,b+105);
  if(første!==JSON.stringify([...gammel,[t,0]])||s.ly()!==JSON.stringify([...gammel,[t,15]]))feil.push({før,om,første,etter:s.ly()})
}
a.deepEqual(feil,[]);
const s=side();s.f('Stille',45,45,1);s.om();s.f('Ny',30,7200);a.deepEqual(JSON.parse(s.ly()),[['Ny',15]]);
console.log('OK: stille start og gjentakelse, med og uten omstart, og utløpt markør')
