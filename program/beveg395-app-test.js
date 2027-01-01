if(!process.env.GITHUB_ACTIONS)throw Error('Bare på GitHub');
const fs=require('fs'),p=require('path'),s=fs.readFileSync(p.join(__dirname,'borte-app-test.js'),'utf8');
const kode=s.replace('return{hidden:document.hidden,L}',"return{hidden:document.hidden,L,liste:document.getAnimations().filter(a=>a.playState==='running').map(a=>[a.animationName,a.effect?.target?.id,a.effect?.target?.className,a.effect?.target?.parentElement?.className])}");
new Function('require','__dirname',kode)(require,__dirname)
