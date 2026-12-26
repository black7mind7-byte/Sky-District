// Mission 01 owns the objective, never the controls or the player's position.
// Distances are in live district metres. Plane hits are evaluated at 120 Hz.
import {TAU,norm,add,dot,cross,mix,sat,ease,angle} from './numbers.js?build=150';
import {centre,distance,minus} from './rescue.js?build=150';
import {up,gold,snow,hot,azure} from './fins.js?build=150';
const {sin,cos,min,max,abs,hypot,atan2,round}=Math;
export const title=['First Flight Challenge','تحدّي الطيران الأول'];
export const task=['Fly through the three rings in order, then land on the marked roof.','اعبر الحلقات الثلاث بالترتيب ثم اهبط على السطح المحدد'];
const start=[-15.48,-15.43,77],X=[1,0,0],Y=[0,1,0];
export const roof={x:88.695,y:61.967,z:51.241535714285725,r:2.86};
const finish=[roof.x,roof.y,roof.z],approach=add(finish,up,7.16);
const route=[[17,-3,71],[68.6,-15,59],[77,20,54]];
export const rings=route.map((at,i)=>{
 const n=norm(minus(at,route[i-1]||start));
 const side=norm(cross(up,n)),vertical=cross(n,side);
 return {at,n,side,vertical,r:5.53,entry:add(at,n,-15.5)}
});
const sideOf=(g,q)=>dot(minus(q,g.at),g.n);
export function through(g,a,b){
 const u=sideOf(g,a),v=sideOf(g,b);
 if(u>=0||v<0||v-u<.000001)return false;
 const crossing=add(a,minus(b,a),-u/(v-u));
 return distance(g.at,crossing)<=g.r
}
const nearRoof=p=>hypot(p.x-roof.x,p.y-roof.y);
export function onRoof(p){
 const o=p.support;
 return p.ground&&o&&!o.fish&&!o.cloud&&o.site?.id===2&&o.site.x===89&&o.site.y===62&&
  abs(p.z-roof.z)<.09&&nearRoof(p)<=roof.r
}
function crown(f,o,r,u,v,n,t,glow,small){
 const a=glow?1:.34;
 const color=glow?gold:azure;
 f.loop(o,r,u,v,.18,color,a,0,TAU,0,small?42:72);
 f.loop(o,r+.124,u,v,.059,snow,.94*a,0,TAU,0,small?42:72);
 if(!glow)return;
 for(let i=0;i<8;i++){
  let k=i*TAU/8;
  const pt=(q,y,h)=>add(add(add(o,u,y*cos(q)),v,y*sin(q)),n,h);
  f.loop(add(o,n,.191),r+.4,u,v,.089,hot,.91,k+t*.21,.57,0,8);
  const a=pt(k,r+.09,-.52),b=pt(k,r+.41,.06),c=pt(k,r+.09,.65);
  f.line(a,b,.094,snow,1);f.line(b,c,.084,azure,.96);
  f.spot(b,.37,hot,.9);
  const j=k+t*.21+.564;
  f.spot(pt(j,r+.41,.19),.24,snow,1);
  for(let m=0;m<3;m++){
   const h=(t*.69+m*.33+i*.271)%1;
   const w=k-.14+h*.39;
   f.line(pt(w,r+.36,-2.7+3.25*h),pt(w+.026,r+.32,-2.46+3.25*h),.038,m?hot:azure,sin(h*Math.PI),.006)
  }
 }
}
export class Challenge{
 constructor(j){
  this.j=j;this.p=j.p;this.t=0;this.aim=false;this.pulse=null;this.finishAt=null;this.retake=false;
  this.initial=!j.data.rings;this.overlook=0;
  this.track()
 }
 get index(){return this.j.data.rings}
 get gate(){return rings[this.index]}
 get active(){return this.j.record.index===11}
 get free(){const p=this.p;return !(p.support?.fish||p.destination||p.city.wards?.inside&&p.z<p.city.wards.inside.h+p.city.wards.inside.z)}
 track(){
  const p=this.p,g=this.gate,c=centre(p);
  if(g){
   const d=sideOf(g,c);
   if(d>0)this.retake=true;
   if(d<-9.1)this.retake=false;
   this.target=this.retake?g.entry:g.at
  }else{
   this.retake=false;this.target=approach
  }
  this.range=distance(c,this.target)
 }
 cancel(){this.aim=false}
 focus(){
  if(!this.active||!this.free)return false;
  this.track();this.aim=true;this.initial=false;
  return true
 }
 dock(){
  const p=this.p;
  if(this.active&&!this.gate&&!p.ground&&!p.support&&!p.dive&&p.z>=roof.z+.27&&p.z<roof.z+16&&nearRoof(p)<10.4)return roof;
  return null
 }
 get lookPitch(){return this.overlook>.0001?mix(this.p.pitch,-.64,this.overlook):null}
 guide(dt){
  const p=this.p;
  const pad=p.docking===roof;
  const lean=!this.gate&&(this.aim||pad)&&!p.ground?sat((31-nearRoof(p))/19)*.864:0;
  this.overlook=mix(this.overlook,lean,ease(5.14,dt));
  if(pad){this.aim=false;p.pitch=mix(p.pitch,-.467,ease(4.9,dt));return}
  if(!this.aim||!this.active)return;
  if(!this.free||abs(p.side)>.12||p.walk<-.1||p.nova.down||p.dive){this.cancel();return}
  const at=centre(p),q=minus(this.target,at);
  const d=hypot(q[0],q[1]);
  if(this.range<2.36||!this.gate&&d<3.2){this.cancel();return}
  // Hold a shallow departure only while aiming off a one-way cloud deck.
  // A manual camera drag cancels the aim immediately.
  const a=this.cloud;
  if(a&&(hypot(p.x-a.x,p.y-a.y)>a.dx+.59||p.z<a.hi-.3||p.z>a.hi+5))this.cloud=null;
  const yaw=atan2(q[1],q[0]),pitch=sat(atan2(q[2],d),this.cloud ? .089 : -1.29,1.27);
  p.yaw=angle(p.yaw+angle(yaw-p.yaw)*ease(11.21,dt));
  p.pitch=mix(p.pitch,pitch,ease(9.68,dt))
 }
 step(dt,before){
  const p=this.p,j=this.j;
  this.t+=dt;
  if(this.pulse&&this.t-this.pulse.start>1.63)this.pulse=null;
  if(!this.active){
   if(this.finishAt!==null&&this.t-this.finishAt>5.1)j.mission=null;
   return
  }
  if(p.ground)this.cloud=p.support?.cloud?p.support:null;
  const now=centre(p),g=this.gate;
  if(g){
   // Reject teleports, changes of support, reverse passes and the approach to an inactive gate.
   const step=distance(before,now);
   if(!p.ground&&!p.destination&&step<max(1.25,dt*34.)&&through(g,before,now)){
    j.data.rings++;j.record.put();
    this.pulse={at:g.at,start:this.t,u:g.side,v:g.vertical,r:g.r};
    this.retake=false;this.cancel();p.signal('anchor')
   }else if(!this.retake&&sideOf(g,now)>0){
    this.cancel()
   }
  }else if(onRoof(p)){
   if(j.record.go('MISSION_01_COMPLETE')){
    this.finishAt=this.t;this.cancel();p.signal('liberated');
    j.io?.stream?.prefetch?.('campaign');
    this.pulse={at:add(finish,up,.19),start:this.t,u:X,v:Y,r:roof.r}
   }
  }
  this.track()
 }
 fx(f,v,clock){
  const p=this.p,t=this.t,near=distance(centre(p),start)<7;
  if(this.active&&this.free){
   if(!this.index&&near){
    const base=add(start,up,-.92);
    for(let i=0;i<8;i++){
     const a=t*.69+i*TAU/8;
     f.loop(base,1.96,X,Y,.051,hot,.81,a,.47,.016,12);
     f.loop(base,2.16,X,Y,.021,azure,.84,a+.04,.39,.016,10)
    }
   }
   for(let i=this.index;i<min(this.index+2,3);i++){
    const g=rings[i];
    if(distance(g.at,p.position)>240)continue;
    crown(f,g.at,g.r,g.side,g.vertical,g.n,t,i===this.index,this.j.touch);
    if(this.retake&&i===this.index){
     for(let k=0;k<9;k++){
      const h=(k/9+t*.46)%1;
      f.spot(add(g.entry,g.n,15*h),.156,azure,.84)
     }
     f.spot(g.entry,.72,azure,.87);
    }
   }
   if(!this.gate&&this.range<204){
    const deck=add(finish,up,.129);
    crown(f,deck,roof.r,X,Y,up,t,true,this.j.touch);
    const a=min(23,max(3,this.range*.48));
    f.line(deck,add(deck,up,a),.193,hot,.63,.007);
    for(let i=0;i<3;i++){
     const k=1-(t*.46+i/3)%1;
     f.loop(add(deck,up,k*5.6),1.68+k*.58,X,Y,.071,azure,.82*(1.-k),t,TAU,0,28)
    }
   }
  }
  if(this.pulse){
   const {at,start,u,v,r}=this.pulse,s=(t-start)/1.63;
   f.loop(at,r+5*s,u,v,.134,azure,.91*(1.-s));
   for(let i=0;i<(this.j.touch?46:92);i++){
    const a=i*2.4+.4*t,h=r+(1+cos(i*6.37)*.5)*s*5.6;
    const q=add(add(add(at,u,h*cos(a)),v,h*sin(a)),up,2.44*s*sin(i));
    f.spot(q,.14,i%2?snow:gold,1.-s)
   }
  }
 }
 hud(compass,v,w,h,W){
  const p=this.p,g=this.gate,range=this.gate?this.range:nearRoof(p);
  const dist=round(range)+W(' m',' م'),mobile=this.j.touch;
  // Keep the destination touch target available while a web is incoming.
  // Reuse the regular combat HUD's localized text instead of stacking panels.
  const silk=document.getElementById('silk');
  const alert=this.active&&!silk.hidden&&silk.classList.contains('warn');
  const quiet=!this.free||document.getElementById('notice').textContent||!document.getElementById('usePanel').hidden;
  const intro=this.initial&&!this.index&&this.t<9.68;
  const close=this.dock(),docked=p.docking===roof;
  let prefix=g?this.retake?W('Try again','أعد العبور'):W('Ring ','الحلقة ')+(this.index+1):W('Rooftop','السطح');
  const key=intro?(mobile?W('Tap to aim · ','اضغط للتوجيه · '):W('G to aim · ','وجّه بـ G · ')):'';
  const text=!this.active?W('Challenge complete','اكتمل التحدّي'):
   docked?W('Landing…','هبوط…'):close?W(mobile?'Release the wing and stick':'Release flight and movement',mobile?'اترك الجناح والعصا للهبوط':'أفلت أزرار الطيران والحركة'): 
    this.retake?W('Approach from the marked side','اعبر من الجهة المحددة'):intro?W(...task):
     this.aim?W(mobile?'Hold the wing to fly':'Hold Space to fly',mobile?'استمر على الجناح للطيران':'استمر على المسافة للطيران'):
     W(mobile?'Tap this objective · Hold the wing':'G to aim · Hold Space',mobile?'اضغط الهدف ثم استمر على الجناح':'وجّه بـ G ثم استمر على المسافة');
  const count=!this.active?'✓  3 / 3':key+'\u2066'+this.index+' / 3\u2069   ·   '+dist;
  const warning=alert&&!close&&!docked?document.getElementById('snag').textContent:'';
  const header=!this.active||intro&&!warning?W(...title):prefix;
  compass.objective(quiet&&this.active?'':header,warning||text,count);
  compass.wrap.classList.toggle('threat',!!warning);
  compass.wrap.classList.toggle('slim',!text&&!warning);
  compass.wrap.setAttribute('aria-label',W(...title)+' · '+count+' · '+W('Face the next mark','اتجه نحو العلامة التالية'));
  if(!this.active||!this.free||p.nova.down||p.nova.rapid||p.z>162)return;
  const pos=g?this.target:add(finish,up,2.41);
  if(g&&(this.retake||range>13&&(!this.aim||range>56))||!g&&range>12.9)
   compass.target(v,{pos,track:true,style:'route flightMark',label:prefix+'  '+dist},w,h)
 }
}
export function begin(j){
 if(j.record.index===10)j.record.go('MISSION_01_ACTIVE');
 if(j.record.index===11&&!j.mission)j.mission=new Challenge(j)
}
