import os
D=os.path.dirname(os.path.abspath(__file__))+'/'
r=lambda f:open(D+f,encoding='utf8').read()
b64=lambda n:base64.b64encode(open(D+'nyheter/'+n+'.webp','rb').read()).decode()
# Rekkefølgen filene settes sammen i. Nye filer legges foran start.
FILER='feil feilmeld skjultspill deler sidehode vei dager forslag kart norge ligabord ligamer ligidag ligkveld ligaar ligrating ligsyv liga challenges utfalle bibliotek library hoyobilde bibvalg omslag bibfilter sidepanel bibpanel bibmeny bibbilde bibaar bibkol bibhylle bildehent sjanger sammen windows lite ko kodel kolater gaa kalender kalplan kommer kolinje onske steamtimer spillside spillvideo spilltopp spillgraf spillbilder spillfaner spillmer prest presttall verdener maaned slipp onskeliste events grokfunn koder itide skjermbilder skjermkal skjermmoment mesterskap spillene pcna sok soksang sokspor kortvei kortside kortstort kortmer kortrammer kortprog kortveien kortalbum milemerker fullfort uker oktmnd oktaar oktklokke oktalle oktuker oktdager vaner ukeside okta merk rette ring mot grupper blikk typer serier skjema fantasy fanpoeng pass jakt utseende forsiden rad lukk etter valgene periode datoord stats programmer graf tidsgraf graftillegg grafhend doegnhver linjer to hvasom compare pctid pcdag pcliste pcai aifort svarvarsel ailogg aiunder aisiden aigrense aitavle aichat aichatsok nychat panellukk fokusminne hintpil laget radsvar svardel kopier sjefbruk begge nyokt tale talekom skrivefelt saker ideer groknytt minide prosjektside fremdrift aiteam fordeg aibort aipause ringmaya aisammen aiprosjekt koblinger prosjekt utkast airegler pctype nettsted musokt lagrealt programlogg skjermkort sletting oktforspill pctall pcbruk lytt musai pckal pcdogn pcprog pcsisteto pcvalg kapplop egen grafkort musikkside musang muhist spilleliste kovis lstvalg lstvelger artist sangpanel artistbib artbilde album musbilde arbanner bjellenaa bjellesvar varsler varselstopp varselsenere varsniva oppsett milepael titt grafferdig perioder enokt oktpanel oktmer ukenytt kvelden oktpek spillokt spillhist spilldato spillom grafpek compmer pekeboks artistpek karpek karbygg dagen dagvis dagkapplop lengder overst overtall daggraf dagsoyle helhet utenom dagnaa tidslinje trenger dagrad hodebilde visfram versjoner logg ytlogg ytelse dekning dagfelt pcles flerdeler ramme tokolonner undermeny musikk sangtekst lyrics spillinje brikke topptall menyrekke menyer faner aaret soksvar sokaar soksist askmaya marked borskurs konkurs retning bors borslive borslinje coins ldrbilder spillere spillerside markedet mynt lonn utbytte handel gachaspill notert fond indeks fondside firmabilder firma bank oyebilder oyeblikk regelkjop automatic gmside levende musikkbors utflogg steder norgemer norgekart klode globus timerute helaaret dagpaa pause egettall allstat statspill statvideo typeikon gachafolk browndust statside statmusikk statai statpc statkryss linjetall bildedag ukeplan prestaar prestvegg dagen1 dittutseende dagmer ikonkilder avtaler klippvis klippside lestside prestvideo sist klart klipp aardata torn kortbilde strom kortlys korteffekt kortlager penger gacha gachauke gachabevis gachakort dagrunde bibtid bibtopp slippdra kovisning verden-byer verden verden-kart verdenside boss bossside krig krigkart krigside endret start bevegelse data program egnespill lagrelite kopisjekk lagring maling regning merker ikoner katalog ikonlager bildelager samlekort klosser sider beskjed tegning innst innstdel valgmeny velgsok staarstille sted toppen snarveier stedspor sokefelt soktitt hendelser rotegn app'.split()
# Bildene i What's new: teksten til nyheten gir bildet, lyst og mørkt.
import json,base64,re
bosser=':root{'+''.join('--boss-'+f[:-5]+':url(data:image/webp;base64,'+base64.b64encode(open(D+'bosser/'+f,'rb').read()).decode()+');' for f in sorted(os.listdir(D+'bosser')) if f.endswith('.webp'))+'}'
NY={x['t']:[b64(x['b']+m) for m in('','-m')] for x in json.loads(r('nyheter/liste.json')) if os.path.exists(D+'nyheter/'+x['b']+'.webp')}
# Menyen som toner ut, er en kopi uten id (glUt i bevegelse.js). Den må se ut og ligge som den gjorde, ellers havner den nederst på siden og gir vinduet et rullefelt.
# Regler som spør om boksen er åpen (:has), gjelder ikke kopien.
kopi=lambda c:re.sub(r'(?<!:has\()(?<!>)#(smeny|mpop|bfil|vp|msg)(?![\w-])',r':is(#\1,.gl-\1)',c)
# Noe som er slått av, skal aldri reagere på musa. :where gjør at regelen ellers gjelder akkurat som før.
# (hover:hover) i en @media er ikke musa over noe, og må stå som det er. Ellers gjelder ikke reglene i den.
hover=lambda c:kopi(re.sub(r'(?<!\(hover):hover(?![\w-])',':hover:where(:not(:disabled,[aria-disabled=true]))',c))
# Tegningene våre til spill i nettleseren (bare Torn nå): liggende og stående.
NETTB={'Torn':{f:'data:image/jpeg;base64,'+base64.b64encode(open(D+f'nettbilder/torn-{f}.jpg','rb').read()).decode() for f in 'ls'}}
# En linje i loggen er en tekst, eller {"t": teksten, "s": stedet der det nye er} (visfram.js). Siden får tekstene som før, og stedene for seg: s = {teksten: stedet}.
def vlogg(L):
    for x in L:
        s={t['t']:t['s'] for k in 'nr' for t in x[k] if isinstance(t,dict) and t.get('s')}
        for k in 'nr':x[k]=[t['t'] if isinstance(t,dict) else t for t in x[k]]
        if s:x['s']=s
    return L
