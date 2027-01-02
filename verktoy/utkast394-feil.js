// Én utskifting om gangen i en privat kopi av program/src/utkast.js.
module.exports={
  ren:[
    ["n.length<400","n.length<=400"],
    [".slice(-50)",".slice(0,50)"],
    ["&&!Array.isArray(o[k])",""],
    ["if(tekst(o[k]))","if(o[k])"],
    ["if(E.length)","if(E.length>1)"],
  ],
  flett:[
    ["a+'\\n\\n'+b","b+'\\n\\n'+a"],
    ["a+'\\n\\n'+b","a+'\\n'+b"],
    ["a+'\\n\\n'+b","a"],
    ["&&a!==b",""],
    ["'+b:b;","'+b:a;"],
  ],
  fraFil:[
    ["s.size>MAKS*2","s.size>=MAKS*2"],
    ["!s.isFile()","s.isDirectory()"],
    ["i>=3","i>=2"],
    ["'EBUSY','EPERM','EACCES'","'EBUSY','EACCES'"],
    ["catch{return false}}","catch{return true}}"],
  ],
  skriv:[
    ["t.length>MAKS","t.length>=MAKS"],
    ["t.length>MAKS","t.length>MAKS*2"],
    ["JSON.stringify(o)!==JSON.stringify(T)","o!==T"],
    ["T=o;sist=nå()","T={...T,...o};sist=nå()"],
    ["sist=nå()","sist||=nå()"],
  ],
  slutt:[
    ["K.toReversed()","K"],
    ["if(tekst(t))","if(t)"],
    ["if(!await last())return","await last()"],
    ["if(!lest&&!K.length&&!Object.keys(T).length)","if(!lest&&!Object.keys(T).length)"],
    ["const o=ren(T),ac={...o.ac}","const o=ren(T),ac={}"],
  ],
  venter:[
    ["sist<VENT","sist<=VENT"],
    ["sist<VENT","sist<VENT-1000"],
    ["Object.keys(T).length>0","Object.keys(T).length>1"],
    ["Object.keys(T).length>0&&",""],
    ["nå()-sist<VENT","sist-nå()<VENT"],
  ],
};
