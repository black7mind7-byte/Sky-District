// A pair of small local reflection probes. Capture one face every other
// frame when crossing a district, then swap complete cubes atomically.
const faces=[
 [[1,0,0],[0,0,-1]],[[-1,0,0],[0,0,1]],[[0,-1,0],[1,0,0]],
 [[0,1,0],[1,0,0]],[[0,0,1],[1,0,0]],[[0,0,-1],[-1,0,0]]
];
const span=192;
export class DistrictLight {
 constructor(gl){
  this.side=0;this.live=false;this.active=this.solid(gl,1);this.neutral=this.active;
 }
 solid(gl,d){
  const t=gl.TEXTURE_CUBE_MAP,id=gl.createTexture();
  gl.activeTexture(gl.TEXTURE9);gl.bindTexture(t,id);
  gl.texStorage2D(t,1+Math.floor(Math.log2(d)),gl.RGBA8,d,d);
  for(const k of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T,gl.TEXTURE_WRAP_R])gl.texParameteri(t,k,gl.CLAMP_TO_EDGE);
  gl.texParameteri(t,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  gl.texParameteri(t,gl.TEXTURE_MIN_FILTER,d===1?gl.LINEAR:gl.LINEAR_MIPMAP_LINEAR);
  return id
 }
 prepare(scene,p,view,t,project){
  if(scene.touch||scene.quality<.89){this.live=false;return}
  const {gl,metro}=scene;
  if(scene.frameNo%2||view.eye[2]>138)return;
  if(!this.fb){
   this.fb=gl.createFramebuffer();this.depth=gl.createRenderbuffer();
   gl.bindRenderbuffer(gl.RENDERBUFFER,this.depth);
   gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,span,span);
   this.pending=this.solid(gl,span);
   this.other=this.solid(gl,span);
   metro.stats.bytes+=span*span*(2+8*4/3)
  }
  const e=view.eye;
  if(this.side===0){
   if(this.live&&Math.hypot(this.origin[0]-e[0],this.origin[1]-e[1])<73)return;
   const x=Math.round(e[0]/36)*36,y=Math.round(e[1]/36)*36;
   this.target=[x,y,Math.max(17,Math.min(e[2],37))];
   if(Math.abs(x)<107&&Math.abs(y)<107)this.target=[x===0?26:x,y===0?0:y,33]
  }
  const [dir,right]=faces[this.side],eye=this.target;
  const v={dir,eye,right,vertical:Math.PI/2},m=project(v,1);
  gl.activeTexture(gl.TEXTURE9);gl.bindTexture(gl.TEXTURE_CUBE_MAP,this.active);
  gl.bindFramebuffer(gl.FRAMEBUFFER,this.fb);
  gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_CUBE_MAP_POSITIVE_X+this.side,this.pending,0);
  gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,this.depth);
  gl.viewport(0,0,span,span);gl.clearColor(.02,.04,.14,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  gl.disable(gl.DEPTH_TEST);
  gl.useProgram(scene.sky.p);
  const sky=scene.sky.u;
  gl.uniform1f(sky.ionSky,0);gl.uniform1f(sky.altitude,eye[2]);gl.uniform1f(sky.clock,t);gl.uniform3fv(sky.fwd,dir);gl.uniform3fv(sky.up,m.up);gl.uniform3fv(sky.rt,m.rt);
  gl.drawArrays(gl.TRIANGLES,0,3);
  gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);
  gl.useProgram(scene.geom.p);
  const u=scene.geom.u;
  gl.uniform1f(u.mirror,1);gl.uniformMatrix4fv(u.vp,false,m.vp);
  gl.uniform3fv(u.camera,eye);gl.uniform1f(u.clock,t);gl.uniform2f(u.ground,-200,3);
  scene.build(v,m,t,true);
  metro.begin(scene,v,true);
  p.city.wards.visible(v,m,.69,o=>{if(o.z>0&&o.z<82)scene.emit(o)},metro.queue,true);
  scene.drawList();metro.draw(scene,v,m.vp,p);
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);
  if(++this.side===6){
   this.side=0;this.origin=eye;this.live=true;
   const spare=this.active===this.neutral?this.other:this.active;
   this.active=this.pending;this.pending=spare;
   gl.bindTexture(gl.TEXTURE_CUBE_MAP,this.active);gl.generateMipmap(gl.TEXTURE_CUBE_MAP)
  }
 }
}
