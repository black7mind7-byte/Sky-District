import {Film} from './cinema.js?build=150';
import {sighting,bound,webLight,glint,trails} from './fins.js?build=150';
import {Journal} from './journal.js?build=150';
import {Rescue,makeWeb,altitude} from './rescue.js?build=150';
import {leaveDeck} from './school.js?build=150';

export class Journey {
 constructor(p,io={},storage){
  this.p=p;this.io=io;p.story=this;this.record=new Journal(storage);
  this.touch=!!io.touch;this.clock=0;this.rescue=null;this.glory=0;this.high=this.space=null;
  if(this.record.index>=1&&this.record.index<6){
   this.rescue=new Rescue(this.record);
   const web=this.rescue,loc=web.local(0,-34,-4);
   Object.assign(p,{x:loc[0],y:loc[1],z:loc[2],ground:false,glide:true,state:'Glide',
    yaw:web.yaw,facing:web.yaw,pitch:.088,cam:null,support:null,anchor:null});
   web.tick(p,0);
   if(this.record.index>1)this.finishRescue(true)
  }
 }
 get data(){return this.record.data}
 get stage(){return this.data.stage}
 get owned(){return this.record.index>=2&&this.record.index<=5}
 // Flight updates the patrol odometer before the rescue is instantiated.
 get startingRescue(){return this.stage==='CITY_FREE'&&altitude(this.p)>=200}
 get holding(){return this.mission?.holding||this.rescue?.arena&&this.rescue.range<74&&this.p.z>175}
 get near(){return !!(this.rescue?.arena&&this.stage==='RESCUE_ACTIVE')}
 look(){this.mission?.cancel();this.rescue?.cancel();this.space?.look()}
 reset(){
  this.mission?.reset?.();this.mission?.cancel();
  if(this.rescue)this.rescue.leave(this.p)
 }
 finishRescue(resumed=false){
  const p=this.p,s=p.swarm;
  if(!resumed&&!this.record.go('RESCUED'))return;
  this.io.clear?.();
  if(p.support?.fish){leaveDeck(p);p.city.school.pinned=null}
  p.support=null;p.anchor=null;p.destination=null;p.docking=null;
  Object.assign(p,{vx:0,vy:0,vz:0,transportX:0,transportY:0,transportZ:0,walk:0,side:0,run:false,climb:false,
   bank:0,state:'Glide',ground:false,held:false,power:false,dive:false,glide:false,dash:0,jump:0,land:0,age:0});
  p.nova.cancel();p.nova.rapid=false;p.nova.rapidView=null;
  s.enemies=[];s.nets=[];s.snare=s.flash=s.pulse=0;s.hint=0;s.heldId=0;s.prev=null;s.lastFlight=false;
  this.rescue.arena=false;this.rescue.aim=null;
  if(!resumed)p.signal('liberated');
  this.film=new Film(this);this.io.freed?.(this)
 }
 handoff(film,skipped){
  // Do not advance the journal until the next renderer and controller exist.
  if(!this.owned||this.film!==film||this.data.core)return false;
  const station=this.io.stream.need('space');
  if(!station)return false;
  this.io.clear?.();
  if(!this.record.go('SPACE_FREE'))return false;
  this.rescue=this.film=this.voyage=null;
  station.enter(this);
  this.glory=skipped?3.62:0;
  if(skipped)this.p.signal('attune');
  this.io.arrive?.();
  return true
 }
 async resume(){
  const i=this.record.index;
  const stage=i===12?'campaign':i===4||i===5?'voyage':i>=6&&i<=9?'space':i===10||i===11?'challenge':null;
  if(!stage)return;
  const zone=await this.io.stream.prefetch(stage).promise;
  if(!zone)throw new DOMException('Unable to load '+stage,'NetworkError');
  if(stage==='campaign')await zone.restore(this);
  if(stage==='challenge')zone.begin(this);
  if(stage==='space'){zone.enter(this);await zone.restore();this.io.arrive?.()}
 }
 view(aspect){return this.film?.view(aspect)??this.space?.view(aspect)}
 get fish(){
  if(this.space)return null;
  if(this.film)return this.film.fish;
  if(this.data.home)return this.legend??null;
  if(this.stage==='RESCUE_ACTIVE'&&this.rescue.range<233)return bound(this.rescue);
  return null
 }
 fx(f,v,t){
  if(this.space){this.space.fx(f,v,t);return}
  this.mission?.fx(f,v,t);
  if(this.stage==='CITY_FREE'){glint(f,this.p,this,t);return}
  if(this.stage==='RESCUE_ACTIVE'&&this.rescue.range<155)webLight(f,this.rescue,this.rescue.elapsed);
  this.film?.fx(f,v,t);
  if(this.fish?.jet)trails(f,this.fish,this.touch)
 }
 step(dt){
  const p=this.p;this.clock+=dt;this.glory=Math.max(0,this.glory-dt);
  if(this.space){this.space.step(dt);return}
  if(this.owned){p.nova.tick(dt,p);this.film.step(dt);return}
  const before=this.mission?[p.x,p.y,p.z+1.28]:null;
  this.mission?.guide(dt);
  p.step(dt);
  if(this.data.home){
   this.mission?.step(dt,before);
   if(this.record.index===12&&!this.mission&&!this.campaign&&this.io.stream?.need){
    this.io.stream.need('campaign')?.begin(this)
   }
   this.legend=sighting(this,p,dt);return
  }
  if(this.startingRescue){
   this.record.go('RESCUE_ACTIVE',{web:makeWeb(p)});
   this.rescue=new Rescue(this.record)
  }
  if(this.stage==='RESCUE_ACTIVE'){
   this.rescue.tick(p,dt);
   if(this.rescue.cleared)this.finishRescue()
  }
 }
}
