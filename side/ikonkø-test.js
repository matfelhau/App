// node side/ikonkø-test.js. Ingen filer eller nett i ikonoppslagene.
const fs=require('node:fs'),a=require('node:assert/strict');
const les=n=>fs.readFileSync(__dirname+'/'+n+'.js','utf8');
const feil='data:image/png;base64,AAAA',ok='data:image/png;base64,BBBB';
async function prøv(før,ny){
  let spill=false;
  const kø=[],sett=[],kall=[],N=Array.from({length:8},(_,i)=>String(i));
  const h={own:true,demo:false,loaded:true,playing:()=>spill,store:{days:{}},key:String,dayAt:i=>i,
    samling:()=>N.map(n=>({n})),ico:n=>sett.push(n),catOf:()=>'Annet',setTimeout:f=>kø.push(f),clearTimeout(){},soft(){},
    localStorage:{getItem:()=>JSON.stringify({v:1,L:[['steamikon:1',før]]}),setItem(){}},ICO:new Map,bilIkoner(){},kxlVarm(){},
    Image:class{async decode(){if(this.src!==ok)throw Error('uleselig')}},
    desk:{fs:{async readFile(k){kall.push(k);return k==='steamikon:1'?ny:ok}}},
    ikKilder:()=>['steamikon:1','startikon:Test']};
  const kode=les('ikonkilder'),f=new Function(...Object.keys(h),les('ikonlager')+'\n'+kode.slice(kode.indexOf('function ikFra('),kode.indexOf('// Hentes det første'))+';return {ikForvarm,ikFra}')(...Object.values(h));
  f.ikForvarm();spill=true;kø.shift()();a.deepEqual(sett,[]);
  spill=false;f.ikForvarm();kø.shift()();spill=true;kø.shift()();a.equal(sett.length,4);
  spill=false;f.ikForvarm();while(kø.length)kø.shift()();a.deepEqual(sett,N);
  for(let i=0;i<3;i++){f.ikFra('Test',true);await new Promise(r=>setImmediate(r))}
  a.equal(f.ikFra('Test',true),ok);a.equal(kall.length,før===ok?1:2);
}
(async()=>{await prøv(feil,'');await prøv('',feil);await prøv(ok,'');await prøv(ok,feil);console.log('OK: to avbrudd, åtte ikoner, uleselige bilder og frakoblet lager')})();
// Kildene til et navn huskes for seg når det er et spill. Ellers ga den som spurte først, den tomme filen fra startmenyen til alle.
{const kode=les('ikonkilder'),h={own:true,BIB:[1],start:[],STIER:[],BNAVN:new Map,localStorage:{getItem:()=>null},likt:n=>n.toLowerCase(),nettSp:()=>false,medNavn:n=>({n,k:[]}),ikonStier:()=>['C:\\S\\s.exe'],spillSti:()=>'',bildeSteam:()=>null,hoyoId:()=>null,appMed:()=>false};
 const f=new Function(...Object.keys(h),kode+';return ikKilder')(...Object.values(h));a.deepEqual(f('Silver',false),['startikon:Silver']);a.equal(f('Silver',true)[0],'ikon:C:\\S\\s.exe');console.log('ikonkildene er riktige for spill')}
