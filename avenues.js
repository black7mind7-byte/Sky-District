// Two continuous, grade-separated promenades. The render strips and convex
// collision slices both sample the same frame at each joint, including the seam.
import {obstacle} from './parcels.js?build=150';
import {dif,unit} from './kiln.js?build=150';
const routes=[
 {level:33.45,colour:0x20d6ff,stops:[[0,-50],[34,-51],[84,-47],[106,-23],[106,15],[89,46],[51,42],[3,41],[-39,37],[-84,43],[-106,18],[-106,-19],[-83,-38],[-46,-27],[-20,-46]]},
 {level:42.64,colour:0xffac48,stops:[[0,-108],[37,-94],[45,-50],[33,-13],[40,26],[55,55],[61,86],[28,106],[-13,106],[-60,95],[-64,58],[-47,34],[-44,-9],[-62,-38],[-59,-66],[-61,-107]]}
];
function place(o){
 const {stops,level}=o,pts=[];
 const get=i=>stops[(i+stops.length)%stops.length];
 for(let i=0;i<stops.length;i++){
  const a=get(i-1),b=get(i),c=get(i+1),d=get(i+2);
  const count=Math.ceil(Math.hypot(c[0]-b[0],c[1]-b[1])/3.24);
  for(let j=0;j<count;j++){
   const t=j/count;
   const cat=k=>b[k]+.5*t*((c[k]-a[k])+t*((2*a[k]-5*b[k]+4*c[k]-d[k])+t*(3*(b[k]-c[k])+d[k]-a[k])));
   pts.push([cat(0),cat(1),level])
  }
 }
 let distance=0;
 const at=i=>pts[(i+pts.length)%pts.length];
 const frames=pts.map((p,i)=>{
  if(i)distance+=Math.hypot(...dif(p,at(i-1)));
  const t=unit(dif(at(i+1),at(i-1)));
  const make=(lateral=0,height=0,along=0)=>[p[0]-t[1]*lateral+t[0]*along,p[1]+t[0]*lateral+t[1]*along,p[2]+height];
  return {p,i,t,make,s:distance}
 });
 const length=distance+Math.hypot(...dif(at(0),at(-1)));
 return {...o,frames,length}
}
export const roads=routes.map(place);
export const halfSpan=2.59;
// Measured gaps between existing halls, tracks and flight passages.
export const piers=[[1,9,18,27,36,45,53,63,72,85,97,108,116,126,134,143,153,160,171],
 [0,11,22,39,48,63,71,80,91,101,113,122,130,151,163,172,182,192]];
export const shape=[[0,1.26,1.53],[.57,1.21,1.48],[1.27,.67,.72],[-8.6,.64,.69],[-4.52,.94,1.42],[-2.29,1.51,3.32],[-1.07,2.08,6.84]];
export function foundation(frame){
 const {make,p}=frame;
 return shape.map(([height,w,h])=>{
  // A pair of canopy seats and one podium socket end on their host
  // roofs, leaving the occupied layers and railway below unobstructed.
  const foot=p[2]<40?(frame.i===160?18.23:-.18):(frame.i===39?22.62:frame.i===48?23.21:-.18);
  const z=height<0?height:height+foot-p[2];
  return [make(-w,z,-h),make(-w,z,h),make(w,z,h),make(w,z,-h)]
 })
}
let solids;
export function roadHulls(){
 if(solids)return solids;
 solids=[];
 for(const [k,{frames}] of roads.entries()){
  for(const [i,a] of frames.entries()){
   const b=frames[(i+1)%frames.length];
   // A 2 mm overlap seals the shared end planes for zero-radius sight
   // traces falling exactly on a joint (including the closing segment).
   const form=(x,y,z)=>[a.make(x,z,-.002),b.make(x,z,.002),b.make(y,z,.002),a.make(y,z,-.002)];
   const deck=obstacle(form(-2.34,2.34,-1.07),form(-halfSpan,halfSpan,0),null,'lane');
   deck.ring=k;deck.index=i;solids.push(deck);
   for(const s of [-1,1]){
    const t=2.485*s;
    solids.push(obstacle(form(t-.119,t+.119,-.22),form(t-.119,t+.119,.31),null,'rail'))
   }
  }
  for(const i of piers[k]){
   const rows=foundation(frames[i]);
   for(let j=1;j<rows.length;j++)solids.push(obstacle(rows[j-1],rows[j],null,'pier'))
  }
 }
 return solids
}
