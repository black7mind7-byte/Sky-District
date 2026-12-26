import {venue} from './places.js?build=150';
import {H,back,carY,rises} from './rooms.js?build=150';
import {hash,plot,obstacle,brace} from './parcels.js?build=150';
import {rect,cs,sn} from './kiln.js?build=150';

// Keep the tower lots, transit line, courts and both ends of every existing
// skywalk. The first ring offers all five buildings in a short flight.
export const firstBlocks=[
 [-3,-4,0,0],[3,-1,1,90],[2,-4,2,0],[-4,3,3,-90],[0,4,4,180],
 [4,-1,0,180],[4,-3,2,90],[-1,-5,4,0],[0,-5,3,180],[-6,1,1,-90]
];
export function address(i,j,info){
 const here=info(i,j);
 if(here.rail||here.h>=22||here.open||i>=-3&&i<3&&j>=-3&&j<3)return;
 const crosses=(a,b)=>{
  const a0=info(a,b),a1=info(a+1,b);
  return !(a>=-3&&a<3&&b>=-3&&b<3)&&!a0.open&&!a0.round&&!a0.rail&&a!==0&&hash(a,b,28)>.69&&!a1.open&&!a1.rail&&!(a+1>=-3&&a+1<3&&b>=-3&&b<3)
 };
 if(crosses(i,j)||crosses(i-1,j))return;
 const fixed=firstBlocks.find(p=>p[0]===i&&p[1]===j);
 if(!fixed&&hash(i,j,503)>.731)return;
 const k=fixed?fixed[2]:Math.floor(hash(i,j,201)*5),yaw=fixed?fixed[3]:90*Math.floor(hash(i,j,202)*4);
 const x=i*36+18+(hash(i,j,203)-.5)*.66,y=j*36+18+(hash(i,j,204)-.5)*.66;
 const site=plot([k+5,x,y,23.3,18.2,56,yaw],.209);
 site.civic=true;site.k=k;site.h=H*rises[k]+[3.92,7.3,6.72,8.8,7.45][k];site.w=site.d=22.1;
 site.data[9]=.89+hash(i,j,195)*.245;
 site.local=(a,b,c)=>[(a-x)*site.c+(b-y)*site.s,(b-y)*site.c-(a-x)*site.s,c-site.z];
 return site
}
const cache=[];
export function layout(k){
 if(!cache[k])cache[k]=venue(k,1,true);
 return cache[k]
}
function panel(s,x,y,z,w,d,h,a,part){
 const pt=t=>rect(x,y,z+t,w,d,0,1,a).map(s.point);
 return obstacle(pt(0),pt(h),s,part)
}
function updateSolids(s){
 const a=s.room,h=layout(s.k),b=a.motion;
 b.length=0;
 b.push(panel(s,0,carY,a.car-.288,3.68,3.817,.306,0,'lift'));
 b.push(panel(s,0,carY,a.car+3.245,3.61,3.7,.16,0,'ceiling'));
 leaves(s,(x,y,z,angle,w)=>b.push(panel(s,x,y,z,w,.146,3.12,angle,'door')))
}
export function leaves(site,draw){
 const h=layout(site.k),r=site.room;
 for(let i=0;i<h.doors.length;i++){
  const d=h.doors[i],w=d.span*.5,f=(r?r.open[i]:0);
  for(const mult of [-1,1]){
   const t=mult*w*(.5+f);
   draw(d.x+t*cs(d.a),d.y+t*sn(d.a),d.z,d.a,w)
  }
 }
}
function init(s){
 if(s.room)return s.room;
 const h=layout(s.k),fixed=[];
 for(const g of [h.outer,h.inner,h.glass])for(const [a,b,tilt] of g.hulls){
  fixed.push((tilt?brace:obstacle)(a.map(s.point),b.map(s.point),s))
 }
 s.room={fixed,motion:[],open:new Float32Array(h.doors.length),car:0,target:0,from:0,time:0,wait:0,running:false,mode:false};
 updateSolids(s);return s.room
}
export function structures(s,emit){
 const state=init(s);
 for(const b of state.fixed)emit(b);
 for(const b of state.motion)emit(b)
}
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const arNames=['سكن سكاي','سوق نيكسس','مطار إيثر','مصنع كريمسون','مركز نوفا'];
const enNames=['RESIDENCES','NEXUS','SKYPORT','CRIMSON','NOVA HALL'];
const controls=[
 ['Suite lights','إضاءة الشقق'],['Atrium lights','إضاءة البهو'],['Switch gates','تبديل البوابات'],['Turbine power','طاقة التوربينات'],['Hologram','العرض المجسّم']
];
export function context(p){
 const s=p.city.wards.inside;
 if(!s||!s.room)return;
 const h=layout(s.k),r=s.room,[x,y,z]=s.local(p.x,p.y,p.z);
 if(Math.abs(x)>13.7||Math.abs(y)>14||z>h.z+6.71)return;
 const info={s,title:[enNames[s.k],arNames[s.k]]};
 if(p.support?.fish||!p.ground)return info;
 const floor=clamp(Math.round(z/H),0,h.levels);
 if(Math.abs(x)<1.59&&y<back+.05&&y>-10.36&&Math.abs(z-r.car)<.41){
  if(r.running)return {...info,status:['Lift in transit','المصعد يتحرك']};
  if(y>back-.68)return {...info,status:['Step inside','ادخل المصعد']};
  const up=floor<h.levels,down=floor>0;
  return {...info,kind:'ride',floor,up,down,label:up?['Up','صعود']:['Down','نزول']};
 }
 if(Math.abs(x)<2.16&&y>=back+.05&&y<back+2.51&&Math.abs(z-floor*H)<.57){
  if(r.running)return {...info,status:['Lift in transit','المصعد يتحرك']};
  if(Math.abs(r.car-floor*H)<.05)return {...info,status:['Step inside','ادخل المصعد']};
  return {...info,kind:'call',floor,label:['Call lift','استدعاء المصعد']};
 }
 for(const [a,b,c] of h.panels)if(Math.abs(c-z)<.98&&Math.hypot(x-a,y-b)<2.43){
  return {...info,kind:'panel',label:controls[s.k],on:r.mode}
 }
 return info
}
export function activate(p,down=false){
 const v=context(p);if(!v?.kind)return false;
 const s=v.s,r=s.room;
 if(v.kind==='panel'){
  r.mode=!r.mode;s.data[11]=+r.mode;return true
 }
 if(r.running)return false;
 const aim=v.kind==='call'?v.floor:v.floor+((down&&v.down||!v.up)?-1:1);
 if(aim<0||aim>rises[s.k]||Math.abs(aim*H-r.car)<.02)return false;
 r.target=aim*H;r.from=r.car;r.running=true;r.wait=.31;r.time=0;
 return true
}
export function advance(wards,p,dt){
 const i=Math.floor(p.x/36),j=Math.floor(p.y/36);
 const site=wards.tile(i,j).site,s=site?.civic&&p.z<site.h+4?site:null;
 // Keep moving cars alive across doorways and finish a trip after the rider leaves.
 if(wards.inside!==s){
  if(wards.inside)wards.closing.add(wards.inside);
  wards.inside=s;if(s)wards.closing.delete(s)
 }
 if(s)move(s,p,dt);
 for(const q of wards.closing)if(!move(q,null,dt))wards.closing.delete(q)
}
function move(s,p,dt){
 const r=init(s),h=layout(s.k),[x,y,z]=p?s.local(p.x,p.y,p.z):[100,100,-100];
 const was=r.car;
 const riding=p&&p.ground&&y<back&&y>-10.36&&Math.abs(x)<1.85&&Math.abs(z-was)<.14;
 let dirty=false,openDoors=false;
 if(r.running&&Math.abs(r.car-r.from)<.0001&&r.wait>0&&Math.abs(x)<1.92&&Math.abs(y-back)<.56&&Math.abs(z-r.from)<1.81){
  // Obstruction at departure cancels the command instead of pinching the player.
  r.running=false;r.target=r.from
 }
 for(let i=0;i<h.doors.length;i++){
  const d=h.doors[i],dx=x-d.x,dy=y-d.y;
  const u=Math.abs(dx*cs(d.a)+dy*sn(d.a)),v=Math.abs(dy*cs(d.a)-dx*sn(d.a));
  const lift=d.type==='lift';
  const enabled=!lift||!r.running&&Math.abs(r.car-d.z)<.012;
  const active=enabled&&z-d.z>-1.64&&z-d.z<3.14&&u<d.span*.5+1.03&&v<(lift?3.97:d.type==='room'?2.14:3.66);
  const a=r.open[i],b=clamp(a+dt*(active?4.75:-4.1));
  if(Math.abs(a-b)>.00001){r.open[i]=b;dirty=true}
  if(b>0)openDoors=true
 }
 if(r.running){
  r.wait-=dt;
  if(r.wait<=0){
   const span=Math.abs(r.target-r.from),speed=3.35;
   const t=r.time=clamp(r.time+dt*speed/span);
   r.car=r.from+(r.target-r.from)*t*t*(3-2*t);
   if(riding)p.z+=r.car-was;
   if(t===1){r.car=r.target;r.running=false}
   dirty=true
  }
 }
 if(dirty)updateSolids(s);
 if(p&&p.ground&&s.k===1){
  for(const tr of h.tracks){
   const k=clamp((4.2-y)/8.4),height=tr.z+k*H;
   if(Math.abs(x-tr.x)<.965&&y>-4.65&&y<4.65&&Math.abs(z-height)<.36){
    const shift=tr.s*dt*2.04;
    p.x-=s.s*shift;p.y+=s.c*shift;
    break
   }
  }
 }
 return r.running||openDoors||dirty
}
