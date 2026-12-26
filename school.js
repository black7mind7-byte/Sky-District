// Every visible koi and its landing surface share a pose on the 120 Hz simulation clock.
// One school tours the station. Further neighbourhoods repeat smaller groups over the streets.
import {angle,ease,sat,mix,dot,cross} from './numbers.js?build=150';

export const saddle=[2.12,5.14,2.09,3.37,.19];
const paths=[
 // orbit centre (x,y), radius, cruise height, initial phase, angular speed, scale, luminous skin
 [66,34.5,14.9,60,.27,.182,1,0],
 [18,-16,19,66,Math.PI+.40,.262,.79,1],
 [135,-21,36,83,.54,.191,1.07,2],
 [-58,30,23,59,2.55,.237,.94,3],
 [2,-105,28,82,4.21,.229,1.11,4],
 [3,113,32,82,3.41,.215,.93,5],
 [-121,-45,24,83,2.29,.261,.82,2],
 [112,32,26,97,.14,.179,.93,3],
 [82,28,32,140,3.39,.199,1.16,4],
 [-19,-33,34,144,2.2,.162,.91,5]
];
// The gold saddle is the reference point. The body rotates around it, not around the tail.
// Cruise follows the old route until the first steering gesture. Then the reins stay
// with the player, even when they let go and hover or use the camera independently.
function pose(f){
 f.c=Math.cos(f.yaw);f.s=Math.sin(f.yaw);
 f.fx=f.x-f.c*saddle[0]*f.scale;f.fy=f.y-f.s*saddle[0]*f.scale;
 f.fz=f.hi-saddle[3]*f.scale;f.lo=f.hi-.44;
}
function pilotKoi(p,f,dt){
 const h=Math.hypot(p.walk,p.side),driving=h>.004||p.run||p.climb||p.dive;
 if(!f.control&&!driving)return false;
 if(!f.control){
  f.control={turn:0,turnV:0,guard:0,floor:12,soft:0,offline:0};
  p.city.school.pinned=f;
  p.signal('helm');
 }
 const c=f.control;
 c.offline=0;
 const v=p.run?34:19.8;
 const gas=h>.004?h:p.run?1:0;
 const goal=gas?angle(p.yaw+Math.atan2(p.side,p.walk)):f.yaw;
 const error=angle(goal-f.yaw);
 const turn=sat(error*4.5,-2.9,2.9);
 c.turnV=mix(c.turnV,turn,ease(10,dt));
 c.turnV=gas?c.turnV:c.turnV*Math.exp(-8*dt);
 f.yaw=angle(f.yaw+c.turnV*dt);
 c.turn=mix(c.turn,sat(c.turnV*.31,-1,1),ease(5,dt));
 const yawX=Math.cos(goal),yawY=Math.sin(goal);
 const dir=Math.max(.08,1-.82*Math.abs(error)/Math.PI);
 let speed=gas*v*dir;
 const lift=Number(!!p.climb)-Number(!!p.dive);
 const pitch=sat(p.pitch-.15,0,.96)+sat(p.pitch+.53,-.85,0);
 let rise=lift?(p.run?22:15.7)*lift:Math.sin(pitch)*speed;
 if(!lift)speed*=Math.cos(pitch);
 // Sweep ahead of the moving body, including while reversing or descending.
 // Ignore clouds and other koi. Rising to skim a parapet never teleports the seat.
 c.guard-=dt;
 if(c.guard<=0){
  c.guard=.048;
  const pad=14.5*f.scale,lead=speed*.78;
  const sx=yawX*lead,sy=yawY*lead;
  let floor=12.4;
  if(f.hi<109)for(const b of p.city.near(f.x+sx*.5,f.y+sy*.5,pad+Math.abs(sx)*.5,pad+Math.abs(sy)*.5))
   if(!b.cloud&&!b.fish&&b.hi<100)floor=Math.max(floor,b.hi+8.7*f.scale+.8);
  c.floor=floor;
 }
 const diff=c.floor-f.hi;
 if(diff>-5.5)rise=Math.max(rise,sat(diff*2.8,-15,23));
 if(diff>1.5)speed*=sat((11-diff)/10,.045,1);
 rise=Math.min(rise,Math.max(0,233-f.hi)*2.6);
 if(p.swarm?.snare){speed*=p.swarm.slow;if(diff<0)rise*=p.swarm.slow}
 const s=ease(gas?4.85:6.6,dt);
 f.vx=mix(f.vx,yawX*speed,s);f.vy=mix(f.vy,yawY*speed,s);
 f.vz=mix(f.vz,rise,ease(7.3,dt));
 f.x+=f.vx*dt;f.y+=f.vy*dt;f.hi=sat(f.hi+f.vz*dt,10,233.4);
 c.soft=mix(c.soft,p.run?1:0,ease(6,dt));
 pose(f);
 return true
}
function coast(f,t,dt){
 const c=f.control;
 if(!c.offline)return;
 c.turnV=mix(c.turnV,.21,ease(4,dt));
 c.turn*=Math.exp(-3.4*dt);
 c.soft*=Math.exp(-5*dt);
 f.yaw=angle(f.yaw+c.turnV*dt);
 const speed=3.5*sat((t-c.offline-.8)/2);
 f.vx=mix(f.vx,Math.cos(f.yaw)*speed,ease(2.85,dt));
 f.vy=mix(f.vy,Math.sin(f.yaw)*speed,ease(2.85,dt));
 f.vz=mix(f.vz,.55*Math.sin(t*1.3),ease(3.6,dt));
 f.x+=f.vx*dt;f.y+=f.vy*dt;f.hi+=dt*f.vz;
 pose(f)
}
class Koi {
 constructor(id,[cx,cy,r,z,phase,rate,scale,skin]){
  Object.assign(this,{id,cx,cy,r,alt:z,phase,rate,scale,skin,fish:true,dx:6.2*scale,dy:6.2*scale});
  this.advance(0);
 }
 advance(t){
  if(t===this.last)return;
  const prev=this.last;this.last=t;
  if(this.control){coast(this,t,sat(t-(prev??t),0,.1));return}
  const a=this.phase+t*this.rate,c=Math.cos(a),s=Math.sin(a);
  this.c=s;this.s=-c;this.yaw=a-Math.PI*.5;
  this.fx=this.cx-this.r*c;this.fy=this.cy-this.r*s;
  const b=t*.64+this.skin*1.74;
  this.fz=this.alt+1.49*Math.sin(b)+1.23*Math.sin(a);
  const offset=saddle[0]*this.scale;
  this.x=this.fx+s*offset;this.y=this.fy-c*offset;
  this.hi=this.fz+saddle[3]*this.scale;this.lo=this.hi-.44;
  this.vx=this.rate*(this.r*s+offset*c);this.vy=this.rate*(-this.r*c+offset*s);
  this.vz=.9536*Math.cos(b)+1.23*this.rate*c;
 }
 local(x,y){
  const a=x-this.x,b=y-this.y;
  return [a*this.c+b*this.s,b*this.c-a*this.s]
 }
 height(u,v){
  const rr=((u/saddle[1])**2+(v/saddle[2])**2)/(this.scale*this.scale);
  return rr<=1.024?this.hi-saddle[4]*rr*this.scale:-Infinity;
 }
 top(x,y){const l=this.local(x,y);return this.height(l[0],l[1])}
}
export class School {
 constructor(){
  this.core=paths.map((v,i)=>new Koi('pier'+i,v));
  this.all=this.core.slice();this.time=0;this.i=this.j=NaN;
 }
 reset(){
  this.i=this.j=NaN;this.pinned=null;this.all=this.core.slice();
  for(const f of this.all){f.control=null;f.last=-1;f.advance(this.time)}
 }
 tick(t){this.time=t;for(const f of this.all)f.advance(t)}
 around(x,y){
  const i=Math.round(x/226),j=Math.round(y/226);
  if(this.i===i&&this.j===j)return this.all;
  const previous=new Map(this.all.map(k=>[k.id,k]));
  this.i=i;this.j=j;this.all=this.core.slice();
  for(let a=i-2;a<=i+2;a++)for(let b=j-2;b<=j+2;b++){
   if(a===0&&b===0)continue;
   const key=a+':'+b,h=Math.abs(Math.imul(a,99871)^Math.imul(b,31721));
   const high=h%5===0;
   const k=previous.get(key)||new Koi(key,[a*226+3,b*226-19,high?54:35,high?204:82.5,h%61*.1,.154+h%6*.008,.86+(h%7)*.057,h%6]);
   k.advance(this.time);this.all.push(k)
  }
  const held=this.pinned;
  if(held&&!this.all.includes(held)){
   if(!held.control?.offline||Math.hypot(held.x-x,held.y-y)<380)this.all.push(held);
   else this.pinned=null;
  }
  return this.all
 }
 append(out,x,y,dx,dy){
  for(const f of this.around(x,y))if(Math.abs(f.x-x)<=f.dx+dx&&Math.abs(f.y-y)<=f.dy+dy)out.push(f);
 }
 // Test the viewport ray against head-to-tail samples. Obstructed picks never start a chase.
 pick(p,view,w,h,x,y,nearest=false){
  if(!view||!w||!h)return null;
  const lens=h*.5/Math.tan(view.vertical*.5),up=cross(view.dir,view.right);
  let best=Infinity,chosen=null;
  for(const f of this.all){
   if(p.support===f)continue;
   const range=Math.hypot(p.x-f.x,p.y-f.y,p.z-f.hi);
   if(range>176)continue;
   for(const k of [-13,-7,0,4,8]){
    const a=[f.fx+f.c*k*f.scale-view.eye[0],f.fy+f.s*k*f.scale-view.eye[1],f.fz-view.eye[2]];
    const z=dot(a,view.dir);
    if(z<1)continue;
    const px=w/2+lens*dot(a,view.right)/z,py=h/2-lens*dot(a,up)/z;
    const radius=14+4.2*f.scale*lens/z;
    const d=Math.hypot(x-px,y-py);
    if(nearest?(px<0||px>w||py<0||py>h):d>radius)continue;
    const score=nearest?range+d*.1:d/radius+range*.001;
    if(score>=best)continue;
    const len=Math.hypot(...a);
    if(p.city.trace(view.eye,a.map(v=>v/len),len,.035)<len-5*f.scale)continue;
    chosen=f;best=score;
   }
  }
  return chosen
 }
}
// A touch on a visible koi starts an intercept. Use the real flight velocity and landing
// checks. Walk, a second steering gesture, launch, dive, boost or pause returns control.
export function intercept(p,dt){
 const f=p.destination;
 const dx=f.x-p.x,dy=f.y-p.y,d=Math.hypot(dx,dy);
 const above=f.hi+4.8,clear=Math.max(80.5,above);
 const catching=p.z<f.hi+.75&&!p.flare;
 const ceiling=d>=16?clear:mix(above,clear,sat((d-5)/11));
 if(d<1.22&&p.z>=f.hi+.75)p.flare=true;
 if(d>4.5)p.flare=false;
 const altitude=p.flare?f.hi-1.85:ceiling;
 const v=Math.min(2.18,(p.z<75&&d>12&&catching?3.3:20.8)/Math.max(.001,d));
 const easeIn=ease(7.5,dt);
 p.vx=mix(p.vx,dx*v+f.vx,easeIn);
 p.vy=mix(p.vy,dy*v+f.vy,easeIn);
 p.vz=mix(p.vz,sat((altitude-p.z)*2.82,-13.8,16.4)+f.vz,easeIn);
 const targetYaw=d<8?f.yaw+.86:Math.atan2(dy,dx);
 p.yaw=angle(p.yaw+angle(targetYaw-p.yaw)*ease(4.3,dt));
 const tilt=d<8?-.424:sat(Math.atan2(f.hi-p.z,d),-.64,.26)-.089;
 p.pitch=mix(p.pitch,tilt,ease(4.5,dt));
 p.state=p.flare?'Dive':'Flight';
 if(p.age>15){p.abort();p.signal('miss')}
}
export function carry(p,dt=1/120){
 const f=p.support,a=p.anchor;
 if(!a||!f?.fish)return;
 // A celestial mount follows its own path. Reuse the moving support and
 // momentum transfer without steering a city koi or pinning it in the school.
 const led=!f.cosmic&&pilotKoi(p,f,dt);
 if(led){ // ease an off-centre manual landing onto the balance point
  const along=Math.max(0,1-2.25*dt/Math.max(.0001,Math.hypot(a[0],a[1])));
  a[0]*=along;a[1]*=along;
 }
 const x=f.x+a[0]*f.c-a[1]*f.s,y=f.y+a[0]*f.s+a[1]*f.c;
 const yaw=angle(f.yaw-a[2]);
 p.x=x;p.y=y;p.z=f.height(a[0],a[1]);
 if(!led)p.yaw=angle(p.yaw+yaw);
 p.facing=angle(p.facing+yaw);a[2]=f.yaw;
 const omega=led?f.control.turnV:f.rate;
 // Keep the local tangent when jumping off or walking beyond the gold outline.
 p.transportX=f.vx-omega*(y-f.y);
 p.transportY=f.vy+omega*(x-f.x);
 p.transportZ=f.vz;
}
export function leaveDeck(p){
 if(!p.anchor)return;
 if(p.support?.control)p.support.control.offline=p.city.school.time||.00001;
 p.vx+=p.transportX||0;p.vy+=p.transportY||0;p.vz+=p.transportZ||0;
 p.anchor=null;p.transportX=p.transportY=p.transportZ=0
}
