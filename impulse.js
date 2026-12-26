// A tracer follows the shot already resolved by Nova. All edges, soft
// volumes and luminous facets share the game's existing additive buffer.
import {add,norm,cross,dot,sat,mix,TAU} from './numbers.js?build=150';
const {sin,cos,sqrt,abs,min,max,PI}=Math;
const heat=[1,.235,.018],gold=[1,.594,.045],sun=[1,.915,.57],ion=[.005,.815,1],cobalt=[.004,.139,1],white=[.821,.992,1];
const petal=[1,.008,.244],pink=[1,.113,.71],plum=[.39,.006,1],lilac=[.732,.182,1],pearl=[1,.663,1],mint=[.11,1,.891];
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
const lrp=(a,b,k)=>[mix(a[0],b[0],k),mix(a[1],b[1],k),mix(a[2],b[2],k)];
const vec=(a,x,b,y)=>[a[0]*x+b[0]*y,a[1]*x+b[1]*y,a[2]*x+b[2]*y];
const rnd=i=>{let x=Math.sin(i*1.715+4.331)*43758.545;return x-Math.floor(x)};
const wave=x=>sin(PI*sat(x)),sqr=x=>x*x;
function face(f,a,b,c,col,energy,u=.21,v=.89,w=.43){
 if(energy<.003)return;
 f.vertex(a,u,0,col,energy);f.vertex(b,v,0,col,energy);f.vertex(c,w,0,col,energy)
}
function glow(f,a,b,r,c,e,width=r){
 f.line(a,b,r*3.45,c,e*.19,width*3.45);f.line(a,b,r,c,e,width)
}
function flash(f,p,r,ink,flame,v){
 f.spot(p,r,ink,.42*v);f.spot(p,r*.48,flame,.62*v);
 f.spot(p,r*.161,white,1.18*v);
 f.spot(p,r*1.58,flame,.86*v,.023*r)
}
// The primary weapon uses a straight, white-hot arc accelerated through
// three coaxial rails. The visible compression front advances to the hit.
function rail(f,b,o,r,u,L,D,h,k,amp,low){
 const axis=b.axis,A=b.origin,front=sat(b.age/(b.fast?.084:.124)),pulse=1-sat(b.age/(b.fast?.19:.46+.15*h));
 const m=sat(L*.26,.15,1)*(.72+.36*h);
 const B=lrp(A,o,front),hot=amp*(.38+.62*pulse);
 flash(f,A,m*(.84+h*.22),ion,gold,pulse);
 f.line(A,B,m*.3,cobalt,.38*amp,D*.039);
 glow(f,A,B,.077*m,ion,amp*.88,D*.011);
 f.line(A,B,.025*m,sun,amp,D*.0043);
 if(front<1){
  flash(f,B,.25+D*(.165+.14*front),cobalt,sun,amp);
  const prev=lrp(A,o,Math.max(0,front-.29));
  f.line(prev,B,.042*m,gold,1.24*amp,D*.045)
 }
 for(let i=0;i<3;i++){
  const th=(i/3+b.id*.084)*TAU,spoke=vec(r,cos(th),u,sin(th));
  let last=A;
  for(let j=1;j<=8;j++){
   const a=j/8*front;
   const profile=wave(a)*(.8+.26*sin(a*PI*5-10*k));
   const q=add(lrp(A,o,a),spoke,profile*D*.133);
   glow(f,last,q,m*(.018+.083*a),i===1?ion:gold,amp*(j%3===0?.43:.93));
   last=q
  }
  const s=.5*front,pt=add(lrp(A,o,s),spoke,wave(s)*D*.142);
  f.spot(pt,D*.025,ion,amp*.6);
  if(!low||i===0){
   const recoil=sat(1-3.7*k);
   for(let j=0;j<4;j++){
    const a=th+j*TAU/12,dir=vec(r,cos(a),u,sin(a));
    const edge=add(add(A,axis,.41*m),dir,m*(.58+.34*rnd(j+5*i)));
    f.line(A,edge,.061*m,j%2?ion:heat,recoil,.002)
   }
  }
 }
 for(let i=0;i<3;i++){
  const s=(front*.78+i/3)%1;
  if(s>front||s<.05)continue;
  const centre=lrp(A,o,s),radius=(.12+s*D*.26)*wave(s);
  for(let j=0;j<3;j++){
   const v=j*TAU/3+i*.36+b.id*.23+k*2.6;
   f.loop(centre,radius,r,u,.011+.007*radius,i===2?sun:ion,hot*.9,v,1.38,0,low?4:8)
  }
 }
}
function corona(f,b,o,r,u,D,h,k,t,light,low){
 const axis=b.axis,phase=b.id*.745+(.26+k)*.38,burst=1-(1-sat(k*1.82))**3;
 const R=D*(.076+.924*burst),energy=light*(.76+.24*h);
 const dir=a=>vec(r,cos(a),u,sin(a));
 const sharp=sat(1-k*2.6);
 f.spot(o,R*1.49,cobalt,.32*energy);
 f.spot(o,R*.68,heat,.30*energy);
 flash(f,o,D*(.21+.29*sharp),heat,sun,energy);
 f.spot(o,D*(1.52+.48*sharp),ion,.72*energy,D*.018);
 f.spot(o,D*.007,sun,.87*energy,D*(.6+.84*sharp));
 // Floating hexagonal plates, broken rims and counter-rotating bearings.
 const hex=i=>add(o,dir(i*TAU/6+phase),R);
 for(let i=0;i<6;i++){
  const a=hex(i),z=hex(i+1),q=lrp(a,z,.5),flank=norm(sub(q,o));
  const b0=lrp(a,z,.055),b1=lrp(a,z,.945);
  const core=lrp(o,q,.51);
  face(f,b0,core,b1,i%2?ion:cobalt,.25*energy,.44,1,.2);
  glow(f,b0,b1,D*.016,ion,1.36*energy);
  glow(f,lrp(o,b0,.941),lrp(o,b1,.941),D*.007,white,.82*energy);
  const outside=add(q,flank,R*.174);
  const foot=lrp(o,q,1.074);
  face(f,lrp(b0,q,.32),outside,foot,heat,.85*energy,.12,.14,.65);
  face(f,lrp(b1,q,.32),outside,foot,gold,.85*energy,.12,.14,.65);
  f.spot(outside,D*.117,heat,.91*energy);
  f.spot(outside,D*.039,sun,1.22*energy);
  glow(f,lrp(b0,q,.43),outside,R*.011,gold,1.18*energy,R*.029);
  glow(f,outside,lrp(q,b1,.57),R*.029,gold,1.18*energy,R*.011);
  const th=i*TAU/6+phase,spoke=dir(th);
  const spike=add(add(o,spoke,R*(1.15+.52*(i%2)+sharp*.41)),axis,-R*.12);
  f.line(lrp(o,a,.54),spike,D*.041,i%2?heat:ion,energy,0);
  f.line(a,spike,D*.015,sun,energy,0);
  f.spot(a,D*.098,ion,1.16*energy);
  f.loop(o,R*(.687-.19*k),r,u,D*.034,heat,1.19*energy,th-.37-k*2.16,.74,0,low?5:9);
  f.loop(o,R*(1.138+.16*k),r,u,D*.016,gold,1.2*energy,th-.31+k*.98,.54,0,low?5:9);
  for(let j=0;j<(low?3:6);j++){
   const v=dir(th+j*.082-.26+k*.98);
   f.line(add(o,v,R*1.082),add(o,v,R*(j===0?.85:1.025)),D*.008,ion,energy,.001)
  }
 }
 // Forked electric filaments run from the hot core to the metal rim.
 for(let i=0;i<(low?3:6);i++){
  const v=dir(phase+i*TAU/(low?3:6)),normal=cross(axis,v);
  let old=o;
  for(let j=1;j<=8;j++){
   const s=j/8,off=(rnd(87*i+2*j+b.id*17)-.5)*.27*wave(s);
   const pt=add(add(o,v,R*s),normal,R*off);
   glow(f,old,pt,D*.011,ion,energy*(1-.33*s));
   if(j===4)f.line(pt,add(add(pt,v,R*.29),normal,-R*.18),D*.009,white,.81*energy,0);
   old=pt
  }
 }
}
// Each muzzle has its own curve. The two meet exactly at the one impact.
function silk(f,b,o,r,u,L,D,h,k,amp,low){
 const front=sat(b.age/(b.fast?.088:.145)),m=sat(L*.21,.13,1)*(.82+h*.32);
 const count=b.second?2:1,loops=low?16:26;
 for(let strand=0;strand<count;strand++){
  const side=(strand||b.barrel)?-1:1,a=strand?b.second:b.origin;
  const flame=side===1?petal:lilac,edge=side===1?pink:plum;
  const line=s=>{
   const amp=wave(s),theta=TAU*s*1.12-3.2*k;
   const bow=side*amp*D;
   const dx=(.24+.24*sin(theta))*bow,dy=.24*cos(theta)*bow;
   return add(lrp(a,o,s),vec(r,dx,u,dy))
  };
  flash(f,a,m*.66,edge,flame,amp*.8);
  let last=a,prev=a;
  for(let j=1;j<=loops;j++){
   const s=front*j/loops,at=line(s),width=m*(.059+s*.162)*(.97+.21*cos(34*s+k*21));
   const angle=18*s-12*k;
   const inner=add(at,vec(r,cos(angle),u,sin(angle)),side*D*.077*wave(s));
   glow(f,last,at,width,flame,amp);
   f.line(last,at,width*.34,pearl,.85*amp);
   f.line(prev,inner,.17*width,j%5?edge:mint,amp,.68*width);
   if(j%3===0){
    f.spot(inner,width*1.31,j%2?pink:mint,amp);
    face(f,prev,last,inner,edge,.31*amp)
   }
   last=at;prev=inner
  }
  if(front<1)flash(f,last,.17+front*D*.24,plum,flame,amp);
 }
}
// Wing veins share their leading points with the translucent membrane.
// The angle and span change with age so the tips fold in depth and release.
const topWing=[[.0,.0],[.25,.46],[.8,.98],[1.24,.89],[1.13,.32],[.93,.045],[.065,-.025]];
const tailWing=[[.015,.01],[.34,.03],[1.,.1],[.85,-.28],[.71,-.53],[.44,-.85],[.18,-.58],[.065,-.22],[.028,.01]];
function butterfly(f,b,o,r,u,D,h,k,t,energy,low){
 const sweep=1-(1-sat(k*1.73))**3;
 const R=D*(.14+.95*sweep),beat=Math.sin(k*10.4+.5),tilt=.093*cos(k*4.0+b.id*.73);
 const axis=b.axis,span=.91+.105*beat,ink=energy*(.84+h*.16);
 f.spot(o,R*1.51,plum,.256*ink,R*.93);
 f.spot(o,R*.52,petal,.26*ink,R*.88);
 for(const side of [-1,1]){
  const loc=(x,y)=>add(add(o,vec(r,side*x*span-tilt*y,u,y+side*x*tilt),R),axis,-R*(.116+.28*(.38+.62*beat*beat))*x*x);
  for(let pair=0;pair<2;pair++){
   const controls=pair?tailWing:topWing;
   const edges=controls.length-1;
   const path=t=>{
    const index=Math.min(Math.floor(t*edges),edges-1),d=t*edges-index;
    const a=controls[Math.max(0,index-1)],b=controls[index],c=controls[index+1],e=controls[Math.min(index+2,edges)];
    const cat=i=>b[i]+.5*d*(c[i]-a[i]+d*(2*a[i]-5*b[i]+4*c[i]-e[i]+d*(3*(b[i]-c[i])+e[i]-a[i])));
    return loc(cat(0),cat(1))
   };
   let prev=path(0),n=low?edges*2:edges*4;
   const joint=loc(.17,pair?-.074:.112);
   for(let j=1;j<=n;j++){
    const x=j/n,outline=path(x),tint=pair?lilac:x<.42?pink:petal;
    face(f,joint,outline,prev,pair?plum:petal,(.26+.2*wave(x))*ink,.89,.21,.21);
    glow(f,prev,outline,D*(.016+.014*wave(x)),tint,1.25*ink);
    f.line(prev,outline,D*.0063,pearl,ink);
    const rim=lrp(joint,outline,.78),prior=lrp(joint,prev,.78);
    f.line(rim,prior,D*.0125,pair?pink:lilac,ink);
    if(j%(low?3:4)===0&&x>.13&&x<.9){
     const root=lrp(joint,outline,.074);
     const fork=lrp(lrp(joint,prev,.48),root,.12);
     f.line(root,fork,R*.0086,pink,ink*.89,R*.019);
     f.line(fork,outline,R*.019,pair?pink:pearl,.94*ink,0);
     f.spot(lrp(joint,outline,.875),D*.025,mint,.91*energy)
    }
    prev=outline
   }
   const bright=path(pair?.625:.5);
   f.spot(bright,R*.137,pink,.65*energy);
   f.spot(bright,R*.066,pearl,energy);
   if(!pair)f.spot(bright,R*.23,pearl,energy,R*.009)
  }
  let old=o;
  for(let i=1;i<=11;i++){
   const a=i/11,p=loc(.28*a*a,.78*a);
   f.line(old,p,.011*D,pearl,energy*(1-.52*a));old=p
  }
  f.spot(old,.048*D,pink,ink);
  const base=loc(.53,-.64);
  f.line(base,loc(.82,-1.15),.027*D,plum,.9*ink,0);
  f.line(loc(0,.37),loc(.109,0),.018*D,pearl,energy);
  f.line(loc(0,-.39),loc(.109,0),.018*D,pink,energy)
 }
 flash(f,o,D*(.23+.25*sat(1-k*3)),petal,pearl,.92*energy);
 f.spot(o,R*.024,pearl,energy,R*.87)
}
function debris(f,b,o,r,u,D,h,k,energy,low){
 const spark=b.dual?[plum,pink,pearl,petal,lilac,mint]:[gold,ion,sun,heat,ion,white];
 const n=low?b.fast?15:27:b.fast?31:54+Math.floor(18*h);
 for(let i=0;i<n;i++){
  const t=i*2.399963+b.id*1.79,scale=rnd(i+19*b.id);
  const axis=add(vec(r,cos(t),u,sin(t)),b.axis,-.06-.6*scale);
  const tick=sat(k*(1+scale*.61)),e=energy*(1-tick)*1.25;
  if(e<.012)continue;
  const radius=(.36+rnd(i+33)*1.73)*D*(1-sqr(1-tick));
  const a=add(add(o,axis,radius),u,-D*.43*tick*tick),width=D*(.007+.021*scale);
  const z=add(a,axis,-min(radius,D*(.09+.24*scale)*(1-tick)));
  const c=spark[i%6];f.line(a,z,width,c,e,0);
  if(i%2===0){
   f.spot(a,width*3.77,c,.61*e);
   f.spot(a,width*.92,white,1.13*e)
  }
  if(i%3===0){
   const q=vec(r,sin(t+tick*5),u,-cos(t+tick*5));
   const wing=add(a,q,width*2.72);
   face(f,a,wing,z,c,e,.35,.18,.79);
   if(b.dual)face(f,a,z,add(a,q,-width*2.72),pearl,e,.22,.66,.29)
  }
 }
}
export function impulse(f,b,t,low){
 if(!b.origin)return;
 const L=Math.hypot(...sub(b.point,b.origin)),h=b.power,k=sat(b.age/b.life);
 if(L<.035||k>=1)return;
 const n=b.axis;
 let u=norm(cross(n,b.right));
 if(dot(u,u)<.9)u=norm(cross(n,abs(n[2])<.93?[0,0,1]:[0,1,0]));
 const r=norm(cross(u,n));
 // Pull thin sheets just off the struck surface. Never alter gameplay rays.
 const D=sat(L*(b.fast?.205:.21+.066*h),.18,22.8)*(b.spider?.84:1);
 const o=add(b.point,n,-min(1.35,.046*L));
 const a=sat(1-b.age/(b.fast?.244:.358+h*.34));
 if(a>0)(b.dual?silk:rail)(f,b,o,r,u,L,D,h,k,a,low);
 const delay=b.fast?.04:.054;
 if(b.age<delay)return;
 const q=sat((b.age-delay)/(b.life-delay));
 const bright=(1-q)**(b.fast?1.25:1.47)*(b.spider?.79:1)*sat((b.age-delay)/.033);
 if(bright<.012)return;
 (b.dual?butterfly:corona)(f,b,o,r,u,D,h,q,t,bright,low);
 debris(f,b,o,r,u,D,h,q,bright,low)
}
