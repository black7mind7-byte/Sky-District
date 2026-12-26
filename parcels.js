import {spire} from './spires.js?build=150';
import {dot,unit,cross,sum,dif} from './kiln.js?build=150';
export function hash(i,j,s=0){
 let n=Math.imul(i|0,374761393)^Math.imul(j|0,668265263)^Math.imul(s|0,1274126177);
 n=Math.imul(n^(n>>>16),0x7feb352d);n=Math.imul(n^(n>>>15),0x846ca68b);
 return ((n^(n>>>16))>>>0)/4294967296;
}

// [design, centre X/Y, span, depth, height, orientation in degrees].
// Keep the two launch sites, the market, Vesper and the old landing circuit.
export const central=[
 [0,-19,-17,18.43,18.61,68.52,-16],
 [4,64,-1,21.41,15.72,55.9,90],
 [2,63,-32,19.26,16.34,64,90],
 [3,-72,-70,17.51,18.64,53.3,0],
 [1,-46,-66,20.23,21.3,47.36,0],
 [0,-20,-66,21.43,21.43,71.68,3],
 [2,7,-68,18.07,18.99,52.31,0],
 [4,90,-67,16.21,12.74,66.17,90],
 [0,-83,16,17.73,14.58,46.41,-90],
 [4,-82,64,20.87,17.31,53.42,-6],
 [1,90,-25,22.54,13.55,61.85,90],
 [3,91,4,18.21,12.62,46.03,90],
 [0,91,30,22.1,12.34,63.6,90],
 [2,89,62,19.28,13.56,57.2,90]
];
export function retain(id,[x,y,z]){
 switch(id){
  case 6:return y>0;
  case 10:return y>14;
  case 11:return x>18&&x<80;
  case 12:return y<4||y>26&&y<48;
  case 13:return x<64;
  case 22:return z>=60;
  case 23:return y>0;
  case 27:return !(x<-9&&y<0&&z>51);
  case 28:return !(y<-50&&x<20);
  default:return true
 }
}
export function editedCore(id,old){
 if(id===22){
  // Open tripod between the original summit deck and the lower Blade roof.
  const grouped={'Pipe|Steel|1|0':[[-19,-17,64.25,1.96,1.96,5.75,0,0,0]],
    'Halo|GlowBlue|0|0':[62.4,63,63.6].map(z=>[-19,-17,z,2.14,2.14,.116,0,0,0]),
    'Frame|Pearl|1|0':[],'Frame|GlowIce|0|0':[]};
  for(const a of [21,141,261]){
   const x=-18.6+2.74*Math.cos(a*Math.PI/180),y=-18.16+2.74*Math.sin(a*Math.PI/180),d=Math.hypot(x+19,y+17);
   const values=[(x-19)/2,(y-17)/2,58.33,Math.hypot(d,7.38),.46,.39,Math.atan2(7.38,d)*180/Math.PI,Math.atan2(-17-y,-19-x)*180/Math.PI,0];
   grouped['Frame|Pearl|1|0'].push(values);
   const glow=values.slice();glow[2]+=.45;glow[4]=.074;glow[5]=.078;
   grouped['Frame|GlowIce|0|0'].push(glow)
  }
  return grouped
 }
 if(![6,10,11,12,13,22,23,27,28].includes(id))return old;
 const pieces={};
 for(const [name,list] of Object.entries(old)){
  const selected=list.filter(p=>retain(id,p));
  if(selected.length)pieces[name]=selected;
 }
 return pieces
}
export const contour=(i,j)=>{
 const style=hash(i,j,15),zone=hash(Math.floor(i/4),Math.floor(j/4),47);
 // Around a few high summits, each block steps down into its neighbours.
 const scope=Math.sin(i*.82+j*.23)*.5+Math.cos(j*1.08-i*.34)*.5;
 const type=style<.253?0:style<.438?1:style<.67?2:style<.798?3:4;
 const z=12+Math.floor(17*Math.pow(hash(i,j,9),1.35))*3.14;
 const rail=i===1&&j>=-7&&j<=6;
 const x=i*36+(rail?23:16+hash(i,j,2)*4),y=j*36+16+hash(i,j,3)*4;
 const w=rail?16.1:17+hash(i,j,6)*8.2,d=rail?14.6:hash(i,j,5)>.83?w:16+hash(i,j,7)*9.4;
 const h=Math.max(31,Math.min(74.2,12.4+z*.926+scope*6.7+4.7*zone));
 const yaw=(rail?90:90*Math.floor(hash(i,j,18)*4))+(hash(i,j,31)-.5)*9;
 return [type,x,y,w,d,h,yaw];
};
export function plot([id,x,y,w,d,h,yaw],z=.112){
 const a=yaw*Math.PI/180,c=Math.cos(a),s=Math.sin(a);
 const seed=hash(Math.round(x),Math.round(y),116);
 const data=[x,y,z,c,w/23.3,d/18.2,h/56,s,seed,.82+seed*.39,id,0];
 const point=([u,v,t])=>[x+u*data[4]*c-v*data[5]*s,y+u*data[4]*s+v*data[5]*c,z+t*data[6]];
 return {id,x,y,z,h,w,d,c,s,yaw,data,point}
}
export const heart=central.map(o=>plot(o,.022));
const physical=new Map();
export function hulls(id){
 if(!physical.has(id))physical.set(id,spire(id,1,true));
 return physical.get(id)
}
// Plane normals point out of the occupied volume. Slice each tapered section
// individually instead of treating an entire skyline silhouette as one obstacle.
export function obstacle(a,b,site,part=null){
 let x0=Infinity,y0=Infinity,x1=-Infinity,y1=-Infinity;
 const planes=[],lo=a[0][2],hi=b[0][2];
 for(const p of [...a,...b]){
  x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0]);y0=Math.min(y0,p[1]);y1=Math.max(y1,p[1]);
 }
 const x=(x0+x1)*.5,y=(y0+y1)*.5,z=.5*(lo+hi),dx=(x1-x0)*.5,dy=(y1-y0)*.5;
 for(let k=0;k<a.length;k++){
  const p=a[k],q=a[(k+1)%a.length],r=b[k],t=b[(k+1)%a.length];
  const edge=dif(q,p),rise=sum(dif(r,p),dif(t,q));
  const n=unit(cross(edge,rise)),h=Math.hypot(n[0],n[1]);
  if(h<1e-6)continue;
  const nx=n[0]/h,ny=n[1]/h,nz=n[2]/h;
  // Mid-edge fit interpolates the side of a twisting bay over this storey.
  const d=((p[0]+q[0]+r[0]+t[0]-4*x)*nx+(p[1]+q[1]+r[1]+t[1]-4*y)*ny)*.25;
  planes.push([nx,ny,nz,d,1/h])
 }
 return {x,y,z,lo,hi,dx,dy,dz:(hi-lo)*.5,planes,site,part}
}
// Braces may be nearly horizontal. Clip against all six faces in world
// space, including the two ends, to keep the arch between them passable.
export function brace(a,b,site,part=null){
 const all=[...a,...b],lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity],mid=[0,0,0];
 for(const v of all)for(let i=0;i<3;i++){lo[i]=Math.min(lo[i],v[i]);hi[i]=Math.max(hi[i],v[i]);mid[i]+=v[i]/8}
 const [x,y,z]=mid,planes=[];
 const face=(p,q,r,t)=>{
  let n=unit(cross(dif(r,p),dif(t,q)));
  if(dot(n,n)<.5)return;
  if(dot(n,dif(p,mid))<0)n=n.map(e=>-e);
  let d=-1e8;
  for(const v of [p,q,r,t])d=Math.max(d,dot(n,dif(v,mid)));
  planes.push([...n,d,1]);
 };
 face(...a);face(...b);
 for(let i=0;i<4;i++){const j=(i+1)%4;face(a[i],b[i],b[j],a[j])}
 const ext=k=>Math.max(mid[k]-lo[k],hi[k]-mid[k]);
 return {x,y,z,dx:ext(0),dy:ext(1),dz:ext(2),lo:lo[2],hi:hi[2],planes,site,part,brace:true}
}
function braceSlice(o,x,y,z,m){
 const u=x-o.x,v=y-o.y,l=z-o.z;
 let near=1e8,nx=0,ny=0,bottom=o.lo,top=o.hi;
 for(const p of o.planes){
  const r=Math.hypot(p[0],p[1]),k=p[3]-u*p[0]-v*p[1]+m*r;
  if(p[2]>.00001)top=Math.min(top,k/p[2]+o.z);
  else if(p[2]<-.00001)bottom=Math.max(bottom,k/p[2]+o.z);
  else if(k<=0)return null;
  if(top<bottom)return null;
  if(r<.00001)continue;
  const dist=(k-p[2]*(p[2]>0?l:l+1.8))/r;
  if(dist<near){near=dist;nx=p[0]/r;ny=p[1]/r}
 }
 if(top<o.lo||bottom>o.hi)return null;
 return {top,bottom,nx,ny,depth:Math.max(0,near)}
}
export function envelope(site){
 if(site.bounds)return site.bounds;
 return site.bounds=hulls(site.id).hulls.map(([a,b,tilt])=>(tilt?brace:obstacle)(a.map(site.point),b.map(site.point),site))
}
export function traceVolume(o,start,dir,best,m){
 const u=start[0]-o.x,v=start[1]-o.y,w=start[2]-o.z;
 let near=0,far=best;
 if(Math.abs(dir[2])<1e-8){if(Math.abs(w)>o.dz+m)return best}
 else{
  const a=(-o.dz-m-w)/dir[2],b=(o.dz+m-w)/dir[2];
  near=Math.max(near,Math.min(a,b));far=Math.min(far,Math.max(a,b));if(far<near)return best
 }
 for(const p of o.planes){
  const s=p[3]+m*p[4]-u*p[0]-v*p[1]-w*p[2],vel=dir[0]*p[0]+dir[1]*p[1]+dir[2]*p[2];
  if(vel<-.0000001)near=Math.max(near,s/vel);
  else if(vel>.0000001)far=Math.min(far,s/vel);
  else if(s<0)return best;
  if(far<near)return best
 }
 return near
}
export function slice(o,x,y,z,m){
 if(o.brace)return braceSlice(o,x,y,z,m);
 const u=x-o.x,v=y-o.y,l=Math.max(-o.dz,Math.min(o.dz,z-o.z)),h=Math.max(-o.dz,Math.min(o.dz,z+1.8-o.z));
 let near=Infinity,nx=0,ny=0;
 for(const p of o.planes){
  const r=p[3]-u*p[0]-v*p[1]-p[2]*(p[2]>0?l:h)+m;
  if(r<=.000001)return null;
  if(r<near){near=r;nx=p[0];ny=p[1]}
 }
 return {top:o.hi,bottom:o.lo,nx,ny,depth:near}
}
