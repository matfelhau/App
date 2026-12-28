// Svarer i stedet for GitHub, Steam og Torn under prøven, på denne maskinen. Maskinen er laget for prøven og slettes etterpå.
const https=require('https'),fs=require('fs');
module.exports=pfx=>{const T={fil:'',hastighet:0,kutt:0,hentet:0,steam:[],torn:[],ferdig:0};
  const s=https.createServer({pfx:fs.readFileSync(pfx),passphrase:'prove'},async(q,r)=>{const vert=q.headers.host||'',json=o=>{r.setHeader('content-type','application/json');r.end(JSON.stringify(o))};
    if(vert==='github.com'&&q.url.startsWith('/matfelhau/App/releases/download/skall-')){T.hentet++;T.url=q.url;const n=fs.statSync(T.fil).size;r.setHeader('content-length',n);
      let sendt=0,borte=false;r.on('close',()=>borte=true);for await(const b of fs.createReadStream(T.fil,{highWaterMark:1<<20})){if(borte)return;if(T.kutt&&sendt>T.kutt)return r.destroy();sendt+=b.length;if(!r.write(b))await new Promise(k=>{r.once('drain',k);r.once('close',k)});if(T.hastighet)await new Promise(k=>setTimeout(k,b.length/T.hastighet*1e3))}T.ferdig++;return r.end()}
    if(vert==='api.steampowered.com'){T.steam.push(String(q.headers['x-webapi-key']||''));return json({response:{games:[{appid:1,name:'Prove',playtime_forever:60}]}})}
    if(vert==='api.torn.com'){T.torn.push(String(q.headers.authorization||''));return json({info:{access:{type:'Limited Access'},selections:{user:['bars','basic']},user:{id:1}},bars:{energy:{current:5,maximum:100}}})}
    if(vert==='raw.githubusercontent.com'&&T.melding&&q.url.endsWith('/main/oppdatering.json'))return r.end(fs.readFileSync(T.melding));
    r.statusCode=404;r.end()});
  return new Promise((ja,nei)=>{s.on('error',nei);s.on('tlsClientError',()=>{});s.listen(443,'127.0.0.1',()=>ja(T))})};