VLOGG=vlogg(json.loads(r('nyheter/logg.json')))
js='const NETTBILDER='+json.dumps(NETTB)+',NYBILDER='+json.dumps(NY)+',VLOGG='+json.dumps(VLOGG,ensure_ascii=False,separators=(',',':'))+';\n'+''.join(r(f+'.js') for f in FILER);assert '</script' not in js
# Samme kontroller i bakgrunnen som ved innlasting. Bygget skal feile hvis en grense flyttes.
def delkode(f,a,b=None):
    s=r(f+'.js')
    i=s.index(a)
    return s[i:s.index(b or '\n',i+1)]+'\n'
kontroll=''.join([delkode('start','const dayAt='),delkode('penger','const PZT='),
    delkode('penger','const pzNy=','function reddPenger'),delkode('gacha','const GQDAG=','function reddGacha'),
    delkode('lytt','const helSang='),delkode('programlogg','const plOk='),delkode('skjermkort','const stmOkNaa='),
    delkode('lagring','const erObj='),delkode('lagring','const helOkt='),delkode('lagring','const helApp='),
    delkode('ytlogg','const YTBOLK='),delkode('ytlogg','const ytOk='),
    delkode('lagring','const loggTall=','function reddHistorikk'),delkode('lagring','const loggSang=','function reddSpor'),
    delkode('dekning','const dekHull='),delkode('dekning','const dekDato=','function reddDekning'),
    delkode('lagring','const loggRader=','// En kjent start'),delkode('lagring','const helFil='),r('kopiarbeid.js')])
