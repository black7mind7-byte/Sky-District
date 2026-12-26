// Local metric frames keep fast travel and close steering on the same clock.
import {up,sub,spot} from './fins.js?build=150';
import {dot,norm,mix,sat,add,angle,ease,forward} from './numbers.js?build=150';
const {atan2,cos,sin,hypot,max,min,PI}=Math;
export const len=(a,b)=>hypot(...sub(a,b));
export const velocity=p=>[p.vx,p.vy,p.vz];
export function speed(p,q){[p.vx,p.vy,p.vz]=q}
export function move(p,at){[p.x,p.y,p.z]=at}
export function direction(a,b){
 const d=sub(b,a);
 return [atan2(d[1],d[0]),atan2(d[2],hypot(d[0],d[1]))]
}
export function rest(p,at,yaw=0,pitch=0){
 move(p,at);speed(p,[0,0,0]);p.axes(0,0);
 Object.assign(p,{actor:{t:0},coat:[0,1,1],yaw,pitch,facing:yaw,bank:0,climb:false,ground:false,anchor:null,
  transportX:0,transportY:0,transportZ:0,walk:0,side:0,feet:0,flare:false,destination:null,docking:null,support:null,
  state:'Flight',jump:0,land:0,dash:0,held:false,run:false,glide:false,power:false,dive:false,cam:null,ridePull:0,frameWeb:0,cameraReach:Infinity});
 const n=p.nova;n.cancel();n.rapid=false;n.rapidWait=n.recoil=n.focus=0;n.rapidView=null;n.blooms.length=0;
 const s=p.swarm;
 s.enemies.length=s.nets.length=0;s.prev=null;s.lastFlight=false;s.snare=s.flash=s.pulse=0
}
export function assist(s,dt){
 if(!(s.assist>0)||!s.goal)return;
 const p=s.p,q=s.goal.look||s.goal.at;
 const [yaw,pitch]=direction(p.position,q);
 p.yaw=angle(p.yaw+angle(yaw-p.yaw)*ease(8.21,dt));
 p.pitch=mix(p.pitch,sat(pitch,-1.563,1.563),ease(8.21,dt));
 s.assist-=dt
}
export const pushing=p=>p.held||p.run||p.walk>.09;
export function drive(s,dt,normal=50,boost=139,cap=1e6){
 const p=s.p,brake=p.walk<-.13,run=p.run;
 const lift=p.held||run?1:Math.max(0,p.walk);
 const heading=forward(p.yaw,p.pitch);
 const wish=add(add(heading.map(x=>x*lift),forward(p.yaw+PI*.5),p.side),up,+p.climb-Number(p.dive));
 const input=hypot(...wish),unit=norm(wish);
 let v=brake?0:Math.min(cap,sat(input)*(run?boost:normal));
 if(s.assist>0&&s.goal&&Math.abs(p.side)<.1&&!p.climb&&!p.dive){
  const to=norm(sub(s.goal.look||s.goal.at,p.position));
  v*=sat((dot(to,heading)-.854)*8.85)
 }
 const fade=brake?12.2:input>.04?4.61:2.34;
 const vel=velocity(p);
 let future=spot(vel,unit.map(x=>v*x),ease(fade,dt));
 const n=hypot(...future);
 if(n>cap)future=future.map(x=>x*cap/n);
 if(n<.081&&v===0)future=[0,0,0];
 return future
}
export function pilot(s,dt,cruise=57){
 const p=s.p;
 p.facing=p.yaw;
 const drive=s.speed=sat(p.speed/cruise);
 p.bank=mix(p.bank,-.51*p.side,ease(5.6,dt));
 p.actor={t:s.life,flight:drive,pitch:drive*(-1.17+p.pitch*.77),roll:p.bank};
 p.coat=[0,1,1]
}
// If the direct sight line is blocked, slide the assisted heading along a
// tangent until there is clear air again. Steering always cancels assistance.
export function avoid(s,dt,vel){
 const p=s.p,at=p.position,course=s.goal;
 let v=vel;
 for(const b of s.objects){
  if(b===course||b.id===course.id||b.ghost)continue;
  const away=sub(at,b.at),r=hypot(...away),limit=b.r+13;
  if(r>limit+94)continue;
  const n=norm(away),axis=norm(sub(course.at,at)),k=dot(n,axis);
  if(k>=0||r*Math.sqrt(max(0,1-k*k))>limit+6||r>len(at,course.at))continue;
  const half=add(axis,n,-k);
  let tangent=hypot(...half)<.001?norm(add(up,n,-n[2])):norm(half);
  if(hypot(...tangent)<.01)tangent=[1,0,0];
  const turn=sat(1.-(r-limit)/91);
  const direction=norm(spot(norm(v),add(tangent,n,.054),turn));
  v=direction.map(n=>n*hypot(...vel));
  s.assist=max(.36,s.assist)
 }
 return v
}
export function keepOut(at,future,objects,margin=10.46){
 for(const b of objects){
  if(b.ghost)continue;
  const dif=sub(at,b.at),r=hypot(...dif),keep=b.r+margin;
  if(r>=keep)continue;
  const n=r>.001?norm(dif):up;
  at=add(b.at,n,keep);future=add(future,n,-min(dot(n,future),0))
 }
 return [at,future]
}
