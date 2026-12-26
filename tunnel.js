// A curved tube with a fixed metric wall. Sparks, pilot and obstacles share
// the same coordinate frame. The current carries everyone to the far edge.
import {add,basis,sat,ease,mix,TAU} from './numbers.js?build=150';
import {up,sub,gold,hot} from './fins.js?build=150';
import {rest,pilot,speed,move,direction} from './drive.js?build=150';
import {shot,ramp} from './cinema.js?build=150';
const {sin,cos,hypot,max,min,abs}=Math;
const shell=`#version 300 es
uniform mat4 vp;
uniform float slab,columns,clock;
out vec3 coord;
out float axis;
void main(){
 int id=gl_VertexID/6,k=gl_VertexID%6;
 // Avoid a reciprocal rounded down at the last column of non-power-of-two rows.
 int count=int(columns),row=id/count;
 vec2 st=vec2(id-row*count,row);
 st+=vec2(k==1||k==2||k==4?1.:0.,k==2||k==4||k==5?1.:0.);
 float a=(st.x==columns?0.:st.x)*6.2831853/columns,x=slab+st.y*2.;
 vec2 c=vec2(cos(a),sin(a));
 float radius=12.71+.43*sin(x*.34+clock*1.6)+.77*sin(3.*a+x*.153-clock)+.47*sin(a*11.+x*.02);
 vec3 z=vec3(x,3.71*sin(x*.036)+1.9*cos(x*.072),2.8*sin(x*.053));
 gl_Position=vp*vec4(z+vec3(0.,radius*c),1.);
 coord=vec3(x,c);axis=x-slab;
}`;
const stream=`#version 300 es
precision highp float;
precision highp sampler3D;
in vec3 coord;
in float axis;
out vec4 color;
uniform sampler3D storm;
uniform float clock,charge,hit,home;
mat2 spin(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
float streak(float x,float n){return pow(max(.0,.5+.5*cos(x)),n);}
void main(){
 float x=coord.x;
 vec2 side=normalize(coord.yz);
 vec2 p=spin(x*.027+clock*.56)*side;
 vec4 a=textureLod(storm,vec3(p*.42,x*.009-clock*.092),0.);
 vec2 q=spin(x*.041+clock*.27+.22*a.g)*side;
 vec4 b=textureLod(storm,vec3(q*1.66,x*.027-clock*.036)+a.rgb*.161,0.);
 vec4 grain=textureLod(storm,vec3(q*3.8,x*.088)+b.grb*.29,0.);
 float field=dot(a,vec4(.28,.146,.077,.041))+dot(b,vec4(.211,.15,.062,.033));
 float ridge=abs(field-.562);
 float torsion=atan(p.y,p.x);
 float strand=streak(11.*torsion+.63*b.r+2.9*a.g,31.);
 float filaments=streak(73.*torsion+2.*a.b,5.)*(.61+.39*cos(x*.14+5.*clock));
 float arcs=streak(x*.59+clock*3.+3.*torsion+1.6*b.g,37.);
 float veins=exp(-ridge*75.);
 float vapor=smoothstep(.37,.73,field)*(.55+.89*grain.r);
 float flow=.5+.5*sin(torsion*3.+x*.053+field*3.75);
 vec3 night=mix(vec3(.016,.004,.088),vec3(.024,.082,.171),home);
 vec3 cool=mix(vec3(.104,.461,1.1),vec3(.69,.89,1.),home);
 vec3 warm=mix(vec3(.632,.041,.954),vec3(1.,.487,.062),home);
 vec3 silk=mix(cool,warm,flow);
 silk=mix(silk,vec3(1.,.18,.175),hit*.54);
 vec3 c=night+silk*(.61*vapor+.211*grain.g+.197*veins+.61*arcs*vapor+.21*filaments);
 c+=cool*(.34+.69*grain.r)*strand+(.055+.3*filaments)*veins+pow(grain.b,13.);
 c+=vec3(1.,.57,.22)*charge*(.51*strand+arcs*.19);
 c+=vec3(.8,.66,.98)*smoothstep(73.,235.,axis)*.36;
 if(home>.5){
  float leaf=streak(6.*torsion+3.*sin(x*.108+clock*1.39)+grain.r,12.);
  float loops=streak(x*.357-2.1*sin(6.*torsion+clock*.7)+clock*.9,17.);
  vec3 gold=vec3(1.,.684,.178),salt=vec3(1.,.991,.937);
  float rivers=.54+.46*cos(torsion*4.+1.93*a.g+x*.016);
  float lace=streak(48.*torsion+.39*x+4.7*a.g+2.7*b.b,28.);
  c=mix(vec3(.046,.021,.087),vec3(.019,.112,.146),.5+.5*sin(3.*torsion+4.*a.b));
  c+=mix(gold,salt,.42*flow)*(.17*filaments+.042*grain.g+.138*veins+.6*vapor)*rivers;
  c+=salt*(.31*strand+.257*loops+.72*pow(grain.r,12.)+.39*lace)*(.3+rivers);
  c+=gold*(.46*arcs*vapor+leaf*.419+.28*strand);
  c+=salt*smoothstep(38.,192.,axis)*.47;
 }
 color=vec4(c/(1.+.79*max(.0,max(max(c.r,c.g),c.b)-1.)),1.);
}`;
export const curve=(x,y=0,z=0)=>[x,3.71*sin(x*.036)+1.9*cos(x*.072)+y,2.8*sin(x*.053)+z];
const blue=[.16,.88,1],snow=[.86,1,1],danger=[1,.21,.13];
export function warm(s){
 const e=s.engine;
 return s.vault.tube??=e.program(e.gl,shell,stream,false,true)
}
export function enter(s){
 const j=s.j;
 if(j.record.index===6&&!j.record.go('OUTBOUND_TRANSIT'))return;
 if(j.record.index!==7)return;
 const tube=new Channel(s);
 s.set(tube,tube.places,[]);
 tube.start()
}
export class Channel{
 constructor(s,home=false){
  this.s=s;this.home=home;
  this.name=home?['HOMEWARD','ممر العودة']:['WORMHOLE','الثقب الدودي'];
  this.id=home?'inbound':'tunnel';
  this.linking=!!s.j.earned&&!home;
  this.hideNav=this.hideExit=!this.linking;this.hideFace=true;
  if(this.linking){
   this.glideOnly=true;
   this.leave=()=>s.cross(()=>{
    if(!s.j.record.withdraw())return;
    s.arrive();s.warn(['Orbit · Collected sparks retained','المدار · احتفظت بالشرارات'],2.87)
   },'#837adf')
  }
  this.length=home?335:476;this.drift=[0,0];this.inputShift=[0,0];
  this.places=[{id:'end',name:this.name,at:curve(this.length)}];
  this.x=0;this.glow=0;this.shock=0;this.count=this.hits=0;
  this.shell=warm(s);
  this.nodes=[];
  if(!home){
   // x is a plane along the spline. Red shards span the same collision
   // envelope as their outer rim. Blue crystals can be missed harmlessly.
   const picks=[[56,0,0],[103,3.8,1.9],[151,3.6,-2.7],[216,-3.2,-1.2],[271,-3.9,3.1],[327,.1,3.9],[389,3.5,.2],[437,-2.2,1]];
   const shards=[[85,-2,-.3],[136,-2.1,.9],[186,.4,-.4],[252,1.53,1.2],[312,2.45,-2],[363,-1.14,1.31],[413,.95,-2.1]];
   for(let hit of [false,true])for(let [x,y,z] of hit?shards:picks)
    this.nodes.push({x,y,z,at:curve(x,y,z),hit,r:hit?2.52:this.linking?2.39:1.91})
  }
 }
 start(){
  const s=this.s,p=s.p;
  rest(p,curve(0,0,-.85));
  p.signal('launchGold');
  this.expansion=s.j.io.stream.prefetch(this.home?'reentry':'giants')
 }
 title(W){return this.linking?W('Gate ','البوابة ')+this.s.j.data.link+'/3':W(...this.name)}
 reset(){this.drift.fill(0);this.inputShift.fill(0)} 
 steer(x,y,touch){
  this.inputShift[0]=sat(this.inputShift[0]+x*(touch?.036:.018),-6.3,6.3);
  this.inputShift[1]=sat(this.inputShift[1]-y*(touch?.036:.018),-6.3,6.3);
  return true
 }
 markers(){return true}
 state(W){return this.home?W('HOME','العودة'):this.shock>0?W('IMPACT','اصطدام'):W('SPARKS ','شرارات ')+this.count}
 help(W){
  if(this.s.j.touch)return W('Use the stick to dodge red shards and collect blue sparks','حرّك العصا لتفادي الشظايا الحمراء وجمع الشرارات الزرقاء');
  return W('WASD to steer · Dodge red shards · Collect blue sparks','حرّك بـ WASD · تفادَ الشظايا الحمراء واجمع الشرارات الزرقاء')
 }
 hint(W){
  if(this.short)return W('Keep your sparks · Try again or return to orbit','الشرارات محفوظة · أعد العبور أو ارجع للمدار');
  if(this.waiting)return this.expansion.error?W('The far side is unavailable. Retry to continue.','تعذّر تحميل جهة الوصول. أعد المحاولة للمتابعة.'):W('Opening the far side…','جارٍ فتح الطرف الآخر…');
  if(this.linking){
   if(this.s.j.data.link===3)return W('Gate charged · Follow the light','اكتمل الشحن · اتبع الضوء');
   return this.s.j.touch?W('Steer with the stick · Collect 3 blue sparks','وجّه بالعصا واجمع ٣ شرارات زرقاء'):W('WASD to steer · Collect 3 blue sparks','استخدم WASD واجمع ٣ شرارات زرقاء')
  }
  return this.s.elapsed<7?this.help(W):''
 }
 button(W){if(this.short)return W('Fly again','أعد العبور');if(this.waiting&&this.expansion.error)return W('Retry','أعد المحاولة')}
 interact(){
  if(this.short){const s=this.s;s.cross(()=>enter(s),'#aeb9ff');return}
  if(this.waiting&&this.expansion.error)this.expansion=this.s.j.io.stream.retry('giants')
 }
 finish(){
  const req=this.expansion,s=this.s;
  if(this.linking&&s.j.data.link<3){
   if(!this.short){this.short=this.waiting=true;s.j.io.clear();this.reset();s.refresh()}
   return
  }
  if(!req.pack){this.waiting=true;return}
  s.cross(()=>req.pack.enter(s),'#e8dcff')
 }
 step(dt){
  const s=this.s,p=s.p,prev=p.position;
  if(this.short){speed(p,[0,0,0]);pilot(s,dt);this.shock=this.glow=0;return}
  this.glow=max(0,this.glow-dt);this.shock=max(0,this.shock-dt);
  let forward=this.waiting?0:33.2+this.glow*4.6-this.shock*22+(p.run?5:0);
  this.x=min(this.length,this.x+forward*dt);
  let [a,b]=this.drift;
  a=mix(a,11.5*p.side,ease(8.4,dt));b=mix(b,11.5*sat(p.walk+(p.climb||p.held?1:0)-(p.dive?1:0),-1,1),ease(8.4,dt));
  this.drift=[a,b];
  const off=this.inputShift;
  off[0]+=a*dt;off[1]+=b*dt;
  let n=hypot(...off),limit=6.68;
  if(n>limit){off[0]*=limit/n;off[1]*=limit/n}
  if(this.expansion?.pack)this.expansion.pack.warm?.(s);
  for(let o of this.nodes){
   if(o.past||this.x<o.x)continue;
   o.past=true;
   if(hypot(off[0]-o.y,off[1]-o.z)>o.r)continue;
   o.collected=s.elapsed;
   if(o.hit){
    this.shock=.85;this.hits++;this.glow=0;
    this.drift=[(off[0]<o.y?-1:1)*13,(off[1]<o.z?-1:1)*10];p.signal('chink')
   }else{
     this.glow=1.64;this.count++;p.signal('anchor');
     if(this.linking&&s.j.data.link<3&&s.j.record.pass('link')){
      s.refresh();if(s.j.data.link===3)p.signal('liberated')
     }
    }
  }
  const at=curve(this.x,off[0],off[1]-.85);
  speed(p,sub(at,prev).map(v=>v/dt));move(p,at);
  const [yaw,pitch]=direction(at,curve(this.x+9,off[0]+a*.27,off[1]+b*.27-.85));
  p.yaw=yaw;p.pitch=pitch;
  pilot(s,dt,36);
  p.coat=[.17*this.glow,1,.93+this.glow*.39];
  if(this.x>=this.length&&!s.flash)this.finish();
 }
 view(aspect){
  const [a,b]=this.inputShift,x=this.x,r=ramp(1.22,.51,aspect);
  const eye=curve(x-7.5-3.6*r,a*.79-.67,b*.81+1.27);
  const target=curve(x+7.4,a*.82,b*.78+.79);
  return shot(eye,target,67+14*r+2.6*this.glow,0,aspect)
 }
 draw(e,p,v,vp,lens,t){
  const gl=e.gl,g=this.s.vault.g,pr=this.shell,u=pr.u,small=this.s.j.touch;
  const columns=small?40:74,rows=small?94:126;
  gl.useProgram(pr.p);gl.bindVertexArray(null);
  gl.uniformMatrix4fv(u.vp,false,vp);gl.uniform1f(u.slab,2*Math.floor(this.x*.5)-16);
  gl.uniform1f(u.columns,columns);gl.uniform1f(u.clock,t);gl.uniform1f(u.charge,this.glow);
  gl.uniform1f(u.hit,this.shock);gl.uniform1f(u.home,+this.home);gl.uniform1i(u.storm,4);
  gl.drawArrays(gl.TRIANGLES,0,6*columns*rows);
  const exit=curve(min(this.length+11,this.x+141));
  g.put('oval',exit,13,this.home?'f2d278':'647de9',1);
  g.put('oval',add(exit,[-9,0,0]),7.3,this.home?'fff6ee':'bccdff',1);
  if(!this.home){
   for(let o of this.nodes){
    if(o.past||o.x>this.x+112)continue;
    if(o.hit){
     g.put('rock',o.at,1.94,'a91b38',18,basis(.19*t,o.x,t*.73));
     for(let j=0;j<6;j++){
      const a=j*TAU/6+t*.73;
      g.put('spire',add(o.at,[0,sin(a),cos(a)],1.37),[.63,.53,1.12],'ff4429',1,basis(0,.08,-a))
     }
    }else g.put('spire',o.at,[.49,.49,.88],'6cffff',1,basis(t*1.88,o.y,t))
   }
  }
  g.draw(v,vp,t)
 }
 fx(f,v,t){
  const y=[0,1,0];
  for(let o of this.nodes){
   if(o.x>this.x+104||o.x<this.x-16)continue;
   const hot=o.hit?danger:blue;
   if(o.collected){
    const a=sat((this.s.elapsed-o.collected)*2.1);
    f.loop(add(this.s.p.position,up,1),.81+3.5*a,y,up,.07,hot,.84*(1-a));
    continue
   }
   if(o.past)continue;
   f.loop(o.at,o.hit||this.linking?o.r:1.37,y,up,o.hit?.085:.049,hot,.87,t,TAU,0,31);
   f.spot(o.at,o.hit?3.8:1.95,hot,o.hit?.38:.7);
   if(!o.hit)f.loop(o.at,1.19,[sin(t*3),cos(t*3),0],up,.057,snow,.92,t,.86*TAU)
  }
  const count=this.s.j.touch?61:119;
  for(let i=0;i<count;i++){
   let x=this.x+((i*.618+t*.074+11)%1)*119-5;
   const a=i*3.671+t*.36,r=9.6+sin(i*31.04)*1.98;
   const point=q=>curve(q,r*cos(a),r*sin(a));
   f.line(point(x),point(x+1.13+4.15*(i%5)/5),.018+.014*(i%3),this.home?gold:i%3?blue:snow,.61,.004)
  }
  for(let x=Math.floor(this.x/32)*32+32;x<=this.x+136;x+=32)
   f.loop(curve(x),10.24,y,up,.061,this.home?hot:[.61,.39,1],.67,t,TAU,.082,64);
  if(this.home){
   for(let x=Math.ceil((this.x+2)/24)*24;x<this.x+103;x+=24){
    const u=curve(x);
    for(let m=0;m<8;m++){
     const start=m*TAU/8-.041*x+.29*t;
     const k=add(u,[0,cos(start),sin(start)],9.53);
     f.spot(k,.47,hot,.87);
     f.loop(u,9.53,y,up,.061,snow,.93,start,.494,0,9);
     f.loop(curve(x+1.6),9.66,y,up,.039,gold,.83,start,.621,0,10)
    }
   }
  }
  if(this.glow>0)f.spot(add(this.s.p.position,up,1.21),1.32,blue,this.glow*.29)
 }
}
