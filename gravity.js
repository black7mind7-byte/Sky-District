// Neon Gravity. The grip lives on RightHand. Camera, aiming and recoil move
// the arm upstream of that socket. Mesh animations only affect its children.
import {add,cross,dot,ease,forward,mix,norm,sat,TAU} from './numbers.js?build=150';
import {joint} from './pilot.js?build=150';
import {gripPose,weaponSocket,padFit} from './grip.js?build=150';

const vs=`#version 300 es
layout(location=0) in vec3 pos;
layout(location=1) in vec3 normal;
layout(location=2) in uvec2 index;
layout(location=3) in vec4 pigment;
uniform mat4 vp,frames[10];
uniform vec4 paint[22];
out vec3 P,N;
out vec4 body,glow,shade;
flat out int ink;
void main(){
 mat4 m=frames[index.x];
 P=(m*vec4(pos,1.)).xyz;
 N=mat3(m)*normal;
 shade=pigment;
 ink=int(index.y);
 body=paint[ink*2];glow=paint[ink*2+1];
 gl_Position=vp*vec4(P,1.);
}`;
const fs=`#version 300 es
precision highp float;
precision highp int;
in vec3 P,N;
in vec4 body,glow,shade;
flat in int ink;
uniform vec3 eye,orb,handle;
uniform float charge,flash,clock;
uniform sampler2D starfield;
out vec4 result;
void main(){
 vec3 n=normalize(N),v=normalize(eye-P);
 if(dot(v,n)<0.)n=-n;
 vec3 r=reflect(-v,n);
 float edge=pow(1.-clamp(dot(n,v),0.,1.),3.);
 float metal=body.w,soft=glow.w;
 vec3 color=ink==8?vec3(1.):shade.rgb;
 vec3 base=body.rgb*color;
 float key=.24+.73*max(0.,dot(n,normalize(vec3(.38,-.56,.73))))+.13*n.z;
 vec3 reflected=mix(vec3(.13,.062,.21),vec3(.36,.50,.72),smoothstep(-.6,.8,r.z));
 float strip=pow(max(0.,1.-abs(r.y*.85-r.x*.35+.65*r.z-.2)),13.);
 reflected+=vec3(.95,.91,1.)*(strip+pow(max(0.,r.z),22.));
 reflected+=vec3(.82,.14,.55)*pow(max(0.,dot(r,normalize(vec3(-.07,.89,.21)))),7.);
 vec3 rim=mix(vec3(.14,.62,.85),vec3(.89,.36,.73),.5+.5*n.x);
 vec3 lit=base*key+mix(vec3(.04),base,metal)*reflected*(1.-soft*.7)+edge*rim*metal;
 vec3 light=glow.rgb;
 if(ink==8){
  vec3 sky=texture(starfield,shade.xy).rgb;
  light*=pow(sky,vec3(1.8));
  lit+=vec3(.44,.042,.86)*edge;
 }
 if(ink==9||ink==10){
  float a=shade.a*(ink==9?.27+.12*charge:.8);
  result=vec4(light*(.84+charge*.35+flash*.33),a);
  return;
 }
 vec3 l=orb-P;
 float bounce=max(0.,dot(n,normalize(l)))/(1.+36.*dot(l,l));
 lit+=vec3(.49,.05,.85)*bounce*(.44+charge+flash);
 lit+=light*(1.+.14*charge+.09*sin(clock*3.3));
 // Contrast between the metallic frame, the enamel and the emitting inlay.
 vec3 c=pow(lit/(.84+lit*.63),vec3(.48));
 if(ink==4||ink==5||ink==7)c=mix(c,min(light,vec3(1.2)),.47);
 if(ink==8)c+=light*.37;
 float contact=1.-smoothstep(.014,.058,length(P-handle));
 result=vec4(c*(1.-contact*.28),1.);
}`;
const up=[0,0,1];
const unit=(m,offset)=>[m[offset],m[offset+1],m[offset+2]];
const diff=(a,b)=>add(a,b,-1);
const between=(a,b,q)=>a.map((v,i)=>mix(v,b[i],q));
const project=(a,b)=>norm(add(a,b,-dot(a,b)));
function axes(m,x,y,z){
 m.set(x,0);m.set(y,4);m.set(z,8)
}
function put(out,parent,local){
 for(let j=0;j<16;j+=4){
  for(let i=0;i<3;i++)
   out[i+j]=parent[i]*local[j]+parent[i+4]*local[j+1]+parent[i+8]*local[j+2]+parent[i+12]*local[j+3];
  out[j+3]=j===12?1:0
 }
}
function flex(from,to,limit){
 const c=sat(dot(from,to),-1,1);
 if(c>=Math.cos(limit))return to;
 const axis=project(to,from);
 if(dot(axis,axis)<.98)return from;
 return add(from.map(v=>v*Math.cos(limit)),axis,Math.sin(limit))
}
function transport(v,from,to){
 const k=dot(v,to)/Math.max(.005,1+dot(from,to));
 return norm(add(v,add(from,to),-k))
}
// Wrist and socket are one rigid assembly. Aiming is solved at the elbow
// and shoulder, with bounded wrist deflection even on a quick change of aim.
function orient(top,front){
 const side=norm(cross(front,top)),a=weaponSocket;
 const axis=i=>add(add(side.map(v=>v*a[i]),top,a[i+4]),front,a[i+8]);
 return [axis(0),axis(1),axis(2)]
}
function aimPose(S,point,side,A,B,push,recoil){
 const to=diff(point,S),range=Math.hypot(...to),mark=norm(to);
 let right=project(side,mark);
 if(dot(right,right)<.98)right=project(Math.abs(mark[2])>.92?[1,0,0]:up,mark);
 const vertical=norm(cross(mark,right));
 // A relaxed bend during the wind-up opens into a forward thrust. Roll the
 // thumb toward the target and keep the pommel clear of the outside elbow.
 const front=norm(add(right,vertical,.23));
 const wrist=orient(mark,front);
 const upper=norm(add(add(mark,right,.39-.21*push),vertical,-.76+.555*push-.12*recoil));
 const fore=flex(wrist[1],upper,.355+.075*push-.047*recoil);
 let offset=add(upper.map(z=>z*A),fore,B);
 for(let i=0;i<3;i++)offset=add(offset,wrist[i],weaponSocket[12+i]);
 // The handle lies to the right of the shoulder. Compensate exactly for
 // parallax by rotating the full chain about the shoulder. The Grip_R to
 // CastOrigin line then intersects the same hit as the centre reticle.
 const perp=add(offset,mark,-dot(offset,mark)),inv=1/Math.max(1.01,range);
 const c=Math.sqrt(Math.max(.001,1-dot(perp,perp)*inv*inv));
 const top=norm(add(mark.map(x=>x*c),perp,-inv));
 const arc=v=>add(transport(project(v,mark),mark,top).map(x=>x*Math.sqrt(Math.max(0,1-dot(v,mark)**2))),top,dot(v,mark));
 return {top,front:transport(front,mark,top),upper:arc(upper),fore:arc(fore)}
}
function turnGrip(top,front,target,k){
 if(k>=1)return target;
 const c=sat(dot(top,target.top),-1,1);
 let tangent=project(target.top,top);
 if(dot(tangent,tangent)<.95)tangent=front;
 const tilt=Math.acos(c);
 const rotate=a=>add(top.map(z=>z*Math.cos(a)),tangent,Math.sin(a));
 const spin=a=>add(tangent.map(z=>z*Math.cos(a)),top,-Math.sin(a));
 const pole=cross(top,tangent);
 const at=(v,a)=>add(spin(a).map(z=>z*dot(v,tangent)),pole,dot(v,pole));
 const final=at(front,tilt);
 const angle=Math.atan2(dot(cross(final,target.front),target.top),dot(final,target.front));
 const raised=rotate(tilt*k),f=at(front,tilt*k),t=angle*k;
 return {top:raised,front:norm(add(f.map(z=>z*Math.cos(t)),cross(raised,f),Math.sin(t)))}
}
function piece(m,q,k,s,t){
 const x=q[k],y=q[k+1],z=q[k+2],w=q[k+3];
 const a=2*s/(x*x+y*y+z*z+w*w||1);
 m[0]=s-a*(y*y+z*z);m[4]=a*(x*y-z*w);m[8]=a*(x*z+y*w);
 m[1]=a*(x*y+z*w);m[5]=s-a*(x*x+z*z);m[9]=a*(y*z-x*w);
 m[2]=a*(x*z-y*w);m[6]=a*(y*z+x*w);m[10]=s-a*(x*x+y*y);
 m[12]=0;m[13]=t;m[14]=0;m[15]=1
}
const surfMount=new Float32Array([.60969,.79264,0,0,-.79264,.60969,0,0,0,0,1,0,-.034,1.29,-.341,1]);
const backMount=new Float32Array([.8,-.6,0,0,.6,.8,0,0,0,0,1,0,.012,1.269,-.333,1]);
export {axes,put,unit,diff,between,project,flex,transport,turnGrip};
export function trackSight(p,dt){
  const n=p.nova,b=n.blooms.at(-1);
  this.clock+=dt;this.delta=dt;
  this.settle=Math.max(0,(this.settle||0)-dt);
  this.active=!p.story?.owned&&!p.story?.space;
  const shot=this.active&&b?.gravity&&!!b.dual===!!p.dual?b:null;
  const firing=!!shot&&!n.down&&shot.age<(shot.fast?.36:.39+.29*shot.power);
  const force=this.active&&(n.down||n.rapid||firing);
  const snap=force&&!n.down;
  this.focus=mix(this.focus,force?1:0,ease(snap?31:11,dt));
  this.push=mix(this.push,snap?1:0,ease(snap?41:14,dt));
  this.charged=n.ready?this.charged+dt:0;
  // Charge can follow a moving target. Once fired, use the very same hit
  // point that received damage, including a locked enemy or a blocking wall.
  if(force){
   const target=firing?shot.point:n.sight(p,n.rapidView,n.down?n.heat:.18).point;
   const action=firing?shot:n.down?'hold':'repeat';
   if(this.action!==action){
    this.swing=null;
    if(this.aim>.24&&this.target){
     const centre=[p.x,p.y,p.z+1.34];
     const start=norm(diff(this.target,centre)),end=norm(diff(target,centre));
     const angle=Math.acos(sat(dot(start,end),-1,1));
     if(angle>.058)this.swing={start,span:Math.min(.076,.028+.071*angle),elapsed:0}
    }
    this.action=action
   }
   this.target=target;
   const swing=this.swing;
   if(swing){
    const k=sat((swing.elapsed+=dt)/swing.span);
    if(k>=1)this.swing=null;
    else{
     const centre=[p.x,p.y,p.z+1.34],to=diff(target,centre);
     const axis=norm(between(swing.start,norm(to),k*k*(3-2*k)));
     this.target=add(centre,axis,Math.hypot(...to))
    }
   }
  }else this.action=this.swing=null;
  this.raise=sat((this.raise||0)+dt*(snap?14:n.down&&this.active?4.8:-4.6));
  this.aim=this.target?this.raise*this.raise*(3-2*this.raise):0;
  this.cast=shot;
  if(shot&&shot.lead==null&&!this.swing&&this.aim===1)shot.lead=Math.min(shot.age,.075);
  const age=shot?.lead!=null?shot.age-shot.lead:Infinity;
  this.flash=shot?sat(1-age/(shot.fast?.19:.37)):0;
  // The body leads a turn into aim. Stay facing the sight line until the
  // staff clears the face on the return arc, even after releasing FIRE.
  let desired=p.facing;
  if(force||this.raise>0){
   desired=p.yaw;
   if(this.target&&(!n.down||this.aim>.85)){
    const dx=this.target[0]-p.x,dy=this.target[1]-p.y;
    if(dx*dx+dy*dy>1.6)desired=Math.atan2(dy,dx)
   }
  }
  const previous=this.heading??p.facing;
  const changeToGoal=desired-previous,step=Math.atan2(Math.sin(changeToGoal),Math.cos(changeToGoal));
  this.heading=previous+step*ease(force?29:17,dt);
  const change=this.heading-p.facing;
  this.turn=Math.atan2(Math.sin(change),Math.cos(change));
  if(!this.raise&&this.focus<.001)this.heading=p.facing,this.turn=0;
  return this.turn
 }

