import {add,basis,forward,sat,TAU} from './numbers.js?build=150';
const {sin,cos}=Math;
export const up=[0,0,1],gold=[1,.54,.075],hot=[1,.82,.38],snow=[1,.97,.83],azure=[.24,.94,1];
export const sub=(a,b)=>add(a,b,-1);
export const spot=(a,b,c)=>a.map((x,i)=>x+(b[i]-x)*c);
export function mountPose(at,yaw,pitch,bank,t,open=.18,jet=0,scale=1){
 const frame=basis(yaw,pitch,bank);
 const axis=i=>frame.slice(i*3,i*3+3);
 const point=(x,y,z)=>at.map((p,i)=>p+scale*(frame[i]*x+frame[i+3]*y+frame[i+6]*z));
 return {at,frame,yaw,pitch,bank,t,open,jet,scale,point,axis,seat:point(.48,0,1.166),eye:point(2.25,0,.11)}
}
export function bound(web){
 const t=web.elapsed,beat=.56+.44*sin(t*3.6);
 const pose=mountPose(web.local(.19*sin(t*2.7),.074*cos(t*2.8),.16*sin(1.6*t)),web.yaw+1.32+.076*sin(1.45*t),.104*sin(t*2.2),.124*cos(t*2.13),t,.14+.12*beat,0,1.28);
 pose.flash=.22*beat;return pose
}
export function glint(f,p,j,t){
 const dist=Math.hypot(p.x+19,p.y+17);
 if(p.z<63||p.z>197||dist>850)return;
 const loc=add(p.position,forward(p.yaw),Math.max(29,152-.54*p.z));
 // One small signal hovering over a fixed street gap, no silhouette or title.
 const have=j.signal??=[Math.round(loc[0]/36)*36,Math.round(loc[1]/36)*36,205];
 const k=(.54+.46*cos(1.71*t))**4;
 f.spot(have,1.67+.98*k,gold,.57*k);
 f.spot(have,.55,hot,.89*k,3.21);
 f.spot(have,1.82,snow,k,.34)
}
export function webLight(f,r,t,scale=1){
 const alpha=scale;
 const w=r.at,h=r.normal,right=r.across;
 const at=(a,radius=1,dev=0)=>r.local(6.76*radius*cos(a),dev,5.07*radius*sin(a));
 const c=[.96,.32,.674],pale=[.77,.788,1],k=.51+.49*sin(t*2.32);
 for(let l=0;l<16;l++){
  const a=TAU*l/16,b=TAU*(l+1)/16;
  let left=at(a,.16,.26);
  for(let j=1;j<7;j++){
   const d=j/6,q=Math.sin(a*9.4+t*1.84)*.47+(1.-d)*1.54;
   const u=at(a,d,q),v=at(b,d,q),m=at(.5*(a+b),d*(.895+.044*sin(t*2+l+j)),q-.086);
   const intensity=(.19+.47*d)*alpha;
   f.line(u,m,j===6?.049:.025,pale,intensity);f.line(m,v,j===6?.049:.025,pale,intensity);
   f.line(left,u,.041,pale,alpha*.67);
   left=u
  }
  f.line(left,at(a,1.24,1.92),.047,c,.48*alpha,.004);
  f.spot(left,.14,c,.92*alpha)
 }
 for(const q of r.targets){
  const s=q.hp?1:sat(q.hurt*3.1);
  if(s<=0)continue;
  const dye=q.hurt>0?snow:gold;
  const o=q.pos,rad=.93+.095*sin(t*2.5+q.slot);
  const out=add(w,sub(o,w),.68);
  f.line(o,out,.12,hot,.86*s*alpha,.029);
  if(q.hp){
   f.line(o,add(o,up,9),.038,c,.62*alpha,.003);
   f.loop(o,rad,right,up,.117,dye,.97*alpha,0,TAU,.021,18);
   f.loop(o,rad*.67,right,up,.054,snow,.92*alpha,t*3,TAU*.69,0,18);
   for(let l=0;l<4;l++){
    const a=t+l*TAU/4;
    const b=add(add(o,right,.59*cos(a)),h,.59*sin(a));
    f.line(add(o,up,-.75),b,.084,snow,alpha);f.line(add(o,up,.75),b,.088,hot,alpha)
   }
  }
  f.spot(o,2.32,dye,alpha*(.56+.31*k)*s);f.spot(o,.53,snow,alpha*s);
  if(q.hurt>0)f.loop(o,1.19+(1-s)*2.62,right,up,.135,snow,alpha*s)
 }
 // Iridescent cross-strands bind the fish to the outer frame.
 for(let j=-1;j<=1;j++){
  let prev=null;
  for(let i=0;i<=17;i++){
   const a=-1.11+i*.132;
   const v=r.local(j*1.7+.71*sin(a),-1.47*cos(a),2.14*sin(a));
   if(prev){f.line(prev,v,.057,azure,.72*alpha,.046);f.line(prev,v,.022,snow,alpha,.021)}
   prev=v
  }
 }
 f.spot(w,5.21,gold,.139*k*alpha,2.91);
 for(let l=0;l<2;l++){
  const u=(t*.46+l*.5)%1;
  f.loop(w,2.4+u*6.6,right,up,.056,snow,(1-u)*.32*alpha,0,TAU,0,36)
 }
}
export function trails(f,state,small){
 const {t,point,jet,axis,scale}=state;
 if(jet<.01)return;
 const d=axis(0),side=axis(1),up=axis(2);
 for(const sign of [-1,1]){
  const origin=point(-2.16,sign*1.08,.128);
  const thrust=jet*scale*(1+.043*Math.sin(t*38));
  f.spot(origin,.86*thrust,hot,jet);f.spot(origin,.29*scale,snow,jet);
  f.line(origin,add(origin,d,-6.54*thrust),.43*thrust,gold,.68*jet,.024);
  f.line(origin,add(origin,d,-3.91*thrust),.198*thrust,snow,jet,.017);
  let last=origin;
  for(let j=1;j<=12;j++){
   const k=j/12,r=.223+.18*k;
   const a=sign*(13.*k+t*5.31);
   const v=point(-2.16-5*k*jet,sign*1.08+r*cos(a),.128+r*sin(a));
   f.line(last,v,.066,azure,.68*(1-k)*jet,.037);last=v;
   if(j<5)f.loop(point(-2.28-j*.63*jet,sign*1.08,.128),(.32+.049*j)*scale,side,up,.046,hot,jet*(1.-.17*j),0,TAU,0,14)
  }
  for(let j=0;j<(small?19:43);j++){
   let k=(t*(.55+.043*(j%7))+j*.6180339)%1;
   let a=j*13.32+5*k;
   let q=point(-2.26-13.*k,sign*1.08+1.4*k*cos(a),.128+k*sin(a)*1.52);
   f.line(q,add(q,d,-.12-.39*k),.037*scale,j%3?gold:azure,(1-k)*jet,.003);
  }
 }
}

// After coming home the koi only crosses open high air. Never enroll it in
// the rideable school or touch the story journal while it passes.
export function sighting(j,p,dt){
 if(!j.flyby){
  if(p.z<184||p.ground)return null;
  j.watching=(j.watching||0)+dt;
  if(j.watching<97)return null;
  const base=add(p.position,forward(p.yaw),61);
  base[2]=Math.max(196,p.z+7);
  j.flyby={base,yaw:p.yaw+TAU*.25,t:0};
  j.watching=-134
 }
 const q=j.flyby,t=q.t+=dt;
 const a=t-8.5,u=q.yaw;
 const at=add(add(q.base,forward(u),14.3*a+.081*a**3),forward(u-TAU*.25),.71*a*a);
 at[2]+=3*sin(t*.91)+.99*a*a;
 if(t>=17||Math.hypot(...sub(p.position,at))>302){j.flyby=null;return null}
 return mountPose(at,u-Math.atan2(1.42*a,14.3+.243*a*a),Math.atan2(1.98*a+2.73*cos(.91*t),14.3+.243*a*a),.21*cos(t),t,.86,.72,1.28)
}
