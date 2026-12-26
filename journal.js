// Safe outcomes only. Player preferences and any other city data keep their own keys.
export const journalKey='sky-district.journey.v1';
export const stages=['CITY_FREE','RESCUE_ACTIVE','RESCUED','DIALOGUE','AUTO_RIDE','GOLDEN_GIFT','SPACE_FREE','OUTBOUND_TRANSIT','OTHER_UNIVERSE','RETURN_TRANSIT','CITY_RETURNED','MISSION_01_ACTIVE','MISSION_01_COMPLETE'];
export const planetIds=['moon','mars','jupiter','saturn','neptune','ancient'];
export const regions=['giants','dark','prism','rewind','echo'];
const nexts=[
 [1],[2],[3,6],[4,6],[5,6],[6],[7,9],[8],[7,9],[10],[11],[12],[]
];
export const num=(n,min,max,def=0)=>Number.isFinite(n)&&n>=min&&n<=max?n:def;
const point=a=>Array.isArray(a)&&a.length===3&&a.every(n=>Number.isFinite(n)&&Math.abs(n)<1e8);
function clean(record){
 const index=stages.indexOf(record?.stage);
 if(!record||record.v!==1||index<0)return null;
 const r={v:1,stage:stages[index],core:index>=6,full:index>=6&&index<10,home:index>=10,
  rings:index===12?3:index===11?Math.floor(num(record.rings,0,3)):0,stamp:Math.floor(num(record.stamp,0,1e12))};
 if(index===12&&record.campaign?.v===1)r.campaign=record.campaign;
 if(index>=6){
  // Side courses belong to the whole journey, never to a signal or campaign bit.
  if(record.surf?.v===1){
   const inSpace=index===6&&!record.port||index===12&&r.campaign?.mode==='orbit'&&!r.campaign.port;
   r.surf={v:1,inside:!!inSpace&&record.surf.inside===true,gates:Math.floor(num(record.surf.gates,0,15))}
  }
  r.seen=Math.floor(num(record.seen,0,63));
  r.done=Math.floor(num(record.done,0,63))&r.seen;
  if(index===6&&planetIds.includes(record.port))r.port=record.port;
  if(index===9){
   r.origin=regions.includes(record.origin)?record.origin:'orbit';
   r.intent=true;r.inbound=record.inbound==='sky'?'sky':'passage'
  }
  if(index>=8||record.visited){
   r.visited=Math.floor(num(record.visited,0,31));
   r.wonders=Math.floor(num(record.wonders,0,31))&r.visited;
   if(index===8)r.region=regions.includes(record.region)?record.region:'giants'
  }
 }
 if(index>0&&index<6){
  r.cue=Math.floor(num(record.cue,0,12));
  const a=record.web;
  if(!a||!point(a.at)||a.at[2]<190||a.at[2]>235)return null;
  const health=(v,h)=>index===1?Math.floor(num(v,0,h,h)):0;
  r.web={at:a.at,yaw:num(a.yaw,-Math.PI,Math.PI),guards:[4,5,6].map((v,i)=>health(a.guards?.[i],v)),locks:[2,2,2].map((v,i)=>health(a.locks?.[i],v))};
 }
 return r
}
export class Journal{
 constructor(store){
  this.volatile=false;
  try{this.disk=store===undefined?globalThis.localStorage:store}catch{this.volatile=true}
  this.local=store===undefined;
  let record;
  try{this.snapshot=this.disk?.getItem(journalKey)??null;record=JSON.parse(this.snapshot||'null')}catch{this.volatile=true}
  if(record?.v>1||record?.campaign?.v>1){this.disk=null;this.volatile=true}
  this.data=clean(record)||clean({v:1,stage:stages[0]});
 }
 // Used only by the local Web edition. A successful copy comes before the
 // single atomic replacement. Never erase unrelated origin storage, even on failure.
 startOver(){
  if(!this.disk)return true;
  try{
   const raw=this.disk.getItem(journalKey)??null;
   if(this.local&&raw!==this.snapshot)return false;
   if(raw&&this.index>0){
    const last=journalKey+'.previous';
    this.disk.setItem(last,raw);
    if(this.disk.getItem(last)!==raw)return false
   }
   const fresh=clean({v:1,stage:stages[0]});
   fresh.stamp=this.data.stamp+1;
   this.disk.setItem(journalKey,JSON.stringify(fresh));
   return true
  }catch{return false}
 }
 get index(){return stages.indexOf(this.data.stage)}
 put(){
  this.data.stamp++;
  try{
   if(!this.disk)throw Error('Storage unavailable');
   if(this.local&&(this.disk.getItem(journalKey)??null)!==this.snapshot)throw Error('Another tab updated this journey');
   const raw=JSON.stringify(this.data);
   this.disk.setItem(journalKey,raw);this.snapshot=raw;this.volatile=false
  }catch{this.volatile=true}
 }
 back(origin){
  if(this.index!==9||origin!=='orbit'&&origin!==this.data.origin)return false;
  this.data=clean({...this.data,stage:origin==='orbit'?stages[6]:stages[8],region:origin});
  this.put();return true
 }
 go(stage,values={}){
  const i=this.index,n=stages.indexOf(stage);
  if(!nexts[i]?.includes(n))return false;
  const valid=clean({...this.data,...values,stage});
  if(!valid)return false;
  this.data=valid;this.put();return true
 }
}
