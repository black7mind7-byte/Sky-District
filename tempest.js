import {skyVS} from './sky.js?build=150';
const billow=`#version 300 es
precision highp float;
precision highp sampler3D;
uniform sampler3D noiseMap;
uniform vec3 eye,fwd,rt,up;
uniform float clock,low;
in vec2 uv;
out vec4 color;
float sat(float x){return clamp(x,0.,1.);}
float hash(vec2 t){return fract(52.982*fract(dot(t,vec2(.06711,.00584))));}
mat2 rot(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
vec3 curl(vec3 p,vec3 hub,float spin){
 p-=hub;
 float r=length(p.yz);
 p.yz=rot(spin*(clock*.173+47./(9.+r)-.009*p.x))*p.yz;
 return p;
}
vec3 measure(vec3 p){
 vec3 a=curl(p,vec3(57.,-8.,19.),1.);
 vec3 b=curl(p,vec3(109.,12.,10.),-1.);
 vec3 q=abs(a.x)<abs(b.x)?a:b;
 float z=length(q.yz);
 vec3 adv=p*.0091+vec3(.0,clock*.012,.0);
 float band=(1.-smoothstep(.02,1.,abs(q.x)/22.));
 vec3 wind=mix(adv,q*.0164,band);
 vec4 h=textureLod(noiseMap,wind,0.);
 float u=dot(h,vec4(.43,.31,.19,.07));
 float swirl=cos(z*.471-q.x*.146+4.84*u);
 float ocean=.46*(-p.z-5.)+3.*sin(.061*p.y+.044*p.x)+.517*sin(p.x*.221);
 float sky=max(0.,1.-abs(p.z-74.)/21.);
 float shelf=1.04-abs(q.x)/16.84+.19*swirl;
 float rim=smoothstep(10.89,16.12,z+1.14*swirl+4.13*(u-.42));
 float d=max(sky*.52,max(.6+.164*ocean,shelf*rim));
 if(d<.03)return vec3(0.,swirl,u);
 vec4 fine=textureLod(noiseMap,wind*3.86+.156*h.grb,0.);
 float n=dot(fine,vec4(.32,.26,.23,.19));
 float cloud=sat(d+(u-.52)*1.93+(n-.48)*.964-.229);
 return vec3(cloud,swirl+1.37*(n-.5),u*.41+n*.59);
}
void main(){
 vec3 d=normalize(fwd+rt*(2.*uv.x-1.)+up*(2.*uv.y-1.));
 float n=low>.5?30.:53.;
 float jitter=hash(gl_FragCoord.xy);
 vec3 glow=vec3(0.);
 float a=1.,lit=0.;
 float flash=pow(max(.0,cos(clock*1.87)),45.)*pow(max(.0,dot(d,normalize(vec3(1.,-.65,.26)))),7.);
 for(int i=0;i<53;i++){
  if(float(i)>=n||a<.019)break;
  float w=(float(i)+jitter)/n;
  float t=1.+(62.*w+107.*w*w);
  float dx=(62.+214.*w)/n;
  vec3 pt=eye+d*t;
  vec3 q=measure(pt);
  if(q.x<.001)continue;
  float thickness=1.-exp(-min(5.,dx)*q.x*.239);
  float light=sat(.31-.64*q.x+.91*q.z);
  if(low<.5||i%2==0){
   float block=measure(pt+vec3(3.7,-1.87,3.72)).x;
   light=sat(light+.31*(q.x-block)-.35*block);
  }
  float split=sat(.496+.21*q.y+.32*sin(pt.z*.48+1.8*q.z)-.22*smoothstep(35.,72.,pt.z));
  vec3 cream=mix(vec3(.928,.449,.173),vec3(1.,.94,.814),split);
  vec3 lowColor=mix(vec3(.084,.033,.126),vec3(.414,.103,.061),split);
  vec3 shade=mix(lowColor,cream,sat(light*(.72+.63*split)));
  shade+=vec3(.627,.524,.591)*pow(q.z,3.26)*.96;
  shade+=vec3(1.,.513,.136)*pow(sat(dot(d,normalize(vec3(1.,.72,.21)))),17.)*.32;
  shade+=vec3(.218,.366,.716)*flash;
  glow+=shade*thickness*a;a*=1.-thickness;
 }
 color=vec4(glow,1.-a);
}`;
const resolve=`#version 300 es
precision highp float;
uniform sampler2D image;
in vec2 uv;
out vec4 color;
void main(){color=texture(image,uv);}`;
export class Tempest{
 static warm(e){return {cloud:e.program(e.gl,skyVS,billow,false,true),copy:e.program(e.gl,skyVS,resolve,false,true)}}
 constructor(s){
  const e=this.e=s.engine,g=this.gl=e.gl;
  this.low=s.vault.g.low;
  let cache=s.vault.vapor??=Tempest.warm(e);
  this.cloud=cache.cloud;this.copy=cache.copy;
  this.fbo=g.createFramebuffer();this.tex=g.createTexture();
  g.activeTexture(g.TEXTURE12);g.bindTexture(g.TEXTURE_2D,this.tex);
  g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MAG_FILTER,g.LINEAR);
  g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR);
  g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE);
  g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE)
 }
 draw(v,lens,t){
  const {gl:g,e,cloud:c,copy:k}=this,w=g.drawingBufferWidth,h=g.drawingBufferHeight;
  const scale=Math.min(this.low?.39:.66,Math.sqrt((this.low?101700:493000)/(w*h)));
  const sw=Math.round(scale*w),sh=Math.round(scale*h);
  g.bindFramebuffer(g.FRAMEBUFFER,this.fbo);g.bindVertexArray(null);
  g.activeTexture(g.TEXTURE12);g.bindTexture(g.TEXTURE_2D,this.tex);
  if(this.w!==sw||this.h!==sh){
   this.w=sw;this.h=sh;
   g.texImage2D(g.TEXTURE_2D,0,g.RGBA8,sw,sh,0,g.RGBA,g.UNSIGNED_BYTE,null);
   g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.TEXTURE_2D,this.tex,0)
  }
  g.viewport(0,0,sw,sh);g.disable(g.DEPTH_TEST);g.disable(g.BLEND);g.depthMask(false);
  g.useProgram(c.p);const u=c.u;
  g.uniform3fv(u.eye,v.eye);g.uniform3fv(u.fwd,v.dir);g.uniform3fv(u.rt,lens.rt);g.uniform3fv(u.up,lens.up);
  g.uniform1f(u.low,+this.low);g.uniform1f(u.clock,t);g.uniform1i(u.noiseMap,4);
  g.drawArrays(g.TRIANGLES,0,3);
  g.bindFramebuffer(g.FRAMEBUFFER,e.multisample||e.target);g.viewport(0,0,w,h);
  g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA);
  g.useProgram(k.p);g.uniform1i(k.u.image,12);
  g.drawArrays(g.TRIANGLES,0,3);g.disable(g.BLEND);g.enable(g.DEPTH_TEST);g.depthMask(true)
 }
 dispose(){this.gl.deleteTexture(this.tex);this.gl.deleteFramebuffer(this.fbo)}
}
