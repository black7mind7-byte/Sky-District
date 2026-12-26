import {add,sat,angle,forward,norm,dot,mix,ease} from './numbers.js?build=150';
export const altitude=p=>Math.max(0,Math.floor(p.z+.003));
export const minus=(a,b)=>add(a,b,-1);
export const distance=(a,b)=>Math.hypot(...minus(a,b));
export const centre=p=>[p.x,p.y,p.z+1.28];
export function makeWeb(p){
 const yaw=angle(p.yaw),dir=forward(yaw);
 // Project along the approach onto a street channel. Check both axes so the
 // encounter doesn't sit on the roof of a high-rise or directly above a cloud.
 const candidates=[];
 for(const r of [34,39,28,46])for(const side of [0,-5,5,-11,11]){
  const f=add(add(p.position,dir,r),forward(yaw+Math.PI/2),side);
  for(let i=0;i<2;i++){
   const v=f.slice();v[i]=36*Math.round(v[i]/36);v[2]=Math.min(222,Math.max(205,p.z+4.67));
   const off=minus(v,p.position),along=dot(off,dir),lateral=off[1]*dir[0]-off[0]*dir[1];
   const score=Math.abs(along-34)+2.24*Math.abs(lateral)+Math.max(0,27-along)*5;
   candidates.push({at:v,score})
  }
 }
 const at=candidates.sort((a,b)=>a.score-b.score)[0].at;
 return {at,yaw:Math.atan2(at[1]-p.y,at[0]-p.x),guards:[4,5,6],locks:[2,2,2]}
}
export class Rescue{
 constructor(journal){
  this.journal=journal;
  const {web}=journal.data;
  this.at=web.at;this.yaw=web.yaw;
  this.normal=forward(this.yaw);this.across=forward(this.yaw+Math.PI/2);
  this.targets=[[-5.89,4.25],[5.89,4.25],[0,-4.66]].map(([x,h],i)=>({
   id:-1-i,lock:true,slot:i,pos:this.local(x,-.73,h),hp:web.locks[i],max:2,hurt:0,size:.65,slide:1
  }));
  this.elapsed=0;this.pulse=0;this.centerView=true;this.zoomIn=0;this.aim=null;
 }
 local(x,y,z){
  const v=add(add(this.at,this.across,x),this.normal,y);v[2]+=z;return v
 }
 enter(p){
  const s=p.swarm;
  // Nearby ordinary attackers withdraw as one encounter takes over. This
  // encounter neither advances nor resets distance toward the next city wave.
  s.enemies.length=0;s.nets.length=0;s.snare=0;s.grace=1.45;s.heldId=0;
  s.waveIn(p,this);this.arena=true;this.pulse=0
 }
 leave(p){
  const s=p.swarm;
  s.enemies=s.enemies.filter(q=>!q.sentinel);
  s.nets=s.nets.filter(n=>!n.sentinel);s.snare=0;s.heldId=0;
  this.arena=false;this.aim=null;this.centerView=false
 }
 get guards(){return this.journal.data.web.guards}
 get cleared(){return this.targets.every(q=>!q.hp)&&this.guards.every(v=>!v)}
 hurt(q){
  if(q.lock)this.journal.data.web.locks[q.slot]=q.hp;
  else this.guards[q.slot]=q.hp;
  this.journal.put()
 }
 hit(p,q,energy){
  if(q.hp<=0)return;
  q.hp=Math.max(0,q.hp-(energy>=.48?2:1));q.hurt=.32;
  p.swarm.pulse=.19;p.swarm.heldId=q.hp?q.id:0;p.swarm.recent=1.1;
  this.hurt(q);p.signal(q.hp?'chink':'anchor')
 }
 all(p){return [...this.targets,...p.swarm.enemies.filter(q=>q.sentinel)].filter(q=>q.hp>0&&!q.lifting)}
 pick(p,v,reach){
  if(!this.arena||!v)return null;
  const origin=centre(p),limit=p.story.touch?.39:.304;
  let best=null,cost=Infinity;
  for(const q of this.all(p)){
   if(q.slide<.69||distance(q.pos,origin)>reach+q.size*1.44)continue;
   const delta=minus(q.pos,v.eye),along=dot(v.dir,delta);
   if(along<1)continue;
   const miss=Math.sqrt(Math.max(0,dot(delta,delta)-along*along));
   const error=(miss-q.size*(q.lock?1:1.59))/along;
   if(error>limit)continue;
   const score=error-(q.id===p.swarm.heldId?.086:0);
   if(score>=cost)continue;
   if(p.city.trace(v.eye,norm(delta),Math.hypot(...delta),.022,true)<Math.hypot(...delta)-q.size)continue;
   cost=score;best=q
  }
  return best
 }
 focus(p,point){
  const delta=minus(point,centre(p));
  this.aim={yaw:Math.atan2(delta[1],delta[0]),pitch:sat(Math.atan2(delta[2],Math.hypot(delta[0],delta[1])),-1.34,1.34),time:.57};
  this.centerView=false
 }
 cancel(){this.aim=null;this.centerView=false}
 tick(p,dt){
  this.elapsed+=dt;
  this.range=distance(this.at,centre(p));
  if(!this.arena&&this.range<86)this.enter(p);
  if(this.arena&&this.range>102)this.leave(p);
  if(this.arena)this.pulse-=dt;
  if(this.arena&&this.pulse<0){p.signal('distress');this.pulse=3.46}
  for(const q of this.targets)q.hurt=Math.max(0,q.hurt-dt);
  // Once, when the player releases the wing, frame the web for a clear shot.
  // Any look gesture keeps manual camera control and cancels the easing.
  if(this.arena&&this.centerView&&!p.held&&!p.walk&&!p.side&&!p.dive&&!p.run&&this.range<65)this.focus(p,this.at);
  if(this.aim){
   const a=this.aim;
   p.yaw=angle(p.yaw+angle(a.yaw-p.yaw)*ease(8.6,dt));
   p.pitch=mix(p.pitch,a.pitch,ease(8.6,dt));
   if((a.time-=dt)<=0)this.aim=null
  }
 }
}
