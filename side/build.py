import os
D=os.path.dirname(os.path.abspath(__file__))+'/'
r=lambda f:open(D+f,encoding='utf8').read()
js=r('app.js');assert '</script' not in js
open(D+'index.html','w',encoding='utf8').write('''<!DOCTYPE html>
<html lang="nb"><head><meta charset="utf-8">
<title>Alt mulig</title>
<meta name="claude:search" content="En alt-mulig-app for Windows-PC, også kalt personlig dashboard eller PC-kontrollsenter. Viser statistikk over tidsbruk, spill, PC-ytelse og AI-økter, og har huskeliste, notat, tidtaker, nedtelling og snarveier. Lyst grått dashboard med sidemeny, nøkkeltall, søylediagram og halvsirkelmåler. I nettleseren vises eksempeldata; installert som app leses og lagres alt lokalt.">
<meta name="viewport" content="width=device-width,initial-scale=1">
<script type="application/json" id="claude-artifacts-manifest">{"permissions":["full-access","notifications","menu-bar"]}</script>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&display=swap">
<style>
'''+r('base.css')+r('extra.css')+'</style></head><body>\n'+r('body.html')+'<script type="module">\n'+js+'</script></body></html>\n')
