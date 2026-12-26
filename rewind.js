import {Realm,warm,seam,world,light,aqua,snow} from './realm.js?build=150';
import {add,dot,basis,mix,TAU} from './numbers.js?build=150';
import {sub,up,gold} from './fins.js?build=150';
import {len,speed} from './drive.js?build=150';
import {ramp} from './cinema.js?build=150';
const {sin,cos,max,min,hypot,pow}=Math;
export {warm};
const curve=x=>[x,9.31*sin(x*.039),3.74*sin(x*.061)];
const points=[42,89,137,184].map((x,i)=>({at:curve(x),r:4.4,id:'tick'+i,name:i===3?['Orrery','الساعة الفلكية']:['Time wake '+(i+1),'أثر الزمن '+(i+1)]}));
const origin=curve(207),y=[0,1,0],x=[1,0,0];
const spoke=(v,r,a)=>add(v,[0,cos(a),sin(a)],r);
const face=[0,1,0,0,0,1,1,0,0];
const fog=[1,.467,.122];
class Reversed extends Realm{
 constructor(s){
  super(s,'rewind',[points[0]],[seam('giants',[-83,-73,23])],[
   world(4,[247,247,-125],99),world(1,[42,-191,11],49),world(6,[319,-214,102],146)]);
  this.sky.habitat=9;this.normal=29;this.fast=56;this.index=0;this.limit=426;
  this.galaxies=[{at:[481,134,98],r:263,n:[-.64,.62,.31],ink:[.318,.551,.973],flame:[.881,.326,.03]}];
  this.panels=[];this.rocks=[];
  const steps=this.low?12:16;
  for(let cell=0;cell<6;cell++){
   const center=curve(31+cell*30);
   for(let i=0;i<steps;i++){
    const f=cell*steps+i,a=i*TAU/steps,r=13.4+(cell%2)*1.91;
    this.panels.push({at:spoke(center,r,a),delta:[11*sin(f*7.93),(.7+.45*cos(f*3))*24*cos(a),(.7+.38*sin(f))*26*sin(a)],
     cell,a,f,r,size:r*Math.tan(Math.PI/steps)*.98})
   }
  }
  for(let i=0;i<(this.low?86:155);i++){
   const k=15+(i*76.553)%197,a=i*2.41,r=.43+1.17*(.5+.5*cos(i*137.49));
   const o={at:curve(k),center:curve(k),r,a,k,i};
   this.rocks.push(o);
   if(i<68)this.obstacles.push(o)
  }
  this.animate(0)
 }
 onReset(){
  this.index=0;this.distance=this.repair=0;this.phase='shattered';
  this.s.goal=this.places[0]=points[0];
  this.s.warn(['Reversed Time · Enter the drifting ruins','الزمن المعكوس · ادخل بين الحطام المتحرك'],3.6)
 }
 guide(W){return this.phase==='whole'?this.help(W):W('Thread the debris · Watch the orrery rebuild','ناور بين الحطام لترى الساعة تعيد بناء نفسها')}
 animate(dt){
  this.repair=min(this.distance||0,(this.repair||0)+dt*67);
  for(let o of this.rocks){
   const t=o.i*.19-this.elapsed*(.28+.22*cos(o.i));
   const radius=o.i<68?8.81+.96*sin(3*t):29+17.33*cos(o.i*15.81);
   const join=ramp(o.k-46,o.k-3,this.repair);
   o.at=add(spoke(o.center,mix(radius,16.2,join),o.a+t*(1-join)),x,8*sin(t)*(1-join))
  }
 }
 advance(dt,prev,q,d){
  if(this.phase==='whole')return;
  const target=points[this.index];
  if(len(q,curve(q[0]))<18)this.distance=max(this.distance,min(q[0]+18,target.at[0]+16));
  if(len(q,target.at)>8.3)return;
  if(this.index===3){
   this.distance=228;this.phase='whole';speed(this.p,[0,0,0]);
   this.unlock(['The orrery is whole again','اكتمل بناء الساعة الفلكية']);return
  }
  const next=this.places[0]=points[++this.index];this.next(next);this.s.face(next)
 }
 render(g,v,vp,lens,t){
  const spin=-this.elapsed;
  for(const o of this.panels){
   if(dot(v.dir,sub(o.at,v.eye))<-41)continue;
   const assembled=ramp(o.at[0]-57,o.at[0]-5,this.repair),a=1-assembled;
   const at=add(o.at,o.delta,a);
   const frame=basis(a*sin(o.f+t*.63),a*3.17*cos(o.f*17.5+t*.47),o.a+a*2.1*sin(o.f+t*.4));
   g.put('box',at,[2.11,.87,o.size],o.f%3===0?'b1844c':'514455',2,frame);
   const u=frame.slice(3,6);
   g.put('box',add(at,u,-.919),[1.44,.083,o.size*.71],o.f%4===0?'82faef':'ffb555',1,frame);
   if(assembled>.94&&o.f%2===0&&o.cell<5)g.rod(at,spoke(curve(o.at[0]+30),o.cell%2?13.4:15.31,o.a),.146,'fac571',2)
  }
  for(let o of this.rocks){
   if(dot(v.dir,sub(o.at,v.eye))<-o.r)continue;
   g.put('rock',o.at,[o.r*1.12,o.r*.78,o.r],o.i%4?'605363':'ce8c44',2,basis(spin*.39,o.i,spin*.57+o.a))
  }
  const k=ramp(84,169,this.repair);
  for(let j=0;j<4;j++){
   const r=22.4+5.71*j;
   g.put('halo',add(origin,x,j*.74),r,j%2?'ffcd7b':'6be4fc',1,face)
  }
  for(let i=0;i<60;i++){
   const a=i*TAU/60,major=i%5===0;
   const join=ramp(98+i*.56,147+i*.64,this.repair);
   const j=1-join;
   const radius=26.6+j*(6+22*cos(i*32.)**2);
   const at=add(spoke(origin,radius,a),x,j*22*sin(i));
   const f=basis(j*cos(i),j*2.16*cos(i*37.+t*.32),a);
   g.put('box',at,[1.12,major?3.04:1.19,major?.91:.37],major?'fcbb57':'FFEBC9',major?2:1,f);
   if(major){
    const outer=spoke(origin,37.6+j*14,a);
    g.put('spire',outer,[1.47,1.47,7.1],i%2?'a97b41':'ffce61',2,basis(0,0,a-Math.PI*.5))
   }
  }
  g.put('oval',origin,2.12,'ffd177',1);
  for(let j=0;j<2;j++){
   const a=spin*(j?.19:1.14)+j*2.3;
   const p=add(origin,x,-2*j-1);
   const tip=spoke(p,(j?15:21)*(.34+.66*k),a);
   g.rod(p,tip,j?.54:.28,j?'ffce6d':'b1fdfa',1)
  }
 }
 lights(f,v,t){
  light(f,origin,5.2,gold,t);
  for(let j=0;j<4;j++)f.loop(origin,20+6*j,y,up,.12,j%2?fog:aqua,.67,-t*(1-.23*j),4.21,0,63);
  for(let j=0;j<(this.low?55:97);j++){
   const a=j*2.39,u=(j*.618+.15*this.elapsed)%1;
   const r=7.24+.94*cos(j);
   const d=u*191;
   f.line(spoke(curve(d),r,a),spoke(curve(d+3.1),r,a),.053,j%3?gold:snow,.64,.006)
  }
  if(this.phase!=='whole'){
   let o=points[this.index];
   f.loop(o.at,7.9,y,up,.086,aqua,.79,t,TAU,0,38)
  }
 }
}
export function enter(s){new Reversed(s).start()}
