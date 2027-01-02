// Endre ett uttrykk om gangen i en kopi. Rekkefølgen gir nummeret i rapporten.
module.exports={
  husk:[
    ['if(!kjent().includes(m))','if(kjent().includes(m))'],
    ['[...kjent(),m]','[m]'],
    ['.slice(-20)','.slice(0,20)'],
    ['.slice(-20)','.slice(-19)'],
    ['.slice(-20);saveState()', '.slice(-20)']
  ],
  velg:[
    ["if(!m)return'';m=path.resolve(m)","if(!m)return null;m=path.resolve(m)"],
    ['if(under(m,DIR))','if(m===DIR)'],
    ['if(S)m=S.sti','if(S)m=S.rot'],
    ['sti:m,sky:await sky(m)',"sti:m,sky:''"],
    ['m=path.resolve(m);if','m=path.dirname(path.resolve(m));if']
  ],
  mine:[
    ['.test(x)).sort();','.test(x)).sort().reverse();'],
    ["tmp?'\\\\.tmp':''","tmp?'':''"],
    ['^MAYA ', 'MAYA '],
    ['$' + '`).test(x)).sort()', '`).test(x)).sort()'],
    ['if(e.code===\'ENOENT\'&&!dev)return[]','if(!dev)return[]']
  ],
  innhold:[
    ['delete D._med;const filer', 'const filer'],
    ['if(!gyldig(D))','if(!D.days)'],
    ["if(hel(n,v))filer[n]=v","if(v)filer[n]=v"],
    ['.map(x=>x?.f)', '.map(x=>x?.fil)'],
    ['(await mine(M)).reverse()', '(await mine(M))']
  ],
  dagen:[
    ['d.getFullYear()', 'd.getFullYear()+1'],
    ['d.getMonth()+1','d.getMonth()'],
    ['p2(d.getMonth()+1)','d.getMonth()+1'],
    ['p2(d.getDate())','d.getDate()'],
    ['d.getDate()', 'd.getDate()+1']
  ],
  bytt:[
    ["if(await P.readFile(tmp,'utf8')!==t)","if(!await P.readFile(tmp,'utf8'))"],
    ["'EDQUOT','EIO','EROFS'","'EDQUOT','EROFS'"],
    ['await h.sync()','await h.stat()'],
    ["await P.rm(tmp,{force:true})","await P.access(tmp)"],
    ['if(i>=8||','if(i>=1||']
  ],
  lagHer:[
    ['length:8','length:7'],
    ['length:8','length:9'],
    ['if(dag<naa&&','if(dag<=naa&&'],
    ['if(dag<naa&&','if(dag>naa&&'],
    ['1-BEHOLD','2-BEHOLD']
  ],
  lesData:[
    ['.size>maks)', '.size>=maks)'],
    ['.size>maks)', '.size>maks*2)'],
    ["replace(/^\\ufeff/,'')","trimEnd()"],
    ['if(!obj(D)||!obj(D.days))','if(!obj(D)||!D.days)'],
    ['laget:+m?.laget||0','laget:0']
  ]
};
