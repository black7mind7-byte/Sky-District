import {Realm,warm,world,seam,galaxyPoint,light,aqua} from './realm.js?build=150';
import {localSpiral} from './cluster.js?build=150';
import {carry,leaveDeck} from './school.js?build=150';
import {shot,ramp} from './cinema.js?build=150';
import {move,speed,len} from './drive.js?build=150';
import {add,forward,basis,sat,angle,mix,ease} from './numbers.js?build=150';
import {spot,up,gold} from './fins.js?build=150';
const {sin,cos,hypot,min,max,atan2}=Math;
export {warm};
const portalSites=[
 seam('dark',[236,112,56]),seam('prism',[432,-96,115]),seam('rewind',[183,-99,-12]),seam('echo',[528,46,-6])
];
const distant={at:[-360,-255,129],r:128,n:[.51,.089,.841],ink:[.069,.782,.841],flame:[.621,.192,1.]};
const size=39.8;
// The support point sits on the dorsal surface at x = .114 in the whale mesh.
function whale(t){
 const phase=2.91+t*.146;
 const at=[97+28*cos(phase),57*sin(phase),-3.8+3.61*sin(.334*t)];
 const vx=-28*.146*sin(phase),vy=57*.146*cos(phase),vz=3.61*.334*cos(.334*t);
 const yaw=atan2(vy,vx),x=.114,u=(.747-x)/1.56;
 const z=.23*.811*Math.sqrt(1-(2*u-1)**2)*(1.26-.85*u+.187*cos(Math.PI*u))-.039*u+.016*cos(2.6*u);
 const seat=add(add(at,forward(yaw),x*size),up,z*size+.058);
 return {at,yaw,seat,vx,vy,vz,rate:.146*28*57/((28*sin(phase))**2+(57*cos(phase))**2)}
}
class Giants extends Realm{
 constructor(s){
  const deck={id:'cetacean',at:whale(0).seat,r:17,name:['Cosmic whale','الحوت الكوني']};
  super(s,'giants',[deck,galaxyPoint],portalSites,[
   world(7,[243,-322,-93],209,[.15,.64,.72]),world(3,[283,275,96],141,[1,.46,.24],1.49),
   world(1,[89,128,-57],23),world(8,[348,121,-67],41,[.95,.102,.298]),world(5,[452,-54,197],49),
   world(4,[-258,187,97],98),world(6,[-189,-213,-136],71)
  ]);
  this.galaxies=[localSpiral,distant];this.deck=deck;this.look=[91,7,.8];
  this.sky.sun=[-.43,-.69,.57];
  this.hull=[{at:[0,0,0],r:8.49},{at:[0,0,0],r:7.65},{at:[0,0,0],r:6.2},{at:[0,0,0],r:5.9}];
  this.saddle={fish:true,cosmic:true,scale:1,height(){return this.hi}};
  this.stars=[[[174,84,-16],9.49,[.29,.61,1]],[[416,43,29],11.8,[1,.42,.069]],[[488,-53,108],8.4,[1,.69,.4]]];
  this.animate(0)
 }
 customMarkers(){return this.aboard||this.rising||this.s.goal===this.deck&&this.range<45||this.s.goal===galaxyPoint&&len(this.p.position,galaxyPoint.at)<30}
 onReset(){
  this.detach(true);this.skyline=false;
  this.s.warn(['Realm of Giants · Fly beside the whale','عالم العمالقة · طر بجانب الحوت'],5.8)
 }
 animate(dt){
  const w=this.animal=whale(this.elapsed),o=this.saddle;
  this.deck.at=w.seat;this.deck.look=add(w.seat,up,2.33);
  this.hull.forEach((b,i)=>b.at=add(w.at,forward(w.yaw),[11,0,-11,-21][i]));
  this.obstacles=this.hull;
  const prev=[o.x,o.y,o.hi];
  [o.x,o.y,o.hi]=w.seat;
  o.yaw=w.yaw;o.c=cos(w.yaw);o.s=sin(w.yaw);o.rate=w.rate;
  o.vx=dt?(o.x-prev[0])/dt:w.vx;o.vy=dt?(o.y-prev[1])/dt:w.vy;o.vz=w.vz;
  this.range=len(this.p.position,w.seat);
  if(!this.aboard&&!this.rising)this.noJets=false
 }
 guide(W){
  if(this.rising)return W('Boarding the whale','الصعود على ظهر الحوت');
  if(this.aboard)return this.low?W('Wing to leap away · Drag to look around','اضغط الجناح للمغادرة · اسحب للنظر حولك'):W('Drag to look around · Space to dismount','اسحب للنظر حولك · المسافة للنزول');
  if(this.s.goal.id==='heart')return this.skyline?this.help(W):W('Fly inside the spiral arms','طر بين أذرع المجرة');
  return this.range<39?W('Ride the whale from the glowing saddle','اركب الحوت عند العلامة المضيئة'):
   W('Approach the whale or select a galactic rift','اقترب من الحوت أو اختر شقًا مجرّيًا')
 }
 hint(W){return this.aboard||this.rising?this.guide(W):super.hint(W)}
 prompt(W){
  if(this.rising)return;
  if(this.aboard)return W('Jump off','انزل');
  if(this.range<39&&this.s.goal===this.deck)return W('Ride whale','اركب الحوت')
 }
 act(){
  if(this.aboard){this.detach();return}
  if(this.range>=39||this.rising||this.s.goal!==this.deck)return;
  const p=this.p;
  this.s.j.io.clear();this.s.note=null;this.s.assist=0;this.s.guided=false;
  this.rising={position:p.position,yaw:p.yaw,at:this.elapsed};
  p.signal('jump')
 }
 onTarget(o){if(o!==this.deck&&(this.aboard||this.rising))this.detach()}
 onDispose(){this.detach(true)}
 input(id,on){
  if(!this.aboard&&!this.rising)return false;
  if(id==='lift'&&on&&this.aboard)this.detach();
  return true
 }
 detach(quiet=false){
  if(!this.aboard&&!this.rising)return;
  const p=this.p;
  leaveDeck(p);p.support=null;p.ground=false;p.state='Flight';this.noJets=false;
  this.aboard=this.rising=null;
  if(quiet)return;
  speed(p,add([p.vx,p.vy,13.5],forward(p.yaw),9.8));p.actor={t:this.elapsed};
  this.s.assist=0;this.s.guided=false;this.s.j.io.clear();
  this.s.warn(['Golden flight restored · Choose a rift','عدت للطيران · اختر شقًا من القائمة'],4);
  p.signal('jump')
 }
 controller(dt){
  const p=this.p,w=this.animal,s=this.s;
  if(this.rising){
   const q=this.rising,k=sat((this.elapsed-q.at)/1.55),h=ramp(0,1,k);
   const pos=spot(q.position,w.seat,h);
   pos[2]+=sin(k*Math.PI)*(9.2+.41*max(0,w.seat[2]-q.position[2]));
   move(p,pos);speed(p,[0,0,0]);p.facing=angle(q.yaw+angle(w.yaw-q.yaw)*h);
   p.yaw=angle(q.yaw+angle(w.yaw+.64-q.yaw)*h);p.pitch=mix(p.pitch,-.24,ease(5,dt));
   p.actor={t:s.life,mount:h,lift:sin(k*Math.PI)};
   if(k===1){
    this.rising=null;this.aboard={at:this.elapsed};
    p.support=this.saddle;p.ground=true;p.anchor=[0,0,w.yaw];p.state='Idle';
    this.noJets=true;s.speed=.21;p.signal('anchor')
   }
   return true
  }
  if(this.aboard){
   const age=this.elapsed-this.aboard.at;
   carry(p,dt);p.actor={mount:1,t:s.life,brace:.44};
   if(age>1.48&&!this.aboard.confirmed){
    this.aboard.confirmed=true;
    this.unlock(['The giant carries you between worlds','يحملك العملاق بين العوالم'])
   }
   if(age>11)this.detach();
   return true
  }
 }
 view(aspect){
  if(!this.aboard&&!this.rising)return;
  const p=this.p,r=ramp(1.22,.5,aspect);
  const k=this.aboard?ramp(0,2.6,this.elapsed-this.aboard.at):0;
  const look=add(p.position,up,.94-k*.68);
  const pitch=sat(p.pitch,-1.26,-.11);
  const eye=add(look,forward(p.yaw,pitch),-(8.9+11.2*k+r*(4+4*k)));
  return shot(eye,look,59+15*r,0,aspect)
 }
 advance(dt,prev,q,d){
  if(this.s.goal.id==='heart'&&d<4&&!this.skyline){
   this.skyline=true;this.s.warn(['Inside the spiral · Select any turquoise rift','داخل المجرة · اختر أحد الشقوق الفيروزية'],6.6);this.p.signal('attune')
  }
 }
 render(g,v,vp,lens,t){
  const w=this.animal;
  g.put('whale',w.at,size,'3881b2',0,basis(w.yaw,0,0));
  if(len(v.eye,w.at)<187)g.put('halo',w.seat,[2.91,2.07,2.4],'ffe099',1,basis(w.yaw,0,0));
  for(let [o,r,c] of this.stars){
   g.put('oval',o,r*.53,c,1);
   for(let j=0;j<3;j++){
    const a=this.elapsed*(.173-.043*j)+2.34*j,h=r*(1.17+.77*j);
    const body=add(o,[cos(a),sin(a),.25*sin(a+j)],h);
    g.put('oval',body,r*(.076+.052*j),['af92a4','679dc1','dea161'][j],j===2?0:3);
    if(!this.low||j===2)g.put('halo',body,[1.96,1.96,.69],'ffc086',1,basis(a,.218,0))
   }
  }
 }
 lights(f,v,t){
  const w=this.animal;
  for(let [o,r,c] of this.stars)light(f,o,r*2.8,c,t);
  const d=len(localSpiral.at,v.eye);
  if(d>25)light(f,localSpiral.at,min(17,d*.116),[1,.61,.26],t);
  const right=forward(w.yaw+Math.PI/2);
  for(let side of [-1,1])for(let k=0;k<(this.low?32:62);k++){
   const u=(k*.618+this.elapsed*.16)%1;
   const origin=whale(this.elapsed-u*6.4);
   let a=add(origin.at,forward(origin.yaw),-19-18*u);
   a=add(a,forward(origin.yaw+Math.PI/2),side*(5+u*(1+8*sin(k)))+1.21*sin(9*u));
   f.spot(add(a,up,(2+5*u)*sin(k*123.7+this.elapsed*.42)),(.16+.47*u),k%5?aqua:gold,.93*(1-u))
  }
 }
}
export function enter(s){new Giants(s).start()}
