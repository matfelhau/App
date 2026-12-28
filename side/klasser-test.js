// node side/klasser-test.js [--vis | --oppdater | --godta .navn "grunn"]. Ingen bygging eller nettleser trengs.
// --vis viser også gamle tilfeller. --oppdater stryker bare det som er rettet.
// --godta gjelder kun dagens nye treff for ett navn. Andre feil stopper fortsatt testen.
const fs=require('node:fs'),les=f=>fs.readFileSync(__dirname+'/'+f,'utf8'),bygg=les('build.py');
const stil=[...new Set([...bygg.matchAll(/\br\(['"]([^'"]+\.css)['"]\)/g)].map(m=>m[1]))];
const filer=bygg.match(/^FILER\s*=\s*['"]([^'"]+)['"]/m)[1].split(/\s+/).map(n=>n+'.js').concat('body.html');
if(!stil.length)throw Error('Fant ingen stilfiler i build.py');
const klasser=new Map(),bruk=new Map(),regler=new Map(),feil=new Map();
function legg(kart,navn,x){
  if(!kart.has(navn))kart.set(navn,[]);
  kart.get(navn).push(x);
}
// Les tegn for tegn mellom skilletegn. Strenger, kommentarer og funksjoner kan
// inneholde både komma og klammer. En egen ramme for hver blokk holder de
// betingede reglene fra hverandre, også når flere vilkår ligger inni hverandre.
function lesStil(fil,tekst){
  let linje=1,del=0,start=1,bit='',dybde=0;
  const stabel=[{vilkår:'',lokal:false}];
  function felt(r){
    const i=bit.indexOf(':');
    if(r.felt&&i>0){
      const navn=bit.slice(0,i).trim();
      r.felt.set(navn.startsWith('--')?navn:navn.toLowerCase(),bit.slice(i+1).trim().replaceAll('\0',','));
    }
  }
  for(const [s] of tekst.matchAll(/\/\*[\s\S]*?\*\/|"(?:\\[\s\S]|[^"\\])*"|'(?:\\[\s\S]|[^'\\])*'|\\[\s\S]|[^"'\\\/{}()[\],;\s]+|\s+|./g)){
    const r=stabel.at(-1);
    if(s.startsWith('/*')){
      // I stil.css begynner delene med egne overskrifter på toppnivå.
      if(stabel.length===1&&!bit.trim())del++;
    }else if(!bit&&!s.trim()){
      // Hopp over innrykk før neste regel.
    }else{
      if(!bit)start=linje;
      if(s==='('||s==='[')dybde++;
      if(s===')'||s===']')dybde--;
      if(dybde||!['{','}',';',','].includes(s))bit+=s;
      else if(s===',')bit+='\0';
      else if(s==='{'){
        const h=bit.trim(),vilkår=r.vilkår,sted=fil+':'+start;
        if(h.startsWith('@'))stabel.push({vilkår:vilkår+'\n'+h,lokal:r.lokal});
        else{
          const ny={vilkår,lokal:true,fil,sted,del,felt:new Map()};
          for(const m of h.matchAll(/"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\.([-_\p{L}][-\w\p{L}]*)/gu))if(m[1])legg(klasser,m[1],ny);
          // Under en annen selektor betyr .x en etterkommer, ikke en global regel.
          if(!r.lokal)for(const a of new Set(h.split('\0').map(x=>x.trim()))){
            if(/^\.[-_\p{L}][-\w\p{L}]*$/u.test(a))legg(regler,a.slice(1),ny);
          }
          stabel.push(ny);
        }
        bit='';
      }else{
        felt(r);bit='';
        if(s==='}')stabel.pop();
      }
    }
    linje+=s.split('\n').length-1;
  }
  if(stabel.length!==1||dybde)throw Error('Ubalanserte klammer i '+fil);
}
for(const f of stil)lesStil(f,les(f));
// Bare statiske navn. Ikke gjett hva et uttrykk i en mal blir til.
for(const fil of filer){
  const tekst=les(fil);
  for(const m of tekst.matchAll(/(?:\bclass(?:Name)?\s*=\s*|\.classList\.(?:add|toggle|replace)\(\s*)(["'\x60])((?:(?!\1)[^\n])*)\1/g)){
    const sted=fil+':'+tekst.slice(0,m.index).split('\n').length;
    for(const n of m[2].replace(/\$\{[^}]*\}/g,'?').split(/\s+/)){
      if(/^[-_\p{L}][-\w\p{L}]*$/u.test(n)&&!bruk.get(n)?.some(x=>x.fil===fil))legg(bruk,n,{fil,sted});
    }
  }
}
const [valg,klasse,tekst,...ekstra]=process.argv.slice(2),grunn=tekst?.trim(),vis=valg==='--vis',godta=valg==='--godta';
const gyldig=godta
  ? /^\.[-_\p{L}][-\w\p{L}]*$/u.test(klasse)&&grunn&&!grunn.startsWith('--')&&!ekstra.length
  : [undefined,'--vis','--oppdater'].includes(valg)&&klasse===undefined;
if(!gyldig){
  console.error('Bruk node side/klasser-test.js [--vis | --oppdater | --godta .navn "grunn"]');
  process.exit(1);
}
const kort=[],varsler=new Map();
// Ett og to tegn gir lite rom for å skille sider (bare 676 par med a-z).
for(const n of new Set([...klasser.keys(),...bruk.keys()])){
  const a=klasser.get(n)||[],b=bruk.get(n)||[],f=new Set(a.map(x=>x.fil)),r=regler.get(n)||[];
  if(n.length<=2){
    kort.push(n);
    feil.set(n,'.'+n+' i '+[...new Set([...a,...b].map(x=>x.sted))].slice(0,2).join(' og ')+': bruk minst tre tegn, gjerne med sidens navn.');
  }
  if(vis&&(f.size>1||r.length>1))console.log('.'+n,[...f].join(','),r.map(x=>x.sted+(x.vilkår?'*':'')).join(' '),b.map(x=>x.fil).join(','));
  // To brukere og stilark som hører til den ene, eller to ulike deler av
  // stil.css med hver sin grunnregel. Deler kan deles med vilje, så bare varsel.
  const egne=new Set(r.filter(x=>!x.vilkår).map(x=>x.fil+':'+x.del));
  if(b.length===2&&(egne.size>1||f.size===1&&b.some(x=>f.has(x.fil.replace(/\.js$/,'.css'))))){
    const id=[n,...b.map(x=>x.fil).sort()].join('|');
    varsler.set(id,'Sjekk .'+n+' i '+b[0].sted+' og '+b[1].sted+' mot '+a[0].sted+'. Gi delene ulike navn hvis de har ulik bruk.');
  }
  for(const [i,x] of r.entries())for(const y of r.slice(i+1)){
    // En smal visning kan styre sin egen grunnregel. Mellom filer kan også
    // en betinget regel overstyre en global regel uten at forfatteren vet det.
    if(x.fil===y.fil&&(x.del===y.del||x.vilkår!==y.vilkår))continue;
    if(x.vilkår&&y.vilkår&&x.vilkår!==y.vilkår)continue;
    for(const [k,v] of x.felt){
      const w=y.felt.get(k);
      if(w===undefined||v===w)continue;
      const grunnlag=[n,k,x.fil,v,y.fil,w,x.vilkår||y.vilkår].join('|');
      let id=grunnlag;
      for(let j=2;feil.has(id);j++)id=grunnlag+'|'+j;
      feil.set(id,'.'+n+' setter '+k+' i '+x.sted+' ('+v+') og '+y.sted+' ('+w+'). Bruk eget navn eller avgrens regelen til siden.');
    }
  }
}
const fil='klasser-kjent.json',kjent=JSON.parse(les(fil)),gamle=new Set([...kjent.korte,...kjent.kollisjoner,...kjent.varsler]);
const skriv=o=>fs.writeFileSync(__dirname+'/'+fil,JSON.stringify(o,null,2)+'\n');
kjent.godtatt??=[];
for(const {id,grunn} of kjent.godtatt){
  if(typeof grunn!=='string'||!grunn.trim())throw Error('Mangler grunn for '+id);
  gamle.add(id);
}
if(godta){
  const nye=[...feil.keys(),...varsler.keys()].filter(id=>!gamle.has(id)&&id.split('|')[0]===klasse.slice(1));
  if(!nye.length){console.error('Ingen nye treff for '+klasse);process.exit(1)}
  for(const id of nye){
    console.log('Godtatt:',feil.get(id)||varsler.get(id),grunn);
    kjent.godtatt.push({id,grunn});gamle.add(id);
  }
  skriv(kjent);
}
for(const [id,m] of varsler)if(vis||!gamle.has(id))console.warn(m);
for(const [id,m] of feil)if(!gamle.has(id)){console.error(m);process.exitCode=1}
const behold=a=>a.filter(id=>feil.has(id));
const igjen={korte:behold(kjent.korte),kollisjoner:behold(kjent.kollisjoner),varsler:kjent.varsler.filter(id=>varsler.has(id)),
  godtatt:kjent.godtatt.filter(({id})=>feil.has(id)||varsler.has(id))};
if(JSON.stringify(igjen)!==JSON.stringify(kjent)){
  if(valg==='--oppdater')skriv(igjen);
  else console.warn('Gamle unntak kan strykes med node side/klasser-test.js --oppdater.');
}
console.log(klasser.size,'klasser i CSS,',kort.length,'korte navn,',feil.size-kort.length,'kjente eller nye forskjeller.');
