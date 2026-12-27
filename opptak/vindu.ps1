# Et vindu som tegnes med Direct3D 11 på prosessoren (WARP), som et enkelt spill. Bare til prøven på GitHub.
Add-Type -ReferencedAssemblies System.Windows.Forms,System.Drawing @'
using System;using System.IO;using System.Runtime.InteropServices;using System.Windows.Forms;using System.Diagnostics;
public static class Spill{
 [StructLayout(LayoutKind.Sequential)]struct SD{public int w,h,num,den,fmt,scan,scal,cnt,q,usage,bufs;public IntPtr wnd;public int windowed,effect,flags;}
 [DllImport("d3d11.dll")]static extern int D3D11CreateDeviceAndSwapChain(IntPtr a,int type,IntPtr sw,uint fl,IntPtr lv,uint n,uint sdk,ref SD d,out IntPtr sc,out IntPtr dev,out IntPtr lvl,out IntPtr ctx);
 [UnmanagedFunctionPointer(CallingConvention.StdCall)]delegate int Pres(IntPtr t,uint s,uint f);
 [UnmanagedFunctionPointer(CallingConvention.StdCall)]delegate int GetB(IntPtr t,uint i,ref Guid g,out IntPtr o);
 [UnmanagedFunctionPointer(CallingConvention.StdCall)]delegate int Rtv(IntPtr t,IntPtr r,IntPtr d,out IntPtr o);
 [UnmanagedFunctionPointer(CallingConvention.StdCall)]delegate void Clr(IntPtr t,IntPtr v,float[] c);
 static T F<T>(IntPtr o,int i){return (T)(object)Marshal.GetDelegateForFunctionPointer(Marshal.ReadIntPtr(Marshal.ReadIntPtr(o),i*IntPtr.Size),typeof(T));}
 public static void Kjor(string fil){
  var f=new Form{Text="Opptaksprove",ClientSize=new System.Drawing.Size(1000,600),TopMost=true};f.Show();
  var d=new SD{w=1000,h=600,fmt=87,cnt=1,usage=32,bufs=2,wnd=f.Handle,windowed=1,effect=0};IntPtr sc,dev,ctx,l,buf,v;
  int r=D3D11CreateDeviceAndSwapChain(IntPtr.Zero,5,IntPtr.Zero,0,IntPtr.Zero,0,7,ref d,out sc,out dev,out l,out ctx);if(r!=0)throw new Exception("D3D11 "+r.ToString("x"));
  var g=new Guid("6f15aaf2-d208-4e89-9ab4-489535d34f9c");F<GetB>(sc,9)(sc,0,ref g,out buf);F<Rtv>(dev,9)(dev,buf,IntPtr.Zero,out v);
  var pr=F<Pres>(sc,8);var c=F<Clr>(ctx,50);File.WriteAllText(fil,f.Handle.ToInt64().ToString());var u=Stopwatch.StartNew();
  while(!f.IsDisposed&&u.Elapsed.TotalMinutes<12){float t=(float)(u.Elapsed.TotalSeconds%2/2);c(ctx,v,new[]{t,.5f,1-t,1f});pr(sc,0,0);Application.DoEvents();System.Threading.Thread.Sleep(8);}
 }}
'@
try{[Spill]::Kjor("$PWD\vindu.txt")}catch{"$_"|Set-Content "$PWD\vindu-feil.txt"}
