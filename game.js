import {selectAtLaunch} from './lobby.js?build=150-pilot';
import {Passage} from './passage.js?build=150';
import {Director} from './director.js?build=150';
import {context,activate} from './access.js?build=150';
import {bindPads} from './pad.js?build=150';
import {wardName,highIsland} from './district.js?build=150';
import {sat,rad} from './numbers.js?build=150';
import {City,Flight} from './flight.js?build=150';
import {Engine} from './renderer.js?build=150';
import {Sound} from './sound.js?build=150';
import {Journey} from './journey.js?build=150';
import {Compass} from './compass.js?build=150';
import {Radar} from './radar.js?build=150';

const el=id=>document.getElementById(id);
const surface=el('surface'),hud=el('overlay'),menu=el('menu'),audio=new Sound();
const args=new URLSearchParams(location.search);
const read=(name,fallback)=>{try{return localStorage.getItem('sky-district.'+name)??fallback}catch{return fallback}};
const save=(name,value)=>{try{localStorage.setItem('sky-district.'+name,String(value))}catch{ /* Settings stay active in memory when browser storage is blocked. */ }};
// Language is a session choice. A direct Arabic link stays explicit.
let arabic=(args.get('lang')||'en').startsWith('ar');
let touch=args.get('touch')==='1'||matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>0;
let sensitivity=sat(Number(read('look',1))||1,.35,2.4);
let quality=sat(Math.round(Number(read('quality',0)))||0,0,2);
let paused=false,ready=false,failed=false,hideHud=false,time=0,noticeEnd=0,tipEnd=10;
let p,city,engine,radar,story,compass,lastView,launchAssist=false,skyHint=true,cloudView=null;
const director=new Director(()=>ready&&!paused&&story?.owned,()=>audio.unlock());
const firstCloud=highIsland(0,0);
let scale=1,lastTime=0,accum=0,resize=true,lastHUD=-1;
const words=(a,b)=>arabic?b:a;
const text=(id,value)=>{const node=el(id),s=String(value);if(node.textContent!==s)node.textContent=s};
const label=(id,eng,ar)=>el(id).setAttribute('aria-label',words(eng,ar));
audio.mute=read('mute','0')==='1';
function soundState(){
 el('soundIcon').setAttribute('href',audio.mute?'#quiet':'#speaker');
 el('audio').setAttribute('aria-pressed',String(!audio.mute));
 label('audio',audio.mute?'Enable sound':'Mute',audio.mute?'تشغيل الصوت':'كتم الصوت');
 audio.sync();
}
function qualityLabel(){
 text('quality',words(['Auto','Saver','High'],['تلقائي','توفير','عالية'])[quality]);
}
let pilotRequest=0,pilotBusy=false,pilotFailed=false,lyraReady=null;
let weaponRequest=0,weaponBusy=false;
function swapLabel(){
 const button=el('swap'),dual=!!engine?.lyra?.dual;
 button.hidden=!engine?.lyra||!!story?.owned||!!story?.space;
 button.dataset.pair=String(dual);
 button.setAttribute('aria-busy',String(weaponBusy));
 const en=weaponBusy?'Loading Butterfly Kiss…':dual?'Draw Neon Gravity':'Switch to Butterfly Kiss';
 const ar=weaponBusy?'جارٍ تحميل المسدسين…':dual?'اسحب عصا نيون غرافيتي':'بدّل إلى مسدّسَي بترفلاي كيس';
 label('swap',en,ar);button.title=words(en,ar)+(touch?'':' · Z')
}
async function switchWeapon(){
 const model=engine?.lyra;
 if(!ready||!model||pilotBusy||paused||story?.owned||story?.space)return;
 audio.unlock();
 if(weaponBusy){
  weaponRequest++;weaponBusy=false;swapLabel();return
 }
 const request=++weaponRequest,draw=!model.dual;
 try{
  weaponBusy=draw&&!model.pair;swapLabel();
  const pair=draw?await model.loadDual(engine):null;
  if(request!==weaponRequest||engine.lyra!==model||story?.owned||story?.space||paused)return;
  model.equip(engine.gl,p,pair);
  notice(draw?'Butterfly Kiss':words('Neon Gravity','نيون غرافيتي'),1.12);
  lastHUD=-1
 }catch(error){
  if(request===weaponRequest){
   notice(words('Could not load the pistols. Tap to retry.','تعذر تحميل المسدسين. اضغط للتجربة مجددًا.'),2.4);
   console.warn('Butterfly Kiss',error.message)
  }
 }finally{
  if(request===weaponRequest){weaponBusy=false;pilotLabels()}
 }
}
el('swap').onclick=switchWeapon;
function pilotLabels(){
 const active=!!engine?.lyra;
 const pair=!!engine?.lyra?.dual;
 swapLabel();
 const name=pair?'Butterfly Kiss':active?'Neon Gravity':'Nova',arName=pair?'بترفلاي كيس':active?'عصا نيون غرافيتي':'نوفا';
 el('nova').title=words('Fire '+name+' · Hold to charge, drag to aim and release','إطلاق '+arName+' · اضغط للشحن، اسحب للتصويب ثم اترك الزر');
 label('nova','Fire '+name+'. Tap for a burst or hold to charge, aim and release.','إطلاق '+arName+'. اضغط لضربة سريعة أو استمر للشحن واسحب للتصويب ثم اترك الزر.');
 el('secondPilot').title=words('Lyra · Neon Gravity Staff','ليرا · عصا نيون غرافيتي');
 text('pilotLabel',words('Pilot','الشخصية'));
 text('mainPilot',words('Sera','سيرا'));text('secondPilot',words('Lyra','ليرا'));
 el('mainPilot').setAttribute('aria-pressed',String(!active));el('secondPilot').setAttribute('aria-pressed',String(active));
 label('secondPilot','Lyra · secondary pilot · Neon Gravity and Butterfly Kiss','ليرا · الشخصية الثانوية · عصا نيون غرافيتي ومسدّسا بترفلاي كيس');
 el('secondPilot').setAttribute('aria-busy',String(pilotBusy));
 el('pilotStatus').hidden=!pilotBusy&&!pilotFailed;
 text('pilotStatus',pilotBusy?words('Loading Lyra…','جارٍ تحميل ليرا…'):pilotFailed?words('Could not load Lyra. Tap her name to retry.','تعذر تحميل ليرا. اضغط اسمها لإعادة المحاولة.'):'')
}
async function choosePilot(secondary){
 const request=++pilotRequest;
 weaponRequest++;weaponBusy=false;
 pilotFailed=false;pilotBusy=secondary&&!engine.lyra;pilotLabels();
 try{
  if(secondary){
   lyraReady??=import('./lyra.js?build=150').then(m=>m.loadLyra(engine)).catch(error=>{lyraReady=null;throw error});
   const model=await lyraReady;
   if(request!==pilotRequest)return;
   // Carry the two pistols on the belt from the first Lyra frame. If the
   // extra file is unavailable the staff works and the switch retries.
   if(!model.pair){
    try{await model.loadDual(engine)}catch(error){console.warn('Butterfly Kiss',error.message)}
    if(request!==pilotRequest)return
   }
   if(engine.lyra!==model)model.equip(engine.gl,p,null);
   engine.lyra=model
  }else{
   if(engine.lyra)engine.lyra.equip(engine.gl,p,null);
   engine.lyra=null;p.dual=false
  }
  p.isLyra=!!engine.lyra;
  save('pilot',secondary?'lyra':'main');
  engine.ribbon.forEach(a=>a.length=0);engine.wake.reset();
  resize=true
 }catch(error){
  if(request===pilotRequest){pilotFailed=true;console.warn('Lyra',error.message)}
 }finally{
  if(request===pilotRequest){pilotBusy=false;pilotLabels()}
 }
}
el('mainPilot').onclick=()=>choosePilot(false);
el('secondPilot').onclick=()=>choosePilot(true);
function labels(){
 pilotLabels();
 document.documentElement.lang=arabic?'ar':'en';
 document.body.classList.toggle('touch',touch);
 el('dialog').dir=arabic?'rtl':'ltr';
 text('lang',arabic?'English':'عربي');
 text('menuTitle',words('Paused','إيقاف مؤقت'));
 text('loading',words('Loading Larkspur','جاري تحميل الحي'));
 text('sensitivityLabel',words('Look sensitivity','حساسية الكاميرا'));
 text('qualityLabel',words('Graphics','جودة الرسوم'));
 text('recover',words('Summit','قمة البرج'));
 text('plaza',words('Plaza','ساحة المحطة'));
 text('resume',words('Resume','متابعة'));
 text('newGame',words('New Game','لعبة جديدة'));
 el('newGameDialog').dir=arabic?'rtl':'ltr';
 text('restartTitle',words('Start a new game?','تبدأ لعبة جديدة؟'));
 text('restartInfo',words('You’ll return to the summit before the koi rescue. This resets the story, missions and surf rings. Your pilot, language and settings stay the same.','ستعود إلى قمة البرج قبل إنقاذ السمكة الذهبية. سيُصفّر تقدّم القصة والمهمات وحلقات التزلج. ستبقى شخصيتك ولغتك وإعداداتك كما هي.'));
 text('cancelGame',words('Cancel','إلغاء'));
 text('startOver',words('Start over','ابدأ من جديد'));
 text('retry',words('Reload','إعادة التحميل'));
 text('tip',touch?words('Look up · Hold the wing to reach 200 m','ارفع نظرك · استمر على الجناح حتى ارتفاع ٢٠٠ م'):words('Look up · Hold Space to reach 200 m  ·  WASD to steer','ارفع نظرك · استمر على المسافة حتى ارتفاع ٢٠٠ م · WASD للتوجيه'));
 text('help',touch?words('Climb to 200 m to find the golden koi. Tap a fish to ride. Steer with the stick. Blue climbs, gold boosts, the lower arrow dives. Hold the wing to fly. Two spiders every 1 km of free flight. Tap FIRE or hold it, aim and release. Hold RAPID for repeated pulses. Boost to break free.','اصعد إلى ٢٠٠ م للعثور على السمكة الذهبية. المس سمكة وقُدها بالعصا. الفيروزي للصعود والذهبي للاندفاع والسفلي للغوص. الجناح للطيران. يظهر عنكبوتان كل كيلومتر طيران حر. اضغط زر إطلاق أو استمر للشحن ثم اتركه. استمر على «سريع» للإطلاق المتتابع. اندفع لتفك الشبكة.'):words('Reach 200 m to find the golden koi. F boards a koi. WASD steers. E rises, Ctrl dives, Shift boosts. Space leaves or flies. Two spiders descend every 1 km of free flight. Hold Q or right click, aim and release. Hold X for rapid fire. Boost to escape. R returns, H hides the display, Esc pauses.','اصعد إلى ٢٠٠ م للعثور على السمكة الذهبية. اركب سمكة بـ F وقُدها بـ WASD. E للصعود وCtrl للغوص وShift للاندفاع. المسافة للقفز والطيران. يظهر عنكبوتان كل كيلومتر طيران حر. اشحن بـ Q أو زر الفأرة الأيمن ثم اتركه للإطلاق. استمر على X للإطلاق المتتابع واندفع للتحرر. R للعودة وH للواجهة وEsc للإيقاف.'));
 text('rapidLabel',words('RAPID','سريع'));label('rapid','Hold for rapid fire','استمر للطلقات السريعة');el('rapid').title=words('Hold for rapid fire · X','اضغط باستمرار للطلقات السريعة · X');
 text('fireLabel',words('FIRE','إطلاق'));label('climb','Climb with the koi','الصعود بالسمكة');
 label('pause','Pause','إيقاف مؤقت');label('joystick','Move','الحركة');
 label('boost','Sprint or dash','الركض أو الاندفاع');label('lift','Jump or fly','القفز أو الطيران');label('dive','Dive','الغوص');
 label('surface','Fly over Larkspur','حلّق فوق الحي');
 el('sensitivity').value=sensitivity;
 qualityLabel();soundState();
 const log=el('campaignLog');log.hidden=!story?.campaign;
 if(story?.campaign)story.campaign.panel(words,log);
 if(story?.space){
  label('climb','Rise','صعود');label('surface','Cosmic flight','الطيران الكوني');
  if(story.space.area?.surfing){
   label('surface','Surf the Cosmic Ocean','تزلّج في المحيط الكوني');
   label('boost','Carve faster','تسريع التزلّج');label('lift','Paddle and accelerate','انطلق وسرّع');
   label('joystick','Steer the board. Pull back to slow down.','وجّه اللوح. اسحب للخلف للإبطاء.')
  }
  text('help',story.space.help(words))
 }else if(story?.campaign){
  text('help',story.campaign.help(words))
 }else if(story?.mission?.active){
  text('help',words(touch?'Tap the objective to aim at a ring. Hold the wing to fly. Release it above the marked roof.':'G aims at the next ring. Hold Space to fly. Release it over the marked roof. Drag to aim freely.',touch?'اضغط الهدف للتوجيه إلى الحلقة. استمر بالضغط على الجناح للطيران واتركه فوق السطح المحدد.':'وجّه اللاعب إلى الحلقة التالية بـ G. استمر بالضغط على المسافة للطيران وأفلتها فوق السطح المحدد. اسحب للتوجيه الحر.')+' '+el('help').textContent)
 }
}
function notice(v,d=1.6){text('notice',v);noticeEnd=time+d}
function hunt(){
 const s=p.swarm,hq=el('silk'),net=s.snare>0,warn=!!s.warn||s.nets.length>0;
 const playing=(!p.ground||p.support?.control)&&!p.destination;
 const visible=(s.flown>24||s.wave>0)&&(!hideHud&&time>=noticeEnd)&&(playing||s.active>0||s.hint>0);
 hq.hidden=!visible;
 hud.classList.toggle('tangled',net);
 hud.classList.toggle('foe',!!((p.nova.down||p.nova.rapid)&&s.active&&s.pick(p,lastView,46+p.nova.heat*38)));
 if(!visible)return;
 hq.classList.toggle('warn',net||warn);
 text('wLabel',s.wave?words('WAVE '+s.wave,'الموجة '+s.wave):words('SWARM','السرب'));
 text('wRange',s.remaining+words(' m',' م'));
 text('wScore','✦ '+s.kills+'   /   '+s.score);
 const msg=net?(touch?words('Caught! Tap gold to escape','علقت! اضغط السهم الذهبي للتحرر'):words('Caught! Press Shift to escape','علقت! اضغط Shift للتحرر')):
  warn?words('Incoming web  ·  Dodge sideways','شبكة قادمة  ·  راوغ يمينًا أو يسارًا'):
  s.hint>0&&s.status==='shatter'?words('Shattered  ×'+s.streak,'تحطّم العنكبوت  ×'+s.streak):
  s.hint>0&&s.status==='evade'?words('Evaded  +25','مراوغة  +25'):
  s.hint>0&&s.status==='break'?words('Silk broken','تحرّرت من الشبكة'):
  s.hint>0&&s.status==='wave'?(touch?words(p.dual?'Drag FIRE to aim · Release to shoot':p.isLyra?'Drag FIRE to aim · Release to cast':'Drag FIRE to aim · Release for Nova','اسحب زر إطلاق للتصويب واتركه لضرب العنكبوت'):words(p.dual?'Charge Butterfly Kiss · Hold Q or right mouse':p.isLyra?'Charge the staff · Hold Q or right mouse':'Charge Nova  ·  Hold Q or right mouse',p.dual?'اشحن المسدسين باستمرار الضغط على Q أو الزر الأيمن':p.isLyra?'اشحن العصا باستمرار الضغط على Q أو الزر الأيمن':'اشحن نوفا باستمرار الضغط على Q أو الزر الأيمن')):
  (s.remaining<28&&playing)?words('Silk incoming','اقترب السرب'):'';
 text('snag',msg);
}
function buildingUI(){
 const info=context(p);
 const panel=el('usePanel'),both=info?.up&&info?.down;
 panel.hidden=!info?.label&&!info?.status;
 el('useMain').hidden=!info?.label;el('usePrev').hidden=!both;
 el('accessHint').hidden=!info?.status;
 if(!panel.hidden){
  if(info.label)text('useMain',(touch?'':'V  ·  ')+words(...info.label)+(info.kind==='panel'?(info.on?'  ◉':'  ○'):''));
  if(both)text('usePrev',(touch?'':'B  ·  ')+words('Down','نزول'));
  if(info.status)text('accessHint',words(...info.status));
 }
 return info?words(...info.title):''
}
function activateSite(down=false){
 if(paused||!ready||story?.owned||story?.space)return;
 const opt=context(p);
 if(down&&!(opt?.up&&opt?.down))return;
 if(!opt?.kind)return;
 if(activate(p,down)){
  audio.unlock();tipEnd=0;lastHUD=-1;
  if(opt.kind==='panel')notice(words(...opt.label)+(opt.on?' ◇':' ◆'),1.04)
 }
}
for(const id of ['useMain','usePrev']){
 el(id).addEventListener('click',e=>{e.preventDefault();e.stopPropagation();activateSite(id==='usePrev')});
}
function cockpit(){
 const swap=el('swap'),hideSwap=!engine.lyra||!!story.owned||!!story.space;
 if(swap.hidden!==hideSwap)swap.hidden=hideSwap;
 if(story.space){compass.draw(lastView,w,h);return}
 hunt();
 const names={Jump:'قفزة',Ground:'على الأرض',Sprint:'ركض',Flight:'طيران',Glide:'انزلاق',Dash:'اندفاع',Dive:'غوص'};
 const fish=!!p.support?.fish,cloud=!!p.support?.cloud,crown=p.ground&&!fish&&!cloud&&Math.abs(p.z-76)<.24;
 const nova=p.nova,sight=el('sight');
 el('climb').hidden=!fish;
 sight.hidden=!nova.down&&!nova.rapid;
 sight.classList.toggle('auto',nova.rapid&&!nova.down);
 el('rapid').classList.toggle('firing',nova.rapid&&nova.rapidWait>.12);
 if(nova.rapid&&!nova.down){
  sight.style.setProperty('--p',Math.round(nova.rapidWait*1800)+'deg');
  sight.classList.remove('full');
  text('power',words('RAPID ','سريع ')+nova.rapidCount);
 }
 el('nova').style.setProperty('--charge',Math.round(360*nova.heat)+'deg');
 el('nova').classList.toggle('ready',nova.ready);
 if(nova.down){
  sight.style.setProperty('--p',Math.round(360*nova.heat)+'deg');
  sight.classList.toggle('full',nova.ready);
  text('power',(p.dual?words('BLOOM ','تفتّح '):p.isLyra?words('GRAVITY ','الجاذبية '):'NOVA  ')+Math.round(100*nova.heat)+'%');
 }
 text('state',fish?(p.support.control?words('Piloting','قيادة السمكة'):words('Riding','على السمكة')):p.destination?words('Approach','اقتراب'):cloud?words('Cloud','فوق السحاب'):crown?words('Summit','قمة البرج'):words(p.state,names[p.state]||p.state));
 text('alt',Math.max(0,Math.floor(p.z+.003)));
 text('speed',Math.round(3.6*(fish?Math.hypot(p.vx+p.transportX,p.vy+p.transportY,p.transportZ):p.speed)));
 const x=p.x,y=p.y;
 const place=fish?'SKY KOI':crown?'AETHER':cloud?'NIMBUS':Math.max(Math.abs(x),Math.abs(y))>106?wardName(x,y):p.z>95?'NIMBUS':p.z>45?'LARKSPUR 07':x<-28&&y>10&&y<32?'KITE MARKET':x<-31&&Math.abs(y)<10?'STATION':x>34&&Math.abs(y)<36?'LINE 07':x>9&&y>26?'VESPER':'LARKSPUR 07';
 text('location',buildingUI()||place);
 if(!p.destination&&skyHint&&p.z>=firstCloud.z&&p.z<firstCloud.z+14&&Math.hypot(p.x-firstCloud.x,p.y-firstCloud.y)<firstCloud.r&&!p.ground){
  skyHint=false;tipEnd=0;notice(launchAssist&&!p.walk&&!p.side?words('Release the wing to land','اترك الجناح للهبوط على السحابة'):touch?words('Lower arrow to land on gold rings','السهم السفلي للهبوط داخل الحلقة الذهبية'):words('Ctrl to land on gold rings','اضغط Ctrl للهبوط داخل الحلقة الذهبية'),2.1);
 }
 if(time>noticeEnd)text('notice','');
 el('tip').classList.toggle('fade',time>tipEnd||time<noticeEnd);
 radar.draw(p);
 compass.draw(lastView,w,h);
}
labels();
const keys=new Set(),pointers=new Map(),held=new Map();
const down=code=>keys.has(code)?1:0;
let left=0,straight=0;
function axes(){
 p.axes(straight+down('KeyW')+down('ArrowUp')-down('KeyS')-down('ArrowDown'),
 left+down('KeyD')+down('ArrowRight')-down('KeyA')-down('ArrowLeft'));
}
function action(id,source,on){
 if(on&&(story?.owned||story?.space?.flash))return;
 const set=held.get(id)||new Set();held.set(id,set);
 const active=!!set.size;
 if(on)set.add(source);else set.delete(source);
 if(active===!!set.size)return;
 el(id).classList.toggle('on',on);
 if(story?.space){story.space.engage(id,on);return}
 if(id==='rapid'){p.nova.repeat(on,p,lastView);return}
 if(id==='nova'){
  if(on)p.nova.start();else p.nova.release(p,lastView);
  return
 }
 if(on&&p.destination)p.abort();
 if(id==='climb'){p.climb=on;return}
 if(id==='lift'){
  // Holding the touch wing at the original summit angle lines up the first cloud.
  // Steering vertically takes control immediately, including during the jump.
  const flare=!on&&launchAssist&&!p.walk&&!p.side&&p.power&&!p.dive&&p.z>=firstCloud.z&&Math.hypot(p.x-firstCloud.x,p.y-firstCloud.y)<firstCloud.r;
  launchAssist=on&&!story?.mission?.aim&&typeof source==='number'&&p.ground&&Math.abs(p.z-76)<.05&&Math.abs(p.pitch+23*rad)<.001;
  if(on&&typeof source==='number'&&p.support?.fish&&p.pitch<.01)p.pitch=.105;
  if(on&&p.support?.cloud&&Math.abs(p.pitch+16*rad)<.0001)p.pitch=.038;
  if(on)p.launch();else if(!p.destination){const pad=p.power&&story?.mission?.dock();p.release();if(pad&&!p.walk&&!p.side)p.docking=pad;else if(flare)p.docking=firstCloud}
 }
 if(id==='boost')on?p.rush():p.brake();
 if(id==='dive'){p.dive=on;if(on)launchAssist=false}
}
function unlockPointer(){if(document.pointerLockElement===surface)document.exitPointerLock()}
function stopStick(){straight=left=0;el('thumb').style.transform='';el('joystick').classList.remove('moving')}
function clearInput(){
 director.reset();
 p.nova.cancel();p.nova.repeat(false,p,lastView);clearPads();p.abort();
 for(const [id,a] of held)for(const k of Array.from(a))action(id,k,false);
 keys.clear();stopStick();
 for(const [id,a] of pointers)if(!a.nativeTouch&&a.node.hasPointerCapture?.(id))a.node.releasePointerCapture(id);
 pointers.clear();axes();
}
function pause(on){
 if(!ready||paused===on)return;
 paused=on;
 if(on){clearInput();unlockPointer();el("campaignLog").open=false;labels();el("dialog").scrollTop=0}
 menu.hidden=!on;hud.hidden=on||(hideHud&&!story?.owned);
 audio.pause=on;audio.sync();
 if(on)el('resume').focus({preventScroll:true});else surface.focus({preventScroll:true});
 lastTime=accum=0;
}
const confirmMenu=el('newGameDialog');
function confirmRestart(show){
 if(!paused)return;
 el('dialog').hidden=show;confirmMenu.hidden=!show;
 el('restartError').hidden=true;
 el(show?'cancelGame':'newGame').focus({preventScroll:true})
}
el('newGame').onclick=()=>confirmRestart(true);
el('cancelGame').onclick=()=>confirmRestart(false);
el('startOver').onclick=()=>{
 if(!paused||confirmMenu.hidden)return;
 const old=story,record=old.record;
 if(!record.startOver()){
  text('restartError',words('Couldn’t safely replace your save. Close other sessions and check storage. Your game is unchanged.','تعذّر استبدال الحفظ بأمان. أغلق الجلسات الأخرى وتحقّق من مساحة التخزين. لم تتغيّر لعبتك.'));
  el('restartError').hidden=false;return
 }
 clearInput();
 old.space?.area?.dispose?.();old.space?.discard();old.space?.lens?.release();
 // The old clock, cinematic, input and pending transitions must not reach the new run.
 record.disk=null;
 const next=new Flight(city);
 next.signal=p.signal;p=next;
 p.isLyra=!!engine.lyra;
 if(engine.lyra)engine.lyra.equip(engine.gl,p,null);
 engine.flash(p,'reset');engine.storm=0;
 story=new Journey(p,{...old.io,stream:new Passage(engine)});
 compass.j=story;compass.points.length=0;
 city.tick(0);time=accum=noticeEnd=0;lastHUD=-1;
 launchAssist=hideHud=false;skyHint=true;tipEnd=10;cloudView=null;
 hud.classList.remove('confirming','prompting','justSteer','surfing');
 el('courseAction').hidden=true;el('campaignLog').open=false;
 confirmRestart(false);labels();audio.unlock();pause(false);draw(0)
};
function reset(plaza){
 if(story?.owned)return;
 if(story?.space){story.space.reset();return}
 story?.reset();
 skyHint=true;launchAssist=false;cloudView=null;clearInput();p.reset(plaza);if(paused)pause(false);
 notice(plaza?words('Station plaza','ساحة المحطة'):words('Aether summit  ·  76 m','قمة البرج  ·  ٧٦ م'));
 lastHUD=-1;tipEnd=0;
}
function aim(dx,dy,isTouch){
 if(story?.owned)return;
 if(story?.space?.area?.steer?.(dx,dy,isTouch))return;
 if(Math.abs(dx)+Math.abs(dy)>.25){p.abort();story?.look()}
 const k=(isTouch?2.8/Math.max(340,Math.min(650,surface.clientWidth)):.0039)*sensitivity;
 if(Math.abs(dy)>.25){launchAssist=false;cloudView=null}
 if(Math.abs(dy)+Math.abs(dx)>.35)p.docking=null;
 p.aim(dx*k,-dy*k);
}
function stick(e,s){
 const b=s.node.getBoundingClientRect();if(b.width<1)return;
 s.cx=b.left+b.width/2;s.cy=b.top+b.height/2;s.r=b.width*.32;
 const x=(e.clientX-s.cx)/s.r,y=(e.clientY-s.cy)/s.r,d=Math.max(1,Math.hypot(x,y));
 const v=Math.hypot(x,y)<.1?0:1/d;
 left=x*v;straight=-y*v;
 const radius=story?.space?.area?.surfing?Math.min(s.r,b.width*.285):s.r;
 el('thumb').style.transform='translate('+(left*radius)+'px,'+(-straight*radius)+'px)';
 axes();
}
function press(e){
 if(paused||!ready||story?.owned||story?.space?.flash)return;
 if(e.button===2&&e.currentTarget===surface){
  e.preventDefault();audio.unlock();action('nova','mouse2',true);return
 }
 if(e.button!==0)return;
 const node=e.currentTarget,id=node.id,t=e.pointerType!=='mouse';
 if(t&&!touch){touch=true;story.touch=true;labels();resize=true}
 e.preventDefault();audio.unlock();
 if([...pointers.values()].some(a=>a.id===id))return;
 if(!story.space&&id==='surface'&&document.pointerLockElement===surface){
  // Pointer lock already steers the camera in mousemove. A left drag
  // must never arm Butterfly Kiss or release a stored shot.
  if(!p.dual)action('nova','mouse0',true);
  return
 }
 const s={id,node,t,x:e.clientX,y:e.clientY,moved:0,nativeTouch:e.nativeTouch};
 pointers.set(e.pointerId,s);if(!e.nativeTouch)try{node.setPointerCapture(e.pointerId)}catch{ /* Window release handlers cover pointers without capture. */ }
 if(id==='joystick'){

  node.classList.add('moving');stick(e,s);
 }else if(id!=='surface')action(id,e.pointerId,true);
 tipEnd=Math.min(tipEnd,time+2);
}
function move(e){
 const s=pointers.get(e.pointerId);
 if(!s||paused)return;
 const dx=e.clientX-s.x,dy=e.clientY-s.y;s.moved+=Math.hypot(dx,dy);
 if(s.id==='joystick')stick(e,s);
 if(s.id==='surface'||((s.id==='lift'||s.id==='nova'||s.id==='rapid')&&s.moved>6))aim(dx,dy,s.t);
 s.x=e.clientX;s.y=e.clientY;
}
function chooseKoi(x,y,nearest=false){
 if(story?.owned)return false;
 if(!nearest&&compass?.tap(x,y))return true;
 if(story?.space)return true;
 const target=city.school.pick(p,lastView,surface.clientWidth,surface.clientHeight,x,y,nearest);
 if(!target||!p.board(target))return false;
 launchAssist=false;cloudView=null;tipEnd=0;return true
}
function release(e){
 if(e.pointerType==='mouse'&&(e.button===0||e.type==='pointercancel')&&held.get('nova')?.has('mouse0')){
  if(e.type!=='pointerup')p.nova.cancel();
  action('nova','mouse0',false);
 }
 if(e.pointerType==='mouse'&&(e.button===2||e.type==='pointercancel')&&held.get('nova')?.has('mouse2')){
  if(e.type!=='pointerup')p.nova.cancel();
  action('nova','mouse2',false);
  if(e.button===2)return
 }
 const s=pointers.get(e.pointerId);if(!s)return;
 pointers.delete(e.pointerId);
 if(s.id==='nova'&&e.type!=='pointerup')p.nova.cancel();
 if(s.id==='joystick'){stopStick();axes()}
 else if(s.id!=='surface')action(s.id,e.pointerId,false);
 else if(!paused&&s.moved<8&&e.type==='pointerup'&&chooseKoi(e.clientX,e.clientY))return;
 else if(!s.t&&s.moved<4&&e.type==='pointerup'&&surface.requestPointerLock&&!paused){
  const drag=()=>notice(words('Drag the view to look around','اسحب المشهد لتحريك الكاميرا'));
  try{const promise=surface.requestPointerLock();if(promise)promise.catch(drag)}catch{drag()}
 }
}
const clearPads=bindPads(['surface','joystick','lift','boost','dive','climb','nova','rapid','surfJump','surfBurst'].map(el),press,move,release,pointers);
el('rapid').addEventListener('click',e=>{
 if(!e.detail&&!paused&&ready&&!held.get('rapid')?.size){
  audio.unlock();action('rapid','activate',true);action('rapid','activate',false);
 }
});
window.addEventListener('mouseup',e=>{if(e.button===0&&held.get('nova')?.has('mouse0'))action('nova','mouse0',false);if(e.button===2&&held.get('nova')?.has('mouse2'))action('nova','mouse2',false)});
document.addEventListener('mousemove',e=>{if(!paused&&(document.pointerLockElement===surface||held.get('nova')?.has('mouse2')))aim(e.movementX,e.movementY,false)});
document.addEventListener('pointerlockchange',()=>{if(!paused&&!story?.owned&&document.pointerLockElement===null)pause(true)});
el('nova').addEventListener('click',e=>{
 if(!e.detail&&!paused&&ready&&!held.get('nova')?.size){
  audio.unlock();action('nova','activate',true);action('nova','activate',false);
 }
});
document.addEventListener('contextmenu',e=>e.preventDefault());
surface.addEventListener('wheel',e=>{e.preventDefault();if(ready&&!paused&&!story?.owned)p.zoom=sat(p.zoom+Math.sign(e.deltaY)*.35,1.34,5.96)},{passive:false});