open(D+'index.html','w',encoding='utf8').write('''<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8">
<title>MAYA</title>
<meta name="claude:search" content="Dashboard for Windows PCs that shows game time, PC time and how the PC is doing, with shortcuts. The browser shows sample data; as an app, everything is read and stored locally.">
<meta name="viewport" content="width=device-width,initial-scale=1">
<script type="text/plain" id="kopiarbeid">'''+kontroll+'''</script>
<script type="application/json" id="claude-artifacts-manifest">{"permissions":["full-access","notifications","menu-bar"]}</script>
<style>@font-face{font-family:Geist;src:url(../program/src/web/geist.woff2);font-weight:100 900}</style>
<style>
'''+bosser+hover(r('deler.css')+r('stil.css')+r('verden.css')+r('klipp.css')+r('klippvis.css')+r('lestside.css')+r('prestvideo.css')+r('ytelse.css')+r('strom.css')+r('avtaler.css')+r('tokolonner.css')+r('undermeny.css')+r('aiprosjekt.css')+r('groknytt.css')+r('koder.css')+r('aichatsok.css')+r('askmaya.css')+r('nychat.css')+r('begge.css')+r('snarveier.css')+r('innstdel.css')+r('endret.css')+r('varsniva.css')+r('allstat.css')+r('statvideo.css')+r('typeikon.css')+r('tallbokser.css')+r('artistpek.css')+r('karpek.css')+r('karbygg.css')+r('oktpanel.css')+r('dagrad.css')+r('dagrunde.css')+r('onskeliste.css')+r('events.css')+r('grokfunn.css')+r('itide.css')+r('statside.css')+r('penger.css')+r('compare.css')+r('gacha.css')+r('oktklokke.css')+r('spillokt.css')+r('artistbib.css')+r('kovis.css')+r('liga.css')+r('spilltopp.css')+r('topptall.css')+r('cards.css')+r('graf.css')+r('ideer.css')+r('minide.css')+r('prosjektside.css')+r('fremdrift.css')+r('laget.css')+r('radsvar.css')+r('sjefbruk.css')+r('utbytte.css')+r('fondside.css')+r('oyeblikk.css')+r('firma.css')+r('gmside.css')+r('levende.css')+r('musikkbors.css')+r('dagsoyle.css')+r('varselstopp.css')+r('bjellenaa.css')+r('bjellesvar.css')+r('visfram.css')+r('lite.css')+r('utseende.css')+r('kopisted.css')+r('aisvar.css')+r('fordeg.css')+r('spillerside.css')+r('talekom.css')+r('feilmeld.css')+r('bevegelse.css')+r('stedspor.css')+r('smaltmork.css'))+'</style></head><body>\n'+r('body.html')+'<script type="text/plain" id="lisenser">\n'+r('THIRD-PARTY-NOTICES.txt')+'</script>\n<script type="module">\n'+js+'</script></body></html>\n')
# Alle felles deler på én side, til å se på når noe endres.
ikoner=r('body.html');ikoner=ikoner[ikoner.index('<svg width="0"'):]
open(D+'deler.html','w',encoding='utf8').write('<!DOCTYPE html><html lang="en"><meta charset="utf-8"><title>Shared parts</title><style>@font-face{font-family:Geist;src:url(../program/src/web/geist.woff2);font-weight:100 900}\n'+hover(r('deler.css')+r('stil.css')+r('klipp.css')+r('klippvis.css')+r('lestside.css')+r('prestvideo.css')+r('ytelse.css')+r('strom.css')+r('tokolonner.css')+r('undermeny.css')+r('aiprosjekt.css')+r('groknytt.css')+r('aichatsok.css')+r('askmaya.css')+r('nychat.css')+r('begge.css')+r('snarveier.css')+r('innstdel.css')+r('endret.css')+r('varsniva.css')+r('allstat.css')+r('statvideo.css')+r('tallbokser.css')+r('artistpek.css')+r('karpek.css')+r('karbygg.css')+r('oktpanel.css')+r('dagrad.css')+r('dagrunde.css')+r('onskeliste.css')+r('events.css')+r('grokfunn.css')+r('itide.css')+r('statside.css')+r('penger.css')+r('compare.css')+r('gacha.css')+r('oktklokke.css')+r('spillokt.css')+r('artistbib.css')+r('kovis.css')+r('liga.css')+r('spilltopp.css')+r('topptall.css')+r('cards.css')+r('graf.css')+r('ideer.css')+r('minide.css')+r('prosjektside.css')+r('fremdrift.css')+r('laget.css')+r('radsvar.css')+r('sjefbruk.css')+r('utbytte.css')+r('fondside.css')+r('oyeblikk.css')+r('firma.css')+r('gmside.css')+r('levende.css')+r('musikkbors.css')+r('dagsoyle.css')+r('varselstopp.css')+r('bjellenaa.css')+r('bjellesvar.css')+r('visfram.css')+r('lite.css')+r('utseende.css')+r('kopisted.css')+r('aisvar.css')+r('fordeg.css')+r('spillerside.css')+r('talekom.css')+r('feilmeld.css')+r('bevegelse.css')+r('stedspor.css')+r('smaltmork.css'))+'</style>'+ikoner+r('deler-vis.html'))
