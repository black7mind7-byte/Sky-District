import {underscore} from './score.js?build=150';
import {sat, serviceOffset} from './numbers.js?build=150';
const loops=['City','Wind','Drive','Rail','Arcade','Canopy'];
const sea=['Breaker','Foam'];
const sounds=['Kick','Dash','Sole1','Sole2','Chime','Impact',...loops];
export class Sound {
 constructor(){
  this.ctx=null;this.bank={};this.ambience={};this.mute=false;this.pause=false;this.foot=0;
 }
 unlock(){
  if(this.mute)return;
  try{
   if(!this.ctx){
    const Context=window.AudioContext||window.webkitAudioContext;
    if(!Context)return;
    const c=this.ctx=new Context();
    this.out=c.createGain();this.out.gain.value=this.pause?0:.76;
    const limit=c.createDynamicsCompressor();limit.threshold.value=-9;limit.knee.value=6;limit.ratio.value=6;
    this.out.connect(limit);limit.connect(c.destination);
    this.glow=c.createGain();this.glow.gain.value=0;this.glow.connect(this.out);
    this.spool=c.createOscillator();this.spool.type='sine';this.spool.frequency.value=144;
    this.spool.connect(this.glow);this.spool.start();
    for(const name of sounds)this.load(name).catch(()=>{});
   }
   if(this.ctx.state!=='running')this.ctx.resume().catch(()=>{});
  }catch{ /* Audio is optional on devices with a restricted Web Audio context. */ }
 }
 async load(name){
  const r=await fetch('./sound/'+name+'.wav');
  if(!r.ok)return;
  const buffer=this.bank[name]=await this.ctx.decodeAudioData(await r.arrayBuffer());
  if(!loops.includes(name)&&!sea.includes(name))return;
  const c=this.ctx,source=c.createBufferSource(),ch=c.createGain();
  source.buffer=buffer;source.loop=true;
  ch.gain.value=0;
  const pan=c.createStereoPanner?c.createStereoPanner():null;
  source.connect(ch);ch.connect(pan||this.out);if(pan)pan.connect(this.out);
  this.ambience[name]={ch,pan,source};
  source.start();
 }
 sync(){
  if(!this.ctx)return;
  this.out.gain.setTargetAtTime(this.mute||this.pause?0:.76,this.ctx.currentTime,.02);
 }
 trigger(event,p){
  if(!this.ctx||this.mute||this.pause)return;
  if(['attune','launchGold','distress','anchor','liberated','rapid','pulse','supernova','resonate','wave','warning','cast','snared','shatter','break','evade','chink'].includes(event)){
   const c=this.ctx,wide=event==='supernova',now=c.currentTime;
   const note=(freq,end,vol,life,delay=0,type='sine')=>{
    const n=c.createOscillator(),g=c.createGain(),t=now+delay;
    n.type=type;n.frequency.setValueAtTime(freq,t);n.frequency.exponentialRampToValueAtTime(end,t+life*.7);
    g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.009);g.gain.exponentialRampToValueAtTime(.0001,t+life);
    n.connect(g);g.connect(this.out);n.start(t);n.stop(t+life+.01)
   };
   if(event==='attune'||event==='launchGold'){
    for(const [i,n] of [110,220,329.63,554.37,659.25,880,1318.51,1760].entries()){
     note(n*.988,n,.116/(1+.085*i),2.8,.128*i);
     note(n*.993,n*1.005,.049,2.01,.122*i+.165,'triangle')
    }
    if(event==='launchGold')note(51,134,.224,2.71);
    return
   }
   if(event==='rapid'){note(964,134,.105,.124);note(420,114,.073,.15,.017);return}
   if(event==='wave'){note(406,78,.17,1.53);note(742,164,.09,1.3,.06);note(130,49,.35,1.25,.21);return}
   if(event==='distress'){
    note(740,585,.052,.62);note(659,441,.057,.72,.32);note(330,220,.018,1.26,.25,'triangle');return
   }
   if(event==='anchor'||event==='liberated'){
    for(let i=0;i<(event==='anchor'?4:8);i++)note(329.63*1.189207**i,330*1.189207**i,.086,.98,.089*i);
    return
   }
   if(event==='warning'){for(let i=0;i<3;i++)note(468+i*102,641+i*161,.14,.34,i*.29);return}
   if(event==='cast'){note(540,139,.17,.88);note(1320,88,.085,.71,.04,'triangle');return}
   if(event==='snared'){note(197,41,.3,1.3);note(222,82,.17,1.13);note(510,79,.12,.75,.03);return}
   if(event==='chink'){note(1642,796,.123,.19);note(612,570,.08,.31,.016);return}
   if(event==='shatter'){
    note(287,53,.29,1.05);
    for(let i=0;i<6;i++)note(440*1.26**i,443*1.26**i,.094,.72,.059+.089*i);
    return
   }
   if(event==='evade'||event==='break'){note(440,660,.11,.44);note(660,934,.09,.44,.08);return}
   if(event==='resonate'){note(659,659,.105,.48);note(988,988,.065,.52,.056);return}
   note(wide?285:202,43,wide?.65:.44,wide?.85:.54);
   note(1450,105,.14,.34,.005,'triangle');note(552,58,.21,.41,.03);
   for(let i=0;i<(wide?6:3);i++)note(392*1.5**(i%3),294*1.5**(i%3),.07/(i+1),.74,i*.076+.04);
   return
  }
  const onCloud=p.support?.cloud||p.support?.fish;
  if(onCloud&&event==='step')return;
  const which=event==='step'?(++this.foot%2?'Sole1':'Sole2'):event==='jump'?'Kick':event==='land'?(onCloud?'Chime':'Impact'):event==='dash'?'Dash':event==='reset'?'Chime':null;
  if(!this.bank[which])return;
  const c=this.ctx,n=c.createBufferSource(),vol=c.createGain();
  vol.gain.value=event==='land'?(onCloud?.56:.32+.61*p.impact):event==='step'?.56:event==='reset'?.33:.83;
  n.buffer=this.bank[which];n.playbackRate.value=event==='step'?(p.run?1.14:1):event==='jump'&&p.z>1?1.065:1;
  n.connect(vol);vol.connect(this.out);n.start();
 }
 tick(p,t){
  if(!this.ctx||this.mute||this.pause)return;
  const film=p.story?.film,damping=p.story?.space?0:1.-.97*(film?.path?.space||0);
  if(film)underscore(this,film);
  const now=this.ctx.currentTime;
  this.spool.frequency.setTargetAtTime(148+374*p.nova.heat,now,.042);
  this.glow.gain.setTargetAtTime(p.nova.down?.029+.04*p.nova.heat:0,now,.022);
  const set=(name,value,x,y,z,r=28)=>{
   const a=this.ambience[name];if(!a)return;
   if(x!==undefined){
    const dx=x-p.x,dy=y-p.y,d=Math.hypot(dx,dy,z-p.z);
    value*=sat(1-d/r)**1.5;
    if(a.pan)a.pan.pan.setTargetAtTime((Math.cos(p.yaw)*dy-Math.sin(p.yaw)*dx)/Math.max(d,1),now,.18);
   }
   a.ch.gain.setTargetAtTime(value,now,.09);
  };
  const area=p.story?.space?.area,ride=area?.surfing;
  if(ride&&!this.seaLoaded){
   this.seaLoaded=true;
   for(const file of sea)this.load(file).catch(()=>{})
  }
  if(this.seaLoaded){
   const swell=this.ambience.Breaker,foam=this.ambience.Foam;
   const k=ride?sat(area.speed/28.5):0;
   const spray=ride?Math.abs(area.turn):0;
   const wall=ride?sat(1-area.basis.up[2]):0;
   const pulse=ride?.5+.5*Math.sin(area.t*1.36+area.x*.064):0;
   set('Breaker',ride?.272+.116*wall+.097*pulse+.067*area.basis.curl:0);
   set('Foam',.326*k+.192*spray*k);
   if(ride&&swell?.pan)swell.pan.pan.setTargetAtTime(sat(.57-area.u*.012,-.68,.63),now,.43);
   if(ride&&foam){
    foam.pan?.pan.setTargetAtTime(-.414*area.turn,now,.151);
    foam.source.playbackRate.setTargetAtTime(.74+k*.371+.203*spray,now,.163)
   }
  }
  if(ride){
   set('City',0);set('Rail',0);set('Canopy',0);set('Arcade',0);set('Drive',0);
   set('Wind',.023+.142*sat(area.speed/28.5));return
  }
  if(p.story?.space){
   const k=p.story.space.speed,air=p.story.space.area?.air??0;
   set('City',air*.14);set('Rail',0);set('Canopy',0);set('Arcade',0);
   set('Wind',.013+.093*k+air*(.111+.19*k));set('Drive',.029+.141*k);
   if(this.ambience.Drive)this.ambience.Drive.source.playbackRate.setTargetAtTime(.53+.42*k,now,.21);
   return
  }
  const speed=sat((p.support?.fish?Math.hypot(p.transportX,p.transportY,p.transportZ):p.speed)/23);
  set('City',film?.048*damping:.36-.21*sat(p.z/70));
  set('Wind',film?(.061+.23*film.fish.jet)*damping:.05+.56*speed*speed+.17*sat(p.z/68));
  set('Drive',film?.41*film.fish.jet*damping:p.dash>0?.61:p.power?.36:p.glide?.075:0);
  if(this.ambience.Drive)this.ambience.Drive.source.playbackRate.setTargetAtTime(.74+.45*speed,now,.12);
  set('Rail',.55,41,serviceOffset(1,t),11,46);
  set('Arcade',.62,-40,20,2,29);
  set('Canopy',.53,22,38,14,36);
 }
}
