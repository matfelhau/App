// Henter det ekte Codex og Claude Code og kjører sjef-slett-test.js mot liksom-modellen. Ingen konto.
const cp=require('child_process'),path=require('path'),fs=require('fs'),m=path.join(require('os').tmpdir(),'ekte');fs.mkdirSync(m,{recursive:true});process.chdir(m);
for(const c of['npm init -y','npm i --no-audit --no-fund @anthropic-ai/claude-code @openai/codex']){const r=cp.spawnSync(c,{shell:true,encoding:'utf8'});if(r.status){console.log('FEIL '+c,r.stdout,r.stderr);process.exit(1)}}
for(const p of['codex','claude'])console.log(p,cp.spawnSync(path.join(m,'node_modules/.bin',p)+' --version',{shell:true,encoding:'utf8'}).stdout.trim());
const r=cp.spawnSync(process.execPath,[path.join(__dirname,'sjef-slett-test.js'),process.argv[2]||'xc'],{stdio:'inherit',env:{...process.env,EKTEBIN:path.join(m,'node_modules/.bin')},timeout:22*6e4});process.exit(r.status??1);
