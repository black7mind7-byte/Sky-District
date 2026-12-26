import {add,dot,forward,norm} from './numbers.js?build=150';
import {up,sub} from './fins.js?build=150';
import {len,speed,rest,move,direction,drive,pilot,assist,pushing,avoid,keepOut} from './drive.js?build=150';
import {regions} from './journal.js?build=150';
import {spaceSky} from './firmament.js?build=150';
import {Nursery,localSpiral} from './cluster.js?build=150';
import {outline} from './fold.js?build=150';
const {min,max,abs,sin,cos,hypot}=Math;
const bit=id=>1<<regions.indexOf(id);
export const titles={
 giants:['Realm of Giants','عالم العمالقة'],dark:['Dark Universe','الكون المظلم'],
 prism:['Crystal Universe','عالم البلور'],rewind:['Reversed Time','الزمن المعكوس'],echo:['Parallel Earth','الأرض الموازية']
};
export const aqua=[.38,1,.971],snow=[.88,.96,1],rose=[1,.21,.52];
export function light(f,at,r,c=aqua,t=0){
 f.spot(at,r,c,.64);f.spot(at,.31*r,snow,.92);
 f.line(add(at,up,-r*1.93),add(at,up,1.93*r),.028*r,c,.63)
}
export function seam(id,at,r=9.6){
 return {id,at,r,kind:2,name:titles[id],rift:true}
}
export function world(kind,at,r,tone=[.39,.613,1],seed=0){
 return {id:'body_'+at.join('_'),at,r,kind,tone,seed}
}
export const galaxyPoint={id:'heart',name:['Spiral core','قلب المجرة'],at:localSpiral.at,r:10};
export function warm(s){return s.vault.nursery??=new Nursery(s.engine)}
export class Realm{
 constructor(s,id,places,portals,objects){
  this.s=s;this.p=s.p;this.id=id;this.name=titles[id];this.gates=portals;
  this.places=[...places,...portals];this.objects=objects;this.low=s.j.touch;
  this.selector=true;this.hideExit=true;
  this.sky={...spaceSky,sun:[-.68,.31,.48]};
  this.galaxies=[localSpiral];this.cluster=warm(s);
  this.obstacles=[];this.lenses=this.gates;
  this.spawn=[0,0,0];this.limit=728;
  this.normal=39;this.fast=101;this.elapsed=0
 }
 cleared(id){return !!(this.s.j.data.wonders&bit(id))}
 nextRift(){
  if(!this.s.j.earned||!this.done)return;
  if(this.s.j.data.wonders===31)return this.s.gate.mark;
  return this.gates.find(q=>!this.cleared(q.id))||this.gates[0]
 }
 start(){
  const s=this.s,j=s.j;
  if(j.record.index===7){
   if(this.id!=='giants'||!j.record.go('OTHER_UNIVERSE',{region:'giants',visited:1}))return
  }
  if(j.record.index!==8)return;
  const last=j.data.region;
  s.set(this,this.places,this.objects);
  this.done=!!(j.data.wonders&bit(this.id));
  if(last!==this.id||!(j.data.visited&bit(this.id))){
   j.data.region=this.id;j.data.visited|=bit(this.id);j.record.put()
  }
  this.reset();
  if(this.onward){
   this.s.note=null;
   this.s.goal=this.nextRift();this.s.refresh()
  }
  this.p.signal('attune')
 }
 reset(){
  const s=this.s;
  s.j.io.clear();s.assist=0;s.guided=false;s.unavailable=null;
  s.goal=this.places[0];
  rest(this.p,this.spawn,...direction(this.spawn,this.look||s.goal.look||s.goal.at));
  this.arrived=false;s.note=null;s.refresh();
  this.onReset?.()
 }
 dispose(){this.cluster.release();this.onDispose?.()}
 unlock(message){
  const s=this.s,j=s.j;
  if(!this.done){this.done=true;j.data.wonders|=bit(this.id);j.record.put();s.refresh()}
  s.warn(message,4.1);this.p.signal('liberated')
 }
 leave(){this.s.face(this.nextRift()||this.gates[0])}
 get onward(){
  const s=this.s;
  return !!(s.j.earned&&this.done&&!s.j.data.finished&&!s.goal?.home&&!s.goal?.rift&&!this.aboard&&!this.rising&&s.goal?.id!=='heart')
 }
 route(W){
  const q=this.nextRift();
  if(!q)return '';
  if(q.home)return W('All five worlds · Land on Earth to finish','العوالم الخمسة مكتملة · اهبط على الأرض للختام');
  return W('Next · ','التالي · ')+W(...q.name)
 }
 state(W){
  if(this.s.j.earned&&!this.s.j.data.finished)return W('WORLDS ','عوالم ')+this.s.j.record.progress[0]+'/5'
 }
 target(o){
  this.arrived=false;this.s.unavailable=null;this.s.note=null;
  this.onTarget?.(o)
 }
 next(o){
  const s=this.s;s.goal=o;s.changed=true;s.hintTime=9;s.assist=0;s.guided=false;
  speed(this.p,[0,0,0]);this.p.signal('anchor')
 }
 help(W){
  return this.low?W('Choose a rift · Face it, then fly through','اختر شقًا ثم وجّه اللاعب وطر عبره'):
   W('Select a rift · F to face · Fly through · R to regroup','اختر شقًا · F للتوجيه · طر عبره · R لإعادة المحاولة')
 }
 hint(W){
  const s=this.s;
  if(this.onward)return this.route(W);
  if(s.goal.rift)return W('Fly into the turquoise rift','طر داخل الشق الفيروزي');
  if(this.done&&s.hintTime<=0)return this.help(W);
  return this.guide?.(W)??this.help(W)
 }
 button(W){
  if(this.s.unavailable)return W('Retry','أعد المحاولة');
  if(this.onward)return this.nextRift()?.home?W('Face home gate','توجيه للعودة'):W('Next rift','الشق التالي');
  return this.prompt?.(W)
 }
 interact(){
  const s=this.s;
  if(s.unavailable){s.j.io.stream.retry(s.unavailable);s.unavailable=null;s.note=null;return}
  if(this.onward){s.face(this.nextRift());return}
  this.act?.()
 }
 markers(c,v,w,h,W){
  const s=this.s,o=s.goal;
  if(o.rift&&len(o.at,this.p.position)<102&&dot(v.dir,norm(sub(o.at,v.eye)))>.966)return true;
  return !!this.customMarkers?.(c,v,w,h,W)
 }
 cap(o,d){
  return o.rift?max(11,(d+2)*1.27):max(9,d*1.32)
 }
 step(dt){
  const s=this.s,p=this.p;this.elapsed+=dt;
  this.animate?.(dt);
  if(this.controller?.(dt))return;
  const o=s.goal,at=p.position,dir=forward(p.yaw,p.pitch),dest=norm(sub(o.at,at));
  const d=len(o.at,at)-(o.r||0),face=dot(dir,dest),can=pushing(p)&&p.walk>-.12;
  if(abs(p.side)>.17||p.climb||p.dive)s.guided=false;
  if(s.guided&&can)s.assist=max(s.assist,.062);
  assist(s,dt);
  const cap=face>.42?this.cap(o,d):this.fast;
  let v=drive(s,dt,this.normal,this.fast,cap);
  if(s.guided&&can)v=avoid(s,dt,v);
  v=this.influence?.(v,dt)??v;
  let q=add(at,v,dt);
  [q,v]=keepOut(q,v,this.objects,10.14);
  if(this.obstacles.length)[q,v]=keepOut(q,v,this.obstacles,1.26);
  if(this.constrain)[q,v]=this.constrain(q,v,dt);
  if(hypot(...q)>this.limit){
   const n=norm(q);q=n.map(x=>x*this.limit);v=add(v,n,-max(0,dot(n,v)));
   s.warn(['Turn toward a landmark or choose a rift','عُد باتجاه العلامة أو اختر شقًا'],1.88)
  }
  speed(p,v);move(p,q);pilot(s,dt,49);
  if(o.home)return;
  if(o.rift){
   if(d<192){
    const req=s.j.io.stream.prefetch(o.id);
    req.pack?.warm?.(s);
    if(d<11&&face>.2&&can){
     if(!req.pack){
      speed(p,[0,0,0]);
      if(req.error){
       s.unavailable=o.id;s.warn(['Rift unavailable · Retry or turn away','الشق غير متاح · أعد المحاولة أو استدر'],1.5)
      }else s.warn(['Opening the rift…','جارٍ فتح الشق…'],1);
     }else s.cross(()=>req.pack.enter(s),'#c0fff4')
    }
   }
  }else this.advance?.(dt,at,q,d)
 }
 draw(e,p,v,vp,lens,t){
  const s=this.s,g=s.vault.g,bg=s.vault.dome,gl=e.gl;
  bg.draw(v,lens,t,this.sky,[]);
  if(this.galaxies.length)this.cluster.draw(v,vp,lens,t,this.galaxies);
  gl.disable(gl.DEPTH_TEST);gl.depthMask(false);
  bg.planets(v,lens,t,this.objects.filter(o=>!o.ghost),this.sky);
  gl.depthMask(true);gl.enable(gl.DEPTH_TEST);
  const visible=this.shown=[...this.lenses,s.gate.mark].filter(o=>{
   const d=sub(o.at,v.eye),r=hypot(...d),dir=norm(d);
   return !this.objects.some(b=>{
    if(b.ghost)return false;
    const j=sub(b.at,v.eye),n=dot(j,dir);
    return n>0&&n<r&&dot(j,j)-n*n<b.r*b.r
   })
  });
  if(!this.foreground)s.lens.apply(e,v,lens,t,visible);
  this.render?.(g,v,vp,lens,t);g.draw(v,vp,t,this.mood??1);
  this.after?.(e,v,vp,lens,t);
  if(this.foreground)s.lens.apply(e,v,lens,t,visible)
 }
 fx(f,v,t){
  for(let o of this.shown||[])outline(f,v,t,o,this.p.position,this.low);
  this.lights?.(f,v,t)
 }
}
