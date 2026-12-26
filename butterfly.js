// Butterfly Kiss. Authored pistols, independently articulated from the two
// hand sockets. The staff stays alive on the animated Spine2 back plate.
import {add,cross,dot,forward,mix,norm,sat,TAU} from './numbers.js?build=150';
import {joint} from './pilot.js?build=150';
import {axes,put,unit,diff,between,project,flex,transport,turnGrip,trackSight} from './gravity.js?build=150';

const vs=`#version 300 es
layout(location=0) in vec3 pos;
layout(location=1) in vec3 normal;
layout(location=2) in vec2 uv;
layout(location=3) in uvec2 index;
uniform mat4 vp,frames[32];
uniform vec4 paint[28];
out vec3 P,N;
out vec4 base,emit;
out vec2 tex;
flat out int ink;
void main(){
 mat4 m=frames[index.x];
 P=(m*vec4(pos,1.)).xyz;
 mat3 a=mat3(m);
 N=a*(normal/max(vec3(1.e-12),vec3(dot(a[0],a[0]),dot(a[1],a[1]),dot(a[2],a[2]))));
 ink=int(index.y);base=paint[2*ink];emit=paint[2*ink+1];tex=uv;
 gl_Position=vp*vec4(P,1.);
}`;
const fs=`#version 300 es
precision highp float;
precision highp int;
in vec3 P,N;
in vec4 base,emit;
in vec2 tex;
flat in int ink;
uniform sampler2D enamel;
uniform vec3 eye;
uniform float charge,flash;
out vec4 result;
void main(){
 vec3 n=normalize(N),v=normalize(eye-P);
 if(dot(n,v)<0.)n=-n;
 vec3 r=reflect(-v,n);
 vec3 art=ink<=4?pow(texture(enamel,tex).rgb,vec3(2.12)):vec3(1.);
 vec3 pigment=art*base.rgb;
 float edge=pow(1.-clamp(dot(n,v),0.,1.),3.);
 float key=.34+.64*max(0.,dot(n,normalize(vec3(.39,-.52,.76))))+.12*n.z;
 float metal=base.w,smoothness=1.-emit.w;
 float strip=pow(max(0.,1.-abs(dot(r,vec3(.64,.23,.72))-.28)),26.);
 vec3 rim=mix(vec3(.19,.69,.94),vec3(1.,.12,.42),.5+.5*n.x);
 vec3 sky=mix(vec3(.22,.063,.33),vec3(.51,.7,.96),smoothstep(-.5,.8,r.z));
 sky+=vec3(1.,.85,.8)*(1.5*strip+pow(max(0.,r.z),24.));
 sky+=vec3(.92,.23,.56)*pow(max(0.,dot(r,normalize(vec3(.09,.62,.24)))),10.);
 vec3 c=pigment*key+mix(vec3(.045),pigment,metal)*sky*(.36+.77*smoothness);
 c+=rim*edge*(.061+.38*metal)+emit.rgb*art*(1.+charge*.58+flash*.22);
 if(ink==2||ink==3||ink==4)c+=rim*edge*(.23+.56*charge);
 if(ink==9||ink==10||ink==11||ink==13)c+=emit.rgb*(.38+charge);
 result=vec4(pow(c/(.88+.63*c),vec3(.48)),1.);
}`;

