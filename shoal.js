import {TAU,add,norm,cross,dot,mix,sat} from './numbers.js?build=150';
import {gridMesh} from './sculpt.js?build=150';
import {water,frame,rail,period,smooth,conditions} from './tide.js?build=150';
const {abs,sin,cos,sqrt,max,min,pow,floor,PI}=Math;
const gold=[1,.64,.152],pearl=[1,.929,.746],peach=[1,.257,.427],aqua=[.144,.961,1],iris=[.49,.227,1];
const seed=i=>{const x=sin(i*54.316+8.29)*79023.851;return x-floor(x)};
const axis=[1,0,0];
const offset=(o,x,y,z,X,Y,Z)=>add(add(add(o,x,X),y,Y),z,Z);
const deckWidth=x=>.408*pow(max(.009,1-((x-.022)/1.376)**2),.586)*(1-.18*smooth(.2,1.4,x));
const rocker=x=>.195*pow(smooth(.71,1.44,x),2)+.096*pow(smooth(.81,1.37,-x),2);
function shape(small){
 const hull=gridMesh(),inlay=gridMesh(),rails=gridMesh(),goldleaf=gridMesh();
 const point=(x,y,h)=>[x,y*deckWidth(x),rocker(x)+h];
 // Rounded rails, a kicked tail and a rolled nose rising out of the trough.
 hull.grid(small?34:49,small?14:24,(u,v)=>{
  const x=-1.33+2.72*u,az=v*TAU;
  return point(x,cos(az),-.072+.069*Math.sign(sin(az))*pow(abs(sin(az)),.62))
 },2);
 for(const x of [-1.33,1.39])hull.grid(2,18,(u,v)=>point(x,u*cos(v*TAU),-.072+u*.069*sin(v*TAU)),2);
 for(const s of [-1,1]){
  rails.path(34,6,u=>point(-1.314+2.67*u,.942*s,-.034),.017,1);
  goldleaf.path(27,5,u=>point(-1.322+2.644*u,.82*s,-.007),.013,1);
  for(let i=0;i<2;i++){
   const x=i?.41:-.41;
   for(let k=0;k<5;k++)inlay.grid(2,2,(u,v)=>point(x-.162+.34*u,s*(.05+k*.132+v*.082),.007),2)
  }
  for(let k=0;k<3;k++){
   rails.path(4,5,u=>point(-.96+.089*k-.18*u,s*(.047+.56*u),.013),.016,1);
   goldleaf.path(5,6,u=>point(1.288-k*.161-.23*u,s*(.016+.57*u),.014),.014,1)
  }
  goldleaf.path(10,5,u=>point(-.79+.59*u,s*(.643+.098*cos(u*3.14)),.003),.006,1);
  hull.grid(6,2,(u,v)=>[-.676-u*.429-.166*v,s*(.182+.061*v),-.13-.167*v*sin(u*3.14)],2);
 }
 hull.ellipsoid([.016,0,.004],[.163,.134,.026],2,6,20);
 rails.path(28,5,t=>[.014+.142*cos(TAU*t),.122*sin(TAU*t),.027],.008,1);
 goldleaf.grid(2,6,(a,b)=>[.028+.088*cos(TAU*b)*a,.089*sin(TAU*b)*a,.029],1);
 return [hull,inlay,rails,goldleaf]
}
function fish(small){
 const g=gridMesh(),{grid,path,ellipsoid}=g;
 const arc=x=>.196*sqrt(max(.0001,1-x*x))*(.83+.51*x);
 grid(small?14:23,small?9:14,(u,v)=>{
  const x=u*2-1,r=arc(x),f=v*TAU;
  return [.72*x,r*.739*cos(f),r*sin(f)+.034*x*x]
 },19);
 for(const wing of [-1,1]){
  // Filament tips, forked caudal fin, rayed translucent-looking pectorals.
  grid(7,6,(u,v)=>{
   const y=v-.5;
   return [-.095-.132*u-.295*v,wing*(.104+u*(.364-.164*v)),.016-.058*u+.08*u*u+.082*y]
  },20);
  grid(8,6,(u,v)=>[-.608-u*(.279+.191*v),.016*cos(u*6.),.013+wing*(v*(.027+.335*u)+.096*u*u)],20);
  path(14,4,u=>[-.627-u*.529,.024*sin(u*4),.018+wing*(.052+.38*u)],u=>.014*(1-.82*u),21);
  path(21,4,u=>{const x=.85-1.73*u;return [.72*x,wing*.76*arc(x),.017+.027*sin(x*4)]},u=>.011+.004*sin(u*3.14),21);
  ellipsoid([.418,wing*.133,.075],[.044,.032,.044],12,4,8);
  ellipsoid([.427,wing*.155,.081],[.024,.016,.023],21,4,6)
 }
 grid(12,4,(u,v)=>[.266-.672*u-.195*v,.008*cos(u*5),arc(.33-u)*.82+(.141+.072*u)*sin(3.14*u)*v],20);
 return g
}
const parts=['surfer','grips','lightRail','sunMetal'];
function prepare(g){
 if(g.forms.has('surfer'))return;
 shape(g.low).forEach((mesh,i)=>g.prime(parts[i],mesh));
 g.prime('sunfish',fish(g.low))
}
// Each school swims in the moving water frame. Lift is signed distance from
// the skin, so a submerged silhouette turns into a breach without a model swap.
export function swim(a,g,v){
 prepare(g);
 const t=a.t,low=g.low,first=floor((a.x-7*t-18)/18);
 a.fish=[];
 for(let j=first;j<first+(low?5:7);j++){
  const home=j*18+7*t;
  const handed=j%2?-1:1;
  const hue=[gold,aqua,peach][Math.abs(j)%3];
  const n=low?3:5;
  const q=home/period-floor(home/period);
  const crest=2.9+55*smooth(.501,.735,q)+43*smooth(.723,.896,q);
  const base=q<.57?mix(-13,3,smooth(.14,.29,q)):crest;
  for(let i=0;i<n;i++){
   const f=j*23+i,jitter=seed(f+31.4);
   const phase=t*(1.37+.22*jitter)+j*2.837+i*.795;
   const x=home+.93*i+2.51*sin(phase*.58)+.36*jitter;
   if(x<a.x-6.5||x>a.x+79)continue;
   const u=rail(x,base+handed*(2.44+.81*i)+3.64*sin(.62*t+j*1.44+i*.24),t);
   const b=frame(x,u,t);
   const exit=max(0,cos(phase)),jump=(i===0?2.52:1.33)*pow(exit,4);
   const d=jump-.34-.23*jitter-.06*sin(phase*.72);
   const at=add(b.center,b.up,d);
   if(dot(add(at,v.eye,-1),v.dir)<-.5||Math.hypot(x-a.x,u-a.u)<3.36)continue;
   const yaw=.412*cos(.62*t+j*1.44+i*.24)+.06*sin(t*8+f);
   const up=.026*sin(t*6+f)-sin(phase)*(i===0?1.84:1.14)*exit**3;
   const forward=norm(offset([0,0,0],b.ahead,b.side,b.up,1,yaw,up));
   const side=norm(cross(b.up,forward)),top=cross(forward,side);
   const size=(i===0?1.39:.77)+.28*jitter;
   g.put('sunfish',at,size,hue,19,[...forward,...side,...top]);
   a.fish.push({at,forward,side,top,hue,size,d,b,i})
  }
 }
}
export function board(a,g){
 prepare(g);
 const p=a.p,b=a.deckFrame||a.basis;
 const deck=[...b.ahead,...b.side,...b.up];
 const color=p.isLyra?[1,.228,.492]:[.079,.936,1];
 const shades=[[.048,.087,.149],[.082,.131,.187],color,[1,.628,.148]];
 for(let i=0;i<4;i++)g.put(parts[i],p.position,1,shades[i],i<2?2:1,deck);
}
export function dress(a,g,v){
 prepare(g);
 throwWater(a,g);
 droplets(a,g);
 impacts(a,g);
 skyShoal(a,g,v);
 board(a,g);
 const t=a.t;
 for(const ring of a.rings){
  const {r,at,right,up,i}=ring;
  const hot=i===a.index,axes=[...right,...up,...axis];
  const c=hot?gold:[.184,.638,.76];
  g.put('halo',at,r,c,1,axes);
  if(hot){
   const rim=add(at,axis,-.089);
   g.put('ring',at,[r,r,1.04],[.265,.097,.061],2,axes);
   g.put('halo',rim,r*1.042,gold,1,axes);
   g.put('halo',rim,r*.954,pearl,1,axes);
   g.put('halo',rim,r*.897,gold,1,axes);
   for(let n=0;n<8;n++){
    const theta=TAU*n/8+.14*sin(t*1.9),x=cos(theta),z=sin(theta);
    const radial=add(right.map(v=>v*x),up,z);
    const tangent=cross(axis,radial),seat=add(at,radial,r*1.015);
    g.put('spire',seat,[.077,.096,.246],n%2?pearl:gold,1,[...axis,...tangent,...radial])
   }
  }
 }
}
// Sample the actual carved path behind the tail. Coordinates in the same
// parametric section as the deck stay on the water even around a vertical wall.
export function track(a){
 const points=a.history??=new Float32Array(32),trail=a.trail;
 if(a.leap){points.fill(1.7);return points}
 let i=trail.length-1,last=a;
 for(let k=0;k<16;k++){
  const x=a.x-.79*k;
  while(i>=0&&trail[i].x>=x)last=trail[i--];
  if(i>=0){
   const prev=trail[i],d=sat((last.x-x)/max(.0001,last.x-prev.x));
   points[k*2]=mix(last.u,prev.u,d);
   points[k*2+1]=a.t-mix(last.t,prev.t,d)
  }else{
   points[k*2]=last.u;
   points[k*2+1]=k?1.7:0
  }
 }
 return points
}
// Fine salt spray and a short, physically trailing wake in world space.
export function foam(a,f,v){
 skyMist(a,f,v);
 const t=a.t,small=a.low,col=a.p.isLyra?peach:aqua;
 for(const m of a.fish??[]){
  const {at,forward,side,size,d,b,hue}=m;
  if(d<-.08)continue;
  f.spot(add(at,forward,-.82*size),size*.39,hue,.215);
  if(abs(d)<.32){
   const origin=add(b.center,b.up,.054),wake=(1-smooth(.047,.32,abs(d)));
   // Break the contact ripple with three wind-sheared arcs.
   for(let k=0;k<3;k++){
    const phi=2.0944*k+1.61*t;
    const radius=size*(.46+abs(d)*.48+.028*sin(phi*4.7));
    f.loop(origin,radius,b.ahead,b.side,.018,pearl,.33*wake,phi,1.67,.037,small?10:17)
   }
  }
  if(d>.19)for(let i=0;i<(small?3:8);i++){
   const age=(i*.174+t*2.76)%1;
   const drop=offset(at,forward,side,b.up,-.81*size-age*1.28,.18*cos(19*i),-.017-1.034*age*age);
   f.spot(drop,.046+.04*seed(i),hue,.69*(1-age))
  }
 }
 for(let i=0;i<a.rings.length;i++){
  const {at,right,up,r}=a.rings[i];
  if(i!==0)continue;
  f.loop(add(at,axis,-.093),r*1.061,right,up,.179,gold,.47,0,TAU,0,small?42:68);
  const flag=add(at,up,r*1.18+.091*sin(t*4.13));
  for(const sign of [-1,1]){
   const edge=add(add(flag,right,sign*.5),up,.343);
   f.line(edge,flag,.102,gold,.88);f.line(edge,flag,.046,pearl,.86)
  }
  for(let j=0;j<5;j++){
   const angle=j*TAU/5+t*1.74;
   f.loop(at,r*1.054,right,up,.042,pearl,.88,angle,.61,.012,10);
   const q=add(add(at,right,r*1.068*cos(angle)),up,r*1.068*sin(angle));
   f.spot(q,.246,pearl,.93);f.spot(q,.74,gold,.26)
  }
 }
 for(const hit of a.passed){
  const k=(t-hit.t)/1.35,{at,right,up,r}=hit.ring;
  const center=add(at,axis,max(0,a.x-at[0])*.64);
  for(let i=0;i<(small?24:51);i++){
   const theta=2.4*i+.41*t,h=(.35+seed(i)*1.18)*k;
   const ray=add(right.map(v=>v*cos(theta)),up,sin(theta));
   const spark=add(add(center,ray,r*(1+2*h)),axis,3.5*h);
   f.line(spark,add(spark,ray,.23+.91*h),.043,i%2?pearl:gold,.96*(1-k),.008);
   f.spot(spark,.12,gold,.88*(1-k))
  }
 }
 // A plunging veil follows the trajectory of the lip instead of floating
 // at a fixed height. The shoulder receives a separate crest plume.
 const n=small?126:315;
 for(let i=0;i<n;i++){
  const key=i+71,age=(seed(3*key)+t*(.47+.46*seed(key*5)))%1;
  const x=a.x-6+((i*43.21-a.x+6.09*t)%151+151)%151;
  const base=water(x,44.57+(seed(key)-.5)*5.72,t),d=smooth(2,11,base[2]);
  const breaking=1-smooth(10,18,base[2]);
  const life=sin(age*3.14159);
  const shift=seed(key+2);
  const q=add(base,[2.37*age,age*(-1.3-3.6*shift),age*(4.6-5.77*age+1.33*seed(key+7)-breaking*(5.+3.2*age))]);
  const r=.47+2.23*age;
  const headroom=.493+.46*breaking+.154*smooth(6,38,abs(x-a.x));
  const bright=d*(.054+.073*seed(key-1))*life*headroom;
  f.spot(q,r,i%3?pearl:gold,bright,r*.94);
  f.spot(q,r*.61,i%3?gold:pearl,bright*1.53,r*.45);
  for(let z=0;z<(small?2:5);z++){
   const p=[q[0]+seed(key-z)*3.,q[1]+sin(8*i+z)*.97,q[2]+age*(seed(key+z)*7-2.6)];
   f.spot(p,(.041+.13*seed(key+z))*life,pearl,d*life*.625*headroom);
   if(breaking>.18&&z<2)f.line(p,add(p,[-.31,.22,.85+1.2*age]),.041+.06*shift,z?pearl:peach,breaking*bright,.013)
  }
 }
 const amount=sat(a.speed/9.53);
 if(!amount&&a.trail.length===0)return;
 for(const sign of [-1,1]){
  for(let i=a.trail.length-1;i>=0;i--){
   const p=a.trail[i],h=t-p.t,y=sign*(.299+h*(1.74+p.boost*1.94));
   if(i%2&&small)continue;
   const m=p.u+y+p.cross*h,row=frame(p.x-.88,m,t);
   const q=add(row.center,row.up,.095+.044*sin(2.37*p.t));
   const k=1-smooth(.04,1.02,h);
   for(let j=0;j<(small?4:9);j++){
    const phase=Math.floor(p.t*119+1)*17+j+sign*.2;
    const s=seed(phase),age=h*(.65+.98*s);
    const lift=age*(3.12+3.11*seed(phase+1)-9.9*age);
    if(lift<-.17)continue;
    const w=offset(q,row.ahead,row.side,row.up,(s-.5)*.68+age*1.23,sign*age*(1.02+2.31*seed(phase+3)),lift*.83);
    const size=.012+seed(phase+5)*.039;
    f.spot(w,size,j%4?pearl:aqua,k*.381);
    if(j%3===0)f.spot(w,.131+size,pearl,k*.065)
   }
  }
 }
 const b=a.deckFrame||a.basis,jet=add(add(a.p.position,b.ahead,-1.193),b.up,.093);
 f.spot(jet,.169+.107*a.boost,col,.26*amount);
 f.spot(jet,.091+.069*a.boost,pearl,.57*amount)
}

