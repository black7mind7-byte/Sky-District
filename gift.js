// Arrival and gift. All timing is in simulation seconds, including particles.
import {sceneB,cards} from './dialogue.js?build=150';
import {anchor,duration} from './course.js?build=150';
import {up,snow,gold,hot,azure,spot,mountPose} from './fins.js?build=150';
import {add,forward,sat,mix,angle,TAU} from './numbers.js?build=150';
import {ramp,place,ride,turn,shot,blendCamera} from './cinema.js?build=150';
import {powerUnit,goldenJets,follow,heading,dip} from './aurum.js?build=150';
const {sin,cos,PI}=Math;
const intro=cards(sceneB.slice(0,5),.81);
export const transfer=intro.at(-1).end;
const farewell=cards(sceneB.slice(5),transfer+6.45).map(v=>({...v,index:v.index+5}));
export const lastWords=farewell.at(-1).end,complete=lastWords+13.1;
export const transcript=[...intro,...farewell];
const loc=(x,y,z)=>add(anchor,[x,y,z]);
const fade=(a,b,t)=>sin(PI*sat((t-a)/(b-a)))**2;
const checkpoints=[0,...intro.slice(1).map(c=>c.start),transfer,...farewell.map(c=>c.start),lastWords,lastWords+7.63];
export class Gift{
 constructor(film){
  this.film=film;this.j=film.j;this.entry=film.path.pose(duration);
  this.time=checkpoints[this.j.data.cue]??0;
  this.lastPulse=0;this.travel=[]
 }
 advance(dt){
  const j=this.j,p=j.p,f=this.film,q=f.path;
  const lastTime=this.time,t=this.time=Math.min(complete,this.time+dt),s=t-transfer,x=t-lastWords;
  const cue=checkpoints.slice(1).filter(a=>t>=a).length;
  if(j.data.cue!==cue){j.data.cue=cue;j.record.put()}
  const card=f.card=transcript.find(c=>t>=c.start&&t<c.end);
  const u=card?(t-card.start)/card.duration:0;
  const emote=sin(PI*u),koi=card?.who==='koi'?emote:0,reply=emote-koi;
  const initial=this.entry;
  const lower=ramp(.01,2.61,s),apart=ramp(.45,2.18,s),hover=ramp(1.21,2.87,s);
  const ascend=ramp(.09,1.33,s)*(1.-ramp(1.34,2.52,s));
  const charge=ramp(2.48,4.76,s),pulse=fade(3.82,5.98,s);
  const leave=ramp(0,6.32,x),th=PI+leave*TAU;
  const reverse=ramp(5.44,7.13,x),away=Math.max(0,x-6.52);
  const coming=ramp(0,1.92,t),wave=.087*sin(t*1.72)*coming;
  const x0=-3.07,fishD=5.92+.41*sin(th),orbit=ramp(0,1.16,x);
  const base=loc(x0,-.18,.94+wave+.11*koi*sin(u*16));
  const hero=loc(3.43,.17,-.077+.082*sin(t*2.19));
  const near=add(hero,[fishD*cos(th),fishD*sin(th),1.17+.89*sin(th*2)]);
  const from=spot(add(initial.at,up,wave),base,lower);
  let at=spot(from,near,orbit);
  const headingHome=-2.09,dir=forward(headingHome,.28);
  at=add(at,dir,away*away*(11.+1.93*away));
  const approach=turn(initial.yaw,0,lower);
  const yaw=turn(approach,-PI*.5,ramp(.0,.94,x))+TAU*leave+angle(headingHome+PI*.5)*reverse;
  const tilt=mix(initial.pitch+.029*sin(t*2)*coming-.044*koi,.28,reverse)+.096*orbit*sin(2*th);
  const bank=sin(t*1.68)*.047+.45*sin(PI*leave);
  const pose=f.fish=mountPose(at,yaw,tilt,bank,initial.t+t,.68+.32*ramp(.11,2.64,s),.052+.62*fade(1.9,6.24,s)+.94*ramp(4.95,6.74,x),1.28);
  pose.flash=.24*koi+.35*pulse;
  q.skyTime=duration+t;
  this.pulse=pulse;this.current=ramp(2.37,3.32,s)*(1-ramp(4.81,5.86,s));
  this.ignite=ramp(4.58,5.71,s);
  this.arrival=charge;
  if(s<.02){
   ride(p,pose,.092);
   p.actor.glance=-36+18*emote;p.actor.reply=reply;p.actor.nod=reply*sin(u*14.);
   p.actor.gaze=-17+13*reply
  }else{
   const pos=spot(initial.seat,hero,apart);
   const point=spot(pos,anchor,ramp(7.1,11.91,x));
   point[2]+=ascend*1.54+wave*(1-apart);
   const look=turn(initial.yaw,.16,apart);
   const head=turn(look,PI,ramp(4.64,6.41,s))+leave*TAU;
   p.ground=false;p.support=null;p.anchor=null;
   place(p,point,turn(head,heading,ramp(6.39,10.41,x)));
   p.actor={t,mount:1-ramp(.03,.78,s),brace:.12,lift:ascend,
    reply:.48*fade(2.38,5.31,s),reach:pulse+.64*koi,nod:.34*koi*sin(u*TAU),glance:6*sin(t*2.1)+14*charge,open:pulse};
  }
  p.coat=[pulse,this.ignite,sat((s-3.48)/1.56)];
  if(lastTime<transfer+4.18&&s>=4.18)p.signal('attune');
  if(lastTime<lastWords+6.47&&x>=6.47)p.signal('launchGold');
  if(x>=0){
   if(!this.travel.length||t-this.travel[0].t>=.021)this.travel.unshift({t,at:pose.at,side:pose.axis(1)});
   while(this.travel.length&&t-this.travel.at(-1).t>2.62)this.travel.pop()
  }
  if(x>=7.63&&x<11.92)j.glory=11.92-x;
  if(t>=complete)j.handoff(f,false)
 }
 view(aspect){
  const f=this.film,p=this.j.p,t=this.time,s=t-transfer,x=t-lastWords,k=f.fish;
  const cam=(eye,target,fov,w)=>shot(eye,target,fov,w,aspect);
  const pose=(arr,q,d,m)=>cam(loc(...arr),loc(...q),d,m);
  const pair=pose([-.87,12.99,4.06],[.29,0,1.34],43,11.53);
  if(s<0){
   const i=f.card?.index??0,u=f.card?(t-f.card.start)/f.card.duration:0;
   const from=f.path.look(aspect);
   if(i===0)return blendCamera(from,pose([-4.77,10.25,4.56],[.74,.71,1.56],44,9.44),ramp(0,3.96,t));
   if(i===2){
    return cam(k.point(2.72,.94+u*.22,2.79),add(p.position,up,1.32),35,1.96)
   }
   if(i===4)return cam(k.point(5.48,6.11,3.47),k.point(1.31,0,1.06),39,7.67);
   return cam(k.point(5.26+u*.29,3.37,1.61),k.point(2.11,0,.27),36,4.46)
  }
  if(x<0){
   const medium=pose([-2.44,7.32,3.54],[1.53,0,1.21],39,7.61);
   if(s<6.46){
    const look=pose([3.84,10.94,4.19],[.146,0,1.458],46,11.91);
    return blendCamera(blendCamera(look,medium,ramp(1.94,3.81,s)),pair,ramp(5.18,6.46,s))
   }
   if(f.card?.index===5)return pose([1.67,8.37,1.91],[1.26,0,.93],38,6.67);
   return pair
  }
  const end=follow(anchor,heading,dip,aspect,0,(p.zoom??4.49)-4.49);
  const circle=pose([6.36,19.31,7.05],[3.16,-.37,1.01],50,19.15);
  const away=pose([5.69,10.18,3.13],[.19,-1.26,1.51],53,10.32);
  const wide=blendCamera(pair,circle,ramp(0,1.62,x));
  return blendCamera(blendCamera(wide,away,ramp(4.64,7.51,x)),end,ramp(8.19,13.,x))
 }
 fx(f){
  const j=this.j,p=j.p,rig=j.io.rig,fish=this.film.fish,t=this.time;
  if(!rig)return;
  const pack=powerUnit(rig),a=this.current,pulse=this.pulse;
  if(a>.001){
   const rays=j.touch?2:4;
   for(const sign of [-1,1]){
    const wing=fish.point(-.76,sign*3.37,.19);
    f.spot(wing,.87,gold,a);f.spot(wing,.31,snow,a);
    for(let j=0;j<rays;j++){
     let last=wing;
     for(let i=1;i<=32;i++){
      const k=i/32,scale=sin(PI*k),ang=sign*(k*12.4-t*7.8)+j*TAU/rays;
      const pt=add(spot(wing,pack,k),[.7*scale*(1-k),scale*(.38*sin(ang)+.16*sign),scale*(1.22+.34*cos(ang))]);
      f.line(last,pt,j?.039:.085,j===1?snow:j===2?azure:gold,a*(.74+.26*cos(i*.37-t*14.)));
      if(j===0){
       f.line(last,pt,.261,gold,.24*a);
       if(i%3===0)f.spot(pt,.09+.091*sin(t*12.-k*12.),hot,a)
      }
      last=pt
     }
    }
   }
   f.spot(pack,.84+.61*pulse,gold,a);f.spot(pack,.27,snow,a);
   f.spot(pack,1.74,snow,a,.052);
  }
  if(pulse>.002){
   const size=.56+3.61*this.arrival;
   f.loop(pack,size,up,f.r,.071,gold,.8*pulse,0,TAU,.037,66);
   f.loop(pack,.85*size,f.r,f.up,.023,snow,pulse);
   for(let i=0;i<(j.touch?47:121);i++){
    let h=(t*.92+i*.618)%1,b=i*2.416;
    const q=[cos(b),sin(b),1.83*sin(i*6.02)];
    const pt=add(pack,q,3.36*h);
    f.line(pt,add(pt,q,-.14),.041,i%2?hot:snow,pulse*(1-h),.005)
   }
  }
  goldenJets(f,p,rig,t,this.ignite,0,j.touch);
  let prev=null;
  for(let q of this.travel){
   const h=(t-q.t)/2.62;
   if(prev){
    for(const s of [-1,1]){
     const point=add(q.at,q.side,1.29*s);
     f.line(point,add(prev.at,prev.side,1.29*s),.21*(1-h),gold,(1-h)*.81);
     const a=17*q.t,b=add(point,[1.93*h*cos(a),1.5*h*sin(2*a),h*2.71*sin(a)]);
     f.spot(b,.153+.126*sin(q.t*18),s<0?hot:snow,.98*(1-h))
    }
   }
   prev=q
  }
 }
}