export function gripAttribute(gl,verts){
 const data=new Int16Array(verts*6);
 for(const [first,pads] of padFit)data.set(pads,first*6);
 const buffer=gl.createBuffer();
 gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
 gl.bufferData(gl.ARRAY_BUFFER,data,gl.DYNAMIC_DRAW);
 for(let i=5;i<=6;i++){
  gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,3,gl.SHORT,false,12,(i-5)*6)
 }
 return buffer
}
// Only update the touched gloves when changing weapons. No re-skinning of
// Lyra's other 141k vertices, and no second copy of her texture set.
const staffFit=padFit.map(([i,p])=>[i,new Int16Array(p)]);
const empty=new Int16Array(342*6);
export function changeGrip(gl,buffer,previous,next){
 gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
 for(const [i,p] of previous||staffFit)gl.bufferSubData(gl.ARRAY_BUFFER,i*12,empty,0,p.length);
 for(const [i,p] of next||staffFit)gl.bufferSubData(gl.ARRAY_BUFFER,i*12,p)
}
export class NeonGravity{
 constructor(e,info,vertices,indices,tracks,star){
  const {gl}=e;
  this.pg=e.program(gl,vs,fs);
  this.info=info;this.tracks=tracks;
  this.vao=gl.createVertexArray();gl.bindVertexArray(this.vao);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,vertices,gl.STATIC_DRAW);
  for(const [i,k,o] of [[0,3,0],[1,3,12],[2,2,24],[3,4,28]]){
   gl.enableVertexAttribArray(i);
   if(i===2)gl.vertexAttribIPointer(i,k,gl.UNSIGNED_BYTE,44,o);
   else gl.vertexAttribPointer(i,k,gl.FLOAT,false,44,o)
  }
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,indices,gl.STATIC_DRAW);
  gl.bindVertexArray(null);
  this.map=gl.createTexture();
  gl.activeTexture(gl.TEXTURE15);gl.bindTexture(gl.TEXTURE_2D,this.map);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,star);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  gl.generateMipmap(gl.TEXTURE_2D);gl.activeTexture(gl.TEXTURE0);
  gl.useProgram(this.pg.p);gl.uniform4fv(this.pg.u.paint,info.materials);
  gl.uniform1i(this.pg.u.starfield,15);
  this.clock=this.focus=this.push=this.charged=0;
  this.clip='';this.active=false;this.blend=0;
  this.frames=new Float32Array(160);this.joints=Array.from({length:10},(_,i)=>this.frames.subarray(i*16,i*16+16));
  this.q=new Float32Array(42);
  this.from=new Float32Array(24);
  this.ray=new Float32Array(16);
  this.local=new Float32Array(16);
  this.socket=new Float32Array(16);
  this.mount=weaponSocket;
 }
 prepare(rig,p,dt){
  // Called after locomotion and optional gestures, before the FK pass.
  rig.q.set(gripPose,rig.names.RightHandThumb1*4);
  return trackSight.call(this,p,dt)
 }
 stow(rig,p,dt){
  // This is a full skin transform (inverse bind included). The scabbard
  // sits on the back plate and follows the thorax even in a bank or roll.
  put(this.socket,rig.bones[rig.names.Spine2],p.actor?.surf?surfMount:backMount);
  this.axis=unit(this.socket,4);
  this.handle=joint(this.socket);
  this.orb=joint(this.socket,0,this.info.grip,0);
  this.clock+=dt;this.delta=dt;
  this.ray.set(this.socket);
  this.active=false;this.focus=this.push=this.flash=this.aim=this.raise=0;
  this.cast=this.action=this.swing=this.target=this.heading=null;
  this.animate(p)
 }
 solve(rig,p,m,index){
  // Closed-form two-link IK with a pole below and outside the right shoulder.
  // Each segment retains its original local translation and physical length.
  const {RightArm:arm,RightForeArm:fore,RightHand:hand}=rig.names;
  if(index===arm){
   const S=joint(m),n=p.nova,q=this.focus;
   const fw=unit(rig.root,8),lateral=unit(rig.root,0).map(x=>-x),bodyUp=unit(rig.root,4);
   const side=forward(p.facing+this.turn+Math.PI/2);
   const walk=rig.clip==='Walk'||rig.clip==='Run',dash=rig.clip==='Fly_Boost'||rig.clip==='Run';
   const airborne=rig.clip.startsWith('Fly');
   const gait=walk?Math.sin(TAU*rig.time/rig.clips[rig.clip].len):0;
   const sway=.013*Math.sin(this.clock*2.63)+.024*gait;
   const hold=add(add(fw.map(x=>x*(.21+sway+(airborne?.054:0))),lateral,.172+(dash?.012:0)),bodyUp,-.209-(p.land||0)*.026+.04*rig.mount);
   const eyeDir=p.nova.rapidView?.dir||forward(p.yaw,p.pitch);
   const pitch=Math.asin(sat(eyeDir[2],-.992,.992));
   const direction=forward(p.facing+this.turn,sat(pitch,-1.36,1.29));
   const relax=norm(add(add(fw,bodyUp,.081+sway-Number(dash)*.075),lateral,.082));
   const neutral=norm(between(relax,direction,q));
   const sky=between(bodyUp,up,q);
   const skySide=norm(cross(neutral,side));
   const vertical=norm(between(project(sky,neutral),skySide,q));
   const rest=project(add(vertical,side,.225-.085*q),neutral);
   const bias=add(side.map(v=>v*(.094-.04*this.push)),up,-.069*(1-this.push));
   const reach=add(neutral.map(v=>v*(.289+.129*this.push-.016*n.recoil)),bias);
   const delta=between(hold,reach,q),ray=norm(delta);
   const A=rig.offsets[3*fore+1],B=rig.offsets[3*hand+1],D=sat(Math.hypot(...delta),.11,A+B-.006);
   const d=(A*A-B*B+D*D)/(2*D),h=Math.sqrt(Math.max(0,A*A-d*d));
   const horizontal=norm(cross(neutral,rest));
   const pole=project(add(between(bodyUp,rest,q).map(k=>-k),between(lateral,horizontal.map(x=>-x),q),.52+.21*q),ray);
   const upper=add(ray.map(x=>x*d),pole,h);
   let y=norm(upper),low=norm(diff(ray.map(v=>v*D),upper));
   let top=rest,front=neutral;
   const k=this.aim;
   if(k>0&&Math.hypot(...diff(this.target,S))>.001){
    const pose=aimPose(S,this.target,side,A,B,this.push,n.recoil);
    ({top,front}=turnGrip(rest,neutral,pose,k));
    y=norm(between(y,pose.upper,k));
    low=norm(between(low,pose.fore,k))
   }
   this.wrist=orient(top,front);
   this.fore=flex(this.wrist[1],low,.46);
   const twist=project(between(unit(m,0),norm(cross(horizontal,y)),.67),y);
   axes(m,twist,y,norm(cross(y,twist)));
  }else if(index===fore){
   const y=this.fore,x=project(this.wrist[0],y);
   axes(m,x,y,norm(cross(y,x)))
  }else if(index===hand)axes(m,...this.wrist)
 }
 follow(rig,p){
  const w=rig.world[rig.names.RightHand];
  put(this.socket,w,weaponSocket);
  this.handle=joint(this.socket);
  this.orb=joint(this.socket,0,this.info.grip,0);
  this.axis=unit(this.socket,4);
  // Projectile and wave inherit CastOrigin, then travel toward the actual hit.
  // At very close range this also resolves parallax before the elbow finishes.
  this.ray.set(this.socket);
  if(this.cast){
   const d=norm(diff(this.cast.point,this.orb)),side=unit(this.socket,0);
   const right=Math.abs(dot(d,side))>.99?norm(cross(d,unit(this.socket,4))):project(side,d);
   const top=norm(cross(d,right));
   axes(this.ray,right,top,d);
   this.ray.set(add(this.orb,top,-this.info.grip),12)
  }
  this.animate(p)
 }
 animate(p){
  const n=p.nova,b=this.cast;
  const age=b?.lead!=null?b.age-b.lead:0;
  let name='Idle',u=this.clock%6/6;
  if(this.active&&n.down){
   name=n.ready?'Charged':'Charge';u=n.ready?this.charged%2/2:sat(n.heat)
  }else if(this.active&&b&&age<(b.fast?.2:b.power>.55?.8:.49)){
   if(b.fast){
    // Phase-align the part of Cast that launches its bolt to the 5 Hz volley.
    name='Cast';u=(.61+age/.2)%1
   }else if(b.power>.55){
    name='Release';u=age/.8
   }else{
    name='Cast';u=.6+.4*age/.49
   }
  }
  if(this.clip&&name!==this.clip){
   this.from.set(this.q.subarray(0,24));this.blend=1
  }
  this.clip=name;this.progress=u;
  const [start,count]=this.info.clips[name],sample=sat(u)*(count-1);
  const k=Math.min(count-2,Math.floor(sample)),f=sample-k,M=this.tracks,offset=start+42*k;
  const q=this.q;
  for(let i=0;i<42;i++){
   const a=offset+i;q[i]=mix(M[a],M[a+42],f)
  }
  // Blend across changes of action without interpolating through a zero
  // quaternion. Timing of short-lived scale/translation tracks stays intact.
  this.blend=Math.max(0,this.blend-this.delta/.104);
  if(this.blend){
   const weight=this.blend*this.blend*(3-2*this.blend);
   for(let i=0;i<24;i+=4){
    let d=0;for(let j=i;j<i+4;j++)d+=q[j]*this.from[j];
    for(let j=i;j<i+4;j++)q[j]=mix(q[j],this.from[j]*(d<0?-1:1),weight)
   }
  }
  const m=this.local;
  for(let i=0;i<10;i++){
   const at=i===4?this.info.base:this.info.grip;
   if(i===0){
    this.joints[i].set(this.socket);this.joints[i].set(this.orb,12);continue
   }
   const o=24+(i-1)*2,s=4*q[o];
   if(i<7)piece(m,q,4*(i-1),s,at);
   else{
    m.fill(0);m[0]=m[5]=m[10]=s;m[13]=at;
    m[14]=4*q[o+1];m[15]=1
   }
   put(this.joints[i],i>6?this.ray:this.socket,m)
  }
 }
 draw(gl,v,vp,n,reflect){
  let frames=this.frames,orb=this.orb,handle=this.handle;
  if(reflect){
   frames=this.reflected??=new Float32Array(160);frames.set(this.frames);
   for(let i=0;i<160;i+=16){
    frames[i]*=-1;frames[i+4]*=-1;frames[i+8]*=-1;
    frames[i+12]=reflect[0]-frames[i+12];frames[i+13]+=reflect[1];frames[i+14]+=reflect[2]
   }
   orb=frames.subarray(12,15);
   handle=[reflect[0]-handle[0],reflect[1]+handle[1],reflect[2]+handle[2]]
  }
  const {p,u}=this.pg;
  gl.useProgram(p);gl.uniformMatrix4fv(u.vp,false,vp);
  gl.uniformMatrix4fv(u.frames,false,frames);
  gl.uniform3fv(u.eye,v.eye);gl.uniform3fv(u.orb,orb);gl.uniform3fv(u.handle,handle);
  gl.uniform1f(u.charge,n.heat);gl.uniform1f(u.flash,this.flash);gl.uniform1f(u.clock,this.clock);
  gl.activeTexture(gl.TEXTURE15);gl.bindTexture(gl.TEXTURE_2D,this.map);gl.activeTexture(gl.TEXTURE0);
  gl.bindVertexArray(this.vao);
  gl.drawElements(gl.TRIANGLES,this.info.solid,gl.UNSIGNED_SHORT,0);
  gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE);gl.depthMask(false);
  gl.drawElements(gl.TRIANGLES,this.info.count-this.info.solid,gl.UNSIGNED_SHORT,this.info.solid*2);
  gl.depthMask(true);gl.disable(gl.BLEND);gl.bindVertexArray(null)
 }
 light(fx,p){
  const n=p.nova,at=this.orb,h=n.heat,q=n.focus,k=this.flash;
  const right=unit(this.socket,0),top=unit(this.socket,8);
  const pink=[1,.048,.64],plasma=[.64,.17,1],ice=[.09,.82,1];
  const pulse=.91+.09*Math.sin(this.clock*4.3);
  if(this.settle>0){
   const lock=this.settle/.31;
   fx.loop(this.handle,.145*(1-lock)+.025,right,top,.011,ice,lock,0,TAU,0,24);
   fx.spot(this.handle,.16*lock,plasma,.56*lock)
  }
  fx.spot(at,.211*pulse+.21*h+.25*k,plasma,.17+.23*q);
  fx.spot(at,.087+.055*h,pink,.14+.41*h);
  if(q+k<.016)return;
  const v=sat(q+k);
  fx.spot(at,.39+.96*h+.43*k,ice,v*.81,.007+.011*h);
  fx.spot(at,.012+.008*h,pink,.64*v,.38+.29*h);
  for(let i=0;i<3;i++){
   fx.loop(at,.19+.036*i+.16*h,right,top,.006+.006*h,[plasma,pink,ice][i],(.54+.3*h)*v,TAU*.333*i+this.clock*(i===1?3:-2),2.15,.036,24)
  }
  for(let i=0;i<19;i++){
   const x=(this.clock*.85+i*.618)%1,a=i*2.4+this.clock*1.5+x;
   const d=add(right.map(v=>v*Math.cos(a)),top,Math.sin(a));
   const tip=add(at,d,.12+(1-x)*(.19+.59*h));
   fx.line(tip,add(tip,d,.02+.082*x),.008+.007*h,i%2?ice:pink,v*x,0)
  }
 }
}
export function parseStaff(buffer){
 const head=new DataView(buffer);
 if(head.getUint32(0)!==0x4e475232)throw Error('Invalid Neon Gravity');
 let k=8;
 const take=(T,n)=>{const v=new T(buffer,k,n);k+=v.byteLength;return v};
 const info=JSON.parse(new TextDecoder().decode(take(Uint8Array,head.getUint32(4,true))));
 if(info.verts!==46696||info.count!==246690||info.parts.length!==10||info.materials.length!==88)throw Error('Incomplete staff');
 const attrs=take(Uint8Array,info.verts*44),ids=take(Uint16Array,info.count),frames=take(Float32Array,info.frames);
 const image=take(Uint8Array,info.texture);
 if(k!==buffer.byteLength)throw Error('Staff data length mismatch');
 return {image,create:(e,star)=>new NeonGravity(e,info,attrs,ids,frames,star)}
}
