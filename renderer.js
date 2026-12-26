import {Gilded} from './gilded.js?build=150';
import {Skyline} from './skyline.js?build=150';
import {Weavers} from './loom.js?build=150';
import {Beacon} from './festival.js?build=150';
import {Reflection} from './wet.js?build=150';
import {muralAtlas} from './murals.js?build=150';
import {panels} from './exchange.js?build=150';
import {joinCore} from './district.js?build=150';
import {fillNoise, Wake} from './atmosphere.js?build=150';
import {rad,mix,sat,cross,dot,add,norm,basis,rgb,serviceOffset} from './numbers.js?build=150';
import {simpleGeometry} from './silhouettes.js?build=150';
import {Pilot,joint} from './pilot.js?build=150';
import {Iris} from './iris.js?build=150';
import * as shaders from './sky.js?build=150';

function program(gl,vs,fs,character=false,ahead=false){
 if(ahead)gl.getExtension('KHR_parallel_shader_compile');
 const p=gl.createProgram();
 for(const [type,src] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){
  const s=gl.createShader(type);
  const code=character?src.replace('#version 300 es','#version 300 es\n#define SERA'):src;
  gl.shaderSource(s,code);gl.compileShader(s);
  if(!ahead&&!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(s));
  gl.attachShader(p,s);gl.deleteShader(s)
 }
 gl.linkProgram(p);
 // Querying the linker synchronizes with GPU compilation. Warm distant areas first.
 if(!ahead)return linked(gl,p);
 let ready;
 return {p,get u(){return ready??=linked(gl,p).u}}
}
function linked(gl,p){
 if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(p));
 const uniforms={};
 const count=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);
 for(let i=0;i<count;i++){
  const n=gl.getActiveUniform(p,i).name;
  uniforms[n.replace('[0]','')]=gl.getUniformLocation(p,n);
 }
 return {p,u:uniforms};
}
function perspective(view,aspect){
 const y=1/Math.tan(view.vertical*.5),x=y/aspect,near=.047,far=690;
 const {dir,eye,right}=view,up=cross(dir,right),out=new Float32Array(16);
 const a=(far+near)/(far-near),b=-2*near*far/(far-near);
 for(let k=0;k<3;k++){out[k*4]=right[k]*x;out[k*4+1]=up[k]*y;out[k*4+2]=dir[k]*a;out[k*4+3]=dir[k]}
 out[12]=-dot(right,eye)*x;out[13]=-dot(up,eye)*y;out[15]=-dot(dir,eye);out[14]=out[15]*a+b;
 return {vp:out,up:up.map(t=>t/y),rt:right.map(t=>t/x),tanX:1/x,tanY:1/y};
}
function surfaceProps([col,layer,rough,metal,span,power,em]){
 const glow=rgb(em).map(c=>Math.pow(c,2.2)*power);
 return [...rgb(col),metal,...glow,rough,layer,span,+(layer===1),power];
}
const bandMap={Halo:'LightBand',Rim:'Band',Dial:'CircleSign',Pipe:'Column',Bar:'Column',Drum:'Column',Frame:'Block',Soft:'Block',Slab:'Block',Loft:'Block',Oval:'Block',Fascia:'Block',Shield:'Block'};
function mesh(gl,vertices,indices,capacity){
 const vao=gl.createVertexArray();gl.bindVertexArray(vao);
 const write=(type,bytes,usage)=>{const buf=gl.createBuffer();gl.bindBuffer(type,buf);gl.bufferData(type,bytes,usage);return buf};
 write(gl.ARRAY_BUFFER,vertices,gl.STATIC_DRAW);
 write(gl.ELEMENT_ARRAY_BUFFER,indices,gl.STATIC_DRAW);
 function bind(i,n,type,normalize,stride,offset,instance=false){
  gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,type,normalize,stride,offset);
  if(instance)gl.vertexAttribDivisor(i,1);
 }
 bind(0,3,gl.SHORT,false,16,0);bind(1,3,gl.BYTE,true,16,6);bind(2,4,gl.UNSIGNED_BYTE,false,16,9);
 const stream=new Float32Array(Math.max(1,capacity)*24);
 const vbo=write(gl.ARRAY_BUFFER,stream.byteLength,gl.DYNAMIC_DRAW);
 for(let i=0;i<6;i++)bind(3+i,4,gl.FLOAT,false,96,i*16,true);
 gl.bindVertexArray(null);
 return {vao,vbo,stream,indexCount:indices.length,count:0};
}
export class Engine {
 constructor(canvas,data,bin,phone=false){
  const gl=canvas.getContext('webgl2',{alpha:false,antialias:false,powerPreference:'high-performance',depth:true,preserveDrawingBuffer:false});
  if(!gl)throw new Error('WebGL 2 unavailable');
  this.program=program;this.c=canvas;this.gl=gl;this.bin=bin;
  this.sky=program(gl,shaders.skyVS,shaders.skyFS);
  this.geom=program(gl,shaders.vertex,shaders.fragment);
  this.char=program(gl,shaders.vertex,shaders.fragment,true);
  this.sun=program(gl,shaders.depthVS,shaders.depthFS);
  this.finish=program(gl,shaders.skyVS,shaders.sharpen);
  this.effects=program(gl,shaders.fxVS,shaders.fxFS);
  this.quality=1;this.clock=0;this.items=[];this.meshes={};this.services=[];
  this.player=new Pilot(data);
  const defs={};for(const [k,v] of Object.entries(data.materials))defs[k]=surfaceProps(v);
  this.suit=new Float32Array(data.slots.flatMap(name=>[...defs[name].slice(0,3),name.startsWith('Glow')?1.55:0]));
  this.surfaces=defs;
  const capacity={Block:9500,Column:1200,Cloud:550,Disc:50,LightBand:1450,Sedge:600};
  for(const [block,service,batches] of joinCore(data.groups)){
   for(const [key,poses] of Object.entries(batches)){
    const [kind,material,solid,cull]=key.split('|');
    const low=bandMap[kind]||kind;
    capacity[kind]=(capacity[kind]||0)+poses.length;
    if(low!==kind)capacity[low]=(capacity[low]||0)+poses.length;
    for(const [x,y,z,w,d,h,p,a,b] of poses){
     const r=basis(a*rad,p*rad,b*rad),v=new Float32Array(24);
     for(let k=0;k<3;k++){v[k]=r[k]*w;v[k+4]=r[k+3]*d;v[k+8]=r[k+6]*h}
     v[3]=x;v[7]=y;v[11]=z;v.set(defs[material],12);
     if(block===79)v[23]=-61-panels.indexOf(material);
     else if(block>=6&&block<=13&&h>1.77&&Math.min(w,d)<.31&&Math.max(w,d)>1.27&&Math.max(w,d)<4.27&&/^(Lit|Glass|Smoke|Night)/.test(material))
      v[23]=-29.5+(block%4)*.13;
     else if(block>=4&&block<=13&&h<.77&&w>8&&d>7&&z>5&&!material.startsWith('Glow'))v[23]=-31;
     const size=Math.max(w,d,h),small=Math.min(w,d,h);
     const far=block>=90;
     let limit=+cull||790;
     if(!far&&size<1.2)limit=Math.min(limit,size*128+22);
     if(!far&&kind==='Slab'&&size<6&&small<.09&&material.slice(0,4)!=='Glow')limit=Math.min(limit,105);
     if(kind==='Sedge')limit=Math.min(limit,32);
     const rads=.5*Math.hypot(w,d,h);
     const obj={kind,low,v,x,y,z,service,far,block,size,small,rads,limit2:limit*limit,solid:solid==='1',light:material.startsWith('Glow')};
     this.items.push(obj)
    }
   }
  }
  for(const [k,n] of Object.entries(capacity)){
   let verts,ids;
   if(data.geometry[k]){
    const [offset,size,start,count]=data.geometry[k];
    verts=new Uint8Array(bin,offset,size*16);ids=new Uint16Array(bin,start,count);
   }else [verts,ids]=simpleGeometry(k);
   this.meshes[k]=mesh(gl,verts,ids,n);
  }
  const [o,v,idx,count]=data.geometry.Pilot;
  this.suitMesh=mesh(gl,new Uint8Array(bin,o,v*16),new Uint16Array(bin,idx,count),1);
  this.batches=Object.values(this.meshes);
  for(const o of this.items){o.near=this.meshes[o.kind];o.distant=this.meshes[o.low]}
  this.makeStaticTextures(data,bin);
  this.makeFX();
  this.metro=new Skyline(gl,program,phone);
  this.initShadows();
  this.buildShadow();
  this.wake=new Wake(gl,program);
  this.weather=fillNoise(gl);this.ads=muralAtlas(gl);
  this.water=new Reflection(gl);this.beacon=new Beacon(gl,program);this.iris=new Iris(gl,program);this.iris.weavers=new Weavers(gl,program);
  gl.useProgram(this.geom.p);gl.uniform1i(this.geom.u.posters,6);gl.uniform1i(this.geom.u.puddles,7);
  for(const pg of [this.sky,this.geom,this.char,this.finish,this.wake.material]){
   gl.useProgram(pg.p);if(pg.u.storm)gl.uniform1i(pg.u.storm,4);
  }
  gl.useProgram(this.finish.p);
  gl.uniform1i(this.finish.u.depthField,5);
  this.emit=o=>{
   const b=this.meshes[o.kind];
   if(!o.instance){
    const a=o.instance=new Float32Array(24);
    a[0]=o.w;a[5]=o.d;a[10]=o.h;
    a[11]=o.z;a.set(this.surfaces[o.mat],12);
    if(o.facade)a[23]=o.facade;
   }
   o.instance[3]=o.x;o.instance[7]=o.y;
   if(b.count*24>=b.stream.length){
    const bigger=new Float32Array(b.stream.length*2);bigger.set(b.stream);b.stream=bigger;
    gl.bindBuffer(gl.ARRAY_BUFFER,b.vbo);gl.bufferData(gl.ARRAY_BUFFER,b.stream.byteLength,gl.DYNAMIC_DRAW);
   }
   b.stream.set(o.instance,b.count++*24)
  };
  this.target=null;this.view=null;this.time=-1;this.frameNo=0;
 }
 makeStaticTextures(data,bin){
  const gl=this.gl;
  const make=(unit,target,filter)=>{
   gl.activeTexture(gl.TEXTURE0+unit);const t=gl.createTexture();gl.bindTexture(target,t);
   gl.texParameteri(target,gl.TEXTURE_MIN_FILTER,filter);gl.texParameteri(target,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
   return t;
  };
  gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);
  const layers=make(0,gl.TEXTURE_2D_ARRAY,gl.LINEAR_MIPMAP_LINEAR);
  gl.texImage3D(gl.TEXTURE_2D_ARRAY,0,gl.RGBA8,256,256,9,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(bin,data.tex,256*256*9*4));
  gl.generateMipmap(gl.TEXTURE_2D_ARRAY);
  const anisotropy=gl.getExtension('EXT_texture_filter_anisotropic');
  if(anisotropy)gl.texParameterf(gl.TEXTURE_2D_ARRAY,anisotropy.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(4,gl.getParameter(anisotropy.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
  const [offset,n,w,d,h]=data.grid;
  const indices=new Uint32Array(bin,offset,n),vals=new Uint8Array(bin,offset+n*4,n*3);
  const field=new Uint8Array(w*d*h*3);
  for(let i=0;i<n;i++){const j=3*indices[i];field[j]=vals[i*3];field[j+1]=vals[i*3+1];field[j+2]=vals[i*3+2]}
  make(1,gl.TEXTURE_3D,gl.LINEAR);
  for(const param of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T,gl.TEXTURE_WRAP_R])gl.texParameteri(gl.TEXTURE_3D,param,gl.CLAMP_TO_EDGE);
  gl.texImage3D(gl.TEXTURE_3D,0,gl.RGB8,w,d,h,0,gl.RGB,gl.UNSIGNED_BYTE,field);
  for(const program of [this.geom,this.char]){
   gl.useProgram(program.p);gl.uniform1i(program.u.layers,0);gl.uniform1i(program.u.lighting,1);gl.uniform1i(program.u.shade,2);
  }
  gl.useProgram(this.finish.p);gl.uniform1i(this.finish.u.scene,3);
 }
 initShadows(){
  const gl=this.gl;
  const res=Math.min(2048,gl.getParameter(gl.MAX_TEXTURE_SIZE));
  const tex=gl.createTexture();
  gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,tex);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.DEPTH_COMPONENT24,res,res,0,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,null);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL);
  this.shadowFBO=gl.createFramebuffer();this.shadowSize=res;
  gl.bindFramebuffer(gl.FRAMEBUFFER,this.shadowFBO);
  gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,tex,0);
  gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);
  if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('Shadow target');
  const l=norm([.42,-.55,.84]),x=norm(cross(l,[0,0,1])),y=cross(x,l);
  for(const pg of [this.sun,this.geom,this.char,this.metro.sun,this.metro.material]){
   gl.useProgram(pg.p);gl.uniform3fv(pg.u.sunX,x);gl.uniform3fv(pg.u.sunY,y);gl.uniform3fv(pg.u.sunD,l)
  }
  gl.bindFramebuffer(gl.FRAMEBUFFER,null)
 }
 drawList(){
  const gl=this.gl;
  let calls=0,tri=0;
  for(const buf of this.batches){
   if(buf.count===0)continue;
   gl.bindVertexArray(buf.vao);gl.bindBuffer(gl.ARRAY_BUFFER,buf.vbo);
   gl.bufferSubData(gl.ARRAY_BUFFER,0,buf.stream,0,buf.count*24);
   gl.drawElementsInstanced(gl.TRIANGLES,buf.indexCount,gl.UNSIGNED_SHORT,0,buf.count);
   calls++;tri+=buf.count*buf.indexCount/3;buf.count=0;
  }
  gl.bindVertexArray(null);this.stats=[calls,tri];
 }
 buildShadow(){
  const gl=this.gl;
  gl.bindFramebuffer(gl.FRAMEBUFFER,this.shadowFBO);
  gl.viewport(0,0,this.shadowSize,this.shadowSize);
  gl.enable(gl.DEPTH_TEST);gl.clear(gl.DEPTH_BUFFER_BIT);
  gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1.7,3.);
  gl.useProgram(this.sun.p);
  for(const o of this.items)if(o.solid&&!o.service&&!o.far&&o.size>.55){
   const buf=o.size>8?o.near:o.distant;buf.stream.set(o.v,buf.count++*24)
  }
  this.drawList();
  this.metro.shadows();
  gl.disable(gl.POLYGON_OFFSET_FILL);
  gl.bindFramebuffer(gl.FRAMEBUFFER,null)
 }

 resize(x,y){
  const msaa=!this.touch&&this.quality>.89&&x*y<=4200000;
  if(this.c.width===x&&this.c.height===y&&this.target&&msaa===this.wantSamples)return;
  this.wantSamples=msaa;
  const gl=this.gl;this.c.width=x;this.c.height=y;
  if(this.multisample){
   gl.deleteFramebuffer(this.multisample);gl.deleteRenderbuffer(this.msColor);gl.deleteRenderbuffer(this.msDepth);
   this.multisample=null;
  }
  if(this.target){gl.deleteFramebuffer(this.target);gl.deleteTexture(this.z);gl.deleteTexture(this.tex)}
  this.target=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,this.target);
  gl.activeTexture(gl.TEXTURE3);this.tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,this.tex);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  for(const param of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,param,gl.CLAMP_TO_EDGE);
  gl.texStorage2D(gl.TEXTURE_2D,Math.min(7,1+Math.floor(Math.log2(Math.max(x,y)))),gl.RGBA8,x,y);
  gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,this.tex,0);
  this.z=gl.createTexture();gl.activeTexture(gl.TEXTURE5);gl.bindTexture(gl.TEXTURE_2D,this.z);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.DEPTH_COMPONENT24,x,y,0,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,null);
  for(const mode of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,mode,gl.NEAREST);
  for(const side of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,side,gl.CLAMP_TO_EDGE);
  gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,this.z,0);
  if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE){
   if(gl.isContextLost())return false;
   throw Error('Frame target');
  }
  // Resolve both buffers before atmospheric depth sampling. Never allocate MSAA surfaces on touch.
  if(msaa){
   const samples=format=>Array.from(gl.getInternalformatParameter(gl.RENDERBUFFER,format,gl.SAMPLES)??[]);
   const shared=samples(gl.DEPTH_COMPONENT24),n=samples(gl.RGBA8).find(v=>v>=2&&v<=4&&shared.includes(v));
   if(n){
    const buffer=(type,attachment)=>{
     const b=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,b);
     gl.renderbufferStorageMultisample(gl.RENDERBUFFER,n,type,x,y);
     gl.framebufferRenderbuffer(gl.FRAMEBUFFER,attachment,gl.RENDERBUFFER,b);
     return b
    };
    this.multisample=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,this.multisample);
    this.msColor=buffer(gl.RGBA8,gl.COLOR_ATTACHMENT0);this.msDepth=buffer(gl.DEPTH_COMPONENT24,gl.DEPTH_ATTACHMENT);
    this.samples=n;gl.bindRenderbuffer(gl.RENDERBUFFER,null);
    if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE){
     gl.deleteRenderbuffer(this.msColor);gl.deleteRenderbuffer(this.msDepth);gl.deleteFramebuffer(this.multisample);
     this.multisample=null;this.samples=0
    }
   }
  }
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);
  return !gl.isContextLost()
 }
 build(view,lens,t,reflection=false,deserted=false){
  const {eye,dir,right}=view,up=cross(dir,right);
  const quality=this.quality;
  if(Math.max(Math.abs(eye[0]),Math.abs(eye[1]))>683)return;
  const shifts=[0,1,2,3,4,5,6].map(i=>serviceOffset(i,t));
  for(const o of this.items){
   if(deserted&&(o.service||o.block===79||o.kind==='Cloud'))continue;
   if(reflection&&(o.z+o.rads<.41||o.size<1.02||(!o.light&&o.small<.12)))continue;
   const offset=shifts[o.service];
   const x=o.x-eye[0],y=o.y+offset-eye[1],z=o.z-eye[2],r=o.rads;
   const a=x*dir[0]+y*dir[1]+z*dir[2];
   if(a+r<.01)continue;
   const dd=x*x+y*y+z*z;
   if(reflection&&dd>36200)continue;
   if(dd>o.limit2*quality*quality&&o.limit2<390000)continue;
   if(Math.abs(x*right[0]+y*right[1]+z*right[2])>a*lens.tanX+r*(1.+lens.tanX))continue;
   if(Math.abs(x*up[0]+y*up[1]+z*up[2])>a*lens.tanY+r*(1.+lens.tanY))continue;
   const depth=Math.sqrt(dd),pixels=o.size/Math.max(depth,.01);
   if(pixels<(o.light?.0032:.0044)/quality)continue;
   if(o.kind==='Crown'&&depth>66*quality)continue;
   const close=!reflection&&!o.far&&((o.kind==='Loft'||o.kind==='Oval')?pixels>.17:((o.kind==='Slab'||o.kind==='Frame')?o.small>.14&&pixels>.55&&depth<18*quality:depth<18*quality&&pixels>.2));
   const b=close?o.near:o.distant;
   o.v[7]=o.y+offset;
   b.stream.set(o.v,b.count++*24);
  }
 }
 makeFX(){
  const gl=this.gl;
  this.ribbon=[[],[]];this.particles=[];this.fx=[];
  this.fxVAO=gl.createVertexArray();gl.bindVertexArray(this.fxVAO);
  this.fxBuf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,this.fxBuf);
  gl.enableVertexAttribArray(0);gl.enableVertexAttribArray(1);
  gl.vertexAttribPointer(0,3,gl.FLOAT,false,28,0);gl.vertexAttribPointer(1,4,gl.FLOAT,false,28,12);
  gl.bindVertexArray(null);
 }
 flash(p,event){
  if(event==='reset'){this.ribbon=[[],[]];this.particles=[];this.wake.reset();return}
  if(!['jump','dash','land'].includes(event))return;
  const pos=p.position;pos[2]+=.085;
  this.particles.push({pos,life:.42,age:0,radius:event==='land'?2.22:event==='dash'?.74:1.46,land:event==='land'});
 }
 drawFX(p,view,t,dt,vp){
  const gl=this.gl,fx=this.fx;fx.length=0;
  const pt=(a,c)=>fx.push(a[0],a[1],a[2],...c);
  const quad=(a,b,c,d,ca,cb)=>{pt(a,ca);pt(b,ca);pt(c,cb);pt(c,cb);pt(d,cb);pt(a,ca)};
  for(let i=0;i<2;i++){
   const a=this.ribbon[i];while(a.length&&a[0][1]<t-.37)a.shift();
   if((p.power||p.glide||p.dash>0||p.jump>.25)&&!p.ground){
    let u=this.player.anchors?.feet[i]??joint(this.player.bones[i?'foot_r':'foot_l'],-.055,i?.1:-.1,.055);
    if(!a.length||a.at(-1)[1]<t-.008)a.push([u,t]);
   }
   for(let k=1;k<a.length;k++){
    const [u,t1]=a[k-1],[v,t2]=a[k];
    const e=sat(1-(t-t1)/.37),f=sat(1-(t-t2)/.37);
    const w=(p.dash>0?.064:.033)*(p.glide?.56:1);
    for(const q of [1,3.2]){
     const aa=p.glide?.4:.88;
     const tint=l=>i?[.13,.58+.33*l,1.,l*aa/(q*q*.76)]:[.94,.12+.28*l,.87,l*aa/(q*q*.76)];
     quad(add(u,view.right,-e*w*q),add(u,view.right,e*w*q),add(v,view.right,f*w*q),add(v,view.right,-f*w*q),tint(e),tint(f))
    }
   }
  }
  for(const sp of this.particles){
   sp.age+=dt;
   const ratio=sat(sp.age/sp.life),rr=sp.radius*Math.pow(ratio,.7),col=[.44,.97,1.,(1-ratio)*.84];
   const f=(a,h)=>add(sp.pos,[Math.cos(a),Math.sin(a),0],h);
   for(let j=0;j<32;j++){
    const a=j*Math.PI/16,b=(j+1)*Math.PI/16;
    quad(f(a,rr),f(a,rr+.051),f(b,rr+.051),f(b,rr),col,col);
    const m=f(a,rr*(.44+.38*Math.cos(j*3.98)));
    m[2]+=(.26+.55*(1+Math.cos(j*1.43)))*Math.sin(ratio*Math.PI);
    const up=[0,0,.075*(1-ratio)],side=view.right;
    quad(add(m,side,-.019),add(m,side,.019),add(add(m,side,.019),up),add(add(m,side,-.019),up),col,col);
   }
  }
  this.particles=this.particles.filter(i=>i.age<i.life);
  if(!fx.length)return;
  gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE);gl.depthMask(false);
  gl.useProgram(this.effects.p);gl.uniformMatrix4fv(this.effects.u.vp,false,vp);
  gl.bindVertexArray(this.fxVAO);gl.bindBuffer(gl.ARRAY_BUFFER,this.fxBuf);
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(fx),gl.STREAM_DRAW);
  gl.drawArrays(gl.TRIANGLES,0,fx.length/7);gl.bindVertexArray(null);
  gl.depthMask(true);gl.disable(gl.BLEND);
 }
 draw(p,view,dt,t){
  const gl=this.gl,x=this.c.width,y=this.c.height;
  const lens=perspective(view,x/y),vp=lens.vp;
  if(this.lyra){
   this.lyra.sample(p,dt);this.player.anchors=this.lyra.anchors
  }else{this.player.anchors=null;this.player.sample(p,dt,view.footGap)}
  this.iris.place(p,this.player,view,t,this.lyra?.gear);
  this.metro.time=t;
  const j=p.story,high=j?.high;
  high?.before?.(this,p,view,perspective);
  if(!high){
   this.metro.probe.prepare(this,p,view,t,perspective);
   this.water.prepare(this,p,view,t,perspective)
  }
  gl.bindFramebuffer(gl.FRAMEBUFFER,this.multisample||this.target);
  gl.viewport(0,0,x,y);gl.clearColor(.05,.08,.15,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  gl.disable(gl.DEPTH_TEST);
  let u;
  gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);
  const setup=pg=>{
   gl.useProgram(pg.p);
   const q=pg.u;
   gl.uniformMatrix4fv(q.vp,false,vp);
   gl.uniform3fv(q.camera,view.eye);
   this.iris.lighting(gl,q,p);
   if(q.clock)gl.uniform1f(q.clock,t);
   if(q.pilot)gl.uniform3fv(q.pilot,p.position);
   if(q.ground)gl.uniform2f(q.ground,p.z-view.footGap,Math.max(0,view.footGap));
   return q;
  };
  if(high)high.draw(this,p,view,vp,lens,t);
  else{
  setup(this.geom);this.build(view,lens,t);
  this.metro.begin(this,view,false);
  p.city.wards.visible(view,lens,this.quality,this.emit,this.metro.queue);
  this.drawList();
  this.metro.draw(this,view,vp,p);
  // Early depth rejection keeps the nebula, distant skyline and stars
  // off opaque pixels on street and interior views, especially on phones.
  gl.depthMask(false);
  gl.useProgram(this.sky.p);
  u=this.sky.u;
  const danger=p.swarm.active&&p.swarm.enemies.some(q=>q.hp>0&&!q.lifting&&dot(view.dir,add(q.pos,view.eye,-1))>0);
  this.storm=mix(this.storm||0,danger?1:0,1-Math.exp(-dt*(danger?2.5:1.1)));
  gl.uniform1f(u.ionSky,this.storm);gl.uniform1f(u.altitude,view.eye[2]);
  gl.uniform1f(u.clock,t);gl.uniform3fv(u.fwd,view.dir);gl.uniform3fv(u.rt,lens.rt);gl.uniform3fv(u.up,lens.up);
  gl.drawArrays(gl.TRIANGLES,0,3);
  gl.depthMask(true);
  this.beacon.draw(gl,vp,view,t,p);
  j?.space?.area?.veil?.(this,view,lens,t);
  }
  if(j&&(p.z>128||j.fish)){
   this.gilded??=new Gilded(gl,program);
   const koi=p.story.fish;
   if(koi&&!koi.crown)koi.crown=this.metro.probe.neutral;
   if(koi)this.gilded.draw(gl,vp,view,koi,this.touch||this.quality<.86)
  }
  // Prime the weaver pipeline on the actual scene target using a degenerate,
  // zero-matrix triangle. No wave, particle or simulation change.
  if(this.frameNo===0){
   const w=this.iris.weavers;
   gl.useProgram(w.mat.p);gl.bindVertexArray(w.models[0].vao);
   gl.drawArrays(gl.TRIANGLES,0,3);gl.bindVertexArray(null)
  }
  if(!high)j?.mission?.draw?.(this,p,view,vp,t);
  this.iris.weavers.draw(gl,p,view,vp,t);
  if(!view.hidden&&this.lyra)this.lyra.draw(this,p,view,vp,t);
  else if(!view.hidden){
    u=setup(this.char);gl.uniform3fv(u.coreLight,p.coat||[0,0,0]);gl.uniformMatrix4fv(u.joints,false,this.player.uniform);gl.uniform4fv(u.suit,this.suit);
    gl.bindVertexArray(this.suitMesh.vao);gl.drawElements(gl.TRIANGLES,this.suitMesh.indexCount,gl.UNSIGNED_SHORT,0);gl.bindVertexArray(null)
  }
  if(!high){this.metro.glass();this.drawFX(p,view,t,dt,vp)}
  this.iris.draw(gl,p,view,vp,t,dt,this.quality);
  if(!high)this.wake.draw(gl,p,view,vp,t,dt,y,this.quality);
  if(this.multisample){
   gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,this.target);
   gl.blitFramebuffer(0,0,x,y,0,0,x,y,gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT,gl.NEAREST);
  }
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.disable(gl.DEPTH_TEST);
  gl.activeTexture(gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_2D,this.tex);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.useProgram(this.finish.p);gl.uniform2f(this.finish.u.pixel,1/x,1/y);
  const f=this.finish.u;
  gl.uniform3fv(f.fwd,view.dir);gl.uniform3fv(f.rt,lens.rt);gl.uniform3fv(f.up,lens.up);
  gl.uniform3fv(f.cam,view.eye);gl.uniform1f(f.clock,t);gl.uniform1f(f.grade,this.quality);
  gl.activeTexture(gl.TEXTURE5);gl.bindTexture(gl.TEXTURE_2D,this.z);
  const path=j?.film?.path;
  gl.uniform1f(f.shower,this.storm);
  gl.uniform4f(f.skyway,+!!high,path?.warp||0,path?.shadow||0,path?.lightning||0);
  this.fogEdge=mix(this.fogEdge||0,view.vapour||0,1-Math.exp(-dt*8));gl.uniform1f(f.fogEdge,this.fogEdge);
  gl.uniform1f(this.finish.u.strength,sat((p.speed-19)/12));
  gl.drawArrays(gl.TRIANGLES,0,3);
  this.frameNo++;
  if(this.frameNo===1){const err=gl.getError();if(err!==gl.NO_ERROR)throw new Error('Graphics error '+err)}
 }
}
