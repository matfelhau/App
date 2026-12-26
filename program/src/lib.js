const crypto=require('crypto'),KEY=crypto.createPublicKey(require('fs').readFileSync(require('path').join(__dirname,'offentlig.pem')));
const newer=(a,b)=>{const x=a.split('.').map(Number),y=b.split('.').map(Number);for(let i=0;i<3;i++)if(x[i]!==y[i])return x[i]>y[i];return false};
// Åpner en oppdatering bare hvis signaturen stemmer.
const open=t=>{try{const{sig,data}=JSON.parse(t);if(!crypto.verify(null,Buffer.from(data,'utf8'),KEY,Buffer.from(sig,'base64')))return null;const b=JSON.parse(data);return/^\d+\.\d+\.\d+$/.test(b.v)&&b.files?.['core.js']&&b.files['index.html']?b:null}catch{return null}};
module.exports={newer,open};