// Celestial shoals. All fins share the same local flow field as the tail.
// The membrane and its thin, bright leading rays are different surfaces.
function spiritFish(low,wing){
 const shape=gridMesh(),{grid,path,ellipsoid}=shape;
 const rays=(span,sections,ribs=7,kind=72)=>{
  grid(low?7:12,sections,span,kind);
  const count=low?Math.ceil(ribs*.56):ribs;
  for(let i=0;i<=count;i++){
   const edge=i===0||i===count;
   path(low?6:10,3,t=>span(t,i/count),t=>(edge?.0069:.0038)*(1-.76*t),73)
  }
 };
 const irisRing=(o,sign,r)=>{
  const lens=[o[0]+.006,o[1]+sign*.007,o[2]+.003];
  ellipsoid(o,[1.14*r,.53*r,1.16*r],74,low?5:8,low?8:12);
  ellipsoid(lens,[.68*r,.57*r,.726*r],75,low?5:8,low?8:12);
  ellipsoid([o[0]+.28*r,o[1]+sign*.78*r,o[2]+.38*r],[.173*r,.147*r,.198*r],73,4,6)
 };
 if(wing){
  // A crescent-winged ray, tapering into a long flexible double filament.
  grid(low?17:29,low?12:18,(u,v)=>{
   const x=1.47*u-.79,q=TAU*v,r=sqrt(max(.0001,1-(u*2-1)**2));
   return [x,.31*r*(.44+.79*u)*cos(q),.121*r*sin(q)+.037*sin(4*x)]
  },78);
  for(const s of [-1,1]){
   rays((u,v)=>{
    const fore=.489+.21*sin(u*3.24)-.72*u*u;
    const aft=-.612+.42*u-.14*sin(u*2.61)-.21*pow(sin(3*PI*v),2)*u*(1-u);
    return [mix(fore,aft,v),s*(.073+1.19*u-.16*pow(v,3)*(1-u)),.14*u-.31*sin(u*PI)*(.44+v*.46)+.176*u*u+(.086-.14*v)*(1-u)]
   },low?12:22,10,77);
   path(low?14:23,4,u=>[-.48-1.33*u,s*(.06+.051*sin(4*u)),.02+.153*sin(5*u)*u],u=>.032*(1-u)+.0026,73);
   path(9,4,u=>[.396+.406*u,s*(.134+.138*sin(2.44*u)),.064-.108*u+.173*u*u],u=>.043*(1-.94*u),73);
   irisRing([.426,s*.238,.066],s,.031)
  }
  return shape
 }
 // Convex gill plate, high back and narrow caudal peduncle of a fantail.
 const hull=(u,v)=>{
  const x=-.566+1.22*u,phase=TAU*v;
  const arch=sqrt(max(.00003,1-(2*u-1)**2));
  const belly=.264*arch*(.455+.905*u)+.066*(1-smooth(0,.21,u));
  const radius=belly*(.695+.096*u);
  return [x,radius*cos(phase),.03+.041*cos(u*3.43)-.076*u**5+belly*sin(phase)]
 };
 grid(low?22:37,low?20:34,hull,71);
 const fin=(sign,u,v)=>{
  const span=sin(v*PI*.5),sweep=u*u*(.09+.05*sin(v*PI));
  const reach=.318+.546*pow(span,.85)+.052*sin(PI*v*1.76);
  const fold=sign===1?.045:.12;
  return [-.518-reach*u-.07*v-.059*sin(u*PI),
   .017*sin(8*u+2.3*v)+sign*.016*u,.067+sign*(v*(.055+.329*u)+.174*u*(1-v)*sin(u*PI*.93)+sweep*span+fold*sin(u*PI)*v)]
 };
 for(const s of [-1,1]){
  rays((u,v)=>fin(s,u,v),low?12:21,10);
  rays((u,v)=>[.224-.32*u-.292*v-.077*sin(PI*u),s*(.137+u*(.225-.134*v)),-.068-.271*u+.06*v+.11*u**3],9,5);
  rays((u,v)=>[-.153-.25*u-.167*v,s*(.058+u*(.093-.065*v)),-.075-.242*u+.067*v+.045*u**3],8,4);
  // The eye is part of the head rather than a camera-facing particle.
  irisRing([.428,s*.175,.004],s,.048);
  const gill=(u,k)=>{
   const a=(s>0?0:.5)+s*(.146-.286*u);
   const p=hull(.727+.05*(2*u-1)**2+k,a);
   return [p[0],p[1]*1.015,p[2]]
  };
  path(16,4,t=>gill(t,0),u=>.0034+.0049*sin(PI*u),73);
  path(11,3,t=>gill(t,.026),.0028,76);
  path(16,4,u=>[.602+.076*u,s*(.046-.044*u),-.087-.055*sin(PI*u)],.011,76);
  if(!low)path(23,3,t=>{const v=hull(.035+.64*t,(s>0?0:.5)+s*.023*sin(t*3));v[1]*=1.011;return v},.0024,73)
 }
 rays((u,v)=>[.213-.543*v-.364*u+.107*u*u-.147*sin(3.14*v)*u,
  .008*cos(v*6+4*u),.224-.108*v+.347*pow(1-v,.92)*u+.052*sin(u*3.77)+.042*sin(v*PI)],low?10:20,9);
 for(const s of [-1,1])path(13,4,u=>[.63+.033*cos(TAU*u),.058*cos(TAU*u),-.073+s*.018*sin(TAU*u)],.012,76);
 return shape
}
function skyShoal(a,g,v){
 if(!g.forms.has('auroraKoi')){
  g.prime('auroraKoi',spiritFish(g.low,false));
  g.prime('sailRay',spiritFish(g.low,true))
 }
 const t=a.t;
 for(const flock of a.fliers){
  flock.display=null;
  const {at,dir,wings,id,size,age,side}=flock;
  const n=wings?(g.low?1:2):(g.low?2:3);
  for(let i=0;i<n;i++){
   const k=age*1.09+i*1.56+id*.83;
   const dx=dir[0]*age+3.19*i+.38*sin(k);
   const dy=dir[1]*age+side*(4.03*i+.7*sin(.84*k));
   const q=[at[0]+dx,at[1]+dy,at[2]+1.91*i+1.16*sin(k*.931)+.31*cos(1.51*k)];
   const h=dot(add(q,v.eye,-1),v.dir);
   if(h<3.96||h>176)continue;
   const steer=norm([dir[0]+.46*cos(k),dir[1]+side*.832*cos(.84*k),1.19*cos(k*.931)-.37*sin(1.51*k)]);
   const R=norm(cross([0,0,1],steer)),U=norm(cross(steer,R));
   const bank=sin(k*.89)*(wings?.32:.174)+side*.055;
   const right=add(R.map(x=>x*cos(bank)),U,sin(bank));
   const top=cross(steer,right);
   const color=wings?(i?iris:[.27,.56,1.24]):i===2?[.089,.684,1.063]:[.025,.863,.95];
   const s=size*(i===0?1:.47+.13*i)*smooth(3.96,5.92,h)*smooth(0,.62,age)*(1-smooth(8.41,11.27,age));
   if(s<.046)continue;
   g.put(wings?'sailRay':'auroraKoi',q,s,color,wings?77:71,[...steer,...right,...top]);
   if(i===0){flock.display=q;flock.into=steer;flock.width=s}
  }
 }
}

