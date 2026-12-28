import os
D=os.path.dirname(os.path.abspath(__file__))+'/'
r=lambda f:open(D+f,encoding='utf8').read()
b64=lambda n:base64.b64encode(open(D+'nyheter/'+n+'.webp','rb').read()).decode()
# Rekkefølgen filene settes sammen i. Nye filer legges foran start.
FILER='feil deler sidehode vei dager forslag kart norge ligabord ligamer liga challenges utfalle bibliotek library hoyobilde bibvalg omslag bibfilter bibpanel bibmeny bibbilde bibaar bibkol bibhylle bildehent sjanger sammen windows lite ko kodel kolater gaa kalender kalplan kommer kolinje onske steamtimer spillside spillgraf spillbilder spillfaner spillmer prest presttall verdener maaned slipp skjermbilder skjermkal skjermmoment mesterskap spillene pcna sok sokspor kortvei kortside kortstort kortmer kortrammer kortprog kortveien kortalbum milemerker fullfort uker oktmnd oktaar oktklokke oktalle oktuker oktdager vaner ukeside okta merk rette ring mot grupper blikk typer serier skjema fantasy fanpoeng pass jakt utseende forsiden rad lukk etter valgene periode datoord stats programmer graf tidsgraf graftillegg doegnhver linjer to hvasom compare pctid pcdag pcliste pcai aifort ailogg aiunder aisiden aigrense aitavle aichat panellukk nyokt tale skrivefelt saker ideer prosjektside aiteam aibort koblinger prosjekt airegler pctype nettsted musokt lagrealt programlogg pctall pcbruk lytt musai pckal pcdogn pcuke pcprog pcsisteto pcvalg kapplop egen grafkort musikkside muhist spilleliste lstvelger artist artbilde album musbilde arbanner varsler oppsett milepael titt grafferdig perioder enokt oktmer ukenytt kvelden oktpek spillokt spillhist spilldato spillom grafpek compmer pekeboks dagen dagvis dagkapplop lengder overst overtall daggraf helhet utenom dagnaa tidslinje trenger hodebilde versjoner logg dagfelt pcles flerdeler ramme tokolonner musikk sangtekst lyrics spillinje brikke menyrekke menyer faner aaret soksvar sokaar soksist marked borskurs bors borslive borslinje coins ldrbilder spillere markedet mynt utbytte handel gachaspill notert fond indeks fondside firmabilder firma oyebilder oyeblikk regelkjop automatic utflogg steder norgemer norgekart klode globus timerute helaaret dagpaa pause egettall linjetall bildedag ukeplan prestaar prestvegg dagen1 dittutseende dagmer ikonkilder klippvis klipp aardata torn kortbilde strom kortlys korteffekt penger gacha bibtid bibtopp slippdra kovisning start data program lagring maling regning merker ikoner ikonlager bildelager samlekort klosser sider tegning innst innstdel valgmeny velgsok staarstille toppen snarveier sokefelt soktitt hendelser rotegn app'.split()
# Bildene i What's new: teksten til nyheten gir bildet, lyst og mørkt.
import json,base64,re
NY={x['t']:[b64(x['b']+m) for m in('','-m')] for x in json.loads(r('nyheter/liste.json')) if os.path.exists(D+'nyheter/'+x['b']+'.webp')}
# Noe som er slått av, skal aldri reagere på musa. :where gjør at regelen ellers gjelder akkurat som før.
hover=lambda c:re.sub(r':hover(?![\w-])',':hover:where(:not(:disabled,[aria-disabled=true]))',c)
js='const NYBILDER='+json.dumps(NY)+',VLOGG='+json.dumps(json.loads(r('nyheter/logg.json')),ensure_ascii=False,separators=(',',':'))+';\n'+''.join(r(f+'.js') for f in FILER);assert '</script' not in js
open(D+'index.html','w',encoding='utf8').write('''<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8">
<title>MAYA</title>
<meta name="claude:search" content="Dashboard for Windows PCs that shows game time, PC time and how the PC is doing, with shortcuts. The browser shows sample data; as an app, everything is read and stored locally.">
<meta name="viewport" content="width=device-width,initial-scale=1">
<script type="application/json" id="claude-artifacts-manifest">{"permissions":["full-access","notifications","menu-bar"]}</script>
<style>@font-face{font-family:Geist;src:url(../program/src/web/geist.woff2);font-weight:100 900}</style>
<style>
<<<<<<< HEAD
'''+hover(r('deler.css')+r('stil.css')+r('klipp.css')+r('klippvis.css')+r('strom.css')+r('tokolonner.css')+r('penger.css')+r('gacha.css')+r('oktklokke.css')+r('spillokt.css')+r('cards.css')+r('graf.css')+r('ideer.css')+r('prosjektside.css')+r('utbytte.css')+r('fondside.css')+r('oyeblikk.css'))+'</style></head><body>\n'+r('body.html')+'<script type="module">\n'+js+'</script></body></html>\n')
# Alle felles deler på én side, til å se på når noe endres.
ikoner=r('body.html');ikoner=ikoner[ikoner.index('<svg width="0"'):]
open(D+'deler.html','w',encoding='utf8').write('<!DOCTYPE html><html lang="en"><meta charset="utf-8"><title>Shared parts</title><style>@font-face{font-family:Geist;src:url(../program/src/web/geist.woff2);font-weight:100 900}\n'+hover(r('deler.css')+r('stil.css')+r('klipp.css')+r('klippvis.css')+r('strom.css')+r('tokolonner.css')+r('penger.css')+r('gacha.css')+r('oktklokke.css')+r('spillokt.css')+r('cards.css')+r('graf.css')+r('ideer.css')+r('prosjektside.css')+r('utbytte.css')+r('fondside.css')+r('oyeblikk.css'))+'</style>'+ikoner+r('deler-vis.html'))
=======
'''+hover(r('deler.css')+r('stil.css')+r('klipp.css')+r('klippvis.css')+r('strom.css')+r('tokolonner.css')+r('penger.css')+r('gacha.css')+r('oktklokke.css')+r('spillokt.css')+r('cards.css')+r('ideer.css')+r('prosjektside.css')+r('utbytte.css')+r('fondside.css')+r('oyeblikk.css')+r('firma.css'))+'</style></head><body>\n'+r('body.html')+'<script type="module">\n'+js+'</script></body></html>\n')
# Alle felles deler på én side, til å se på når noe endres.
ikoner=r('body.html');ikoner=ikoner[ikoner.index('<svg width="0"'):]
open(D+'deler.html','w',encoding='utf8').write('<!DOCTYPE html><html lang="en"><meta charset="utf-8"><title>Shared parts</title><style>@font-face{font-family:Geist;src:url(../program/src/web/geist.woff2);font-weight:100 900}\n'+hover(r('deler.css')+r('stil.css')+r('klipp.css')+r('klippvis.css')+r('strom.css')+r('tokolonner.css')+r('penger.css')+r('gacha.css')+r('oktklokke.css')+r('spillokt.css')+r('cards.css')+r('ideer.css')+r('prosjektside.css')+r('utbytte.css')+r('fondside.css')+r('oyeblikk.css')+r('firma.css'))+'</style>'+ikoner+r('deler-vis.html'))
>>>>>>> 93e6ee593df8c38df2a9d404d9b30911255b13f3
