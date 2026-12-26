// Eight original emissive artworks. Each panel occupies a separate, mipmapped
// layer, so a far-away panel cannot bleed light into a neighbouring illustration.
export function muralAtlas(gl){
 const canvas=document.createElement('canvas'),w=384,h=640;
 canvas.width=w;canvas.height=h;
 const ctx=canvas.getContext('2d',{alpha:false,willReadFrequently:true});
 const atlas=gl.createTexture();gl.activeTexture(gl.TEXTURE6);gl.bindTexture(gl.TEXTURE_2D_ARRAY,atlas);
 const target=gl.TEXTURE_2D_ARRAY;
 gl.texStorage3D(target,10,gl.RGBA8,w,h,8);
 gl.texParameteri(target,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
 gl.texParameteri(target,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
 for(const key of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(target,key,gl.CLAMP_TO_EDGE);
 function fill(c,x,y,d,e){ctx.fillStyle=c;ctx.fillRect(x,y,d,e)}
 function path(c,commands,width=0){
  const curve=new Path2D(commands);
  if(width){ctx.strokeStyle=c;ctx.lineWidth=width;ctx.stroke(curve)}
  else{ctx.fillStyle=c;ctx.fill(curve)}
 }
 function ring(c,x,y,r,thick=0,a=0,b=Math.PI*2){
  ctx.beginPath();ctx.arc(x,y,r,a,b);
  if(thick){ctx.strokeStyle=c;ctx.lineWidth=thick;ctx.stroke()}
  else{ctx.fillStyle=c;ctx.fill()}
 }
 function word(txt,c,x,y,size,limit=350,mono=false){
  ctx.textAlign='center';ctx.fillStyle=c;
  ctx.font='900 '+size+(mono?'px monospace':'px Arial, sans-serif');
  ctx.fillText(txt,x,y,limit)
 }
 function ramp(a,b,x=0,y=0,ex=0,ey=640){
  const r=ctx.createLinearGradient(x,y,ex,ey);r.addColorStop(0,a);r.addColorStop(1,b);return r
 }
 const dark='#080722',nova='#fff7e0',coral='#ff2859',ice='#4fffee';
 const marks=[
  ['K O I','NIGHT MARKET','#ff5a2e','#ffd779'],
  ['E C H O','AUDIO CLUB','#ff2b97','#53faff'],
  ['O R B I T','BAYLIGHT  /  AIR','#46ebff','#c762ff'],
  ['V E S P E R','BOTANICAL LAB','#2effc5','#eaff84'],
  ['S O L','COPPER QUAY','#fc365b','#ffbd3f'],
  ['N I M B U S','SKYLINE  07','#9452ff','#2be4ff'],
  ['I R I S','AETHER  /  OPTICS','#ff366d','#db81ff'],
  ['L I N E','EAST STATION','#13ceff','#fcf99b']
 ];
 for(let id=0;id<8;id++){
  const [title,venue,a,b]=marks[id];
  ctx.save();ctx.lineJoin='round';ctx.lineCap='round';
  fill(ramp(dark,'#1c0938'),0,0,w,h);
  fill(a,16,14,56,6);fill(b,16,24,23,3);
  for(let j=0;j<15;j++)fill(j%3?a:b,256+j*8,14,j%3+1,17);
  word('L A R K S P U R    //    0'+(id+1),nova,184,69,16,308,true);
  ctx.save();ctx.translate(192,286);
  ring(a,0,0,157,2);ring(b,0,0,162,9,-1.2,.2);ring(b,0,0,162,6,1.5,2.6);
  if(id===0){
   ring(coral,0,0,139);
   for(let j=0;j<8;j++)ring('#ffb14f',0,0,136-j*11,1.5,.3,2.6);
   path(dark,'M-56 142 C72 172 157 72 115 -23 Q78 -92 10 -92 Q-44 -82 -7 -29 Q89 33 28 84 Q-7 124 -56 142');
   path(nova,'M-61 123 Q11 159 85 79 C165 -10 32 -126 -9 -74 Q-33 -44 10 -21 Q96 47 -61 123');
   path(nova,'M-35 116 Q-107 120 -141 52 Q-143 154 -37 149 Q-116 184 -161 157 Q-98 228 -35 116');
   path(a,'M-8 -74 Q23 -100 60 -52 Q46 -13 35 -21 Q-16 -19 -8 -74 M85 -30 Q121 5 78 67 Q54 18 85 -30');
   path(b,'M27 -26 Q-10 -3 -51 -10 Q-34 25 49 9 M67 -52 Q64 -123 128 -123 Q82 -97 88 -38');
   path(nova,'M1 -71 Q-122 -212 -129 -64 M-6 -48 Q-112 -143 -97 0',3);
   ring(dark,3,-66,7);ring(nova,3,-68,2.7);
  }else if(id===1){
   ring(a,0,0,143);ring(b,0,0,133,5);
   path(ramp(coral,'#823bfc',0,-150,10,170),'M-14 -113 Q-133 -151 -147 -11 Q-148 39 -184 65 Q-96 64 -82 30 Q-120 100 -158 126 Q-35 112 26 -6Z');
   path(dark,'M-113 166 L-49 83 L-85 -7 Q-87 -129 24 -143 Q114 -142 119 -54 L82 -58 L85 -22 L114 12 L92 21 L84 68 Q79 90 30 80 L46 167Z');
   path(ramp(b,'#b54eff',60,-82,0,110),'M-52 55 L7 29 L-9 -74 L80 -61 L75 -21 L106 11 L83 18 L83 29 L60 30 L77 43 L72 62 L20 57 L21 119Z');
   path(dark,'M-17 -55 L87 -49 L83 -11 L21 -6Z');path(nova,'M2 -41 L93 -41 L82 -31 L8 -28Z');
   path(b,'M-56 -94 Q-21 -157 62 -114 M-70 -87 L-98 -32 L-62 30',6);
   for(const [r,c] of [[54,dark],[46,ice],[41,dark],[32,a],[16,dark],[9,nova]])ring(c,-38,-12,r);
   path(a,'M-94 151 L-57 80 L23 140 L69 101 L103 158Z');
  }else if(id===2||id===4){
   const s=ramp(b,a,0,-131,0,110);
   ring(s,0,-7,121);
   if(id===2){
    ctx.rotate(-.49);
    ring(dark,-24,-17,118);
    ctx.scale(1,.23);ring(b,0,-25,194,23,0,3.67);ring(nova,0,-25,168,6,.32,3.97);
    ctx.scale(1,1/.23);ring(nova,46,-102,16);
   }else{
    for(let j=0;j<11;j++)fill(dark,-132,-16+j*14,264,2+j*.82);
    path(dark,'M-134 83 L-67 -23 L-34 24 L10 -67 L93 39 L117 23 L179 129 L-170 131Z');
    path(nova,'M-138 88 L-67 -23 L-25 40 L10 -67 L93 39 L116 23',3);
    path(b,'M-84 49 L-69 -10 L-57 10 M-13 7 L11 -47 L47 -3 L12 -17');
   }
  }else if(id===3){
   for(let i=0;i<12;i++){
    ctx.rotate(Math.PI/6);
    path(ramp(b,'#115863',0,-148,0,0),'M0 5 Q-62 -36 -5 -152 Q51 -93 0 5');
    path(dark,'M-5 -152 L0 6',2.4)
   }
   ring(dark,0,0,37);ring(b,0,0,24);ring(nova,0,0,10);
  }else if(id===6){
   for(let k=0;k<32;k++){
    ctx.rotate(Math.PI/16);fill(k%2?a:b,-1.5,-142,3,29+(k%4)*8);
   }
   path(a,'M-165 0 Q-4 -187 165 0 Q0 201 -165 0Z');
   path(nova,'M-151 0 Q-4 -126 151 0 Q0 130 -151 0Z');
   ring(dark,0,0,65);ring(b,0,0,53,6);ring(a,0,0,34);ring(dark,0,0,22);ring(nova,18,-28,13);
  }else{
   for(let k=0;k<5;k++){
    ctx.save();ctx.translate(0,k*33);ctx.scale(1-k*.09,1);
    path(k%2?a:b,'M-135 -24 L0 -142 L135 -24 L0 -94Z');ctx.restore();
   }
   if(id===7){fill(dark,-113,-49,226,146);word('07',nova,0,75,157)}
  }
  ctx.restore();
  word(title,nova,192,528,78,336);
  word(venue,b,192,570,28,315,true);
  fill(a,20,601,344,4);fill(b,274,601,90,4);
  ctx.restore();
  gl.texSubImage3D(target,0,0,0,id,w,h,1,gl.RGBA,gl.UNSIGNED_BYTE,ctx.getImageData(0,0,w,h).data)
 }
 gl.generateMipmap(target);return atlas
}
