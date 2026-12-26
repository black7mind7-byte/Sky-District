// One instanced gallery is shared by the city encounters and the upper sky.
import {Gallery,gridMesh} from './sculpt.js?build=150';
import {add,sat,basis,TAU} from './numbers.js?build=150';
import {up,azure,gold,hot,snow} from './fins.js?build=150';
const {PI,sin,cos,sqrt}=Math;
const ink=['58bcfb','c767ff','ff6437'];
export const hues=[azure,[.99,.4,1],[1,.52,.09]];
function companion(id,low){
 const g=gridMesh(),{path,grid,ellipsoid}=g;
 const ray=id===1;
 const body=(u,v)=>{
  const s=sin(PI*u),t=v*TAU;
  const r=sqrt(.00001+s)*(ray?.201:.146)*(1.13-u*.78);
  return [.68-u*(ray?1.27:1.79),r*cos(t),r*sin(t)*(ray?.66:.94)+.036*cos(u*6.14)]
 };
 grid(low?18:42,low?18:32,body,6);
 for(let s of [-1,1]){
  // Arched membrane with trailing scallops and a luminous leading edge.
  const wing=(u,v)=>{
   const chord=(1-u)*(.58+.24*cos(PI*u));
   return [.386-(ray?.51:.87)*u**1.75-chord*v-.078*v*(1-u)*sin(17*u),
    s*(.079+(ray?.9:.44)*u+.036*sin(v*PI)),
    .014+.143*sin(PI*1.24*u)-.082*v+.021*sin(v*8+u*6)*v]
  };
  grid(low?19:38,low?7:12,wing,9);
  path(19,5,u=>wing(u,0),.009,14);
  for(let i=1;i<(ray?8:6);i++){
   const a=wing(i*.11,.28+.12*cos(i));
   ellipsoid(add(a,up,.016),[.013,.008,.009],i%2?13:14,4,6)
  }
  const eye=[.47,.146*s,.044];
  ellipsoid(eye,[.063,.044,.061],15);
  ellipsoid(add(eye,[.024,s*.022,.004]),[.049,.036,.042],12);
  ellipsoid(add(eye,[.041,s*.044,.013]),[.027,.018,.028],14);
  ellipsoid(add(eye,[.052,s*.058,.022]),[.013,.011,.012],13,6,7);
  path(16,5,t=>[.576+.308*t-.192*t*t,s*(.087+.084*sin(PI*t)),.052+.157*t*t],t=>.026*(1-.92*t),15);
  if(!ray){
   grid(18,9,(u,v)=>[-.88-.47*u-.29*v*(1-u),s*(.02+.084*v),.02+.3*sin(u*2.22)*s+.04*v],10);
   path(19,5,t=>[.61-.669*t,s*(.062+.234*sin(PI*.88*t)),-.02+.20*t*t-.147*sin(PI*t)],t=>.011*(1.-.72*t),13)
  }
 }
 if(ray){
  for(let i=-1;i<=1;i++)
   path(33,5,t=>[-.344-.95*t,.04*i*(.4+t),.08*(sin(t*PI*2)-t*t)+.015*i],t=>.027*(1-.91*t),i===0?15:14)
 }else{
  for(let j=0;j<13;j++){
   const u=.094+j*.061,c=body(u,.25);
   grid(6,5,(t,v)=>add(c,[-t*.15-.072*v,0,.15*sin(t*1.94)*(.4+sin(u*PI))*(1.-v*.94)]),j%3?10:14)
  }
 }
 return g
}
export function creature(g,id,at,size,yaw,pitch,roll=0){
 const key=['whale','veilRay','sunDrake'][id];
 if(id&&!g.forms.has(key))g.prime(key,companion(id,g.low));
 g.put(key,at,size,ink[id],0,basis(yaw,pitch,roll))
}
const red=[1,.051,.23],X=[1,0,0],Y=[0,1,0];
function tiara(g,q,t,phase){
 const size=q.size,base=add(q.pos,up,1.96*size);
 const r=size*1.64;
 const pt=(a,w,h)=>add(base,[w*cos(a),w*sin(a),h],size);
 g.put('ring',base,[r,r,.62*size],'462049',2);
 for(let d of [-1,1])g.put('halo',add(base,up,d*.27),r*1.033,d>0?'ffc668':'ff1755',1);
 for(let i=0;i<12;i++){
  const a=i*TAU/12+t*.16;
  const c=pt(a,1.64,.08),z=pt(a,1.99,i%2?.72:1.22+.11*phase);
  g.rod(c,z,size*.148,'e89155',2,'spire');
  g.rod(pt(a-.25,1.64,0),z,size*.044,'ff8c34',1);
  g.rod(pt(a+.25,1.64,0),z,size*.044,'ff8c34',1);
  g.put('spire',z,[.22,.22,.58],i%2?'ff234e':'fff2a3',1,basis(a,.114,0));
 }
}
export function drawEncounter(m,e,p,v,vp,t){
 const a=m.site,free=m.departure;
 if(m.range>212&&!free)return;
 const g=e.salon?.g??(e.arcGallery??=new Gallery(e.gl,e.program,e.touch||e.quality<.77));
 if(m.chapter===3&&m.range<180){
  const side=m.c.data.rescued;
  creature(g,side,a.local(.21*sin(t*1.74),.07,.4*sin(t*1.7)),side===1?4.55:5.29,a.yaw+1.26+.36*sin(t*.83),.073*cos(t*.93),.18*sin(t*.96));
 }
 if(free){
  const u=free.age,k=sat(u*1.05);
  const q=add(add(free.at,free.dir,3.91*u+2.6*u*u),up,.87*sin(u*2.3)+1.12*u*u);
  creature(g,free.id,q,4.16-.39*k,free.yaw+.06*sin(u*2),.48*k,.35*sin(u*3));
  free.pos=q
 }
 if(m.battle){
  const b=m.battle,q=b.queen;
  if(q?.hp&&q.slide>.25)tiara(g,q,t,m.c.data.queen);
  for(let n of b.targets)if(n.hp){
   const angle=t*.98+n.slot*TAU/3;
   g.put('spire',n.pos,[.62,.62,1.06],n.hurt>0?'ffffff':'ffc247',1,basis(angle,.21,.29));
   g.put('ring',n.pos,1.09,'d06b47',2,basis(angle,PI/2,.49));
   g.put('halo',n.pos,1.17,'fff7c8',1,basis(angle,PI/2,.49))
  }
 }
 if(m.chapter>=4&&m.range<185){
  const o=a.at;
  for(let i=0;i<3;i++){
   const frame=basis(a.yaw,PI*.5,(i-1)*.14*sin(t*1.3)),v=add(o,a.normal,(i-1)*1.36);
   g.put('ring',v,[5.27,5.27,4.21],i===1?'d9ac68':'475996',2,frame);
   g.put('halo',v,5.64,i===1?'ffbf47':'85eafa',1,frame)
  }
 }
 g.draw(v,vp,t,.79)
}
export function regalia(f,b,t,small){
 const q=b.queen;if(!q||!q.hp||q.slide<.6)return;
 const o=q.pos,s=q.size,shield=b.targets.some(n=>n.hp);
 const tint=shield?gold:red,top=add(o,up,1.96*s);
 f.spot(o,2.31*s,tint,.27);
 for(let i=0;i<12;i++){
  const a=i*TAU/12+t*.16;
  f.spot(add(top,[1.99*cos(a),1.99*sin(a),i%2?.72:1.22+.11*b.phase],s),.83,i%2?red:snow,.91)
 }
 for(let i=0;i<3;i++){
  const a=t*.33+i*TAU/3;
  f.loop(o,4.22*s,b.across,up,.099,tint,.74,a,1.35,0,16);
  f.loop(o,4.3*s,b.across,up,.074,snow,.62,a,.42,0,7)
 }
 if(shield){
  for(const n of b.targets)if(n.hp){
   f.line(n.pos,add(o,up,s),.23,gold,.78,.02);
   f.line(n.pos,o,.044,snow,.93);
   f.spot(n.pos,1.88,n.hurt?snow:gold,.73);
   f.loop(n.pos,1.48,b.across,up,.095,snow,.89,-t,TAU*.72,0,16)
  }
  for(let i=0;i<(small?4:7);i++){
   const a=t*.48+i*PI/(small?4:7);
   f.loop(o,3.92*s,[cos(a),sin(a),0],up,.057,red,.54,0,TAU,0,small?22:40)
  }
 }
}
export function launchFX(f,site,t){
 for(let i=0;i<12;i++){
  const a=i*TAU/12+t*.4;
  const p=(r,h)=>site.local(r*cos(a),h,r*sin(a));
  f.line(p(5.31,-1.53),p(5.3,1.5),.14,gold,.91);
  const u=(t*.74+i*.237)%1;
  f.line(p(4.89,-3.2+7*u),p(4.36,-2.2+7*u),.105,azure,.92*sin(PI*u),.01);
  f.spot(p(5.25,0),.79,snow,.82)
 }
 f.loop(site.at,4.88,site.across,up,.18,gold,.77);
 f.spot(site.at,4.6,azure,.19)
}
export function surge(f,o,t,color,flare=1){
 const z=t/2.1;if(z>=1)return;
 const a=1-z;
 f.loop(o,3+21*z,X,Y,.26,color,.84*a);
 f.spot(o,a*6.3*flare,snow,a*flare);
 for(let i=0;i<52;i++){
  const b=i*2.4;
  const d=[sin(b),cos(b),.47+sin(b*1.311)];
  const v=add(o,d,(1.5+sin(2*b)*.42)*(1+14*z));
  f.line(v,add(v,d,a*2.61),.108,i%2?snow:color,a,.009)
 }
}
export function homecoming(f,m,t){
 const origin=m.ending.at,age=m.t,c=sat(1-age/6.2);
 const wave=sin(.5*TAU*sat(age/1.12));
 if(age<2.1)surge(f,add(origin,up,.22),age,gold,.23);
 const count=m.c.touch?6:10;
 for(let i=0;i<count;i++){
  const a=i*TAU/count+.09*t;
  const o=add(origin,[cos(a),sin(a),0],6.81);
  const d=(age*.71+i*.274)%1,alpha=c*sin(PI*d);
  f.line(o,add(o,up,8+11*d),.081,i%2?gold:azure,alpha,.009);
  for(let j=0;j<12;j++){
   const h=sin(i*1.637+j*2.631);
   const p=add(add(o,up,1+13*d+4.11*sin(PI*d)),[sin(j),cos(j),h],5.2*d);
   f.line(p,add(p,[sin(a),cos(a),1],.42),.093,j%3?hot:azure,alpha,.012);
   if(j%3===0)f.spot(p,.174,snow,alpha)
  }
 }
 for(let n=0;n<3;n++){
  const a=n*TAU/3+age*.67;
  f.loop(add(origin,up,.12+.53*wave),2.96,X,Y,.117,gold,.86*c,a,1.64,.012,27);
  f.loop(add(origin,up,.17),3.13,X,Y,.067,azure,.96*c,a+.11,1.42,0,22)
 }
}
