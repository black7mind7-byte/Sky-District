// A butterfly koi assembled in metres. +X is the nose and the turn of the
// spine, flight vanes and gimballed engines are all evaluated at render time.
import {add,cross,norm,dot,mix,TAU} from './numbers.js?build=150';
const {sin,cos,pow,PI}=Math,up=[0,0,1],axis=[1,0,0],side=[0,1,0];

const dif=(a,b)=>add(a,b,-1);
const point=(p,a,b,t,r)=>add(add(p,a,r*cos(t)),b,r*sin(t));
const skin=0,metal=1,ink=2,fire=3,ice=4,pearl=5,retina=6,enamel=7,foil=8,wing=9,frill=10,runner=11;

function volume(low){
 const v=[],i=[];
 function grid(n,m,type,fn,variable=0){
  const start=v.length/10;
  const lines=[];
  for(let j=0;j<=n;j++){
   const ring=[];for(let k=0;k<=m;k++)ring.push(fn(j/n,k/m));
   lines.push(ring)
  }
  for(let j=0;j<=n;j++)for(let k=0;k<=m;k++){
   const p=lines[j][k],s=j/n,t=k/m;
   const a=dif(lines[Math.min(j+1,n)][k],lines[Math.max(0,j-1)][k]);
   const b=dif(lines[j][Math.min(k+1,m)],lines[j][Math.max(0,k-1)]);
   let normal=norm(cross(a,b));if(dot(normal,normal)<.1)normal=norm([p[0]-.33,p[1]+.001,p[2]]);
   v.push(...p,...normal,s,t,type,typeof variable==='function'?variable(s,t):variable);
   if(j*k){const id=start+j*(m+1)+k;i.push(id-m-2,id-1,id,id-m-2,id,id-m-1)}
  }
 }
 const sphere=(o,d,mat,n=10,m=16)=>grid(low?Math.min(n,9):Math.max(n,15),low?Math.min(m,14):Math.max(24,m),mat,(u,v)=>{
  const b=PI*(u-.5)*.9996;
  return [o[0]+d[0]*cos(b)*cos(TAU*v),o[1]+d[1]*cos(b)*sin(TAU*v),o[2]+d[2]*sin(b)]
 });
 function tube(n,fn,w,mat,m=6,roll=0){
  grid(low?Math.max(4,Math.ceil(.67*n)):n,low?Math.min(4,m):m,mat,(s,t)=>{
   const p=fn(s),e=norm(dif(fn(Math.min(1,s+.003)),fn(Math.max(0,s-.003))));
   const r=norm(cross(e,Math.abs(e[2])>.94?side:up));
   return point(p,r,cross(e,r),TAU*t,typeof w==='function'?w(s):w)
  },roll)
 }
 const torus=(o,a,b,r,w,mat,n=32)=>tube(n,s=>point(o,a,b,s*TAU,r),w,mat,6);
 // Profile measured along the dorsal ridge, belly and flank of the body.
 const rows=[[.0006,.0006,.0006,-.173],[.66,.54,.44,-.077],[.925,.879,.79,-.02],[1.005,1.05,.923,.014],[.997,1.09,.922,.01],[.908,1.012,.864,0],[.772,.873,.71,-.048],[.527,.622,.56,-.066],[.321,.414,.374,-.05],[.19,.233,.285,.009],[.117,.232,.207,.09]];
 function dims(u){
  const j=Math.min(9,Math.floor(u*10)),t=10*u-j;
  const a=rows[j],b=rows[j+1],c=rows[Math.max(0,j-1)],d=rows[Math.min(j+2,10)];
  return a.map((p,l)=>p+.5*t*((b[l]-c[l])+t*((2*c[l]-5*p+4*b[l]-d[l])+t*(3*(p-b[l])+d[l]-c[l]))))
 }
 function flesh(u,v,off=0){
  const [w,h,b,z]=dims(u),a=v*TAU,s=sin(a);
  const round=u<.1?Math.sqrt(.1/Math.max(u,.00051))*(1+.13*(1-u*10)):1;
  return [3.15-6.32*u,(w*round+off)*cos(a),z+s*((s>0?h:b)*round+off)]
 }
 grid(low?37:65,low?26:50,skin,(u,v)=>flesh(u<.1?10*u*u:u,v));
 // Individually raised, overlapping gold lamellae form the mantle.
 if(!low)for(let row=0;row<15;row++)for(let k=0;k<17;k++){
  const u=.226+row*.04,theta=(k-4+(row%2)*.5)/24;
  grid(3,4,foil,(s,t)=>{
   const angle=PI*(t-.5);
   return flesh(u+s*(.031+.031*cos(angle)),theta+.024*sin(angle),.006+.018*s+.014*sin(s*PI)*cos(angle))
  },(row*17+k)%7)
 }
 for(let k=0;k<3;k++){
  const r=.177+.016*k;
  tube(43,t=>flesh(r+.023*sin(t*TAU)+.024*cos(t*TAU*2),t,.012),[.026,.043,.017][k],[fire,ink,metal][k])
 }
 // Armour sweeps protect the shoulders, leaving the saddle's top planar.
 for(const s of [-1,1]){
  const a=s<0?.5:0;
  const line=(u,v)=>flesh(.199+u*.52,a+s*(.005+.044*sin(4.95*u)+v),.033);
  tube(29,u=>line(u,.053),t=>.051*(1-t*.86),ink);
  tube(29,u=>line(u,.061),t=>.019*(1-t*.84),ice);
  tube(34,u=>line(u,.121),t=>.029*(1-t*.84),fire);
  // Three nested shells give each eye a dark pupil, teal iris and a catch light.
  const y=s*.743;
  sphere([2.28,y,.145],[.227,.154,.219],ink);
  sphere([2.303,y+s*.057,.148],[.186,.151,.174],metal);
  sphere([2.32,y+s*.092,.151],[.156,.145,.151],ice);
  sphere([2.355,y+s*.159,.154],[.111,.111,.13],retina);
  sphere([2.402,y+s*.252,.205],[.037,.028,.034],pearl,6,8);
  tube(20,t=>[2.62-.65*t,s*(.59+.34*t),.189+sin(PI*t)*.195+.143*t],t=>.056*sin(.09+2.99*t),metal);
  tube(29,t=>[2.98+.61*sin(3.4*t)-1.77*t*t,s*(.291+1.24*t),-.206-.48*sin(PI*t)+.07*t],t=>.038*(1.-.915*t),fire,6,1);
  tube(24,t=>[2.87-.94*t,s*(.36+.96*t),-.24-.36*sin(2.28*t)],t=>.022*(1.-.88*t),pearl,5,1);
  // Folded turbine shrouds. Cold glass cores become incandescent at launch.
  const yJet=s*1.08;
  const stages=[[-2.14,.269],[-2.015,.328],[-1.74,.295],[-1.62,.333],[-1.01,.33],[-.58,.16],[-.42,.017]];
  for(let b=0;b<stages.length-1;b++){
   const [x0,r0]=stages[b],[x1,r1]=stages[b+1];
   grid(1,low?11:24,[metal,ink,metal,enamel,metal,ink][b],(u,v)=>point([mix(x0,x1,u),yJet,.128],side,up,v*TAU,mix(r0,r1,u)))
  }
  for(const [x,r,dye] of [[-2.15,.245,ice],[-2.17,.172,fire],[-1.784,.314,fire],[-1.115,.335,ice]])torus([x,yJet,.128],side,up,r,.022,dye,22);
  sphere([-2.108,yJet,.128],[.051,.21,.21],runner,6,11);
  for(let k=0;k<(low?3:7);k++)tube(5,t=>point([-1.63+.56*t,yJet,.128],side,up,TAU*k/7+.57*t,.335),.026,metal,4);
  // The swept lines of the wing fan are modelled on both sides of the ray.
  const wingPoint=(u,v)=>[
   .68-.73*v-u*(1.63+3.42*v+.17*sin(PI*9.*v)*u),
   s*(.755+u*(.72+2.56*pow(1-v,.78))+.462*sin(u*PI)),
   -.127+.33*sin(PI*u)-.32*u-.74*v*u+.33*u*sin(3.82*v+.61*u)+.067*sin(v*47.)*u];
  grid(low?9:17,low?18:39,wing,wingPoint,(u,v)=>s*u);
  const lobe=(u,v)=>[-.43-.71*v-2.59*u*(.52+v),s*(.71+u*(1.21-.43*v)),.045-.63*sin(PI*.83*u)-.66*u];
  grid(9,15,frill,lobe,u=>s*u);
  // Ribbon tendrils beyond the caudal fan.
  const streamer=(u,v)=>[-1.85-5.87*u,s*(.164+.77*sin(4.11*u)+1.05*u+.168*sin(v*PI)*u),.143+s*(2.44*u-.34*sin(7.*u))+.32*(v-.5)*(1.-u)];
  grid(25,3,frill,streamer);
 }
 // Mouth seam and nacre crest.
 tube(28,t=>[3.168-.237*pow(t*2-1,2),.402*(t*2-1),-.176+.044*cos(t*TAU)],t=>.011+.021*sin(PI*t),ink,9);
 tube(25,t=>[3.146-.239*pow(t*2-1,2),.396*(t*2-1),-.229+.037*cos(t*TAU)],t=>.008+.038*sin(PI*t),metal,9);
 grid(16,15,frill,(u,v)=>[-.58-2.65*v-.84*u,.059*sin(15.*v)*u,flesh(.59+.41*v,.25)[2]+u*.87*pow(sin(PI*v),.65)]);
 for(const sign of [-1,1])grid(low?12:21,low?14:28,wing,(u,v)=>[
  -3.05-(1.21+1.86*pow(v,1.47))*u-.1*u*u*cos(29.*v),.122*sin(u*PI+v*TAU)*u,
  .065+sign*(.226*v+u*(.053+1.88*pow(v,.81))+.48*sin(PI*u)*v)
 ]);
 sphere([.464,0,1.007],[.713,.562,.157],ink);
 for(const [r,w,k] of [[.615,.04,metal],[.506,.017,fire],[.398,.024,enamel]])tube(low?18:31,v=>[.48+r*cos(TAU*v),r*.827*sin(TAU*v),1.109+(1-r)*.041],w,k);
 return {verts:new Float32Array(v),indices:new Uint16Array(i),count:i.length}
}
const vertex=`#version 300 es
precision highp float;
layout(location=0) in vec3 a;
layout(location=1) in vec3 normal;
layout(location=2) in vec4 uvMat;
uniform mat4 vp;
uniform mat3 body;
uniform vec4 movement;
uniform vec3 origin;
out vec3 P,N,L;
out vec2 uv;
flat out float mat,number;
void main(){
 float time=movement.x,open=movement.y,speed=movement.z;
 vec3 p=a,n=normal;
 mat=uvMat.z;number=uvMat.w;uv=uvMat.xy;L=a;
 float tail=pow(clamp((-a.x-.42)/5.9,0.,1.),1.5);
 float beat=time*(2.42+speed*.72)+.97*a.x;
 if((mat==9.||mat==10.)&&abs(number)>.001){
  float k=uvMat.x;
  float sweep=k*(1.-open);
  p.x-=.63*sweep;p.y=mix(a.y,sign(a.y)*(.72+.1*k),sweep);
  p.z+=k*(.41*sin(beat*.77+uv.y*2.2)+.27*speed)-sweep*.78;
  n.z+=.2*cos(beat*.77+uv.y*2.2);
 }
 if(mat==9.||mat==10.){
  p.z+=.073*sin(beat*1.7+6.81*uv.x+uv.y*17.)*uv.x;
  p.y+=sin(beat+.76*uv.y)*.37*tail;
 }
 if((mat==3.||mat==5.)&&number==1.)p.z+=uv.x*.102*sin(time*3.-uv.x*5.);
 p.y+=tail*(.88+.38*open)*sin(beat);
 p.z+=tail*.37*cos(beat*.83);
 n.x-=n.y*.81*tail*cos(beat);
 P=origin+body*p*movement.w;
 N=normalize(body*normalize(n));gl_Position=vp*vec4(P,1.);
}`;
const fragment=`#version 300 es
precision highp float;
in vec3 P,N,L;
in vec2 uv;
flat in float mat,number;
uniform vec3 cam;
uniform vec4 movement;
uniform float flash,mirrorCity,shadowFin;
uniform highp samplerCube crown;
out vec4 frag;
void main(){
 vec3 V=normalize(cam-P),n=normalize(N);
 if(dot(n,V)<0.)n=-n;
 float time=movement.x,open=movement.y,speed=movement.z;
 float face=clamp(dot(V,n),0.,1.);
 float rim=pow(1.-face,2.7);
 vec3 R=reflect(-V,n);
 vec3 key=normalize(vec3(.47,-.41,.85));
 float sun=max(.0,dot(n,key)),lobe=max(.0,dot(R,key));
 float big=pow(.5+.5*cos(R.y*7.2+R.x*3.2+R.z*2.4),11.);
 float strip=pow(.5+.5*sin(dot(R,vec3(6.2,-3.4,12.21))+.21*L.x),26.);
 float bright=.41+.35*n.z+.21*sin(L.x*1.72+L.z*.8+.61*sin(time*.93));
 float sweep=pow(.5+.5*cos(L.x*3.04+time*2.-L.y*.7),19.);
 vec3 metal=mix(vec3(.257,.089,.012),vec3(.97,.687,.187),clamp(bright,0.,1.));
 const vec3 pearl=vec3(1.,.95,.81),amber=vec3(1.,.63,.14),sunGold=vec3(1.,.777,.21);
 const vec3 navy=vec3(.026,.039,.077),aqua=vec3(.32,.936,1.);
 float light=.63+.41*sun+.18*n.z;
 vec3 spec=vec3(.43,.269,.116)*big+pearl*(.43*strip+pow(lobe,91.))+vec3(.7,.68,.443)*rim;
 vec3 col=metal*light;
 float alpha=1.;
 if(mat==0.||mat==8.){
  float scale=0.,ridge=0.;
  if(mat==8.){
   scale=.49+.51*sin(uv.x*2.39+.73)*cos(uv.y*3.14-1.57);
   ridge=smoothstep(.69,.978,uv.x);
   col*=.68+.37*scale+.061*number;
   col+=sunGold*ridge*(.24+.36*sweep);
   spec+=vec3(1.,.83,.43)*.42*pow(.5+.5*cos(8.31*L.x+number*9.26+time*1.87),26.)*ridge;
  }else{
   vec2 q=vec2(uv.x<.1?10.*uv.x*uv.x:uv.x,uv.y)*vec2(21.,23.);
   q.x+=.45*cos(3.14159*fract(q.y)-1.57);
   float border=smoothstep(.72,.97,fract(q.x));
   float tile=smoothstep(.18,.244,uv.x)*(1.-smoothstep(.76,.95,uv.x));
   col*=1.-tile*(.31-.19*border);
  }
  float nacre=1.-smoothstep(-.81,-.43,L.z+.17*cos(2.4*L.x+1.6*L.y));
  col=mix(col,pearl*(.66+.14*n.z),nacre*.89);
  col+=vec3(.31,.124,.016)*sweep;
  float plates=sin(18.*R.y+4.*R.z);
  col+=vec3(.12,.152,.164)*smoothstep(.76,1.,plates);
  float eyelid=smoothstep(.0,.391,length(vec3(L.x-2.28,abs(L.y)-.745,L.z-.15)));
  col*=.68+.32*eyelid;
  float forehead=smoothstep(2.1,2.46,L.x);
  float speck=fract(sin(dot(floor(vec3(L.xy,L.z)*94.),vec3(13.532,43.734,15.566)))*3711.);
  col*=.959+.047*speck;
  col+=vec3(.32,.198,.066)*pow(speck,19.)*forehead;
  col+=vec3(.02,.064,.12)*rim;
  spec*=.83+.17*speck;
  if(mirrorCity>.001){
   float id=floor(R.x*15.+time*.52),tower=fract(sin(id*84.68)*369.45);
   float lit=step(.21,fract(R.z*32.))*step(.13,fract(R.x*47.+time*1.56));
   float skyline=smoothstep(.37-tower*.66,.39-tower*.66,R.z);
   vec3 blocks=vec3(.081,.118,.253)+mix(aqua,pearl,tower)*lit*.72;
   vec3 city=textureLod(crown,vec3(R.x,-R.y,R.z),.29).rgb;
   float polish=.57+.25*rim;
   vec3 panes=mix(blocks,city*1.27,.82);
   col=mix(col,panes,mirrorCity*skyline*polish);
   spec*=1.-mirrorCity*skyline*.39;
  }
 }else if(mat==1.)col=metal*1.23+.088*pearl;
 else if(mat==2.){col=navy*light;spec*=.39;}
 else if(mat==3.){col=mix(sunGold,pearl,.42+.24*sweep);spec*=.24;}
 else if(mat==4.){col=aqua*(.77+.16*sin(time*3.61));spec*=.24;}
 else if(mat==5.){col=pearl;spec*=.31;}
 else if(mat==6.){col=navy*.36+vec3(.024,.11,.16)*smoothstep(.43,.83,R.z);spec*=.18;}
 else if(mat==7.){col=vec3(.021,.126,.148)*light;spec*=.68;}
 else if(mat==11.){col=mix(vec3(.17,.44,.52),pearl,.17+speed*.76);spec*=.41;}
 else{
  float u=uv.x,v=uv.y;
  float aa=min(.135,fwidth(v)*5.);
  float bend=v*16.+.21*sin(3.*u)+.073*sin(9.*u-2.*time);
  float line=1.-smoothstep(.023,.071+aa,abs(fract(bend)-.5));
  float gradient=smoothstep(.13,.94,u);
  float border=1.-smoothstep(.006,.033,min(min(v,1.-v),1.-u));
  float sub=.5+.5*cos(bend*6.283);
  col=mix(vec3(.632,.255,.012),sunGold,gradient)*(.74+.26*sub);
  col=mix(col,pearl,.62*smoothstep(.71,.98,u)+.22*line);
  col+=vec3(.31,.19,.043)*line+.4*pearl*border+.22*sweep*amber;
  col=mix(col,aqua,.67*speed*border);
  alpha=clamp(.97-.45*u+.41*border+.29*line+.18*rim,.32,1.);
  spec*=.35;
 }
 col+=spec+.064*pearl*(1.-.53*sun)+flash*vec3(.34,.233,.084);
 if(shadowFin>.5){
  float gleam=dot(col,vec3(.35,.51,.14));
  col=mix(vec3(.004,.008,.036),vec3(.266,.054,.481),min(1.,gleam*.84));
  col+=vec3(.02,.691,.83)*(.74*rim+.25*strip+.41*sweep);
  col+=vec3(.89,.059,.537)*smoothstep(.94,1.58,gleam);
 }
 float peak=max(col.r,max(col.g,col.b));
 col/=1.+max(.0,peak-.96)*.76;
 frag=vec4(col,alpha);
}`;
function mesh(gl,small){
 const {verts,indices,count}=volume(small),vao=gl.createVertexArray();
 gl.bindVertexArray(vao);
 const vbo=gl.createBuffer(),ebo=gl.createBuffer();
 gl.bindBuffer(gl.ARRAY_BUFFER,vbo);gl.bufferData(gl.ARRAY_BUFFER,verts,gl.STATIC_DRAW);
 gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ebo);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,indices,gl.STATIC_DRAW);
 for(const [a,d,b] of [[0,3,0],[1,3,12],[2,4,24]]){
  gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,d,gl.FLOAT,false,40,b)
 }
 gl.bindVertexArray(null);
 return {vao,vbo,ebo,count,bytes:verts.byteLength+indices.byteLength}
}

