import {TAU,add,norm,dot,cross,rgb,sat,forward,ease,mix} from './numbers.js?build=150';
import {up,sub,gold,spot,snow,azure} from './fins.js?build=150';
import {ramp} from './cinema.js?build=150';
import {follow} from './aurum.js?build=150';
import {Range,rand} from './lithic.js?build=150';
import {len,direction,rest,speed,move,drive,assist,pilot,pushing} from './drive.js?build=150';
import {spaceSky} from './firmament.js?build=150';
const {sin,cos,hypot,max,min,abs,exp,sqrt}=Math;
// Ranges use one active terrain mesh. A wall, ice fragment or structure can
// expose the same rounded hull to the pilot and to the follow-camera sweep.
export function hull(x,y,z,a,b,c){return {at:[x,y,z],r:[a,b,c]}}
export function nearHull(body,at,pad){
 const r=body.r,c=body.at;
 const x=(at[0]-c[0])/(r[0]+pad);if(abs(x)>=1)return null;
 const y=(at[1]-c[1])/(r[1]+pad);if(abs(y)>=1)return null;
 const z=(at[2]-c[2])/(r[2]+pad);if(abs(z)>=1)return null;
 const d=x*x+y*y+z*z;return d<1?[x,y,z,sqrt(d)]:null
}
export function bump(body,at,v,pad){
 const q=nearHull(body,at,pad);if(!q)return false;
 const d=q[3],n=[];
 if(d<.0001){at[2]=body.at[2]+body.r[2]+pad;v[2]=max(0,v[2]);return true}
 for(let k=0;k<3;k++){
  at[k]=body.at[k]+(at[k]-body.at[k])/d;
  n[k]=q[k]/(body.r[k]+pad)
 }
 const w=norm(n),f=min(0,dot(w,v));
 for(let k=0;k<3;k++)v[k]-=f*w[k];
 return true
}
export function cameraSafe(v,p,hit){
 const base=add(p.position,up,1.29),ray=sub(v.eye,base),d=hypot(...ray);
 const m=Math.ceil(d/.29);
 for(let i=1;i<=m;i++){
  if(!hit(add(base,ray,i/m)))continue;
  const settle=max(.19,(i-1)/m),eye=add(base,ray,settle);
  const dir=norm(sub(v.subject,eye));
  return {...v,eye,dir,dist:len(v.subject,eye),right:norm([-dir[1],dir[0],0]),hidden:d*settle<.98}
 }
 return v
}
export class Surface{
 constructor(s,cfg){
  this.s=s;this.p=s.p;this.cfg=cfg;
  this.id=cfg.id;this.name=cfg.name;this.t=0;this.index=0;this.pad=null;
  this.low=s.vault.g.low;
  this.objects=cfg.sky||[];
  if(cfg.floor&&s.bed?.kind===cfg.kind){
   this.field=s.bed;s.bed=null;
   this.field.work()
  }else this.field=cfg.floor?new Range(s,cfg,cfg.shadows):null;
  this.hulls=[];this.details=[];
  this.places=cfg.marks.map(([x,y,z,r,en,ar,type],i)=>({id:cfg.id+i,at:[x,y,z],r,name:[en,ar],type}));
  this.tint=rgb(cfg.color||'73f4ff');
  this.phase='free';this.done=false;this.last=0;this.spin=.1;
  this.sky={...spaceSky,sun:cfg.sun,habitat:cfg.kind};
  this.aim=0;this.ascent=0;
  // The exit sits well above every activity, including the upper edge of Saturn's rings.
  this.ceiling=min((cfg.bounds?.[4]??98)-1,max(55,...cfg.marks.map(m=>m[2]+27)));
  cfg.build?.(this)
 }
 floor(x,y){return this.cfg.deck?.(x,y)??this.field?.at(x,y)??this.cfg.minZ??-36}
 start(){
  const a=this.cfg.start,b=this.places[0];
  rest(this.p,a,...direction(a,b.at));
  this.s.goal=b;this.s.speed=0;this.s.elapsed=0;
  this.ascent=0;this.edge=0;this.noJets=false;this.s.refresh()
 }
 dispose(){this.field?.dispose();this.cfg.dispose?.(this)}
 reset(){
  const s=this.s;
  s.j.io.clear();this.phase='free';this.index=0;this.done=false;
  this.pad=null;this.aim=0;this.fire=null;this.last=0;
  this.start()
 }
 takeoff(skipJump=false){
  const s=this.s,p=this.p;
  if(this.phase==='pad'){
   if(this.id==='moon'&&!this.done&&!skipJump){
    this.phase='jump';this.last=this.t;this.landing=p.position;
    p.ground=false;p.signal('jump');this.noJets=true;s.refresh();
   }else{
    this.phase='free';p.ground=false;p.z+=1.38;p.pitch=.374;
    speed(p,[0,0,9.53]);this.noJets=false;this.pad=null;s.look();p.signal('launchGold');s.refresh()
   }
  }
 }
 input(id,on){
  if(on&&this.phase==='pad'&&['lift','boost','climb'].includes(id)){
   this.takeoff(id==='climb');return id!=='climb'
  }
  if(on&&this.phase!=='free')return true;
  return false
 }
 interact(){
  if(this.phase==='pad')this.takeoff();
  else if(this.phase==='free'&&this.done)this.s.leave();
  else if(this.missed())this.reset();
  else this.s.face(this.s.goal)
 }
 advance(goal){
  const s=this.s;
  this.last=this.t;
  this.fire={at:goal.at.slice(),t:this.t};
  s.look();
  if(this.index+1<this.places.length){
   this.index++;s.goal=this.places[this.index];this.p.signal('anchor')
  }else this.finish();
  s.refresh()
 }
 finish(){
  const s=this.s;
  if(this.done)return;
  this.done=true;this.last=this.t;s.complete(this.id);
  this.fire={at:s.goal.at.slice(),t:this.t};
  this.p.signal('attune');s.refresh()
 }
 land(a){
  const p=this.p,s=this.s;
  s.j.io.clear();s.look();this.from=p.position;this.facing=p.yaw;
  this.phase='settle';this.last=this.t;
  this.pad=a.at.slice();this.pad[2]=this.cfg.padZ??this.floor(a.at[0],a.at[1]);
  this.pad[2]+=.018;
  speed(p,[0,0,0]);s.refresh();
 }
 landed(dt){
  const p=this.p,s=this.s,t=this.t-this.last;
  p.facing=p.yaw;s.speed=0;
  if(this.phase==='settle'){
   let a=ramp(0,.842,t);move(p,spot(this.from,this.pad,a));
   p.pitch=mix(p.pitch,-.153,ease(7,dt));
   p.actor={t:this.t,lift:.17*(1.-a),blend:1.-a};
   if(t>.843){
    this.phase='pad';this.noJets=true;p.ground=true;p.actor=null;p.state='Ground';p.impact=.1;
    p.signal('land');s.refresh();this.last=this.t;
    if(this.id!=='moon')this.finish()
   }
  }else if(this.phase==='jump'){
   const b=sat(t/4.69);
   const rise=4*6.89*b*(1-b);
   const a=add(this.landing,up,rise);
   a[0]+=1.93*b;a[1]+=1.366*sin(Math.PI*b)*p.side;
   move(p,a);p.vz=4*6.89*(1-2*b)/4.69;
   p.actor={t:this.t,lift:sin(b*Math.PI),open:.6*sin(b*Math.PI)};
   if(t>=4.69){
    p.ground=true;p.impact=.12;p.vz=0;p.actor=null;p.state='Ground';
    this.phase='pad';p.signal('land');this.finish()
   }
  }
 }
 step(dt){
  const s=this.s,p=this.p,goal=s.goal;
  this.t+=dt;this.cfg.animate?.(this,dt);
  if(this.phase!=='free'){this.landed(dt);return}
  if(p.climb)s.look();
  assist(s,dt);
  const rise=!p.dive&&p.walk>=-.12&&(p.climb||!s.guided&&pushing(p)&&p.pitch>.79);
  this.ascent=rise?this.ascent+dt:0;
  if(p.climb&&this.ascent>.39&&p.pitch<.78)p.pitch=mix(p.pitch,.78,ease(1.74,dt));
  const d=len(p.position,goal.at),cfg=this.cfg;
  const cap=!this.done&&!rise&&goal.type==='pad'?max(5,1.19*d):100;
  const v=drive(s,dt,cfg.cruise||11.5,cfg.boost||26,cap),at=add(p.position,v,dt);
  const bound=cfg.bounds||[-46,202,-78,78,98];
  if(at[0]<bound[0]||at[0]>bound[1]||at[1]<bound[2]||at[1]>bound[3])this.edge=this.t+2.41;
  if(at[0]<bound[0]||at[0]>bound[1]){at[0]=sat(at[0],bound[0],bound[1]);v[0]=0}
  if(at[1]<bound[2]||at[1]>bound[3]){at[1]=sat(at[1],bound[2],bound[3]);v[1]=0}
  if(at[2]>bound[4]){at[2]=bound[4];v[2]=0}
  const r=1.01;
  for(const q of this.hulls)bump(q,at,v,r);
  this.cfg.push?.(this,at,v);
  const lo=this.floor(at[0],at[1])+.24+max(0,-sin(p.pitch))*sat(hypot(...v)/13)*1.52;
  if(at[2]<lo){
   at[2]=lo;v[2]=max(0,v[2])
  }
  speed(p,v);move(p,at);pilot(s,dt,cfg.cruise||12.9);
  if(this.ascent>=1.41&&at[2]>=this.ceiling){s.leave('ascent');return}
  if(this.done||rise&&goal.type==='pad')return;
  const hit=goal.type==='pad'?hypot(at[0]-goal.at[0],at[1]-goal.at[1])<goal.r&&at[2]<goal.at[2]+3.71:len(at,goal.at)<goal.r;
  if(hit){
   if(goal.type==='pad')this.land(goal);
   else this.advance(goal)
  }
 }
 missed(){
  const p=this.p,a=this.s.goal;
  return !this.done&&this.phase==='free'&&(p.x>a.at[0]+17||len(a.at,p.position)>147)
 }
 view(aspect){
  const p=this.p,v=follow(p.position,p.yaw,p.pitch,aspect,this.s.speed,p.zoom-4.49);
  return cameraSafe(v,p,q=>q[2]<this.floor(q[0],q[1])+.31||this.hulls.some(c=>nearHull(c,q,.48)))
 }
 draw(e,p,v,vp,lens,t){
  const {vault}=this.s,g=vault.g;
  vault.dome.draw(v,lens,this.t+41,this.sky,this.objects);
  this.field?.draw(vp,v.eye,p,this.t);
  this.cfg.draw(this,g,v,this.t,vp,lens);
  g.draw(v,vp,this.t,1,this.cfg.kind)
 }
 fx(f,v,t){
  const g=this.s.goal,k=this.t;
  this.cfg.fx?.(this,f,v,k);
  if(this.ascent>.51){
   const p=this.p,m=min(14,max(2,this.ceiling-p.z));
   const o=add(add(p.position,up,m+2),forward(p.yaw,0),m*.47);
   const glow=ramp(.51,1.38,this.ascent);
   for(let i=0;i<8;i++){
    let a=i*TAU/8+k*.51;
    f.loop(o,m*.68,[1,0,0],[0,1,0],.063,azure,.8*glow,a,.65,0,10);
    f.loop(add(o,up,.36),m*.639,[1,0,0],[0,1,0],.022,snow,glow,a,.58,0,8)
   }
  }
  if(!this.done&&this.phase==='free'&&this.ascent<.51){
   const d=len(this.p.position,g.at),c=this.tint;
   const last=this.index?this.places[this.index-1].at:this.cfg.start;
   if(g.type==='pad'){
    const o=add(g.at,up,.105);
    f.loop(o,g.r,[1,0,0],[0,1,0],.155,gold,.9);
    for(let j=0;j<6;j++)f.loop(o,g.r-.67,[1,0,0],[0,1,0],.126,snow,.9,k*.52+j*1.0472,.81,0,12);
    f.line(o,add(o,up,14.),.61,gold,.53,.015);
   }else if(g.type!=='free'){
    const aim=norm(sub(g.at,last)),a=norm(cross(aim,up)),b=cross(aim,a);
    for(let j=0;j<3;j++){
     const start=j*TAU/3+k*.37;
     f.loop(g.at,g.r*.83,a,b,.095,c,.8,start,1.464,0,28);
     f.loop(g.at,g.r*.86,a,b,.031,snow,.91,start,1.37,0,28);
     f.spot(add(add(g.at,a,.83*g.r*cos(start)),b,.83*g.r*sin(start)),.42,c,.93)
    }
   }
   if(d>9)for(let i=0;i<19;i++){
    const z=(k*.38+.186*i)%1;
    const n=spot(last,g.at,z);
    f.spot(n,.122,c,.76)
   }
  }
  if(this.fire){
   const w=k-this.fire.t;
   if(w<1.39){
    const c=this.done?gold:this.tint,b=this.fire.at;
    f.loop(b,2.21+w*8.67,[0,1,0],up,.117,c,.9*(1.-w/1.39));
    for(let i=0;i<(this.low?34:68);i++){
     const r=2.4*i;
     const q=add(b,[sin(3*r),cos(r),sin(r)],w*(3+rand(i)*11.)+.136);
     f.spot(q,.24,i%3?c:snow,(1.-w/1.39));
    }
   }
  }
 }
 markers(){return this.ascent>.51||this.done||this.phase!=='free'}
 title(W){return (this.s.j.earned&&this.done?'✓ ':'')+W(...this.name)}
 state(W){
  if(this.ascent>.51)return W('ASCENT','صعود');
  if(this.phase==='pad')return W('LANDED','هبوط');
  if(this.phase==='jump')return W('LOW G','جاذبية خفيفة');
  if(this.done)return W('FREE','استكشاف');
  return W('FLIGHT','طيران')
 }
 button(W){
  if(this.ascent>.51)return '';
  if(this.phase==='pad')return this.done?W('Launch','إقلاع'):W('Low-gravity jump','قفزة خفيفة');
  if(this.missed())return W('Retry approach','أعد الاقتراب');
  return ''
 }
 help(W){
  return this.s.j.touch?W('Tap Face to line up. Fly with the wing, pull back to stop. Hold the upper double arrow to fly back into orbit.','اضغط توجيه نحو الهدف. طر بالجناح واسحب العصا للخلف للتوقف. استمر بالضغط على السهم المزدوج للصعود إلى المدار.'):
   W('F faces the next mark. W or Space flies. S brakes. R retries. Hold E to climb into orbit or press B to leave.','وجّه نظرك بـ F. طر بـ W أو المسافة وتوقف بـ S. أعد المحاولة بـ R. للصعود إلى المدار اضغط مطوّلًا على E أو غادر بـ B.')
 }
 hint(W){
  if(this.ascent>.51)return W('Keep climbing to reach orbit','واصل الصعود للعودة إلى المدار')+' · '+max(0,Math.ceil(this.ceiling-this.p.z))+W(' m',' م');
  const depart=this.s.j.touch?W('Hold the double arrow to fly into orbit','اضغط مطوّلًا على السهم المزدوج للصعود إلى المدار'):W('Hold E to climb back into orbit','اضغط مطوّلًا على E للصعود إلى المدار');
  if(this.edge>this.t)return depart;
  if(this.phase==='pad')return this.done?depart:W('Abandoned base · Try a lunar jump','القاعدة المهجورة · جرّب القفز على القمر');
  if(this.phase==='jump')return W('Low gravity · Steer sideways','جاذبية خفيفة · تحرّك جانبيًا');
  if(this.phase==='settle')return W('Landing…','هبوط…');
  if(this.done)return this.t-this.last<5?W(...this.cfg.reward):depart;
  if(this.t>8&&this.t<14)return depart;
  if(this.missed())return W('Turn toward the mark or try the approach again','اتجه نحو العلامة أو أعد محاولة الاقتراب');
  const hint=this.cfg.hints[this.index]||this.cfg.hints[0];
  return W(...hint)
 }
}

export const preview=(s,cfg)=>new Range(s,cfg,cfg.shadows,true);
