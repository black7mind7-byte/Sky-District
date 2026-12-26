import {Salon} from './vault.js?build=150';
import {Gift} from './gift.js?build=150';
import {Course,pathPoint,duration,beats} from './course.js?build=150';
import {ramp} from './cinema.js?build=150';
import {hash,plot} from './parcels.js?build=150';
import {up,sub,hot,snow,azure} from './fins.js?build=150';
import {dot,basis,add,TAU} from './numbers.js?build=150';
const {sin,cos,hypot,PI,abs}=Math;

function green(g,metro,eye,x,y,z,scale,i){
 const r=scale,dist=hypot(...sub([x,y,z],eye)),near=dist<(g.low?105:152);
 const blue=['3e476a','554b78','435380','434163'][i%4],leaves=['278b79','157488','57a884','a2d477','dfa5dc'];
 g.put('isle',[x,y,z-r*.54],[r,r*.82,r*.54],blue,4);
 g.put('oval',[x,y,z],[r*.96,r*.78,r*.081],'357961',5);
 g.put('halo',[x,y,z-.79],[r*.96,r*.78,r*.59],i%3?'77e6ff':'ffca91',1);
 g.put('halo',[x,y,z-1.15],[r*.93,r*.78,r*.42],'427c91',2);
 const groups=near?(g.low?17:27):7;
 for(let k=0;k<groups;k++){
  const a=k*2.39996,h=r*(.119+.128*hash(i,k,18)),b=.52+.36*hash(i,k);
  const loc=[x+r*b*cos(a),y+r*b*.78*sin(a),z+h*.46],leaf=leaves[Math.floor(hash(i,k,48)*leaves.length)];
  g.put('drum',loc,[.012*r,.012*r,h*.51],'51456a',0);
  const top=add(loc,up,.47*h);
  g.put('rock',top,[.083*r,.094*r,h*.396],leaf,5);
  if(near)for(let l=0;l<3;l++){
   const side=a+l*2.09;
   g.put('rock',add(top,[cos(side)*.064*r,sin(side)*.064*r,-l*h*.073]),[.063*r,.069*r,(.139+.073*l)*h],leaf,5);
  }
  if(near||k%2){
   const d=[x+r*.843*cos(a),y+r*.687*sin(a),z-r*.31];
   const sz=.077+.119*hash(i,k,3);
   g.put('rock',d,[r*sz,r*sz,r*(.16+.225*hash(k,i))],blue,4,basis(a,-.26,0));
   if(k%3===0)g.put('spire',add(d,up,-r*.21),[.085*r,.11*r,r*(.33+.33*hash(k,i))],'70a6e2',3,basis(a,-.24,0))
  }
 }
 const at=[x,y,z+.084*r];
 const tint=i%3===1?'ffacde':i%3===2?'ffcd82':'91fff5';
 g.put('drum',at,[r*.482,r*.467,.073*r],'b8bbce',2);
 g.put('drum',add(at,up,r*.081),[r*.416,r*.409,.056*r],'2e4368',2);
 g.put('halo',add(at,up,r*.115),[r*.43,r*.43,r*.56],tint,1);
 const type=[0,4,2,1,4,0,2,4][i%8],height=r*(.81+hash(i,42,18)*.624);
 const b=plot([type,x,y,r*.593,r*.46,height,i*127],z+.22*r);
 metro.queue(b,dist*dist*.25);
 if(near){
  for(let k=0;k<6;k++){
   const a=i*1.62+k*TAU/6,w=r*(.036+.021*hash(k,i));
   const where=add(at,[r*.436*cos(a),r*.416*sin(a),r*.047]);
   g.put('drum',where,[w*1.41,w*1.41,r*.111],'e3d0b5',2);
   g.put('spire',add(where,up,.2*r),[w,w,r*.193],tint,3);
  }
 }
}
function islands(){
 const list=[[4,301,376,25],[-116,347,385,18],[-109,412,375,39],[11,399,387,16],[-12,337,379,11],[-159,474,392,23],[86,387,402,34],[-54,474,369,17],[62,482,399,21]];
 for(let i=0;i<19;i++){
  const b=hash(i,2),r=128+145*hash(i,12);
  const x=-56+r*cos(i*2.4),y=373+r*sin(i*2.4);
  const keepClear=y<248&&abs(x+78)<49;
  list.push([keepClear?-146:x,y,351+63*b,9+18*hash(i,5)])
 }
 return list
}
function ceiling(){
 const plots=[];
 for(let k=-4;k<=4;k++)for(let j=-1;j<=6;j++){
  const h=41+63*hash(j,k,221),x=k*46-8+sin(j*1.13)*9,y=503+j*39+6*cos(k*.54);
  const height=k===0?h*.63:h;
  const s=plot([Math.floor(hash(k,j,12)*5),x,y,23+8*hash(k,j,8),23,height,hash(k,j)*100],580.84);
  s.data[6]*=-1;plots.push(s)
 }
 return plots
}
function silken(f,course,low){
 const t=course.now;if(t<11.94||t>=18.96)return;
 const opacity=ramp(11.94,13.08,t)*(1-ramp(17.86,18.55,t));
 const n=low?10:14;
 for(let i=0;i<5;i++){
  const time=[13.19,14.35,15.11,16.14,17.57][i],h=pathPoint(time),side=i%2?-1:1;
  if(hypot(...sub(h,course.fish.at))>(low?132:208))continue;
  const c=i%2?[.45,.85,1]:[1,.22,.54];
  const radius=i===2?26:32;
  const o=add(h,[side*(radius+12),3,9*i%11]);
  const at=(a,r)=>add(o,[r*radius*cos(a),5*r*r+4*sin(a*3+t),r*radius*sin(a)]);
  for(let k=0;k<n;k++){
   const a=TAU*k/n,b=TAU*(k+1)/n;
   const end=at(a,1);
   f.line(o,end,.194,c,.61*opacity,.078);
   f.line(end,add(end,up,28),.054,snow,opacity*.52,.042);
   f.spot(end,.281,c,opacity);
   for(let j=1;j<=6;j++){
    const r=j/6,m=at((a+b)*.5,r*.86);
    f.line(at(a,r),m,.104,snow,.71*opacity);f.line(m,at(b,r),.105,c,.82*opacity)
   }
  }
  f.spot(o,3.18,c,.53*opacity)
 }
}
function thunder(f,q,t){
 const {lightning:k}=q;if(!k)return;
 for(let j=0;j<4;j++){
  let a=add(pathPoint(37+j*.97),[j%2?-68:69,44,89]);
  for(let i=0;i<23;i++){
   const b=add(a,[10*(hash(i,j)-.5),9*(hash(i,j,1)-.5),-8.5]);
   f.line(a,b,1.7,azure,.28*k);f.line(a,b,.43,snow,1.92*k);
   if(i%3===0)f.line(a,add(b,[j%2?-11:11,-3,-8]),.18,azure,.71*k,.01);
   a=b
  }
 }
}
export class Tour{
 constructor(e){
  this.e=e;this.list=islands();this.spires=ceiling();
  this.space=e.salon??=new Salon(e);
  this.g=this.space.g;this.sky=this.space.dome;
  // Defer meshes until the preceding shot, and retain one shared GPU copy.
  this.ready=false
 }
 embark(film){
  const j=film.j;
  if(!film.path){
   film.path=new Course(film.fish,a=>film.interlude(a));
   const cue=j.stage==='GOLDEN_GIFT'?8:j.data.cue;
   film.path.now=beats[cue]??0
  }
  j.voyage=this;
  return film.path
 }
 advance(film,dt){
  const j=film.j,q=this.embark(film),p=j.p;
  if(j.stage==='GOLDEN_GIFT'&&film.gift){film.gift.advance(dt);return}
  film.card=null;
  film.fish=q.update(Math.min(duration,q.now+dt),p);
  if(q.beat!==j.data.cue&&j.stage==='AUTO_RIDE'){
   j.data.cue=q.beat;j.record.put()
  }
  j.high=q.upper?this:null;
  if(q.now>45)j.io.stream.prefetch('space');
  if(q.now>=duration){
   if(j.stage==='AUTO_RIDE')j.record.go('GOLDEN_GIFT',{cue:0});
   film.gift=new Gift(film);
   film.gift.advance(0)
  }
 }
 prepare(q){
  if(q.now>6&&!this.ready){
   this.g.prime('whale');
   for(let k of ['rock','drum','halo','cone','isle','spire','box'])this.g.prime(k);
   this.ready=true
  }
 }
 // Capture the actual inverted skyline once. The city cubemap stays bound to
 // unit 9 while the six faces accumulate on a separate 128px target.
 before(e,p,v,project){
  const q=p.story.film.path;
  if(!q||q.now<20.7||q.now>36.8)return;
  const {gl,metro}=e;
  const n=this.g.low?80:144;
  if(!this.pool){
   this.pool=metro.probe.solid(gl,n);
   gl.activeTexture(gl.TEXTURE9);gl.bindTexture(gl.TEXTURE_CUBE_MAP,metro.probe.active);
   this.face=0;
   this.fb=gl.createFramebuffer();this.rb=gl.createRenderbuffer();
   gl.bindRenderbuffer(gl.RENDERBUFFER,this.rb);
   gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,n,n)
  }
  if(this.face>=6){q.fish.crown=this.pool;return}
  const dirs=[[[1,0,0],[0,0,-1]],[[-1,0,0],[0,0,1]],[[0,-1,0],[1,0,0]],[[0,1,0],[1,0,0]],[[0,0,1],[1,0,0]],[[0,0,-1],[-1,0,0]]];
  const [dir,right]=dirs[this.face];
  const view={dir,right,eye:[-8,545,477],vertical:PI*.5},lens=project(view,1);
  gl.bindFramebuffer(gl.FRAMEBUFFER,this.fb);
  gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_CUBE_MAP_POSITIVE_X+this.face,this.pool,0);
  gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,this.rb);
  gl.viewport(0,0,n,n);gl.clearColor(.16,.116,.341,1.);gl.clear(gl.DEPTH_BUFFER_BIT|gl.COLOR_BUFFER_BIT);
  gl.enable(gl.DEPTH_TEST);
  metro.begin(e,view,true);
  for(const site of this.spires){
   const dx=site.x+8,dy=site.y-545;
   if(dot([dx,dy,63],dir)<-57)continue;
   metro.queue(site,dx*dx+dy*dy)
  }
  metro.draw(e,view,lens.vp,p);
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);
  if(++this.face===6){
   gl.activeTexture(gl.TEXTURE11);gl.bindTexture(gl.TEXTURE_CUBE_MAP,this.pool);gl.generateMipmap(gl.TEXTURE_CUBE_MAP);
   gl.deleteFramebuffer(this.fb);gl.deleteRenderbuffer(this.rb);this.fb=this.rb=null;
   q.fish.crown=this.pool
  }
 }
 draw(e,p,v,vp,lens,t){
  const q=p.story.film.path,now=q.now,g=this.g;
  this.sky.draw(v,lens,t,q);
  e.storm=q.storm*.87;
  const metro=e.metro;
  metro.begin(e,v,false);
  if(now<35.8){
   for(let i=0;i<this.list.length;i++){
    const [x,y,z,r]=this.list[i],d=sub([x,y,z],v.eye);
    if(dot(d,v.dir)<-r*1.9||hypot(...d)>(g.low?205:337))continue;
    green(g,metro,v.eye,x,y,z,r,i)
   }
   const whale=[-49-(now-24.32)*23.2,391+(now-24.32)*4.2,423+2.5*sin(now)];
   g.put('whale',whale,46,'2665a1',0,basis(PI-.16,.022,.13*cos(now*.7)));
   for(let i=0;i<(g.low?2:3);i++){
    const pt=add(whale,[42+7*i,68+i*12,18+12*sin(i*3.5+t*.51)]);
    g.put('whale',pt,11+i*2.32,'57b0be',0,basis(PI-.31,.032,-.13))
   }
  }
  if(now>25.32&&now<39.17){
   const offset=306*(1.-ramp(25.32,30.78,now))+263*ramp(36.38,39.17,now);
   for(let b of this.spires){
    if(offset>0){
     b={...b,data:b.data.slice(),z:b.z+offset};
     b.data[2]=b.z
    }
    const dx=b.x-v.eye[0],dy=b.y-v.eye[1];
    const d=dx*dx+dy*dy;
    if(d>(g.low?175:275)**2||dot([dx,dy,b.z-b.h*.5-v.eye[2]],v.dir)<-b.h)continue;
    metro.queue(b,d*.49);
    g.put('box',[b.x,b.y,b.z+1.08],[21.99,18.95,1.19],'25345e',2);
    g.put('halo',[b.x,b.y,b.z+.05],[15.6,15.6,9.8],'78f2ff',1);
    if(b.id%2===0){
     const span=[b.x,b.y,b.z-1.33];
     g.rod(span,add(span,[46,4,0]),.89,'81e6ff',1)
    }
   }
  }
  metro.draw(e,v,vp,p);
  g.draw(v,vp,t,q.space)
 }
 fx(f,q,t){
  this.prepare(q);
  silken(f,q,this.g.low);
  thunder(f,q,t);
  if(q.now>=18.41&&q.now<=28.5){
   for(let i=0;i<9;i++){
    const [x,y,z,r]=this.list[i],o=[x,y-r*.76,z];
    if(hypot(...sub(o,q.fish.at))>154)continue;
    for(let k=0;k<7;k++){
     const a=add(o,[k*.52,0,0]);let last=a;
     for(let n=1;n<=7;n++){
      const left=n/7,w=r*(.6+.1*cos(k+t*.7));
      const next=add(a,[-sin(left*4.)*.54,-w*.92*left,-left*left*45]);
      f.line(last,next,.63,k%2?azure:snow,(.61+.19*cos(left*16.+t*6.))*(1-left),.33);
      last=next
     }
    }
   }
  }
  if(q.now<45){
   const a=q.fish,r=a.axis(1),up=a.axis(2),along=a.axis(0);
   for(let i=0;i<(this.g.low?27:58);i++){
    const th=i*2.4;
    const n=(t*1.46+i*.6180339)%1,dist=6.61+8*hash(i,6);
    const u=a.point(29.-n*46,dist*cos(th),dist*sin(th));
    f.line(u,add(u,along,-2.74),.022,i%2?hot:azure,.38*sin(PI*n),.01)
   }
  }
 }
}
