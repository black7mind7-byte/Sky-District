// Side journey. The main story stays in orbit throughout a surf run.
// Tides and the board advance on the same fixed physics clock as the city.
import {sat,norm,add,mix,ease,cross,forward} from './numbers.js?build=150';
import {shot} from './cinema.js?build=150';
import {move,speed,rest} from './drive.js?build=150';
import {frame,rail,smooth,leftEdge,rightEdge,water} from './tide.js?build=150';
import {TidalRenderer} from './lagoon.js?build=150';
import {dress,foam} from './shoal.js?build=150';
const {abs,sin,cos,min,max,hypot,atan2,floor,PI}=Math;
export const courses=[['Sunwake','درب الشمس'],['The barrel','جوف الموجة'],['Over the crest','فوق القمة']];
export const route=[
 [57,-14],[111,-8],[167,-16],[222,-10],[276,-3],
 [331,3],[387,9.8],[443,3],[505,11.5],[564,5],
 [635,15.4],[702,30],[776,46],[855,69],[948,97]
];
const sun=norm([1,-.098,.076]);
const sectionOf=i=>min(2,floor(i/5));
export function marker(i,time){
 const [x,u]=route[i],b=frame(x,u,time);
 const right=norm([0,b.up[2],-b.up[1]]),up=[0,-right[2],right[1]];
 const r=i<5?3.96:i<10?3.48:3.63;
 return {at:add(b.center,up,1.14),right,up,r,x,u,i}
}
export function warm(s){
 if(!s.oceanRenderer)s.oceanRenderer=s.vault.surf??=new TidalRenderer(s.engine,s.j.touch||s.engine.quality<.77)
}
export function enter(s){
 warm(s);
 const a=new Surf(s);
 s.set(a,[a.point],[]);
 a.start();s.p.signal('attune')
}
export class Surf{
 constructor(s){
  this.s=s;this.p=s.p;
  this.id='ocean';this.name=['Cosmic Ocean','المحيط الكوني'];this.surfing=true;
  this.noJets=this.hideFace=true;this.exitName=['Orbit','المدار'];
  this.book=s.j.record.parent??s.j.record;
  this.save=this.book.data.surf??={v:1,inside:false,gates:0};
  this.index=this.save.gates;this.point={id:'tide',name:courses[0],r:0,at:[0,0,0]};
  this.t=0;this.sun=sun;this.stars=[];
  this.bubbles=[];this.trail=[];this.rings=[];this.passed=[];
  this.low=!!s.j.touch;
  this.yaw=0;this.pitch=0;this.lookTime=0;this.bonus=0
 }
 get done(){return this.index===route.length}
 get chapter(){return sectionOf(this.index)}
 get mobile(){return this.s.j.touch}
 start(){
  this.save.inside=true;this.book.put();
  this.place(this.index)
 }
 place(i){
  const p=this.p;
  rest(p,[0,0,0],0,0);
  const start=i&&i<route.length?route[i-1]:[0,-14];
  this.x=start[0];this.u=start[1];
  this.speed=this.cross=this.turn=this.drift=0;this.camLag=null;
  this.started=this.missed=this.paddling=this.fast=this.replayPrompt=false;
  this.trickHeld=false;this.leap=this.landed=this.pivot=null;
  this.surge=this.thrill=this.air=this.reserve=this.tuck=this.recover=this.cheer=0;
  this.comets=[];this.streaks=[];this.fliers=[];this.novaClock=.24;this.giftClock=this.flockId=this.cometId=this.traceClock=0;
  this.boost=0;this.ripple=0;this.bonus=0;this.cool=0;
  this.yaw=this.pitch=this.lookTime=0;
  this.trail.length=this.bubbles.length=this.passed.length=0;
  this.animate(0);this.skyLife(0);this.course();this.s.refresh()
 }
 reset(){
  if(this.s.flash)return;
  this.s.cross(()=>{this.place(this.index);this.p.signal('anchor')},'#ffdfcf')
 }
 leave(){
  const s=this.s;
  if(s.flash)return;
  const gate=s.spaceList.find(t=>t.id==='ocean');
  s.cross(()=>{
   this.save.inside=false;this.book.put();
   s.arrive(gate);
   this.p.signal('anchor')
  },'#ffd6ec')
 }
 input(id,on){
  if(id==='boost')this.fast=on;
  if(id==='lift')this.paddling=on;
  if(id==='climb'||id==='surfJump'){
   this.trickHeld=on;
   if(on)this.jump()
  }
  if(on&&(id==='dive'||id==='surfBurst'))this.burst();
  return true
 }
 // A board stays a board during a trick. The pilot and both feet share
 // its rotating frame, while the camera and the reflection keep sea-up.
 burst(){
  if(this.speed<2||this.reserve>0||this.p.walk<-.14)return;
  this.surge=3.8;this.reserve=5.25;
  this.p.signal('launchGold')
 }
 jump(){
  if(this.leap){this.leap.request=true;return}
  if(this.speed<2||this.recover>.22)return;
  const b=this.basis,velocity=sat((this.speed-8)/52);
  const ramp=smooth(2,20,b.height),carry=sat((this.p.vz+.5)*.095);
  const duration=1.36+.98*velocity+.52*ramp+.31*carry;
  // reserve clearance under the closing lip, including the board's nose
  const room=this.room(b),span=mix(1.13,duration,room);
  this.leap={age:0,span,spin:0,entry:b.height,launch:this.speed,mode:0,
   start:-1,request:false,turns:0,cameraSide:this.u<-73?1:this.u>168?-1:this.u<39?-1:1,amplitude:2.56*span*span,coast:this.cross};
  this.p.signal('resonate')
 }
 room(b){
  const inside=smooth(-14,-6,this.u)*(1-smooth(17,35,this.u));
  return 1-inside*smooth(.04,.54,b.curl)
 }
 aerial(dt){
  this.surge=max(0,this.surge-dt);this.reserve=max(0,this.reserve-dt);
  this.recover=max(0,this.recover-dt);this.cheer=max(0,this.cheer-dt);
  this.thrill=mix(this.thrill,+(this.surge>0),ease(this.surge?5.2:3.2,dt));
  const a=this.leap;
  if(!a)return;
  a.age+=dt;
  if(a.start<0&&a.age>=.139&&(a.request||this.trickHeld)&&a.span-a.age>=.72){
   a.start=a.age;
   a.mode=Math.abs(this.p.side)>.32?Math.sign(this.p.side):0;
   a.turns=(a.span-a.age>=1.91&&a.launch>=43)?2:1;
  }
  if(a.age>=a.span){
   this.air=0;this.recover=.431;this.leap=null;
   this.landed={at:this.t,x:this.x,u:this.u,power:sat(a.amplitude/13),roll:a.mode,count:a.turns};
   this.cheer=1.42;
   this.p.signal(a.turns?'attune':'wave');
   if(a.turns)this.reserve=min(this.reserve,this.surge+.18);
   return
  }
  const phase=sat(a.age/a.span);
  if(a.start>=0){
   const q=smooth(a.start,a.span-.119,a.age);
   a.spin=q*2*PI*a.turns;
  }
  // Ballistic arc at 20.48 m/s². Keep the launch altitude over a
  // descending shoulder, then blend the last section into moving water.
  a.q=phase;
  this.air=4*phase*(1-phase)*a.amplitude
 }
 airbornePose(b,base){
  const a=this.leap;
  this.deckFrame=b;this.tuck=0;this.pivot=base;
  if(!a)return base;
  const w=a.q||0,room=this.room(b),swing=sin(PI*w);
  const slope=(a.entry-b.height)*swing*swing*(1-w);
  const lift=mix(min(2.72,10.8*w*(1-w)),max(this.air*.68,this.air+slope),room);
  const tuck=this.tuck=smooth(.04,.31,w)*(1-smooth(.695,.984,w));
  // Keep lateral steering, let the pitch settle on the actual landing angle.
  const vertical=norm(add(b.up.map(n=>n*(1-tuck)),[0,0,1],tuck));
  const edge=norm(cross(vertical,b.ahead));
  const line=norm(cross(edge,vertical));
  const pitch=.225*sin(2*PI*w)+(a.mode?0:a.spin),bank=a.mode*a.spin;
  const ahead=add(line.map(n=>n*cos(pitch)),vertical,sin(pitch));
  const high=add(vertical.map(n=>n*cos(pitch)),line,-sin(pitch));
  const side=add(edge.map(n=>n*cos(bank)),high,sin(bank));
  const up=norm(cross(ahead,side));
  const out=add(base,[0,0,1],lift);
  this.air=lift;
  // Centroid rotation rather than spinning about the soles. On an
  // overhang, push the centroid toward the free side as the rider tucks.
  const shell=.73*(1-b.up[2]*b.up[2]);
  this.pivot=add(out,b.up,((1-room)*.64+shell)*tuck);
  this.deckFrame={...b,up,side,ahead};
  return add(this.pivot,add(vertical,up,-1),.716)
 }
 // A shoal and each falling star have a fixed world-space trajectory.
 skyLife(dt){
  this.giftClock-=dt;this.novaClock-=dt;
  const x=this.x,here=this.basis.center;
  for(let i=this.fliers.length-1;i>=0;i--){
   const f=this.fliers[i];f.age+=dt;
   if(f.age>11.27||f.at[0]+f.dir[0]*f.age<x-36)this.fliers.splice(i,1)
  }
  if(this.giftClock<=0){
   const id=this.flockId++,v=this.speed,side=id%2?-1:1,wings=id%4===1||id%4===3;
   this.giftClock=(wings?3.54:2.97)-1.17*sat(v/56);
   const d=id===0?12.2:20+v*.66+5*cos(id*7.2);
   const spread=side*(7.3+1.6*sin(id*3.76)+v*.135);
   const cut=sin(id*4.11);
   const h=here[2]+(wings?8.95:5.07)+.096*v+1.34*cut;
   const q={at:[x+d,here[1]+spread,h],dir:[.39+.53*v,-side*(3.66+.038*v),0],age:id===0?1.1:0,id,size:(wings?2.85:2.36)+.023*v,side,wings};
   if(id===0){
    this.fliers.push({at:[x+33,here[1]-15,here[2]+10.4],dir:[2.1,3.55,0],age:1.46,id:-1,size:3.54,side:-1,wings:true})
   }
   this.fliers.push(q)
  }
  for(let i=this.comets.length-1;i>=0;i--){
   const c=this.comets[i];c.age+=dt;
   if(c.age>3.22||c.x<this.x-60)this.comets.splice(i,1)
  }
  if(this.novaClock<=0){
   const k=this.cometId++,side=k%2?1:-1;
   // The inner rim comes first so that the first splash is visible
   // from the beach. Later impacts reach the outside of each swell.
   const rim=k%4>=2;
   let lane=side<0?(rim?-205:-72):(rim?308:161);
   if(abs(lane-this.u)<56)lane=side<0?-208:311;
   if(abs(lane-this.u)<56)lane=side<0?-82:166;
   const distance=abs(lane-this.u);
   const reach=max(this.mobile?244:129,distance*(this.mobile?3.7:1.76))+min(114,this.speed*1.95);
   const scale=sat(reach/205,.87,1.81);
   this.comets.push({k,side,age:-1.89,x:x+reach,u:lane,scale});
   this.novaClock=3.86+.69*sin(k*4.5)
  }
  this.traceClock-=dt;
  if((this.leap||this.thrill>.12)&&this.traceClock<=0){
   const {ahead,side}=this.deckFrame;
   const tail=add(this.p.position,ahead,-1.17);
   this.streaks.push({l:add(tail,side,-.237),r:add(tail,side,.237),t:this.t,air:this.air});
   this.traceClock=.019
  }
  while(this.streaks.length&&this.streaks[0].t<this.t-.485)this.streaks.shift()
 }
 steer(dx,dy,touch){
  const k=touch?.005:.0036;
  this.yaw=sat(this.yaw+dx*k,-.95,.95);
  this.pitch=sat(this.pitch-dy*k,-.38,.57);
  this.lookTime=.65;return true
 }
 interact(){
  if(this.missed){this.reset();return}
  if(this.done){
   this.s.cross(()=>{this.index=0;this.place(0);this.p.signal('attune')},'#f7e1b7')
  }
 }
 course(){
  const p=this.point,s=this.s;
  this.rings.length=0;
  if(this.missed||this.done){
   p.name=this.missed?['Retry ring','أعد الحلقة']:['Free surf','تزلّج حر'];
   p.at=add(this.p.position,[0,0,0]);p.r=0;s.places=[];return
  }
  for(let i=this.index;i<min(route.length,this.index+3);i++){
   if(i>this.index&&route[i][0]-this.x>142)break;
   this.rings.push(marker(i,this.t))
  }
  const ring=this.rings[0];
  p.name=courses[this.chapter];p.at=ring.at;p.r=0;s.places=[p]
 }
 check(lastX,lastU,dt,lastPoint){
  if(this.done||this.missed)return;
  const [x,u]=route[this.index];
  if(lastX>x||this.x<x||lastX===this.x)return;
  // Swept crossing in the moving hoop's plane. A close pass on the
  // reverse side of the curling lip cannot earn a ring through the water.
  const h=sat((x-lastX)/(this.x-lastX)),now=this.t-(1-h)*dt;
  const railU=mix(lastU,this.u,h),b=frame(x,railU,now),g=marker(this.index,now);
  // An airborne rider must actually pass through the hoop. Sweeping the
  // body centre prevents a high jump above the hoop earning it from below.
  const rider=lastPoint?lastPoint.map((v,k)=>mix(v,this.p.position[k]+.895*this.deckFrame.up[k],h)):add(b.center,b.up,1.04);
  const radial=hypot(g.at[1]-rider[1],g.at[2]-rider[2]);
  if(radial>g.r-.08||abs(railU-u)>8){
   this.missed=true;this.p.signal('warning');this.s.refresh();return
  }
  this.passed.push({i:this.index,ring:g,t:now,error:radial});
  this.index++;this.bonus=this.index%5===0?2.35:.62;this.ripple=1;
  this.save.gates=max(this.save.gates,this.index);this.book.put();
  this.p.signal(this.done?'liberated':this.index%5?'resonate':'attune');
  this.s.refresh()
 }
 step(dt){
  const p=this.p;this.t+=dt;
  this.bonus=max(0,this.bonus-dt);this.ripple=max(0,this.ripple-dt*1.62);
  this.lookTime-=dt;
  if(this.lookTime<0){this.pitch*=Math.exp(-dt*2.6);this.yaw*=Math.exp(-dt*2.6)}
  const lastPoint=this.leap?add(p.position,this.deckFrame.up,.895):null;
  const brake=p.walk<-.14;
  if(brake)this.surge=0;
  this.aerial(dt);
  const thrust=this.paddling||p.walk>.09||this.fast||this.surge>0;
  const lastX=this.x,lastU=this.u;
  if(thrust||abs(p.side)>.14)this.started=true;
  const riding=this.started&&!brake,forwardSpeed=!riding?0:this.surge>0?68:this.fast?28.5:thrust?18.4:10.25;
  this.speed=mix(this.speed,forwardSpeed,ease(brake?5.75:this.surge?3.86:this.leap?.823:thrust?2.77:1.37,dt));
  if(this.speed<.015&&!riding)this.speed=0;
  this.boost=mix(this.boost,+(riding&&(this.fast||this.surge>0)),ease(5.9,dt));
  const axis=abs(p.side)>.075?sat((abs(p.side)-.075)/.925)*Math.sign(p.side):0;
  // A short carve builds progressively. Neutral input damps the lateral
  // velocity, never steers at an unearned gate on the player's behalf.
  this.turn=mix(this.turn,axis,ease(axis?7.2:11.4,dt));
  const turnSpeed=min(this.speed*1.12,13.65+this.boost*3.6+this.thrill*14.4);
  this.cross=mix(this.cross,this.turn*turnSpeed*(this.leap?.485:1),ease(this.leap?3.7:10.4,dt));
  this.x+=dt*this.speed*(1-.17*Math.abs(this.turn));
  let u=sat(this.u+this.cross*dt,leftEdge,rightEdge);
  u=rail(this.x,u,this.t);
  if(abs(u-(this.u+this.cross*dt))>.002)this.cross*=.38;
  this.u=u;
  this.animate(dt);
  this.check(lastX,lastU,dt,lastPoint);this.course();this.skyLife(dt);
  this.passed=this.passed.filter(q=>this.t-q.t<1.35)
 }
 animate(dt){
  const p=this.p,x=this.x,u=this.u;
  const steer=sat(this.cross/max(this.speed,5),-.94,.94);
  const drift=this.drift=dt?mix(this.drift,steer,ease(12.4,dt)):steer;
  const sea=this.basis=frame(x,u,this.t,drift),turn=this.turn,speedRatio=sat(this.speed/28.5);
  const previous=this.pivot||p.position;
  const deck=this.airbornePose(sea,add(sea.center,sea.up,.145)),b=this.deckFrame;
  const velocity=dt?add(this.pivot,previous,-1).map(n=>n/dt):[0,0,0];
  move(p,deck);speed(p,this.started?velocity:[0,0,0]);
  p.ground=!this.leap;p.state='Surf';p.run=p.held=p.power=p.dive=p.climb=p.glide=false;
  p.coat=[0,1,1];
  const yaw=-1.03+.08*turn,right=add(b.side.map(v=>v*cos(yaw)),b.ahead,-sin(yaw));
  const gaze=cross(right,b.up);
  p.yaw=atan2(sea.ahead[1],sea.ahead[0]);p.facing=atan2(gaze[1],gaze[0]);
  const bend=sat(.08+.35*speedRatio+.29*abs(turn)+.17*(1-sea.up[2])+.53*this.tuck+.47*smooth(.0,.34,this.recover)+.16*this.boost+.06*sin(this.t*4.6+x*.18));
  p.actor={surf:true,t:this.t,tuck:this.tuck,pitch:atan2(gaze[2],hypot(gaze[0],gaze[1])),
   roll:atan2(-right[2],b.up[2]),brace:bend,turn,drive:speedRatio,axes:[...gaze,...right,...b.up]};
  this.s.speed=speedRatio;
  // The player and water stay in lockstep. Damp the follow boom relative
  // to the deck instead of lagging the collision point or pursuit target.
  const follow=frame(this.x-5.93,this.u,this.t);
  const center=add(add(follow.center,follow.up,1.285),[0,0,1],.61);
  const camera=add(add(center,sea.center,-1),follow.side,.32-.74*this.turn);
  const lag=this.camLag;
  this.camLag=dt&&lag?camera.map((v,i)=>mix(lag[i],v,ease(6.7,dt))):camera;
  if(dt>0){
   this.cool-=dt;
   if(this.cool<=0&&this.speed>.95&&!this.leap){
    this.cool=1/44;
    this.trail.push({x,u,t:this.t,cross:this.cross*.025,boost:this.boost,
     speed:this.speed,bend:this.turn,entry:this.recover,axis:sea});
    if(this.trail.length>72)this.trail.shift()
   }
   while(this.trail.length&&this.t-this.trail[0].t>1.46)this.trail.shift()
  }
 }
 view(aspect){
  const b=this.basis,t=this.t,portrait=1-smooth(.53,1.46,aspect);
  const flightView=sat(this.air/8);
  const dist=5.92+.71*portrait+.86*this.boost+1.59*this.thrill+.91*flightView+sat(this.p.zoom-4.49,-.81,1.43);
  // Track a second point on the actual section behind the board. Keeping
  // the camera on its air side prevents clipping on the vertical wall.
  const follow=frame(this.x-dist,this.u,t);
  const base=add(add(follow.center,follow.up,1.285),[0,0,1],.61);
  const boom=add(base,follow.side,.32-.74*this.turn);
  const eyeLag=add(b.center,this.camLag);
  let eye=boom.map((v,i)=>mix(v,eyeLag[i],i?.77:0));
  eye=add(add(eye,follow.up,.212*portrait),[0,0,1],portrait*.138);
  const look=forward(this.yaw,this.pitch);
  if(abs(this.yaw)+abs(this.pitch)>.001){
   // Move the look boom along the air side of the wave. A straight
   // lateral offset would cut through a steep or concave section.
   const x=eye[0]+dist*(1-look[0])*.66;
   const slide=-dist*look[1]*(.25+.69*sat(b.up[2]));
   const q=this.u+slide/sat(follow.span,.82,1.23);
   const pad=frame(x,q,t),du=sat(pad.up[2]);
   const lift=1.26+portrait*.212+max(-.52,-dist*look[2])*(.63+.33*du);
   let safe=add(add(pad.center,pad.up,lift),[0,0,1],.61+.138*portrait);
   const weight=smooth(0,.47,abs(this.yaw)+1.64*abs(this.pitch));
   const loose=add(eye,follow.side,slide);
   loose[0]=x;loose[2]+=max(-.63,-dist*look[2]);
   eye=loose.map((n,k)=>mix(n,safe[k],weight))
  }
  eye[2]+=this.air+flightView*.86;
  if(this.leap){
   // While looking sideways into a hollow wall the camera can reach
   // the steeper section several metres behind the rider. Pull it
   // along the local normal, keeping the inspection angles responsive.
   const inner=1-this.room(follow);
   const move=smooth(.0,1.6,this.air)*smooth(.06,.58,abs(this.yaw)+abs(this.pitch));
   eye=add(eye,follow.up,1.34*inner*move)
  }
  const target=add(this.pivot||this.p.position,b.up,.79);
  target[1]+=.29+.108*portrait+.28*this.turn;
  target[2]+=.48+.29*portrait;
  target[2]-=flightView*.47;
  // A side-on view keeps the rider visible behind the nose during a
  // somersault. Hold the horizon steady and return before touchdown.
  let reveal=0;
  if(this.leap?.turns){
   const a=this.leap;
   const turn=sat((a.age-a.start)/(a.span-a.start));
   reveal=smooth(0,.305,turn)*(1-smooth(.68,1,turn));
   const safe=(1-smooth(.04,.83,abs(this.yaw)+abs(this.pitch)));
   const sign=a.cameraSide;
   const sideView=a.mode?.24:.91;
   const arc=sign*reveal*sideView*safe;
   const delta=add(eye,target,-1),dx=delta[0],dy=delta[1],pull=1-.395*reveal*safe;
   eye=[target[0]+pull*(dx*cos(arc)+dy*sin(arc)),
    target[1]+pull*(dy*cos(arc)-dx*sin(arc)),mix(eye[2],target[2]+.38,reveal*.78*safe)];
  }
  // On a high jump just outside the barrel, a manually panned boom
  // could swing into the underside. Bound only its inward component
  // against the actual moving lip, from either viewing aspect.
  if(this.leap&&this.u< -5&&this.u> -34&&this.air>3.2){
   const limit=water(eye[0],47.66,t)[1]-1.25;
   const gain=smooth(3.2,7.21,this.air)*(1-smooth(-10,-5,this.u));
   eye[1]-=max(0,eye[1]-limit)*gain
  }
  const v=shot(eye,target,56+15*portrait+4.75*this.boost+7.75*this.thrill+2.77*flightView-reveal*7.52,0,aspect);
  v.footGap=0;return v
 }
 draw(e,p,v,vp,lens,t){
  this.s.oceanRenderer.draw(this,e,p,v,vp,lens,this.t);
  const g=this.s.vault.g;
  dress(this,g,v);
  g.draw(v,vp,this.t,.75)
 }
 fx(f,v,t){foam(this,f,v)}
 state(W){
  if(this.leap?.turns)return this.leap.turns===2?W('DOUBLE','مزدوجة'):this.leap.mode?W('ROLL','لفّة'):W('FLIP','شقلبة');
  if(this.leap)return W('AIR','قفزة');
  if(this.cheer>0&&this.landed?.count)return W('LANDED','هبوط')+' ×'+this.landed.count;
  if(this.surge)return W('COSMIC','كوني');
  if(this.done)return W('FREE SURF','تزلّج حر');
  return W('RING ','حلقة ')+(this.index+1)+'/15'
 }
 title(W){
  return this.done?W('Free surf','تزلّج حر'):W(...courses[this.chapter])+'  '+(this.index%5)+'/5'
 }
 markers(){return true}
 button(W){
  if(this.missed)return W('Retry ring','أعد الحلقة');
  if(this.done)return W('Replay surf','أعد التزلّج');
  return ''
 }
 help(W){
  const intro=this.mobile?W('Hold the wave to paddle. Steer left or right with the stick. Pull back to brake. Gold boosts.','استمر على زر الموجة للانطلاق. وجّه بالعصا واسحبها للخلف للفرملة. الزر الذهبي للتسريع.'):
   W('Hold W to paddle. A / D carves left and right. S brakes, Shift boosts, R retries a ring.','انطلق بـ W. وجّه بـ A و D. للفرملة S، وللتسريع Shift، ولإعادة الحلقة R.');
  const line=W('Ride five rings on the surface, five inside the curl and five over the open shoulder. No flight here.','اجتز خمس حلقات على السطح وخمسًا داخل الالتفاف وخمسًا فوق كتف الموجة المفتوح. الطيران متوقف هنا.');
  const moves=this.mobile?
   W('Tap Cosmic for a speed burst. Tap Jump or hold it to flip. Steer sideways for a roll.','اضغط «كوني» للسرعة. المس «قفز» أو استمر للشقلبة. وجّه يمينًا أو يسارًا للّفة الجانبية.'):
   W('While moving, C gives cosmic speed. Tap E to jump or hold E to flip. A / D adds a side roll.','أثناء الحركة اضغط C لسرعة كونية. انقر E للقفز أو استمر للشقلبة. اضغط A أو D للّفة الجانبية.');
  return intro+' '+moves+' '+line+' '+(this.mobile?W('Tap Orbit to leave.','اضغط المدار للخروج.'):W('B returns to orbit.','للعودة إلى المدار اضغط B.'))
 }
 hint(W){
  if(this.leap){
   if(this.leap.turns===2)return W('Double flip · Spot your landing','شقلبة مزدوجة · ترقّب الهبوط');
   if(this.leap.turns)return this.leap.mode?W('Barrel roll · Keep your line','لفّة جانبية · حافظ على مسارك'):W('Backflip · Ready to land','شقلبة خلفية · استعد للهبوط');
   return this.mobile?W('Hold Jump to flip','استمر على قفز للشقلبة'):W('Hold E to flip · A / D to roll','استمر على E للشقلبة · A أو D للّف')
  }
  if(this.cheer>.22&&this.landed?.count)return W('Clean landing · ', 'هبوط متقن · ')+(this.landed.count===2?W('Double flip','شقلبة مزدوجة'):this.landed.roll?W('Barrel roll','لفّة جانبية'):W('Backflip','شقلبة خلفية'));
  if(this.missed||this.done){
   const away=this.u<-58||this.u>158;
   if(this.surge||this.t%9<4.33)return this.mobile?
    W('Cosmic for speed · Hold Jump to flip','كوني للسرعة · استمر على قفز للشقلبة'):
    W('C for cosmic speed · Hold E to flip','C للسرعة الكونية · استمر على E للشقلبة');
   if(away&&this.t%9<6)return W('Outer swell · Jump off the crest','الموج الخارجي · اقفز من القمة')
  }
  if(this.missed)return this.mobile?W('Missed a ring · Tap Retry ring or surf freely','فاتتك الحلقة · أعد المحاولة أو تابع التزلّج بحرية'):
   W('Missed a ring · Enter to retry or keep surfing','فاتتك حلقة · أعدها بـ Enter أو تابع التزلّج');
  if(this.done)return this.bonus>0?W('15 / 15 · All three surf missions complete','١٥ / ١٥ · أنهيت مهمات التزلّج الثلاث'):
   this.mobile?W('Free surf · Tap Orbit to leave','تزلّج حر · اضغط المدار للخروج'):W('Free surf · B returns to orbit','تزلّج حر · عد إلى المدار بـ B');
  if(!this.started)return this.mobile?W('Hold the wave · Hold Jump to flip','استمر على زر الموجة · اضغط مطوّلًا على قفز للشقلبة'):
   W('Hold W to surf · C speed · Hold E to flip','انطلق بـ W · للسرعة C · استمر على E للشقلبة');
  if(this.surge&&this.surge>2.5)return this.mobile?W('Cosmic speed · Hold Jump','سرعة كونية · استمر على قفز'):W('Cosmic speed · Hold E for a double flip','سرعة كونية · استمر على E لشقلبة مزدوجة');
  if(this.bonus>.65)return this.index===5?W('Sunwake complete · Ride inside the curl','اكتمل درب الشمس · ادخل جوف الموجة'):
   W('Barrel complete · Carve right and climb','اكتمل مسار الجوف · انعطف يمينًا واصعد');
  const i=this.index,[x,u]=route[i],delta=u-this.u-.212*this.cross,wide=abs(delta)>2.3;
  if(wide){
   if(delta>0)return i>=12&&this.u>=45?W('↗ Ride right down the far side','↗ انزل يمينًا على الجانب الآخر'):
    this.mobile?W('↗ Steer right toward the gold ring','↗ وجّه يمينًا نحو الحلقة الذهبية'):W('D · Carve right toward the gold ring','D · اتجه يمينًا نحو الحلقة الذهبية');
   return this.mobile?W('↖ Steer left toward the gold ring','↖ وجّه يسارًا نحو الحلقة الذهبية'):W('A · Carve left toward the gold ring','A · اتجه يسارًا نحو الحلقة الذهبية')
  }
  return i<5?W('Hold your line · Through the gold ring','حافظ على المسار · اعبر الحلقة الذهبية'):
   i<10?W('Hold your line inside the barrel','حافظ على مسارك في جوف الموجة'):
    i<13?W('Ride the shoulder up to the crest','اتبع كتف الموجة حتى القمة'):W('Ride down the far side','انزل على الجانب الآخر من الموجة')
 }
}
