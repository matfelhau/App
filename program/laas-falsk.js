// En liksom-kryptering til prøvene, for maskiner uten nøkkelring. De gamle og de nye kallene gir hver sin form, og bare de nye leser begge, slik det er i Electron 45.
module.exports=({safeStorage:s})=>{
  const x=b=>Buffer.from(b.map(c=>c^90)),lag=(m,t)=>Buffer.concat([Buffer.from(m),x(Buffer.from(t))]),les=(M,b)=>{if(!M.includes(b.toString('latin1',0,2)))throw Error('feil form');return x(b.subarray(2)).toString()};
  s.isEncryptionAvailable=()=>true;s.encryptString=t=>lag('g:',t);s.decryptString=b=>les(['g:'],b);
  s.isAsyncEncryptionAvailable=async()=>true;s.encryptStringAsync=async t=>lag('n:',t);s.decryptStringAsync=async b=>({result:les(['g:','n:'],b),shouldReEncrypt:false});
};
