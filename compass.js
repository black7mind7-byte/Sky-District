import {add,dot,cross,sat} from './numbers.js?build=150';
import {distance,minus,centre} from './rescue.js?build=150';
const put=(n,t)=>{if(n.textContent!==t)n.textContent=t};
const el=id=>document.getElementById(id);
export function project(v,point,w,h){
 const d=minus(point,v.eye),z=dot(v.dir,d),s=.5*h/Math.tan(.5*v.vertical);
 let x=dot(v.right,d),y=-dot(cross(v.dir,v.right),d);
 if(z<=0&&Math.abs(x)<.2)x=.21;
 const k=s/Math.max(.061,Math.abs(z)),dx=x*k,dy=y*k;
 return {x:.5*w+dx,y:.5*h+dy,z,angle:Math.atan2(y,x),inside:z>.07&&Math.abs(dx)<.48*w&&Math.abs(dy)<.48*h}
}
export class Compass{
 constructor(story,words){
  this.j=story;this.words=words;this.wrap=el('chapter');this.beacons=el('bearings');this.tags=[];this.points=[];
  // A second finger on the objective must work while the first holds
  // the wing. Multitouch browsers do not synthesize that second click.
  this.wrap.addEventListener('pointerdown',e=>{
   if(e.pointerType==='touch'&&this.j.mission){e.preventDefault();this.j.mission.focus()}
  });
  this.wrap.addEventListener('click',()=>{if(this.j.mission){this.j.mission.focus();return}if(this.j.rescue&&!this.j.owned)this.j.rescue.focus(this.j.p,this.j.rescue.at)});
 }
 target(v,q,w,h){
  const mark=project(v,q.pos,w,h),near=mark.inside;
  if(!near&&!q.track)return;
  const i=this.points.length;
  let n=this.tags[i];
  if(!n){
   n=this.tags[i]=document.createElement('div');this.beacons.append(n);
   n.innerHTML='<i></i><b></b><span></span>';
  }
  const low=h<516,portrait=w<650&&h>w,top=low?91:portrait?171:104;
  let x=mark.x,y=mark.y,arrow=!near;
  if(q.track&&(!near||y<top||y>h-68)){
   const a=mark.angle,dx=Math.cos(a),dy=Math.sin(a);
   const k=Math.min((w*.5-41)/(Math.abs(dx)||1e-5),(.5*h-(dy<0?top+22:low?40:90))/(Math.abs(dy)||1e-5));
   x=.5*w+dx*k;y=.5*h+dy*k;arrow=true
  }
  if(!arrow&&(y<top-16||x<15||x>w-15||y>h-15)&&!q.track)return;
  n.className='marker '+(q.style||'')+(arrow?' beyond':'')+(q.hot?' hot':'');
  n.hidden=false;n.style.left=Math.round(x)+'px';n.style.top=Math.round(y)+'px';
  const [ring,bar,title]=n.children;
  ring.style.transform='rotate('+(arrow?mark.angle:Math.PI/4)+'rad)';
  bar.hidden=!q.hp||arrow;bar.style.setProperty('--hp',(100*(q.hp||0)/(q.max||1)).toFixed(1)+'%');
  n.classList.toggle('north',!!(this.j.space||this.j.mission)&&y>top+41&&!arrow);
  title.hidden=!q.label;put(title,q.label||'');
  if((this.j.space||this.j.mission)&&q.label){
   const offset=Math.min(97,title.offsetWidth*.5+3);
   title.style.left=(sat(x,offset,w-offset)-x)+'px'
  }else title.style.left='';
  this.points.push({x,y,q});
 }
 tap(x,y){
  const j=this.j;
  if(j.owned||(!j.rescue&&!j.space&&!j.mission))return false;
  const near=this.points.map(v=>[v,Math.hypot(v.x-x,v.y-y)]).sort((a,b)=>a[1]-b[1])[0];
  if(!near||near[1]>(j.touch?44:25))return false;
  if(j.mission)return j.mission.focus(near[0].q);
  if(j.space)j.space.face(near[0].q.target||j.space.goal);
  else j.rescue.focus(j.p,near[0].q.pos);return true
 }
 objective(title,hint,sub){
  const row=this.wrap;row.hidden=!title;
  el('overlay').classList.toggle('quest',!!title);
  if(!title)return;
  put(el('order'),title);put(el('hint'),hint);put(el('counts'),sub);
  el('counts').hidden=!sub;el('hint').hidden=!hint;
 }
 draw(v,w,h){
  const j=this.j,p=j.p,s=p.swarm,r=j.rescue,W=this.words,labels=this.tags;
  this.points.length=0;
  this.wrap.classList.toggle('mission',!!j.mission);
  if(j.space){
   this.objective('','','');j.space.hud(this,v,w,h,W)
  }else if(r&&j.stage==='RESCUE_ACTIVE'){
   const foes=r.guards.filter(a=>a>0).length,locks=r.targets.filter(q=>q.hp>0).length;
   const dist=Math.round(distance(centre(p),r.at));
   const count=W('Guards '+foes+'  ·  Anchors '+locks,'الحراس '+foes+'  ·  العُقد '+locks);
   const notice=!r.arena||dist>54?j.touch?W('Tap here · Hold the wing toward the web','اضغط هنا ثم استمر على الجناح نحو الشبكة'):W('G to face the web · Hold Space to approach','وجّه بـ G نحو الشبكة ثم استمر على المسافة'):
    s.snare>0?W(j.touch?'Tap boost to break free':'Shift to break free',j.touch?'اضغط الاندفاع للتحرر':'اضغط Shift للتحرر'):
    s.warn||s.nets.length?W('Incoming web · Dodge sideways','شبكة قادمة · راوغ جانبيًا'):
    j.touch?W('Tap a mark, then hold RAPID','المس علامة ثم اضغط مطولًا على سريع'):W('Release Space · G to aim · Hold X or charge Q','اترك المسافة ثم وجّه بـ G · استمر على X أو اشحن Q');
   this.objective(W('Free the mysterious golden koi.','حرّر السمكة الذهبية الغامضة'),notice,count+'  ·  '+dist+W(' m',' م'));
   const chosen=r.pick(p,v,46+38*Math.max(.18,p.nova.heat));
   const alive=r.all(p).filter(q=>q.slide>.68);
   let seen=0;
   for(const q of alive){
    const look=project(v,q.pos,w,h);
    if(look.inside)seen++;
    const off=q.lock?0:1.87*q.size;
    this.target(v,{...q,pos:add(q.pos,[0,0,off]),hot:chosen===q,style:q.lock?'anchor':'guardian'},w,h);
   }
   if(!seen||dist>55){
    const point=dist>55||!alive.length?r.at:alive[0].pos;
    this.target(v,{pos:point,track:true,style:'route',label:dist+W(' m',' م')},w,h)
   }
  }else if(j.mission)j.mission.hud(this,v,w,h,W);
  else this.objective('','','');
  for(let k=this.points.length;k<labels.length;k++)labels[k].hidden=true;
  el('ephemeral').hidden=!j.record.volatile;
  if(j.record.volatile)put(el('ephemeral'),W('Session only · storage unavailable','الحفظ في هذه الجلسة فقط'))
 }
}
