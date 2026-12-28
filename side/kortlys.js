/* Lyset på samlekortene, regnet ut av skjermkortet. Én tegning (K) for hver ramme. Laget til MAYA av Team Idé. Settes inn foran korteffekt.js av build.py. */
// m er lyset (-1 til 1), h er hvor sterkt musa virker, t er tiden, LI er antall linjer i graveringen, A er høyden delt på bredden.
const KXFS=`precision highp float;uniform sampler2D I;uniform vec2 m;uniform float h,t,LI;in vec2 u;out vec4 o;
#define S smoothstep
float R(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
vec2 R2(vec2 p){float n=R(p);return vec2(n,R(p+n+7.1));}
float N(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(R(i),R(i+vec2(1,0)),f.x),mix(R(i+vec2(0,1)),R(i+vec2(1,1)),f.x),f.y);}
float F(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*N(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return s;}
float L(vec3 c){return dot(c,vec3(.3,.59,.11));}
vec3 hsv(float x){return .5+.5*cos(6.2832*(x+vec3(0.,.33,.67)));}
float O(){return log2(float(textureSize(I,0).x)/720.);} // trinnene under er valgt for et bilde på 720 punkter
vec3 T(vec2 p){return texture(I,clamp(p,.002,.998)).rgb;}
float D(vec2 p,float l){return L(textureLod(I,clamp(p,.002,.998),l+O()).rgb);}
float E(){vec2 p=vec2(u.x,u.y*A);vec2 d=min(p,vec2(1.,A)-p);return min(d.x,d.y);}
void main(){vec2 a=vec2(1.,A),p=u*a,M=(m*.5+.5)*a;float e=E(),g=exp(-dot(p-M,p-M)*3.5)*h;vec2 z=.5+(u-.5)*(K==0?1.09:K==1?.985:1.055);vec3 c;
float skygge=S(.42,.92,u.y);
#if K==0 // piksler med få farger, skarpere rundt musa
{ float d=length(p-M),q0=60.;if(h>.4){if(d<.40)q0=120.;if(d<.29)q0=240.;if(d<.18)q0=720.;}
 vec2 q=vec2(q0,q0*A),i=floor(u*q);vec2 v=(i+.5)/q;c=textureLod(I,.5+(v-.5)*1.09,(q0<70.?2.9:q0<130.?2.2:q0<300.?1.2:0.)+O()).rgb;
 if(q0<700.){c=mix(vec3(L(c)),c,1.35);c=(c-.5)*1.18+.53;float b=(mod(i.x+2.*mod(i.y,2.),4.)/4.-.375)*.11;float r=q0<70.?5.:q0<130.?7.:12.;c=floor(clamp(c+b,0.,1.)*r+.5)/r;vec2 f=fract(u*q);float kant=min(min(f.x,f.y),min(1.-f.x,1.-f.y));if(q0<70.)c*=1.-.12*S(.09,.0,kant);if(q0<70.&&f.y<.12)c+=.05;
  float s=R(i+floor(t*1.3));if(q0<70.&&s>.985)c+=.22*h;}
 c*=1.-.76*skygge*skygge;vec2 r=floor(p*36.);vec2 mx=vec2(35.,floor(36.*A)-1.);float kx=min(min(r.x,mx.x-r.x),min(r.y,mx.y-r.y));if(kx<2.){vec3 br=kx<1.?vec3(.45,.24,.12):vec3(.80,.49,.28);if(r.x+r.y<14.||(r.x<1.&&kx<1.))br*=1.25;br+=.35*step(.93,fract((r.x-r.y)/46.+m.x*.35+t*.05))*h;c=br;}}
#endif
#if K==1 // fullt bilde i dybde
{ vec2 v=z;for(int i=0;i<5;i++){float d=D(v,5.);v=z+m*vec2(.030,.022)*(d-.35)*h;}c=T(v);c=(c-.5)*1.06+.5;
 float s=p.x*.8+p.y*.45-.6-m.x*.75;c+=h*(.20*S(.13,.0,abs(s))+.10*S(.03,.0,abs(s-.22)))*vec3(1.,.98,.95);c+=g*.16;c*=1.-.82*skygge*skygge;
 float w=S(.013,.010,e);vec3 sv=mix(vec3(.55,.60,.67),vec3(1.),pow(.5+.5*sin((p.x+p.y)*4.+m.x*3.+m.y*2.),2.));c=mix(c,sv,w);}
#endif
#if K==2 // gravering: linjene blir tykkere der bildet er lyst
{ vec2 v=z;float l=D(v,1.2),b=D(v,4.5);l=clamp((l-.5)*1.55+.52+(l-b)*1.1,0.,1.);vec2 px=vec2(.003,.0022);vec2 nn=vec2(D(v+vec2(px.x,0.),1.5)-D(v-vec2(px.x,0.),1.5),D(v+vec2(0.,px.y),1.5)-D(v-vec2(0.,px.y),1.5));
 float y=p.y+.035*b+.012*sin(p.x*9.);float f=abs(fract(y*LI)-.5)*2.,aa=fwidth(y*LI)*2.;float ln=S(1.-l-aa*.5,1.-l+aa*.5+.02,1.-f);
 ln=max(ln*S(.05,.2,l),0.);ln=max(ln,S(.62,1.,l));
 vec3 n=normalize(vec3(-nn*9.,1.));float r=dot(n,normalize(vec3(m.x*.9,m.y*.9,1.)))+.14*N(p*vec2(3.,60.));float sw=pow(.5+.5*sin((p.x*.9+p.y*.6)*5.-m.x*3.4-m.y*2.4+n.x*7.+n.y*5.),2.2);
 vec3 gu=mix(vec3(.43,.23,.05),vec3(.93,.66,.22),S(.05,.65,sw*.8+r*.22));gu=mix(gu,vec3(1.,.95,.74),S(.62,1.12,sw*.75+g*.75));gu+=pow(max(sw,0.),14.)*.35;
 vec3 bak=mix(vec3(.055,.035,.03),vec3(.16,.085,.03),l*.6)+g*.07*vec3(1.,.7,.3);c=mix(bak,gu,ln);c*=1.-.72*S(.5,.86,u.y);
 float w=S(.036,.034,e),w2=S(.004,.002,abs(e-.052));float pf=.5+.5*sin((p.x*.9+p.y*.6)*7.-m.x*4.-m.y*2.);vec3 ra=mix(vec3(.55,.32,.07),vec3(1.,.90,.58),pf);ra*=.86+.14*S(.0,.3,abs(fract((p.x+p.y)*52.)-.5));c=mix(c,ra,max(w,w2));}
#endif
#if K==3 // regnbuefolie
{ vec2 v=z+m*.012*h*(D(z,5.)-.4);c=T(v);float l=L(c);c=mix(vec3(l),c,1.12);
 float a1=p.x*1.25+p.y*.75+m.x*.8+m.y*.6;vec3 rb=hsv(a1*1.05+.16*F(p*3.)+D(v,3.)*.35);float str=.5+.5*sin((p.x*.94-p.y*.34)*150.+m.x*8.);float baa=.5+.5*sin(a1*6.);
 float mk=S(.08,.55,l)*(1.-.55*S(.75,1.,l));float st=(.20+.40*baa)*(.62+.38*str)*(.55+.6*h);c=c/(1.-rb*mk*st*.82);c=mix(c,c*c*(3.-2.*c),.25);
 vec2 q=p*15.;vec2 i=floor(q);vec2 r=R2(i);vec2 f=fract(q)-.2-.6*r;float sz=.10+.17*R(i+3.);float tw=pow(.5+.5*sin(r.x*40.+m.x*7.+m.y*6.+t*.7),7.);float sj=(S(sz,.0,abs(f.x)+abs(f.y)*7.)+S(sz,.0,abs(f.y)+abs(f.x)*7.))*step(.60,r.y)*tw;c+=sj*(.55+.45*rb)*(.4+.6*h);
 c+=g*.16*rb;c*=1.-.80*skygge*skygge;float w=S(.036,.034,e);vec3 ra=mix(vec3(1.),hsv((p.x-p.y)*.75+m.x*.9+m.y*.4),.42);ra*=.90+.16*sin((p.x+p.y)*9.-m.x*5.);c=mix(c,ra,w);c=mix(c,vec3(0.),.35*S(.004,.0,abs(e-.037)));}
#endif
#if K==4 // slipte flater
{ vec2 q=p*FL;vec2 b=floor(q),f=fract(q),id=b;float d1=9.,d2=9.;vec2 rr=vec2(0.);for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 j=vec2(x,y),r=j+R2(b+j)-f;float d=abs(r.x*.8+r.y*.6)*.55+abs(r.x*-.35+r.y*.94)*.6+abs(r.x*.95-r.y*.3)*.5;if(d<d1){d2=d1;d1=d;id=b+j;rr=r;}else if(d<d2)d2=d;}
 vec2 n=R2(id+11.)*2.-1.;float kt=S(.05,.0,d2-d1);vec2 of=(n*.022+rr*.010*n.x)*BR;float ds=.004+.007*h;c=vec3(T(z+of+n*ds).r,T(z+of).g,T(z+of-n*ds).b);
 float li=dot(n,normalize(vec2(m.x,m.y)+.0001))*length(m);float bl=pow(clamp(1.-length(n*.8-m*.9),0.,1.),2.2);float gl2=pow(.5+.5*sin(n.x*9.+m.x*5.+n.y*7.+m.y*4.),5.);
 c*=.78+.44*R(id+2.)+.25*li;vec3 ru=mix(ST1,ST2,R(id+5.));c=mix(c,c*ru*1.45+ru*.05,.42);c+=(1.-.6*L(clamp(c,0.,1.)))*(bl*.95*h+gl2*.20)*mix(vec3(1.),ru,.45)*(.55+.45*S(.0,.5,d2-d1));c+=kt*(.18+.65*bl*h+.22*gl2)*mix(ST2,vec3(1.),.4);
 c*=1.-.82*skygge*skygge;float w=S(.036,.034,e);float fa=floor((p.x+p.y)*9.)+floor((p.x-p.y)*9.)*3.;float bf=.5+.5*sin(fa*2.4+m.x*5.+m.y*4.);vec3 ra=mix(RA1,RA2,bf*bf);c=mix(c,ra,w);c+=S(.004,.0,abs(e-.036))*.35;}
#endif
#if K==5 // røyk, varme og glør
{ vec2 w1=vec2(F(p*3.+vec2(0.,t*.16)),F(p*3.+vec2(5.2,t*.19)))-.47;float mo=1.-S(.18,.5,D(z,3.));vec2 v=z+w1*(.003+.026*mo)+m*.016*h*(D(z,5.)-.3);v=.5+(v-.5)*(1.-.018*sin(t*.35));c=T(v);c=(c-.5)*1.10+.5;
 float ry=F(p*vec2(2.4,1.9)+vec2(t*.05,t*.13)+w1*1.6);vec3 il=mix(vec3(.95,.24,.05),vec3(1.,.70,.28),ry);float ned=S(.25,1.05,u.y);c+=il*pow(ry,3.)*1.5*ned;c+=vec3(.10,.28,.55)*pow(ry,2.4)*(1.-ned)*.75;
 c+=g*.30*vec3(1.,.62,.36);float li=pow(max(0.,sin(t*.47)*sin(t*1.31+1.)),18.);c+=li*.35*vec3(.45,.65,1.)*(1.-u.y);
 for(int s=0;s<3;s++){float f=float(s),sk=7.+f*5.;vec2 q=p*sk+vec2(sin(t*.6+p.y*4.+f)*.45-m.x*h*.8,t*(.75+f*.42));vec2 i=floor(q);vec2 r=R2(i+f*17.);vec2 d=fract(q)-.15-.7*r;float on=step(.70,R(i+f*3.+2.));float q1=.5+.5*sin(t*(2.+r.x*3.)+r.y*30.);c+=on*(S(.10,.0,length(d))*1.3+S(.42,.0,length(d))*.22)*q1*mix(vec3(1.,.45,.12),vec3(1.,.85,.5),r.x)*(1.-f*.2);}
 c*=1.-.76*skygge*skygge;float gl3=F(p*7.+vec2(0.,t*.5));float w=S(.040,.037,e);float sp=S(.10,.0,abs(gl3-.47));vec3 ra=vec3(.055,.05,.065)+.16*pow(.5+.5*sin((p.x+p.y)*6.-m.x*4.),6.);ra+=sp*vec3(1.,.42,.10)*(.65+.35*sin(t*1.4+p.y*5.));c=mix(c,ra,w);c+=S(.12,.035,e)*(1.-w)*gl3*vec3(1.,.36,.08)*.55;}
#endif
o=vec4(clamp(c,0.,1.),1.);}`;