// Events in the same surface coordinates as the moving water. No collisions,
// aim targets or save flags are created by these atmospheric effects.
const flareWhite=[1.27,1.17,.97],rose=[1.32,.094,.55],blueIce=[.095,.59,1.41],violet=[.72,.15,1.38];
const mistTints=[aqua,rose,violet,gold,blueIce];
const skyZ=[0,0,1],skyY=[0,1,0];
function skyMist(a,f,v){
 const t=a.t,lo=a.low;
 for(const m of a.fliers){
  const at=m.display;if(!at)continue;
  const c=m.wings?iris:aqua,r=m.width;
  f.spot(at,r*1.62,c,.091,r*.76);
  const side=norm(cross(skyZ,m.into));
  for(let i=0;i<(lo?10:23);i++){
   const k=i*1.469+m.id*41,u=(t*.47+seed(k))%1;
   const q=offset(at,m.into,side,skyZ,-r*(.54+u*(1.6+seed(k+2))),r*.62*(seed(k+5)-.5),r*(seed(k+3)-.47+.32*u));
   f.spot(q,r*(.012+.027*seed(k+7)),i%3?c:pearl,.87*sin(PI*u))
  }
 }
 for(const event of a.comets)meteor(event,t,f,lo);
 const hot=a.thrill;
 if(a.streaks.length>1){
  for(let i=1;i<a.streaks.length;i++){
   const prev=a.streaks[i-1],p=a.streaks[i];
   if(p.t-prev.t>.071)continue;
   const d=sat(1-(t-p.t)/.486)*smooth(.12,1.62,p.air),w=.012+.071*d;
   if(d<.012)continue;
   for(const lane of ['l','r']){
    const c=lane==='l'?aqua:rose;
    f.line(p[lane],prev[lane],w*3.4,c,.247*d);
    f.line(p[lane],prev[lane],w,c,d*.81);
    if(!lo)f.line(p[lane],prev[lane],w*.35,flareWhite,.87*d)
   }
  }
 }
 if(hot>.042){
  const {ahead,side,up}=a.deckFrame;
  const color=a.p.isLyra?rose:aqua;
  for(let i=0;i<(lo?13:26);i++){
   const ph=seed(i+2.35)*TAU,h=(t*3.72+seed(i+22))%1;
   const R=2.6+seed(i*.31+.5)*2.4;
   const q=offset(a.pivot,ahead,side,up,19-h*26,R*cos(ph),1.33+R*sin(ph));
   f.line(q,add(q,ahead,2.19+1.49*seed(i+4)),.017,sin(ph)>0?color:pearl,hot*sin(PI*h)*.58,.001)
  }
  if(a.leap)f.spot(add(a.p.position,ahead,-1.21),.48*hot,color,.51)
 }
 if(a.landed&&t-a.landed.at<1.24){
  const d=a.landed,h=t-d.at;
  const b=frame(d.x,d.u,t),radius=.58+(1+1.33*d.power)*6.24*h;
  f.loop(add(b.center,b.up,.142),radius,b.ahead,b.side,.049,pearl,.26*sat(1-h),0,TAU,.078,lo?27:61);
  for(let i=0;i<(lo?32:74);i++){
   const q=seed(i+10)*TAU,j=h/(.68+.532*seed(i+30));
   if(j>1)continue;
   const dir=add(b.side.map(n=>n*cos(q)),b.ahead,sin(q));
   const rise=(1.4+d.power*3.62)*4*j*(1-j)*(.42+.62*seed(i+24));
   const base=add(b.center,dir,.42+(2.2+seed(i)*3.4)*h);
   const tip=add(base,b.up,rise+.082);
   const tint=i%5?pearl:mistTints[(i+2)%5];
   f.line(tip,add(tip,dir,-.087),.019,tint,.36*(1-j),.004);
   f.spot(tip,.029+.041*seed(i+1),tint,.51*(1-j))
  }
 }
 // Iridescent whitecaps sketch both launch shoulders without new textures.
 for(const peak of [-129,225]){
  const range=abs(a.u-peak);
  if(range>202)continue;
  const near=range<63;
  const count=lo?(near?29:13):(near?58:22);
  const spacing=156/count,pad=floor((a.x-6)/spacing);
  for(let i=0;i<count;i++){
   const j=i+pad,s=.45+.55*seed(j+7);
   const x=(j+.14+.72*seed(j+27))*spacing;
   if(x<a.x-6)continue;
   const top=water(x,peak+1.91*sin(x*.29+t),t),r=(.6+.0021*(x-a.x))*s;
   top[2]+=.26+.19*cos(x*.675+t);
   f.spot(top,2.71*r,j%3?pearl:iris,.37*(1-smooth(121,147,x-a.x)),r*.61)
  }
 }
}
function meteor(m,t,f,lo){
 const {x,u,age:h,scale:s,side:sign,k}=m;
 const c=water(x,u,t),one=mistTints[(k+1)%5],two=mistTints[(k+4)%5];
 const path=d=>[x+(.38*d+.059*d*d)*81*s,c[1]-sign*29*s*d,c[2]+s*(99*d-7.4*d*d)];
 if(h<0){
  const fade=smooth(-1.89,-1.23,h);
  if(fade<.001)return;
  const head=path(-h),n=lo?12:22;
  f.spot(head,12.8*s,one,.37*fade);
  f.spot(head,5.29*s,two,.75*fade);
  f.spot(head,2.42*s,flareWhite,1.17*fade);
  f.spot(head,12*s,flareWhite,.66*fade,.21*s);
  for(let j=0;j<n;j++){
   const q=j/n,r=(j+1)/n;
   const b=path(-h+q*1.49),e=path(-h+r*1.49);
   const glow=fade*(1-q)**1.41;
   const width=s*(.17+1.21*(1-q));
   f.line(b,e,5.41*width,one,.26*glow);
   f.line(b,e,1.83*width,two,.64*glow);
   f.line(b,e,width*.517,flareWhite,.886*glow);
   const phi=17*q-8*t;
   const w=add(b,[0,cos(phi),sin(phi)],s*(2.15+q*2.94));
   f.line(w,add(w,skyZ,1.13+s*seed(j)*5.81),width*.243,j%2?one:gold,.87*glow,.009)
  }
  return
 }
 // Concentric wake and refracted sky glow stay on the impact location.
 const life=sat(1-h/3.21),wave=1-Math.exp(-1.3*h);
 const burst=Math.exp(-3.16*h);
 f.spot(add(c,skyZ,s),36*s,one,.89*burst,15*s);
 f.spot(add(c,skyZ,2*s),17*s,flareWhite,.93*burst,18*s);
 f.spot(add(c,skyZ,s*1.45),63*s,two,.54*burst,.63*s);
 for(let i=0;i<3;i++){
  const r=s*(3.1+28.8*wave-4.13*i);
  if(r<.1)continue;
  const center=add(c,skyZ,.64+.43*i);
  f.loop(center,r,axis,skyY,(i?.39:.77)*s,i===0?one:i===1?pearl:two,.89*life,0,TAU,.051,lo?27:51);
  f.loop(center,r,axis,skyY,s*2.37,one,.43*life,0,TAU,.051,lo?27:51)
 }
 // Fan of jets, each with its own launch velocity and gravitational return.
 const mists=lo?38:89;
 for(let i=0;i<mists;i++){
  const key=7.3*i+81*k,theta=2.39996*i+k*.752;
  const delay=.24*seed(key+1),len=1.16+1.94*seed(key+2);
  const q=(h-delay)/len;
  if(q<0||q>1)continue;
  const top=s*(6.6+34*seed(key+4))*Math.min(1,len*.44);
  const reach=(11.3+26.5*seed(key+3))*s;
  const hand=[cos(theta),sin(theta),0],point=r=>add(add(c,hand,reach*(r+.021)),skyZ,.19+4*r*(1-r)*top);
  const end=point(q),last=point(max(0,q-(i%4?.087:.23)));
  const alpha=sin(PI*sat(1.18*q))*.91+.09;
  const ink=i%6===0?pearl:i%3===0?two:i%2?one:mistTints[i%5];
  const r=s*(.14+.85*seed(key+.22));
  f.line(last,end,r*1.31,ink,.51*alpha,r*.16);
  f.line(last,end,r*.349,flareWhite,.34*alpha,r*.08);
  f.spot(end,r*1.13,ink,alpha*.67);
  if(!lo)f.spot(end,r*.41,pearl,.58*alpha)
 }
}

