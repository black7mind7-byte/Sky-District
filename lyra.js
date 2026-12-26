import {gripAttribute,changeGrip,parseStaff} from './gravity.js?build=150';
// Optional character. The flight controller, contacts, camera, story and damage
// are shared. Pose the attached humanoid in its own bind space before Z-up.
import {basis,forward,mix,ease,sat,norm,add,cross,dot} from './numbers.js?build=150';
import {joint} from './pilot.js?build=150';
import {strideLength} from './flight.js?build=150';
const vs=`#version 300 es
layout(location=0) in vec3 coord;
layout(location=1) in vec3 normal;
layout(location=2) in vec2 tex;
layout(location=3) in uvec4 j;
layout(location=4) in vec4 weights;
layout(location=5) in vec3 pad;
layout(location=6) in vec3 fittedNormal;
uniform mat3 rightGlove,leftGlove;
uniform float balance;
uniform mat4 vp,bones[57];
out vec3 P,N;
out vec2 uv;
void main(){
 mat4 skin=bones[j.x]*weights.x+bones[j.y]*weights.y+bones[j.z]*weights.z+bones[j.w]*weights.w;
 mat3 glove=j.x>=33u&&j.x<=48u?leftGlove:rightGlove;
 P=(skin*vec4(coord,1.)).xyz+glove*(pad*(1.-balance)*1.e-6);
 N=balance<.5&&dot(fittedNormal,fittedNormal)>1.?glove*(fittedNormal/127.):mat3(skin)*normal;
 uv=tex;
 gl_Position=vp*vec4(P,1.);
}`;
const fs=`#version 300 es
precision highp float;
uniform sampler2D diffuse,neon,surface;
uniform vec3 eye,core,at,handle,shaft;
uniform vec4 iris,echo;
uniform float t,twin;
in vec3 P,N;
in vec2 uv;
out vec4 result;
void main(){
 vec3 n=normalize(N),v=normalize(eye-P);
 vec3 paint=texture(diffuse,uv).rgb;
 vec3 lamps=texture(neon,uv).rgb*.94;
 // Original glTF roughness (G) and metalness (B) modulate reflections.
 vec2 response=texture(surface,uv).gb;
 float sheen=1.-response.x,metal=response.y;
 vec3 r=reflect(-v,n);
 float edge=pow(1.-clamp(dot(v,n),0.,1.),3.);
 float key=.42+.49*smoothstep(-.7,1.,dot(n,normalize(vec3(.4,-.5,.85))))+.25*max(n.z,0.);
 float gloss=pow(max(0.,dot(r,normalize(vec3(-.47,.18,.89)))),mix(11.,72.,sheen*sheen));
 float strip=pow(clamp(1.-abs(r.z*.93+.32*r.x-.36),0.,1.),mix(7.,22.,sheen));
 vec3 rim=mix(vec3(.99,.12,.58),vec3(.07,.84,1.),.5+.5*n.y);
 vec3 spec=mix(vec3(.92,.89,1.),mix(paint,vec3(.96,.9,1.),.34),metal);
 vec3 lit=paint*key+spec*(gloss*.46+strip*.23)*(.27+.74*sheen+.46*metal)+rim*edge*(.23+.15*sheen+.29*metal);
 vec3 gold=vec3(1.,.65,.14);
 float along=sin(t*3.2+(P.z-at.z)*9.);
 float electric=clamp(max(max(lamps.r,lamps.g),lamps.b)*2.3,0.,1.);
 lit+=mix(lamps*(.87+.085*along),gold*electric,core.y);
 lit+=gold*(core.x*(.21+edge+exp(-abs(length(P-at)-core.z*1.7)*11.))+edge*.67*core.y);
 vec3 w=iris.xyz-P,h=echo.xyz-P;
 lit+=iris.w*vec3(.42,.062,.68)*max(0.,dot(n,normalize(w)))/(1.+8.*dot(w,w));
 lit+=echo.w*vec3(.65,.15,.48)/(1.+.17*dot(h,h));
 vec3 palm=P-handle;
 float radius=length(palm-shaft*dot(palm,shaft));
 float ao=(1.-smoothstep(.0196,.037,radius))*(1.-smoothstep(.037,.061,abs(dot(palm,shaft))));
 lit*=1.-.43*ao;
 lit=mix(lit,lit.bgr*vec3(.68,.81,1.)+vec3(.46,.34,.78)*edge,twin);
 result=vec4(lit,1.);
}`;
// Matrices are column-major. All 57 skin transforms share a single upload.
function mul(out,a,b){
 for(let k=0;k<16;k+=4){
  for(let i=0;i<3;i++)out[k+i]=a[i]*b[k]+a[4+i]*b[k+1]+a[8+i]*b[k+2]+a[12+i]*b[k+3]
 }
 out[15]=1
}
function transform(m,x,y,z,w,tx,ty,tz){
 m[0]=1-2*(y*y+z*z);m[4]=2*(x*y-z*w);m[8]=2*(x*z+y*w);
 m[1]=2*(x*y+z*w);m[5]=1-2*(x*x+z*z);m[9]=2*(y*z-x*w);
 m[2]=2*(x*z-y*w);m[6]=2*(y*z+x*w);m[10]=1-2*(x*x+y*y);
 m[12]=tx;m[13]=ty;m[14]=tz;m[15]=1
}
function rotate(q,i,ax,angle){
 const a=Math.sin(angle*.5),b=Math.cos(angle*.5);
 const x=q[i],y=q[i+1],z=q[i+2],w=q[i+3];
 const u=ax[0]*a,v=ax[1]*a,h=ax[2]*a;
 q[i]=w*u+x*b+y*h-z*v;q[i+1]=w*v+y*b+z*u-x*h;
 q[i+2]=w*h+z*b+x*v-y*u;q[i+3]=w*b-x*u-y*v-z*h
}
function aimJoint(m,target,weight,src=[m[4],m[5],m[6]]){
 if(weight<.001)return;
 const axis=cross(src,target),d=Math.hypot(...axis);
 if(d<1e-6)return;
 const a=Math.atan2(d,dot(src,target))*weight,c=Math.cos(a),s=Math.sin(a),n=norm(axis);
 for(let i=0;i<12;i+=4){
  const v=[m[i],m[i+1],m[i+2]],w=cross(n,v),h=dot(n,v)*(1-c);
  for(let k=0;k<3;k++)m[k+i]=v[k]*c+w[k]*s+n[k]*h
 }
}
// The open left glove sweeps across the outer surface of the belt pistol
// in the original unarmed clips. Add only the shoulder abduction needed to
// clear its crown, leaving the elbow, wrist and fingers in the authored pose.
function clearBelt(rig){
 const {world,names,pair}=rig;
 const mount=pair.sockets[1],arm=world[names.LeftArm],fore=world[names.LeftForeArm],hand=world[names.LeftHand];
 const S=joint(arm),O=joint(mount),Z=[mount[8],mount[9],mount[10]];
 const normal=dot(add(S,O,-1),Z);
 const ref=add(add(joint(hand),S,-1),add(joint(fore),S,-1),.82);
 const tangent=norm(add(ref,Z,-dot(ref,Z)));
 let correction=0;
 for(const [point,r] of [[joint(fore),.042],[joint(fore,0,.093,0),.051],[joint(fore,0,.158,0),.053],[joint(hand),.052],[joint(hand,0,.067,.016),.055],[joint(hand,0,.147,.023),.058]]){
  const d=add(point,O,-1),dx=dot(d,[mount[0],mount[1],mount[2]]),dy=dot(d,[mount[4],mount[5],mount[6]]);
  const away=Math.max(0,dx-.094,-.247-dx,dy-.148,-.075-dy);
  const k=sat(1-(away-r)/.20);
  if(k<=0||dot(d,Z)>=r+.039)continue;
  const delta=add(point,S,-1),h=dot(delta,Z),along=dot(tangent,delta);
  const len=Math.max(.01,Math.hypot(along,h));
  const a=Math.asin(sat((r+.039-normal)/len,-.99,.99))-Math.atan2(h,Math.max(.001,along));
  const weight=k*k*(3-2*k);
  correction=Math.max(correction,Math.min(.755,a)*weight)
 }
 if(correction>0){
  aimJoint(arm,Z,correction*(2/Math.PI),tangent);
  mul(rig.bones[names.LeftArm],arm,rig.bind[names.LeftArm])
 }
}
const stride=58*4;
function unpack(bytes,info){
 const out={};
 for(const [name,[start,count,len,moving]] of Object.entries(info.clips)){
  const a=new Float32Array(bytes.buffer,bytes.byteOffset+start,stride+(count-1)*moving.length*4);
  const frames=new Float32Array(count*stride);
  frames.set(a.subarray(0,stride));
  let n=stride;
  for(let i=1;i<count;i++){
   let k=i*stride;frames.copyWithin(k,0,stride);
   for(const j of moving)for(let l=0;l<4;l++)frames[k+4*j+l]=a[n++]
  }
  out[name]={frames,count,len}
 }
 return out
}
function matrices(array){return Array.from({length:57},(_,i)=>array.subarray(i*16,i*16+16))}
const X=[1,0,0],Y=[0,1,0],Z=[0,0,1];
// The original tracks have mirrored heel strikes half a cycle apart. Re-time
// each support leg against travelled metres. Preserve a continuous upper-body
// clock and stretch only the free leg's recovery as the stride gets longer.
const smooth=v=>{v=sat(v);return v*v*(3-2*v)};
function strideClock(phase,ratio,contact){
 if(ratio<=1.0001)return phase;
 const plant=contact/ratio;
 if(phase<=plant)return phase*ratio;
 const x=(phase-plant)/(1-plant),slope=(1-contact)/(1-plant);
 // A short quadratic transition at each end makes the swing C1 at toe-off.
 const a=.107,mid=(slope-a*ratio)/(1-a);
 const ramp=r=>r*ratio+(mid-ratio)*r*r/(2*a);
 const u=x<a?ramp(x):x>1-a?slope-ramp(1-x):mid*x+a*(ratio-mid)*.5;
 return contact+u*(1-plant)
}
function legTime(phase,side,ratio,plant){
 const x=(phase+side)%1;
 return (strideClock(x,ratio,plant)+side)%1
}
function cycleSample(clip,phase,dst,first,last){
 const u=phase*(clip.count-1),i=Math.floor(u),d=u-i,a=clip.frames;
 for(let j=first;j<last;j+=4){
  const s=i*stride+j,e=s+stride;
  const sign=j<228&&a[s]*a[e]+a[s+1]*a[e+1]+a[s+2]*a[e+2]+a[s+3]*a[e+3]<0?-1:1;
  for(let k=0;k<4;k++)dst[j+k]=mix(a[s+k],a[e+k]*sign,d)
 }
}
function gaitSample(clip,phase,ratio,plant,dst){
 const lead=.5*plant*(1-1/ratio);
 cycleSample(clip,(phase+lead)%1,dst,0,stride);
 cycleSample(clip,legTime(phase,.5,ratio,plant),dst,26*4,30*4);
 cycleSample(clip,legTime(phase,0,ratio,plant),dst,49*4,53*4)
}
function locomotion(rig,p,dt){
 const phase=p.gaitPhase||0,h=p.horizontal,dist=strideLength(h);
 const run=smooth((h-1.48)/1.63),walk=rig.walkFrame,fast=rig.runFrame;
 gaitSample(rig.clips.Walk,phase,dist/1.324,.62,walk);
 gaitSample(rig.clips.Run,phase,Math.max(1,dist/2.12155),.417,fast);
 const b=rig.blend,q=rig.q;
 const prev=rig.clip==='Run'||rig.clip==='Walk';
 rig.stepBlend=!rig.clip?1:prev?Math.min(1,rig.stepBlend+dt*10):Math.min(1,dt*10);
 const weight=smooth(rig.stepBlend);
 if(!prev)rig.beforeStep.set(b);
 const start=rig.beforeStep;
 for(let j=0;j<stride;j+=4){
  let dot=0;
  for(let n=0;n<4;n++)dot+=walk[j+n]*fast[j+n];
  const flip=j<228&&dot<0?-1:1;
  dot=0;
  for(let n=j;n<j+4;n++){q[n]=mix(walk[n],fast[n]*flip,run);dot+=start[n]*q[n]}
  const hemisphere=j<228&&dot<0?-1:1;
  let length=0;
  for(let n=j;n<j+4;n++){b[n]=mix(start[n],hemisphere*q[n],weight);length+=b[n]*b[n]}
  if(j<228){const inv=1/Math.sqrt(length||1);for(let n=j;n<j+4;n++)b[n]*=inv}
 }
 rig.clip=run<.5?'Walk':'Run';rig.time=phase*rig.clips[rig.clip].len;
 rig.q.set(b);

}
// Solve in metres, after clip blending and before the weapon sockets.
// A stance point moves backwards exactly as far as the root moved. The
// support reference rolls from heel to toe. No scaling of the shin or thigh.
function stepPose(rig,p,phase,h,weight){
 const {world,bones}=rig,dir=forward(p.facing),side=[-dir[1],dir[0],0],dist=strideLength(h);
 const run=smooth((h-1.48)/1.63),stride=dist,feet=[];
 const contact=mix(.737,.686,run);
 const u=phase%.5,mid=.5*contact/stride;
 const bounce=mix(-Math.cos(4*Math.PI*u),-Math.cos(4*Math.PI*(u-mid)),run);
 const lift=.934+.031*bounce-.011*run;
 let offset=p.z+lift-(world[26][14]+world[49][14])*.5;
 for(const l of [26,49]){
  const sign=l===26?1:-1;
  const H=joint(world[l]),A=joint(world[l+2]);
  const heel=joint(bones[l+2],-.172*sign,0,-.071),toe=joint(bones[l+3],-.172*sign,0,.162);
  const travel=((phase+(sign===1?.5:0))%1)*stride;
  const x=sat((travel-contact)/(stride-contact));
  const roll=smooth((heel[2]-toe[2]+.009)/.018);
  const normX=mix(-.0762,.1568,roll);
  const swing=x*(1-x),flick=(stride-contact)*swing*(1-2*x)/(1+(3+2*stride)*swing);
  const y=sign*mix(.142,.107,run);
  const target=mix(.378,.309,run)-Math.min(travel,contact)+contact*smooth(x)-flick;
  const clear=(.093+.124*run)*Math.sin(Math.PI*x);
  const goal=[0,0,p.z+clear+A[2]-Math.min(heel[2],toe[2])];
  const arc=run*.54*smooth(swing*4);
  for(let i=0;i<2;i++){
   const rel=dir[i]*(target+normX)+side[i]*(y+sign*.0028);
   const dx=rel-(mix(heel[i],toe[i],roll)-A[i]);
   goal[i]=mix(A[i],(i?p.y:p.x)+dx,weight*(1-arc))
  }
  const a=rig.offsets[(l+1)*3+1],b=rig.offsets[(l+2)*3+1];
  const reach=a+b-.005,xy=(goal[0]-H[0])**2+(goal[1]-H[1])**2;
  const limit=goal[2]+Math.sqrt(Math.max(.28,reach*reach-xy))-H[2];
  offset=Math.min(offset,limit);
  feet.push({l,goal,a,b})
 }
 return {offset,feet}
}
// Establish both planted foot targets in the moving deck frame. Offsets
// follow the water normal even while the boots are on a steep face.
function surfFeet(rig,p){
 const {world,bones,names}=rig,{axes,brace}=p.actor;
 const up=axes.slice(6),anchor=p.position;
 const H=joint(world[names.Hips]);
 const footPlane=[],k=.84-brace*.137-.082*(p.actor.tuck||0);
 let drop=k-dot(add(H,anchor,-1),up);
 for(const l of [26,49]){
  const sign=l===26?1:-1;
  const ankle=joint(world[l+2]);
  const heel=joint(bones[l+2],-.172*sign,0,-.071);
  const toe=joint(bones[l+3],-.172*sign,0,.162);
  const contact=Math.min(dot(add(heel,ankle,-1),up),dot(add(toe,ankle,-1),up));
  const mark=add(add(anchor,axes.slice(0,3),sign*.185-.018),axes.slice(3,6),sign*.313);
  const goal=add(mark,up,.007-contact);
  const a=rig.offsets[(l+1)*3+1],b=rig.offsets[(l+2)*3+1];
  const d=add(joint(world[l]),goal,-1),high=dot(up,d);
  drop=Math.min(drop,Math.sqrt(Math.max(.1,(a+b-.008)**2-dot(d,d)+high*high))-high);
  footPlane.push({l,goal,a,b})
 }
 for(let i=0;i<57;i++){
  for(let j=0;j<3;j++){world[i][12+j]+=drop*up[j];bones[i][12+j]+=drop*up[j]}
 }
 return {feet:footPlane,surf:true}
}
function fitStep(rig,step,compose,weight){
 const {world,bones,bind}=rig;
 for(const {l,goal,a,b} of step.feet){
  const H=joint(world[l]),K=joint(world[l+1]),A=joint(world[l+2]);
  goal[2]=mix(A[2],goal[2],weight);
  const ray=add(goal,H,-1),n=norm(ray),d=sat(Math.hypot(...ray),Math.abs(a-b)+.001,a+b-.0003);
  const axis=add(K,H,-1),pole=add(axis,n,-dot(axis,n));
  const forwardKnee=norm([rig.root[8],rig.root[9],step.surf?rig.root[10]:0]);
  const hint=add(forwardKnee,n,-dot(n,forwardKnee));
  const bend=norm(add(pole,hint,Math.max(.047,.094-dot(pole,hint))));
  const extent=(a*a+d*d-b*b)/(2*d),drop=Math.sqrt(Math.max(0,a*a-extent*extent));
  const target=add(add(H,n,extent),bend,drop);
  aimJoint(world[l],norm(add(target,H,-1)),1);
  mul(bones[l],world[l],bind[l]);compose(l+1);
  const end=add(H,n,d);
  aimJoint(world[l+1],norm(add(end,target,-1)),1);
  mul(bones[l+1],world[l+1],bind[l+1]);
  for(let j=l+2;j<=l+3;j++){
   for(let i=0;i<3;i++)world[j][12+i]+=end[i]-A[i];
   mul(bones[j],world[j],bind[j])
  }
 }
}
class Lyra{
 constructor(e,info,offsets,bind,clips,verts,indices,maps,staff){
  this.staff=staff;
  const gl=e.gl;
  this.info=info;this.offsets=offsets;this.bind=matrices(bind);this.clips=clips;
  this.names=Object.fromEntries(info.joints.map((k,i)=>[k,i]));
  this.pg=e.program(gl,vs,fs);
  this.vao=gl.createVertexArray();gl.bindVertexArray(this.vao);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,verts,gl.STATIC_DRAW);
  [[3,gl.FLOAT,0],[3,gl.FLOAT,12],[2,gl.FLOAT,24],[4,gl.UNSIGNED_BYTE,32],[4,gl.FLOAT,36]].forEach(([n,type,off],i)=>{
   gl.enableVertexAttribArray(i);
   if(i===3)gl.vertexAttribIPointer(i,n,type,52,off);
   else gl.vertexAttribPointer(i,n,type,false,52,off)
  });
  this.padding=gripAttribute(gl,info.verts);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,indices,gl.STATIC_DRAW);
  gl.bindVertexArray(null);
  this.maps=maps.map((bitmap,i)=>{
   const tex=gl.createTexture();
   gl.activeTexture(gl.TEXTURE13+i);gl.bindTexture(gl.TEXTURE_2D,tex);
   gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,bitmap);
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
   gl.generateMipmap(gl.TEXTURE_2D);
   return tex
  });
  gl.activeTexture(gl.TEXTURE0);
  this.root=new Float32Array(16);this.local=new Float32Array(16);
  this.world=matrices(new Float32Array(57*16));
  this.uniform=new Float32Array(57*16);this.bones=matrices(this.uniform);
  this.twin=this.uniform.slice();this.blend=new Float32Array(stride);this.q=this.blend.slice();
  this.time=0;this.clip='';this.tilt=this.bank=this.mount=0;
  this.stepBlend=0;this.walkFrame=this.q.slice();this.runFrame=this.q.slice();this.beforeStep=this.q.slice();
 }
 get gear(){return this.surfing?this.staff:this.dual||this.staff}
 async loadDual(e){
  if(this.pair)return this.pair;
  if(!this.pending){
   const module=this.failedPair?import('./butterfly.js?build=150&retry=1'):import('./butterfly.js?build=150');
   this.pending=Promise.all([module,fetchModel('butterfly')])
    .then(([lib,data])=>lib.loadPair(e,data,texture,this.staff))
    .then(pair=>this.pair=pair).catch(err=>{this.failedPair=true;this.pending=null;throw err})
  }
  return this.pending
 }
 equip(gl,p,pair){
  if(pair!==this.dual){
   const old=this.gear;
   changeGrip(gl,this.padding,this.dual?.pads,pair?.pads);
   this.dual=pair;
   const gear=this.gear;
   gear.raise=gear.aim=gear.focus=gear.push=gear.flash=gear.charged=0;
   gear.cast=gear.target=gear.swing=gear.action=null;
   gear.heading=old.heading??p.facing;
   gear.settle=.31
  }
  p.dual=!!pair
 }
 pose(name,dt,rate,once=false){
  const {frames:a,count,len}=this.clips[name],b=this.blend;
  const fresh=!this.clip;
  if(name!==this.clip){
   const gait=/^(Run|Walk)$/;
   this.time=gait.test(name)&&gait.test(this.clip)?(this.time/this.clips[this.clip].len%1)*len:0;
   this.clip=name
  }
  this.time+=dt*rate;
  const u=(once?Math.min(1,this.time/len):this.time/len%1)*(count-1);
  const k=Math.min(count-2,Math.floor(u)),d=u-k,alpha=fresh?1:ease(once?22:13,dt);
  for(let j=0;j<stride;j+=4){
   const start=stride*k+j,end=start+stride;
   const flip=j<228&&(a[start]*a[end]+a[start+1]*a[end+1]+a[start+2]*a[end+2]+a[start+3]*a[end+3]<0)?-1:1;
   let delta=0;
   for(let i=0;i<4;i++){
    const val=mix(a[start+i],a[end+i]*flip,d);
    delta+=b[i+j]*val;this.q[j+i]=val
   }
   let length=0;
   for(let i=j;i<j+4;i++){
    b[i]=mix(b[i],delta<0&&j<228?-this.q[i]:this.q[i],alpha);length+=b[i]*b[i]
   }
   if(j<228){length=1/Math.sqrt(length||1);for(let i=j;i<j+4;i++)b[i]*=length}
  }
  this.q.set(b)
 }
 sample(p,dt){
  const a=p.actor||{},riding=p.ground&&p.support?.fish,h=p.horizontal;
  this.surfing=!!a.surf;
  const boost=p.dash>0||p.dive||a.flight>.78&&p.run;
  const airborne=!p.ground&&!a.surf,run=h>2.295,slide=p.ground&&!riding&&!a.surf&&h>=10.15;
  this.sliding=slide;
  let clip='Idle',rate=1,once=false;
  if(a.surf){rate=.62}
  else if(riding){rate=.9}
  else if(!airborne){
   if(slide){clip='Jump_Land';rate=this.clip!=='Jump_Land'||this.time<.17?1.74:0;once=true}
   else if(p.land>(h>.4?.79:.05)&&p.impact>.36){clip='Jump_Land';rate=1.54;once=true}
   else if(h>.14){clip=run?'Run':'Walk'}
   else if(p.story?.campaign?.celebration>0)clip='Dance_Celebrate'
  }else if(boost)clip='Fly_Boost';
  else if(p.power||p.glide||a.flight>.21)clip='Fly_Forward';
  else if(p.actor||p.story?.holding)clip='Fly_Hover';
  else if(p.jump>.1){clip='Jump_Start';rate=2.46;once=true}
  else clip='Jump_Air';
  const stepping=clip==='Walk'||clip==='Run';
  if(stepping)locomotion(this,p,dt);else this.pose(clip,dt,rate,once);
  const {q,world,root,bones,names,offsets,local}=this;
  const turn=(name,axis,t)=>rotate(q,names[name]*4,axis,t);
  const angle=Math.atan2(p.vz,Math.max(.1,h));
  let pitch=a.pitch||0;
  if(clip==='Fly_Forward')pitch=a.flight!==undefined?-.38+p.pitch*.72:(p.glide?-.28:-.52)+sat(angle,-1.1,1.4)*.72;
  if(clip==='Fly_Boost')pitch=(p.dive&&!p.actor?-.53:-.14)+sat(angle,-1.23,1.35)*.72;
  const k=ease(12,dt);
  this.tilt=mix(this.tilt,pitch,k);this.bank=mix(this.bank,a.roll??p.bank*.87,k);
  this.mount=mix(this.mount,riding?1:0,k);
  const shoulder=Number(a.reply||0)+Number(a.reach||0);
  if(this.mount||shoulder){
   const bend=this.mount*(.22+.17*(a.brace||0));
   for(const side of ['Left','Right']){
    turn(side+'UpLeg',X,bend);
    turn(side+'Leg',X,-2*bend);
    turn(side+'Foot',X,bend);
    turn(side+'Arm',Z,(side==='Right'?1:-1)*bend*.74)
   }
   turn('Spine1',X,.48*bend);
  }
  if(a.surf){
   this.tilt=a.pitch;this.bank=a.roll;this.mount=this.sole=this.stepBlend=0;
   turn('Spine',X,.147+.219*a.brace+.135*(a.tuck||0));turn('Spine1',X,.118+.118*(a.tuck||0));
   turn('Spine1',Y,-.32-.2*a.turn);turn('Spine2',Z,.219+.23*a.turn);
   turn('Neck',Y,-.297);turn('Head',Y,-.295+.071*a.turn);
   turn('Head',X,-.147-.134*a.brace);
  }
  if(a.glance)turn('Head',Y,-a.glance*.014);
  if(a.nod||shoulder)turn('Head',X,.12*(a.nod||0)+.064*shoulder);
  if(airborne)turn('Head',X,this.tilt*.61);
  // glTF faces +Z and uses Y-up. Rotate about hips in the air, the saddle on mounts.
  const gear=this.gear;
  const stance=a.surf?0:gear.prepare(this,p,dt);
  if(stepping){
   // Keep the hips travelling along the stride while aiming with the torso.
   const twist=sat(stance,-1.04,1.04)*smooth(this.stepBlend);
   turn('Hips',Y,-twist);
   turn('Spine',Y,twist*.52);
   turn('Spine1',Y,twist*.48)
  }
  const axes=a.surf?a.axes:basis(p.facing+stance,this.tilt,this.bank);
  const pivot=airborne?1.047:0;
  for(let i=0;i<3;i++){
   root[i]=-axes[3+i];root[4+i]=axes[6+i];root[8+i]=axes[i];
   root[12+i]=(i===0?p.x:i===1?p.y:p.z+pivot)-axes[6+i]*pivot
  }
  root[15]=1;
  const compose=i=>{
   const j=4*i,d=3*i;
   transform(local,q[j],q[j+1],q[j+2],q[j+3],i===1?q[228]*2:offsets[d],i===1?q[229]*2:offsets[d+1],i===1?q[230]*2:offsets[d+2]);
   const par=this.info.parents[i],m=world[i];
   mul(m,par<0?root:world[par],local);
   if(a.surf){
    if(i===names.LeftArm||i===names.RightArm||i===names.LeftForeArm||i===names.RightForeArm){
     const sign=i===names.LeftArm||i===names.LeftForeArm?-1:1;
     const elbow=i===names.LeftForeArm||i===names.RightForeArm;
     const fold=a.tuck||0;
     const lift=.49-.23*a.drive+(elbow?.09:0)+sign*.33*a.turn+.062*Math.sin(a.t*3+sign)+.49*fold;
     const reach=sign*(.924-.085*a.brace)*(1-(elbow?1.26:.51)*fold);
     const lean=(elbow?.36+.186*sign:.13*sign-.201)+fold*(elbow?.36:.34);
     aimJoint(m,norm([0,1,2].map(z=>axes[3+z]*reach-axes[6+z]*lift+axes[z]*lean)),1)
    }
   }else if(i>=names.RightArm&&i<=names.RightHand||this.dual&&i>=names.LeftArm&&i<=names.LeftHand)gear.solve(this,p,m,i);
   if(!this.dual&&i===names.LeftArm&&a.reply)aimJoint(m,forward(p.facing-.1,.81),a.reply*.83);
   mul(bones[i],m,this.bind[i])
  }
  // Establish the ground offset before solving the reach. RightArm through
  // RightHandPinky3 is a contiguous subtree of RightShoulder in this model.
  const start=names.RightArm,end=names.RightHandPinky3;
  const other=names.LeftArm,last=names.LeftHandPinky3;
  for(let i=0;i<57;i++)if((i<start||i>end)&&(!this.pair||i<other||i>last))compose(i);
  const at=(name,x,y,z)=>joint(bones[names[name]],x,y,z);
  // Sample both soles, so landings and the boarding shot share the visual floor.
  let floor=Infinity;
  for(const [side,h] of [['Right',-.172],['Left',.172]]){
   floor=Math.min(floor,at(side+'Foot',h,0,-.071)[2],at(side+'ToeBase',h,0,.162)[2])
  }
  const weight=smooth(this.stepBlend),step=stepping?stepPose(this,p,p.gaitPhase||0,h,weight):null;
  const dz=step?mix(p.z-floor,step.offset,weight):p.z-floor;
  this.sole=a.surf?0:mix(this.sole||0,airborne?0:sat(dz,-.185,.185),airborne?k:1);
  for(let i=0;i<57;i++){bones[i][14]+=this.sole;world[i][14]+=this.sole}
  if(a.surf)fitStep(this,surfFeet(this,p),compose,1);
  else if(step)fitStep(this,step,compose,weight);
  for(let i=start;i<=end;i++)compose(i);
  if(this.pair){
   if(a.surf)this.pair.waist(this,dt);
   if(!a.surf&&!this.dual){
    this.pair.waist(this,dt);
    compose(other);compose(names.LeftForeArm);compose(names.LeftHand);
    clearBelt(this)
   }
   for(let i=a.surf||this.dual?other:other+1;i<=last;i++)compose(i)
  }
  if(a.surf)this.staff.stow(this,p,dt);
  else gear.follow(this,p);
  this.anchors={
   hand:gear.handle,fore:joint(world[names.RightForeArm]),
   chest:at('Spine1',0,1.313,-.189),
   feet:[at('LeftFoot',.172,.043,-.045),at('RightFoot',-.172,.043,-.045)]
  }
 }
 draw(e,p,v,vp,t,mirror){
  const {gl}=e,{u}=this.pg;
  const pos=p.position;
  let skin=this.uniform;
  if(mirror){
   skin=this.twin;skin.set(this.uniform);
   for(let i=0;i<skin.length;i+=16){
    skin[i]*=-1;skin[i+4]*=-1;skin[i+8]*=-1;
    skin[i+12]=mirror[0]+pos[0]-skin[i+12];
    skin[i+13]+=mirror[1]-pos[1];skin[i+14]+=mirror[2]-pos[2]+.12*Math.sin(2*t)
   }
  }
  gl.useProgram(this.pg.p);
  gl.uniformMatrix4fv(u.vp,false,vp);gl.uniform3fv(u.eye,v.eye);gl.uniform3fv(u.at,mirror||pos);
  const hand=this.world[this.names.RightHand],left=this.world[this.names.LeftHand],gear=this.gear;
  const flip=mirror?-1:1;
  gl.uniform1f(u.balance,+!!this.surfing);
  gl.uniformMatrix3fv(u.leftGlove,false,[flip*left[0],left[1],left[2],flip*left[4],left[5],left[6],flip*left[8],left[9],left[10]]);
  gl.uniformMatrix3fv(u.rightGlove,false,[flip*hand[0],hand[1],hand[2],flip*hand[4],hand[5],hand[6],flip*hand[8],hand[9],hand[10]]);
  gl.uniform3fv(u.handle,gear.handle);
  gl.uniform3fv(u.shaft,gear.socket.subarray(4,7));
  gl.uniformMatrix4fv(u.bones,false,skin);gl.uniform3fv(u.core,mirror?[0,0,0]:p.coat||[0,0,0]);
  gl.uniform1f(u.t,t);gl.uniform1f(u.twin,mirror?1:0);
  e.iris.lighting(gl,u,p);
  for(let i=0;i<3;i++){
   gl.activeTexture(gl.TEXTURE13+i);gl.bindTexture(gl.TEXTURE_2D,this.maps[i]);
   gl.uniform1i(i===2?u.surface:i?u.neon:u.diffuse,13+i)
  }
  gl.activeTexture(gl.TEXTURE0);gl.bindVertexArray(this.vao);
  gl.drawElements(gl.TRIANGLES,this.info.count,gl.UNSIGNED_INT,0);gl.bindVertexArray(null);
  const reflect=mirror&&[mirror[0]+pos[0],mirror[1]-pos[1],mirror[2]-pos[2]+.12*Math.sin(2*t)];
  if(!this.dual||this.surfing)this.pair?.render(gl,v,vp,0,reflect);
  if(mirror)gear.draw(gl,v,vp,p.nova,reflect)
 }
}
async function fetchModel(name){
 const response=await fetch(new URL('./'+name+'.bin'+new URL(import.meta.url).search,import.meta.url),{signal:globalThis.AbortSignal?.timeout?.(name==='butterfly'?22000:75000)});
 if(!response.ok)throw Error(name+' '+response.status);
 return response.arrayBuffer()
}
async function texture(imageBytes,type){
 const src=new Blob([imageBytes],{type});
 if(typeof createImageBitmap==='function')return await createImageBitmap(src);
 const url=URL.createObjectURL(src),image=new Image();
 try{image.src=url;await image.decode();return image}finally{URL.revokeObjectURL(url)}
}
export async function loadLyra(e){
 const [data,weapon]=await Promise.all([fetchModel('lyra'),fetchModel('gravity')]);
 const head=new DataView(data),staff=parseStaff(weapon);
 if(head.getUint32(0)!==0x4c595233)throw Error('Unknown pilot');
 let offset=8;
 const take=(Type,n)=>{const a=new Type(data,offset,n);offset+=a.byteLength;return a};
 const info=JSON.parse(new TextDecoder().decode(take(Uint8Array,head.getUint32(4,true))));
 if(info.tier!=='lyra'||info.version!==3||info.verts!==145509||info.joints.length!==57||info.count!==813108||info.joints[11]!=='RightHandThumb1')throw Error('Incompatible pilot');
 const offsets=take(Float32Array,171).slice(),bind=take(Float32Array,57*16).slice();
 const vertices=take(Uint8Array,52*info.verts),indices=take(Uint32Array,info.count);
 offset=(offset+3)&~3;
 const clips=unpack(take(Uint8Array,info.anim),info),maps=[];
 let sky;
 try{
  for(let i=0;i<3;i++){
   const n=head.getUint32(offset,true);offset+=4;
   maps.push(await texture(take(Uint8Array,n),'image/jpeg'));
   if(maps[i].width!==info.textureSizes[i]||maps[i].height!==maps[i].width)throw Error('Incomplete pilot texture')
  }
  if(offset!==data.byteLength)throw Error('Pilot length mismatch');
  sky=await texture(staff.image,'image/png');
  if(maps[0].width>e.gl.getParameter(e.gl.MAX_TEXTURE_SIZE))throw Error('Full texture size unsupported');
  return new Lyra(e,info,offsets,bind,clips,vertices,indices,maps,staff.create(e,sky))
 }finally{sky?.close?.();maps.forEach(m=>m.close?.())}
}
