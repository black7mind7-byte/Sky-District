import {Realm,warm,seam,world,light,aqua,rose} from './realm.js?build=150';
import {add,cross,norm,basis,TAU,sat} from './numbers.js?build=150';
import {sub,spot,up} from './fins.js?build=150';
import {len,speed,keepOut,pushing} from './drive.js?build=150';
const {sin,cos,min,max,hypot,pow}=Math;
export {warm};
const abyss={id:'abyss',at:[139,-9,8],r:23,ring:111,kind:1};
const weave={id:'gap',name:['Silk gap','فتحة النسيج'],at:[76,4,3],r:4};
const out={id:'escape',name:['Escape vector','اتجاه الإفلات'],at:[39,103,38],r:6};
const spiders=[[weave.at,66,1.13],[[109,-96,-31],59,-.91],[[177,91,43],72,.83]];
const stars=[[[87,-58,44],7.1],[[207,91,-84],14.9],[[-4,77,-41],9.8],[[-132,-157,86],21]];
const chunks=[[[132,87,-11],26],[[189,-121,91],34],[[-111,65,49],20]];
class Dark extends Realm{
 constructor(s){
  super(s,'dark',[weave,out],[seam('giants',[-99,53,28])],[
   world(7,[-142,-74,-89],48,[.691,.114,.027]),world(7,[287,-49,-126],94,[.518,.11,.161]),
   ...chunks.map(([at,r])=>({...world(7,at,r*1.27),ghost:true})),
   ...stars.map(([at,r])=>({...world(7,at,r*.69),ghost:true}))
  ]);
  this.lenses=[abyss,...this.gates];this.sky.habitat=7;this.normal=31;this.fast=65;this.mood=.61;
  this.galaxies=[{at:[415,84,62],r:267,n:[-.57,-.41,.89],ink:[.791,.073,.017],flame:[1.,.031,.081]}];
  this.phase=0;this.limit=410;
  this.cage=[abyss]
 }
 onReset(){this.phase=0;this.s.warn(['Dark Universe · Find the gap in the silk','الكون المظلم · اخترق الفتحة بين الخيوط'],4)}
 guide(W){
  if(this.phase===1||this.s.goal===out)return W('Fly toward the beacon to escape the pull','طر نحو الإشارة المضيئة للإفلات من الجذب');
  return W('Thread the silk · Turn away from the black hole','اعبر فتحة النسيج وابتعد عن الثقب الأسود')
 }
 prompt(W){
  if(this.pull&&this.s.goal!==out&&!this.s.goal.rift&&!this.s.goal.home)return W('Face escape','اتجاه الإفلات')
 }
 act(){if(this.pull)this.s.face(out)}
 influence(v,dt){
  const p=this.p,d=len(p.position,abyss.at);
  this.pull=d<abyss.ring;
  if(!this.pull)return v;
  const k=sat((abyss.ring-d)/(abyss.ring-abyss.r));
  const n=norm(sub(abyss.at,p.position));
  const brake=p.walk<-.09;
  const drag=brake?1.2:!pushing(p)?22:35;
  return add(add(v,n,dt*drag*k**1.3),cross(up,n),dt*9*k)
 }
 constrain(q,v,dt){
  [q,v]=keepOut(q,v,this.cage,7.82);
  const p=this.p;
  if(len(q,abyss.at)<abyss.r+8.1){
   this.s.warn(['Follow the escape marker · Boost away','وجّه نظرك لعلامة الإفلات واندفع بعيدًا'],3);
   if(!this.s.goal.rift&&!this.s.goal.home)this.s.face(out)
  }
  const a=p.position;
  if((a[0]-76)*(q[0]-76)<=0&&a[0]!==q[0]&&this.s.life>(this.catchEnd||0)){
   const hit=spot(a,q,(76-a[0])/(q[0]-a[0]));
   const dy=hit[1]-4,dz=hit[2]-3,r=hypot(dy,dz);
   if(r>8&&r<62&&!this.s.goal.rift&&!this.s.goal.home){
    v=v.map(x=>x*.38);this.catchEnd=this.s.life+1.82;this.p.signal('snared');
    this.s.warn(['Silk drag · Follow the gap or boost clear','الخيوط تبطئك · اتجه للفتحة أو اندفع للخروج'],2.4)
   }
  }
  return [q,v]
 }
 advance(dt,prev,q,d){
  if(!this.phase&&len(q,weave.at)<7.76){
   this.phase=1;this.next(out);
   this.s.warn(['The hole is pulling you in · Face the escape marker','الثقب يجذبك · وجّه نظرك لعلامة الإفلات'],3.6);
   this.s.face(out)
  }
  if(this.phase===1&&len(q,out.at)<10){
   this.phase=2;this.unlock(['Free of the black hole','أفلتّ من الثقب الأسود']);
   speed(this.p,[0,0,0])
  }
 }
 render(g,v,vp,lens,t){
  for(let [at,r] of stars)g.put('oval',at,r*.62,'ff4b33',1);
  for(let [at,r] of chunks){
   const f=this.low?52:102;
   g.put('oval',at,r*.8,'ff381b',1);
   for(let j=0;j<f;j++){
    const theta=j*2.39996+.063*this.elapsed,z=1.-(j+.5)*2/f,arc=Math.acos(z);
    const n=[cos(theta)*sin(arc),sin(theta)*sin(arc),z];
    const disp=j%11===0?.28+.13*sin(.49*t+j):.037*sin(j*36.1);
    const q=add(at,n,r*(.89+disp));
    const k=(this.low?.265:.2)*r;
    g.put('rock',q,[k,k,k*.79],j%4?'331829':'622338',0,basis(theta,arc,theta*3))
   }
  }
  for(let j=0;j<(this.low?39:96);j++){
   const r=35+(j*17.214%57),a=t*.22*(35/r)+j*2.13;
   const body=add(abyss.at,[r*cos(a),r*sin(a),6*cos(a)+5*sin(j*197)]);
   g.put('rock',body,.339+.93*(.5+.5*sin(j*36.98)),'752138',0,basis(t*.19,j,t*.231))
  }
 }
 lights(f,v,t){
  for(let [at,r] of stars){
   light(f,at,3.13*r,[1,.046,.031],t);f.spot(at,r*1.11,[1,.24,.059],.92);
   f.line(add(at,[1,1,0],-r*2.6),add(at,[1,1,0],r*2.6),.17,[1,.082,.05],.78)
  }
  for(let [at,r,spin] of spiders){
   const n=this.low?13:19,steps=this.low?6:9;
   const point=(i,k)=>{
    const a=i*TAU/n+spin+.047*k;
    const w=7.7+(r-7.7)*(k/steps)**1.56;
    return add(at,[sin(i*17+spin+2*t)*.4+.49*k*sin(a*3),cos(a)*w,sin(a)*w])
   };
   for(let i=0;i<n;i++){
    for(let j=0;j<=steps;j++){
     const q=point(i,j),u=point(i+1,j),v=add(spot(q,u,.5),norm(sub(at,q)),.181*j);
     const shade=j<1?aqua:[.966,.54,.776];
     const width=j<1?.103:.033;
     f.line(q,v,width,shade,.68);f.line(v,u,width,shade,.68);
     if(j)f.line(point(i,j-1),q,.047,[.88,.75,.973],.78);
     if(j%3===0&&i%2===1)f.spot(q,.39,rose,.65)
    }
   }
  }
  if(this.pull||this.phase>0){
   light(f,out.at,3.7,aqua,t);
   f.loop(out.at,7.8,[1,0,0],up,.18,aqua,.9,t,TAU);
  }
 }
}
export function enter(s){new Dark(s).start()}