// Two curling sheets are peeled from the board rails. Their lower edge
// starts below the meniscus, the torn edge is carried out and aft.
function railSpray(low){
 const g=gridMesh();
 for(const sign of [-1,1])for(let k=0;k<(low?2:3);k++){
  g.grid(low?16:28,low?7:12,(x,y)=>{
   const u=.002+.998*x;
   const lip=.04+pow(u,.78);
   const s=.5+.5*sin(24*u+sign+3.7*k);
   const ripple=.075*sin(y*6.3+.94*k+u*17)*y;
   const w=.312+(.05+.54*u)+y*lip*(.994+.392*k+.16*s+ripple+.12*cos(7*u));
   const h=-.147+y*(1.48+.23*k+.28*s)*lip*(1.87-1.1*y)+.18*y*sin(u*8-k)-.23*u*u;
   return [.37-u*(4.87+.59*k)-y*(.24+1.3*u)+.06*sin(k+.4*x),w*sign,h]
  },79)
 }
 return g
}
// Sheetlets at the throwing edge span adjacent world-space cells. Their
// separate time offsets leave gaps of bare sky between the tongues of foam.
function blownFoam(low){
 const g=gridMesh();
 for(let k=0;k<(low?2:4);k++){
  const q=1.93*k;
  g.grid(low?9:16,low?5:8,(s,d)=>{
   const a=6.52*(s-.5);
   const l=.54+.23*sin(7*s+q)+.17*sin(27*s-2*q)+.11*cos(11*s+3*q);
   const f=d*(.4+1.32*l);
   return [a*(1.+.24*d)+.43*d+.21*cos(2.17*d+q),1.42-.29*k-f*(1.54+.46*k),.63+.29*k+f*(.73-.44*k-3.86*f)]
  },80)
 }
 return g
}
function throwWater(a,g){
 if(!g.forms.has('railSpray')){
  g.prime('railSpray',railSpray(g.low));
  g.prime('blownFoam',blownFoam(g.low))
 }
 const lift=smooth(.04,.39,a.recover);
 const hot=smooth(5,62,a.speed),run=smooth(2.2,12,a.speed);
 const b=a.basis;
 if(!a.leap&&run>.005){
  const base=add(b.center,b.up,.06);
  const scale=[.56+.54*hot,.83+.17*hot,.093+1.16*hot+.41*abs(a.turn)+.53*lift];
  g.put('railSpray',base,scale,[run,hot,.5+.5*a.turn],79,[...b.ahead,...b.side,...b.up])
 }
 if(a.u>189||a.u< -173)return;
 const pitch=g.low?4.7:3.82,first=floor((a.x-53)/pitch),end=floor((a.x+(g.low?122:168))/pitch);
 for(let i=first;i<=end;i++){
  const x=i*pitch,phase=seed(i+.731);
  const energy=smooth(.31,.82,conditions(x,a.t).curl);
  if(energy<.016)continue;
  const q=water(x,44.96+.67*sin(x*.9+a.t),a.t),age=a.t*1.56+phase*TAU;
  const height=.77+.42*phase+.24*sin(age)*sin(.74*i+a.t*.54);
  const weight=energy*(1-smooth(g.low?80:124,g.low?119:164,x-a.x))*smooth(-51,-27,x-a.x);
  const power=height*min(1.45,q[2]/10)*energy;
  g.put('blownFoam',q,[pitch*.281,.76+.415*height,.365+power*.869],
    [weight,.24+.75*phase,phase],80,[1,0,0,0,1,0,0,0,1])
 }
}

