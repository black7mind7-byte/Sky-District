import {Surface,hull} from './surface.js?build=150';
import {rand} from './lithic.js?build=150';
import {add,norm,basis} from './numbers.js?build=150';
import {azure,hot,snow} from './fins.js?build=150';
const {sin,cos,hypot,abs,sqrt,PI}=Math;
const stations=[[46,-13,5],[91,10,3],[124,1,16]];
const flecks=['8d7d80','968481','a08b77','c4c4cf','6d6f91','4ba9c1','d6c8ab'];
function swarm(a,t){
 let u=0;
 for(const q of a.details){
  const {lane,r,i}=q;
  const [cx,cy,cz]=stations[lane];
  const phase=(rand(i,72)+.5+t*(.016+rand(i,16)*.019))%1;
  const y=(phase-.5)*241;
  const x=cx+q.x+.00083*y*y+sin(q.k+t*.64)*1.13;
  const z=q.z+1.27*sin(.82*t+q.k);
  const distance=hypot(y-cy,z-cz);
  // The drifting inner rim curls around the clear corridor.
  const clearance=11.4+1.91*sin(t*.41+lane)+1.17*r;
  let dy=0,dz=0;
  if(distance<clearance+4.91){
   const dz0=sqrt(Math.max(.01,(clearance+4.92)**2-(y-cy)**2));
   dz=(z>cz?1:-1)*Math.max(.0,dz0-abs(z-cz));
  }
  const at=q.body.at;
  at[0]=x;at[1]=y+dy;at[2]=z+dz;
  if(abs(y)<87&&abs(at[2])<53)a.hulls[u++]=q.body
 }
 a.hulls.length=u
}
const cfg={
 id:'saturn',kind:4,name:['Saturn','زحل'],color:'fff199',start:[0,5,6.4],minZ:-47,
 marks:[[46,-13,5,7.74,'First gap','الممر الأول'],[91,10,3,8.27,'Inner gap','الممر الداخلي'],[124,1,16,8.37,'Rim','الحافة'],[165,5,44,9.21,'Above the rings','فوق الحلقات']],
 hints:[['Thread the ice moving across the ring','اعبر الفجوة بين كتل الجليد المتحركة'],['Turn between the moving fragments','انعطف بين الشظايا المتحركة'],['Follow the inner rim up','اتجه للأعلى بمحاذاة الحافة'],['Climb clear of the rings','اصعد فوق مستوى الحلقات']],
 reward:['Above Saturn’s rings · Free flight','وصلت فوق حلقات زحل · طيران حر'],
 sky:[{kind:4,at:[893,134,139],r:291,tone:[.993,.641,.268]},{kind:1,at:[763,-410,356],r:44,tone:[.921,.831,.791]}],
 sun:norm([-.57,.814,.647]),
 build(a){
  for(let i=0;i<291;i++){
   const lane=i%3,r=.51+3.27*(rand(i,2)**2),sgn=rand(i,77)>.5?1:-1;
   let z=stations[lane][2]+sgn*(1.46+16.51*rand(i,7));
   a.details.push({i,lane,r,k:2.39*i,z,x:(rand(i,51)-.5)*18.4,body:hull(0,0,0,1.04*r,r*.97,r*1.04)})
  }
  swarm(a,0)
 },
 animate:swarm,
 draw(a,g,v,t){
  for(let q of a.details){
   const {body,i,r,k}=q,at=body.at;
   const d=hypot(at[0]-v.eye[0],at[1]-v.eye[1],at[2]-v.eye[2]);
   if(d>135&&r<1.26)continue;
   const f=basis(k+t*(.071+.294*rand(i,89)),k*.71+t*.119,k+.43*t);
   const blue=i%8===0;
   g.put(blue?'spire':'rock',at,[.97*r,.84*r,1.107*r],flecks[i%7],blue?17:4,f);
   if(i%4===1&&d<(a.low?39:68))g.put('rock',add(at,f.slice(0,3),.68*r),[.48*r,.55*r,.391*r],flecks[(i+2)%7],2,basis(k+t,.8,.53))
  }
  for(let i=0;i<(a.low?168:509);i++){
   const phase=((rand(i,987)+t*.0116)%1-.5)*623;
   const x=27+rand(i,711)*147+phase*phase*.00081;
   const z=-24-13*rand(i,313);
   const r=rand(i,276)*.99+.39;
   g.put('rock',[x,phase,z],[r,.87*r,r],flecks[(i+2)%7],i%13===0?17:0,basis(i*.51,1.78*i,t*.1))
  }
 },
 fx(a,f,v,t){
  for(let i=0;i<(a.low?201:427);i++){
   let angle=2.4*i;
   const y=((rand(i,2)+.039*t)%1-.5)*287;
   const x=stations[i%3][0]+24*cos(angle)+y*y*.0024;
   const z=12*sin(angle*3.)+4*cos(angle)+sin(y*.12+angle);
   const b=[x,y,z];
   f.line(b,add(b,[.09,1,.02],-.91*rand(i,97)),.039,i%4?hot:azure,.51);
   if(i%5===0)f.spot(b,.16,snow,.58)
  }
  for(let k=0;k<9;k++){
   let pt;
   for(let i=0;i<25;i++){
    let y=(i-12)*21;
    const q=[22+k*14.5+.00093*y*y,y,-28.6+sin(3.24*k)*3];
    if(pt)f.line(pt,q,2.46,k%3?hot:azure,.083);
    pt=q
   }
  }
 }
};
export const create=s=>new Surface(s,cfg);
