import {saddle} from './school.js?build=150';
// Flying koi over Pier 09. Parametric body, paired fins, barbels, eyes
// and forked tail share one articulated wave down the length of the spine.
const satCurve=v=>Math.max(-1,Math.min(1,v/15));
const koiVS=`#version 300 es
layout(location=0) in vec3 rest;
layout(location=1) in vec3 attr;
uniform mat4 vp;
uniform float clock;
uniform vec4 flock,deck;
uniform vec2 steer;
uniform vec3 model;
uniform float scale;
out vec3 mark;
out vec3 crown;
out vec3 world;
out vec3 sideNormal;
void main(){
 vec3 p=rest;
 float behind=clamp((10.-p.x)/29.,0.,1.);
 float curl=behind*behind;
 float wave=behind*5.84-clock*2.14;
 float fin=smoothstep(2.87,17.1,-p.x)+.07*smoothstep(7.35,9.82,p.x);
 p.y+=fin*(sin(wave)*(.38+4.97*curl)+curl*sin(clock*.9));
 p.z+=fin*(cos(wave*.83+1.)*(.25+curl*1.94)+p.x*.04);
 vec2 seat=vec2((p.x-deck.x)/deck.y,p.y/deck.z);
 float d=dot(seat,seat);
 if(attr.z<.5&&p.z>.05)p.z=mix(deck.w-model.x*d,p.z,smoothstep(.995,1.54,d));
 crown=vec3(seat,p.z);
 if(attr.z==2.){
  p.z+=sin(clock*2.24+attr.x*2.73-attr.y*.7)*1.39*attr.x;
  p.y+=sign(rest.y)*attr.x*.47*sin(2.24*clock+1.56*attr.x);
 }
 if(attr.z==1.||attr.z==3.)p.y+=attr.x*(.59*sin(6.8*attr.y-clock*2.7+attr.x)+.16*sin(attr.y*28.-clock*4.));
 p.z+=steer.x*.19*p.y*smoothstep(.95,1.78,d)+steer.y*.088*min(0.,p.x-1.)*smoothstep(1.,1.94,d);
 vec2 head=vec2(cos(flock.w),sin(flock.w));
 vec2 flank=vec2(-head.y,head.x);
 world=flock.xyz+scale*vec3(head*p.x+flank*p.y,p.z);
 sideNormal=normalize(vec3(flank*cos(attr.y*6.283185)+head*(.76*smoothstep(.68,1.,1.-attr.x)-.31*smoothstep(.51,.96,attr.x)),sin(attr.y*6.283185)));
 mark=attr;
 gl_Position=vp*vec4(world,1.);
}`;
const koiFS=`#version 300 es
precision highp float;
uniform vec3 eye;
uniform float clock;
in vec3 mark,world,crown,sideNormal;
uniform vec3 model;
out vec4 color;
void main(){
 float u=mark.x,v=mark.y,type=mark.z;
 float t=clock;
 float scan=sin(world.z*7.-t*2.7);
 float distanceToEye=length(world-eye);
 vec3 c;
 float alpha=.974;
 const vec3 pearl=vec3(.34,.99,1.);
 const vec3 jade=vec3(.0,.49,.79);
 const vec3 vermilion=vec3(1.,.12,.14);
 const vec3 yellow=vec3(1.,.78,.22);
 if(type<.5){
  float angle=v*6.283185;
  float band=sin(u*24.+sin(angle*3.+u*17.)*.93)+.54*sin(u*17.-angle*2.0);
  float fire=smoothstep(.18,.52,band+.49*sin(angle));
  c=mix(jade,pearl,.54+.42*sin(angle));
  c=mix(c,mix(vermilion,yellow,smoothstep(.41,1.6,band)),fire);
  // Staggered overlap, with a narrow iridescent lip on each enamel scale.
  vec2 cells=vec2(u*31.,v*30.);
  cells.y+=.29*sin(7.*u+angle)*sin(angle);
  float aa=min(.29,.55*length(fwidth(cells)));
  float row=floor(cells.x);
  cells.y+=.5*mod(row,2.);
  float arc=.41*cos((fract(cells.y)-.5)*3.14159);
  vec2 tile=vec2(fract(cells.x-arc),fract(cells.y)-.5);
  float line=1.-smoothstep(.008,.047+aa,min(tile.x,1.-tile.x));
  float core=.5+.5*cos(tile.y*5.28+tile.x*1.64);
  float fade=smoothstep(.177,.234,u)*(1.-smoothstep(.83,.962,u))*(1.-smoothstep(96.,203.,distanceToEye));
  float lacquer=pow(.5+.5*cos(10.*u+angle*3.1+clock*1.21+tile.y*1.54),11.);
  c*=.91+(.23*core-.51*line-.146)*fade;
  c+=mix(vec3(.67,.86,.99),vec3(1.,.83,.39),fire)*(.1+.26*lacquer)*fade*(line+core*.51);
  if(abs(u-.21+.027*cos(angle))<.009||u<.028)c=yellow;
  if(u<.18&&sin(angle)<-.43)c=pearl;
  c+=vec3(.86,.98,1.)*.081*smoothstep(.87,1.,cos(u*43.+clock*1.8));
  float gill=abs(u-.164+.027*cos(angle));
  c=mix(c,vec3(.164,.116,.21),.63*(1.-smoothstep(.001,.006,gill)));
  c+=vec3(.97,.48,.17)*smoothstep(.74,.96,sin(angle*2.))*exp(-110.*abs(gill-.013));
 }else if(type<3.5){
  float fringe=smoothstep(.69,.98,u);
  c=mix(vec3(.91,.035,.184),vec3(.98,.43,.035),sin(v*19.+u*3.)*.5+.5);
  if(type>2.5)c=mix(jade,pearl,.55);
  c=mix(c,vec3(1.,.83,.48),fringe);
  float rib=abs(fract(v*19.+.061*sin(u*8.)+.28*u)-.5);
  float rays=1.-smoothstep(.006,.065+min(.19,fwidth(v)*.8),rib);
  c*=.68+.19*cos(89.*v-5.3*u);
  c+=vec3(.94,.65,.35)*(.38*rays+.038);
  c+=fringe*vec3(.17,.41,.46);
  alpha=.86-.47*u+.34*rays+.294*smoothstep(.94,1.,u);
 }else if(type<4.5){
  c=u<.16?vec3(.012,.008,.042):u<.245?mix(yellow,vermilion,sin(v*140.)*.21+.21):u<.31?vec3(.031,.027,.072):pearl*.62;
  c+=vec3(.92,1.,1.)*(1.-smoothstep(.01,.054,length(vec2(u-.104,v-.19))));
  alpha=.99;
 }else{
  c=mix(pearl,yellow,v);alpha=.92;
 }
 if(type<4.&&model.y>.5&&model.y<1.5)c=mix(c,vec3(.86*c.r+.54*c.b,.37*c.g+.121*c.r,.84*c.b+.25*c.r),.955);
 if(type<4.&&model.y>1.5&&model.y<2.5)c=vec3(c.b*.98,c.g*.89+.12*c.r,c.r*.62+c.b*.29);
 if(type<4.&&model.y>2.5&&model.y<3.5)c=vec3(c.r*.42,c.b*.95,c.g*.82);
 if(type<4.&&model.y>3.5&&model.y<4.5)c=vec3(c.g+.27*c.r,c.r*.61+c.b*.26,c.r*.71+.37*c.b);
 if(type<4.&&model.y>4.5)c=mix(c,vec3(.63*c.b+.27*c.r,.27*c.r+.43*c.g,c.b),.94);
 float facet=length(cross(dFdx(world),dFdy(world)));
 vec3 normal=cross(dFdx(world),dFdy(world))/max(facet,.000001);
 if(type<.5)normal=normalize(mix(sideNormal,normal*sign(dot(normal,sideNormal)),.18));
 vec3 E=normalize(eye-world);
 float rim=pow(clamp(1.-abs(dot(normal,E)),0.,1.),2.6);
 vec3 R=reflect(-E,normal);
 float sheen=pow(.5+.5*sin(R.y*6.6+3.9*R.z+.05*world.z),16.);
 float light=.58+.29*max(.0,dot(normal,normalize(vec3(-.4,.61,.76))))+.13*normal.z;
 if(type<.5)c=c*light+vec3(.33,.37,.52)*sheen*(.28+.72*rim);
 c+=vec3(.235,.31,.45)*rim;
 float sweep=sin(world.x*.61+world.y*.46+world.z*.16-clock*1.47);
 c+=.156*pow(max(0.,sweep),22.);
 alpha+=.026*scan+.11*rim;
 c*=.98+.027*scan;
 c=mix(c,vec3(.21,.158,.391),.71*smoothstep(67.,249.,distanceToEye));
 if(type<.5&&crown.z>2.88){
  float d=length(crown.xy);
  float ring=1.-smoothstep(.012,.045+min(.07,fwidth(d)),abs(d-.937));
  float edge=1.-smoothstep(.02,.13,abs(d-.938));
  c=mix(c,c*.44+.034,.92*(1.-smoothstep(.93,1.06,d)));
  c=mix(c,vec3(1.,.54,.022),edge);
  c=mix(c,vec3(1.,.89,.34),ring);
  if(d<.82){
   float shape=abs(crown.x+.49*abs(crown.y)-.17);
   float badge=(1.-smoothstep(.023,.066,shape))*(1.-smoothstep(.34,.52,abs(crown.y)));
   c+=badge*vec3(.89,.58,.09);
   c*=.62+.38*smoothstep(.035,.19,d);
  }
  alpha=max(alpha,.97);
 }
 if(distanceToEye<7.5&&model.z>.5)alpha=1.;
 float opacity=alpha*(model.z>.5?1.:smoothstep(.4,2.8,distanceToEye))*(1.-smoothstep(185.,310.,distanceToEye));
 if(opacity<.08)discard;
 color=vec4(c,opacity);
}`;
function shell(far=false){
 const verts=[],ids=[],pi=Math.PI,sin=Math.sin,cos=Math.cos;
 function grid(n,k,group,f){
  if(far){n=Math.max(4,Math.round(n*.4));k=Math.max(4,Math.round(k*.4))}
  for(let i=0;i<=n;i++)for(let j=0;j<=k;j++){
   const u=i/n,v=j/k,id=verts.length/6;
   verts.push(...f(u,v),u,v,group);
   if(i*j)ids.push(id-k-2,id-k-1,id,id-k-2,id,id-1)
  }
 }
 // Head, pronounced shoulder and narrow caudal peduncle.
 const profile=u=>Math.pow(Math.max(0,sin(pi*Math.pow(u,.68))),.54)*(1-.59*u);
 grid(62,40,0,(u,v)=>{
  const a=2*pi*v,sz=profile(u);
  return [9.8-u*18.6,cos(a)*(3.52*sz+.26*u),sin(a)*(4.11*sz+.53*u)]
 });
 grid(20,32,1,(u,v)=>{
  const q=v*2-1,L=4.8+Math.pow(Math.abs(q),1.15)*6.3;
  return [-8.42-u*L,Math.sin(v*pi*3+u*4)*u*.66,q*(.46+u*6.23)+u*1.9*sin(u*2.45)+.19*u*u*sin(18*pi*v)]
 });
 for(const s of [-1,1]){
  for(const [x,r,z,len] of [[4.1,2.24,-.51,5.45],[-1.33,1.59,-1.36,3.15]]){
   grid(17,12,2,(u,v)=>[x-(u*(.72+v*.61)+v*.21)*len,s*(r+u*(1.-v*.58)*len),z+u*(v-.77)*3.46+.68*sin(u*3.14)+.11*u*sin(v*22.)])
  }
  grid(11,16,4,(u,v)=>[7.15+.84*cos(v*pi*2)*sin(pi*u),s*(2.22+.89*cos(pi*u)),.68+.74*sin(v*pi*2)*sin(pi*u)]);
  grid(24,6,5,(u,v)=>[9.54-4.4*u*u+.083*sin(pi*2*v),s*(.7+u*4.5)+.09*cos(pi*2*v),-.44-1.9*sin(u*2.)-u*.94]);
 }
 grid(13,27,3,(u,v)=>[-3.05-5.11*v-2.7*u,.23*u*sin(v*11),profile(.69+.29*v)*3.73+.12+1.69*u*Math.pow(sin(v*pi),.63)]);
 return [new Float32Array(verts),new Uint16Array(ids)]
}
export class Beacon{
 constructor(gl,program){
  this.shader=program(gl,koiVS,koiFS);
  this.models=[false,true].map(far=>{
  const [v,i]=shell(far);
  const vao=gl.createVertexArray();gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER,v,gl.STATIC_DRAW);
  for(let k=0;k<2;k++){gl.enableVertexAttribArray(k);gl.vertexAttribPointer(k,3,gl.FLOAT,false,24,k*12)}
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,i,gl.STATIC_DRAW);
  gl.bindVertexArray(null);return {vao,count:i.length}
  })
 }
 draw(gl,vp,view,t,player){
  const {p,u}=this.shader;gl.useProgram(p);
  gl.uniform3fv(u.eye,view.eye);gl.uniformMatrix4fv(u.vp,false,vp);
  gl.uniform4fv(u.deck,saddle.slice(0,4));
  const tangent=Math.tan(view.vertical*.5),halfWidth=tangent*gl.drawingBufferWidth/gl.drawingBufferHeight;
  const {dir,right}=view;
  let active=null;
  gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
  gl.depthMask(true);
  for(const f of player.city.school.all){
   const x=f.fx-view.eye[0],y=f.fy-view.eye[1],z=f.fz-view.eye[2];
   const sq=x*x+y*y+z*z,d=x*dir[0]+y*dir[1]+z*dir[2],r=22*f.scale;
   if(sq>306*306||d< -r||Math.abs(x*right[0]+y*right[1])>d*halfWidth+r*(1+halfWidth))continue;
   if(Math.abs(z*(right[1]*dir[0]-right[0]*dir[1])-dir[2]*(x*right[1]-y*right[0]))>d*tangent+r*(1+tangent))continue;
   const model=this.models[Number(sq>(player.support===f?265:84*f.scale)**2)];
   if(model!==active){active=model;gl.bindVertexArray(active.vao)}
   gl.uniform1f(u.clock,t+f.skin*1.23);
   gl.uniform2f(u.steer,f.control?.turn||0,f.control?satCurve(f.vz):0);
   gl.uniform4f(u.flock,f.fx,f.fy,f.fz,f.yaw);
   gl.uniform1f(u.scale,f.scale);
   gl.uniform3f(u.model,saddle[4],f.skin,player.support===f?1:0);
   gl.drawElements(gl.TRIANGLES,model.count,gl.UNSIGNED_SHORT,0)
  }
  gl.bindVertexArray(null);gl.depthMask(true);gl.disable(gl.BLEND)
 }
}
