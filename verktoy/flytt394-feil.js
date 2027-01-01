// En endring om gangen i en privat kopi av program/src/mappeflytt.js.
module.exports={
  naa:[
    ['||d.erMappe(p))return p',')return p'],
    ['(selv||er)&&','er&&'],
    ['||under(q,a)',''],
    ['b[0].length-a[0].length','a[0].length-b[0].length'],
    ['n<6','n<1']
  ],
  sett:[
    ['||rotenAv(fra)',''],
    ['||d.erMappe(fra)',''],
    ['||!d.erMappe(til)',''],
    ['selv?[fra,til,1]:[fra,til]','[fra,til]'],
    ['...alle().filter(([a])=>lik(a)!==lik(fra))','...alle()']
  ],
  bort:[
    ['før?[før]:[]','[]'],
    ['sist.til===lik(til||\'.\')','!!til'],
    ['lik(b)!==lik(til||\'.\')','lik(b)===lik(til||\'.\')'],
    ['if(M.length===n)return false','if(M.length===n)return true'],
    ['lik(a)!==fra)];d.put(FIL,JSON.stringify(M));','lik(a)!==fra)];']
  ],
  kandidater:[
    ['||HOPP.test(x.name)',''],
    ['dyp+1<DYBDE','dyp+1<=DYBDE'],
    ['||under(f,y)',''],
    ['if(d.spiller())return null;if(++n','if(++n'],
    ['navn.get(k).push(p)','navn.set(k,[p])']
  ],
  filer:[
    ['file_path|notebook_path','file_path'],
    ['Update|Add','Update'],
    ['f=path.relative(p,f)','f=path.basename(f)'],
    ['.slice(0,4)','.slice(0,1)'],
    ['rest=t.slice(-2048)',"rest=''"]
  ],
  finn:[
    ['if(egne&&n>=2','if(n>=2'],
    ['n>=2&&','n>=1&&'],
    ['n*2>=F.length','n*2>F.length'],
    ['R[0][0]>R[1][0]','R[0][0]>=R[1][0]'],
    ['b[0]-a[0]','a[0]-b[0]']
  ]
};