const up=[0,0,1],neg=v=>v.map(x=>-x);
const block=(a,i)=>a.subarray(i*16,i*16+16);
function local(m,q,i){
 const x=q[i+3],y=q[i+4],z=q[i+5],w=q[i+6];
 const k=2/(x*x+y*y+z*z+w*w||1),a=q[i+7],b=q[i+8],c=q[i+9];
 m[0]=a*(1-k*(y*y+z*z));m[1]=a*k*(x*y+z*w);m[2]=a*k*(x*z-y*w);
 m[4]=b*k*(x*y-z*w);m[5]=b*(1-k*(x*x+z*z));m[6]=b*k*(y*z+x*w);
 m[8]=c*k*(x*z+y*w);m[9]=c*k*(y*z-x*w);m[10]=c*(1-k*(x*x+y*y));
 m[12]=q[i];m[13]=q[i+1];m[14]=q[i+2];m[15]=1
}
function orient(f,top,mount){
 // Model forward is -X, up is +Y. Each mount is the calibrated glTF
 // Grip_R or Grip_L local transform, including the left-hand roll.
 const right=norm(cross(top,f));
 const axis=i=>add(add(f.map(x=>-x*mount[i]),top,mount[i+4]),right,mount[i+8]);
 return [axis(0),axis(1),axis(2)]
}
function aim(S,target,side,sign,A,B,mount,push,kick,height){
 const d=diff(target,S),axis=norm(d);
 let lateral=project(side,axis);
 if(dot(lateral,lateral)<.96)lateral=project(Math.abs(axis[2])>.9?[1,0,0]:up,axis);
 const vertical=norm(cross(axis,lateral));
 const top=norm(add(vertical,lateral,sign*(.075+.12*kick)));
 const wrist=orient(axis,top,mount);
 const upper=norm(add(add(axis,lateral,sign*(.33-.18*push)),vertical,-.69+.47*push-.19*kick));
 const fore=flex(wrist[1],norm(add(add(axis,lateral,-.088*sign),vertical,.23-.19*push+.26*kick)),.39);
 // Move the whole arm by the parallax at this muzzle's height. The two
 // rays converge on a single gameplay hit, including off-centre locks.
 let offset=add(upper.map(x=>x*A),fore,B);
 for(let j=0;j<3;j++)offset=add(offset,wrist[j],mount[12+j]);
 offset=add(offset,top,height);
 const perp=add(offset,axis,-dot(axis,offset)),inv=1/Math.max(.88,Math.hypot(...d));
 const f=norm(add(axis.map(x=>x*Math.sqrt(Math.max(.001,1-dot(perp,perp)*inv*inv))),perp,-inv));
 const arc=v=>add(transport(project(v,axis),axis,f).map(x=>x*Math.sqrt(Math.max(0,1-dot(v,axis)**2))),f,dot(v,axis));
 return {top:f,front:transport(top,axis,f),upper:arc(upper),fore:arc(fore)}
}

