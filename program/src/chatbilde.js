// Bilder du limer inn i en melding til Claude Code eller Codex. Ligger i utgaven og lastes av core.js.
// Et bilde tegnes på nytt før det lagres, så plass og andre skjulte opplysninger i filen er borte. Det ligger i ai-bilder på PC-en til chatten har svart, og aldri i sikkerhetskopien. Siden får bare id-en.
module.exports=d=>{
  const{fs,path,DIR,nativeImage,crypto}=d,P=fs.promises,ROT=path.join(DIR,'ai-bilder'),ID=/^[0-9a-f]{24}$/,FIL=/^([0-9a-f]{24})\.(png|jpg)$/,MAKS=4,KANT=2000,STOR=3.4e6,GAMMEL=7*864e5,nå=d.nå||Date.now;
  const ren=L=>Array.isArray(L)?[...new Set(L.filter(x=>ID.test(x)))].slice(0,MAKS):[],finn=async id=>{for(const e of['png','jpg']){const f=path.join(ROT,id+'.'+e);try{if((await P.lstat(f)).isFile())return f}catch{}}return''};
  async function lagre(t){
    const m=/^data:image\/(?:png|jpeg|webp|gif|bmp);base64,([A-Za-z0-9+/=]+)$/.exec(t);if(!m||t.length>6e7)throw Error('EINVAL: picture');let b=nativeImage.createFromBuffer(Buffer.from(m[1],'base64'));if(b.isEmpty())return'';
    const{width:w,height:h}=b.getSize();if(Math.max(w,h)>KANT)b=b.resize(w>=h?{width:KANT,quality:'best'}:{height:KANT,quality:'best'});let ut=b.toPNG(),e='png';if(ut.length>STOR){ut=b.toJPEG(88);e='jpg';if(ut.length>STOR)ut=b.toJPEG(60)}if(!ut.length||ut.length>STOR*1.3)return'';
    const id=crypto.randomBytes(12).toString('hex');await P.mkdir(ROT,{recursive:true});await P.writeFile(path.join(ROT,id+'.'+e),ut,{mode:0o600});rydd();return id;
  }
  // Filene til en melding. Er en av dem borte, sendes ingenting, så AI-en aldri svarer på et bilde den ikke fikk.
  async function filer(L){const ut=[];for(const id of ren(L)){const f=await finn(id);if(!f)throw Error('ENOENT: picture');ut.push(f)}return ut}
  async function innhold(L){const ut=[];for(const f of await filer(L))ut.push({type:'image',source:{type:'base64',media_type:f.endsWith('png')?'image/png':'image/jpeg',data:(await P.readFile(f)).toString('base64')}});return ut}
  // Bare filer MAYA selv har laget her, og aldri en som står i en melding som venter.
  const bort=async L=>{const B=d.brukt();for(const id of ren(L))if(!B.has(id)){const f=await finn(id);if(f)await P.unlink(f).catch(()=>{})}};
  let sist=0;async function rydd(){if(nå()-sist<216e5)return;sist=nå();let N;try{N=await P.readdir(ROT)}catch{return}const B=d.brukt();for(const n of N){const m=FIL.exec(n);if(!m||B.has(m[1]))continue;const f=path.join(ROT,n);try{const s=await P.lstat(f);if(s.isFile()&&nå()-s.mtimeMs>GAMMEL)await P.unlink(f)}catch{}}}
  setTimeout(rydd,d.vent||9e4).unref?.();
  // Et bilde fra loggen til en chat, tegnet på nytt og gjort mindre, til siden.
  const vis=t=>{let b=nativeImage.createFromBuffer(Buffer.from(t,'base64'));if(b.isEmpty())return'';let{width:w,height:h}=b.getSize();if(w<48||h<48)return'';if(Math.max(w,h)>1800){b=b.resize(w>=h?{width:1800,quality:'best'}:{height:1800,quality:'best'});({width:w,height:h}=b.getSize())}let u=b.toPNG(),e='png';if(u.length>1.5e6){u=b.toJPEG(88);e='jpeg'}return JSON.stringify({u:`data:image/${e};base64,`+u.toString('base64'),w,h})};
  return{vis,LES:{},SKRIV:{'aibilde:':lagre},ren,filer,innhold,bort,rydd:()=>{sist=0;return rydd()}};
};