// Emit groups of physical droplets from previous board poses. Reuse one
// mesh for every packet. Age and pressure are enough for the vertex
// shader to integrate the ballistic arc, including after a jump.
function sprayBeads(low){
 const g=gridMesh(),n=low?27:68;
 for(let i=0;i<n;i++){
  const scale=.00295+.0109*pow(seed(i+7),3.1);
  const along=.45-seed(i+12.14)*1.61;
  const sign=i%2?1:-1;
  const o=[along,sign*(deckWidth(along)+.018),.01+.021*seed(i)];
  const base=g.v.length;
  g.ellipsoid(o,[scale*1.52,scale,scale*1.14],81,low?3:4,low?4:6);
  // The seed is per drop, not per vertex. Each bead keeps its shape.
  for(let j=base;j<g.v.length;j+=9){
   g.v[j+6]=seed(i+.056);
   g.v[j+7]=seed(i+31.08)
  }
 }
 return g
}
function droplets(a,g){
 if(!g.forms.has('brine'))g.prime('brine',sprayBeads(g.low));
 for(let i=a.trail.length-1;i>=0;i--){
  const p=a.trail[i],age=a.t-p.t;
  if(age>.64)break;
  const b=p.axis;
  if(!b||p.speed<3)continue;
  const speed=sat(p.speed/68);
  const bend=sat(p.bend,-1,1);
  g.put('brine',b.center,1,[age,speed,.5+.5*bend+2*(floor(p.t*119)%64)],81,[...b.ahead,...b.side,...b.up])
 }
}

