import {sculpt,palette} from './nova-form.js?build=150';
import {add,norm,cross,forward,sat,TAU} from './numbers.js?build=150';
import {joint} from './pilot.js?build=150';
import {impulse} from './impulse.js?build=150';

const formVS=`#version 300 es
layout(location=0) in vec3 pos;
layout(location=1) in vec3 normal;
layout(location=2) in vec4 pigment;
layout(location=3) in float part;
uniform mat4 vp,frames[4];
out vec3 P,N;
out vec4 ink;
void main(){
 mat4 m=frames[int(part+.1)];
 P=(m*vec4(pos,1.)).xyz;
 N=normalize(mat3(m)*normal);
 ink=pigment;
 gl_Position=vp*vec4(P,1.);
}`;
const formFS=`#version 300 es
precision highp float;
in vec3 P,N;
in vec4 ink;
uniform vec3 eye;
uniform float heat;
out vec4 col;
void main(){
 vec3 v=normalize(eye-P);
 vec3 n=dot(v,N)>0.?N:-N;
 vec3 r=reflect(-v,n);
 float grazing=pow(1.-max(0.,dot(n,v)),3.);
 vec3 c=ink.rgb*(.38+.59*smoothstep(-.3,.9,n.z));
 c+=vec3(.02,.39,.66)*grazing+vec3(.4,.063,.23)*pow(max(r.z,0.),4.);
 float sliver=smoothstep(.966,.997,abs(r.y*.95+r.z*.29));
 c+=vec3(.75,.95,1.)*sliver;
 c=mix(c,ink.rgb*(1.+heat*.49),ink.a);
 col=vec4(c,1.);
}`;
const ribbonVS=`#version 300 es
layout(location=0) in vec3 pos;
layout(location=1) in vec2 shape;
layout(location=2) in vec4 ink;
uniform mat4 vp;
out vec2 uv;
out vec4 light;
void main(){gl_Position=vp*vec4(pos,1.);uv=shape;light=ink;}`;
const ribbonFS=`#version 300 es
precision highp float;
in vec2 uv;
in vec4 light;
out vec4 col;
void main(){
 float h=dot(uv,uv);
 float a=pow(max(0.,1.-h),2.);
 vec3 rgb=light.rgb+smoothstep(.9,1.,1.-h)*.14;
 col=vec4(rgb,light.a*a);
}`;
const ice=[.04,.89,1],aqua=[.17,1,.72],blue=[.12,.23,1],violet=[.57,.14,1],rose=[1,.052,.41],gold=[1,.59,.14],white=[.88,.99,1];
const paints=[ice,rose,white,gold,blue,aqua,violet];
const seed=i=>{const n=Math.sin(i*78.233+51.921)*36724.438;return n-Math.floor(n)};
const spin=(x,y,a,k=1)=>x.map((v,i)=>k*(v*Math.cos(a)+y[i]*Math.sin(a)));
const sub=(a,b)=>add(a,b,-1);
function frame(origin,dir,r,theta,size){
 const up=norm(cross(dir,r));
 const side=norm(cross(up,dir));
 return [...dir.map(v=>v*size),0,...spin(side,up,theta,size),0,...spin(side,up,theta+TAU/4,size),0,...origin,1]
}
function buffer(gl,locations){
 const vao=gl.createVertexArray(),vbo=gl.createBuffer();
 gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,vbo);
 let base=0,step=locations.reduce((s,n)=>s+n,0)*4;
 locations.forEach((k,i)=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,k,gl.FLOAT,false,step,base);base+=4*k});
 gl.bindVertexArray(null);
 return {vao,vbo}
}
export class Iris {
 constructor(gl,program){
  this.forms=program(gl,formVS,formFS);this.sparks=program(gl,ribbonVS,ribbonFS);
  this.gem=buffer(gl,[3,3,4,1]);
  const tris=[];
  sculpt().forEach((part,i)=>{
   for(const [ink,a,b,c] of part){
    const n=norm(cross(sub(b,a),sub(c,a)));
    for(const q of [a,b,c])tris.push(...q,...n,...palette[ink],i)
   }
  });
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(tris),gl.STATIC_DRAW);
  this.count=tris.length/11;
  this.toDraw=buffer(gl,[3,2,4]);
  this.v=new Float32Array(9*6*6200);
  this.tracks=[[],[]];
 }
 place(p,rig,view,t,staff){
  const n=p.nova;
  this.staff=staff;
  if(staff){
   this.tip=this.point=staff.orb;this.axis=staff.axis;
   for(const b of n.blooms){
    if(!b.origin||b.gravity&&!!b.dual===!!staff.dual&&b.id===n.count&&b.age<.63){
     b.origin=b.dual&&staff.dual?joint(staff.tips[b.barrel]):this.point.slice();
     if(b.dual&&staff.dual&&!b.fast)b.second=joint(staff.tips[1]);
     b.axis=norm(sub(b.point,b.origin))
    }
   }
   return
  }
  const fore=rig.anchors?.fore??joint(rig.bones.fore_r,-.01,.298,1.12);
  const hand=rig.anchors?.hand??joint(rig.bones.hand_r,.05,.33,.78);
  const glove=norm(sub(hand,fore)),face=forward(p.facing),side=forward(p.facing+Math.PI*.5);
  const look=norm(add(face,view.dir,.48+2.6*n.focus));
  const rock=(n.focus*.6+n.heat*.4);
  let palm=add(add(hand,side,.147+.075*rock),[0,0,1],.14+.036*Math.sin(t*3.3));
  const scale=.81+.31*rock+.14*n.recoil;
  this.tip=add(palm,look,.125+.193*rock-.065*n.recoil);
  this.point=add(this.tip,look,.158*scale);
  this.axis=look;
  this.matrices=new Float32Array([
   ...frame(hand,glove,side,0,1.12),
   ...frame(this.tip,look,view.right,t*.38+n.heat*1.75,scale),
   ...frame(this.tip,look,view.right,-t*1.52-n.heat*5.6,scale*(1+.24*rock)),
   ...frame(this.tip,look,view.right,t*2.9+n.heat*6.,scale*(1+.27*n.heat))
  ]);
  for(const b of n.blooms){
   if(!b.origin)b.origin=this.point.slice();
   if(!b.gravity&&b.id===n.count&&b.age<.63){
    b.origin=this.point.slice();
    b.axis=norm(sub(b.point,b.origin))
   }
  }
 }
 lighting(gl,u,p){
  const n=p.nova,b=n.blooms.at(-1);
  if(u.petalFlash)gl.uniform1f(u.petalFlash,+!!(b?.dual??p.dual));
  if(u.iris)gl.uniform4f(u.iris,...this.tip,.16+.75*n.heat+1.1*n.recoil);
  if(u.echo)gl.uniform4f(u.echo,...(b?b.point:[0,0,0]),b?(1-b.age/b.life)**2*(.48+.62*b.power):0)
 }
 vertex(p,u,v,c,a){
  const s=this.v;let i=this.i;if(i>=s.length-8)return;
  s[i++]=p[0];s[i++]=p[1];s[i++]=p[2];s[i++]=u;s[i++]=v;
  s[i++]=c[0];s[i++]=c[1];s[i++]=c[2];s[i++]=a;this.i=i
 }
 line(a,b,w,c,alpha,endWidth=w){
  if(alpha<.004)return;
  const v=norm(cross(sub(b,a),sub(this.eye,a)));
  const m=add(a,v,w),n=add(a,v,-w),p=add(b,v,endWidth),q=add(b,v,-endWidth);
  this.vertex(m,0,1,c,alpha);this.vertex(n,0,-1,c,alpha);this.vertex(p,0,1,c,alpha);
  this.vertex(p,0,1,c,alpha);this.vertex(n,0,-1,c,alpha);this.vertex(q,0,-1,c,alpha);
 }
 spot(a,r,c,alpha,h=r){
  if(alpha<.004)return;
  const m=add(a,this.r,r),n=add(a,this.r,-r);
  const b=add(m,this.up,h),d=add(m,this.up,-h),e=add(n,this.up,h),f=add(n,this.up,-h);
  this.vertex(b,1,1,c,alpha);this.vertex(d,1,-1,c,alpha);this.vertex(e,-1,1,c,alpha);
  this.vertex(e,-1,1,c,alpha);this.vertex(d,1,-1,c,alpha);this.vertex(f,-1,-1,c,alpha);
 }
 loop(o,r,u,v,w,c,alpha,start=0,sweep=TAU,flute=0,N=42){
  if(alpha<.007)return;
  let old;
  for(let i=0;i<=N;i++){
   const a=start+sweep*i/N;
   const pt=add(o,spin(u,v,a,r*(1+flute*Math.sin(a*6))));
   if(i)this.line(old,pt,w,c,alpha);
   old=pt
  }
 }
 charge(p,t){
  const {heat:h,focus:q,recoil:k}=p.nova,o=this.point;
  const u=norm(cross(this.axis,this.r)),r=norm(cross(u,this.axis));
  this.spot(o,.22+h*.35+.17*k,ice,.37+h*.15);
  this.spot(o,.37+h*.45,gold,.16+h*.2);
  this.spot(o,.065+.11*h,white,.89);
  if(q<.016&&k<.02)return;
  const a=add(o,this.axis,.1+.33*h);
  const f=sat(q+k);
  this.spot(a,.21+h*.15,white,.68*f);
  this.spot(a,.39+1.5*h,ice,.66*f,.013+.016*h);
  this.spot(a,.023,gold,.57*f,.55+h*.38);
  for(let j=0;j<3;j++){
   this.loop(a,.29+.15*j+.16*h,r,u,.016+j*.005,j===1?gold:ice,.87*f,j*2+t*(j===1?4:-2),2.85,0,24);
  }
  for(let i=0;i<24;i++){
   const x=(t*.94+seed(i))%1,m=.08+(1-x)*(.42+h);
   const v=spin(r,u,seed(i+77)*TAU+3*x);
   const pt=add(add(a,v,m),this.axis,(1-x)*.62);
   this.line(pt,add(pt,v,.054+x*.17),.012+.009*h,[gold,blue,white,ice][i%4],f*x,0)
  }
 }
 fire(b,t,quality){
  if(!b.gravity||b.dual)return impulse(this,b,t,this.lite||quality<.76);
  // Lyra casts with a violet core and rose / azure orbital arcs.
  const ice=b.dual?[.14,.86,1]:b.gravity?[.78,.28,1]:paints[0];
  const rose=b.dual?[1,.032,.43]:b.gravity?[1,.07,.69]:paints[1],blue=b.dual?[.63,.024,.45]:b.gravity?[.25,.039,.71]:paints[4];
  const a=b.origin,o=b.point,axis=b.axis;
  const r=norm(cross(cross(axis,b.right),axis)),up=norm(cross(axis,r));
  const len=Math.hypot(...sub(o,a)),h=b.power;
  if(b.fast){
   // The expanding shock front lives in the hit plane. Only the youngest pulse
   // carries a bright core. Older pulses become rotating, open arcs.
   const k=sat(b.age/b.life),ramp=1-(1-k)**3,glow=(1-k)**1.32;
   const far=sat(len*.236,1.08,12.5)*(b.spider?.69:1);
   const energy=b.spider?.72:1,beam=sat(1-b.age/.279);
   const phase=b.id*2.39996+t*.78,swap=b.dual?b.barrel:b.id%2,primary=swap?ice:rose,edge=swap?rose:ice;
   const pivot=add(o,axis,-Math.min(len*.065,1.2));
   const bloom=far*(.18+.86*ramp),shock=sat(1-k*2.46);
   const low=quality<.75,bright=glow*energy;
   if(beam>.005){
    const span=sat(len*.21,.35,1),width=span*beam;
    this.line(a,pivot,.57*span,blue,.38*beam,.96*span);
    this.line(a,pivot,.214*span,ice,.91*beam,.46*span);
    this.line(a,pivot,.061*span,white,1.26*beam,.164*span);
    this.spot(a,.91*span,primary,.58*beam);
    this.spot(a,1.42*span,ice,.85*beam,.026*span);
    const n=low?15:22;
    for(let j=0;j<3;j++){
     let prev=a;
     for(let h=1;h<=n;h++){
      const s=h/n,z=Math.sin(Math.PI*s);
      const swing=phase+2.095*j+(j===2?-1:1)*(s*10.4-k*5.8);
      const curve=z*(.135+far*(j===2?.367:.182));
      const pt=add(add(a,sub(pivot,a),s),spin(r,up,swing,curve));
      const colour=j===0?ice:j===1?rose:violet;
      this.line(prev,pt,(.044+.105*s)*span,colour,.98*beam);
      this.line(prev,pt,(.09+.26*s)*span,colour,.23*beam);
      if((h+j)%7===0)this.spot(pt,.21*width,white,.79*beam);
      prev=pt
     }
    }
   }
   this.spot(pivot,far*1.53,blue,.29*bright);
   this.spot(pivot,bloom*.88,edge,.37*bright);
   this.spot(pivot,far*(.16+.29*shock),ice,.84*shock*energy);
   this.spot(pivot,far*(.053+.167*shock),white,1.18*shock*energy);
   this.spot(pivot,far*(1.+1.37*shock),white,.75*bright,.026*far);
   this.spot(pivot,far*.018,primary,.75*bright,far*1.13);
   this.loop(pivot,bloom,r,up,.066*far,primary,.32*bright,phase,TAU,.015,low?26:44);
   this.loop(pivot,bloom,r,up,.013*far,ice,1.12*bright,phase,TAU,.015,low?26:44);
   this.loop(pivot,bloom*.722,r,up,.023*far,edge,.98*bright,phase-k*3.2,TAU,.19,low?26:42);
   for(let h=0;h<6;h++){
    const a0=h*TAU/6+phase+k*.74;
    this.loop(pivot,bloom*1.18,r,up,.018*far,h%2?gold:rose,.89*bright,a0,.59,.06,6);
    const spoke=spin(r,up,a0+.29);
    const spark=add(pivot,spoke,1.21*bloom);
    this.line(add(pivot,spoke,.85*bloom),spark,far*.022,white,.84*bright,0);
    this.spot(spark,far*.106,h%2?gold:ice,.83*bright)
   }
   const sparks=low?22:36;
   for(let j=0;j<sparks;j++){
    const x=seed(j+43*b.id),a0=j*2.39996+phase*.37;
    const d=add(spin(r,up,a0),axis,-.12-.54*x);
    const tip=add(add(pivot,d,bloom*(.72+1.12*x)),up,-k*k*far*.56);
    const c=paints[j%7],size=far*(.007+.018*seed(834+j));
    this.line(tip,add(tip,d,-far*(.058+.31*x)*(1-k)),size,c,bright,0);
    if(j%2===0)this.spot(tip,3.8*size,c,.91*bright)
   }
   return
  }
  const rad=sat(len*.132,.72,8.7)*(.64+1.18*h)*(b.spider?.52:1.);
  const u=sat(b.age/b.life),vis=(1-u)**1.8*(b.spider?.70:1.);
  const beam=sat(1-b.age/(.31+.31*h));
  if(beam>0){
   const q=(.48+.7*h)*Math.min(1,Math.max(.4,len*.18));
   if(b.second){
    // A single collision and impact response, with a strand from each gun.
    this.line(b.second,o,.49*q,blue,.39*beam,.86*q);
    this.line(b.second,o,.195*q,ice,.79*beam,.47*q);
    this.line(b.second,o,.064*q,white,1.18*beam,.21*q);
    this.spot(b.second,.71*q,ice,.43*beam)
   }
   this.line(a,o,.68*q,blue,.37*beam,1.05*q);
   this.line(a,o,.25*q,ice,.88*beam,.65*q);
   this.line(a,o,.079*q,white,1.6*beam,.235*q);
   this.spot(a,.84*q,rose,.5*beam);this.spot(a,.21*q,white,beam);
   const loops=quality<.75?3:5,N=quality<.75?23:34;
   for(let j=0;j<loops;j++){
    let prev=a;
    for(let i=1;i<=N;i++){
     const s=i/N;
     const step=s*len;
     const theta=j*2.41+(j%2?1:-1)*(s*11-t*7.5)+Math.sin(7*s+t*3)*.36;
     const width=(.16+Math.sin(s*Math.PI)*rad*.58)*(j<2?.34:j===2?.63:1.);
     const shake=j>2?(seed(i*46+j*77+Math.floor(16*t))-.5)*.54:0;
     const pt=add(add(a,axis,step),spin(r,up,theta+shake,width));
     const c=[aqua,rose,ice,violet,gold][j];
     this.line(prev,pt,(.04+.17*s)*q,c,.93*beam);
     if(j<3)this.line(prev,pt,(.087+.33*s)*q,c,.34*beam);
     if(i%6===0)this.spot(pt,.16*q,c,beam);
     prev=pt
    }
   }
  }
  const x=1-(1-u)**4;
  const bright=1-sat(u*1.32);
  const core=add(o,axis,-Math.min(1.4,.055*len));
  const bloom=rad*(.13+x*.94);
  this.spot(core,bloom*1.65,blue,.35*vis);
  this.spot(core,bloom,rose,.58*vis);
  this.spot(core,rad*(.12+bright*.4),ice,.64*bright);
  this.spot(core,rad*(.05+.2*bright),white,1.25*bright);
  this.spot(core,rad*(.9+bright*1.55),white,.93*vis,rad*.032);
  this.spot(core,rad*.016,rose,vis,rad*1.15);
  this.loop(core,bloom,r,up,.067*rad,blue,.46*vis);
  this.loop(core,bloom,r,up,.014*rad,ice,1.13*vis);
  this.loop(core,bloom*.77,r,up,.022*rad,rose,.91*vis,-u*3.6,TAU,.14,54);
  this.loop(core,bloom*.58,r,up,.016*rad,aqua,.77*vis,u*4,TAU,.26,60);
  if(h>.51){
   for(let j=0;j<3;j++){
    const rim=spin(r,up,j*TAU/3+t*.46);
    const tilted=norm(add(cross(axis,rim),axis,.75));
    this.loop(core,bloom*(1.04+j*.091),rim,tilted,.018*rad,[rose,gold,violet][j],.83*vis,u*5,TAU*.81,0,35);
   }
  }
  const dust=(quality<.75?25:43)+Math.floor(h*35);
  for(let i=0;i<dust;i++){
   const s=seed(i+37*b.id),theta=i*2.39996+t*.19;
   const ray=add(spin(r,up,theta),axis,-.2-seed(912+i)*.76);
   const d=bloom*(.26+1.48*s);
   const k=add(add(core,ray,d),up,-u*u*rad*1.05);
   const small=rad*(.006+.018*seed(i+325));
   const color=paints[i%paints.length];
   this.line(k,add(k,ray,-(.04+.37*bright)*rad*s),small,color,vis,0);
   this.spot(k,small*3.32,color,vis*.82);
   if(i%7===1)this.spot(k,small*6.6,white,.84*vis,small*.46)
  }
 }
 stream(p,dt,t){
  const fish=p.support;
  for(let j=0;j<2;j++){
   const q=this.tracks[j];
   const hot=fish?.control&&Math.hypot(fish.vx,fish.vy,fish.vz)>5.8;
   if(q.length&&(q[0].owner!==fish||!hot))q.length=0;
   if(!hot)continue;
   const arc=fish.yaw+(j?1:-1)*TAU*.25;
   const dir=forward(fish.yaw),side=forward(arc);
   const head=add(add([fish.fx,fish.fy,fish.fz],dir,-4.77*fish.scale),side,5.6*fish.scale);
   head[2]+=Math.sin(t*3.7+j*1.9)*.45;
   if(!q.length||t-q[0].t>.022)q.unshift({t,head,owner:fish});
   while(q.length>1&&t-q.at(-1).t>.56)q.pop();
   let last=head;
   for(const h of q){
    const a=sat(1-(t-h.t)/.59);
    this.line(last,h.head,.32*a,j?ice:rose,.44*a);
    this.line(last,h.head,.055*a,white,.89*a);
    last=h.head
   }
  }
 }
 draw(gl,p,v,vp,t,dt,quality){
  this.i=0;this.lite=!!p.story?.touch;this.eye=v.eye;this.up=cross(v.dir,v.right);this.r=v.right;
  if(!v.hidden&&this.staff){
   this.staff.draw(gl,v,vp,p.nova);
   this.staff.light(this,p)
  }else if(!v.hidden&&!p.story?.owned&&!p.story?.space){
   const m=this.forms;
   gl.useProgram(m.p);gl.uniformMatrix4fv(m.u.vp,false,vp);
   gl.uniformMatrix4fv(m.u.frames,false,this.matrices);
   gl.uniform3fv(m.u.eye,v.eye);gl.uniform1f(m.u.heat,p.nova.heat);
   gl.bindVertexArray(this.gem.vao);gl.drawArrays(gl.TRIANGLES,0,this.count);
   this.charge(p,t)
  }
  p.story?.fx(this,v,t);
  this.weavers?.fx(this,p,v,t);
  this.stream(p,dt,t);
  for(const wave of p.nova.blooms){
   // A quick tap has a short raising motion. Start its visual beam only
   // once the staff is pointing at the hit. Simulation timing is unchanged.
   if(wave.gravity&&this.staff){
    if(wave.lead!=null)this.fire({...wave,age:Math.max(0,wave.age-wave.lead)},t,quality)
   }else this.fire(wave,t,quality)
  }
  if(this.i){
   const shader=this.sparks;
   gl.useProgram(shader.p);gl.uniformMatrix4fv(shader.u.vp,false,vp);
   gl.bindVertexArray(this.toDraw.vao);gl.bindBuffer(gl.ARRAY_BUFFER,this.toDraw.vbo);
   gl.bufferData(gl.ARRAY_BUFFER,this.v.subarray(0,this.i),gl.STREAM_DRAW);
   // Keep the remaining transmittance in the existing scene alpha.
   // Weather can then distinguish luminous foreground ribbons from distant cloud.
   gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE,gl.ZERO,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);
   gl.drawArrays(gl.TRIANGLES,0,this.i/9);
   gl.depthMask(true);gl.blendFunc(gl.SRC_ALPHA,gl.ONE);gl.disable(gl.BLEND)
  }
  gl.bindVertexArray(null);
 }
}
