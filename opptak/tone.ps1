# Spiller en tone, så prøven på GitHub har noe å høre.
$n=48000*3;$m=New-Object IO.MemoryStream;$w=New-Object IO.BinaryWriter $m
$w.Write([Text.Encoding]::ASCII.GetBytes('RIFF'));$w.Write(36+$n*2);$w.Write([Text.Encoding]::ASCII.GetBytes('WAVEfmt '));$w.Write(16);$w.Write([int16]1);$w.Write([int16]1);$w.Write(48000);$w.Write(96000);$w.Write([int16]2);$w.Write([int16]16);$w.Write([Text.Encoding]::ASCII.GetBytes('data'));$w.Write($n*2)
for($i=0;$i -lt $n;$i++){$w.Write([int16](9000*[math]::Sin($i*2*[math]::PI*440/48000)))}
$m.Position=0;(New-Object Media.SoundPlayer $m).PlayLooping();Start-Sleep 400
