# Legger små feil inn i en fil i program/src, én om gangen, og viser dem prøvene ikke finner. Kjør: python3 -I verktoy/smaafeil.py <mappen til lageret> sjef.js sjef,skysjef 60
import re,sys,os,subprocess,shutil,random
from concurrent.futures import ThreadPoolExecutor
ROT,fil,prover,N=os.path.abspath(sys.argv[1]),sys.argv[2],sys.argv[3].split(','),int(sys.argv[4])
src=ROT+'/program';s=open(f'{src}/src/{fil}',encoding='utf8').read()
# ikke kommentarer
hopp=[(m.start(),m.end()) for m in re.finditer(r'^\s*//[^\n]*|/\*.*?\*/',s,re.M|re.S)]
M=[]
R=[(r'>=','>'),(r'<=','<'),(r'&&','||'),(r'\|\|','&&'),(r'===','!=='),(r'!==','==='),(r'\btrue\b','false'),(r'\bfalse\b','true')]
for a,b in R:
  for m in re.finditer(a,s):
    if a in('===',) and s[m.start()-1]=='!':continue
    if a=='>=' and s[m.start()-1]=='>':continue
    if any(x<=m.start()<y for x,y in hopp):continue
    M.append((m.start(),m.end(),b))
random.seed(7);random.shuffle(M);M=M[:N]
def kjor(i):
  a,b,ny=M[i];w=f'/tmp/mu/{os.getpid()}-{i}';shutil.copytree(src,w+'/program',symlinks=True,ignore=shutil.ignore_patterns('node_modules'));os.symlink(src+'/node_modules',w+'/program/node_modules')
  for f in os.listdir(ROT):
    if f!='program':os.symlink(f'{ROT}/{f}',f'{w}/{f}')
  open(f'{w}/program/src/{fil}','w',encoding='utf8').write(s[:a]+ny+s[b:])
  rod=False
  for p in prover:
    try:r=subprocess.run(['node',p+'-test.js'],cwd=w+'/program',capture_output=True,timeout=120).returncode
    except subprocess.TimeoutExpired:r=1
    if r:rod=True;break
  shutil.rmtree(w,ignore_errors=True)
  l=s.count('\n',0,a)+1
  return None if rod else f'{l}: …{s[max(0,a-90):a]}⟦{s[a:b]}→{ny}⟧{s[b:b+70]}…'.replace('\n','⏎')
os.makedirs('/tmp/mu',exist_ok=True)
with ThreadPoolExecutor(4) as e:U=[x for x in e.map(kjor,range(len(M))) if x]
print(len(M),'feil,',len(U),'slapp gjennom');print('\n'.join(U))
