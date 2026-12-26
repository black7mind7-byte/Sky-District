import {ArcLog} from './arc.js?build=150';
import {CityArc} from './cityarc.js?build=150';
export const titles=[
 ['First flight','الطيران الأول'],['The crimson queen','الملكة القرمزية'],['Break the nets','تحرير الأسرى'],
 ['Sea of clouds','بحر السحب'],['The inverted city','المدينة المقلوبة'],['Eye of the storm','عين العاصفة'],
 ['On your own wings','بأجنحتك وحدك'],['Six signals','ست إشارات'],['A gate between stars','بوابة بين النجوم'],
 ['Across the galaxies','عبر المجرّات']
];
export class Campaign{
 constructor(j){
  this.j=j;this.record=new ArcLog(j.record);this.earned=true;this.celebration=0;j.campaign=this
 }
 get io(){return this.j.io}
 get p(){return this.j.p}
 get touch(){return this.j.touch}
 get data(){return this.record.data}
 get space(){return this.j.space}
 set space(s){this.j.space=s}
 get high(){return this.j.high}
 set high(h){this.j.high=h}
 get glory(){return this.j.glory}
 set glory(x){this.j.glory=x}
 city(){
  this.j.mission=new CityArc(this)
 }
 prime(){
  const stream=this.io.stream;
  const list=[stream.prefetch('space')];
  if(this.record.chapter<8)list.push(stream.prefetch('ascent'));
  return list
 }
 launch(){
  const r=this.prime();
  if(r.some(t=>t.error)){
   for(const key of ['space','ascent'])if(this.io.stream.cache.get(key)?.error)this.io.stream.retry(key);
   this.j.mission.flash(['Skyway unavailable · Try again','الطريق غير متاح · أعد المحاولة']);return false
  }
  if(!r.every(t=>t.pack))return null;
  if(!this.record.start())return false;
  this.io.clear();this.j.mission.clear();this.j.mission=null;
  const p=this.p,s=p.swarm;
  s.enemies=[];s.nets=[];s.prev=null;s.lastFlight=false;
  s.hint=s.snare=s.pulse=s.flash=s.heldId=0;p.nova.clear();
  p.city.school.pinned=null;
  const st=r[0].pack.enter(this);
  if(r[1])r[1].pack.enter(st);
  this.io.arrive();p.signal('launchGold');return true
 }
 async resume(){
  if(this.record.index===10){this.city();return}
  const packs=await Promise.all(this.prime().map(q=>q.promise));
  if(!packs.every(Boolean))throw new DOMException('Campaign area unavailable','NetworkError');
  const s=packs[0].enter(this);
  if(this.record.index===5)packs[1].enter(s);else await s.restore();
  this.io.arrive()
 }
 campaignLanding(){
  this.city();
  if(this.record.completedNow){
   this.j.mission.ending={at:this.p.position.slice()};
   this.celebration=2.74;this.j.mission.flash(['Home · All ten missions complete','أنت في الديار · أتممت المهام العشر'],6.2);
   this.p.signal('liberated')
  }else this.j.mission.flash(this.record.volatile?['Back in the city · Session only','عدت إلى المدينة · الحفظ لهذه الجلسة فقط']:['Back in the city · Progress saved','عدت إلى المدينة · التقدّم محفوظ'],3.5)
 }
 help(W){
  const n=this.record.chapter,t=this.touch;
  if(this.space)return this.space.help(W);
  const keys=t?W('Tap the objective. Hold the wing to approach.','اضغط الهدف واستمر على الجناح للاقتراب.'):
   W('G aims at your objective. Hold Space to approach.','وجّه اللاعب بـ G واستمر على المسافة للاقتراب.');
  if(n>=4)return keys+' '+W(t?'Tap the objective again inside the gate.':'Press G again inside the gate.',t?'داخل البوابة اضغط الهدف مرة أخرى.':'عند دخول البوابة اضغط G مرة أخرى.');
  const battle=n===2?W('Break the guards, seals and heart. Three web hits restart this round.','اهزم الحراس وحطّم العُقد ثم أصب القلب. ثلاث إصابات تعيد الجولة الحالية.'):
   W('Defeat the guards, then shoot the three gold seals on each web.','اهزم الحراس ثم أصب العُقد الذهبية الثلاث في كل شبكة.');
  return keys+' '+battle+' '+(t?W('Release the wing to hover. Hold RAPID or charge FIRE. Boost to escape.','اترك الجناح للثبات. استمر على سريع أو اشحن إطلاق. اندفع للتحرر.'):W('Release Space to hover. Hold X or charge Q. Shift breaks a web.','اترك المسافة للثبات. استمر على X أو اشحن Q. تحرّر بـ Shift.'))
 }
 panel(W,details){
  const i=this.record.chapter,step=this.record.progress;
  details.hidden=false;
  const el=n=>document.createElement(n),bar=el('summary'),rows=el('ol');
  const progress=el('span'),title=el('strong');
  progress.textContent=i===11?'10 / 10':String(i-1)+' / 10';
  title.textContent=i===11?W('Campaign complete','اكتملت الحملة'):W('Mission ','المهمة ')+String(i).padStart(2,'0')+' · '+W(...titles[i-1]);
  bar.append(title,progress);
  titles.forEach((pair,k)=>{
   const n=k+1,row=el('li'),num=el('b'),name=el('span'),stamp=el('small');
   row.className=n<i?'done':n===i?'current':'later';
   num.textContent=String(n).padStart(2,'0');name.textContent=W(...pair);
   stamp.textContent=n<i?'✓':n===i?step.join(' / '):'';
   if(n===i)row.setAttribute('aria-current','step');
   row.append(num,name,stamp);rows.append(row)
  });
  const note=el('p');
  note.textContent=i===11?W('Your core stays charged. Launch from the city whenever you like.','بقيت طاقة النواة معك. انطلق من المدينة متى شئت.'):
   i===10&&this.data.wonders===31?W('All five worlds complete. Take the home gate and land on Earth.','أنهيت العوالم الخمسة. اعبر بوابة العودة واهبط على الأرض.'):
   W('Checkpoints stay with you when you change pilots.','تحتفظ بتقدّمك عند تبديل الشخصية.');
  details.replaceChildren(bar,rows,note)
 }
}
export function begin(j){
 if(j.campaign||j.record.index!==12)return;
 const c=new Campaign(j);c.city();j.io.resetPanel?.()
}
export async function restore(j){const c=new Campaign(j);await c.resume()}
