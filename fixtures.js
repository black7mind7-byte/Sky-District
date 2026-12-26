import {Form,ink as m,color,ellipse,cs,sn,tau,runs} from './kiln.js?build=150';
import {glow,holo,carY,H} from './rooms.js?build=150';
import {layout,leaves} from './access.js?build=150';
export function fixture(name){
 const g=new Form(1);
 if(name==='leaf'){
  // Full height sliding leaves, with direction glyphs in the ceramic inlay.
  g.box(m.iron,0,0,1.559,1,.137,3.118);
  g.box(color(0x36536d),0,0,1.641,.91,.159,2.714);
  for(const s of [-1,1]){
   g.box(m.ice,.454*s,0,1.59,.027,.17,2.96);
   g.box(m.steel,.376*s,0,1.59,.044,.18,2.89);
   g.bar(m.ice,[s*.147,0,1.42],[0,0,1.71],.062,.194)
  }
  g.box(m.peach,0,0,.29,.817,.177,.055);
  g.box(m.steel,0,0,2.36,.9,.192,.57);
  g.box(m.black,0,0,2.36,.773,.216,.421);
  for(let j=-1;j<=1;j++)g.box(m.ice,.19*j,0,2.36,.069,.23,.198)
 }else if(name==='lift'){
  g.box(m.steel,0,0,-.14,3.68,3.819,.292);
  g.box(m.deck,0,0,-.025,3.65,3.81,.082);
  g.arcLine(m.ice,0,0,.022,1.31,1.34,.071,.023);
  for(const s of [-1,1]){
   g.box(m.peach,s*1.67,0,.024,.041,3.51,.027);
   g.box(m.steel,1.748*s,-1.77,1.652,.125,.12,3.21);
   g.box(m.ice,1.75*s,-1.691,1.641,.061,.05,3.19)
  }
  g.box(m.iron,0,0,3.34,3.59,3.69,.13);
  g.box(m.peach,0,0,3.25,2.21,2.33,.054);
 }else if(name==='comb'){
  g.box(m.steel,0,0,-.122,1.864,.417,.245);
  g.box(m.peach,0,.198,-.021,1.84,.047,.054);
  for(let j=-2;j<=2;j++)g.box(m.iron,j*.325,0,.002,.036,.366,.023)
 }else if(name==='fan'){
  g.drum(m.iron,0,0,.044,.57,.57,.176,false,9);
  g.belt(glow(m.red),0,0,.158,.224,.224,.126,9);
  for(let i=0;i<8;i++){
   const a=i*tau/8;
   g.box(i%2?m.steel:m.alloy,.587*cs(a),.587*sn(a),.05,.822,.241,.075,false,0,a+.28);
   g.box(glow(m.red),.901*cs(a+.092),.901*sn(a+.092),.108,.117,.18,.069,false,0,a+.27)
  }
 }else if(name==='icon'){
  for(let j=0;j<4;j++){
   const a=j*tau/4,b=a+tau/4;
   for(const s of [-1,1])g.bar(j%2?m.ice:m.peach,[.38*cs(a),.38*sn(a),0],[0,0,s*.64],.064);
   g.bar(m.ice,[.38*cs(a),.38*sn(a),0],[.38*cs(b),.38*sn(b),0],.061)
  }
 }else if(name==='globe'){
  const a=[m.ice,m.vio,m.coral];
  for(let i=0;i<3;i++){
   const path=runs(24,s=>[1.03*cs(s*tau),sn(s*tau)*cs(i*1.04+.31),sn(s*tau)*sn(i*1.04+.31)]);
   g.sweep(holo(a[i]),path,.041,.037,[0,0,1],true);
  }
  for(let i=-2;i<=2;i++){
   const r=.65*Math.sqrt(1-i*i*.135);
   g.arcLine(holo(i%2?m.ice:m.coral),0,0,.23*i,r,r,.043,.044,0,tau,13)
  }
  for(const s of [-1,1])g.shell([ellipse(0,0,0,.825,.825,7),ellipse(0,0,.667*s,.04,.04,7)],holo(m.coral));
 }else if(name==='route'){
  for(let i=0;i<3;i++){
   g.box(i===1?holo(m.peach):holo(m.ice),0,0,i*.292,.79-i*.21,.51-i*.08,.119);
   g.arcLine(holo(m.ice),0,0,i*.292,.97,.64,.04,.046,i*1.69,4.69,11)
  }
 }
 return g
}
export function animation(s,now,emit){
 const h=layout(s.k),r=s.room;
 leaves(s,(x,y,z,angle,w)=>emit('leaf',x,y,z,angle,w,1,1));
 emit('lift',0,carY,r?r.car:0,0,1,1,1);
 const d=+!!r?.mode;
 for(const [kind,x,y,z,sz] of h.devices){
  const t=now*(kind==='fan'?.61+6.21*d:kind==='globe'?.55+1.22*d:.93);
  const f=kind==='globe'&&d?1.127:1;
  emit(kind,x,y,z+(kind==='globe'||kind==='icon'?.089*sn(now*1.99+x):0),t+x+z,sz*f,sz*f,sz)
 }
 for(const {x,y,z,s:sign} of h.tracks){
  const phase=now*(2.04/.42)*sign;
  for(let j=0;j<20;j++){
   const t=((j+phase)%20+20)%20/20;
   emit('comb',x,y-4.2+t*8.4,z+(1-t)*H+.066,sign===1?0:Math.PI,1,1,1)
  }
 }
}
