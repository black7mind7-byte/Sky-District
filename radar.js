import {heart} from './parcels.js?build=150';
import {joinCore} from './district.js?build=150';
import {rad} from './numbers.js?build=150';
export class Radar {
 constructor(canvas,groups){
  this.ctx=canvas.getContext('2d');
  this.plan=document.createElement('canvas');
  this.plan.width=this.plan.height=1024;
  const map=this.plan.getContext('2d');
  map.translate(512,512);map.scale(4,4);
  map.fillStyle='#09122a';map.fillRect(-128,-128,256,256);
  map.lineWidth=.32; map.strokeStyle='#293150';
  for(let i=-110;i<=110;i+=10){
   map.beginPath();map.moveTo(i,-110);map.lineTo(i,110);map.moveTo(-110,i);map.lineTo(110,i);map.stroke();
  }
  const shapes=heart.map(s=>({x:s.x,y:s.y,z:s.h,w:s.w*.84,d:s.d*.84,a:s.yaw,round:[0,2,4].includes(s.id)}));
  for(const [block,service,parts] of joinCore(groups)){
   if(service||block>=90)continue;
   for(const [key,places] of Object.entries(parts)){
    if(key.split('|')[2]!=='1')continue;
    for(const [x,y,z,w,d,h,p,a] of places){
     if(w*d<11||w*d>5100||z+h*.5<1.1)continue;
     shapes.push({x,y,w,d,z:z+h*.5,a,round:/Drum|Pipe/.test(key)});
    }
   }
  }
  shapes.sort((a,b)=>a.z-b.z);
  for(const {x,y,w,d,z,a,round} of shapes){
   map.save();map.translate(x,y);map.rotate(a*rad);
   map.fillStyle=z<5?'#374067':z<19?'#686b98':z<43?'#938cbd':'#b5a5df';
   map.strokeStyle='#161e3c';map.lineWidth=.44;
   map.beginPath();if(round)map.ellipse(0,0,w*.5,d*.5,0,0,Math.PI*2);else map.rect(-w*.5,-d*.5,w,d);
   map.fill();map.stroke();map.restore();
  }
  for(const [x,y,c] of [[-15.48,-15.43,'#ffd07b'],[-48,0,'#77ffeb'],[25,37,'#6ef4ff'],[-41,19,'#ff936c']]){
   map.beginPath();map.arc(x,y,2.7,0,Math.PI*2);map.lineWidth=1;map.strokeStyle=c;map.stroke();
  }
 }
 draw(p){
  const c=this.ctx,R=p.z>50?85:44,k=128/R;
  c.setTransform(1,0,0,1,0,0);
  c.fillStyle='#0a1229';c.fillRect(0,0,256,256);
  c.translate(128,128);c.save();c.scale(k,k);c.translate(-p.x,-p.y);
  if(Math.max(Math.abs(p.x),Math.abs(p.y))<R+108){
   c.save();c.beginPath();c.rect(-108,-108,216,216);c.clip();c.drawImage(this.plan,-128,-128,256,256);c.restore();
  }
  if(Math.max(Math.abs(p.x),Math.abs(p.y))+R>105){
   for(let i=Math.floor((p.x-R)/36);i<=Math.floor((p.x+R)/36);i++)
    for(let j=Math.floor((p.y-R)/36);j<=Math.floor((p.y+R)/36);j++){
     const a=p.city.wards.tile(i,j);
     if(a.core)continue;
     c.fillStyle=a.open?'#305361':'#2f395b';c.fillRect(i*36+3.5,j*36+3.5,29,29);
     c.beginPath();c.fillStyle=a.h<21?'#535883':a.h<42?'#8482b3':'#b3aae3';
     if(a.open||a.round)c.arc(a.x,a.y,a.open?4.5:a.w/2,0,Math.PI*2);
     else c.rect(a.x-a.w/2,a.y-a.d/2,a.w,a.d);
     c.fill();
    }
  }
  c.restore();
  if(p.z>46)p.city.wards.eachCloud(p.x,p.y,R+10,a=>{
   const x=(a.x-p.x)*k,y=(a.y-p.y)*k;
   c.lineWidth=5;c.strokeStyle='#ffce62';c.fillStyle=p.z>=a.z?'#ffdb87a6':'#f3cc7228';
   c.beginPath();c.arc(x,y,a.r*k,0,Math.PI*2);c.fill();c.stroke();
   c.fillStyle='#fff7d3';c.beginPath();c.arc(x,y,4.6,0,Math.PI*2);c.fill();
  });
  for(const f of p.city.school.all){
   const x=(f.x-p.x)*k,y=(f.y-p.y)*k;
   if(x*x+y*y>134*134||p.support===f||Math.abs(f.hi-p.z)>100)continue;
   c.save();c.translate(x,y);c.rotate(f.yaw);
   c.fillStyle=['#ff9251','#ff80ef','#76eeff','#65ffa5','#ffe680','#b891ff'][f.skin];
   c.strokeStyle='#150f29';c.lineWidth=3.2;
   c.beginPath();c.moveTo(11.5,0);c.quadraticCurveTo(4,13,-6,3);
   c.lineTo(-14,7.8);c.lineTo(-14,-7.8);c.lineTo(-6,-3);c.quadraticCurveTo(4,-13,11.5,0);
   c.stroke();c.fill();
   if(p.destination===f){c.beginPath();c.arc(0,0,18,0,Math.PI*2);c.strokeStyle='#fff1a7';c.lineWidth=4;c.stroke()}
   c.restore();
  }
  const ax=-15.48-p.x,ay=-15.43-p.y;
  if(Math.hypot(ax,ay)>R*.9){
   c.save();c.rotate(Math.atan2(ay,ax));c.fillStyle='#77edff';c.strokeStyle='#162441';c.lineWidth=3;
   c.beginPath();c.moveTo(124,0);c.lineTo(106,10);c.lineTo(106,-10);c.closePath();c.stroke();c.fill();c.restore();
  }
  const m=p.story?.mission;
  if(m?.active){
   const x=(m.target[0]-p.x)*k,y=(m.target[1]-p.y)*k,r=Math.hypot(x,y);
   if(r>17){
    c.save();c.rotate(Math.atan2(y,x));c.translate(Math.min(r,108),0);
    c.fillStyle='#ffcf60';c.strokeStyle='#091833';c.lineWidth=4;
    c.beginPath();c.moveTo(14,0);c.lineTo(-7,11);c.lineTo(-3,0);c.lineTo(-7,-11);c.closePath();c.stroke();c.fill();c.restore()
   }
  }
  c.rotate(p.yaw);
  const beam=c.createRadialGradient(0,0,6,0,0,116);
  beam.addColorStop(0,'#9effee80');beam.addColorStop(1,'#52fbd900');
  c.fillStyle=beam;c.beginPath();c.moveTo(0,0);c.arc(0,0,115,-.59,.59);c.fill();
  c.rotate(p.facing-p.yaw);
  c.fillStyle='#87ffec';c.lineWidth=6;c.lineJoin='round';c.strokeStyle='#07142e';
  c.beginPath();c.moveTo(23,0);c.lineTo(-14,15);c.lineTo(-7,0);c.lineTo(-14,-15);c.closePath();c.stroke();c.fill();
  c.fillStyle='#fff';c.beginPath();c.arc(1,0,4.5,0,Math.PI*2);c.fill();
 }
}
