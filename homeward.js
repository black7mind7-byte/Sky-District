// The return uses the steering frame of the outbound tube, with a separate
// destination, checkpoint and material. No pickups or hostile obstacles.
import {Channel,warm} from './tunnel.js?build=150';
export {warm};
export const retry=['Retry landing','أعد محاولة الهبوط'],back=['Back to safety','نقطة الأمان'];
class Inbound extends Channel{
 constructor(s){
  super(s,true);
  this.exitName=back
 }
 help(W){
  return this.s.j.touch?W('Guide your path with the stick','وجّه مسارك بالعصا'):W('Guide your path with WASD','وجّه مسارك بمفاتيح WASD')
 }
 hint(W){
  if(this.waiting)return this.expansion.error?W('City unavailable · Retry or return to your last safe location','المدينة غير متاحة · أعد المحاولة أو عُد إلى نقطة الأمان'):W('Opening the path to Earth…','جارٍ فتح الممر إلى الأرض…');
  return this.s.elapsed<5?this.help(W):W('The path to Earth','الممر إلى الأرض')
 }
 leave(){if(this.waiting)this.s.recover()}
 interact(){
  if(this.waiting&&this.expansion.error)this.expansion=this.s.j.io.stream.retry('reentry')
 }
 start(){
  super.start();
  if(this.s.j.data.inbound==='sky')this.x=this.length-.1
 }
 finish(){
  const req=this.expansion,s=this.s;
  if(!req.pack){
   if(!this.waiting){
    this.waiting=true;this.hideNav=this.hideExit=false;s.refresh()
   }
   return
  }
  if(!s.recovering)s.cross(()=>req.pack.enter(s),'#fff6d7')
 }
}
export function enter(s){
 if(s.j.record.index!==9)return;
 const tube=new Inbound(s);
 s.set(tube,tube.places,[]);
 tube.start()
}
