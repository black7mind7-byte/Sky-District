// Metres, Z up, +X east, +Y south. Angles in radians throughout.
export const PI=Math.PI, TAU=PI*2, rad=PI/180, deg=180/PI;
export const sat=(x,a=0,b=1)=>Math.max(a,Math.min(x,b));
export const mix=(a,b,t)=>a+(b-a)*t;
export const ease=(k,dt)=>1-Math.exp(-dt*k);
export const angle=(a)=>Math.atan2(Math.sin(a),Math.cos(a));
export const distance=(x,y,z)=>Math.hypot(x,y,z);
export const forward=(yaw,pitch=0)=>[Math.cos(yaw)*Math.cos(pitch),Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch)];
export const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
export const norm=(a)=>{const b=Math.hypot(...a)||1;return a.map(v=>v/b)};
export const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
export const add=(a,b,k=1)=>[a[0]+k*b[0],a[1]+k*b[1],a[2]+k*b[2]];
export const rgb=(s)=>[0,2,4].map(i=>parseInt(s.substring(i,i+2),16)/255);
export function basis(yaw,pitch,roll){
 const c=Math.cos(yaw),s=Math.sin(yaw),a=Math.cos(pitch),b=Math.sin(pitch),k=Math.cos(roll),h=Math.sin(roll);
 return [c*a,s*a,b,c*b*h-s*k,s*b*h+c*k,-a*h,-c*b*k-s*h,-s*b*k+c*h,a*k]
}
export function serviceOffset(n,t){
 if(!n)return 0;
 if(n===1){
  const a=(t+1)%36;
  return (a<10?0:a<23?192*((a-10)/13)**2:-182*((36-a)/13)**2)-9.4;
 }
 return (t*465/(17+n*3)+n*93.07)%465-232.5;
}