class Butterfly{
 constructor(e,staff,info,verts,ids,keys,pads,image){
  const {gl}=e;
  this.staff=staff;this.dual=true;this.info=info;
  this.pads=pads;this.keys=keys;this.mounts=[block(info.mount,0),block(info.mount,1)];
  this.frames=new Float32Array(32*16);this.joints=Array.from({length:32},(_,i)=>block(this.frames,i));
  this.q=info.bind.slice();this.local=new Float32Array(16);
  this.sockets=[this.joints[0],this.joints[16]];
  this.tips=[this.joints[9],this.joints[25]];
  this.clock=this.focus=this.push=this.raise=this.charged=0;
  const pg=this.pg=e.program(gl,vs,fs);
  this.vao=gl.createVertexArray();gl.bindVertexArray(this.vao);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,verts,gl.STATIC_DRAW);
  for(const [i,k,o] of [[0,3,0],[1,3,12],[2,2,24],[3,2,32]]){
   gl.enableVertexAttribArray(i);
   if(i===3)gl.vertexAttribIPointer(i,k,gl.UNSIGNED_BYTE,36,o);
   else gl.vertexAttribPointer(i,k,gl.FLOAT,false,36,o)
  }
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,ids,gl.STATIC_DRAW);
  gl.bindVertexArray(null);
  this.map=gl.createTexture();
  gl.activeTexture(gl.TEXTURE15);gl.bindTexture(gl.TEXTURE_2D,this.map);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,image);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  gl.generateMipmap(gl.TEXTURE_2D);gl.activeTexture(gl.TEXTURE0);
  gl.useProgram(pg.p);gl.uniform4fv(pg.u.paint,info.materials);gl.uniform1i(pg.u.enamel,15)
 }
 prepare(rig,p,dt){
  const turn=trackSight.call(this,p,dt);
  const {q,names}=rig,{pose}=this.info;
  q.set(pose.subarray(0,60),4*names.RightHandThumb1);
  q.set(pose.subarray(60),4*names.LeftHandThumb1);
  this.animate(p.nova);
  // Apply the same physical squeeze as the animated trigger, separately for
  // each hand and after the walk / flight blend. The other fingers stay closed.
  for(let id=0;id<2;id++){
   const t=sat(Math.atan2(this.q[55+id*160],this.q[56+id*160])*(360/(15.6*Math.PI)));
   if(t===0)continue;
   const at=4*(id?names.LeftHandIndex1:names.RightHandIndex1);
   for(let j=0;j<12;j+=4){
    let l=0;
    for(let k=j;k<j+4;k++){
     const v=q[at+k]=mix(q[at+k],this.info.press[id*12+k],t);
     l+=v*v
    }
    const inv=1/Math.sqrt(l);
    for(let k=j;k<j+4;k++)q[at+k]*=inv
   }
  }
  return turn
 }
 animate(n){
  const shot=this.cast,age=shot?.lead!=null?shot.age-shot.lead:Infinity;
  const b=this.barrel=shot?.barrel||0;
  let name='Dual_Ready',t=this.clock%2.4;
  if(this.active&&n.down){
   name=n.heat>.14?'Dual_Bloom':'Dual_Aim';
   if(n.heat>.14)t=.926*sat((n.heat-.14)/.86)
  }else if(this.active&&shot?.fast&&age<.20){
   name='Dual_Volley';t=.38*b+age*1.90
  }else if(this.active&&shot?.power>.55&&age<.86){
   name='Dual_Bloom';t=.94+age
  }else if(this.active&&shot&&!shot.fast&&age<.44){
   name='Dual_Fire';t=age
  }else if(this.aim>.03||this.active&&n.rapid)name='Dual_Aim';
  this.clip=name;this.progress=t;
  const [start,count,,tracks]=this.info.clips[name],data=this.keys,q=this.q;
  q.set(this.info.bind);
  let k=0;
  while(k<count-2&&data[start+k+1]<t)k++;
  const weight=sat((t-data[start+k])/(data[start+k+1]-data[start+k]));
  for(const [at,offset,size] of tracks){
   const index=offset+k*size;
   let dot=0;
   if(size===4)for(let j=0;j<4;j++)dot+=data[index+j]*data[index+j+size];
   for(let j=0;j<size;j++)q[at+j]=mix(data[index+j],data[index+j+size]*(dot<0?-1:1),weight)
  }
 }
 solve(rig,p,m,index){
  const {names,offsets,root}=rig;
  const id=Number(index>=names.LeftArm),arm=id?names.LeftArm:names.RightArm;
  const sign=id?-1:1;
  if(index===arm){
   const S=joint(m),mount=this.mounts[id],f=unit(root,8),side=neg(unit(root,0)),u=unit(root,4);
   const step=rig.clip==='Run'||rig.clip==='Walk'?Math.sin(TAU*rig.time/rig.clips[rig.clip].len)*sign:0;
   const flight=rig.clip.startsWith('Fly');
   const sway=.027*Math.sin(this.clock*2.85+id*.81)+.15*step;
   const relax=norm(add(add(f,side,sign*.18),u,(flight?-.46:-.27)+sway));
   const high=project(add(u,side,sign*.25),relax);
   let upper=norm(add(add(neg(u),f,.27+sway+(flight?.32:0)),side,sign*.35));
   let fore=norm(add(add(f,u,.047+sway),side,sign*.12));
   let front=relax,top=high;
   if(this.aim>0&&Math.hypot(...diff(this.target,S))>.001){
    const lateral=forward(p.facing+this.turn+Math.PI/2);
    // Recoil track of Frame_R/L is transferred upstream to the elbow.
    // This keeps a rigid grip and a clear line of fire throughout the kick.
    const kick=sat(-this.q[15+id*160]*53.5);
    const pose=aim(S,this.target,lateral,sign,offsets[3*(arm+1)+1],offsets[3*(arm+2)+1],mount,this.push,kick,this.info.bind[91]);
    const grip=turnGrip(relax,high,pose,this.aim);
    front=grip.top;top=grip.front;
    upper=norm(between(upper,pose.upper,this.aim));
    fore=norm(between(fore,pose.fore,this.aim))
   }
   this.wrist=orient(front,top,mount);
   this.fore=flex(this.wrist[1],fore,.42);
   let x=project(add(unit(m,0),this.wrist[0],.54),upper);
   if(dot(x,x)<.96)x=project(this.wrist[2],upper);
   axes(m,x,upper,norm(cross(upper,x)))
  }else if(index===arm+1){
   const y=this.fore,x=project(this.wrist[0],y);
   axes(m,x,y,norm(cross(y,x)))
  }else axes(m,...this.wrist)
 }
 // No holster geometry. Fix the rear of each receiver to the waist,
 // and pivot the muzzle along its thigh so it clears the raised knee.
 waist(rig,dt){
  this.active=false;this.cast=null;this.aim=this.flash=this.settle=0;
  this.clock+=dt;this.animate(null);
  const hips=rig.bones[rig.names.Hips];
  for(let id=0;id<2;id++){
   const sign=id?1:-1,side=id?'LeftUpLeg':'RightUpLeg';
   const leg=rig.bones[rig.names[side]],m=this.sockets[id];
   const waist=joint(hips,.207*sign,1.026,.024);
   const guide=joint(leg,.254*sign,.861,.073);
   // Match Lyra’s bind frame (X left, Y up, Z forward), including its
   // handedness. Barrel down, grip to the rear, decorated face out.
   const x=norm(diff(waist,guide)),z=project(unit(leg,0),x),y=norm(cross(x,z));
   axes(m,x,y,z);m.set(add(add(waist,x,.054),y,-.059),12);m[15]=1;
   this.articulate(id)
  }
 }
 articulate(id){
  const base=id*16;
  this.joints[base+1].set(this.sockets[id]);
  for(let i=base+2;i<base+16;i++){
   local(this.local,this.q,i*10);
   put(this.joints[i],this.joints[this.info.parent[i]],this.local)
  }
 }
 follow(rig,p){
  const {names,world}=rig;
  this.staff.stow(rig,p,this.delta);
  for(let id=0;id<2;id++){
   put(this.sockets[id],world[id?names.LeftHand:names.RightHand],this.mounts[id]);
   this.articulate(id)
  }
  this.socket=this.sockets[this.barrel];this.handle=joint(this.socket);
  this.orb=joint(this.tips[this.barrel]);this.axis=neg(unit(this.tips[this.barrel],8))
 }
 draw(gl,v,vp,n,reflect){
  this.staff.draw(gl,v,vp,{heat:0},reflect);
  this.render(gl,v,vp,n.heat,reflect)
 }
 render(gl,v,vp,heat,reflect){
  let frames=this.frames;
  if(reflect){
   frames=this.reflected??=new Float32Array(this.frames.length);frames.set(this.frames);
   for(let i=0;i<frames.length;i+=16){
    frames[i]*=-1;frames[i+4]*=-1;frames[i+8]*=-1;
    frames[i+12]=reflect[0]-frames[i+12];frames[i+13]+=reflect[1];frames[i+14]+=reflect[2]
   }
  }
  const {p,u}=this.pg;
  gl.useProgram(p);gl.uniformMatrix4fv(u.vp,false,vp);gl.uniformMatrix4fv(u.frames,false,frames);
  gl.uniform3fv(u.eye,v.eye);gl.uniform1f(u.charge,heat);gl.uniform1f(u.flash,this.flash);
  gl.activeTexture(gl.TEXTURE15);gl.bindTexture(gl.TEXTURE_2D,this.map);gl.activeTexture(gl.TEXTURE0);
  gl.bindVertexArray(this.vao);gl.drawElements(gl.TRIANGLES,this.info.count,gl.UNSIGNED_SHORT,0);gl.bindVertexArray(null)
 }
 light(fx,p){
  const h=p.nova.heat,flash=this.flash;
  const rose=[1,.024,.36],ice=[.08,.87,1],silk=[1,.67,.92];
  const mount=this.staff.socket,at=this.staff.handle,k=sat(this.settle/.31);
  const x=unit(mount,0),z=unit(mount,8);
  // Two small field clamps on the staff stay at the same point of the
  // back plate during locomotion. The locking pulse fades after the swap.
  for(const y of [-.042,.042]){
   const lock=joint(mount,0,y,0);
   fx.loop(lock,.026+.009*k,x,z,.005,silk,.68+.2*k,0,TAU,0,16);
   fx.line(lock,add(lock,z,.068),.022,ice,.38,.031)
  }
  if(k>0){
   fx.spot(at,.29*k,ice,.58*k);
   fx.loop(at,.18*(1-k)+.045,x,this.staff.axis,.012,silk,k,0,TAU,0,26)
  }
  fx.spot(this.staff.orb,.207+.012*Math.sin(4.3*this.clock)+.086*k,[.58,.17,.86],.13+.46*k);
  for(let i=0;i<2;i++){
   const m=this.tips[i],v=joint(m),a=unit(m,0),b=unit(m,4);
   const k=this.cast?.fast&&i!==this.barrel?0:flash;
   const edge=i?ice:rose;
   fx.spot(joint(this.joints[6+16*i]),.063+.094*h+.145*sat(this.settle/.31),edge,.34+.28*h+.43*sat(this.settle/.31));
   if(k+h<.005)continue;
   fx.spot(v,.15+.28*h+.42*k,edge,.48*(h+k));
   fx.spot(v,.025+.15*k,silk,h*.51+k*.94);
   // A luminous pair of curved wings around each active muzzle. All
   // butterflies beyond them are the original animated glTF meshes.
   for(const side of [-1,1]){
    const s=side*(.095+.165*h+.14*k),phase=.24*Math.sin(13*this.clock)+.68*k;
    let prev=v;
    for(let j=1;j<=14;j++){
     const r=j/14,t=r*Math.PI,x=Math.sin(t);
     const at=add(add(v,a,s*x*(.51+.49*Math.sin(2*t)**2)*Math.cos(phase)),b,Math.abs(s)*Math.sin(t*2)*.66);
     fx.line(prev,at,.009+.008*h,edge,.84*sat(h+k));
     prev=at
    }
   }
  }
 }
}
export async function loadPair(e,buffer,texture,staff){
 const head=new DataView(buffer);
 if(head.getUint32(0)!==0x424b3031)throw Error('Invalid Butterfly Kiss');
 let k=8;
 const take=(T,n)=>{const v=new T(buffer,k,n);k+=v.byteLength;return v};
 const info=JSON.parse(new TextDecoder().decode(take(Uint8Array,head.getUint32(4,true))));
 if(info.verts!==37422||info.count!==78564||info.nodes[9]!=='Muzzle_R'||info.nodes[25]!=='Muzzle_L'||info.press.length!==24||info.pose.length!==120||info.mount.length!==32)throw Error('Incomplete pair');
 for(const field of ['bind','pose','mount','press'])info[field]=new Float32Array(info[field]);
 const verts=take(Uint8Array,info.verts*36),ids=take(Uint16Array,info.count),keys=take(Float32Array,info.clock).slice();
 const pads=info.pads.map(([start,count])=>[start,take(Int16Array,count).slice()]);
 const img=take(Uint8Array,info.texture);
 if(k!==buffer.byteLength)throw Error('Pair length mismatch');
 const art=await texture(img,'image/jpeg');
 try{return new Butterfly(e,staff,info,verts,ids,keys,pads,art)}finally{art.close?.()}
}
