import {planetIds,regions} from './journal.js?build=150';
// The introductory flight and the earned expedition have separate flags.
// The chapter is derived from completed objectives. A stale chapter number,
// a saved destination or an intro visit cannot skip a prerequisite.
export const bits=n=>{let count=0;while(n){count+=n&1;n>>>=1}return count};
export const stages=[
 ['queen',3],['rescued',3],['clouds',3],['mirrors',3],['storm',4],['ascent',3],
 ['done',63],['link',3],['wonders',31]
];
const count=(v,max)=>Number.isInteger(v)&&v>=0&&v<=max?v:0;
const indexByMode={city:10,sky:5,orbit:6,outbound:7,realm:8,return:9};
export function cleanArc(src){
 const raw=src?.v===1?src:{},r={v:1,mode:'city',seen:0,visited:0};
 let open=true;
 for(const [key,max] of stages){
  let v=open?count(raw[key],max):0;
  if(key==='done'&&open){r.seen=count(raw.seen,63);v&=r.seen}
  if(key==='wonders'&&open){r.visited=count(raw.visited,31);v&=r.visited}
  r[key]=v;open=open&&v===max
 }
 r.finished=open&&raw.finished===true;
 if(r.rescued===3&&raw.mode==='sky'&&r.ascent<3)r.mode='sky';
 if(r.ascent===3&&['orbit','outbound','realm','return'].includes(raw.mode)){
  r.mode=raw.mode;
  if(r.mode==='outbound'&&r.done!==63||r.mode==='realm'&&r.link!==3)r.mode='orbit';
  if(r.mode==='orbit'&&planetIds.includes(raw.port)&&(r.seen&1<<planetIds.indexOf(raw.port)))r.port=raw.port;
  if(r.mode==='realm')r.region=regions.includes(raw.region)?raw.region:'giants';
  if(r.mode==='return'){
   r.intent=true;r.origin=r.link===3&&regions.includes(raw.origin)?raw.origin:'orbit';
   r.inbound=raw.inbound==='sky'?'sky':'passage'
  }
 }
 return r
}
export function chapterOf(r){
 const i=stages.findIndex(([id,cap])=>r[id]!==cap);
 return i<0?r.finished?11:10:2+i
}
export class ArcLog{
 constructor(journal){
  if(journal.index!==12)throw Error('Campaign requires a completed city challenge');
  this.parent=journal;
  this.data=cleanArc(journal.data.campaign);
  this.parent.data.campaign=this.data
 }
 get index(){return indexByMode[this.data.mode]}
 get chapter(){return chapterOf(this.data)}
 get volatile(){return this.parent.volatile}
 get progress(){
  if(this.chapter>10)return [10,10];
  const [k,max]=stages[this.chapter-2];
  return k==='done'||k==='wonders'?[bits(this.data[k]),bits(max)]:[this.data[k],max]
 }
 put(){
  this.parent.data.campaign=this.data;
  this.parent.put()
 }
 pass(name){
  const task=stages[this.chapter-2];
  if(!task||task[0]!==name||name==='done'||name==='wonders')return false;
  const mode=this.data.mode;
  if((this.chapter<=3&&mode!=='city')||(this.chapter>=4&&this.chapter<=7&&mode!=='sky')||(name==='link'&&mode!=='outbound'))return false;
  this.data[name]++;
  if(name==='ascent'&&this.data.ascent===3)this.data.mode='orbit';
  this.put();return true
 }
 start(){
  if(this.index!==10||this.chapter<4)return false;
  this.data.mode=this.chapter>=8?'orbit':'sky';this.put();return true
 }
 retreat(){
  if(this.index!==5)return false;
  this.data.mode='city';this.put();return true
 }
 withdraw(){
  if(this.index!==7)return false;
  this.data.mode='orbit';this.put();return true
 }
 back(origin){
  if(this.index!==9||origin!=='orbit'&&origin!==this.data.origin)return false;
  this.data=cleanArc({...this.data,mode:origin==='orbit'?'orbit':'realm',region:origin});
  this.put();return true
 }
 go(stage,values={}){
  const i=this.index,q=this.data;
  switch(stage){
   case 'OUTBOUND_TRANSIT':
    if(i!==6||q.port||q.done!==63)return false;
    q.mode='outbound';break;
   case 'OTHER_UNIVERSE':
    if(i!==7||q.link!==3||values.region!=='giants')return false;
    q.mode='realm';q.region='giants';q.visited|=1;break;
   case 'RETURN_TRANSIT':
    if(i!==6&&i!==8)return false;
    q.origin=i===8?q.region:'orbit';q.mode='return';q.inbound='passage';q.intent=true;
    delete q.port;delete q.region;break;
   case 'CITY_RETURNED':
    if(i!==9)return false;
    this.completedNow=!q.finished&&q.wonders===31&&q.link===3;
    q.mode='city';q.finished=q.wonders===31&&q.link===3;
    delete q.inbound;delete q.intent;delete q.origin;break;
   default:return false
  }
  this.put();return true
 }
}
