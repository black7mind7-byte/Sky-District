import {add,norm,sat} from './numbers.js?build=150';
import {spot,up,sub} from './fins.js?build=150';
import {ramp} from './cinema.js?build=150';
import {assist,drive,velocity,speed,move,rest,pilot,direction,len,pushing,keepOut} from './drive.js?build=150';
import {Highlands} from './highlands.js?build=150';
const {sin,cos,PI,max,min,hypot,abs,round,ceil}=Math;
const maps=[
 {id:'cloudsea',key:'clouds',name:['Cloud sea','بحر السحب'],mark:['Garden','حديقة'],start:[-92,-23,374],course:[[0,-15,386],[77,61,399],[189,15,412]],step:3},
 {id:'inverted',key:'mirrors',name:['Inverted city','المدينة المقلوبة'],mark:['Mirror','مرآة'],start:[-86,7,480],course:[[0,6,492],[82,-26,501],[178,21,496]],step:3},
 {id:'stormfront',key:'storm',name:['Ion storm','عاصفة'],mark:['Shelter','ملجأ'],start:[-87,-12,591],course:[[0,-16,601],[98,35,613],[201,-15,628],[308,16,649]],step:4},
 {id:'breakaway',key:'ascent',name:['Breakaway','الصعود'],mark:['Gate','بوابة'],start:[-81,0,720],course:[[0,5,780],[85,-21,885],[197,24,1026]],step:3}
];
const relics=[
 ['The first mirror remembers the city below.','المرآة الأولى تحفظ صورة المدينة في الأسفل.'],
 ['The second reveals a path through lightning.','المرآة الثانية تكشف طريقًا وسط البرق.'],
 ['The last awakens a shield within the core.','المرآة الأخيرة توقظ درعًا في النواة.']
];
const fade=['#90eadd','#bdadff','#9ac0fa','#ffdb87'];
const trailword=[['GARDEN','حديقة'],['MIRROR','مرآة'],['COVER','احتماء'],['GATE','بوابة']];
export function enter(s){
 const section=s.j.record.chapter-4;
 if(section<0||section>3||s.j.record.index!==5)return false;
 const a=new Ascent(s,section);
 s.set(a,a.places,a.scene.colliders,a.places[a.index]);
 a.reset();
 s.p.signal('attune');return true
}
class Ascent{
 constructor(s,k){
  const plan=maps[k];
  this.s=s;this.p=s.p;this.map=plan;this.k=k;this.id=plan.id;this.name=plan.name;this.exitName=['City','المدينة'];
  this.index=s.j.data[plan.key];this.count=plan.step;
  this.places=plan.course.map((point,i)=>{
   const origin=plan.course[i-1]||plan.start;
   const name=plan.mark.map(w=>w+' '+(i+1));
   const normal=norm(sub(point,origin)),across=norm([-normal[1],normal[0],0]);
   return {id:plan.id+i,at:point.slice(),homeAt:point.slice(),r:k===3?7:k===1?6:8,name,normal,across,i}
  });
  this.scene=new Highlands(this);
  this.time=0;this.strikes=0;this.serial=0;this.pulse=0;this.cool=0;this.impact=0;
  this.noJets=false;this.success=null
 }
 get targetPoint(){return this.places[this.index]}
 get chapter(){return this.k+4}
 get covered(){return this.k===2&&this.range<=13.6}
 get aligned(){return this.k===1&&Math.abs(this.turn)<.74}
 get grounded(){return !!this.floor}
 place(){
  const q=this.targetPoint;
  this.s.goal=q;this.s.guided=true;this.s.assist=.63;this.s.refresh();
  this.range=len(this.p.position,q.at);this.timeLeft=7.8-this.index*.37;
  this.tickGoal(0)
 }
 reset(){
  if(this.done)return;
  this.s.j.io.clear();this.s.note=null;
  this.time=0;this.strikes=0;this.s.speed=0;this.landing=this.floor=this.success=null;this.noJets=false;this.hitPause=0;
  this.cool=0;this.impact=0;this.pulse=0;this.takeoff=0;
  const from=this.index?this.places[this.index-1].at:this.map.start;
  const start=this.index?add(from,up,this.k===0?5:1):from;
  rest(this.p,start,...direction(start,this.targetPoint.at));this.place()
 }
 leave(){
  if(this.done)return;
  const s=this.s,c=s.j;
  s.cross(()=>{
   if(!c.record.retreat())return;
   this.dispose();s.area=null;s.discard();s.lens?.release();
   c.space=c.high=null;c.glory=0;
   this.p.actor=null;this.p.coat=null;this.p.reset(false);
   c.city();c.j.mission.flash(['City · Sky checkpoint retained','المدينة · نقطة السماء محفوظة']);
   c.io.arrive()
  },'#87d9ff')
 }
 dispose(){this.scene.dispose?.()}
 state(W){
  const k=this.k;
  if(this.done)return W('CLEAR','تم');
  if(this.grounded)return W('LANDED','هبوط');
  if(k===2)return this.covered?W('SAFE','آمن'):W('SHIELD ','درع ')+(3-this.strikes);
  return W(...trailword[k])+' '+(this.index+1)
 }
 title(W){
  return W(...this.name)+' '+min(this.index+1,this.count)+'/'+this.count
 }
 help(W){
  const ctl=this.s.j.touch?W('Face the mark, hold the wing and release to slow down.','وجّه نحو الهدف واستمر على الجناح، ثم اتركه للتهدئة.'):
   W('F aims. Hold W to fly, S to brake. B returns to the city.','وجّه بـ F، طِر بـ W وتوقّف بـ S. اضغط B للعودة إلى المدينة.');
  let tip;
  if(!this.k)tip=W('Touch down on each garden to power its beacon.','اهبط في كل حديقة لتشغيل المنارة.');
  if(this.k===1)tip=W('When the moving jewel enters the gold arc, align the mirror.','حاذِ المرآة عندما تدخل الجوهرة المتحركة في القوس الذهبي.');
  if(this.k===2)tip=W('Wait inside the blue shelter until lightning strikes. Three hits return you to the last shelter.','ابقَ داخل الملجأ الأزرق حتى تضرب الصاعقة. ثلاث إصابات تعيدك لآخر ملجأ.');
  if(this.k===3)tip=W('Accelerate through each ring. The last gate needs a boost.','اعبر كل حلقة بسرعة. تحتاج البوابة الأخيرة إلى اندفاع.');
  return ctl+' '+tip
 }
 hint(W){
  if(this.done)return W('Route open','فُتح الطريق');
  const t=this.s.j.touch;
  const go=t?W('Face · Hold the wing','توجيه · استمر على الجناح'):W('F to aim · Hold W','F للتوجيه · استمر على W');
  if(this.k===0){
   if(this.landing)return W('Docking with the garden…','هبوط في الحديقة…');
   if(this.floor)return W(t?'Beacon lit · Hold the wing to lift off':'Beacon lit · Hold W to lift off',t?'أُضيئت المنارة · استمر على الجناح للإقلاع':'أُضيئت المنارة · استمر على W للإقلاع');
   return this.range<18?W(t?'Tap Land to light the beacon':'Press Enter to light the beacon',t?'اضغط هبوط لإضاءة المنارة':'اضغط Enter لإضاءة المنارة'):go
  }
  if(this.k===1){
   if(this.range>24)return go;
   if(this.aligned)return W(t?'Tap Align now':'Press Enter now',t?'اضغط محاذاة الآن':'اضغط Enter الآن');
   return W('Wait for the gold arc','انتظر القوس الذهبي')
  }
  if(this.k===2){
   const n=ceil(this.timeLeft*10)/10;
   return (this.covered?W('Hold here','اثبت هنا'):W('Reach blue cover','احتمِ داخل الأزرق'))+' · '+n.toFixed(1)+W(' s',' ث')
  }
  return this.index===2?W(t?'Hold the gold boost through the gate':'Hold Shift through the last gate',t?'استمر على الاندفاع الذهبي عبر البوابة':'استمر على Shift لعبور البوابة الأخيرة'):go
 }
 button(W){
  if(this.done||this.landing||this.floor)return;
  if(!this.k&&this.range<18)return W('Land','هبوط');
  if(this.k===1&&this.range<24)return W('Align','محاذاة')
 }
 interact(){
  if(this.done||this.landing||this.floor)return;
  if(!this.k&&this.range<18){
   this.landing={start:this.p.position,elapsed:0};this.s.j.io.clear();
   this.s.assist=0;this.p.signal('anchor');return
  }
  if(this.k===1&&this.range<24&&this.cool<=0){
   if(this.aligned){this.win();return}
   this.cool=.43;this.impact=.36;
   this.s.warn(['Missed · Wait for gold','فاتتك اللحظة · انتظر اللون الذهبي'],.86);
   this.p.signal('chink')
  }
 }
 tickGoal(dt){
  const q=this.targetPoint;
  if(this.k===1){
   this.turn=Math.sin(1.56*this.time+.83*this.index+1.1)*1.76;
  }else if(this.k===3){
   const dx=(2.96+this.index)*sin(this.time*.7+this.index);
   q.at=add(q.homeAt,q.across,dx)
  }
  this.range=len(this.p.position,q.at)
 }
 win(){
  if(this.done||!this.s.j.record.pass(this.map.key))return;
  const s=this.s,q=this.targetPoint;
  this.success={age:0,at:q.at,index:this.index};
  this.p.signal('liberated');this.strikes=0;
  if(this.index+1<this.count){
   if(this.k===1)s.warn(relics[this.index],2.68);
   this.index++;this.place();
   if(this.k!==3)speed(this.p,[0,0,0]);
   return
  }
  this.done=true;this.wait=this.k===1?2.73:1.27;
  s.j.io.clear();s.assist=0;
  if(this.k===1)s.warn(relics[this.index],2.51);
  if(this.k===3){this.p.signal('launchGold');speed(this.p,this.targetPoint.normal.map(n=>n*77))}
  else speed(this.p,[0,0,0])
 }
 next(){
  const s=this.s;
  s.cross(()=>{
   if(this.k!==3){enter(s);return}
   s.arrive();this.p.signal('attune');s.j.io.arrive();
   s.warn(['Orbit reached · The core is yours','بلغت المدار · طاقة النواة لك الآن'],4.15)
  },fade[this.k])
 }
 dock(dt){
  const l=this.landing,q=this.targetPoint,p=this.p;
  l.elapsed+=dt;
  const u=ramp(0,1.29,l.elapsed);
  const pos=spot(l.start,q.at,u);
  pos[2]+=2.1*sin(u*PI);
  move(p,pos);speed(p,[0,0,0]);pilot(this.s,dt,29);
  if(u>=1){
   this.landing=null;this.floor=q.at.slice();this.noJets=true;
   p.ground=true;p.actor=null;p.coat=null;p.state='Ground';p.impact=.49;p.land=.91;p.signal('land');
   this.s.j.io.clear();this.win()
  }
 }
 hit(){
  const s=this.s;
  this.pulse=.67;
  if(this.covered){this.win();return}
  this.strikes++;this.impact=.83;this.timeLeft=7.8-this.index*.37;
  this.p.signal('chink');
  if(this.strikes>=3){
   this.reset();
   s.warn(['Shield rebooted · Try this crossing again','استعاد الدرع طاقته · أعد هذا العبور'],1.95)
  }else s.warn(['Lightning strike · Reach the blue sphere','أصابتك الصاعقة · ادخل الكرة الزرقاء'],1.47)
 }
 step(dt){
  const s=this.s,p=this.p,k=this.k;
  this.time+=dt;this.cool=max(0,this.cool-dt);this.impact=max(0,this.impact-dt);
  this.pulse=max(0,this.pulse-dt);
  if(this.success&&(this.success.age+=dt)>2.3)this.success=null;
  if(this.done){
   if(k===3){move(p,add(p.position,velocity(p),dt));p.coat=[sat(this.wait),1,1-this.wait*.5]}
   if((this.wait-=dt)<=0&&!s.flash)this.next();
   return
  }
  this.tickGoal(dt);
  const q=this.targetPoint;
  if(this.landing){this.dock(dt);return}
  if(p.side||p.dive||p.climb||p.walk<-.1)s.look();
  if(s.guided&&this.range>(k===1?15:5))s.assist=max(s.assist,.19);
  assist(s,dt);
  if(this.floor){
   p.facing=p.yaw;p.land=max(0,p.land-dt*3.2);
   if(!pushing(p)&&!p.climb)return;
   this.floor=null;this.noJets=false;this.takeoff=.6;
   p.ground=false;p.state='Flight';p.vz=9.8;p.signal('jump')
  }
  const prev=p.position;
  const cap=k===3?60:k===2?34:27,boost=k===3?109:57;
  let speedLimit=boost;
  const stop=[7,14,4,0][k];
  if(k!==3&&s.guided)speedLimit=max(0,(this.range-stop)*2.03);
  let v=drive(s,dt,cap,boost,speedLimit);
  if(this.takeoff>0){v[2]=max(v[2],10.42*this.takeoff);this.takeoff-=dt}
  const p0=add(prev,v,dt);
  let [at,next]=keepOut(p0,v,s.objects,1.51);
  this.scene.collide(at,next);
  const floor=this.map.start[2]-31,ceiling=this.places.at(-1).homeAt[2]+(k===1?28:62);
  const edge=this.places.at(-1).homeAt[0]+93;
  const limit=(j,a,b)=>{
   if(at[j]<a||at[j]>b){at[j]=sat(at[j],a,b);next[j]=0}
  };
  limit(0,-181,edge);limit(1,-188,188);limit(2,floor,ceiling);
  move(p,at);speed(p,next);pilot(s,dt,cap*1.48);
  p.coat=[k===3?.22:0,k===3?.65:.16,1];
  this.range=len(at,q.at);
  if(k===2){
   this.timeLeft-=dt;
   if(this.timeLeft<=0)this.hit()
  }
  if(k===3){
   const minDist=min(this.range,len(prev,q.at));
   if(minDist<8.23&&pushing(p)){
    if(this.index===2&&!p.run){
     const outside=norm(sub(prev,q.at));
     move(p,add(q.at,outside,8.2));speed(p,[0,0,0]);s.guided=true
    }else this.win()
   }
  }
 }
 draw(...args){this.scene.draw(...args)}
 fx(...args){this.scene.fx(...args)}
 markers(compass,v,w,h,W){
  if(this.done||this.landing||this.range<21&&this.k!==3)return true
 }
}
