const {chromium}=require(process.env.PLAYWRIGHT||'playwright');const fs=require('fs');
let pass=0,fail=0;const ok=(n,c,x='')=>{c?pass++:fail++;console.log((c?'ok   ':'FAIL ')+n,c?'':x)};
const mock=(seed)=>{const F=window.__F=seed;const calls=window.__C=[];const E=()=>Promise.reject(new Error('ENOENT: no such file'));const N=p=>p;
 let cb;window.__send=o=>cb(btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(o))))+'\n');
 const ch=()=>({stdout:{on:(e,f)=>cb=f},stderr:{on(){}},on(){},kill:async()=>calls.push(['kill'])});
 window.claude={use:async n=>n!=='desktop'?null:{install:{state:async()=>'installed'},os:{platform:async()=>'win32'},permissions:{state:async()=>'prompt'},app:{dock:{setIcon:async()=>{}}},window:{setOptions:async()=>{},show(){}},tray:{set:async()=>{},remove:async()=>{}},notification:{show:async o=>calls.push(['note',o.body])},shell:{openPath:async()=>{}},
 fs:{readFile:async p=>p in F?F[p]:E(),writeFile:async(p,d)=>{F[p]=d},copyFile:async(a,b)=>{F[b]=F[a]},rename:async(a,b)=>{F[b]=F[a];delete F[a]},mkdir:async()=>{}},
 childProcess:{spawn:(c,a)=>{calls.push([c,...a]);return c==='powershell.exe'?ch():{on(){}}}}}}};
