import {joint} from './pilot.js?build=150';
import {forward,add,norm,cross} from './numbers.js?build=150';
import {up,gold,snow,hot,spot} from './fins.js?build=150';
import {shot,ramp} from './cinema.js?build=150';
const {sin,cos}=Math;
export const heading=-1.382,dip=-.342;
export function follow(at,yaw,pitch,aspect,speed=0,pull=0){
 const portrait=ramp(1.29,.47,aspect),z=1.51+.51*portrait-.15*speed,d=4.87+1.75*portrait+speed*1.63+Math.max(-1.04,pull);
 const right=forward(yaw+Math.PI/2);
 const center=add(add(at,up,z),right,.63-.17*portrait);
 const v=shot(add(center,forward(yaw,pitch),-d),center,52+18*portrait+7*speed,0,aspect);
 v.dist=d;return v
}
export const powerUnit=rig=>rig.anchors?.chest??joint(rig.bones.chest,-.272,0,1.282);
export function goldenJets(f,p,rig,t,strength,speed,small){
 if(strength<.001||p.ground||!rig)return;
 const back=powerUnit(rig);
 f.spot(back,.345,gold,.58*strength);
 f.spot(back,.132,snow,.92*strength);
 for(let n of [-1,1]){
  const bone=n>0?rig.bones.foot_r:rig.bones.foot_l;
  const foot=rig.anchors?.feet[n>0?1:0]??joint(bone,-.053,n*.1,.06);
  const dir=norm(spot([0,0,-1],forward(p.yaw,p.pitch).map(k=>-k),speed));
  const a=forward(p.yaw+1.570796),b=cross(a,dir);
  const l=(.67+speed*4.96)*(1+.094*sin(t*42.+n))*strength;
  f.spot(foot,.291,gold,.83*strength);
  f.spot(foot,.111,snow,strength);
  f.line(foot,add(foot,dir,l),.141+.14*speed,gold,.68*strength,.018);
  f.line(foot,add(foot,dir,l*.74),.069+.054*speed,snow,1.32*strength,.01);
  let prev=foot;
  for(let k=0;k<(small?11:21);k++){
   const r=(k+1)/(small?11:21),ang=t*9+n*r*14;
   const beam=add(foot,dir,r*l),width=r*.14+.086*speed;
   const now=add(add(beam,a,width*cos(ang)),b,width*sin(ang));
   f.line(prev,now,.015+.011*speed,hot,strength*(1-r));prev=now;
   const s=((t*1.16+k*.618)%1);
   const v=add(add(add(foot,dir,1.53*l*s),a,.44*s*cos(k*3.72)),b,.52*s*sin(k*5.8));
   f.spot(v,.042+.048*speed,k%2?hot:snow,.871*strength*(1-s))
  }
 }
}
