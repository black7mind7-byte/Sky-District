// Batched, reusable geometry for islands, flight creatures and distant detail.
import {add,norm,TAU,cross,mix,rgb} from './numbers.js?build=150';
import {up,sub,spot} from './fins.js?build=150';
const {sin,cos,sqrt,PI,abs,hypot}=Math;
const vs=`#version 300 es
precision highp float;
layout(location=0) in vec3 position;
layout(location=1) in vec3 normal;
layout(location=2) in vec3 tex;
layout(location=3) in vec3 A;
layout(location=4) in vec3 B;
layout(location=5) in vec3 C;
layout(location=6) in vec3 centre;
layout(location=7) in vec4 attr;
uniform mat4 vp;
uniform float clock;
uniform vec3 cam;
flat out float eyeSide;
flat out vec4 dye;
out vec3 P,N,L,tile;
void main(){
 vec3 p=position,n=normal;
 tile=tex;
 if(tex.z>80.5&&tex.z<81.5){
  float age=attr.x,speed=attr.y;
  float packId=floor(attr.z*.5);
  float key=fract(packId*.618034);
  float jitter=fract(tex.x+key*1.839);
  float flare=fract(tex.y+.96*key);
  float push=sign(position.y);
  float carve=1.-push*(attr.z-2.*packId-.5)*.58;
  // Slight emission jitter avoids even rows when the frame rate drops.
  float span=max(0.,age+.025*(flare-.5));
  float drift=.25+.54*flare;
  float pressure=.21+1.05*speed;
  float vy=push*pressure*(4.8+13.4*jitter)*carve;
  float vz=(4.87+9.18*flare)*pressure*carve;
  float travel=span/(1.+span*(1.18+1.62*jitter));
  float dx=68.*speed*travel*drift;
  float dy=vy*travel;
  float dz=vz*travel-10.24*span*span;
  p+=vec3(dx,dy,dz);
 }
 if(tex.z>78.5&&tex.z<80.5){
  float a=tex.x,d=tex.y,q=attr.z*28.;
  if(tex.z<79.5){
   float w=clock*22.8+position.y*.73-a*23.;
   p.z+=a*d*(.129*sin(w)+.111*cos(1.7*w+1.7*d+position.y));
   p.z*=1.+(attr.z-.5)*(-.75*sign(position.y));
   p.y+=d*a*.094*cos(11.*clock-.047*position.x+7.3*d);
  }else{
   float w=q+position.x*.94+clock*2.97;
   p.z+=d*(.48*sin(w+2.8*d)+.39*cos(3.7*w-1.6*d));
   p.y+=.34*d*sin(w*2.48-.48*d);
  }
 }
 if(tex.z>=70.5&&tex.z<78.5){
  float s=clamp((-p.x+.16)/1.48,0.,1.);
  float time=clock*2.98+attr.w*1.3;
  float w=time+p.x*3.9;
  float rib=attr.w>76.?1.:0.;
  float swish=sin(w)*(.115+.269*s)*s;
  p.y+=swish;
  n.x-=n.y*1.21*s*cos(w);
  float wing=pow(abs(position.y),1.57);
  p.z+=rib*wing*.31*sin(time-1.13*abs(position.y)+.84*p.x)
      +(1.-rib)*s*.037*cos(w*.71);
  n.y-=rib*.45*position.y*sin(time-1.13*abs(position.y));
 }
 if(tex.z>=19.&&tex.z<22.){
  float w=clock*6.67+centre.x*1.93+centre.y*.485+4.7*p.x;
  float base=smoothstep(-.22,1.,-p.x);
  p.y+=.207*base*base*sin(w);
  n.x-=n.y*.74*base*cos(w);
  if(tex.z==20.)p.z+=.074*abs(p.y)*sin(w*1.4);
 }
 if(tex.z>5.5&&tex.z<15.5){
  float a=clock*1.43+p.x*4.5;
  float tail=pow(smoothstep(.16,1.09,-p.x),1.5);
  float arch=tail*.147*sin(a);
  p.z+=arch;
  p.y+=tail*.061*sin(a*.73);
  n.x-=n.z*tail*.49*cos(a);
  if(tex.z==9.||tex.z==13.){
   p.z+=.15*pow(max(.0,abs(p.y)-.11),1.42)*sin(clock*1.45+p.x*2.);
  }
 }
 P=centre+A*p.x+B*p.y+C*p.z;L=p;
 N=normalize(A*n.x/dot(A,A)+B*n.y/dot(B,B)+C*n.z/dot(C,C));
 dye=attr;eyeSide=dot(B,cam-centre);
 gl_Position=vp*vec4(P,1.);
}`;
const fs=`#version 300 es
precision highp float;
precision highp sampler3D;
uniform sampler3D storm;
uniform vec3 cam;
uniform float clock,mood,surfaceWorld;
in vec3 P,N,L,tile;
flat in float eyeSide;
flat in vec4 dye;
out vec4 color;
float sat(float x){return clamp(x,0.,1.);}
void main(){
 vec3 n=normalize(N),v=normalize(cam-P);
 if(dot(v,n)<0.)n=-n;
 vec3 r=reflect(-v,n);
 float rim=pow(1.-abs(dot(n,v)),2.52);
 vec3 sun=normalize(vec3(.58,-.43,.93));
 float dim=.31+.18*n.z+.65*max(.0,dot(n,sun));
 float shine=pow(max(0.,dot(r,sun)),38.);
 vec3 c=dye.rgb;
 vec4 noise=texture(storm,.52*L+.081);
 float mat=floor((tile.z>0.?tile.z:dye.w)+.5);
 float sheen=pow(.5+.5*cos(9.*r.y+4.*r.z+2.*r.x),19.);
 if(mat==82.){
  float w=dye.x;
  float y=tile.y;
  vec2 q=L.xy*.52+vec2(.16*L.z+.35*w,-w*.23);
  vec4 folds=texture(storm,vec3(q,.33*y-.42*w));
  vec4 fines=texture(storm,vec3(q*4.1+.153*folds.rg,1.41*y-.73*w));
  float f=folds.g*.52+folds.r*.28+.2*fines.a;
  float veins=exp(-abs(.49-.71*folds.g-.29*fines.r)*29.);
  float angle=pow(1.-sat(abs(dot(n,v))),2.);
  float edge=smoothstep(.54,1.,y);
  vec3 t=mix(vec3(.069,.449,.739),vec3(.627,.166,.793),dye.z);
  vec3 fog=mix(t,vec3(.94,.952,1.),sat(.22+edge*.24+.38*angle+.46*f+.27*veins));
  float holes=smoothstep(.223,.58,f-.19*y-.18*w+.13*veins+.21*fines.r);
  float a=(1.-smoothstep(.38,.987,w))*(1.-smoothstep(.83,.998,y))*holes;
  color=vec4(fog+.22*veins,a*(.58+.34*edge));return;
 }
 if(mat>80.5&&mat<81.5){
  float edge=pow(1.-sat(abs(dot(n,v))),1.73);
  float sparkle=pow(sat(dot(r,normalize(vec3(.73,-.16,.43)))),4.8);
  float beam=.49+.51*n.z;
  vec3 drop=mix(vec3(.106,.254,.327),vec3(.961,.965,1.),beam*.76+edge*.29);
  drop+=vec3(1.17,1.09,.954)*sparkle+.31*edge;
  float fade=(1.-smoothstep(.298,.637,dye.x))*smoothstep(.01,.16,dye.y);
  color=vec4(drop,fade*(.28+.46*edge+.17*beam+.36*sparkle));return;
 }
 if(mat>78.5&&mat<80.5){
  bool spray=mat<79.5;
  float s=tile.x,y=tile.y,seed=dye.z;
  vec2 uv=spray?vec2(s*1.23-clock*1.81,y*.64+.21*L.y-.26*s):vec2(s*.71+.56*seed,y*.64-.467*clock+3.2*seed);
  vec4 fog=texture(storm,vec3(uv,.28*L.y+.067*clock));
  vec4 fleck=texture(storm,vec3(uv*3.28+.18*fog.ga,.148*clock+.06*L.z));
  float churn=.43*fog.a+.36*fog.g+.21*fleck.r;
  float cells=exp(-abs(.518-.63*fog.b-.37*fleck.b)*27.);
  float drops=smoothstep(.56,.79,.6*fleck.g+.4*fog.r);
  float turbulence=1.69*(churn-.48)+.26*(fleck.g-.48);
  float band=smoothstep(.014,.237,s)*(1.-smoothstep(.39,.995,s))*(1.-smoothstep(.74,1.,y))*smoothstep(.0,.23,y);
  float dispersed=1.-smoothstep(.22,.894,y-(turbulence+.237*cells)+.31*s);
  float holes=smoothstep(.193,.626,.66*fleck.g+.34*fog.r);
  float water=sat(dispersed+.18*cells+.42*drops)*(.21+.79*holes);
  float rimLight=.18+.74*pow(1.-sat(abs(dot(n,v))),2.);
  vec3 shadow=mix(vec3(.163,.382,.512),vec3(.46,.669,.815),.52+.42*fog.b);
  vec3 white=mix(vec3(.916,.962,1.),vec3(1.,.832,.641),sat(.43-.44*v.x+.24*fog.g));
  vec3 mist=mix(shadow,white,sat(.24+.414*rimLight+.17*cells+.29*drops+.264*churn));
  mist+=vec3(.27,.295,.34)*(.74*cells+.59*drops+.37*shine);
  float density=spray?(.55+.23*dye.y):.82;
  float a=dye.x*density*band*sat(water*(.9+.32*cells+.16*rimLight));
  color=vec4(mist,a);return;
 }
 if(mat>=70.5&&mat<78.5){
  if((mat==74.||mat==75.)&&eyeSide*L.y<0.)discard;
  // Iridescent scales are staggered and crescent-shaped. Their rim and a
  // second, offset row shimmer in opposite phases as a shoal turns.
  vec3 frost=vec3(.718,1.14,1.22);
  float fres=pow(1.-sat(abs(dot(n,v))),1.51);
  float energy=.55+.45*sin(6.*L.x+clock*2.64+.52*L.y);
  float a=.57;
  if(mat==71.||mat==78.){
   float lane=tile.x*15.;
   vec2 cell=vec2(fract(lane)-.5,fract(tile.y*21.+mod(floor(lane),2.)*.5)-.5);
   float q=length(vec2(.86*(cell.x-.15),cell.y*.84));
   float rimScale=(1.-smoothstep(.012,.086,abs(q-.393)))*(1.-smoothstep(-.12,.4,cell.x));
   float scale=(.23+rimScale*.84)*smoothstep(.04,.19,tile.x)*(1.-smoothstep(.674,.758,tile.x));
   float pearl=.23+.25*energy+.61*fres+.37*shine;
   float belly=1.-smoothstep(-.17,.18,L.z);
   float trace=pow(.5+.5*cos((L.x*2.+L.z*4.7+clock*.86)*6.1),3.);
   c=c*(.45+.38*dim+.24*energy)+frost*(.044+.084*belly+scale*pearl*.54+1.21*fres+.11*trace+.64*shine);
   if(mat==78.)c=mix(c,c*vec3(1.28,.69,1.),.64);
   a=sat(.49+.19*scale+.34*fres+.131*belly);
  }else if(mat==72.||mat==77.){
   float spiral=tile.y*15.+.17*tile.x+.069*sin(7.*tile.y+clock);
   float hair=pow(.5+.5*cos(6.283185*spiral),8.);
   float edge=smoothstep(.85,.99,tile.x);
   c=c*(.81+.24*energy+.28*dim)+frost*(.23*hair+.52*edge+.19*fres);
   a=sat(.22+.27*hair+.22*fres+.27*edge+.17*(1.-tile.x));
  }else if(mat==75.){
   c=vec3(.003,.042,.098)+frost*(.113*fres+.24*shine);a=.97;
  }else if(mat==74.){
   c=vec3(.01,1.09,1.08)+frost*(.43+.74*fres);a=.88;
  }else if(mat==76.){
   c=vec3(1.3,.94,.73)+.16*fres;a=.95;
  }else{
   c=mix(c*1.14,frost,.39+.21*energy)+.67*fres;a=.62;
  }
  color=vec4(c,a);return;
 }
 if(mat>=19.&&mat<22.){
  float row=floor(18.*tile.x);
  vec2 cell=fract(tile.xy*vec2(18.,13.)+vec2(0.,mod(row,2.)*.5))-.5;
  float scale=exp(-abs(length(cell)-.38)*21.);
  float stripe=exp(-abs(L.z-.035-.041*sin(L.x*4.73))*69.);
  vec3 keel=vec3(.061,.241,.423),pearl=vec3(1.,.953,.768);
  float spine=smoothstep(-.125,.136,L.z);
  if(mat==19.){
   vec3 scales=mix(keel,c,.27+.33*noise.g+.26*spine);
   float ripple=.5+.5*cos(L.x*26.+L.z*6.17+noise.a);
   scales*=.68+.34*dim+.18*spine+.095*ripple;
   c=scales+pearl*(.196*scale+.41*stripe+.52*shine+.21*rim);
   c+=vec3(.046,.347,.514)*(1.-spine)*rim;
  }
  if(mat==20.){
   float vein=pow(.5+.5*cos(tile.y*46.+tile.x*2.),6.);
   c=mix(mix(c,keel,.293+.26*tile.x),pearl,.24*rim+.26*vein);
   c+=.13*vec3(.294,.678,.958)*spine;
  }
  if(mat==21.)c=mix(c,pearl,.643)*1.35;
  c+=.18*sheen;
 }else if(mat==1.)c*=1.19+.09*sin(clock*3.+L.y*1.67);
 else if(mat==2.)c=c*dim+vec3(.34,.59,.71)*(.54*rim+.32*sheen+.64*shine)+.08*noise.g;
 else if(mat==3.){
  c=c*(.49+.24*n.z+.23*noise.r+.33*sheen)+.72*rim+.53*shine;
  c+=pow(abs(sin(13.*L.z+7.*L.x+noise.b)),36.)*vec3(.24,.45,.48);
 }else if(mat==4.){
  float seam=smoothstep(.911,.962,.5+.5*cos(27.*L.z+2.*noise.g));
  c*=dim*(.34+.53*noise.r+.34*noise.b);
  c+=vec3(.421,.359,.31)*sheen*.19+vec3(.22,.58,.81)*rim*.39+vec3(.026,.21,.22)*seam;
 }else if(mat==5.)c=c*(.49+.68*n.z+.38*noise.g)+.06*rim;
 else if(mat>=6.&&mat<16.){
  // The whale has fluted baleen folds, a bioluminescent lateral stripe,
  // star-like rosettes and radiant leading edges on both pectoral fins.
  vec3 pearl=vec3(.84,.916,.991),teal=vec3(.234,.957,1.),white=vec3(1.,.928,.691);
  float swirl=sin(17.*L.x+3.*noise.r+L.z*22.);
  float wave=sin(31.*L.x+58.*L.y-1.57*clock);
  float border=1.-smoothstep(.009,.076,min(tile.y,1.-tile.y));
  float edge=1.-smoothstep(.015,.036,tile.x);
  float belly=smoothstep(.011,.058,-L.z+.011*swirl);
  float line=pow(sat(1.-abs(L.z+.041+.025*sin(5.*L.x))/.038),3.);
  float groove=smoothstep(.41,.92,.5+.5*cos(tile.y*226.19+.21*L.x));
  float rosette=pow(smoothstep(.55,.94,noise.b),5.)*(.41+.5*wave);
  vec3 dark=mix(vec3(.031,.063,.202),c,.25+.58*noise.r+.12*wave);
  c=mix(dark,pearl*(.63+.32*groove),belly)*(.77+.29*dim);
  c+=.28*sheen*pearl+teal*(.47*rim+.49*line)+.32*shine;
  c+=mix(white,teal,.5+.5*wave)*rosette*(1.-belly);
  if(mat==6.){
   vec4 tide=texture(storm,L*2.96+noise.gbr*.12);
   vec3 speck=fract(L*39.)-.5;
   float point=max(.0,1.-6.*dot(speck,speck))*smoothstep(.51,.738,tide.b);
   float ridge=abs(tide.g-.453+.052*swirl);
   c+=((.39*point+.119*exp(-ridge*179.))*white+.11*tide.a*teal)*(1.-belly);
  }
  if(mat==9.||mat==10.||mat==11.)c=mix(dark*(.71+.31*swirl)+.39*rim,teal,border*.85+edge*.12);
  if(mat==12.)c=vec3(.004,.017,.065)+.21*rim+.17*sheen;
  if(mat==13.)c=white;
  if(mat==14.)c=teal;
  if(mat==15.)c=vec3(.813,.53,.236)*(.56+.42*n.z)+.31*rim;
 }else if(mat==16.){
  vec4 strata=texture(storm,P*.093+vec3(.473,0.,.141));
  float shelf=P.z*.87+cos(P.x*.13+P.y*.11)+strata.r*.86;
  float band=.36*cos(shelf*2.53)+.14*sin(shelf*8.13)+.29*sin(shelf*.74);
  c=c*(.872+band*.61+.329*noise.g)+vec3(.13,.063,.042)*smoothstep(.914,1.,cos(shelf*5.26));
  c*=vec3(.21,.174,.293)+max(0.,dot(n,normalize(vec3(.847,-.292,.427))))*vec3(.839,.778,.57)+.186;
  c+=vec3(.078,.024,.013)*strata.r;
  c=mix(c,vec3(.981,.523,.314),1.-exp(-.0074*length(cam-P)));
 }else if(mat==17.){
  vec3 indigo=vec3(.045,.083,.306);
  vec3 glow=c*.714+vec3(.26,.331,.514)*(.217+sheen*.74);
  float refraction=sin(dot(r,vec3(9.,4.,3.))+noise.r*.16);
  c=mix(indigo,glow,.49+.44*refraction)*(.45+.56*dim);
  c+=vec3(.481,.912,1.)*(.739*rim+.623*shine+.06*noise.a);
  vec4 vein=texture(storm,P*.076);
  float f=abs(.498-vein.r*.72-.28*vein.g-.071*noise.b);
  c+=vec3(.047,.416,.641)*exp(-123.*f);
  c+=vec3(.199,.043,.293)*sat(abs(n.y))*(1.-n.z);
  c=mix(c,vec3(.753,.861,.992)*(.51+.51*vein.r),smoothstep(.73,.94,n.z)*.739);
  c=mix(c,vec3(.231,.45,.789),1.-exp(-.0037*length(cam-P)));
 }else if(mat==18.){
  c=c*(.24+.54*dim)+.113*noise.b*vec3(.92,.62,1.);
  c+=vec3(.084,.437,.627)*(.61*sheen+.66*rim)+.47*shine;
  c+=vec3(.117,.453,.417)*.43*smoothstep(.959,.97,cos(64.*L.z));
 }else c*=dim*(.76+.38*noise.g)+.067*noise.b;
 float fog=smoothstep(121.,432.,length(cam-P))*(1.-mood*.82);
 c=mix(c,mix(vec3(.504,.528,.833),vec3(.046,.028,.113),mood),fog);
 if(surfaceWorld==2.&&mat!=16.)c=mix(c,vec3(.971,.497,.292),smoothstep(29.,147.,length(P-cam))*.918);
 color=vec4(c,1.);
}`;
export function gridMesh(){
 const v=[],i=[];
 function grid(n,m,fn,style=0,flat=false){
  const first=v.length/9,g=[];
  for(let j=0;j<=n;j++){
   const row=[];for(let k=0;k<=m;k++)row.push(fn(j/n,k/m,j,k));g.push(row)
  }
  for(let j=0;j<=n;j++)for(let k=0;k<=m;k++){
   const a=sub(g[Math.min(n,j+1)][k],g[Math.max(0,j-1)][k]);
   const b=sub(g[j][Math.min(m,k+1)],g[j][Math.max(0,k-1)]);
   const normal=norm(cross(a,b));
   v.push(...g[j][k],...normal,j/n,k/m,style);
   if(j*k){
    const id=first+j*(m+1)+k;
    i.push(id-m-2,id-1,id,id-m-2,id,id-m-1)
   }
  }
 }
 function ellipsoid(o,s,style=0,n=10,m=16){
  grid(n,m,(u,v)=>{
   const a=PI*(u-.5)*.9998;
   return add(o,[s[0]*cos(a)*cos(TAU*v),s[1]*cos(a)*sin(TAU*v),s[2]*sin(a)])
  },style)
 }
 function path(n,m,fn,w,style){
  grid(n,m,(u,v)=>{
   const point=fn(u),d=norm(sub(fn(Math.min(1,u+.003)),fn(Math.max(0,u-.003))));
   const a=norm(cross(d,abs(d[2])<.93?up:[1,0,0])),b=cross(d,a);
   const r=typeof w==='function'?w(u):w;
   return add(add(point,a,r*cos(v*TAU)),b,r*sin(v*TAU))
  },style)
 }
 return {v,i,grid,path,ellipsoid}
}
function form(name,small){
 const g=gridMesh(),{grid,path,ellipsoid}=g;
 const count=small?12:20;
 if(name==='oval')ellipsoid([0,0,0],[1,1,1],0,small?7:12,count);
 else if(name==='rock'){
  const n=small?6:8;
  grid(n,n*2,(u,v,j,k)=>{
   const a=(u-.5)*PI*.99987,w=TAU*v;
   const h=(cos(18.1*j+31.74*(k%(n*2)))+cos(3*w+u*3))*.094+1;
   return [cos(w)*cos(a)*h,sin(w)*cos(a)*h,sin(a)*h]
  });
 }else if(name==='box'){
  for(let j=0;j<3;j++)for(let sign of [1,-1])grid(1,1,(u,v)=>{
   const q=[];q[j]=sign;q[(j+1)%3]=u*2-1;q[(j+2)%3]=v*2-1;return q
  })
 }else if(name==='ring'||name==='halo'){
  path(small?44:72,small?5:8,t=>[cos(t*TAU),sin(t*TAU),0],name==='ring'?.068:.017,0)
 }else if(name==='whale')whale(g,small);
 else {
  let crystal=name==='spire';
  const segments=crystal?6:count;
  const profile=crystal?[[-1,.001],[-.66,.872],[.57,1],[1,.001]]:
    name==='cone'?[[-1,.001],[-1,1],[1,.001]]:
    name==='isle'?[[-1,.001],[-.86,.22],[-.32,.75],[.22,.96],[.81,1],[1,.94],[1,.001]]:
    [[-1,.001],[-1,1],[1,1],[1,.001]];
  for(let j=1;j<profile.length;j++){
   const [z0,r0]=profile[j-1],[z1,r1]=profile[j];
   const loop=(u,v)=>{
    const a=TAU*v,r=mix(r0,r1,u)*(name==='isle'?1+.096*sin(a*8)+.063*sin(a*3):1);
    return [cos(a)*r,sin(a)*r,mix(z0,z1,u)]
   };
   if(crystal)for(let k=0;k<segments;k++)grid(1,1,(u,v)=>loop(u,(k+v)/segments));
   else grid(1,segments,loop)
  }
 }
 return g
}
function whale(g,small){
 const {grid,ellipsoid,path}=g;
 const body=(u,v)=>{
  const x=.747-u*1.56;
  const r=.23*sqrt(Math.max(.000021,1-(2*u-1)**2))*(1.26-.85*u+.187*cos(u*PI));
  const a=v*TAU;
  return [x,r*cos(a),.811*r*sin(a)-.039*u+.016*cos(2.6*u)]
 };
 grid(small?32:56,small?28:51,body,6);
 for(const s of [-1,1]){
  // Long, arched pectorals, not a rotation of the caudal planes.
  for(let k of [-1,1])grid(small?18:31,8,(u,v)=>[
   .261-.207*v-.703*u*u+.119*sin(u*PI)+.207*v*u,
   s*(.106+.657*u+.049*sin(PI*v)*sin(PI*u)),
   -.029-.205*sin(PI*.857*u)-.011*sin(v*12.)*u+.021*k*sin(PI*v)*(1-u)+.025*(v-.5)*pow2(u)],9);
  grid(21,8,(u,v)=>[-.697-.329*u-.29*v*(1-u)+.063*sin(u*PI*1.56),
   s*(.036+.434*u-.05*(1-v)*sin(PI*u)),.042*sin(u*4.2)-.06-.071*u*u+.047*sin(v*3.3)],10);
  path(22,6,t=>[.689-.371*t,s*(.097+.134*sin(1.87*t)),-.048-.009*cos(PI*t)],.009,12);
  ellipsoid([.407,s*.222,-.027],[.04,.021,.034],15);
  ellipsoid([.411,s*.231,-.025],[.035,.017,.03],12);
  ellipsoid([.414,s*.242,-.024],[.022,.009,.018],14);
  ellipsoid([.42,s*.251,-.019],[.011,.005,.01],13);
  for(let j=0;j<7;j++){
   const u=.224+.061*j;
   const o=body(u,(s<0?.5:0)+s*(.036+.024*sin(j*1.52)));
   ellipsoid(o,[.009+.004*cos(j),.006,.008],j===2?13:14,5,7)
  }
  for(let j=0;j<3;j++)path(26,5,u=>{
   const v=s===1?.056+.021*j:.444-.021*j;
   return body(.29+u*.6,v+s*.029*sin(4.33*u+.061*j))
  },u=>.0038*(1.-.73*u),j===1?13:14);
  for(let j=0;j<2;j++)path(21,5,u=>[-.83-.6*u,s*(.13+.11*j+.122*sin(3.*u)),.051*sin(5.7*u+j)-.093],u=>.0048*(1-.93*u),j?14:13)
 }
 grid(14,11,(u,v)=>[-.227-.22*v-.139*u,.016*cos(PI*v)*sin(PI*u),.069+u*(.113+.09*(1.-v))+.053*sin(v*PI)],11);
 for(let j=0;j<9;j++){
  let x=.309-.093*j;
  path(19,5,u=>{
   const q=(.747-x+.042*sin(u*PI))/1.56;
   const p=body(q,.25+.14*(u-.5));
   return [p[0],p[1]*1.006,p[2]+.0012]
  },u=>.0005+.0027*sin(u*PI),j%3===0?13:15)
 }
}
const pow2=x=>x*x;
const neutral=[1,0,0,0,1,0,0,0,1];
const swatches=new Map();
function swatch(s){if(typeof s!=='string')return s;if(!swatches.has(s))swatches.set(s,rgb(s));return swatches.get(s)}
export class Gallery{
 constructor(gl,program,low){
  this.gl=gl;this.low=low;this.pr=program(gl,vs,fs,false,true);this.forms=new Map();
  this.bytes=0;this.calls=this.tris=0
 }
 prime(name,source){
  if(this.forms.has(name))return this.forms.get(name);
  const {gl}=this,{v,i}=source||form(name,this.low),vao=gl.createVertexArray();
  gl.bindVertexArray(vao);
  const write=(target,values,mode)=>{
   const buf=gl.createBuffer();gl.bindBuffer(target,buf);gl.bufferData(target,values,mode);return buf
  };
  const attr=(id,n,stride,offset,stream=false)=>{
   gl.enableVertexAttribArray(id);gl.vertexAttribPointer(id,n,gl.FLOAT,false,4*stride,4*offset);
   if(stream)gl.vertexAttribDivisor(id,1)
  };
  const vertices=write(gl.ARRAY_BUFFER,new Float32Array(v),gl.STATIC_DRAW);
  const indices=write(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(i),gl.STATIC_DRAW);
  attr(0,3,9,0);attr(1,3,9,3);attr(2,3,9,6);
  const crystal=name==='auroraKoi'||name==='sailRay'||name==='railSpray'||name==='blownFoam'||name==='brine'||name==='entryCrown';
  const length=crystal?24:name==='whale'?4:512;
  const buf=write(gl.ARRAY_BUFFER,64*length,gl.DYNAMIC_DRAW);
  for(let j=0;j<5;j++)attr(3+j,j===4?4:3,16,j*3,true);
  gl.bindVertexArray(null);
  const q={n:0,index:i.length,vertices,indices,buf,vao,crystal,stream:new Float32Array(16*length)};
  this.bytes+=v.length*4+i.length*2+64*length;
  this.forms.set(name,q);return q
 }
 put(name,o,scale,color,kind=0,frame=neutral){
  const b=this.prime(name);
  if(b.n*16>=b.stream.length){
   const s=new Float32Array(b.stream.length*2);s.set(b.stream);b.stream=s;
   const {gl}=this;gl.bindBuffer(gl.ARRAY_BUFFER,b.buf);gl.bufferData(gl.ARRAY_BUFFER,s.byteLength,gl.DYNAMIC_DRAW);
   this.bytes+=s.byteLength/2
  }
  const v=b.stream,c=swatch(color),j=b.n++*16;
  for(let k=0;k<9;k++)v[j+k]=frame[k]*(typeof scale==='number'?scale:scale[Math.floor(k/3)]);
  v.set(o,j+9);v.set(c,j+12);v[j+15]=kind
 }
 rod(a,b,r,c,m=2,profile='drum'){
  const d=sub(b,a),len=hypot(...d);
  if(len<.001)return;
  const axis=norm(d),right=norm(cross(axis,abs(axis[2])>.9?[1,0,0]:up));
  this.put(profile,spot(a,b,.5),[r,r,.5*len],c,m,[...right,...cross(axis,right),...axis])
 }
 draw(view,vp,t,dark=1,world=0,keep=false){
  const {gl,pr}=this,u=pr.u;
  gl.useProgram(pr.p);
  if(!pr.bound){gl.uniform1i(u.storm,4);pr.bound=true}
  gl.uniformMatrix4fv(u.vp,false,vp);gl.uniform3fv(u.cam,view.eye);
  gl.uniform1f(u.clock,t);gl.uniform1f(u.mood,dark);gl.uniform1f(u.surfaceWorld,world);
  this.calls=this.tris=0;
  for(let b of this.forms.values()){
   if(!b.n)continue;
   gl.bindVertexArray(b.vao);gl.bindBuffer(gl.ARRAY_BUFFER,b.buf);
   gl.bufferSubData(gl.ARRAY_BUFFER,0,b.stream,0,b.n*16);
   if(b.crystal){
    gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
    gl.depthMask(false)
   }
   gl.drawElementsInstanced(gl.TRIANGLES,b.index,gl.UNSIGNED_SHORT,0,b.n);
   if(b.crystal){gl.depthMask(true);gl.disable(gl.BLEND)}
   this.calls++;this.tris+=b.index*b.n/3;
   if(!keep)b.n=0
  }
  gl.bindVertexArray(null)
 }
}
