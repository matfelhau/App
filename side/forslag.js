/* Forslag til snarveier. Settes inn foran app.js av build.py. */
// Forslag: bare programmer som finnes i Start-menyen, og nettsider du har brukt.
const NETT={YouTube:'https://www.youtube.com/',Twitch:'https://www.twitch.tv/',Netflix:'https://www.netflix.com/',ChatGPT:'https://chatgpt.com/',Claude:'https://claude.ai/',Gemini:'https://gemini.google.com/',Reddit:'https://www.reddit.com/'};
const finn=n=>start.find(a=>a.n.toLowerCase()===n.toLowerCase()),kveld=()=>['Steam','Discord','Spotify'].filter(finn),harLenke=n=>store.links.some(l=>l.n.toLowerCase()===n.toLowerCase()),tilLenke=(n,g='')=>{const a=finn(n);return{id:uid(),n:a?.n||n,u:a?'app:'+a.id:NETT[n],g}};
const ramse=a=>a.length<2?a.join():a.slice(0,-1).join(', ')+' and '+a.at(-1);
function forslag(){
  if(demo||!start.length)return'';const K=night()?[]:kveld(),M=store.links.length<6?rank(group(29,0,'','a')).map(x=>x[0]).filter(n=>vis(n)!=='MAYA'&&(finn(n)||has(NETT,n))&&!harLenke(n)).slice(0,6):[];
  return(K.length>1?`<section>${hdr('Suggested for you','Programs already on your PC')}<div class="fs"><div class="ik">${K.map(n=>ico(n)).join('')}</div><div><b>Game night</b><p class="m">Opens ${ramse(K)} with one click</p></div><button class="bt bk" data-do="addnight">Add</button></div></section>`:'')+
  (M.length?`<section>${hdr('What you use most','Click to make a shortcut')}<div class="apps">${M.map(n=>`<button class="lk ad" data-do="addlink" data-id="${esc(n)}" aria-label="Make a shortcut to ${esc(n)}">${ico(n)}<b class="el">${esc(n)}</b><span class="pl">+</span></button>`).join('')}</div></section>`:'');
}
