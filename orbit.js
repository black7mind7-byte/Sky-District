import {Beacon,returnLabel} from './beacon.js?build=150';
import {outward,Lensing,outline} from './fold.js?build=150';
import {Salon} from './vault.js?build=150';
import {solarBodies,spaceSky} from './firmament.js?build=150';
import {sub} from './fins.js?build=150';
import {dot,norm,sat,add,forward,TAU} from './numbers.js?build=150';
import './cinema.js?build=150';
import {heading,dip,follow,goldenJets} from './aurum.js?build=150';
import {planetIds} from './journal.js?build=150';
import {len,speed,move,direction,rest,drive,pilot,pushing,keepOut,assist,avoid} from './drive.js?build=150';
const {sin,cos,hypot,atan2,min,max}=Math;
export const tideGate={id:'ocean',name:['Cosmic Ocean','المحيط الكوني'],at:[258,237,69],r:17.8,ring:84,kind:4};
export const names={
 earth:['Earth','الأرض'],moon:['Moon','القمر'],mars:['Mars','المريخ'],jupiter:['Jupiter','المشتري'],
 saturn:['Saturn','زحل'],neptune:['Neptune','نبتون'],ancient:['Unknown planet','كوكب مجهول']
};
const put=(el,s)=>{if(el.textContent!==String(s))el.textContent=s};
const el=id=>document.getElementById(id);
const bit=id=>1<<planetIds.indexOf(id);
export function center(p,at=[0,0,0],yaw=heading,pitch=dip){rest(p,at,yaw,pitch)}
// Only the gold beacon commits on Enter. Violet and turquoise portals require forward thrust.
export function courseCue(s,W){
 const a=s.area,o=s.goal,t=s.j.touch,g=s.gate;
 if(g.selected||g.earth)return g.message(W);
 if(s.note)return W(...s.note);
 if(a){
  if(o.rift)return t?W('Tap Face · Hold the wing through the turquoise rift','اضغط توجيه ثم استمر على الجناح داخل الشق الفيروزي'):
   W('F to face the turquoise rift · Hold W through its centre','وجّه إلى الشق الفيروزي بـ F ثم استمر على W عبر وسطه');
  if(a.onward&&a.nextRift()?.home)return t?W('Five worlds complete · Tap the house to return','اكتملت العوالم الخمسة · المس المنزل للعودة'):
    W('Press G for home · Fly to the gold gate, then press Enter','اضغط G للعودة ثم طر إلى البوابة الذهبية واضغط Enter');
  return a.hint(W)
 }
 if(o.id==='ocean')return t?W('Rose vortex · Tap Face and hold the wing through the centre','الدوامة الوردية · اضغط توجيه واستمر على الجناح عبر الوسط'):
  W('Rose vortex · Press F to face it, then hold W through the centre','الدوامة الوردية · وجّه بـ F ثم استمر على W حتى تعبر الوسط');
 if(o.id==='beyond'){
  const p=s.p;
  if(p.climb||p.dive||Math.abs(p.side)>=.5||p.walk<-.11)return t?W('Release the stick · Tap Face and hold the wing','اترك العصا ثم اضغط توجيه واستمر على الجناح'):
    W('Release steering · Press F, then hold W','أفلت أزرار الاتجاهات ثم اضغط F واستمر على W');
  return t?W('Violet vortex · Tap Face and hold the wing through its centre','الدوامة البنفسجية · اضغط توجيه واستمر على الجناح عبر الوسط'):
   W('Violet vortex · Press F to face it, then hold W through the centre','الدوامة البنفسجية · وجّه بـ F ثم استمر على W عبر الوسط')
 }
 if(o.id==='earth')return t?W('Tap the house · Fly to the gold gate · Tap Return','المس المنزل ثم طر إلى البوابة الذهبية واضغط العودة'):
  W('Press G for home · Fly to the gold gate, then press Enter','اضغط G للعودة ثم طر إلى البوابة الذهبية واضغط Enter');
 if(s.locked&&s.hintTime>5)return t?W('Follow ◆ for the next signal · Face, then hold the wing','اتبع ◆ للإشارة التالية · اضغط توجيه واستمر على الجناح'):
  W('Follow ◆ for the next signal · Press F, then hold W','اتبع ◆ للإشارة التالية · وجّه بـ F واستمر على W');
 return t?W('Select a destination or Cosmic Ocean · Tap Face and hold the wing','اختر وجهة أو المحيط الكوني · اضغط توجيه واستمر على الجناح'):
  W('V / B to select · O for Cosmic Ocean · F to face · Hold W to fly in','اختر بـ V أو B أو المحيط بـ O ثم وجّه بـ F واستمر على W للدخول')
}
export function flightHelp(s,W){
 const t=s.j.touch;
 if(s.area&&!s.area.selector&&!s.area.cfg)return s.area.help(W);
 const home=t?W('To return, tap the house, hold the wing to the gold gate and tap Return.','للعودة اضغط المنزل، واستمر على الجناح نحو البوابة الذهبية، ثم اضغط العودة.'):
 W('Press G for home. Hold W to the gold gate, then press Enter to confirm.','للعودة اضغط G، واستمر على W حتى البوابة الذهبية، ثم اضغط Enter للتأكيد.');
 if(s.area)return s.area.help(W)+' '+home;
 const intro=t?W('Pick a destination. Tap Face, hold the wing to fly and pull back to brake.','اختر الوجهة واضغط توجيه. استمر على الجناح للطيران واسحب العصا للخلف للتوقف.'):
  W('V / B selects a destination. F aims, W flies, Shift boosts, S brakes.','اختر وجهة بـ V أو B، ووجّه بـ F وطر بـ W. للاندفاع Shift وللفرملة S.');
 const goal=s.locked?W('Collect six signals to unlock the violet vortex.','اجمع الإشارات الست لفتح الدوامة البنفسجية.'):
  t?W('Choose the violet wormhole and fly straight through its centre.','اختر الدوامة البنفسجية وطر مباشرة عبر وسطها.'):
    W('Select Violet wormhole and hold W through its centre.','اختر الدوامة البنفسجية واستمر على W للمرور من وسطها.');
 const ocean=t?W('Choose Cosmic Ocean to surf through the rose vortex.','للتزلّج، اختر المحيط الكوني واعبر الدوامة الوردية.'):W('O selects Cosmic Ocean. Hold W through the rose vortex.','حدّد المحيط الكوني بـ O واستمر على W لعبور الدوامة الوردية.');
 return intro+' '+ocean+' '+goal+' '+home
}
function guidance(el,txt,touch,kind){
 el.hidden=!txt;
 if(!txt)return;
 if(el.dataset.route!==kind)el.dataset.route=kind;
 if(el.textContent===txt)return;
 if(touch){
  // The narrow touch toolbar uses a crosshair in place of a text label.
  // Repeat the same symbol beside its name so the next tap is obvious.
  if(!/(Face|توجيه)/.test(txt)){put(el,txt);return}
  el.replaceChildren(...txt.split(/(Face|توجيه)/).map((value,i)=>{
   if(!(i%2))return value;
   const cue=document.createElement('span');cue.className='faceCue';cue.textContent=value;return cue
  }));
  return
 }
 const parts=txt.split(/\b(Enter|Space|Shift|WASD|W|F|G|V|B|E|C|S|R|A|D|O)\b/g);
 el.replaceChildren(...parts.map((value,i)=>{
  if(!(i%2))return value;
  const k=document.createElement('kbd');k.textContent=value;return k
 }))
}
export class Station{
 constructor(engine){
  this.vault=engine.salon??=new Salon(engine);this.engine=engine;
  if(engine.gl)this.lens=this.vault.lens??=new Lensing(engine)
 }
 enter(j){
  this.j=j;this.p=j.p;this.life=0;this.skyTime=113.23;this.flash=null;this.note=null;
  this.spaceList=solarBodies.map(o=>({...o,name:names[o.id]}));
  this.spaceList.push(outward,tideGate);this.gate=new Beacon(this);
  this.afterFlash=this.recovering=false;this.departure=null;
  this.arrive();
  j.space=j.high=this;
  return this
 }
 async restore(){
  const q=this.j.data;
  if(this.j.record.index===9){
   const pack=await this.j.io.stream.prefetch('homeward').promise;
   if(pack)pack.enter(this);
   else await this.recover();
   return
  }
  if(this.j.record.index===7||this.j.record.index===8){
   const pack=await this.j.io.stream.prefetch(this.j.record.index===7?'outbound':q.region).promise;
   if(!pack)throw new DOMException('Sky route unavailable','NetworkError');
   pack.enter(this);return
  }
  const main=this.j.record.parent??this.j.record;
  if(main.data.surf?.inside&&!q.port&&this.j.record.index===6){
   const pack=await this.j.io.stream.prefetch('ocean').promise;
   if(pack){pack.enter(this);return}
   this.unavailable='ocean';
   this.face(tideGate);
   this.warn(['Ocean unavailable · Retry from orbit','تعذّر فتح المحيط · أعد المحاولة من المدار'],6);return
  }
  if(q.port){
   const m=await this.j.io.stream.prefetch(q.port).promise;
   if(m)this.visit(q.port,m);else this.warn(['Could not load the area. Approach again to retry.','تعذّر تحميل المنطقة. اقترب للمحاولة من جديد.'],8)
  }
 }
 async recover(){
  const j=this.j,origin=j.data.origin;
  if(j.record.index!==9||this.recovering)return;
  this.recovering=true;
  const area=this.area;
  const pack=origin!=='orbit'?await j.io.stream.retry(origin).promise:null;
  this.recovering=false;
  if(this.area!==area||j.record.index!==9)return;
  // If the origin is also offline keep the expedition but use its orbital checkpoint.
  if(!j.record.back(pack?origin:'orbit'))return;
  j.high=this;j.io.clear();
  if(pack)pack.enter(this);
  else this.arrive();
  this.gate.head();
  this.warn(['Trip restored · You can try again','استعدت رحلتك · يمكنك إعادة المحاولة'],4)
 }
 set(area,places,objects,goal=places[0]){
  this.area?.dispose?.();this.discard();this.unavailable=null;
  this.lens?.release();
  this.area=area;this.zone=area?.id||'orbit';this.gate.mount(this.zone);
  this.elapsed=0;this.assist=0;this.speed=0;this.guided=false;
  this.places=places;this.objects=objects;this.goal=goal;
  this.note=null;this.refresh()
 }
 get locked(){return this.j.earned&&this.j.data.done!==63}
 get recommended(){
  if(!this.j.earned)return this.spaceList[0];
  return this.spaceList.find(o=>planetIds.includes(o.id)&&!(this.j.data.done&bit(o.id)))||outward
 }
 option(q,W){
  const name=W(...q.name);
  if(q===tideGate)return ((this.j.record.parent??this.j.record).data.surf?.gates===15?'✓ ':'')+name;
  if(!this.j.earned)return name;
  const won=planetIds.includes(q.id)&&this.j.data.done&bit(q.id);
  const next=this.area?.nextRift?.();
  const complete=q.rift&&this.area.cleared(q.id);
  return (won||complete?'✓ ':!this.area&&q===this.recommended||next===q?'◆ ':'')+name
 }
 arrive(from,mode){
  const recommended=this.recommended;
  this.set(null,this.locked?this.spaceList.filter(q=>q!==outward):this.spaceList,solarBodies,recommended);
  if(from){
   const outward=this.departure||norm(from.at.map(x=>-x));
   const at=add(from.at,outward,from.r+68);
   center(this.p,at,...direction([0,0,0],outward));
   this.goal=this.j.earned?recommended:from;
   if(mode==='home'){
    this.afterFlash=true;return
   }
   if(mode==='ascent'){
    [this.p.yaw,this.p.pitch]=direction(at,from.at);
    this.p.facing=this.p.yaw;
    speed(this.p,outward.map(x=>x*28))
   }
   if(this.j.earned){
    this.warn(['Next · '+recommended.name[0]+' · Face and fly','التالي · '+recommended.name[1]+' · وجّه وحلّق'],3.9)
   }else this.warn(['Back in orbit · Choose another destination','عدت إلى المدار · اختر وجهة جديدة'],4.2)
  }else if(this.j.earned){
   const at=[0,0,0];center(this.p,at,...direction(at,recommended.at));
   this.guided=true;this.assist=1.25
  }else center(this.p)
 }
 refresh(){
  this.changed=true;this.hintTime=12;
  this.j.io.resetPanel?.()
 }
 warn(words,seconds=3.3){
  this.note=words;this.noteEnd=this.life+seconds
 }
 cross(fn,color='#e6efff'){
  if(this.flash)return false;
  this.flash={age:0,fn,color};
  this.j.io.clear();this.assist=0;
  return true
 }
 discard(){
  this.bed?.dispose();this.bed=null;
  this.queued=null;this.survey=null;
 }
 prepare(id){
  if(this.survey===id)return;
  this.discard();
  const r=this.j.io.stream.cache.get(id);
  if(!r?.pack)return;
  this.survey=id;
  this.bed=r.pack.prepare?.(this)??null
 }
 visit(id,m){
  const place=this.spaceList.find(t=>t.id===id);
  if(!place||!m?.create)return false;
  const q=this.j.data,area=m.create(this);
  this.set(area,area.places,area.objects);
  area.start();
  if(q.port!==id||!(q.seen&bit(id))){
   q.port=id;q.seen|=bit(id);this.j.record.put()
  }
  this.p.signal('anchor');
  return true
 }
 leave(mode){
  if(this.flash||!this.area)return;
  if(this.area.leave){this.area.leave();return}
  const place=this.spaceList.find(t=>t.id===this.area.id);
  this.cross(()=>{
   this.arrive(place,mode);delete this.j.data.port;
   this.j.record.put();this.p.signal('anchor')
  })
 }
 complete(id){
  const d=this.j.data;
  if(!(d.done&bit(id))){
   d.done|=bit(id);this.j.record.put();
   if(this.j.earned){
    const done=this.j.record.chapter>=9;
    this.warn(done?['Six signals · Violet wormhole unlocked','اكتملت الإشارات · فُتحت بوابة العبور']:
     ['Signal secured · '+this.j.record.progress[0]+' / 6','التُقطت الإشارة · '+this.j.record.progress[0]+' / 6'],3.4)
   }
  }
 }
 engage(id,on){
  const p=this.p;
  if(on&&this.flash)return;
  if(this.area?.input?.(id,on))return;
  if(id==='lift')p.held=on;
  if(id==='boost')p.run=on;
  if(id==='climb')p.climb=on;
  if(id==='dive')p.dive=on
 }
 look(){this.assist=0;this.guided=false}
 reset(){
  if(this.flash)return;
  if(this.area?.reset){this.area.reset();return}
  this.assist=0;
  speed(this.p,[0,0,0]);this.face(this.goal)
 }
 destinations(){return this.gate.mark?[...this.places,this.gate.mark]:this.places}
 home(){this.gate.head()}
 face(target){
  if(!target||this.flash||this.area?.hideFace)return;
  if(this.goal!==target){this.gate.clear();this.note=null}
  this.area?.target?.(target);
  this.goal=target;
  this.assist=1.67;this.guided=true;
  this.changed=true
 }
 interact(){
  if(this.flash||this.gate.interact())return;
  if(this.area){this.area.interact?.();return}
  if(this.unavailable){
   const s=this.j.io.stream;
   s.retry(this.unavailable);this.unavailable=null;this.note=null;
  }else this.face(this.goal)
 }
 choose(k){
  if(this.flash)return;
  if(k==='KeyO'&&!this.area){this.face(tideGate);return}
  if(k==='KeyG')this.home();
  if(k==='KeyF')this.face(this.goal);
  if(k==='Enter')this.interact();
  if(k==='KeyR')this.reset();
  if(this.area){
   if(k==='KeyB')this.leave();
   if(k==='KeyV'){
    if(this.area?.selector){const a=this.destinations();this.face(a[(a.indexOf(this.goal)+1)%a.length])}
    else this.interact()
   }
  }else if(k==='KeyV'||k==='KeyB'){
   let a=this.destinations();
   this.face(a[(a.indexOf(this.goal)+a.length+(k==='KeyB'?-1:1))%a.length])
  }
 }
 approach(body){
  const id=body.id,request=this.j.io.stream.prefetch(id);
  if(!request.pack){
   speed(this.p,[0,0,0]);
   if(request.error){
    this.unavailable=id;
    this.warn(['Area unavailable · Retry or fly away','المنطقة غير متاحة · أعد المحاولة أو غادر'],5);
   }else this.warn(['Entering the atmosphere…','عبور الغلاف الجوي…'],.76);
   return
  }
  this.departure=norm(sub(this.p.position,body.at));
  this.cross(()=>this.visit(id,request.pack),body.id==='mars'?'#ffe3b3':body.id==='ancient'?'#aefff9':'#d4efff')
 }
 surfGate(dt,q,v,can){
  // An optional branch from orbit. This gate never pulls in passers-by.
  const o=tideGate,p=this.p,d=len(q,o.at);
  if(this.goal!==o||d>o.ring+194)return [q,v];
  const req=this.j.io.stream.prefetch('ocean');
  req.pack?.warm?.(this);
  if(d>o.ring)return [q,v];
  const n=norm(sub(o.at,q));
  const straight=can&&dot(forward(p.yaw,p.pitch),n)>.56&&Math.abs(p.side)<.5&&!p.climb&&!p.dive;
  if(req.error){
   this.unavailable='ocean';
   this.warn(['Ocean unavailable · Retry or change course','المحيط غير متاح · أعد المحاولة أو غيّر وجهتك'],1)
  }
  if(d<=o.r+.36&&straight&&req.pack){
   this.departure=norm(sub(q,o.at));
   this.cross(()=>req.pack.enter(this),'#ffddb4');return [q,[0,0,0]]
  }
  const stop=o.r+(straight?.21:2.5);
  if(d<stop){
   q=add(o.at,n,-stop);v=add(v,n,-max(0,dot(n,v)));
   if(straight&&!req.error)this.warn(['Opening the ocean…','فتح المحيط…'],.6)
  }
  return [q,v]
 }
 transit(dt,q,v,can){
  if(this.goal===tideGate)return this.surfGate(dt,q,v,can);
  if(this.locked)return [q,v];
  const o=outward,d=len(q,o.at);
  if(d>o.ring+161)return [q,v];
  const n=norm(sub(o.at,q)),p=this.p,facing=dot(forward(p.yaw,p.pitch),n);
  const selected=this.goal.id===o.id;
  if(!selected&&d>o.ring)return [q,v];
  const stream=this.j.io.stream,req=stream.prefetch('outbound');
  if(req.pack)req.pack.warm?.(this);
  if(d>o.ring)return [q,v];
  const intentional=selected&&can&&facing>.56&&Math.abs(p.side)<.5&&!p.climb&&!p.dive;
  if(req.error&&selected){
   this.unavailable='outbound';
   this.warn(['Wormhole unavailable · Retry or turn away','تعذّر فتح الممر · أعد المحاولة أو استدر'],1)
  }else if(selected){
   this.warn([this.j.touch?'Release the stick · Tap Face and hold the wing through the vortex':'Press F · Hold only W through the vortex',
    this.j.touch?'اترك العصا واضغط توجيه ثم استمر على الجناح داخل الدوامة':'اضغط F ثم استمر على W وحده لعبور الدوامة'],.77)
  }else if(d<o.ring*.74)this.warn([this.j.touch?'Select Violet wormhole above · Hold the wing':'Select Violet wormhole with V / B · Hold W',this.j.touch?'اختر الدوامة البنفسجية بالأعلى ثم استمر على الجناح':'اختر الدوامة البنفسجية بـ V أو B ثم استمر على W'],1.3);
  // Drag counters the field. Releasing thrust or turning away always leaves
  // a protected shell outside the throat. A destination must be intentional.
  if(selected&&p.walk>=-.11&&facing>-.26)v=add(v,n,dt*26*sat(1-d/o.ring));
  if(d<=o.r+.36&&intentional&&req.pack){
   this.cross(()=>req.pack.enter(this),'#c6a7ff');
   return [q,[0,0,0]]
  }
  const safe=o.r+(intentional?.21:2.5);
  if(d<safe){
   q=add(o.at,n,-safe);
   v=add(v,n,-max(0,dot(n,v)));
   if(intentional&&!req.pack&&!req.error)this.warn(['Opening a passage…','جارٍ فتح الممر…'],.6)
  }
  return [q,v]
 }
 orbit(dt){
  const p=this.p,at=p.position,to=this.goal;
  const d=len(at,to.at)-to.r;
  const guide=norm(sub(to.at,at));
  const aim=dot(forward(p.yaw,p.pitch),guide);
  if(Math.abs(p.side)>.18||p.climb||p.dive)this.guided=false;
  const can=pushing(p)&&p.walk>-.12;
  if(this.guided&&can&&aim>.31)this.assist=max(this.assist,.08);
  assist(this,dt);
  const cap=d<113&&aim>.58?max(11,1.24*(d-9)):139;
  let v=drive(this,dt,50,139,cap);
  if(this.guided&&can)v=avoid(this,dt,v);
  let q=add(at,v,dt);
  [q,v]=keepOut(q,v,this.objects);
  this.unavailable=null;this.queued=null;
  [q,v]=this.transit(dt,q,v,can);
  if(hypot(...q)>2275){
   const n=norm(q);v=add(v,n,-max(0,dot(n,v)));
   q=n.map(x=>x*2275);this.warn(['Turn toward a destination to fly back','وجّه نظرك نحو وجهة للعودة'],3)
  }
  speed(p,v);move(p,q);pilot(this,dt);
  if(this.flash)return;
  for(const body of this.objects){
   if(!planetIds.includes(body.id))continue;
   const dist=len(q,body.at)-body.r;
   if(dist>=223)continue;
   const facing=dot(forward(p.yaw,p.pitch),norm(sub(body.at,q)));
   if(dist<83||facing>.6&&can){
    this.j.io.stream.prefetch(body.id);
    // Leaving a world spawns us facing out, still in the prefetch band.
    // Wait for a fresh approach before regenerating its terrain buffers.
    if((to.id===body.id||dist<48)&&(facing>.22||dist<30))this.queued=body.id;
   }
   if(dist<18&&can&&facing>.22&&p.speed<65&&(body.id===to.id||!this.guided&&facing>.8)){
    this.approach(body);break
   }
   if(dist<33&&this.j.io.stream.cache.get(body.id)?.error){
    this.unavailable=body.id;
    this.warn(['Area unavailable · Retry or fly away','المنطقة غير متاحة · أعد المحاولة أو غادر'],1.41);
    if(can&&facing>.46)speed(p,[0,0,0])
   }
  }

 }
 step(dt){
  this.elapsed+=dt;this.life+=dt;this.skyTime+=dt;this.hintTime-=dt;
  if(this.noteEnd<this.life)this.note=null;
  const a=this.flash;
  if(a){
   a.age+=dt;
   if(a.age>=.27&&a.fn){
    const fn=a.fn;a.fn=null;this.j.io.clear();fn()
   }
   if(a.age>.743){this.flash=null;if(this.afterFlash){this.afterFlash=false;this.gate.head()}}
   if(a.age<.31)return
  }
  if(this.area)this.area.step(dt);
  else this.orbit(dt);
  this.gate.step(dt)
 }
 view(aspect){
  const p=this.p;
  return this.area?.view?.(aspect)??follow(p.position,p.yaw,p.pitch,aspect,this.speed,p.zoom-4.49)
 }
 draw(e,p,v,vp,lens,t){
  e.storm=0;
  if(this.area)this.area.draw(e,p,v,vp,lens,t);
  else{
   if(this.queued)this.prepare(this.queued);
   else if(this.survey&&len(p.position,this.spaceList.find(a=>a.id===this.survey).at)>329)this.discard();
   this.bed?.work(2.28);
   this.vault.g.tris=this.vault.g.calls=0;
   this.vault.dome.draw(v,lens,this.skyTime,spaceSky,this.objects);
   const visible=this.shown=(this.locked?[tideGate,this.gate.mark]:[outward,tideGate,this.gate.mark]).filter(gate=>{
    const delta=sub(gate.at,v.eye),ray=norm(delta);
    return !this.objects.some(o=>{
    const d=sub(o.at,v.eye),b=dot(d,ray);
    return b>0&&b<hypot(...delta)&&dot(d,d)-b*b<o.r*o.r
    })
   });
   this.lens.apply(e,v,lens,t,visible)
  }
 }
 fx(f,v,t){
  if(!this.area?.noJets)goldenJets(f,this.p,this.j.io.rig,this.life,1,this.speed,this.j.touch);
  if(!this.area)for(let o of this.shown||[])outline(f,v,t,o,this.p.position,this.j.touch);
  this.area?.fx?.(f,v,t)
 }
 sceneName(W){return this.area?W(...this.area.name):W('ORBIT','المدار')}
 help(W){return flightHelp(this,W)}
 radar(){
  const p=this.p,m=el('mini'),c=m.getContext('2d'),d=m.width;
  c.save();c.setTransform(d/256,0,0,d/256,128,128);
  c.fillStyle='#050c25';c.fillRect(-128,-128,256,256);
  c.strokeStyle='#8ababf4f';c.lineWidth=2;
  for(let r of [42,84,123]){c.beginPath();c.arc(0,0,r,0,TAU);c.stroke()}
  c.beginPath();c.moveTo(-111,-108);c.lineTo(0,0);c.lineTo(111,-108);c.closePath();c.fillStyle='#6deaf32d';c.fill();
  for(let q of this.destinations()){
   const a=atan2(q.at[1]-p.y,q.at[0]-p.x)-p.yaw,r=17+90*sat(Math.sqrt(len(q.at,p.position)/1200)),target=q===this.goal;
   c.fillStyle=q.home?'#fff4b2':target?'#ffdd8d':q===tideGate?'#ff75b4':'#8edfff';
   c.beginPath();c.arc(r*sin(a),-r*cos(a),target?11:7,0,TAU);c.fill()
  }
  c.fillStyle='#fff';c.beginPath();c.moveTo(0,-15);c.lineTo(11,15);c.lineTo(0,8);c.lineTo(-11,15);c.fill();c.restore()
 }
 hud(compass,v,w,h,W){
  const p=this.p,g=this.goal,lang=+W(false,true),a=this.area;
  const menu=el('courseList'),dest=el('courseDest'),exit=el('courseExit'),nav=el('navigator'),face=el('courseSeek');
  const simple=a&&!a.selector;
  if(this.changed||this.lang!==lang){
   this.lang=lang;this.changed=false;
   el('overlay').classList.toggle('surfing',!!a?.surfing);
   if(a?.surfing){
    el('surfJump').setAttribute('aria-label',W('Jump. Hold to flip. Steer to roll.','قفز. استمر للشقلبة ووجّه للّفة الجانبية.'));
    el('surfBurst').setAttribute('aria-label',W('Cosmic speed','السرعة الكونية'))
   }
   el('lift').setAttribute('aria-label',a?.surfing?W('Paddle and accelerate','انطلق وسرّع'):W('Fly forward','طر للأمام'));
   el('boost').setAttribute('aria-label',a?.surfing?W('Surf boost','تسريع التزلّج'):W('Boost','اندفاع'));
   el('surface').setAttribute('aria-label',a?.surfing?W('Surf the Cosmic Ocean','تزلّج في المحيط الكوني'):W('Cosmic flight','الطيران الكوني'));
   el('joystick').setAttribute('aria-label',a?.surfing?W('Steer the board. Pull back to slow down.','وجّه اللوح. اسحب للخلف للإبطاء.'):W('Move','الحركة'));
   menu.hidden=!!simple;dest.hidden=!simple;exit.hidden=!a||!!a.hideExit;
   face.hidden=!!a?.hideFace;nav.hidden=!!a?.hideNav;
   nav.classList.toggle('local',!!simple);
   const home=el('courseHome');home.hidden=!this.gate.accessible;
   home.title=W(...returnLabel)+(this.j.touch?'':' · G');
   home.setAttribute('aria-label',home.title);
   home.setAttribute('aria-pressed',String(this.gate.selected));
   if(!simple)menu.replaceChildren(...this.destinations().map(q=>new Option(this.option(q,W),q.id,false,g===q)));
   put(face,W('Face','توجيه'));
   face.setAttribute('aria-keyshortcuts','F');
   put(exit,(this.j.touch?'':'B · ')+(a?.exitName?W(...a.exitName):W('Orbit','المدار')));
   face.setAttribute('aria-label',W('Face selected destination','الاتجاه نحو الوجهة المختارة'));
   face.title=face.getAttribute('aria-label');
   menu.setAttribute('aria-label',W('Destination','الوجهة'));
   put(el('help'),this.help(W))
  }
  if(simple)put(dest,a.title?.(W)??this.sceneName(W));
  if(a?.surfing&&this.j.touch){
   const jet=el('surfBurst');
   jet.classList.toggle('surging',a.surge>0);
   jet.classList.toggle('cooling',a.surge<=0&&a.reserve>0);
   put(el('surfBurstLabel'),a.reserve>0&&a.surge<=0?Math.ceil(a.reserve)+W(' s',' ث'):W('COSMIC','كوني'));
   put(el('surfJumpLabel'),a.leap?W('FLIP','شقلبة'):W('JUMP','قفز'))
  }
  const dist=Math.max(0,Math.round(len(g.at,p.position)-(g.r||0)));
  const earned=this.j.earned&&!a&&this.locked?W('SIGNALS ','إشارات ')+this.j.record.progress[0]+'/6':null;
  put(el('state'),a?.state?.(W)??earned??(p.run?W('BOOST','اندفاع'):W('COSMIC','طيران كوني')));
  put(el('alt'),dist);put(el('speed'),Math.round(p.speed*3.6));put(el('location'),this.sceneName(W));
  el('climb').hidden=false;this.radar();
  const hint=el('guidance'),action=el('courseAction');
  const msg=courseCue(this,W);
  guidance(hint,msg,this.j.touch,this.gate.selected||this.gate.earth||g.id==='earth'?'gold':g.id==='beyond'?'violet':g.id==='ocean'?'tide':g.rift?'rift':'local');
  const cmd=this.gate.action(W)??(a?a.button?.(W):this.unavailable?W('Retry','أعد المحاولة'):'');
  const confirm=!!cmd&&(this.gate.armed||this.gate.earth);
  action.classList.toggle('confirm',confirm);
  // On a phone the single confirmation takes the place of the selector.
  // Moving out of range restores all destinations without a second tap.
  const bar=el('overlay');
  bar.classList.toggle('confirming',confirm);
  bar.classList.toggle('prompting',!!cmd);
  bar.classList.toggle('justSteer',!!a?.glideOnly||!!a?.waiting);
  el('state').classList.toggle('transient',!a||a.selector||a.phase==='free');
  el('courseHome').hidden=!this.gate.accessible||this.gate.selected;
  action.hidden=!cmd;
  if(cmd)put(action,(this.j.touch?'':'Enter · ')+cmd);
  const skip=this.gate.selected?dist<96&&dot(v.dir,norm(sub(g.at,v.eye)))>.954:a?.markers?.(compass,v,w,h,W)||!a&&(g===outward||g===tideGate)&&dist<186&&dot(v.dir,norm(sub(g.at,v.eye)))>.965;
  if(!skip)compass.target(v,{pos:g.at,style:'route',track:true,label:W(...g.name)+'  '+dist+W(' m',' م')},w,h)
 }
}
