// Directed travel. Position and velocity are C1 through the actual Twin Nexus.
// The upper levels are distance-compressed. Altitude is the story altitude,
// while the renderer stays within a few kilometres of the district origin.
import {mountPose,spot,sub,up} from './fins.js?build=150';
import {add,mix,norm,sat} from './numbers.js?build=150';
import {ramp,shot,ride,blendCamera,turn} from './cinema.js?build=150';
const {sin,cos,atan2,PI,hypot}=Math;
export const duration=63.6;
export const anchor=[45,1480,906];
export const earth=[74,-387,-169],earthRadius=124;
export const beats=[0,12.5,19.1,27.4,35.84,43.6,50.3,58.7,duration];
const altitude=[205,200,500,1000,2000,3000,5000,5840,5900];
export function sample(keys,t){
 let j=1;while(j<keys.length-1&&t>keys[j][0])j++;
 const [a,p,v]=keys[j-1],[b,q,w]=keys[j];
 const s=sat((t-a)/(b-a)),c=s*s*(3-2*s);
 return p.map((x,i)=>mix(x,q[i],c)+(b-a)*s*(1-s)*((1-s)*v[i]-s*w[i]))
}
const knots=[
 [4.12,[-61,-132,149],[11,19,-31]],
 [5.95,[-47,-100,58],[2.4,13,-51]],
 [6.7,[-46,-90,23],[0,14,-32]],
 [7.42,[-46,-78.9,8.87],[0,17,-5]],
 [7.92,[-46,-70,7.95],[0,19,.1]],
 [8.47,[-46,-59.76,8.28],[0,17,2.12]],
 [9.14,[-46,-49.76,16.55],[0,11,26]],
 [10.06,[-46,-42.23,61.8],[0,8,61]],
 [12.5,[-53,6,200],[-2,26,40]],
 [14.4,[-50,63,257],[9,33,16]],
 [15.52,[-34,102,272],[4,34,13]],
 [17.2,[-62,159,304],[-11,31,24]],
 [19.1,[-78,216,357],[-6,30,25]],
 [21.63,[-78,292,394],[6,29,3]],
 [24.3,[-55,372,397],[9,28,.3]],
 [27.4,[-28,453,431],[12,28,26]],
 [29.86,[-8,521,464],[4,28,1.1]],
 [33.17,[-13,618,467],[-4,32,1.4]],
 [35.84,[-11,701,482],[9,33,14]],
 [37.83,[28,769,527],[15,37,24]],
 [40.38,[12,861,604],[-16,34,31]],
 [43.6,[-2,975,697],[5,35,24]],
 [47.59,[23,1099,772],[6,30,14]],
 [50.3,[35,1172,820],[4,27,19]],
 [55.23,[45,1316,879],[0,28,6]],
 [58.7,[47,1408,898],[0,24,4]],
 [duration,anchor,[0,0,0]]
];
export const pathPoint=t=>sample(knots,t);
const delta=(track,t)=>sub(track(t+.01),track(t-.01));
const spread=(phase,t,span)=>sin(PI*sat((t-phase)/span))**2;
export function orbitView(asp,amount=1){
 return mix(1,1+.95*ramp(.97,.38,asp),amount)
}
export class Course{
 constructor(start,initial){
  this.start=start;this.initial=initial;this.now=0;
  const a=start.at,b=knots[0][1],v=start.axis(0),d=hypot(...sub(b,a));
  this.distant=d>241;
  const c=add(add(a,v,23),up,-9);
  const arc=sub([-71,-142,167],c);
  this.swoop=atan2(arc[1],arc[0]);
  // Leave through a cloud if the rescue happened in a remote procedural ward.
  this.incoming=[[0,a,[.25*v[0],.25*v[1],.25*v[2]]],[1.24,c,add(v.map(x=>x*25),up,-15)],...knots];
  this.after=t=>t>=4.12?pathPoint(t):sample([[1.23,[-98,-176,196],[-1,8,-5]],knots[0]],t);
  this.track=t=>t<2.12&&this.distant?add(add(a,v,14.98*t*t),up,-5*t*t):
    this.distant?this.after(t):t>=4.12?pathPoint(t):sample(this.incoming,t);
 }
 pose(t){
  const {start:a,track}=this;
  const at=track(t),dir=delta(track,Math.min(t,duration-.014));
  let yaw=atan2(dir[1],dir[0]),pitch=atan2(dir[2],hypot(dir[0],dir[1]));
  if(t<4.12){
   const bending=turn(a.yaw,this.swoop,ramp(.55,2.06,t));
   const byCloud=t<2.12?a.yaw:atan2(19,11);
   yaw=this.distant?byCloud:turn(bending,atan2(19,11),ramp(2.4,4.12,t));
   pitch=mix(a.pitch,-.46,ramp(0,1.31,t))-.495*ramp(3.13,4.12,t)
  }
  const h=yaw,c=ramp(58,duration,t);
  const nose=turn(h,PI/2-.32,c),inc=mix(mix(a.pitch,pitch,ramp(.0,.91,t)),.03,c);
  const bank=mix(a.bank,0,ramp(0,.51,t))-.36*spread(.11,t,2.58)+.53*spread(1.25,t,3.67)-.17*spread(4,t,2.9)
   -.12*spread(10,t,2)+.33*spread(12.53,t,3.08)-.81*spread(14.72,t,2.46)+.49*spread(16.1,t,2.63)
   +.17*spread(19,t,4)-.24*spread(23.46,t,3.76)+.17*spread(28.4,t,3.28)-.11*spread(32,t,3)
   +.47*spread(34.2,t,4.07)-.61*spread(36.9,t,4.41)+.35*spread(39.5,t,4.51)-.18*spread(50,t,6);
  const stow=ramp(5.6,7.33,t)*(1-ramp(8.54,10.39,t));
  const energy=1.-.935*ramp(58.46,duration,t);
  const fish=mountPose(at,nose,inc,bank,a.t+t,1-.85*stow-.32*c,energy,a.scale);
  fish.mirror=ramp(26.54,28.12,t)*(1-ramp(34.31,36.81,t));return fish
 }
 update(t,p){
  this.now=t;
  const fish=this.fish=this.pose(t);
  ride(p,fish,.63+.37*(1-ramp(2.,5.,t))+.22*spread(6,t,5)+.35*spread(14,t,4)-.58*ramp(48,63,t));
  p.actor.glance=24*spread(12.7,t,5)-22*spread(21.7,t,4)-36*spread(29,t,6)+36*spread(48,t,9);
  const b=this.beat=beats.slice(1,-1).filter(k=>t>=k).length;
  this.altitude=b<1?fish.at[2]:mix(altitude[b],altitude[b+1],(t-beats[b])/(beats[b+1]-beats[b]));
  if(this.distant)this.veil=ramp(1.5,2.08,t)*(1-ramp(2.16,2.87,t));
  this.upper=t>=18.41;
  this.mist=ramp(17.26,18.35,t)*(1-ramp(18.45,20.27,t));
  this.storm=ramp(34.88,36.97,t)*(1-ramp(40.27,43.13,t));
  this.space=ramp(38.02,44,t);
  this.shadow=spread(22.87,t,3.32);
  const flash=t=>ramp(-.11,0,t)*(1-ramp(.014,.54,t));
  this.lightning=flash(t-36.96)*.52+flash(t-37.16)*.21+flash(t-39.05)*.26+flash(t-40.24)*.45;
  this.warp=(this.veil||0)+this.mist;
  this.cast=eclipse(t);return fish
 }
 look(aspect){
  const k=this.fish,t=this.now,u=orbitView(aspect),portrait=ramp(1.42,.39,aspect);
  const shot3=(pos,q,fov=43,w=11)=>shot(pos,q,fov,w,aspect);
  const close=add(k.at,up,1.25);
  if(t<=12.59){
   const past=(this.distant&&t>=2.12?this.after:this.track)(Math.max(0,t-.85));
   const d=sub(past,k.at),back=norm(d);
   const guide=norm(spot(k.axis(0).map(x=>-x),back,ramp(4.12,5.33,t)));
   const follow=add(k.at,guide,sat(hypot(...d),13.38,19.5));
   const orbit=k.point(-10.91,-5.5,4.5);
   const tight=ramp(5.6,7.14,t)*(1.-ramp(8.94,10.76,t));
   const rise=add(follow,up,3.54-.95*tight+1.19*portrait);
   const side=add(rise,k.axis(1),1.89*sin(t*2.)*(1-tight));
   const from=spot(orbit,side,ramp(.46,2.57,t));
   const q=spot(k.point(-.93,0,.84),add(k.at,up,.63),tight);
   const v=shot(from,q,50+12*tight+21*portrait,0,aspect);
   return blendCamera(this.initial?.(aspect),v,ramp(0,1.48,t))
  }
  const pov=(off,target,angle=44,width=11)=>shot3(add(k.at,off),add(k.at,target),angle,width);
  const chase=pov([2.5,-17.4,-6.9],[0,1,1.41],50,10.8);
  if(t<18.4){
   const old=add(k.at,norm(sub(this.track(t-.85),k.at)),19.5);
   const rear=shot(add(add(old,up,3.54+1.19*portrait),k.axis(1),1.89*sin(t*2)),k.point(-.93,0,.84),50+21*portrait,0,aspect);
   const side=pov([-19.18,-11.51+8*ramp(13.7,17,t),.5],[.7,2.61,4.91],53,21.82);
   const through=pov([5.34,-18.95,-5.11],[0,1,1.35],51,12.33);
   return blendCamera(blendCamera(blendCamera(rear,through,ramp(12.59,13.37,t)),side,ramp(13.8,15.38,t)),chase,ramp(16.14,18.4,t))
  }
  const ocean=pov([9.4,-17.,4.26],[-1.16,1.1,1.5],48,14.58);
  if(t<27.4){
   const whale=pov([5.1,-21,-3],[-2.,1.91,8.22],62,22.97);
   return blendCamera(blendCamera(blendCamera(chase,ocean,ramp(18.4,21.07,t)),whale,ramp(21.5,23.63,t)),ocean,ramp(25.82,27.4,t))
  }
  const spires=pov([5.76,-13.38,-6.69],[0,0,5.11],60,12.53);
  const arc=pov([-8.21,-13.81,-1.83],[0,0,1.35],51,12.91);
  if(t<36.21){
   const flank=shot3(k.point(1.28,-6.41,1.29),k.point(.51,-.31,.81),41.3,5.27);
   const q=blendCamera(ocean,flank,ramp(27.4,28.73,t));
   return blendCamera(blendCamera(q,spires,ramp(29.68,31.93,t)),arc,ramp(34.1,36.21,t))
  }
  const across=pov([-18.63,5.68,3.43],[-.26,-.36,.64],46,14.13);
  const drift=pov([-6.74,17.03,4.25],[0,-1.12,.04],48,13.97);
  if(t<43.6){
   const front=blendCamera(arc,across,ramp(37.95,41.27,t));
   return blendCamera(front,drift,ramp(41.29,43.6,t))
  }
  const reveal=ramp(43.6,53.1,t),turning=ramp(57.31,63.6,t);
  // Frame the limb, then retreat sufficiently to show the whole sphere.
  const retreat=pov([-.88,28.4,12.92],[-1.19,-.19,-.43],54*u,4.1);
  const pair=pov([-6.03,15.4,6.36],[.14,.14,.02],53+18*portrait,11.8);
  return blendCamera(blendCamera(drift,retreat,reveal),pair,turning)
 }
}
// A separate visual cast. No AI, projectiles or access to the player's swarm.
function eclipse(t){
 if(t<12.46||t>18.8)return [];
 const out=[];
 for(let i=0;i<4;i++){
  const [when,x,offset,z,size]=[[15.62,12,0,8,2.36],[14.16,-23,3,7,1.6],[16.7,24,12,9,1.5],[17.39,29,15,8,2.03]][i];
  const a=pathPoint(when),age=t-when+1.96,c=ramp(.24,1.59,age);
  const pos=add(a,[x,offset,z+58*(1-c)-2.96*spread(1.58,age,.95)]);
  out.push({k:i%3,id:i+61,pos,top:pos[2]+43,target:pos,age,heading:x>0?PI:0,slide:c,death:0,hurt:0,phase:i*2.47,tell:0,lifting:0,arc:i%2?1:-1,size,max:6,hp:6})
 }
 return out
}
