import {TAU,add,forward,mix,angle,sat,ease} from './numbers.js?build=150';
import {Rescue,centre,minus,distance} from './rescue.js?build=150';
import {webLight,gold,up,snow} from './fins.js?build=150';
import {drawEncounter,hues,launchFX,regalia,surge,homecoming} from './aviary.js?build=150';
const {cos,sin,hypot,atan2,round}=Math;
const dens=[[36,36,151],[-72,46,141],[-39,-72,163],[72,-18,181],[-12,22,191]];
const wards=[['Pearl whale','حوت اللؤلؤ'],['Veil ray','شفنين الشفق'],['Ember drake','تنين الجمر']];
function site(id,p){
 const at=dens[id],yaw=atan2(at[1]-p.y,at[0]-p.x);
 const normal=forward(yaw),across=forward(yaw+Math.PI/2);
 return {at,yaw,normal,across,targets:[],
  local(x,y,z){return add(add(add(at,across,x),normal,y),up,z)}}
}
class Arena{
 constructor(m){
  this.m=m;Object.assign(this,m.site);
  const {p}=m,s=p.swarm,royal=m.chapter===2,phase=royal?m.c.data.queen:m.c.data.rescued;
  this.phase=phase;
  this.guards=royal?[phase>0?3:0,10+phase*3,phase===2?4:0]:[3,phase>0?4:0,phase>1?5:0];
  this.targets=Array.from({length:royal?2+Number(phase>0):3},(_,i)=>{
   const hp=royal?2+Number(phase===2):2;
   return {id:-7-i,slot:i,lock:true,hp,max:hp,hurt:0,size:1.02,slide:1,pos:this.at}
  });
  this.elapsed=0;this.caught=s.caught;this.strikes=0;this.arena=true;
  s.enemies.length=s.nets.length=0;s.snare=s.flash=s.pulse=s.hint=s.heldId=0;
  s.next=1.92;s.grace=1.69;s.waveIn(p,this);
  this.foes=s.enemies.slice();
  for(const q of this.foes){
   const i=q.slot;
   q.max=q.hp;
   if(royal&&i===1){
    this.queen=q;q.queen=true;q.k=1;q.size=2.31+.17*phase;
    q.delay=0;q.age=0;
    q.target=this.at.slice();
   }else{
    const [x,y,z]=royal?[i===0?-12.9:12.9,-2.11,-2.04]:[[-10.55,-1.45,-1.18],[10.55,-1.45,-1.18],[0,.73,8.9]][i];
    q.target=this.local(x,y,z);q.k=(i+phase)%3;q.size=1.13+.12*i
   }
  }
  this.tick(0);p.signal('distress')
 }
 get locks(){return this.targets.filter(t=>t.hp>0)}
 get guardsLeft(){return this.foes.filter(q=>!q.queen&&q.hp>0)}
 get phaseWon(){return !this.locks.length&&this.foes.every(q=>!q.hp)}
 get goal(){return this.all().find(q=>q.slide>.71)}
 all(){
  const guards=this.guardsLeft;
  return guards.length?guards:this.locks.length?this.locks:this.queen?.hp?[this.queen]:[]
 }
 pick(p,v,reach){
  if(!v||!this.arena)return null;
  return Rescue.prototype.pick.call(this,p,v,reach)
 }
 hit(p,q,power){
  if(!this.arena||!this.all().includes(q))return false;
  const s=p.swarm;
  const damage=power>=.87?3:power>=.48?2:1;
  q.hp=Math.max(0,q.hp-damage);q.hurt=.29;s.hits++;s.heldId=q.hp?q.id:0;s.pulse=.18;s.recent=.98;
  if(!q.hp){
   if(!q.lock){
    q.tell=0;q.death=.001;s.kills++;s.score+=q.queen?450:125;
    s.say(p,'shatter',1.3)
   }else{p.signal('anchor');s.score+=45}
   if(this.m.locked===q)this.m.locked=null;
  }else p.signal('chink');
  return true
 }
 tick(dt){
  this.elapsed+=dt;
  const t=this.elapsed,b=this.queen,s=this.m.p.swarm;
  this.strikes=s.caught-this.caught;
  if(b){
   b.target=this.local(2.13*sin(t*.81),1.82*cos(t*.65),1.12*sin(t*1.5));
   for(let i=0;i<this.targets.length;i++){
    const q=this.targets[i],a=TAU*i/this.targets.length+t*(.205+.048*this.phase);
    q.pos=this.local((9.64+1.04*sin(a*3))*cos(a),-4.18,8.21*sin(a))
   }
  }else for(const q of this.targets){
   const a=q.slot*TAU/3-.5*TAU/2;
   q.pos=this.local(6.51*cos(a),-1.89,4.86*sin(a))
  }
  for(let q of this.targets)q.hurt=Math.max(0,q.hurt-dt)
 }
 leave(){
  const s=this.m.p.swarm;
  this.arena=false;
  s.enemies=s.enemies.filter(q=>!q.sentinel);
  s.nets=s.nets.filter(q=>!q.sentinel);
  s.snare=s.hint=s.heldId=s.pulse=s.flash=0;s.grace=2.21
 }
}
export class CityArc{
 constructor(c){
  this.c=c;this.p=c.p;this.t=0;this.battle=null;this.rest=0;this.retry=0;this.aim=false;this.locked=null;
  this.route();
 }
 get chapter(){return this.c.record.chapter}
 get active(){return true}
 get free(){const p=this.p;return !p.support?.fish&&!p.destination&&!(p.city.wards?.inside&&p.z<p.city.wards.inside.z+p.city.wards.inside.h)}
 get holding(){return this.p.z>87&&this.free&&!!(this.battle||this.rest>0||this.retry>0||this.launching||this.chapter>=4&&this.range<14)}
 get target(){return this.foe?.pos??this.site.at}
 get foe(){return this.locked?.hp?this.locked:this.battle?.goal}
 route(){
  const i=this.chapter===2?0:this.chapter===3?1+this.c.data.rescued:4;
  this.site=site(i,this.p);this.siteId=i;
  this.range=distance(centre(this.p),this.site.at);
  this.locked=null;
 }
 dock(){return null}
 cancel(){this.aim=false;this.locked=null}
 clear(){this.battle?.leave();this.battle=null;this.cancel()}
 reset(){this.clear();this.launching=false;this.retry=this.rest=0;this.route()}
 focus(q){
  if(!this.free)return false;
  if(this.chapter>=4&&this.range<12&&!this.p.ground&&this.p.z>176){this.launching=true;return true}
  this.aim=true;
  this.locked=q?.foe&&this.battle?.all().includes(q.foe)?q.foe:null;
  return true
 }
 guide(dt){
  const p=this.p;
  if(!this.aim||this.launching)return;
  if(!this.free||Math.abs(p.side)>.12||p.walk<-.12||p.dive){this.cancel();return}
  const to=this.battle&&this.range<46?this.target:this.site.at;
  const d=minus(to,centre(p)),flat=hypot(d[0],d[1]);
  const theta=atan2(d[1],d[0]),a=sat(atan2(d[2],flat),-1.31,1.317);
  if(flat>1)p.yaw=angle(p.yaw+angle(theta-p.yaw)*ease(10.91,dt));
  p.pitch=mix(p.pitch,a,ease(10.88,dt));
  // Assisted approach only. Holding a direction, manual look or dive overrides it.
  if(p.power&&!p.walk&&p.dash<=0){
   const edge=this.chapter>=4?4.5:29.5;
   const stop=sat((edge+8-this.range)/8);
   if(stop>0){
    const drag=Math.exp(-dt*stop*31);
    p.vx*=drag;p.vy*=drag;p.vz*=drag
   }
  }
 }
 flash(text,seconds=3.4){this.banner=text;this.rest=seconds}
 resolve(failed=false){
  const b=this.battle,c=this.c,chapter=this.chapter,p=this.p;
  b.leave();this.battle=null;this.locked=null;
  if(failed){
   this.retry=3.46;p.signal('break');
   this.flash(['Three hits · This round restarts','ثلاث إصابات · أعد هذه الجولة'],3.45);return
  }
  this.burst={at:b.at,color:chapter===2?gold:hues[b.phase],age:0};
  if(chapter===2){
   c.record.pass('queen');this.retry=2.34;
   this.flash(b.phase===2?['Queen defeated · Three calls for help','هُزمت الملكة · ثلاث استغاثات']:['Crown fractured · Round '+(b.phase+2),'تحطّم التاج · الجولة '+(b.phase+2)],2.28)
  }else{
   const yaw=b.yaw+1.26;
   this.departure={at:b.at,id:b.phase,yaw,dir:forward(yaw),age:0};
   c.record.pass('rescued');
   this.flash(b.phase===2?['All free · Skyway online','تحرّرت المخلوقات · فُتح طريق السماء']:[wards[b.phase][0]+' freed','تحرّر '+wards[b.phase][1]],3.1)
  }
  if(chapter!==this.chapter||chapter===3)this.cancel();
  this.route();p.signal('liberated');c.j.io.resetPanel?.()
 }
 step(dt){
  const p=this.p,c=this.c;
  c.celebration=Math.max(0,c.celebration-dt);
  this.t+=dt;this.rest=Math.max(0,this.rest-dt);this.retry=Math.max(0,this.retry-dt);
  if(this.burst&&(this.burst.age+=dt)>2.1)this.burst=null;
  if(this.departure&&(this.departure.age+=dt)>5.25)this.departure=null;
  this.range=distance(centre(p),this.site.at);
  if(this.battle){
   const b=this.battle;b.tick(dt);
   if(b.phaseWon)this.resolve();
   else if(this.chapter===2&&b.strikes>=3)this.resolve(true);
   else if(this.range>77||!this.free||p.ground)this.clear();
  }else if(this.chapter<=3){
   if(this.free&&!p.ground&&!this.retry&&this.range<53&&p.z>96){
    this.site=site(this.siteId,p);this.battle=new Arena(this)
   }
  }else{
   if(this.range<94||this.aim)c.prime();
   if(this.launching){
    if(this.range>=15||!this.free){this.launching=false;return}
    if(c.launch()!==null)this.launching=false
   }
  }
 }
 draw(e,p,v,vp,t){drawEncounter(this,e,p,v,vp,t)}
 fx(f,v,t){
  if(this.ending&&this.t<6.2)homecoming(f,this,t);
  if(this.burst)surge(f,this.burst.at,this.burst.age,this.burst.color);
  const b=this.battle;
  if(this.departure?.pos){
   const a=this.departure;
   f.spot(a.pos,3.79,hues[a.id],.25);
   for(let i=0;i<29;i++){
    const u=(a.age+i*.39)%1;
    const o=add(add(a.pos,a.dir,-u*8),up,-u*2);
    f.spot(add(o,[cos(i*2.4),sin(i*2.4),sin(i*.8)],2.4*u),.21,snow,1-u)
   }
  }
  if(this.range>219)return;
  if(this.chapter===3)webLight(f,b||this.site,t);
  if(this.chapter===2){
   if(b)regalia(f,b,t,this.c.touch);
   else{
    const a=this.site;
    for(let i=0;i<8;i++){
     const start=i*TAU/8+t*.28;
     f.loop(a.at,8.1,a.across,up,.14,[1,.08,.28],.92,start,.51,.012,12);
     f.line(a.local(6.91*cos(start),0,6.91*sin(start)),a.local(9.13*cos(start+.36),0,9.13*sin(start+.36)),.087,gold,.99)
    }
    f.spot(a.at,3.47,[1,.049,.19],.64)
   }
  }else if(this.chapter>=4)launchFX(f,this.site,t)
 }
 hud(compass,v,w,h,W){
  const p=this.p,b=this.battle,c=this.c,n=this.chapter,mobile=c.touch;
  const dist=round(this.range)+W(' m',' م'),s=p.swarm;
  const silken=s.snare>0||s.warn||s.nets.length;
  const tag=mobile?W('Tap','اضغط'):'G';
  const name=n===2?W('Queen','الملكة'):n===3?W(...wards[c.data.rescued]):n>=8?W('Orbit','المدار'):W('Skyway','طريق السماء');
  let title=n===2?'02 · '+name:n===3?'03 · '+name:n===11?W('Free flight','طيران حر'):name;
  let sub=(this.aim?'':tag+' · ')+dist;
  let hint=this.aim?(mobile?W('Hold the wing','استمر على الجناح'):W('Hold Space to fly','استمر على المسافة للطيران')):W(mobile?'Tap to aim':'G to aim',mobile?'اضغط للتوجيه':'G للتوجيه');
  let threat=false;
  if(!this.aim)sub=dist;
  if(n>=4&&!b&&!this.aim)hint=mobile?W('Tap here, then hold the wing','اضغط هنا ثم استمر على الجناح'):W('Press G to aim · Hold Space to reach the gate','وجّه بـ G ثم استمر على المسافة نحو البوابة');
  if(b){
   const guards=b.guardsLeft.length,links=b.locks.length;
   title=n===2?W('Queen ','الملكة ')+(b.phase+1)+'/3':name+' '+(b.phase+1)+'/3';
   const target=guards?W('Guards ','حراس ')+guards:links?W('Seals ','عُقد ')+links:W('Core ','القلب ')+b.queen.hp;
   sub=target+(n===2?' · '+'◆'.repeat(3-b.strikes):'');
   hint=this.range>43?W('Move closer','اقترب أكثر'):p.power?W(mobile?'Release the wing to hover':'Release Space to hover',mobile?'اترك الجناح للتحليق الثابت':'أفلت المسافة للتحليق الثابت'):
    mobile?W('Tap to aim · Hold RAPID','اضغط للتوجيه · استمر على سريع'):W('G to aim · Hold X or charge Q','G للتوجيه · استمر على X أو اشحن Q');
   const chosen=s.pick(p,v,p.nova.down?46+38*p.nova.heat:53);
   const a=b.all();
   for(const q of a)if(q.slide>.69){
    const pos=add(q.pos,up,q.lock?1.55:q.queen?3.46*q.size:3.16*q.size);
    compass.target(v,{pos,foe:q,track:q===this.foe,style:q.lock?'anchor':'guardian',hot:chosen===q,hp:q.hp,max:q.max},w,h)
   }
  }else if(n>=4&&this.range<12&&this.free&&!p.ground&&p.z>176){
   hint=this.launching?W('Opening…','جارٍ الفتح…'):W(mobile?'Tap to launch':'Press G to launch',mobile?'اضغط للانطلاق':'اضغط G للانطلاق');
   sub=n>=8?W('Core ready','النواة جاهزة'):W('Ascend','اصعد')
  }else if(this.free&&(!this.aim||this.range>9)&&!p.nova.down&&!p.nova.rapid){
   compass.target(v,{pos:this.site.at,track:true,style:'route flightMark',label:name+' · '+dist},w,h)
  }
  if(this.rest>0){
   title=W(...this.banner);sub='';
   hint=this.ending&&this.t<6.2?W('Your orbit route stays open','بقي طريق المدار مفتوحًا لك'):''
  }
  if(silken&&this.free){
   threat=true;
   hint=s.snare>0?W(mobile?'Tap boost to escape':'Shift to escape',mobile?'اندفع للتحرّر':'Shift للتحرّر'):
    W('Web! Dodge sideways','شبكة! راوغ جانبًا')
  }
  const quiet=!this.free||!document.getElementById('usePanel').hidden;
  compass.objective(quiet?'':title,hint,sub);
  compass.wrap.classList.toggle('threat',threat);compass.wrap.classList.toggle('slim',!hint&&!!sub);
  compass.wrap.setAttribute('aria-label',[title,sub,hint].filter(Boolean).join(' · '))
 }
}
