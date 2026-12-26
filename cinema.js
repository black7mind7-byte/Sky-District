// Camera, cast and blocking share the same 120 Hz transport as flight.
import {add,angle,basis,forward,mix,norm,rad,sat,TAU} from './numbers.js?build=150';
import {sub,spot,bound,webLight,mountPose,up,hot,snow,gold,azure} from './fins.js?build=150';
import {sceneA,cards} from './dialogue.js?build=150';
const {cos,sin,PI}=Math;
export const ramp=(a,b,t)=>{const s=sat((t-a)/(b-a));return s*s*(3-2*s)};
export const turn=(a,b,k)=>a+angle(b-a)*k;
export function shot(eye,subject,fov,width,aspect){
 const ray=sub(subject,eye),dir=norm(ray),vertical=fov*rad;
 const dist=Math.max(Math.hypot(...ray),width/(2*aspect*Math.tan(.5*vertical)));
 const right=norm([-dir[1],dir[0],0]);
 return {eye:add(subject,dir,-dist),dir,subject,right,vertical,dist,hidden:false,footGap:30}
}
export function blendCamera(a,b,s){
 if(!a||s>=1)return b;
 if(!s)return a;
 const eye=spot(a.eye,b.eye,s),toward=spot(add(a.eye,a.dir,a.dist||5),b.subject,s);
 const dir=norm(sub(toward,eye)),right=norm([-dir[1],dir[0],0]);
 return {...b,eye,dir,right,dist:Math.hypot(...sub(toward,eye)),subject:toward,vertical:mix(a.vertical,b.vertical,s)}
}
const lines=cards(sceneA,9.4),last=lines.at(-1),board=last.start+.93;
export const departure=last.end+2.12;
export function place(p,point,yaw){
 [p.x,p.y,p.z]=point;p.yaw=p.facing=angle(yaw);p.pitch=0;
}
export function ride(p,fish,brace=1){
 place(p,fish.seat,fish.yaw);
 p.ground=true;
 if(!p.support?.legend)p.support={fish:true,legend:true,scale:fish.scale};
 Object.assign(p.support,{x:p.x,y:p.y,hi:p.z,yaw:fish.yaw});
 p.actor={pitch:fish.pitch,roll:fish.bank,mount:1,brace,t:fish.t};
}
// Pose offsets from the retained skin's bind matrices. Keep both soles on the
// saddle plane by lowering the pelvis by the length lost to knee flexion.
// Board-space IK for the main suit. The ankle plane is solved first, then
// the torso counter-rotates, keeping both boot soles on their deck pads.
function onBoard(a,pose){
 const {brace:k,t,turn:w,drive:h}=a;
 const sway=sin(2.18*t)+.4*sin(4.31*t);
 const tuck=a.tuck||0;
 const drop=.105+.117*k+.084*tuck;
 pose.pelvis=[0,0,0,-drop];
 pose.waist=[-8-12*k-9*tuck,12+8*w,-6-11*k-12*w];
 pose.chest=[-7-5*k-8*tuck,13+7*w,-3+4*w];
 pose.neck=[6+7*k,14-5*w,6];
 pose.head=[7+8*k+sway,17-6*w,4+5*w];
 const axis=(m,q)=>[m[0]*q[0]+m[3]*q[1]+m[6]*q[2],m[1]*q[0]+m[4]*q[1]+m[7]*q[2],m[2]*q[0]+m[5]*q[1]+m[8]*q[2]];
 const back=(m,q)=>[0,3,6].map(i=>m[i]*q[0]+m[i+1]*q[1]+m[i+2]*q[2]);
 const angles=(f,r,u)=>[atan(f[2],Math.hypot(f[0],f[1])),atan(f[1],f[0]),atan(-r[2],u[2])];
 const atan=(y,x)=>Math.atan2(y,x)/rad;
 const L=Math.hypot(.4,.02),R=Math.hypot(.41,.03),A=Math.atan2(.02,.4),B=Math.atan2(-.03,.41);
 for(const sign of [-1,1]){
  const s=sign<0?'l':'r';
  const dx=sign*.184-.021,dy=sign*.219,z=.91-drop-.107;
  const height=Math.sqrt(dy*dy+z*z-.0001),reach=Math.hypot(height,dx);
  const knee=-Math.acos(sat((reach*reach-L*L-R*R)/(2*L*R),-1,1));
  const hip=Math.atan2(dx,height)+Math.acos(sat((L*L+reach*reach-R*R)/(2*L*reach),-1,1))-A;
  const spread=Math.atan2(.01*sign,height)-Math.atan2(dy,z);
  const roll=basis(0,0,spread),bend=knee+A-B;
  pose['thigh_'+s]=angles(...[0,3,6].map(i=>axis(roll,basis(0,hip,0).slice(i,i+3))));
  pose['calf_'+s]=[bend/rad,0,0];
  const foot=basis(sign>0?.49:.061,0,0),pitch=basis(0,hip+bend,0);
  pose['foot_'+s]=angles(...[0,3,6].map(i=>back(pitch,back(roll,foot.slice(i,i+3)))));
  const bob=sin(t*3.09+sign)*3;
  pose['arm_'+s]=[(sign>0?9:-17)+15*w+bob,sign*5,-sign*(33+22*h+8*k+bob)*(1-.74*tuck)-16*w];
  pose['fore_'+s]=[12+11*k-sign*5+2*sway+48*tuck,0,sign*4];
  pose['hand_'+s]=[-8+4*sway,sign*5,-sign*7];
  pose['vane_'+s]=[-6,sign*4,-sign*(8+k*7)]
 }
}
export function perform(p,pose){
 const a=p.actor;if(!a)return;
 if(a.surf){onBoard(a,pose);return}
 const {mount:m=0,t,brace=0,reply=0,reach=0,glance=0,lift=0,nod=0}=a;
 const b=sin(2.35*t),k=a.blend??1;
 const output=(n,free,seated)=>{
  const v=pose[n];
  for(let i=0;i<v.length;i++)v[i]=mix(v[i],mix(free[i],seated[i],m),k)
 };
 const knee=14+12*brace+1.5*b,hip=knee+3;
 output('pelvis',[-3+2*b,0,3*sin(t*1.6),.013*b],[0,0,0,-.019-.81*(1-cos(knee*rad))]);
 output('waist',[-2+reply*6,4*b,0],[-7-11*brace,0,0]);
 output('chest',[1.7*b+3*reply,5*reach,-4*reply],[1.6*b-5*brace,-5,0]);
 output('neck',[2+3*nod,glance*.22,4*reach],[4+2*brace,0,0]);
 output('head',[-3+8*reply-8*reach+7*nod+2*sin(t*3.2),glance+3*b,6*reply-5*reach],[3+9*brace+glance*.2+(a.gaze||0)+5*nod,glance,2*b]);
 for(const s of [-1,1]){
  const side=s<0?'l':'r',wave=sin(t*2.1+s);
  const present=s<0?reply:reach;
  output('thigh_'+side,[(s<0?29:7)+5*wave+22*lift,s*4,-s*6],[hip+s*3,s*3,0]);
  output('calf_'+side,[(s<0?-56:-31)-5*wave-35*lift,0,0],[-2*knee,0,0]);
  output('foot_'+side,[-18-9*lift,0,0],[knee-3-s*3,0,0]);
  output('arm_'+side,[-15+8*wave+53*present-11*lift,s*3,-s*(16+8*wave+23*lift+7*reply+37*(a.open||0))],[3-11*brace+3*wave+31*present,s*4,-s*(21+17*brace+3*wave)]);
  output('fore_'+side,[21+42*present+6*wave,0,s*4],[22+5*brace,0,s*3]);
  output('hand_'+side,[present*5,s*9,0],[0,s*4,0]);
  output('vane_'+side,[-3,s*6,-s*(11+lift*17)],[-6,s*17,-s*(16+13*brace)]);
  const air=a.flight||0;
  if(air){
   const keys=['thigh_','calf_','foot_','arm_','fore_','vane_'];
   const glide=[[6+s*7+wave*4,0,-s*4],[-17+s*6,0,0],[-24,0,0],[-6+s*8,s*6,-s*26],[12,0,0],[-7,13*s,-s*29]];
   for(let i=0;i<keys.length;i++){
    const o=pose[keys[i]+side];
    for(let j=0;j<3;j++)o[j]=mix(o[j],glide[i][j],air)
   }
  }
 }
 if(a.flight)pose.head[0]+=38*a.flight;
}

