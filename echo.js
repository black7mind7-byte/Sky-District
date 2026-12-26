// Parallel Earth uses a reflected instance of the retained neighbourhood. No
// city controller, unlock, interior state, checkpoint or ordinary fish is shared.
import {Realm,warm as warmField,seam,world,aqua,rose} from './realm.js?build=150';
import {add,norm,TAU,mix} from './numbers.js?build=150';
import {up,sub,mountPose,spot} from './fins.js?build=150';
import {speed,len} from './drive.js?build=150';
import {ramp,shot,blendCamera} from './cinema.js?build=150';
import {follow} from './aurum.js?build=150';
import {Wards} from './district.js?build=150';
import {Gilded} from './gilded.js?build=150';
import {skyVS} from './sky.js?build=150';
const {sin,cos,hypot,min,max,abs,atan2}=Math;
const shift=p=>[-p[0],p[1],p[2]];
const crest={id:'night',at:[-24,-18,116],r:5,name:['Dark koi','الكوي الداكن']};
const mirror={id:'twin',at:[15.42,-15.41,82.2],r:1,name:['Your echo','صداك']};
const fracture=`#version 300 es
precision highp float;
uniform sampler2D image;
uniform float clock;
uniform vec2 pixel;
in vec2 uv;
out vec4 color;
void main(){
 float line=sin(uv.y*68.+.85*clock)*.5+.5;
 float drop=smoothstep(.955,.995,line)*pow(.5+.5*cos(7.5*clock+uv.y*81.),4.);
 float edge=smoothstep(.21,.62,length(uv-.5));
 vec2 st=uv+vec2(.014*drop+.0045*sin(uv.y*19.+clock*2.6)*edge,0.);
 vec2 k=vec2((.61+5.*drop+2.1*edge)*pixel.x,0.);
 vec3 col=vec3(texture(image,st-k).r,texture(image,st).g,texture(image,st+k).b);
 float luma=dot(col,vec3(.23,.59,.18));
 vec3 shade=mix(vec3(.021,.006,.052),vec3(.089,.268,.367),smoothstep(.046,.61,luma));
 shade=mix(shade,vec3(.29,.095,.452),smoothstep(.398,.76,luma));
 shade+=vec3(.32,.775,1.)*smoothstep(.49,.946,luma)*.67;
 shade+=vec3(.81,.039,.52)*smoothstep(.021,.591,col.r-col.b*.63)*.94;
 shade+=vec3(.16,.94,.96)*smoothstep(.06,.62,col.g-col.r*.71)*.64;
 shade+=vec3(.21,.47,.63)*drop*.31;
 color=vec4(mix(col*.64,shade,.82)*(1.-.26*edge),1.);
}`;
export function warm(s){
 warmField(s);
 const e=s.engine;
 e.gilded??=new Gilded(e.gl,e.program);
 return s.vault.fracture??=e.program(e.gl,skyVS,fracture,false,true)
}
function parallel(src){
 const ret=Object.create(Object.getPrototypeOf(src)),rows=new Map();
 ret.school={append(){}};ret.dynamic=[];ret.cell=new Map();ret.counter=0;
 // Trace queries de-duplicate using a mutable per-object id. Clone the
 // wrappers and keep their immutable rotation and extent tables.
 for(const [k,list] of src.cell)ret.cell.set(k,list.map(o=>{
  if(!rows.has(o))rows.set(o,{...o,id:-1});
  return rows.get(o)
 }));
 ret.wards=new Wards();ret.wards.eachCloud=()=>{};
 return ret
}
class Parallel extends Realm{
 constructor(s){
  super(s,'echo',[crest],[seam('giants',[89,-93,192],12)],
   [world(0,[242,451,345],156),world(1,[-274,363,297],88)]);
  this.spawn=[-147,-118,261];this.look=[1,-6,60];this.limit=493;
  this.foreground=true;this.fast=73;this.normal=36;this.phase='dusk';this.index=0;
  this.galaxies=[{at:[-71,408,299],r:187,n:[.23,-.48,.871],ink:[.43,.214,.759],flame:[.809,.029,.327]}];
  this.sky.habitat=8;this.sky.sun=[-.69,-.39,.892];
  this.violet=warm(s);this.city=parallel(s.p.city);
  this.buffer=new Float32Array(s.engine.player.uniform.length);
  this.suit=Float32Array.from(s.engine.suit,(v,i)=>{
   const luminous=s.engine.suit[Math.floor(i/4)*4+3]>0;
   return i%4===3?(luminous?1.45:0):(luminous?[.85,.055,.67]:[.07,.651,.932])[i%4]*(luminous?1.:.11+.76*v)
  });
  this.koi=[]
 }
 onReset(){
  this.duet=0;this.focus=false;this.phase='dusk';this.index=0;this.found=1e12;this.s.goal=this.places[0]=crest;
  this.s.warn(['Parallel Earth · Follow the dark koi','الأرض الموازية · اتبع سمك الكوي الداكن'],4.7)
 }
 guide(W){
  if(!this.index)return W('Descend into the silent district','اهبط نحو الحي الصامت');
  return this.phase==='mirror'?W('Your echo mirrors every move · Choose a rift to leave','صداك يقلّد حركاتك · اختر شقًا للمغادرة'):W('Approach the echo above the tower','اقترب من صداك فوق البرج')
 }
 steer(){this.focus=false;return false}
 onTarget(){this.focus=false}
 animate(dt){
  const p=this.p;
  if(this.focus&&(p.held||p.run||p.dive||p.climb||abs(p.side)+abs(p.walk)>.05))this.focus=false;
  this.duet=mix(this.duet,+this.focus,1-Math.exp(-dt*5.25));
  if(this.focus){
   p.pitch=mix(p.pitch,-.12,1-Math.exp(-dt*7.8));
   p.yaw=mix(p.yaw,0,1-Math.exp(-dt*5.5))
  }
  this.koi.length=0;
  const t=this.elapsed;
  const slide=ramp(0,4.7,t-this.found||0);
  for(let i=0;i<(this.low?5:9);i++){
   const theta=i*2.39+t*(.39+.047*i);
   const origin=spot(crest.at,mirror.at,slide*(i<3?.96:.72));
   const width=i<3?8.47:16.51+2.01*i;
   const x=width*cos(theta),y=.89*width*sin(theta);
   const at=add(origin,[x,y,2.51+3.28*sin(theta*.89+i*19)]);
   const fish=mountPose(at,atan2(x*.89,-y/.89),.093*sin(theta*1.7),.14*sin(theta*2),t+i,.41,.13,i===0?2.07:1.21);
   fish.shadowFin=true;fish.crown=this.s.engine.metro.probe.neutral;
   this.koi.push(fish)
  }
 }
 constrain(q,v){
  // Flight above the deserted roofs uses independent swept wall queries.
  const prev=this.p.position,r=shift(prev),n=shift(norm(sub(q,prev))),l=len(q,prev);
  const city=this.city;
  if(l>.0001&&Math.min(prev[2],q[2])<128){
   let hit=l;
   for(let z of [.47,1.43])hit=min(hit,city.trace(add(r,up,z),n,l,.53,true));
   if(hit<l-.00001){
    const safe=add(prev,shift(n),max(0,hit-.016));
    const lift=q[2]>prev[2]||this.s.goal.rift||this.s.goal.home;
    if(lift){
     const open=city.trace(add(r,up,1.43),up,l,.53,true);
     safe[2]+=max(0,min(l,open)-.009)
    }
    return [safe,[0,0,lift?8:0]]
   }
  }
  if(q[2]<4){q[2]=4;v[2]=max(0,v[2])}
  return [q,v]
 }
 view(aspect){
  const p=this.p;let v=follow(p.position,p.yaw,p.pitch,aspect,this.s.speed,p.zoom-4.49);
  if(this.duet>.001){
   const twin=this.shadowPoint(),m=spot(twin,p.position,.5);m[2]+=.98;
   const r=ramp(1.4,.451,aspect),span=len(twin,p.position);
   const arm=max(4.8,span*.91)+r*(2.6+.79*span)+max(0,1.82-aspect)*1.76;
   const eye=add(m,[-.556,-.864,.171],arm);
   const frame=shot(eye,m,52+17*r,0,aspect);
   v=blendCamera(v,frame,this.duet)
  }
  const start=shift(v.subject),delta=sub(shift(v.eye),start),dir=norm(delta);
  const clear=this.city.trace(start,dir,v.dist,.135,true);
  if(clear<v.dist){
   v.dist=max(.91,clear-.15);v.eye=shift(add(start,dir,v.dist))
  }
  return v
 }
 advance(dt,prev,q,d){
  if(this.index===0&&len(q,crest.at)<11){
   this.found=this.elapsed;this.index=1;this.phase='reflection';
   this.next(this.places[0]=mirror);this.s.face(mirror);this.s.warn(['An echo above the old rooftop','صدى فوق السطح القديم'],3.2)
  }else if(this.phase==='reflection'&&len(q,mirror.at)<3.61){
   this.phase='mirror';this.index=2;
   this.s.j.io.clear();this.s.guided=false;this.s.assist=0;this.focus=true;
   this.unlock(['A reflection, far from home','هذا انعكاس لمدينتك البعيدة']);
   speed(this.p,[0,0,0])
  }
 }
 customMarkers(){return this.s.goal===mirror&&this.phase==='mirror'}
 after(e,v,vp,lens,t){
  const gl=e.gl,s=this.s,mirrorView={...v,eye:shift(v.eye),right:shift(v.right),dir:shift(v.dir),subject:shift(v.subject)};
  const reflect=new Float32Array(vp);for(let i=0;i<4;i++)reflect[i]*=-1;
  const filtered={...lens,rt:shift(lens.rt),up:shift(lens.up),vp:reflect};
  const q=e.geom.u;
  gl.useProgram(e.geom.p);gl.uniformMatrix4fv(q.vp,false,reflect);
  gl.uniform3fv(q.camera,mirrorView.eye);e.iris.lighting(gl,q,this.p);
  gl.uniform1f(q.clock,t);gl.uniform3fv(q.pilot,shift(this.p.position));
  gl.uniform2f(q.ground,this.p.z-30,30);
  this.city.wards.trim(...mirrorView.eye);
  e.build(mirrorView,filtered,t,false,true);
  const metro=e.metro;
  metro.begin(e,mirrorView,false);
  this.city.wards.visible(mirrorView,filtered,e.quality,e.emit,metro.queue);
  gl.frontFace(gl.CW);
  e.drawList();metro.draw(e,mirrorView,reflect,this.p);metro.glass();gl.frontFace(gl.CCW);
  // Keep scene depth for the real fish and character contours.
  s.lens.capture(e);
  const pr=this.violet;
  gl.useProgram(pr.p);gl.uniform1i(pr.u.image,12);gl.uniform1f(pr.u.clock,t);
  gl.uniform2f(pr.u.pixel,1/e.c.width,1/e.c.height);
  gl.bindVertexArray(null);gl.disable(gl.DEPTH_TEST);gl.depthMask(false);
  gl.drawArrays(gl.TRIANGLES,0,3);gl.depthMask(true);gl.enable(gl.DEPTH_TEST);
  for(let fish of this.koi)e.gilded.draw(gl,vp,v,fish,this.low);
  if(this.index)this.reflection(e,v,vp,t)
 }
 shadowPoint(){
  const c=mirror.at,p=this.p.position,k=1-ramp(7.3,26,len(c,p));
  return spot(add(c,[4,0,.43]),[2*c[0]-p[0]+4,p[1],p[2]],k)
 }
 reflection(e,v,vp,t){
  const gl=e.gl,src=e.player.uniform,dst=this.buffer,pos=this.p.position;
  const point=this.shadowPoint();
  this.twin=point;
  if(e.lyra)return e.lyra.draw(e,this.p,v,vp,t,point);
  // Reflect every bone across the vertical mirror plane. The second draw is
  // independent of the real player's pose matrices and collision controller.
  dst.set(src);
  for(let i=0;i<src.length;i+=16){
   dst[i]*=-1;dst[i+4]*=-1;dst[i+8]*=-1;
   dst[i+12]=point[0]-(src[i+12]-pos[0]);
   dst[i+13]+=point[1]-pos[1];dst[i+14]+=point[2]-pos[2]+.12*sin(2*t)
  }
  const pr=e.char,u=pr.u;gl.useProgram(pr.p);
  gl.uniformMatrix4fv(u.vp,false,vp);gl.uniform3fv(u.camera,v.eye);
  e.iris.lighting(gl,u,this.p);gl.uniform1f(u.clock,t);gl.uniform3fv(u.pilot,point);
  gl.uniform2f(u.ground,point[2]-30,30);gl.uniform3f(u.coreLight,0,0,0);
  gl.uniformMatrix4fv(u.joints,false,dst);gl.uniform4fv(u.suit,this.suit);
  gl.bindVertexArray(e.suitMesh.vao);gl.drawElements(gl.TRIANGLES,e.suitMesh.indexCount,gl.UNSIGNED_SHORT,0);
  gl.bindVertexArray(null)
 }
 lights(f,v,t){
  if(this.index&&this.twin){
   const c=add(this.twin,up,.95),a=[0,1,0];
   for(let i=0;i<2;i++)f.loop(c,1.6+i*.32,a,up,.043,i?aqua:rose,.8,t*.77+TAU*.44*i,TAU*.72);
   f.spot(c,.62,rose,.23)
  }
  for(let fish of this.koi){
   const anchor=fish.point(-2.71,0,0);
   f.line(anchor,fish.point(-6.61,0,0),.13,rose,.7,.007);f.spot(anchor,.32,aqua,.55)
  }
  const eye=v.eye;
  for(let i=0;i<(this.low?55:132);i++){
   const r=4+i*17.98%45,ang=i*17.136;
   const o=add(eye,[r*cos(ang),r*sin(ang),(i*21.47+t*5.42)%40-20]);
   f.line(o,add(o,up,.7),.017,i%4?aqua:rose,.43,.002)
  }
 }
}
export function enter(s){new Parallel(s).start()}
