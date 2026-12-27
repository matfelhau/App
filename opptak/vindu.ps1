# Et vindu som tegnes på nytt hele tiden med Direct3D, til prøven på GitHub.
Add-Type -AssemblyName PresentationFramework,PresentationCore,WindowsBase
$w=New-Object Windows.Window;$w.Width=1000;$w.Height=600;$w.Title='Opptaksprove';$w.Topmost=$true
$c=New-Object Windows.Controls.Canvas;$c.Background='SteelBlue';$b=New-Object Windows.Shapes.Rectangle;$b.Width=160;$b.Height=160;$b.Fill='Orange';[void]$c.Children.Add($b);$w.Content=$c
$w.Add_Loaded({$a=New-Object Windows.Media.Animation.DoubleAnimation 0,800,([Windows.Duration][TimeSpan]::FromSeconds(2));$a.AutoReverse=$true;$a.RepeatBehavior='Forever';$b.BeginAnimation([Windows.Controls.Canvas]::LeftProperty,$a);[IO.File]::WriteAllText("$PWD\vindu.txt",(New-Object Windows.Interop.WindowInteropHelper $w).Handle.ToInt64())})
[void]$w.ShowDialog()