export class Film{
 constructor(j){
  const p=j.p,r=j.rescue;
  this.j=j;this.start=p.position;this.facing=p.facing;
  this.live=j.io.view?.();this.caught=bound(r);
  this.originTime=r.elapsed;
  this.time=j.stage==='RESCUED'?0:j.stage==='DIALOGUE'?(lines[j.data.cue]?.start??last.end):departure;
  this.skip=0;this.transport=0;
  j.io.stream?.prefetch('voyage');
  this.block()
 }
 step(dt){
  this.transport+=dt;
  if(this.skipRequested){this.j.handoff(this,true);return}
  if(this.j.stage==='RESCUED'||this.j.stage==='DIALOGUE'){
   this.time=Math.min(departure,this.time+dt);
   this.block();
   if(this.time>=departure){
    this.j.record.go('AUTO_RIDE',{cue:0})
   }
  }else if(this.j.io.stream){
   const voyage=this.j.io.stream.need('voyage');
   if(voyage)voyage.advance(this,dt)
  }
 }
 block(){
  const j=this.j,p=j.p,r=j.rescue,t=this.time;
  const loc=(x,y,z)=>r.local(x,y,z),yaw=r.yaw+PI/2;
  const cue=lines.find(c=>t>=c.start&&t<c.end);
  if(j.stage==='RESCUED'&&t>=lines[0].start)j.record.go('DIALOGUE',{cue:0});
  if(j.stage==='DIALOGUE'&&j.data.cue!==(cue?.index??lines.length)){
   j.data.cue=cue?.index??lines.length;j.record.put()
  }
  this.card=cue;
  const u=cue?(t-cue.start)/cue.duration:0,emote=sin(PI*u);
  const reply=cue?.who==='pilot'?emote:0,answer=cue?.who==='koi'?emote:0;
  const clock=t+this.originTime,lift=ramp(board,board+.89,t),settled=ramp(board+1.52,board+3.41,t);
  const orbit=ramp(2.11,8.01,t),theta=PI+TAU*orbit,w=ramp(.35,2.36,t),arrive=ramp(7.46,9.44,t);
  const radius=5.31+.44*sin(theta*2);
  const arc=loc(3.42+radius*cos(theta),radius*sin(theta),.16+.91*sin(theta*2.1));
  const back=ramp(board-.53,board+1.26,t);
  const swim=loc(-2.35+.122*cos(t*1.41)+1.6*back,-.08*sin(t*1.11),.321+.102*sin(t*2.)-.89*back+.44*settled);
  const swimYaw=yaw-.033*sin(t*2.25);
  const a=this.caught;
  const at=spot(spot(a.at,arc,w),swim,arrive);
  const face=turn(turn(a.yaw,r.yaw-PI,w)-TAU*orbit,swimYaw,arrive);
  const flare=ramp(board+2.75,board+4.03,t);
  const thrust=ramp(board+3.44,board+4.76,t);
  const pitch=mix(mix(a.pitch,.19*cos(2*theta),w),-.033+.035*sin(2.6*t)+.055*answer*sin(5*t)-.084*back+.17*settled,arrive);
  const roll=mix(mix(a.bank,.24*sin(theta)+.39,w),.035*sin(1.64*t),arrive);
  this.fish=mountPose(at,face,pitch,roll,clock,mix(a.open,.83,ramp(.03,1.58,t))-.4*arrive+.57*flare,thrust,1.28);
  this.fish.flash=.25*answer*(.55+.45*sin(11*t))+.39*sin(PI*flare);
  const hero=loc(3.42,-.26,-1.08+.11*sin(2.16*t)+.19*sin(PI*orbit));
  const come=ramp(.05,3.17,t),level=spot(this.start,hero,come);
  level[2]+=sin(PI*come)*1.64;
  const hiking=spot(level,this.fish.seat,ramp(board+.68,board+3.09,t));
  hiking[2]+=2.62*lift*(1-settled);
  const following=turn(this.facing,yaw-PI,ramp(.47,2.5,t))-TAU*orbit;
  const bow=turn(following,yaw-PI,arrive),mount=ramp(board+2.59,board+3.41,t);
  const facing=bow+PI*ramp(board+.8,board+2.67,t)+angle(face-yaw)*mount;
  place(p,hiking,facing);
  const brace=ramp(board+3.12,departure,t);
  if(mount>=1)ride(p,this.fish,brace);
  else p.actor={t,pitch:pitch*mount,roll:roll*mount,mount,brace,lift:lift*(1-settled),reply,
   reach:(.39+.61*sin(t*1.37)**2)*answer,blend:ramp(.02,.67,t),
   nod:.79*reply*sin(u*TAU*1.63)+.66*answer*sin(u*TAU),glance:9*sin(.7*t)*emote};
 }
 view(aspect){return this.gift?this.gift.view(aspect):this.path?this.path.look(aspect):this.interlude(aspect)}
 interlude(aspect){
  const j=this.j,p=j.p,r=j.rescue,t=this.time;
  const take=(e,q,fov,width)=>shot(r.local(...e),r.local(...q),fov,width,aspect);
  const pair=take([3.32,-9.8,1.28],[.82,0,.06],39,8.52);
  if(t<9.4){
   const release=take([.61,-15.32,3.49],[.29,0,.14],44,17.3);
   const ring=take([8.7-9.88*ramp(2,8,t),-19.1,10.12+3.67*sin(PI*ramp(1.49,8,t))],[2.18,0,-.42],47,20.86);
   const moving=blendCamera(release,ring,ramp(1.17,3.13,t));
   const arrive=blendCamera(moving,pair,ramp(6.08,9.4,t));
   return blendCamera(this.live,arrive,ramp(0,2.29,t))
  }
  const card=this.card,u=card?(t-card.start)/card.duration:1;
  if(t>=last.start){
   const follow=take([4.3-11.73*ramp(board+.86,departure,t),-10.67+4.28*ramp(board+2,departure,t),1.39+3.58*ramp(board,departure,t)],[.6,0,.55+.59*liftAmount(t)],43,10.44);
   return blendCamera(pair,follow,ramp(last.start,board+1.28,t))
  }
  if(card.who==='pilot'){
   const q=add(p.position,up,1.273);
   const eye=r.local(1.82+.23*u,-2.08-.43*u,.54+.31*sin(card.index*1.6)+.21*u);
   return shot(eye,add(q,r.across,-.204),34,1.87,aspect)
  }
  if(card.index===4)return take([5.27-2.61*u,-6.84-.92*u,1.2-.98*u],[1.45,0,.09],38,6.38);
  const eye=r.local(4.14-.37*u,-4.53+.28*u,.67+.42*cos(card.index)+.38*u);
  const focus=add(this.fish.eye,r.across,-.59*ramp(1.25,1.83,aspect)*(1-ramp(1.88,2.12,aspect)));
  return shot(eye,add(focus,up,-.125),35,3.91,aspect)
 }
 fx(f,v,elapsed){
  if(this.gift){this.gift.fx(f);return}
  if(this.path){this.j.voyage.fx(f,this.path,elapsed);return}
  const r=this.j.rescue,t=this.time,k=1-ramp(.06,1.53,t);
  if(k>0)webLight(f,r,t+this.originTime,k);
  if(t<3.34){
   const a=ramp(0,3.34,t);
   for(let i=0;i<(this.j.touch?71:141);i++){
    const seed=(i*.618034)%1,h=1.4+(1+seed)*5.8*a,d=i*2.392;
    const v=r.local(h*cos(d),2*sin(d*3)*a,.81*h*sin(d)-6.6*a*a+sin(t*2+d));
    const q=add(add(v,r.across,.193*cos(d+5*t)),up,.25*sin(d+5*t)-.41*a);
    f.line(v,q,.046,(i%3?azure:snow),(1-a)*.93,.012);
    f.spot(v,.15,hot,(1-a)*.86)
   }
  }
  const p=this.j.p;
  if(!p.ground){
   const live=ramp(.21,1.08,t)*(1-(p.actor?.mount||0));
   const thrust=.65+.77*(p.actor?.lift||0)+.21*sin(8*t);
   for(const s of [-1,1]){
    const foot=add(add(p.position,forward(p.facing+PI/2),s*.17),up,.108);
    f.spot(foot,.135,azure,live);
    f.line(foot,add(foot,up,-.64*thrust),.082,s<0?azure:[1,.34,.71],live*.72,.008)
   }
  }
  const hue=this.fish,at=hue.point(3.04,0,-.122);
  if(this.card?.who==='koi'){
   const a=(t-this.card.start)*1.24%1;
   f.spot(at,.37,gold,.51*(1-a));f.loop(add(at,hue.axis(0),.57*a),.059+.27*a,hue.axis(1),hue.axis(2),.024,hot,.69*(1-a),0,TAU,.059,22)
  }
 }
}
const liftAmount=t=>ramp(board,board+.83,t)*(1-ramp(board+1.8,board+3,t));
