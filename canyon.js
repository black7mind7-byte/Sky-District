import {Surface,hull,preview} from './surface.js?build=150';
import {scatter,rand} from './lithic.js?build=150';
import {basis,add,TAU,norm} from './numbers.js?build=150';
import {gold,snow,hot} from './fins.js?build=150';
import {ramp} from './cinema.js?build=150';
const {sin,cos,sqrt,PI,hypot,max,abs,exp}=Math;
const axis=x=>-11*cos((x-23)*.051);
const sun=norm([.875,-.263,.39]);
const rust=['aa5935','84402e','c06943','773634','e6844a'];
function floor(x,y){
 const offset=y-axis(x);
 const d=abs(offset),arch=1.99*scatter(.63*x,y*.43);
 const lift=(ramp(13,24,d+2.36*arch)*17+ramp(29,47,d-arch)*13+ramp(55,78,d)*15);
 const gouge=ramp(180,264,x)*28;
 let rock=lift*(.84+.11*sin(y*.083+.12*x)+.26*scatter(x*.27,y*.39));
 const grade=.58*scatter(x,y)+1.73*scatter(.56*x,.44*y)+.49*sin(x*.27+y*.81);
 return (grade+rock+gouge)*ramp(9,18,hypot(x-146,y+11))
}
const ruins=[[151,-22,14,3.6],[151,0,20,3.6],[165,-11,21,3.5],[133,-24,7,1.6],[132,3,9,1.6],[122,-21,5,1.3],[119,-2,3,1.3]];
const neon='ffcf75',rock='844831',dark='301e2c';
function pylons(g,t){
 const arch=basis(0,PI*.5,0);
 for(let [x,y,h,r] of ruins){
  g.put('box',[x,y,h*.41],[r,r,h*.59],rock,16);
  g.put('box',[x-r,y,h*.53],[.24,r*.62,h*.53],dark,2);
  g.put('box',[x-r-.24,y,h*.56],[.136,r*.14,h*.39],neon,1);
  for(let i=0;i<6;i++){
   const z=(.14+i*.13)*h,u=r*(1.21-.038*i);
   g.put('box',[x,y,z],[u,u,.18],i%2?'734230':'b96f42',16);
   if(i%2)g.put('box',[x-u,y,z],[.091,u*.51,.067],neon,1)
  }
  g.put('spire',[x,y,h+.173*r],[r*.91,r*.91,r*.67],'c88145',2);
  if(r>2)g.put('halo',[x,y,h+1.41],[r*.63,r*.63,r*.73],neon,1)
 }
 g.put('drum',[147,-11,.48],[8.53,8.53,.8],rock,16);
 for(let i=0;i<5;i++){
  const x=147-i*.74;
  g.put('box',[x-7,-11,1.02-.28*i],[.96,6.34,.22],i===0?dark:rock,16)
 }
 const origin=[149,-11,8.73];
 for(let [r,m,c] of [[8.22,16,rock],[7.36,2,dark],[6.82,2,'da9045'],[6.36,1,neon]]){
  g.put(m===1?'halo':'ring',origin,[r,r,r],c,m,arch)
 }
 for(let k=0;k<32;k++){
  const w=k*TAU/32;
  let pt=add(origin,[0,cos(w),sin(w)],7.21);
  const f=basis(0,0,w);
  g.put('box',pt,[1.119,.81,k%4===0?.64:.24],k%4?'451f29':'aa613e',16,f);
  g.put('box',add(pt,[-1.13,0,0]),[.034,.56,.078],neon,1,f)
 }
 const spin=basis(t*.27,.27,.12);
 g.put('spire',[147,-11,8.23+.388*cos(t)],[1.15,1.15,2.34],dark,18,spin);
 g.put('halo',[147,-11,8.23],2.24,'ffd365',1,basis(t*.37,.442,0))
}
const cfg={
 id:'mars',kind:2,sun,floor,name:['Mars','المريخ'],start:[0,-6,10.26],color:'ffe5a0',
 hints:[['Skim the canyon below the dust line','حلّق منخفضًا عبر الوادي'],['Bank toward the second bend','انحرف نحو المنعطف الثاني'],['Reach the lit ruins','اقترب من الأطلال المضيئة']],
 reward:['You found the beacon in the ruins','عثرت على المنارة بين الأطلال'],
 marks:[[40,-7,5.93,7.1,'Ravine','الوادي'],[85,11,6.77,7.32,'Bend','المنعطف'],[140,-11,7.73,8.2,'Beacon','المنارة','free']],
 sky:[{kind:1,at:[840,408,323],r:48,tone:[.82,.786,.691]}],
 shadows:ruins.map(([x,y,h,r])=>[x-h*.33,y+1,h*.57,r*1.61,.87]),
 build(a){
  for(const [x,y,h,r] of ruins)a.hulls.push(hull(x,y,h*.41,1.41*r,1.41*r,h*.81));
  a.hulls.push(hull(147,-11,.12,8.58,8.58,1.24),hull(147,-11,8.2,1.54,1.53,2.84));
  for(let k=0;k<23;k++){
   let w=k*TAU/23;
   a.hulls.push(hull(149,-11+7.28*cos(w),8.73+7.28*sin(w),1.29,1.41,1.42))
  }
  for(let i=0;i<86;i++){
   const x=-36+i*3.03,y=axis(x)+(i%2?1:-1)*(22+19*rand(i,21));
   const r=4+6.6*rand(i,43),z=a.floor(x,y)-r*1.13,h=7+29*rand(i,53);
   a.details.push({x,y,z,r,h,i});
   a.hulls.push(hull(x,y,z+h*.47,r*1.16,r*1.31,h*.76))
  }
 },
 draw(a,g,v,t){
  pylons(g,t);
  for(let {x,y,z,r,h,i} of a.details){
   const d=hypot(x-v.eye[0],y-v.eye[1]);if(d>212)continue;
   g.put('isle',[x,y,z+h*.476],[r,r*1.138,.52*h],rust[i%5],16,basis(i*.11,PI,.017));
   g.put('isle',[x-1,y,z+h*.89],[r*.73,r*.71,.167*h],rust[(i+1)%5],16,basis(i*.36,PI,.097));
   if(d<(a.low?43:69)){
    for(let k=0;k<6;k++){
     const w=i*2.81+.071*k;
     g.put('drum',[x+r*cos(w),y+r*sin(w),z+h*(.17+.122*k)],[r*.354,r*.329,h*(.41-.051*k)],rust[(k+i)%5],16);
    }
   }
  }
  for(let i=0;i<(a.low?83:177);i++){
   const x=201*rand(i,93),y=axis(x)+(i%2?1:-1)*(8+9*rand(i,90)),r=.13+.83*rand(i,56);
   if(x>124&&x<164)continue;
   g.put('rock',[x,y,a.floor(x,y)+r*.07],[r,r*.81,r*.764],rust[i%5],16,basis(31*i,1.07*i,.14))
  }
 },
 fx(a,f,v,t){
  // Fine grit and broader dust sheets advect independently through the canyon.
  let p=a.p;
  for(let i=0;i<(a.low?154:398);i++){
   const u=(rand(i,23)+t*(.031+rand(i,17)*.023))%1;
   const x=p.x+149*(.71-u),y=axis(x)+31*(rand(i,39)-.5)+1.2*sin(t*1.2+i);
   const d=abs(y-p.y);
   const z=(i%19===0?3.2:2.4)+rand(i,22)*14.7+sin(t*.82+i*1.57);
   const at=[x,y,z];
   if(i%17===0)f.spot(at,14,[.926,.369,.119],.084,5.16+2.2*sin(t+i));
   else f.line(at,add(at,[.24*rand(i,3),.04,.03]),.041*rand(i,4),i%7?hot:snow,.38*rand(i,32))
  }
  f.spot([147,-11,8.21],3.83,gold,.34+.22*sin(t*2.4));
  for(let i=0;i<22;i++){
   let k=(i*.618+t*.44)%1;
   f.spot([145+sin(i)*2.57,-11+cos(i)*2.46,2.3+12*k],.096,hot,1.-k)
  }
 }
};
export const create=s=>new Surface(s,cfg);

export const prepare=s=>preview(s,cfg);
