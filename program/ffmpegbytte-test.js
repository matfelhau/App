// Bytter for ekte fra den gamle FFmpeg til den nye, med de riktige filene fra GitHub, på Windows. Henter rundt 230 MB. Kjør: node program/ffmpegbytte-test.js
const fs=require('fs'),path=require('path'),os=require('os'),{spawn,spawnSync}=require('child_process');let feil=0;const ok=(n,c,x='')=>{if(!c)feil++;console.log((c?'ok   ':'FEIL ')+n,c?'':JSON.stringify(x))};
if(process.platform!=='win32'){console.log('bare på Windows');process.exit(0)}
(async()=>{const H=fs.mkdtempSync(path.join(os.tmpdir(),'ffbytte-')),exe=path.join(H,'d','opptak','verktoy','ffmpeg.exe'),ver=()=>/version (\d+\.\d+)/.exec(spawnSync(exe,['-version']).stdout?.toString()||'')?.[1],L=()=>fs.readFileSync(path.join(H,'d','opptak','logg.txt'),'utf8');
  const o=require('./src/opptak.js')({fs,path,spawn,crypto:require('crypto'),DIR:path.join(H,'d'),HOME:H,win32:true,fetch:(...a)=>fetch(...a),ledig:async()=>60e9,kode:'',videoer:()=>path.join(H,'Videos'),nedlastinger:()=>H,bilder:()=>path.join(H,'Pictures'),papirkurv(){},vis(){},apne(){},pip(){},si(){},taster(){}});
  await o.SKRIV['opptakvalg:'](JSON.stringify({paa:true,sek:30}));await o.klar();ok('den første er 8.1',ver()==='8.1',ver());
  const j=o.nyttVerktoy.finn()[0];ok('byttet står i køen',j?.for==='9.1',j);if(j)await o.nyttVerktoy.kjor(j,{stopp:new AbortController().signal,pst(){}}).catch(e=>ok('byttet',false,e.message));
  ok('nå er det 9.1',ver()==='9.1',[ver(),L()]);ok('den gamle ligger igjen til den nye er prøvd',fs.existsSync(path.join(path.dirname(exe),'ffmpeg-old.exe'))&&!o.nyttVerktoy.finn().length);
  const f=spawnSync(exe,['-hide_banner','-h','filter=gfxcapture']).stdout.toString();for(const v of['hwnd','window_exe','max_framerate','resize_mode','capture_cursor','width','height'])ok('skjermfangsten har '+v,new RegExp('\\b'+v+'\\b').test(f));
  const k=spawnSync(exe,['-hide_banner','-encoders']).stdout.toString();for(const v of['av1_nvenc','av1_amf','av1_qsv','h264_nvenc','h264_amf','h264_qsv','h264_mf'])ok('koderen '+v+' er med',k.includes(v));
  ok('kameraene kan listes',/dshow/.test(spawnSync(exe,['-hide_banner','-devices']).stdout.toString()));
  console.log(L());console.log(feil+' feil');process.exit(feil?1:0)})().catch(e=>{console.error(e);process.exit(1)});