// A water-entry rim opens radially into separated fingers and collapses.
// The board strike uses the local surface frame. Meteor impacts use the
// same response on the flatter margins, at a larger scale.
function entryCrown(low){
 const g=gridMesh();
 for(let k=0;k<(low?2:3);k++){
  g.grid(low?67:139,low?9:13,(u,v)=>{
   const o=TAU*u,phase=2.37*k;
   const finger=.11+.21*sin(o*7+phase)+.17*cos(o*19-phase)+.11*sin(o*31+phase);
   const peak=.51+.173*cos(o*3+k)+finger;
   const h=v*(peak+.056*cos(v*11+o*9))-v*v*.071;
   const r=.69-.143*k+(.54+.11*k+finger)*v*v+.062*sin(o*11+phase+4*v);
   const a=o+.082*sin(4*v+k);
   return [cos(a)*r,sin(a)*r,h-.048]
  },82)
 }
 return g
}
function impacts(a,g){
 if(!g.forms.has('entryCrown'))g.prime('entryCrown',entryCrown(g.low));
 const d=a.landed;
 if(d&&a.t-d.at<.91){
  const h=a.t-d.at,w=h/.91,b=frame(d.x,d.u,a.t);
  const r=.49+(3.41+1.72*d.power)*w;
  const y=(.51+1.41*d.power)*pow(4*w*(1-w),.716);
  if(y>.011)g.put('entryCrown',b.center,[1.3*r,r,y],[w,.44,.1],82,[...b.ahead,...b.side,...b.up])
 }
 for(const m of a.comets){
  const w=m.age/2.72;
  if(w<=0||w>=1)continue;
  const size=m.scale,r=size*(3.02+31.6*w);
  const y=size*35.26*pow(4*w*(1-w),.83);
  g.put('entryCrown',water(m.x,m.u,a.t),[r,r,y],[w,.91,seed(m.k+2.8)],82,[1,0,0,0,1,0,0,0,1])
 }
}

// Lighting only. Positions are the same moving sources used by the
// particle draw. Amplitudes fade with the trail and impact.
export function waterLights(a){
 const r=a.rings[0];
 let pos=[0,0,0,0],color=[0,0,0],level=0;
 for(const m of a.comets){
  const {x,u,scale:s,age:h,side:sign,k}=m;
  const c=water(x,u,a.t),d=max(0,-h);
  const power=s*(h<0?smooth(-1.89,-1.23,h):Math.exp(-1.97*h));
  if(power>level){
   level=power;
   pos=[x+(.38*d+.059*d*d)*81*s,c[1]-sign*29*s*d,c[2]+s*(2.28+99*d-7.4*d*d),power];
   color=mistTints[(k+1)%5]
  }
 }
 return [...pos,...color,0,...(r?r.at:[0,0,0]),r?r.r:0]
}
