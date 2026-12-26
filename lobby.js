import {Journal} from './journal.js?build=150';

// Only the rooftop and the selected pilot are rendered here. In particular,
// no saved rider, space flight, mission clock or gameplay input is active.
function rooftop(p,aspect,frame,t){
 const {cx,cy,span}=frame;
 const yaw=p.facing+Math.PI+.22+.062*Math.sin(.35*t);
 const pitch=-.092+.008*Math.sin(.57*t);
 const side=[-Math.sin(yaw),Math.cos(yaw),0];
 const dir=[Math.cos(yaw)*Math.cos(pitch),Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch)];
 const up=[-Math.cos(yaw)*dir[2],-Math.sin(yaw)*dir[2],Math.cos(pitch)];
 const dist=3.72+.042*Math.cos(.41*t);
 const subject=[p.x,p.y,p.z+1.02];
 const eye=subject.map((v,i)=>v-dir[i]*dist-side[i]*(cx-.5)*span*aspect-up[i]*(.5-cy)*span);
 return {eye,dir,right:side,vertical:2*Math.atan(span/(2*dist)),dist,subject,hidden:false,footGap:0}
}

export function selectAtLaunch({p,city,engine,resize,preferred,select,language,switchLanguage,unlock,touch}){
 const get=id=>document.getElementById(id);
 const lobby=get('pilotLobby'),surface=get('surface'),load=get('load');
 const launch=get('beginFlight'),languageButton=get('bayLang'),status=get('bayStatus');
 const cards=[get('pickSera'),get('pickLyra')],controls=lobby.querySelector('.bayControls');
 const header=lobby.querySelector('.bayHeader'),focusables=[languageButton,...cards,launch];
 const saved=new Journal().index>0;
 const smallMotion=matchMedia('(prefers-reduced-motion: reduce)');
 const events=new AbortController(),opts={signal:events.signal};
 let request=0,chosen=0,busy=false,error=false,closed=false;
 let frame,raf,last=0,time=0,dirty=true;
 const observer=new ResizeObserver(()=>{dirty=true});
 function update(){
  const ar=language(),say=(en,arabic)=>ar?arabic:en;
  lobby.dir=ar?'rtl':'ltr';
  lobby.dataset.pilot=chosen?'lyra':'sera';
  get('bayLocale').textContent=ar?'English':'العربية';
  get('bayLocale').lang=ar?'en':'ar';
  get('pickTitle').textContent=say('Choose your pilot','اختر شخصيتك');
  get('seraName').textContent=say('Sera','سيرا');
  get('lyraName').textContent=say('Lyra','ليرا');
  cards.forEach((b,i)=>b.setAttribute('aria-pressed',String(chosen===i)));
  cards[1].setAttribute('aria-busy',String(busy));
  status.toggleAttribute('data-error',error);
  status.textContent=error?say('Lyra unavailable. Retry or choose Sera.','تعذّر تحميل ليرا. أعد المحاولة أو اختر سيرا.'):
   busy?say('Loading Lyra…','جارٍ تحميل ليرا…'):
   chosen?say('Neon Gravity staff  ·  Butterfly Kiss pistols','عصا نيون غرافيتي  ·  مسدّسا بترفلاي كيس'):
   say('Nova Iris  ·  Charged and rapid fire','نوفا آيريس  ·  إطلاق مشحون وسريع');
  get('flightLabel').textContent=error?say('Retry','أعد المحاولة'):saved?say('Continue','متابعة'):say('Play','العب');
  launch.disabled=busy;
  dirty=true
 }
 async function pick(i){
  if(closed||i===chosen&&!error&&request)return;
  const id=++request;
  chosen=i;busy=!!i&&!engine.lyra;error=false;update();
  await select(!!i);
  if(closed||id!==request)return;
  busy=false;error=!!i!==!!engine.lyra;update()
 }
 function framing(){
  const w=surface.clientWidth,h=surface.clientHeight,aspect=w/h;
  const rect=controls.getBoundingClientRect(),top=header.getBoundingClientRect().bottom;
  const portrait=rect.left+rect.width/2>w*.4;
  if(portrait){
   const space=Math.max(.24,(rect.top-top)/h);
   return {cx:.5,cy:(top+rect.top)*.5/h,span:Math.max(2.39/space,1.78/aspect)}
  }
  return {cx:Math.min(.76,.5+.5*rect.right/w),cy:.50,span:Math.max(2.64,1.85/(aspect*(1-rect.right/w)))}
 }
 return new Promise((resolve,reject)=>{
  function leave(reason){
   if(closed)return;
   closed=true;
   cancelAnimationFrame(raf);observer.disconnect();events.abort();
   lobby.hidden=true;surface.inert=false;
   if(reason){reject(reason);return}
   resolve()
  }
  function begin(){
   if(closed||busy)return;
   if(error){pick(chosen);return}
   unlock();leave()
  }
  function key(e){
   if(e.metaKey||e.ctrlKey||e.altKey)return;
   if(e.key==='Tab'){
    const list=focusables.filter(b=>!b.disabled),at=list.indexOf(document.activeElement);
    const i=at<0?(e.shiftKey?list.length-1:0):(at+(e.shiftKey?-1:1)+list.length)%list.length;
    e.preventDefault();list[i].focus({preventScroll:true});return
   }
   if(e.code==='Enter'||e.code==='NumpadEnter'){
    if(e.target===languageButton)return;
    e.preventDefault();
    if(!e.repeat){
     const i=cards.indexOf(e.target);
     if(i>=0&&i!==chosen)pick(i);else begin()
    }
    return
   }
   if(!['Digit1','Digit2','ArrowRight','ArrowLeft','KeyL'].includes(e.code))return;
   e.preventDefault();if(e.repeat)return;
   if(e.code==='KeyL'){toggle();return}
   const index=e.code==='Digit1'?0:e.code==='Digit2'?1:1-chosen;
   cards[index].focus({preventScroll:true});pick(index)
  }
  function toggle(){switchLanguage();update()}
  function render(now){
   if(closed)return;
   if(engine.gl.isContextLost()){leave(new Error('Graphics context lost'));return}
   if(!document.hidden&&(dirty||!last||now-last>=(touch?32:15))){
    try{
     if(!resize())throw new Error('Graphics context lost');
     if(dirty){frame=framing();dirty=false}
     const dt=last?Math.min((now-last)/1000,.075):1/60;
     last=now;time+=dt;city.tick(time);
     const view=rooftop(p,surface.clientWidth/surface.clientHeight,frame,smallMotion.matches?0:time);
     engine.draw(p,view,dt,time)
    }catch(e){leave(e);return}
   }
   raf=requestAnimationFrame(render)
  }
  cards.forEach((b,i)=>b.addEventListener('click',()=>pick(i),opts));
  languageButton.addEventListener('click',toggle,opts);
  launch.addEventListener('click',begin,opts);
  window.addEventListener('keydown',key,opts);
  surface.inert=true;get('overlay').hidden=true;
  load.hidden=true;lobby.hidden=false;update();
  for(const n of [lobby,header,controls])observer.observe(n);
  lobby.focus({preventScroll:true});
  if(preferred==='lyra')pick(1);
  render(performance.now())
 })
}
