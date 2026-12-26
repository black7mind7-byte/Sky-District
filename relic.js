import {Surface,hull,preview} from './surface.js?build=150';
import {rand,scatter} from './lithic.js?build=150';
import {TAU,add,basis,norm} from './numbers.js?build=150';
import {ramp} from './cinema.js?build=150';
import {up,snow,gold,hot,azure,spot} from './fins.js?build=150';
const {sin,cos,abs,hypot,PI}=Math;
const bronze='dca769',basalt='130f2b',deep='282040',mint='69ffe4',rose='ff52c9';
const sun=norm([-.57,.44,.41]);
const plinths=[[163,0,53,5.1],[154,-20,43,4],[154,20,43,4],[141,-27,21,3],[141,27,21,3],[135,-21,16,2.4],[135,21,16,2.4]];
const floor=(x,y)=>-2.+.67*scatter(x*.4,y*.26)+.11*scatter(x*1.34,y)+ramp(32,156,abs(y))*19.77*(.456+.43*sin(x*.043+y*.021)+.246*scatter(x*.16,y*.19));
const target=[149,0,19.54];
function obelisk(g,x,y,h,r,i,t){
 const wave=sin(.87*t+i*PI);
 g.put('box',[x,y,.394*h],[r,r,.47*h],basalt,18);
 g.put('box',[x,y,.13*h],[1.42*r,1.42*r,.23*h],deep,18);
 g.put('spire',[x,y,h*.872],[r*1.46,r*1.46,h*.17],basalt,18,basis(.53,0,0));
 for(let k=0;k<5;k++){
  let u=h*(.32+k*.127),s=r*(1.32-.06*k);
  g.put('box',[x,y,u],[s,s,r*.052],k%2?deep:bronze,2);
  g.put('box',[x-r-.037,y,u+.3],[r*.08,r*.82,.047],k%2?mint:rose,1)
 }
 for(let side of [-1,1]){
  g.put('box',[x-r*1.02,y+r*.845*side,.539*h],[.088,r*.094,.312*h],bronze,2);
  g.put('box',[x-r*1.047,y+r*.656*side,.551*h],[.103,r*.03,.287*h],i%2?rose:mint,1);
 }
 for(let k=0;k<9;k++){
  const z=h*(.37+k*.052);
  const frame=basis(0,0,.785*(k%2?1:-1));
  g.put('box',[x-r*1.067,y,z],[.1,.104*r,.032*r],rand(k,i)<.4?bronze:mint,k%3?1:2,frame)
 }
 g.put('box',[x,y,h*1.12+wave],[r*.32,r*.32,r*.32],bronze,2,basis(t*.53,.71,.835));
 g.put('halo',[x,y,h*1.12+wave],r*.91,mint,1,basis(knot(i),.4,.121))
}
const knot=i=>i*2.31;
const cfg={
 id:'ancient',kind:6,sun,name:['Unknown','المجهول'],start:[0,0,8.41],color:mint,
 sky:[{kind:5,at:[850,-297,237],r:162,tone:[.691,.18,.96]},{kind:1,at:[917,411,269],r:58,tone:[.81,.91,1.]}],
 hints:[['Follow the pulse across the dark basin','اتبع النبضة فوق السهل المظلم'],['Trace the next signal','تتبّع الإشارة التالية'],['Approach the suspended relic','اقترب من الأثر المعلّق']],
 marks:[[41,12,10,6.87,'Signal','الإشارة','free'],[84,-14,15,7.11,'Echo','الصدى','free'],[133,0,17,7.51,'Relic','الأثر','free']],
 reward:['The ancient structure is awake','استيقظ البناء القديم'],
 floor,shadows:plinths.map(([x,y,h,r])=>[x,y,r*1.7,r*1.82,.92]),
 build(a){
  for(let [x,y,h,r] of plinths)a.hulls.push(hull(x,y,h*.385,r*1.47,r*1.47,.71*h));
  a.hulls.push(hull(...target,9.35,9.35,9.35),hull(148,0,2.1,16.9,16.9,4.16));
  for(let i=0;i<(a.low?54:106);i++){
   const x=238*rand(i,32)-21,y=(i%2?1:-1)*(30+89*rand(i,713)),r=3.1+rand(i,42)*9.,z=.6+39.7*rand(i,66);
   if(hypot(x-151,y)<49)continue;
   a.details.push({x,y,r,z,i});a.hulls.push(hull(x,y,z*.38,r,r,z*.79))
  }
  for(let [x,y,z] of a.cfg.marks.slice(0,-1))a.hulls.push(hull(x,y,1.1,3.36,3.36,3.04))
 },
 draw(a,g,v,t){
  for(const {x,y,z,r,i} of a.details){
   const d=hypot(x-v.eye[0],y-v.eye[1]);if(d>148)continue;
   g.put('spire',[x,y,z*.38],[r,r,z*.776],deep,18,basis(i,.067,0));
   g.put('spire',[x,y,z*1.21],[r*.116,r*.116,z*.138],i%3?rose:mint,1,basis(i,.067,0))
  }
  plinths.forEach(([x,y,h,r],i)=>obelisk(g,x,y,h,r,i,t));
  for(let i=0;i<6;i++){
   const r=18.81-1.76*i;
   g.put('drum',[149,0,-1.+i*1.12],[r,r,.796],i%2?basalt:deep,18);
   g.put('halo',[149,0,-.324+i*1.12],[r,r,2.3],i%2?mint:bronze,i%2?1:2);
  }
  const k=a.done?ramp(0,2.7,t-a.last):0;
  const core=add(target,up,1.08*sin(t*.53)+k*5.12);
  for(let j=0;j<8;j++){
   const p=j*TAU/8+t*.23;
   const pt=add(core,[.37*sin(p*2.),cos(p),sin(p)],10.32+4.72*k);
   g.put('box',pt,[1.12,1.85,1.85],bronze,2,basis(.61,.13,p+.786));
   g.put('box',add(pt,[-1.44,0,0]),.73,k>.5?rose:mint,1,basis(.48,.31,p+.786))
  }
  for(let j=0;j<3;j++){
   const r=7.38+j*.938;
   g.put('halo',core,r,j===1?mint:bronze,j===1?1:2,basis(0,.93+j*.37,.543*t+j))
  }
  g.put('spire',core,[5,5,7.1],basalt,18,basis(.43*t,.789,.21));
  for(let j=0;j<7;j++){
   const r=6.94-abs(j-3)*1.17;
   g.put('halo',add(core,up,(j-3)*1.76),r,j%2?rose:mint,1,basis(.31*t,.39,.716))
  }
  for(let i=0;i<2;i++){
   const g1=a.places[i].at,base=[g1[0],g1[1],-.72];
   g.put('drum',base,[3.7,3.71,2.31],basalt,18);
   g.put('halo',add(base,up,2.26),3.6,mint,1);
   const q=add(base,up,3.8);
   g.put('spire',q,[1.11,1.11,2.61],bronze,2,basis(t*.6,0,0));
   for(let j=0;j<2;j++)g.put('halo',add(q,up,1.72*j),2.32+j*.36,j===0?rose:mint,1,basis(t+j,.43,.32))
  }
 },
 fx(a,f,v,t){
  const k=a.done?ramp(0,2.7,t-a.last):0;
  for(let i=0;i<a.places.length;i++){
   const origin=i?a.places[i-1].at:a.cfg.start;
   const to=a.places[i].at;
   const alpha=a.done?.35:i===a.index?1:.29;
   let last=origin;
   for(let j=1;j<=53;j++){
    const h=j/53,m=sin(PI*h);
    const pt=add(spot(origin,to,h),[0,.46*m*cos(h*TAU*2-t),-.53+.6*m*sin(4.23*h-t)]);
    const d=(2*h+1e3-t*.73)%1;
    f.line(last,pt,.061,azure,.71*alpha);
    f.line(last,pt,.103+d*.21,azure,alpha*(.224+d**6));
    if(d>.912)f.spot(pt,.34,snow,alpha);
    last=pt
   }
   f.spot(to,1.61,azure,alpha*.92);f.spot(to,.54,snow,alpha)
  }
  for(let [x,y,h] of plinths){
   const v=[x,y,h*1.08];
   f.line(v,[x,y,h+24.8+22*k],.18,azure,.6,.011);
   if(k>.01)f.line(v,add(target,up,5.),.064,hot,.97*k)
  }
  if(k>.01){
   f.line([149,0,3],[149,0,111],.91,azure,.721*k);
   f.loop(target,9+21*k,[0,1,0],up,.139,gold,.86*k,0,TAU,.27,81)
  }
  const pt=add(target,up,5.12*k);
  for(let i=0;i<(a.low?66:183);i++){
   const w=knot(i)+.42*t,h=(rand(i,66)+t*.121)%1;
   f.spot(add(pt,[13*cos(w),29*sin(w),52*(h-.5)]),.11+.12*k,i%2?azure:hot,.96*sin(PI*h))
  }
 }
};
export const create=s=>new Surface(s,cfg);

export const prepare=s=>preview(s,cfg);
