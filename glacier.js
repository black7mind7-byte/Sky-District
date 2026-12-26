import {Surface,hull,preview} from './surface.js?build=150';
import {rand,scatter} from './lithic.js?build=150';
import {TAU,add,basis,norm} from './numbers.js?build=150';
import {ramp} from './cinema.js?build=150';
import {up,snow,azure} from './fins.js?build=150';
const {sin,cos,abs,hypot,PI}=Math;
const landing=[139,3,6.72];
const sun=norm([.421,.81,.551]);
const field=(x,y)=>-7.11+1.26*scatter(x*.51,y*.81)+(.41+14.*ramp(43,132,hypot(x-82,y))*abs(sin(.121*x+.055*y)))*(.931+scatter(.38*x,.42*y));
function drift(a,t){
 for(let q of a.details){
  const {i,at,body}=q;
  body.at[0]=at[0]+1.24*sin(q.i*.64+.24*t);
  body.at[1]=at[1]+1.63*cos(q.i*.68+.243*t);
  body.at[2]=at[2]+1.73*sin(t*.561+i*3.177);
 }
}
function floe(a,g,at,r,h,i){
 const spin=i*1.7121+a.t*.061;
 const f=basis(spin,.11*cos(i*3.41),.069*sin(a.t*.74+i));
 g.put('isle',at,[r,r*.91,h*.591],'75b3d3',17,f);
 g.put('isle',add(at,up,h*.407),[r*.934,r*.861,h*.224],'beeef4',17,f);
 const n=i%4===1?7:4;
 for(let j=0;j<n;j++){
  const a=spin+j*TAU/n;
  const d=(.092+.692*rand(i,j))*r,len=h*(.36+.68*rand(j,i+7));
  const spot=add(at,[d*cos(a),d*sin(a),-.17*h]);
  g.put('spire',spot,[r*.329,r*.376,len],i%3?'89f3ff':'409bf3',17,basis(a,.227,-.18));
  if(j%2===0)g.put('spire',add(spot,[.08*r,.13*r,-.39*h]),[.048*r,.076*r,len*.49],'88dfff',1,basis(a,.22,0))
 }
}
const cfg={
 id:'neptune',kind:5,sun,name:['Neptune','نبتون'],start:[0,-5,18.43],color:'ffe1a1',
 sky:[{kind:1,at:[736,-104,158],r:103,tone:[.85,.93,1.]}],
 hints:[['Thread the drifting blue ice','مر بين كتل الجليد الزرقاء العائمة'],['Turn left through the floating arch','انعطف يسارًا تحت القوس الجليدي'],['Set down on the marked ice shelf','اهبط على الرف الجليدي المحدد']],
 marks:[[39,9,14,7.16,'Ice field','الجليد'],[85,-13,17,7.73,'Arch','القوس'],[...landing,7.1,'Shelf','الرف','pad']],
 reward:['Ice shelf reached · Explore the drifting cliffs','وصلت إلى الرف الجليدي · استكشف الجروف العائمة'],
 floor:field,deck(x,y){return hypot((x-139)/1.08,y-3)<11.6?6.72:null},padZ:6.72,
 build(a){
  const make=(at,r,h,i)=>{
   const body=hull(...at,r*1.19,r*1.13,h);
   a.details.push({i,at,body,r,h});a.hulls.push(body)
  };
  for(let v of [[26,-16,14,6,12],[36,32,18,10,17],[47,-13,7,8,16],[81,9,9,7,24],[85,-36,14,8,21],[85,-13,37,13,6],[123,22,19,7,15]])make(v.slice(0,3),...v.slice(3),a.details.length);
  for(let i=0;i<(a.low?48:94);i++){
   const x=rand(i,46)*277-39,y=(i%2?-1:1)*(41+81*rand(i,21));
   const h=2.63+27*rand(i,76);
   make([x,y,18+36*rand(i,98)],2.6+8*rand(i,45),h,10+i)
  }
  for(let i=0;i<16;i++){
   const n=i*TAU/16;
   if(cos(n)<-.41)continue;
   const at=add(landing,[13.7*cos(n),12.1*sin(n),1.4]);
   a.hulls.push(hull(...at,2.16,2.11,4.8))
  }
  drift(a,0)
 },
 animate:drift,
 draw(a,g,v,t){
  const q=landing;
  for(let o of a.details){
   const pt=o.body.at,d=hypot(pt[0]-v.eye[0],pt[1]-v.eye[1]);
   if(d<115||o.r>7)floe(a,g,pt,o.r,o.h,o.i)
  }
  g.put('isle',[139,3,-1.1],[16.,13.85,7.61],'4989c5',17);
  g.put('drum',[139,3,6.429],[13.86,12.52,.287],'c9f8ff',17);
  g.put('halo',[139,3,6.314],[13.83,12.5,2.66],'63fcff',1);
  for(let i=0;i<16;i++){
   const n=i*TAU/16;
   const pt=add(q,[13.7*cos(n),12.1*sin(n),-.86]);
   const w=cos(n)<-.41?1.07:2.87+rand(i,27)*4.31;
   g.put('spire',add(pt,up,-3),[2.41,2.2,4.08],'70ecff',17,basis(n,-.13,.18));
   g.put('spire',pt,[1.73,1.69,w],'83c7ff',17,basis(n,-.372,.139));
   if(w>1.5&&i%3===1)g.put('spire',add(pt,[-.67,-.81,.27]),[.43,.39,.67*w],'72e3ff',1,basis(n,-.32,.1))
  }
  for(let i=0;i<(a.low?95:238);i++){
   const x=rand(i,8)*245-32,y=(rand(i,29)-.5)*204;
   const r=.55+5.1*rand(i,19);
   g.put('spire',[x,y,field(x,y)],[r,r*1.24,r*1.64],'91c3ef',17,basis(i,-.33,.46))
  }
 },
 fx(a,f,v,t){
  for(let i=0;i<(a.low?149:381);i++){
   const d=(rand(i,39)+t*.023)%1,y=(rand(i,46)+t*.026)%1;
   const pt=[a.p.x-36+123*d,a.p.y-36+72*y,a.p.z+27-54*((rand(i,35)+t*.043)%1)];
   f.line(pt,add(pt,[.056,.068,-.093]),.032,i%4?snow:azure,.75);
   if(i%7===0)f.spot(pt,.11,azure,.8)
  }
  f.spot([139,3,7.03],4.42,azure,.13,1.37)
 }
};
export const create=s=>new Surface(s,cfg);

export const prepare=s=>preview(s,cfg);
