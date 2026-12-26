// The home gate never pulls. Flying at it, even at full boost, stops at
// a safe overlook. Only a fresh confirmation after the warning can commit.
import {sub} from './fins.js?build=150';
import {dot,norm,forward} from './numbers.js?build=150';
import {len,keepOut,speed,move,velocity} from './drive.js?build=150';
export const returnLabel=['Return to the city','العودة إلى المدينة'];
const warning=['Returning ends the temporary boost. You keep the core.','ستنتهي قوة الرحلة المؤقتة عند العودة، وستبقى النواة معك'];
const sites={
 orbit:[162,-212,-59],giants:[-115,-39,58],dark:[-73,-80,32],
 prism:[-67,39,27],rewind:[-67,41,17],echo:[-78,-28,177]
};
export class Beacon{
 constructor(s){this.s=s}
 mount(zone){
  const at=sites[zone];
  this.mark=at?{id:'home',name:returnLabel,kind:3,at,r:zone==='orbit'?10.6:8.3,home:true}:null;
  this.clear()
 }
 clear(){
  this.offer=this.armed=this.earth=this.near=false;
  this.shown=0;this.req=null
 }
 get selected(){return !!this.mark&&this.mark===this.s.goal}
 get accessible(){return !!(this.mark||this.s.area?.cfg)}
 head(){
  const s=this.s;
  if(!this.accessible||s.flash)return;
  if(s.area?.cfg){s.leave('home');return}
  s.face(this.mark)
 }
 step(dt){
  const s=this.s,p=s.p,o=this.mark;
  if(!o||s.flash)return;
  const d=len(p.position,o.at);
  const e=s.spaceList[0];
  this.earth=!s.area&&!this.selected&&len(p.position,e.at)<e.r+43&&
   dot(forward(p.yaw,p.pitch),norm(sub(e.at,p.position)))>.39;
  this.near=d<o.r+67;
  if(!this.selected){this.shown=0;this.armed=false;this.offer=false;return}
  if(d<o.r+158){
   this.req=s.j.io.stream.prefetch('homeward');
   this.req.pack?.warm(s)
  }
  if(d<o.r+21){
   const [q,v]=keepOut(p.position,velocity(p),[o],21);
   move(p,q);speed(p,v)
  }
  this.offer=d<o.r+33&&dot(forward(p.yaw,p.pitch),norm(sub(o.at,p.position)))>.42;
  if(!this.near||!this.offer)this.shown=0;
  this.armed=this.offer&&this.shown>0&&s.life-this.shown>.74
 }
 message(W){
  const s=this.s,t=s.j.touch;
  if(this.earth)return t?W('Tap the house to find the gold gate','المس المنزل لتحديد البوابة الذهبية'):W('Press G for the gold gate · Fly there, then press Enter','اضغط G لتحديد البوابة الذهبية ثم طر إليها وأكّد بـ Enter');
  if(!this.selected)return;
  if(this.near&&this.req?.error)return W('Gate unavailable · Retry or turn away. Your core is safe.','تعذّر فتح البوابة · أعد المحاولة أو استدر. نواتك محفوظة.');
  if(this.offer&&!this.shown&&!document.getElementById('overlay').hidden)this.shown=s.life;
  if(!this.offer){
   if(!s.guided)return t?W('Tap Face · Hold the wing toward the gold gate','اضغط توجيه ثم استمر على الجناح نحو البوابة الذهبية'):W('Press F to face the gate · Hold W to approach','وجّه بـ F ثم استمر على W للاقتراب من البوابة');
   return t?W('Hold the wing to the gold gate · Then tap Return','استمر على الجناح نحو البوابة الذهبية ثم اضغط العودة'):W('Hold W to reach the gold gate · Then press Enter','استمر على W حتى البوابة الذهبية ثم اضغط Enter')
  }
  if(!this.req?.pack)return W('Opening the gold gate…','جارٍ فتح البوابة الذهبية…');
  if(s.j.earned&&!s.j.data.finished&&s.j.data.wonders===31)return t?W('Tap Return to finish all ten missions','اضغط العودة لإتمام المهمات العشر'):(this.armed?W('Press Enter to return and finish all ten missions','اضغط Enter للعودة وإكمال المهمات العشر'):W('Land to finish all ten missions','اهبط لإتمام المهمات العشر'));
  const note=s.j.earned?W('Signals and core saved.','الإشارات والنواة محفوظة.'):W(...warning);
  if(t||!this.armed)return note;
  return W('Press Enter to return · ','اضغط Enter للعودة · ')+note
 }
 action(W){
  if(this.earth)return W('Find the return gate','توجيه لبوابة العودة');
  if(!this.selected)return;
  if(this.near&&this.req?.error)return W('Retry','أعد المحاولة');
  return this.armed&&this.req?.pack?W(...returnLabel):''
 }
 interact(){
  if(this.earth){this.head();return true}
  if(!this.selected)return false;
  const s=this.s;
  if(this.near&&this.req?.error){
   this.req=s.j.io.stream.retry('homeward');this.shown=0;this.armed=false;return true
  }
  if(this.armed&&this.req?.pack){
   const origin=s.zone,pack=this.req.pack;
   // Commit in one synchronous transaction. A refresh during the flash
   // resumes the golden tube even if the next chapter is still streaming.
   if(s.j.record.go('RETURN_TRANSIT',{origin,intent:true})){
    s.cross(()=>pack.enter(s),'#fff6d1')
   }
  }else s.face(this.mark);
  return true
 }
}
