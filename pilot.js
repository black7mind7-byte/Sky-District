import {perform} from './cinema.js?build=150';
import {basis,mix,ease,rad,angle,TAU,sat} from './numbers.js?build=150';
function pivot(x,y,z,pitch,yaw,bank,off=0){
 const r=basis(yaw*rad,pitch*rad,bank*rad),a=new Float32Array(16);
 for(let k=0;k<3;k++){
  a[k]=r[k];a[k+4]=r[k+3];a[k+8]=r[k+6];
  a[k+12]=[x,y,z+off][k]-(x*r[k]+y*r[k+3]+z*r[k+6]);
 }
 a[15]=1;return a;
}
function concat(out,parent,local){
 for(let c=0;c<16;c+=4){
  for(let r=0;r<4;r++)out[c+r]=parent[r]*local[c]+parent[4+r]*local[c+1]+parent[8+r]*local[c+2]+parent[12+r]*local[c+3];
 }
}
export function joint(out,x=0,y=0,z=0){
 return [0,1,2].map(k=>out[k+12]+x*out[k]+y*out[k+4]+z*out[k+8])
}
export class Pilot {
 constructor(data){
  this.data=data;this.phase=0;this.time=0;this.air=0;this.run=0;this.motion=0;
  this.power=0;this.glide=0;this.dive=0;this.shock=0;this.flare=0;this.burst=0;
  const names=Object.keys(data.joints);
  this.uniform=new Float32Array(16*names.length);
  this.bones={};
  this.order=names.map((name,i)=>{
   const [par,loc]=data.joints[name];
   const transform=this.uniform.subarray(i*16,i*16+16);
   this.bones[name]=transform;
   return {name,parent:par&&this.bones[par],pivot:loc.map(v=>v*.01),transform};
  });
 }
 sample(p,dt,distance){
  const root=pivot(0,0,0,(p.actor?.pitch||0)/rad,p.facing/rad,(p.actor?.roll||0)/rad);
  // On the long ocean run, translating each bone in world space
  // rounds the position once per joint. Accumulate relative to the
  // deck and apply the world translation once after the hierarchy.
  const relative=!!p.actor?.surf;
  if(!relative){root[12]=p.x;root[13]=p.y;root[14]=p.z}
  this.time+=dt;
  for(const [prop,target,s] of [
   ['air',+!p.ground,14],['run',sat((p.horizontal-4.85)/4.7),10],['motion',p.ground?sat(p.horizontal/3.9):0,13],
   ['power',+!!(p.power&&!p.dive),9],['glide',+!!(p.glide&&!p.dive&&!p.story?.mission?.battle),9],['dive',+!!(!p.ground&&p.dive),12],
   ['burst',+(p.dash>0),18],['shock',p.land*p.impact,19],
   ['flare',!p.ground&&p.vz<-.5?sat(1-distance/Math.max(1,-p.vz*.36)):0,15]]){
   this[prop]=mix(this[prop],target,ease(s,dt))
  }
  const {air,run,motion,power,glide,dive,flare,burst}=this;
  const shock=this.shock*(1-air),bank=p.bank/rad;
  this.phase=(this.phase+dt*p.horizontal/mix(4.44,6.9,run))%1;
  const stride=Math.sin(this.phase*TAU)*motion, bob=motion*(1-Math.cos(this.phase*2*TAU))*(.015+run*.015);
  const cruise=power+glide+dive,arc=Math.max(0,air-cruise);
  const fold=1-air,turn=sat(angle(p.yaw-p.facing)/rad,-60,60),path=sat(Math.atan2(p.vz,Math.max(.4,p.horizontal))/rad,-50,66);
  const lean=(-65*power-55*glide-90*dive-13*burst+path*(.74*power+.39*glide))*air*(1-flare);
  const twist=stride*fold*(6+11*run);
  const breathe=Math.sin(this.time*2.8);
  const pose={
   root:[0,0,0],
   pelvis:[lean-arc*10-4*shock,-twist*.46,bank*.82+fold*stride*2.2,fold*(-.0245-.051*motion+bob-.16*shock)+air*(.02+breathe*.016)],
   waist:[fold*(-2-5*motion-7*run*motion-19*shock)-arc*8,twist*.83,bank*.13],
   chest:[breathe*1.1*(1-motion)+8*cruise-9*shock,twist*.62+turn*.16,-fold*stride*2],
   neck:[motion*5+11*cruise,turn*.16,0],
   head:[fold*(1.4+6*run-breathe)+arc*13+29*power+24*glide+22*dive+13*shock,turn*.44-twist*.4,-bank*.26]
  };
  for(const side of ['l','r']){
   const s=side==='l'?-1:1,u=(this.phase+(s<0?.5:0))%1,contact=.36-.084*run;
   const swing=sat((u-contact)/(1-contact)),sn=Math.sin(swing*Math.PI);
   const x=motion*(.3996+.0765*run)*(u<contact?1-2*u/contact:-Math.cos(swing*Math.PI));
   const lift=motion*(.19+.17*run)*sn*(1.17-.68*swing);
   const z=Math.max(.25,.7855-.051*motion+bob-lift-.16*shock);
   const half=Math.acos(sat(Math.hypot(x,z)/.81,0,.99999))/rad;
   const hip=Math.atan2(x,z)/rad+half-3.35,knee=-2*half+6.7,wave=Math.sin(this.time*3+s),step=Math.cos(u*TAU)*motion;
   pose['thigh_'+side]=[flare*air*22+fold*(hip+5*shock)+arc*((s<0?62:7)+16*p.jump)+cruise*(5+s*7+wave*3),s*(2+arc*6),-s*(arc*5+cruise*4+shock*11)];
   pose['calf_'+side]=[-40*flare*air+fold*knee-arc*(s<0?69:49)-cruise*(s<0?21:11)-glide*9,0,0];
   pose['foot_'+side]=[fold*(-hip-knee-22*motion*sn)-air*28+air*flare*55,0,0];
   pose['arm_'+side]=[fold*(-11-run*motion*14-step*(29+17*run)-15*shock)+arc*(s<0?-22:39)+power*(-8+s*12)-4*dive+glide*(4+wave*5),s*3,-s*(1+motion*3+glide*60+power*7+arc*28+15*shock)-bank*.34];
   pose['fore_'+side]=[fold*(13+motion*26+run*33-15*step)+arc*35+power*13+glide*8+dive*6,0,s*4];
   if(side==='r'){
    const q=p.nova?.focus||0;
    const reach=sat(p.pitch/rad,-45,58),point=pose.arm_r;
    point[0]=mix(point[0],63+reach*.87-lean-12*p.nova.recoil,q);
    point[1]=mix(point[1],10+turn*.23,q);
    point[2]=mix(point[2],-9,q);
    pose.fore_r[0]=mix(pose.fore_r[0],21+reach*.11+6*p.nova.recoil,q);
   }
   pose['hand_'+side]=[-5+glide*8,s*7,0];
   pose['vane_'+side]=[-6*air,s*glide*16,-s*(glide*27+power*13+burst*12)];
  }
  perform(p,pose);
  for(const b of this.order){
   const local=pivot(...b.pivot,...pose[b.name]);
   concat(b.transform,b.parent||root,local)
  }
  if(relative)for(const {transform:m} of this.order){
   m[12]+=p.x;m[13]+=p.y;m[14]+=p.z
  }
 }
}
