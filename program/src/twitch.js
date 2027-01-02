// Twitch: hvem av dem du har valgt som sender nå, og når de pleier å sende. Ligger i utgaven og lastes av core.js.
// Bare det offisielle API-et, og en innlogging uten noen tillatelser: MAYA ser verken hvem du følger, chatten eller e-posten din. Ingen hemmelig nøkkel finnes, for MAYA er en «Public»-app hos Twitch.
// Reglene til Twitch: svarene deles ikke, og lagres høyst ett døgn. Navn, planer, tidligere sendinger og profilbilder ligger kryptert på PC-en så lenge, så de vises med en gang. Resten er bare i minnet. Innloggingen sjekkes ved start og hver time, og alt slettes når du kobler fra.
const LOGIN=/^[a-z0-9_]{1,25}$/,TIME=36e5,DOGN=24*TIME;
module.exports=d=>{
  const{fs,path,DIR,hent,laas,spiller}=d,FIL=path.join(DIR,'twitch.bin'),SVAR=path.join(DIR,'twitchsvar.bin'),API=d.api||'https://api.twitch.tv/helix/',INN=d.inn||'https://id.twitch.tv/oauth2/',BILDE=d.bilde||'https://static-cdn.jtvnw.net/';
  const feil=k=>Error('TWITCH: '+k),nå=()=>Date.now(),kort=(x,n)=>String(x??'').replace(/\s+/g,' ').trim().slice(0,n),tid=x=>{const t=Date.parse(x);return Number.isFinite(t)?t:0};
  // gang teller opp når du kobler fra eller til, så et svar som er på vei, aldri skriver noe tilbake.
  let gang=0,sjekket=0,stopp=0,fornyer=null,kode=null,svar=null,rutene=new Map,folk=new Map,bilder=new Map,lest=null,huskT=0,ulagret=null,husket={m:{},v:[]};
  // ulagret er en fornyet innlogging disken ikke tok imot. Den gamle er brukt opp, så den nye gjelder til den er skrevet.
  const les=async()=>{if(ulagret)return ulagret;const t=await laas.les(FIL,t=>typeof JSON.parse(t).id==='string');return t?JSON.parse(t):null};
  const skriv=async o=>{if(!await laas.kan())throw feil('kryptering');if(!await laas.lagre(FIL,JSON.stringify(o)))throw feil('mangler')};
  const skrivNy=async o=>{ulagret=o;await skriv(o).then(()=>{if(ulagret===o)ulagret=null},()=>{})};
  const tomt=()=>{gang++;sjekket=0;stopp=0;kode=null;svar=null;rutene=new Map;folk=new Map;bilder=new Map;lest=null;ulagret=null;husket={m:{},v:[]};clearTimeout(huskT);laas.slett(SVAR)};
  /* ---------- Det som vises med en gang neste gang MAYA starter ---------- */
  // Klokka på PC-en kan stilles. Et tidspunkt som ikke har vært ennå, er gammelt. Et kvarter før døgnet er gått, er det ute, så ryddingen hvert tiende minutt alltid rekker det.
  const yngre=(t,maks)=>Number.isFinite(t)&&nå()-t<maks&&nå()>=t-6e4,fersk=t=>yngre(t,DOGN-TIME/4),ferske=M=>[...M].filter(([,x])=>fersk(x.t));
  // Hva det er sagt fra om: {m: {navn: [da sendingen startet, sist sett direkte]}, v: varslene}. Siden lager det, og det ligger her og ikke i data.json, så det aldri kommer med i en sikkerhetskopi.
  const obj=o=>o&&typeof o==='object'&&!Array.isArray(o)?o:{},rensHusk=o=>({m:Object.fromEntries(Object.entries(obj(obj(o).m)).filter(([l,x])=>LOGIN.test(l)&&Array.isArray(x)&&x.length===2&&Number.isFinite(x[0])&&fersk(x[1]))),v:(Array.isArray(obj(o).v)?o.v:[]).filter(v=>/^live-/.test(v?.id)&&fersk(v.at)).slice(0,60)}),harHusk=()=>husket.v.length+Object.keys(husket.m).length;
  // Leses én gang. Det som er eldre enn et døgn, og alt når Twitch ikke er koblet til, slettes med en gang.
  const minnes=()=>lest||=(async()=>{const g=gang,o=await les(),t=await laas.les(SVAR,t=>typeof JSON.parse(t).folk==='object');if(g!==gang)return;if(!t||!o?.a){laas.slett(SVAR);return}
    const j=JSON.parse(t),inn=(L,M,ok)=>{for(const x of Array.isArray(L)?L:[])if(Array.isArray(x)&&x[1]&&fersk(x[1].t)&&ok(x)&&!M.has(x[0]))M.set(x[0],x[1])};
    inn(j.folk,folk,([l,x])=>LOGIN.test(l)&&x.x&&Array.isArray(x.x.plan)&&Array.isArray(x.x.for)&&typeof x.b==='string');inn(j.hoder,bilder,([n,x])=>/^h[a-z0-9_]{1,25}$/.test(n)&&typeof x.b==='string');
    husket=rensHusk(j.husk);if(j.husk&&JSON.stringify(husket)!==JSON.stringify(j.husk)||folk.size+bilder.size<(j.folk?.length||0)+(j.hoder?.length||0))husk()})().catch(()=>{});
  const husk=()=>{clearTimeout(huskT);const g=gang;huskT=setTimeout(async()=>{try{const F=ferske(folk).filter(([,x])=>x.x),H=ferske(bilder).filter(([n])=>n[0]==='h'&&folk.has(n.slice(1)));if(g!==gang)return;husket=rensHusk(husket);if(!F.length&&!harHusk())laas.slett(SVAR);else if(await laas.kan()&&g===gang)await laas.lagre(SVAR,JSON.stringify({folk:F,hoder:H,husk:husket}))}catch{}},1500);huskT.unref?.()};
  // Står MAYA åpen uten nett, eller har PC-en sovet, kommer det ikke noe nytt som tar over. Da må det gamle slettes her.
  const rydd=()=>{let n=0;for(const M of[folk,bilder])for(const[k,x]of M)if(!fersk(x.t)){M.delete(k);n++}if(svar&&!yngre(svar.t,TIME)){svar=null;rutene=new Map}const f=JSON.stringify(husket);husket=rensHusk(husket);if(n||f!==JSON.stringify(husket))husk()};
  setInterval(rydd,6e5).unref?.();
  const settHusk=async t=>{const g=gang;if(!(await les())?.a)return true;await minnes();if(g!==gang)return true;const ny=rensHusk(JSON.parse(t));if(JSON.stringify(ny)!==JSON.stringify(husket)){husket=ny;husk()}return true};
  const sist=async t=>{const L=navn(t);await minnes();const F=new Map(ferske(folk)),B=new Map(ferske(bilder)),av=f=>Object.fromEntries(L.map(l=>[l,f(l)]).filter(x=>x[1]));return JSON.stringify({folk:av(l=>F.get(l)?.x),hoder:av(l=>B.get('h'+l)?.b)})};
  const spor=async(u,o={})=>{let r,j=null;try{r=await hent(u,o)}catch{throw feil('nett')}try{j=await r.json()}catch{}return{k:r.status,j,h:r.headers}};
  const post=(vei,q)=>spor(INN+vei,{method:'POST',headers:{'content-type':'application/x-www-form-urlencoded'},body:String(new URLSearchParams(q))});
  // En fornyelse virker bare én gang, så alle som trenger den, venter på den samme. Den nye skrives før den brukes.
  const forny=()=>fornyer||=(async()=>{const g=gang,o=await les();if(!o?.r)throw feil('mangler');const{k,j}=await post('token',{client_id:o.id,grant_type:'refresh_token',refresh_token:o.r});
    // Koblet du fra imens, trekkes også den nye tilbake.
    if(g!==gang){if(k===200&&typeof j?.access_token==='string')post('revoke',{client_id:o.id,token:j.access_token}).catch(()=>{});throw feil('mangler')}
    // Twitch sier nei: innloggingen er borte, og da skal alt som kom derfra, også bort. Et nei uten et svar vi kan lese, er ikke fra Twitch.
    if((k===400||k===401)&&j){tomt();await skriv({id:o.id});throw feil('igjen')}if(k!==200||typeof j?.access_token!=='string'||typeof j.refresh_token!=='string')throw feil('svar');
    const ny={id:o.id,a:j.access_token,r:j.refresh_token};await skrivNy(ny);if(g!==gang)throw feil('mangler');sjekket=nå();return ny})().finally(()=>fornyer=null);
  const inne=async()=>{const g=gang,o=await les();if(!o?.a||g!==gang)throw feil('mangler');if(ulagret===o)await skrivNy(o);if(nå()-sjekket<TIME&&nå()>=sjekket)return o;const{k,j}=await spor(INN+'validate',{headers:{authorization:'OAuth '+o.a}});
    if(g!==gang)throw feil('mangler');if(k===401)return forny();if(k!==200)throw feil('svar');if(!(Number(j?.expires_in)*1e3>=TIME))return forny();sjekket=nå();return o};
  const kall=async vei=>{
    if(spiller())throw feil('spill');if(nå()<stopp&&stopp-nå()<=6.1e5)throw feil('mange');let o=await inne();const g=gang,ett=()=>spor(API+vei,{headers:{authorization:'Bearer '+o.a,'client-id':o.id}});let r=await ett();
    if(r.k===401){o=await forny();r=await ett()}if(g!==gang)throw feil('mangler');
    if(r.k===429){const t=Number(r.h.get('ratelimit-reset'))*1e3;stopp=Math.min(nå()+6e5,Math.max(nå()+3e4,t||0));throw feil('mange')}
    if(r.k===404)return null;if(r.k!==200||!r.j)throw feil('svar');return r.j};
  // Listen i et svar. Mangler den, svarte ikke Twitch på det vi spurte om, og det er ikke det samme som ingen.
  const liste=j=>{if(!Array.isArray(j?.data))throw feil('svar');return j.data};
  const navn=t=>{const L=[...new Set(String(t).split(',').filter(Boolean))].slice(0,100);if(!L.length||!L.every(l=>LOGIN.test(l)))throw feil('navn');return L},spm=(k,L)=>L.map(l=>k+'='+l).join('&');
  /* ---------- Innloggingen: du skriver en kode på siden til Twitch ---------- */
  const start=async t=>{const id=t||(await les())?.id||'';if(!/^[a-z0-9]{20,40}$/.test(id))throw feil('form');if(!await laas.kan())throw feil('kryptering');const g=++gang,{k,j}=await post('device',{client_id:id,scopes:'',scope:''});if(g!==gang)throw feil('mangler');
    if(k===400||k===401||k===403)throw feil(/client/i.test(j?.message)?'id':'avvist');if(k!==200||typeof j?.device_code!=='string'||!/^[A-Z0-9]{4,12}$/.test(j.user_code))throw feil('svar');let u='';try{const x=new URL(j.verification_uri);if(x.protocol==='https:'&&x.hostname==='www.twitch.tv')u=x.href}catch{}if(!u)throw feil('svar');
    kode={id,k:j.device_code,ut:nå()+Math.min(1800,Number(j.expires_in)||1800)*1e3,hvert:Math.max(5,Number(j.interval)||5)*1e3,neste:0};return JSON.stringify({kode:j.user_code,url:u})};
  // Svarer «vent» til du har godkjent på siden til Twitch, og «1» når det er gjort.
  const vent=async()=>{const x=kode,g=gang;if(!x)throw feil('mangler');if(nå()>x.ut){kode=null;throw feil('utlopt')}if(nå()<x.neste&&x.neste-nå()<=x.hvert)return'vent';x.neste=nå()+x.hvert;
    const{k,j}=await post('token',{client_id:x.id,scopes:'',device_code:x.k,grant_type:'urn:ietf:params:oauth:grant-type:device_code'});if(g!==gang||kode!==x)throw feil('mangler');
    if(k===400&&j?.message==='authorization_pending')return'vent';if(k===400){kode=null;throw feil('utlopt')}if(k!==200||typeof j?.access_token!=='string'||typeof j.refresh_token!=='string')throw feil('svar');
    tomt();await skriv({id:x.id,a:j.access_token,r:j.refresh_token});sjekket=nå();return'1'};
  const glem=async()=>{const o=await les();tomt();laas.slett(FIL);if(o?.a)try{await post('revoke',{client_id:o.id,token:o.a})}catch{}return true};
  const info=async()=>{const o=await les();minnes();return o?JSON.stringify({paa:!!o.a}):''};
  /* ---------- Hvem som sender nå ---------- */
  const naa=async t=>{const L=navn(t),n=L.join();if(spiller())throw feil('spill');if(svar&&svar.n===n&&yngre(svar.t,5e4))return svar.s;const g=gang,j=await kall('streams?first=100&'+spm('user_login',L));if(g!==gang)throw feil('mangler');
    const S=liste(j).filter(x=>x?.type==='live'&&L.includes(x.user_login)&&tid(x.started_at));rutene=new Map(S.map(x=>[x.user_login,String(x.thumbnail_url)]));
    const s=JSON.stringify({t:nå(),L:S.map(x=>({l:x.user_login,n:kort(x.user_name,40),sp:kort(x.game_name,80),T:kort(x.title,200),s:Number.isFinite(x.viewer_count)?x.viewer_count:0,fra:tid(x.started_at)}))});svar={n,t:nå(),s};return s};
  /* ---------- Når de pleier å sende ---------- */
  const varighet=x=>{const m=/^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s)?$/.exec(x||'');return m?(+m[1]||0)*3600+(+m[2]||0)*60+(+m[3]||0):0};
  const en=async u=>{
    const[P,V]=await Promise.all([kall('schedule?first=10&broadcaster_id='+u.id),kall('videos?type=archive&first=30&user_id='+u.id)]);if(P&&!P.data)throw feil('svar');const f=P?.data?.vacation,fri=f&&[tid(f.start_time),tid(f.end_time)||Infinity];
    return{n:kort(u.display_name,40),id:u.id,plan:(Array.isArray(P?.data?.segments)?P.data.segments:[]).filter(x=>x&&!x.canceled_until&&tid(x.start_time)&&!(fri&&tid(x.start_time)>=fri[0]&&tid(x.start_time)<fri[1])).slice(0,5).map(x=>[tid(x.start_time),tid(x.end_time),kort(x.category?.name,80)]),
      ferie:fri&&fri[0]<=nå()&&fri[1]>nå()?fri[1]===Infinity?1:fri[1]:0,for:liste(V).filter(x=>x?.type==='archive'&&tid(x.created_at)&&nå()-tid(x.created_at)<30*DOGN).map(x=>[tid(x.created_at),varighet(x.duration)]).filter(x=>x[1]>0)}};
  // Høyst hver tredje time for hver, og én om gangen. Et navn som ikke finnes på Twitch, får svaret null. Et som feiler, stopper ikke resten: det beholder det vi hadde, eller mangler i svaret.
  const omFolk=async t=>{const L=navn(t);await minnes();const g=gang,mangler=L.filter(l=>!yngre(folk.get(l)?.t,3*TIME));let galt=null,rad=0;
    if(mangler.length){const j=await kall('users?'+spm('login',mangler)),U=new Map(liste(j).filter(u=>u&&/^\d{1,20}$/.test(u.id)).map(u=>[u.login,u]));
      for(const l of mangler){const u=U.get(l);let x=null;try{x=u?await en(u):null}catch(e){if(g!==gang)throw feil('mangler');galt=e;if(!/svar$/.test(e.message)||++rad>2)break;continue}if(g!==gang)throw feil('mangler');rad=0;folk.set(l,{t:nå(),x,b:u?String(u.profile_image_url):''})}husk()}
    const S=L.filter(l=>yngre(folk.get(l)?.t,3*TIME));if(galt&&!S.length)throw galt;return JSON.stringify(Object.fromEntries(S.map(l=>[l,folk.get(l).x])))};
  /* ---------- Bildene: bare fra bildetjeneren til Twitch. Bildene av sendingene ligger bare i minnet ---------- */
  const bilde=async(u,maks)=>{if(!u.startsWith(BILDE))return'';let r;try{r=await hent(u,{})}catch{return''}if(!r.ok)return'';const b=Buffer.from(await r.arrayBuffer());if(b.length>2e6)return'';const t=b.length<9?'':b.readUInt16BE(0)===0xffd8?'jpeg':b.readUInt32BE(0)===0x89504e47?'png':'';return t?(d.liten?.(b,maks)||`data:image/${t};base64,${b.toString('base64')}`):''};
  const medBilde=async(n,u,maks,alder)=>{const g=gang,h=bilder.get(n);if(h&&yngre(h.t,alder))return h.b;if(spiller()||!(await les())?.a)return h?.b||'';const b=await bilde(u,maks);if(g===gang&&b){bilder.set(n,{t:nå(),b});if(n[0]==='h')husk()}return b};
  const rute=async l=>{const u=rutene.get(l);return u?medBilde('r'+l,u.replace('{width}','440').replace('{height}','248'),440,24e4):''},hode=async l=>{await minnes();const u=folk.get(l)?.b;return u?medBilde('h'+l,u,96,12*TIME):''};
  return{LES:{'twitchinfo:':info,'twitchstart:':t=>start(t.trim()),'twitchvent:':vent,'twitchnaa:':naa,'twitchfolk:':omFolk,'twitchsist:':sist,'twitchhusket:':async()=>{await minnes();return JSON.stringify(husket=rensHusk(husket))},'twitchrute:':rute,'twitchhode:':hode},SKRIV:{'twitchglem:':glem,'twitchhusk:':settHusk}};
};
