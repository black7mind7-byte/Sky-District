// Wet pavement is sampled from a second, low-resolution projection through the road plane.
// Draw no extra view in the upper sky, where the street occupies too few pixels.
export class Reflection {
 constructor(gl){
  const target=gl.TEXTURE_2D;
  gl.activeTexture(gl.TEXTURE7);
  this.off=gl.createTexture();gl.bindTexture(target,this.off);
  gl.texImage2D(target,0,gl.RGBA8,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4));
  gl.texParameteri(target,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
  this.fbo=gl.createFramebuffer();this.hdr=gl.createTexture();this.depth=gl.createRenderbuffer();
  gl.bindTexture(target,this.hdr);
  for(const p of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(target,p,gl.CLAMP_TO_EDGE);
  gl.texParameteri(target,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
  gl.texParameteri(target,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  gl.bindTexture(target,this.off);
 }
 prepare(scene,p,view,t,project){
  const gl=scene.gl,sh=scene.geom,u=sh.u;
  gl.useProgram(sh.p);gl.uniform1f(u.mirror,-1);
  if(view.eye[2]>82||view.dir[2]>.35||scene.quality<.71&&view.eye[2]>22)return;
  const eye=[view.eye[0],view.eye[1],.036-view.eye[2]],dir=[view.dir[0],view.dir[1],-view.dir[2]];
  const water={...view,eye,dir},aspect=scene.c.width/scene.c.height;
  const m=project(water,aspect);
  const size=scene.quality>.89?620:scene.quality>.71?456:288;
  const w=Math.floor(Math.min(size,size*aspect)),h=Math.floor(Math.min(size,size/aspect));
  gl.activeTexture(gl.TEXTURE7);gl.bindFramebuffer(gl.FRAMEBUFFER,this.fbo);
  if(w!==this.w||h!==this.h){
   gl.bindTexture(gl.TEXTURE_2D,this.hdr);
   gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
   gl.bindRenderbuffer(gl.RENDERBUFFER,this.depth);
   gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,w,h);
   gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,this.hdr,0);
   gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,this.depth);
   this.w=w;this.h=h;
   if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('Pavement target');
  }
  gl.bindTexture(gl.TEXTURE_2D,this.off);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);
  gl.clearColor(.032,.049,.134,1);gl.viewport(0,0,w,h);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  gl.uniformMatrix4fv(u.vp,false,m.vp);gl.uniformMatrix4fv(u.reflectedVp,false,m.vp);
  gl.uniform3fv(u.camera,eye);gl.uniform1f(u.clock,t);gl.uniform1f(u.mirror,1);
  gl.uniform2f(u.ground,-300,10);
  scene.build(water,m,t,true);
  scene.metro.begin(scene,water,true);
  p.city.wards.visible(water,m,.68,o=>{if(o.z+o.h*.5>.35&&o.z<83&&Math.abs(o.x-eye[0])<145&&Math.abs(o.y-eye[1])<145)scene.emit(o)},scene.metro.queue,true);
  scene.drawList();scene.metro.draw(scene,water,m.vp,p);gl.useProgram(sh.p);gl.bindFramebuffer(gl.FRAMEBUFFER,null);
  gl.bindTexture(gl.TEXTURE_2D,this.hdr);gl.uniform1f(u.mirror,0);
 }
}
