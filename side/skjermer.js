// Alle sidene i bredder og skaleringer Windows gir. Skriver tekst som er kuttet uten hint, lerreter som er tegnet for grovt, og det som stikker utenfor.
// Kjør etter build.py: node side/skjermer.js [mappe til bilder]
const {chromium}=require(process.env.PLAYWRIGHT||'playwright'),{SIDE,FILER,LS,mock}=require('./bevegelse-test.js'),fs=require('fs'),historikk=require('../program/ytelse-data');
const UT=process.argv[2],S=(process.argv[3]||'960x500@2 1280x680@1.5 1536x824@1.25 1920x1040@1 1707x920@1.5 2560x1400@1 3072x1680@1.25 3840x2080@1 3440x1400@1 5120x1400@1 640x680@1.5 768x824@1.25').split(' ').map(s=>{const[,w,h,d]=/(\d+)x(\d+)@([\d.]+)/.exec(s);return{w:+w,h:+h,d:+d,s}});
const {data,klipp}=historikk(1,new Date()),fil=Object.keys(FILER).find(k=>/data\.json/.test(k)),F={...FILER,[fil]:JSON.stringify(data),'opptakliste:':JSON.stringify({l:klipp,ledig:1e11,mappe:''}),'musikk:':JSON.stringify({s:'spiller',t:'A long song title that goes on and on',a:'An Artist',al:'Album',p:20,d:200,nr:1,k:[1,1,1,1,1,1]})};
(async()=>{const b=await chromium.launch(),FUNN=new Map;let sider;if(UT)fs.mkdirSync(UT,{recursive:true});
await Promise.all([0,1,2].map(async n=>{for(let i=n;i<S.length;i+=3){const s=S[i],p=await(await b.newContext({viewport:{width:s.w,height:s.h},deviceScaleFactor:s.d,locale:'nb-NO',timezoneId:'Europe/Oslo',reducedMotion:'reduce'})).newPage();p.on('pageerror',e=>FUNN.set('FEIL '+e.message,[s.s]));
await p.addInitScript(`(${mock})(${JSON.stringify(F)});for(const[k,v]of Object.entries(${JSON.stringify(LS)}))localStorage.setItem(k,v)`);await p.route(/index\.html/,r=>r.fulfill({contentType:'text/html; charset=utf-8',body:SIDE}));await p.goto('file://'+__dirname+'/index.html');await p.waitForTimeout(1500);
const L=await p.evaluate(()=>__e("Object.keys(V).map(n=>n==='okt'?eoAdr(store.sess.at(-1)):n).concat('spill/Valheim')"));
for(const side of L){await p.evaluate(h=>location.hash=h,side);await p.waitForTimeout(450);
const r=await p.evaluate(()=>{const U=[],m=document.querySelector('#main'),M=m.getBoundingClientRect(),vis=e=>{const r=e.getBoundingClientRect();return r.width>1&&r.height>1&&r.right>0&&r.left<innerWidth&&getComputedStyle(e).visibility!=='hidden'},navn=e=>e.tagName.toLowerCase()+(e.id?'#'+e.id:'')+(typeof e.className==='string'&&e.className?'.'+e.className.trim().split(/\s+/).slice(0,2).join('.'):'');
if(m.scrollWidth>m.clientWidth+1)U.push('SIDELENGS main '+m.scrollWidth+'>'+m.clientWidth);if(document.documentElement.scrollWidth>innerWidth+1)U.push('SIDELENGS vindu');
let hoyre=0;for(const e of document.querySelectorAll('#app *')){if(!vis(e))continue;const c=getComputedStyle(e),r=e.getBoundingClientRect(),egen=[...e.childNodes].some(n=>n.nodeType===3&&n.data.trim());
if(e.closest('#view')&&(egen||/IMG|CANVAS|svg/.test(e.tagName)))hoyre=Math.max(hoyre,r.right);
if(egen&&c.overflowX!=='visible'&&e.scrollWidth>e.clientWidth+1&&!/^(INPUT|TEXTAREA|SELECT)$/.test(e.tagName)&&!e.closest('[title],[data-tip],[aria-label]')&&!/auto|scroll/.test(c.overflowX))U.push('KUTTET '+navn(e.parentElement)+'>'+navn(e)+' «'+e.textContent.trim().slice(0,40)+'»');
if(egen&&/hidden|clip/.test(c.overflowY)&&e.scrollHeight>e.clientHeight+4&&c.webkitLineClamp==='none')U.push('KUTTET HØYDE '+navn(e)+' «'+e.textContent.trim().slice(0,40)+'»');
if(e.tagName==='CANVAS'&&e.width&&e.width<r.width*Math.min(devicePixelRatio,2)*.9)U.push('GROVT '+navn(e)+' '+e.width+' på '+Math.round(r.width*devicePixelRatio));
if(e.tagName==='IMG'&&e.naturalWidth&&!/svg/.test(e.src.slice(0,20))&&e.naturalWidth<r.width*devicePixelRatio*.8)U.push('USKARPT '+navn(e.parentElement)+'>img '+e.naturalWidth+' på '+Math.round(r.width*devicePixelRatio))}
return{U:[...new Set(U)],tom:Math.round((M.right-hoyre)/M.width*100)}});
for(const u of r.U){const k=side.split('/')[0]+' | '+u;(FUNN.get(k)||FUNN.set(k,[]).get(k)).push(s.s)}if(r.tom>18){const k=side.split('/')[0]+' | TOMT TIL HØYRE';(FUNN.get(k)||FUNN.set(k,[]).get(k)).push(s.s+':'+r.tom+'%')}
if(UT)await p.screenshot({path:`${UT}/${s.s}-${side.replace(/[^\w-]/g,'_').slice(0,30)}.png`})}
await p.close()}}));
for(const[k,v]of[...FUNN].sort())console.log(k,'·',v.join(' '));await b.close()})().catch(e=>{console.log(e);process.exit(1)});
