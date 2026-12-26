// A small seamless volume shared by the galaxy sky, drifting weather and jet wake.
// Generated locally from fixed seeds. No image textures, streaming service or network calls.
export function fillNoise(gl){
 const size=64,mask=size-1,bytes=new Uint8Array(size*size*size*4);
 let seed=0x67bc31;
 const random=()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296};
 const blend=(a,b,t)=>a+(b-a)*t;
 for(let ch=0;ch<4;ch++){
  const n=[5,11,23,53][ch],v=Float32Array.from({length:n**3},random);
  const table=Array.from({length:size},(_,i)=>{
   const a=i*n/size,k=Math.floor(a),t=a-k;
   return [k,(k+1)%n,t*t*(3-2*t)];
  });
  let out=ch;
  for(let z=0;z<=mask;z++)for(let y=0;y<=mask;y++){
   const [za,zb,k]=table[z],[ya,yb,j]=table[y];
   const a=n*(n*za+ya),b=n*(n*za+yb),c=n*(n*zb+ya),d=n*(n*zb+yb);
   for(let x=0;x<=mask;x++){
    const [u,w,t]=table[x];
    const lo=blend(blend(v[a+u],v[a+w],t),blend(v[b+u],v[b+w],t),j);
    const hi=blend(blend(v[c+u],v[c+w],t),blend(v[d+u],v[d+w],t),j);
    bytes[out]=Math.round(255*blend(lo,hi,k));out+=4;
   }
  }
 }
 const tex=gl.createTexture();gl.activeTexture(gl.TEXTURE4);gl.bindTexture(gl.TEXTURE_3D,tex);
 gl.texImage3D(gl.TEXTURE_3D,0,gl.RGBA8,size,size,size,0,gl.RGBA,gl.UNSIGNED_BYTE,bytes);
 gl.generateMipmap(gl.TEXTURE_3D);
 gl.texParameteri(gl.TEXTURE_3D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
 gl.texParameteri(gl.TEXTURE_3D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
 return tex
}
const vs=`#version 300 es
precision highp float;
layout(location=0) in vec3 p;
layout(location=1) in vec4 tint;
layout(location=2) in vec3 params;
uniform mat4 vp;
uniform float lens;
out vec4 light;
out vec2 q;
void main(){
 gl_Position=vp*vec4(p,1.);
 float d=gl_Position.w;
 gl_PointSize=clamp(lens*params.x/max(.15,d),1.,210.);
 light=vec4(tint.rgb,tint.a*smoothstep(1.12,3.5,d));
 q=params.yz;
}`;
const fs=`#version 300 es
precision highp float;
precision highp sampler3D;
in vec4 light;
in vec2 q;
uniform sampler3D storm;
uniform float clock;
out vec4 color;
void main(){
 vec2 xy=gl_PointCoord-.5;
 float r=4.*dot(xy,xy);
 if(r>=1.)discard;
 float a=1.-r;
 if(q.y<0.){
  float spark=exp(-r*15.)+a*a*.42;
  color=vec4(light.rgb,light.a*spark);
 }else{
  vec3 p=vec3(.286*xy,q.x+clock*.035);
  vec4 v=texture(storm,p);
  float cloud=smoothstep(.19,.81,dot(v,vec4(.28,.32,.24,.16)));
  color=vec4(mix(light.rgb,vec3(.97,.69,1.),cloud*.21),light.a*a*a*(.05+1.76*smoothstep(.19,.72,cloud)));
 }
}`;
export class Wake{
 constructor(gl,compile){
  this.material=compile(gl,vs,fs);
  this.vao=gl.createVertexArray();this.buffer=gl.createBuffer();
  this.pool=new Float32Array(10*900);
  gl.bindVertexArray(this.vao);gl.bindBuffer(gl.ARRAY_BUFFER,this.buffer);
  for(const [i,n,o] of [[0,3,0],[1,4,12],[2,3,28]]){
   gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,40,o)
  }
  gl.bindVertexArray(null);this.reset();
 }
 reset(){this.cloud=[];this.last=null;this.seed=27}
 rand(){this.seed=(Math.imul(this.seed,1664525)+1013904223)>>>0;return this.seed/4294967296}
 draw(gl,p,view,vp,t,dt,height,quality){
  const a=this.cloud,hot=p.dash>0?1.5:p.power?1:p.glide?.55:p.dive?.75:p.jump>.15?.55:0;
  const right=[-Math.sin(p.facing),Math.cos(p.facing)];
  const pos=[p.x-Math.cos(p.facing)*.41,p.y-Math.sin(p.facing)*.41,p.z+.74];
  if(hot&&!p.ground&&this.last){
   const q=this.last,n=Math.min(10,Math.ceil(Math.hypot(pos[0]-q[0],pos[1]-q[1],pos[2]-q[2])*(quality>.74?4.4:3)));
   for(let j=1;j<=n;j++){
    const f=j/n,now=t-dt*(1-f),phase=now*4.9;
    for(const side of [-1,1]){
     const off=side*(.21+this.rand()*.16),spin=phase+(side===1?0:3.14);
     const x=q[0]+(pos[0]-q[0])*f+right[0]*off,y=q[1]+(pos[1]-q[1])*f+right[1]*off,z=q[2]+(pos[2]-q[2])*f;
     const spread=side*(1.08+this.rand()*.95);
     a.push({x,y,z,t:now,life:.87+.47*this.rand(),s:spin,k:hot,u:right[0]*spread,v:right[1]*spread,r:this.rand()});
     if(this.rand()<.69)a.push({x,y,z,t:now,life:.5+.9*this.rand(),s:spin,k:-hot,u:right[0]*spread*1.8,v:right[1]*spread*1.8,r:this.rand()});
    }
   }
  }
  this.last=pos;
  if(a.length>888)a.splice(0,a.length-888);
  let j=0,i=0;const dst=this.pool;
  for(const v of a){
   const age=Math.max(0,t-v.t),s=age/v.life;if(s>=1)continue;
   a[j++]=v;
   const sx=.13*Math.sin(v.s+age*6.3),sy=.14*Math.cos(v.s+age*6.3);
   dst[i++]=v.x+age*v.u+sx;dst[i++]=v.y+age*v.v+sy;
   dst[i++]=v.z-.4+age*(v.r-.44)*1.63+.16*Math.sin(v.s)*age;
   const opacity=(1-s)**1.5;
   if(v.k>0){
    const hue=v.s+s*5+v.r*.8;
    dst[i++]=.48+.46*Math.sin(hue);
    dst[i++]=.39+.33*Math.cos(hue+1.06)+.11*(1-s);
    dst[i++]=.90+.10*Math.cos(hue-.8);
    dst[i++]=.189*opacity*v.k;
    dst[i++]=(.32+1.75*s+v.r*.37)*(.73+.43*v.k);
   }else{
    dst[i++]=.51+v.r*.48;dst[i++]=.96-v.r*.29;dst[i++]=1.;
    dst[i++]=1.8*opacity*(-v.k);
    dst[i++]=.058+.099*v.r+.027*Math.sin(17*age);
   }
   dst[i++]=v.r;dst[i++]=v.k;
  }
  a.length=j;if(!j)return;
  const pr=this.material,u=pr.u;
  gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ZERO,gl.ONE);gl.depthMask(false);
  gl.useProgram(pr.p);gl.uniform1f(u.clock,t);gl.uniform1f(u.lens,height/(2*Math.tan(view.vertical/2)));
  gl.uniformMatrix4fv(u.vp,false,vp);
  gl.bindVertexArray(this.vao);gl.bindBuffer(gl.ARRAY_BUFFER,this.buffer);
  gl.bufferData(gl.ARRAY_BUFFER,dst.subarray(0,i),gl.STREAM_DRAW);
  gl.drawArrays(gl.POINTS,0,j);gl.bindVertexArray(null);gl.depthMask(true);gl.disable(gl.BLEND);
 }
}