const actions={KeyX:'rapid',KeyQ:'nova',KeyE:'climb',Space:'lift',ShiftLeft:'boost',ShiftRight:'boost',ControlLeft:'dive',ControlRight:'dive',KeyC:'dive'};
const watched=new Set([...Object.keys(actions),'Enter','KeyW','KeyS','KeyA','KeyD','ArrowUp','ArrowDown','ArrowRight','ArrowLeft','KeyH','KeyR','KeyF','KeyV','KeyB','KeyG','KeyZ','KeyO']);
function keyboard(e){
 if(!ready||e.metaKey||e.altKey)return;
 const k=e.code==='NumpadEnter'?'Enter':e.code,on=e.type==='keydown';
 if(!confirmMenu.hidden){
  if(k==='Escape'||k==='KeyP'){e.preventDefault();if(on&&!e.repeat)confirmRestart(false)}
  if(k==='Tab'&&on){e.preventDefault();el(document.activeElement===el('cancelGame')?'startOver':'cancelGame').focus()}
  if(on&&e.repeat&&(k==='Enter'||k==='Space'))e.preventDefault();
  return
 }
 if(k==='Escape'||k==='KeyP'){
  if(on&&!e.repeat){e.preventDefault();pause(!paused)}
  return;
 }
 if(paused||e.target===el('courseList')&&e.target===document.activeElement&&['ArrowUp','ArrowDown','Space','Enter'].includes(k))return;
 if(k==='KeyM'){e.preventDefault();if(on&&!e.repeat)el('audio').click();return}
 if(story?.owned||story?.space?.flash){
  if(watched.has(k)||k==='KeyK')e.preventDefault();
  if(k==='KeyK'&&!e.repeat)director.press(k,on);
  return
 }
 if(!watched.has(k))return;
 e.preventDefault();if(e.repeat)return;
 if(on){audio.unlock();tipEnd=Math.min(tipEnd,time+2);keys.add(k)}else keys.delete(k);
 axes();
 if(actions[k])action(actions[k],k,on);
 if(on&&k==='KeyH'&&!touch){hideHud=!hideHud;hud.hidden=hideHud}
 if(story?.space){
  if(on){
    if(k==='KeyG'&&document.activeElement===el('courseList'))surface.focus({preventScroll:true});
    story.space.choose(k)
   }
  return
 }
 if(on&&k==='KeyZ')switchWeapon();
 if(on&&k==='KeyG'){
  if(story?.mission)story.mission.focus();
  else if(story?.stage==='RESCUE_ACTIVE')story.rescue.focus(p,story.rescue.at)
 }
 if(on&&k==='KeyF'){
  if(p.destination){p.abort();noticeEnd=0}
  else if(!chooseKoi(surface.clientWidth/2,surface.clientHeight/2,true))notice(words('Face a nearby koi','وجّه الكاميرا إلى سمكة قريبة'));
 }
 if(on&&(k==='KeyV'||k==='KeyB'))activateSite(k==='KeyB');
 if(on&&k==='KeyR')reset(p.plaza);
}
addEventListener('keydown',keyboard);addEventListener('keyup',keyboard);
addEventListener('blur',()=>pause(true));
addEventListener('pagehide',()=>{if(ready)clearInput()});
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause(true)});
el('resume').onclick=()=>{audio.unlock();pause(false)};
el('pause').onclick=()=>pause(true);
el('recover').onclick=()=>{audio.unlock();reset(false)};
el('plaza').onclick=()=>{audio.unlock();reset(true)};
el('quality').onclick=()=>{
 quality=(quality+1)%3;save('quality',quality);qualityLabel();scale=1;resize=true;
};
function switchLanguage(){arabic=!arabic;labels();lastHUD=-1}
el('lang').onclick=switchLanguage;
el('sensitivity').oninput=e=>{sensitivity=Number(e.target.value);save('look',sensitivity)};
el('audio').onclick=()=>{
 audio.mute=!audio.mute;save('mute',+audio.mute);
 if(!audio.mute)audio.unlock();soundState();
 if(!touch)surface.focus({preventScroll:true});
};
for(const [id,method] of [['courseAction','interact'],['courseExit','leave'],['courseHome','home']])el(id).onclick=()=>{
 if(paused||!story?.space)return;
 audio.unlock();story.space[method]();surface.focus({preventScroll:true})
};
// A browser click is not guaranteed for a second finger. Keep the
// orbital exit reachable with the steering thumb or a trick still down.
for(const name of ['courseExit','courseAction']){
 const button=el(name);
 button.addEventListener('pointerup',e=>{
  if(e.pointerType==='touch'&&!e.isPrimary&&story?.space?.area?.surfing&&!paused){
   const at=document.elementFromPoint(e.clientX,e.clientY);
   if(button.contains(at)){e.preventDefault();button.click()}
  }
 })
}
el('courseList').onchange=e=>{
 if(paused||!story?.space)return;
 const s=story.space;audio.unlock();s.face(s.destinations().find(q=>q.id===e.target.value));surface.focus({preventScroll:true})
};
el('courseSeek').onclick=()=>{if(!paused&&story?.space){audio.unlock();story.space.face(story.space.goal);surface.focus({preventScroll:true})}};
el('retry').onclick=()=>location.reload();
addEventListener('resize',()=>{resize=true});
addEventListener('orientationchange',()=>{resize=true;if(ready)clearInput()});
if(window.visualViewport)visualViewport.addEventListener('resize',()=>resize=true);

