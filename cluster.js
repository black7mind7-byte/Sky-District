// A physical spiral with dust lanes, star-forming knots and individually
// positioned stars. The arm and knot positions stay fixed as the pilot flies.
import {dot,cross,norm,TAU,sat} from './numbers.js?build=150';
import {up,sub} from './fins.js?build=150';
import {skyVS} from './sky.js?build=150';
const {cos,sin,min,max,hypot}=Math;
const field=`#version 300 es
precision highp float;
precision highp sampler3D;
uniform sampler3D storm;
in vec2 uv;
uniform vec3 eye,fwd,rt,up,cx,cy,cz,ink,flame;
uniform float low,clock;
out vec4 color;
void main(){
 vec2 screen=2.*uv-1.;
 vec3 d=normalize(fwd+screen.x*rt+screen.y*up);
 vec3 ray=vec3(dot(d,cx),dot(d,cy),dot(d,cz));
 float reach=dot(-eye,ray);
 float gap=1.25-dot(eye,eye)+reach*reach;
 if(gap<0.||reach<-1.13)discard;
 float halfLen=sqrt(max(gap,.0001));
 float start=max(0.,reach-halfLen);
 float stop=reach+halfLen;
 float slope=abs(ray.z)<.0001?.0001:ray.z;
 vec2 plane=(vec2(-.17,.17)-eye.z)/slope;
 start=max(start,min(plane.x,plane.y));
 stop=min(stop,max(plane.x,plane.y));
 if(stop<=start)discard;
 float steps=mix(8.,4.,low);
 float travel=(stop-start)/steps;
 vec3 sum=vec3(0.);
 float jitter=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
 for(int j=0;j<8;j++){
  if(float(j)>=steps)break;
  vec3 p=eye+ray*(start+(float(j)+.34+.31*jitter)*travel);
  float r=length(p.xy),h=abs(p.z),dome=length(p*vec3(1.,1.,2.35));
  float a=atan(p.y,p.x);
  vec4 n=textureLod(storm,p*2.07,0.);
  vec4 b=textureLod(storm,p*7.92+n.rgb*.22,0.);
  float f=dot(n,vec4(.38,.25,.17,.07))+.13*b.g;
  float angle=a-3.84*log(.23+r)+1.01*(n.r-.5)+.36*(b.g-.5);
  float wave=.5+.5*cos(3.*angle);
  float arm=pow(wave,3.51);
  float curtain=pow(.5+.5*cos(3.*angle-.86),10.);
  float holes=smoothstep(.29,.734,f+.19*(b.r-.5));
  float falloff=(1.-smoothstep(.29,1.04,r))*exp(-h*26.1);
  vec3 dust=mix(ink,flame,smoothstep(.39,.68,f+sin(5.*r)*.08));
  vec3 gas=mix(dust,vec3(.23,.49,1.),.32+.15*cos(r*12.-a));
  vec3 c=gas*(.033+1.08*arm)*(.22+holes*1.58)*falloff;
  c+=dust*max(.0,b.b-.563)*arm*4.07*falloff;
  c*=1.-.83*curtain*holes;
  c+=vec3(1.,.49,.136)*exp(-dome*6.4)*.926;
  c+=vec3(1.,.767,.512)*exp(-dome*19.6)*6.91;
  sum+=c*travel*7.8;
 }
 float nearCore=smoothstep(.06,1.01,length(eye));
 float luminance=max(sum.r,max(sum.g,sum.b));
 color=vec4(sum*(.36+.72*nearCore)/(1.+luminance*.79),1.);
}`;
const vert=`#version 300 es
precision highp float;
layout(location=0) in vec4 position;
uniform mat4 vp;
uniform vec3 center,cx,cy,cz;
uniform float radius,dpi,clock,strength;
out vec4 flux;
void main(){
 vec3 rel=position.x*cx+position.y*cy+position.z*cz;
 vec3 p=center+radius*rel;
 vec4 clip=vp*vec4(p,1.);
 gl_Position=clip;
 float mag=position.w;
 float sparkle=pow(mag,22.);
 float size=dpi*(1.1+1.91*mag+10.8*sparkle);
 gl_PointSize=clamp(size*189./max(9.,clip.w),1.,28.*dpi);
 vec3 hue=mix(vec3(.41,.701,1.),vec3(1.,.674,.321),smoothstep(.32,.873,fract(mag*812.43)));
 float energy=.82+.18*sin(clock*2.+mag*479.);
 flux=vec4(hue*(.75+sparkle*.97),(.26+.51*mag)*smoothstep(7.,81.,clip.w)*energy*strength);
}`;
const spec=`#version 300 es
precision highp float;
in vec4 flux;
out vec4 color;
void main(){
 vec2 q=(gl_PointCoord-.5)*2.;
 float r=dot(q,q);
 float d=exp(-r*10.)+.22*exp(-3.83*r);
 color=vec4(flux.rgb*d*flux.a,1.);
}`;
export const localSpiral={at:[371,23,68],r:202,n:[-.438,-.379,.83],ink:[.18,.43,1.02],flame:[1.04,.16,.44]};
export class Nursery{
 constructor(e){
  this.sheet=e.program(e.gl,skyVS,field,false,true);
  this.star=e.program(e.gl,vert,spec,false,true);
  this.gl=e.gl;this.low=!!e.touch||e.quality<.83
 }
 init(){
  const gl=this.gl,n=this.n=this.low?7400:21700,batch=new Float32Array(4*n);
  let seed=917837;
  const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const normal=()=>rand()+rand()+rand()-1.5;
  for(let j=0;j<n;j++){
   const r=rand()**.919,loose=j%5===0;
   const a=TAU*(j%3)/3+3.84*Math.log(.23+r)+normal()*(loose?2.3:.272);
   batch.set([r*cos(a),r*sin(a),normal()*(loose?.23:.091),rand()],4*j)
  }
  this.vao=gl.createVertexArray();this.buf=gl.createBuffer();gl.bindVertexArray(this.vao);
  gl.bindBuffer(gl.ARRAY_BUFFER,this.buf);gl.bufferData(gl.ARRAY_BUFFER,batch,gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,4,gl.FLOAT,false,16,0);gl.bindVertexArray(null)
 }
 release(){
  if(!this.buf)return;
  this.gl.deleteBuffer(this.buf);this.gl.deleteVertexArray(this.vao);this.buf=this.vao=null
 }
 draw(v,vp,lens,t,list){
  if(!this.vao)this.init();
  const gl=this.gl;
  gl.disable(gl.DEPTH_TEST);gl.depthMask(false);
  gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);
  for(let o of list){
   const d=sub(v.eye,o.at);if(dot(d,v.dir)>o.r*1.15)continue;
   const z=norm(o.n),x=norm(cross(z,up)),y=cross(z,x);
   for(let pass of [this.sheet,this.star]){
    gl.useProgram(pass.p);const u=pass.u;
    gl.uniform3fv(u.cx,x);gl.uniform3fv(u.cy,y);gl.uniform3fv(u.cz,z);
    gl.uniform1f(u.clock,t);
    if(pass===this.sheet){
     gl.uniform3fv(u.fwd,v.dir);gl.uniform3fv(u.rt,lens.rt);gl.uniform3fv(u.up,lens.up);
     gl.uniform3fv(u.eye,[dot(d,x)/o.r,dot(d,y)/o.r,dot(d,z)/o.r]);
     gl.uniform3fv(u.ink,o.ink);gl.uniform3fv(u.flame,o.flame);gl.uniform1i(u.storm,4);
     gl.uniform1f(u.low,+this.low);
     gl.bindVertexArray(null);gl.drawArrays(gl.TRIANGLES,0,3)
    }else{
     gl.uniform1f(u.strength,sat(hypot(...d)/o.r,.23,1));gl.uniform1f(u.radius,o.r);gl.uniform1f(u.dpi,sat(gl.drawingBufferHeight/881,.74,1.8));
     gl.uniformMatrix4fv(u.vp,false,vp);gl.uniform3fv(u.center,o.at);
     gl.bindVertexArray(this.vao);gl.drawArrays(gl.POINTS,0,this.n)
    }
   }
  }
  gl.disable(gl.BLEND);gl.bindVertexArray(null);gl.enable(gl.DEPTH_TEST);gl.depthMask(true)
 }
}
