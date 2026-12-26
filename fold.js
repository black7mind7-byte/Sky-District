// The orbital scene contains the actual planets and star field. Resolve it
// only when a portal is visible, then refract it along local world rays.
import {sat,norm,cross,dot,add,TAU} from './numbers.js?build=150';
import {sub,up} from './fins.js?build=150';
import {len} from './drive.js?build=150';
const {sin,cos,max,min,abs}=Math;
export const outward={id:'beyond',at:[336,-304,88],r:15,ring:84,kind:0,name:['Violet wormhole','الدوامة البنفسجية']};
const prism=`#version 300 es
uniform vec4 bounds;
out vec2 uv;
void main(){
 vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1);
 uv=mix(bounds.xy,bounds.zw,q);gl_Position=vec4(uv*2.-1.,0.,1.);
}`;
const throat=`#version 300 es
precision highp float;
precision highp sampler3D;
uniform sampler2D deep;
uniform sampler3D storm;
uniform vec3 fwd,rt,up,normal,side,top;
uniform float span,clock,kind;
uniform vec2 pixel;
in vec2 uv;
out vec4 color;
float ribbon(float x,float w){return w/(w+x*x);}
vec3 temper(vec3 c){return c/(1.+max(0.,max(c.r,max(c.g,c.b))-1.)*.77);}
void main(){
 vec3 d=normalize(fwd+rt*(uv.x*2.-1.)+up*(uv.y*2.-1.));
 if(dot(d,normal)<=0.)discard;
 vec2 p=vec2(dot(d,side),dot(d,top))*span;
 float r=max(.00001,length(p));
 if(r>2.8)discard;
 float a=atan(p.y,p.x);
 vec3 tangent=side*p.x+top*p.y;
 bool black=kind==1.,rift=kind>=2.&&kind<4.;
 float shape=rift?length(p*vec2(1.28,.76))*(1.+.096*cos(3.*a+clock*.49)):r;
 float t=clock*(black?.21:.53);
 float l=1.-smoothstep(1.08,2.8,r);
 vec3 dir=d-tangent*(l*(rift?.46:.84)/max(span,.1)/max(.24,r*r));
 float sz=max(.025,dot(dir,fwd));
 vec2 s=vec2(dot(dir,rt)/dot(rt,rt),dot(dir,up)/dot(up,up))*.5/sz+.5;
 float visible=smoothstep(.001,.054,min(min(s.x,s.y),min(1.-s.x,1.-s.y)));
 s=mix(uv,s,visible);
 vec2 aberration=normalize((s-uv)+vec2(.000001))*pixel*(.63+1.31*l);
 vec3 light=vec3(texture(deep,s-aberration).r,texture(deep,s).g,texture(deep,s+aberration).b);
 if(kind==4.){
  // A breaking, two-strand tidal eddy. The sunlit slit and curled crest
  // inside the throat preview the skyline and water on the other side.
  float az=a-1.66*log(.07+r)+clock*.56;
  vec3 flow=vec3(cos(az),sin(az),r*.83-clock*.147);
  vec4 n=textureLod(storm,flow*.64,0.);
  vec4 n2=textureLod(storm,flow*1.82+n.rga*.37,0.);
  float foam=.64*n.r+.22*n2.g+.14*n.b;
  float ang=az+foam*.54;
  float bank=r-.92-.1*cos(3.*ang)-.1*(foam-.5);
  float swell=sin(2.*ang+6.*r+3.*foam);
  float ribbonA=ribbon(bank,.0019)+.6*ribbon(bank-.099,.00035);
  float wash=pow(max(.5+.5*swell,0.),3.)*(.48+1.23*foam);
  float flash=pow(max(.5+.5*sin(7.*ang+6.*n.r+1.9*n2.g),0.),7.);
  vec3 gold=vec3(1.,.62,.158),rose=vec3(1.2,.072,.46),ice=vec3(.32,.86,1.);
  vec3 water=mix(rose,ice,smoothstep(-1.,1.,cos(ang*2.+5.7*foam)));
  float sunset=p.y+.14-.076*sin(3.1*p.x+.32*clock)-.064*foam;
  float dist=length(p-vec2(-.19,.033));
  vec3 through=vec3(.028,.019,.14)+water*(.082+.33*wash+.09*flash)*foam;
  through+=gold*(.52*exp(-abs(sunset)*12.)+.84*exp(-dist*4.));
  through+=vec3(1.,.93,.79)*ribbon(dist,.0045)*2.4;
  through+=ice*(.42+flash)*ribbon(sunset+.18*foam,.00051);
  vec3 c=mix(light,through,1.-smoothstep(.64,1.16,r));
  c+=mix(rose,water,.26)*exp(-abs(bank)*4.)*(.55+1.3*wash+.57*flash);
  c+=water*flash*exp(-abs(bank-.12)*2.65)*.66;
  c+=mix(gold,vec3(1.,.86,.94),foam)*ribbonA*(.8+.77*foam);
  c+=gold*pow(max(.0,foam*1.49),5.)*exp(-abs(bank-.21)*3.27)*.7;
  color=vec4(temper(c),1.);return;
 }
 if(kind==3.){
  // A spindle of white light framed by two gilded, counter-rotating
  // coronas. Ray-space curves keep their silhouette at grazing angles.
  vec2 q=p*vec2(1.14,.83);
  float az=atan(q.y,q.x);
  float lens=length(q)*(.908+.081*cos(4.*az));
  float h=abs(lens-.9);
  float s1=az-log(h+.038)*.81-clock*.42;
  vec4 w=textureLod(storm,vec3(vec2(cos(s1),sin(s1))*.51,lens*.5-clock*.11),0.);
  float dust=dot(w,vec4(.48,.27,.19,.06));
  vec3 amber=vec3(1.,.715,.21),cream=vec3(.99,1.,1.);
  float helix=pow(.5+.5*sin(5.*s1+4.*dust),5.);
  float fibre=pow(.5+.5*sin(23.*s1+6.3*w.r),8.);
  float film=pow(.5+.5*cos(42.*log(lens+.044)+3.*az+clock*8.+w.g),7.);
  float aa=max(.000032,.56*pow(fwidth(lens),2.));
  float enamel=ribbon(lens-.896,.0008+aa)+ribbon(lens-.98,.000079+aa);
  float scallop=1.085+.119*cos(6.*az-clock)*(.59+.32*w.r);
  float scroll=ribbon(lens-scallop,.000071+aa)+ribbon(lens-1.131-.091*sin(6.*az+clock*1.32),.000062+aa);
  vec3 pool=vec3(.035,.022,.068)+amber*(.58*film+.39*fibre+helix*.84)*dust;
  pool+=cream*(.61*film*helix+.49*fibre)*(1.-smoothstep(.2,.8,lens));
  pool+=cream*(1.24*exp(-lens*5.3)+2.47*ribbon(lens,.0061));
  float ray=ribbon(p.x,.00028)*exp(-abs(p.y)*1.46)+ribbon(p.y,.00013)*exp(-abs(p.x)*3.3);
  vec3 c=mix(light,pool,1.-smoothstep(.73,.951,lens));
  c+=amber*exp(-h*6.89)*(.17+.69*helix+1.11*dust+pow(dust,3.));
  c+=cream*(enamel*(.59+1.08*w.b)+ray*1.57)+mix(amber,cream,w.r)*scroll*.83;
  c+=amber*pow(w.r,3.)*exp(-abs(h-.41)*5.)*(.5+helix+fibre);
  float rim=ribbon(lens-.913,.00059+aa)+.93*ribbon(lens-.679-.072*cos(4.*az-clock),.00015+aa);
  c=mix(temper(c),vec3(1.,.996,.949),clamp(rim+1.-smoothstep(.078,.21,lens),0.,1.));
  color=vec4(c,1.);return;
 }
 float bend=abs(shape-.89),flow=a+t-1.34*log(bend+.013);
 vec3 cell=vec3(cos(flow),sin(flow),shape*1.41+t*.19);
 vec4 n=textureLod(storm,cell*.37,0.);
 vec4 b=textureLod(storm,cell*1.11+n.grb*.26,0.);
 float vapor=dot(n,vec4(.55,.29,.12,.04))*.67+dot(b,vec4(.45,.31,.19,.05))*.33;
 float grain=.57+.43*sin(27.*shape+6.*flow+vapor*18.);
 float spin=.5+.5*sin(flow*3.+n.r*2.87);
 vec3 ice=black?vec3(1.,.159,.043):rift?vec3(.073,1.,.861):vec3(.193,.788,1.19);
 vec3 cold=black?vec3(.841,.024,.059):rift?vec3(.505,.198,1.):vec3(.608,.121,1.19);
 vec3 arc=mix(cold,ice,spin);
 float lip=shape-.884;
 float width=max(.004,fwidth(shape));
 float trim=ribbon(lip,.0038+.13*width*width);
 float filament=shape-(1.07+.061*sin(4.*a+t*2.)+.08*(n.r-.5));
 float braid=shape-(.724+.071*sin(5.*a-t*3.)+.02*(b.r-.5));
 float edge=ribbon(filament,.00023)+ribbon(braid,.00013);
 float shift=log(max(.001,shape))*.87;
 float strand=pow(.5+.5*sin(5.*a-7.*shift+t*4.+n.g*2.),6.);
 vec3 core=vec3(.003,.001,.022);
 float gate=1.-smoothstep(.73,.952,shape);
 if(!black){
  float chain=pow(.5+.5*sin(26.*shift-t*9.+2.*a),9.);
  core+=arc*(strand*(.13+.48*vapor)+.11+.46*grain*vapor)*smoothstep(.025,.69,shape);
  core+=ice*(.071+.21*chain)*smoothstep(.041,.51,shape);
  core+=vec3(.46,.56,1.)*(exp(-5.*shape)*.79+.73*ribbon(shape,.00094));
 }
 vec3 c=mix(light,core,gate);
 c+=arc*(.41+grain*.36+1.3*vapor)*exp(-bend*4.84);
 c+=arc*(.39+1.68*grain)*strand*exp(-bend*2.21)*smoothstep(.37,.82,shape);
 c+=(vec3(.876,.741,1.)+arc*.43)*trim*(.7+.87*vapor)+edge*arc*(.22+1.04*spin);
 c+=arc*pow(1.41*vapor,4.)*exp(-abs(lip-.34)*3.)*.78;
 if(black){
  float y=p.y+.21*p.x;
  float disk=abs(y*3.61);
  float plane=(1.-smoothstep(1.,2.69,length(vec2(p.x,y*4.7))))*ribbon(disk,.016);
  float wraps=exp(-abs(r-1.02)*13.);
  c+=vec3(1.3,.45,.061)*(plane*(1.62+n.g*1.79)+wraps*(.47+.75*n.g));
  c*=mix(.009,1.,smoothstep(.764,.825,shape));
 }
 color=vec4(temper(c),1.);
}`;
function bounds(v,lens,gate){
 const rel=sub(gate.at,v.eye),z=dot(v.dir,rel),extent=2.81*gate.r;
 if(z<=-extent)return;
 const b=[0,0,1,1];
 if(z<=extent)return b;
 for(let k=0;k<2;k++){
  const axis=k?lens.up:lens.rt,radius=k?lens.tanY:lens.tanX;
  const u=dot(rel,axis)/(z*radius*radius);
  const a=(1+u)*.5,e=.5*extent*(1./radius+abs(u))/(z-extent);
  b[k]=max(0,a-e);b[k+2]=min(1,a+e);
  if(b[k]>=b[k+2])return
 }
 return b
}
export class Lensing{
 constructor(e){this.gl=e.gl;this.prog=e.program(e.gl,prism,throat,false,true)}
 release(){
  if(this.fbo){this.gl.deleteFramebuffer(this.fbo);this.gl.deleteTexture(this.tex);this.fbo=this.tex=null}
 }
 capture(e){
  const gl=this.gl,w=e.c.width,h=e.c.height;
  gl.activeTexture(gl.TEXTURE12);
  if(!this.fbo||this.w!==w||this.h!==h){
   this.release();this.w=w;this.h=h;
   this.tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,this.tex);
   gl.texStorage2D(gl.TEXTURE_2D,1,gl.RGBA8,w,h);
   for(let k of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE);
   for(let k of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,k,gl.LINEAR);
   this.fbo=gl.createFramebuffer();gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,this.fbo);
   gl.framebufferTexture2D(gl.DRAW_FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,this.tex,0)
  }else{
   gl.bindTexture(gl.TEXTURE_2D,this.tex);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,this.fbo)
  }
  gl.blitFramebuffer(0,0,w,h,0,0,w,h,gl.COLOR_BUFFER_BIT,gl.NEAREST);
  gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,e.multisample||e.target);
 }
 apply(e,v,lens,t,objects){
  const list=[];
  for(const o of objects){
   const range=len(o.at,v.eye)/o.r;
   if(range>114||range<.31)continue;
   const clip=bounds(v,lens,o);
   if(clip)list.push({o,range,clip})
  }
  if(!list.length)return;
  const gl=this.gl,w=e.c.width,h=e.c.height;
  this.capture(e);
  const pr=this.prog,u=pr.u;
  gl.disable(gl.DEPTH_TEST);gl.depthMask(false);gl.bindVertexArray(null);gl.useProgram(pr.p);
  gl.uniform3fv(u.fwd,v.dir);gl.uniform3fv(u.rt,lens.rt);gl.uniform3fv(u.up,lens.up);
  gl.uniform1i(u.deep,12);gl.uniform1i(u.storm,4);gl.uniform2f(u.pixel,1/w,1/h);gl.uniform1f(u.clock,t);
  for(let {o,range,clip} of list.sort((a,b)=>b.range-a.range)){
   const normal=norm(sub(o.at,v.eye)),side=norm(cross(abs(normal[2])<.984?up:[0,1,0],normal));
   gl.uniform3fv(u.normal,normal);gl.uniform3fv(u.side,side);gl.uniform3fv(u.top,cross(normal,side));
   gl.uniform1f(u.span,range);gl.uniform1f(u.kind,o.kind);gl.uniform4fv(u.bounds,clip);
   gl.drawArrays(gl.TRIANGLE_STRIP,0,4)
  }
  gl.depthMask(true);gl.enable(gl.DEPTH_TEST)
 }
}
export function outline(f,v,t,o,hero,low){
 const n=norm(sub(v.eye,o.at)),u=norm(cross(abs(n[2])>.989?[0,1,0]:up,n)),w=cross(n,u),r=o.r;
 const d=len(hero,o.at);
 if(d>r*65)return;
 if(o.home){
  const gold=[1,.62,.129],cream=[1,.973,.813];
  const lift=add(o.at,n,.05*r);
  const count=low?44:107;
  for(let i=0;i<count;i++){
   const h=(i*.618+t*(.143+.051*cos(i)))%1,l=(2.04-1.51*h)*r,k=i*2.4-t*.37-h*h*3.74;
   const q=add(add(lift,u,.78*l*cos(k)),w,1.26*l*sin(k));
   const a=add(q,n,r*(.211+.36*sin(3*k)+.22*h));
   f.spot(a,r*(i%5?.016:.035),i%3?gold:cream,.86*sin(Math.PI*h))
  }
  for(let k=0;k<6;k++){
   const a=k*TAU/6+t*.21;
   const point=h=>add(add(add(lift,u,cos(a+h)*r*1.18),w,sin(a+h)*r*1.48),n,sin(h*5.8)*r*.31);
   let prev=point(0);
   for(let j=1;j<=12;j++){
    const q=point(j*.064);
    f.line(prev,q,.006*r,cream,.53);prev=q
   }
   f.spot(point(0),r*.074,cream,.76)
  }
  return
 }
 const a=o.kind===4?[1,.137,.523]:o.kind===1?[1,.21,.06]:o.kind===2?[.13,.91,1]:[.63,.25,1],b=o.kind===4?[1,.741,.269]:o.kind===1?[1,.67,.4]:[.29,.81,1];
 const lift=add(o.at,n,.031*r);
 if(o.ring&&d<o.ring+147){
  const k=sat((o.ring+147-d)/84);
  for(let j=0;j<3;j++){
   const y=j===0?[1,0,0]:j===1?[0,1,0]:u,z=j<2?up:w;
   for(let i=0;i<13;i++)f.loop(o.at,o.ring,y,z,.121,a,.67*k,t*.16+i*TAU/13,.31,0,5)
  }
 }
 if(o.ring&&d<o.ring){
  for(let i=0;i<(low?28:58);i++){
   const h=(17.49*i+1.4*t)%1,amp=d*(.19+.196*(sin(i*7.11)+1.));
   const q=add(add(o.at,u,cos(i*2.4)*amp),w,sin(i*2.4)*amp);
   const a1=add(q,n,d*(.28+.61*h));
   f.line(a1,add(a1,n,-.074*d),.037,b,.69*sin(h*3.14),.005)
  }
 }
 for(let i=0;i<(low?30:76);i++){
  const phase=(i*.6180339+t*(.18+.023*sin(i)))%1;
  const k=i*31.41+t*.59+phase**2*3.1,h=r*(2.27-1.44*phase);
  const here=add(add(lift,u,h*cos(k)),w,h*sin(k));
  f.spot(here,r*(.012+.019*(i%5===0)),i%2?a:b,.73*sin(phase*3.14))
 }
}
