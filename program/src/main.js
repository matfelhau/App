// Skallet: velger nyeste godkjente utgave av appen og starter den.
// Alt utenom denne filen, preload.js og skriften kan byttes ut av en oppdatering.
const{app}=require('electron'),fs=require('fs'),path=require('path'),os=require('os'),Module=require('module');
const lib=require('./lib');
const SHELL=1,HOME=process.env.ALTMULIG_HOME&&!app.isPackaged?process.env.ALTMULIG_HOME:os.homedir(),DIR=path.join(HOME,'AppData','Local','AltMulig'),PROG=path.join(DIR,'program');
fs.mkdirSync(PROG,{recursive:true});app.setPath('userData',path.join(PROG,'vindu'));app.setAppUserModelId('no.altmulig.app');
const read=f=>{try{return fs.readFileSync(f,'utf8')}catch{return null}},json=f=>{try{return JSON.parse(read(f))||{}}catch{return{}}};
const put=(f,s)=>{fs.writeFileSync(f+'.tmp',s);fs.renameSync(f+'.tmp',f)};
const STATE=path.join(PROG,'state.json');let state=json(STATE);state.bad||=[];const saveState=()=>put(STATE,JSON.stringify(state));
if(!app.requestSingleInstanceLock())app.quit();
else{
  const builtin=JSON.parse(fs.readFileSync(path.join(__dirname,'bundle.json'),'utf8'));
  let run=builtin;
  for(const f of['ny.json','forrige.json']){const t=read(path.join(PROG,f)),b=t&&lib.open(t);if(b&&b.shell<=SHELL&&lib.newer(b.v,run.v)&&!state.bad.includes(b.v)){run=b;break}}
  // En oppdatering som ikke kom i gang to ganger på rad, blir lagt bort.
  if(run!==builtin){if(state.trying===run.v&&state.tries>=2){state.bad.push(run.v);state.trying=null;run=builtin;for(const f of['forrige.json']){const t=read(path.join(PROG,f)),b=t&&lib.open(t);if(b&&b.shell<=SHELL&&lib.newer(b.v,run.v)&&!state.bad.includes(b.v))run=b}}
    if(run!==builtin&&state.ok!==run.v){state.tries=state.trying===run.v?state.tries+1:1;state.trying=run.v}saveState()}
  const go=b=>{const m=new Module(path.join(__dirname,'core.js'),module);m.filename=path.join(__dirname,'core.js');m.paths=module.paths;m._compile(b.files['core.js'],m.filename);
    m.exports({bundle:b,HOME,DIR,PROG,SHELL,state,saveState,put,lib,base:__dirname,confirm(){if(state.trying===b.v||state.ok!==b.v){state.ok=b.v;state.trying=null;state.tries=0;saveState()}}})};
  try{go(run)}catch(e){console.error(e);if(run===builtin)throw e;state.bad.push(run.v);saveState();app.relaunch();app.exit(1)}
}
