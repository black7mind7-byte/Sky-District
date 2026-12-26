import {forge,colours} from './loom-form.js?build=150';
import {skyTint} from './swarm.js?build=150';
import {dot,cross,add,norm,sat,basis,TAU} from './numbers.js?build=150';
const sub=(a,b)=>add(a,b,-1),Z=[0,0,1];
const white=[.92,.99,1],red=[1,.035,.09],gold=[1,.694,.12],mint=[.19,1,.83],cyan=[.066,.78,1],silk=[.56,.87,1];
const seed=i=>{const n=Math.sin(47.634*i+31.45)*23563.23;return n-Math.floor(n)};
const vs=`#version 300 es
layout(location=0) in vec3 point;
layout(location=1) in vec3 normal;
layout(location=2) in vec4 paint;
layout(location=3) in float part;
uniform mat4 vp,frame[17];
out vec4 ink;
out vec3 world,N,L;
void main(){
 mat4 m=frame[int(part+.1)];
 world=(m*vec4(point,1.)).xyz;
 N=normalize(mat3(m)*normal);ink=paint;L=point;
 gl_Position=vp*vec4(world,1.);
}`;
const fs=`#version 300 es
precision highp float;
in vec4 ink;
in vec3 world,N,L;
uniform vec3 camera,accent;
uniform vec4 life;
uniform float lineage;
out vec4 colour;
void main(){
 vec3 v=normalize(camera-world),n=normalize(N);
 // SILK_START
 if(dot(n,v)<0.)n=-n;
 float t=life.w;
 bool scarlet=lineage>.5&&lineage<1.5;
 bool gold=lineage>1.5;
 vec3 skyHue=scarlet?vec3(.92,.44,.54):vec3(.62,.82,1.);
 vec3 hotHue=gold?vec3(1.,.41,.029):scarlet?vec3(1.,.03,.094):vec3(.49,.22,.62);
 vec3 iceHue=gold?vec3(.02,.86,.94):scarlet?vec3(.88,.021,.06):vec3(.075,.55,1.);
 float nv=clamp(dot(n,v),0.,1.);
 vec3 r=reflect(-v,n);
 float rim=pow(1.-nv,3.27);
 // Very dark gunmetal with hard, narrow studio and skyline reflections.
 float spec=clamp(dot(ink.rgb,vec3(.8,1.05,1.36)),0.,1.);
 float y=clamp(r.z*.47+.52,.0,1.);
 float z=dot(r,vec3(.53,.48,.68));
 float strip=1.-smoothstep(.011,.053,abs(z-.61));
 float window=1.-smoothstep(.013,.045,abs(r.z+.147+.16*r.y));
 float seam=1.-smoothstep(.012,.056,abs(r.y-.64*r.x+.27));
 float d=clamp(dot(n,normalize(vec3(-.46,.31,.91))),.0,1.);
 vec3 grainV=fract(L*vec3(41.7,34.6,55.1)+L.yzx*23.3);
 float grain=fract(dot(grainV,grainV.zxy)*49.147);
 float groove=sin(421.*L.z+34.*L.x-9.*L.y);
 float brush=1.+((grain-.54)*.106+.019*groove)*(1.-smoothstep(4.,21.,length(camera-world)));
 vec3 col=ink.rgb*(.245+.415*d+.162*step(.39,d))*brush;
 col+=skyHue*(.012+.235*pow(y,8.)+.075*pow(y,3.))*spec;
 col+=skyHue*(.41*strip+.134*seam)*(.16+spec*.82);
 col+=hotHue*(.177*window+.164*pow(clamp(-r.y,.0,1.),9.))*(.2+.65*spec);
 float sheen=pow(clamp(dot(r,normalize(vec3(.61,-.17,.76))),.0,1.),78.);
 col+=vec3(.76,.86,1.)*(sheen+.34*step(.78,sheen))*(.2+.8*spec);
 col+=rim*(skyHue*.41+iceHue*.36+hotHue*.21);
 col+=iceHue*.046*max(.0,r.y);
 // Etched seams pick up a narrow light along the upper edge.
 float upper=clamp(n.z*1.3,.0,1.)*pow(1.-nv,1.66);
 col+=upper*.42*skyHue;
 float jointLight=pow(.5+.5*sin(12.*L.y+9.*L.x+1.4*t),8.);
 col+=iceHue*.062*(.53+jointLight)*spec*pow(1.-nv,2.);
 col+=hotHue*.12*pow(abs(r.z),14.)*(.67+.33*jointLight);
 col+=vec3(.121,.14,.179)*spec*pow(.5+.5*cos(16.*r.x-7.*r.y),17.);
 col+=vec3(1.,.91,.84)*step(.993,grain)*.117*spec;
 float beat=.5+.5*sin(t*4.1);
 if(ink.a>.75){
  col=ink.rgb*(1.06+.20*beat+.66*life.y)+vec3(.056,.035,.038)*(.35+spec);
  if(ink.r>.87&&ink.g<.16)col+=vec3(.5,.08,.018)*step(.81,nv)*(.4+.6*beat);
 }else if(ink.a>.23){
  vec2 p=L.yz-vec2(0.,scarlet?1.51:1.31);
  if(scarlet){
   // Tapered hourglass with an open centre and lightning below the glass.
   p/=vec2(.755,1.12);
   vec2 a=abs(p);
   float spine=abs(a.x-.89*a.y);
   float curl=.66-.16*pow(1.-min(1.,a.x*1.78),1.36);
   float arc=abs(a.y-curl);
   float tracer=min(spine+.0,arc+max(.0,a.x-.60)*2.);
   float edge=1.-smoothstep(.49,.755,a.y);
   float plasma=(.137/(.135+12.*spine)+.106/(.13+8.*arc))*edge;
   float flare=exp(-7.*length(p));
   float q=a.x+.26*a.y+.063*sin(17.*a.y+t*.63)+.024*sin(41.*p.y+4.*p.x)+.014*sin(66.*p.y+t);
   float vein=pow(max(.0,cos(23.*q+.94*sin(5.*q+3.*a.y))),49.)*.21;
   vein+=pow(max(.0,cos(29.*(p.y+.7*p.x+.044*sin(21.*p.x+t))+2.*sin(p.y*13.))),39.)*.11;
   float inside=(1.-smoothstep(.0,.075,a.x-.89*a.y))*edge;
   col=vec3(.037,.005,.018)+vec3(.84,.017,.039)*(plasma+.53*flare+.15*inside+vein)*(.87+.18*beat);
   col+=vec3(1.,.295,.147)*(1.-smoothstep(.0,.026,tracer))*edge;
   col+=vec3(.88,.24,.1)*exp(-49.*length(p));
  }else{
   float rr=length(p);
   float theta=atan(p.y,p.x),rays=sin(theta*5.+t*.68)+.31*sin(theta*14.-t);
   float haze=.556+.049*rays;
   float swirl=sin(25.*rr+5.*theta-t*2.+rays)*.42+.58;
   float flame=(.138/(.04+abs(rr-haze)*4.1))*.47+.54*swirl;
   float corona=exp(-abs(rr-.425)*23.);
   float edge=1.-smoothstep(.55,.865,rr);
   vec3 fire=vec3(1.,.244,.008)*(.47+flame)*edge+vec3(1.,.76,.09)*corona;
   fire+=vec3(.438,.193,.024)*pow(max(.0,sin(theta*18.+rays*3.+rr*26.)),17.)*edge;
   col=mix(vec3(.016,.006,.011)+.2*pow(rr*2.28,6.)*vec3(.71,.096,.008),fire,smoothstep(.406,.432,rr));
   col+=vec3(1.,.598,.06)*exp(-abs(rr-.422)*89.);
  }
  col+=skyHue*.047*seam;
 }
 col+=life.x*(.44*accent+vec3(.52,.49,.46))+life.y*.167*hotHue;
 // SILK_END
 if(life.z>0.){
  float split=fract(sin(dot(floor(L*5.),vec3(41.1,17.7,78.9)))*434.61);
  if(split<life.z)discard;
  col+=vec3(1.,.39,.21)*(1.-smoothstep(life.z,life.z+.27,split));
 }
 colour=vec4(mix(col,vec3(.19,.146,.344),smoothstep(60.,125.,distance(world,camera))*.59),1.);
}`;
function sculpt(gl,k){
 const {tri,joints,thread,core,mask}=forge(k),palette=colours(k).map(c=>c.map(x=>x/255));
 const vao=gl.createVertexArray(),vbo=gl.createBuffer();gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,vbo);
 const array=new Float32Array(tri.length*33);let i=0;
 for(const [part,ink,a,b,c] of tri){
  const n=norm(cross(sub(b,a),sub(c,a)));
  for(const pt of [a,b,c]){
   array.set(pt,i);array.set(n,i+3);array.set(palette[ink],i+6);array[i+10]=part;i+=11
  }
 }
 gl.bufferData(gl.ARRAY_BUFFER,array,gl.STATIC_DRAW);
 [3,3,4,1].forEach((count,j)=>{gl.enableVertexAttribArray(j);gl.vertexAttribPointer(j,count,gl.FLOAT,false,44,[0,12,24,40][j])});
 gl.bindVertexArray(null);
 return {vao,joints,thread,core,mask,count:tri.length*3}
}
const transform=(v,m,o,s)=>[0,1,2].map(i=>o[i]+s*(v[0]*m[i]+v[1]*m[3+i]+v[2]*m[6+i]));
function spin(p,a){
 const c=Math.cos(a),s=Math.sin(a);return [p[0],c*p[1]-s*p[2],s*p[1]+c*p[2]]
}
const plane=(axis,eye)=>{
 const r=norm(cross(axis,Math.abs(axis[2])>.92?eye:Z));
 return [r,norm(cross(axis,r))]
};
const vec=(r,u,t)=>add(r.map(e=>e*Math.cos(t)),u,Math.sin(t));
export class Weavers{
 constructor(gl,program){
  this.mat=program(gl,vs,fs);
  this.buffer=new Float32Array(17*16);
  this.models=[0,1,2].map(k=>sculpt(gl,k));
  this.visible=[];
 }
 animate(q,model,v,t){
  const age=Math.max(0,q.age),h=q.hurt/.26,w=q.tell>0?1-q.tell/1.12:0,fall=1-q.slide;
  const d=sub(v.eye,q.pos);
  const pitch=sat(Math.atan2(d[2],Math.hypot(d[0],d[1])),-.55,.68)*.68;
  const face=basis(q.heading,pitch-.11+h*.18+q.death*1.7,Math.sin(1.77*age+q.phase)*.074+q.arc*(h*.16+q.death*1.32));
  const size=q.size*(1-.47*sat(q.death/.68)),o=q.pos;
  const toWorld=p=>transform(p,face,o,size);
  const frame=(id,rot,translation)=>{
   const a=id*16,b=this.buffer;
   const c=Math.cos(rot),s=Math.sin(rot);
   for(let i=0;i<3;i++){
    b[a+i]=size*face[i];
    b[a+4+i]=size*(face[i+3]*c+face[i+6]*s);
    b[a+8+i]=size*(face[i+6]*c-face[i+3]*s);
    b[a+12+i]=translation[i];
   }
   b[a+15]=1
  };
  frame(0,0,o);
  for(const {a,b,j,s,root,knee} of model.joints){
   const step=age*2.8+q.phase+j*1.51+s*.7+.28*Math.sin(age*1.4+q.phase);
   const up=s*(.102*Math.sin(step)-fall*(.24-.036*j)+w*.18+h*.172-q.death*.67);
   const down=up+s*(.153*Math.sin(step+1.34)-fall*.28-w*.34-q.death*1.57);
   const r=sub(root,spin(root,up));
   const k=sub(add(spin(knee,up),r),spin(knee,down));
   frame(a,up,toWorld(r));frame(b,down,toWorld(k))
  }
  return {q,anchor:toWorld(model.thread),core:toWorld(model.core),jaw:toWorld(model.mask),size,w,h}
 }
 draw(gl,p,v,vp,t){
  const {p:program,u}=this.mat;
  this.visible.length=0;
  const foes=p.story?.film?.path?.cast??p.swarm.enemies;
  if(!foes.length)return;
  gl.useProgram(program);gl.uniformMatrix4fv(u.vp,false,vp);gl.uniform3fv(u.camera,v.eye);
  for(const q of foes){
   if(q.age<0||q.death>.68||dot(sub(q.pos,v.eye),v.dir)<-5*q.size)continue;
   const m=this.models[q.k],record=this.animate(q,m,v,t);
   this.visible.push(record);
   gl.uniformMatrix4fv(u.frame,false,this.buffer);gl.uniform3fv(u.accent,skyTint[q.k]);gl.uniform1f(u.lineage,q.k);
   gl.uniform4f(u.life,record.h,record.w,sat(q.death/.68),t+q.phase);
   gl.bindVertexArray(m.vao);gl.drawArrays(gl.TRIANGLES,0,m.count)
  }
  gl.bindVertexArray(null)
 }
 thread(f,r,t){
  const {anchor:a,q,w,size}=r,c=skyTint[q.k];
  const top=[q.target[0],q.target[1],Math.max(q.top+32,a[2]+24)];
  if(q.death>0)top[2]+=q.death*90;
  const low=add(a,Z,q.death*87),glow=1-sat(q.lifting*1.35);
  const len=Math.hypot(...sub(top,low)),d=norm(sub(top,low));
  f.line(low,top,.29*size,c,.27*glow,.083);
  f.line(low,top,.061*size,c,glow,.046);
  f.line(low,top,.024*size,white,.85*glow,.019);
  let last=low;
  for(let i=1;i<=16;i++){
   const k=i/16,th=t*2.62+q.phase+14.*k;
   const point=add(add(low,d,Math.min(16,len)*k),[Math.cos(th),Math.sin(th),0],size*(.08+.105*w)*Math.sin(k*Math.PI));
   f.line(last,point,size*.033,c,(.48+.27*Math.sin(th))*glow,.019);last=point
  }
  for(let j=0;j<10;j++){
   const s=(seed(j+31*q.id)*1.18-t*.19+999)%1;
   const k=add(low,d,s*len);
   f.spot(k,.079*size,white,glow,.205*size);
   if(!j||j===4)f.line(k,add(k,d,1.9),.071*size,white,glow,0)
  }
  if(!q.death){
   f.spot(a,.45*size,c,.65*glow);
   if(q.age<1.35){
    const x=sat(q.age/1.35);
    f.loop(a,1.75*size*(1-x),[1,0,0],[0,1,0],.081,c,1-x,0,TAU,0,20)
   }
  }
 }
 web(f,o,d,radius,k,t,alpha=1,thin=1){
  const [a,b]=plane(d,f.r),c=skyTint[k],s=t*1.54;
  const rad=(j,l)=>radius*l*(.879+.044*Math.sin(j*1.88+5.*t+l*4.));
  const at=(theta,r)=>add(add(o,vec(a,b,theta),r),d,-.42*r);
  for(let j=0;j<10;j++){
   const x=s+j*TAU/10,y=x+TAU/10;
   const branch=at(x,radius);
   f.line(o,branch,.089*thin,c,.86*alpha,.036*thin);
   f.line(o,branch,.029*thin,white,.91*alpha,.013*thin);
   for(let h=1;h<=4;h++){
    const z=h*.248;
    const A=at(x,radius*z),M=at((x+y)*.5,rad(j,z)),B=at(y,radius*z);
    const ink=h===4?white:h%2?c:silk;
    f.line(A,M,.036*thin,ink,.84*alpha);f.line(M,B,.036*thin,ink,.84*alpha)
   }
   f.spot(branch,.12*thin,c,alpha)
  }
  f.spot(o,.27*thin,c,.83*alpha);f.spot(o,.126*thin,white,.87*alpha);
 }
 fx(f,p,v,t){
  const sim=p.swarm;
  const tour=p.story?.film?.path;
  if(!sim.wave&&!tour&&!sim.enemies.length&&!sim.nets.length)return;
  const target=tour?null:sim.pick(p,v,p.nova.down?46+p.nova.heat*38:46);
  // A brief, branching current travels from a sky anchor into the descending thread.
  for(const {q,anchor} of this.visible)if(q.age<2.18&&!q.death){
   const k=skyTint[q.k],turn=q.arc,life=sat(1-Math.abs(q.age-1.48)/.68);
   const head=add(anchor,Z,10+seed(q.id)*6);
   let a=head;
   for(let i=1;i<15;i++){
    const b=add(add(head,f.r,turn*(i*1.26+seed(i+57*q.id)*2.7)),Z,i*.88+(seed(44*i+q.id)-.5)*5.8);
    f.line(a,b,.31,k,.16*life);f.line(a,b,.043,white,.82*life);
    if(i%5===0)f.line(b,add(add(b,f.r,3.1*turn),Z,-1.84),.057,k,life,0);
    a=b
   }
  }
  for(const r of this.visible){
   const {q,core,jaw,size,w,h}=r,c=skyTint[q.k],o=q.pos;
   this.thread(f,r,t);
   if(q.death){
    const a=sat(q.death/.77),fade=1-a;
    f.spot(o,6*size*fade,c,.63*fade);
    f.loop(o,size*(1.7+a*6),f.r,f.up,.128*size,c,.91*fade,0,TAU,.06,42);
    for(let i=0;i<56;i++){
     const ray=add(vec(f.r,f.up,i*2.399),v.dir,seed(13+i)*1.6-1);
     const b=add(add(o,ray,(.3+a)*size*(2.09+seed(i+15)*6)),Z,-a*a*4);
     f.line(b,add(b,ray,size*(.26+.75*seed(i))),.097*size,i%3?c:gold,fade,0);
     if(i%3===0)f.spot(b,.123*size,white,fade)
    }
    continue
   }
   const eyeInk=q.k===2?gold:red;
   f.spot(jaw,.57*size,eyeInk,.17+w*.32,.45*size);
   f.spot(jaw,.9*size,eyeInk,.151+w*.49,.052*size);
   f.spot(core,(.79+h*.8)*size,c,q.k===2?.06:.085);
   if(q.k===2){
    for(let j=0;j<8;j++){
     const a=t*.69+j*TAU/8;
     f.spot(add(core,vec(f.r,f.up,a),size*(.61+.07*Math.sin(t*5+j))),.16*size,gold,.64)
    }
   }
   if(q.tell>0){
    const at=add(jaw,v.dir,-.68*size);
    this.web(f,at,v.dir,size*(.16+.91*w),q.k,t,.42+.55*w,.74);
    f.spot(at,(.67+1.14*w)*size,red,.25+w*.56);
    f.loop(at,(1.82-w*.65)*size,f.r,f.up,.06*size,red,.57+w*.42,t*2,TAU*.93,.05,34);
    if(q.locked&&q.tell<.49)f.line(at,q.locked,.028,red,.5,.076)
   }
   const aim=target===q,mark=aim||q.hp<q.max||q.tell>0;
   if(mark&&!q.queen&&q.slide>.95&&!q.lifting){
    const at=add(o,f.up,3.69*size),scale=Math.max(.91,size*.94),tint=q.tell>0?red:aim?mint:c;
    for(let i=0;i<q.max;i++){
     const a=add(at,f.r,(i-q.max*.5+.08)*scale*.68),b=add(a,f.r,.54*scale);
     f.line(a,b,.196*scale,i<q.hp?tint:silk,i<q.hp?.83:.19);
     if(i<q.hp)f.line(a,b,.063*scale,white,.84)
    }
    if(aim){
     const R=size*(2.98+Math.sin(t*6)*.09);
     for(let j of [-1,1]){
      const pt=add(o,f.r,j*R),tint=h>0?white:mint;
      for(let side of [-1,1])f.line(pt,add(add(pt,f.r,j*.42*size),f.up,side*.43*size),.094*size,tint,.96)
     }
    }
   }
  }
  for(const n of sim.nets){
   const r=sat(n.age/n.span),o=n.pos,c=skyTint[n.kind];
   this.web(f,o,n.dir,.38+1.85*sat(r*1.74),n.kind,t,.97,.57+.45*r);
   f.line(add(o,n.dir,-1.89),o,.21,c,.44,.044)
  }
  if(sim.snare>0||sim.flash>.01){
   const z=sim.snare>0?sat(sim.snare/.39):sim.flash;
   const pt=[p.x,p.y,p.z+1.05],c=sim.snare?skyTint[sim.netSource]:mint;
   for(let j=0;j<4;j++){
    const a=j*1.349+t*1.68,u=vec(f.r,f.up,a),v2=norm(add(v.dir,f.r,.49));
    f.loop(pt,.95+j*.067,u,v2,.031,c,z*.76,t*2,5.1,.089,23)
   }
   if(sim.snare>0)this.web(f,add(pt,v.dir,-.57),f.r,1.16,sim.netSource,t*.082,z*.61,.55)
  }
 }
}
