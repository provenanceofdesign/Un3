// Architecture Lab renderer (WebGL2, no libraries).
// 1 geometry buffer  2 light buffer (sun + sky, refined over time)  3 one drawing style on top.
// Changing style, light, palette, cut or pull-apart never rebuilds the architecture.
(function(){
const COMMON=`#version 300 es
precision highp float;precision highp int;precision highp sampler2D;precision highp sampler2DShadow;
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float h31(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){return .5*n2(p)+.25*n2(p*2.03+7.1)+.15*n2(p*4.1+3.3)+.1*n2(p*8.3+1.7);}
`;
const NOSLIDE=new Float32Array(80),S0=(a)=>a?Array.from(a):0;
const CUTFN=`
uniform vec4 uCut[8];uniform int uNCut;uniform float uDecay,uDecayH;uniform int uCutG,uMeet;
// several cuts take away everything beyond any of them, or with uMeet only what lies beyond all of them
bool gone(vec3 p){bool any=false,all=uNCut>0;for(int i=0;i<uNCut;i++){bool o=dot(uCut[i].xyz,p)>uCut[i].w;any=any||o;all=all&&o;}return uMeet==1?all:any;}
// the building site: what is standing at uBuilt, from bare ground (0) to finished (1)
uniform float uBuilt,uDug;uniform vec4 uBld,uBbox;uniform vec3 uBmid;
bool unbuilt(vec3 p,int lev,int part,float gz){if(uBuilt>=1.||part==0||part==9||part>=13)return false;float n=h31(floor(vec3(p.xy/.8+.5*mod(floor(p.z/.42),2.),p.z/.42)));
 float x=clamp((floor(p.x/.8)*.8-uBbox.x)/uBbox.z,0.,1.)*.88+n*.1,z=clamp(p.z/uBbox.w,0.,1.);
 if(uBld.x>1.5)return part!=8&&uBuilt*1.02<z*.9+n*.1;
 if(uBld.x>.5){if(part==8)return false;return uBuilt*1.55<.02+min(1.,length(p.xy-uBmid.xy)/uBmid.z)*.75+clamp((p.z-gz)/34.,0.,.6)+n*.06;}
 float l=float(uDug>0.&&lev>33?lev-39:lev),T=uBuilt*(uBld.y+5.+uDug)-uDug,s=0.,d=1.,v=x;if(uBld.z>0.)z=clamp((p.z-uBld.w-(l-1.)*uBld.z)/uBld.z,0.,1.);
 if(part==8){if(lev==0)return false;s=uBld.y+3.5;v=n;}
 else if(lev==0||part==10){}
 else if(part==3)s=l-.7;
 else if(part==1){s=l-.4;v=z;}
 else if(part==5||part==12){s=l+.4;v=z;}
 else if(part==2||part==7){s=l+1.2;d=1.4;v=z*.82+n*.18;}
 else if(part==4){s=l+1.2;d=1.8;}
 else{s=l+2.4;v=part==11?n:z;}
 return (T-s)/d*1.01<v+.005;}
bool worn(vec3 p,int part,float gz){if(uDecay<=0.||part==0||part==8||part==9||part==13)return false;float c=floor(p.z/.42);vec3 q=vec3(floor((p.xy)/.8+.5*mod(c,2.)),c);
 float big=n3(vec3(p.xy*.11,p.z*.05)+3.1)*.62+n3(p*.33)*.26+h31(q)*.12;float t=uDecay*(.18+.95*clamp((p.z-gz)/uDecayH,0.,1.));if(part==4||part==3||part==12||part==11||part==6)t+=uDecay*.28;return big<t;}
`;
const GVS=`#version 300 es
precision highp float;precision highp int;
layout(location=0)in vec3 aP;layout(location=1)in vec4 aN;layout(location=2)in uvec4 aA;layout(location=3)in uint aId;layout(location=4)in uvec2 aPat;layout(location=5)in vec2 aUV;layout(location=6)in uvec2 aPB;layout(location=7)in int aGz;
uniform mat4 uM;uniform float uEx,uShell;uniform int uShow,uSoloA,uSoloB;uniform float uLift[40];uniform vec2 uSlide[40];uniform float uBuilt,uDecay,uDug;uniform vec4 uBld,uBbox;uniform vec2 uCrane;flat out float vGz;
out vec3 vP,vP0,vN;out vec2 vUV;flat out uvec4 vA;flat out uint vId;flat out uvec4 vPat;
void main(){vec3 p=aP;int lev=int(aA.z),part=int(aA.y);float gz=float(aGz)*.01;vGz=gz;vec3 nn=normalize(aN.xyz);bool off=false;
 if(part==13){float k=smoothstep(.04,.85,uDecay);off=k<=0.||uBuilt<1.;p.z=gz+(p.z-gz)*k-(1.-k)*.3;}
 else if(part==14){float T=uBuilt*(uBld.y+5.+uDug)-uDug,l=float(lev);off=uBuilt>=1.||(lev>0?T<l+.5||T>l+4.:uBuilt<.06||uBuilt>.94||gz>uBuilt*1.2*uBbox.w||gz<uBuilt*1.1*uBbox.w-13.);}
 else if(part==15){off=uBuilt>=.97||uBuilt<.01;if(gz>0.){float a=(uBuilt*7.-1.2)*.45,c=cos(a),s=sin(a);mat2 r=mat2(c,s,-s,c);p.xy=uCrane+r*(p.xy-uCrane);nn.xy=r*nn.xy;}}
if(lev<40){p.z+=uLift[lev];p.xy+=uSlide[lev];}
 if(aN.w>-127.5){float a=aN.w/127.*3.14159265;p.xy+=vec2(cos(a),sin(a))*uShell;}
 vP=p;vP0=aP;vN=nn;vUV=aUV;vA=aA;vId=aId;vPat=uvec4(aPat,aPB);
 bool hide=off||(uShow&(1<<int(aA.y)))==0||(lev>0&&lev<40&&(lev<uSoloA||lev>uSoloB));
 gl_Position=hide?vec4(2.,2.,2.,1.):uM*vec4(p,1.);}`;
const GFS=(cut)=>COMMON+(cut?CUTFN+`uniform mat4 uM;uniform vec3 uEye;uniform vec3 uDir;uniform float uPersp;uniform int uMode;`:'')+`
in vec3 vP,vP0,vN;in vec2 vUV;flat in uvec4 vA;flat in uint vId;flat in uvec4 vPat;flat in float vGz;uniform float uLit;uniform vec4 uPick;
layout(location=0)out vec4 o0;layout(location=1)out vec4 o1;
vec2 oct(vec3 n){n/=abs(n.x)+abs(n.y)+abs(n.z);vec2 e=n.z>=0.?n.xy:(1.-abs(n.yx))*vec2(n.x>=0.?1.:-1.,n.y>=0.?1.:-1.);return e*.5+.5;}
void main(){vec3 N=normalize(vN);uint mat=vA.x,id=vId;float var=float(vA.w)/255.,tone=0.;uint part=vA.y;
${cut?`
 bool ex=(uCutG==0&&(part==0u||part==9u||part==8u));
 if(!ex&&gone(vP))discard;if(worn(vP0,int(part),vGz)||unbuilt(vP0,int(vA.z),int(part),vGz))discard;
 gl_FragDepth=gl_FragCoord.z;
 if(uMode==1)return;
 if(uMode==2){if(gl_FrontFacing||ex)discard;vec3 rd=uPersp>.5?normalize(vP-uEye):uDir;bool capd=false;float tb=1e9;vec3 cn,cp;
  if(uMeet==1){float te=0.,tx=1e9;bool ok=true;for(int i=0;i<uNCut;i++){float d=dot(uCut[i].xyz,rd),s=dot(uCut[i].xyz,vP)-uCut[i].w;if(d<-1e-5){float t=s/d;if(t>=te){te=t;cn=uCut[i].xyz;capd=true;}}else if(d>1e-5)tx=min(tx,s/d);else if(s<=0.)ok=false;}capd=capd&&ok&&te<tx;cp=vP-rd*te;}
  else for(int i=0;i<uNCut;i++){float d=dot(uCut[i].xyz,rd);if(d<-1e-4){float t=(dot(uCut[i].xyz,vP)-uCut[i].w)/d;if(t>=0.&&t<tb){tb=t;cp=vP-rd*t;cn=uCut[i].xyz;capd=true;}}}
  if(!capd)discard;vec3 c0=cp-vP+vP0;if(worn(c0,int(part),vGz)||unbuilt(c0,int(vA.z),int(part),vGz))discard;vec4 c=uM*vec4(cp,1.);gl_FragDepth=clamp(c.z/c.w*.5+.5,0.,1.);o0=part==0u?vec4(14./255.,.5,0.,0.):vec4(14./255.,.5,65./255.,0.);o1=vec4(oct(cn),63./255.,part==0u?.5:1.);return;}
 if(!gl_FrontFacing){if(uDecay<=0.&&uBuilt>=1.)discard;N=-N;o0=vec4(float(mat)/255.,var*.7,float(part|32u)/255.,.25);o1=vec4(oct(N),float((id>>8)&255u)/255.,float(id&255u)/255.);return;}
  `:''}
 vec2 uv=vUV,fw=max(fwidth(uv),1e-5);uint pt=vPat.x;float pa=float(vPat.y)*.1,pb=float(vPat.z)*.1,pc=float(vPat.w)/255.;
 if(pt==1u){float q=uv.x/pa;float fd=smoothstep(.45,.2,fw.x/pa);float s=abs(fract(q)-.5)*2.;tone=mix(.28,smoothstep(.5,.95,s)*.85+.12*step(.86,fract(uv.y/.45)),fd);}
 else if(pt==2u){vec2 c=uv/vec2(pa,pb);vec2 f=fract(c),i=floor(c);float fd=smoothstep(.5,.22,max(fw.x/pa,fw.y/pb));bool w=abs(f.x-.5)<.5*pc&&f.y>.2&&f.y<.78;float r=h21(i+float(id)*.37);
  if(fd>.35){if(w){mat=6u;var=r;id^=0x4000u;}}else{tone=.3;}}
 else if(pt==3u){vec2 c=uv/vec2(pa,pb);c.x+=.5*mod(floor(c.y),2.);vec2 f=fract(c);vec2 g=fw/vec2(pa,pb);float fd=smoothstep(.4,.12,g.y);float l=max(1.-smoothstep(0.,max(.06,g.y*1.2),f.y),1.-smoothstep(0.,max(.03,g.x*1.2),f.x));tone=mix(.08,l*.6,fd);var=clamp(var+(h21(floor(c)+7.)-.5)*.35*fd,0.,1.);}
 else if(pt==4u){float q=uv.y/pa;float fd=smoothstep(.4,.12,fw.y/pa);float l=1.-smoothstep(0.,max(.08,fw.y/pa*1.2),fract(q));tone=mix(.1,l*.55,fd);var=clamp(var+(h21(vec2(floor(q),3.))-.5)*.3*fd,0.,1.);}
 else if(pt==5u){float sh=uv.y/pb,row=floor(sh);float q=uv.x/pa;float bk=floor(q);float r=h21(vec2(bk,row)+float(id));float f=fract(sh);float fd=smoothstep(.5,.2,fw.x/pa);
  if(f<.09){tone=.0;}else if(f>.62+.28*r){tone=.9;}else{float k=h21(vec2(floor(bk/3.),row)+float(id)*1.3);mat=k<.52?16u:k<.72?2u:k<.86?3u:k<.95?12u:5u;var=r;tone=mix(.2,(1.-smoothstep(0.,.18,fract(q)))*.5,fd);if(fd<.3){mat=16u;var=.5;}}}
 else if(pt==6u){vec2 c=uv/vec2(pa,pb);vec2 f=fract(c);vec2 g=fw/vec2(pa,pb);float l=max(1.-smoothstep(0.,max(.03,g.x*1.3),f.x),1.-smoothstep(0.,max(.03,g.y*1.3),f.y));tone=l*.55*smoothstep(.45,.15,max(g.x,g.y));}
 else if(pt==7u){vec2 c=uv/vec2(pa,pb);vec2 f=fract(c),i=floor(c);vec2 g=fw/vec2(pa,pb);if(max(g.x,g.y)<.4){if(min(f.x,f.y)>max(.06,g.x)){mat=6u;var=h21(i+float(id)*.61);}else tone=.0;}else{mat=6u;var=.5;}}
 else if(pt==8u){float q=uv.y/pb;float f=fract(q);float r=h21(vec2(floor(q)*3.+floor(uv.x/pa),float(id)));if(fw.y/pb<.45){if(f>.35&&f<.8){mat=6u;var=r;id^=0x4000u;}}else tone=.3;}
 if(mat==6u&&var<uLit&&part!=9u)mat=15u;
 o0=vec4(float(mat)/255.,var,float(part)/255.,tone);o1=vec4(oct(N),float((id>>8)&255u)/255.,float(id&255u)/255.);}`;
const SFS=(cut)=>COMMON+(cut?CUTFN:'')+`in vec3 vP,vP0,vN;in vec2 vUV;flat in uvec4 vA;flat in uint vId;flat in uvec4 vPat;flat in float vGz;
void main(){${cut?'int part=int(vA.y);if(!(uCutG==0&&(part==0||part==9||part==8))&&gone(vP))discard;if(worn(vP0,part,vGz)||unbuilt(vP0,int(vA.z),part,vGz))discard;':''}}`;
const QVS=`#version 300 es
void main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);gl_Position=vec4(p,0.,1.);}`;
const GB=`uniform sampler2D g0,g1,gd;uniform mat4 uI;uniform vec2 uR;
vec3 unoct(vec2 e){e=e*2.-1.;vec3 n=vec3(e,1.-abs(e.x)-abs(e.y));if(n.z<0.)n.xy=(1.-abs(n.yx))*vec2(n.x>=0.?1.:-1.,n.y>=0.?1.:-1.);return normalize(n);}
vec3 wp(vec2 uv,float d){vec4 q=uI*vec4(uv*2.-1.,d*2.-1.,1.);return q.xyz/q.w;}
`;
const LFS=COMMON+GB+`uniform sampler2DShadow uS;uniform mat4 uSM;uniform vec3 uL;uniform float uW,uTx,uSky;out vec4 o;
void main(){vec2 uv=gl_FragCoord.xy/uR;float d=texture(gd,uv).r;if(d>=1.){o=vec4(0);return;}vec3 N=unoct(texture(g1,uv).xy),P=wp(uv,d);float nl=dot(N,uL);if(nl<=0.){o=vec4(0);return;}
 vec3 q=P+N*uTx*(1.6-nl);vec4 s=uSM*vec4(q,1.);vec3 c=s.xyz*.5+.5;c.z-=.0007;float v=0.;float t=1./float(textureSize(uS,0).x);
 float a=h21(gl_FragCoord.xy*.717)*6.28;mat2 r=mat2(cos(a),-sin(a),sin(a),cos(a));
 for(int i=0;i<4;i++){vec2 e=r*vec2(i<2?-.8:.8,(i&1)==0?-.8:.8)*t;v+=texture(uS,vec3(c.xy+e,c.z))*.25;}
 if(c.x<0.||c.x>1.||c.y<0.||c.y>1.||c.z>1.)v=1.;
 o=uSky>.5?vec4(0.,v*nl*uW,0.,0.):vec4(v*uW,0.,0.,0.);}`;
const STYLES=['model','ink','engraving','graphite','blueprint','paper','watercolour','screenprint','flat','silhouette','collage','technical'];
const FFS=COMMON+GB+`
uniform sampler2D uLt,x0,x1,xd;uniform vec3 uPal[24];uniform vec2 uLn;uniform vec3 uSun,uEye,uDir;uniform float uPersp,uU,uTime,uSeed,uFog,uMist,uMistZ,uRad,uNight,uWash,uLw,uHatch,uGrain,uGhost,uSunD,uAcc,uExp,uOpen,uFill;uniform vec3 uBg,uBg2,uInk,uSunC,uAmb;uniform vec4 uDisc;uniform mat4 uM;uniform int uRefl,uSel,uSkyM;uniform float uSelA;
out vec4 o;
struct S{int mat,part,id;float var,tone,d;vec3 N,P;bool cap,core,sky;};
S get(vec2 uv){S s;vec4 a=texture(g0,uv),b=texture(g1,uv);s.d=texture(gd,uv).r;s.sky=s.d>=1.;s.mat=int(a.r*255.+.5);s.var=a.g;int p=int(a.b*255.+.5);s.cap=(p&64)!=0;s.core=(p&32)!=0;s.part=p&31;s.tone=a.a;s.N=unoct(b.xy);s.id=int(b.z*255.+.5)*256+int(b.w*255.+.5);s.P=wp(uv,s.d);return s;}
vec2 li(vec2 uv){vec4 l=texture(uLt,uv);float nz=unoct(texture(g1,uv).xy).z;float ex=nz>=0.?mix(.47,1.,nz):mix(.47,.08,-nz);float q=pow(max(l.y*uLn.y/ex,0.),uOpen);if(uFill>0.){vec3 n=unoct(texture(g1,uv).xy);q=max(q,uFill*(.72+.22*n.z+.18*n.x-.14*n.y));}return vec2(l.x*uLn.x,min(q,1.08));}
vec3 bgAt(vec2 uv){if(uSkyM==0)return uBg;vec3 c=mix(uBg2,uPal[23],smoothstep(.3,1.,uv.y));if(uDisc.w>0.){vec2 q=(uv-uDisc.xy)*uR/min(uR.x,uR.y);float r=length(q);c=mix(c,mix(uSunC,uBg2,.35*smoothstep(.1,-1.,q.y/uDisc.z)),smoothstep(uDisc.z+.0015,uDisc.z-.0015,r));c+=uSunC*.16*exp(-max(r-uDisc.z,0.)*5.);}return c;}
float edge(vec2 uv,S s,float w,out float sil){float lk=uLw/1.05;/* below the thinnest line a pixel can show, Line weight makes it paler */vec2 px=max(w,.8*max(1.,lk))/uR;float e=0.;sil=0.;float mp=0.;
 for(int i=0;i<8;i++){float a=float(i)*.7853982+.3927;vec2 q=uv+vec2(cos(a),sin(a))*px;if(uU<.5)q=(floor(q*uR)+.5)/uR;float dd=texture(gd,q).r;bool sk=dd>=1.;if(s.sky){continue;}
  if(sk){if(s.mat==7)continue;e+=1.;sil+=1.;continue;}
  vec4 b=texture(g1,q);int id=int(b.z*255.+.5)*256+int(b.w*255.+.5);if(s.mat==7&&id==s.id)continue;vec3 n=unoct(b.xy),p=wp(q,dd);float pd=dot(p-s.P,s.N);float zz=dd-s.d;
  float far=uPersp>.5?length(p-uEye)-length(s.P-uEye):dot(p-s.P,uDir);float thr=uRad*.0035;
  if(far>thr&&abs(pd)>thr*.6){e+=1.;sil+=far>uRad*.03?1.:.3;}
  else if(far>-thr&&(id!=s.id||dot(n,s.N)<.86)){if(far>1e-4*uRad||id>s.id||dot(n,s.N)<.86)e+=.8;}}
 sil=clamp(sil*.3,0.,1.);return clamp(e*.42,0.,1.)*clamp(lk*1.0001,0.,1.);}
vec3 alb(S s){int m=s.mat;if(s.cap)return uPal[20];vec3 c=uPal[m];if(s.core)c=mix(c,uPal[14],.55)*.93;float v=(s.var-.5);if(m==0||m==1||m==2||m==3||m==4||m==10||m==11||m==14||m==16||m==13)c*=1.+v*.16;c*=1.-s.tone*.42;return c;}
float dl(S s,vec2 l){return max(dot(s.N,uSun),0.)/max(uSun.z,.46)*l.x;}
vec3 lit(S s,vec2 l){vec3 a=alb(s);if(s.mat==15)return mix(a,a*1.25,uNight);float up=.5+.5*s.N.z;vec3 L=uAmb*(l.y*.9+.1)*mix(.74,1.,up)+uSunC*min(dl(s,l),1.2)*uSunD;L=pow(max(L,vec3(.001)),vec3(uExp));return a*L;}
float fogA(S s){if(s.sky)return 0.;float dist=uPersp>.5?length(s.P-uEye):dot(s.P-uEye,uDir);float f=uFog>0.?1.-exp(-pow(max(dist/uRad-uPal[21].y-.1,0.)*uFog,1.5)):0.;float m=uMist>0.?uMist*exp(-max(s.P.z-uMistZ,0.)/(uRad*.09))*(uPersp>.5?smoothstep(.1,1.6,dist/uRad-uPal[21].y):1.)*(.8+.4*n2(s.P.xy/uRad*7.)):0.;return clamp(f+m*(1.-f),0.,1.);}
bool refl(vec2 uv,S s,out vec2 ruv,out float rip){vec3 rd=uPersp>.5?normalize(s.P-uEye):uDir;float w=(n2(vec2(s.P.x*.12,s.P.y*1.3)/uRad*150.)-.5);rip=w;rd=normalize(vec3(rd.xy+vec2(w*.05,0.),-rd.z));if(rd.z<.02)return false;
 float st=uRad*.006;vec3 p=s.P+rd*st;for(int i=0;i<44;i++){vec4 c=uM*vec4(p,1.);vec3 q=c.xyz/c.w*.5+.5;if(q.x<0.||q.x>1.||q.y<0.||q.y>1.)return false;float d=texture(gd,q.xy).r;
  if(d<1.){vec3 h=wp(q.xy,d);float df=uPersp>.5?length(p-uEye)-length(h-uEye):dot(p-h,uDir);if(df>0.&&df<st*3.5&&int(texture(g0,q.xy).r*255.+.5)!=9){ruv=q.xy;return true;}}
  p+=rd*st;st*=1.075;}return false;}
float line(float q,float w){float f=abs(fract(q)-.5)*2.;float a=fwidth(q)*2.;a=min(a,.9);return 1.-smoothstep(1.-w-a,1.-w+a,1.-f)*1.;}
// hatch: strokes with a real spacing on the page, following the surface; w 0..1 is how black
float hat(float q,float w){float f=abs(fract(q)-.5)*2.;return smoothstep(w+.22,w-.22,f)*step(.02,w);}
float surfq(S s,float k){vec3 n=abs(s.N);vec3 t=n.z>.8?vec3(.35,1.,0.):n.x>n.y?vec3(0.,.12,1.):vec3(.12,0.,1.);if(k>.5)t=n.z>.8?vec3(1.,-.2,0.):n.x>n.y?vec3(0.,1.,.55):vec3(1.,0.,.55);return dot(s.P,t);}
vec3 body(vec2 uv,S s,vec2 l,vec2 pg);
void main(){vec2 uv=gl_FragCoord.xy/uR;vec2 pg=gl_FragCoord.xy/uU;vec2 pw=pg;
#if STYLE==1||STYLE==3||STYLE==6||STYLE==2
 vec2 wb=vec2(fb(pg*.02+uSeed)-.5,fb(pg*.02+9.+uSeed)-.5);uv+=wb*uU*WOB/uR;if(uU<.5)uv=(floor(uv*uR)+.5)/uR;
#endif
 S s=get(uv);vec2 l=li(uv);if(s.sky)l=vec2(1.);
 vec3 c=body(uv,s,l,pg);
 if(uGhost>0.){float gd2=texture(xd,uv).r;if(gd2<s.d){vec4 a=texture(x0,uv),b=texture(x1,uv);int id=int(b.z*255.+.5)*256+int(b.w*255.+.5);float e=0.;for(int i=0;i<4;i++){vec2 q=uv+vec2(i<2?float(i*2-1):0.,i<2?0.:float(i*2-5))*uU*.9/uR;vec4 k=texture(x1,q);float dd=texture(xd,q).r;if(dd>=1.||int(k.z*255.+.5)*256+int(k.w*255.+.5)!=id||dot(unoct(k.xy),unoct(b.xy))<.86)e+=.35;}
  vec3 f=uPal[int(a.r*255.+.5)];
#if STYLE==4
  c=mix(c,uInk,min(e,1.)*.6*uGhost);
#else
  c=mix(c,mix(f,uBg,.3),.13*uGhost);c=mix(c,uInk,min(e,1.)*.5*uGhost);
#endif
 }}
 if(uSel>0&&!s.sky){float e=0.;for(int i=0;i<8;i++){float a=float(i)*.785;vec2 q=uv+vec2(cos(a),sin(a))*uU*1.6/uR;int p=int(texture(g0,q).b*255.+.5)&31;vec4 b=texture(g1,q);if(((p==uSel-1))!=(s.part==uSel-1))e+=.3;}c=mix(c,uPal[12],min(e,1.)*uSelA);}
 c+=(h21(gl_FragCoord.xy+uSeed)-.5)*.012;o=vec4(clamp(c,0.,1.),1.);}
vec3 atmo(vec3 c,vec2 uv,S s){float f=fogA(s);if(uPersp>.5&&uSkyM>0&&(s.mat==7||s.mat==9))c=mix(c,bgAt(uv),smoothstep(2.2,9.,length(s.P-uEye)/uRad));return mix(c,mix(bgAt(uv),uBg2,.35),f);}
vec3 waterC(vec2 uv,S s,vec2 l){vec3 w=uPal[9]*(uAmb+uSunC*uSunD*mix(.72,1.,l.x));if(uRefl>0){vec2 r;float rip;float n=n2(vec2(s.P.x*.5,s.P.y*4.)/uRad*60.);if(refl(uv,s,r,rip)){S t=get(r);vec3 q=atmo(lit(t,li(r)),r,t);w=mix(w,q,.5+.12*rip);}w=mix(w,mix(uPal[9],vec3(1.),.35),smoothstep(.78,.84,n)*.35);}return w;}
vec3 body(vec2 uv,S s,vec2 l,vec2 pg){
 float grain=(fb(pg*.9+uSeed)-.5)*uGrain;float sil;
#if STYLE==0
 // white model
 if(s.sky)return bgAt(uv);vec3 A=s.cap?uPal[20]:s.mat==7?uBg:s.mat==12?uPal[12]:s.mat==9?uPal[9]:s.mat==15?uPal[15]:mix(uPal[0],alb(s),uWash);if(s.mat==6)A=mix(uPal[0]*.8,uPal[6],.25+uWash*.6);if(s.mat==10||s.mat==11)A=mix(uPal[0]*.94,uPal[10],.18+uWash);A*=1.-s.tone*.12;
 float up=.5+.5*s.N.z;vec3 L=uAmb*(l.y*.92+.08)*mix(.76,1.,up)+uSunC*min(dl(s,l),1.2)*uSunD;L=pow(max(L,vec3(.001)),vec3(uExp));vec3 c=s.mat==15?A*1.1:A*L;if(s.mat==9)c=waterC(uv,s,l);return atmo(c,uv,s);
#elif STYLE==1
 // architectural ink: line, a wash where wanted, hatched shade
 vec3 c=bgAt(uv);if(s.sky)return c+grain*.05;float e=edge(uv,s,uU*uLw,sil);vec2 z=l;float d=dl(s,z);float t=clamp(1.-(.42*l.y+.75*min(d,1.)),0.,1.);
 vec3 a=alb(s);float w=s.mat==12?1.:uWash;if(s.mat==7)w=0.;if(s.mat==6)a=uPal[6];c=mix(c,a*mix(vec3(1.),uAmb*1.25,t),w);
 float h=0.;if(s.mat==9){float q=s.P.y+.6*n2(s.P.xy*.05/uRad*100.);h=hat(pg.y*.16+n2(pg*.012)*1.6,.16+.22*(1.-l.x)+.12*n2(pg*.03));vec2 r;float rp;if(uRefl>0&&refl(uv,s,r,rp)){S t2=get(r);float ss;h=max(h,hat(pg.y*.3,.5)*step(.45,1.-dl(t2,li(r))*.7));}}
 else{float tt=t+s.tone*.15;if(s.mat==6)h=hat((pg.x*.0+pg.y)*.32,.62);h=max(h,hat((pg.x+pg.y)*.19*uHatch,smoothstep(.34,.95,tt)*.72));if(tt>.72)h=max(h,hat((pg.x-pg.y)*.19*uHatch,smoothstep(.7,1.,tt)*.55));h=max(h,s.tone*.5*step(.3,s.tone));}
 if(s.cap){h=0.;c=uInk;return c;}float fa=fogA(s);c=mix(c,uInk,h*.8*(1.-fa));c=mix(c,uInk,clamp(e*(.75+.4*sil),0.,1.)*(1.-fa*.9));if(s.mat==15)c=mix(c,uPal[15],.8);return mix(c,bgAt(uv),fa*.85)+grain*.05;
#elif STYLE==2
 // engraved plate: tone is made only of lines that follow each surface
 vec3 P0=bgAt(uv);float pl=1.;if(s.sky){float t=uSkyM>0?.05+.2*smoothstep(.45,1.,uv.y)*(.6+.8*fb(uv*vec2(3.,7.)+uSeed)):0.;return mix(P0,uInk,hat(pg.y*.21,t)*.85)+grain*.06;}
 float e=edge(uv,s,uU*uLw*.8,sil);float d=min(dl(s,l),1.);float t=clamp(1.02-(.4*l.y+.72*d),0.,1.);if(s.mat==6)t=max(t,.82);if(s.mat==3||s.mat==4)t=max(t,.3)+.1;if(s.mat==10||s.mat==11)t+=.18;t+=s.tone*.3;if(s.mat==12)t+=.12;
 float fa=fogA(s);t*=1.-fa;float mpp=uPersp>.5?length(s.P-uEye)*uPal[21].x:uPal[21].x;float lv=log2(mpp*4.6);float sp=exp2(ceil(lv));float h;if(s.mat==9)h=hat(pg.y*.24+.5*n2(vec2(pg.x*.02,pg.y*.2)),.2+.35*(1.-l.x)+.1*n2(pg*.02));
 else{float q=surfq(s,0.)/sp;h=hat(q,smoothstep(.12,.9,t)*.86);if(t>.5)h=max(h,hat(surfq(s,1.)/sp,smoothstep(.48,1.05,t)*.7));if(t>.8)h=max(h,hat((pg.x-pg.y)*.17,smoothstep(.8,1.2,t)*.6));}
 vec3 c=P0;float w=s.mat==12?.9:uWash;if(s.mat!=7)c=mix(c,alb(s),w);if(s.cap){c=mix(P0,uInk,.12+.75*hat((pg.x+pg.y)*.2,.4));return mix(c,uInk,e);}c=mix(c,uInk,h*.9);c=mix(c,uInk,clamp(e*(.7+.5*sil),0.,1.)*(1.-fa*.85));return c+grain*.07;
#elif STYLE==3
 // graphite
 vec3 c=bgAt(uv);float gr=fb(pg*.75+3.)*.6+n2(pg*2.1)*.4;if(s.sky)return c+grain*.06;float e=edge(uv,s,uU*uLw*1.1,sil);float d=min(dl(s,l),1.);float t=clamp(1.-(.46*l.y+.62*d),0.,1.);if(s.mat==6)t=max(t,.75);if(s.mat==3||s.mat==4)t+=.14;if(s.mat==10||s.mat==11)t+=.22;t+=s.tone*.25;if(s.cap)t=.95;
 float st=n2(vec2((pg.x+pg.y)*.05,(pg.x-pg.y)*.75));float k=smoothstep(0.,1.,t*1.15)*(.55+.75*st*gr*2.)*.72;float fa=fogA(s);k*=1.-fa*.9;if(s.mat==9)k=.12+.28*n2(vec2(pg.x*.03,pg.y*.4))*(1.4-l.x);if(s.mat==12&&uAcc>0.)c=mix(c,uPal[12],.62);else if(s.mat!=7)c=mix(c,alb(s),uWash*.8);c=mix(c,uInk,clamp(k,0.,.93));c=mix(c,uInk,clamp(e*(.45+.45*gr+.35*sil),0.,.95)*(1.-fa*.85));return c+grain*.06;
#elif STYLE==4
 // blueprint
 vec2 gq=pg/40.;float gl=max(1.-smoothstep(.0,.03,abs(fract(gq.x)-.5)*-2.+1.),1.-smoothstep(0.,.03,abs(fract(gq.y)-.5)*-2.+1.));vec3 c=uBg*(1.+.1*(fb(pg*.006+uSeed)-.5))+gl*.035;if(s.sky)return c+grain*.05;float e=edge(uv,s,uU*uLw*.85,sil);float d=dl(s,l);float t=clamp(1.-(.42*l.y+.7*min(d,1.)),0.,1.);
 if(s.cap)return mix(uInk,uBg,.06);float h=hat((pg.x+pg.y)*.17,smoothstep(.5,1.,t)*.3)*.38;if(s.mat==6)h=max(h,.16);if(s.mat==9)h=hat(pg.y*.09+n2(pg*.008)*2.2,.1)*.42;h=mix(h*.3,h,smoothstep(.45,.9,uU));h=max(h,s.tone*.3);if(s.mat==12)c=mix(c,uPal[12],.6*uAcc);float fa=fogA(s);c=mix(c,uInk,h*(1.-fa));c=mix(c,uInk,clamp(e*(.62+.5*sil),0.,1.)*(1.-fa*.85));return c+grain*.05;
#elif STYLE==5
 // paper miniature
 float fib=fb(pg*vec2(.5,.22)+float(s.id%97))*.6+n2(pg*1.4)*.4;if(s.sky)return bgAt(uv)*(1.+(fib-.5)*.05);vec3 a=alb(s);if(s.mat==7)a=uBg;if(s.mat==9){a=uPal[9]*(1.+.06*floor(n2(s.P.xy/uRad*9.)*4.)-.09);}float up=.5+.5*s.N.z;vec3 L=uAmb*(l.y*.92+.08)*mix(.76,1.,up)+uSunC*min(dl(s,l),1.25)*uSunD;L=pow(max(L,vec3(.001)),vec3(uExp));vec3 c=a*L*(1.+(fib-.5)*.09);if(s.mat==15)c=uPal[15];
 float e=edge(uv,s,uU*.9,sil);if(s.mat!=7&&s.mat!=9)c=mix(c,mix(a,vec3(1.),.55)*(.55+.45*l.y),e*.5*l.x);return atmo(c,uv,s);
#elif STYLE==6
 // watercolour: washes that pool at their edges
 vec3 pap=bgAt(uv);float gr=fb(pg*.5)*.5+n2(pg*1.7)*.5;float bl=fb(pg*.011+uSeed*3.);if(s.sky){return uSkyM>0?mix(uBg,mix(uPal[19],uBg,.15),smoothstep(.2,1.,uv.y+.5*(bl-.5))*.75*(.75+.5*bl))+grain*.05:pap+grain*.05;}
 vec3 a=alb(s);float d=min(dl(s,l),1.);float t=clamp(1.-(.42*l.y+.7*d),0.,1.);float edgew=0.;{vec2 px=uU*4.2/uR;for(int i=0;i<6;i++){float an=float(i)*1.047+bl*3.;vec4 q=texture(g0,uv+vec2(cos(an),sin(an))*px);if(int(q.r*255.+.5)!=s.mat)edgew+=.17;}}
 vec3 pig=pow(max(a,vec3(.02)),vec3(.75+1.*(.35+.9*bl)));pig=mix(uBg,pig,.86);if(s.mat==7)pig=mix(uBg,uBg2,.45*smoothstep(.35,.75,bl+.2));vec3 sh=mix(vec3(1.),pow(uAmb*.95,vec3(1.1)),smoothstep(.2,.85,t)*.95);vec3 c=pig*sh;c*=1.-edgew*.2;c*=1.-(gr-.5)*.16;if(s.mat==9){float r=n2(vec2(pg.x*.012,pg.y*.13)+4.);c=mix(uPal[9],uBg,.25+.4*smoothstep(.55,.8,r));vec2 rv;float rp;if(uRefl>0&&refl(uv,s,rv,rp)){S q=get(rv);c=mix(c,alb(q)*uPal[9]*1.15,.55);}c*=1.-(gr-.5)*.14;}
 if(s.mat==15)c=uPal[15];float e=edge(uv,s,uU*.75*uLw,sil);float fa=fogA(s);c=mix(c,mix(uBg,uBg2,.4),fa);if(s.cap)c=uPal[20]*(.9+.2*bl);c=mix(c,uInk,e*.42*smoothstep(.25,.6,gr+.12*sil)*(1.-fa));return c+grain*.05;
#elif STYLE==7
 // screen print: a few flat inks, halftone in the half shade, slightly out of register
 vec2 off=vec2(1.5,-1.1)*uU/uR;S k=get(uv+off);vec2 l2=li(uv+off);vec3 c=uSkyM>0?mix(uBg2,uBg,step(.5,uv.y+.12*sin(uv.x*3.))):uBg;if(uDisc.w>0.&&length((uv-uDisc.xy)*uR/min(uR.x,uR.y))<uDisc.z)c=uSunC;
 if(!s.sky){vec3 a=uPal[s.mat];if(s.mat==7)a=uBg;if(s.cap)a=uPal[20];c=a;}
 if(!k.sky&&k.mat!=15&&!k.cap){float d=min(dl(k,l2),1.);float t=clamp(1.-(.4*l2.y+.72*d),0.,1.);mat2 r=mat2(.87,.5,-.5,.87);vec2 q=r*pg*.2;float dt=length(fract(q)-.5);float on=t>.66?1.:step(dt,(t-.28)*1.35);if(t<.3)on=0.;if(k.mat==6)on=1.;vec3 ink=uPal[22];if(k.mat==9)on*=.5;float dry=step(.1,fb(pg*.35));on=max(on,step(.5,k.tone));c=mix(c,c*ink,on*dry*.92);}
 float fa=fogA(s);c=mix(c,uBg2,floor(fa*4.+.5)/4.);return c+grain*.04;
#elif STYLE==8
 // flat geometry: one tone per direction, one shadow tone
 if(s.sky){return bgAt(uv);}vec3 a=uPal[s.mat];if(s.mat==7)a=uBg;if(s.cap)return uPal[20];if(s.mat==15)return a;float f=s.N.z>.55?1.:(dot(s.N,uSun)>.0?.93:.74);float sh=smoothstep(.42,.5,l.x);if(dot(s.N,uSun)<=0.)sh=1.;vec3 c=a*mix(uPal[22],vec3(1.),f>.9?1.:(f-.5)*2.)*mix(uPal[22]*1.02,vec3(1.),sh);if(s.mat==9){vec2 r;float rp;if(uRefl>0&&refl(uv,s,r,rp)){S q=get(r);c=mix(c,uPal[q.mat],.34);}}return atmo(c,uv,s);
#elif STYLE==9
 // silhouette: depth in a few steps
 vec3 b=bgAt(uv);if(s.sky)return b;float dist=uPersp>.5?length(s.P-uEye)/uRad:dot(s.P-uEye,uDir)/uRad;float f=clamp((dist-uPal[21].y)/max(uPal[21].z,.01),0.,1.);f=floor(f*7.)/7.;vec3 c=mix(uInk,mix(uBg2,uInk,.12),pow(f,.8)*.86);if(s.mat==15)c=uPal[15];if(s.mat==12)c=uPal[12];if(s.mat==9)c=mix(b,uInk,.2+.2*hat(pg.y*.1,.3));if(s.mat==7)c=mix(b,uInk,.12+.2*(1.-l.x));return mix(c,b,fogA(s)*.9);
#elif STYLE==10
 // collage: every piece cut from another sheet
 if(s.sky){return bgAt(uv)*(1.+(fb(pg*.4)-.5)*.05);}int id=s.id&0x3fff;float r=h21(vec2(float(id)*.37,float(s.mat)+float(s.N.z>.6)*3.));vec3 a=uPal[s.mat];if(s.mat==7)a=uBg;vec2 q=pg;float ang=r*3.14;q=mat2(cos(ang),-sin(ang),sin(ang),cos(ang))*q;float pt=0.;int k=int(r*7.);if(s.mat==9){pt=hat(pg.y*.1+sin(pg.x*.03)*.8,.3)*.5;}else if(s.mat!=7&&s.mat!=6){if(k==0)pt=hat(q.y*.16,.35)*.55;else if(k==1)pt=step(length(fract(q*.12)-.5),.24)*.5;else if(k==2)pt=step(.55,fract(q.y*.045))*step(.25,h21(floor(vec2(q.x*.16,q.y*.045*1.))))*.42*step(.5,fract(q.y*.18));else if(k==3)pt=(fb(q*.05+sin(q.y*.04)*2.)>.5?.32:0.);else if(k==4)pt=max(hat(q.x*.1,.08),hat(q.y*.1,.08))*.6;}
 vec3 c=mix(a,mix(a*.35,uInk,.35),pt);float t=mix(.62,1.,smoothstep(.2,.7,l.x*step(0.,dot(s.N,uSun)+.05)))*mix(.6,1.,l.y);c*=mix(uPal[22],vec3(1.),t);if(s.cap)c=uPal[20];float e=edge(uv,s,uU*1.25,sil);c=mix(c,vec3(.98,.97,.94),clamp(e*(sil>.2?1.:.35),0.,1.)*step(.001,abs(float(s.mat-7))));return mix(c,uBg2,fogA(s))*(1.+(fb(pg*.6)-.5)*.06);
#else
 // technical drawing: thin even lines, poche, no light
 vec3 c=uBg;if(s.sky)return c+grain*.03;float e=edge(uv,s,uU*uLw*.62,sil);if(s.cap){float h=hat((pg.x+pg.y)*.16,.3);c=mix(uBg,uPal[20],.25+.7*h);float e2=edge(uv,s,uU*uLw*1.7,sil);return mix(c,uInk,e2);}float ao=smoothstep(.2,1.,l.y);c=mix(c,uPal[s.mat],s.mat==12?.85:s.mat==9?.5:uWash*.55);c*=mix(.9,1.,ao);if(s.mat==6)c=mix(c,uPal[6],.16);c=mix(c,uInk,max(e*(.55+.45*sil),s.tone*.32));return mix(c,uBg,fogA(s))+grain*.03;
#endif
}`;
const DFS=`#version 300 es
precision highp float;uniform sampler2D t;uniform vec2 uR;out vec4 o;void main(){o=texture(t,gl_FragCoord.xy/uR);}`;
const WOB={ink:'2.4',graphite:'3.4',watercolour:'7.',engraving:'1.2'};
// ---- matrices (column major)
const M4={mul(a,b){const r=new Float64Array(16);for(let c=0;c<4;c++)for(let i=0;i<4;i++){let s=0;for(let k=0;k<4;k++)s+=a[k*4+i]*b[c*4+k];r[c*4+i]=s;}return r;},
 inv(m){const a=Array.from({length:4},(_,i)=>[m[i],m[4+i],m[8+i],m[12+i],i===0?1:0,i===1?1:0,i===2?1:0,i===3?1:0]);for(let i=0;i<4;i++){let p=i;for(let j=i+1;j<4;j++)if(Math.abs(a[j][i])>Math.abs(a[p][i]))p=j;[a[i],a[p]]=[a[p],a[i]];const d=a[i][i];for(let k=0;k<8;k++)a[i][k]/=d;for(let j=0;j<4;j++)if(j!==i){const f=a[j][i];for(let k=0;k<8;k++)a[j][k]-=f*a[i][k];}}const r=new Float64Array(16);for(let i=0;i<4;i++)for(let j=0;j<4;j++)r[j*4+i]=a[i][4+j];return r;},
 ap(m,p){const w=m[3]*p[0]+m[7]*p[1]+m[11]*p[2]+m[15];return[(m[0]*p[0]+m[4]*p[1]+m[8]*p[2]+m[12])/w,(m[1]*p[0]+m[5]*p[1]+m[9]*p[2]+m[13])/w,(m[2]*p[0]+m[6]*p[1]+m[10]*p[2]+m[14])/w,w];}};
class Renderer{
 constructor(cv){this.cv=cv;const gl=this.gl=cv.getContext('webgl2',{antialias:false,alpha:false,preserveDrawingBuffer:true,powerPreference:'high-performance'});if(!gl)throw Error('This browser has no WebGL2');
  this.hf=!!(gl.getExtension('EXT_color_buffer_float')||gl.getExtension('EXT_color_buffer_half_float'));this.pr={};this.va=gl.createVertexArray();this.vbo=gl.createBuffer();this.ibo=gl.createBuffer();this.ev=gl.createVertexArray();
  this.sm=this.shadow(2048);this.ss=this.shadow(1024);this.w=0;this.maxS=this.hf?64:28;this.n=0;this.lkey='';this.stats={};}
 prog(k,vs,fs){if(this.pr[k])return this.pr[k];const gl=this.gl,p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS)&&!gl.isContextLost())throw Error(k+': '+gl.getShaderInfoLog(h));gl.attachShader(p,h);}gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS)&&!gl.isContextLost())throw Error(k+' link: '+gl.getProgramInfoLog(p));
  const u={},n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const a=gl.getActiveUniform(p,i),nm=a.name.replace('[0]','');u[nm]=gl.getUniformLocation(p,a.name);}return this.pr[k]={p,u};}
 tex(w,h,i,f,t,filt){const gl=this.gl,x=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,x);gl.texImage2D(gl.TEXTURE_2D,0,i,w,h,0,f,t,null);for(const[a,b]of[[gl.TEXTURE_MIN_FILTER,filt],[gl.TEXTURE_MAG_FILTER,filt],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,a,b);return x;}
 fbo(cs,d,st){const gl=this.gl,f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);cs.forEach((c,i)=>gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0+i,gl.TEXTURE_2D,c,0));if(d)gl.framebufferTexture2D(gl.FRAMEBUFFER,st?gl.DEPTH_STENCIL_ATTACHMENT:gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,d,0);gl.drawBuffers(cs.length?cs.map((_,i)=>gl.COLOR_ATTACHMENT0+i):[gl.NONE]);return f;}
 shadow(n){const gl=this.gl,t=this.tex(n,n,gl.DEPTH_COMPONENT24,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL);return{n,t,f:this.fbo([],t)};}
 gbuf(w,h){const gl=this.gl,a=this.tex(w,h,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,gl.NEAREST),b=this.tex(w,h,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,gl.NEAREST),d=this.tex(w,h,gl.DEPTH24_STENCIL8,gl.DEPTH_STENCIL,gl.UNSIGNED_INT_24_8,gl.NEAREST);return{a,b,d,f:this.fbo([a,b],d,1)};}
 free(g){const gl=this.gl;if(!g)return;for(const k in g){if(k==='f')gl.deleteFramebuffer(g[k]);else if(g[k]instanceof WebGLTexture)gl.deleteTexture(g[k]);}}
 size(w,h,ss){const W=Math.round(w*ss),H=Math.round(h*ss);if(this.w===W&&this.h===H&&this.cv.width===w&&this.cv.height===h)return;const gl=this.gl;this.cv.width=w;this.cv.height=h;this.w=W;this.h=H;this.free(this.g);this.free(this.x);this.x=null;this.free(this.lt);this.free(this.out);this.g=this.gbuf(W,H);
  const l=this.hf?this.tex(W,H,gl.RGBA16F,gl.RGBA,gl.HALF_FLOAT,gl.NEAREST):this.tex(W,H,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,gl.NEAREST);this.lt={t:l,f:this.fbo([l])};this.out=null;if(ss!==1){const o=this.tex(W,H,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,gl.LINEAR);this.out={t:o,f:this.fbo([o])};}this.lkey='';this.gkey='';}
 mesh(m){const gl=this.gl;gl.bindVertexArray(this.va);gl.bindBuffer(gl.ARRAY_BUFFER,this.vbo);gl.bufferData(gl.ARRAY_BUFFER,m.vb,gl.DYNAMIC_DRAW);const S=36;
  const f=(i,n,t,nm,o)=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,t,nm,S,o);},g=(i,n,t,o)=>{gl.enableVertexAttribArray(i);gl.vertexAttribIPointer(i,n,t,S,o);};
  f(0,3,gl.FLOAT,false,0);f(1,4,gl.BYTE,false,12);g(2,4,gl.UNSIGNED_BYTE,16);g(3,1,gl.UNSIGNED_SHORT,20);g(4,2,gl.UNSIGNED_BYTE,22);f(5,2,gl.FLOAT,false,24);g(6,2,gl.UNSIGNED_BYTE,32);g(7,1,gl.SHORT,34);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,this.ibo);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,m.ib,gl.DYNAMIC_DRAW);this.ni=m.ni;this.md=m;this.gkey='';this.lkey='';}
 geo(pg,s,cut,show){const gl=this.gl,u=pg.u;gl.uniform1fv(u.uLift,s.lift);gl.uniform1f(u.uBuilt,s.built===undefined?1:s.built);gl.uniform1f(u.uDug,s.dug||0);gl.uniform4fv(u.uBld,s.bld||[2,1,0,0]);gl.uniform4fv(u.uBbox,s.bbox||[0,0,1,1]);if(u.uBmid)gl.uniform3fv(u.uBmid,s.bmid||[0,0,1]);gl.uniform2fv(u.uCrane,s.crane||[0,0]);gl.uniform1f(u.uDecay,s.decay||0);gl.uniform2fv(u.uSlide,s.slides||NOSLIDE);gl.uniform1f(u.uShell,s.shell||0);gl.uniform1i(u.uShow,show);gl.uniform1i(u.uSoloA,s.solo?s.solo[0]:0);gl.uniform1i(u.uSoloB,s.solo?s.solo[1]:99);
  if(cut){const c=(s.cuts||[]).slice(0,8),q=new Float32Array(32);c.forEach((v,i)=>q.set(v.slice(0,4),i*4));gl.uniform1i(u.uNCut,c.length);gl.uniform4fv(u.uCut,q);gl.uniform1i(u.uMeet,s.cutMeet&&c.length>1?1:0);gl.uniform1f(u.uDecay,s.decay||0);gl.uniform1f(u.uDecayH,s.decayH||10);gl.uniform1i(u.uCutG,s.cutGround?1:0);}
  gl.bindVertexArray(this.va);gl.drawElements(gl.TRIANGLES,this.ni,gl.UNSIGNED_INT,0);}
 use(p){this.gl.useProgram(p.p);return p.u;}
 T(u,i,t){const gl=this.gl;gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t);gl.uniform1i(u,i);}
 gpass(s,g,show){const gl=this.gl,cut=!!((s.cuts&&s.cuts.length)||s.decay||(s.built!==undefined&&s.built<1));const pg=this.prog('g'+cut,GVS,GFS(cut)),u=this.use(pg);gl.bindFramebuffer(gl.FRAMEBUFFER,g.f);gl.viewport(0,0,this.w,this.h);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LESS);gl.depthMask(true);gl.disable(gl.BLEND);gl.clearColor(0,0,0,0);gl.clearDepth(1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);if(cut)gl.disable(gl.CULL_FACE);else{gl.enable(gl.CULL_FACE);gl.cullFace(gl.BACK);}
  gl.uniformMatrix4fv(u.uM,false,s.cam.m);if(cut){gl.uniform3fv(u.uEye,s.cam.eye);gl.uniform3fv(u.uDir,s.cam.dir);gl.uniform1f(u.uPersp,s.cam.persp?1:0);}gl.uniform1f(u.uLit,s.lit||0);if(cut)gl.uniform1i(u.uMode,0);this.geo(pg,s,cut,show);
  if(cut&&s.cuts&&s.cuts.length){gl.enable(gl.STENCIL_TEST);gl.clearStencil(128);gl.clear(gl.STENCIL_BUFFER_BIT);gl.colorMask(false,false,false,false);gl.depthMask(false);gl.disable(gl.DEPTH_TEST);gl.stencilFunc(gl.ALWAYS,0,255);gl.stencilOpSeparate(gl.FRONT,gl.KEEP,gl.KEEP,gl.DECR);gl.stencilOpSeparate(gl.BACK,gl.KEEP,gl.KEEP,gl.INCR);gl.uniform1i(u.uMode,1);this.geo(pg,s,cut,show);
   gl.colorMask(true,true,true,true);gl.depthMask(true);gl.enable(gl.DEPTH_TEST);gl.stencilFunc(gl.LESS,128,255);gl.stencilOp(gl.KEEP,gl.KEEP,gl.KEEP);gl.uniform1i(u.uMode,2);this.geo(pg,s,cut,show);gl.disable(gl.STENCIL_TEST);}}
 lmat(L,b){const up=Math.abs(L[2])>.95?[0,1,0]:[0,0,1];const x=nrm(crs(up,L)),y=crs(L,x);const c=b.c,r=b.r;const V=[x[0],y[0],-L[0],0,x[1],y[1],-L[1],0,x[2],y[2],-L[2],0,-dt(x,c),-dt(y,c),dt(L,c),1];const P=[1/r,0,0,0,0,1/r,0,0,0,0,1/(r*2.2),0,0,0,0,1];return M4.mul(P,V);}
 light(s,L,sky,wt){const gl=this.gl,cut=!!((s.cuts&&s.cuts.length)||s.decay||(s.built!==undefined&&s.built<1)),sm=sky?this.ss:this.sm;const pg=this.prog('s'+cut,GVS,SFS(cut));let u=this.use(pg);const m=this.lmat(L,s.bound);
  gl.bindFramebuffer(gl.FRAMEBUFFER,sm.f);gl.viewport(0,0,sm.n,sm.n);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.disable(gl.BLEND);gl.clear(gl.DEPTH_BUFFER_BIT);gl.disable(gl.CULL_FACE);gl.uniformMatrix4fv(u.uM,false,m);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1.5,2);this.geo(pg,s,cut,(s.show===undefined?-1:s.show)&~(s.ghost||0)&~(sky?(s.skyHide||0):0));gl.disable(gl.POLYGON_OFFSET_FILL);
  const l=this.prog('l',QVS,LFS);u=this.use(l);gl.bindFramebuffer(gl.FRAMEBUFFER,this.lt.f);gl.viewport(0,0,this.w,this.h);gl.disable(gl.DEPTH_TEST);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);this.T(u.gd,0,this.g.d);this.T(u.g1,1,this.g.b);this.T(u.uS,2,sm.t);gl.uniformMatrix4fv(u.uI,false,this.I);gl.uniform2f(u.uR,this.w,this.h);gl.uniformMatrix4fv(u.uSM,false,m);gl.uniform3fv(u.uL,L);gl.uniform1f(u.uW,wt);gl.uniform1f(u.uTx,2*s.bound.r/sm.n);gl.uniform1f(u.uSky,sky?1:0);gl.bindVertexArray(this.ev);gl.drawArrays(gl.TRIANGLES,0,3);gl.disable(gl.BLEND);}
 // one call = one frame. add = how many light directions to add now. returns samples so far
 frame(s,add=2){const gl=this.gl;const show=s.show===undefined?-1:s.show,gh=s.ghost||0;const gk=JSON.stringify([s.cam.m,s.lift,s.shell,s.cuts,s.decay,s.show,s.ghost,s.lit,s.solo,s.cutGround,s.cutMeet,S0(s.slides),s.built]);
  this.I=M4.inv(s.cam.m);
  if(gk!==this.gkey){this.gkey=gk;this.gpass(s,this.g,show&~gh);if(gh){if(!this.x)this.x=this.gbuf(this.w,this.h);this.gpass(s,this.x,show&gh);}this.lkey='';}
  const lk=s.sun.join();if(lk!==this.lkey){this.lkey=lk;this.n=0;gl.bindFramebuffer(gl.FRAMEBUFFER,this.lt.f);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);this.ns=0;this.nk=0;this.kw=0;}
  const w=this.hf?1:8/255;const sx=nrm(crs(s.sun,Math.abs(s.sun[2])>.9?[1,0,0]:[0,0,1])),sy=crs(s.sun,sx);
  for(let i=0;i<add&&this.n<this.maxS;i++){const k=this.n++;
   if(k<this.maxS*.4||k%3===0){const a=k*2.399963,r=Math.sqrt((this.ns+.0)/20)*(s.soft===undefined?.02:s.soft)*2;this.light(s,nrm([0,1,2].map(j=>s.sun[j]+sx[j]*Math.cos(a)*r*(this.ns?1:0)+sy[j]*Math.sin(a)*r*(this.ns?1:0))),false,w);this.ns++;}
   const z=this.maxS<=12?.52+.44*((k*.618034+.5)%1):.12+.86*((k*.618034+.5)%1),a=k*2.399963+.7,q=Math.sqrt(1-z*z);this.light(s,[Math.cos(a)*q,Math.sin(a)*q,z],true,w);this.nk++;this.kw+=z;}
  this.style(s,w);return this.n;}
 style(s,w){const gl=this.gl,i=STYLES.indexOf(s.style),nm=s.style;const pg=this.prog('f'+nm,QVS,FFS.replace('#version 300 es','#version 300 es\n#define STYLE '+i+'\n#define WOB '+(WOB[nm]||'0.'))),u=this.use(pg);
  gl.bindFramebuffer(gl.FRAMEBUFFER,this.out?this.out.f:null);gl.viewport(0,0,this.w,this.h);gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE);
  this.T(u.g0,0,this.g.a);this.T(u.g1,1,this.g.b);this.T(u.gd,2,this.g.d);this.T(u.uLt,3,this.lt.t);if(s.ghost&&this.x){this.T(u.x0,4,this.x.a);this.T(u.x1,5,this.x.b);this.T(u.xd,6,this.x.d);}else{this.T(u.x0,4,this.g.a);this.T(u.x1,5,this.g.b);this.T(u.xd,6,this.g.d);}
  const f=(n,v)=>{if(u[n]!==undefined)gl.uniform1f(u[n],v);},v3=(n,v)=>{if(u[n]!==undefined)gl.uniform3fv(u[n],v);},U=Math.min(this.w,this.h)/1000;
  const P=s.pal.flat();const unit=s.cam.persp?s.cam.mpp:s.cam.mpp;P[63]=unit*Math.min(1,1);P[64]=s.cam.near||0;P[65]=s.cam.range||2;
  gl.uniform3fv(u.uPal,P);gl.uniformMatrix4fv(u.uI,false,this.I);if(u.uM)gl.uniformMatrix4fv(u.uM,false,s.cam.m);gl.uniform2f(u.uR,this.w,this.h);if(u.uLn)gl.uniform2f(u.uLn,1/(w*Math.max(1,this.ns)),1/(w*Math.max(1e-3,this.kw)));
  v3('uSun',s.sun);v3('uEye',s.cam.eye);v3('uDir',s.cam.dir);f('uPersp',s.cam.persp?1:0);f('uU',U);f('uSeed',s.gseed||1);f('uFog',s.fog||0);f('uMist',s.mist||0);f('uMistZ',s.mistZ||0);f('uRad',s.cam.rad);f('uNight',s.night||0);f('uWash',s.wash||0);f('uLw',s.lw||1.05);f('uHatch',s.hatch||1);f('uGrain',s.grain===undefined?1:s.grain);f('uGhost',s.ghost?1:0);f('uSunD',s.sunD===undefined?.5:s.sunD);f('uOpen',s.open||1);f('uFill',s.fill||0);f('uExp',s.expo||.72);f('uAcc',s.acc===undefined?1:s.acc);f('uSelA',s.selA||0);
  v3('uBg',s.bg);v3('uBg2',s.bg2||s.bg);v3('uInk',s.ink);v3('uSunC',s.sunC||[1,1,1]);v3('uAmb',s.amb||[.5,.5,.5]);if(u.uDisc)gl.uniform4fv(u.uDisc,s.disc||[0,0,0,0]);if(u.uRefl)gl.uniform1i(u.uRefl,s.refl===0?0:1);if(u.uSel)gl.uniform1i(u.uSel,s.sel||0);if(u.uSkyM)gl.uniform1i(u.uSkyM,s.sky?1:0);
  gl.bindVertexArray(this.ev);gl.drawArrays(gl.TRIANGLES,0,3);
  if(this.out){const d=this.use(this.prog('d',QVS,DFS));gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,this.cv.width,this.cv.height);this.T(d.t,0,this.out.t);gl.uniform2f(d.uR,this.cv.width,this.cv.height);gl.drawArrays(gl.TRIANGLES,0,3);}}
 // what is under a canvas pixel (x,y from the top left, in canvas pixels)
 pick(x,y){const gl=this.gl,k=this.w/this.cv.width,X=Math.floor(x*k),Y=Math.floor(this.h-1-y*k);if(X<0||Y<0||X>=this.w||Y>=this.h)return null;const a=new Uint8Array(4),b=new Uint8Array(4);gl.bindFramebuffer(gl.FRAMEBUFFER,this.g.f);gl.readBuffer(gl.COLOR_ATTACHMENT0);gl.readPixels(X,Y,1,1,gl.RGBA,gl.UNSIGNED_BYTE,a);gl.readBuffer(gl.COLOR_ATTACHMENT1);gl.readPixels(X,Y,1,1,gl.RGBA,gl.UNSIGNED_BYTE,b);if(!a[0]&&!a[1]&&!a[2]&&!b[0]&&!b[1]&&!b[2]&&!b[3])return null;
  let e=[b[0]/255*2-1,b[1]/255*2-1],n=[e[0],e[1],1-Math.abs(e[0])-Math.abs(e[1])];if(n[2]<0){const t=n[0];n[0]=(1-Math.abs(n[1]))*(t>=0?1:-1);n[1]=(1-Math.abs(t))*(n[1]>=0?1:-1);}return{mat:a[0],part:a[2]&31,cap:!!(a[2]&64),n:nrm(n),id:(b[2]*256+b[3])&0x3fff};}
}
function crs(a,b){return[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];}
function dt(a,b){return a[0]*b[0]+a[1]*b[1]+a[2]*b[2];}
function nrm(a){const l=Math.hypot(...a)||1;return a.map(x=>x/l);}
// ---- cameras. All are plain 4x4 matrices, so any scene can be seen through any of them.
// view: {type, az, el, zoom, pan:[x,y], fov}; box: {lo,hi}; asp = width/height; pad = share of the frame left empty
const DEF={plan:{el:90,az:0},elevation:{el:0,az:0},section:{el:0,az:0},isometric:{el:35.264,az:45},axonometric:{az:30},oblique:{az:0},aerial:{el:38,az:38,fov:32},street:{el:3,az:30,fov:58},onepoint:{el:0,az:0,fov:60},twopoint:{el:0,az:40,fov:48},worm:{el:-38,az:40}};
function camera(view,box,asp,pad=.08){const d=Object.assign({},DEF[view.type]||DEF.isometric,view);const az=d.az*Math.PI/180,el=(d.el===undefined?35:d.el)*Math.PI/180;const c=d.at||[0,1,2].map(i=>(box.lo[i]+box.hi[i])/2);const rad=Math.hypot(box.hi[0]-box.lo[0],box.hi[1]-box.lo[1],box.hi[2]-box.lo[2])/2||1;
 const pts=box.pts||[];if(!pts.length)for(let i=0;i<8;i++)pts.push([i&1?box.hi[0]:box.lo[0],i&2?box.hi[1]:box.lo[1],i&4?box.hi[2]:box.lo[2]]);
 const persp=['aerial','street','onepoint','twopoint'].includes(d.type);const f=[Math.sin(az)*-Math.cos(el),Math.cos(az)*Math.cos(el),-Math.sin(el)];const x=[Math.cos(az),Math.sin(az),0];const y=crs(x,f);
 const zm=d.zoom||1,pn=d.pan||[0,0];
 if(!persp){let X=x,Y=y,F=f;if(d.type==='axonometric'){const a=az;X=[Math.cos(a),Math.sin(a),0];Y=[-Math.sin(a),Math.cos(a),d.rise||.82];F=nrm(crs(Y,X));}
  if(d.type==='oblique'){const k=d.rec===undefined?.5:d.rec,q=(d.oa||38)*Math.PI/180;X=[Math.cos(az)-0,Math.sin(az),0];const g=[-Math.sin(az),Math.cos(az),0];X=[X[0]+g[0]*k*Math.cos(q),X[1]+g[1]*k*Math.cos(q),0];Y=[g[0]*k*Math.sin(q),g[1]*k*Math.sin(q),1];F=nrm(crs(Y,X));}
  let lx=1e9,hx=-1e9,ly=1e9,hy=-1e9;for(const p of pts){const a=dt(X,p),b=dt(Y,p);lx=Math.min(lx,a);hx=Math.max(hx,a);ly=Math.min(ly,b);hy=Math.max(hy,b);}
  let sx=(hx-lx)/2/(1-pad),sy=(hy-ly)/2/(1-pad);let S=d.fill?Math.min(sx/asp,sy):Math.max(sx/asp,sy);S/=zm;const cx=(lx+hx)/2-pn[0]*S*asp*2,cy=(ly+hy)/2-pn[1]*S*2;const R=rad*6;const cd=dt(F,c);
  const m=[X[0]/(S*asp),Y[0]/S,F[0]/R,0,X[1]/(S*asp),Y[1]/S,F[1]/R,0,X[2]/(S*asp),Y[2]/S,F[2]/R,0,-cx/(S*asp),-cy/S,-cd/R,1];const eye=[0,1,2].map(i=>c[i]-F[i]*rad);
  return{m:new Float32Array(m),md:m,eye,dir:F,persp:false,rad,mpp:S*2*Math.min(1,asp)/1000,near:0,range:2,type:d.type};}
 const fov=(d.fov||40)*Math.PI/180,t=Math.tan(fov/2)*(asp<1?1:1);const vy=d.type==='twopoint'||d.type==='onepoint'||d.type==='street'&&d.flat!==0?[0,0,1]:y;
 const ff=vy===y?f:nrm([f[0],f[1],0]);let dist=d.dist;const th=t,tw=t*asp;
 if(!dist){let lo=.05*rad,hi=rad*40;for(let k=0;k<40;k++){const mid=(lo+hi)/2;let ok=true,ax=-9,bx=9,ay=-9,by=9;let mx=0,nx=0,my=0,ny=0;ax=1e9;bx=-1e9;ay=1e9;by=-1e9;for(const p of pts){const r=[p[0]-c[0]+f[0]*mid,p[1]-c[1]+f[1]*mid,p[2]-c[2]+f[2]*mid];const z=dt(r,ff);if(z<rad*.02){ok=false;break;}const u=dt(r,x)/z,v=dt(r,vy)/z;ax=Math.min(ax,u);bx=Math.max(bx,u);ay=Math.min(ay,v);by=Math.max(by,v);}
   const fits=ok&&(d.fill?((bx-ax)/2<=tw||(by-ay)/2<=th):((bx-ax)/2<=tw*(1-pad)&&(by-ay)/2<=th*(1-pad)));if(fits)hi=mid;else lo=mid;}dist=hi;}
 const eye=d.eye||[c[0]-f[0]*dist,c[1]-f[1]*dist,c[2]-f[2]*dist];let sx=0,sy=0;if(!d.eye&&!d.nocentre){let ax=1e9,bx=-1e9,ay=1e9,by=-1e9;for(const p of pts){const r=[p[0]-eye[0],p[1]-eye[1],p[2]-eye[2]];const z=dt(r,ff);if(z<=0)continue;ax=Math.min(ax,dt(r,x)/z);bx=Math.max(bx,dt(r,x)/z);ay=Math.min(ay,dt(r,vy)/z);by=Math.max(by,dt(r,vy)/z);}sx=(ax+bx)/2;sy=(ay+by)/2;}else if(d.shift){sx=d.shift[0];sy=d.shift[1];}
 sx-=pn[0]*2*tw/zm;sy-=pn[1]*2*th/zm;const n=d.nearc||(d.eye?rad*.012:Math.max(rad*.012,(dist-rad*1.6)*.6)),fr=rad*30;const A=(fr+n)/(fr-n),B=-2*fr*n/(fr-n);const kx=zm/tw,ky=zm/th;
 const rowx=[0,1,2].map(i=>(x[i]-sx*ff[i])*kx),rowy=[0,1,2].map(i=>(vy[i]-sy*ff[i])*ky);const m=[];for(let i=0;i<3;i++)m.push(rowx[i],rowy[i],ff[i]*A,ff[i]);m.push(-dt(rowx,eye),-dt(rowy,eye),-dt(ff,eye)*A+B,-dt(ff,eye));
 return{m:new Float32Array(m),md:m,eye,dir:f,persp:true,rad,mpp:2*th/zm*Math.min(1,asp)/1000,near:dist?Math.max(0,dist/rad-1):.0,range:2.2,type:d.type,dist};}
Object.assign(window.AL,{Renderer,STYLES,camera,M4,crs,dt,nrm,VIEWS:Object.keys(DEF),DEF});
})();
