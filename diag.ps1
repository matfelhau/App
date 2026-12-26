$T='C:\diag'; New-Item -ItemType Directory -Force $T | Out-Null; icacls $T /grant 'Everyone:(OI)(CI)F' | Out-Null
'using System; public class P { [STAThread] public static void Main(){ System.Threading.Thread.Sleep(200000); } }' | Set-Content g.cs
& "$env:windir\Microsoft.NET\Framework64\v4.0.30319\csc.exe" /nologo /target:winexe "/out:$T\GenshinImpact.exe" g.cs
$g=Start-Process "$T\GenshinImpact.exe" -PassThru; Start-Sleep 2
@'
param($id,$ut)
$def='[DllImport(~kernel32.dll~, CharSet=CharSet.Unicode)] static extern uint QueryDosDevice(string d, StringBuilder t, int n);
[DllImport(~kernel32.dll~, SetLastError=true)] static extern IntPtr OpenProcess(uint a,bool b,int c);
[DllImport(~kernel32.dll~, CharSet=CharSet.Unicode)] static extern bool QueryFullProcessImageName(IntPtr h,int f,StringBuilder s,ref int n);
[StructLayout(LayoutKind.Sequential)] struct PII { public IntPtr id; public ushort len; public ushort max; public IntPtr buf; }
[DllImport(~ntdll.dll~)] static extern int NtQuerySystemInformation(int c, ref PII i, int n, IntPtr r);
public static string Nt(int id,int max){ PII p=new PII(); p.id=(IntPtr)id; p.max=(ushort)max; p.buf=Marshal.AllocHGlobal(max); int st=NtQuerySystemInformation(88, ref p, Marshal.SizeOf(typeof(PII)), IntPtr.Zero); return st.ToString(~x~)+~ ~+(st==0?Marshal.PtrToStringUni(p.buf,p.len/2):~len~+p.len); }
public static string Full(int id){ IntPtr h=OpenProcess(0x1000,false,id); if(h==IntPtr.Zero) return ~nektet ~+Marshal.GetLastWin32Error(); int n=1000; StringBuilder s=new StringBuilder(n); QueryFullProcessImageName(h,0,s,ref n); return s.ToString(); }
public static string Dos(){ string o=~~; foreach(string d in Environment.GetLogicalDrives()){ StringBuilder t=new StringBuilder(512); uint q=QueryDosDevice(d.Substring(0,2),t,512); o+=d+~=~+q+t+~ ~; } return o; }'.Replace('~',[string][char]34)
try{ Add-Type -Namespace A -Name W -UsingNamespace System.Text -MemberDefinition $def -ErrorAction Stop }catch{ $_ | Out-File $ut -Append }
$c=[string](Get-CimInstance Win32_Process -Filter "ProcessId=$id").ExecutablePath
"$(whoami) cim=[$c] gp=[$((Get-Process -Id $id).Path)] nt=[$([A.W]::Nt($id,2080))] nt520=[$([A.W]::Nt($id,520))]" | Out-File $ut -Append
"full=[$([A.W]::Full($id))] dos=[$([A.W]::Dos())]" | Out-File $ut -Append
'@ | Set-Content "$T\d.ps1"
powershell -NoProfile -ExecutionPolicy Bypass -File "$T\d.ps1" $g.Id "$T\a.txt"; Get-Content "$T\a.txt"
runas /trustlevel:0x20000 "powershell.exe -NoProfile -ExecutionPolicy Bypass -File $T\d.ps1 $($g.Id) $T\b.txt"; Start-Sleep 12; '--- trust'; Get-Content "$T\b.txt"
$pw=ConvertTo-SecureString ([guid]::NewGuid().ToString()+'aA!') -AsPlainText -Force; New-LocalUser vanlig -Password $pw | Out-Null; Add-LocalGroupMember Users vanlig
$c=New-Object PSCredential 'vanlig',$pw
Start-Process powershell.exe "-NoProfile -ExecutionPolicy Bypass -File $T\d.ps1 $($g.Id) $T\c.txt" -Credential $c -WorkingDirectory $T; Start-Sleep 20; '--- vanlig bruker'; Get-Content "$T\c.txt"
Stop-Process $g
