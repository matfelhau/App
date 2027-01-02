// Hjelperen til opptaket: finner vinduet til spillet, tar opp lyd fra ett program om gangen, og sier fra når spillet er lukket.
// Alt går gjennom Windows. Spillet åpnes, leses og endres aldri. Startes av opptak.js, og avslutter når MAYA slutter å svare.
using System;using System.Collections.Generic;using System.Diagnostics;using System.IO;using System.Runtime.InteropServices;using System.Text;using System.Threading;
public class Lyd{
 [ComImport,Guid("1CB9AD4C-DBFA-4c32-B178-C2F568A703B2"),InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
 interface IKlient{
  [PreserveSig]int Initialize(int modus,uint flagg,long varighet,long periode,IntPtr format,IntPtr okt);[PreserveSig]int GetBufferSize(out uint n);[PreserveSig]int GetStreamLatency(out long l);[PreserveSig]int GetCurrentPadding(out uint n);
  [PreserveSig]int IsFormatSupported(int m,IntPtr f,out IntPtr naer);[PreserveSig]int GetMixFormat(out IntPtr f);[PreserveSig]int GetDevicePeriod(out long a,out long b);[PreserveSig]int Start();[PreserveSig]int Stop();[PreserveSig]int Reset();[PreserveSig]int SetEventHandle(IntPtr h);
  [PreserveSig]int GetService(ref Guid iid,[MarshalAs(UnmanagedType.IUnknown)]out object o);}
 [ComImport,Guid("C8ADBD64-E71E-48a0-A4DE-185C395CD317"),InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
 interface IFanger{[PreserveSig]int GetBuffer(out IntPtr data,out uint n,out uint flagg,out ulong pos,out ulong qpc);[PreserveSig]int ReleaseBuffer(uint n);[PreserveSig]int GetNextPacketSize(out uint n);}
 [ComImport,Guid("72A22D78-CDE4-431D-B8CC-843A71199B6D"),InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
 public interface ISvar{[PreserveSig]int GetActivateResult(out int hr,[MarshalAs(UnmanagedType.IUnknown)]out object o);}
 [ComImport,Guid("41D949AB-9862-444A-80F6-C261334DA5EB"),InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
 public interface IFerdig{[PreserveSig]int ActivateCompleted(ISvar s);}
 [ComImport,Guid("94ea2b94-e9cc-49e0-c0ff-ee64ca8f5b90"),InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]public interface IAgile{}
 class Ferdig:IFerdig,IAgile{public ManualResetEvent E=new ManualResetEvent(false);public int ActivateCompleted(ISvar s){E.Set();return 0;}}
 [DllImport("Mmdevapi.dll",ExactSpelling=true)]static extern int ActivateAudioInterfaceAsync([MarshalAs(UnmanagedType.LPWStr)]string vei,ref Guid iid,IntPtr p,IFerdig f,out ISvar s);
 [ComImport,Guid("BCDE0395-E52F-467C-8E3D-C4579291692E")]class Liste{}
 [ComImport,Guid("A95664D2-9614-4F35-A746-DE8DB63617E6"),InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]interface IListe{[PreserveSig]int EnumAudioEndpoints(int a,int b,out IntPtr c);[PreserveSig]int GetDefaultAudioEndpoint(int retning,int rolle,out IEnhet e);}
 [ComImport,Guid("D666063F-1587-4E43-81F1-B948E807363F"),InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]interface IEnhet{[PreserveSig]int Activate(ref Guid iid,int ctx,IntPtr p,[MarshalAs(UnmanagedType.IUnknown)]out object o);}

 public string Navn,Mappe;public int Topp;long bilder;FileStream w;int nr=-1,plass;
 const int BIT=HZ*5; // fem sekunder i hver fil
 readonly int pid;readonly Thread t;volatile bool stopp;const int HZ=48000;
 public Lyd(string navn,int pid,string mappe){Navn=navn;this.pid=pid;Mappe=mappe;t=new Thread(Kjor);t.SetApartmentState(ApartmentState.MTA);t.IsBackground=true;t.Start();} // pid 0 er mikrofonen
 public void Slutt(){stopp=true;t.Join(4000);}
 static void Sjekk(int hr,string hva){if(hr<0)throw new Exception(hva+" 0x"+hr.ToString("X8"));}
 // Klokka leses én gang. Deretter telles tiden jevnt, så lyden ikke forskyves om Windows stiller klokka.
 static readonly long null0=(DateTime.UtcNow.Ticks-621355968000000000L)/10;static readonly Stopwatch ur=Stopwatch.StartNew();
 public static long Na(){return null0+ur.ElapsedTicks/(Stopwatch.Frequency/1000)*1000;}
 IKlient Program(){
  IntPtr a=Marshal.AllocHGlobal(12),v=Marshal.AllocHGlobal(24);for(int i=0;i<24;i++)Marshal.WriteByte(v,i,0);
  Marshal.WriteInt32(a,0,1);Marshal.WriteInt32(a,4,pid);Marshal.WriteInt32(a,8,0); // ta med programmet og alt det har startet
  Marshal.WriteInt16(v,0,65);Marshal.WriteInt32(v,8,12);Marshal.WriteIntPtr(v,16,a);
  Guid iid=typeof(IKlient).GUID;Ferdig f=new Ferdig();ISvar s;Sjekk(ActivateAudioInterfaceAsync("VAD\\Process_Loopback",ref iid,v,f,out s),"start");
  if(!f.E.WaitOne(8000))throw new Exception("Windows svarte ikke");int hr;object o;Sjekk(s.GetActivateResult(out hr,out o),"svar");Sjekk(hr,"tilgang");return (IKlient)o;}
 IKlient Mikrofon(){IEnhet e;Sjekk(((IListe)new Liste()).GetDefaultAudioEndpoint(1,0,out e),"mikrofon");Guid iid=typeof(IKlient).GUID;object o;Sjekk(e.Activate(ref iid,23,IntPtr.Zero,out o),"mikrofon");return (IKlient)o;}
 static void Hode(FileStream f,int byer){BinaryWriter h=new BinaryWriter(f);f.Position=0;h.Write(0x46464952);h.Write(36+byer);h.Write(0x45564157);h.Write(0x20746d66);h.Write(16);h.Write((short)1);h.Write((short)2);h.Write(HZ);h.Write(HZ*4);h.Write((short)4);h.Write((short)16);h.Write(0x61746164);h.Write(byer);h.Flush();}
 // Filene er like lange, så tiden finnes av nummeret alene, også hvis noe krasjer.
 void Ny(){Lukk();nr++;plass=0;w=File.Create(Path.Combine(Mappe,"lyd-"+Navn+"-"+nr.ToString("D5")+".wav"));Hode(w,BIT*4);}
 void Lukk(){if(w==null)return;if(plass<BIT)Hode(w,plass*4);w.Dispose();w=null;}
 void Inn(byte[] b,int n){int fra=0;while(n>0){if(w==null||plass==BIT)Ny();int m=Math.Min(n,BIT-plass);w.Write(b,fra*4,m*4);plass+=m;bilder+=m;fra+=m;n-=m;}}
 long t0=0;readonly byte[] stille=new byte[HZ*4];
 // Når programmet er stille, kan Windows la være å sende noe. Da fylles det med stillhet. Et hull på over ti minutter betyr at PC-en har sovet, og da er opptaket over.
 void Fyll(){long mangler=(Na()-t0)*HZ/1000000-bilder;if(mangler>HZ*600L){stopp=true;throw new Exception("hull i tiden");}if(mangler>HZ/5)while(mangler>0){int m=(int)Math.Min(mangler,HZ);Inn(stille,m);mangler-=m;}}
 void Kjor(){
  // En mikrofon som kobles til midt i økten, kommer med fra da av.
  // Blir lyden borte, som når mikrofonen kobles fra, prøves det igjen til den er tilbake. Hullet fylles, så resten av lyden står riktig.
  string sagt="";for(int nr=0;!stopp&&(t0!=0||pid==0||nr<5);nr++){
   try{Fang();}catch(Exception e){string t=e.Message.Replace('\t',' ').Replace('\n',' ').Replace('\r',' ');if(t!=sagt)Hjelper.Si("lydfeil\t"+Navn+"\t"+t);sagt=t;}
   for(int i=0;i<(nr<30?20:100)&&!stopp;i++){Thread.Sleep(100);if(t0!=0)try{Fyll();}catch{}}}
  try{Lukk();}catch{}Hjelper.Si("lydslutt\t"+Navn+"\t"+Topp);}
 void Fang(){
  IKlient k=null;object o=null;try{
   k=pid==0?Mikrofon():Program();IntPtr f=Marshal.AllocHGlobal(18);
   Marshal.WriteInt16(f,0,1);Marshal.WriteInt16(f,2,2);Marshal.WriteInt32(f,4,HZ);Marshal.WriteInt32(f,8,HZ*4);Marshal.WriteInt16(f,12,4);Marshal.WriteInt16(f,14,16);Marshal.WriteInt16(f,16,0);
   uint fl=0x80000000|0x08000000;AutoResetEvent ev=new AutoResetEvent(false);if(pid!=0)fl|=0x00020000|0x00040000;
   Sjekk(k.Initialize(0,fl,pid==0?10000000:200000,0,f,IntPtr.Zero),"format");if(pid!=0)Sjekk(k.SetEventHandle(ev.SafeWaitHandle.DangerousGetHandle()),"hendelse");
   Guid g=typeof(IFanger).GUID;Sjekk(k.GetService(ref g,out o),"fanger");IFanger c=(IFanger)o;Sjekk(k.Start(),"opptak");
   if(t0==0){t0=Na();Hjelper.Si("lyd\t"+Navn+"\t"+t0);}byte[] b=new byte[0];
   while(!stopp){
    ev.WaitOne(10);uint n;int hr;
    while((hr=c.GetNextPacketSize(out n))>=0&&n>0){IntPtr d;uint m,x;ulong p,q;hr=c.GetBuffer(out d,out m,out x,out p,out q);if(hr<0)break;int l=(int)m*4;if(b.Length<l)b=new byte[l];
     if((x&2)!=0)Array.Clear(b,0,l);else Marshal.Copy(d,b,0,l);c.ReleaseBuffer(m);if(bilder-(Na()-t0)*HZ/1000000>HZ*3/10)continue; // foran klokka: hopp over, så lyden ikke forskyves
     Inn(b,(int)m);for(int i=0;i<l;i+=2){int s=Math.Abs((int)(short)(b[i]|b[i+1]<<8));if(s>Topp)Topp=s;}}
    if(hr<0)throw new Exception("lyden ble borte 0x"+hr.ToString("X8"));
    Fyll();}
   k.Stop();
  }finally{if(o!=null)Marshal.ReleaseComObject(o);if(k!=null)Marshal.ReleaseComObject(k);}}
}
public class Hjelper{
 [DllImport("user32.dll")]static extern IntPtr GetForegroundWindow();[DllImport("user32.dll")]static extern uint GetWindowThreadProcessId(IntPtr h,out uint p);[DllImport("user32.dll")]static extern bool GetClientRect(IntPtr h,out RC r);[DllImport("user32.dll")]static extern bool IsIconic(IntPtr h);
 [StructLayout(LayoutKind.Sequential)]struct RC{public int l,t,r,b;}
 [DllImport("kernel32.dll")]static extern IntPtr CreateToolhelp32Snapshot(uint f,uint p);[DllImport("kernel32.dll")]static extern bool CloseHandle(IntPtr h);
 [StructLayout(LayoutKind.Sequential,CharSet=CharSet.Unicode)]struct PE{public uint cb,bruk,pid;public IntPtr heap;public uint modul,traader,forelder;public int pri;public uint flagg;[MarshalAs(UnmanagedType.ByValTStr,SizeConst=260)]public string fil;}
 [DllImport("kernel32.dll",CharSet=CharSet.Unicode,EntryPoint="Process32FirstW")]static extern bool Process32First(IntPtr s,ref PE p);[DllImport("kernel32.dll",CharSet=CharSet.Unicode,EntryPoint="Process32NextW")]static extern bool Process32Next(IntPtr s,ref PE p);
 static readonly object laas=new object();static volatile string exe="";static volatile int spill=0;static volatile string discord="";static bool discordAv=false;static readonly List<Lyd> L=new List<Lyd>();static readonly List<int> vakt=new List<int>();static StreamWriter ut;
 public static void Si(string s){lock(laas){try{ut.WriteLine(s);ut.Flush();}catch{}}}
 static string Navn(int pid){try{using(Process p=Process.GetProcessById(pid))return p.ProcessName;}catch{return "";}}
 // Det øverste Discord-programmet eier alle de andre, og lyden kommer fra ett av dem.
 static int Discord(){Dictionary<uint,uint> D=new Dictionary<uint,uint>();IntPtr s=CreateToolhelp32Snapshot(2,0);PE p=new PE();p.cb=(uint)Marshal.SizeOf(typeof(PE));
  if(Process32First(s,ref p))do{if(p.fil.StartsWith("Discord",StringComparison.OrdinalIgnoreCase))D[p.pid]=p.forelder;}while(Process32Next(s,ref p));CloseHandle(s);foreach(KeyValuePair<uint,uint> x in D)if(!D.ContainsKey(x.Value))return (int)x.Key;return 0;}
 static IntPtr vindu=IntPtr.Zero;static int vb=0,vh=0;
 // Når tastaturet, musa og kontrolleren sist ble rørt, mens et spill tas opp. Windows sier bare når, aldri hva, og ingenting legges inn i spillet. Etter tre minutter uten noe sies det fra, og igjen når du er tilbake.
 [StructLayout(LayoutKind.Sequential)]struct LI{public uint cb,t;}[DllImport("user32.dll")]static extern bool GetLastInputInfo(ref LI l);[DllImport("xinput1_4.dll")]static extern uint XInputGetState(uint n,[Out]byte[] b);
 static long rort=0;static uint sistInn=0;static bool stille=false,harXi=true;static readonly bool[] kobl=new bool[4];
 static void Rort(int i){bool r=false;LI l=new LI();l.cb=8;if(GetLastInputInfo(ref l)&&l.t!=sistInn){sistInn=l.t;r=true;}
  // En kontroller som ikke er koblet til, er treg å spørre etter, så det gjøres hvert tiende sekund. En stikke som så vidt driver, teller ikke.
  if(harXi)try{byte[] b=new byte[16];for(uint n=0;n<4;n++)if(kobl[n]||i%20==(int)n*5){kobl[n]=XInputGetState(n,b)==0;if(!kobl[n])continue;if(BitConverter.ToUInt16(b,4)!=0||b[6]>30||b[7]>30)r=true;for(int k=8;k<16;k+=2)if(Math.Abs((int)BitConverter.ToInt16(b,k))>8000)r=true;}}catch{harXi=false;}
  long na=Lyd.Na();if(r||rort==0){if(stille){stille=false;Si("tilbake\t"+rort+"\t"+na);}rort=na;}else if(!stille&&na-rort>180000000L){stille=true;Si("borte\t"+rort);}}
 static void Se(){int i=0;while(true){try{
   string e=exe;if(e!=""){IntPtr h=GetForegroundWindow();uint p;GetWindowThreadProcessId(h,out p);RC r;
    // Bare et vindu som hører til akkurat dette programmet, og som står foran, blir noen gang tatt opp.
    if(p!=0&&!IsIconic(h)&&GetClientRect(h,out r)&&r.r>=320&&r.b>=200&&Navn((int)p).Equals(e,StringComparison.OrdinalIgnoreCase)){exe="";spill=(int)p;vindu=h;vb=r.r;vh=r.b;Si("vindu\t"+h.ToInt64()+"\t"+p+"\t"+r.r+"\t"+r.b);}}
   // Endrer vinduet størrelse, noteres det, så steder i bildet kan finnes igjen senere.
   if(vindu!=IntPtr.Zero&&!IsIconic(vindu)){RC q;if(GetClientRect(vindu,out q)&&q.r>0&&q.b>0&&(q.r!=vb||q.b!=vh)){vb=q.r;vh=q.b;Si("storrelse\t"+vb+"\t"+vh);}}
   if(spill!=0)Rort(i);
   if(spill!=0&&Navn(spill)==""){int q=spill;spill=0;Si("ute\t"+q);}
   if(discord!=""&&i%10==0){int d=Discord();if(d!=0){string m=discord;discord="";lock(L)if(!discordAv)L.Add(new Lyd("discord",d,m));}}
   if(i%20==19)lock(L)foreach(Lyd l in L)Si("topp\t"+l.Navn+"\t"+l.Topp);
  }catch(Exception e){Si("feil\t"+e.Message.Replace('\t',' ').Replace('\n',' ').Replace('\r',' '));}i++;Thread.Sleep(500);}}
 // Slått av i Settings mens noe tas opp. Bare den ene lyden stopper, og det som alt er tatt opp, blir stående.
 static void Av(string navn){List<Lyd> A=new List<Lyd>();lock(L){if(navn=="discord"){discordAv=true;discord="";}for(int i=L.Count-1;i>=0;i--)if(L[i].Navn==navn){A.Add(L[i]);L.RemoveAt(i);}}foreach(Lyd l in A)l.Slutt();}
 static void Stopp(){discord="";Lyd[] A;lock(L){A=L.ToArray();L.Clear();}foreach(Lyd l in A)l.Slutt();}
 public static void Kjor(StreamReader inn){
  ut=new StreamWriter(Console.OpenStandardOutput(),new UTF8Encoding(false));Thread t=new Thread(Se);t.IsBackground=true;t.Start();Si("klar");string s;
  while((s=inn.ReadLine())!=null){string[] a=s.Split('\t');try{
    if(a[0]=="vindu")exe=a[1];else if(a[0]=="lyd"){Lyd l=new Lyd(a[1],int.Parse(a[2]),a[3]);lock(L)L.Add(l);}else if(a[0]=="discord")discord=a[1];else if(a[0]=="lydav")Av(a[1]);else if(a[0]=="lydstopp"){Stopp();Si("stoppet");}else if(a[0]=="vakt")vakt.Add(int.Parse(a[1]));else if(a[0]=="ferdig"){Stopp();return;}
   }catch(Exception e){Si("feil\t"+e.Message.Replace('\t',' ').Replace('\n',' ').Replace('\r',' '));}}
  // MAYA er borte uten å si fra. Da stoppes opptaket, så ingenting blir stående og ta opp.
  Stopp();foreach(int p in vakt)if(Navn(p)=="ffmpeg")try{using(Process q=Process.GetProcessById(p))q.Kill();}catch{}
 }
}
