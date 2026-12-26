// Reduced silhouette meshes for distant repetition and small hardware.
export function simpleGeometry(name){
 const verts=[],ids=[];
 const push=(p,n)=>{verts.push([...p,...n]);return verts.length-1};
 const face=(a,b,c,d,n)=>{
  let k=push(a,n);push(b,n);push(c,n);push(d,n);
  ids.push(k,k+1,k+2,k,k+2,k+3);
 };
 if(name==='Cloud'||name==='Disc'){
  const n=name==='Cloud'?18:36,m=name==='Cloud'?11:6;
  for(let i=0;i<=m;i++){
   const t=-Math.PI*.5+Math.PI*i/m;
   for(let j=0;j<=n;j++){
    const a=Math.PI*2*j/n,c=Math.cos(a),s=Math.sin(a);
    const normal=[Math.cos(t)*c,Math.cos(t)*s,Math.sin(t)];
    const z=name==='Disc'?Math.sign(t)*Math.min(1,Math.abs(t)*2.7):Math.sin(t);
    const r=name==='Disc'?Math.min(1,Math.cos(t)*1.12):Math.cos(t);
    const k=push([c*r*.5,s*r*.5,z*.5],normal);
    if(i&&j)ids.push(k-n-2,k-n-1,k,k,k-1,k-n-2);
   }
  }
 }else if(name==='Block'){
  for(let k=0;k<3;k++)for(const sign of [-1,1]){
   const f=(x,y)=>{let v=[0,0,0];v[k]=.5*sign;v[(k+1)%3]=x*.5*sign;v[(k+2)%3]=y*.5;return v};
   const n=[0,0,0];n[k]=sign;
   face(f(-1,-1),f(1,-1),f(1,1),f(-1,1),n);
  }
 }else{
  const solid=name==='Column',steps=solid?8:36;
  const flip=name==='CircleSign',inner=name==='LightBand'?.456:.391;
  const P=(i,r,z)=>{const a=i*2*Math.PI/steps,x=Math.cos(a)*r,y=Math.sin(a)*r;return flip?[z,x,y]:[x,y,z]};
  for(let i=0;i<steps;i++){
   for(const s of [-1,1]){
    if(solid){
     const n=P(0,0,s);
     ids.push(push(P(i,.5,s*.5),n),push(P(i+s,.5,s*.5),n),push(P(i,0,s*.5),n));
    }else face(P(i,.5,s*.5),P(i+s,.5,s*.5),P(i+s,inner,s*.5),P(i,inner,s*.5),P(0,0,s));
   }
   for(const s of (solid?[1]:[1,-1])){
    const r=s===1?.5:inner;
    face(P(i,r,-.5),P(i+s,r,-.5),P(i+s,r,.5),P(i,r,.5),P(i+s*.5,s,0));
   }
  }
 }
 const bytes=new ArrayBuffer(verts.length*16),view=new DataView(bytes);
 verts.forEach((v,i)=>{for(let k=0;k<3;k++){
  view.setInt16(16*i+2*k,Math.round(1e4*v[k]),true);
  view.setInt8(16*i+6+k,Math.round(127*v[k+3]));
 }});
 return [new Uint8Array(bytes),new Uint16Array(ids)];
}
