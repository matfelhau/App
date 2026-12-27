// Tar opp lyden fra ett program (Windows sin process loopback) eller fra mikrofonen, til en WAV-fil. Windows får bare nummeret på programmet, og ingenting åpnes eller endres i det.
using System;using System.IO;using System.Runtime.InteropServices;using System.Threading;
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

 public string Fil,Feil="";public long Start;public long Bilder;public int Topp; // Start: klokka (mikrosekunder siden 1970) da første lyd kom
 readonly int pid;readonly Thread t;volatile bool stopp;const int HZ=48000;
 public Lyd(int pid,string fil){this.pid=pid;Fil=fil;t=new Thread(Kjor);t.SetApartmentState(ApartmentState.MTA);t.IsBackground=true;t.Start();} // pid 0 er mikrofonen
 public void Slutt(){stopp=true;t.Join(5000);}
 static void Sjekk(int hr,string hva){if(hr<0)throw new Exception(hva+" 0x"+hr.ToString("X8"));}
 static long Na(){return (DateTime.UtcNow.Ticks-621355968000000000L)/10;}
 IKlient Program(){
  IntPtr a=Marshal.AllocHGlobal(12),v=Marshal.AllocHGlobal(24);for(int i=0;i<24;i++)Marshal.WriteByte(v,i,0);
  Marshal.WriteInt32(a,0,1);Marshal.WriteInt32(a,4,pid);Marshal.WriteInt32(a,8,0); // ta med programmet og alt det har startet
  Marshal.WriteInt16(v,0,65);Marshal.WriteInt32(v,8,12);Marshal.WriteIntPtr(v,16,a);
  Guid iid=typeof(IKlient).GUID;Ferdig f=new Ferdig();ISvar s;Sjekk(ActivateAudioInterfaceAsync("VAD\\Process_Loopback",ref iid,v,f,out s),"start");
  if(!f.E.WaitOne(8000))throw new Exception("Windows svarte ikke");int hr;object o;Sjekk(s.GetActivateResult(out hr,out o),"svar");Sjekk(hr,"tilgang");return (IKlient)o;}
 IKlient Mikrofon(){IEnhet e;Sjekk(((IListe)new Liste()).GetDefaultAudioEndpoint(1,0,out e),"mikrofon");Guid iid=typeof(IKlient).GUID;object o;Sjekk(e.Activate(ref iid,23,IntPtr.Zero,out o),"mikrofon");return (IKlient)o;}
 void Kjor(){
  try{
   IKlient k=pid==0?Mikrofon():Program();IntPtr f=Marshal.AllocHGlobal(18);
   Marshal.WriteInt16(f,0,1);Marshal.WriteInt16(f,2,2);Marshal.WriteInt32(f,4,HZ);Marshal.WriteInt32(f,8,HZ*4);Marshal.WriteInt16(f,12,4);Marshal.WriteInt16(f,14,16);Marshal.WriteInt16(f,16,0);
   uint fl=0x80000000|0x08000000;AutoResetEvent ev=new AutoResetEvent(false);if(pid!=0)fl|=0x00020000|0x00040000;
   Sjekk(k.Initialize(0,fl,pid==0?10000000:200000,0,f,IntPtr.Zero),"format");if(pid!=0)Sjekk(k.SetEventHandle(ev.SafeWaitHandle.DangerousGetHandle()),"hendelse");
   Guid g=typeof(IFanger).GUID;object o;Sjekk(k.GetService(ref g,out o),"fanger");IFanger c=(IFanger)o;Sjekk(k.Start(),"opptak");
   using(FileStream w=File.Create(Fil)){w.Write(new byte[44],0,44);long t0=Na();Start=t0;byte[] b=new byte[0];
    while(!stopp){
     ev.WaitOne(10);uint n;
     while(c.GetNextPacketSize(out n)>=0&&n>0){IntPtr d;uint m,x;ulong p,q;if(c.GetBuffer(out d,out m,out x,out p,out q)<0)break;int l=(int)m*4;if(b.Length<l)b=new byte[l];
      if((x&2)!=0)Array.Clear(b,0,l);else Marshal.Copy(d,b,0,l);c.ReleaseBuffer(m);w.Write(b,0,l);Bilder+=m;for(int i=0;i<l;i+=2){int s=Math.Abs((int)(short)(b[i]|b[i+1]<<8));if(s>Topp)Topp=s;}}
     // Når programmet er stille, kan Windows la være å sende noe. Da fylles det med stillhet, så lyden ikke forskyves.
     long mangler=(Na()-t0)*HZ/1000000-Bilder;if(mangler>HZ/5){byte[] z=new byte[mangler*4];w.Write(z,0,z.Length);Bilder+=mangler;}}
    k.Stop();w.Position=0;BinaryWriter h=new BinaryWriter(w);int by=(int)(Bilder*4);
    h.Write(0x46464952);h.Write(36+by);h.Write(0x45564157);h.Write(0x20746d66);h.Write(16);h.Write((short)1);h.Write((short)2);h.Write(HZ);h.Write(HZ*4);h.Write((short)4);h.Write((short)16);h.Write(0x61746164);h.Write(by);h.Flush();}
  }catch(Exception e){Feil=e.Message;}}
}
