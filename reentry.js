// The last part of re-entry reuses the original live City, its collision
// registry and the same follow camera. A visual look-alike cannot commit a save.
import {TAU,rad,add,forward,cross,norm,mix,ease,sat} from './numbers.js?build=150';
import {up,sub,gold,hot,snow} from './fins.js?build=150';
import {shot,blendCamera,ramp} from './cinema.js?build=150';
import {heading,dip} from './aurum.js?build=150';
import {rest,move,speed,len,pilot} from './drive.js?build=150';
import {begin} from './challenge.js?build=150';
import {retry,back} from './homeward.js?build=150';
const {min,max,abs,sin,cos,hypot}=Math;
const roof=[-15.48,-15.43,76],yaw=24*rad,pitch=-23*rad;
const last=17.85,atmosphere=9.66,down=[0,0,-1],X=[1,0,0],Y=[0,1,0];
const keys=[
 [0,45,1480,906,5,-24,-6],[3.24,71,1381,870,3,-52,-27],
 [6.58,24,516,604,-41,-281,-112],[8.89,-71,7,338,2,-63,-84],
 [10.41,-58,-36,232,11,3.6,-48],[12.42,-37,-25,159,8,4.5,-32],
 [14.37,-23,-18.7,105,5.3,2.1,-19],[16.18,-16.42,-15.86,80,1.42,.61,-5.1],
 [last,...roof,0,0,0]
];
function arc(t){
 let i=1;while(i+1<keys.length&&t>keys[i][0])i++;
 const a=keys[i-1],b=keys[i],h=b[0]-a[0],u=sat((t-a[0])/h),k=u*u*(3-2*u);
 return [1,2,3].map(j=>mix(a[j],b[j],k)+h*u*(1-u)*((1-u)*a[j+3]-u*b[j+3]))
}
function clearRoof(city){
 if(!city?.trace||!city.wards||!city.cell.size)return false;
 for(let [x,y] of [[0,0],[.37,0],[-.37,0],[0,.37],[0,-.37]]){
  const at=add(roof,[x,y,2.29]);
  const r=city.trace(at,down,4,.008,true);
  if(!Number.isFinite(r)||abs(r-2.282)>.038)return false
 }
 return city.trace(add(roof,up,.52),up,2.34,.37,true)>=2.334
}
function open(city,a,b){
 if(min(a[2],b[2])>131)return true;
 const r=len(a,b);
 if(!r)return true;
 const n=norm(sub(b,a));
 for(let h of [.44,1.49]){
  if(city.trace(add(a,up,h),n,r,.371,true)<r-.00001)return false
 }
 return true
}
class Descent{
 constructor(s){
  this.s=s;this.p=s.p;this.city=s.p.city;
  this.id='descent';this.name=['Earth','الأرض'];this.noJets=false;
  this.places=[{id:'roof',name:['Aether summit','قمة البرج'],at:roof}];
  this.hideNav=this.hideFace=this.hideExit=this.glideOnly=true;
  this.exitName=back;
  this.elapsed=0;this.air=0;this.offset=[0,0];this.drift=[0,0];
  this.world=false;this.fault=false;this.cameraChecked=false;
  this.skyTime=s.skyTime;this.lastView=0
 }
 start(){
  const s=this.s,j=s.j;
  rest(this.p,arc(0),heading,dip);
  Object.assign(this.p,{plaza:false,closeRoom:false,closeWall:false,distance:this.p.zoom,fov:82});
  if(j.data.inbound!=='sky'){j.data.inbound='sky';j.record.put()}
  this.p.signal('attune')
 }
 reset(){this.offset.fill(0);this.drift.fill(0)}
 steer(x,y,touch){
  if(!this.fault&&this.elapsed<16.8){
   this.offset[0]=sat(this.offset[0]+x*(touch?.057:.029),-13,13);
   this.offset[1]=sat(this.offset[1]-y*(touch?.057:.029),-11,11)
  }
  return true
 }
 halt(){
  this.fault=true;this.hideNav=this.hideExit=false;
  this.s.j.io.clear();speed(this.p,[0,0,0]);this.s.speed=0;this.s.refresh()
 }
 leave(){if(this.fault)this.s.recover()}
 interact(){
  if(!this.fault||this.s.recovering)return;
  this.s.j.io.clear();this.reset();this.fault=false;
  this.hideNav=this.hideExit=true;this.s.refresh()
 }
 help(W){
  return this.s.j.touch?W('Steer with the stick · Follow the light to the roof','وجّه بالعصا · اتبع الضوء إلى السطح'):W('Steer with WASD · Follow the light to the roof','وجّه بمفاتيح WASD · اتبع الضوء إلى السطح')
 }
 title(W){return W('Earth','الأرض')}
 state(W){return this.elapsed<8.6?W('RE-ENTRY','عودة'):W('DESCENT','هبوط')}
 hint(W){
  if(this.fault)return W('Landing area unavailable · Retry or return safely','تعذّر التحقق من المنصة · أعد المحاولة أو عُد إلى نقطة الأمان');
  if(this.elapsed<3.9)return W('Earth · Home signal found','الأرض · التقطت إشارة المدينة');
  if(this.elapsed<7.9)return this.help(W);
  if(this.elapsed>11.2&&this.elapsed<15.9)return W('Aether summit · Landing guidance active','قمة البرج · توجيه الهبوط مفعّل');
  return ''
 }
 button(W){if(this.fault)return W(...retry)}
 markers(){return true}
 step(dt){
  if(this.fault)return;
  const s=this.s,p=this.p,j=s.j;
  const t=min(last,this.elapsed+dt);
  if(t>=atmosphere&&!this.world){
   if(!clearRoof(this.city)){this.halt();return}
   this.world=true;
   j.high=null;this.s.engine.wake?.reset();
   p.signal('anchor')
  }
  const y=mix(heading,yaw,ramp(6.76,11.29,t)),b=forward(y+Math.PI*.5);
  const k=ramp(16.83,11.69,t);
  this.drift[0]=mix(this.drift[0],11.4*p.side,ease(6,dt));
  this.drift[1]=mix(this.drift[1],9.9*sat(p.walk+Number(p.held||p.climb)-Number(p.dive),-1,1),ease(6,dt));
  this.offset=this.offset.map((v,i)=>sat(v+this.drift[i]*dt,-13,13));
  const aim=mix(dip,-1.211,ramp(5.84,11.96,t));
  const a=add(add(arc(t),b,this.offset[0]*k),forward(y),this.offset[1]*k);
  a[2]+=this.offset[1]*k*.55;
  if(!open(this.city,p.position,a)||t>15.9&&!clearRoof(this.city)){this.halt();return}
  this.elapsed=t;this.air=ramp(5.68,11.59,t);
  const v=sub(a,p.position);
  speed(p,v.map(x=>x/dt));move(p,a);p.yaw=y;
  p.pitch=mix(aim,pitch,ramp(14.71,17.65,t));
  pilot(s,dt,39);
  p.bank*=k;
  const settle=ramp(15.22,17.68,t);
  p.actor={t:s.life,flight:s.speed*(1.-settle),pitch:(-1.17+p.pitch*.68)*(1-settle),roll:p.bank,blend:1.-settle};
  p.coat=[.18*ramp(4.,6.6,t)*ramp(11.,8.,t),1,1.-settle*.71];
  if(t>=last&&this.cameraChecked)this.commit()
 }
 commit(){
  const s=this.s,p=this.p,j=s.j;
  if(s.area!==this||j.space!==s||j.record.index!==9||j.high||p.city!==this.city||!this.world||
     !clearRoof(this.city)||len(p.position,roof)>.003||s.engine.gl?.isContextLost()){
   this.halt();return
  }
  // The last view has already been rendered at the grounded checkpoint.
  j.io.clear();rest(p,roof,yaw,pitch);
  Object.assign(p,{ground:true,actor:null,coat:null,state:'Ground',plaza:false,age:0,impact:.087,trail:[],
   distance:p.zoom,cam:null,closeWall:false,closeRoom:false,land:.27,stepTime:0,glideStart:12.8});
  if(!j.record.go('CITY_RETURNED')){this.halt();return}
  s.lens?.release();s.area=null;
  j.space=j.high=null;j.glory=0;
  if(j.campaignLanding)j.campaignLanding();else begin(j);
  j.io.arrive?.();
  p.signal('land')
 }
 view(aspect){
  const p=this.p,t=this.elapsed;
  const tall=ramp(1.23,.48,aspect),d=7.46+3*tall+2.1*ramp(4.51,8.81,t);
  const b=forward(p.yaw+Math.PI/2);
  const aim=add(add(p.position,up,1.67+.48*tall),b,.99-.39*tall);
  const eye=add(aim,forward(p.yaw,p.pitch+.037),-d);
  const v=shot(eye,aim,55+17*tall+10*ramp(3.,9.,t),0,aspect);
  if(t<14.)return v;
  const dt=sat(t-this.lastView,1/160,.085);this.lastView=t;
  const live=p.view(dt,aspect);
  if(t>=last){
   this.cameraChecked=!!(!live.hidden&&live.eye.every(Number.isFinite)&&live.dist>1.01&&
    abs(live.footGap)<.064&&this.city.trace(live.subject,norm(sub(live.eye,live.subject)),live.dist,.12,true)>live.dist-.026);
   if(!this.cameraChecked&&!this.fault)this.halt()
  }
  return blendCamera(v,live,ramp(14.1,17.68,t))
 }
 draw(engine,p,v,vp,lens,time){
  const t=this.elapsed;
  const now=t<3?mix(63.,55.15,t/3):mix(55.15,39.79,ramp(3.,atmosphere,t));
  const sky={now,fish:{at:p.position},space:ramp(40.9,44.61,now),storm:.034,shadow:0,lightning:0,skyTime:this.skyTime+t};
  this.s.vault.dome.draw(v,lens,time,sky)
 }
 veil(engine,v,lens,time){
  const t=this.elapsed;
  if(t>=12.63)return;
  this.s.vault.dome.draw(v,lens,time,{now:39.79,space:0,fish:{at:this.p.position},storm:.034,shadow:0,lightning:0,
   aperture:max(.0001,ramp(atmosphere,12.63,t))},[])
 }
 fx(f,v,clock){
  const t=this.elapsed,s=this.s,p=this.p,at=add(p.position,up,1.13);
  const heat=.84*ramp(3.47,6.52,t)*ramp(10.65,8.08,t);
  if(heat>.001){
   const b=v.right,z=norm(cross(v.dir,b)),ember=[1,.244,.046];
   const count=s.j.touch?71:109;
   for(let i=0;i<count;i++){
    const r=i*.6180339,phase=(r+t*(.72+(i%7)*.09))%1;
    const a=i*2.4+clock*.316+.143*sin(i+t);
    const near=i%3===0;
    const side=add(b.map(x=>x*cos(a)),z,sin(a));
    const width=near?.36+.6*phase+.18*sin(i*1.51):2.4+7.69*((i*.1716)%1);
    const q=add(add(at,side,width),v.dir,near?.91-3.71*phase:17-23*phase);
    const end=add(add(q,side,near?.28:.04),v.dir,-(near?.53:1.74)-.74*phase);
    f.line(q,end,near?.046:.021,i%6===0?snow:i%3===1?hot:ember,heat*sin(phase*Math.PI)*.91,.003);
    if(i%6===0)f.spot(q,near?.143:.189,hot,heat*.52)
   }
   f.spot(add(at,v.dir,.69),1.57,ember,.169*heat);
   for(let i=0;i<7;i++){
    const a=t*.93+i*TAU/7;
    f.loop(add(at,v.dir,.79),.918,b,z,.056,hot,.74*heat,a,.67,.049,13)
   }
  }
  if(!this.world||this.fault)return;
  const force=ramp(11.26,12.73,t)*ramp(17.41,16.58,t);
  const top=add(roof,up,.121);
  if(force<=0)return;
  const span=min(43,p.z-roof[2]);
  f.line(top,add(top,up,span),.26,gold,.67*force,.013);
  f.line(top,add(top,up,span*.78),.108,snow,.9*force,.007);
  for(let k=0;k<3;k++){
   const n=1.-((k/3+clock*.57)%1),r=2.18+n*(.67+span*.093);
   f.loop(add(top,up,.36*n),r,X,Y,.117,k?gold:snow,force*(1.-n),t,TAU,0,45)
  }
  for(let k=0;k<6;k++){
   let a=k*TAU/6+clock*.51;
   f.loop(top,2.52,X,Y,.073,hot,force,a,.73,.031,12);
   f.spot(add(top,[cos(a),sin(a),0],2.52),.17,snow,.81*force)
  }
 }
}
export function enter(s){
 if(s.j.record.index!==9)return;
 const a=new Descent(s);
 s.set(a,a.places,[]);
 a.start()
}
