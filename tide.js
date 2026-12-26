// Metres, Z up. A section has two configurations (open shoulder and
// breaking lip). Parametric coordinates keep the roof of the barrel
// separate from the water beneath it, even at the same world X and Y.
import {sat,add,cross,norm,mix} from './numbers.js?build=150';
const {sin,cos,floor,min,max,atan2,hypot}=Math;
export const period=1100;
//   open y,z     hollow y,z       transverse distance u, every 3 m
export const section=[
 [0,.11,0,.11],[2.94,.53,2.95,.56],[5.7,1.51,5.66,1.77],
 [8.22,3.09,7.95,3.76],[10.44,5.14,9.67,6.26],[12.43,7.52,10.6,9.09],
 [14.23,10.12,10.67,12.17],[15.86,12.83,9.62,15.16],[17.38,15.45,7.69,17.57],
 [18.89,17.86,5.02,19.19],[20.46,19.88,1.95,19.88],[21.93,21.32,-1.28,19.54],
 [23.29,22.25,-4.2,18.17],[24.54,22.88,-6.62,15.9],[25.72,23.25,-8.16,13.03],
 [26.9,23.43,-8.57,11.6],[28.09,23.46,-8.81,14.37],[29.31,23.35,-7.79,17.49],
 [30.58,23.09,-5.77,19.99],[31.95,22.68,-2.93,21.83],[33.44,22.09,.34,22.87],
 [35.06,21.26,3.91,23.34],[36.82,20.2,7.5,23.14],[38.76,18.9,11.13,22.27],
 [40.85,17.43,14.65,20.78],[43.13,15.84,18.18,18.9],[45.62,14.16,21.86,16.68],
 [48.32,12.43,25.79,14.37],[51.21,10.69,30.06,12.02],[54.25,8.98,34.71,9.7],
 [57.38,7.27,39.68,7.53],[60.56,5.61,44.86,5.55],[63.79,4.14,50.22,3.83],
 [67.07,2.89,55.55,2.42],[70.47,1.86,60.55,1.39],[73.98,1.07,65.35,.75],
 [77.53,.54,70,.37],[81,.22,74.45,.17],[84.3,.07,78.6,.06],
 [87.45,.01,82.5,.012],[90.45,0,86.18,0],[93.45,0,89.65,0],
 [96.45,0,92.95,0],[99.45,0,96.12,0],[102.45,0,99.12,0]
];
export function smooth(lo,hi,x){const a=sat((x-lo)/(hi-lo));return a*a*(3-2*a)}
const last=section.length-1;
function at(i,j){
 const k=sat(i,0,last);
 if(k===i)return section[k][j];
 if(j&1)return i<0?.015:0;
 return section[k][j]+3*(i-k)
}
export const leftEdge=-218,rightEdge=322;
export const outerPeaks=[-129,225];
// Vary the two open crests out of phase as the main breaker hollows out.
// Beyond the old corridor the section grid and collision skin still coincide.
function shoulderProfile(u,row){
 const left=u<0,dist=u-outerPeaks[left?0:1];
 const d=left?-dist:dist;
 const swell=smooth(-56,-2,d)*(1-smooth(-2,67,d));
 const peak=smooth(-35,1,d)*(1-smooth(1,46,d));
 row[1]+=(left?6.8:8.4)*swell+(left?7.8:13.7)*peak;
 row[3]+=(left?9.2:5.7)*swell+(left?14.8:7.6)*peak;
 return row
}
export function profile(u){
 const i=floor(u/3),h=u/3-i,k=h*h*(3-2*h),a=.5*h*(1-h)*(1-h),b=.5*h*h*(1-h),row=[];
 for(let j=0;j<4;j++){
  const v=at(i,j),w=at(i+1,j);
  row[j]=v+(w-v)*k+(w-at(i-1,j))*a-(at(i+2,j)-v)*b
 }
 return u<-72||u>168?shoulderProfile(u,row):row
}
// The shoulder periodically opens all the way. The breaker itself never
// moves longitudinally out from under a mission checkpoint.
// Swell is a function of distance along the sea, independent of the
// clock, frame rate and the repeating 1100 m barrel. Standing still
// never charges it. The two smooth terms asymptote to a 2.55x breaker.
export function rise(x){
 const d=max(0,x);
 return .58*(1-Math.exp(-d/593))+.97*(1-Math.exp(-d/2550))
}
export function conditions(x,t){
 const a=x-period*floor(x/period);
 const curl=.63+.37*smooth(66,268,a)-smooth(492,628,a)+.63*smooth(963,1094,a);
 const shoulder=.96+.108*sin(x*.026-t*.47)+.044*cos(x*.059+t*.82);
 const tide=1.88*sin(x*.036-t*.52)+1.07*sin(x*.015+t*.85);
 return {curl,shoulder,tide,rise:rise(x)}
}
export function water(x,u,t,profileRow=profile(u),env=conditions(x,t)){
 const {curl,shoulder,tide}=env,v=profileRow;
 const y=mix(v[0],v[2],curl)+tide;
 const h=mix(v[1],v[3],curl**4)+22*curl*(1-curl)*Math.tanh((u-43)/10)*smooth(5,22,u)*(1-smooth(53,90,u));
 const flat=1-smooth(1,9,h);
 const g=(.15*sin(.37*x+.226*u-1.57*t)+.059*cos(.56*u-.39*x+1.88*t)+.043*sin(.86*x+.79*u-2.03*t));
 // Ripple height stays in metres. Scale the whole overturn as one
 // section, leaving open water at the original sea level.
 const swell=1+env.rise*(u<-72||u>168?.624:1);
 const edge=smooth(29,43,u)*(1-smooth(49,73,u));
 const push=.89*sin(.209*x-.84*t)+.46*sin(.471*x+.73*t)+.19*sin(.834*x+.53*t);
 const surge=edge*push*(.51+.58*curl);
 const z=surge+h*shoulder*swell+(1-.7*smooth(21,33,u)*(1-smooth(54,66,u)))*(g*(.5+.5*flat)+.25*sin(.086*x-.19*u-1.03*t)
  +.17*cos(.119*x+.098*u+.64*t)+smooth(12,20,h)*.27*sin(.28*x+.21*u-1.43*t));
 return [x,y,z]
}
export function frame(x,u,t,steer=0){
 const env=conditions(x,t),row=profile(u);
 const center=water(x,u,t,row,env);
 const along=add(water(x+.26,u,t,row),water(x-.26,u,t,row),-1);
 const across=add(water(x,u+.26,t,profile(u+.26),env),water(x,u-.26,t,profile(u-.26),env),-1);
 const up=norm(cross(along,across)),ahead=norm(add(along,across,steer));
 const side=norm(cross(up,ahead));
 return {center,up,ahead,side,curl:env.curl,height:center[2],span:hypot(...across)/.52}
}
// Keep the rider on the exposed face as a section breaks. At the
// open shoulder both faces join and the entire ridge can be crossed.
export function rail(x,u,t){
 const f=smooth(.009,.495,conditions(x,t).curl);
 const a=39-24.6*f,b=39+24.4*f;
 return u<39?min(u,a):max(u,b)
}