const D='~/AppData/Local/AltMulig/data.json';
(async()=>{const b=await chromium.launch({executablePath:fs.existsSync('/opt/pw-browsers/chromium')&&fs.statSync('/opt/pw-browsers/chromium').isFile()?'/opt/pw-browsers/chromium':undefined});const errs=[];
 const mk=async(w,h,seed,o={})=>{const c=await b.newContext({viewport:{width:w,height:h},locale:'nb-NO',timezoneId:'Europe/Oslo',...o});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>m.type()==='error'&&!/ERR_|Failed to load/.test(m.text())&&errs.push(m.text()));if(seed)await p.addInitScript(mock,seed);await p.clock.install({time:new Date('2026-12-26T18:00:00+01:00')});await p.goto('file://'+__dirname+'/index.html');await p.clock.runFor(200);return p};
 // utseende, alle sider
 for(const[n,w,h,o]of[['pc',1440,1000,{}],['mork',1440,1000,{colorScheme:'dark'}],['mobil',390,844,{}],['smal',720,900,{}]]){const p=await mk(w,h,null,o);for(const v of['spill','pc-tid','snarveier']){await p.evaluate(x=>location.hash=x,v);await p.clock.runFor(100);const sw=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);if(sw>0)ok(`${n} ${v} uten sideveis rulling`,false,sw);if(n==='pc'||v==='pc-tid'||v==='spill')await p.screenshot({path:`/tmp/s-${n}-${v}.png`,fullPage:n!=='mobil'||v==='hjem'})}}
 // ekte bruk
 const t0=+new Date('2026-12-24T20:00:00+01:00');
 const p=await mk(1440,1000,{'~/AppData/Local/Spilldagbok/okter.json':JSON.stringify({v:1,sessions:[{n:'Valheim',s:t0,m:90}]})});
 ok('venter på Kom i gang',await p.textContent('#tb')==='Kom i gang');await p.click('#tb');await p.clock.runFor(100);
 ok('eksempeldata borte',!(await p.textContent('#stat')).includes('Eksempel'));ok('Spilldagbok hentet',(await p.textContent('#msg')).includes('Hentet 1 økt'));
 const send=o=>p.evaluate(o=>window.__send(o),o);
 const cs={k:'t',n:'cs2',p:'D:\\Steam\\steamapps\\common\\Counter-Strike Global Offensive\\cs2.exe',d:'',t:'',i:900};
 for(let i=0;i<=120;i++){await send(cs);await p.clock.runFor(5000)}
 const st=()=>p.evaluate(()=>JSON.parse(window.__F['~/AppData/Local/AltMulig/data.json']));
 let s=await st();ok('10 min spill telles selv uten mus/tastatur',Math.abs(s.days['2026-12-26'].a['Counter-Strike 2']-9.5)<.7,JSON.stringify(s.days));ok('én økt logget',s.sess.filter(x=>x.n==='Counter-Strike 2').length===1);
 await p.clock.runFor(3600e3);await send(cs);await p.clock.runFor(5000);await send(cs);await p.clock.runFor(60000);await send({k:'t',n:'chrome',p:'',d:'Google Chrome',t:'YouTube',i:3});await p.clock.runFor(5000);await send({k:'t',n:'chrome',p:'',d:'Google Chrome',t:'YouTube',i:3});
 await p.evaluate(()=>location.hash='spill');await p.clock.runFor(200);
 const tx=await p.textContent('#view');ok('dvale telles ikke som spill',/Counter-Strike 210 min/.test(tx),tx.slice(0,900));ok('Valheim med totalt',/Valheim1 t 30 min1 t 30 min/.test(tx),tx);
 await send({k:'t',n:'notepad',p:'',d:'Notepad',t:'',i:400});await p.clock.runFor(5000);await send({k:'t',n:'notepad',p:'',d:'Notepad',t:'',i:400});
 await send({k:'f',c:22,g:50,r:44,top:[{n:'cs2',m:4000}]});await send({k:'i',cpu:'CPU',gpu:'GPU',ram:32,up:5,disks:{n:'C:',f:10,s:900}});await send({k:'s',l:[{n:'Steam',id:'Valve.Steam'}]});await send({k:'a',l:[{a:'c',id:'abc',t:Date.parse('2026-12-26T19:10:00+01:00'),w:'App'}]});await send({k:'t',n:'<img src=x onerror=alert(1)>',p:'',d:'',t:'',i:0});await p.clock.runFor(5000);await send({k:'t',n:'<img src=x onerror=alert(1)>',p:'',d:'',t:'',i:0});
 await p.evaluate(()=>location.hash='pc-tid');await p.clock.runFor(200);ok('navn blir aldri kode',await p.evaluate(()=>!document.querySelector('#view img')));ok('borte telles ikke',!/Notepad\d/.test((await p.textContent('#view'))));
 await p.selectOption('[data-app="YouTube"]','Spill');await p.clock.runFor(100);s=await st();ok('type kan endres',s.apps.YouTube.c==='Spill');
 for(const v of['hjem','pc','ai']){await p.evaluate(x=>location.hash=x,v);await p.clock.runFor(100);ok('gammel adresse '+v+' virker',await p.textContent('h1')===(v==='hjem'?'Spill':'PC-tid'))}ok('PC og AI ligger under PC-tid',/Prosessor22 %/.test(await p.textContent('#view'))&&/Siste økter/.test(await p.textContent('#view')));
 await p.evaluate(()=>location.hash='spill');await p.clock.runFor(100);await p.click('[data-do=per][data-id="0"]');await p.clock.runFor(100);ok('Totalt har med alt',/totalt/.test(await p.textContent('#head'))&&/Valheim1 t 30 min1 t 30 min/.test(await p.textContent('#view')));await p.click('[data-do=per][data-id="7"]');
 await p.evaluate(()=>location.hash='snarveier');await p.clock.runFor(100);for(const[u,g]of[['Steam','Kveld'],['youtube.com/a?b=1','Kveld']]){await p.click('#head [data-do=newlink]');await p.fill('#lu',u);await p.fill('#lg',g);await p.click('#lf .go');await p.clock.runFor(100)}
 await p.click('[data-do=group]');await p.clock.runFor(1500);const C=await p.evaluate(()=>window.__C.map(c=>c.join(' ').slice(0,90)));ok('åpner gruppe',C.includes('explorer.exe shell:AppsFolder\\Valve.Steam')&&C.includes('rundll32.exe url.dll,FileProtocolHandler https://youtube.com/a?b=1'),C.join('|'));
 await p.keyboard.press('/');await p.keyboard.type('spi');ok('søk',(await p.textContent('#hits')).includes('Spill'));await p.keyboard.press('Enter');for(let i=0;i<40&&await p.textContent('h1')!=='Spill';i++){await p.clock.runFor(20);await new Promise(r=>setTimeout(r,25))}ok('søk åpner side',await p.textContent('h1')==='Spill');
 await p.click('#tb');await p.clock.runFor(100);ok('stopp dreper målingen',(await p.evaluate(()=>window.__C)).some(c=>c[0]==='kill')&&(await st()).off);
 const seed=await p.evaluate(()=>window.__F);const q=await mk(1440,1000,seed);await q.click('#tb');await q.clock.runFor(100);await q.evaluate(()=>location.hash='spill');await q.clock.runFor(100);ok('data er der etter omstart, uten dobbel import',/Valheim1 t 30 min1 t 30 min/.test(await q.textContent('#view')));
 const r=await mk(1440,1000,{[D]:'{ødelagt'});await r.click('#tb');await r.clock.runFor(100);ok('skadet fil tas vare på',await r.evaluate(()=>Object.keys(window.__F).some(k=>k.includes('skadet'))));await r.evaluate(()=>location.hash='spill');await r.clock.runFor(100);await r.screenshot({path:'/tmp/s-tom.png',fullPage:true});
 ok('menyen er Spill, PC-tid og Snarveier',(await r.textContent('#nav')).replace(/\s/g,'')==='SpillPC-tidSnarveier');
 ok('ingen feil på siden',!errs.length,errs.join('\n'));console.log(pass,'ok',fail,'feil');await b.close()})().catch(e=>{console.error(e);process.exit(1)});
