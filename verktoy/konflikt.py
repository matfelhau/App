# Viser det som falt ut da en konflikt ble løst. Bruk: konflikt.py REPO SHA… : biter fra hver side av en konflikt som ikke finnes i den flettede filen, og om den andre siden alt manglet dem
import subprocess as s,sys,re
R=sys.argv[1];g=lambda *a:s.run(['git','-C',R,*a],capture_output=True,text=True,errors='replace').stdout
for m in sys.argv[2:]:
  P=g('log','-1','--format=%P',m).split();base=g('merge-base',*P).strip()
  print('=====',g('log','-1','--format=%h %s',m).strip()[:90]);f='';side=0;kk={}
  for l in g('show','--remerge-diff','--format=',m,'--','.',':!program/src/bundle.json',':!oppdatering.json').split('\n'):
    if l.startswith('diff --git'):f=l.split(' b/')[-1];side=0;kk.setdefault(f,[[],[],[],[]]);continue
    if l.startswith('@@') or l[:3] in('---','+++'):continue
    t=l[1:]
    if t.startswith('<<<<<<<'):side=1;continue
    if t.startswith('=======') and side:side=2;continue
    if t.startswith('>>>>>>>'):side=0;continue
    if f and l[:1]=='-':kk[f][side].append(t)
    elif f and l[:1]==' ' and side:kk[f][side].append(t)
    elif f and l[:1]=='+':kk[f][3].append(t)
  for f,(u,a,b,ny) in kk.items():
    N=g('show',f'{m}:{f}');O=g('show',f'{base}:{f}');X=[g('show',f'{p}:{f}') for p in P]
    d=lambda L:[x for x in re.split(r'(?<=[;,{}])','\n'.join(L)) if len(x.strip())>2]
    print(f'-- {f}: utenfor {len(u)}, konflikt {len(a)}/{len(b)}, ny {len(ny)}')
    for i,L in((0,a),(1,b),(2,u)):
      for x in d(L):
        if x not in N and x not in O:print('   TAPT',['første','andre','utenfor'][i],'|',x.strip()[:400])
    for x in d(ny):
      if not any(x in y for y in X):print('   NYTT |',x.strip()[:300])
