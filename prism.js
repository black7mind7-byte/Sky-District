import {Realm,warm,seam,world,light,aqua,snow,rose} from './realm.js?build=150';
import {add,norm,cross,dot,basis,sat,TAU} from './numbers.js?build=150';
import {sub,spot,up,gold} from './fins.js?build=150';
import {len,speed} from './drive.js?build=150';
import {ramp} from './cinema.js?build=150';
const {cos,sin,max,min,abs,hypot}=Math;
export {warm};
const path=[[0,0,0],[38,-9,4],[71,22,10],[112,-6,-4],[162,1,6]];
const point=(a,b)=>norm(sub(b,a));
const mirrors=path.slice(1).map((at,i)=>{
 const inbound=point(path[i],at);
 const normal=i===3?inbound:norm(sub(inbound,point(at,path[i+2])));
 const u=norm(cross(normal,up)),v=cross(normal,u);
 return {at,r:3.75,u,v,inbound,normal,frame:[...u,...v,...normal],id:'facet'+i,
  name:i===3?['Passage','الممر']:['Reflection '+(i+1),'انعكاس '+(i+1)]}
});
const away=p=>path.slice(1).reduce((n,q,i)=>{
 const a=path[i],d=sub(q,a),t=sat(dot(d,sub(p,a))/dot(d,d));
 return min(n,len(add(a,d,t),p))
},999);
const color=['5deef6','9165ee','5080c5','52c7ec','f291e5','477ada'];
class Crystalline extends Realm{
 constructor(s){
  super(s,'prism',[mirrors[0]],[seam('giants',[-82,-31,33])],
   [world(5,[271,123,47],93),world(6,[199,-145,-79],66),world(1,[-133,55,88],31)]);
  this.sky.habitat=8;this.limit=362;this.normal=25;this.fast=48;this.index=0;
  this.galaxies=[{at:[407,-55,72],r:178,n:[-.79,.18,.62],ink:[.06,.617,.821],flame:[.636,.089,.91]}];
  this.field=[];
  for(let j=0;j<(this.low?112:213);j++){
   let x=-31+(j*83.713%263);
   let y=61*sin(j*984.16)+11*sin(x*.17),z=41*cos(j*35.379);
   const at=[x,y,z],r=1.37+4.8*(.5+.5*sin(j*8.195)),h=r*(1.21+1.96*(.5+.5*sin(j*4.1)));
   if(away(at)<h+8||hypot(y,z)>63&&j%2||len(at,this.gates[0].at)<33)continue;
   const frame=basis(j,j*.381,.379*cos(j));
   this.field.push({at,r,h,frame,j});
   const dir=frame.slice(6,9);
   this.obstacles.push({at,r});
   if(h>1.61*r)for(let k of [-1,1])this.obstacles.push({at:add(at,dir,.57*k*h),r:r*.89})
  }
  // Keep the exit corridor clear independently of the decorative LOD.
 }
 onReset(){
  this.index=0;this.phase='reflect';this.lit=0;
  this.s.goal=this.places[0]=mirrors[0];
  this.s.warn(['Crystal Universe · Follow the beam','عالم البلور · اتبع الشعاع'],3)
 }
 guide(W){
  return this.index>=3?W('Fly into the luminous passage','طر داخل الممر المضيء'):
   W('Follow the beam to the next mirror','اتبع الشعاع إلى المرآة التالية')
 }
 advance(dt,prev,q,d){
  if(this.phase==='revealed'||len(q,mirrors[this.index].at)>6.23)return;
  if(this.index===3){
   this.phase='revealed';speed(this.p,[0,0,0]);
   this.unlock(['The hidden passage is open','انفتح الممر الخفي']);return
  }
  this.index++;this.lit=this.s.elapsed;
  const g=this.places[0]=mirrors[this.index];this.next(g);this.s.face(g);
  if(this.index===3)this.s.warn(['The final reflection revealed a passage','كشف الانعكاس الأخير ممرًا خفيًا'],3.1)
 }
 render(g,v,vp,lens,t){
  const shift=ramp(0,1.5,this.s.elapsed-this.lit);
  for(let {at,r,h,frame,j} of this.field){
   if(dot(v.dir,sub(at,v.eye))<-h)continue;
   g.put('spire',at,[r,.82*r,h],color[j%6],17,frame);
   if((j%3)===0){
    const o=add(at,frame.slice(0,3),r*.82);
    g.put('spire',o,[r*.44,r*.41,h*.79],color[(j+2)%6],3,frame)
   }
  }
  for(let i=0;i<=min(2,this.index);i++){
   const o=mirrors[i];
   // The ring is oriented to the actual bisector of incident and outgoing rays.
   g.put('ring',o.at,[6.42,6.42,4.7],'375d94',2,o.frame);
   g.put('halo',o.at,6.02,i===this.index?'e2fbff':'88fff3',1,o.frame);
   for(let j=0;j<8;j++){
    const a=j*TAU/8+t*.17;
    const p=add(add(o.at,o.u,6.6*cos(a)),o.v,6.6*sin(a));
    g.put('spire',p,[.62,.62,1.46],j%2?'ee7ee9':'69ecff',3,o.frame)
   }
  }
  const q=mirrors[3];
  for(let i=0;i<20;i++){
   const a=i*TAU/20+t*.062,r=14.27+(this.index===3?4.68*shift:0);
   const x=add(add(q.at,q.u,r*cos(a)),q.v,r*sin(a));
   const n=norm(sub(x,q.at));
   g.put('spire',x,[2.36,2.36,9],color[i%6],17,[...q.inbound,...cross(n,q.inbound),...n])
  }
 }
 lights(f,v,t){
  const shift=ramp(0,1.5,this.s.elapsed-this.lit);
  for(let i=0;i<=this.index;i++){
   const o=mirrors[i],a=path[i],b=spot(a,o.at,i===this.index&&i>0?min(1,shift*2.4):1);
   if(i===0)continue;
   const c=i===1?aqua:i===2?rose:gold;
   f.line(a,b,.753,c,.27);f.line(a,b,.219,c,.89);f.line(a,b,.054,snow,1);
   for(let j=0;j<11;j++)f.spot(spot(a,b,(t*.42+j/11)%1),.51,snow,.83);
   light(f,a,1.91,c,t)
  }
  // Send the incident ray just above the spawn shoulder.
  const m=mirrors[0];
  f.line([-16,3.789473684,-1.68421],m.at,.331,aqua,.76);f.line([-16,3.789473684,-1.68421],m.at,.082,snow,.99);
  const q=mirrors[this.index];light(f,q.at,1.1,snow);
  if(this.index===3){
   for(let i=0;i<13;i++){
    const o=add(q.at,q.normal,(i-6)*2.31);
    const r=shift*(6.2+1.75*cos(t*.49+i*.44));
    f.loop(o,r,q.u,q.v,.167,i%2?aqua:gold,.92,.21*t+i*.144,TAU,.12,8)
   }
  }
 }
}
export function enter(s){new Crystalline(s).start()}
