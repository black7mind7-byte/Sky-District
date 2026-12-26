import {viaduct} from './viaduct.js?build=150';
import {atlas} from './windows.js?build=150';
import {spire} from './spires.js?build=150';
import {venue} from './places.js?build=150';
import {fixture,animation} from './fixtures.js?build=150';
import {heart} from './parcels.js?build=150';
import {DistrictLight} from './districtlight.js?build=150';
import {vertex,fragment,cast} from './alloy.js?build=150';

// Single interleaved buffer per design and LOD. Unit transforms are streamed
// in batches of up to 768 visible buildings instead of per-window draws.
export function batch(gl,model,capacity=768){
 const vao=gl.createVertexArray();gl.bindVertexArray(vao);
 const write=(target,buffer,usage)=>{
  const id=gl.createBuffer();gl.bindBuffer(target,id);gl.bufferData(target,buffer,usage);return id;
 };
 function bind(i,n,type,normalize,stride,offset,instance=false){
  gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,type,normalize,stride,offset);
  if(instance)gl.vertexAttribDivisor(i,1)
 }
 const {V,I}=model;
 const packed=new ArrayBuffer(V.length/12*28),f=new Float32Array(packed),b=new Uint8Array(packed),n=new Int8Array(packed);
 for(let i=0,j=0;i<V.length;i+=12,j+=7){
  f[j]=V[i];f[j+1]=V[i+1];f[j+2]=V[i+2];f[j+3]=V[i+6];f[j+4]=V[i+7];
  for(let l=0;l<3;l++)n[4*j+20+l]=Math.round(V[i+3+l]*127);
  for(let l=0;l<4;l++)b[4*j+24+l]=V[i+8+l]
 }
 const vbo=write(gl.ARRAY_BUFFER,new Uint8Array(packed),gl.STATIC_DRAW);
 const index=V.length/12<65536?new Uint16Array(I):new Uint32Array(I);
 const ebo=write(gl.ELEMENT_ARRAY_BUFFER,index,gl.STATIC_DRAW);
 bind(0,3,gl.FLOAT,false,28,0);bind(1,3,gl.BYTE,true,28,20);
 bind(2,2,gl.FLOAT,false,28,12);bind(3,4,gl.UNSIGNED_BYTE,false,28,24);
 const stream=new Float32Array(12*capacity);
 const buffer=write(gl.ARRAY_BUFFER,stream.byteLength,gl.DYNAMIC_DRAW);
 for(let i=0;i<3;i++)bind(i+4,4,gl.FLOAT,false,48,i*16,true);
 gl.bindVertexArray(null);
 return {vao,vbo,ebo,buffer,stream,bytes:packed.byteLength+index.byteLength+stream.byteLength,
  count:0,size:I.length,type:index.BYTES_PER_ELEMENT===2?gl.UNSIGNED_SHORT:gl.UNSIGNED_INT};
}
export function issue(gl,b){
 if(!b.count)return;
 gl.bindVertexArray(b.vao);gl.bindBuffer(gl.ARRAY_BUFFER,b.buffer);
 gl.bufferSubData(gl.ARRAY_BUFFER,0,b.stream,0,b.count*12);
 gl.drawElementsInstanced(gl.TRIANGLES,b.size,b.type,0,b.count);
 b.count=0
}
export class Skyline{
 constructor(gl,program,phone=false){
  this.gl=gl;this.material=program(gl,vertex,fragment);
  this.sun=program(gl,cast,'#version 300 es\nprecision highp float;void main(){}');
  this.probe=new DistrictLight(gl);
  const pixels=atlas();
  const tex=this.tex=gl.createTexture();
  gl.activeTexture(gl.TEXTURE8);gl.bindTexture(gl.TEXTURE_2D,tex);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,pixels.width,pixels.height,0,gl.RGBA,gl.UNSIGNED_BYTE,pixels.data);
  gl.generateMipmap(gl.TEXTURE_2D);
  const anisotropy=gl.getExtension('EXT_texture_filter_anisotropic');
  if(anisotropy)gl.texParameterf(gl.TEXTURE_2D,anisotropy.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(4,gl.getParameter(anisotropy.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  const pg=this.material;gl.useProgram(pg.p);gl.uniform1i(pg.u.panes,8);gl.uniform1i(pg.u.district,9);gl.uniform1i(pg.u.shade,2);
  this.batches=new Array(20);
  this.lots=new Map();this.props=new Map();this.time=0;
  this.stats={bytes:Math.ceil(pixels.data.byteLength*4/3),lod:[0,0,0,0],types:Array(10).fill(0),rooms:0,calls:0,tris:0};
  const road=compact=>{
   const b=batch(gl,viaduct(compact),1);
   b.stream.set([0,0,0,1,1,1,1,0,.49,1,-1,0]);this.stats.bytes+=b.bytes;return b
  };
  this.distant=road(true);this.bridge=phone?this.distant:road(false);
  this.queue=(s,dd)=>{
   if(s.civic){this.civic(s,dd);return}
   const {id,h,z}=s;
   const dz=Math.max(0,this.altitude-z-h,z-this.altitude);
   const range=Math.sqrt(dd+dz*dz)*Math.max(.8,52/h);
   const lod=this.mirror?(range<28?2:3):range<this.high?0:range<this.med?1:range<this.low?2:3;
   const key=id*4+lod;
   let b=this.batches[key];
   if(!b){
    b=this.batches[key]=batch(gl,spire(id,lod),lod<2?96:384);
    this.stats.bytes+=b.bytes
   }
   b.stream.set(s.data,b.count++*12);
   if(!this.mirror){this.stats.lod[lod]++;this.stats.types[id]++}
  };
 }
 civic(s,dd){
  const {gl,stats}=this,alt=Math.max(0,this.altitude-s.h-s.z,s.z-this.altitude),dist=Math.sqrt(dd+alt*alt);
  const low=this.budget;
  const l=this.mirror?(dist<34?2:3):dist<(low?0:32)?0:dist<(low?29:50)?1:dist<(low?83:125)?2:3;
  const key=4*s.k+l;
  let b=this.lots.get(key);
  if(!b){
   const h=venue(s.k,l);
   const make=(obj,n=12)=>{if(!obj.I.length)return;const o=batch(gl,obj,n);stats.bytes+=o.bytes;return o};
   this.lots.set(key,b={outer:make(h.outer,l>1?184:24),glass:make(h.glass,24),inside:make(h.inner,24)})
  }
  const put=q=>{if(q)q.stream.set(s.data,q.count++*12)};
  put(b.outer);
  if(!this.mirror){stats.types[s.id]++;stats.lod[l]++}
  if(l>=2)return;
  put(b.glass);
  const rooms=dist<(low?24:38);
  if(rooms){put(b.inside);stats.rooms++}
  animation(s,this.time,(key,x,y,z,yaw,sx,sy,sz)=>{
   if(!rooms&&key!=='leaf'&&key!=='lift')return;
   let buf=this.props.get(key);
   if(!buf){
    buf=batch(gl,fixture(key),key==='comb'?512:224);
    this.props.set(key,buf);stats.bytes+=buf.bytes
   }
   const r=buf.count++*12,o=buf.stream,theta=s.yaw*Math.PI/180+yaw;
   o[r]=s.x+x*s.c-y*s.s;o[r+1]=s.y+x*s.s+y*s.c;o[r+2]=s.z+z;o[r+3]=Math.cos(theta);
   o[r+4]=sx;o[r+5]=sy;o[r+6]=sz;o[r+7]=Math.sin(theta);
   o[r+8]=s.data[8];o[r+9]=s.data[9];o[r+10]=s.id;o[r+11]=s.data[11]
  })
 }
 shadows(){
  const {gl}=this;
  this.mirror=true;this.altitude=9;
  gl.useProgram(this.sun.p);
  for(const s of heart)this.queue(s,1);
  this.bridge.count=1;issue(gl,this.bridge);
  for(const b of this.batches)if(b&&b.count)issue(gl,b);
  gl.bindVertexArray(null)
 }
 begin(scene,view,mirror){
  this.mirror=mirror;this.altitude=view.eye[2];
  if(mirror)return;
  this.stats.rooms=this.stats.tris=this.stats.calls=0;this.stats.lod.fill(0);this.stats.types.fill(0);
  const q=scene.quality,small=scene.touch||q<.89;
  this.budget=small;
  this.high=small?(q<.75?0:18):43;this.med=small?52*q:82*q;this.low=small?107*q:154*q;
 }
 draw(scene,view,vp,p){
  const {gl,material:{p:prog,u}}=this;
  gl.useProgram(prog);gl.uniformMatrix4fv(u.vp,false,vp);
  gl.uniform3fv(u.camera,view.eye);gl.uniform3fv(u.pilot,p.position);
  gl.uniform1f(u.clock,this.time);gl.uniform1f(u.grade,this.mirror||scene.touch?.7:scene.quality);
  gl.uniform1f(u.capture,Number(!this.mirror&&this.probe.live));
  gl.uniform1f(u.mirror,Number(this.mirror));scene.iris.lighting(gl,u,p);
  const flush=b=>{
   if(!b||!b.count)return;
   if(!this.mirror){this.stats.calls++;this.stats.tris+=b.size*b.count/3}
   issue(gl,b)
  };
  if(Math.max(Math.abs(view.eye[0]),Math.abs(view.eye[1]))<(this.mirror?219:519)){
   // The whole road network fits the central 224 x 224 x 44 m box.
   // Reject it before processing a single vertex when that box is behind the lens.
   const [fx,fy,fz]=view.dir,[x,y,z]=view.eye;
   const front=112*(Math.abs(fx)+Math.abs(fy))+22*Math.abs(fz);
   if(x*fx+y*fy+(z-22)*fz<front){
    const b=this.mirror||z>144||x*x+y*y>63001?this.distant:this.bridge;
    b.count=1;flush(b)
   }
  }
  for(const b of this.batches)flush(b);
  for(const v of this.lots.values()){flush(v.outer);flush(v.inside)}
  for(const v of this.props.values())flush(v);
  gl.bindVertexArray(null);
 }
 glass(){
  if(this.mirror)return;
  const {gl,stats}=this;
  let drawing=false;
  for(const {glass:b} of this.lots.values())if(b&&b.count){
   if(!drawing){
    drawing=true;gl.useProgram(this.material.p);gl.enable(gl.BLEND);
    gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ZERO,gl.ONE);
    gl.depthMask(false);gl.enable(gl.CULL_FACE);gl.cullFace(gl.BACK)
   }
   stats.calls++;stats.tris+=b.size*b.count/3;
   issue(gl,b)
  }
  if(drawing){gl.disable(gl.CULL_FACE);gl.depthMask(true);gl.disable(gl.BLEND);gl.bindVertexArray(null)}
 }
}
