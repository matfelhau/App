# Bruk: tapt.py FLETTET FORELDER... : linjer lagt til i hver forelder siden felles opphav, som ikke finnes i FLETTET
import subprocess as s,sys
g=lambda *a:s.run(['git',*a],capture_output=True,text=True).stdout
new,*P=sys.argv[1:]
for p in P:
  o=[x for x in P if x!=p][0];base=g('merge-base',p,o).strip()
  for f in g('diff','--name-only',base,p).split():
    if 'test' in f or f.endswith(('.json','.webp','.mp4')):continue
    n=g('show',f'{new}:{f}')
    for l in g('diff','-U0',base,p,'--',f).split('\n'):
      if l.startswith('+') and not l.startswith('+++') and len(l)>6 and l[1:] not in n:print(p[-22:],f,'|',l[1:170])
