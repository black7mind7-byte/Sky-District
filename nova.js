import {add,ease,mix,norm,sat,forward} from './numbers.js?build=150';

// Input and lifetime are simulated alongside the pilot. No renderer or display time is needed.
export class Nova {
 constructor(){this.clear()}
 clear(){
  this.down=false;this.heat=this.focus=this.recoil=this.lock=0;
  this.rapid=false;this.rapidWait=0;this.rapidCount=0;this.rapidView=null;
  this.blooms=[];this.count=0;this.time=0;this.ready=false;
 }
 cancel(){this.down=false;this.heat=0;this.ready=false}
 start(){
  if(this.down||this.lock>.04)return false;
  this.heat=0;this.down=true;this.ready=false;return true
 }
 release(p,view){
  if(!this.down)return false;
  return this.emit(p,view,Math.min(1,this.heat),false)
 }
 repeat(on,p,view){
  if(this.rapid===on)return;
  this.rapid=on;
  if(on){
   this.rapidView=view;
   if(this.rapidWait<=0&&!this.down)this.emit(p,view,.18,true)
  }
 }
 sight(p,view,energy){
  const reach=46+energy*38;
  const dir=view?.dir||forward(p.yaw,p.pitch),right=view?.right||forward(p.yaw+Math.PI/2);
  const eye=view?.eye||[p.x,p.y,p.z+1.35];
  const socket=add(add([p.x,p.y,p.z+1.34],right,.54),dir,.45);
  const spider=p.swarm?.pick(p,view,reach);
  const first=Math.max(0,Math.hypot(eye[0]-p.x,eye[1]-p.y,eye[2]-p.z-1.37)-.82);
  // Converge on the centre mark; cast again from beside the glove to respect corners.
  const targetRay=add(eye,dir,first);
  const depth=p.city.trace(targetRay,dir,reach,.01,true);
  let target=add(targetRay,dir,depth);
  if(spider)target=spider.pos.slice();
  const delta=add(target,socket,-1);
  const length=Math.max(.015,Math.hypot(...delta)),axis=norm(delta);
  const stop=p.city.trace(socket,axis,length,.035,true);
  const hit=spider&&stop>=length-.07;
  const point=add(socket,axis,Math.max(.04,stop-(hit?spider.size*.91:.17)));
  return {point,axis,right,hit,spider,air:!hit&&depth>=reach-.01&&stop>=length-.08}
 }
 emit(p,view,energy,fast){
  const {point,axis,right,hit,spider,air}=this.sight(p,view,energy);
  if(hit)p.swarm.strike(p,spider,energy);
  const wave={point,origin:null,axis,right:right.slice(),id:++this.count,power:energy,
   fast,gravity:!!p.isLyra,dual:!!p.dual,barrel:fast&&p.dual?this.rapidCount%2:0,spider:hit?spider.id:0,air,age:0,life:fast?.43:1.03+.5*energy};
  this.blooms.push(wave);
  if(this.blooms.length>5)this.blooms.shift();
  if(fast){
   this.rapidWait=.2;this.rapidCount++;
   this.recoil=Math.max(this.recoil,.245);p.signal('rapid');return true
  }
  this.lock=.195+.105*energy;
  this.recoil=.55+energy*.45;
  this.cancel();
  p.signal(energy>.83?'supernova':'pulse');
  return true
 }
 tick(dt,p){
  this.time+=dt;
  this.rapidWait=Math.max(0,this.rapidWait-dt);
  if(this.rapid&&!this.down&&this.rapidWait<1e-6)this.emit(p,this.rapidView,.18,true);
  if(this.down){
   this.heat=sat(this.heat+dt/1.04);
   if(this.heat>.995&&!this.ready){this.ready=true;p.signal('resonate')}
  }
  this.lock=Math.max(0,this.lock-dt);this.recoil*=Math.exp(-6.4*dt);
  this.focus=mix(this.focus,this.down?1:this.rapid?.77:this.recoil>.06?.79:0,ease(this.down?10:7,dt));
  for(const b of this.blooms)b.age+=dt;
  while(this.blooms[0]?.age>this.blooms[0]?.life)this.blooms.shift()
 }
}
