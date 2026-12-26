import {add,forward,dot,norm,mix,ease,sat,angle} from './numbers.js?build=150';

const minus=(a,b)=>add(a,b,-1);
const dist=(a,b)=>Math.hypot(...minus(a,b));
const hash=x=>{const n=Math.sin(x*147.381+17.314)*45361.277;return n-Math.floor(n)};
const centre=p=>[p.x,p.y,p.z+1.05];
const live=q=>q.hp>0&&!q.lifting;
// Ambient groups are small and separated by a full kilometre of actual
// flight. Scripted rescue and campaign guards use their own formations.
export const interval=1000,capacity=12;
const patrolSize=2;
const encounter=p=>p.story?.mission?.battle||p.story?.rescue?.arena||p.story?.startingRescue;
export const skyTint=[[.02,.87,1],[1,.038,.18],[1,.62,.037]];

// All distances are world metres at the movement clock. Players can outrun a wave.
export class Swarm {
 constructor(){this.reset()}
 reset(){
  this.enemies=[];this.nets=[];this.ticks=0;this.time=0;
  this.prev=null;this.lastFlight=false;this.flown=0;this.progress=0;this.wave=0;this.spawned=0;
  this.next=0;this.snare=0;this.grace=0;this.heldId=0;this.recent=0;this.pulse=0;
  this.volley=0;this.attacker=0;this.throws=0;this.dodged=0;this.caught=0;this.broken=0;
  this.hits=0;this.kills=0;this.streak=0;this.score=0;this.lastWin=-10;
  this.flash=0;this.status='';this.hint=0;this.fly=[0,0,0];this.netSource=0
 }
 get slow(){return 1-.64*sat(this.snare/.48)}
 get warn(){return this.enemies.find(e=>e.tell>0&&live(e))}
 get remaining(){return Math.max(1,Math.ceil(interval-this.progress))}
 get active(){return this.enemies.reduce((n,e)=>n+Number(live(e)),0)}
 say(p,event,duration=1.4){
  this.status=event;this.hint=duration;p.signal(event)
 }
 clearSilk(p){
  if(this.snare>.001){
   this.snare=0;this.broken++;this.grace=1.42;this.flash=.42;this.say(p,'break',.78)
  }
 }
 waveIn(p,web=null){
  if(!web&&encounter(p))return 0;
  const wave=web?this.wave:++this.wave,count=web?3:patrolSize;
  const act=this.enemies.filter(live);
  let need=act.length+count-(web?capacity:patrolSize);
  for(const old of act.sort((a,b)=>b.age-a.age))if(need>0){
   old.lifting=.001;old.tell=0;need--
  }
  // The first is close to the forward line. Subsequent slots fan out on both sides.
  const yaw=web?web.yaw:p.yaw,base=forward(yaw),side=forward(yaw+Math.PI*.5);
  const order=hash(wave+47)>.5?1:-1;
  let bank=0;
  for(let i=0;i<count;i++){
   if(web&&!web.guards[i])continue;
   const id=++this.spawned,k=web?i:(id+wave*2-3)%3;
   const phase=hash(id+44)*6.283185,sideSign=(i%2?1:-1)*order;
   const lateral=[1,14.8,15.4,8.1,27.5,29.,3.2][i]*sideSign+(hash(id+719)-.5)*(i?5:1.85);
   const ahead=[32,29,38,47,35,49,24][i]+hash(id+53)*5-2.5;
   const lift=[1,7,4,14,2,13,12][i]+(hash(id+211)-.5)*(i?6:2);
   const target=add(add(centre(p),base,ahead),side,lateral);
   const grade=sat(Math.tan(sat(p.pitch,-.39,.52)),-.44,.56);
   target[2]=Math.max(9,p.z+1.5+lift+ahead*grade);
   if(web){const [x,y,z]=[[-9.4,-1.3,-1.37],[9.4,-1.3,-1.37],[0,3.72,9.36]][i];target.splice(0,3,...web.local(x,y,z))}
   const size=web?1.09+.07*i:(1.12+hash(id+94)*.26+(.14*k))*(i===0?1.22:1);
   const delay=.155*i+hash(id+321)*.14;
   const origin=target.slice();origin[2]+=64+hash(id+8)*22;
   const hp=[4,5,6][k];
   const q={id,wave,k,size,hp,max:hp,delay,phase,age:-delay,slide:0,entry:origin[2]-target[2],
    target,pos:origin,base,side,lower:7,top:target[2]+91,heading:yaw+Math.PI,
    hurt:0,death:0,lifting:0,tell:0,locked:null,ready:0,flashed:0,arc:i%2?-1:1,
    drift:0,driftX:0,driftY:0,dx:0,dy:0,guard:0,slot:i};
   if(web){q.sentinel=true;q.hp=web.guards[i]}
   this.enemies.push(q);bank++
  }
  this.next=Math.max(this.next,1.95);this.volley=0;if(!web)this.say(p,'wave',2.12);
  return bank
 }
 floor(p,q,x,y){
  let h=7;
  if(q.target[2]<112)for(const b of p.city.near(x,y,4*q.size,4*q.size)){
   if(!b.cloud&&!b.fish&&b.hi<104&&Math.abs(x-b.x)<b.dx+4*q.size&&Math.abs(y-b.y)<b.dy+4*q.size)
    h=Math.max(h,b.hi+4.12*q.size)
  }
  return h
 }
 pose(p,q,dt){
  q.age+=dt;
  q.hurt=Math.max(0,q.hurt-dt);q.flashed=Math.max(0,q.flashed-dt);
  if(!q.hp){q.death+=dt;q.pos[2]-=(3+q.death*11)*dt;return}
  if(q.lifting){q.lifting+=dt;q.pos[2]+=dt*(13+q.lifting*122);return}
  const a=Math.max(0,q.age),u=sat(a/1.28);
  q.slide=u*u*(3-2*u);
  // Sky anchors drift along the inbound course for a limited time. They never chase a turn.
  const chase=q.sentinel?0:Math.max(0,dot(q.base,this.fly))*(.91-.49*sat((a-2.1)*.42))*(1-sat((a-4.5)*.48));
  q.target[0]+=q.base[0]*chase*dt;q.target[1]+=q.base[1]*chase*dt;
  if(!q.sentinel)q.target[2]+=this.fly[2]*.78*dt*(1-sat((a-1.8)*.46));
  const arc=q.phase+a*(.83+.018*q.slot),offset=Math.sin(arc)*(q.sentinel?1.11:2.3);
  const x=q.target[0]+q.side[0]*offset+q.base[0]*Math.sin(arc*1.37)*1.9;
  const y=q.target[1]+q.side[1]*offset+q.base[1]*Math.sin(arc*1.37)*1.9;
  if((q.guard-=dt)<=0){q.guard=.175;q.lower=this.floor(p,q,x,y)}
  const z=Math.max(q.lower,q.target[2]+Math.sin(q.phase*1.79+1.45*a)*1.47);
  q.pos=[x,y,z+q.entry*(1-q.slide)-Math.sin(Math.max(0,a-1.28)*5)*Math.exp(-2*Math.max(0,a-1.28))*2.5];
  q.heading=angle(q.heading+angle(Math.atan2(p.y-y,p.x-x)-q.heading)*ease(5,dt));
  if(!q.sentinel&&(a>33||(a>2.4&&dist(q.pos,centre(p))>112))){
   q.lifting=.001;q.tell=0
  }
 }
 // Keep the lock forgiving on touch. Both sight lines must be clear of architecture.
 pick(p,view,reach=86,solid=true){
  if(p.story?.mission?.battle)return p.story.mission.battle.pick(p,view,reach);
  if(p.story?.rescue?.arena)return p.story.rescue.pick(p,view,reach);
  if(!view||!this.enemies.length)return null;
  const from=centre(p),f=view.dir;
  let best=null,cost=Infinity;
  for(const q of this.enemies){
   if(!live(q)||q.slide<.69)continue;
   const offset=minus(q.pos,view.eye),forwardDepth=dot(f,offset),length=Math.hypot(...offset);
   if(forwardDepth<1||dist(from,q.pos)>reach+q.size*2.1)continue;
   const miss=Math.sqrt(Math.max(0,length*length-forwardDepth*forwardDepth));
   const error=(miss-q.size*2.1)/forwardDepth;
   if(error>(q.id===this.heldId?.249:.165))continue;
   const weight=error+.0011*length-(q.id===this.heldId?.066:0);
   if(weight>=cost)continue;
   if(solid&&p.city.trace(view.eye,norm(offset),length,.012,true)<length-1.3*q.size)continue;
   best=q;cost=weight
  }
  return best
 }
 strike(p,q,energy){
  if(!q||!live(q))return;
  if(p.story?.mission?.battle&&(q.lock||q.sentinel))return p.story.mission.battle.hit(p,q,energy);
  if(q.lock){p.story?.rescue?.hit(p,q,energy);return}
  const damage=energy>=.87?3:energy>=.48?2:1;
  q.hp=Math.max(0,q.hp-damage);q.hurt=.26;this.hits++;this.pulse=.19;
  if(q.sentinel)p.story.rescue.hurt(q);
  this.heldId=q.id;this.recent=1.38;
  if(!q.hp){
   q.tell=0;q.death=.001;this.heldId=0;this.kills++;
   this.streak=this.time-this.lastWin<6.3?Math.min(5,this.streak+1):1;
   this.lastWin=this.time;this.score+=(100+25*q.k)*this.streak;
   this.say(p,'shatter',1.38)
  }else p.signal('chink')
 }
 throwNet(p,q){
  const a=q.pos.slice();a[2]-=.62*q.size;
  const step=minus(q.locked,a),length=Math.hypot(...step),d=norm(step);
  const duration=sat(dist(q.pos,centre(p))/38,.84,1.48);
  const velocity=Math.max(3,length/duration);
  const life=duration+.24,limit=velocity*life;
  const clip=p.city.trace(a,d,limit,.045,true);
  this.nets.push({from:a,pos:a.slice(),id:q.id,sentinel:q.sentinel,vel:velocity,dir:d,age:0,kind:q.k,
    span:duration,end:clip/velocity,alive:true,blocked:clip<limit-.11,reported:false});
  this.throws++;q.flashed=.34;q.ready=this.time+(q.queen?2.66:4.53);this.say(p,'cast',.52)
 }
 updateNets(p,dt,playing){
  const pt=centre(p);
  for(const n of this.nets){
   n.age+=dt;
   const delta=minus(pt,n.pos),move=Math.min(dt,Math.max(0,n.end-n.age+dt))*n.vel;
   const r=sat(n.age/n.span);
   const closest=add(n.pos,n.dir,sat(dot(delta,n.dir),0,move));
   if(playing&&this.grace<=0&&p.dash<=0&&dist(closest,pt)<1.12+1.08*r){
    n.alive=false;this.snare=1.75;this.grace=2.62;this.flash=.56;this.caught++;
    this.lastWin=-10;this.streak=0;this.netSource=n.kind;this.say(p,'snared',1.75);
   }
   n.pos=add(n.pos,n.dir,move);
   if(n.alive&&n.age>=n.end){
    n.alive=false;
    if(!n.blocked&&playing){
     this.dodged++;this.score+=25;
     if(this.hint<.35&&!this.snare)this.say(p,'evade',.81)
    }
   }
  }
  if(this.nets.length)this.nets=this.nets.filter(n=>n.alive)
 }
 direct(p,dt,playing){
  this.next=Math.max(0,this.next-dt);
  const rival=this.warn;
  if(!playing){
   if(rival)rival.tell=0;
   this.next=Math.max(.67,this.next);return
  }
  if(rival){
   rival.tell=Math.max(0,rival.tell-dt);
   const distance=dist(rival.pos,centre(p)),travel=sat(distance/38,.84,1.48);
   if(rival.tell>.32||!rival.locked){
    rival.locked=add(centre(p),this.fly,travel+rival.tell)
   }
   if(rival.tell<=0){
    if(distance>3.65&&distance<74)this.throwNet(p,rival);
    this.next=Math.max(.61,1.12-this.wave*.069);
   }
  }else if(this.next<=0&&this.grace<=1.16){
   const origin=centre(p),facing=forward(p.yaw,p.pitch);
   let chosen=null,weight=Infinity;
   for(const q of this.enemies){
    const dx=minus(q.pos,origin),d=Math.hypot(...dx),inView=dot(norm(dx),facing);
    if(!live(q)||q.age<1.27||q.ready>this.time||d<7||d>65||inView<.24)continue;
    const w=d*(1.16-inView*.78)+q.slot*2.2+hash(q.id+this.volley)*4.6;
    if(w<weight&&p.city.trace(origin,norm(dx),d,.04,true)>=d-1.2){weight=w;chosen=q}
   }
   if(chosen){
    this.volley++;chosen.tell=1.12;chosen.locked=null;
    this.attacker=chosen.id;this.say(p,'warning',1.1)
   }else this.next=.23
  }
 }
 tick(p,dt){
  if(!dt)return;
  this.time+=dt;this.ticks++;
  this.snare=Math.max(0,this.snare-dt);this.grace=Math.max(0,this.grace-dt);
  this.flash=Math.max(0,this.flash-dt);this.pulse=Math.max(0,this.pulse-dt);
  this.hint=Math.max(0,this.hint-dt);this.recent=Math.max(0,this.recent-dt);
  if(!this.recent)this.heldId=0;
  const active=(!p.ground||!!(p.support?.fish&&p.support.control))&&!p.destination;
  const now=p.position,delta=this.prev?minus(now,this.prev):[0,0,0],step=Math.hypot(...delta);
  this.prev=now;
  const real=step<Math.max(.9,dt*55);
  this.fly=delta.map((v,i)=>mix(this.fly[i],real?v/dt:0,ease(16,dt)));
  if(active&&this.lastFlight&&real&&!encounter(p)){
   this.flown+=step;this.progress+=step;
   if(this.progress>=interval){
    this.progress-=interval;this.waveIn(p)
   }
  }
  this.lastFlight=active;
  if(!this.wave&&!this.enemies.length&&!this.nets.length)return;
  for(const q of this.enemies)this.pose(p,q,dt);
  for(let i=this.enemies.length-1;i>=0;i--){
   const q=this.enemies[i];
   if(q.death>.84||q.lifting>1.05)this.enemies.splice(i,1)
  }
  this.direct(p,dt,active);this.updateNets(p,dt,active);
 }
}