export class Gilded{
 constructor(gl,program){
  this.sh=program(gl,vertex,fragment,false,true);this.forms=[];
 }
 draw(gl,vp,v,state,small){
  const {p,u}=this.sh;
  const i=Number(small||Math.hypot(...dif(state.at,v.eye))>63);
  const q=this.forms[i]??=mesh(gl,!!i);
  gl.useProgram(p);gl.uniformMatrix4fv(u.vp,false,vp);
  gl.uniformMatrix3fv(u.body,false,state.frame);gl.uniform3fv(u.origin,state.at);
  gl.uniform3fv(u.cam,v.eye);gl.uniform4f(u.movement,state.t,state.open,state.jet,state.scale);
  gl.activeTexture(gl.TEXTURE11);gl.bindTexture(gl.TEXTURE_CUBE_MAP,state.crown);gl.uniform1i(u.crown,11);
  gl.uniform1f(u.shadowFin,state.shadowFin?1:0);gl.uniform1f(u.flash,state.flash||0);gl.uniform1f(u.mirrorCity,state.mirror||0);
  gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ZERO,gl.ONE);
  gl.bindVertexArray(q.vao);gl.drawElements(gl.TRIANGLES,q.count,gl.UNSIGNED_SHORT,0);
  gl.bindVertexArray(null);gl.disable(gl.BLEND)
 }
}
