import {roadHulls} from './avenues.js?build=150';
import {advance} from './access.js?build=150';
import {slice,traceVolume} from './parcels.js?build=150';
import {Swarm} from './swarm.js?build=150';
import {Nova} from './nova.js?build=150';
import {School,carry,intercept,leaveDeck} from './school.js?build=150';
import {Wards,joinCore} from './district.js?build=150';
import {angle, mix, sat, rad, ease, basis, forward, add, norm, serviceOffset} from './numbers.js?build=150';
// Distances are one complete left/right cycle, from the source heel paths.
// Longer strides create a suspension phase at sprint speed, not faster sliding.
export function strideLength(h){
 return h<1.2?1.324:h<3.15?1.324+(h-1.2)*.409:h<4.85?2.12155+(h-3.15)*.34:2.69955+(h-4.85)*.333
}
const radius=.34, tall=1.8, step=.409, gridKey=(x,y)=>x*1024+y;
export class City {
 constructor(groups){
  this.school=new School();this.wards=new Wards();this.cell=new Map();this.dynamic=[];this.counter=0;
  // Insert physical road segments in the same spatial index as the rest
  // of the city. Never mutate the shared render-side copies or their IDs.
  const register=obj=>{
   for(let i=Math.floor((obj.x-obj.dx)/8);i<=Math.floor((obj.x+obj.dx)/8);i++)for(let j=Math.floor((obj.y-obj.dy)/8);j<=Math.floor((obj.y+obj.dy)/8);j++){
    const k=gridKey(i,j);if(!this.cell.has(k))this.cell.set(k,[]);
    this.cell.get(k).push(obj)
   }
  };
  for(const part of roadHulls())register({...part,id:-1});
  for(const [block,service,parts] of joinCore(groups)){
   for(const [key,places] of Object.entries(parts)){
    const [kind,,solid]=key.split('|');
    if(solid!='1')continue;
    for(const [x,y,z,w,d,h,p,a,r] of places){
     const rot=basis(a*rad,p*rad,r*rad),half=[w*.5,d*.5,h*.5];
     const obj={x,y,z,by:y,service,rot,half,cos:rot[0],sin:rot[1],id:-1,
      shape:kind==='Pipe'||kind==='Drum'?1:kind==='Loft'?2:kind==='Oval'?3:0};
     const ext=i=>Math.abs(rot[i])*half[0]+Math.abs(rot[3+i])*half[1]+Math.abs(rot[6+i])*half[2];
     obj.dx=ext(0);obj.dy=ext(1);obj.dz=ext(2);
     obj.lo=z-obj.dz;obj.hi=z+obj.dz;
     obj.pitched=!!(r||p);
     if(service){this.dynamic.push(obj);continue}
     register(obj);
    }
   }
  }
 }
 tick(t){this.school.tick(t);const shift=serviceOffset(1,t);for(const o of this.dynamic)o.y=o.by+shift}
 near(x,y,dx,dy){
  const out=[];this.school.append(out,x,y,dx,dy);this.wards.append(out,x,y,dx,dy);
  if(Math.max(Math.abs(x)-dx,Math.abs(y)-dy)>260)return out;
  const i=++this.counter;
  for(let a=Math.floor((x-dx)/8);a<=Math.floor((x+dx)/8);a++)for(let b=Math.floor((y-dy)/8);b<=Math.floor((y+dy)/8);b++){
   const entries=this.cell.get(gridKey(a,b));if(!entries)continue;
   for(const o of entries)if(o.id!==i&&Math.abs(x-o.x)<o.dx+dx&&Math.abs(y-o.y)<o.dy+dy){out.push(o);o.id=i}
  }
  for(const o of this.dynamic)if(Math.abs(x-o.x)<o.dx+dx&&Math.abs(y-o.y)<o.dy+dy)out.push(o);
  return out;
 }
 // Slabs in object space also work for the curved canopy's inclined sections.
 trace(start,dir,len,m=.14,solidOnly=false){
  const c=add(start,dir,len/2);
  const objects=this.near(c[0],c[1],Math.abs(dir[0])*len*.5+m+.01,Math.abs(dir[1])*len*.5+m+.01);
  let best=len;
  for(const o of objects){
   if(solidOnly&&(o.fish||o.cloud))continue;
   if(o.planes){best=traceVolume(o,start,dir,best,m);continue}
   if(o.fish){
    if(dir[2]<-.0001&&start[2]>=o.lo){
     const top=o.top(start[0],start[1]);
     if(Number.isFinite(top)&&start[2]>=top)best=Math.min(best,Math.max(0,(start[2]-top-m)/-dir[2]));
    }
    continue
   }
   if(o.cloud&&(dir[2]>=0||start[2]<o.hi||Math.hypot(o.x-start[0],o.y-start[1])>o.dx+m))continue;
   let near=0,far=best;
   const u=start[0]-o.x,v=start[1]-o.y,w=start[2]-o.z,R=o.rot;
   for(let j=0;j<3;j++){
    const i=j*3,a=u*R[i]+v*R[i+1]+w*R[i+2],b=dir[0]*R[i]+dir[1]*R[i+1]+dir[2]*R[i+2],r=o.half[j]+m;
    if(Math.abs(b)<1e-7){if(Math.abs(a)>r){far=-1;break}continue}
    const t1=(-r-a)/b,t2=(r-a)/b;
    near=Math.max(near,Math.min(t1,t2));far=Math.min(far,Math.max(t1,t2));
    if(far<near)break;
   }
   if(far>=near&&near<best)best=near;
  }
  return best
 }
}
function footprint(o,x,y,z,m){
 if(o.planes)return slice(o,x,y,z,m);
 if(o.fish){
  const h=o.top(x,y);
  return Number.isFinite(h)?{top:h,bottom:h-.08}:null;
 }
 const dx=x-o.x,dy=y-o.y,rx=o.half[0],ry=o.half[1];
 const c=o.rot[0],s=o.rot[1],u=dx*c+dy*s,v=-dx*s+dy*c;
 let top=o.hi,bottom=o.lo,ex=rx,ey=ry;
 let co=c,si=s,l=u,h=v;
 if(o.pitched){
  // Use full oriented slices on roof panels, and a conservative cross-section on narrow braces.
  const a=Math.atan2(s,c),C=Math.cos(a),S=Math.sin(a);
  co=C;si=S;l=dx*C+dy*S;h=-dx*S+dy*C;
  const b=o.rot[2],cp=Math.hypot(c,s);
  if(cp>.12){
   const mid=o.z+(b/cp)*l;
   top=Math.min(top,mid+(o.half[2]+m*Math.abs(b))/cp);
   bottom=Math.max(bottom,mid-(o.half[2]+m*Math.abs(b))/cp);
   if(top<bottom)return null;
  }
  ex=rx*cp+o.half[2]*Math.abs(b);
  ey=ry*Math.abs(o.rot[8])/(cp||1)+o.half[2]*Math.abs(o.rot[5]);
  if(Math.abs(o.rot[5])>.1)ey=Math.max(ey,ry);
 }
 let round=o.shape===1?Math.min(ex,ey):o.shape===2?Math.min(ex,ey)*.18:o.shape===3?Math.min(ex,ey)*.57:0;
 const qx=sat(l,-ex+round,ex-round),qy=sat(h,-ey+round,ey-round);
 let nx=l-qx,ny=h-qy,dist=Math.hypot(nx,ny);
 if(dist>=m+round-.000001)return null;
 if(dist>1e-7){nx/=dist;ny/=dist}
 else{
  const vx=ex-Math.abs(l),vy=ey-Math.abs(h);
  nx=vx<vy?Math.sign(l)||1:0;ny=vx<vy?0:Math.sign(h)||1;
  dist=round-Math.min(vx,vy);
 }
 return {top,bottom,nx:nx*co-ny*si,ny:nx*si+ny*co,depth:m+round-dist}
}
export class Flight {
 constructor(city,signal=()=>{}){
  this.swarm=new Swarm();this.nova=new Nova();this.city=city;this.signal=signal;this.reset(false);this.zoom=4.49;this.fov=82;
 }
 reset(plaza=false){
  this.swarm.reset();this.nova.clear();this.city.school?.reset();this.climb=false;
  Object.assign(this,{x:plaza?-48:-15.48,y:plaza?0:-15.43,z:plaza?0:76,yaw:(plaza?7:24)*rad,pitch:(plaza?1:-23)*rad,facing:plaza?0:24*rad,
   vx:0,vy:0,vz:0,bank:0,ground:true,state:'Ground',power:false,held:false,glide:false,glideStart:12.8,docking:null,dive:false,dash:0,age:0,run:false,stepTime:0,gaitPhase:0,
   closeRoom:false,closeWall:false,cameraReach:Infinity,frameWeb:0,jump:0,land:0,impact:0,walk:0,side:0,cam:null,distance:4.49,ridePull:0,plaza,support:null,destination:null,flare:false,anchor:null,transportX:0,transportY:0,transportZ:0,trail:[],feet:0});
  this.signal('reset');
 }
 axes(w,s){
  const a=Math.max(1,Math.hypot(w,s));this.walk=w/a;this.side=s/a;
 }
 aim(dx,dy){
  this.yaw=angle(this.yaw+dx);this.pitch=sat(this.pitch+dy,-78*rad,78*rad);
 }
 dir(fly=false){
  const v=fly?this.pitch*(this.pitch>0?sat((246-this.z)/50):1):0,cs=Math.cos(this.yaw),sn=Math.sin(this.yaw);
  let x=this.walk,y=this.side;if(fly&&!x&&!y)x=1;
  return [cs*x*Math.cos(v)-sn*y,sn*x*Math.cos(v)+cs*y,x*Math.sin(v)]
 }
 board(fish){
  if(!fish?.fish||this.support===fish||this.dive||this.run||this.walk||this.side)return false;
  this.abort();
  if(this.held){this.age=Math.min(.235,this.age);this.dash=0}
  else this.launch();
  this.destination=fish;this.flare=false;
  this.signal('follow');return true
 }
 abort(){
  if(!this.destination)return;
  this.destination=null;this.flare=false;this.release()
 }
 launch(){
  this.abort();
  if(this.held)return;
  if(this.support?.fish)leaveDeck(this);
  this.docking=null;this.age=0;this.dash=0;this.held=true;this.power=this.glide=false;this.land=0;this.jump=1;
  if(!this.ground&&(this.walk||this.side)){
   const [dx,dy]=this.dir(),speed=sat(this.horizontal+2.15,8,21.1);
   const a=norm([this.vx*.45+dx*speed*.55,this.vy*.45+dy*speed*.55,0]);this.vx=a[0]*speed;this.vy=a[1]*speed;
  }
  this.vz=this.ground?6.85:sat(this.vz+5.90,7.10,10.70);
  this.ground=false;this.support=null;this.state='Jump';this.signal('jump');
 }
 release(){
  if(!this.held)return;this.held=false;
  if(this.power&&!this.ground){this.glide=true;this.glideStart=sat(this.horizontal,12.8,22);this.state='Glide'}
  this.age=0;this.power=false;
 }
 rush(){
  this.swarm.clearSilk(this);
  if(this.run)return;this.run=true;
  if(!this.ground){this.dash=.165;this.burst=norm(this.dir(true));this.state='Dash';this.signal('dash')}
 }
 brake(){this.run=false}
 get horizontal(){return Math.hypot(this.vx,this.vy)}
 get speed(){return Math.hypot(this.vx,this.vy,this.vz)}
 get position(){return [this.x,this.y,this.z]}
 step(dt){
  if(this.city.wards?.closing)advance(this.city.wards,this,dt);
  this.nova.tick(dt,this);this.swarm.tick(this,dt);
  if(this.ground&&this.support?.fish){
   carry(this,dt);
   this.vx=this.vy=this.vz=0;this.state='Ground';
   this.land=Math.max(0,this.land-2.9*dt);
   this.bank=mix(this.bank,-.21*(this.support.control?.turn||0),ease(6,dt));
   return
  }
  if(this.destination&&(this.walk||this.side||this.dive||this.run))this.abort();
  const [dx,dy]=this.dir(),ground=this.ground,oldX=this.x,oldY=this.y,oldZ=this.z;
  const wish=!!(this.walk||this.side);
  if(wish||this.dive||this.dash>0)this.docking=null;
  this.jump=Math.max(0,this.jump-3.8*dt);this.land=Math.max(0,this.land-2.9*dt);
  if(ground){
   const speed=this.run?9.55:4.85;
   const ax=speed*dx-this.vx,ay=speed*dy-this.vy;
   const a=Math.min(1,dt*(wish?34:38)/Math.max(.001,Math.hypot(ax,ay)));
   this.vx+=ax*a;this.vy+=ay*a;this.vz=0;
  }else{
   if(this.held&&(this.age+=dt)>=.235)this.power=true;
   this.state=this.dive?'Dive':this.power?'Flight':this.glide?'Glide':'Jump';
   if(this.dash>0){
    this.vx=this.burst[0]*31.5;this.vy=this.burst[1]*31.5;this.vz=this.burst[2]*31.5;
    this.dash=Math.max(0,this.dash-dt);this.state='Dash';
   }else if(this.dive){
    const s=this.power?16.2:10.6,t=ease(6.3,dt);
    this.vx=mix(this.vx,dx*s,t);this.vy=mix(this.vy,dy*s,t);this.vz=mix(this.vz,-20.1,t);
   }else if(this.story?.holding&&!this.power&&!this.held&&!wish&&!this.destination){
    const drag=Math.exp(-dt*5.7);
    this.vx*=drag;this.vy*=drag;this.vz*=drag;this.glide=true;this.state='Glide';
   }else if(this.power&&this.destination){
    intercept(this,dt);
   }else if(this.power){
    const v=norm(this.dir(true)),speed=wish?19.2:12.48,t=ease(5.8,dt);
    this.vx=mix(this.vx,v[0]*speed,t);this.vy=mix(this.vy,v[1]*speed,t);this.vz=mix(this.vz,v[2]*speed,t);
   }else if(this.glide){
    this.glideStart=mix(this.glideStart,12.8,ease(1.3,dt));
    const t=ease(3.4,dt),v=wish?[dx,dy]:this.horizontal>.01?norm([this.vx,this.vy,0]):forward(this.yaw);
    this.vx=mix(this.vx,v[0]*this.glideStart,t);this.vy=mix(this.vy,v[1]*this.glideStart,t);
    this.vz=mix(this.vz,sat(-2.6+this.pitch*.08/rad,-9.8,-1.25),t);
    // A one-finger release right over the first ring flares for touchdown.
    // Approach in the glide state and allow steering to override immediately.
    const pad=this.docking;
    if(pad&&!wish){
     const q=ease(9,dt);
     this.vx=mix(this.vx,sat((pad.x-this.x)*1.8,-7.4,7.4),q);
     this.vy=mix(this.vy,sat((pad.y-this.y)*1.8,-7.4,7.4),q);
     this.vz=mix(this.vz,-sat(2.9+this.z-pad.z,2.9,8.2),q);
    }
   }else{
    this.vz=Math.max(-24.5,this.vz-15.19*dt);
    const t=ease(wish?5.2:1,dt),s=sat(this.horizontal,this.run?9.55:5.75,19);
    this.vx=mix(this.vx,wish?dx*s:this.vx*.85,t);this.vy=mix(this.vy,wish?dy*s:this.vy*.85,t);
   }
  }
  const limit=32.5/Math.max(32.5,this.speed);
  this.vx*=limit;this.vy*=limit;this.vz*=limit;
  if(this.swarm.snare>0&&!ground&&!this.destination&&this.dash<=0){
   const pull=Math.exp(-9.4*dt*sat(this.swarm.snare/.48));
   this.vx*=pull;this.vy*=pull;this.vz*=pull
  }
  this.x+=this.vx*dt;this.y+=this.vy*dt;
  let z=oldZ+this.vz*dt;
  // The upper flight band levels off smoothly. Horizontal momentum and player control remain intact.
  if(z>239&&this.vz>0){this.vz*=Math.exp(-Math.max(0,z-239)*dt);z=Math.min(246,oldZ+this.vz*dt)}
  if(z>=246&&this.vz>0)this.vz=0;
  if(z>211&&this.power&&this.pitch>.05)this.pitch=mix(this.pitch,.04,ease((z-211)*.048,dt));
  const bounds=this.city.near(this.x,this.y,radius+.33,radius+.33);
  let floor=-100,base=null;
  // A moving cab already carries the rider vertically. A fixed door header
  // must block the horizontal sweep, never become a stair to the next floor.
  const ridingLift=ground&&this.support?.part==='lift'&&this.support.site.room.running;
  const stepUp=ridingLift?1e-6:step;
  // Horizontal sweep and step negotiation. The fixed 120 Hz step is shorter than the body radius even during dash.
  for(let pass=0;pass<2;pass++)for(const o of bounds){
   if(o.cloud||o.fish)continue;
   if(o.hi<oldZ-.55||o.lo>oldZ+tall+.3)continue;
   const f=footprint(o,this.x,this.y,oldZ,radius);
   if(!f)continue;
   if(oldZ>=f.top-(ground?stepUp:.012)||oldZ+tall<=f.bottom+.012)continue;
   this.x+=f.nx*f.depth;this.y+=f.ny*f.depth;
   const hit=this.vx*f.nx+this.vy*f.ny;
   if(hit<0){this.vx-=hit*f.nx;this.vy-=hit*f.ny}
  }
  for(const o of bounds){
   if(o.hi<z-.54||o.lo>z+tall+.29)continue;
   const f=footprint(o,this.x,this.y,oldZ,radius-.002);
   if(!f)continue;
   if(!o.cloud&&!o.fish&&this.vz>0&&oldZ+tall<=f.bottom+.012&&z+tall>=f.bottom){
    z=f.bottom-tall-.004;this.vz=0;
   }
   if(o.fish&&this.destination&&this.destination!==o)continue;
   const margin=o.fish?.041:.012;
   if(f.top<=oldZ+(ground?stepUp:margin)&&f.top>floor&&this.vz<=0&&z<=f.top+(ground?.4:.001)){
    floor=f.top;base=o;
   }
  }
  if(this.anchor&&this.support!==base)leaveDeck(this);
  this.ground=!!base;this.support=base;
  if(base?.fish){
   this.anchor=[...base.local(this.x,this.y),base.yaw];
   if(!ground){
    this.vx=this.vy=0;
    this.city.school.pinned=base;if(base.control)base.control.offline=0;
    this.transportX=base.vx;this.transportY=base.vy;this.transportZ=base.vz;
    this.facing=angle(base.yaw);
   }
  }
  if(this.ground){
   if(!ground){
    this.destination=null;this.flare=false;
    this.docking=null;this.impact=sat(-this.vz/15.5,.28,1);this.land=1;
    this.held=this.power=this.glide=false;this.dash=0;this.age=this.jump=0;this.signal('land');
   }
   this.z=floor;this.vz=0;this.state=this.run&&wish?'Sprint':'Ground';
   if(this.isLyra){
    if(!ground)this.gaitPhase=0;
    const ds=ground&&!base.fish&&this.horizontal<10.15?Math.min(this.horizontal*dt,Math.hypot(this.x-oldX,this.y-oldY)):0;
    const next=this.gaitPhase+ds/strideLength(this.horizontal);
    if(Math.floor(2*next)!==Math.floor(2*this.gaitPhase))this.signal('step');
    this.gaitPhase=next%1
   }else{
    this.stepTime+=this.horizontal*dt;if(this.stepTime>1.69){this.stepTime=0;this.signal('step')}
   }
  }else{this.z=z;if(ground)this.state='Jump'}
  if(this.nova.down&&ground&&!wish)this.facing=angle(this.facing+angle(this.yaw-this.facing)*ease(10,dt));
  const moving=ground?wish:this.horizontal>.1;
  const steady=this.story?.mission?.battle&&!this.held&&!this.dive&&!wish&&!this.ground&&this.dash<=0;
  const direction=steady?this.yaw:ground?Math.atan2(dy,dx):Math.atan2(this.vy,this.vx);
  const delta=moving||steady?angle(direction-this.facing):0;
  this.bank=mix(this.bank,ground||steady?0:sat(delta*1.65,-.646,.646),ease(6,dt));
  this.facing=angle(this.facing+delta*ease(ground?15:9,dt));
  if(!Number.isFinite(this.x+this.y+this.z))this.reset(this.plaza);
 }
 view(dt,aspect,fov=82,aim=this.pitch){
  const speed=sat(((this.support?.fish?Math.hypot(this.transportX,this.transportY,this.transportZ):this.speed)-5.7)/19),close=sat((4.49-this.zoom)/3.15);
  const ridden=this.support?.fish,focus=this.nova.focus;
  this.ridePull=mix(this.ridePull,ridden?.35+.65*this.support.scale:0,ease(ridden?2.1:3.8,dt));
  this.frameWeb=mix(this.frameWeb,this.story?.mission?.battle?1:this.story?.near&&this.z>177?sat((78-this.story.rescue.range)/21):0,ease(4.9,dt));
  const arm=this.frameWeb*(ridden?.7:1.51)+mix(this.zoom,Math.max(this.zoom,4.94),speed)+this.ridePull*(aspect<.92?8.4:10.4)*this.zoom/4.49;
  this.distance=mix(this.distance,arm*(aspect<.9?1.18:1),ease(6,dt));
  this.fov=mix(this.fov,fov+speed*9-focus*8+this.nova.recoil*5+(this.dash>0?6:0),ease(6,dt));
  const footGap=this.city.trace([this.x,this.y,this.z+.65],[0,0,-1],12,.008)-.65;
  const target=[this.x,this.y,this.z+1.37+this.frameWeb*(ridden?3.24:1.21)+.06*close-.94*this.ridePull+focus*(.30+2.28*this.ridePull)];
  const pitch=aim-Math.max(0,aim-22*rad)*(ridden?.93:.81*sat(1-footGap/4.9));
  const dir=forward(this.yaw,pitch),right=[-Math.sin(this.yaw),Math.cos(this.yaw),0];
  if(!this.cam)this.cam=target.slice();
  const lag=this.cam.map((n,i)=>sat(n-target[i],-.48,.48)*Math.exp(-17*dt));
  this.cam=add(target,lag);
  const desired=add(add(this.cam,dir,-this.distance),right,((aspect<.9?.19:.36)+this.frameWeb*(aspect<.9?.67:1.16)+focus*(.8+1.52*this.ridePull)*(1-.86*this.frameWeb))*(1-close*.63));
  const line=add(desired,target,-1),ray=norm(line),len=Math.hypot(...line);
  const hit=this.city.trace(target,ray,len,.19);
  // Retract at once, then ease the boom out after crossing an edge.
  const reach=hit<len?Math.max(.03,hit-.048):len-.018;
  this.cameraReach=Number.isFinite(this.cameraReach)&&reach>this.cameraReach&&this.cameraReach<len-.087
   ?Math.min(reach,this.cameraReach+dt*14):reach;
  const dist=this.cameraReach;
  const eye=add(target,ray,dist),hidden=Math.hypot(eye[0]-this.x,eye[1]-this.y)<.6&&Math.abs(eye[2]-this.z-.9)<1.25;
  // Keep the pilot from filling the view when a cabin wall prevents the
  // normal shoulder camera. Outside the new rooms the usual camera is unchanged.
  const interior=!!this.city.wards?.inside&&this.z<this.city.wards.inside.h+this.city.wards.inside.z;
  const limit=aspect<.9?2.06:2.32;
  this.closeRoom=interior&&dist<(this.closeRoom?limit+.21:limit);
  // The old interior rule missed low bridge soffits and exterior wall corners.
  // Use the same close camera outside, with hysteresis to avoid flicker.
  const tight=aspect<.9?1.56:1.79;
  this.closeWall=!ridden&&hit<len&&dist<tight+(this.closeWall?.26:0);
  const vertical=2*Math.atan(Math.tan(this.fov*rad*.5)/(aspect>=1.35?Math.min(1.778,aspect):Math.max(.945,aspect)));
  const view={eye,dir,right,hidden:hidden||this.closeRoom||this.closeWall,footGap,vertical,dist,subject:target};
  this.nova.rapidView=view;return view;
 }
}
