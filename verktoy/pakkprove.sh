# pakkprove.sh <worktree>: prøver pakkingen i en kopi, med en engangsnøkkel
rm -rf /tmp/rp/pk; git -C $1 archive HEAD --prefix=pk/ | tar x -C /tmp/rp; cd /tmp/rp/pk/program
python3 -c "
import json;f='../side/nyheter/logg.json';L=json.load(open(f));L.insert(0,{'v':'9.9.9','n':['x'],'r':['y']});json.dump(L,open(f,'w'))"
ALTMULIG_NOKKEL=$NOKKELMAPPE node pakk.js 9.9.9
