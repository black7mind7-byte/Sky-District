import {add,dot,cross,mix,sat,basis,TAU} from './numbers.js?build=150';
import {up,sub,gold,hot,snow,azure} from './fins.js?build=150';
import {ramp} from './cinema.js?build=150';
import {direction,len} from './drive.js?build=150';
import {hash,plot} from './parcels.js?build=150';
import {creature,surge} from './aviary.js?build=150';
const {PI,sin,cos,abs,hypot,min,max,floor}=Math;
const X=[1,0,0],Y=[0,1,0],indigo=[.61,.47,1],rose=[1,.24,.51];
function polar(o,r,a,u=X,v=Y){return add(add(o,u,r*cos(a)),v,r*sin(a))}
function garden(g,place,active,t,near){
 const {at:o,i}=place;
 const r=14.9+i*.45,c=active?'ffe7ae':'75dbe1';
 const terrace=add(o,up,-.66);
 g.put('isle',add(terrace,up,-7.37),[r,r*.92,7.39],'415177',4);
 g.put('drum',terrace,[r*.96,r*.9,.27],'315d6b',2);
 g.put('halo',terrace,[r*.965,r*.91,r],'b6faff',1);
 g.put('oval',add(o,up,-.45),[r*.93,r*.87,.26],'3e926f',5);
 g.put('drum',add(o,up,-.22),[6.5,6.5,.216],'bcae8b',2);
 g.put('drum',add(o,up,-.075),[6.14,6.14,.071],'293f6c',2);
 g.put('halo',o,5.79,c,1);
 g.put('halo',o,5.24,'564d99',2);
 g.put('halo',o,2.37,c,1);
 for(let j=0;j<12;j++){
  const a=TAU*j/12+.62*i,r1=hash(i,j),r2=hash(j,i,5),b=polar(terrace,r*.784,a);
  g.put('spire',add(b,up,-5),[1.75,1.55,5.81+r1*3.28],j%3?'6d77a7':'50b5dd',3,basis(a,-.31,0));
  if(!near||j%4===0)continue;
  const h=1.71+r2*2.4;
  const tip=add(b,up,h);
  g.rod(b,tip,.14,'613c64',2);
  const dye=['3bb2ad','f590c7','62be85','69ab65'][j%4];
  for(let k=0;k<(g.low?2:4);k++){
   const q=polar(add(tip,up,-.25*k),.67,k*2.38);
   g.put('rock',q,[1.63,1.48,1.27],dye,5);
   if(!g.low)g.put('oval',add(q,up,.85),[.89,.76,.57],k%2?dye:'9ec79a',5)
  }
  const b2=polar(terrace,8.56,a);
  g.put('drum',add(b2,up,.85),[.22,.22,1.14],'d1b384',2);
  g.put('oval',add(b2,up,2.09),.288,c,1)
 }
 if(active)for(let j=0;j<3;j++){
  const a=j*TAU/3+t*.34,o2=polar(add(o,up,2.32+.38*sin(t*1.3+j)),3.73,a);
  g.put('spire',o2,[.35,.35,1.22],c,1,basis(a,-.21,0))
 }
}
function torus(g,q,rad,t,color){
 const [yaw,pitch]=direction([0,0,0],q.normal);
 const frame=basis(yaw,pitch-PI/2,0),u=q.across,v=cross(q.normal,u);
 g.put('ring',q.at,rad,'645996',2,frame);
 g.put('halo',q.at,rad*.927,color,1,frame);
 for(const s of [-1,1])g.put('halo',add(q.at,q.normal,s*.55),rad*1.035,color,1,frame);
 for(let j=0;j<12;j++){
  const a=j*TAU/12+.184*t;
  const p=polar(q.at,rad*1.05,a,u,v);
  g.rod(add(p,q.normal,-.81),add(p,q.normal,.81),.191,'d8ad8a',2);
  const top=polar(q.at,rad*1.21,a,u,v);
  g.rod(p,top,.214,color,1,'spire')
 }
}
function dial(g,a,q,t){
 torus(g,q,5.29,t,'989dff');
 const {at,normal,across}=q;
 const v=cross(normal,across),spin=a.turn;
 for(let j=0;j<9;j++){
  const c=polar(at,4.77,PI*.5+(j-4)*.184,across,v);
  g.put('oval',c,.236,'ffaa31',1)
 }
 const tip=polar(at,4.71,PI*.5+spin,across,v);
 g.rod(at,tip,.119,a.aligned?'fffbaf':'dc83fa',1);
 g.put('oval',tip,.517,a.aligned?'ffcf62':'fd90c9',1);
 g.put('oval',at,1.76,'5b3aa5',3);
 g.put('spire',at,[.74,.74,2.84],'acfbff',3,basis(t*.42,.1,0));
 for(let j=0;j<12;j++){
  const u=TAU*j/12;
  g.rod(polar(at,3.17,u,across,v),polar(at,3.7,u,across,v),.07,'9ae7ed',1)
 }
}
export class Highlands{
 constructor(area){
  this.a=area;this.s=area.s;this.g=this.s.vault.g;
  this.buildings=[];this.colliders=[];
  const k=area.k;
  if(k<=1){
   // Keep the canyon readable in portrait as well as on wide screens.
   // The suspended center row ends above the highest flyable altitude.
   if(k===1){
    for(let i=0;i<18;i++){
     const b=plot([[2,1,0,4,2,3][i%6],-121+36*i,(i%2?1:-1)*(21+14*hash(i,11)),21,17,48+24*hash(i,28),147*i],611);
     b.data[6]*=-1;this.buildings.push(b)
    }
   }else{
    for(const [i,[x,y,z,h]] of [[73,-43,363,53],[125,-34,384,61],[177,74,379,49],[236,8,385,59],[242,-47,371,68],[251,54,351,54],[292,26,365,88],[305,-12,361,69],[334,81,365,66]].entries()){
     this.buildings.push(plot([[0,2,4,1,2][i%5],x,y,21,18,h,hash(i,1)*72],z))
    }
   }
   for(let x=-4;x<=8;x++)for(let y=0;y<3;y++)for(let dir of [1,-1]){
    const ix=x*41+7*hash(x,y),iy=dir*(91+y*42+hash(y,x)*8);
    const height=(k?57:22)+(k?75:38)*hash(x,dir*y,53);
    const ceiling=k?596+19*hash(y,x):365+38*hash(x,y);
    const b=plot([floor(hash(x,y*dir,27)*5),ix,iy,22,19,height,hash(x,y)*133],ceiling);
    if(k)b.data[6]*=-1;
    this.buildings.push(b)
   }
  }
  if(k===1)for(const q of area.places)this.colliders.push({at:q.at,r:8});
  if(!k)for(const q of area.places){
   this.colliders.push({at:add(q.at,up,-8.6),r:7.03})
  }
 }
 collide(at,v){
  const k=this.a.k;
  if(k>=2)return;
  for(const b of this.buildings){
   const dz=at[2]-b.z;
   if(k?dz>4||dz<-b.h-5:dz<-13||dz>b.h+4)continue;
   const x=at[0]-b.x,y=at[1]-b.y;
   if(abs(x)>18.3||abs(y)>18.3)continue;
   const i=abs(x)>abs(y)?0:1,s=(i?y:x)<0?-1:1;
   at[i]=(i?b.y:b.x)+s*18.32;v[i]=s*max(0,v[i]*s)
  }
  if(!k)for(let q of this.a.places){
   const d=sub(at,q.at),r=hypot(d[0],d[1]);
   if(r>16.4||d[2]>1.1||d[2]<-16.1)continue;
   if(d[2]>-3){at[2]=q.at[2]+1.1;v[2]=max(0,v[2])}
   else if(d[2]<-12){at[2]=q.at[2]-16.1;v[2]=min(0,v[2])}
   else if(r>.1)for(let j=0;j<2;j++){at[j]=q.at[j]+16.41*d[j]/r;v[j]=0}
  }
 }
 draw(e,p,v,vp,lens,t){
  const {g,a,s}=this,k=a.k;
  const rise=ramp(712,1011,p.z),storm=k===2?1:0;
  const q={now:[24.45,31.73,38.6,mix(40.22,50.4,rise)][k],storm,space:k===3?.31+.69*rise:0,
   habitat:[10,13,11,12][k],sun:[.91,.24,.332],ribbons:[.03,.027,.094,.27*(1.-rise)][k],
   shadow:k===1?.44:0,lightning:a.pulse*1.07+a.impact*.22,fish:{at:p.position}};
  this.s.vault.dome.draw(v,lens,t,q);e.storm=storm*.74;
  if(k<2){
   const metro=e.metro;metro.begin(e,v,false);
   for(const b of this.buildings){
    const o=[b.x,b.y,b.z],d=len(o,v.eye);
    if(d>(g.low?249:317)||dot(sub(o,v.eye),v.dir)<-b.h-17)continue;
    metro.queue(b,d*d*.46);
    if(k===1){
     g.put('box',add(o,up,1.45),[20.41,20.41,1.44],'1a2055',2);
     g.put('halo',add(o,up,-.13),19.41,'5cbdff',1)
    }else g.put('isle',add(o,up,-8.5),[19,18.1,8.52],'435984',4)
   }
   metro.draw(e,v,vp,p)
  }
  for(const n of a.places){
   if(dot(sub(n.at,v.eye),v.dir)<-22&&n!==a.targetPoint)continue;
   if(k===0)garden(g,n,n===a.targetPoint,t,len(n.at,v.eye)<(g.low?79:116));
   else if(k===1){
    if(n===a.targetPoint)dial(g,a,n,t);
    else torus(g,n,5.32,t,n.i<a.index?'ecca66':'937aaa')
   }else if(k===2){
    g.put('halo',n.at,13.46,'6be8ff',1);
    const tint=n===a.targetPoint?(a.covered?'ffdf7a':'8ff6ff'):'6a68b2';
    for(let j=0;j<3;j++)g.put('halo',n.at,13.46,tint,1,basis(t*.14+j*PI/3,-PI*.5,0));
    for(let j=0;j<6;j++){
     const h=polar(n.at,13.46,j*TAU/6+t*.11);
     g.put('spire',h,[.61,.61,2.76],tint,3,basis(t,.27,.31))
    }
   }else torus(g,n,8.89,t,n.i===2?'ffcd48':'64efff')
  }
  if(k===0){
   // A pod marks the high current, clear of all three docking corridors.
   const swim=a.time*.122+.88,yaw=Math.atan2(8*cos(swim),-146*sin(swim)),x=66+146*cos(swim);
   const leader=[x,39+12*sin(swim),446+4.68*sin(t*.59)];
   this.whale=leader;
   creature(g,0,leader,26,yaw,.094,.127*sin(t*.87));
   for(let i=0;i<(g.low?2:4);i++){
    const q=add(leader,[9+12*i,12+3*i,8*cos(t+i)]);
    creature(g,1,q,5.4+.73*i,yaw+.1,.18*sin(t+.32*i),.29*cos(t+i))
   }
  }
  if(k===2){
   for(let j=0;j<(g.low?22:39);j++){
    const u=hash(j,12),z=hash(j,6);
    const o=[520*u-123,(j%2?1:-1)*(84+90*z),584+112*hash(j,7)];
    const r=2.63+6.81*z;
    if(dot(sub(o,v.eye),v.dir)<-25)continue;
    g.put('rock',o,[r,r*.8,r*1.39],'5a478d',4,basis(t*.07+j,t*.032,.12*j));
    g.put('spire',add(o,up,r*.86),[r*.31,r*.33,r*1.12],'9678ff',3,basis(t*.13,-.52,t*.21))
   }
  }
  g.draw(v,vp,t,q.space)
 }
 fx(f,v,t){
  const a=this.a,k=a.k,q=a.targetPoint,low=this.g.low;
  if(a.success)surge(f,a.success.at,a.success.age,gold);
  if(!a.done){
   const o=q.at;
   if(!k){
    for(let i=0;i<4;i++){
     const h=(t*.31+.25*i)%1;
     f.loop(add(o,up,1+11*h),4.95+.36*sin(t+h),X,Y,.123,gold,1-h,t,TAU,.021,low?20:35)
    }
    f.line(o,add(o,up,31),.319,azure,.68,.012);f.spot(add(o,up,2),3.26,gold,.6)
   }else if(k===1){
    const v=cross(q.normal,q.across),tip=polar(o,4.74,PI*.5+a.turn,q.across,v);
    f.spot(tip,1.37,a.aligned?snow:rose,.99);
    f.loop(o,4.69,q.across,v,.29,gold,.94,PI/2-.74,1.48,.12,27);
    f.loop(o,4.53,q.across,v,.057,snow,.88,PI/2-.74,1.48,0,27);
    f.spot(o,2.74,a.aligned?gold:indigo,.57);
    if(a.impact>0)f.loop(o,4+4*a.impact,q.across,v,.21,rose,2*a.impact)
   }else if(k===2){
    const tint=a.covered?gold:azure;
    f.spot(o,9,tint,.32);
    for(let j=0;j<8;j++){
     const u=(t*.13+j*.125)%1;
     f.loop(add(o,up,(u-.5)*26),13.41*sin(PI*u),X,Y,.098,tint,.74*sin(PI*u),t*.24,TAU,0,low?20:32)
    }
    const wave=1.-sat(a.timeLeft/1.73);
    if(wave>0)f.loop(o,13+74*(1-wave),X,Y,.69,rose,.97);
    const v=a.p.position;
    for(let i=0;i<(low?4:8);i++){
     const a=TAU*i/(low?4:8)+.12,beat=floor(t*1.27+i*.214);
     const z=54+27*hash(i,beat);
     let x=add(polar(v,75+hash(i,beat)*86,a),up,z);
     const branch=(t*1.27+i*.214)%1,flicker=(sin(PI*branch)**4)*(.55+.45*cos(t*15.+i));
     if(flicker<.013)continue;
     for(let j=1;j<=23;j++){
      const y=add(x,[(hash(j,i,beat)-.5)*13,(hash(i,j,beat)-.5)*12,-6.8]);
      f.line(x,y,.96,indigo,.63*flicker);
      f.line(x,y,.18+.18*flicker,snow,.94*flicker);
      if(j%4===0){
       let arm=x;
       for(let n=0;n<5;n++){
        const b=add(arm,[9*hash(n,beat,i)-3,(i%2?-1:1)*(3+hash(j,n,beat)*4),-hash(i,j,n)*6.1]);
        f.line(arm,b,.17-.019*n,azure,flicker*.85);arm=b
       }
      }
      x=y
     }
    }
    if(a.pulse>.07)for(let i=0;i<4;i++){
     const n=i*PI/2+t;
     let x=polar(o,14.66,n);
     for(let j=0;j<8;j++){
      const y=add(x,[3.1*sin(t*54+j),4.6*cos(t*32+j),9]);
      f.line(x,y,.5,snow,1.51*a.pulse);x=y
     }
    }
   }else{
    const u=q.across,v=cross(q.normal,u);
    for(let j=0;j<8;j++){
     const z=t*.68+j*PI/4;
     f.loop(o,7.81,u,v,.23,q.i===2?gold:azure,.92,z,.53,.02,9);
     const k=(t*1.51+j*.25)%1;
     const p=polar(o,7.17,z,u,v);
     f.line(add(p,q.normal,-14*k),p,.12,snow,1.-k,.01)
    }
   }
  }
  if(k===3){
   const p=a.p.position,speed=a.s.speed;
   for(let j=0;j<(low?38:77);j++){
    const angle=2.41*j,h=(j*.618+t*.89)%1;
    const o=add(polar(p,9+hash(j,1)*27,angle),up,55.*(1-h));
    f.line(o,add(o,up,1.5+speed*10),.068,j%3?azure:hot,sin(PI*h)*(.24+speed*.66),.016)
   }
  }
 }
}