let w,h,seconds=0,count=0,skip=40;
function viewport(){
 // A resize can run one frame before the asynchronous context-loss event.
 // Keep the resize pending and let the loss handler own recovery.
 if(failed||engine.gl.isContextLost())return false;
 w=Math.max(1,surface.clientWidth);h=Math.max(1,surface.clientHeight);
 const budget=[touch?1150000:2350000,touch?485000:920000,touch?2050000:4150000][quality];
 const factor=Math.min(Math.sqrt(budget/(w*h)),devicePixelRatio||1,quality===1?1.28:2.5)*scale;
 engine.touch=touch;
 engine.quality=quality===2?1:quality===1?.68:Math.max(.65,(touch?.86:1)*scale);
 if(engine.resize(Math.max(8,Math.round(w*factor)),Math.max(8,Math.round(h*factor)))===false)return false;
 resize=false;return true;
}
function adapt(delta){
 if(quality||delta<=0||delta>.35||skip-->0)return;
 seconds+=delta;count++;
 if(seconds<2.2)return;
 const avg=count/seconds;count=seconds=0;
 const v=avg<29?Math.max(.58,scale-.14):avg>52?Math.min(1,scale+.055):scale;
 if(v!==scale){scale=v;resize=true;skip=30}
}
function draw(dt){
 if(resize&&!viewport())return;
 accum+=dt;
 const fixed=1/120;
 while(accum>=fixed){
  time+=fixed;city.tick(time);
  if(launchAssist&&p.held&&p.age>=.2){
   const target=25.05*rad*sat((112-p.z)/6);
   p.pitch+=(target-p.pitch)*(1-Math.exp(-fixed*6.5));
   if(p.z>=111.85){p.pitch=0;launchAssist=false}
  }
  story.step(fixed);accum-=fixed;
 }
 if((launchAssist&&p.power)||p.docking){
  const a=(12.5-31*sat((p.z-86)/17))*rad;
  cloudView=(cloudView??p.pitch)+(a-(cloudView??p.pitch))*(1-Math.exp(-dt*4.5));
 }else if(cloudView!==null){
  cloudView+=(p.pitch-cloudView)*(1-Math.exp(-dt*5));
  if(Math.abs(cloudView-p.pitch)<.001)cloudView=null;
 }
 lastView=story.view(w/h)??p.view(dt,w/h,82,cloudView??story.mission?.lookPitch??p.pitch);
 director.draw(story,dt,arabic,touch);
 engine.draw(p,lastView,dt,time);
 if(time-lastHUD>=1/30||lastHUD<0){if(!hideHud&&!story.owned)cockpit();audio.tick(p,time);lastHUD=time}
}
function frame(now){
 if(failed||engine.gl.isContextLost())return;
 try{
  if(!paused){
   const dt=lastTime?(now-lastTime)*.001:1/60;
   lastTime=now;adapt(dt);draw(sat(dt,0,.125));
  }else if(resize)draw(0);
 }catch(e){fail(e);return}
 requestAnimationFrame(frame);
}
function fail(e){
 if(failed)return;
 console.error(e);failed=true;ready=false;
 audio.pause=true;audio.sync();
 unlockPointer();menu.hidden=true;el('load').hidden=false;el('bar').hidden=true;el('retry').hidden=false;
 text('loading',e.name==='NetworkError'?words('Could not fetch the city. Check the connection and try again.','تعذر تحميل الحي. تأكد من الاتصال وأعد المحاولة.'):words('Graphics unavailable. Use an updated browser with WebGL 2 and hardware acceleration.','تعذر تشغيل الرسوم. استخدم متصفحًا محدّثًا يدعم WebGL 2 وتسريع الرسوم.'));
}
surface.addEventListener('webglcontextlost',e=>{e.preventDefault();fail(new Error('Graphics context lost'))});
const painting=()=>new Promise(r=>requestAnimationFrame(r));
async function resource(file,json){
 try{
  const response=await fetch('./'+file);
  if(!response.ok)throw new Error('HTTP '+response.status);
  const data=await (json?response.json():response.arrayBuffer());el('bar').value+=29;return data;
 }catch(err){throw new DOMException('Unable to load '+file,'NetworkError')}
}
async function start(){
 const [data,raw]=await Promise.all([resource('city.json',true),resource('sky.bin',false)]);
 city=new City(data.groups);p=new Flight(city);
 radar=new Radar(el('mini'),data.groups);el('bar').value=74;
 await painting();
 engine=new Engine(surface,data,raw,touch);
 p.signal=event=>{
  if(['jump','dash','land','reset'].includes(event))engine.flash(p,event);
  audio.trigger(event,p);
  if(event==='wave'){tipEnd=0;noticeEnd=0}
  if(event==='helm')notice(touch?words('Steering  ·  Release the stick to hover','أنت تقود  ·  اترك العصا للتحليق في مكانك'):words('Steering  ·  E rise  ·  Ctrl dive  ·  Shift boost  ·  Space jump off','أنت تقود  ·  E للصعود  ·  Ctrl للغوص  ·  Shift للاندفاع  ·  المسافة للقفز'),2.5);
  if(event==='follow')notice(words('Flying to the koi  ·  Drag to cancel','في الطريق إلى السمكة  ·  اسحب للإلغاء'),2);
  if(event==='miss')notice(words('Try again from open sky','جرّب من مكان مفتوح'));
  if(event==='land'){
   launchAssist=false;
   if(p.support?.fish){
    cloudView=null;tipEnd=0;
    notice(touch?words('Move the stick to steer  ·  Wing to jump off','حرّك العصا لقيادة السمكة  ·  الجناح للقفز'):words('WASD to steer  ·  E rise  ·  Ctrl dive  ·  Space jump off','WASD لقيادة السمكة  ·  E للصعود  ·  Ctrl للغوص  ·  المسافة للقفز'),3.4);
   }
   if(p.support?.cloud){if(cloudView!==null||p.pitch>.02){p.pitch=-16*rad;cloudView=p.pitch}tipEnd=0;skyHint=false;notice(words('Cloud landing','هبطت على السحابة'),1.6)}
  }
  if(event==='reset'&&ready){
   clearInput();notice(p.plaza?words('Back at the plaza','العودة للساحة'):words('Back at Aether','العودة للبرج'));
  }
 };
 el('bar').value=90;
 if(!viewport())return;
 // Do not load any journal state into the pilot used for the rooftop preview.
 await selectAtLaunch({p,city,engine,touch,preferred:read('pilot','main'),select:choosePilot,
  language:()=>arabic,switchLanguage,unlock:()=>audio.unlock(),resize:()=>!resize||viewport()});
 if(failed||engine.gl.isContextLost())return;
 if(args.get('start')==='plaza')p.reset(true);
 story=new Journey(p,{touch,stream:new Passage(engine),rig:engine.player,
  resetPanel:()=>{lastHUD=-1},
  arrive:()=>{
   hideHud=false;hud.hidden=paused;labels();engine.wake.reset();surface.focus({preventScroll:true});
   noticeEnd=tipEnd=0;lastHUD=-1;
  },view:()=>lastView,freed:()=>{unlockPointer();hud.hidden=paused},clear:()=>{
  clearInput();launchAssist=false;cloudView=null;noticeEnd=tipEnd=0;lastHUD=-1;
 }});
 const loading=setTimeout(()=>{el('load').hidden=false},240);
 try{await story.resume()}finally{clearTimeout(loading)}
 if(failed||engine.gl.isContextLost())return;
 hud.hidden=false;
 if(story.mission){tipEnd=0;labels()}
 compass=new Compass(story,words);
 city.tick(0);
 engine.player.sample(p,1,0);
 draw(1/60);
 el('bar').value=100;
 await painting();
 if(failed||engine.gl.isContextLost())return;
 ready=true;el('load').hidden=true;
 surface.focus({preventScroll:true});
 requestAnimationFrame(frame);
}
start().catch(fail);
