// A nonuniform grid puts most of the triangles around the traversable valley.
// Sample its actual triangles for collision, independently of the camera.
import {norm,sat} from './numbers.js?build=150';
import './fins.js?build=150';
const {sin,cos,abs,sign,min,max,hypot,PI,exp,floor}=Math;
export function rand(i,j=0){const f=sin(163.711*i+j*294.168)*45972.525;return f-floor(f)}
export const near=(x,y,r)=>exp(-(x*x+y*y)/(r*r));
export const scatter=(x,y)=>.484*sin(.147*x+.174*y)+.301*cos(.237*y-.116*x)+.184*sin(.603*x-.434*y)+.091*cos(x*1.74+y*.267);
const vertex=`#version 300 es
precision highp float;
layout(location=0) in vec3 a;
layout(location=1) in vec3 b;
layout(location=2) in float shade;
uniform mat4 vp;
out vec3 P,N;
out float ao;
void main(){
 P=a;N=b;ao=shade;gl_Position=vp*vec4(P,1.);
}`;
const surface=`#version 300 es
precision highp float;
precision highp sampler3D;
in vec3 P,N;
in float ao;
uniform sampler3D storm;
uniform vec3 sun,eye,hero;
uniform float clock,world,coarse;
out vec4 color;
float sat(float x){return clamp(x,0.,1.);}
vec3 diatom(vec3 p,float lod){return textureLod(storm,p,lod).rgb;}
void main(){
 vec3 n=normalize(N),v=normalize(eye-P);
 float dist=length(eye-P);
 vec3 a=diatom(P*.018,0.);
 vec3 b=diatom(P*.119+a*.072,0.);
 vec3 c=diatom(P*.77+a*.29+b*.14,clamp(log2(.023*dist),.0,4.));
 float detail=dot(c,vec3(.54,.27,.19));
 float regolith=dot(a,vec3(.42,.26,.32))+dot(b,vec3(.4,.17,.43));
 float close=1.-smoothstep(6.,104.,dist);
 if(coarse<.5&&dist<54.)detail+=.36*(diatom(P*2.2+vec3(.1*detail),.0).r-.5)*close;
 n=normalize(n+(b-.5)*.26+(c-.5)*.33*close);
 float key=dot(n,sun),day=max(.0,key);
 vec3 r=reflect(-v,n);
 float spec=pow(sat(dot(r,sun)),27.);
 float above=sat(n.z),edge=pow(1.-sat(dot(v,n)),3.);
 float stratum=P.z+.73*a.y+.233*b.r+sin(.039*P.x+.017*P.y)*3.;
 float seam=smoothstep(.86,.993,.5+.5*cos(stratum*2.9));
 vec3 haze,base;
 float fog;
 if(world==1.){
  float steps=.24*cos(P.x*1.41+31.*a.g)+.14*cos(3.87*P.y+16.*b.r);
  float ash=sat(.181+.55*(regolith-.54)+.43*(detail-.36)+steps*.22+seam*.041);
  base=mix(vec3(.135,.116,.182),vec3(.966,.902,.821),ash);
  base*=vec3(.061,.107,.215)+vec3(1.22,1.203,1.19)*pow(day,.62);
  base+=vec3(.126,.148,.206)*edge*.47+.06*spec;
  haze=vec3(.23,.247,.362);fog=.44*smoothstep(103.,394.,dist);
 }else if(world==2.){
  float shelf=smoothstep(.2,.47,above);
  float layer=.25+.23*cos(stratum*1.03+.31)+.134*sin(stratum*4.6+a.b)+.34*regolith;
  base=mix(vec3(.267,.063,.079),vec3(.916,.393,.152),sat(layer+.32*(detail-.51)));
  base=mix(base,vec3(.933,.489,.259),.32*shelf+.13*seam);
  base*=vec3(.325,.234,.272)+vec3(1.08,.891,.621)*(.11*above+day)*(.66+.68*detail);
  base+=vec3(.481,.223,.16)*edge*.31;
  haze=vec3(.98,.492,.298);
  fog=1.-exp(-dist*(.005+.013*exp(-.099*max(.0,P.z))));
 }else if(world==5.){
  float fracture=exp(-166.*abs(.316*b.g+.47*a.r+.138*c.r-.482));
  vec3 blue=mix(vec3(.021,.094,.252),vec3(.023,.716,.935),sat(regolith*.65-.14));
  base=blue*(.46+.52*above+.41*day);
  base+=vec3(.358,.778,1.)*(.49*edge+.88*spec+.66*fracture+.15*seam);
  base=mix(base,vec3(.836,.966,1.),smoothstep(.57,.776,detail*.6+a.b*.4)*above);
  haze=vec3(.28,.635,.916);fog=1.-exp(-dist*.012);
 }else{
  float slit=exp(-102.*abs(b.r*.31+a.b*.69-.51));
  float rings=.5+.5*sin(length(P.xy-vec2(128.,0.))*1.68-2.71*clock);
  base=vec3(.017,.064,.139)*(.43+.88*regolith)+vec3(.101,.75,.917)*(.22*edge+.35*slit*rings);
  base+=vec3(.644,.138,.865)*pow(sat(r.z),4.)*.38+vec3(.97,.768,.519)*spec;
  haze=vec3(.16,.129,.411);fog=1.-exp(-.0081*dist);
 }
 vec3 projected=hero-max(.0,hero.z-P.z)*sun/max(.18,sun.z);
 float penumbra=.472+.042*abs(hero.z-P.z);
 float shadow=exp(-dot(projected.xy-P.xy,projected.xy-P.xy)/(penumbra*penumbra))*.63;
 float drop=dot(hero.xy-P.xy,hero.xy-P.xy);
 float glow=exp(-drop*1.31)*exp(-abs(P.z-hero.z)*.6);
 base*=max(.116,ao)*(1.-shadow*exp(-.066*abs(hero.z-P.z)));
 base+=vec3(.83,.451,.101)*glow*.44;
 base=mix(base,haze,sat(fog));
 color=vec4(base,1.);
}`;
function axis(center,r,n,extra){
 const a=[];
 for(let i=-n-extra;i<=n+extra;i++){
  let u=i/n;
  if(abs(i)>n)u=sign(i)*(1+(Math.pow(1+(abs(i)-n)/extra,3)-1)*.43);
  a.push(center+r*u)
 }
 return a
}
function index(a,v){
 let l=0,r=a.length-1;
 while(l+1<r){let mid=(l+r)>>1;if(a[mid]>v)r=mid;else l=mid}
 return l
}
export class Range{
 constructor(s,cfg,shadows=[],later=false){
  this.gl=s.engine.gl;
  this.program=s.vault.bed??=s.engine.program(this.gl,vertex,surface,false,true);
  this.low=s.vault.g.low;
  this.kind=cfg.kind;
  this.sun=norm(cfg.sun||[.58,-.43,.93]);
  this.pending=this.grid(cfg,shadows);
  if(!later)this.work()
 }
 work(budget=Infinity){
  if(!this.pending)return;
  const end=performance.now()+budget;
  do{
   if(this.pending.next().done){this.pending=null;break}
  }while(performance.now()<end)
 }
 *grid(cfg,shadows){
  const small=this.low;
  const X=this.X=axis(72,142,small?51:89,small?12:17),Y=this.Y=axis(0,80,small?31:51,small?14:21);
  this.a=X.length;this.b=Y.length;
  const n=this.a*this.b,V=new Float32Array(n*7),I=new Uint16Array(6*(this.a-1)*(this.b-1)),field=this.data=new Float32Array(n);
  let t=0;
  for(let j=0;j<this.b;j++){
   for(let i=0;i<this.a;i++)field[i+j*this.a]=cfg.floor(X[i],Y[j]);
   if((j&1)===1)yield
  }
  const k=this.a;
  for(let j=0;j<this.b;j++){
   yield;
   for(let i=0;i<this.a;i++){
   const id=j*k+i,x=X[i],y=Y[j],z=field[id];
   const l=max(0,i-1),r=min(this.a-1,i+1),f=max(0,j-1),b=min(this.b-1,j+1);
   const normal=norm([(field[j*k+l]-field[j*k+r])/(X[r]-X[l]),(field[f*k+i]-field[b*k+i])/(Y[b]-Y[f]),1]);
   let occ=.99;
   const bend=.25*(field[j*k+l]+field[j*k+r]+field[f*k+i]+field[b*k+i])-z;
   occ-=sat(bend*.22,0,.35);
   for(const [sx,sy,rx,ry,a] of shadows){
    let dx=(sx-x)/rx,dy=(sy-y)/ry;
    if(abs(dx)<2.71&&abs(dy)<2.71)occ*=1.-a*exp(-(dx*dx+dy*dy))
   }
   if(normal[2]>.21){
    for(let d=3;d<43;d+=4){
     const sz=this.at(x+d*this.sun[0],y+d*this.sun[1]);
     if(sz>z+d*this.sun[2]+.45){occ*=.53;break}
    }
   }
   V.set([x,y,z,...normal,occ],7*id);
   if(j&&i){
    I[t++]=id-k-1;I[t++]=id-k;I[t++]=id;
    I[t++]=id;I[t++]=id-1;I[t++]=id-k-1
   }
  }
  }
  this.bytes=V.byteLength+I.byteLength;
  const gl=this.gl;
  this.vao=gl.createVertexArray();gl.bindVertexArray(this.vao);
  function buffer(target,v){
   let b=gl.createBuffer();gl.bindBuffer(target,b);gl.bufferData(target,v,gl.STATIC_DRAW);return b
  }
  this.v=buffer(gl.ARRAY_BUFFER,V);this.i=buffer(gl.ELEMENT_ARRAY_BUFFER,I);this.count=I.length;
  for(let i=0;i<3;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,i===2?1:3,gl.FLOAT,false,28,12*i)}
  gl.bindVertexArray(null)
 }
 at(x,y){
  const {data,X,Y,a}=this,i=index(X,x),j=index(Y,y),b=j*a+i;
  const u=sat((x-X[i])/(X[i+1]-X[i])),v=sat((y-Y[j])/(Y[j+1]-Y[j]));
  return u>=v?data[b]*(1-u)+data[b+1]*(u-v)+data[b+a+1]*v:data[b]*(1-v)+data[b+a]*(v-u)+data[b+a+1]*u
 }
 draw(vp,eye,p,t){
  const {gl,program:q}=this,u=q.u;
  gl.useProgram(q.p);
  gl.uniformMatrix4fv(u.vp,false,vp);gl.uniform1i(u.storm,4);gl.uniform1f(u.clock,t);
  gl.uniform3fv(u.hero,p.position);gl.uniform3fv(u.eye,eye);gl.uniform3fv(u.sun,this.sun);
  gl.uniform1f(u.world,this.kind);gl.uniform1f(u.coarse,+this.low);
  gl.bindVertexArray(this.vao);gl.drawElements(gl.TRIANGLES,this.count,gl.UNSIGNED_SHORT,0);gl.bindVertexArray(null)
 }
 dispose(){this.pending=null;if(!this.vao)return;const gl=this.gl;gl.deleteVertexArray(this.vao);gl.deleteBuffer(this.v);gl.deleteBuffer(this.i);this.bytes=0}
}
