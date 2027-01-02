// node side/angreokt-test.js. Samme sletting og Angre som i Settings.
const fs=require('node:fs'),a=require('node:assert/strict'),les=n=>fs.readFileSync(__dirname+'/'+n+'.js','utf8');
const I=les('innst'),M=les('musokt'),s=1797866400000;
for(const ny of [false,true])for(const blandet of [false,true])for(const samme of [false,true]){
  const før={days:{},sanger:[['Før','A',180,'','Spotify']],sess:[{n:'Spill',s,e:s+120000,m:2,mu:[0,s/1000]}]};
  if(blandet){før.sanger.push(['Før','A',180,'','TIDAL']);før.sess[0].mu.push(1,s/1000+60)}
  const store=structuredClone(før),h={store,cur:{n:'Spill'},playing:()=>true,pauset:false,catOf:()=>'',HIDE:'skjul',sjNokkel:String};
  const f=new Function(...Object.keys(h),'let dirty=false;const setInterval=()=>0,endrUtenMus=()=>{};'+les('lagrealt')+les('lytt')+M.slice(0,M.indexOf('/* ----------'))+
    I.slice(I.indexOf('function tilMed('),I.indexOf('const heleEl='))+';return {musSlett,moSett,medNytt,renskMusokt}')(...Object.values(h));
  f.musSlett(store,['Spotify']);const etter=structuredClone(store);
  a.deepEqual(f.medNytt(før,etter,store),før);
  if(ny)store.sess.push({n:'Spill',s:s+600000,e:s+720000,m:2});
  else Object.assign(store.sess[0],{e:s+720000,m:12});
  f.moSett({t:samme?'Før':'Etter',a:samme?'A':'B',l:180,p:0,ap:'Spotify'},s+660000);
  const d=f.medNytt(før,etter,store),forventet=[...før.sess[0].mu],nytt=[samme?0:før.sanger.length,s/1000+660];
  for(let i=0;i<2;i++){
    a.deepEqual(d.sess.map(x=>x.mu),ny?[forventet,nytt]:[forventet.concat(nytt)]);
    a.equal(d.sanger.length,før.sanger.length+Number(!samme));
    a.equal(d.sanger[nytt[0]][0],samme?'Før':'Etter');a.equal(d.sanger[nytt[0]][4],'Spotify');
    a.equal(d.sess.at(-1).m,ny?2:12);
    f.renskMusokt(d);
  }
}
console.log('OK: 8 kombinasjoner av sletting, app, økt og sang, også etter innlasting.');
