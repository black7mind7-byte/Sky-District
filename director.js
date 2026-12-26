import {speaker,unlocked} from './dialogue.js?build=150';
const get=id=>document.getElementById(id);
const put=(el,text)=>{if(el.textContent!==text)el.textContent=text};
export class Director{
 constructor(play,unlock){
  this.play=play;
  const btn=this.btn=get('skipFilm');
  this.unlock=unlock;
  btn.addEventListener('pointerdown',e=>{
   if(e.button!==0||!this.play()||this.source!=null)return;
   e.preventDefault();
   try{btn.setPointerCapture(e.pointerId)}catch{/* Window listeners still handle release if capture is unavailable. */}
   this.press(e.pointerId,true)
  });
  for(const event of ['pointercancel','pointerup','lostpointercapture'])addEventListener(event,e=>this.press(e.pointerId,false),true);
  addEventListener('pointermove',e=>{
   if(this.source!==e.pointerId)return;
   const b=btn.getBoundingClientRect();
   if(e.clientX<b.left-17||e.clientX>b.right+17||e.clientY<b.top-17||e.clientY>b.bottom+17)this.reset()
  });
  this.reset()
 }
 reset(){this.held=0;this.source=null;this.btn.style.setProperty('--pct','0%')}
 press(id,on){
  if(!on){if(id===this.source)this.reset();return}
  if(!this.play()||this.source!=null)return;
  this.source=id;this.held=0;this.unlock()
 }
 draw(j,dt,arabic,touch){
  const playing=!!j?.owned,box=get('cinema');
  if(this.active!==playing){
   document.body.classList.toggle('resumeFilm',playing&&this.active===undefined);
   this.active=playing;
   document.body.classList.toggle('film',playing);box.hidden=!playing;
   if(!playing)this.reset()
  }
  const space=!!j.space;
  if(this.space!==space){
   this.space=space;
   document.body.classList.toggle('cosmos',space);
   get('navigator').hidden=!space;
   get('guidance').hidden=true;
   if(space){
    get('silk').hidden=get('usePanel').hidden=get('sight').hidden=true;
    get('overlay').classList.remove('quest','foe','tangled')
   }
  }
  const flash=j.space?.flash,screen=get('crossfade');
  if(flash){
   screen.hidden=false;
   screen.style.background=flash.color;
   screen.style.opacity=String(Math.min(1,Math.max(0,Math.min(flash.age/.223,(.737-flash.age)/.411))))
  }else if(!screen.hidden)screen.hidden=true;
  if(!space)get('courseAction').hidden=true;
  get('glory').hidden=j.glory<=0;
  if(j.glory>0)put(get('reward'),unlocked[+arabic]);
  if(!playing)return;
  if(this.source!=null){
   this.held+=dt;
   this.btn.style.setProperty('--pct',Math.min(100,this.held/1.34*100)+'%');
   if(this.held>=1.34){this.reset();j.film.skipRequested=true}
  }
  const film=j.film,c=film.card,language=+arabic,caption=get('caption');
  put(get('skipText'),(touch?'':'K  ·  ')+(arabic?'اضغط مطوّلًا للتخطّي':'Hold to skip'));
  caption.hidden=!c;
  if(c){
   caption.dir=arabic?'rtl':'ltr';
   caption.className=c.who;
   const lyra=j.p.isLyra,who=lyra&&c.who==='pilot'?'lyra':c.who;
   put(get('voiceName'),speaker[who][language]);
   put(get('line'),lyra&&arabic&&c.lyra?c.lyra:c.text[language])
  }
 }
}
