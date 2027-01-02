/* Lær MAYA et ord: når du har rettet et ord du snakket inn, kan det lagres med ett trykk (Mathias valgte A 2.1.2027, natt-100: t-tekstord). Settes inn foran start.js av build.py.
   Bare det riktige ordet lagres, i store.talord, aldri meldingen eller det som ble hørt. Talen får ordene med seg neste gang (taOrd i tale.js). */
// TOF er det du snakket inn sist: {f: feltet, id: samtalen, g: teksten rett etterpå, fra og til: hvor i den det du sa står, b: forslaget, nei: dem du har lukket}
const TOMAKS=200;let TOF=null,toUr=0;const toL=()=>Array.isArray(store.talord)?store.talord.filter(x=>typeof x==='string'&&x):[];
const toRen=s=>s.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu,''),toDel=t=>[...t.matchAll(/\S+/g)].map(m=>({o:toRen(m[0]),i:m.index})).filter(x=>x.o);
// Hvor mange bokstaver som skiller to ord.
function toAvst(a,b){let R=Array.from({length:b.length+1},(_,i)=>i);for(let i=1;i<=a.length;i++){const N=[i];for(let j=1;j<=b.length;j++)N[j]=Math.min(N[j-1]+1,R[j]+1,R[j-1]+(a[i-1]!==b[j-1]));R=N}return R[b.length]}
// Det som er byttet ut mellom to tekster: [ordene som sto der, ordene som står der nå]. De like ordene finnes først.
function toBytter(A,B){
  let p=0,s=0;while(p<A.length&&p<B.length&&A[p].o===B[p].o)p++;while(s<A.length-p&&s<B.length-p&&A.at(-1-s).o===B.at(-1-s).o)s++;const a=A.slice(p,A.length-s),b=B.slice(p,B.length-s);if(a.length>150||b.length>150)return[];
  const T=Array.from({length:a.length+1},()=>new Uint16Array(b.length+1));for(let i=a.length-1;i>=0;i--)for(let j=b.length-1;j>=0;j--)T[i][j]=a[i].o===b[j].o?T[i+1][j+1]+1:Math.max(T[i+1][j],T[i][j+1]);
  const ut=[];let i=0,j=0,x=[],y=[];const inn=()=>{if(x.length||y.length)ut.push([x,y]);x=[];y=[]};while(i<a.length||j<b.length){if(i<a.length&&j<b.length&&a[i].o===b[j].o){inn();i++;j++}else if(j>=b.length||i<a.length&&T[i+1][j]>=T[i][j+1])x.push(a[i++]);else y.push(b[j++])}inn();return ut;
}
// Et rettet ord ligner på det som ble hørt. Skrev du noe helt annet, er det en ny tanke og ikke en rettelse. Modellen Standard kan bare ta imot ord uten æ, ø og å.
const toTar=n=>(taSt?.v==='nordlyd'?/^[\p{L}\p{N}_ .:'’&+!-]{2,40}$/u:/^[\w .:'&+-]{2,40}$/).test(n);
function toFinn(g,nå,fra,til){
  for(const[x,y]of toBytter(toDel(g),toDel(nå))){if(!x.length||x.length>3||!y.length||y.length>2||x[0].i<fra||x.at(-1).i>=til)continue;const f=x.map(w=>w.o).join(' '),n=y.map(w=>w.o).join(' '),a=f.toLowerCase().replace(/[^\p{L}\p{N}]/gu,''),b=n.toLowerCase().replace(/[^\p{L}\p{N}]/gu,'');
    if(n.length<3||!/\p{L}{2}/u.test(n)||!/\p{Lu}/u.test(n)&&b.length<4||!toTar(n)||toAvst(a,b)>Math.max(a.length,b.length)*.55)continue;return{f,n,i:y[0].i}}
  return null;
}
const toHer=()=>!!TOF&&!!$(TOF.f)&&(TOF.f!=='acf'||acId===TOF.id);
function toTegn(){
  for(const e of document.querySelectorAll('.tord'))if(!TOF?.b||e.closest('.sfe')!==$(TOF.f)?.closest('.sfe'))e.remove();if(!TOF?.b||!toHer())return;const S=$(TOF.f).closest('.sfe'),{f,n}=TOF.b,h=`<s>${esc(f)}</s><b class="el">${esc(n)}</b><button class="bt" data-do="tohusk" aria-label="Remember ${esc(n)}">${ic('check')}Remember this</button><button class="bt ikon" data-do="tonei" aria-label="Close" title="Close">${ic('x')}</button>`;
  let e=S.querySelector('.tord');if(!e){e=document.createElement('div');e.className='tord';e.setAttribute('role','group');e.setAttribute('aria-label','Learn this word');S.prepend(e)}if(e.toH!==h){e.toH=h;e.innerHTML=h}
}
// Ferdig rettet er når du har vært stille litt. Mens du skriver, er ordet bare halvt.
function toSe(){
  clearTimeout(toUr);if(!TOF)return;if(!toHer()||!$(TOF.f).value.trim()){TOF=null;return toTegn()}const T=TOF,b=toFinn(T.g,$(T.f).value,T.fra,T.til),kjent=b&&taOrd().some(x=>x===b.n);T.b=b&&!kjent&&!T.nei.has(b.n)?b:null;toTegn();
}
// Kalles av taInn når teksten er satt inn i feltet.
function toNy(f,id,g,fra,til){TOF={f,id,g,fra,til,b:null,nei:new Set};toTegn()}
document.addEventListener('input',e=>{if(!TOF||e.target.id!==TOF.f)return;clearTimeout(toUr);if(!e.target.value.trim()||!toHer()){TOF=null;return toTegn()}if(TOF.b&&!e.target.value.includes(TOF.b.n)){TOF.b=null;toTegn()}toUr=setTimeout(toSe,900)});
/* ---------- Settings ---------- */
const toInnst=row=>{const L=toL();return L.length?row('Words MAYA has learned','',`<div class="tordl">${L.map(n=>`<span>${esc(n)}<button data-do="toglem" data-id="${esc(n)}" aria-label="Forget ${esc(n)}" title="Forget">${ic('x')}</button></span>`).join('')}</div>`):''};
const toSett=L=>{if(L.length)store.talord=L;else delete store.talord;save()};
const TODO={tonei:()=>{if(!TOF?.b)return;TOF.nei.add(TOF.b.n);TOF.b=null;toTegn();$(TOF.f)?.focus({preventScroll:true})},
  tohusk:()=>{if(!TOF?.b||venterPåFil())return;const n=TOF.b.n,f=TOF.f,før=toL();TOF.nei.add(n);TOF.b=null;toTegn();toSett([...før.filter(x=>x!==n),n].slice(-TOMAKS));$(f)?.focus({preventScroll:true});undone=()=>toSett(toL().filter(x=>x!==n));say(`MAYA listens for “${n}” from now on.`,true)},
  toglem:n=>{if(venterPåFil())return;const L=toL(),i=L.indexOf(n);if(i<0)return;toSett(L.filter(x=>x!==n));undone=()=>{const M=toL();if(!M.includes(n))M.splice(Math.min(i,M.length),0,n);toSett(M);draw()};draw();say(`Forgot “${n}”.`,true)}};
